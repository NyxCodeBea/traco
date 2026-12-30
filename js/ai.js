// Ponte com as IAs grátis do aparelho (ai-worker.js): voz britânica e correção da pronúncia.
import { localVoice, pcmFinishMp3, keyHook, geminiKey, checkPronunciation, geminiTranscribe } from './core.js';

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
export async function toMono16k(blob) {
  const AC = window.AudioContext || window.webkitAudioContext;
  const ctx = new AC();
  const buf = await ctx.decodeAudioData(await blob.arrayBuffer());
  try { ctx.close(); } catch {}
  const off = new OfflineAudioContext(1, Math.max(1, Math.ceil(buf.duration * 16000)), 16000);
  const src = off.createBufferSource(); src.buffer = buf; src.connect(off.destination); src.start();
  const out = await off.startRendering();
  return out.getChannelData(0);
}
// segundos com voz de verdade (para não "ouvir" algo numa gravação muda)
// detalhe técnico da gravação, mostrado em letra pequena quando algo dá errado (para diagnóstico)
async function recInfo(blob) {
  if (!blob) return 'gravação vazia (nenhum dado)';
  let dec = '?', pk = '?';
  try { const a = await toMono16k(blob); dec = (a.length / 16000).toFixed(1); let p = 0; for (let i = 0; i < a.length; i++) { const v = Math.abs(a[i]); if (v > p) p = v; } pk = p.toFixed(3); } catch (e) { dec = 'não abriu'; }
  return `${(blob.size / 1024).toFixed(0)} KB, ${blob.recSecs ? blob.recSecs.toFixed(1) : '?'} s gravados, ${dec} s lidos, volume ${pk}, ${blob.recType || blob.type || '?'}`;
}
function voicedSeconds(f32, recSecs) {
  // se o áudio decodificado for bem mais curto que a gravação, a leitura falhou: não dá para afirmar silêncio
  if (recSecs && f32.length / 16000 < recSecs * 0.6) return 99;
  const fr = 320; let peak = 0, n = 0;
  for (let i = 0; i < f32.length; i++) { const v = Math.abs(f32[i]); if (v > peak) peak = v; }
  const th = Math.max(0.012, peak * 0.12);
  for (let i = 0; i + fr <= f32.length; i += fr) { let e = 0; for (let j = i; j < i + fr; j++) e += f32[j] * f32[j]; if (Math.sqrt(e / fr) > th) n++; }
  return peak < 0.006 ? 0 : n * fr / 16000;
}
const SILENT_TIP = { ok: false, silent: true, score: 0, heard: '', tips: ['Não ouvi a sua voz. Grave de novo, falando perto do microfone, e só toque em Parar depois de terminar.'] };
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
// pinyin com acentos de um texto em chinês (para mostrar embaixo de frases que não estão no dicionário)
export async function pinyinText(text) { const P = await pinyinOf(text); return P.map(x => x.mark).join(' '); }
const TONE = { 1: '1º tom (alto e reto)', 2: '2º tom (sobe)', 3: '3º tom (desce e sobe)', 4: '4º tom (cai forte)', 5: 'tom neutro (curto)' };
const words = t => (t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[’`]/g, "'").match(/[a-z0-9']+/g) || []).map(x => x.replace(/^'+|'+$/g, ''));

// ---------- Groq (Whisper grande, grátis, na nuvem) ----------
// A chave fica só neste aparelho (como a do Gemini): fora do código, do backup e da nuvem.
const GROQ = 'traco.groq';
export function groqKey() { if (keyHook.get) return keyHook.get('groq'); try { return localStorage.getItem(GROQ) || ''; } catch { return ''; } }
export async function groqTranscribe(blob, lang, key = groqKey()) {
  const fd = new FormData();
  const type = (blob.type || 'audio/mp4').split(';')[0];
  const ext = /webm/.test(type) ? 'webm' : /ogg/.test(type) ? 'ogg' : /wav/.test(type) ? 'wav' : /mpeg|mp3/.test(type) ? 'mp3' : 'm4a';
  fd.append('file', blob, 'fala.' + ext);
  fd.append('model', 'whisper-large-v3');
  fd.append('language', lang === 'zh' ? 'zh' : 'en');
  fd.append('temperature', '0');
  fd.append('response_format', 'json');
  // pede caracteres simplificados sem dizer a frase esperada (para não "ajudar" a acertar)
  if (lang === 'zh') fd.append('prompt', '以下是普通话的句子，使用简体中文。');
  const ctl = new AbortController(); const t = setTimeout(() => ctl.abort(), 20000);
  let r;
  try { r = await fetch('https://api.groq.com/openai/v1/audio/transcriptions', { method: 'POST', headers: { Authorization: 'Bearer ' + key }, body: fd, signal: ctl.signal }); }
  catch (e) { throw new Error(e.name === 'AbortError' ? 'O Groq demorou demais.' : 'Sem internet para o Groq.'); }
  finally { clearTimeout(t); }
  if (!r.ok) {
    const err = new Error(r.status === 401 ? 'A chave do Groq não funcionou.' : r.status === 429 ? 'O limite grátis do Groq acabou por agora.' : 'O Groq falhou (' + r.status + ').');
    err.status = r.status; throw err;
  }
  return String((await r.json()).text || '').trim();
}

// Corrige a pronúncia: Groq (mais preciso) quando há chave; senão, ou se ele falhar, o Whisper do aparelho.
// nunca fica preso em "Ouvindo a sua gravação": com 35 s sem resposta, desiste e avisa
export function checkPron(blob, text, lang, onProgress) {
  let t;
  return Promise.race([
    checkPronInner(blob, text, lang, onProgress),
    new Promise((_, rej) => { t = setTimeout(() => rej(new Error('A correção demorou demais (internet lenta ou IA sem resposta).')), 35000); }),
  ]).finally(() => clearTimeout(t));
}
async function checkPronInner(blob, text, lang, onProgress) {
  if (!blob || !blob.size) return { ...SILENT_TIP, by: '', diag: await recInfo(null) };
  const silentOut = async () => ({ ...SILENT_TIP, by: '', diag: await recInfo(blob) });
  // 1º o Gemini: ele ouve a gravação sabendo a frase certa e entende sílabas curtas e sotaque de iniciante
  if (geminiKey()) {
    try {
      const pcm = await toMono16k(blob);
      const g = await checkPronunciation(pcm, text, lang);
      if (!g.heard.replace(/[\s.,!?。，！？]/g, '')) return silentOut();
      // não acertou: indica os sons da palavra que costumam confundir (abre "Como a boca faz")
      if (!g.ok && lang === 'zh') { try { g.bases = (await pinyinOf(text)).map(x => x.base); } catch {} }
      return { ...g, by: 'Gemini' };
    } catch (e) { /* sem cota ou sem internet: segue para o Groq ou o aparelho */ }
  }
  if (groqKey()) {
    try {
      const heard = await groqTranscribe(blob, lang);
      const r = await compare(text, heard, lang);
      if (!heard.replace(/[\s.,!?。，！？]/g, '')) return silentOut();
      return { ...r, by: 'Groq' };
    } catch (e) {
      const r = await checkLocal(blob, text, lang, onProgress);
      if (!r.heard) return silentOut();
      return { ...r, by: 'aparelho', note: e.message + ' Corrigi pelo aparelho.' };
    }
  }
  const r = await checkLocal(blob, text, lang, onProgress);
  if (!r.heard) return silentOut();
  return { ...r, by: 'aparelho' };
}

// Transcreve uma fala longa (monólogo): Groq se houver chave, senão o Whisper do aparelho.
export async function transcribe(blob, lang, onProgress) {
  if (!blob || !blob.size) throw new Error('A gravação não chegou. Grave de novo.');
  const silent = async () => Object.assign(new Error('Não ouvi a sua voz. Grave de novo, falando perto do microfone.'), { silent: true, diag: await recInfo(blob) });
  if (groqKey()) { try { const t = await groqTranscribe(blob, lang); if (t.replace(/[\s.,!?。，！？]/g, '')) return { text: t, by: 'Groq' }; } catch (e) { /* tenta o Gemini */ } }
  const audio = await toMono16k(blob);
  if (geminiKey()) { try { const t = await geminiTranscribe(audio, lang); if (t.replace(/[\s.,!?。，！？]/g, '')) return { text: t, by: 'Gemini' }; } catch (e) { /* cai para o aparelho */ } }
  const r = await call({ type: 'asr', audio, lang, long: true }, { timeout: 120000, onProgress: p => { announce(p); onProgress && onProgress(p); }, transfer: [audio.buffer] });
  if (!String(r.text || '').replace(/[\s.,!?。，！？]/g, '')) throw await silent();
  return { text: r.text, by: 'aparelho' };
}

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
    const missed = [...missing.map(x => x.ch), ...toneErr.map(([i]) => T[i].ch)];
    return { ok: score >= 85 && !toneErr.length, score: Math.max(0, score), heard: heard + '  ·  ' + H.map(x => x.mark).join(' '), tips, missed, bases: missing.map(x => x.base) };
  }
  const T = words(text), H = words(heard);
  const pairs = align(T, H, (x, y) => x === y);
  const got = new Set(pairs.map(p => p[0]));
  const missing = T.filter((_, i) => !got.has(i));
  const extra = Math.max(0, H.length - pairs.length);
  const score = Math.max(0, Math.round(100 * (pairs.length - extra * 0.25) / T.length));
  const tips = missing.length ? [`Não reconheci: ${missing.slice(0, 5).map(x => `"${x}"`).join(', ')}. Ouça de novo e repita essa parte com calma.`] : [];
  const STOP = new Set(['a', 'an', 'the', 'to', 'of', 'in', 'on', 'at', 'is', 'it', 'and', 'i', 'you', 'be', 'do', 'for', 'my', 'me']);
  const missed = [...new Set(missing.filter(w => !STOP.has(w) && w.length > 1))];
  return { ok: score >= 85, score, heard, tips, missed };
}
export function warmAsr(onProgress) { return call({ type: 'warm', what: 'asr' }, { timeout: 60000, onProgress: p => { announce(p); onProgress && onProgress(p); } }).catch(() => {}); }
