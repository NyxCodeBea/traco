// Armazenamento, revisão espaçada (FSRS), voz e gravação.
const KEY = 'traco.v1';
const F = window.FSRS;
const scheduler = F.fsrs({ enable_fuzz: true, request_retention: 0.9 });

export const RATING = { again: F.Rating.Again, hard: F.Rating.Hard, good: F.Rating.Good, easy: F.Rating.Easy };

// ---------- datas ----------
export function dayKey(d = new Date()) {
  const y = d.getFullYear(), m = String(d.getMonth() + 1).padStart(2, '0'), dd = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${dd}`;
}
export function dayNumber(d = new Date()) {
  return Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5);
}
export function langOfDay(d = new Date()) {
  const s = load();
  const k = dayKey(d);
  if (s.langOverride && s.langOverride.day === k) return s.langOverride.lang;
  return dayNumber(d) % 2 === 0 ? 'zh' : 'en';
}

// ---------- estado ----------
function fresh() {
  return {
    v: 1,
    created: new Date().toISOString(),
    cards: {},
    zhNext: 0,
    enShadowNext: 0,
    zhPhraseNext: 0,
    enWords: [],
    customShadow: [],
    diary: {},
    days: {},
    written: 0,
    shadowDone: 0,
    toneRight: 0,
    toneTotal: 0,
    newLog: {},
    langOverride: null,
    name: '',
  };
}
let cache = null;
export function load() {
  if (cache) return cache;
  try { cache = JSON.parse(localStorage.getItem(KEY)) || fresh(); } catch { cache = fresh(); }
  cache = { ...fresh(), ...cache };
  return cache;
}
const saveListeners = [];
export function onSave(fn) { saveListeners.push(fn); }
export function save(silent) {
  try { localStorage.setItem(KEY, JSON.stringify(cache)); } catch (e) { console.warn(e); }
  if (!silent) saveListeners.forEach(fn => { try { fn(); } catch {} });
}
// troca o estado inteiro (usado pela sincronização com a nuvem)
export function replaceState(data, silent = true) { cache = { ...fresh(), ...data }; save(silent); return cache; }
// Apaga deste aparelho tudo o que é do Traço (e só dele: os outros apps ficam no mesmo endereço).
// Ficam: as IAs de voz e pronúncia baixadas, as chaves do Gemini e do Groq (decisão dela: nunca apagar
// chave, para não ter de colar de novo) e o 'traco.dono', que a nuvem regrava.
const KEEP = k => k === 'traco.dono' || k.startsWith('traco.gemini') || k.startsWith('traco.groq');
export async function wipeLocal({ keys = false } = {}) {
  cache = fresh();
  try { Object.keys(localStorage).filter(k => k.startsWith('traco.') && (keys ? k !== 'traco.dono' : !KEEP(k))).forEach(k => localStorage.removeItem(k)); } catch {}
  try { if (dbp) { const d = await dbp.catch(() => null); d && d.close(); } } catch {}
  dbp = null;
  await new Promise(res => { try { const r = indexedDB.deleteDatabase('traco-audio'); r.onsuccess = r.onerror = r.onblocked = () => res(); } catch { res(); } });
}
export function update(fn) { const s = load(); fn(s); save(); return s; }

export function exportBackup() {
  const blob = new Blob([JSON.stringify(load(), null, 1)], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `traco-backup-${dayKey()}.json`;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}
export async function importBackup(file) {
  const data = JSON.parse(await file.text());
  if (!data || data.v !== 1 || typeof data.cards !== 'object') throw new Error('Este arquivo não é um backup do Traço.');
  cache = { ...fresh(), ...data };
  save();
}

// ---------- cartões ----------
function toCard(raw) {
  const c = { ...raw };
  c.due = new Date(c.due);
  if (c.last_review) c.last_review = new Date(c.last_review);
  return c;
}
export function addCard(id, kind, ref) {
  update(s => {
    if (s.cards[id]) return;
    const c = F.createEmptyCard(new Date());
    s.cards[id] = { id, kind, ref, fsrs: c, born: new Date().toISOString() };
  });
}
export function removeCard(id) { update(s => { delete s.cards[id]; }); }
// lang: só os cartões do idioma do dia ('en' ou 'zh'); sem lang, todos
export function dueCards(limit = 15, now = new Date(), lang) {
  const s = load();
  return Object.values(s.cards)
    .filter(c => new Date(c.fsrs.due) <= now && (!lang || c.kind === lang))
    .sort((a, b) => new Date(a.fsrs.due) - new Date(b.fsrs.due))
    .slice(0, limit);
}
export function dueCount(now = new Date(), lang) {
  return Object.values(load().cards).filter(c => new Date(c.fsrs.due) <= now && (!lang || c.kind === lang)).length;
}
// acertos recentes (últimos 40), para deixar a dificuldade na medida: nem fácil demais, nem difícil demais
export function trackAcc(ok) { update(s => { s.acc = [...(s.acc || []), ok ? 1 : 0].slice(-40); }); }
export function pace() {
  const a = load().acc || [];
  const rate = a.length ? a.reduce((x, y) => x + y, 0) / a.length : null;
  // revisões acumuladas: revisão em dia vale mais do que coisa nova (para os caracteres novos)
  const due = dueHook.get ? dueHook.get() : dueCount();
  if (due >= 50) return { rate, n: a.length, mode: 'revisar', label: 'Revisões em dia primeiro', zhNew: 0, enVocab: 3, tip: `Há ${due} cartões esperando: o app para os caracteres novos até as revisões baixarem.` };
  if (due >= 30) return { rate, n: a.length, mode: 'segurar', label: 'Segurando um pouco', zhNew: 2, enVocab: 3, tip: `Há ${due} cartões esperando: entram menos caracteres novos até as revisões baixarem.` };
  // começo: devagar. Só acelera com bastante treino e muito acerto.
  if (rate == null || a.length < 15) return { rate, n: a.length, mode: 'começo', label: 'Começando devagar', zhNew: 3, enVocab: 3, tip: 'No começo, poucas coisas novas por dia.' };
  if (rate < 0.6) return { rate, n: a.length, mode: 'devagar', label: 'Mais devagar', zhNew: 3, enVocab: 3, tip: 'Você está errando bastante: o app segura as coisas novas e revisa mais.' };
  if (rate > 0.8 && a.length >= 30) return { rate, n: a.length, mode: 'acelerar', label: 'Pode acelerar um pouco', zhNew: 4, enVocab: 5, tip: 'Está fácil: entra um pouco mais de coisa nova.' };
  return { rate, n: a.length, mode: 'medida', label: 'Na medida', zhNew: 3, enVocab: 4, tip: 'Você acerta entre 60% e 80%: é o ponto em que mais se aprende.' };
}
export function grade(id, rating) {
  trackAcc(rating !== RATING.again);
  update(s => {
    const item = s.cards[id];
    if (!item) return;
    const res = scheduler.next(toCard(item.fsrs), new Date(), rating);
    item.fsrs = res.card;
  });
}
export function cardStats() {
  const all = Object.values(load().cards);
  const learned = all.filter(c => c.fsrs.reps > 0 && c.fsrs.state === F.State.Review).length;
  return { total: all.length, learned, zh: all.filter(c => c.kind === 'zh').length, en: all.filter(c => c.kind === 'en').length };
}

export function markNew(lang, n = 1) {
  update(s => {
    const k = dayKey();
    s.newLog[k] = s.newLog[k] || { zh: 0, en: 0 };
    s.newLog[k][lang] += n;
  });
}
export function newToday(lang) { const l = load().newLog[dayKey()]; return l ? l[lang] : 0; }

// habilidade de cada parte do treino (para o plano da semana)
export const SKILLS = ['escuta', 'fala', 'leitura', 'escrita', 'vocab', 'gramatica'];
export const SKILL_NAME = { escuta: 'Escuta', fala: 'Fala', leitura: 'Leitura', escrita: 'Escrita', vocab: 'Vocabulário', gramatica: 'Gramática' };
const KIND_SKILL = { listen: 'escuta', redu: 'escuta', ear: 'escuta', themeListen: 'escuta', tones: 'escuta', phrases: 'escuta',
  speak: 'fala', blocos: 'fala', chat: 'fala', mono: 'fala', speakmin: 'fala', shadow: 'fala', toneSpeak: 'fala', sons: 'fala', handsfree: 'fala',
  read: 'leitura', themeMark: 'leitura',
  write: 'escrita', caderno: 'escrita', folha: 'escrita', diary: 'escrita', chattext: 'escrita',
  drill: 'gramatica', mverbo: 'gramatica', build: 'gramatica', mistakes: 'gramatica' };
export function skillOf(kind) { return KIND_SKILL[kind] || 'vocab'; }
export function finishDay(lang, seconds, skill) {
  update(s => {
    const k = dayKey();
    const prev = s.days[k] || { secs: 0, langs: [] };
    prev.secs += seconds;
    if (!prev.langs.includes(lang)) prev.langs.push(lang);
    if (skill) { prev.sk = prev.sk || {}; const l = prev.sk[lang] = prev.sk[lang] || {}; l[skill] = (l[skill] || 0) + seconds; }
    s.days[k] = prev;
  });
}
// estudo feito fora do app (aula, vídeo, livro): conta no dia, nas horas e na habilidade
export function logOutside({ lang, skill, min, what, day }) {
  update(s => {
    const k = day || dayKey(), secs = Math.round(min * 60);
    const prev = s.days[k] || { secs: 0, langs: [] };
    prev.secs += secs;
    if (!prev.langs.includes(lang)) prev.langs.push(lang);
    prev.sk = prev.sk || {}; const l = prev.sk[lang] = prev.sk[lang] || {}; l[skill] = (l[skill] || 0) + secs;
    prev.ext = [...(prev.ext || []), { lang, skill, min, what: what || '', at: new Date().toISOString() }];
    s.days[k] = prev;
  });
}
// férias: dias que não quebram a sequência nem o tema da semana
export function inVacation(k, s = load()) { return (s.vacations || []).some(v => k >= v.from && k <= v.to); }
export function activeVacation(s = load()) { const k = dayKey(); return (s.vacations || []).find(v => v.to >= k) || null; }
export const PROTECT_PER_MONTH = 2;
// sequência com proteções (2 por mês, usadas sozinhas num dia parado) e férias
export function streakInfo(s = load()) {
  const days = s.days || {}, keys = Object.keys(days).sort();
  const today = dayKey(), used = {}, protectedDays = new Set();
  let run = 0, best = 0;
  if (keys.length) {
    const d = new Date(keys[0] + 'T12:00');
    for (let g = 0; g < 4000; g++) {
      const k = dayKey(d);
      if (k > today) break;
      if (days[k]) { run++; best = Math.max(best, run); }
      else if (k === today) { /* hoje ainda dá tempo */ }
      else if (inVacation(k, s)) { /* férias seguram */ }
      else if (run > 0 && (used[k.slice(0, 7)] || 0) < PROTECT_PER_MONTH) { used[k.slice(0, 7)] = (used[k.slice(0, 7)] || 0) + 1; protectedDays.add(k); }
      else run = 0;
      d.setDate(d.getDate() + 1);
    }
  }
  best = Math.max(best, s.bestStreak || 0);
  return { streak: run, best, protectedDays, protectLeft: PROTECT_PER_MONTH - (used[today.slice(0, 7)] || 0) };
}
export function streak() { return streakInfo().streak; }

// ---------- voz ----------
// Com a chave do Gemini: áudio de verdade (voz do Gemini), guardado no aparelho e tocado
// por um elemento <audio> (funciona no modo silencioso). Sem chave: voz do sistema.
export const soundLog = [];
export function setAudioSession(t) { try { if (navigator.audioSession && navigator.audioSession.type !== t) navigator.audioSession.type = t; } catch {} }
export function audioSessionType() { try { return navigator.audioSession ? navigator.audioSession.type : 'não existe neste iPhone'; } catch { return '?'; } }
setAudioSession('playback');
function slog(m) { soundLog.push(new Date().toLocaleTimeString('pt-BR') + '  ' + m); if (soundLog.length > 40) soundLog.shift(); }
let voices = [];
function loadVoices() { voices = window.speechSynthesis ? speechSynthesis.getVoices() : []; }
if (window.speechSynthesis) { loadVoices(); speechSynthesis.onvoiceschanged = loadVoices; }
// sempre voz feminina, para não trocar de homem para mulher no meio do estudo
const FEMALE = /(kate|serena|stephanie|martha|sonia|libby|maisie|moira|karen|samantha|ava|allison|susan|zoe|tessa|fiona|victoria|tingting|ting-ting|lili|li-li|meijia|mei-jia|yaoyao|xiaoxiao|huihui|female|woman)/i;
const MALE = /(daniel|arthur|oliver|rishi|fred|aaron|alex|tom|gordon|lee|reed|eddy|rocko|grandpa|li-mu|limu|yu-shu|yushu|kangkang|yunyang|yunxi|male|man\b)/i;
function pickVoice(lang) {
  const want = lang === 'zh' ? ['zh-CN', 'zh'] : ['en-GB', 'en-IE', 'en-AU', 'en'];
  for (const w of want) {
    const list = voices.filter(v => v.lang && v.lang.replace('_', '-').startsWith(w));
    const v = list.find(v => FEMALE.test(v.name)) || list.find(v => !MALE.test(v.name));
    if (v) return v;
  }
  return null;
}
export function canSpeak() { return 'speechSynthesis' in window || !!geminiKey(); }

const player = document.createElement('audio');
player.preload = 'auto';
player.setAttribute('playsinline', '');
player.setAttribute('webkit-playsinline', '');
document.addEventListener('DOMContentLoaded', () => document.body.appendChild(player));
if (document.body) document.body.appendChild(player);
const SILENT = 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAIA+AAACABAAZGF0YQAAAAA=';

function prime() {
  // chamado de dentro do toque: libera o elemento de áudio para tocar depois
  if (recActive) return;
  try { player.muted = false; player.src = SILENT; const p = player.play(); if (p) p.catch(e => { if (e.name !== 'AbortError') slog('liberar áudio: ' + e.name); }); } catch (e) { slog('liberar áudio: ' + e.name); }
}
let unlocked = false;
function unlock() {
  if (unlocked) return;
  unlocked = true;
  prime();
  try { if (window.speechSynthesis) { const u = new SpeechSynthesisUtterance(' '); u.volume = 0; speechSynthesis.speak(u); } } catch {}
}
['touchend', 'click'].forEach(ev => window.addEventListener(ev, unlock, { capture: true, passive: true }));

let current = null;
function systemSpeak(text, lang, rate) {
  return new Promise(resolve => {
    if (!window.speechSynthesis) { slog('voz do iPhone: não existe neste navegador'); return resolve(false); }
    if (!voices.length) loadVoices();
    if (speechSynthesis.speaking || speechSynthesis.pending) speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = lang === 'zh' ? 'zh-CN' : 'en-GB';
    const v = pickVoice(lang);
    if (v) u.voice = v;
    u.rate = Math.max(0.5, rate * (lang === 'zh' ? 0.9 : 1));
    u.volume = 1;
    slog(`voz do iPhone: ${voices.length} vozes, usando ${v ? v.name : 'padrão'}`);
    let done = false, started = false;
    const end = ok => { if (!done) { done = true; if (current === end) current = null; resolve(ok); } };
    current = end;
    u.onstart = () => { started = true; slog('voz do iPhone: começou a falar'); };
    u.onend = () => end(true);
    u.onerror = e => { slog('voz do iPhone: erro ' + (e.error || '')); end(false); };
    speechSynthesis.speak(u);
    if (speechSynthesis.paused) speechSynthesis.resume();
    setTimeout(() => { if (!started) slog('voz do iPhone: não começou'); end(started); }, 1500 + text.length * 180);
  });
}

// --- cache de áudio (IndexedDB)
let dbp = null;
function db() {
  if (!dbp) dbp = new Promise((res, rej) => {
    const r = indexedDB.open('traco-audio', 2);
    r.onupgradeneeded = () => { if (!r.result.objectStoreNames.contains('a')) r.result.createObjectStore('a'); };
    r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error);
  });
  return dbp;
}
// guarda o áudio como texto base64 (o Safari às vezes perde Blob guardado)
async function cacheGet(k) { try { const d = await db(); return await new Promise(res => { const q = d.transaction('a').objectStore('a').get(k); q.onsuccess = () => res(typeof q.result === 'string' ? q.result : null); q.onerror = () => res(null); }); } catch { return null; } }
async function cachePut(k, v) { try { const d = await db(); d.transaction('a', 'readwrite').objectStore('a').put(v, k); } catch {} }

// PCM do Gemini -> MP3 (comprimido toca no modo silencioso do iPhone)
function pcmToMp3B64(b64, rate = 24000) {
  const L = window.lamejs;
  if (!L || !L.Mp3Encoder) return null;
  const bin = atob(b64);
  const n = bin.length >> 1;
  const pcm = new Int16Array(n);
  for (let i = 0; i < n; i++) { const v = bin.charCodeAt(2 * i) | (bin.charCodeAt(2 * i + 1) << 8); pcm[i] = v > 32767 ? v - 65536 : v; }
  return pcmFinish(trimTailNoise(pcm, rate), rate);
}
// O Gemini às vezes termina o áudio com um chiado alto (ruído largo, mais forte que a fala).
// Procura no fim um trecho alto e "plano" (ruído) depois da última fala e corta a partir dele.
function flatness(x) {
  const N = 256, re = new Float64Array(N), im = new Float64Array(N);
  for (let i = 0; i < N; i++) re[i] = (x[i] || 0) * (0.5 - 0.5 * Math.cos(2 * Math.PI * i / (N - 1)));
  for (let i = 1, j = 0; i < N; i++) { let b = N >> 1; for (; j & b; b >>= 1) j ^= b; j ^= b; if (i < j) { [re[i], re[j]] = [re[j], re[i]]; } }
  for (let len = 2; len <= N; len <<= 1) { const a = -2 * Math.PI / len; for (let i = 0; i < N; i += len) for (let k = 0; k < len / 2; k++) { const c = Math.cos(a * k), s = Math.sin(a * k), u = i + k, v = u + len / 2; const tr = re[v] * c - im[v] * s, ti = re[v] * s + im[v] * c; re[v] = re[u] - tr; im[v] = im[u] - ti; re[u] += tr; im[u] += ti; } }
  let lg = 0, ar = 0; for (let k = 1; k < N / 2; k++) { const m = Math.hypot(re[k], im[k]) + 1e-9; lg += Math.log(m); ar += m; }
  const K = N / 2 - 1; return Math.exp(lg / K) / (ar / K);
}
export function trimTailNoise(pcm, rate = 24000) {
  const fr = Math.round(rate * 0.01), n = pcm.length, frames = Math.floor(n / fr);
  const db = [], fl = [];
  for (let f = 0; f < frames; f++) {
    let e = 0; for (let i = 0; i < fr; i++) { const v = pcm[f * fr + i] / 32768; e += v * v; }
    db.push(10 * Math.log10(e / fr + 1e-12));
    fl.push(db[f] > -45 ? flatness(Float32Array.from(pcm.subarray(f * fr, f * fr + 256), v => v / 32768)) : 1);
  }
  // nível da fala: o pico dos trechos com som de voz (pouco "planos")
  let peak = -99; for (let f = 0; f < frames; f++) if (fl[f] < 0.3 && db[f] > peak) peak = db[f];
  if (peak < -60) return pcm;
  const isNoise = f => fl[f] > 0.4 && db[f] > Math.max(peak - 6, -30);
  const isSpeech = f => fl[f] < 0.3 && db[f] > peak - 30;
  let last = -1; for (let f = frames - 1; f >= Math.max(0, frames - 150); f--) if (isSpeech(f)) { last = f; break; }
  if (last < 0) return pcm;
  let first = -1; for (let f = last + 1; f < frames; f++) if (isNoise(f)) { first = f; break; }
  if (first < 0) return pcm;
  // corta no último ponto silencioso antes do chiado (ou no início dele)
  let cut = first; for (let f = first - 1; f > last && f >= first - 8; f--) if (db[f] < peak - 25) { cut = f; break; }
  slog(`voz do Gemini: chiado no fim cortado (${Math.round((n - cut * fr) / rate * 1000)} ms)`);
  return pcm.subarray(0, cut * fr);
}
export function pcmFinishMp3(pcm, rate) { return pcmFinish(pcm, rate); }
function pcmFinish(pcm0, rate) {
  const n = pcm0.length, pcm = Int16Array.from(pcm0);
  // suaviza 15 ms no começo e 40 ms no fim e acrescenta 250 ms de silêncio: evita estalo ao terminar
  const fin = Math.min(n, Math.round(rate * 0.015)), fout = Math.min(n, Math.round(rate * 0.04));
  for (let i = 0; i < fin; i++) pcm[i] = Math.round(pcm[i] * (i / fin));
  for (let i = 0; i < fout; i++) pcm[n - 1 - i] = Math.round(pcm[n - 1 - i] * (i / fout));
  const pad = new Int16Array(n + Math.round(rate * 0.25)); pad.set(pcm);
  return encodeMp3(pad, rate);
}
function encodeMp3(pcm, rate) {
  const L = window.lamejs; const n = pcm.length;
  const enc = new L.Mp3Encoder(1, rate, 64);
  const chunks = [];
  for (let i = 0; i < n; i += 1152) { const b = enc.encodeBuffer(pcm.subarray(i, i + 1152)); if (b.length) chunks.push(b); }
  const end = enc.flush(); if (end.length) chunks.push(end);
  let str = '';
  for (const c0 of chunks) { const c = new Uint8Array(c0.buffer, c0.byteOffset, c0.length); for (let i = 0; i < c.length; i += 8192) str += String.fromCharCode.apply(null, c.subarray(i, i + 8192)); }
  return btoa(str);
}
function pcmToWavB64(b64, rate = 24000) {
  const bin = atob(b64); const n = bin.length;
  const h = new DataView(new ArrayBuffer(44));
  const w = (o, s) => { for (let i = 0; i < s.length; i++) h.setUint8(o + i, s.charCodeAt(i)); };
  w(0, 'RIFF'); h.setUint32(4, 36 + n, true); w(8, 'WAVE'); w(12, 'fmt ');
  h.setUint32(16, 16, true); h.setUint16(20, 1, true); h.setUint16(22, 1, true);
  h.setUint32(24, rate, true); h.setUint32(28, rate * 2, true); h.setUint16(32, 2, true); h.setUint16(34, 16, true);
  w(36, 'data'); h.setUint32(40, n, true);
  let head = ''; for (let i = 0; i < 44; i++) head += String.fromCharCode(h.getUint8(i));
  return btoa(head + bin);
}

const TTS_OFF = 'traco.tts.off';
const TTS_BLOCK = 'traco.tts.block';
// pausa antiga (versões até 1.7.0) travava todas as vozes: apaga
try { localStorage.removeItem(TTS_OFF); } catch {}
// só está "sem voz" quando TODOS os modelos de voz estão sem cota
export function ttsBlocked() {
  try {
    const list = JSON.parse(localStorage.getItem('traco.gemini.ttslist') || 'null');
    if (!list || !list.length) return false;
    const b = blocks(); return list.every(m => (b[m] || 0) > Date.now());
  } catch { return false; }
}
export function resetTts() { try { [TTS_OFF, TTS_BLOCK, GKEY + '.tts', GKEY + '.ttslist'].forEach(k => localStorage.removeItem(k)); } catch {} }
function blocks() { try { return JSON.parse(localStorage.getItem(TTS_BLOCK) || '{}'); } catch { return {}; } }
function blockModel(m, ms) { const b = blocks(); b[m] = Date.now() + ms; try { localStorage.setItem(TTS_BLOCK, JSON.stringify(b)); } catch {} }
// "Please retry in 15h53m8.9s" -> milissegundos
function retryMs(raw) {
  const m = String(raw || '').match(/retry in ([\d.hms]+)/i); if (!m) return 0;
  let t = 0; for (const [, n, u] of m[1].matchAll(/([\d.]+)([hms])/g)) t += n * (u === 'h' ? 3600e3 : u === 'm' ? 60e3 : 1e3);
  return t;
}
// Cada modelo de voz tem a sua própria cota diária. Quando um acaba, o app passa para o próximo.
async function ttsModels() {
  try { const c = JSON.parse(localStorage.getItem(GKEY + '.ttslist') || 'null'); if (c && c.length) return c; } catch {}
  const data = await gfetch('/models?pageSize=200');
  const names = (data.models || []).filter(m => (m.supportedGenerationMethods || []).includes('generateContent')).map(m => m.name.replace('models/', '')).filter(n => /tts/.test(n));
  slog('modelos de voz da chave: ' + (names.join(', ') || 'nenhum'));
  const ver = n => Number((n.match(/gemini-(\d+(?:\.\d+)?)/) || [0, 0])[1]);
  const rank = n => (/lite/.test(n) ? 1 : 0) + (/pro/.test(n) ? 2 : 0);
  const list = names.sort((a, b) => rank(a) - rank(b) || ver(b) - ver(a));
  if (!list.length) throw new Error('A sua chave não tem modelo de voz liberado.');
  localStorage.setItem(GKEY + '.ttslist', JSON.stringify(list));
  return list;
}
// Guarda dos áudios na nuvem (preenchida por cloud.js quando há conta): cada frase é gerada uma vez só.
export const audioCloud = { get: null, put: null };
// Voz grátis no aparelho (preenchida por ai.js): devolve MP3 em base64 ou null.
export const localVoice = { make: null };
// Instrução separada da fala (formato do Google): sem isso a voz lê a instrução em voz alta.
// Palavra curta: 1 ou 2 caracteres chineses, ou uma palavra em inglês
export function isShort(text, lang) { return lang === 'zh' ? (text.match(/[\u4e00-\u9fff]/g) || []).length <= 2 && !/[，。！？,.!?]/.test(text.replace(/[。.]$/, '')) : text.trim().split(/\s+/).length <= 2; }
// Quantas sílabas/palavras o áudio deveria ter (para descartar áudio que inventou frase)
function units(text, lang) { return lang === 'zh' ? Math.max(1, (text.match(/[\u4e00-\u9fff]/g) || []).length) : Math.max(1, text.trim().split(/\s+/).length); }
export function ttsPrompt(text, lang) {
  if (isShort(text, lang)) {
    // sem "professor": só a palavra, uma vez (antes ele inventava frases de exemplo)
    return `# AUDIO PROFILE: Dictionary pronunciation recording\n### DIRECTOR'S NOTES\nSay ONLY the transcript, exactly once, then stop. It is a single ${lang === 'zh' ? 'Mandarin word' : 'English word'}. Do not add any other word, example, sentence or explanation.\nAccent: ${lang === 'zh' ? 'Standard Mandarin Chinese, clear tone.' : 'Standard Southern British English (RP).'}\n#### TRANSCRIPT\n${text}`;
  }
  const accent = lang === 'zh' ? 'Standard Mandarin Chinese (Putonghua), clear tones.' : 'Standard Southern British English (RP), as a London teacher.';
  const pace = lang === 'zh' ? 'Slow and very clear, for an absolute beginner: a tiny pause between words, every tone clearly pronounced.' : 'Natural, unhurried.';
  return `# AUDIO PROFILE: Language teacher\n### DIRECTOR'S NOTES\nStyle: Clear, calm and natural, for a student who is learning.\nPace: ${pace}\nAccent: ${accent}\nOnly read the transcript below. Never read these notes.\n#### TRANSCRIPT\n${text}`;
}
const inflight = new Map();
let lastTtsError = '';
// palavras curtas ganharam chave nova (v5): os áudios antigos podiam ter uma frase inventada
const ak = (text, lang) => (isShort(text, lang) ? 'mp3w5|' : lang === 'en' ? 'mp3gb3|' : 'mp3v3|') + lang + '|' + text;
// pacote de áudios pronto, publicado junto com o app (pasta audio/): baixa direto, sem gerar nada
let packIdx = null;
async function packGet(k) {
  try {
    if (!packIdx) packIdx = fetch(new URL('../audio/index.json', import.meta.url)).then(r => r.ok ? r.json() : []).then(a => new Set(a)).catch(() => new Set());
    const set = await packIdx;
    const h = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(k));
    const name = [...new Uint8Array(h)].map(b => b.toString(16).padStart(2, '0')).join('');
    if (!set.has(name)) return null;
    const r = await fetch(new URL(`../audio/${name}.mp3`, import.meta.url)); if (!r.ok) return null;
    const bytes = new Uint8Array(await r.arrayBuffer());
    let str = ''; for (let i = 0; i < bytes.length; i += 8192) str += String.fromCharCode.apply(null, bytes.subarray(i, i + 8192));
    return btoa(str);
  } catch { return null; }
}
export async function hasAudio(text, lang) { return !!(await cacheGet(ak(text, lang))); }
export async function geminiAudio(text, lang) {
  const k = ak(text, lang);
  const hit = await cacheGet(k);
  if (hit) return hit;
  if (inflight.has(k)) return inflight.get(k);
  const job = (async () => {
    try {
      const pk = await packGet(k);
      if (pk) { await cachePut(k, pk); slog('áudio veio do pacote do app'); return pk; }
      if (audioCloud.get) {
        const c = await audioCloud.get(k).catch(() => null);
        if (c) { await cachePut(k, c); slog('áudio veio da nuvem'); return c; }
      }
      if (localVoice.make && lang === 'en') {
        const mp3 = await localVoice.make(text, lang).catch(e => { slog('voz grátis: ' + e.message); return null; });
        if (mp3) {
          slog('voz britânica grátis (no aparelho): pronta');
          await cachePut(k, mp3);
          if (audioCloud.put) audioCloud.put(k, mp3).catch(() => {});
          return mp3;
        }
      }
      if (!geminiKey()) return null;
      if (ttsBlocked()) { slog('voz do Gemini: todas as cotas de hoje acabaram'); return null; }
      const models = await ttsModels();
      const b = blocks();
      let last = null, bad = 0; const queue = [...models];
      for (let qi = 0; qi < queue.length; qi++) {
        const model = queue[qi];
        if ((b[model] || 0) > Date.now()) continue;
        try {
          const data = await gfetch(`/models/${model}:generateContent`, {
            contents: [{ parts: [{ text: ttsPrompt(text, lang) }] }],
            generationConfig: { responseModalities: ['AUDIO'], speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: lang === 'zh' ? 'Leda' : 'Aoede' } } } },
          });
          const part = (data.candidates?.[0]?.content?.parts || []).find(p => p.inlineData?.data);
          if (!part) { slog('voz do Gemini (' + model + '): resposta sem áudio'); blockModel(model, 15 * 60e3); continue; }
          const rate = Number((part.inlineData.mimeType || '').match(/rate=(\d+)/)?.[1] || 24000);
          const secs = part.inlineData.data.length * 0.75 / 2 / rate;
          const maxSecs = 1.6 + units(text, lang) * (lang === 'zh' ? 0.6 : 0.7);
          if (secs > maxSecs) { slog(`voz do Gemini (${model}): áudio de ${secs.toFixed(1)} s para "${text}", longo demais (inventou palavras), descartado`); bad++; if (bad <= 2) queue.push(model); continue; }
          const mp3 = pcmToMp3B64(part.inlineData.data, rate);
          if (!mp3) { slog('MP3: codificador não carregou'); return null; }
          slog(`voz do Gemini (${model}): MP3 pronto, ${Math.round(mp3.length / 1365)} KB`);
          await cachePut(k, mp3);
          if (audioCloud.put) audioCloud.put(k, mp3).catch(() => {});
          return mp3;
        } catch (e) {
          last = e;
          if (!e.status) throw e; // sem internet: não adianta tentar outro modelo
          const ms = e.status === 429 ? (retryMs(e.raw) || 3 * 3600e3) : 6 * 3600e3;
          blockModel(model, ms);
          slog(`voz do Gemini (${model}): ${e.status === 429 ? 'cota de hoje acabou' : 'erro ' + e.status}, tentando o próximo modelo`);
        }
      }
      lastTtsError = 'quota';
      document.dispatchEvent(new CustomEvent('traco:tts-fallback', { detail: 'quota' }));
      slog('voz do Gemini: todas as cotas de hoje acabaram' + (last ? ' (' + (last.raw || last.message).slice(0, 80) + ')' : ''));
      return null;
    } catch (e) {
      lastTtsError = e.raw || e.message;
      slog('voz do Gemini: erro ' + (e.status || '') + ' ' + (e.raw || e.message));
      document.dispatchEvent(new CustomEvent('traco:tts-fallback', { detail: e.raw || e.message }));
      return null;
    } finally { inflight.delete(k); }
  })();
  inflight.set(k, job);
  return job;
}
export function prefetchAudio(items) {
  // o pacote do app e a nuvem não gastam cota; geminiAudio tenta esses antes da voz do Gemini
  let chain = Promise.resolve();
  for (const [text, lang] of items) chain = chain.then(() => geminiAudio(text, lang)).catch(() => {});
}

function playSrc(src, rate) {
  return new Promise(resolve => {
    let settled = false;
    const done = ok => { if (!settled) { settled = true; if (current === done) current = null; resolve(ok); } };
    current = done;
    player.onended = () => done(true);
    player.onerror = () => { slog('tocar: o iPhone não abriu o áudio (' + (player.error && player.error.code) + ')'); done(false); };
    player.src = src;
    player.playbackRate = rate; player.defaultPlaybackRate = rate;
    player.preservesPitch = true; player.webkitPreservesPitch = true;
    const p = player.play();
    if (p) p.then(() => { player.playbackRate = rate; slog('tocando'); })
      .catch(e => { slog('tocar: bloqueado pelo iPhone (' + e.name + ')'); done(false); });
    setTimeout(() => done(true), 30000);
  });
}
let speakSeq = 0;
export function stopSpeaking() {
  speakSeq++;
  if (current) { const c = current; current = null; c(false); }
  try { if (!player.paused) { player.pause(); player.currentTime = 0; } } catch {}
  try { if (window.speechSynthesis && (speechSynthesis.speaking || speechSynthesis.pending)) speechSynthesis.cancel(); } catch {}
}
export let lastVoice = '';
export async function speak(text, lang, rate = 1) {
  // trava de gravação esquecida (gravação que já acabou): solta, senão nenhum som toca mais
  if (recActive && !(activeRec && activeRec.stream && activeRec.stream.active)) recActive = false;
  if (!text || recActive) return;
  // mandarim mais lento: frase bem mais devagar, palavra solta um pouco
  if (lang === 'zh') rate = Math.max(0.5, rate * (isShort(text, lang) ? 0.85 : 0.75));
  stopSpeaking();
  const my = speakSeq;
  setAudioSession('playback');
  const cached = await cacheGet(ak(text, lang));
  if (cached || geminiKey() || (lang === 'en' && localVoice.make && localStorage.getItem('traco.localvoice') !== 'off') || (audioCloud.get && localStorage.getItem('traco.cloud'))) {
    const slow = setTimeout(() => document.dispatchEvent(new CustomEvent('traco:loading-audio')), 700);
    // nunca espera muito: se o áudio não chega em 5 s, fala com a voz do aparelho agora
    // (o áudio continua sendo preparado e fica guardado para a próxima vez)
    let tmo; const mp3 = await Promise.race([geminiAudio(text, lang).catch(() => null), new Promise(res => { tmo = setTimeout(() => res(null), cached ? 15000 : 5000); })]);
    clearTimeout(tmo);
    clearTimeout(slow);
    if (my !== speakSeq) return; // ela já tocou em outra coisa: não tocar este por cima
    if (mp3 && await playSrc('data:audio/mpeg;base64,' + mp3, rate)) { lastVoice = 'gemini'; return; }
  }
  if (my !== speakSeq) return;
  lastVoice = 'sistema';
  await systemSpeak(text, lang, rate);
}
export async function playRecording(blob) {
  const b64 = await new Promise(res => { const r = new FileReader(); r.onload = () => res(r.result); r.readAsDataURL(blob); });
  return playSrc(b64, 1);
}

// ---------- gravação ----------
// Gravação. Enquanto grava, nada mais mexe no som (senão o iPhone corta a gravação).
export let recActive = false;
let activeRec = null;
export class Recorder {
  // raw: sem filtro de ruído e de eco, para medir a melodia da voz (o filtro deforma a altura do som)
  constructor(opts = {}) { this.raw = !!opts.raw; this.stream = null; this.rec = null; this.chunks = []; this.url = null; this.blob = null; }
  static supported() { return !!(navigator.mediaDevices && window.MediaRecorder); }
  async start() {
    stopSpeaking();
    this.blob = null; this.cut = false;
    if (this.url) { URL.revokeObjectURL(this.url); this.url = null; }
    setAudioSession('play-and-record');
    if (!this.stream || !this.stream.active) this.stream = await navigator.mediaDevices.getUserMedia({ audio: this.raw ? { echoCancellation: false, noiseSuppression: false, autoGainControl: false } : { echoCancellation: true, noiseSuppression: true } });
    this.chunks = [];
    this.rec = new MediaRecorder(this.stream);
    this.rec.ondataavailable = e => e.data && e.data.size && this.chunks.push(e.data);
    // se o iPhone parar a gravação sozinho, guarda o que já foi gravado
    this.rec.onstop = () => { if (recActive) { this.cut = true; this.finish(); } };
    this.rec.start();
    recActive = true; activeRec = this;
    this.t0 = Date.now();
  }
  finish() {
    if (this.blob && !recActive) { this.release(); return; }
    recActive = false;
    this.release();
    if (this.chunks.length) {
      this.blob = new Blob(this.chunks, { type: (this.rec && this.rec.mimeType) || 'audio/mp4' });
      this.blob.recSecs = (Date.now() - (this.t0 || Date.now())) / 1000;
      this.blob.recType = (this.rec && this.rec.mimeType) || '?';
      this.url = URL.createObjectURL(this.blob);
    }
  }
  stop() {
    return new Promise(resolve => {
      if (!this.rec || this.rec.state === 'inactive') { if (recActive || !this.blob) this.finish(); return resolve(this.url); }
      // o iPhone às vezes entrega o último pedaço do áudio só depois do "stop": espera até 1,5 s por ele
      let stopped = false;
      const done = () => { this.finish(); resolve(this.url); };
      this.rec.ondataavailable = e => { if (e.data && e.data.size) this.chunks.push(e.data); if (stopped) done(); };
      this.rec.onstop = () => { stopped = true; if (this.chunks.length) done(); else setTimeout(() => { if (!this.blob) done(); }, 1500); };
      try { this.rec.stop(); } catch { done(); }
    });
  }
  play() {
    if (!this.url) return Promise.resolve();
    return fetch(this.url).then(r => r.blob()).then(b => playRecording(b)).catch(() => {});
  }
  release() {
    recActive = false;
    if (this.stream) this.stream.getTracks().forEach(t => t.stop());
    this.stream = null;
    setAudioSession('playback');
  }
}

// ---------- caracteres ----------
export function charLoader(char, onLoad, onError) {
  fetch(`hanzi/${char.codePointAt(0).toString(16)}.json`).then(r => { if (!r.ok) throw new Error(); return r.json(); }).then(onLoad).catch(onError);
}

// ---------- Gemini (conversa) ----------
// As chaves ficam no cofre (vault.js): criptografadas no progresso e abertas só na memória.
const GKEY = 'traco.gemini';
const GBASE = 'https://generativelanguage.googleapis.com/v1beta';
export const keyHook = { get: null };
export const dueHook = { get: null }; // o método diz quantas revisões estão esperando
export function geminiKey() { if (keyHook.get) return keyHook.get('gemini'); try { return localStorage.getItem(GKEY) || ''; } catch { return ''; } }
export function forgetGeminiModel() { try { localStorage.removeItem(GKEY + '.model'); localStorage.removeItem('traco.gemini.think2'); } catch {} }
// testa uma chave antes de guardar
export async function geminiTest(key) { await gfetch('/models?pageSize=1', null, key); }
function friendlyError(status, msg) {
  if (status === 400 && /key/i.test(msg)) return 'A chave não funcionou. Confira se copiou a chave inteira.';
  if (status === 401 || status === 403) return 'A chave não tem permissão. Gere outra no Google AI Studio.';
  if (status === 429) return 'O limite gratuito do Gemini acabou por agora. Tente de novo mais tarde.';
  if (status >= 500) return 'O Gemini está instável agora. Tente de novo em alguns minutos.';
  return 'Não deu para falar com o Gemini. Confira a internet e tente de novo.';
}
// respostas mais rápidas: pede ao modelo para responder sem "pensar" antes (correções, chat, transcrição).
// Se o modelo não aceitar essa opção, lembra e não pede mais.
const NOTHINK = 'traco.gemini.think2'; // nome novo: quem tinha desligado o modo rápido por engano volta a testar
// Respostas rápidas: pede ao modelo para não "pensar" antes (pensar deixa a correção de voz lenta).
// Modelos diferentes aceitam jeitos diferentes; o app testa do mais rápido ao mais aceito e lembra qual funcionou.
const THINK_MODES = [{ thinkingBudget: 0 }, { thinkingLevel: 'minimal' }, { thinkingLevel: 'low' }];
async function gfetch(path, body, override) {
  if (body && /:generateContent$/.test(path) && !(body.generationConfig && body.generationConfig.responseModalities)) {
    let start = 0; try { const v = localStorage.getItem(NOTHINK); start = v === 'no' ? THINK_MODES.length : v ? +v || 0 : 0; } catch {}
    for (let i = start; i < THINK_MODES.length; i++) {
      const fast = { ...body, generationConfig: { ...(body.generationConfig || {}), thinkingConfig: THINK_MODES[i] } };
      try { const r = await gfetchRaw(path, fast, override); if (i !== start) { try { localStorage.setItem(NOTHINK, String(i)); } catch {} } return r; }
      catch (e) { if (!(e.status === 400 && /think/i.test(e.raw || ''))) throw e; try { localStorage.setItem(NOTHINK, i + 1 >= THINK_MODES.length ? 'no' : String(i + 1)); } catch {} }
    }
  }
  return gfetchRaw(path, body, override);
}
async function gfetchRaw(path, body, override) {
  const key = override || geminiKey();
  if (!key) throw new Error('Cole sua chave do Gemini em Progresso para usar a conversa.');
  let res;
  try {
    res = await fetch(GBASE + path, {
      method: body ? 'POST' : 'GET',
      headers: { 'x-goog-api-key': key, ...(body ? { 'Content-Type': 'application/json' } : {}) },
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch (e) { const err = new Error('Sem internet agora. A conversa precisa de conexão.'); err.raw = String(e && e.message || e); throw err; }
  if (!res.ok) {
    let msg = '';
    try { msg = (await res.json()).error?.message || ''; } catch {}
    const err = new Error(friendlyError(res.status, msg));
    err.status = res.status; err.raw = msg;
    throw err;
  }
  return res.json();
}
export async function geminiModel() {
  const cached = localStorage.getItem(GKEY + '.model');
  if (cached) return cached;
  const data = await gfetch('/models?pageSize=200');
  const names = (data.models || [])
    .filter(m => (m.supportedGenerationMethods || []).includes('generateContent'))
    .map(m => m.name.replace('models/', ''));
  const bad = /(lite|live|tts|image|audio|embed|vision|thinking|exp|preview|robotics|computer|translate|omni)/;
  const ver = n => (n.match(/gemini-(\d+(?:\.\d+)?)/) || [0, 0])[1] * 1;
  const flash = names.filter(n => /^gemini-[\d.]+-flash$/.test(n) && !bad.test(n)).sort((a, b) => ver(b) - ver(a));
  const pick = names.includes('gemini-flash-latest') ? 'gemini-flash-latest' : flash[0] || names.find(n => /flash/.test(n) && !bad.test(n)) || names[0];
  if (!pick) throw new Error('Sua chave não tem nenhum modelo de texto liberado.');
  localStorage.setItem(GKEY + '.model', pick);
  return pick;
}
// history: [{role:'user'|'model', text}]
export async function geminiChat(system, history) {
  const model = await geminiModel();
  const data = await gfetch(`/models/${model}:generateContent`, {
    systemInstruction: { parts: [{ text: system }] },
    contents: history.map(m => ({ role: m.role, parts: [{ text: m.text }] })),
    generationConfig: { responseMimeType: 'application/json' },
  });
  const parts = data.candidates?.[0]?.content?.parts || [];
  const raw = parts.filter(p => !p.thought).map(p => p.text || '').join('').trim();
  try { return JSON.parse(raw.replace(/^```(json)?|```$/g, '')); } catch { return { reply: raw }; }
}

// ---------- correção da pronúncia ----------
// O Gemini ouve a gravação (em WAV 16 kHz, formato que ele sempre aceita) e julga a pronúncia.
function wavB64(pcm) {
  const n = pcm.length, buf = new ArrayBuffer(44 + n * 2), v = new DataView(buf);
  const w = (o, t) => { for (let i = 0; i < t.length; i++) v.setUint8(o + i, t.charCodeAt(i)); };
  w(0, 'RIFF'); v.setUint32(4, 36 + n * 2, true); w(8, 'WAVE'); w(12, 'fmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
  v.setUint32(24, 16000, true); v.setUint32(28, 32000, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true); w(36, 'data'); v.setUint32(40, n * 2, true);
  // volume normalizado: microfone baixo do iPhone também fica claro
  let peak = 0; for (let i = 0; i < n; i++) peak = Math.max(peak, Math.abs(pcm[i]));
  const g = peak > 0.001 ? Math.min(20, 0.9 / peak) : 1;
  for (let i = 0; i < n; i++) v.setInt16(44 + i * 2, Math.max(-1, Math.min(1, pcm[i] * g)) * 32767, true);
  const u = new Uint8Array(buf); let str = '';
  for (let i = 0; i < u.length; i += 8192) str += String.fromCharCode.apply(null, u.subarray(i, i + 8192));
  return btoa(str);
}
const gTimeout = (p, ms) => Promise.race([p, new Promise((_, rej) => setTimeout(() => rej(new Error('O Gemini demorou demais.')), ms))]);
// pcm: Float32Array mono 16 kHz. Volta {ok, score, heard, tips[]}; heard vazio = não ouviu voz
export async function checkPronunciation(pcm, text, lang) {
  const model = await geminiModel();
  const target = lang === 'zh'
    ? `Mandarin Chinese: "${text}". Judge each syllable's initial, final and TONE (1st, 2nd, 3rd, 4th, neutral). A clear tone error is an error. Be fair with a beginner: small accent is fine if every syllable and tone is recognisable.`
    : `British English: "${text}". Judge whether every word is clearly and correctly said. A Brazilian accent is fine if each word is clear.`;
  const system = `You are a fair pronunciation teacher for a Brazilian beginner. You will hear a short recording of the student trying to say, in ${target}
Listen to the AUDIO itself. If it is silent or only noise, return heard "". If she said a different word or skipped a word, it is NOT ok.
Answer ONLY with JSON: {"ok": boolean, "score": integer 0-100, "heard": "what you actually heard, in the target language${lang === 'zh' ? ' (simplified characters) followed by pinyin with tone marks' : ''}", "tips": ["up to 2 short, concrete tips in Brazilian Portuguese naming the exact syllable or word and what to change; empty if ok"]}`;
  const data = await gTimeout(gfetch(`/models/${model}:generateContent`, {
    systemInstruction: { parts: [{ text: system }] },
    contents: [{ role: 'user', parts: [{ inlineData: { mimeType: 'audio/wav', data: wavB64(pcm) } }, { text: 'Target: ' + text }] }],
    generationConfig: { responseMimeType: 'application/json', temperature: 0.1 },
  }), 20000);
  const raw = (data.candidates?.[0]?.content?.parts || []).filter(p => !p.thought).map(p => p.text || '').join('').trim();
  const j = JSON.parse(raw.replace(/^```(json)?|```$/g, ''));
  return { ok: !!j.ok, score: Math.max(0, Math.min(100, Math.round(Number(j.score) || 0))), heard: String(j.heard || '').trim(), tips: (Array.isArray(j.tips) ? j.tips : []).map(String).slice(0, 2) };
}
// transcreve uma fala (inglês ou mandarim) com o Gemini
export async function geminiTranscribe(pcm, lang) {
  const model = await geminiModel();
  const data = await gTimeout(gfetch(`/models/${model}:generateContent`, {
    systemInstruction: { parts: [{ text: `Transcribe exactly what the speaker says, in ${lang === 'zh' ? 'Mandarin Chinese with simplified characters' : 'English'}. Do not fix mistakes or add words. If there is no speech, answer with an empty string. Answer only with the transcription.` }] },
    contents: [{ role: 'user', parts: [{ inlineData: { mimeType: 'audio/wav', data: wavB64(pcm) } }, { text: 'Transcribe.' }] }],
    generationConfig: { temperature: 0 },
  }), 30000);
  return (data.candidates?.[0]?.content?.parts || []).filter(p => !p.thought).map(p => p.text || '').join('').trim().replace(/^["“]|["”]$/g, '');
}

// Baixa de uma vez os áudios de uma lista [[texto, idioma]]; para no primeiro erro de cota.
export async function downloadAll(items, onProgress, shouldStop) {
  let done = 0, made = 0;
  for (const [text, lang] of items) {
    if (shouldStop && shouldStop()) return { done, made, stopped: true };
    if (await hasAudio(text, lang)) { done++; onProgress(done, items.length); continue; }
    lastTtsError = '';
    const r = await geminiAudio(text, lang);
    if (!r) return { done, made, error: lastTtsError === 'quota' || ttsBlocked() ? 'A cota grátis de voz do Gemini acabou por hoje. O que já baixou fica salvo; continue amanhã.' : (lastTtsError || 'Não foi possível gerar o áudio.') };
    done++; made++; onProgress(done, items.length);
  }
  return { done, made };
}
export async function audioCount(items) { let n = 0; for (const [t, l] of items) if (await hasAudio(t, l)) n++; return n; }
export { gfetch as gfetchExport };

// ---------- imersão: busca de vídeos e quiz a partir do vídeo ----------
function geminiText(data) { return (data.candidates?.[0]?.content?.parts || []).filter(p => !p.thought).map(p => p.text || '').join('').trim(); }
function parseJsonLoose(raw) { const m = raw.match(/\{[\s\S]*\}/); if (!m) throw new Error('resposta sem dados'); return JSON.parse(m[0]); }
const withTimeout = (p, ms) => Promise.race([p, new Promise((_, rej) => setTimeout(() => rej(new Error('o Gemini demorou demais')), ms))]);
export async function geminiSearchJson(prompt, ms = 45000) {
  const model = await geminiModel();
  const data = await withTimeout(gfetch(`/models/${model}:generateContent`, { contents: [{ role: 'user', parts: [{ text: prompt }] }], tools: [{ google_search: {} }] }), ms);
  return parseJsonLoose(geminiText(data));
}
export async function geminiVideoJson(url, prompt, ms = 90000) {
  const model = await geminiModel();
  const data = await withTimeout(gfetch(`/models/${model}:generateContent`, { contents: [{ role: 'user', parts: [{ fileData: { fileUri: url } }, { text: prompt }] }], generationConfig: { responseMimeType: 'application/json' } }), ms);
  return parseJsonLoose(geminiText(data));
}
// confere se o vídeo existe pela miniatura (vídeo inexistente devolve uma imagem 120x90)
export function ytId(url) { const m = String(url).match(/(?:v=|youtu\.be\/|shorts\/|embed\/)([\w-]{11})/); return m ? m[1] : ''; }
export function ytExists(id) { return new Promise(res => { if (!id) return res(false); const i = new Image(); i.onload = () => res(i.naturalWidth > 120); i.onerror = () => res(false); i.src = `https://i.ytimg.com/vi/${id}/mqdefault.jpg`; setTimeout(() => res(false), 8000); }); }
