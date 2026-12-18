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
  };
}
let cache = null;
export function load() {
  if (cache) return cache;
  try { cache = JSON.parse(localStorage.getItem(KEY)) || fresh(); } catch { cache = fresh(); }
  cache = { ...fresh(), ...cache };
  return cache;
}
export function save() {
  try { localStorage.setItem(KEY, JSON.stringify(cache)); } catch (e) { console.warn(e); }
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
    s.cards[id] = { id, kind, ref, fsrs: c };
  });
}
export function removeCard(id) { update(s => { delete s.cards[id]; }); }
export function dueCards(limit = 15, now = new Date()) {
  const s = load();
  return Object.values(s.cards)
    .filter(c => new Date(c.fsrs.due) <= now)
    .sort((a, b) => new Date(a.fsrs.due) - new Date(b.fsrs.due))
    .slice(0, limit);
}
export function dueCount(now = new Date()) {
  return Object.values(load().cards).filter(c => new Date(c.fsrs.due) <= now).length;
}
export function grade(id, rating) {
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

export function finishDay(lang, seconds) {
  update(s => {
    const k = dayKey();
    const prev = s.days[k] || { secs: 0, langs: [] };
    prev.secs += seconds;
    if (!prev.langs.includes(lang)) prev.langs.push(lang);
    s.days[k] = prev;
  });
}
export function streak() {
  const s = load();
  let n = 0;
  const d = new Date();
  if (!s.days[dayKey(d)]) d.setDate(d.getDate() - 1);
  while (s.days[dayKey(d)]) { n++; d.setDate(d.getDate() - 1); }
  return n;
}

// ---------- voz ----------
let voices = [];
function loadVoices() { voices = window.speechSynthesis ? speechSynthesis.getVoices() : []; }
if (window.speechSynthesis) { loadVoices(); speechSynthesis.onvoiceschanged = loadVoices; }
function pickVoice(lang) {
  const want = lang === 'zh' ? ['zh-CN', 'zh_CN', 'zh'] : ['en-US', 'en_US', 'en-GB', 'en'];
  for (const w of want) {
    const v = voices.find(v => v.lang && v.lang.replace('_', '-').startsWith(w.replace('_', '-')));
    if (v) return v;
  }
  return null;
}
export function canSpeak() { return 'speechSynthesis' in window; }
export function speak(text, lang, rate = 1) {
  return new Promise(resolve => {
    if (!canSpeak()) return resolve();
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = lang === 'zh' ? 'zh-CN' : 'en-US';
    const v = pickVoice(lang);
    if (v) u.voice = v;
    u.rate = rate * (lang === 'zh' ? 0.9 : 1);
    u.onend = resolve; u.onerror = resolve;
    speechSynthesis.speak(u);
  });
}

// ---------- gravação ----------
export class Recorder {
  constructor() { this.stream = null; this.rec = null; this.chunks = []; this.url = null; }
  static supported() { return !!(navigator.mediaDevices && window.MediaRecorder); }
  async start() {
    if (!this.stream) this.stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    this.chunks = [];
    this.rec = new MediaRecorder(this.stream);
    this.rec.ondataavailable = e => e.data.size && this.chunks.push(e.data);
    this.rec.start();
  }
  stop() {
    return new Promise(resolve => {
      if (!this.rec || this.rec.state === 'inactive') return resolve(this.url);
      this.rec.onstop = () => {
        if (this.url) URL.revokeObjectURL(this.url);
        this.url = URL.createObjectURL(new Blob(this.chunks, { type: this.rec.mimeType || 'audio/mp4' }));
        resolve(this.url);
      };
      this.rec.stop();
    });
  }
  play() {
    return new Promise(resolve => {
      if (!this.url) return resolve();
      const a = new Audio(this.url);
      a.onended = resolve; a.onerror = resolve;
      a.play().catch(resolve);
    });
  }
  release() {
    if (this.stream) this.stream.getTracks().forEach(t => t.stop());
    this.stream = null;
  }
}

// ---------- caracteres ----------
export function charLoader(char, onLoad, onError) {
  fetch(`hanzi/${char.codePointAt(0).toString(16)}.json`).then(r => { if (!r.ok) throw new Error(); return r.json(); }).then(onLoad).catch(onError);
}

// ---------- Gemini (conversa) ----------
// A chave fica só neste aparelho, fora do backup e fora do código.
const GKEY = 'traco.gemini';
const GBASE = 'https://generativelanguage.googleapis.com/v1beta';
export function geminiKey() { try { return localStorage.getItem(GKEY) || ''; } catch { return ''; } }
export function setGeminiKey(k) {
  try {
    if (k) localStorage.setItem(GKEY, k.trim()); else localStorage.removeItem(GKEY);
    localStorage.removeItem(GKEY + '.model');
  } catch {}
}
function friendlyError(status, msg) {
  if (status === 400 && /key/i.test(msg)) return 'A chave não funcionou. Confira se copiou a chave inteira.';
  if (status === 401 || status === 403) return 'A chave não tem permissão. Gere outra no Google AI Studio.';
  if (status === 429) return 'O limite gratuito do Gemini acabou por agora. Tente de novo mais tarde.';
  if (status >= 500) return 'O Gemini está instável agora. Tente de novo em alguns minutos.';
  return 'Não deu para falar com o Gemini. Confira a internet e tente de novo.';
}
async function gfetch(path, body) {
  const key = geminiKey();
  if (!key) throw new Error('Cole sua chave do Gemini em Progresso para usar a conversa.');
  let res;
  try {
    res = await fetch(GBASE + path, {
      method: body ? 'POST' : 'GET',
      headers: { 'x-goog-api-key': key, ...(body ? { 'Content-Type': 'application/json' } : {}) },
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch { throw new Error('Sem internet agora. A conversa precisa de conexão.'); }
  if (!res.ok) {
    let msg = '';
    try { msg = (await res.json()).error?.message || ''; } catch {}
    throw new Error(friendlyError(res.status, msg));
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
