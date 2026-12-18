// Ponte com as IAs grátis do aparelho (ai-worker.js): voz britânica e correção da pronúncia.
import { localVoice, pcmFinishMp3 } from './core.js';

let worker = null, seq = 0;
const waiting = new Map();
function w() {
  if (worker) return worker;
  worker = new Worker(new URL('./ai-worker.js', import.meta.url), { type: 'module' });
  worker.onmessage = e => {
    const d = e.data, job = waiting.get(d.id); if (!job) return;
    if (d.progress) { job.onProgress && job.onProgress(d.progress); return; }
    waiting.delete(d.id); clearTimeout(job.timer);
    d.ok ? job.resolve(d) : job.reject(new Error(d.error || 'Falhou'));
  };
  worker.onerror = e => { for (const [, j] of waiting) j.reject(new Error('A IA do aparelho não carregou.')); waiting.clear(); worker = null; };
  return worker;
}
// timeout só começa a contar depois que o modelo terminou de baixar
function call(msg, { timeout = 45000, onProgress, transfer } = {}) {
  return new Promise((resolve, reject) => {
    const id = ++seq;
    const job = { resolve, reject, onProgress: p => { arm(); onProgress && onProgress(p); } };
    const arm = () => { clearTimeout(job.timer); job.timer = setTimeout(() => { waiting.delete(id); reject(new Error('Demorou demais. Tente de novo.')); }, timeout); };
    arm(); waiting.set(id, job);
    w().postMessage({ id, ...msg }, transfer || []);
  });
}
function announce(p) {
  const pct = Math.round(100 * p.loaded / p.total);
  if (p.total > 5e6) document.dispatchEvent(new CustomEvent('traco:ai-progress', { detail: { what: p.what, pct } }));
}

// ---------- voz britânica grátis ----------
export function localVoiceOn() { try { return localStorage.getItem('traco.localvoice') !== 'off'; } catch { return true; } }
export function setLocalVoice(on) { try { on ? localStorage.removeItem('traco.localvoice') : localStorage.setItem('traco.localvoice', 'off'); } catch {} }
localVoice.make = async (text, lang) => {
  if (lang !== 'en' || !localVoiceOn()) return null;
  const r = await call({ type: 'tts', text, voice: 'bf_emma' }, { timeout: 60000, onProgress: announce });
  return pcmFinishMp3(r.pcm, r.rate);
};

// ---------- pronúncia ----------
async function toMono16k(blob) {
  const AC = window.AudioContext || window.webkitAudioContext;
  const ctx = new AC();
  const buf = await ctx.decodeAudioData(await blob.arrayBuffer());
  try { ctx.close(); } catch {}
  const off = new OfflineAudioContext(1, Math.max(1, Math.ceil(buf.duration * 16000)), 16000);
  const src = off.createBufferSource(); src.buffer = buf; src.connect(off.destination); src.start();
  const out = await off.startRendering();
  return out.getChannelData(0);
}
let pinyinLib = null;
async function pinyinOf(text) {
  pinyinLib = pinyinLib || (await import(new URL('../vendor/pinyin-pro.mjs', import.meta.url).href));
  const han = (text.match(/[\u4e00-\u9fff]/g) || []).join('');
  if (!han) return [];
  const nums = pinyinLib.pinyin(han, { toneType: 'num', type: 'array', v: true });
  const marks = pinyinLib.pinyin(han, { type: 'array' });
  return [...han].map((ch, i) => { const m = String(nums[i]).match(/^([a-zü]+)(\d)?$/); return { ch, base: m ? m[1] : nums[i], tone: m && m[2] ? +m[2] : 5, mark: marks[i] }; });
}
// alinhamento LCS genérico: devolve pares [i_alvo, j_ouvido]
function align(a, b, eq) {
  const n = a.length, m = b.length, dp = Array.from({ length: n + 1 }, () => new Int16Array(m + 1));
  for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) dp[i][j] = eq(a[i], b[j]) ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1]);
  const pairs = []; let i = 0, j = 0;
  while (i < n && j < m) { if (eq(a[i], b[j])) { pairs.push([i, j]); i++; j++; } else if (dp[i + 1][j] >= dp[i][j + 1]) i++; else j++; }
  return pairs;
}
const TONE = { 1: '1º tom (alto e reto)', 2: '2º tom (sobe)', 3: '3º tom (desce e sobe)', 4: '4º tom (cai forte)', 5: 'tom neutro (curto)' };
const words = t => (t.toLowerCase().replace(/[’`]/g, "'").match(/[a-z0-9']+/g) || []).map(x => x.replace(/^'+|'+$/g, ''));

export async function checkLocal(blob, text, lang, onProgress) {
  const audio = await toMono16k(blob);
  if (audio.length < 16000 * 0.3) return { ok: false, score: 0, heard: '', tips: ['A gravação ficou curta demais. Grave a frase inteira.'] };
  const r = await call({ type: 'asr', audio, lang }, { timeout: 45000, onProgress: p => { announce(p); onProgress && onProgress(p); }, transfer: [audio.buffer] });
  const heard = r.text;
  if (!heard.replace(/[\s.,!?。，！？]/g, '')) return { ok: false, score: 0, heard: '', tips: ['Não ouvi nada. Fale mais perto do microfone.'] };
  return compare(text, heard, lang);
}
export async function compare(text, heard, lang) {
  if (lang === 'zh') {
    const T = await pinyinOf(text), H = await pinyinOf(heard);
    if (!T.length) return { ok: true, score: 100, heard, tips: [] };
    const pairs = align(T, H, (x, y) => x.base === y.base);
    const got = new Set(pairs.map(p => p[0]));
    const toneErr = pairs.filter(([i, j]) => T[i].tone !== H[j].tone && T[i].tone !== 5 && H[j].tone !== 5);
    const missing = T.filter((_, i) => !got.has(i));
    const score = Math.round(100 * (pairs.length - toneErr.length * 0.5) / T.length);
    const tips = [];
    if (missing.length) tips.push(`Não reconheci: ${missing.slice(0, 4).map(x => `${x.ch} (${x.mark})`).join(', ')}. Repita essas sílabas devagar.`);
    for (const [i, j] of toneErr.slice(0, 2)) tips.push(`${T[i].ch} é ${T[i].mark}, ${TONE[T[i].tone]}. Soou como ${H[j].mark}, ${TONE[H[j].tone]}.`);
    return { ok: score >= 85 && !toneErr.length, score: Math.max(0, score), heard: heard + '  ·  ' + H.map(x => x.mark).join(' '), tips };
  }
  const T = words(text), H = words(heard);
  const pairs = align(T, H, (x, y) => x === y);
  const got = new Set(pairs.map(p => p[0]));
  const missing = T.filter((_, i) => !got.has(i));
  const extra = Math.max(0, H.length - pairs.length);
  const score = Math.max(0, Math.round(100 * (pairs.length - extra * 0.25) / T.length));
  const tips = missing.length ? [`Não reconheci: ${missing.slice(0, 5).map(x => `"${x}"`).join(', ')}. Ouça de novo e repita essa parte com calma.`] : [];
  return { ok: score >= 85, score, heard, tips };
}
export function warmAsr(onProgress) { return call({ type: 'warm', what: 'asr' }, { timeout: 60000, onProgress: p => { announce(p); onProgress && onProgress(p); } }).catch(() => {}); }
