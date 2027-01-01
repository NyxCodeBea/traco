import { HSK1, ZH_PHRASES, TONE_SETS, TONE_INFO, EN_SHADOW, FILLERS_EN, FILLERS_ZH } from './data.js';
import { EN_READING, ZH_READING, ZH_EXTRA } from './reading.js';
import {
  load, update, dayKey, langOfDay, addCard, removeCard, dueCards, dueCount, grade, RATING,
  cardStats, markNew, newToday, finishDay, streak, streakInfo, activeVacation, inVacation, logOutside, SKILLS, SKILL_NAME, skillOf, trackAcc, pace, speak, canSpeak, Recorder, charLoader,
  exportBackup, importBackup, geminiKey, geminiTest, forgetGeminiModel, geminiChat, geminiSearchJson, geminiVideoJson, ytId, ytExists, geminiModel, gfetchExport, stopSpeaking, prefetchAudio, setAudioSession,
} from './core.js';
import * as cloud from './cloud.js';
import * as vault from './vault.js';
import * as metodo from './metodo.js';
import * as parecidos from './parecidos.js';
import { VERBS } from './verbos.js';
import { explainStrokes, STROKE_RULES, WHY_ORDER } from './strokes.js';
import { THEMES, THEME_DAYS, EXTRA_ROLES } from './themes.js';
import { VOCAB, IPA, A1_THEMES, A1_THEME } from './vocab.js';
import { BLOCOS_EN, BLOCOS_ZH, BLOCOS_PER_DAY, REDUCOES, DEGRAUS, NARRAR, TROCA_EN, VERBOS_TROCA_EN, TROCA_ZH, VERBOS_TROCA_ZH, TEMAS_ESCRITA, LIVROS_SUGESTAO, POTE } from './blocos.js';
import { myName, personalize, cleanName } from './name.js';
import { PIECES, CHAR_STORY, pieceInfo, PIECE_HOW, SOUND_HINT } from './pieces.js';
import { pitchTrack, contour, guessTone, contourSvg, livePitch, liveSvg, audioCtx, toneScore, TONE_PASS } from './pitch.js';
import { ZH_SOUNDS, mouthSvg, soundsOf, soundById } from './mouth.js';
import { toMono16k } from './ai.js';
import { checkPron, transcribe, pinyinText, compare, localVoiceOn, setLocalVoice, groqKey, groqTranscribe } from './ai.js';
import { LiveVoice, talkTurn, openingTurn, forgetLiveModel } from './voice.js';
import * as core from './core.js';

// o app não abre dentro de outro site (proteção contra cliques escondidos)
if (self !== top) { document.body.textContent = 'Abra o Traço direto no endereço dele.'; throw new Error('dentro de outra página'); }
const $ = (sel, el = document) => el.querySelector(sel);
const $$ = (sel, el = document) => [...el.querySelectorAll(sel)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const shuffle = a => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
const APP_VERSION = '4.20.0';
const NEW_ZH_PER_SESSION = 3;
const NEW_ZH_PER_DAY = 5;
const MIN_ZH_PER_DAY = 3; // no mínimo 3 caracteres novos por dia, inclusive em dia de inglês
const LANG_NAME = { zh: 'mandarim', en: 'inglês' };
const LANG_CAP = { zh: 'Mandarim', en: 'Inglês' };

const ICON = {
  pause: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="6" y="5" width="4.2" height="14" rx="1.4"/><rect x="13.8" y="5" width="4.2" height="14" rx="1.4"/></svg>',
  cards: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="7" width="12" height="14" rx="2.5"/><path d="M8 3.5h9.5A2.5 2.5 0 0 1 20 6v11"/></svg>',
  wave: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M3 12c2-5 4-5 6 0s4 5 6 0 4-5 6 0"/></svg>',
  brush: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19.5 4.5 11 13"/><path d="M11 13c-2.5-1-5 .5-5 3.5 0 1.5-1 2.5-2.5 3 4 1.2 8.5.2 9-3.5"/></svg>',
  chat: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="M4 6.5A2.5 2.5 0 0 1 6.5 4h11A2.5 2.5 0 0 1 20 6.5v7a2.5 2.5 0 0 1-2.5 2.5H10l-4.5 4v-4h0A1.5 1.5 0 0 1 4 14.5z"/></svg>',
  flame: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12.5 2.5c.5 3.5-2.5 5-2.5 8a2.5 2.5 0 0 0 5 .3c1.8 1.3 3 3.3 3 5.2a6 6 0 0 1-12 0c0-4.8 5.2-7.3 6.5-13.5z"/></svg>',
  sparkle: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2.5l2.2 5.6 5.8.5-4.4 3.8 1.4 5.8L12 15.1l-5 3.1 1.4-5.8L4 8.6l5.8-.5z"/></svg>',
  flower: '<svg viewBox="0 0 60 60" aria-hidden="true"><path d="M30 34v20" stroke="#8CC5A8" stroke-width="3" stroke-linecap="round"/><path d="M30 46c-6-1-9-5-9-9 5 0 8 3 9 9zM30 49c5-1 8-4 8-8-5 0-7 3-8 8z" fill="#A6D6BD"/><g fill="#F4A7C5"><circle cx="30" cy="14" r="8"/><circle cx="40" cy="22" r="8"/><circle cx="36" cy="33" r="8"/><circle cx="24" cy="33" r="8"/><circle cx="20" cy="22" r="8"/></g><circle cx="30" cy="25" r="6" fill="#FFD27A"/></svg>',
  arrow: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h13M13 6l6 6-6 6"/></svg>',
  play: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5.5v13a1 1 0 0 0 1.5.86l10.2-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5Z"/></svg>',
  slow: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M4 16c0-4.4 3.6-8 8-8s8 3.6 8 8"/><path d="M12 16l3-5"/></svg>',
  mic: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21"/></svg>',
  stop: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="6.5" y="6.5" width="11" height="11" rx="2"/></svg>',
  both: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M4 9h11l-3-3M20 15H9l3 3"/></svg>',
  close: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>',
  check: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg>',
  chev: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="m9 6 6 6-6 6"/></svg>',
};

// o que cada sílaba do treino de tons significa (para associar o som a alguma coisa)
const TONE_MEAN = {
  '妈': ['mãe', '👩'], '麻': ['cânhamo, uma planta', '🌿'], '马': ['cavalo', '🐴'], '骂': ['xingar, dar bronca', '😠'],
  '八': ['oito', '8️⃣'], '拔': ['arrancar, puxar', '🪴'], '把': ['segurar', '✊'], '爸': ['pai', '👨'],
  '诗': ['poema', '📜'], '十': ['dez', '🔟'], '使': ['usar, fazer', '🛠️'], '是': ['ser, é', '✅'],
  '汤': ['sopa', '🍜'], '糖': ['açúcar, doce', '🍬'], '躺': ['deitar', '🛌'], '烫': ['muito quente', '🔥'],
  '温': ['morno', '🌡️'], '文': ['escrita, texto', '📝'], '吻': ['beijo', '💋'], '问': ['perguntar', '❓'],
  '踢': ['chutar', '⚽'], '题': ['questão de prova', '📋'], '体': ['corpo', '🧍'], '替': ['substituir', '🔄'],
  '衣': ['roupa', '👕'], '姨': ['tia', '👩‍🦰'], '椅': ['cadeira', '🪑'], '意': ['ideia, sentido', '💡'],
  '书': ['livro', '📖'], '熟': ['maduro, cozido', '🍳'], '鼠': ['rato', '🐭'], '树': ['árvore', '🌳'],
};
const toneMean = hz => TONE_MEAN[hz] ? `${TONE_MEAN[hz][1]} ${TONE_MEAN[hz][0]}` : '';
const TONE_PATH = { 1: 'M6 8H50', 2: 'M6 24L50 6', 3: 'M6 10Q22 30 50 6', 4: 'M6 6L50 24' };


// Botão de ouvir: mostra os dois pauzinhos enquanto toca; tocar de novo para.
function setPlay(btn, on) {
  if (!btn) return;
  const holder = btn.querySelector('.pi') || btn;
  if (on) {
    if (!btn.dataset.icon) btn.dataset.icon = holder.innerHTML;
    holder.innerHTML = ICON.pause;
    btn.classList.add('playing');
    btn.setAttribute('aria-label', 'Parar');
  } else {
    if (btn.dataset.icon) holder.innerHTML = btn.dataset.icon;
    btn.classList.remove('playing');
    if (btn.dataset.label) btn.setAttribute('aria-label', btn.dataset.label);
  }
}
async function sayBtn(btn, text, lang, rate = 1) {
  if (btn && btn.classList.contains('playing')) { stopSpeaking(); setPlay(btn, false); return false; }
  $$('.playing').forEach(b => setPlay(b, false));
  if (btn && !btn.dataset.label) btn.dataset.label = btn.getAttribute('aria-label') || 'Ouvir';
  setPlay(btn, true);
  try { await speak(text, lang, rate); } finally { setPlay(btn, false); }
  return true;
}

function tzgSvg() {
  return '<svg class="guides" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><line x1="50" y1="0" x2="50" y2="100"/><line x1="0" y1="50" x2="100" y2="50"/><line x1="0" y1="0" x2="100" y2="100"/><line x1="100" y1="0" x2="0" y2="100"/></svg>';
}

function toast(msg, ms = 2600) {
  $$('.toast').forEach(t => t.remove());
  const t = document.createElement('div');
  t.className = 'toast'; t.setAttribute('role', 'status'); t.textContent = msg;
  document.body.appendChild(t);
  setTimeout(() => t.remove(), ms);
}

function cssVar(name) { return getComputedStyle(document.getElementById('session') || document.body).getPropertyValue(name).trim(); }

// Caractere desenhado em um 田字格
function drawStatic(el, char, size) {
  el.innerHTML = '';
  window.HanziWriter.create(el, char, {
    width: size, height: size, padding: size * 0.08, showOutline: false, showCharacter: true,
    strokeColor: cssVar('--ink'), charDataLoader: charLoader, renderer: 'svg',
  });
}

// ---------------------------------------------------------------- telas

const routes = { tema: viewTheme, 'tema-en': viewTheme, 'tema-zh': viewTheme, caderno: viewMistakes, 'video-en': viewVideo, 'video-zh': viewVideo, hoje: viewToday, revisar: viewReview, ingles: viewEnglish, mandarim: viewMandarin, progresso: viewProgress };
let subTab = { ingles: 'shadowing', mandarim: 'tons' };

// Sem entrar na conta, o app não mostra nada: nem nome, nem histórico, nem progresso.
function viewLocked(main) {
  document.body.classList.add('locked');
  main.innerHTML = `<div class="lock"><img class="lock-mark" src="img/panda-oi.webp" alt=""><h1>Traço</h1>
    <p class="muted">Entre na sua conta para ver o seu estudo.</p><div class="card" id="acc"></div></div>`;
  accountBox($('#acc', main));
}
// Primeira vez nesta conta: o nome fica no progresso dela (na nuvem), nunca no código do app.
function viewName(main) {
  document.body.classList.add('locked');
  main.innerHTML = `<div class="lock"><img class="lock-mark" src="img/panda-oi.webp" alt=""><h1>Oi!</h1>
    <p class="muted">Como você quer ser chamada?</p><form class="card" id="nmf"><div class="field"><label for="nmi">Seu nome</label><input id="nmi" maxlength="24" autocomplete="given-name" required></div><button class="btn lang" type="submit">Começar</button></form></div>`;
  $('#nmf', main).onsubmit = e => { e.preventDefault(); const n = cleanName($('#nmi', main).value); if (!n) return; update(s => { s.name = n; }); render(); };
}
// o método acompanha tudo o que ela já estudou (inclusive o que chega da nuvem)
function syncMethod() {
  try { parecidos.applyOrder(); metodo.migrate(HSK1, load().enWords, load().cards, window.FSRS.State.Review); } catch (e) { console.warn('método', e); }
  // 4.10: flashcards zerados uma vez (ela ainda está aprendendo os caracteres)
  // e os caracteres marcados como "aprendidos" só porque vieram dos flashcards antigos (sem 3 dias lembrando sozinha) voltam para o treino
  if (!load().cardsReset) update(s => {
    s.cards = {}; s.cardsReset = new Date().toISOString();
    const its = (s.met || {}).items || {}, t = dayKey();
    Object.values(its).forEach(it => { if (it.lang === 'zh' && it.learned && (it.solo || []).length < 3) { it.learned = false; it.step = 0; it.seen = new Date().toISOString(); if (it.due > t) it.due = t; } });
  });
  // caractere só vira flashcard depois de "aprendido" (lembrou sozinha em 3 dias diferentes)
  try { Object.values(metodo.items()).forEach(it => { if (it.lang === 'zh' && it.link === 'ouvir' && it.learned && !load().cards['zh-' + it.ref]) addCard('zh-' + it.ref, 'zh', it.ref); }); } catch {}
}
core.dueHook.get = () => metodo.backlog();
function render() {
  if (!cloud.account()) { const main = $('#main'); main.innerHTML = ''; viewLocked(main); window.scrollTo(0, 0); return; }
  if (!myName()) { const main = $('#main'); main.innerHTML = ''; viewName(main); window.scrollTo(0, 0); return; }
  personalize();
  syncMethod();
  document.body.classList.remove('locked');
  const name = (location.hash.replace('#/', '') || 'hoje').split('/')[0];
  const view = routes[name] || viewToday;
  $$('.tabbar a').forEach(a => a.setAttribute('aria-current', a.dataset.r === name ? 'page' : 'false'));
  const lang = name === 'ingles' ? 'en' : name === 'mandarim' ? 'zh' : langOfDay();
  document.body.dataset.lang = lang;
  const main = $('#main');
  main.innerHTML = '';
  // só o idioma do dia abre (inglês e mandarim não se misturam no mesmo dia)
  const today = langOfDay();
  $$('.tabbar a').forEach(a => a.classList.toggle('off-day', (a.dataset.r === 'ingles' && today !== 'en') || (a.dataset.r === 'mandarim' && today !== 'zh')));
  if ((name === 'ingles' && today !== 'en') || (name === 'mandarim' && today !== 'zh')) viewOffDay(main, name === 'ingles' ? 'en' : 'zh');
  else view(main);
  window.scrollTo(0, 0);
}
function viewOffDay(main, lang) {
  const today = langOfDay(), nm = { en: 'inglês', zh: 'mandarim' };
  main.innerHTML = `<div class="offday">
    <div class="offday-lock"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="10.5" width="14" height="10" rx="2.5"/><path d="M8 10.5V7.5a4 4 0 0 1 8 0v3"/></svg></div>
    <h1 class="one-line">O ${nm[lang]} abre amanhã</h1>
    <p>Hoje é dia de <b>${nm[today]}</b>. Um idioma por dia ajuda o cérebro a focar e guardar melhor.</p>
    <a class="btn lang" href="#/${today === 'en' ? 'ingles' : 'mandarim'}">Ir para o ${nm[today]}</a>
    <button class="link-btn" id="offswap">Hoje prefiro ${nm[lang]}</button>
  </div>`;
  $('#offswap', main).onclick = () => { update(s => { s.langOverride = { day: dayKey(), lang }; }); render(); };
}

function wordOfDay() {
  const s = load();
  return HSK1[Math.min(s.zhNext, HSK1.length - 1)];
}
function shadowPool() {
  const s = load();
  return [...s.customShadow.map(p => [p[0], p[1], true]), ...EN_SHADOW];
}
function pickLeastSeen(pool, seenKey, n) {
  const seen = load()[seenKey] || {};
  return [...pool].sort((a, b) => (seen[a[0]] || '').localeCompare(seen[b[0]] || '')).slice(0, n);
}
function markSeen(seenKey, text) { update(s => { s[seenKey] = s[seenKey] || {}; s[seenKey][text] = new Date().toISOString(); }); }

const CHEERS = [
  'Um pouco todo dia vira fluência ♡',
  'Errar faz parte de aprender ♡',
  'Cinco minutos hoje já contam ♡',
  'Seu eu de dezembro vai agradecer ♡',
  'Devagar também é caminho ♡',
];
// luz ambiente: a cena da home acompanha a hora (manhã, tarde, noite)
function lightNow() { try { const t = sessionStorage.getItem('traco.lightTest'); if (t) return t; } catch {} const h = new Date().getHours(); return h >= 5 && h < 12 ? 'manha' : h >= 12 && h < 18 ? 'tarde' : 'noite'; }
function todayLabel() { const d = new Date(); const w = d.toLocaleDateString('pt-BR', { weekday: 'long' }).replace('-feira', ''); const t = `${w}, ${d.getDate()} de ${d.toLocaleDateString('pt-BR', { month: 'short' }).replace('.', '')}`; return t[0].toUpperCase() + t.slice(1); }
function skyArt(t) {
  if (t === 'noite') return '<svg class="sc-art" viewBox="0 0 340 150" aria-hidden="true"><circle cx="290" cy="38" r="20" fill="#FFF1C9" stroke="#2A2B33" stroke-width="2"/><circle cx="300" cy="32" r="17" fill="#2E3A66"/><g fill="#FFF1C9" stroke="#2A2B33" stroke-width="1.2"><path d="M40 30l3 7 7 3-7 3-3 7-3-7-7-3 7-3z"/><path d="M96 70l2 5 5 2-5 2-2 5-2-5-5-2 5-2z"/><path d="M250 92l2 5 5 2-5 2-2 5-2-5-5-2 5-2z"/></g><g fill="#FFF1C9"><circle cx="70" cy="110" r="2"/><circle cx="150" cy="24" r="2"/><circle cx="210" cy="56" r="1.6"/><circle cx="320" cy="110" r="2"/><circle cx="20" cy="80" r="1.6"/></g></svg>';
  if (t === 'manha') return '<svg class="sc-art" viewBox="0 0 340 150" aria-hidden="true"><circle cx="290" cy="40" r="22" fill="#F7C548" stroke="#2A2B33" stroke-width="2"/><g stroke="#2A2B33" stroke-width="2" stroke-linecap="round"><path d="M290 6v6M290 68v6M256 40h6M318 40h6M266 16l4 4M310 60l4 4M266 64l4-4M310 20l4-4"/></g><path d="M30 60a14 14 0 0 1 26-6 11 11 0 0 1 16 10H30z" fill="#fff" stroke="#2A2B33" stroke-width="2" stroke-linejoin="round"/><path d="M270 120a10 10 0 0 1 18-4 8 8 0 0 1 11 7h-29z" fill="#fff" stroke="#2A2B33" stroke-width="2" stroke-linejoin="round"/></svg>';
  return '<svg class="sc-art" viewBox="0 0 340 150" aria-hidden="true"><circle cx="296" cy="36" r="18" fill="#F7C548" stroke="#2A2B33" stroke-width="2"/><path d="M262 54a16 16 0 0 1 30-7 12 12 0 0 1 18 11h-48z" fill="#fff" stroke="#2A2B33" stroke-width="2" stroke-linejoin="round"/><path d="M24 44a12 12 0 0 1 22-5 9 9 0 0 1 13 8H24z" fill="#fff" stroke="#2A2B33" stroke-width="2" stroke-linejoin="round"/><path d="M40 120a9 9 0 0 1 16-4 7 7 0 0 1 10 6h-26z" fill="#fff" stroke="#2A2B33" stroke-width="2" stroke-linejoin="round"/></svg>';
}
function viewToday(main) {
  const lang = langOfDay();
  const today = new Date();
  const s = load();
  const due = dueCount(new Date(), langOfDay());
  const sinfo = streakInfo(s), st = sinfo.streak;
  if (sinfo.best > (s.bestStreak || 0)) update(x => { x.bestStreak = sinfo.best; });
  const vac = activeVacation(s), why = whyQuote(s, lang);
  const doneToday = !!s.days[dayKey()], actDone = actDoneToday();
  const hour = today.getHours();
  const hi = (hour < 12 ? 'Bom dia' : hour < 18 ? 'Boa tarde' : 'Boa noite') + ', ' + myName() + '!';
  const sub = doneToday ? 'Treino de hoje feito ✦' : st > 1 ? `${st} dias seguidos, continue ✦` : 'Você está indo muito bem ✦';
  const other = lang === 'zh' ? 'en' : 'zh';
  let word;
  if (lang === 'zh') {
    const [hz, py, pt] = wordOfDay();
    const chars = [...hz];
    const size = chars.length === 1 ? 84 : chars.length === 2 ? 66 : 52;
    word = `<div class="card word-card">
      <div class="tzgs">${chars.map((c, i) => `<div class="tzg" style="width:${size}px" data-hz="${esc(c)}" data-size="${size}">${tzgSvg()}<div class="writer"></div></div>`).join('')}</div>
      <div style="min-width:0"><div class="wd-label">Palavra de hoje</div><div class="wd-pinyin">${esc(py)}</div><div class="wd-mean">${esc(pt)}</div></div>
      <button class="mini-play" id="wsay" aria-label="Ouvir">${ICON.play}</button></div>`;
  } else {
    const [en, pt] = pickLeastSeen(shadowPool(), 'shadowSeen', 1)[0];
    word = `<div class="card word-card" style="grid-template-columns:minmax(0,1fr) auto">
      <div style="min-width:0"><div class="wd-label">Frase de hoje</div><div class="en-quote">${esc(en)}</div><div class="muted small" style="margin-top:4px">${esc(pt || '')}</div></div>
      <button class="mini-play" id="wsay" aria-label="Ouvir">${ICON.play}</button></div>`;
  }
  const week = [];
  const start = new Date(today); start.setDate(today.getDate() - ((today.getDay() + 6) % 7));
  for (let i = 0; i < 7; i++) {
    const d = new Date(start); d.setDate(start.getDate() + i);
    const rec = s.days[dayKey(d)];
    const isToday = dayKey(d) === dayKey(today);
    const cls = rec ? (rec.langs.length === 1 ? rec.langs[0] : langOfDay(d)) : '';
    const k = dayKey(d), pt = !rec && sinfo.protectedDays.has(k), vc = !rec && !pt && inVacation(k, s);
    week.push(`<div class="sk-d${rec ? ' on ' + cls : ''}${isToday ? ' today' : ''}${pt ? ' pt' : ''}${vc ? ' vc' : ''}"><span>${rec ? '<svg viewBox="0 0 24 24" width="14" height="14"><path d="M5.5 12.5l4 4L18.5 8" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>' : pt ? RI.shield : vc ? RI.sun : ''}</span>${['D', 'S', 'T', 'Q', 'Q', 'S', 'S'][d.getDay()]}</div>`);
  }
  const cheer = CHEERS[dayNumberLocal(today) % CHEERS.length];
  // pendências do dia (o sininho leva até elas)
  // só o que é do idioma de hoje (os de caracteres são do mandarim)
  const zhDay = lang === 'zh';
  const extras = [zhDay && nightCard(), zhDay && sundayCard(), zhDay && writeDueCard(), mistakesCard(lang), immersionCard(),
    ...[langOfDay()].filter(testDue).map(l => `<button class="hard-card" data-test="${l}"><span class="ic t-butter">${ICON.sparkle}</span><span style="min-width:0"><b class="one-line">Teste da semana: ${l === 'zh' ? 'mandarim' : 'inglês'}</b><span class="muted small one-line">5 minutos para ver o seu nível</span></span><span class="go">${ICON.arrow}</span></button>`),
    hardDue(langOfDay()).length ? `<button class="hard-card" id="hardgo"><span class="ic t-rose">${ICON.mic}</span><span style="min-width:0"><b class="one-line">Palavras difíceis</b><span class="muted small one-line">${hardDue(langOfDay()).length} de ${LANG_NAME[langOfDay()]} para treinar a pronúncia</span></span><span class="go">${ICON.arrow}</span></button>` : '',
    zhDay && zhTodayCard(), audioBadgeHtml(),
    !why ? `<button class="hard-card" data-rot="porque" data-lang="${lang}"><span class="ic t-rose">${RI.heart}</span><span style="min-width:0"><b class="one-line">Escreva o seu porquê</b><span class="muted small one-line">3 perguntas, 5 minutos: por que ${LANG_NAME[lang]}?</span></span><span class="go">${ICON.arrow}</span></button>` : ''].filter(Boolean);
  const alerts = extras.filter(x => !/Vídeos liberam/.test(x)).length;
  main.innerHTML = `
    <header class="hz-top">
      <span class="hz-hi"><b class="one-line">Oi, <span class="hl">${esc(myName())}</span></b><small class="one-line" id="lightTest">${todayLabel()}</small></span>
      <button class="dash-bell" id="bell" aria-label="Avisos de hoje">${BELL}${alerts ? `<i>${alerts}</i>` : ''}</button>
    </header>
    <button class="scene sc-${lightNow()}" id="start" data-day="${lang}">
      <span class="sc-sky">${skyArt(lightNow())}<img src="img/${lightNow() === 'noite' ? 'panda-dormindo' : 'panda-escrevendo'}.webp" alt="" class="sc-panda"></span>
      <span class="sc-info">
        <small class="sc-tag">${doneToday ? 'Treino feito · quer de novo?' : 'Treino de hoje'}</small>
        <b class="sc-lang one-line">${lang === 'zh' ? 'Mandarim' : 'Inglês'}</b>
        <span class="sc-sub one-line">5 minutos${due ? ` · ${due} ${due === 1 ? 'cartão' : 'cartões'} para revisar` : ''}</span>
        <span class="sc-cta">${doneToday ? 'Treinar de novo' : 'Começar'}${ICON.arrow}</span>
      </span>
    </button>
    <section class="sk-strip" aria-label="Sequência desta semana">
      <span class="sk-n">${BI.flame}<b>${st}</b><small>${st === 1 ? 'dia seguido' : 'dias seguidos'}</small></span>
      <div class="sk-week">${week.join('')}</div>
    </section>
    ${vac ? `<button class="rot-banner" data-rot="ferias"><span class="ic t-butter">${RI.sun}</span><span class="grow"><b class="one-line">Você está de férias até ${fmtDayBR(vac.to)}</b><small class="one-line">A sequência e o tema ficam guardados</small></span></button>` : ''}
    ${why ? `<button class="rot-quote" data-rot="porque" data-lang="${lang}"><span class="ic t-rose">${RI.heart}</span><span class="grow"><small>Lembre por que você começou</small><span class="rq-t">${esc(why)}</span></span></button>` : ''}
    <div class="pill-row"><button class="pill" id="swap" aria-label="Hoje prefiro ${LANG_NAME[other]}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 8h13l-3.5-3.5M20 16H7l3.5 3.5"/></svg>${LANG_CAP[other]}</button><button class="pill" id="light">${TI.head}Dia corrido</button><button class="pill" id="badday">${TI.cloud}Dia ruim</button></div>
    ${homeTiles(lang)}
    <div class="sec-head"><h2 class="one-line">Continue aprendendo</h2><a href="#/progresso">Ver tudo</a></div>
    ${continueCard(lang)}
    <div class="sec-head"><h2 class="one-line">Conquistas</h2><a href="#/progresso">Ver tudo</a></div>
    ${badgesHtml(s)}
    ${extras.length ? `<div class="sec-head" id="alerts"><h2 class="one-line">Para você agora</h2></div><div class="stack">${extras.join('')}</div>` : ''}
    <div class="sec-head"><h2 class="one-line">Coisas que você pode fazer</h2></div>
    <div class="things">
      ${[['revisar', 'lav', ICON.cards, 'Flashcards', 'Revisar os cartões do dia'], ['tons', 'rose', ICON.wave, 'Tons', 'Treinar os 4 tons'], ['escrever', 'mint', ICON.brush, 'Escrever', 'Caracteres e caderno'],
        ['conversa', 'butter', ICON.chat, 'Conversa', 'Falar com o Gemini'], ['mono', 'peach', ICON.mic, 'Monólogo', 'Falar sobre um tema'], ['curinga', 'lav', ICON.sparkle, 'Curingas', 'Frases que salvam a conversa'],
        ['maos', 'mint', TI.head, 'Mãos ocupadas', 'Ouvir e repetir sem tocar'], ['fala1', 'rose', ICON.mic, '1 minuto', 'Falando sozinha'], ['fora', 'butter', RI.plus, 'Estudo de fora', 'Registrar aula, vídeo ou livro']]
        .map(([g, c, ic, t, sub]) => `<button class="thing${actDone.includes(g) ? ' done' : ''}" data-go="${g}"><span class="th-ic t-${c}">${ic}</span><span class="grow"><b class="one-line">${t}</b><small class="one-line">${actDone.includes(g) ? 'Feito hoje' : sub}</small></span><span class="th-play">${actDone.includes(g) ? ICON.check : ICON.play}</span></button>`).join('')}
    </div>
    <p class="script dash-cheer">${cheer}</p>`;
  // sininho: abre a lista do que precisa de atenção; tocar num item leva direto até ele
  const bell = $('#bell', main); bell.onclick = () => {
    const items = $$('#alerts + .stack > *', main).filter(x => x.matches('button, [role="button"], .hard-card') && !/Vídeos liberam/.test(x.textContent));
    const el = document.createElement('div'); el.className = 'soundsheet';
    el.innerHTML = `<div class="soundsheet-in"><div class="snd-top"><b class="one-line">Para você agora</b><button class="close-x" aria-label="Fechar">×</button></div>
      ${items.length ? `<div class="bell-list">${items.map((x, i) => { const t = (x.querySelector('b') || x).textContent.trim(), sub = (x.querySelector('.small, small, .sub') || {}).textContent || ''; return `<button class="bell-it" data-i="${i}"><span class="grow"><b class="one-line">${esc(t)}</b><small class="one-line">${esc(sub.trim())}</small></span><span class="bell-go">›</span></button>`; }).join('')}</div>`
        : '<p class="muted" style="margin:8px 0 4px">Nada pendente agora. Tudo em dia!</p>'}</div>`;
    document.body.appendChild(el);
    const close = () => el.remove();
    $('.close-x', el).onclick = close; el.onclick = e => { if (e.target === el) close(); };
    $$('.bell-it', el).forEach(b => b.onclick = () => { close(); items[+b.dataset.i].click(); });
  };
  const cw = $('#contWord', main); if (cw) cw.onclick = e => { if (e.target.closest('#wsay')) return; if (lang === 'zh') { const cs = cadNext(); if (cs.length) startSession('caderno', { chars: cs }); } else location.hash = '#/ingles'; };
  prefetchAudio(lang === 'zh' ? [[wordOfDay()[0], 'zh']] : [[pickLeastSeen(shadowPool(), 'shadowSeen', 1)[0][0], 'en']]);
  $('#start', main).onclick = () => startSession('daily');
  { let taps = 0, tt = 0; const lt = $('#lightTest', main); if (lt) lt.onclick = () => { clearTimeout(tt); tt = setTimeout(() => taps = 0, 1500); if (++taps >= 5) { taps = 0; const order = ['manha', 'tarde', 'noite'], nx = order[(order.indexOf(lightNow()) + 1) % 3]; try { sessionStorage.setItem('traco.lightTest', nx); } catch {} toast({ manha: 'Teste: manhã', tarde: 'Teste: tarde', noite: 'Teste: noite' }[nx]); render(); } }; }
  wireRot(main);
  $$('[data-test]', main).forEach(b => b.onclick = () => startSession('test', { lang: b.dataset.test }));
  const ta = $('#toneArea', main); if (ta) ta.onclick = () => startSession('toneSpeak', { draw: true });
  const ch = $('#cadHome', main); if (ch) ch.onclick = () => { const cs = cadNext(); if (!cs.length) { toast('Aprenda a primeira palavra no mandarim para abrir o caderno.'); return; } startSession('caderno', { chars: cs }); };
  const wd = $('#wdue', main); if (wd) wd.onclick = () => startSession('write', { words: writeDue() });
  const z3 = $('#zh3', main); if (z3) z3.onclick = () => startSession('learn', { n: MIN_ZH_PER_DAY - newToday('zh') });
  const hg = $('#hardgo', main); if (hg) hg.onclick = () => startSession('hard');
  const ng = $('#night', main); if (ng) ng.onclick = () => startSession('recall', { chars: nightChars(), when: 'night' });
  const sg = $('#sunday', main); if (sg) sg.onclick = () => startSession('recall', { chars: sundayChars(), when: 'sunday' });
  const sp = $('#spk1', main); if (sp) sp.onclick = () => startSession('speakmin');
  const vd = $('#tileVideo', main); if (vd) vd.onclick = () => { location.hash = '#/video-' + lang; };
  const cv = $('#tileTalk', main); if (cv) cv.onclick = () => { subTab[lang === 'zh' ? 'mandarim' : 'ingles'] = 'conversa'; location.hash = lang === 'zh' ? '#/mandarim' : '#/ingles'; };
  const th = $('#tileTheme', main); if (th) th.onclick = () => { location.hash = '#/tema'; };
  $('#badday', main).onclick = () => startSession('badday', { lang });
  $('#light', main).onclick = () => startSession('light', { lang });
  $('#swap', main).onclick = () => { update(s => { s.langOverride = { day: dayKey(), lang: other }; }); render(); };
  $('#wsay', main).onclick = e => lang === 'zh' ? sayBtn(e.currentTarget, wordOfDay()[0], 'zh', 0.85) : sayBtn(e.currentTarget, pickLeastSeen(shadowPool(), 'shadowSeen', 1)[0][0], 'en');
  $$('[data-go]', main).forEach(b => b.onclick = () => {
    const g = b.dataset.go;
    if (g === 'fora') { sheetOutside(render); return; }
    if (g === 'revisar') location.hash = '#/revisar';
    if (g === 'tons') startSession('tones');
    if (g === 'escrever') { subTab.mandarim = 'caracteres'; location.hash = '#/mandarim'; }
    if (g === 'mono') startSession('mono', { lang });
    if (g === 'curinga') startSession('fillers', { lang });
    if (g === 'maos') startSession('handsfree');
    if (g === 'fala1') startSession('speakmin');
    if (g === 'conversa') { subTab[lang === 'zh' ? 'mandarim' : 'ingles'] = 'conversa'; location.hash = lang === 'zh' ? '#/mandarim' : '#/ingles'; }
  });
}
// ícones dos blocos (SVG, traço único)
const TI = {
  theme: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="5" width="16" height="15" rx="3"/><path d="M4 9.5h16M8.5 3v4M15.5 3v4M8 13.5h3M8 16.5h6"/></svg>',
  brush: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><rect x="3.5" y="3.5" width="17" height="17" rx="3"/><path d="M3.5 12h17M12 3.5v17" stroke-dasharray="1.6 2.2" stroke-width="1.2"/><path d="M8 16.5c3-.5 3.6-5.6 8.6-8.2"/></svg>',
  wave: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><path d="M3 12.5c2-5.5 3.6-5.5 5.2 0s3.6 5.5 5.2 0 3.4-5.5 5-.6 1.6 2 2.6 1.6"/></svg>',
  mic: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M6 11a6 6 0 0 0 12 0M12 17v4M9 21h6"/></svg>',
  chat: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M4 7a3 3 0 0 1 3-3h10a3 3 0 0 1 3 3v6a3 3 0 0 1-3 3h-6l-4 4v-4a3 3 0 0 1-3-3z"/><path d="M9 10h.01M12 10h.01M15 10h.01" stroke-width="2.6" stroke-linecap="round"/></svg>',
  video: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><rect x="3" y="6" width="13" height="12" rx="3"/><path d="M16 10.5l5-3v9l-5-3z"/></svg>',
  head: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><path d="M4 15v-3a8 8 0 0 1 16 0v3"/><rect x="3" y="14" width="4" height="6" rx="1.6"/><rect x="17" y="14" width="4" height="6" rx="1.6"/></svg>',
  cloud: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M7 15a4 4 0 0 1-.4-8 5.5 5.5 0 0 1 10.6 1.6A3.5 3.5 0 0 1 17 15z"/><path d="M8 18.5l-.8 1.8M12 18.5l-.8 1.8M16 18.5l-.8 1.8"/></svg>',
};

// ---------- rotina (4.11): porquê, proteções e férias, estudo de fora, habilidades, previsão e meta do mês ----------
const RI = {
  shield: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3.5l7 2.6v5.4c0 4.4-3 7.7-7 9-4-1.3-7-4.6-7-9V6.1z"/><path d="M9 12l2.2 2.2L15.5 10"/></svg>',
  sun: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2.8v2.4M12 18.8v2.4M2.8 12h2.4M18.8 12h2.4M5.5 5.5l1.7 1.7M16.8 16.8l1.7 1.7M5.5 18.5l1.7-1.7M16.8 7.2l1.7-1.7"/></svg>',
  plus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>',
  target: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5"/><circle cx="12" cy="12" r="1" fill="currentColor"/></svg>',
  heart: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"><path d="M12 20s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 7.3a4.3 4.3 0 0 1 7.5 2.5C19.5 15.4 12 20 12 20z"/></svg>',
  flag: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M5.5 21V4M5.5 4.5h11l-2 4 2 4h-11"/></svg>',
  pen: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M4.5 19.5l1-4L15.8 5.2a2 2 0 0 1 2.9 2.9L8.5 18.5z"/></svg>',
};
const SK_IC = { escuta: ICON.wave, fala: ICON.mic, leitura: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"><path d="M12 6.5C9.5 4.8 6.5 4.5 3.5 5v13c3-.5 6-.2 8.5 1.5 2.5-1.7 5.5-2 8.5-1.5V5c-3-.5-6-.2-8.5 1.5zM12 6.5v13"/></svg>', escrita: RI.pen, vocab: ICON.cards, gramatica: ICON.chat };
const SK_COLOR = { escuta: 'var(--peach-c)', fala: 'var(--rose-c)', leitura: 'var(--lil-c)', escrita: 'var(--sage-c)', vocab: 'var(--sun-c)', gramatica: 'var(--lil-c)' };
const DEFAULT_PLAN = { zh: { escuta: 30, fala: 30, leitura: 15, escrita: 30, vocab: 40, gramatica: 10 }, en: { escuta: 30, fala: 40, leitura: 25, escrita: 20, vocab: 25, gramatica: 20 } };
const WHY_Q = [['porque', 'Por que você escolheu esse idioma?', 'O motivo que segura você quando a vontade acabar.'],
  ['sonho', 'Qual é a cena dos seus sonhos nesse idioma?', 'Por exemplo: passar numa prova, morar fora, uma conversa longa. Escreva com detalhes.'],
  ['sentir', 'Imagine você falando com uma pessoa nativa. Como você se sente?', 'Escreva como se já estivesse acontecendo.']];
const EN_HOURS = { A1: 100, A2: 200, B1: 400, B2: 600, C1: 800 };
function rKeyAdd(k, n) { const d = new Date(k + 'T12:00'); d.setDate(d.getDate() + n); return dayKey(d); }
function weekKeysOf(k = dayKey()) { const d = new Date(k + 'T12:00'); const mon = rKeyAdd(k, -((d.getDay() + 6) % 7)); return Array.from({ length: 7 }, (_, i) => rKeyAdd(mon, i)); }
function planOf(s, lang) { return { ...DEFAULT_PLAN[lang], ...(((s.plan || {})[lang] || {}).min || {}) }; }
function skillMins(s, lang, keys) { const o = {}; SKILLS.forEach(k => o[k] = 0); keys.forEach(k => { const sk = (((s.days || {})[k] || {}).sk || {})[lang] || {}; for (const x in sk) o[x] = (o[x] || 0) + sk[x] / 60; }); return o; }
function langMins(s, lang, keys) { return keys.reduce((a, k) => { const r = (s.days || {})[k]; if (!r) return a; const sk = (r.sk || {})[lang]; if (sk) return a + Object.values(sk).reduce((x, y) => x + y, 0) / 60; return a + ((r.langs || []).length === 1 && r.langs[0] === lang ? r.secs / 60 : 0); }, 0); }
function fmtMin(m) { m = Math.round(m); return m >= 60 ? `${Math.floor(m / 60)}h${m % 60 ? ' ' + (m % 60) : ''}` : `${m} min`; }
function fmtDayBR(k) { const d = new Date(k + 'T12:00'); return d.toLocaleDateString('pt-BR', { day: 'numeric', month: 'short' }).replace('.', ''); }
function monthNameOf(k) { const n = new Date(k + 'T12:00').toLocaleDateString('pt-BR', { month: 'long' }); return n; }

function rotSheet(title, body) {
  const el = document.createElement('div'); el.className = 'soundsheet';
  el.innerHTML = `<div class="soundsheet-in rot-sheet"><div class="snd-top"><b class="one-line">${esc(title)}</b><button class="close-x" aria-label="Fechar">×</button></div>${body}</div>`;
  document.body.appendChild(el);
  const close = () => el.remove();
  $('.close-x', el).onclick = close; el.onclick = e => { if (e.target === el) close(); };
  return { el, close };
}
function stepper(id, val, min, max, step, unit) {
  return `<div class="rot-step" data-id="${id}" data-min="${min}" data-max="${max}" data-step="${step}"><button type="button" class="rs-b" data-d="-1" aria-label="Menos">−</button><b><span id="${id}">${val}</span> ${unit}</b><button type="button" class="rs-b" data-d="1" aria-label="Mais">+</button></div>`;
}
function wireSteppers(el) {
  $$('.rot-step', el).forEach(w => $$('.rs-b', w).forEach(b => b.onclick = () => {
    const v = $('#' + w.dataset.id, w), n = Math.max(+w.dataset.min, Math.min(+w.dataset.max, +v.textContent + (+b.dataset.d) * (+w.dataset.step)));
    v.textContent = n;
  }));
}
function chipsPick(el, sel) { $$(sel, el).forEach(c => c.onclick = () => $$(sel, el).forEach(x => x.setAttribute('aria-pressed', x === c))); }
const picked = (el, sel) => ($(sel + '[aria-pressed="true"]', el) || {}).dataset || {};

// 4.16: atalhos para estudar fora do app (só links; abrem fora e depois você registra o tempo)
const EXT_IC = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 5h5v5M19 5l-8 8M17 14v4.5a1.5 1.5 0 0 1-1.5 1.5h-10A1.5 1.5 0 0 1 4 18.5v-10A1.5 1.5 0 0 1 5.5 7H10"/></svg>';
const RADIO_IC = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="3.5" y="9" width="17" height="11" rx="2.5"/><path d="M7 9l10-4.5"/><circle cx="15.5" cy="14.5" r="2.5"/><path d="M7 13h3M7 16.5h3"/></svg>';
const NEWS_IC = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M5 5h11v14H6.5A1.5 1.5 0 0 1 5 17.5z"/><path d="M16 9h3v8.5a1.5 1.5 0 0 1-3 0M8 9h5M8 12.5h5M8 16h3"/></svg>';
const MUSIC_IC = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18V6l10-2v12"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="16.5" cy="16" r="2.5"/></svg>';
const VIDEO_IC = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="3.5" y="6" width="17" height="12" rx="3"/><path d="M10.5 9.5v5l4-2.5z"/></svg>';
const EXT_SITES = {
  en: [
    { name: 'Radio Garden', sub: 'Rádio ao vivo de Londres ou Nova York', url: 'https://radio.garden', sk: 'escuta', ic: RADIO_IC, c: 't-peach' },
    { name: 'News in Levels', sub: 'Notícias em inglês no seu nível', url: 'https://www.newsinlevels.com', sk: 'leitura', ic: NEWS_IC, c: 't-lav' },
    { name: 'LyricsTraining', sub: 'Música com lacunas para completar', url: 'https://lyricstraining.com', sk: 'escuta', ic: MUSIC_IC, c: 't-rose' },
    { name: 'YouGlish', sub: 'Uma palavra dita em vídeos reais', url: 'https://youglish.com', sk: 'escuta', ic: VIDEO_IC, c: 't-mint' },
  ],
  zh: [
    { name: 'Radio Garden', sub: 'Rádio ao vivo de Pequim ou Xangai', url: 'https://radio.garden', sk: 'escuta', ic: RADIO_IC, c: 't-peach' },
    { name: 'YouGlish', sub: 'Uma palavra dita em vídeos reais', url: 'https://youglish.com/chinese', sk: 'escuta', ic: VIDEO_IC, c: 't-mint' },
  ],
};
const youglishUrl = (word, lang) => `https://youglish.com/pronounce/${encodeURIComponent(word)}/${lang === 'zh' ? 'chinese' : 'english'}`;
function openExt(url) { const w = window.open(url, '_blank', 'noopener,noreferrer'); if (w) w.opener = null; }
function extRows(lang) {
  return EXT_SITES[lang].map((x, i) => `<button class="row ext-row" data-ext="${i}"><span class="ic ${x.c}">${x.ic}</span><span class="grow"><span class="title one-line">${esc(x.name)}</span><div class="sub">${esc(x.sub)}</div></span><span class="ext-go">${EXT_IC}</span></button>`).join('');
}

function sheetOutside(done) {
  const lang = langOfDay();
  const { el, close } = rotSheet('Registrar estudo de fora', `
    <p class="muted small rot-p">Aula, vídeo, livro, série, conversa com alguém: conta no seu dia, nas horas e na sequência.</p>
    <b class="rot-l">Idioma</b><div class="rot-chips">${['zh', 'en'].map(l => `<button class="chip ro-lang" data-v="${l}" aria-pressed="${l === lang}">${LANG_CAP[l]}</button>`).join('')}</div>
    <b class="rot-l">Ideias para estudar fora</b><p class="muted small ext-note">Abre fora do app. Quando voltar, é só salvar o tempo aqui embaixo.</p><div class="list ext-list" id="ro-ext">${extRows(lang)}</div>
    <b class="rot-l">O que você treinou</b><div class="rot-chips">${SKILLS.map((k, i) => `<button class="chip ro-sk" data-v="${k}" aria-pressed="${i === 0}">${SKILL_NAME[k]}</button>`).join('')}</div>
    <b class="rot-l">Quando</b><div class="rot-chips"><button class="chip ro-day" data-v="0" aria-pressed="true">Hoje</button><button class="chip ro-day" data-v="1" aria-pressed="false">Ontem</button></div>
    <b class="rot-l">Quanto tempo</b>${stepper('ro-min', 20, 5, 240, 5, 'min')}
    <b class="rot-l">O que foi (se quiser)</b><textarea id="ro-what" class="rot-ta" rows="2" placeholder="Ex.: aula do curso, episódio de série, conversa no trabalho"></textarea>
    <button class="btn lang rot-save" id="ro-save">Salvar estudo</button>`);
  ['.ro-lang', '.ro-sk', '.ro-day'].forEach(s => chipsPick(el, s)); wireSteppers(el);
  const wireExt = () => $$('[data-ext]', el).forEach(b => b.onclick = () => {
    const x = EXT_SITES[picked(el, '.ro-lang').v || lang][+b.dataset.ext];
    $$('.ro-sk', el).forEach(c => c.setAttribute('aria-pressed', c.dataset.v === x.sk));
    const w = $('#ro-what', el); if (!w.value.trim()) w.value = x.name;
    openExt(x.url);
  });
  wireExt();
  $$('.ro-lang', el).forEach(c => c.addEventListener('click', () => { $('#ro-ext', el).innerHTML = extRows(c.dataset.v); wireExt(); }));
  $('#ro-save', el).onclick = () => {
    const min = +$('#ro-min', el).textContent, day = picked(el, '.ro-day').v === '1' ? rKeyAdd(dayKey(), -1) : dayKey();
    logOutside({ lang: picked(el, '.ro-lang').v, skill: picked(el, '.ro-sk').v, min, what: $('#ro-what', el).value.trim(), day });
    if (day === dayKey()) update(s => { const t = dayKey(), d = s.actDone && s.actDone.day === t ? s.actDone : { day: t, list: [] }; if (!d.list.includes('fora')) d.list = [...d.list, 'fora']; s.actDone = d; });
    close(); toast(`${min} min salvos. Contam na sua sequência.`); done && done();
  };
}
function sheetVacation(done) {
  const s = load(), v = activeVacation(s);
  if (v) {
    const { el, close } = rotSheet('Você está de férias', `<p class="rot-p">Férias de ${fmtDayBR(v.from)} até ${fmtDayBR(v.to)}. A sua sequência e o tema da semana ficam guardados.</p>
      <button class="btn lang rot-save" id="vc-end">Voltar das férias hoje</button>`);
    $('#vc-end', el).onclick = () => { const t = dayKey(); update(x => { x.vacations = (x.vacations || []).map(y => y.at === v.at ? { ...y, to: y.from > t ? rKeyAdd(t, -1) : rKeyAdd(t, -1) } : y).filter(y => y.to >= y.from); }); close(); toast('Bem-vinda de volta!'); done && done(); };
    return;
  }
  const { el, close } = rotSheet('Tirar férias', `<p class="muted small rot-p">Nos dias de férias, a sequência e o tema da semana não quebram. Se estudar mesmo assim, conta normal.</p>
    <b class="rot-l">Começa</b><div class="rot-chips"><button class="chip vc-st" data-v="0" aria-pressed="true">Hoje</button><button class="chip vc-st" data-v="1" aria-pressed="false">Amanhã</button></div>
    <b class="rot-l">Quantos dias</b>${stepper('vc-n', 3, 1, 14, 1, 'dias')}
    <button class="btn lang rot-save" id="vc-save">Marcar férias</button>`);
  chipsPick(el, '.vc-st'); wireSteppers(el);
  $('#vc-save', el).onclick = () => { const from = rKeyAdd(dayKey(), +picked(el, '.vc-st').v), to = rKeyAdd(from, +$('#vc-n', el).textContent - 1);
    update(x => { x.vacations = [...(x.vacations || []), { from, to, at: new Date().toISOString() }]; }); close(); toast(`Férias até ${fmtDayBR(to)}. Descanse!`); done && done(); };
}
function sheetGoal(done) {
  const mk = dayKey().slice(0, 7), cur = (load().monthGoal || {})[mk] || 15;
  const { el, close } = rotSheet(`Meta de ${monthNameOf(dayKey())}`, `<p class="muted small rot-p">Quantas horas você quer estudar neste mês? Conta tudo: o app e o estudo de fora.</p>
    ${stepper('mg-h', cur, 1, 120, 1, 'horas')}<button class="btn lang rot-save" id="mg-save">Salvar meta</button>`);
  wireSteppers(el);
  $('#mg-save', el).onclick = () => { const h = +$('#mg-h', el).textContent; update(x => { x.monthGoal = { ...(x.monthGoal || {}), [mk]: h }; }); close(); toast('Meta salva.'); done && done(); };
}
function sheetPlan(lang, done) {
  const p = planOf(load(), lang);
  const { el, close } = rotSheet(`Plano da semana · ${LANG_CAP[lang]}`, `<p class="muted small rot-p">Minutos por semana em cada habilidade. O treino do dia já cobre um pouco de tudo; aqui você decide onde quer mais.</p>
    ${SKILLS.map(k => `<div class="rot-prow"><span class="ic" style="color:${SK_COLOR[k]}">${SK_IC[k]}</span><b class="one-line">${SKILL_NAME[k]}</b>${stepper('pl-' + k, p[k], 0, 300, 5, 'min')}</div>`).join('')}
    <button class="btn lang rot-save" id="pl-save">Salvar plano</button>`);
  wireSteppers(el);
  $('#pl-save', el).onclick = () => { const min = {}; SKILLS.forEach(k => min[k] = +$('#pl-' + k, el).textContent); update(x => { x.plan = { ...(x.plan || {}), [lang]: { min, at: new Date().toISOString() } }; }); close(); toast('Plano salvo.'); done && done(); };
}
function sheetWhy(lang, done) {
  const w = ((load().why || {})[lang]) || {};
  const { el, close } = rotSheet(`O seu porquê · ${LANG_CAP[lang]}`, `<p class="muted small rot-p">Leva uns 5 minutos. Quando bater a preguiça, o app mostra isso para você lembrar.</p>
    ${WHY_Q.map(([k, q, h]) => `<b class="rot-l">${q}</b><small class="muted rot-h">${h}</small><textarea class="rot-ta" id="why-${k}" rows="3">${esc(w[k] || '')}</textarea>`).join('')}
    <button class="btn lang rot-save" id="why-save">Salvar</button>`);
  $('#why-save', el).onclick = () => { const o = { at: new Date().toISOString() }; WHY_Q.forEach(([k]) => o[k] = $('#why-' + k, el).value.trim());
    if (!WHY_Q.some(([k]) => o[k])) { toast('Escreva pelo menos uma resposta.'); return; }
    update(x => { x.why = { ...(x.why || {}), [lang]: o }; }); close(); toast('Guardado. Volte aqui quando precisar lembrar.'); done && done(); };
}
function whyQuote(s, lang) { const w = (s.why || {})[lang]; if (!w) return ''; return w.sonho || w.porque || w.sentir || ''; }

// cartões do painel de progresso
function goalCard(s) {
  const k = dayKey(), mk = k.slice(0, 7), goal = (s.monthGoal || {})[mk];
  const keys = Object.keys(s.days || {}).filter(x => x.startsWith(mk)), mins = keys.reduce((a, x) => a + (s.days[x].secs || 0) / 60, 0);
  const last = new Date(+mk.slice(0, 4), +mk.slice(5, 7), 0).getDate(), left = last - +k.slice(8, 10) + 1;
  if (!goal) return `<section class="card pg-card rot-goal"><div class="pg-ch"><b class="one-line">Meta de ${monthNameOf(k)}</b></div><p class="muted small" style="margin:0 0 8px">Você já estudou ${fmtMin(mins)} neste mês. Que tal uma meta?</p><button class="btn ghost" data-rot="meta">${RI.target}Definir a meta do mês</button></section>`;
  const pct = Math.min(100, Math.round(100 * mins / (goal * 60))), rest = Math.max(0, goal * 60 - mins);
  return `<section class="card pg-card rot-goal"><div class="pg-ch"><b class="one-line">Meta de ${monthNameOf(k)}</b><button class="link-btn" data-rot="meta">mudar</button></div>
    <div class="rg-num"><b>${fmtMin(mins)}</b><span>de ${goal}h</span><em>${pct}%</em></div><span class="pg-track big"><i style="width:${Math.max(3, pct)}%;background:var(--rose-c)"></i></span>
    <small class="muted">${rest ? `Faltam ${fmtMin(rest)} em ${left} ${left === 1 ? 'dia' : 'dias'}: uns ${fmtMin(Math.ceil(rest / left))} por dia.` : 'Meta batida! Que orgulho.'}</small></section>`;
}
function skillsCard(s, lang) {
  const keys = weekKeysOf(), done = skillMins(s, lang, keys), plan = planOf(s, lang);
  const tot = SKILLS.reduce((a, k) => a + done[k], 0), ptot = SKILLS.reduce((a, k) => a + plan[k], 0);
  const low = SKILLS.filter(k => plan[k] > 0).sort((a, b) => done[a] / plan[a] - done[b] / plan[b])[0];
  return `<section class="card pg-card rot-skills" data-lang="${lang}"><div class="pg-ch"><b class="one-line">Habilidades da semana</b><button class="link-btn" data-rot="plano" data-lang="${lang}">ajustar plano</button></div>
    <div class="rot-tabs">${['zh', 'en'].map(l => `<button class="chip rs-tab" data-l="${l}" aria-pressed="${l === lang}">${LANG_CAP[l]}</button>`).join('')}</div>
    <div class="rg-num small"><b>${fmtMin(tot)}</b><span>feitos de ${fmtMin(ptot)} planejados</span></div>
    ${SKILLS.map(k => { const pc = plan[k] ? Math.round(100 * done[k] / plan[k]) : 0; return `<div class="rot-sk"><span class="ic" style="color:${SK_COLOR[k]}">${SK_IC[k]}</span><span class="grow"><span class="rot-skt"><b class="one-line">${SKILL_NAME[k]}</b><small>${Math.round(done[k])} / ${plan[k]} min</small></span><span class="pg-track"><i style="width:${Math.max(3, Math.min(100, pc))}%;background:${SK_COLOR[k]}"></i></span></span></div>`; }).join('')}
    ${low && tot < ptot ? `<p class="rot-tip">${RI.flag}<span>Para equilibrar, puxe mais <b>${SKILL_NAME[low].toLowerCase()}</b> nos próximos dias.</span></p>` : ''}</section>`;
}
function forecastCard(s) {
  const today = dayKey(), keys28 = Array.from({ length: 28 }, (_, i) => rKeyAdd(today, -i)), first = Object.keys(s.days || {}).sort()[0];
  const enough = first && first <= rKeyAdd(today, -6), end = '2027-12-31', weeksLeft = Math.max(1, (new Date(end + 'T12:00') - new Date(today + 'T12:00')) / 6048e5);
  const its = Object.values(metodo.items()), zhIts = its.filter(it => it.lang === 'zh' && it.link === 'ouvir');
  const zl = zhIts.filter(it => it.learned).length, total = HSK1.length, zRate = zhIts.filter(it => it.learned && (it.solo || [])[2] >= keys28[27]).length / 4;
  const lv = s.enLevel || 'A1', credit = EN_HOURS[lv] || 100, enH = langMins(s, 'en', Object.keys(s.days || {}).filter(k => !s.enLevelAt || k >= s.enLevelAt.slice(0, 10))) / 60;
  const enLeft = Math.max(0, 600 - credit - enH), enRate = langMins(s, 'en', keys28) / 60 / 4;
  const when = w => { const d = new Date(today + 'T12:00'); d.setDate(d.getDate() + Math.ceil(w * 7)); return { k: dayKey(d), txt: d.toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' }) }; };
  const line = (title, sub, ok, extra) => `<div class="rot-fc"><span class="ic ${ok === true ? 't-mint' : ok === false ? 't-peach' : 't-lav'}">${RI.flag}</span><span class="grow"><b class="one-line">${title}</b><small>${sub}</small>${extra ? `<small class="rot-fx">${extra}</small>` : ''}</span></div>`;
  let zh, en;
  if (!enough) zh = en = null;
  if (zl >= total) zh = line('Primeiras 150 palavras', 'Concluído!', true);
  else if (enough && zRate > 0) { const w = when((total - zl) / zRate), ok = w.k <= end; zh = line('Primeiras 150 palavras', `No seu ritmo, você chega em ${w.txt}.`, ok, ok ? 'Dentro da meta de 2027.' : `Para chegar até dez/2027: ${Math.ceil((total - zl) / weeksLeft)} palavras aprendidas por semana (hoje: ${zRate.toFixed(1).replace('.', ',')}).`); }
  else zh = line('Primeiras 150 palavras', enough ? `${zl} de ${total} palavras aprendidas. A previsão aparece quando a primeira palavra ficar aprendida (3 dias sozinha).` : 'A previsão aparece depois de 1 semana de treino.', null);
  if (enLeft <= 0) en = line('Inglês B2', 'Você está no B2!', true);
  else if (enough && enRate > 0) { const w = when(enLeft / enRate), ok = w.k <= end; en = line('Inglês B2', `No seu ritmo (${enRate.toFixed(1).replace('.', ',')} h por semana), você chega em ${w.txt}.`, ok, ok ? 'Dentro da meta de 2027.' : `Para chegar até dez/2027: uns ${Math.ceil(enLeft / weeksLeft * 60)} min de inglês por semana.`); }
  else en = line('Inglês B2', enough ? 'Estude inglês nesta semana para a previsão aparecer.' : 'A previsão aparece depois de 1 semana de treino.', null);
  return `<section class="card pg-card"><div class="pg-ch"><b class="one-line">Quando você chega lá</b><small>ritmo de 4 semanas</small></div>${zh}${en}
    <small class="muted rot-note">Inglês: estimativa pelas horas de estudo (cerca de 600 horas guiadas do zero ao B2) e pelo seu nível de hoje (${esc(lv)}). Mandarim: palavras das primeiras 150 aprendidas por semana.</small></section>`;
}
function whyCard(s) {
  const has = ['zh', 'en'].filter(l => (s.why || {})[l]);
  return `<section class="card pg-card rot-why"><div class="pg-ch"><b class="one-line">O seu porquê</b></div>
    ${['zh', 'en'].map(l => { const q = whyQuote(s, l); return `<button class="rot-whyl" data-rot="porque" data-lang="${l}"><span class="ic t-rose">${RI.heart}</span><span class="grow"><b class="one-line">${LANG_CAP[l]}</b><small>${q ? esc(q) : 'Escreva por que você quer aprender (5 min)'}</small></span><span class="go">${ICON.arrow}</span></button>`; }).join('')}
    ${has.length ? '' : '<small class="muted">É o que segura você quando a vontade acabar.</small>'}</section>`;
}
function rotActions(s) {
  const v = activeVacation(s), info = streakInfo(s);
  return `<div class="rot-acts"><button class="btn ghost" data-rot="fora">${RI.plus}Estudo de fora</button><button class="btn ghost" data-rot="ferias">${RI.sun}${v ? 'Férias até ' + fmtDayBR(v.to) : 'Tirar férias'}</button></div>
    <p class="muted small rot-prot">${RI.shield}<span>${info.protectLeft} ${info.protectLeft === 1 ? 'proteção' : 'proteções'} em ${monthNameOf(dayKey())}: se um dia passar sem estudo, ela entra sozinha e a sequência não quebra. Férias seguram vários dias.</span></p>`;
}
function wireRot(main) {
  $$('[data-rot]', main).forEach(b => b.onclick = () => {
    const r = b.dataset.rot, lang = b.dataset.lang || langOfDay();
    ({ fora: () => sheetOutside(render), ferias: () => sheetVacation(render), meta: () => sheetGoal(render), plano: () => sheetPlan(lang, render), porque: () => sheetWhy(lang, render) })[r]();
  });
  $$('.rs-tab', main).forEach(t => t.onclick = () => { const card = t.closest('.rot-skills'); const tmp = document.createElement('div'); tmp.innerHTML = skillsCard(load(), t.dataset.l); card.replaceWith(tmp.firstElementChild); wireRot(main); });
}

const BELL = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 16V11a6 6 0 1 1 12 0v5l1.5 2h-15z"/><path d="M10 20.5a2 2 0 0 0 4 0"/></svg>';
// "Continue aprendendo": a palavra do dia com a barra do quanto já avançou
function continueCard(lang) {
  const s = load();
  if (lang === 'zh') {
    const [hz, py, pt] = wordOfDay();
    const pct = Math.round(100 * s.zhNext / HSK1.length);
    return `<div class="cont-card" id="contWord" role="button" tabindex="0"><span class="cont-pic">${esc(hz)}</span><span class="grow"><b class="one-line">${esc(hz)} · ${esc(py)}</b><small class="one-line">${esc(pt)} · primeiras 150</small><span class="cont-bar"><i style="width:${Math.max(4, pct)}%"></i></span><small class="cont-pct">${pct}% das primeiras 150</small></span><button class="cont-go" id="wsay" aria-label="Ouvir">${ICON.play}</button></div>`;
  }
  const [en, pt] = pickLeastSeen(shadowPool(), 'shadowSeen', 1)[0];
  const lv = ['A1', 'A2', 'B1', 'B2', 'C1'], i = Math.max(0, lv.indexOf(s.enLevel || 'A1')), pct = Math.round(100 * (i + 1) / 4);
  return `<div class="cont-card" id="contWord" role="button" tabindex="0"><span class="cont-pic en">Aa</span><span class="grow"><b class="one-line">${esc(en)}</b><small class="one-line">${esc(pt || '')}</small><span class="cont-bar"><i style="width:${Math.min(100, pct)}%"></i></span><small class="cont-pct">Rumo ao B2 · hoje ${esc(s.enLevel || 'A1')}</small></span><button class="cont-go" id="wsay" aria-label="Ouvir">${ICON.play}</button></div>`;
}
// blocos coloridos do dia (só o que é do idioma de hoje)
function homeTiles(lang) {
  const { theme, day, act, doneToday: themeOk } = themeNow();
  const spoke = !!(load().speakLog || {})[dayKey()];
  const tile = (id, color, icon, title, sub, done) => `<button class="tile c-${color}${done ? ' done' : ''}" id="${id}"><span class="tile-ic">${icon}</span><b class="one-line">${title}</b><span class="tile-sub">${sub}</span><span class="tile-go">${done ? '✓' : ICON.arrow}</span></button>`;
  const t = [tile('tileTheme', 'lav', TI.theme, 'Tema', `Semana, dia ${day + 1}: ${esc(act.title)}`, themeOk)];
  if (lang === 'zh') {
    t.push(tile('cadHome', 'mint', TI.brush, 'Caderno', 'Cubra e escreva sozinha'));
    t.push(tile('toneArea', 'rose', TI.wave, 'Área do tom', 'Veja a voz virar desenho'));
  } else {
    t.push(tile('tileTalk', 'mint', TI.chat, 'Conversa', 'Fale com o Gemini'));
    t.push(tile('tileVideo', 'rose', TI.video, 'Vídeo do dia', 'Ouvir de verdade'));
  }
  t.push(tile('spk1', 'butter', TI.mic, '1 minuto', 'Falando sozinha', spoke));
  return `<div class="tiles">${t.join('')}</div>`;
}
// conquistas: aparecem coloridas quando você chega lá
const BI = {
  star: '<svg viewBox="0 0 24 24" fill="#F7C548" stroke="#2A2B33" stroke-width="1.6" stroke-linejoin="round"><path d="M12 3.5l2.6 5.3 5.8.8-4.2 4.1 1 5.8L12 16.8l-5.2 2.7 1-5.8-4.2-4.1 5.8-.8z"/></svg>',
  flame: '<svg viewBox="0 0 24 24" fill="#EA6A45" stroke="#2A2B33" stroke-width="1.6" stroke-linejoin="round"><path d="M12 3c1 3.5 5.5 5.5 5.5 10.5a5.5 5.5 0 0 1-11 0c0-2.3 1.1-3.7 2.2-4.8.3 1.8 1.1 2.8 2.2 3.3 0-3.5.4-6 1.1-9z"/><path d="M12 20a2.4 2.4 0 0 1-2.4-2.4c0-1.6 1.4-2.3 2.4-4 1 1.7 2.4 2.4 2.4 4A2.4 2.4 0 0 1 12 20z" fill="#F7C548"/></svg>',
  book: '<svg viewBox="0 0 24 24" fill="none" stroke="#2A2B33" stroke-width="1.6" stroke-linejoin="round"><path d="M5 4.5h11.5a2 2 0 0 1 2 2V20H7a2 2 0 0 1-2-2z" fill="#7FC496"/><path d="M5 18a2 2 0 0 1 2-2h11.5" /><path d="M9 8.5h6M9 11.5h4"/></svg>',
  target: '<svg viewBox="0 0 24 24" fill="none" stroke="#2A2B33" stroke-width="1.6"><circle cx="12" cy="12" r="8.5" fill="#fff"/><circle cx="12" cy="12" r="5" fill="#EE8FC2"/><circle cx="12" cy="12" r="1.8" fill="#F2847A"/></svg>',
  hz: '<svg viewBox="0 0 24 24"><rect x="3.5" y="3.5" width="17" height="17" rx="4" fill="#6EC1E4" stroke="#2A2B33" stroke-width="1.6"/><text x="12" y="16.6" font-size="11.5" text-anchor="middle" fill="#2A2B33" font-family="PingFang SC,Noto Sans SC,sans-serif">文</text></svg>',
  medal: '<svg viewBox="0 0 24 24" fill="none" stroke="#2A2B33" stroke-width="1.6" stroke-linejoin="round"><path d="M8 3h3l1.5 5M16 3h-3" fill="none"/><path d="M7.5 3L10 9M16.5 3L14 9" stroke-linecap="round"/><circle cx="12" cy="14.5" r="5.5" fill="#F7C548"/><path d="M12 12v5M10.5 13l1.5-1" stroke-linecap="round"/></svg>',
  wave: '<svg viewBox="0 0 24 24" fill="none" stroke="#2A2B33" stroke-width="1.8" stroke-linecap="round"><path d="M7 11.5c0-1.4 1.1-2.5 2.5-2.5S12 10.1 12 11.5v1M12 9.5V6a1.5 1.5 0 0 1 3 0v6M15 8.5a1.5 1.5 0 0 1 3 0v5.5a6 6 0 0 1-6 6h-.6a5.4 5.4 0 0 1-4.3-2.2L4.6 14.3a1.5 1.5 0 0 1 2.3-1.9L9 14.5V5.5a1.5 1.5 0 0 1 3 0" fill="#FBE0EE"/></svg>',
};
function badgesHtml(s) {
  const sheets = Object.values(s.caderno || {}).reduce((a, c) => a + (c.sheets || 0), 0);
  const days = Object.keys(s.days || {}).length, st = streak();
  const B = [
    [BI.star, 'Primeiro treino', days >= 1], [BI.flame, '7 dias seguidos', st >= 7], [BI.book, 'Primeira folha', sheets >= 1],
    [BI.target, 'Tom com 90%', (s.toneBest || 0) >= 90], [BI.hz, '10 caracteres', s.zhNext >= 10], [BI.medal, '30 dias seguidos', st >= 30],
  ];
  const ord = [...B.filter(b => b[2]), ...B.filter(b => !b[2])].slice(0, 4);
  return `<div class="badges">${ord.map(([i, n, ok]) => `<div class="badge${ok ? ' on' : ''}"><span>${i}</span><small>${n}</small></div>`).join('')}</div>`;
}
function dayNumberLocal(d) { return Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5); }

function viewReview(main) {
  const due = dueCount(new Date(), langOfDay());
  const st = cardStats();
  const next = Object.values(load().cards).map(c => new Date(c.fsrs.due)).filter(d => d > new Date()).sort((a, b) => a - b)[0];
  main.innerHTML = `
    <div class="screen-head"><h1>Flashcards</h1><p>Cada cartão volta pouco antes de você esquecer.</p></div>
    <div class="stat-row" style="margin-top:0">
      <div class="stat"><span class="ic t-lav">${ICON.cards}</span><b>${due}</b><span>para hoje</span></div>
      <div class="stat"><span class="ic t-rose">${ICON.sparkle}</span><b>${st.total}</b><span>cartões no total</span></div>
    </div>
    <div style="margin-top:16px">${due
      ? `<button class="btn" id="go">Treinar ${due > 15 ? '15 agora' : due === 1 ? '1 cartão' : due + ' cartões'}</button>`
      : `<div class="list"><div class="empty"><b>Nada para revisar agora</b>${next ? `O próximo cartão volta ${relTime(next)}.` : 'Os cartões aparecem aqui depois que você aprende palavras novas.'}</div></div>`}
    </div>
    <h2 class="section-title">Seus cartões</h2>
    <div class="list">
      <div class="row"><span class="grow"><span class="title">Mandarim</span><div class="sub">Primeiras 150 palavras</div></span><b>${st.zh}</b></div>
      <div class="row"><span class="grow"><span class="title">Inglês</span><div class="sub">Palavras por nível, da leitura e as suas</div></span><b>${st.en}</b></div>
    </div>
    <h2 class="section-title">Ganhar cartões novos</h2>
    <div class="list">
      <button class="row" id="addzh"><span class="grow"><span class="title">Mandarim: primeiras 150 palavras</span><div class="sub">Aprende com escrita e som</div></span><span style="color:var(--lav)">›</span></button>
      <button class="row" id="adden"><span class="grow"><span class="title">Inglês: vocabulário por nível</span><div class="sub">A1, A2, B1, B2 e C1</div></span><span style="color:var(--lav)">›</span></button>
    </div>`;
  $('#addzh', main).onclick = () => { subTab.mandarim = 'caracteres'; location.hash = '#/mandarim'; };
  $('#adden', main).onclick = () => { subTab.ingles = 'palavras'; location.hash = '#/ingles'; };
  const go = $('#go', main); if (go) go.onclick = () => startSession('review');
}
function relTime(d) {
  const mins = Math.round((d - new Date()) / 60000);
  if (mins < 60) return `em ${mins} min`;
  const h = Math.round(mins / 60);
  if (h < 24) return `em ${h} h`;
  const days = Math.round(h / 24);
  return days === 1 ? 'amanhã' : `em ${days} dias`;
}

function segHtml(key, items) {
  return `<div class="seg" role="tablist">${items.map(([id, label]) => `<button role="tab" data-seg="${id}" aria-selected="${subTab[key] === id}">${label}</button>`).join('')}</div>`;
}
function bindSeg(main, key) {
  $$('[data-seg]', main).forEach(b => b.onclick = () => { subTab[key] = b.dataset.seg; render(); });
}

function viewEnglish(main) {
  const tab = subTab.ingles;
  main.innerHTML = `<div class="screen-head"><h1>Inglês</h1><p>Você já entende. Aqui é para falar e escrever.</p></div>
    ${segHtml('ingles', [['shadowing', 'Shadowing'], ['leitura', 'Leitura'], ['diario', 'Diário'], ['palavras', 'Palavras'], ['conversa', 'Conversa']])}<div id="sub"></div>`;
  bindSeg(main, 'ingles');
  const sub = $('#sub', main);
  if (tab === 'shadowing') enShadowTab(sub);
  if (tab === 'diario') enDiaryTab(sub);
  if (tab === 'palavras') enWordsTab(sub);
  if (tab === 'mapa') { $('[data-seg="palavras"]', main).setAttribute('aria-selected', 'true'); enMapTab(sub); }
  if (tab === 'conversa') convTab(sub, 'en');
  if (tab === 'leitura') readingTab(sub, 'en');
}

function enShadowTab(sub) {
  const pool = shadowPool();
  const seen = load().shadowSeen || {};
  sub.innerHTML = `
    <button class="btn lang" id="go">Fazer 3 frases agora</button>
    <div class="two-btn"><button class="btn soft" id="fill">Frases curinga</button><button class="btn soft" id="mono">Monólogo de 1 min</button></div>
    ${extraRows('en')}
    <h2 class="section-title">Todas as frases</h2>
    <div class="list">${pool.map((p, i) => `<button class="row" data-i="${i}"><span class="grow"><span class="title">${esc(p[0])}</span><div class="sub">${esc(p[1] || '')}</div></span>${seen[p[0]] ? `<span style="color:var(--lang)">${ICON.check}</span>` : `<span class="chev">${ICON.chev}</span>`}</button>`).join('')}</div>
    <h2 class="section-title">Adicionar frase de uma série</h2>
    <form id="addf" class="list" style="padding:16px">
      <div class="field"><label for="f-en">Frase em inglês</label><input id="f-en" required autocomplete="off" placeholder="We were on a break!"></div>
      <div class="field"><label for="f-pt">Significado (opcional)</label><input id="f-pt" autocomplete="off"></div>
      <button class="btn small-btn soft" type="submit" style="width:100%">Adicionar frase</button>
    </form>`;
  $('#go', sub).onclick = () => startSession('shadow');
  wireExtraRows(sub, 'en');
  $('#fill', sub).onclick = () => startSession('fillers', { lang: 'en' });
  $('#mono', sub).onclick = () => startSession('mono', { lang: 'en' });
  $$('[data-i]', sub).forEach(b => b.onclick = () => startSession('shadow-one', { phrase: pool[+b.dataset.i] }));
  $('#addf', sub).onsubmit = e => {
    e.preventDefault();
    const en = $('#f-en', sub).value.trim(); if (!en) return;
    update(s => { s.customShadow.unshift([en, $('#f-pt', sub).value.trim()]); });
    toast('Frase adicionada'); render();
  };
}

// 4.17: entradas de blocos prontos e inglês rápido
const BLOCO_IC = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="3.5" y="6" width="7.5" height="12" rx="2"/><rect x="13" y="6" width="7.5" height="12" rx="2"/><path d="M11 12h2"/></svg>';
const FAST_IC = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12h3l2-5 3 10 3-8 2 3h5"/></svg>';
function extraRows(lang) {
  const b = blocoStats(lang);
  const rc = `<button class="row" id="xsay"><span class="ic t-lav">${SAY_IC}</span><span class="grow"><span class="title one-line">Como eu digo isso?</span><div class="sub x-sub">Escreva em português e veja o jeito natural de dizer${lang === 'zh' ? ' em mandarim' : ' em inglês'}</div></span><span style="color:var(--lang)">›</span></button>`;
  const tr = trocaBlocos(lang), rt = `<button class="row" id="xtroca"${tr.length ? '' : ' disabled'}><span class="ic t-mint">${SWAP_IC}</span><span class="grow"><span class="title one-line">Troque o verbo</span><div class="sub x-sub">${tr.length ? 'Um bloco, vários verbos: monte frases novas falando' : `Abre quando você aprender ${lang === 'zh' ? '我想… ou 我喜欢…' : 'um bloco como “I\'d rather”'}`}</div></span><span style="color:var(--lang)">›</span></button>`;
  const rb = `<button class="row" id="xblocos"><span class="ic t-butter">${BLOCO_IC}</span><span class="grow"><span class="title one-line">Blocos prontos</span><div class="sub x-sub">${b.seen ? `${b.seen} de ${b.total} em treino · ${b.learned} ${b.learned === 1 ? 'aprendido' : 'aprendidos'}. Aprendido = lembrar sozinha em 3 dias` : `${b.total} pedaços de frase para falar sem traduzir`}</div></span><span style="color:var(--lang)">›</span></button>`;
  if (lang === 'zh') return `<div class="list" style="margin-top:16px">${rb}${rt}${rc}</div>`;
  const r = load().reduStats;
  return `<div class="list" style="margin-top:16px">${rb}${rt}${rc}<button class="row" id="xredu"><span class="ic t-peach">${FAST_IC}</span><span class="grow"><span class="title one-line">Inglês rápido</span><div class="sub x-sub">gonna, wanna, gotta: treino de ouvido${r && r.n ? ` · ${Math.round(r.ok / r.n * 100)}% de acertos` : ''}</div></span><span style="color:var(--lang)">›</span></button></div>`;
}
function wireExtraRows(sub, lang) {
  $('#xblocos', sub).onclick = () => startSession('blocos', { lang });
  $('#xsay', sub).onclick = () => sheetSay(lang);
  const xt = $('#xtroca', sub); if (xt && !xt.disabled) xt.onclick = () => startSession('trocar', { lang });
  const r = $('#xredu', sub); if (r) r.onclick = () => startSession('redu');
}
function diaryPrompt(lines) {
  return `Corrija meu inglês e explique cada correção em português, de forma curta:\n\n${lines.map((l, i) => `${i + 1}. ${l}`).join('\n')}`;
}
function enDiaryTab(sub) {
  const s = load();
  const today = s.diary[dayKey()] || ['', '', ''];
  const dKey = (s.diaryTheme || {})[dayKey()] || '', poteI = /^pote:\d+$/.test(dKey) ? +dKey.slice(5) : -1;
  const dTheme = poteI >= 0 && POTE[poteI] ? ['pote', 'Pote', POTE[poteI][0], ['', '', ''], POTE[poteI][1]] : (TEMAS_ESCRITA.find(t => t[0] === dKey) || TEMAS_ESCRITA[0]);
  const past = Object.entries(s.diary).filter(([k]) => k !== dayKey()).sort((a, b) => b[0].localeCompare(a[0]));
  sub.innerHTML = `
    <h2 class="section-title" style="margin-top:0">Escrever passo a passo</h2>
    <div class="list">
      <button class="row" id="wb1"><span class="grow"><span class="title">1. Montar frases</span><div class="sub">Você vê a frase em português e arrasta as palavras dela para a ordem certa. Só com o que você já estudou.</div></span><span style="color:var(--lang)">›</span></button>
      <button class="row" id="wb2"><span class="grow"><span class="title">2. Escrever traduzindo</span><div class="sub">Você escreve a frase em inglês, com dica se precisar.</div></span><span style="color:var(--lang)">›</span></button>
    </div>
    <h2 class="section-title">3. Diário livre</h2>
    <form id="df" class="list" style="padding:16px">
      <p class="muted small" style="margin-bottom:16px">Quando os passos 1 e 2 ficarem fáceis: três frases curtas. Errar faz parte.</p>
      <b class="rot-l" style="margin-top:0">Tema (se quiser)</b>
      <div class="rot-chips" id="dthemes">${TEMAS_ESCRITA.map(t => `<button type="button" class="chip" data-dt="${t[0]}" aria-pressed="${t[0] === dTheme[0]}">${esc(t[1])}</button>`).join('')}</div>
      <button type="button" class="pote-btn" id="dpote"><span class="ic t-butter">${POTE_IC}</span><span class="grow"><b class="one-line">Sortear do pote</b><small class="muted">Uma pergunta surpresa para escrever hoje</small></span></button>
      <p class="small dt-ask" id="dtask">${esc(dTheme[2])}${dTheme[4] ? `<span class="muted dt-pt">${esc(dTheme[4])}</span>` : ''}</p>
      ${[0, 1, 2].map(i => `<div class="field"><label for="d${i}">Frase ${i + 1}</label><textarea id="d${i}" rows="2" autocapitalize="sentences" placeholder="${esc(dTheme[3][i])}">${esc(today[i] || '')}</textarea></div>`).join('')}
      <div style="display:grid;gap:8px"><button class="btn lang" type="submit">Salvar diário</button>
      ${geminiKey() ? '<button class="btn soft" type="button" id="gfix">Corrigir com o Gemini</button>' : ''}
      <button class="btn ghost" type="button" id="copy">Copiar para corrigir no Claude</button>
      ${geminiKey() ? '<button class="btn ghost" type="button" id="wchat">Praticar escrita: conversa por texto</button>' : ''}</div>
      <div id="fixout" aria-live="polite"></div>
    </form>
    <h2 class="section-title">Dias anteriores</h2>
    <div class="list">${past.length ? past.map(([k, v]) => `<div class="diary-entry"><div class="when">${new Date(k + 'T12:00').toLocaleDateString('pt-BR', { day: 'numeric', month: 'long' })}</div>${v.filter(Boolean).map(l => `<p>${esc(l)}</p>`).join('')}</div>`).join('') : '<div class="empty">Os dias que você escrever aparecem aqui.</div>'}</div>`;
  const read = () => [0, 1, 2].map(i => $('#d' + i, sub).value.trim());
  $$('[data-dt]', sub).forEach(c => c.onclick = () => {
    const t = TEMAS_ESCRITA.find(x => x[0] === c.dataset.dt);
    $$('[data-dt]', sub).forEach(x => x.setAttribute('aria-pressed', x === c));
    $('#dtask', sub).textContent = t[2]; [0, 1, 2].forEach(i => { $('#d' + i, sub).placeholder = t[3][i]; });
    update(st => { st.diaryTheme = { ...(st.diaryTheme || {}), [dayKey()]: t[0] }; });
  });
  $('#dpote', sub).onclick = () => {
    const seen = (load().poteSeen || []).slice(-25), free = POTE.map((_, i) => i).filter(i => !seen.includes(i));
    const pool = free.length ? free : POTE.map((_, i) => i), i = pool[Math.floor(Math.random() * pool.length)];
    $$('[data-dt]', sub).forEach(x => x.setAttribute('aria-pressed', 'false'));
    $('#dtask', sub).innerHTML = `${esc(POTE[i][0])}<span class="muted dt-pt">${esc(POTE[i][1])}</span>`;
    [0, 1, 2].forEach(k => { $('#d' + k, sub).placeholder = ''; });
    update(st => { st.diaryTheme = { ...(st.diaryTheme || {}), [dayKey()]: 'pote:' + i }; st.poteSeen = [...(st.poteSeen || []), i].slice(-40); });
  };
  $('#wb1', sub).onclick = () => startSession('build', { lang: 'en', mode: 'tiles' });
  $('#wb2', sub).onclick = () => startSession('build', { lang: 'en', mode: 'type' });
  const wchat = $('#wchat', sub); if (wchat) wchat.onclick = () => startSession('chattext');
  $('#df', sub).onsubmit = e => { e.preventDefault(); update(s => { s.diary[dayKey()] = read(); }); toast('Diário salvo'); };
  const gfix = $('#gfix', sub);
  if (gfix) gfix.onclick = async () => {
    const lines = read().filter(Boolean);
    if (!lines.length) return toast('Escreva pelo menos uma frase');
    update(s => { s.diary[dayKey()] = read(); });
    const out = $('#fixout', sub);
    out.innerHTML = '<p class="muted" style="margin-top:16px">Corrigindo...</p>';
    try {
      const r = await geminiChat('You correct the English of a Brazilian learner who is learning British English. Use British spelling and vocabulary. Return only JSON: {"items":[{"original":"...","corrected":"...","note":"explicação curtíssima em português, ou vazio se estava certo","example":"se corrigiu algo: uma frase curta NOVA, diferente da dela, usando a mesma regra; senão vazio"}]}. Keep her meaning and voice; fix grammar and make it sound natural.', [{ role: 'user', text: lines.map((l, i) => `${i + 1}. ${l}`).join('\n') }]);
      const its = (r.items || []).filter(it => it.corrected);
      update(s => { s.diaryFix = s.diaryFix || {}; s.diaryFix[dayKey()] = its; for (const it of its) if (!s.customShadow.some(p => p[0] === it.corrected)) s.customShadow.unshift([it.corrected, '']); });
      out.innerHTML = `<div class="fixes">${its.map(it => `<div class="fix">${it.original && it.original.trim() !== it.corrected.trim() ? `<p class="muted small"><s>${esc(it.original)}</s></p>` : ''}<p class="fx-c">${esc(it.corrected)}</p>${it.note ? `<p class="muted small">${esc(it.note)}</p>` : ''}${it.example ? `<p class="small fx-ex">Outro exemplo: <i>${esc(it.example)}</i></p>` : '<p class="muted small">Estava certo.</p>'}</div>`).join('')}</div>
        <button class="btn lang" type="button" id="drillfix" style="margin-top:16px">Treinar falando a versão certa</button>`;
      $('#drillfix', sub).onclick = () => startSession('drill', { lang: 'en', title: 'Diário corrigido', items: its.map(it => ({ text: it.corrected, wrong: it.original && it.original.trim() !== it.corrected.trim() ? it.original : '', pt: it.note || '' })) });
    } catch (e) { out.innerHTML = `<p style="margin-top:16px;color:var(--rose)">${esc(e.message)}</p>`; }
  };
  $('#copy', sub).onclick = async () => {
    const lines = read().filter(Boolean);
    if (!lines.length) return toast('Escreva pelo menos uma frase');
    update(s => { s.diary[dayKey()] = read(); });
    try { await navigator.clipboard.writeText(diaryPrompt(lines)); toast('Copiado. Cole no Claude.'); } catch { toast('Não deu para copiar. Selecione o texto e copie.'); }
  };
}

function enWordsTab(sub) {
  const words = load().enWords;
  const lv = load().enLevel || 'A1';
  const byLv = l => load().enWords.filter(w => w.level === l).length;
  const em = enMapCount();
  sub.innerHTML = `
    <button class="map-door map-en" id="enmapgo"><span class="map-door-ic" aria-hidden="true">${MAP_IC}</span><span class="grow"><b class="one-line">Mapa das palavras</b><small class="one-line">${em.seen} das primeiras ${em.total} do A1</small></span><span class="chev">${ICON.chev}</span></button>
    <h2 class="section-title" style="margin-top:0">Vocabulário por nível</h2>
    <div class="list" style="padding:16px;margin-bottom:16px">
      <p class="muted small" style="margin-bottom:8px">Palavras mais usadas de cada nível, com tradução, áudio e exemplo. Você aprende vendo e ouvindo; depois elas voltam nos Flashcards para você lembrar sozinha.</p>
      <div class="chips" id="lvl">${['A1', 'A2', 'B1', 'B2', 'C1'].map(l => `<button class="chip" data-l="${l}" aria-pressed="${l === lv}">${l}<small style="opacity:.6;margin-left:4px">${byLv(l) || ''}</small></button>`).join('')}</div>
      <button class="btn lang" id="vgo" style="margin-top:16px">Aprender ${pace().enVocab} palavras do ${lv}</button><div id="vmsg" class="small" aria-live="polite" style="margin-top:8px"></div>
    </div>
    <h2 class="section-title">Guardar uma palavra sua</h2>
    <form id="wf" class="list" style="padding:16px">
      <div class="field"><label for="w-word">Palavra ou expressão</label><input id="w-word" required autocomplete="off" autocapitalize="none" placeholder="figure out"></div>
      <div class="field"><label for="w-mean">Significado</label><input id="w-mean" required autocomplete="off" placeholder="entender, descobrir"></div>
      <div class="field"><label for="w-ex">Uma frase sua com ela</label><input id="w-ex" autocomplete="off" placeholder="I finally figured out the problem."><span class="help">Vira um cartão de revisão.</span></div>
      <button class="btn small-btn soft" type="submit" style="width:100%">Adicionar palavra</button>
    </form>
    <h2 class="section-title">Suas palavras</h2>
    <div class="list">${words.length ? words.map(w => `<div class="row"><span class="grow"><span class="title">${esc(w.word)}</span>${ipaHtml(w)}<div class="sub">${esc(w.meaning)}</div></span><button class="link-btn" data-del="${esc(w.id)}" style="color:var(--muted);font-weight:500">Apagar</button></div>`).join('') : '<div class="empty"><b>Nenhuma palavra ainda</b>Guarde as palavras novas das suas séries e músicas.</div>'}</div>`;
  $('#enmapgo', sub).onclick = () => { subTab.ingles = 'mapa'; render(); };
  $$('#lvl .chip', sub).forEach(c => c.onclick = () => { update(s => { if (s.enLevel !== c.dataset.l) s.enLevelAt = new Date().toISOString(); s.enLevel = c.dataset.l; }); render(); });
  $('#vgo', sub).onclick = async e => {
    const want = pace().enVocab + 2;
    // 1) palavras prontas do app: na hora, sem esperar nada
    const ready = readyVocab(lv, want);
    if (ready.length >= pace().enVocab) return startSession('vocab', { lang: 'en', items: ready, level: lv, target: pace().enVocab });
    // 2) acabou a lista pronta: pede ao Gemini, com limite de tempo
    if (!geminiKey()) { if (ready.length) return startSession('vocab', { lang: 'en', items: ready, level: lv, target: ready.length }); $('#vmsg', sub).textContent = 'Você já viu todas as palavras prontas deste nível. Para receber mais, coloque a chave do Gemini em Progresso, ou passe para o próximo nível.'; return; }
    const btn = e.currentTarget; btn.disabled = true; $('#vmsg', sub).textContent = 'Escolhendo palavras novas...';
    try {
      const more = await Promise.race([newVocab(lv, want - ready.length), new Promise((_, rej) => setTimeout(() => rej(new Error('o Gemini demorou demais')), 20000))]);
      const items = [...ready, ...more];
      startSession('vocab', { lang: 'en', items, level: lv, target: Math.min(pace().enVocab, items.length) });
    } catch (err) {
      if (ready.length) return startSession('vocab', { lang: 'en', items: ready, level: lv, target: ready.length });
      $('#vmsg', sub).textContent = (err.status === 429 ? 'A cota grátis do Gemini acabou por agora.' : 'Não deu certo agora: ' + err.message) + ' Tente o próximo nível, que tem palavras prontas.';
    }
    btn.disabled = false;
  };
  $('#wf', sub).onsubmit = e => {
    e.preventDefault();
    const w = { id: 'en-' + Date.now().toString(36), word: $('#w-word', sub).value.trim(), meaning: $('#w-mean', sub).value.trim(), example: $('#w-ex', sub).value.trim() };
    if (!w.word || !w.meaning) return;
    update(s => { s.enWords.unshift(w); });
    addCard(w.id, 'en', w.id);
    toast('Palavra adicionada'); render();
  };
  $$('[data-del]', sub).forEach(b => b.onclick = () => {
    if (!confirm('Apagar esta palavra e o cartão dela?')) return;
    const id = b.dataset.del;
    update(s => { s.enWords = s.enWords.filter(w => w.id !== id); });
    removeCard(id); render();
  });
}

// ---------- mapa das palavras do inglês (primeiras 150 do A1): mesma estrutura do mapa do mandarim ----------
const EN_NEW_PER_DAY = 5;
let enMapFilter = 'todas';
function enNewToday() { const t = dayKey(); return Math.max(newToday('en') || 0, load().enWords.filter(w => String(w.learned || '').slice(0, 10) === t).length); }
function enMapWords() {
  const s = load(), known = new Set((s.enKnown || []).map(x => String(x).toLowerCase()));
  const byWord = new Map(s.enWords.map(w => [String(w.word).toLowerCase(), w]));
  let hasNext = false;
  return VOCAB.A1.map((v, i) => {
    const k = v[0].toLowerCase(), w = byWord.get(k);
    let st = 'falta', days = 0;
    if (w) { const it = metodo.item('en:' + w.id); if (it && it.learned) st = 'sabe'; else { st = 'treina'; days = Math.min(metodo.SOLO_DAYS, new Set((it && it.solo) || []).size); } }
    else if (known.has(k)) st = 'sabia';
    const next = st === 'falta' && !hasNext ? (hasNext = true) : false;
    return { v, i, st, days, next, theme: A1_THEME[v[0]] || 'acoes' };
  });
}
function enMapCount() { const ws = enMapWords(); return { total: ws.length, seen: ws.filter(x => x.st !== 'falta').length }; }
function setEnKnown(word, on) {
  const k = word.toLowerCase(), at = new Date().toISOString();
  update(s => {
    const set = new Set((s.enKnown || []).map(x => String(x).toLowerCase()));
    on ? set.add(k) : set.delete(k);
    s.enKnown = [...set];
    s.enKnownLog = { ...(s.enKnownLog || {}), [k]: { on, at } }; // para desfazer também chegar nos outros celulares
  });
}
function enMapTab(sub) {
  const ws = enMapWords(), n = k => ws.filter(x => x.st === k).length;
  const c = { sabe: n('sabe'), treina: n('treina'), sabia: n('sabia'), falta: n('falta') }, T = ws.length;
  const list = enMapFilter === 'todas' ? ws : ws.filter(x => x.st === enMapFilter);
  const none = { sabe: 'Uma palavra fica verde quando você lembra dela sozinha em 3 dias diferentes.', treina: 'As palavras aparecem aqui assim que você aprende.', sabia: 'Quando você marcar "Já sei essa", a palavra aparece aqui.', falta: 'Você já viu todas as primeiras 150 palavras do A1.' };
  const flt = (k, l) => `<button class="map-f ${k}" data-f="${k}" aria-pressed="${enMapFilter === k}"><b>${c[k]}</b><span>${l}</span></button>`;
  const card = x => `<button class="map-w en ${x.st}${x.next ? ' next' : ''}" data-i="${x.i}" aria-label="${esc(x.v[0])}, ${esc(x.v[1])}, ${{ sabe: 'aprendida', treina: 'treinando', sabia: 'já sabia', falta: x.next ? 'próxima palavra' : 'por vir' }[x.st]}">
      <span class="map-word">${esc(x.v[0])}</span><span class="map-tr">${esc(x.v[1])}</span>${x.st === 'sabe' ? `<span class="map-ok">${ICON.check}</span>` : x.st === 'treina' ? mapDots(x.days) : ''}</button>`;
  const groups = A1_THEMES.map(([id, nm]) => { const g = list.filter(x => x.theme === id); if (!g.length) return ''; const all = ws.filter(x => x.theme === id);
    return `<h3 class="map-th"><span class="one-line">${nm}</span><small>${all.filter(x => x.st !== 'falta').length} de ${all.length}</small></h3><div class="map-grid en">${g.map(card).join('')}</div>`; }).join('');
  sub.innerHTML = `
    <button class="map-back" id="mapback"><span aria-hidden="true">‹</span> Voltar para Palavras</button>
    <h2 class="one-line">Mapa das palavras</h2>
    <p class="muted small map-sub one-line">Primeiras 150 palavras do A1</p>
    <div class="map-path map-en" aria-label="Níveis">
      <div class="map-st now"><b>A1</b><small>${T}</small></div>
      ${['A2', 'B1', 'B2'].map(nm => `<div class="map-st">${MAP_LOCK}<b>${nm}</b><small>depois</small></div>`).join('')}
    </div>
    <div class="map-bar" role="img" aria-label="${c.sabe} aprendidas, ${c.treina} treinando, ${c.sabia} já sabia, ${c.falta} por vir"><i class="sabe" style="width:${100 * c.sabe / T}%"></i><i class="treina" style="width:${100 * c.treina / T}%"></i><i class="sabia" style="width:${100 * c.sabia / T}%"></i></div>
    <div class="map-fs en">${flt('sabe', 'aprendidas')}${flt('treina', 'treinando')}${flt('sabia', 'já sabia')}${flt('falta', 'por vir')}</div>
    ${c.falta ? `<button class="map-quick" id="mapquick"><span class="ic t-sky">${QUICK_IC}</span><span class="grow"><b class="one-line">Teste rápido</b><small class="muted">Já sabe essas? 10 frases com lacuna. Acertou, a palavra vira “já sabia”.</small></span><span style="color:var(--lang)">›</span></button>` : ''}
    ${list.length ? groups : `<div class="list"><div class="empty"><b>Nada aqui ainda</b>${none[enMapFilter]}</div></div>`}`;
  $('#mapback', sub).onclick = () => { subTab.ingles = 'palavras'; render(); };
  const mq = $('#mapquick', sub); if (mq) mq.onclick = () => startSession('mapquick');
  $$('[data-f]', sub).forEach(b => b.onclick = () => { enMapFilter = enMapFilter === b.dataset.f ? 'todas' : b.dataset.f; enMapTab(sub); });
  $$('[data-i]', sub).forEach(b => b.onclick = () => enMapSheet(ws[+b.dataset.i], () => enMapTab(sub)));
}
function enMapSheet(x, refresh) {
  const [word, pt, ex, exPt] = x.v, left = EN_NEW_PER_DAY - enNewToday(), ipa = IPA[word.toLowerCase()] || '';
  const msg = x.st === 'sabe' ? 'Aprendida: você lembrou sozinha em 3 dias.'
    : x.st === 'treina' ? (x.days ? `Você lembrou sozinha em ${x.days} de 3 dias.` : 'Fica verde quando você lembrar sozinha em 3 dias.')
    : x.st === 'sabia' ? 'Você marcou que já sabia. Ela não vira flashcard.'
    : left > 0 ? (x.next ? 'É a sua próxima palavra.' : 'Ainda não estudada.') : `Hoje você já aprendeu ${EN_NEW_PER_DAY}. Ela fica para amanhã.`;
  const btns = x.st === 'falta'
    ? `<div class="two-btn"><button class="btn soft" id="mknown">Já sei essa</button>${left > 0 ? '<button class="btn lang" id="mdo">Aprender agora</button>' : ''}</div>`
    : x.st === 'sabia' ? '<button class="btn ghost" id="mundo" style="margin-top:8px;width:100%">Desfazer "Já sei essa"</button>' : '';
  const { el, close } = rotSheet({ sabe: 'Você já sabe', treina: 'Treinando', sabia: 'Já sabia', falta: x.next ? 'Próxima palavra' : 'Ainda vem por aí' }[x.st], `
    <div class="map-card en"><span class="map-big-en">${esc(word)}</span>${ipa ? `<span class="ipa">/${esc(ipa)}/</span>` : ''}<b>${esc(pt)}</b>
      ${ex ? `<span class="map-ex"><small>Numa situação:</small><span class="map-ex-en">${esc(ex)}</span><small>${esc(exPt)}</small></span>` : ''}</div>
    ${x.st === 'treina' ? mapDots(x.days) : ''}<p class="map-msg">${msg}</p>
    <div class="two-btn"><button class="btn soft" id="mplay">Ouvir</button><button class="btn ghost" id="myg">${VIDEO_IC}Em vídeos reais</button></div>${btns}`);
  $('#mplay', el).onclick = e => sayBtn(e.currentTarget, word, 'en');
  $('#myg', el).onclick = () => openExt(youglishUrl(word, 'en'));
  const d = $('#mdo', el); if (d) d.onclick = () => { close(); startSession('vocab', { lang: 'en', level: 'A1', target: 1, items: [{ word, pt, example: ex, example_pt: exPt, ipa }] }); };
  const k = $('#mknown', el); if (k) k.onclick = () => { setEnKnown(word, true); close(); toast('Marcada como "já sabia". Dá para desfazer tocando nela.'); refresh(); };
  const u = $('#mundo', el); if (u) u.onclick = () => { setEnKnown(word, false); close(); toast('Voltou para "por vir".'); refresh(); };
}

function viewMandarin(main) {
  const tab = subTab.mandarim;
  main.innerHTML = `<div class="screen-head"><h1>Mandarim</h1><p>Som primeiro, depois os caracteres.</p></div>
    ${segHtml('mandarim', [['tons', 'Tons'], ['sons', 'Sons'], ['caracteres', 'Escrever'], ['frases', 'Frases'], ['leitura', 'Leitura'], ['conversa', 'Conversa']])}<div id="sub"></div>`;
  bindSeg(main, 'mandarim');
  const sub = $('#sub', main);
  if (tab === 'tons') zhTonesTab(sub);
  if (tab === 'sons') zhSoundsTab(sub);
  if (tab === 'caracteres') zhCharsTab(sub);
  if (tab === 'mapa') { $('[data-seg="caracteres"]', main).setAttribute('aria-selected', 'true'); zhMapTab(sub); }
  if (tab === 'frases') zhPhrasesTab(sub);
  if (tab === 'conversa') convTab(sub, 'zh');
  if (tab === 'leitura') readingTab(sub, 'zh');
}

function zhTonesTab(sub) {
  const s = load();
  const pct = s.toneTotal ? Math.round((s.toneRight / s.toneTotal) * 100) : null;
  sub.innerHTML = `
    <div class="tone-grid" style="margin-bottom:16px">${[1, 2, 3, 4].map(t => `<button class="tone-btn" data-say="${t}"><svg viewBox="0 0 56 30">${`<path d="${TONE_PATH[t]}"/>`}</svg><b>${TONE_INFO[t].name}</b><span>${TONE_INFO[t].hint}</span></button>`).join('')}</div>
    <p class="muted small" style="margin-bottom:16px">Toque num tom para ouvir: mā 👩 mãe, má 🌿 cânhamo, mǎ 🐴 cavalo, mà 😠 bronca. O mesmo som com outra melodia vira outra palavra.</p>
    <div class="list" style="margin-bottom:16px">
      <button class="row" id="ear"><span class="ic t-mint">${ICON.wave}</span><span class="grow"><span class="title one-line">Treino de ouvido · nível ${earLevel() + 1} de ${EAR_LEVELS.length}</span><div class="sub">${esc(EAR_LEVELS[earLevel()].name)}: começa com tons bem diferentes e vai juntando.</div></span><span style="color:var(--lang)">›</span></button>
      <button class="row" id="marks"><span class="ic t-lav" style="font-family:var(--pinyin);font-weight:800">ǎ</span><span class="grow"><span class="title one-line">Sinais dos tons · nível ${marksLevel() + 1} de 3</span><div class="sub">Reconhecer o tom pelo sinal escrito: ā á ǎ à</div></span><span style="color:var(--lang)">›</span></button>
      <button class="row" id="tspk"><span class="ic t-rose">${ICON.mic}</span><span class="grow"><span class="title one-line">Área do tom</span><div class="sub">Fale e veja a sua voz virar desenho: sobe, desce, curva ou fica reta.${s.toneSpeak ? ` Acertos: ${s.toneSpeak.ok} de ${s.toneSpeak.n}.` : ''}</div></span><span style="color:var(--lang)">›</span></button>
    </div>
    <button class="btn soft" id="go">Teste rápido: 8 tons misturados</button>
    <div class="stat-row"><div class="stat"><span class="ic t-mint">${ICON.check}</span><b>${pct === null ? '–' : pct + '%'}</b><span>de acertos</span></div><div class="stat"><span class="ic t-rose">${ICON.wave}</span><b>${s.toneTotal}</b><span>tons treinados</span></div></div>`;
  const ma = ['妈', '麻', '马', '骂'];
  $$('[data-say]', sub).forEach(b => b.onclick = () => sayBtn(b, ma[+b.dataset.say - 1], 'zh', 0.8));
  $('#go', sub).onclick = () => startSession('tones');
  $('#ear', sub).onclick = () => startSession('ear');
  $('#tspk', sub).onclick = () => startSession('toneSpeak', { draw: true });
  $('#marks', sub).onclick = () => startSession('marks');
}

function zhCharsTab(sub) {
  setTimeout(() => { const b = document.getElementById('zbuild'); if (b) b.onclick = () => startSession('build', { lang: 'zh', mode: 'tiles' }); const p = document.getElementById('zpieces'); if (p) p.onclick = () => startSession('pieces'); const m = document.getElementById('zmem'); if (m) m.onclick = () => startSession('memory'); }, 0);
  const s = load();
  const learned = HSK1.slice(0, s.zhNext);
  const left = NEW_ZH_PER_DAY - newToday('zh');
  sub.innerHTML = `
    <button class="btn lang" id="learn" ${s.zhNext >= HSK1.length ? 'disabled' : ''}>${left > 0 ? 'Aprender a próxima palavra' : 'Limite de hoje atingido'}</button>
    <button class="map-door" id="mapgo"><span class="map-door-ic" aria-hidden="true">${MAP_IC}</span><span class="grow"><b class="one-line">Mapa das palavras</b><small class="one-line">${s.zhNext} de ${HSK1.length} já vistas</small></span><span class="chev">${ICON.chev}</span></button>
    <div class="game-row"><button class="game-btn" id="zmem"><span>🃏</span><b>Jogo da memória</b></button><button class="game-btn" id="zpieces"><span>🧩</span><b>Aula e jogo das peças</b></button></div>
    <button class="btn soft" id="zbuild" style="margin-top:8px">Montar frases com os cartões</button>
    <h2 class="section-title">Caderno de escrita</h2>
    <p class="muted small" style="margin:-4px 0 10px">Como um caderno de caligrafia: primeiro você cobre o contorno, ele vai sumindo, e no fim escreve sozinha.</p>
    <div class="cad-shelf">${learned.length ? [...new Set(learned.flatMap(w => [...w[0]]))].reverse().map(ch => { const c = (s.caderno || {})[ch] || {}, cur = (c.cells || []).length; return `<button class="cad-chip${c.sheets > 0 && !cur ? ' full' : ''}" data-cad="${esc(ch)}"><span class="hz">${esc(ch)}</span><span class="cad-n">${cur ? cur + '/' + CAD_CELLS : c.sheets > 0 ? '✓ ' + c.sheets : '0/' + CAD_CELLS}</span></button>`; }).join('') : '<p class="muted small">Aprenda a primeira palavra para abrir o caderno.</p>'}</div>
    <button class="btn soft" id="folhago" style="margin-top:8px">Quadrículas: escrever livre</button>
    <h2 class="section-title">Para escrever de novo</h2>
    <div class="list">${learned.length ? learned.map(([hz, py, pt], i) => `<button class="row" data-w="${i}"><span class="hz">${esc(hz)}</span><span class="grow"><span class="py">${esc(py)}</span><div class="sub">${esc(pt)}</div></span><span class="chev">${ICON.chev}</span></button>`).reverse().join('') : '<div class="empty"><b>Nenhuma palavra ainda</b>Comece pela primeira: 你, você.</div>'}</div>`;
  $('#learn', sub).onclick = () => {
    if (left <= 0) return toast('Já são 5 palavras novas hoje. Revisar ajuda mais agora.');
    startSession('learn');
  };
  $('#mapgo', sub).onclick = () => { subTab.mandarim = 'mapa'; render(); };
  $$('[data-w]', sub).forEach(b => b.onclick = () => startSession('write', { word: HSK1[+b.dataset.w] }));
  $$('[data-cad]', sub).forEach(b => b.onclick = () => startSession('caderno', { chars: [b.dataset.cad] }));
  const fg = $('#folhago', sub); if (fg) fg.onclick = () => startSession('folha');
}

// ---------- mapa das palavras: tudo o que já aprendeu, o que está treinando e o que vem ----------
const MAP_IC = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><rect x="4" y="4" width="7" height="7" rx="2" fill="var(--green)"/><rect x="13" y="4" width="7" height="7" rx="2" fill="var(--green)"/><rect x="4" y="13" width="7" height="7" rx="2" fill="var(--yel)"/><rect x="13" y="13" width="7" height="7" rx="2"/></svg>';
const MAP_LOCK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="10.5" width="14" height="10" rx="2.5"/><path d="M8 10.5V7.5a4 4 0 0 1 8 0v3"/></svg>';
// totais acumulados da prova nova (HSK 3.0, desde 13/12/2026)
const MAP_NEXT = [['HSK 1', 300], ['HSK 2', 500], ['HSK 3', 1000]];
let mapFilter = 'todas';
function mapWords() {
  const z = load().zhNext;
  return HSK1.map((w, i) => {
    const it = metodo.item(`zh:${w[0]}:ouvir`);
    const st = i >= z ? 'falta' : it && it.learned ? 'sabe' : 'treina';
    return { w, i, st, next: i === z, days: st === 'treina' ? Math.min(metodo.SOLO_DAYS, new Set((it && it.solo) || []).size) : 0 };
  });
}
const mapDots = n => `<span class="map-dots" aria-hidden="true">${[0, 1, 2].map(k => `<i class="${k < n ? 'on' : ''}"></i>`).join('')}</span>`;
function zhMapTab(sub) {
  const ws = mapWords(), n = k => ws.filter(x => x.st === k).length;
  const sabe = n('sabe'), treina = n('treina'), falta = n('falta'), T = ws.length;
  const list = mapFilter === 'todas' ? ws : ws.filter(x => x.st === mapFilter);
  const none = { sabe: 'Uma palavra fica verde quando você lembra dela sozinha em 3 dias diferentes.', treina: 'As palavras aparecem aqui assim que você aprende.', falta: 'Você já viu todas as palavras desta etapa.' };
  const flt = (k, c, l) => `<button class="map-f ${k}" data-f="${k}" aria-pressed="${mapFilter === k}"><b>${c}</b><span>${l}</span></button>`;
  sub.innerHTML = `
    <button class="map-back" id="mapback"><span aria-hidden="true">‹</span> Voltar para Escrever</button>
    <h2>Mapa das palavras</h2>
    <div class="map-path" aria-label="Etapas">
      <div class="map-st now"><b>Começo</b><small>${T}</small></div>
      ${MAP_NEXT.map(([nm, q]) => `<div class="map-st">${MAP_LOCK}<b>${nm}</b><small>${q.toLocaleString('pt-BR')}</small></div>`).join('')}
    </div>
    <div class="map-bar" role="img" aria-label="${sabe} aprendidas, ${treina} treinando, ${falta} faltam"><i class="sabe" style="width:${100 * sabe / T}%"></i><i class="treina" style="width:${100 * treina / T}%"></i></div>
    <div class="map-fs">${flt('sabe', sabe, 'aprendidas')}${flt('treina', treina, 'treinando')}${flt('falta', falta, 'por vir')}</div>
    ${list.length ? `<div class="map-grid">${list.map(x => `<button class="map-w ${x.st}${x.next ? ' next' : ''}" data-i="${x.i}" aria-label="${esc(x.w[0])}, ${esc(x.w[1])}, ${{ sabe: 'aprendida', treina: 'treinando', falta: x.next ? 'próxima palavra' : 'por vir' }[x.st]}">
      <span class="map-hz l${[...x.w[0]].length}">${esc(x.w[0])}</span><span class="map-py">${esc(x.w[1])}</span>${x.st === 'sabe' ? `<span class="map-ok">${ICON.check}</span>` : x.st === 'treina' ? mapDots(x.days) : ''}</button>`).join('')}</div>`
      : `<div class="list"><div class="empty"><b>Nada aqui ainda</b>${none[mapFilter]}</div></div>`}`;
  $('#mapback', sub).onclick = () => { subTab.mandarim = 'caracteres'; render(); };
  $$('[data-f]', sub).forEach(b => b.onclick = () => { mapFilter = mapFilter === b.dataset.f ? 'todas' : b.dataset.f; zhMapTab(sub); });
  $$('[data-i]', sub).forEach(b => b.onclick = () => mapSheet(ws[+b.dataset.i]));
}
function mapSheet(x) {
  const [hz, py, pt] = x.w, z = load().zhNext, left = NEW_ZH_PER_DAY - newToday('zh');
  const ex = ZH_PHRASES.find(p => p[0].includes(hz)); // situação: a primeira frase do app que usa a palavra
  const msg = x.st === 'sabe' ? 'Aprendida: você lembrou sozinha em 3 dias.'
    : x.st === 'treina' ? (x.days ? `Você lembrou sozinha em ${x.days} de 3 dias.` : 'Fica verde quando você lembrar sozinha em 3 dias.')
    : x.next ? (left > 0 ? 'É a sua próxima palavra.' : 'É a próxima. Hoje você já aprendeu 5, ela fica para depois.')
    : `Antes dela ${x.i - z === 1 ? 'vem 1 palavra' : `vêm ${x.i - z} palavras`}.`;
  const go = x.st !== 'falta' ? '<button class="btn lang" id="mdo">Escrever</button>' : x.next && left > 0 ? '<button class="btn lang" id="mdo">Aprender agora</button>' : '';
  const { el, close } = rotSheet(x.st === 'sabe' ? 'Você já sabe' : x.st === 'treina' ? 'Treinando' : x.next ? 'Próxima palavra' : 'Ainda vem por aí', `
    <div class="map-card"><span class="map-big">${esc(hz)}</span><b class="py">${esc(py)}</b><span>${esc(pt)}</span>${ex ? `<span class="map-ex"><small>Numa situação:</small><span class="map-ex-hz">${esc(ex[0])}</span><small>${esc(ex[2])}</small></span>` : ''}</div>
    ${x.st === 'treina' ? mapDots(x.days) : ''}<p class="map-msg">${msg}</p>
    <div class="two-btn"><button class="btn soft" id="mplay">Ouvir</button><button class="btn ghost" id="myg">${VIDEO_IC}Em vídeos reais</button></div>${go ? `<div style="margin-top:8px">${go.replace('class="btn lang"', 'class="btn lang" style="width:100%"')}</div>` : ''}`);
  $('#mplay', el).onclick = e => sayBtn(e.currentTarget, hz, 'zh', 0.8);
  $('#myg', el).onclick = () => openExt(youglishUrl(hz, 'zh'));
  const d = $('#mdo', el); if (d) d.onclick = () => { close(); x.st === 'falta' ? startSession('learn') : startSession('write', { word: x.w }); };
}

function zhPhrasesTab(sub) {
  sub.innerHTML = `
    <button class="btn lang" id="go">Ouvir e repetir 3 frases</button>
    <div class="two-btn"><button class="btn soft" id="fill">Frases curinga</button><button class="btn soft" id="mono">Monólogo de 1 min</button></div>
    ${extraRows('zh')}
    ${(load().zhMine || []).length ? `<h2 class="section-title">Suas frases corrigidas</h2><div class="list">${load().zhMine.slice(0, 12).map((p, i) => `<button class="row" data-m="${i}"><span class="grow"><span class="title" style="font-family:var(--hanzi);font-size:20px;font-weight:500">${esc(p[0])}</span><div class="py">${esc(p[1])}</div><div class="sub">${esc(p[2])}</div></span><span class="pi" style="color:var(--lang);width:22px">${ICON.play}</span></button>`).join('')}</div>` : ''}
    <h2 class="section-title">Frases úteis</h2>
    <div class="list">${ZH_PHRASES.map((p, i) => `<button class="row" data-p="${i}"><span class="grow"><span class="title" style="font-family:var(--hanzi);font-size:20px;font-weight:500">${esc(p[0])}</span><div class="py">${esc(p[1])}</div><div class="sub">${esc(p[2])}</div></span><span class="pi" style="color:var(--lang);width:22px">${ICON.play}</span></button>`).join('')}</div>`;
  $('#go', sub).onclick = () => startSession('phrases');
  wireExtraRows(sub, 'zh');
  $('#fill', sub).onclick = () => startSession('fillers', { lang: 'zh' });
  $('#mono', sub).onclick = () => startSession('mono', { lang: 'zh' });
  $$('[data-p]', sub).forEach(b => b.onclick = () => sayBtn(b, ZH_PHRASES[+b.dataset.p][0], 'zh', 0.85));
  $$('[data-m]', sub).forEach(b => b.onclick = () => sayBtn(b, load().zhMine[+b.dataset.m][0], 'zh', 0.85));
}

function allAudioItems() {
  const s = load();
  const zhChars = [...new Set(TONE_SETS.flat().map(t => t[0]))];
  return [
    ...HSK1.map(w => [w[0], 'zh']),
    ...zhChars.filter(c => !HSK1.some(w => w[0] === c)).map(c => [c, 'zh']),
    ['妈', 'zh'], ['麻', 'zh'], ['马', 'zh'], ['骂', 'zh'],
    ...ZH_PHRASES.map(p => [p[0], 'zh']),
    ...shadowPool().map(p => [p[0], 'en']),
    ...s.enWords.flatMap(w => [[w.word, 'en'], ...(w.example ? [[w.example, 'en']] : [])]),
    ...FILLERS_EN.map(p => [p[0], 'en']), ...FILLERS_ZH.map(p => [p[0], 'zh']),
    ...(s.zhMine || []).map(p => [p[0], 'zh']),
    ['你好，我叫熊猫。', 'zh'], ['Hi ' + myName() + '! Ready for today?', 'en'],
  ].filter((x, i, a) => a.findIndex(y => y[0] === x[0] && y[1] === x[1]) === i);
}
let recovering = false;
function accountBox(box) {
  const a = cloud.account();
  if (a && recovering) {
    box.innerHTML = `<form id="np"><div class="field"><label for="np1">Nova senha</label><input id="np1" type="password" autocomplete="new-password" minlength="8" required></div><button class="btn lang" type="submit">Salvar nova senha</button><div id="amsg" class="small" style="margin-top:8px" aria-live="polite"></div></form>`;
    $('#np', box).onsubmit = async e => { e.preventDefault(); const m = $('#amsg', box); m.textContent = 'Salvando...'; try { await cloud.setNewPassword($('#np1', box).value); recovering = false; toast('Senha trocada'); accountBox(box); } catch (err) { m.textContent = err.message; } };
    return;
  }
  if (a) {
    box.innerHTML = `<p style="margin-bottom:4px"><b>${esc(a.email || 'Conectada')}</b></p><p class="muted small" id="slab" style="margin-bottom:16px">${esc(cloud.syncLabel())}</p>
      <div style="display:grid;gap:8px"><button class="btn soft" id="snow">Sincronizar agora</button><button class="btn ghost" id="sout">Sair da conta</button></div>`;
    $('#snow', box).onclick = async e => { e.currentTarget.disabled = true; $('#slab', box).textContent = 'Sincronizando...'; await cloud.syncNow(); render(); };
    $('#sout', box).onclick = async e => {
      if (vault.anyLoose()) {
        const ok = await askPassword('Antes de sair, confirme a senha da conta. Ela liga as suas chaves à conta, para elas voltarem quando você entrar de novo.');
        if (!ok) return;
      }
      if (!confirm('Sair da conta? Primeiro guardo tudo na nuvem, inclusive as chaves criptografadas. Depois limpo este aparelho. Quando você entrar de novo, volta tudo.')) return;
      const b = e.currentTarget; b.disabled = true; b.textContent = 'Guardando tudo...';
      try { await cloud.signOut(); location.hash = '#/hoje'; render(); }
      catch (err) { b.disabled = false; b.textContent = 'Sair da conta'; $('#slab', box).textContent = err.message; toast(err.message, 6000); }
    };
    return;
  }
  box.innerHTML = `<form id="lg"><div class="field"><label for="le">E-mail</label><input id="le" type="email" autocomplete="username" autocapitalize="none" spellcheck="false" required></div>
    <div class="field"><label for="lp">Senha</label><input id="lp" type="password" autocomplete="current-password" minlength="8" required></div>
    <div style="display:grid;gap:8px"><button class="btn lang" type="submit" id="lin">Entrar</button><button class="btn ghost small-btn" type="button" id="lfg">Esqueci a senha</button></div>
    <div id="amsg" class="small" style="margin-top:8px" aria-live="polite"></div></form>`;
  const msg = t => { $('#amsg', box).textContent = t; };
  const vals = () => [$('#le', box).value.trim().toLowerCase(), $('#lp', box).value];
  const lock = on => $$('button', box).forEach(b => { b.disabled = on; });
  $('#lg', box).onsubmit = async e => { e.preventDefault(); const [em, pw] = vals(); lock(true); msg('Entrando...'); try { await cloud.signIn(em, pw); toast('Conta conectada'); render(); } catch (err) { msg(err.message); lock(false); } };
  if ($('#lup', box)) $('#lup', box).onclick = async () => { const f = $('#lg', box); if (!f.reportValidity()) return; const [em, pw] = vals(); lock(true); msg('Criando a conta...'); try { const r = await cloud.signUp(em, pw); if (r === 'in') { toast('Conta criada'); render(); } else { msg('Conta criada. Abra o e-mail que enviamos para ' + em + ' e toque no link de confirmação. Ele volta para o Traço já conectado.'); lock(false); } } catch (err) { msg(err.message); lock(false); } };
  $('#lfg', box).onclick = async () => { const em = vals()[0]; if (!em) { msg('Digite o seu e-mail acima primeiro.'); return; } await cloud.resetPassword(em); msg('Se existir conta com ' + em + ', chegou um e-mail com o link para criar uma senha nova.'); };
}
// ---------------------------------------------------------------- chaves (criptografadas e ligadas à conta)
// 1 s de silêncio em WAV só para ver se a chave do Groq é aceita
async function groqTest(key) {
  const n = 16000, b = new DataView(new ArrayBuffer(44 + n * 2)); const w = (o, t) => [...t].forEach((c, i) => b.setUint8(o + i, c.charCodeAt(0)));
  w(0, 'RIFF'); b.setUint32(4, 36 + n * 2, true); w(8, 'WAVE'); w(12, 'fmt '); b.setUint32(16, 16, true); b.setUint16(20, 1, true); b.setUint16(22, 1, true); b.setUint32(24, 16000, true); b.setUint32(28, 32000, true); b.setUint16(32, 2, true); b.setUint16(34, 16, true); w(36, 'data'); b.setUint32(40, n * 2, true);
  await groqTranscribe(new Blob([b.buffer], { type: 'audio/wav' }), 'en', key);
}
const KEY_INFO = {
  gemini: { name: 'Gemini', label: 'Chave do Gemini', ph: 'Cole aqui', site: 'https://aistudio.google.com/apikey', siteName: 'Abrir o site do Google',
    intro: 'Com ela você conversa falando, recebe correções e a voz que toca no modo silencioso. A chave é grátis e é só sua.',
    check: k => k.length >= 30 && !/\s/.test(k) ? '' : 'Isso não parece a chave do Gemini. Copie de novo, inteira, sem espaços.',
    test: k => geminiTest(k),
    steps: [['Abra o site do Google', 'Use o botão roxo aqui embaixo e entre com o seu Gmail.'], ['Aceite os termos', 'Só aparece na primeira vez. O Google pode já criar uma chave para você.'], ['Toque em Create API key', 'Quer dizer “criar chave”. Se já houver uma chave na lista, pode usar essa.'], ['Copie a chave', 'É um texto comprido, de letras e números. Toque no ícone de copiar.'], ['Volte e cole aqui', 'Cole em Chave do Gemini e toque em Salvar chave.']] },
  groq: { name: 'Groq', label: 'Chave do Groq', ph: 'gsk_...', site: 'https://console.groq.com/keys', siteName: 'Abrir o site do Groq',
    intro: 'Sem chave, a correção da pronúncia roda no próprio iPhone. Com uma chave grátis do Groq ela fica mais precisa, principalmente no mandarim.',
    check: k => /^gsk_\S{20,}$/.test(k) ? '' : 'A chave do Groq começa com gsk_. Copie de novo, inteira, sem espaços.',
    test: null,
    steps: [['Abra o site do Groq', 'Use o botão roxo aqui embaixo. Entre com o seu Gmail ou crie uma conta com e-mail.'], ['Aceite os termos', 'Só aparece na primeira vez.'], ['Toque em Create API Key', 'Quer dizer “criar chave”. Se pedir um nome, escreva Traço.'], ['Copie a chave na hora', 'Ela começa com gsk_ e só aparece uma vez. Toque em copiar.'], ['Volte e cole aqui', 'Cole em Chave do Groq e toque em Salvar chave.']] },
};
function keyGuide(n) {
  const i = KEY_INFO[n];
  const el = document.createElement('div'); el.className = 'soundsheet';
  el.innerHTML = `<div class="soundsheet-in"><div class="snd-top"><b class="one-line">Criar a minha chave do ${esc(i.name)}</b><button class="close-x" aria-label="Fechar">×</button></div>
    <p class="muted small" style="margin-bottom:8px">Leva uns 3 minutos e não precisa de cartão.</p>
    <div class="rules">${i.steps.map(([t, d], k) => `<div class="rule"><span class="rule-n">${k + 1}</span><span><b>${esc(t)}</b><span class="muted small" style="display:block">${esc(d)}</span></span></div>`).join('')}</div>
    <div class="key-warn"><b>Cuide dela como uma senha</b><span>Não mande a chave para ninguém, nem por mensagem. Se o site oferecer plano pago ou pedir cartão, não aceite: a parte grátis basta.</span></div>
    <div style="display:grid;gap:8px;margin-top:16px"><a class="btn lang" href="${esc(i.site)}" target="_blank" rel="noopener noreferrer">${esc(i.siteName)}</a><button class="btn ghost" id="kgok">Já tenho a chave</button></div></div>`;
  document.body.appendChild(el);
  const close = () => el.remove();
  $('.close-x', el).onclick = close; $('#kgok', el).onclick = close; el.addEventListener('click', e => { if (e.target === el) close(); });
}
// pede a senha numa folha (campo escondido) e já confirma na conta; devolve true se deu certo
function askPassword(text) {
  return new Promise(done => {
    const el = document.createElement('div'); el.className = 'soundsheet';
    el.innerHTML = `<div class="soundsheet-in"><div class="snd-top"><b class="one-line">Confirme a senha</b><button class="close-x" aria-label="Fechar">×</button></div>
      <p class="muted small" style="margin-bottom:16px">${esc(text)}</p><form id="apf"><div class="field"><label for="app">Senha da sua conta</label><input id="app" type="password" autocomplete="current-password" required></div>
      <button class="btn lang" type="submit" style="width:100%">Confirmar</button><div id="apm" class="small" style="margin-top:8px" role="alert"></div></form></div>`;
    document.body.appendChild(el);
    const close = r => { el.remove(); done(r); };
    $('.close-x', el).onclick = () => close(false);
    $('#apf', el).onsubmit = async e => { e.preventDefault(); const b = e.submitter || $('#apf button', el); b.disabled = true; b.textContent = 'Um momento...';
      try { await cloud.confirmPassword($('#app', el).value); close(true); } catch (err) { $('#apm', el).textContent = keyErr(err); b.disabled = false; b.textContent = 'Confirmar'; } };
    setTimeout(() => $('#app', el)?.focus(), 50);
  });
}
// erro de senha ou de rede em linguagem simples
const keyErr = e => { const m = String(e && e.message || ''); return /senha errad|E-mail ou senha/i.test(m) ? 'Senha errada. Confira e tente de novo. É a senha que você usa para entrar no Traço.' : m || 'Não deu certo agora. Confira a internet e tente de novo.'; };
function keyCard(box, n) {
  const i = KEY_INFO[n], st = vault.stateOf(n);
  const pass = (id, label) => `<div class="field"><label for="${id}">${esc(label)}</label><input id="${id}" type="password" autocomplete="current-password" required></div>`;
  const paste = () => `<form id="kf-${n}"><div class="field"><label for="kk-${n}">${esc(i.label)}</label><input id="kk-${n}" type="password" autocomplete="off" autocapitalize="none" spellcheck="false" placeholder="${esc(i.ph)}" required></div>${vault.hasSecret() ? '' : pass('kp-' + n, 'Senha da sua conta')}${vault.hasSecret() ? '' : '<p class="muted small" style="margin:-4px 0 10px">A senha só serve para criptografar a chave. Ela não fica guardada.</p>'}<button class="btn lang" type="submit">Salvar chave</button></form>`;
  const confirmForm = `<form id="ks-${n}">${pass('ksp-' + n, 'Senha da sua conta')}<button class="btn lang" type="submit">Ligar à minha conta</button></form>`;
  const how = `<button class="btn soft small-btn" type="button" id="kh-${n}" style="width:100%;margin-top:8px">Como crio a minha?</button>`;
  const del = `<button class="btn ghost small-btn" type="button" id="kd-${n}" style="width:100%;margin-top:8px">Apagar a chave da conta</button>`;
  const test = `<button class="btn soft small-btn" type="button" id="kt-${n}" style="width:100%">Testar a chave</button>`;
  box.innerHTML = st === 'pronta' ? `<p style="margin-bottom:4px"><b>Chave ligada à sua conta ✓</b></p><p class="muted small" style="margin-bottom:16px">Fica criptografada e volta sozinha quando você entra, até em outro celular.</p>${test}${del}`
    : st === 'solta' ? `<p style="margin-bottom:4px"><b>Funcionando</b></p><p class="muted small" style="margin-bottom:16px">Falta um passo: confirme a senha da conta para criptografar a chave e ligar à sua conta. Assim ela volta sozinha quando você entrar de novo.</p>${confirmForm}${del}`
    : st === 'trancada' ? `<p class="muted small" style="margin-bottom:16px">Sua chave está guardada na conta. Confirme a senha para usar neste aparelho. Se você trocou a senha, use a nova.</p>${confirmForm}${del}`
    : st === 'perdida' ? `<p class="muted small" style="margin-bottom:16px">A senha da sua conta mudou e a chave antiga não abre com a senha de agora. É uma proteção. Cole a chave outra vez ou crie uma nova.</p>${paste()}${how}`
    : `<p class="muted small" style="margin-bottom:16px">${esc(i.intro)}</p>${paste()}${how}`;
  box.insertAdjacentHTML('beforeend', `<div id="km-${n}" class="small" style="margin-top:8px" role="alert" aria-live="polite"></div>`);
  const msg = t => { const m = $('#km-' + n, box); if (m) m.textContent = t; };
  const busy = (f, on) => { const b = f.querySelector('button[type=submit]'); if (b) { b.disabled = on; b.textContent = on ? 'Um momento...' : b.dataset.t || b.textContent; } };
  const kf = $('#kf-' + n, box);
  if (kf) kf.onsubmit = async e => {
    e.preventDefault(); const sb = kf.querySelector('button[type=submit]'); sb.dataset.t = sb.textContent;
    const k = $('#kk-' + n, box).value.trim(), bad = i.check(k); if (bad) return msg(bad);
    busy(kf, true); msg('Testando a chave...');
    try {
      // limite grátis acabado (429) quer dizer que a chave existe: guarda mesmo assim
      try { await (i.test || groqTest)(k); } catch (err) { if (err.status !== 429) throw new Error(err.message || 'A chave não funcionou. Copie de novo, inteira.'); }
      const p = $('#kp-' + n, box); if (p) await cloud.confirmPassword(p.value);
      await vault.saveKey(n, k); if (n === 'gemini') forgetGeminiModel();
      cloud.syncNow(); toast('Chave salva e ligada à sua conta'); render();
    } catch (err) { msg(keyErr(err)); busy(kf, false); }
  };
  const ks = $('#ks-' + n, box);
  if (ks) ks.onsubmit = async e => {
    e.preventDefault(); const sb = ks.querySelector('button[type=submit]'); sb.dataset.t = sb.textContent; busy(ks, true); msg('');
    try { await cloud.confirmPassword($('#ksp-' + n, box).value); const now = vault.stateOf(n); if (now === 'pronta') { toast('Chave ligada à sua conta'); render(); } else if (now === 'perdida') render(); else { msg('Não consegui abrir a chave. Confira a internet e tente de novo.'); busy(ks, false); } }
    catch (err) { msg(keyErr(err)); busy(ks, false); }
  };
  const kh = $('#kh-' + n, box); if (kh) kh.onclick = () => keyGuide(n);
  const kt = $('#kt-' + n, box); if (kt) kt.onclick = async () => { msg('Testando...'); try { await (i.test || groqTest)(vault.keyOf(n)); msg('Funcionando.'); } catch (err) { msg(err.message || 'A chave não funcionou.'); } };
  const kd = $('#kd-' + n, box); if (kd) kd.onclick = () => { if (!confirm(`Apagar a chave do ${i.name}? Ela sai da sua conta e de todos os aparelhos. Para usar de novo, você vai precisar colar uma chave.`)) return; vault.removeKey(n); if (n === 'gemini') forgetGeminiModel(); cloud.syncNow(); toast('Chave apagada'); render(); };
}

// quanto cresceu em cada parte: total "aprendido" (lembrou sozinha em 3 dias) e o que entrou nesta semana
function trackHtml(s) {
  const its = Object.values(metodo.items());
  const wk = addDaysKey(dayKey(), -6), pwk = addDaysKey(dayKey(), -13);
  const learnedOn = it => it.learned && it.solo && it.solo.length ? it.solo[Math.min(2, it.solo.length - 1)] : '';
  const area = (name, ic, list, extra = '') => {
    const tot = list.filter(it => it.learned).length, now = list.filter(it => learnedOn(it) >= wk).length, prev = list.filter(it => { const d = learnedOn(it); return d >= pwk && d < wk; }).length;
    const going = list.filter(it => !it.learned).length;
    const trend = now > prev ? `<span class="trk-up">▲ ${now} nesta semana</span>` : now ? `<span>${now} nesta semana</span>` : `<span class="muted">nada novo nesta semana</span>`;
    return `<div class="trk"><span class="ic ${ic}">${name[1]}</span><span class="grow"><b class="one-line">${name[0]}: ${tot} aprendidos</b><span class="small">${trend}${prev ? ` · semana passada ${prev}` : ''} · ${going} em treino${extra}</span></span></div>`;
  };
  const cad = Object.values(s.caderno || {}), sheets = cad.reduce((a, c) => a + (c.sheets || 0), 0);
  const wl = Object.values(s.writeLvl || {}), alone = wl.filter(w => w.lvl >= 3).length;
  return `<div class="card trk-card">
    ${area(['Vocabulário de inglês', 'Aa'], 't-sky', its.filter(it => it.lang === 'en' && it.type === 'word'))}
    ${area(['Verbos e gramática', '⟳'], 't-lav', its.filter(it => it.type === 'verb'))}
    ${its.some(it => it.type === 'bloco') ? area(['Blocos prontos', '“”'], 't-butter', its.filter(it => it.type === 'bloco')) : ''}
    ${area(['Caracteres: ouvir', '耳'], 't-rose', its.filter(it => it.link === 'ouvir'))}
    ${area(['Caracteres: falar', '口'], 't-peach', its.filter(it => it.link === 'som'))}
    ${area(['Escrita', '笔'], 't-mint', its.filter(it => it.link === 'escrever'), ` · ${alone} escreve de memória · ${sheets} ${sheets === 1 ? 'folha' : 'folhas'} do caderno`)}
  </div>`;
}
// painel de progresso: sequência, números da semana, minutos por dia, mês, cada parte e memória
function progressDash(s) {
  const days = s.days || {}, today = new Date(); today.setHours(12, 0, 0, 0);
  const key = d => dayKey(d), add = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
  const monday = add(today, -((today.getDay() + 6) % 7));
  const week = Array.from({ length: 7 }, (_, i) => add(monday, i)), prevWeek = week.map(d => add(d, -7));
  const mins = d => Math.round(((days[key(d)] || {}).secs || 0) / 60);
  const wMin = week.reduce((a, d) => a + mins(d), 0), pMin = prevWeek.reduce((a, d) => a + mins(d), 0);
  // recorde de dias seguidos
  const ks = Object.keys(days).sort(); let best = 0, run = 0, last = null;
  ks.forEach(k => { const d = new Date(k + 'T12:00'); run = last && Math.round((d - last) / 864e5) === 1 ? run + 1 : 1; best = Math.max(best, run); last = d; });
  const sinfo = streakInfo(s), stk = sinfo.streak; best = Math.max(best, sinfo.best, stk);
  const its = Object.values(metodo.items()), learned = its.filter(it => it.learned).length, learnedWeek = its.filter(it => it.learned && (it.solo || [])[2] >= key(monday)).length;
  const p = pace(), acc = p.rate == null ? null : Math.round(p.rate * 100);
  const max = Math.max(10, ...week.map(mins));
  const wd = ['seg', 'ter', 'qua', 'qui', 'sex', 'sáb', 'dom'];
  const bars = week.map((d, i) => { const r = days[key(d)] || {}, m = mins(d), lang = (r.langs || [])[0] || langOfDay(d);
    return `<div class="pg-bar${key(d) === key(today) ? ' now' : ''}"><span class="pg-bv">${m || ''}</span><i class="${m ? lang : ''}" style="height:${Math.max(4, Math.round(100 * m / max))}%"></i><small>${wd[i]}</small></div>`; }).join('');
  // mês
  const m0 = new Date(today.getFullYear(), today.getMonth(), 1), dim = new Date(today.getFullYear(), today.getMonth() + 1, 0).getDate();
  const lead = (m0.getDay() + 6) % 7, monthName = (n => n[0].toUpperCase() + n.slice(1))(m0.toLocaleDateString('pt-BR', { month: 'long' })) + ' ' + m0.getFullYear();
  const cal = [...Array(lead).fill('<span></span>'), ...Array.from({ length: dim }, (_, i) => { const d = new Date(today.getFullYear(), today.getMonth(), i + 1, 12); const k = key(d), on = !!days[k];
    const prev = on && days[key(add(d, -1))] && d.getDay() !== 1, next = on && days[key(add(d, 1))] && d.getDay() !== 0;
    const xc = !on && sinfo.protectedDays.has(k) ? ' pt' : !on && inVacation(k, s) ? ' vc' : '';
    return `<span class="${on ? 'on' : ''}${on && !prev ? ' st' : ''}${on && !next ? ' en' : ''}${k === key(today) ? ' td' : ''}${xc}">${i + 1}</span>`; })].join('');
  const row = (ic, c, title, sub, pct, val, color) => `<div class="pg-row"><span class="ic ${c}">${ic}</span><span class="grow"><b class="one-line">${title}</b><span class="pg-track"><i style="width:${Math.max(3, Math.min(100, pct))}%;background:${color}"></i></span><small class="one-line">${sub}</small></span><b class="pg-val">${val}</b></div>`;
  const part = f => { const l = its.filter(f); return [l.filter(x => x.learned).length, l.length]; };
  const [zl, zt] = part(it => it.lang === 'zh' && it.link === 'ouvir'), [el, et] = part(it => it.lang === 'en' && it.type === 'word'), [vl, vt] = part(it => it.type === 'verb'), [wl, wt] = part(it => it.link === 'escrever');
  const lv = ['A1', 'A2', 'B1', 'B2', 'C1'], li = Math.max(0, lv.indexOf(s.enLevel || 'A1'));
  const memBar = l => { const x = metodo.snapshot(l), t = x.sozinha + x.ajuda + x.nao || 1; return `<div class="pg-mem"><b class="one-line">${l === 'zh' ? 'Mandarim' : 'Inglês'}</b><div class="pg-seg"><i style="width:${100 * x.sozinha / t}%;background:var(--sage-c)"></i><i style="width:${100 * x.ajuda / t}%;background:var(--sun-c)"></i><i style="width:${100 * x.nao / t}%;background:var(--rose-c)"></i></div><small>${x.sozinha} sozinha · ${x.ajuda} com ajuda · ${x.nao} ainda não</small></div>`; };
  return `
    <div class="pg-head"><h1 class="one-line">Progresso</h1><p>Semana de ${week[0].getDate()}/${week[0].getMonth() + 1} a ${week[6].getDate()}/${week[6].getMonth() + 1}</p></div>
    <section class="card pg-streak">
      <div class="pg-big"><b>${stk}</b><span>${stk === 1 ? 'dia seguido' : 'dias seguidos'}</span><small>recorde: ${best}</small></div>
      <div class="pg-week">${week.map((d, i) => { const k = key(d), on = !!days[k], td = k === key(today), pt = !on && sinfo.protectedDays.has(k), vc = !on && !pt && inVacation(k, s); return `<div class="${on ? 'on' : ''}${td ? ' td' : ''}${pt ? ' pt' : ''}${vc ? ' vc' : ''}"><span>${on ? '<svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>' : pt ? RI.shield : vc ? RI.sun : td ? d.getDate() : ''}</span>${wd[i]}</div>`; }).join('')}</div>
      ${rotActions(s)}
    </section>
    <div class="pg-kpis">
      <div class="card pg-k"><small>Nesta semana</small><b>${wMin >= 60 ? `${Math.floor(wMin / 60)}h ${wMin % 60}` : wMin + ' min'}</b><em class="${wMin >= pMin ? 'up' : 'down'}">${wMin >= pMin ? '+' : '−'}${Math.abs(wMin - pMin)} min</em></div>
      <div class="card pg-k"><small>Aprendidos</small><b>${learned}</b><em class="up">+${learnedWeek} na semana</em></div>
      <div class="card pg-k"><small>Acertos</small><b>${acc == null ? '—' : acc + '%'}</b><em class="${acc == null ? '' : acc >= 60 ? 'up' : 'down'}">${acc == null ? 'ainda pouco' : acc >= 60 && acc <= 85 ? 'na medida' : acc > 85 ? 'fácil demais' : 'difícil'}</em></div>
    </div>
    ${goalCard(s)}
    ${skillsCard(s, langOfDay())}
    <section class="card pg-card"><div class="pg-ch"><b>Minutos por dia</b><span class="pg-lg"><i class="zh"></i>mandarim <i class="en"></i>inglês</span></div><div class="pg-bars">${bars}</div></section>
    <section class="card pg-card"><div class="pg-ch"><b>${monthName}</b><small>${Object.keys(days).filter(k => k.startsWith(key(m0).slice(0, 7))).length} dias de treino</small></div>
      <div class="pg-cal">${['s', 't', 'q', 'q', 's', 's', 'd'].map(x => `<em>${x}</em>`).join('')}${cal}</div>
      <div class="pg-calleg"><span><i class="on"></i>estudou</span><span><i class="pt"></i>proteção</span><span><i class="vc"></i>férias</span></div></section>
    ${forecastCard(s)}
    <section class="card pg-card"><div class="pg-ch"><b>Cada parte</b><small>aprendido = lembrou sozinha em 3 dias</small></div>
      ${row('<span style="font-family:var(--hanzi)">文</span>', 't-rose', 'Primeiras 150 palavras', `${s.zhNext} de ${HSK1.length} palavras vistas · ${zl} aprendidas`, 100 * s.zhNext / HSK1.length, Math.round(100 * s.zhNext / HSK1.length) + '%', 'var(--rose-c)')}
      ${row(ICON.brush, 't-mint', 'Escrita', `${wl} de memória · ${wt - wl} em treino`, wt ? 100 * wl / wt : 0, wl, 'var(--sage-c)')}
      ${row('<b style="font-size:13px">Aa</b>', 't-lav', 'Inglês · rumo ao B2', `nível ${lv[li]} · ${el} palavras aprendidas`, 100 * (li + 1) / 4, lv[li], 'var(--lil-c)')}
      ${row(ICON.chat, 't-butter', 'Verbos e gramática', `${vl} aprendidos · ${vt - vl} em treino`, vt ? 100 * vl / vt : 0, vl, 'var(--sun-c)')}
      ${(() => { const bi = Object.values(metodo.items()).filter(it => it.type === 'bloco'), bl = bi.filter(it => it.learned).length, bt = BLOCOS_EN.length + BLOCOS_ZH.length;
        return row(BLOCO_IC, 't-butter', 'Blocos prontos', `${bl} aprendidos · ${bi.length - bl} em treino · ${bt} no total`, 100 * bl / bt, bl, 'var(--sun-c)'); })()}
      ${row(ICON.wave, 't-peach', 'Tons', `melhor nota na Área do tom`, s.toneBest || 0, (s.toneBest || 0) + '%', 'var(--peach-c)')}
    </section>
    <section class="card pg-card"><div class="pg-ch"><b>Memória</b><small>como você lembra hoje</small></div>${memBar('zh')}${memBar('en')}</section>
    ${whyCard(s)}`;
}
function viewProgress(main) {
  const s = load();
  const st = cardStats();
  const daysDone = Object.keys(s.days).length;
  const mins = Math.round(Object.values(s.days).reduce((a, d) => a + d.secs, 0) / 60);
  const now = new Date();
  const y = now.getFullYear();
  const first = new Date(y, 0, 1);
  const cells = [];
  for (let d = new Date(first); d.getFullYear() === y; d.setDate(d.getDate() + 1)) {
    const rec = s.days[dayKey(d)];
    const cls = rec ? (rec.langs.length === 1 ? rec.langs[0] : langOfDay(d)) : d > now ? 'future' : '';
    cells.push(`<i class="${cls}"></i>`);
  }
  main.innerHTML = `
    ${progressDash(s)}
    <div class="sec-head"><h2 class="one-line">Mais números</h2></div>
    <div class="pg-nums card">
      ${[[ICON.brush, 't-mint', s.written, 'caracteres escritos'], [ICON.mic, 't-lav', s.shadowDone, 'frases de shadowing'], [ICON.chat, 't-butter', Object.keys(s.diary).length, 'dias de diário'], [ICON.cards, 't-rose', st.total, 'flashcards']]
        .map(([ic, c, n, t]) => `<div class="pg-num"><span class="ic ${c}">${ic}</span><b>${n}</b><small>${t}</small></div>`).join('')}
    </div>
    <h2 class="section-title">Seu ritmo</h2>
    ${(() => { const p = pace(); const nm = (load().mistakes || []).length;
      return `<div class="list" style="padding:16px;margin-bottom:16px"><h3 class="one-line" style="margin:0 0 4px">${esc(p.label)}</h3>
      <p class="small">${p.rate == null ? 'Ainda sem respostas suficientes.' : `Acertos nas últimas ${p.n} respostas: <b>${Math.round(p.rate * 100)}%</b>.`} ${esc(p.tip)}</p>
      <p class="muted small" style="margin-top:8px">O ideal é acertar entre 60% e 80%. Hoje: ${p.zhNew} caracteres novos por treino e ${p.enVocab} palavras novas de inglês por vez.</p>
      <a class="btn soft small-btn" href="#/caderno" style="margin-top:8px">Caderno de erros (${nm})</a></div>`; })()}
    <h2 class="section-title">Imersão até dez/2027</h2>
    ${(() => { const { phase, toNext, nextPh, st, im } = immersion(); const vids = (im.videos || []).filter(v => v.score != null).length;
      return `<div class="list" style="padding:16px;margin-bottom:16px">${PHASES.map(p => `<div class="phase${p.n === phase ? ' on' : p.n < phase ? ' done' : ''}"><span class="dot">${p.n < phase ? '✓' : p.n}</span><span style="min-width:0"><b class="one-line">${esc(p.name)}</b><span class="muted small">${p.days ? `${p.days} dias seguidos · ` : ''}${esc(p.what)}</span></span></div>`).join('')}
      <p class="small" style="margin-top:8px">${nextPh ? `Você está com <b>${st}</b> ${st === 1 ? 'dia seguido' : 'dias seguidos'}. Faltam <b>${toNext}</b> para a fase ${nextPh.n}.` : 'Você chegou na última fase!'}${vids ? ` Vídeos assistidos com quiz: <b>${vids}</b>.` : ''}</p>
      <p class="muted small" style="margin-top:8px">Uma fase liberada não volta atrás, mesmo se a sequência quebrar.</p>
      ${phase >= 2 ? `<div class="two-btn" style="margin-top:8px"><a class="btn soft small-btn" href="#/video-en">Vídeo em inglês</a><a class="btn soft small-btn" href="#/video-zh">Vídeo em mandarim</a></div>` : ''}</div>`; })()}
    <h2 class="section-title">Seu nível</h2>
    ${['en', 'zh'].map(l => { const ts = (s.tests || []).filter(t => t.lang === l); const t = ts[0]; const ra = (s.readAloud || []).filter(r => r.lang === l).slice(0, 5); const raAvg = ra.length ? Math.round(ra.reduce((a, r) => a + r.score, 0) / ra.length) : null;
      return `<div class="list lvl-card" data-lang="${l}" style="margin-bottom:16px"><h3>${l === 'zh' ? 'Mandarim' : 'Inglês'}${t ? `: ${t.total}/100` : ''}</h3>
      <p class="muted small" style="margin-bottom:8px">${t ? `${esc(t.level)} · teste de ${new Date(t.date).toLocaleDateString('pt-BR')}` : 'Faça o primeiro teste para ver o seu nível.'}</p>
      ${t ? Object.entries(t.skills).map(([k, v]) => `<div class="sk"><span>${SKILL_PT[k]}</span><div class="bar"><i style="width:${v}%"></i></div><b>${v}</b></div>`).join('') : ''}
      ${raAvg !== null ? `<p class="small" style="margin-top:8px">Leitura em voz alta (últimas ${ra.length}): <b>${raAvg}/100</b></p>` : ''}
      ${ts.length > 1 ? `<p class="small muted" style="margin-top:8px">Evolução: ${ts.slice(0, 6).reverse().map(x => x.total).join(' → ')}</p>` : ''}
      <button class="btn soft" data-test="${l}" style="margin-top:8px;width:100%">Fazer o teste agora</button></div>`; }).join('')}
    <h2 class="section-title">${y}, dia a dia</h2>
    <div class="year" aria-label="Dias de treino em ${y}">${cells.join('')}</div>
    <div class="legend"><span style="--c:var(--jade)">Mandarim</span><span style="--c:var(--indigo)">Inglês</span></div>
    <h2 class="section-title">Sua conta</h2>
    <div class="list" id="acct" style="padding:16px"></div>
    <h2 class="section-title">Conversa com o Gemini</h2>
    <div class="list" id="kc-gemini" style="padding:16px"></div>
    <h2 class="section-title">Correção da pronúncia</h2>
    <div class="list" id="kc-groq" style="padding:16px"></div>
    <h2 class="section-title">Som</h2>
    <div class="list" style="padding:16px">
      ${geminiKey()
        ? `<p class="small" style="margin-bottom:8px"><b id="acount">Contando os áudios...</b></p>
           <p class="muted small" style="margin-bottom:16px">Áudio baixado toca na hora, no modo silencioso e sem internet. Baixe todos de uma vez:</p>
           <div class="bar" aria-hidden="true"><i id="abar" style="width:0%"></i></div>
           <button class="btn lang small-btn" id="adl" style="width:100%;margin-top:16px">Baixar todos os áudios</button>`
        : `<p class="small" style="margin-bottom:8px"><b>Para tocar no modo silencioso, cole a chave do Gemini acima.</b></p>
           <p class="muted small" style="margin-bottom:16px">Sem a chave, o app usa a voz do iPhone, que o iOS silencia no modo silencioso.</p>`}
      <label class="switch-row" style="display:flex;align-items:center;justify-content:space-between;gap:16px;margin-top:16px"><span><b class="small">Voz britânica grátis no aparelho</b><br><span class="muted small">Inglês sem gastar o Gemini. Gera cada frase uma vez (alguns segundos) e guarda.</span></span><input type="checkbox" id="lvoice" ${localVoiceOn() ? 'checked' : ''} style="width:24px;height:24px;flex:none"></label>
      <p class="muted small" style="margin:16px 0 8px">Toque para testar:</p>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px"><button class="btn soft small-btn" id="t-zh" style="width:100%">Mandarim</button><button class="btn soft small-btn" id="t-en" style="width:100%">Inglês</button></div>
      <div id="smsg" class="small muted" style="margin-top:8px" aria-live="polite"></div>
    </div>
    <h2 class="section-title">Diagnóstico do som</h2>
    <div class="list" style="padding:16px">
      <p class="muted small" style="margin-bottom:16px">Se algum som não tocar, toque aqui e me mande um print do resultado.</p>
      <button class="btn ghost small-btn" id="diag" style="width:100%">Rodar diagnóstico</button>
      <pre id="diagout" style="white-space:pre-wrap;font-size:12px;line-height:1.45;margin:16px 0 0;color:var(--ink);display:none"></pre>
    </div>
    <h2 class="section-title">Backup</h2>
    <div class="list" style="padding:16px">
      <p class="muted small" style="margin-bottom:16px">${cloud.account() ? 'Seu progresso já fica salvo na nuvem. O arquivo de backup é uma cópia extra.' : 'Sem conta, o progresso fica só neste aparelho. Salve um backup de vez em quando.'}</p>
      <div style="display:grid;gap:8px"><button class="btn ghost" id="exp">Salvar backup</button>
      <label class="btn ghost" for="imp" style="cursor:pointer">Restaurar backup</label><input type="file" id="imp" accept="application/json,.json" hidden></div>
    </div>
    <p class="muted small" style="text-align:center;margin-top:24px">Traço, versão ${APP_VERSION}</p>`;
  $$('[data-test]', main).forEach(b => b.onclick = () => startSession('test', { lang: b.dataset.test }));
  $('#exp', main).onclick = exportBackup;
  KEY_INFO.groq.test = groqTest;
  vault.NAMES.forEach(n => keyCard($('#kc-' + n, main), n));
  $('#lvoice', main).onchange = e => { setLocalVoice(e.target.checked); toast(e.target.checked ? 'Voz grátis ligada' : 'Voz grátis desligada'); };
  accountBox($('#acct', main));
  const tsnd = async (t, l, b) => { const m = $('#smsg', main); m.textContent = 'Tocando...'; await sayBtn(b, t, l); m.textContent = core.lastVoice === 'gemini' ? 'Tocou com a voz do Gemini.' : 'Tocou com a voz do iPhone. Se não ouviu, confira o modo silencioso.'; };
  const adl = $('#adl', main);
  if (adl) {
    const items = audioItemsAll();
    const show = (n, t) => { if (!$('#acount', main)) return; $('#acount', main).textContent = `${n} de ${t} áudios no iPhone`; $('#abar', main).style.width = Math.round(100 * n / t) + '%'; };
    core.audioCount(items).then(n => { show(n, items.length); if (n >= items.length) { adl.textContent = 'Todos os áudios baixados'; adl.disabled = true; } });
    let running = false, stop = false;
    adl.onclick = async () => {
      if (running) { stop = true; adl.textContent = 'Parando...'; return; }
      running = true; stop = false; adl.textContent = 'Parar download'; autoDl.manual = true;
      core.resetTts();
      const r = await core.downloadAll(items, show, () => stop);
      running = false; autoDl.manual = false;
      if (r.error) { adl.textContent = 'Continuar download'; $('#smsg', main).textContent = 'Parou em ' + r.done + ': ' + r.error; }
      else if (r.stopped) adl.textContent = 'Continuar download';
      else { adl.textContent = 'Todos os áudios baixados'; adl.disabled = true; toast('Pronto! Todos os áudios estão no iPhone.'); }
    };
  }
  $('#diag', main).onclick = async () => {
    const out = $('#diagout', main); out.style.display = 'block'; out.textContent = 'Testando...';
    core.resetTts(); core.soundLog.length = 0;
    const head = [
      'Traço ' + APP_VERSION,
      'iPhone instalado na Tela de Início: ' + (navigator.standalone || matchMedia('(display-mode: standalone)').matches ? 'sim' : 'não'),
      'Internet: ' + (navigator.onLine ? 'sim' : 'não'),
      'Chave do Gemini: ' + (geminiKey() ? 'sim' : 'não'),
      'Sessão de áudio: ' + core.audioSessionType(),
      'Voz do iPhone disponível: ' + ('speechSynthesis' in window ? 'sim' : 'não'),
    ];
    await speak('你好', 'zh');
    out.textContent = head.join('\n') + '\n\nVoz usada: ' + (core.lastVoice === 'gemini' ? 'Gemini' : 'iPhone') + '\n\n' + core.soundLog.join('\n');
  };
  $('#t-zh', main).onclick = e => tsnd('你好，我叫熊猫。', 'zh', e.currentTarget);
  $('#t-en', main).onclick = e => tsnd('Hi ' + myName() + '! Ready for today?', 'en', e.currentTarget);
  $('#imp', main).onchange = async e => {
    const f = e.target.files[0]; if (!f) return;
    if (!confirm('Restaurar substitui o progresso atual deste aparelho. Continuar?')) return;
    try { await importBackup(f); toast('Backup restaurado'); render(); } catch (err) { toast(err.message || 'Não deu para ler este arquivo.'); }
  };
  wireRot(main);
}


// ---------------------------------------------------------------- conversa com o Gemini
const TOPICS = {
  en: ['Como foi o seu dia', 'Seu trabalho na agência', 'A série que você está vendo', 'Planos para o fim de semana', 'Uma viagem dos sonhos', 'Livre'],
  zh: ['Apresentação', 'Comida e bebida', 'Família e amigos', 'Números e horas', 'Compras', 'Livre'],
};
function chatSystem(lang, topic) {
  if (lang === 'en') return `You are ${myName()}'s English conversation partner. ${myName()} is a Brazilian Portuguese speaker. Her listening and reading are strong; speaking and writing are what she is practising. Topic: ${topic}.
Rules: reply in natural, everyday spoken British English (British spelling, vocabulary and expressions, e.g. flat, holiday, colour), 1 to 3 short sentences, and end with one simple follow-up question. Be warm, curious and specific, never a teacher giving a lecture.
Return only JSON with these keys:
"reply": your English reply;
"translation": the Portuguese translation of your reply;
"correction": only if her last message has one of the mistakes that most hurt understanding (at most 2 in the whole conversation, never small slips), write the corrected sentence in British English, then a line break, then a very short explanation in Portuguese; otherwise "".` + methodRules('en');
  const known = HSK1.slice(0, Math.max(load().zhNext, 20)).map(w => w[0]).join(' ');
  return `Você é parceiro de conversa de mandarim para a ${myName()}, brasileira, iniciante absoluta (nível HSK 1). Tema: ${topic}.
Regras: responda com UMA frase curta em chinês simplificado, usando de preferência estas palavras que ela conhece: ${known}. Termine com uma pergunta simples. Ela pode escrever em caracteres, em pinyin ou em português; se escrever em português, ensine como dizer aquilo em chinês.
Responda só com JSON com estas chaves:
"reply": a frase em chinês simplificado;
"pinyin": o pinyin com marcas de tom;
"translation": a tradução em português;
"correction": só se a última mensagem dela tiver um erro que atrapalha entender (no máximo 2 na conversa toda), mostre a frase correta em chinês com pinyin, uma quebra de linha e uma explicação curtíssima em português; se ela escreveu em português, ajude a chegar sozinha (pista pequena, pista maior) antes de dar a frase; senão, "".` + methodRules('zh');
}

// ---------------------------------------------------------------- leitura
const ZH_DICT = (() => { const d = {}; HSK1.forEach(([h, p, m]) => { d[h] = [p, m]; }); return { ...d, ...ZH_EXTRA }; })();
const ipaOf = w => (w && (w.ipa || IPA[String(w.word || '').toLowerCase()])) || '';
const ipaHtml = w => { const i = ipaOf(w); return i ? `<span class="ipa">/${esc(i)}/</span>` : ''; };
function saveEnWord(word, meaning, example, level, examplePt, ipa) {
  const exists = load().enWords.find(w => w.word.toLowerCase() === word.toLowerCase());
  if (exists) return exists.id;
  const w = { id: 'en-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5), word, meaning, example: example || '', examplePt: examplePt || '', level: level || '', learned: new Date().toISOString(), ipa: ipa || IPA[word.toLowerCase()] || '' };
  setTimeout(() => metodo.ensure('en:' + w.id, { lang: 'en', type: 'word', ref: w.id }), 0);
  update(s => { s.enWords.unshift(w); });
  addCard(w.id, 'en', w.id);
  return w.id;
}
// tradução de qualquer palavra tocada no texto (guardada no aparelho para não perguntar de novo)
async function glossWord(word, sentence, lang) {
  const key = 'traco.gloss', k = lang + '|' + word.toLowerCase();
  let cache = {}; try { cache = JSON.parse(localStorage.getItem(key) || '{}'); } catch {}
  if (cache[k]) return cache[k];
  if (!geminiKey()) throw new Error('Para traduzir qualquer palavra, coloque a chave do Gemini em Progresso.');
  const j = await geminiChat(lang === 'zh'
    ? 'You are a Chinese-Portuguese dictionary for a Brazilian beginner. Give the meaning of the word as used in the sentence. Return ONLY JSON: {"pinyin": "with tone marks", "pt": "significado curto em português"}'
    : 'You are an English-Portuguese dictionary for a Brazilian learner. Give the meaning of the word as used in the sentence (British English). Return ONLY JSON: {"base": "dictionary form, e.g. went -> go", "pt": "significado curto em português, como usado na frase"}',
    [{ role: 'user', text: `Word: ${word}\nSentence: ${sentence}` }]);
  const r = { pt: String(j.pt || ''), pinyin: String(j.pinyin || ''), base: String(j.base || '') };
  cache[k] = r; try { localStorage.setItem(key, JSON.stringify(cache)); } catch {}
  return r;
}

// Palavras novas de um nível (CEFR), sem repetir as que ela já tem
// palavras prontas do nível que ela ainda não tem nem marcou como "Já sei"
function readyVocab(level, n) {
  const skip = new Set([...load().enWords.map(w => w.word.toLowerCase()), ...(load().enKnown || [])]);
  return (VOCAB[level] || []).filter(w => !skip.has(w[0].toLowerCase())).slice(0, n).map(w => ({ word: w[0], pt: w[1], example: w[2], example_pt: w[3], ipa: IPA[w[0].toLowerCase()] || '' }));
}
async function newVocab(level, n) {
  const have = [...load().enWords.map(w => w.word.toLowerCase()), ...(load().enKnown || [])].slice(0, 500).join(', ');
  const j = await geminiChat(`You are building a vocabulary course of the most useful words for each CEFR level, in BRITISH English, for a Brazilian learner. Give ${n} common, high-frequency words typical of level ${level} (A1 = very basic everyday words; C1 = advanced). Prefer single words; use a short phrase only if it is a fixed expression. Do NOT use any of these words she already has: ${have || 'none'}.
Return ONLY JSON: {"words": [{"word": "...", "pt": "tradução curta em português", "ipa": "British (RP) IPA, without slashes", "example": "a short natural British example sentence using it", "example_pt": "tradução da frase"}]}`, [{ role: 'user', text: 'Give the words now.' }]);
  const skip = new Set([...load().enWords.map(w => w.word.toLowerCase()), ...(load().enKnown || [])]);
  const out = (j.words || []).filter(x => x.word && x.pt && !skip.has(String(x.word).toLowerCase())).slice(0, n).map(x => ({ word: String(x.word), pt: String(x.pt), example: String(x.example || ''), example_pt: String(x.example_pt || ''), ipa: String(x.ipa || '').replace(/^\/|\/$/g, '') }));
  if (!out.length) throw new Error('resposta vazia');
  return out;
}

const CEFR = ['A1', 'A2', 'B1', 'B2', 'C1'];
const EN_TEXT_LEVEL = { 'Fácil': 'A2', 'Médio': 'B1' };
// quanto do texto ela já conhece (mandarim: palavras aprendidas; inglês: nível do texto x nível dela)
function readFit(t) {
  const s = load();
  if (t.lang === 'zh' || t.lines) {
    const known = new Set([...HSK1.slice(0, s.zhNext).map(w => w[0]), ...(s.zhMine || []).map(w => w[0])]);
    const toks = t.lines.flatMap(l => l[0].split(/\s+/)).filter(w => /[\u4e00-\u9fff]/.test(w));
    const pct = toks.length ? Math.round(100 * toks.filter(w => known.has(w)).length / toks.length) : 100;
    return { ok: t.mine || pct >= 75, label: `${pct}% das palavras você já sabe` };
  }
  const tl = t.mine ? (t.cefr || s.enLevel || 'A1') : EN_TEXT_LEVEL[t.level] || 'B1';
  const ok = CEFR.indexOf(tl) <= CEFR.indexOf(s.enLevel || 'A1');
  return { ok, label: `nível ${tl}` };
}
function readingList(lang) { return [...(load().myReads || []).filter(r => r.lang === lang), ...(lang === 'en' ? EN_READING : ZH_READING)].map(t => ({ ...t, lang })); }
const READ_TOPICS = ['Dia a dia', 'Trabalho', 'Viagem', 'Comida', 'Mistério', 'Amizade'];
function readingTab(sub, lang) {
  const list = readingList(lang);
  const done = load().readSeen || {};
  const today = Object.values(done).some(d => d.slice(0, 10) === new Date().toISOString().slice(0, 10));
  sub.innerHTML = `<p class="muted" style="margin-bottom:16px">${lang === 'en' ? 'Textos curtos em inglês britânico. Toque nas palavras marcadas para ver o significado e responda 3 perguntas no fim.' : 'Textos curtos com as palavras do HSK 1. Toque em qualquer palavra para ver pinyin e significado.'}</p>
    <div class="list" style="padding:16px;margin-bottom:16px">
      <p style="margin-bottom:4px"><b>Desafio: uma leitura por dia</b> ${today ? '<span style="color:var(--lang)">· feito hoje ✓</span>' : ''}</p>
      ${geminiKey() ? `<p class="muted small" style="margin-bottom:16px">Ou peça uma história nova, no seu nível, com você de personagem.</p>
      <div class="chips" id="rtop">${READ_TOPICS.map((t, i) => `<button class="chip" aria-pressed="${i === 0}" data-t="${esc(t)}">${esc(t)}</button>`).join('')}</div>
      <div class="field" style="margin-top:8px"><label for="rown">Ou um tema seu (opcional)</label><input id="rown" autocomplete="off" placeholder="${lang === 'en' ? 'ex.: uma reunião que deu errado' : 'ex.: comprar frutas na feira'}"></div>
      <button class="btn lang" id="rmake">Criar uma leitura para mim</button><div id="rmsg" class="small" aria-live="polite" style="margin-top:8px"></div>` : '<p class="muted small">Com a chave do Gemini, o app também cria histórias no seu nível.</p>'}
    </div>`;
  const fit = list.map(readFit);
  const row = (t, i) => `<button class="row" data-r="${i}"><span class="grow"><span class="title one-line"${lang === 'zh' ? ' style="font-family:var(--hanzi)"' : ''}>${esc(lang === 'zh' ? t.title.replace(/ /g, '') : t.title)}</span><div class="sub">${t.mine ? '<b style="color:var(--lang)">Feita para você</b> · ' : ''}${esc(fit[i].label)}${done[t.id] ? ' · lido ✓' : ''}</div></span><span style="color:var(--lang)">›</span></button>`;
  const okIdx = list.map((t, i) => i).filter(i => fit[i].ok), laterIdx = list.map((t, i) => i).filter(i => !fit[i].ok);
  const listHtml = `
    <h2 class="section-title" style="margin-top:0">No seu nível</h2>
    ${okIdx.length ? `<div class="list">${okIdx.map(i => row(list[i], i)).join('')}</div>` : `<div class="empty"><b>Ainda não tem texto no seu nível</b>${lang === 'zh' ? 'Aprenda mais caracteres e crie uma leitura acima: ela usa só as palavras que você já sabe.' : 'Crie uma leitura acima: ela é escrita no seu nível, com as palavras que você está aprendendo.'}</div>`}
    ${laterIdx.length ? `<h2 class="section-title">Para depois</h2><p class="muted small" style="margin:-6px 0 10px">Ainda acima do seu nível. Ficam aqui para quando você chegar lá.</p><div class="list" style="opacity:.6">${laterIdx.map(i => row(list[i], i)).join('')}</div>` : ''}`;
  sub.insertAdjacentHTML('beforeend', listHtml);
  $$('[data-r]', sub).forEach(b => b.onclick = () => startSession('read', { lang, id: list[+b.dataset.r].id }));
  shelfSection(sub, lang);
  const mk = $('#rmake', sub); if (!mk) return;
  $$('#rtop .chip', sub).forEach(c => c.onclick = () => $$('#rtop .chip', sub).forEach(x => x.setAttribute('aria-pressed', x === c)));
  mk.onclick = async () => {
    const topic = $('#rown', sub).value.trim() || $('#rtop .chip[aria-pressed="true"]', sub).dataset.t;
    mk.disabled = true; $('#rmsg', sub).textContent = 'Escrevendo a sua história (uns 10 segundos)...';
    try { const r = await makeReading(lang, topic); toast('Leitura pronta'); startSession('read', { lang, id: r.id }); }
    catch (e) { $('#rmsg', sub).textContent = e.status === 429 ? 'A cota grátis do Gemini acabou por agora.' : 'Não deu certo agora: ' + e.message; mk.disabled = false; }
  };
}
// Luca: material 70 a 80% conhecido, personalizado e com emoção (você de personagem)
async function makeReading(lang, topic) {
  const id = 'my-' + Date.now().toString(36);
  let r;
  if (lang === 'en') {
    const lv = load().enLevel || 'A1';
    const mine = load().enWords.slice(0, 25).map(w => w.word).join(', ');
    const size = { A1: '5 to 6 very short sentences (40 to 60 words), present simple mostly', A2: '6 to 8 short sentences (60 to 90 words), present and simple past', B1: '8 to 10 sentences (100 to 140 words)', B2: '8 to 10 sentences (120 to 160 words)', C1: '10 sentences (150 to 180 words)' }[lv];
    const j = await geminiChat(`You write graded readers in BRITISH English for ${myName()}, a Brazilian learner at CEFR ${lv}. Write it like for a child learning: ${size}. Use ONLY vocabulary and grammar of level ${lv} or lower; at most 2 words above her level. Reuse some of the words she is learning: ${mine || '(none yet)'}. ${myName()} is the main character. Theme: ${topic}. British spelling. Give it a small feeling or twist.
Return ONLY JSON: {"title": "short title, max 6 words", "text": ["sentence 1", "..."], "words": {"phrase from the text, lowercase": "significado em português", "... 6 to 10 items": ""}, "questions": [["question in English", ["option", "option", "option"], index_of_correct_0_to_2], "... exactly 3"]}`, [{ role: 'user', text: 'Write it now.' }]);
    if (!Array.isArray(j.text) || !j.text.length) throw new Error('resposta incompleta');
    r = { id, lang, mine: true, cefr: lv, title: String(j.title || topic), level: lv, text: j.text.map(String), words: j.words || {}, questions: (j.questions || []).slice(0, 3) };
  } else {
    const learned = HSK1.slice(0, load().zhNext).map(w => w[0]);
    if (learned.length < 8) throw new Error('aprenda pelo menos 8 palavras em Escrever primeiro. A leitura usa só as palavras que você já sabe');
    const known = learned.join(' ');
    const j = await geminiChat(`You write tiny graded readers in Mandarin (simplified) for ${myName()}, a Brazilian absolute beginner (HSK 1). Write 5 or 6 very short sentences, a little story where ${myName()} (写作 ${myName()}) is the main character. Theme: ${topic}. Use ONLY these words she already learned: ${known} (plus ${myName()}, numbers and punctuation). At most 1 new word. Sentences of 2 to 6 words, like for a small child.
Separate EVERY word with a single space, including punctuation (e.g. "我 是 巴西 人 。").
Return ONLY JSON: {"title": "short Chinese title, words separated by spaces", "titlePt": "título em português", "lines": [["words separated by spaces", "full sentence pinyin with tone marks", "tradução em português"], "..."], "words": {"每个 new word not in the list": ["pinyin", "significado em português"]}, "questions": [["pergunta em português", ["opção", "opção", "opção"], index_of_correct_0_to_2], "... exactly 3"]}`, [{ role: 'user', text: 'Write it now.' }]);
    if (!Array.isArray(j.lines) || !j.lines.length) throw new Error('resposta incompleta');
    r = { id, lang, mine: true, title: String(j.title || topic), titlePt: String(j.titlePt || ''), level: 'HSK 1', lines: j.lines.map(l => [String(l[0] || ''), String(l[1] || ''), String(l[2] || '')]), words: j.words || {}, questions: (j.questions || []).slice(0, 3) };
  }
  r.questions = r.questions.filter(q => Array.isArray(q) && Array.isArray(q[1]) && q[1].length >= 2).map(q => [String(q[0]), q[1].map(String), Math.max(0, Math.min(q[1].length - 1, Number(q[2]) || 0))]);
  update(s => { s.myReads = [r, ...(s.myReads || [])].slice(0, 30); });
  return r;
}
function glossPop(anchor, html) {
  $$('.gloss').forEach(g => g.remove());
  const g = document.createElement('div'); g.className = 'gloss'; g.innerHTML = html; g.setAttribute('role', 'status');
  document.getElementById('session').appendChild(g);
  const r = anchor.getBoundingClientRect(), W = window.innerWidth;
  g.style.top = Math.min(window.innerHeight - 120, r.bottom + 8) + 'px';
  g.style.left = Math.max(12, Math.min(W - g.offsetWidth - 12, r.left + r.width / 2 - g.offsetWidth / 2)) + 'px';
  setTimeout(() => document.addEventListener('click', function off(e) { if (!g.contains(e.target)) { g.remove(); document.removeEventListener('click', off, true); } }, true), 0);
}
function stepRead(body, step) {
  const lang = step.lang;
  document.getElementById('session').dataset.lang = lang;
  const t = readingList(lang).find(x => x.id === step.id);
  const sentences = lang === 'en' ? t.text : t.lines.map(l => l[0].replace(/ /g, ''));
  prefetchAudio(sentences.map(x => [x, lang]));
  let textHtml;
  if (lang === 'en') {
    const keys = Object.keys(t.words).sort((a, b) => b.length - a.length);
    const rx = new RegExp('\\b(' + keys.map(k => k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|') + ')\\b([.,!?;:]*)', 'gi');
    const wrapRest = h => h.split(/(<span class="nw">.*?<\/span>)/).map(part => part.startsWith('<span class="nw">') ? part : part.replace(/[A-Za-z][A-Za-z'’-]*/g, m => `<button class="gw w" data-w="${m.toLowerCase()}">${m}</button>`)).join('');
    textHtml = `<div class="read-en">${t.text.map((x, i) => `<span class="rs" data-s="${i}">${wrapRest(esc(x).replace(rx, (m0, m, p) => `<span class="nw"><button class="gw" data-w="${esc(m.toLowerCase())}">${m}</button>${p}</span>`))}</span>`).join(' ')}</div>`;
  } else {
    textHtml = `<div class="read-zh">${t.lines.map((l, i) => `<div class="rs" data-s="${i}"><div class="zh-line">${l[0].split(' ').map(w => /[\u4e00-\u9fff]/.test(w) ? `<button class="gw zh" data-w="${esc(w)}">${esc(w)}</button>` : `<span>${esc(w)}</span>`).join('')}</div><div class="py read-py">${esc(l[1])}</div><div class="read-pt">${esc(l[2])}</div></div>`).join('')}</div>`;
  }
  body.innerHTML = `<div class="s-kicker">Leitura · ${esc(t.level)}</div>
    <h2 class="one-line" style="margin:4px 0 12px${lang === 'zh' ? ';font-family:var(--hanzi)' : ''}">${esc(lang === 'zh' ? t.title.replace(/ /g, '') : t.title)}</h2>
    <div class="read-tools">
      <button class="btn soft small-btn" id="rplay">${ICON.play} Ouvir o texto</button>
      ${lang === 'zh' ? '<button class="chip" id="rpy" aria-pressed="true">Pinyin</button><button class="chip" id="rpt" aria-pressed="false">Tradução</button>' : ''}
    </div>
    ${textHtml}
    <div id="ralo" style="margin-top:16px"></div>
    <h2 class="section-title">Esconder e contar</h2>
    <div class="list" style="padding:16px" id="retell"><p class="muted small" style="margin-bottom:16px">Leia o trecho, esconda o texto e conte em voz alta o que entendeu, com as suas palavras. Depois confira.</p><button class="btn soft" id="rhide" style="width:100%">Esconder o texto e contar</button></div>
    <h2 class="section-title">Entendeu?</h2>
    <div class="quiz">${t.questions.map(([q, opts], qi) => `<div class="q" data-q="${qi}"><p class="q-t">${esc(q)}</p>${opts.map((o, oi) => `<button class="q-o" data-o="${oi}">${esc(o)}</button>`).join('')}</div>`).join('')}</div>
    <div class="s-actions"><button class="btn lang" id="rdone">Concluir leitura</button></div>`;
  readAloud($('#ralo'), t, lang, sentences);
  const box = body.querySelector(lang === 'en' ? '.read-en' : '.read-zh');
  if (lang === 'zh') {
    box.classList.add('hide-pt');
    const tog = (id, cls) => { const b = $('#' + id); b.onclick = () => { const on = b.getAttribute('aria-pressed') !== 'true'; b.setAttribute('aria-pressed', on); box.classList.toggle(cls, !on); }; };
    tog('rpy', 'hide-py'); tog('rpt', 'hide-pt');
  }
  $$('.gw', body).forEach(b => b.onclick = e => {
    e.stopPropagation();
    const w = b.dataset.w;
    const sentence = (b.closest('.rs') || {}).textContent || '';
    const saveBtn = mean => lang === 'en' ? `<button class="gl-save" data-sv="1">+ Salvar nos flashcards</button>` : '';
    const wire = (mean) => { const sv = $('.gloss .gl-save'); if (sv) sv.onclick = ev => { ev.stopPropagation(); saveEnWord(w, mean, sentence.trim()); sv.textContent = 'Salvo nos flashcards ✓'; sv.disabled = true; }; };
    if (lang === 'en') {
      const known = t.words[w] || t.words[Object.keys(t.words).find(k => k.toLowerCase() === w)];
      speak(w, 'en');
      if (known) { glossPop(b, `<b>${esc(w)}</b><span>${esc(known)}</span>${saveBtn()}`); wire(known); return; }
      glossPop(b, `<b>${esc(w)}</b><span class="muted-l">Traduzindo...</span>`);
      glossWord(w, sentence, 'en').then(r => { glossPop(b, `<b>${esc(w)}</b>${r.base && r.base.toLowerCase() !== w ? `<span class="py">${esc(r.base)}</span>` : ''}<span>${esc(r.pt)}</span>${saveBtn()}`); wire(r.pt); })
        .catch(e => glossPop(b, `<b>${esc(w)}</b><span>${esc(e.status === 429 ? 'Cota do Gemini acabou por agora.' : e.message)}</span>`));
      return;
    }
    const d = ZH_DICT[w] || (t.words && t.words[w]);
    speak(w, 'zh', 0.85);
    if (d) { glossPop(b, `<b style="font-family:var(--hanzi);font-size:22px">${esc(w)}</b><span class="py">${esc(d[0])}</span><span>${esc(d[1])}</span>`); return; }
    glossPop(b, `<b style="font-family:var(--hanzi);font-size:22px">${esc(w)}</b><span class="muted-l">Traduzindo...</span>`);
    glossWord(w, sentence, 'zh').then(r => glossPop(b, `<b style="font-family:var(--hanzi);font-size:22px">${esc(w)}</b><span class="py">${esc(r.pinyin)}</span><span>${esc(r.pt)}</span>`))
      .catch(e => glossPop(b, `<b style="font-family:var(--hanzi);font-size:22px">${esc(w)}</b><span>${esc(e.message)}</span>`));
  });
  // ouvir frase por frase, destacando a atual
  let playing = false;
  $('#rplay').onclick = async e => {
    const btn = e.currentTarget;
    if (playing) { playing = false; stopSpeaking(); return; }
    playing = true; btn.classList.add('playing');
    for (let i = 0; i < sentences.length && playing; i++) {
      $$('.rs', body).forEach(x => x.classList.toggle('now', +x.dataset.s === i));
      await speak(sentences[i], lang, lang === 'zh' ? 0.85 : 1);
    }
    playing = false; btn.classList.remove('playing'); $$('.rs.now', body).forEach(x => x.classList.remove('now'));
  };
  let right = 0, answered = 0;
  $$('.q', body).forEach(q => {
    const correct = t.questions[+q.dataset.q][2];
    $$('.q-o', q).forEach(o => o.onclick = () => {
      if (q.dataset.done) return; q.dataset.done = '1'; answered++;
      const ok = +o.dataset.o === correct; if (ok) right++;
      o.classList.add(ok ? 'right' : 'wrong'); if (!ok) $$('.q-o', q)[correct].classList.add('right');
      if (answered === t.questions.length) toast(`${right} de ${t.questions.length} certas`);
    });
  });
  // esconder e contar: ela reconta em voz alta; o app mostra o texto de novo para conferir
  $('#rhide').onclick = () => {
    box.style.display = 'none'; const rt = $('#retell');
    rt.innerHTML = `<p class="small" style="margin-bottom:8px"><b>O texto está escondido.</b> Conte em voz alta o que entendeu${lang === 'zh' ? ' (pode ser em português, com as palavras em chinês que lembrar)' : ', em inglês'}.</p><div class="m-mic"><button class="btn lang rs-btn" id="rrec">${ICON.mic} Contar</button><button class="link-btn" id="rself">Contei sem gravar</button></div><div id="rfb"></div>`;
    let rec = null;
    $('#rself').onclick = () => { box.style.display = ''; $('#rfb').innerHTML = '<div class="fb soft" style="margin-top:8px"><b>Confira com o texto, que voltou acima.</b><p class="small">O que você contou bate com o texto? O que faltou?</p></div>'; };
    $('#rrec').onclick = async () => {
      const b = $('#rrec');
      if (!rec) { if (!Recorder.supported()) return toast('Este aparelho não grava aqui. Conte em voz alta e toque em "Contei sem gravar".'); rec = new Recorder(); S.rec = rec; try { await rec.start(); } catch { rec = null; return toast('Permita o microfone, ou conte em voz alta e toque em "Contei sem gravar".'); } b.classList.add('live'); b.innerHTML = `${ICON.stop} Terminei`; return; }
      b.disabled = true; b.textContent = 'Ouvindo...'; await rec.stop(); const blob = rec.blob; rec = null; S.rec = null;
      let heard = ''; try { heard = (await transcribe(blob, lang)).text || ''; } catch {}
      box.style.display = '';
      const src = lang === 'en' ? t.text.join(' ') : t.lines.map(l => l[0].replace(/ /g, '')).join('');
      let fbx = '';
      if (heard && geminiKey()) {
        try { const j = await Promise.race([geminiChat(`A learner read a short text, hid it and retold it aloud. Compare her retelling with the text. Reply in Brazilian Portuguese, kind and short. Return only JSON: {"got": ["até 3 ideias que ela contou certo"], "missed": ["até 2 ideias importantes que faltaram"]}`, [{ role: 'user', text: 'TEXT:\n' + src + '\n\nHER RETELLING:\n' + heard }]), new Promise((_, r) => setTimeout(() => r(new Error('tempo')), 12000))]);
          fbx = `${(j.got || []).length ? `<p class="small"><b>Você contou:</b> ${(j.got || []).slice(0, 3).map(esc).join('; ')}</p>` : ''}${(j.missed || []).length ? `<p class="small"><b>Faltou:</b> ${(j.missed || []).slice(0, 2).map(esc).join('; ')}</p>` : ''}`;
        } catch {}
      }
      $('#rfb').innerHTML = `<div class="fb soft" style="margin-top:8px"><b>Confira com o texto, que voltou acima.</b>${heard ? `<p class="small">Eu ouvi: ${esc(heard)}</p>` : ''}${fbx}</div>`;
      b.disabled = false; b.classList.remove('live'); b.innerHTML = `${ICON.mic} Contar de novo`;
      update(st => { st.retell = st.retell || {}; st.retell[dayKey()] = (st.retell[dayKey()] || 0) + 1; });
    };
  };
  $('#rdone').onclick = () => { playing = false; stopSpeaking(); update(s => { s.readSeen = s.readSeen || {}; s.readSeen[t.id] = new Date().toISOString(); }); next(); };
}

function roleText(lang, sc) {
  if (!sc) return '';
  return lang === 'en'
    ? `\nROLE-PLAY: this is a real-life situation. You are ${sc.ai}; ${myName()} is herself. Ignore the earlier 'Start now' instruction. Stay in character, speak simply for a learner, and keep each turn very short. Begin in character with: "${sc.start}". If she gets stuck, help her in Portuguese with the exact English words, then go back into the scene. At the end of the scene, step out of character and tell her in Portuguese the 2 or 3 most useful corrections.`
    : `\nROLE-PLAY: esta é uma situação real. Você é ${sc.ai}; a ${myName()} é ela mesma. Ignore a instrução anterior de como começar. Fique no papel, fale MUITO simples e devagar, frases de 2 a 5 palavras. Comece no papel com: "${sc.start}" e diga em português o que significa. Se ela travar, ensine em português as palavras exatas em chinês e volte para a cena.`;
}
// palavras da semana (para a conversa usar de propósito)
function weekWords(lang) {
  const wk = metodo.weekKey(), its = Object.values(metodo.items()).filter(it => it.lang === lang && it.created >= wk);
  if (lang === 'zh') return [...new Set(its.map(it => it.type === 'bloco' ? (blocoById('zh', it.ref) || {}).text : it.ref).filter(Boolean))].slice(0, 12);
  return [...new Set(its.map(it => it.type === 'verb' ? it.ref : (load().enWords.find(w => w.id === it.ref) || {}).word).filter(Boolean))].slice(0, 12);
}
// regras do método para qualquer conversa com a IA
function methodRules(lang) {
  const ww = weekWords(lang);
  return `\nMETHOD RULES (most important):
- ${ww.length ? `Use these words from her week on purpose, naturally, and give her chances to use them too: ${ww.join(', ')}.` : 'Keep to very common everyday words.'}
- In every turn, share a short opinion or experience of your own, then end with one simple question for her, so the conversation keeps going.
- Never answer for her. If she asks how to say something or gets stuck, first ask her to try; then give a small hint; then a bigger hint; only after that give the answer.
${degrauRule(lang)}${lang === 'en' ? '- Correct at most 2 mistakes in the whole conversation: only the ones that most hurt understanding. Let small slips go.' : '- Correct at most 2 things per conversation, the ones that matter most (usually tones). Let the rest go.'}`;
}
function voiceSystem(lang, topic, sc) { return voiceSystemBase(lang, topic) + methodRules(lang) + roleText(lang, sc); }
function voiceSystemBase(lang, topic) {
  if (lang === 'en') return `You are ${myName()}'s English conversation partner on a relaxed voice call, like a friendly British friend. ${myName()} is Brazilian; her listening is strong and she is practising SPEAKING. Topic: ${topic}.
Speak natural, everyday British English with a standard Southern British (RP) accent, at a relaxed pace. Keep every turn short: one or two sentences, then one simple question, so she talks more than you.
If she makes a grammar or pronunciation mistake, react naturally and slip the correct version into your reply ("Oh, you went to the cinema? Lovely..."), without stopping the chat. If the mistake changes the meaning or repeats, say briefly: "Small tip: we say ..." and ask her to say it again.
If she speaks Portuguese or gets stuck, help her find it herself (try, small hint, bigger hint), and only then say it slowly and let her repeat.
Start now: greet her warmly and ask your first question about the topic.`;
  const known = HSK1.slice(0, Math.max(load().zhNext, 20)).map(w => w[0] + ' ' + w[1]).join(', ');
  return `You are a patient Mandarin speaking tutor on a voice call with ${myName()}, a Brazilian absolute beginner (HSK 1). Topic: ${topic}.
Speak standard Mandarin (Putonghua) SLOWLY and clearly, in very short sentences, using mostly these words she knows: ${known}.
Use Brazilian Portuguese to explain, but make her SPEAK Chinese: after each short Chinese sentence, say what it means in Portuguese and ask her to answer or repeat.
Listen carefully to her tones. If a tone or sound is wrong, say the word correctly twice, explain the tone in Portuguese in a few words (ex.: "segundo tom, sobe como uma pergunta") and ask her to repeat. Praise when she gets it right.
If she answers in Portuguese, help her find the Chinese herself (try, small hint, bigger hint), and only then say it and ask her to repeat.
Start now: say 你好 and introduce the topic in Portuguese, then ask your first very simple question in Chinese.`;
}

function convTab(sub, lang) {
  if (!geminiKey()) {
    sub.innerHTML = `<div class="list"><div class="empty"><b>Falta a sua chave do Gemini</b>Cole a chave em Progresso, na parte Conversa com o Gemini. Ela fica só neste iPhone.</div></div>
      <div style="margin-top:16px"><button class="btn lang" id="tokey">Colar minha chave</button></div>`;
    $('#tokey', sub).onclick = () => { location.hash = '#/progresso'; };
    return;
  }
  const chosen = { t: TOPICS[lang][0] };
  sub.innerHTML = `${degrauCard(lang)}
    <p class="muted" style="margin-bottom:16px">${lang === 'en' ? 'Conversa falada, como uma ligação. Você fala, o Gemini responde falando e corrige o que precisar.' : 'Conversa falada, devagar e bem simples. O Gemini explica em português e corrige os seus tons.'}</p>
    <h2 style="margin-bottom:8px">Sobre o quê?</h2>
    <div class="topics">${TOPICS[lang].map((t, i) => `<button class="chip" data-topic="${i}" aria-pressed="${i === 0}">${esc(t)}</button>`).join('')}</div>
    <div style="margin-top:16px"><button class="btn lang" id="go">Começar conversa</button></div>
    <h2 style="margin:24px 0 8px">Situações reais</h2>
    <p class="muted small" style="margin-bottom:8px">O Gemini faz o papel da outra pessoa e você é você mesma, como se estivesse lá.</p>
    <div class="list">${convRoles(lang).map((r, i) => `<button class="row" data-role="${i}"><span class="grow"><span class="title one-line">${esc(r.title)}</span><div class="sub"${lang === 'zh' ? ' style="font-family:var(--hanzi)"' : ''}>${esc(r.start)}</div></span><span style="color:var(--lang)">›</span></button>`).join('')}</div>
    <p class="muted small" style="margin-top:16px;text-align:center">Com fone de ouvido a conversa fica melhor.</p>`;
  $$('[data-topic]', sub).forEach(b => b.onclick = () => { chosen.t = TOPICS[lang][+b.dataset.topic]; $$('[data-topic]', sub).forEach(x => x.setAttribute('aria-pressed', x === b)); });
  $('#go', sub).onclick = () => startSession('chat', { lang, topic: chosen.t });
  $$('[data-role]', sub).forEach(b => b.onclick = () => { const r = convRoles(lang)[+b.dataset.role]; startSession('chat', { lang, topic: r.title, scenario: r }); });
}
function convRoles(lang) { const { theme } = themeNow(); return [theme[lang].role, ...THEMES.filter(t => t.id !== theme.id).map(t => t[lang].role), ...EXTRA_ROLES[lang]]; }

const VSTATE = { idle: 'Toque para começar', connecting: 'Conectando...', listening: 'Pode falar, estou ouvindo', speaking: 'Gemini falando...', thinking: 'Pensando...', recording: 'Gravando... toque para enviar', ended: 'Conversa encerrada' };
function degrauResult(lang, dg) {
  if (!dg) return '';
  const { x } = degrauNow(lang);
  return dg.used
    ? `<div class="fb good"><b>Degrau da semana: você usou!</b>${dg.example ? `<p class="small"${lang === 'zh' ? ' style="font-family:var(--hanzi)"' : ''}>“${esc(dg.example)}”</p>` : ''}<p class="small">Na semana que vem chega um degrau novo.</p></div>`
    : `<div class="fb soft"><b>Degrau da semana: ainda não apareceu</b><p class="small">Tente usar “${esc(x[2])}” na próxima conversa.</p></div>`;
}
async function hardFromConversation(lang, lines) {
  if (!geminiKey() || !lines.some(l => l[0] === 'me')) return null;
  try {
    const model = await geminiModel();
    const transcript = lines.map(([w, t]) => (w === 'me' ? 'STUDENT: ' : 'TUTOR: ') + t).join('\n');
    const data = await gfetchExport(`/models/${model}:generateContent`, {
      contents: [{ role: 'user', parts: [{ text: `This is a speaking practice in ${lang === 'zh' ? 'Mandarin Chinese' : 'British English'}. The STUDENT lines were written by speech recognition, so a badly pronounced word shows up as a wrong or strange word; the TUTOR may also correct her.
List up to 6 single WORDS (not sentences${lang === 'zh' ? '; each item 1 to 3 Chinese characters' : '; each item one word or a two-word expression'}) the student struggled to PRONOUNCE or said wrongly, written correctly in ${lang === 'zh' ? 'simplified Chinese characters' : 'English'} (the form she should practise saying). For each, give one short correct sentence from (or based on) the conversation that uses it, and a very short explanation in Brazilian Portuguese of what went wrong (sound, tone, wrong word) and how to say it. Only include real problems seen in the transcript. If there were none, return an empty list.
Also list up to 4 SENTENCES she said with a grammar or word-choice mistake: what she said, the natural correct version, and a very short explanation in Brazilian Portuguese.
Also check the STRUCTURE OF THE WEEK: did the student use this at least once, even with small mistakes? Structure: "${degrauNow(lang).x[2]}" (${degrauNow(lang).x[1]}). If yes, copy her sentence in "example".
Return ONLY JSON: {"words": [{"word": "...", "sentence": "...", "why": "..."}], "phrases": [{"said": "...", "better": "...", "why": "..."}], "degrau": {"used": false, "example": ""}}

${transcript}` }] }],
      generationConfig: { responseMimeType: 'application/json', temperature: 0.1 },
    });
    const raw = (data.candidates?.[0]?.content?.parts || []).filter(p => !p.thought).map(p => p.text || '').join('').trim();
    const parsed = JSON.parse(raw.replace(/^```(json)?|```$/g, ''));
    (parsed.phrases || []).slice(0, 4).forEach(x => addMistake({ lang, said: x.said, better: x.better, why: x.why, from: 'conversa por voz' }));
    const list = (parsed.words || []).map(x => typeof x === 'string' ? { word: x } : x).filter(x => x.word && String(x.word).length < 40).slice(0, 6);
    const ctxOf = Object.fromEntries(list.map(x => [String(x.word), x.sentence || '']));
    const added = addHard(list.map(x => String(x.word)), lang, 'conversa', w => ctxOf[w]);
    const dg = parsed.degrau && parsed.degrau.used ? { used: true, example: String(parsed.degrau.example || '').slice(0, 200) } : { used: false };
    if (dg.used) degrauSave(lang, true, dg.example);
    const out = list.map(x => ({ word: String(x.word), sentence: x.sentence || '', why: x.why || '' })); out.degrau = dg;
    return out;
  } catch { return null; }
}
function stepVoice(body, step) {
  const lang = step.lang;
  document.getElementById('session').dataset.lang = lang;
  const sys = voiceSystem(lang, step.topic === 'Livre' ? 'free conversation, whatever she wants to talk about' : step.topic, step.scenario);
  body.innerHTML = `<div class="s-kicker">Conversa por voz: ${esc(step.topic)}</div>
    <div class="voice">
      <button class="orb" id="orb" data-state="idle" aria-label="Começar a conversa"><span class="orb-ring"></span><span class="orb-core">${ICON.mic}</span></button>
      <div class="v-state" id="vst" aria-live="polite">${VSTATE.idle}</div>
      <p class="muted small v-help" id="vhelp">Toque no círculo e fale normalmente. O Gemini responde por voz.</p>
    </div>
    <div id="vrev" aria-live="polite"></div>
    <details class="v-text"><summary>Ver o texto da conversa</summary><div class="chat" id="vlog"></div></details>
    <div class="s-actions"><button class="btn ghost" id="endc">Terminar conversa</button></div>`;
  const orb = $('#orb'), vst = $('#vst'), help = $('#vhelp'), log = $('#vlog');
  const setState = st => { orb.dataset.state = st; vst.textContent = VSTATE[st] || ''; };
  const said = [];
  const line = (who, text) => { said.push([who, text]); const d = document.createElement('div'); d.className = 'msg ' + (who === 'me' ? 'me' : 'bot'); d.innerHTML = `<div class="m-text"${lang === 'zh' && who !== 'me' ? '' : ''}>${esc(text)}</div>`; log.appendChild(d); };
  let live = null, mode = 'live', rec = null, history = [], busy = false;
  let harvested = 0;
  const harvest = () => {
    if (said.filter(x => x[0] === 'me').length <= harvested) return;
    const part = said.slice(); harvested = said.filter(x => x[0] === 'me').length;
    const hit = degrauLocalHit(lang, part.filter(x => x[0] === 'me').map(x => x[1]));
    if (hit) degrauSave(lang, true, hit);
    const rev = document.getElementById('vrev'); if (rev) rev.innerHTML = '<p class="muted" style="text-align:center">Conferindo a sua pronúncia...</p>';
    hardFromConversation(lang, part).then(list => {
      if (list && hit && !list.degrau.used) list.degrau = { used: true, example: hit };
      const rev = document.getElementById('vrev'); if (!rev) { if (list && list.length) toast(`Guardei ${list.length} palavras da conversa para treinar`, 4000); if (!S) render(); return; }
      if (!list) { rev.innerHTML = ''; return; }
      const dgHtml = degrauResult(lang, list.degrau);
      if (!list.length) { rev.innerHTML = dgHtml + '<div class="fb good"><b>Nenhuma palavra com problema nesta conversa!</b></div>'; return; }
      rev.innerHTML = dgHtml + `<div class="fb bad"><b>Palavras para treinar</b><ul>${list.map(x => `<li><b${lang === 'zh' ? ' style="font-family:var(--hanzi)"' : ''}>${esc(x.word)}</b>${x.why ? `: ${esc(x.why)}` : ''}</li>`).join('')}</ul><p class="fb-save">Já estão na sua lista de Palavras difíceis.</p><button class="btn lang small-btn" id="vtrain" style="width:100%;margin-top:8px">Treinar agora</button></div>`;
      $('#vtrain').onclick = () => { const items = list.map(x => (load().hardWords || {})[lang + '|' + x.word.toLowerCase()]).filter(Boolean); S.steps.splice(S.i + 1, 0, { kind: 'hard', items }); next(); };
    });
  };
  const stopAll = () => { if (live) live.stop(); live = null; if (rec) { rec.release(); rec = null; } stopSpeaking(); harvest(); };
  S.cleanup = stopAll;
  const startLive = async () => {
    const me = live = new LiveVoice({ lang, system: sys, onState: setState, onLine: line, onError: m => { toast(m, 4000); setState('ended'); orb.setAttribute('aria-label', 'Começar de novo'); } });
    try {
      await me.start();
      if (live !== me) { me.stop(); return; }
      orb.setAttribute('aria-label', 'Encerrar a conversa');
      help.textContent = 'Fale quando quiser. Para encerrar, toque no círculo.';
    } catch (e) {
      me.stop(); if (live !== me) return; live = null;
      if (e.noLive || e.code === 1008 || e.code === 1007) { forgetLiveModel(); mode = 'turn'; return startTurn(); }
      setState('idle');
      toast(/Permission|NotAllowed/i.test(e.name || e.message) ? 'Permita o microfone para conversar.' : (e.message || 'Não deu para começar.'), 4500);
    }
  };
  // modo "toque para falar"
  const startTurn = async () => {
    help.textContent = 'Toque no círculo para falar e toque de novo para enviar.';
    setState('thinking');
    try { const r = await openingTurn(lang, sys); history.push({ role: 'model', text: r }); line('bot', r); setState('speaking'); await speak(r, lang, lang === 'zh' ? 0.85 : 1); } catch (e) { toast(e.message, 4000); }
    setState('listening'); vst.textContent = 'Toque no círculo para responder';
  };
  const turnTap = async () => {
    if (busy) return;
    if (!rec) {
      rec = new Recorder();
      try { stopSpeaking(); await rec.start(); setState('recording'); } catch { rec = null; toast('Permita o microfone para conversar.'); }
      return;
    }
    busy = true; await rec.stop(); const blob = rec.blob; rec = null;
    setState('thinking');
    try {
      const r = await talkTurn(blob, lang, sys, history);
      if (r.heard) { line('me', r.heard); history.push({ role: 'user', text: r.heard }); }
      history.push({ role: 'model', text: r.reply }); line('bot', r.reply);
      setState('speaking'); await speak(r.reply, lang, lang === 'zh' ? 0.85 : 1);
    } catch (e) { toast(e.status === 429 ? 'A cota grátis do Gemini acabou por agora.' : e.message, 4000); }
    busy = false; setState('listening'); vst.textContent = 'Toque no círculo para responder';
  };
  orb.onclick = () => {
    if (mode === 'turn') return history.length ? turnTap() : startTurn();
    if (live && live.state !== 'ended') { stopAll(); setState('ended'); orb.setAttribute('aria-label', 'Começar de novo'); help.textContent = 'Toque no círculo para conversar de novo.'; return; }
    startLive();
  };
  $('#endc').onclick = () => {
    const pending = geminiKey() && said.filter(x => x[0] === 'me').length > harvested;
    stopAll(); S.cleanup = null;
    if (!pending && !$('#vtrain')) return next();
    setState('ended'); orb.hidden = true; help.textContent = '';
    $('#endc').textContent = 'Concluir'; $('#endc').className = 'btn soft'; $('#endc').onclick = () => next();
  };
}

function stepChat(body, step) {
  const lang = step.lang;
  document.getElementById('session').dataset.lang = lang;
  const sys = chatSystem(lang, step.topic === 'Livre' ? 'free conversation / conversa livre' : step.topic) + roleText(lang, step.scenario);
  const history = step.history = step.history || [];
  body.innerHTML = `<div class="s-kicker">Conversa: ${esc(step.topic)}</div>
    <div class="chat" id="chat" aria-live="polite"></div>
    <form class="composer" id="cf">
      <textarea id="ci" rows="1" placeholder="${lang === 'en' ? 'Responda em inglês' : 'Chinês, pinyin ou português'}" autocapitalize="sentences" lang="${lang === 'en' ? 'en' : 'zh'}"></textarea>
      <button class="send" type="submit" aria-label="Enviar">${ICON.play}</button>
    </form>
    <div class="s-actions" style="padding-top:16px"><button class="btn ghost" id="endc">Terminar conversa</button></div>`;
  const chat = $('#chat');
  const add = (html, cls) => { const d = document.createElement('div'); d.className = 'msg ' + cls; d.innerHTML = html; chat.appendChild(d); d.scrollIntoView({ block: 'end', behavior: 'smooth' }); return d; };
  const renderBot = r => {
    const say = r.reply || '';
    const d = add(`<div class="m-text" ${lang === 'zh' ? 'style="font-family:var(--hanzi);font-size:22px"' : ''}>${esc(say)}</div>
      ${r.pinyin ? `<div class="m-py">${esc(r.pinyin)}</div>` : ''}
      <details class="m-tr"><summary>Tradução</summary>${esc(r.translation || '')}</details>
      <button class="m-play" aria-label="Ouvir de novo">${ICON.play}</button>`, 'bot');
    const mp = $('.m-play', d);
    mp.onclick = () => sayBtn(mp, say, lang, lang === 'zh' ? 0.8 : 0.95);
    sayBtn(mp, say, lang, lang === 'zh' ? 0.8 : 0.95);
  };
  const ask = async () => {
    const wait = add('<span class="dots"><i></i><i></i><i></i></span>', 'bot waiting');
    $('#ci').disabled = true;
    try {
      const msgs = history.length ? history : [{ role: 'user', text: lang === 'en' ? '(Start the conversation with a friendly opening question about the topic, in British English.)' : '(Comece a conversa com uma pergunta bem simples sobre o tema.)' }];
      const r = await geminiChat(sys, msgs);
      wait.remove();
      // no máximo 2 correções por conversa
      if (r.correction && (step.fixes = (step.fixes || 0)) < 2 && chat.querySelector('.msg.me:last-of-type')) {
        step.fixes++;
        const mine = [...chat.querySelectorAll('.msg.me')].pop();
        const c = document.createElement('div'); c.className = 'm-fix'; c.textContent = r.correction; mine.appendChild(c);
        const [better, ...why] = String(r.correction).split('\n');
        addMistake({ lang, said: mine.firstChild ? mine.firstChild.textContent : '', better, why: why.join(' '), from: 'conversa escrita' });
      }
      history.push({ role: 'model', text: JSON.stringify(r) });
      renderBot(r);
    } catch (e) {
      wait.remove();
      add(`<div class="m-text">${esc(e.message)}</div>`, 'bot err');
    }
    $('#ci').disabled = false;
  };
  for (const m of history) {
    if (m.role === 'user' && !m.text.startsWith('(')) add(`<div class="m-text">${esc(m.text)}</div>`, 'me');
    if (m.role === 'model') { try { renderBot(JSON.parse(m.text)); } catch {} }
  }
  const ta = $('#ci');
  ta.addEventListener('input', () => { ta.style.height = 'auto'; ta.style.height = Math.min(ta.scrollHeight, 120) + 'px'; });
  $('#cf').onsubmit = e => {
    e.preventDefault();
    const t = ta.value.trim(); if (!t) return;
    ta.value = ''; ta.style.height = 'auto';
    if (!history.length) history.push({ role: 'user', text: '(start)' }, { role: 'model', text: '{}' });
    history.push({ role: 'user', text: t });
    add(`<div class="m-text">${esc(t)}</div>`, 'me');
    ask();
  };
  $('#endc').onclick = () => { stopSpeaking(); next(); };
  if (!history.length) ask();
}

// ---------------------------------------------------------------- sessão

let S = null;

function startSession(mode, opts = {}) {
  const lang = ['build', 'test', 'themeListen', 'quick', 'mistakes', 'blocos', 'trocar'].includes(mode) ? opts.lang : ['redu', 'mapquick'].includes(mode) ? 'en' : mode === 'vocab' ? 'en' : ['light', 'mono', 'drill', 'fillers'].includes(mode) ? (opts.lang || langOfDay())
    : mode === 'daily' ? langOfDay()
    : mode === 'chat' ? opts.lang
    : mode === 'chattext' ? 'en'
    : mode === 'read' ? opts.lang
    : mode === 'hard' ? langOfDay()
    : ['shadow', 'shadow-one'].includes(mode) ? 'en'
    : ['tones', 'learn', 'write', 'phrases', 'ear', 'toneSpeak', 'pieces', 'memory', 'recall'].includes(mode) ? 'zh' : langOfDay();
  const steps = [];
  if (mode === 'review') {
    const due = dueCards(15, new Date(), langOfDay());
    if (due.length) steps.push({ kind: 'review', queue: due.map(c => c.id) });
  }
  // dia ruim: só a revisão do método, no máximo 8 e 5 minutos
  if (mode === 'badday') { let rv = metodo.pickReviews(lang); if (!rv.length) rv = metodo.pickReviews(lang === 'zh' ? 'en' : 'zh'); if (rv.length) steps.push({ kind: 'mlembrar', ids: rv.map(x => x.id) }); else steps.push({ kind: 'listen', lang, items: lightItems(lang) }); }
  if (mode === 'daily') {
    // o método: 1 Lembrar, 2 Palpitar, 3 Entender, 4 Fazer, 5 Fechar
    const adj = metodo.levelAdjust(lang); opts.adjMsg = adj.msg;
    const rv = metodo.pickReviews(lang);
    if (rv.length) steps.push({ kind: 'mlembrar', ids: rv.map(x => x.id) });
    if (lang === 'zh') {
      steps.push({ kind: 'ear', lvl: earLevel(), n: 4 });
      steps.push({ kind: 'toneSpeak', items: shuffle(TONE_SETS.slice(0, 4).flat()).slice(0, 2) });
      const base = pace().zhNew === 0 ? 0 : Math.max(MIN_ZH_PER_DAY, pace().zhNew + adj.adj);
      const n = Math.max(0, Math.min(base, NEW_ZH_PER_DAY + Math.max(0, adj.adj) - newToday('zh'), HSK1.length - load().zhNext));
      if (n > 0) steps.push({ kind: 'mnovo', lang, n });
      const known = [...new Set(HSK1.slice(0, load().zhNext).flatMap(w => [...w[0]]))], tdy = metodo.itemsCreatedToday('zh').map(x => x.ref).join('');
      const cmp = (load().met || {}).cmp || {};
      const g = parecidos.readyPairs(known, [...tdy]).find(g => !cmp[g.join('')] || cmp[g.join('')] < metodo.addDays(dayKey(), -7));
      if (g) steps.push({ kind: 'mpar', group: g });
    } else {
      const n = Math.max(0, Math.min(5, Math.max(2, 3 + adj.adj)) - newToday('en'));
      if (n > 0) steps.push({ kind: 'mnovo', lang, n });
      steps.push({ kind: 'mverbo' });
    }
    steps.push({ kind: 'mfechar', lang });
  }
  if (mode === 'recall') steps.push({ kind: 'recall', chars: opts.chars, when: opts.when });
  if (mode === 'speakmin') steps.push({ kind: 'speakmin' });
  if (mode === 'blocos') steps.push({ kind: 'blocos', lang: opts.lang });
  if (mode === 'trocar') steps.push({ kind: 'trocar', lang: opts.lang, items: trocaItems(opts.lang, 5) });
  if (mode === 'mapquick') steps.push({ kind: 'mapquick', words: enMapWords().filter(x => x.st === 'falta').slice(0, 10).map(x => x.v) });
  if (mode === 'redu') steps.push({ kind: 'redu', items: shuffle(pickLeastSeen(REDUCOES, 'reduSeen', 6)) });
  if (mode === 'handsfree') steps.push({ kind: 'handsfree' });
  if (mode === 'daily') steps.push({ kind: 'checkpoint' });
  if (mode === 'shadow') steps.push({ kind: 'shadow', phrases: pickLeastSeen(shadowPool(), 'shadowSeen', 3) });
  if (mode === 'shadow-one') steps.push({ kind: 'shadow', phrases: [opts.phrase] });
  if (mode === 'tones') steps.push({ kind: 'tones', n: 8 });
  if (mode === 'ear') steps.push({ kind: 'ear', lvl: opts.lvl != null ? opts.lvl : earLevel() });
  if (mode === 'toneSpeak') steps.push({ kind: 'toneSpeak', draw: !!(opts && opts.draw) });
  if (mode === 'pieces') steps.push({ kind: 'pieces' });
  if (mode === 'memory') steps.push({ kind: 'memory' });
  if (mode === 'learn') steps.push({ kind: 'learn', n: Math.max(1, Math.min(opts.n || 1, HSK1.length - load().zhNext)) });
  if (mode === 'write') (opts.words || [opts.word]).forEach(word => steps.push({ kind: 'write', word }));
  if (mode === 'marks') { if (!(load().marks || {}).seen || opts.intro) steps.push({ kind: 'marksIntro' }); steps.push({ kind: 'marks' }); }
  if (mode === 'sons') steps.push({ kind: 'sons', id: opts.id || nextSoundId() });
  if (mode === 'folha') steps.push({ kind: 'folha', chars: opts.chars || folhaChars() });
  if (mode === 'caderno') steps.push({ kind: 'caderno', chars: opts.chars, word: opts.word });
  if (mode === 'chat') steps.push({ kind: 'chat', lang: opts.lang, topic: opts.topic, scenario: opts.scenario });
  if (mode === 'build') steps.push({ kind: 'build', lang: opts.lang, mode: opts.mode, items: opts.items || pickSentences(opts.lang, 5) });
  if (mode === 'themeListen') steps.push({ kind: 'themeListen', lang: opts.lang, items: opts.items, title: opts.title });
  if (mode === 'quick') steps.push({ kind: 'quick', lang: opts.lang, items: opts.items });
  if (mode === 'mistakes') steps.push({ kind: 'mistakes', lang: opts.lang, items: opts.items });
  if (mode === 'test') steps.push({ kind: 'test', lang: opts.lang });
  if (mode === 'vocab') steps.push({ kind: 'vocab', items: opts.items, level: opts.level, target: opts.target || opts.items.length });
  if (mode === 'light') steps.push({ kind: 'listen', lang, items: lightItems(lang) });
  if (mode === 'mono') steps.push({ kind: 'mono', lang, topic: opts.topic });
  if (mode === 'drill') steps.push({ kind: 'drill', lang, items: opts.items, title: opts.title, seenKey: opts.seenKey });
  if (mode === 'fillers') steps.push({ kind: 'drill', lang, title: 'Frases curinga', seenKey: 'fillerSeen', items: pickLeastSeen(lang === 'zh' ? FILLERS_ZH : FILLERS_EN, 'fillerSeen', 4).map(f => lang === 'zh' ? { text: f[0], py: f[1], pt: f[2] } : { text: f[0], pt: f[1] }) });
  if (mode === 'hard') steps.push({ kind: 'hard', items: hardDue(langOfDay()).slice(0, 8) });
  if (mode === 'read') steps.push({ kind: 'read', lang: opts.lang, id: opts.id });
  if (mode === 'chattext') steps.push({ kind: 'chattext', lang: 'en', topic: opts.topic || 'Livre' });
  if (mode === 'phrases') steps.push({ kind: 'phrases', phrases: pickLeastSeen([...(load().zhMine || []), ...ZH_PHRASES], 'zhPhraseSeen', 3) });
  if (opts.themeMark) steps.push({ kind: 'themeMark', id: opts.themeMark.id, act: opts.themeMark.act, lang });
  steps.push({ kind: 'done' });

  S = { mode, lang, steps, i: 0, t0: Date.now(), timer: null, rec: null, toasted: false, saved: 0 };
  const el = document.createElement('div');
  el.className = 'session'; el.id = 'session'; el.dataset.lang = lang;
  el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true');
  el.innerHTML = `<div class="inner"><div class="s-top"><button class="s-close" id="s-close" aria-label="Fechar treino">${ICON.close}</button><div class="s-steps" id="s-steps"></div><div class="s-time" id="s-time">0:00</div></div><div class="s-body" id="s-body"></div></div>`;
  document.body.appendChild(el);
  document.body.dataset.lang = lang;
  $('#s-close').onclick = () => endSession(false);
  S.timer = setInterval(tick, 1000);
  showStep();
  if (opts.adjMsg) setTimeout(() => toast(opts.adjMsg, 4500), 600);
}

function elapsed() { return Math.round((Date.now() - S.t0) / 1000); }
// Grava o tempo aos poucos: se o iPhone fechar o app no meio do treino, o que já foi feito fica salvo.
function saveTime(force) {
  if (!S) return;
  const e = elapsed();
  if (!force && (e < 60 || e - S.saved < 15)) return;
  if (e > S.saved) { finishDay(S.lang, e - S.saved, skillOf((S.steps[S.i] || {}).kind)); S.saved = e; }
}
function tick() {
  const e = elapsed();
  saveTime(false);
  $('#s-time').textContent = `${Math.floor(e / 60)}:${String(e % 60).padStart(2, '0')}`;
  if (S.mode === 'daily' && e >= 300 && !S.toasted) { S.toasted = true; toast('Passou de 5 minutos. Pode terminar quando quiser.'); }
  if (S.mode === 'badday' && e >= 300 && !S.toasted) { S.toasted = true; toast('5 minutos! A sequência está garantida. Pode parar.', 4000); }
}

function paintSteps() {
  const visible = S.steps.filter(s => s.kind !== 'done' && s.kind !== 'checkpoint');
  const cur = S.steps[S.i];
  $('#s-steps').innerHTML = visible.map(st => {
    const idx = S.steps.indexOf(st);
    return `<i class="${idx < S.i ? 'done' : st === cur ? 'on' : ''}"></i>`;
  }).join('');
}

function next() {
  if (S.cleanup) { try { S.cleanup(); } catch {} S.cleanup = null; }
  if (S.rec) { S.rec.release(); S.rec = null; }
  stopSpeaking();
  S.i++;
  showStep();
}

function showStep() {
  paintSteps();
  const step = S.steps[S.i];
  const body = $('#s-body');
  body.innerHTML = '';
  ({ review: stepReview, tones: stepTones, learn: stepLearn, write: stepWrite, shadow: stepShadow, phrases: stepPhrases, diary: stepDiary, checkpoint: stepCheckpoint, done: stepDone, chat: stepVoice, chattext: stepChat, read: stepRead, hard: stepHard, listen: stepListen, mono: stepMono, drill: stepDrill, vocab: stepVocab, build: stepBuild, test: stepTest, themeListen: stepThemeListen, themeMark: stepThemeMark, quick: stepQuick, mistakes: stepMistakes, ear: stepEar, toneSpeak: stepToneSpeak, pieces: stepPieces, memory: stepMemory, recall: stepRecall, mlembrar: stepMLembrar, mnovo: stepMNovo, mverbo: stepMVerbo, mpar: stepMPar, mfechar: stepMFechar, speakmin: stepSpeakMin, blocos: stepBlocos, redu: stepRedu, trocar: stepTrocar, mapquick: stepMapQuick, handsfree: stepHandsFree, caderno: stepCaderno, marksIntro: stepMarksIntro, marks: stepMarks, sons: stepSons, folha: stepFolha })[step.kind](body, step);
  body.scrollTop = 0;
}

// o que ela já fez hoje, para o check nas atividades da tela Hoje
const ACT_OF = { review: 'revisar', tones: 'tons', ear: 'tons', toneSpeak: 'tons', write: 'escrever', caderno: 'escrever', folha: 'escrever', chat: 'conversa', chattext: 'conversa', mono: 'mono', fillers: 'curinga', handsfree: 'maos', speakmin: 'fala1' };
function markActDone(mode) {
  const a = ACT_OF[mode]; if (!a) return;
  update(s => { const t = dayKey(), d = s.actDone && s.actDone.day === t ? s.actDone : { day: t, list: [] }; if (!d.list.includes(a)) d.list = [...d.list, a]; s.actDone = d; });
}
const actDoneToday = () => { const d = load().actDone; return d && d.day === dayKey() ? d.list : []; };
function endSession(completed) {
  if (S.cleanup) { try { S.cleanup(); } catch {} S.cleanup = null; }
  const secs = elapsed();
  clearInterval(S.timer);
  if (S.rec) S.rec.release();
  stopSpeaking();
  if (!completed && (secs >= 30 || S.saved)) saveTime(true);
  if (completed || secs >= 30) markActDone(S.mode);
  S = null;
  $('#session')?.remove();
  render();
}

// --- revisão
function cardContent(id) {
  const c = load().cards[id];
  if (!c) return null;
  if (c.kind === 'zh') {
    const w = HSK1.find(w => 'zh-' + w[0] === id);
    if (!w) return null;
    return { kind: 'zh', front: `<div class="big-hz">${esc(w[0])}</div><p class="muted">Lembre o som e o significado</p>`, back: `<div class="big-hz">${esc(w[0])}</div><div class="py">${esc(w[1])}</div><div class="mean">${esc(w[2])}</div>`, say: [w[0], 'zh'] };
  }
  const w = load().enWords.find(w => w.id === id);
  if (!w) return null;
  const re = new RegExp(w.word.trim().split(/\s+/).map(t => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + "\\w*").join('\\s+'), 'i');
  const ex = w.example ? esc(w.example) : '';
  const blank = ex ? ex.replace(re, '_____') : '';
  const full = ex ? ex.replace(re, m => `<b>${m}</b>`) : '';
  return { kind: 'en', front: `<div class="big-en">${esc(w.meaning)}</div>${blank ? `<p class="ex">${blank}</p>` : ''}<p class="muted small">Qual é a palavra em inglês?</p>`, back: `<div class="big-en">${esc(w.word)}</div>${ipaHtml(w)}<div class="mean muted">${esc(w.meaning)}</div>${full ? `<p class="ex">${full}</p>` : ''}`, say: [w.example || w.word, 'en'] };
}

function stepReview(body, step) {
  if (!step.pre) { step.pre = 1; prefetchAudio(step.queue.map(cardContent).filter(Boolean).map(c => c.say)); }
  const id = step.queue[0];
  if (!id) return next();
  if (S.mode === 'badday' && elapsed() >= 300) return next();
  const c = cardContent(id);
  if (!c) { step.queue.shift(); return stepReview(body, step); }
  document.getElementById('session').dataset.lang = c.kind;
  body.innerHTML = `<div class="s-kicker">Flashcards, faltam ${step.queue.length}</div>
    <div class="card-face" id="face">${c.front}</div>
    <div class="s-actions" id="acts"><button class="btn" id="show">Mostrar resposta</button></div>`;
  $('#show').onclick = () => {
    $('#face').innerHTML = c.back + `<div class="audio-row" style="margin-top:8px"><button class="round" id="say" aria-label="Ouvir">${ICON.play}</button></div>`;
    $('#say').onclick = e => sayBtn(e.currentTarget, c.say[0], c.say[1]);
    sayBtn($('#say'), c.say[0], c.say[1]);
    $('#acts').innerHTML = `<div class="grades"><button class="again" data-g="again">Errei<small>volta logo</small></button><button data-g="hard">Difícil<small>quase</small></button><button class="good" data-g="good">Lembrei<small>certo</small></button></div>`;
    $$('[data-g]').forEach(b => b.onclick = () => {
      grade(id, RATING[b.dataset.g]);
      step.queue.shift();
      if (b.dataset.g === 'again' && !step.requeued?.includes(id)) { step.queue.push(id); (step.requeued = step.requeued || []).push(id); }
      stepReview(body, step);
    });
  };
}

// --- tons
function stepTones(body, step) {
  document.getElementById('session').dataset.lang = 'zh';
  const items = shuffle(TONE_SETS.flat()).slice(0, step.n);
  prefetchAudio(items.map(it => [it[0], 'zh']));
  let k = 0, right = 0;
  const ask = () => {
    if (k >= items.length) {
      update(s => { s.toneRight += right; s.toneTotal += items.length; });
      return next();
    }
    const [hz, py, tone] = items[k];
    body.innerHTML = `<div class="s-kicker">Tons: ${k + 1} de ${items.length}</div>
      <h2>Qual tom você ouviu?</h2>
      <div class="audio-row" style="margin:32px 0"><div class="audio-item"><button class="round" id="say" aria-label="Ouvir de novo">${ICON.play}</button><div class="round-label">Ouvir</div></div><div class="audio-item"><button class="round" id="slow" aria-label="Ouvir devagar">${ICON.slow}</button><div class="round-label">Devagar</div></div></div>
      <div class="tone-grid">${[1, 2, 3, 4].map(t => `<button class="tone-btn" data-t="${t}"><svg viewBox="0 0 56 30"><path d="${TONE_PATH[t]}"/></svg><b>${TONE_INFO[t].name}</b><span>${TONE_INFO[t].hint}</span></button>`).join('')}</div>
      <div class="feedback" id="fb" aria-live="polite"></div>
      <div class="s-actions" id="acts"></div>`;
    $('#say').onclick = e => sayBtn(e.currentTarget, hz, 'zh');
    $('#slow').onclick = e => sayBtn(e.currentTarget, hz, 'zh', 0.55);
    sayBtn($('#say'), hz, 'zh');
    $$('[data-t]').forEach(b => b.onclick = () => {
      if ($('#acts').children.length) return;
      const ok = +b.dataset.t === tone;
      if (ok) right++;
      trackAcc(ok);
      b.classList.add(ok ? 'right' : 'wrong');
      if (!ok) $(`[data-t="${tone}"]`).classList.add('right');
      $('#fb').innerHTML = `<p>${ok ? 'Isso.' : `Era o ${TONE_INFO[tone].name}.`}</p><span class="hz">${esc(hz)}</span><span class="py">${esc(py)}</span>${toneMean(hz) ? `<p class="tone-mean">${esc(hz)} ${esc(py)} = ${esc(toneMean(hz))}</p>` : ''}`;
      $('#acts').innerHTML = `<button class="btn lang" id="nx">Próximo</button>`;
      $('#nx').onclick = () => { k++; ask(); };
    });
  };
  ask();
}

// --- escrever um caractere (quiz do Hanzi Writer)
function openStrokeRules() {
  const el = document.createElement('div'); el.className = 'soundsheet';
  el.innerHTML = `<div class="soundsheet-in"><div class="snd-top"><b class="one-line">Por que essa ordem?</b><button class="close-x" aria-label="Fechar">×</button></div>
    <ul class="why-list">${WHY_ORDER.map(x => `<li>${esc(x)}</li>`).join('')}</ul>
    <h3 class="snd-ex-title">As regras</h3>
    <div class="rules">${STROKE_RULES.map(([t, d], i) => `<div class="rule"><span class="rule-n">${i + 1}</span><span><b>${esc(t)}</b><span class="muted small" style="display:block">${esc(d)}</span></span></div>`).join('')}</div>
    <p class="muted small" style="margin-top:16px">Quando duas regras brigam, quem manda é o caminho mais natural da mão. Com o tempo, você nem pensa mais nelas.</p></div>`;
  document.body.appendChild(el);
  const close = () => el.remove();
  $('.close-x', el).onclick = close; el.addEventListener('click', e => { if (e.target === el) close(); });
}
// A ajuda vai sumindo aos poucos: 1ª vez com animação e contorno; depois só o contorno;
// depois sem contorno com dica rápida; só no fim, de memória. Sobe no máximo um nível por dia,
// e só sobe se ela escreveu com poucos erros.
const WRITE_LEVELS = [
  { name: 'Primeira vez', hint: 'Veja os traços e escreva por cima do contorno.', outline: true, anim: true, miss: 1 },
  { name: 'Com contorno', hint: 'Você já viu este caractere. Escreva por cima do contorno.', outline: true, anim: false, miss: 1 },
  { name: 'Quase sozinha', hint: 'Sem o contorno. Se travar, a dica aparece logo.', outline: false, anim: false, miss: 1 },
  { name: 'De memória', hint: 'De memória. A dica só aparece se errar duas vezes.', outline: false, anim: false, miss: 2 },
];
function writeLevel(char) { return Math.min(3, ((load().writeLvl || {})[char] || {}).lvl || 0); }
function bumpWrite(char, mistakes) {
  update(s => {
    s.writeLvl = s.writeLvl || {};
    const w = s.writeLvl[char] || { lvl: 0, day: '' };
    const today = dayKey();
    if (mistakes >= 4) w.lvl = Math.max(1, w.lvl - 1);          // muito difícil hoje: volta um passo
    else if (w.day !== today && mistakes <= 2) w.lvl = Math.min(3, w.lvl + 1); // foi bem: amanhã com menos ajuda
    w.day = today; s.writeLvl[char] = w;
  });
}
function writeChar(holder, char, { onDone, animateFirst = true, level = null }) {
  const lvlN = level == null ? (animateFirst ? 0 : writeLevel(char)) : level;
  const L = WRITE_LEVELS[lvlN];
  animateFirst = L.anim;
  let mistakes = 0, helped = false;
  holder.innerHTML = `<div class="write-wrap"><div class="tzg">${tzgSvg()}<div class="writer" id="wr"></div></div></div>
    <p class="write-level"><b>${esc(L.name)}</b> · ${esc(L.hint)}</p>
    <div class="stroke-exp" id="wexp" aria-live="polite"></div><div class="write-hint" id="wh" aria-live="polite"></div>
    <div class="two-btn"><button class="btn soft small-btn" id="wagain">${lvlN >= 2 ? 'Não lembro, me mostra' : 'Ver os traços de novo'}</button><button class="btn soft small-btn" id="wskip">Pular este</button></div>
    <button class="link-btn" id="wwhy" style="margin-top:8px">Por que essa ordem?</button>`;
  const box = $('#wr', holder);
  const size = box.clientWidth || 300;
  const w = window.HanziWriter.create(box, char, {
    width: size, height: size, padding: size * 0.06,
    showOutline: L.outline, showCharacter: false, charDataLoader: charLoader,
    strokeColor: cssVar('--ink'), outlineColor: cssVar('--line'), drawingColor: cssVar('--ink'),
    highlightColor: cssVar('--lang'), drawingWidth: 22, strokeAnimationSpeed: 0.8, delayBetweenStrokes: 250,
  });
  let exp = [];
  const expP = fetch(`hanzi/${char.codePointAt(0).toString(16)}.json`).then(r => r.json()).then(d => { exp = explainStrokes(d.medians); return exp; }).catch(() => []);
  const say = (i, pre = '') => { const e = exp[i]; const el = $('#wexp', holder); if (!el) return; el.innerHTML = e ? `<b>${pre}${pre ? "traço" : "Traço"} ${i + 1} de ${exp.length}: ${esc(e.name)}</b><span>${esc(e.why)}</span>` : ''; };
  const quiz = () => {
    $('#wh', holder).textContent = 'Agora você: escreva com o dedo, traço por traço.';
    if (lvlN < 3) say(0, 'Comece pelo '); else $('#wexp', holder).innerHTML = '';
    if (!L.outline && !helped) { try { w.hideOutline(); } catch {} }
    w.quiz({
      showHintAfterMisses: L.miss,
      onMistake: d => { mistakes++; $('#wh', holder).textContent = 'Quase. Veja qual traço vem agora:'; say(d.strokeNum); },
      onCorrectStroke: d => { $('#wh', holder).textContent = ''; if (d.strokeNum + 1 < exp.length) say(d.strokeNum + 1, 'Próximo: '); },
      onComplete: () => { $('#wh', holder).textContent = mistakes <= 2 ? 'Muito bem.' : 'Conseguiu! Amanhã com a mesma ajuda.'; $('#wexp', holder).innerHTML = ''; update(s => { s.written++; }); bumpWrite(char, mistakes); setTimeout(finish, 900); },
    });
  };
  // mostra a ordem traço por traço, explicando cada um
  let cancelled = false;
  const animate = async () => {
    cancelled = false;
    $('#wh', holder).textContent = 'Veja a ordem dos traços e o porquê.';
    await expP;
    try { w.hideCharacter(); } catch {}
    const n = exp.length || 0;
    if (!n) return w.animateCharacter({ onComplete: quiz });
    for (let i = 0; i < n; i++) {
      if (cancelled) return;
      say(i);
      try { w.showOutline(); } catch {}
      await new Promise(res => w.animateStroke(i, { onComplete: res }));
      await new Promise(res => setTimeout(res, 1100));
    }
    if (!cancelled) { try { w.hideCharacter(); } catch {} quiz(); }
  };
  let done = false;
  const finish = skipped => { if (done) return; done = true; cancelled = true; onDone(mistakes, !!skipped); };
  $('#wskip', holder).onclick = () => { cancelled = true; try { w.cancelQuiz(); } catch {} finish(true); };
  // não lembrou: mostra os traços de novo e deixa copiar por cima do contorno (não conta como "sozinha")
  $('#wagain', holder).onclick = () => { cancelled = true; try { w.cancelQuiz(); } catch {} if (lvlN >= 2) { helped = true; mistakes = Math.max(mistakes, 3); } setTimeout(animate, 50); };
  $('#wwhy', holder).onclick = openStrokeRules;
  if (animateFirst) animate(); else expP.then(quiz);
  return w;
}

// ================================================================ caderno de escrita
// Folha como nos cadernos de caligrafia: quadro com o caractere, a ordem dos traços em sequência
// e 3 linhas de quadradinhos: cobrir o contorno escuro, cobrir o contorno clarinho, escrever sozinha.
const CAD_ROWS = [
  { name: 'Cubra o contorno', outline: true, light: false, miss: 1 },
  { name: 'Contorno clarinho', outline: true, light: true, miss: 2 },
  { name: 'Agora sozinha', outline: false, light: false, miss: 3 },
];
const CAD_PER_ROW = 5, CAD_CELLS = CAD_ROWS.length * CAD_PER_ROW;
// próximas folhas: primeiro a que ficou pela metade, depois os caracteres ainda sem folha completa, na ordem em que foram aprendidos
function cadNext(n = 3) {
  const s = load(), cad = s.caderno || {};
  const chars = [...new Set(HSK1.slice(0, s.zhNext).flatMap(w => [...w[0]]))];
  const half = chars.filter(c => (cad[c]?.cells || []).length > 0);
  const fresh = chars.filter(c => !half.includes(c) && !(cad[c]?.sheets > 0));
  const old = chars.filter(c => !half.includes(c) && cad[c]?.sheets > 0).sort((a, b) => (cad[a].day || '').localeCompare(cad[b].day || ''));
  return [...half, ...fresh, ...old].slice(0, n);
}
const charJson = ch => fetch(`hanzi/${ch.codePointAt(0).toString(16)}.json`).then(r => r.json());
function strokeSteps(d, size) {
  // desenhos pequenos com 1, 2, 3... traços, como "一 二 チ 天" no caderno
  return d.strokes.map((_, n) => `<svg viewBox="0 0 1024 1024" width="${size}" height="${size}" class="cad-step" aria-hidden="true"><g transform="translate(0,900) scale(1,-1)">${d.strokes.map((p, i) => i <= n ? `<path d="${p}" class="${i === n ? 'now' : ''}"/>` : '').join('')}</g></svg>`).join('');
}
function stepCaderno(body, step) {
  document.getElementById('session').dataset.lang = 'zh';
  const chars = step.chars;
  let ci = 0;
  const page = async () => {
    if (ci >= chars.length) return next();
    const ch = chars[ci];
    const w = HSK1.find(x => x[0] === ch) || HSK1.find(x => x[0].includes(ch)) || [ch, '', ''];
    const learned = HSK1.slice(0, load().zhNext).filter(x => x[0].includes(ch) && x[0] !== ch).slice(0, 3);
    let py = w[1], ptx = w[2];
    if (w[0] !== ch) { const sy = String(w[1]).split(/\s+/), k = [...w[0]].indexOf(ch); py = sy.length === [...w[0]].length && k >= 0 ? sy[k] : ''; ptx = `em ${w[0]}: ${w[2]}`; }
    let d = null; try { d = await charJson(ch); } catch {}
    const st = (load().caderno || {})[ch] || {};
    // continua de onde parou: os quadradinhos já feitos ficam guardados na conta
    let done = Array.isArray(st.cells) && st.cells.length < CAD_CELLS ? [...st.cells] : [];
    const saveCells = () => update(s => { s.caderno = s.caderno || {}; const c = s.caderno[ch] || {}; c.cells = [...done]; c.best = Math.max(c.best || 0, done.length); c.day = dayKey(); s.caderno[ch] = c; });
    body.innerHTML = `<div class="s-kicker">Caderno de escrita${chars.length > 1 ? `: ${ci + 1} de ${chars.length}` : ''}</div>
      <div class="cad-head">
        <div class="cad-big"><div class="tzg">${tzgSvg()}<div id="cbig"></div></div></div>
        <div class="cad-info"><b class="py" style="font-size:1.5rem">${esc(py)}</b><span class="cad-pt">${esc(ptx)}</span>
          ${learned.length ? `<div class="cad-words">${learned.map(x => `<span><b>${esc(x[0])}</b> ${esc(x[2])}</span>`).join('')}</div>` : ''}
          <button class="link-btn keep" id="cplay">${ICON.play} Ouvir</button></div>
      </div>
      ${d ? `<div class="cad-steps" aria-label="Ordem dos traços">${strokeSteps(d, 34)}</div>` : ''}
      <div class="write-wrap cad-pad" id="cpad"><div class="tzg">${tzgSvg()}<div class="writer" id="cwr"></div></div></div>
      <p class="write-level" id="cmsg"></p>
      <div class="cad-sheet" id="csheet"></div>
      <div class="two-btn"><button class="btn soft small-btn" id="cshow">Ver os traços</button><button class="btn soft small-btn" id="cnext">${ci + 1 < chars.length ? 'Próxima folha' : 'Fechar o caderno'}</button></div>`;
    drawStatic($('#cbig'), ch, 92);
    $('#cplay').onclick = e => sayBtn(e.currentTarget, ch, 'zh', 0.8);
    $('#cnext').onclick = () => { ci++; page(); };
    const sheet = () => {
      $('#csheet').innerHTML = CAD_ROWS.map((r, ri) => `<div class="cad-row"><span class="cad-rlabel one-line">${r.name}</span><div class="cad-cells">${Array.from({ length: CAD_PER_ROW }, (_, k) => {
        const i = ri * CAD_PER_ROW + k, res = done[i], now = i === done.length;
        return `<div class="cad-cell${now ? ' now' : ''}${res ? ' ' + res : ''}${r.light ? ' light' : ''}${!r.outline ? ' blank' : ''}" data-ci="${i}">${tzgSvg()}${res || r.outline ? `<span class="cad-g">${esc(ch)}</span>` : ''}</div>`;
      }).join('')}</div></div>`).join('');
    };
    let writer = null, again = false;
    const size = Math.min(230, ($('#cwr').clientWidth || 230));
    const cell = () => {
      sheet();
      const i = done.length;
      if (i >= CAD_CELLS) {
        $('#cpad').hidden = true; $('#cshow').hidden = true;
        const good = done.filter(x => x === 'ok').length;
        $('#cmsg').innerHTML = `<b>Folha completa!</b> · todos os ${CAD_CELLS} quadradinhos sem erro. A escrita deste caractere sobe um passo.`;
        update(s => { s.caderno = s.caderno || {}; const c = s.caderno[ch] || {}; c.best = CAD_CELLS; c.cells = []; c.sheets = (c.sheets || 0) + 1; c.day = dayKey(); s.caderno[ch] = c; s.written = (s.written || 0) + 1; });
        bumpWrite(ch, 0);
        $('#cnext').classList.replace('soft', 'lang');
        return;
      }
      const r = CAD_ROWS[Math.floor(i / CAD_PER_ROW)];
      if (!again) $('#cmsg').innerHTML = `<b>${esc(r.name)}</b> · quadradinho ${i % CAD_PER_ROW + 1} de ${CAD_PER_ROW}`;
      again = false;
      $('#cwr').innerHTML = '';
      let miss = 0;
      writer = window.HanziWriter.create($('#cwr'), ch, {
        width: size, height: size, padding: size * 0.06, showOutline: r.outline, showCharacter: false, charDataLoader: charLoader,
        strokeColor: cssVar('--ink'), outlineColor: r.light ? 'rgba(120,110,150,.13)' : cssVar('--line'), drawingColor: cssVar('--ink'),
        highlightColor: cssVar('--lang'), drawingWidth: 22,
      });
      writer.quiz({
        showHintAfterMisses: r.miss,
        onMistake: () => { miss++; },
        onComplete: () => {
          // errou algum traço: o quadradinho não vale, faz de novo
          if (miss > 0) {
            again = true;
            $('#cmsg').innerHTML = `<b>Teve ${miss === 1 ? '1 traço errado' : miss + ' traços errados'}</b> · este quadradinho não valeu. Faça de novo, com calma.`;
            return setTimeout(cell, 1100);
          }
          done.push('ok'); saveCells();
          setTimeout(cell, 350);
        },
      });
    };
    $('#cshow').onclick = () => { if (!writer) return; try { writer.cancelQuiz(); } catch {} writer.showOutline(); writer.animateCharacter({ onComplete: () => { cell(); } }); };
    // voltou no meio da folha: segue do próximo quadradinho, sem repetir a animação
    if (done.length) { $('#cmsg').innerHTML = ''; cell(); toast(`Continuando: ${done.length} de ${CAD_CELLS} quadradinhos já feitos.`); return; }
    // folha nova: primeiro a animação, uma vez
    $('#cmsg').innerHTML = '<b>Veja a ordem dos traços</b> · depois é a sua vez';
    sheet();
    $('#cwr').innerHTML = '';
    const demo = window.HanziWriter.create($('#cwr'), ch, { width: size, height: size, padding: size * 0.06, showOutline: true, showCharacter: false, charDataLoader: charLoader, strokeColor: cssVar('--lang'), outlineColor: cssVar('--line'), strokeAnimationSpeed: 0.9, delayBetweenStrokes: 300 });
    writer = demo;
    demo.animateCharacter({ onComplete: () => setTimeout(cell, 500) });
    if (st.best >= CAD_CELLS) $('#cmsg').innerHTML += ' · você já completou esta folha antes';
  };
  page();
}

// ================================================================ sinais dos tons (pinyin escrito)
// Primeiro explica os 4 sinais; depois o jogo: ler o sinal e dizer o tom, achar o sinal do tom, e (nível 3) ouvir e achar a escrita.
const MARKS = { 1: '\u0304', 2: '\u0301', 3: '\u030C', 4: '\u0300' };
const MARK_INFO = {
  1: { sign: 'ā', shape: 'linha reta', why: 'A voz fica alta e reta, como a linha.' },
  2: { sign: 'á', shape: 'risco que sobe', why: 'A voz sobe, como quando perguntamos "hã?".' },
  3: { sign: 'ǎ', shape: 'um V', why: 'A voz desce e depois sobe, igual ao desenho do V.' },
  4: { sign: 'à', shape: 'risco que desce', why: 'A voz cai forte, como uma ordem: "Já!".' },
};
function marksLevel() { return Math.min(2, (load().marks || {}).level || 0); }
// troca o sinal de uma sílaba (hǎo -> hāo, háo, hào)
function withTone(py, t) {
  const d = String(py).normalize('NFD').replace(/[\u0304\u0301\u030C\u0300]/g, '').normalize('NFC');
  const k = d.search(/[aeiouü]/i); if (k < 0) return py;
  // regra do pinyin: a ou e levam o sinal; em "ou" vai no o; senão na última vogal
  let pos = d.search(/[ae]/i);
  if (pos < 0) pos = /ou/i.test(d) ? d.search(/o/i) : (() => { let p = -1; for (let i = 0; i < d.length; i++) if (/[iouü]/i.test(d[i])) p = i; return p; })();
  if (d[pos] === 'ü') return d.slice(0, pos) + 'ǖǘǚǜ'[t - 1] + d.slice(pos + 1);
  return (d.slice(0, pos + 1) + MARKS[t] + d.slice(pos + 1)).normalize('NFC');
}
function marksPool(level) {
  if (level === 0) return TONE_SETS.slice(0, 4).flat().map(([hz, py, t]) => ({ hz, py, t }));
  const out = [];
  HSK1.slice(0, Math.max(30, load().zhNext + 10)).forEach(([hz, py]) => {
    const sy = String(py).split(/\s+/), cs = [...hz];
    if (sy.length === cs.length) sy.forEach((p, i) => { const t = toneNum(p); if (t >= 1 && t <= 4) out.push({ hz: cs[i], py: p, t }); });
  });
  return [...out, ...TONE_SETS.flat().map(([hz, py, t]) => ({ hz, py, t }))].filter((x, i, a) => a.findIndex(y => y.py === x.py) === i);
}
function toneCurve(t, w = 42, h = 24, color = 'currentColor') {
  const d = { 1: 'M5 7h32', 2: 'M5 19L37 5', 3: 'M5 8c8 14 22 14 32 0', 4: 'M5 5l32 14' }[t];
  return `<svg viewBox="0 0 42 24" width="${w}" height="${h}" aria-hidden="true"><path d="${d}" stroke="${color}" stroke-width="4" fill="none" stroke-linecap="round"/></svg>`;
}
function stepMarksIntro(body) {
  document.getElementById('session').dataset.lang = 'zh';
  body.innerHTML = `<div class="s-kicker">Sinais dos tons</div><h2 class="one-line">O sinal mostra o tom</h2>
    <p class="muted" style="margin:8px 0 16px">No pinyin, um sinalzinho em cima da vogal diz qual é o tom. O desenho do sinal é o caminho da voz.</p>
    <div class="marks-intro">${[1, 2, 3, 4].map(t => `<button class="mk-card" data-mk="${t}"><span class="mk-big">${withTone('ma', t)}</span><span class="mk-txt"><b class="one-line">${t}º tom: ${MARK_INFO[t].shape}</b><small>${MARK_INFO[t].why}</small></span><span class="mk-curve">${toneCurve(t)}</span></button>`).join('')}
      <div class="mk-card mk-neutral"><span class="mk-big">ma</span><span class="mk-txt"><b class="one-line">Sem sinal: tom neutro</b><small>Fala curtinho e leve, como o 吗 da pergunta.</small></span></div></div>
    <p class="muted small" style="margin-top:8px">Toque em cada um para ouvir. O sinal vai em cima do a ou do e; se não tiver, no o de "ou"; senão, na última vogal.</p>
    <div class="s-actions"><button class="btn lang" id="nx">Começar o jogo</button></div>`;
  const ma = ['妈', '麻', '马', '骂'];
  $$('[data-mk]', body).forEach(b => b.onclick = () => { b.classList.add('playing'); speak(ma[+b.dataset.mk - 1], 'zh', 0.8).finally(() => b.classList.remove('playing')); });
  $('#nx').onclick = () => { update(s => { s.marks = { ...(s.marks || {}), seen: true }; }); next(); };
}
function stepMarks(body) {
  document.getElementById('session').dataset.lang = 'zh';
  const lv = marksLevel(), pool = shuffle(marksPool(lv));
  const kinds = lv === 0 ? ['ler', 'achar'] : lv === 1 ? ['ler', 'achar', 'ler'] : ['ler', 'achar', 'ouvir'];
  const N = 8; let k = 0, right = 0;
  const items = Array.from({ length: N }, (_, i) => ({ ...pool[i % pool.length], kind: kinds[i % kinds.length] }));
  prefetchAudio(items.map(x => [x.hz, 'zh']));
  const show = () => {
    if (k >= N) return finish();
    const it = items[k];
    let ask = '', opts = '';
    if (it.kind === 'ler') {
      ask = `<h1 class="mk-q">Qual é o tom?</h1><p class="muted">Olhe o sinal em cima da vogal.</p><div class="mk-stage"><span class="mk-syl">${esc(it.py)}</span></div>`;
      opts = [1, 2, 3, 4].map(t => `<button class="mk-op" data-a="${t}">${toneCurve(t)}<b>${t}º</b></button>`).join('');
    } else if (it.kind === 'achar') {
      ask = `<h1 class="mk-q">Qual está no ${it.t}º tom?</h1><p class="muted">${esc(MARK_INFO[it.t].why)}</p><div class="mk-stage">${toneCurve(it.t, 84, 48, 'var(--lang)')}</div>`;
      opts = shuffle([1, 2, 3, 4]).map(t => `<button class="mk-op" data-a="${t}"><span class="mk-w">${esc(withTone(it.py, t))}</span></button>`).join('');
    } else {
      ask = `<h1 class="mk-q">Ouça: qual é a escrita?</h1><p class="muted">Preste atenção no caminho da voz.</p><div class="mk-stage"><button class="round" id="msay" aria-label="Ouvir">${ICON.play}</button></div>`;
      opts = shuffle([1, 2, 3, 4]).map(t => `<button class="mk-op" data-a="${t}"><span class="mk-w">${esc(withTone(it.py, t))}</span></button>`).join('');
    }
    body.innerHTML = `<div class="s-kicker">Sinais dos tons · ${k + 1} de ${N}</div>${ask}<div class="mk-opts">${opts}</div><div id="mfb" aria-live="polite"></div>
      <div class="s-actions"><button class="btn ghost" id="mdunno">Não sei</button></div>`;
    if (it.kind === 'ouvir') { $('#msay').onclick = e => sayBtn(e.currentTarget, it.hz, 'zh', 0.8); sayBtn($('#msay'), it.hz, 'zh', 0.8); }
    const answer = b => {
      if (body.dataset.done === String(k)) return; body.dataset.done = String(k);
      const ok = !!b && +b.dataset.a === it.t; if (ok) right++; trackAcc(ok);
      $$('.mk-op', body).forEach(x => { x.disabled = true; if (+x.dataset.a === it.t) x.classList.add('ok'); });
      if (b && !ok) b.classList.add('bad');
      sayBtn(document.createElement('button'), it.hz, 'zh', 0.8);
      $('#mfb').innerHTML = `<div class="fb ${ok ? 'good' : 'bad'}"><b>${ok ? 'Isso!' : 'Era o ' + it.t + 'º tom'}</b><p class="small"><span style="font-family:var(--pinyin);font-weight:800">${esc(it.py)}</span> ${esc(it.hz)}: o sinal é ${MARK_INFO[it.t].shape}. ${esc(MARK_INFO[it.t].why)}</p></div>`;
      $('.s-actions', body).innerHTML = `<button class="btn lang" id="mnx">${k + 1 < N ? 'Próxima' : 'Ver resultado'}</button>`;
      $('#mnx').onclick = () => { k++; show(); };
    };
    $$('.mk-op', body).forEach(b => b.onclick = () => answer(b));
    $('#mdunno').onclick = () => answer(null);
  };
  const finish = () => {
    let up = false;
    update(s => { const m = s.marks = { seen: true, level: 0, good: 0, ...(s.marks || {}) }; m.games = (m.games || 0) + 1; m.best = Math.max(m.best || 0, right);
      if (right >= 7) { m.good = (m.good || 0) + 1; if (m.good >= 2 && (m.level || 0) < 2) { m.level = (m.level || 0) + 1; m.good = 0; up = true; } } else m.good = 0; });
    body.innerHTML = `<div class="s-kicker">Sinais dos tons</div><h1 class="mk-q">Você acertou ${right} de ${N}</h1>
      <p class="muted" style="text-align:center">${up ? `Subiu para o nível ${marksLevel() + 1}! ${marksLevel() === 1 ? 'Agora com as sílabas das suas palavras.' : 'Agora também ouvindo e achando a escrita.'}` : right >= 7 ? 'Muito bem! Mais uma rodada assim e você sobe de nível.' : 'Treine de novo amanhã: o sinal é o desenho do caminho da voz.'}</p>
      <div class="s-actions"><button class="btn soft" id="mintro">Ver a explicação de novo</button><button class="btn lang" id="nx">Concluir</button></div>`;
    $('#mintro').onclick = () => { endSession(true); startSession('marks', { intro: true }); };
    $('#nx').onclick = () => next();
  };
  show();
}

// ================================================================ sons que não existem no português
// 1) a posição da língua, um passo por vez  2) ouvir a diferença entre o par parecido  3) falar, com correção
function nextSoundId() {
  const pr = load().soundPractice || {};
  const order = ZH_SOUNDS.filter(x => x.pair && x.bridge);
  const todo = order.filter(x => !(pr[x.id] && pr[x.id].ok >= 3));
  return (todo[0] || order[0]).id;
}
function stepSons(body, step) {
  document.getElementById('session').dataset.lang = 'zh';
  const snd = soundById(step.id); if (!snd) return next();
  const pair = snd.pair || [], ex = (snd.ex || [])[0] || pair[0];
  prefetchAudio([...pair.map(p => [p[0], 'zh']), ...(snd.ex || []).map(e => [e[0], 'zh'])]);
  let bi = 0;
  const steps = snd.bridge || snd.steps || [];
  const lesson = () => {
    body.innerHTML = `<div class="s-kicker">Som difícil: ${esc(snd.title)}</div><h2 class="one-line">${esc(snd.group)}</h2>
      <div class="snd-fig">${mouthSvg(snd.fig)}</div>
      <div class="snd-steps">${(snd.steps || []).map((t, i) => `<p><b>${i + 1}.</b> ${esc(t)}</p>`).join('')}</div>
      <div class="snd-bridge"><small class="muted">Do português até o som, passo a passo</small><p id="sbr"><b>Passo ${bi + 1} de ${steps.length}:</b> ${esc(steps[bi] || '')}</p></div>
      <p class="muted small">Parecido em português: ${esc(snd.br || '')}<br>Cuidado: ${esc(snd.err || '')}</p>
      <div class="audio-row" style="margin:8px 0"><div class="audio-item"><button class="round" id="sx" aria-label="Ouvir">${ICON.play}</button><div class="round-label">${esc(ex[0])} ${esc(ex[1])}</div></div></div>
      <div class="s-actions"><button class="btn soft" id="snext">${bi + 1 < steps.length ? 'Próximo passo' : 'Ouvir a diferença'}</button></div>`;
    $('#sx').onclick = e => sayBtn(e.currentTarget, ex[0], 'zh', 0.7);
    $('#snext').onclick = () => { if (bi + 1 < steps.length) { bi++; lesson(); } else game(); };
  };
  // ouvir a diferença: toca um dos dois, ela escolhe qual foi
  let g = 0, gr = 0; const G = pair.length >= 2 ? 6 : 0;
  const game = () => {
    if (g >= G) return speakIt();
    const pick = pair[Math.random() < 0.5 ? 0 : 1];
    body.innerHTML = `<div class="s-kicker">Ouvir a diferença · ${g + 1} de ${G}</div><h2 class="one-line">Qual você ouviu?</h2>
      <div class="audio-row" style="margin:16px 0"><div class="audio-item"><button class="round" id="gs" aria-label="Ouvir">${ICON.play}</button><div class="round-label">Ouvir de novo</div></div></div>
      <div class="pair-row">${pair.map((p, i) => `<button class="q-o pair-o" data-p="${i}"><span style="font-family:var(--hanzi);font-size:30px">${esc(p[0])}</span><span class="py">${esc(p[1])}</span></button>`).join('')}</div>
      <div id="gfb" aria-live="polite"></div><div class="s-actions"></div>`;
    $('#gs').onclick = e => sayBtn(e.currentTarget, pick[0], 'zh', 0.8); sayBtn($('#gs'), pick[0], 'zh', 0.8);
    $$('.pair-o', body).forEach(b => b.onclick = () => {
      const ok = pair[+b.dataset.p][0] === pick[0]; if (ok) gr++; trackAcc(ok);
      $$('.pair-o', body).forEach(x => { x.disabled = true; if (pair[+x.dataset.p][0] === pick[0]) x.classList.add('right'); });
      if (!ok) b.classList.add('wrong');
      $('#gfb').innerHTML = `<div class="fb ${ok ? 'good' : 'bad'}"><b>${ok ? 'Isso!' : 'Era ' + esc(pick[0]) + ' ' + esc(pick[1])}</b><p class="small">Ouça os dois em seguida e repare na posição da língua.</p><button class="btn soft small-btn" id="both">Ouvir os dois</button></div>`;
      $('#both').onclick = async () => { for (const p of pair) { await speak(p[0], 'zh', 0.8); await new Promise(r => setTimeout(r, 400)); } };
      $('.s-actions', body).innerHTML = `<button class="btn lang" id="gn">Próxima</button>`; $('#gn').onclick = () => { g++; game(); };
    });
  };
  // falar: grava a palavra, a IA confere; 3 tentativas e toca o certo
  const speakIt = () => {
    const w = pair[0] || ex;
    body.innerHTML = `<div class="s-kicker">Agora você · ${esc(snd.title)}</div><h2 class="one-line">Diga: ${esc(w[0])} ${esc(w[1])}</h2>
      <p class="muted small">${G ? `Ouvindo, você acertou ${gr} de ${G}. ` : ''}Lembre: ${esc((snd.steps || [])[0] || '')}</p>
      <div class="snd-fig small">${mouthSvg(snd.fig)}</div><div id="spb"></div>
      <div class="s-actions"><button class="btn soft" id="sback">Ver a língua de novo</button><button class="btn lang" id="sdone">Concluir</button></div>`;
    practiceBlock($('#spb'), { text: w[0], lang: 'zh', onResult: r => { update(s => { s.soundPractice = s.soundPractice || {}; const x = s.soundPractice[snd.id] || { ok: 0, n: 0 }; x.n++; if (r.ok) x.ok++; x.day = dayKey(); s.soundPractice[snd.id] = x; }); } });
    $('#sback').onclick = () => { bi = 0; lesson(); };
    $('#sdone').onclick = () => next();
  };
  lesson();
}

// ================================================================ folha quadriculada: escrever livre e caber no quadrado
function folhaChars() { const L = HSK1.slice(0, load().zhNext); return shuffle([...new Set(L.flatMap(w => [...w[0]]))]).slice(0, 4); }
function stepFolha(body, step) {
  document.getElementById('session').dataset.lang = 'zh';
  const chars = step.chars || []; if (!chars.length) { toast('Aprenda a primeira palavra para usar a folha.'); return next(); }
  let i = 0; const results = [];
  const page = () => {
    if (i >= chars.length) return done();
    const ch = chars[i], w = HSK1.find(x => x[0].includes(ch)) || [ch, '', ''];
    body.innerHTML = `<div class="s-kicker">Quadrículas · ${i + 1} de ${chars.length}</div><h2 class="one-line">Escreva ${esc(w[0] === ch ? w[2] : 'o caractere de ' + w[2])}</h2>
      <p class="muted small">Sem contorno e sem ajuda, como no papel. Faça o caractere caber no quadrado: nem pequeno, nem saindo.</p>
      <div class="folha-cell"><svg class="guides" viewBox="0 0 100 100" preserveAspectRatio="none"><line x1="50" y1="0" x2="50" y2="100"/><line x1="0" y1="50" x2="100" y2="50"/><line x1="0" y1="0" x2="100" y2="100"/><line x1="100" y1="0" x2="0" y2="100"/></svg><div class="folha-model" id="fmodel"></div><canvas id="fcv"></canvas></div>
      <div id="ffb" aria-live="polite"></div>
      <div class="two-btn"><button class="btn soft small-btn" id="fclear">Apagar</button><button class="btn lang small-btn" id="fok">Pronto</button></div>
      <div class="folha-sheet">${chars.map((c, k) => `<span class="${k < i ? 'f-done' : k === i ? 'f-now' : ''}">${k < i ? esc(c) : ''}</span>`).join('')}</div>`;
    const cv = $('#fcv'), box = cv.parentElement, S = box.clientWidth || 280, dpr = window.devicePixelRatio || 1;
    cv.width = S * dpr; cv.height = S * dpr; cv.style.width = cv.style.height = S + 'px';
    const g = cv.getContext('2d'); g.scale(dpr, dpr); g.lineCap = g.lineJoin = 'round'; g.lineWidth = Math.max(9, S / 26); g.strokeStyle = cssVar('--ink');
    let drawing = false, pts = [], minX = 1e9, minY = 1e9, maxX = -1e9, maxY = -1e9, out = 0, n = 0;
    const pos = e => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
    const mark = ([x, y]) => { n++; if (x < 0 || y < 0 || x > S || y > S) out++; minX = Math.min(minX, x); minY = Math.min(minY, y); maxX = Math.max(maxX, x); maxY = Math.max(maxY, y); };
    cv.onpointerdown = e => { drawing = true; cv.setPointerCapture(e.pointerId); const p = pos(e); g.beginPath(); g.moveTo(...p); mark(p); };
    cv.onpointermove = e => { if (!drawing) return; const p = pos(e); g.lineTo(...p); g.stroke(); mark(p); };
    cv.onpointerup = cv.onpointercancel = () => { drawing = false; };
    cv.style.touchAction = 'none';
    $('#fclear').onclick = () => { g.clearRect(0, 0, S, S); minX = minY = 1e9; maxX = maxY = -1e9; out = n = 0; $('#ffb').innerHTML = ''; $('#fmodel').innerHTML = ''; };
    $('#fok').onclick = () => {
      if (n < 5) return toast('Escreva o caractere no quadrado primeiro.');
      const wd = (maxX - minX) / S, ht = (maxY - minY) / S, size = Math.max(wd, ht);
      const cx = ((minX + maxX) / 2) / S - 0.5, cy = ((minY + maxY) / 2) / S - 0.5;
      const tips = [];
      if (out > n * 0.04 || minX < -4 || minY < -4 || maxX > S + 4 || maxY > S + 4) tips.push('Saiu do quadrado: deixe uma margem em volta.');
      else if (size < 0.55) tips.push('Ficou pequeno: ocupe uns 80% do quadrado.');
      else if (size > 0.97) tips.push('Encostou na borda: deixe um respiro em volta.');
      if (Math.abs(cx) > 0.12) tips.push(cx < 0 ? 'Puxou para a esquerda: use a linha do meio como guia.' : 'Puxou para a direita: use a linha do meio como guia.');
      if (Math.abs(cy) > 0.12) tips.push(cy < 0 ? 'Ficou alto: centralize na linha do meio.' : 'Ficou baixo: centralize na linha do meio.');
      const fit = !tips.length;
      drawStatic($('#fmodel'), ch, S);
      results.push(fit);
      $('#ffb').innerHTML = `<div class="fb ${fit ? 'good' : 'bad'}"><b>${fit ? 'Coube certinho no quadrado!' : 'Quase!'}</b>${tips.map(t => `<p class="small">${esc(t)}</p>`).join('')}<p class="small">O modelo apareceu clarinho por baixo: compare as proporções.</p></div>`;
      $('.two-btn', body).innerHTML = `<button class="btn soft small-btn" id="fagain">Escrever de novo</button><button class="btn lang small-btn" id="fnext">${i + 1 < chars.length ? 'Próximo quadrado' : 'Terminar a folha'}</button>`;
      $('#fagain').onclick = () => { results.pop(); page(); };
      $('#fnext').onclick = () => { i++; page(); };
    };
  };
  const done = () => {
    const ok = results.filter(Boolean).length;
    update(s => { s.folhas = (s.folhas || 0) + 1; s.written = (s.written || 0) + chars.length; });
    body.innerHTML = `<div class="s-kicker">Quadrículas</div><h2 class="one-line">${ok} de ${chars.length} couberam no quadrado</h2>
      <p class="muted">${ok === chars.length ? 'Proporção ótima. Sua letra está ficando firme!' : 'Treine de novo amanhã: caber no quadrado é o que deixa a letra bonita.'}</p>
      <div class="s-actions"><button class="btn lang" id="nx">Concluir</button></div>`;
    $('#nx').onclick = () => next();
  };
  page();
}

function stepLearn(body, step) {
  document.getElementById('session').dataset.lang = 'zh';
  { const z = load().zhNext; prefetchAudio(HSK1.slice(z, z + step.n).map(w => [w[0], 'zh'])); }
  let learnedNow = 0;
  const intro = () => {
    const s = load();
    if (learnedNow >= step.n || s.zhNext >= HSK1.length) return next();
    const word = HSK1[s.zhNext];
    const [hz, py, pt] = word;
    const chars = [...hz];
    let ci = 0;
    const writeNext = () => {
      if (ci >= chars.length) {
        update(s => { s.zhNext++; s.zhLearnedOn = s.zhLearnedOn || {}; chars.forEach(c => { if (!s.zhLearnedOn[c]) s.zhLearnedOn[c] = dayKey(); }); });
        /* o flashcard do caractere só nasce quando ele for aprendido */
        ['ouvir', 'som', 'escrever'].forEach(l => metodo.ensure(`zh:${hz}:${l}`, { lang: 'zh', type: 'link', link: l, ref: hz }));
        markNew('zh');
        learnedNow++;
        body.innerHTML = `<div class="s-kicker">Palavra nova</div><div class="card-face"><div class="big-hz">${esc(hz)}</div><div class="py">${esc(py)}</div><div class="mean">${esc(pt)}</div><p class="muted small" style="margin-top:8px">Virou cartão. Ela volta na revisão.</p></div><div class="s-actions"><button class="btn lang" id="nx">Continuar</button></div>`;
        $('#nx').onclick = intro;
        return;
      }
      const c = chars[ci];
      body.innerHTML = `<div class="s-kicker">Palavra nova: ${esc(hz)}</div><h2>Escreva ${chars.length > 1 ? `o ${ci + 1}º caractere` : 'o caractere'}</h2><div id="wbox" style="margin-top:16px"></div>
        <div class="write-meta"><span class="py">${esc(py)}</span> <span class="muted">${esc(pt)}</span></div>
        <div class="s-actions"><button class="btn ghost" id="again">Ver a animação de novo</button></div>`;
      let w = writeChar($('#wbox'), c, { onDone: () => { ci++; writeNext(); } });
      $('#again').onclick = () => { w.cancelQuiz(); w = writeChar($('#wbox'), c, { onDone: () => { ci++; writeNext(); } }); };
    };
    body.innerHTML = `<div class="s-kicker">Palavra nova</div>
      <div class="card-face"><div class="big-hz">${esc(hz)}</div><div class="py">${esc(py)}</div><div class="mean">${esc(pt)}</div>
      <div class="audio-row" style="margin-top:8px"><button class="round" id="say" aria-label="Ouvir">${ICON.play}</button></div></div>
      ${storyHtml(hz)}${familyHtml(hz)}
      <div class="s-actions"><button class="btn lang" id="go">Escrever</button></div>`;
    wireFamily(body);
    $('#say').onclick = e => sayBtn(e.currentTarget, hz, 'zh');
    sayBtn($('#say'), hz, 'zh');
    $('#go').onclick = writeNext;
  };
  intro();
}

function stepWrite(body, step) {
  const [hz, py, pt] = step.word;
  const chars = [...hz];
  let ci = 0;
  const go = () => {
    if (ci >= chars.length) return next();
    const hide = writeLevel(chars[ci]) >= 2; // sem contorno: não mostrar o caractere no título
    const what = chars.length > 1 ? `o ${ci + 1}º caractere de ` : '';
    body.innerHTML = `<div class="s-kicker">Escrita</div><h2>${hide ? `Escreva ${what}<span class="py">${esc(py)}</span>` : `Escreva ${esc(chars[ci])}`}</h2>${hide ? `<p class="muted">${esc(pt)} · <button class="link-btn" id="wsay">ouvir</button></p>` : ''}<div id="wbox" style="margin-top:16px"></div>${hide ? '' : `<div class="write-meta"><span class="py">${esc(py)}</span> <span class="muted">${esc(pt)}</span></div>`}`;
    const ws = $('#wsay'); if (ws) ws.onclick = e => sayBtn(e.currentTarget, hz, 'zh', 0.85);
    writeChar($('#wbox'), chars[ci], { animateFirst: false, onDone: () => { ci++; go(); } });
  };
  go();
}

// --- ouvir, gravar e comparar
// ---------------------------------------------------------------- palavras difíceis
// Palavras que a correção apontou como erradas. Voltam para treino falado até acertar em 2 dias diferentes.
function zhWordFor(ch, text) {
  const hz = text.replace(/[^\u4e00-\u9fff]/g, '');
  const hit = HSK1.map(w => w[0]).filter(w => w.includes(ch) && hz.includes(w)).sort((a, b) => b.length - a.length)[0];
  return hit || ch;
}
function addHard(words, lang, from, ctx) {
  if (!words || !words.length) return [];
  const added = [];
  update(s => {
    s.hardWords = s.hardWords || {};
    for (const w of words) {
      const t = String(w).trim(); if (!t) continue;
      const k = lang + '|' + t.toLowerCase();
      const h = s.hardWords[k] || { t, lang, miss: 0, ok: 0, okDays: [], from };
      const c = typeof ctx === 'function' ? ctx(t) : ctx; if (c) h.ctx = c;
      if (h.missDay !== dayKey()) { h.miss++; h.missDay = dayKey(); } h.okDays = []; h.mastered = false; h.last = new Date().toISOString();
      s.hardWords[k] = h; added.push(t);
    }
  });
  return added;
}
function hitHard(t, lang, ok) {
  update(s => {
    const h = (s.hardWords || {})[lang + '|' + t.toLowerCase()]; if (!h) return;
    h.last = new Date().toISOString();
    if (!ok) { if (h.missDay !== dayKey()) { h.miss++; h.missDay = dayKey(); } h.okDays = []; return; }
    h.ok++; const d = dayKey(); if (!h.okDays.includes(d)) h.okDays.push(d);
    if (h.okDays.length >= 2) h.mastered = true;
  });
}
function isPhrase(h) { return h.lang === 'zh' ? (h.t.match(/[\u4e00-\u9fff]/g) || []).length > 4 || /[。，！？]/.test(h.t) : h.t.trim().split(/\s+/).length > 3; }
// palavras primeiro; frases inteiras só depois
function hardDue(lang) { return Object.values(load().hardWords || {}).filter(h => !h.mastered && (!lang || h.lang === lang)).sort((a, b) => (isPhrase(a) - isPhrase(b)) || b.miss - a.miss); }

function tally(ok) { update(s => { s.pronChecks = (s.pronChecks || 0) + 1; if (ok) s.pronOk = (s.pronOk || 0) + 1; }); }
function practiceBlock(container, { text, sub, lang, label, onSeen, onResult, hardMode }) {
  const rec = Recorder.supported() ? (S.rec = S.rec || new Recorder()) : null;
  let rate = 1, recorded = false;
  container.innerHTML = `
    <div class="${lang === 'zh' ? '' : 'shadow-line'}" style="${lang === 'zh' ? 'font-family:var(--hanzi);font-size:34px;line-height:1.3' : ''}">${esc(text)}</div>
    ${sub || ''}
    <div class="speed" role="group" aria-label="Velocidade">${[[1, 'Normal'], [0.75, 'Devagar'], [0.55, 'Bem devagar']].map(([r, l]) => `<button class="chip" data-r="${r}" aria-pressed="${r === 1}">${l}</button>`).join('')}</div>
    <div class="audio-row" style="margin:24px 0 8px">
      <div class="audio-item"><button class="round" id="p-say" aria-label="Ouvir">${ICON.play}</button><div class="round-label">Ouvir</div></div>
      ${rec ? `<div class="audio-item"><button class="round rec" id="p-rec" aria-label="Gravar">${ICON.mic}</button><div class="round-label" id="p-rec-l">Gravar</div></div>
      <div class="audio-item"><button class="round" id="p-both" aria-label="Comparar" disabled style="opacity:.35">${ICON.both}</button><div class="round-label">Comparar</div></div>` : ''}
    </div>
    <div id="p-fb" class="fb" aria-live="polite" hidden></div>
    <p class="muted small" id="p-hint" style="text-align:center">${rec ? 'Ouça, grave e o app diz se a sua pronúncia está certa.' : 'Ouça e repita em voz alta, junto com o áudio.'}</p>`;
  $$('[data-r]', container).forEach(b => b.onclick = () => { rate = +b.dataset.r; $$('[data-r]', container).forEach(x => x.setAttribute('aria-pressed', x === b)); stopSpeaking(); $$('.playing').forEach(x => setPlay(x, false)); sayBtn($('#p-say', container), text, lang, rate); });
  $('#p-say', container).onclick = e => sayBtn(e.currentTarget, text, lang, rate);
  if (rec) {
    let live = false;
    $('#p-rec', container).onclick = async () => {
      const btn = $('#p-rec', container);
      if (!live) {
        try { await rec.start(); } catch { return toast('Permita o microfone para gravar.'); }
        live = true; btn.classList.add('live'); btn.innerHTML = ICON.stop; $('#p-rec-l', container).textContent = 'Parar';
      } else {
        await rec.stop();
        live = false; recorded = true; btn.classList.remove('live'); btn.innerHTML = ICON.mic; $('#p-rec-l', container).textContent = 'Gravar de novo';
        const both = $('#p-both', container); both.disabled = false; both.style.opacity = 1;
        if (rec.blob) evaluate(); else await rec.play();
      }
    };
    const fb = $('#p-fb', container);
    const evaluate = async () => {
      fb.hidden = false; fb.className = 'fb wait'; fb.innerHTML = '<b>Ouvindo a sua gravação...</b>';
      try {
        const r = await checkPron(rec.blob, text, lang, p => { fb.innerHTML = `<b>Baixando a IA de correção: ${Math.round(100 * p.loaded / p.total)}%</b><p class="small">Só na primeira vez. Depois a correção é rápida e funciona sem gastar o Gemini.</p>`; });
        if (r.silent) { fb.className = 'fb bad'; fb.innerHTML = `<b>Não ouvi a sua voz</b><p class="small">${esc(r.tips[0])}</p>${r.diag ? `<p class="diag">${esc(r.diag)}</p>` : ''}`; return; }
        tally(r.ok);
        let saved = [];
        if (hardMode) hitHard(text, lang, r.ok);
        else if (!r.ok && r.missed && r.missed.length) saved = addHard(lang === 'zh' ? [...new Set(r.missed.map(ch => zhWordFor(ch, text)))] : r.missed, lang, 'pronúncia', text);
        if (onResult) onResult(r);
        trackAcc(r.ok);
        fb.className = 'fb ' + (r.ok ? 'good' : 'bad');
        setTimeout(() => $$('[data-osnd]', fb).forEach(b => b.onclick = () => openSound(b.dataset.osnd)), 0);
        fb.innerHTML = `<div class="fb-head"><b>${r.ok ? 'Correto!' : 'Ainda não. Grave de novo'}</b><span class="fb-score">${r.score}/100</span></div>
          ${r.heard ? `<p class="fb-heard">Eu ouvi: <span${lang === 'zh' ? ' style="font-family:var(--hanzi)"' : ''}>${esc(r.heard)}</span></p>` : ''}
          ${r.tips.length ? `<ul>${r.tips.map(t => `<li>${esc(t)}</li>`).join('')}</ul>` : ''}
          ${saved.length ? `<p class="fb-save">Guardei para treinar depois: <b${lang === 'zh' ? ' style="font-family:var(--hanzi)"' : ''}>${esc(saved.join(', '))}</b></p>` : ''}
          ${soundBtns(r, lang)}
          <p class="fb-by">${r.note ? esc(r.note) : 'Corrigido ' + (r.by === 'Groq' ? 'pelo Groq' : r.by === 'Gemini' ? 'pelo Gemini' : 'no aparelho')}</p>`;
      } catch (err) {
        fb.className = 'fb bad'; fb.innerHTML = `<b>Não deu para corrigir agora.</b><p class="small">${esc(err.message || 'Tente de novo.')} Grave de novo, ou use o Comparar para ouvir a sua voz e a certa.</p>`;
      }
    };
    $('#p-both', container).onclick = async e => {
      const b = e.currentTarget;
      if (b.classList.contains('playing')) { stopSpeaking(); setPlay(b, false); return; }
      $$('.playing').forEach(x => setPlay(x, false));
      b.dataset.label = 'Comparar'; setPlay(b, true);
      await speak(text, lang, rate);
      if (b.classList.contains('playing')) await rec.play();
      setPlay(b, false);
    };
  }
  sayBtn($('#p-say', container), text, lang, rate);
  onSeen && onSeen();
  return { recorded: () => recorded };
}

function stepShadow(body, step) {
  document.getElementById('session').dataset.lang = 'en';
  prefetchAudio(step.phrases.map(p => [p[0], 'en']));
  let k = 0;
  const show = () => {
    if (k >= step.phrases.length) return next();
    const [en, pt] = step.phrases[k];
    body.innerHTML = `<div class="s-kicker">Shadowing: ${k + 1} de ${step.phrases.length}</div><div id="pb"></div><div class="s-actions"><button class="btn lang" id="nx">${k + 1 < step.phrases.length ? 'Próxima frase' : 'Concluir'}</button></div>`;
    practiceBlock($('#pb'), { text: en, lang: 'en', sub: pt ? `<p class="shadow-pt">${esc(pt)}</p>` : '' });
    $('#nx').onclick = () => { markSeen('shadowSeen', en); update(s => { s.shadowDone++; }); k++; show(); };
  };
  show();
}

function stepPhrases(body, step) {
  document.getElementById('session').dataset.lang = 'zh';
  prefetchAudio(step.phrases.map(p => [p[0], 'zh']));
  let k = 0;
  const show = () => {
    if (k >= step.phrases.length) return next();
    const [hz, py, pt] = step.phrases[k];
    body.innerHTML = `<div class="s-kicker">Frases: ${k + 1} de ${step.phrases.length}</div><div id="pb"></div><div class="s-actions"><button class="btn lang" id="nx">${k + 1 < step.phrases.length ? 'Próxima frase' : 'Concluir'}</button></div>`;
    practiceBlock($('#pb'), { text: hz, lang: 'zh', sub: `<div style="font-family:var(--pinyin);color:var(--lang);font-size:20px;margin-top:8px">${esc(py)}</div><p class="shadow-pt">${esc(pt)}</p>` });
    $('#nx').onclick = () => { markSeen('zhPhraseSeen', hz); k++; show(); };
  };
  show();
}

// Primeiro só a palavra. Quando acertar, aparece a frase inteira para treinar.
function stepHard(body, step) {
  const items = step.items; let k = 0;
  const pySub = async (el, text, lang, pt) => {
    if (lang !== 'zh') { if (pt) el.innerHTML = `<p class="shadow-pt">${esc(pt)}</p>`; return; }
    const d = ZH_DICT[text];
    const py = d ? d[0] : await pinyinText(text).catch(() => '');
    el.innerHTML = `${py ? `<div style="font-family:var(--pinyin);color:var(--lang);font-size:20px;margin-top:8px">${esc(py)}</div>` : ''}${(d && d[1]) || pt ? `<p class="shadow-pt">${esc((d && d[1]) || pt)}</p>` : ''}`;
  };
  const show = () => {
    if (k >= items.length) return next();
    const h = items[k], lang = h.lang, phrase = isPhrase(h);
    document.getElementById('session').dataset.lang = lang;
    body.innerHTML = `<div class="s-kicker">${phrase ? 'Frase para dizer inteira' : 'Palavra difícil'}: ${k + 1} de ${items.length}</div><div id="pb"></div>
      <div class="ctx" id="ctx" hidden><b class="small" id="ctxh">Acertou a palavra! Agora a frase inteira:</b><p id="ctxt"${lang === 'zh' ? ' style="font-family:var(--hanzi)"' : ''}></p><button class="btn lang small-btn" id="ctxd" style="width:100%">Treinar a frase inteira</button></div>
      <p class="muted small" style="text-align:center" id="hmsg">${phrase ? 'Diga a frase inteira.' : 'Primeiro só esta palavra. Quando acertar, a frase inteira aparece.'} Sai da lista quando você acertar em 2 dias diferentes.</p>
      <div class="s-actions"><button class="btn ${phrase ? 'lang' : 'soft'}" id="nx">${k + 1 < items.length ? 'Próxima' : 'Concluir'}</button><button class="btn ghost" id="hdunno">Não sei / não consegui</button></div>`;
    const subId = 'hs' + Date.now();
    practiceBlock($('#pb'), { text: h.t, lang, hardMode: true, sub: `<div id="${subId}"></div>`,
      onResult: r => {
        if (!r.ok || phrase || !h.ctx || h.ctx === h.t) { if (r.ok) $('#nx').className = 'btn lang'; return; }
        const i = h.ctx.toLowerCase().indexOf(h.t.toLowerCase());
        $('#ctxt').innerHTML = i < 0 ? esc(h.ctx) : esc(h.ctx.slice(0, i)) + '<mark>' + esc(h.ctx.slice(i, i + h.t.length)) + '</mark>' + esc(h.ctx.slice(i + h.t.length));
        $('#ctx').hidden = false; $('#hmsg').hidden = true;
        $('#ctxd').onclick = () => {
          $('#ctx').hidden = true;
          $('.s-kicker', body).textContent = 'Agora a frase inteira';
          practiceBlock($('#pb'), { text: h.ctx, lang, sub: `<div id="${subId}f"></div>`, onResult: rr => { if (rr.ok) $('#nx').className = 'btn lang'; } });
          pySub($('#' + subId + 'f'), h.ctx, lang, '');
        };
      } });
    pySub($('#' + subId), h.t, lang, '');
    $('#nx').onclick = () => { k++; show(); };
    // não conseguiu: conta como erro, volta no fim desta rodada (uma vez) e continua na lista
    $('#hdunno').onclick = () => {
      hitHard(h.t, h.lang, false);
      if (!h._again) { items.push({ ...h, _again: true }); toast('Ela volta no fim desta rodada e continua na sua lista.'); }
      else toast('Fica na sua lista para amanhã.');
      k++; show();
    };
  };
  show();
}

// ---------------------------------------------------------------- dia corrido, monólogo, treino de frases
function lightItems(lang) {
  if (lang === 'zh') return [...pickLeastSeen([...(load().zhMine || []), ...ZH_PHRASES], 'zhPhraseSeen', 3), ...pickLeastSeen(FILLERS_ZH, 'fillerSeen', 2)].map(p => ({ text: p[0], py: p[1], pt: p[2] }));
  return [...pickLeastSeen(shadowPool(), 'shadowSeen', 3), ...pickLeastSeen(FILLERS_EN, 'fillerSeen', 2)].map(p => ({ text: p[0], pt: p[1] || '' }));
}
// Dia corrido (Luca e Kató Lomb): em vez de pular o dia, só ouvir. Conta para a sequência.
function stepListen(body, step) {
  const lang = step.lang; document.getElementById('session').dataset.lang = lang;
  prefetchAudio(step.items.map(x => [x.text, lang]));
  body.innerHTML = `<div class="s-kicker">Dia corrido</div><h2 class="one-line">Só ouvir hoje</h2>
    <p class="muted" style="margin:8px 0 16px">Ouça as frases. Se der, repita baixinho junto. Já conta para a sua sequência.</p>
    <button class="btn lang" id="lall">${ICON.play} Ouvir tudo</button>
    <div class="list" style="margin-top:16px">${step.items.map((x, i) => `<button class="row" data-l="${i}"><span class="grow"><span class="title"${lang === 'zh' ? ' style="font-family:var(--hanzi);font-size:20px;font-weight:500"' : ''}>${esc(x.text)}</span>${x.py ? `<div class="py">${esc(x.py)}</div>` : ''}<div class="sub">${esc(x.pt)}</div></span><span class="pi" style="color:var(--lang);width:22px">${ICON.play}</span></button>`).join('')}</div>
    <div class="s-actions"><button class="btn soft" id="nx">Concluir</button></div>`;
  let playing = false;
  $$('[data-l]', body).forEach(b => b.onclick = () => sayBtn(b, step.items[+b.dataset.l].text, lang, lang === 'zh' ? 0.85 : 1));
  $('#lall').onclick = async () => {
    if (playing) { playing = false; stopSpeaking(); return; }
    playing = true;
    for (let r = 0; r < 2 && playing; r++) for (let i = 0; i < step.items.length && playing; i++) {
      $$('[data-l]', body).forEach(x => x.classList.toggle('now', +x.dataset.l === i));
      await speak(step.items[i].text, lang, lang === 'zh' ? 0.85 : 1);
      await new Promise(res => setTimeout(res, 900));
    }
    playing = false; $$('[data-l].now', body).forEach(x => x.classList.remove('now'));
  };
  $('#nx').onclick = () => { playing = false; stopSpeaking(); step.items.forEach(x => markSeen(lang === 'zh' ? (ZH_PHRASES.some(p => p[0] === x.text) ? 'zhPhraseSeen' : 'fillerSeen') : (FILLERS_EN.some(p => p[0] === x.text) ? 'fillerSeen' : 'shadowSeen'), x.text)); next(); };
}


// ---------- áudios baixados sozinhos ao abrir o app ----------
// Primeiro o que vai ser usado hoje, depois todo o resto. Roda em segundo plano, um por vez.
function todayAudioItems() {
  const s = load(), z = s.zhNext;
  const items = [
    ...HSK1.slice(z, z + MIN_ZH_PER_DAY + 2).map(w => [w[0], 'zh']),
    ...hardDue(langOfDay()).map(h => [h.t, h.lang]),
    ...['en', 'zh'].flatMap(l => sentencePool(l).slice(0, 12).flatMap(x => [[x.text, l], ...x.tokens.map(t => [t, l])])),
    ...pickLeastSeen(shadowPool(), 'shadowSeen', 4).map(p => [p[0], 'en']),
    ...pickLeastSeen([...(s.zhMine || []), ...ZH_PHRASES], 'zhPhraseSeen', 4).map(p => [p[0], 'zh']),
    ...s.enWords.slice(0, 10).flatMap(w => [[w.word, 'en'], ...(w.example ? [[w.example, 'en']] : [])]),
    ...HSK1.slice(Math.max(0, z - 15), z).map(w => [w[0], 'zh']),
  ];
  return items.filter(([t]) => t).filter((x, i, a) => a.findIndex(y => y[0] === x[0] && y[1] === x[1]) === i);
}
function audioItemsAll() { return [...todayAudioItems(), ...allAudioItems()].filter((x, i, a) => a.findIndex(y => y[0] === x[0] && y[1] === x[1]) === i); }
const autoDl = { running: false, done: 0, total: 0, missing: 0, manual: false };
async function autoDownload() {
  if (autoDl.running || !navigator.onLine) return;
  const all = audioItemsAll();
  autoDl.running = true; autoDl.total = all.length; autoDl.done = 0; autoDl.missing = 0;
  for (const [text, lang] of all) {
    if (await core.hasAudio(text, lang)) { autoDl.done++; continue; }
    // espera enquanto ela grava ou está ouvindo algo, para não disputar o aparelho
    while (core.recActive || document.hidden || autoDl.manual) await new Promise(r => setTimeout(r, 1500));
    if (lang === 'zh' && (!geminiKey() || core.ttsBlocked())) { autoDl.missing++; continue; }
    if (lang === 'en' && !geminiKey() && localStorage.getItem('traco.localvoice') === 'off') { autoDl.missing++; continue; }
    const r = await core.geminiAudio(text, lang).catch(() => null);
    if (r) autoDl.done++; else autoDl.missing++;
    updateAudioBadge();
    await new Promise(r => setTimeout(r, 200));
  }
  autoDl.running = false; updateAudioBadge();
}
function audioBadgeHtml() {
  if (!autoDl.total) return '';
  const pct = Math.round(100 * autoDl.done / autoDl.total);
  if (autoDl.done >= autoDl.total) return '';
  return `<div class="audio-badge" id="abadge"><span>${autoDl.running ? 'Baixando áudios' : 'Áudios no iPhone'}: <b>${autoDl.done} de ${autoDl.total}</b></span><i style="width:${pct}%"></i>${!autoDl.running && autoDl.missing ? `<span class="muted small">A cota grátis de voz de hoje acabou. O resto baixa amanhã.</span>` : ''}</div>`;
}
let badgeT = 0;
function updateAudioBadge() { if (Date.now() - badgeT < 1500 && autoDl.running) return; badgeT = Date.now(); const b = document.getElementById('abadge'); if (b) b.outerHTML = audioBadgeHtml() || '<div id="abadge"></div>'; }

// ================================================================ como a boca faz (sons do mandarim)
function soundDetail(snd) {
  return `<div class="snd-head"><span class="snd-big">${esc(snd.title)}</span><span class="muted small one-line">${esc(snd.group)}</span></div>
    ${mouthSvg(snd.fig, { label: 'Boca fazendo o som ' + snd.title })}
    <ol class="snd-steps">${snd.steps.map(x => `<li>${esc(x)}</li>`).join('')}</ol>
    <div class="snd-box"><b>Em português</b><p>${esc(snd.br)}</p></div>
    <div class="snd-box warn"><b>Erro comum</b><p>${esc(snd.err)}</p></div>
    <h3 class="snd-ex-title">1. Ouvir a diferença</h3>
    <p class="muted small">Primeiro o ouvido: se você ouve a diferença, a boca aprende mais rápido.</p>
    <div id="spair" class="snd-pair"><button class="btn soft" id="spgo">Começar: ${esc(snd.pair[0][0])} ou ${esc(snd.pair[1][0])}?</button></div>
    <h3 class="snd-ex-title">2. Do português até o som</h3>
    <p class="muted small">Faça cada passo algumas vezes, devagar, antes de ir para o próximo.</p>
    <ol class="snd-bridge">${snd.bridge.map((x, i) => `<li><span>${esc(x)}</span><button class="snd-ok" data-bok="${i}" aria-pressed="false">Consegui</button></li>`).join('')}</ol>
    <div class="snd-mirror"><button class="btn soft" id="smir">Espelho: ver meus lábios</button><div id="smirv" hidden><video id="smv" playsinline muted autoplay></video>${mouthSvg(snd.fig)}</div></div>
    <h3 class="snd-ex-title">3. Ouça e repita</h3>
    ${snd.ex.map((e, i) => `<div class="snd-ex"><button class="round small" data-sx="${i}" aria-label="Ouvir ${esc(e[0])}">${ICON.play}</button><span class="grow"><b style="font-family:var(--hanzi);font-size:1.3rem">${esc(e[0])}</b> <span class="py">${esc(e[1])}</span><div class="sub">${esc(e[2])}</div></span></div><div id="sr${i}" class="snd-rec"></div>`).join('')}`;
}
function pairQuiz(holder, snd) {
  const [a, b] = snd.pair; let k = 0, right = 0; const total = 6;
  prefetchAudio([[a[0], 'zh'], [b[0], 'zh']]);
  const round = () => {
    if (k >= total) {
      holder.innerHTML = `<div class="fb ${right >= 5 ? 'good' : 'bad'}"><b>Você acertou ${right} de ${total}</b><p class="small">${right >= 5 ? 'Seu ouvido já separa os dois. Agora vá para a boca, no passo 2.' : 'Normal no começo. Repita o treino de ouvido mais umas vezes: ouvir vem antes de falar.'}</p><button class="btn soft small-btn" id="spgo" style="margin-top:8px;width:100%">Treinar o ouvido de novo</button></div>`;
      $('#spgo', holder).onclick = () => { k = 0; right = 0; round(); };
      update(s => { s.soundEar = s.soundEar || {}; s.soundEar[snd.id] = right; });
      return;
    }
    const pick = Math.random() < 0.5 ? a : b;
    holder.innerHTML = `<p class="small" style="margin-bottom:8px">${k + 1} de ${total}: ouça e escolha.</p><div class="audio-row" style="margin-bottom:8px"><button class="round" id="spplay" aria-label="Ouvir">${ICON.play}</button><button class="btn ghost small-btn" id="spslow">Devagar</button></div>
      <div class="quiz">${[a, b].map((x, i) => `<button class="q-o" data-po="${i}"><span style="font-family:var(--hanzi);font-size:1.3rem">${esc(x[0])}</span> <span class="py">${esc(x[1])}</span></button>`).join('')}</div>`;
    const play = (rate) => sayBtn($('#spplay', holder), pick[0], 'zh', rate);
    $('#spplay', holder).onclick = () => play(0.9); $('#spslow', holder).onclick = () => play(0.6);
    play(0.9);
    $$('[data-po]', holder).forEach(o => o.onclick = () => {
      const ok = [a, b][+o.dataset.po] === pick; if (ok) right++;
      o.classList.add(ok ? 'right' : 'wrong'); if (!ok) $(`[data-po="${[a, b].indexOf(pick)}"]`, holder).classList.add('right');
      $$('[data-po]', holder).forEach(x => x.disabled = true); setTimeout(() => { k++; round(); }, 1100);
    });
  };
  round();
}
function wireSound(box, snd) {
  $('#spgo', box).onclick = () => pairQuiz($('#spair', box), snd);
  $$('[data-bok]', box).forEach(b => b.onclick = () => { const on = b.getAttribute('aria-pressed') !== 'true'; b.setAttribute('aria-pressed', on); b.textContent = on ? 'Consegui ✓' : 'Consegui'; });
  let stream = null;
  $('#smir', box).onclick = async () => {
    const v = $('#smirv', box);
    if (stream) { stream.getTracks().forEach(t => t.stop()); stream = null; v.hidden = true; $('#smir', box).textContent = 'Espelho: ver meus lábios'; return; }
    try { stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' }, audio: false }); $('#smv', box).srcObject = stream; v.hidden = false; $('#smir', box).textContent = 'Fechar o espelho'; }
    catch { toast('Permita a câmera para usar o espelho.'); }
  };
  box._stopMirror = () => { if (stream) stream.getTracks().forEach(t => t.stop()); };
  snd.ex.forEach((e, i) => {
    const b = $(`[data-sx="${i}"]`, box); b.onclick = () => sayBtn(b, e[0], 'zh', 0.8);
    recScore($(`#sr${i}`, box), { label: 'Gravar ' + e[0], target: e[0], lang: 'zh', onScore: (r, fb) => {
      fb.innerHTML = `<div class="fb ${r.ok ? 'good' : 'bad'}"><div class="fb-head"><b>${r.ok ? 'Certo!' : 'Ainda não'}</b><span class="fb-score">${r.score}/100</span></div>${r.heard ? `<p class="fb-heard">Eu ouvi: ${esc(r.heard)}</p>` : ''}${r.tips.length ? `<ul>${r.tips.map(t => `<li>${esc(t)}</li>`).join('')}</ul>` : ''}</div>`;
      update(s => { s.soundPractice = s.soundPractice || {}; const x = s.soundPractice[snd.id] || { n: 0, ok: 0 }; x.n++; if (r.ok) x.ok++; s.soundPractice[snd.id] = x; });
    } });
  });
  prefetchAudio(snd.ex.map(e => [e[0], 'zh']));
}
// folha por cima de tudo (funciona até no meio de um treino)
function openSound(id) {
  const snd = soundById(id); if (!snd) return;
  const el = document.createElement('div'); el.className = 'soundsheet';
  el.innerHTML = `<div class="soundsheet-in"><div class="snd-top"><b class="one-line">Como a boca faz</b><button class="close-x" aria-label="Fechar">×</button></div><div class="snd-body">${soundDetail(snd)}</div></div>`;
  document.body.appendChild(el);
  const close = () => { stopSpeaking(); if (el._stopMirror) el._stopMirror(); el.remove(); };
  $('.close-x', el).onclick = close;
  el.addEventListener('click', e => { if (e.target === el) close(); });
  wireSound(el, snd);
}
function soundBtns(r, lang) {
  if (lang !== 'zh' || r.ok || !r.bases || !r.bases.length) return '';
  const ids = [...new Set(r.bases.flatMap(soundsOf))].filter(id => id !== 'asp').slice(0, 2);
  if (!ids.length) return '';
  return `<div class="snd-fb">${ids.map(id => `<button class="btn soft small-btn" data-osnd="${id}">Como a boca faz: ${esc(soundById(id).title)}</button>`).join('')}</div>`;
}
function zhSoundsTab(sub) {
  const prac = load().soundPractice || {};
  const groups = [...new Set(ZH_SOUNDS.map(x => x.group))];
  sub.innerHTML = `<button class="btn lang" id="sonsgo" style="margin-bottom:8px">Treinar um som difícil: ${esc(soundById(nextSoundId()).title)}</button>
    <p class="muted small" style="margin-bottom:16px">Sons que não existem no português: a posição da língua passo a passo, ouvir a diferença e falar com correção. Ou toque num som abaixo.</p>
    ${groups.map(g => `<h2 class="section-title">${esc(g)}</h2><div class="snd-grid">${ZH_SOUNDS.filter(x => x.group === g).map(x => `<button class="snd-card" data-snd="${x.id}">${mouthSvg(x.fig)}<b>${esc(x.title)}</b>${prac[x.id] ? `<span class="muted small">${prac[x.id].ok} de ${prac[x.id].n} certos</span>` : '<span class="muted small">ainda não treinou</span>'}</button>`).join('')}</div>`).join('')}`;
  $$('[data-snd]', sub).forEach(b => b.onclick = () => openSound(b.dataset.snd));
  $('#sonsgo', sub).onclick = () => startSession('sons');
}
// ================================================================ imersão em fases (como uma criança: primeiro o app, depois vídeos curtos)
const PHASES = [
  { n: 1, days: 0, name: 'Só o app', what: 'Palavras, frases e leituras do seu nível, todo dia.' },
  { n: 2, days: 25, name: 'Vídeos curtos para iniciantes', what: 'Um vídeo curto por dia (vlog ou podcast em vídeo) para iniciantes, com mini quiz.' },
  { n: 3, days: 60, name: 'Vídeos um pouco maiores', what: 'Vlogs e podcasts de 10 a 15 minutos, ainda feitos para quem aprende.' },
  { n: 4, days: 120, name: 'Conteúdo de nativo, devagar', what: 'Vídeos curtos de nativos, sobre o dia a dia, com legenda.' },
];
function immersion() {
  const s = load(); const im = s.immersion || { unlocked: {}, videos: [] };
  const st = streak();
  let changed = false;
  for (const ph of PHASES) if (ph.days && st >= ph.days && !im.unlocked[ph.n]) { im.unlocked[ph.n] = new Date().toISOString(); changed = true; }
  if (changed) update(x => { x.immersion = im; });
  const phase = Math.max(1, ...Object.keys(im.unlocked).map(Number));
  const nextPh = PHASES.find(p => p.n === phase + 1);
  return { im, phase, cur: PHASES[phase - 1], nextPh, toNext: nextPh ? Math.max(0, nextPh.days - st) : 0, st };
}
function levelLine(lang) {
  const s = load();
  if (lang === 'zh') return `absolute beginner in Mandarin, knows about ${s.zhNext} HSK 1 words`;
  return `English learner at CEFR ${s.enLevel || 'A1'} level`;
}
// canais feitos para quem aprende (fala devagar, com legenda) — preferidos na busca
const GOOD_CHANNELS = {
  zh: ['Lala Chinese', 'Into Chinese', 'Chinese Mandarin with Nicole', 'A Cup of Chinese', 'Shuoshuo Chinese', 'Better in Chinese', 'Tina Chinese Class', 'Mandarin Click', 'Mandarin Learning Hub', 'Everyday Chinese', 'Chinese Podcast for Learning'],
  en: ['BBC Learning English', 'Easy English', 'English with Lucy', 'Speak English with Vanessa', 'Learn English with TV Series'],
};
// regra dos 70 a 80%: se ela marcou que entendeu pouco nos últimos vídeos, busca mais fácil; se entendeu quase tudo, um pouco mais difícil
function videoEase(lang) {
  const r = (load().immersion?.videos || []).filter(v => v.lang === lang && v.got).slice(0, 2).map(v => v.got);
  return r.length && r.every(x => x === 'pouco') ? -1 : r.length && r.every(x => x === 'tudo') ? 1 : 0;
}
async function findVideos(lang, phase) {
  const ease = videoEase(lang);
  phase = Math.max(2, Math.min(4, phase + ease));
  const kind = phase === 2 ? 'very short (under 8 minutes) vlogs or video podcasts made FOR beginners, slow and clear speech, ideally with subtitles (comprehensible input)'
    : phase === 3 ? 'vlogs or video podcasts of 8 to 15 minutes made for learners, slow speech, with subtitles'
    : 'short real vlogs by native speakers about daily life, under 10 minutes, with subtitles';
  const seen = new Set((load().immersion?.videos || []).map(v => ytId(v.url)));
  const j = await geminiSearchJson(`Search YouTube and find 6 real, currently available YouTube videos in ${lang === 'zh' ? 'Mandarin Chinese' : 'British English'} for a ${levelLine(lang)}. Type: ${kind}. She should understand about 70 to 80% of it: not too hard (she quits), not too easy (she does not grow)${ease < 0 ? '; her last videos were too hard, so pick EASIER and slower ones' : ease > 0 ? '; her last videos were too easy, so pick a little harder' : ''}. Prefer these channels made for learners: ${GOOD_CHANNELS[lang].join(', ')}. Do not invent links: only videos you found in the search results.
Return ONLY JSON: {"videos": [{"title": "video title", "channel": "channel name", "url": "https://www.youtube.com/watch?v=...", "minutes": 5, "why": "uma frase em português: por que serve para o nível dela"}]}`);
  const out = [];
  for (const v of (j.videos || [])) { const id = ytId(v.url); if (!id || seen.has(id)) continue; if (await ytExists(id)) out.push({ ...v, url: `https://www.youtube.com/watch?v=${id}` }); if (out.length >= 3) break; }
  return out;
}
const YT_SEARCH = {
  zh: ['mandarin comprehensible input beginner', 'chinese vlog for beginners slow', 'learn chinese through stories beginner'],
  en: ['british english vlog for learners', 'BBC Learning English 6 minute english', 'easy english street interviews london'],
};
function viewVideo(main) {
  const lang = location.hash.includes('zh') ? 'zh' : location.hash.includes('en') ? 'en' : langOfDay();
  const { phase, cur, nextPh, toNext, st, im } = immersion();
  const today = (im.videos || []).find(v => v.date.slice(0, 10) === dayKey() && v.lang === lang);
  main.innerHTML = `<div class="screen-head"><h1 class="one-line">Vídeo do dia</h1><p>${lang === 'zh' ? 'Mandarim' : 'Inglês'} · fase ${phase}: ${esc(cur.name)}</p></div>
    <div class="chips" style="margin-bottom:16px"><a class="chip" aria-pressed="${lang === 'en'}" href="#/video-en">Inglês</a><a class="chip" aria-pressed="${lang === 'zh'}" href="#/video-zh">Mandarim</a></div>
    <div id="vbox">${phase < 2 ? `<div class="list" style="padding:16px"><b>Ainda não liberou</b><p class="muted small" style="margin-top:8px">Os vídeos liberam com 25 dias seguidos de treino. Você está com ${st}. Até lá, o app prepara você com as palavras que vão aparecer nos vídeos.</p></div>` : today ? videoCard(today, lang) : `<div class="list" style="padding:16px"><p class="muted small">Procurando vídeos do seu nível no YouTube...</p></div>`}</div>`;
  if (phase < 2 || today) return wireVideo(main, today, lang);
  findVideos(lang, phase).then(vs => {
    if (!vs.length) throw new Error('nenhum vídeo confirmado');
    const v = { ...vs[0], alts: vs.slice(1), date: new Date().toISOString(), lang, phase };
    update(x => { x.immersion = x.immersion || { unlocked: {}, videos: [] }; x.immersion.videos = [v, ...x.immersion.videos].slice(0, 200); });
    $('#vbox', main).innerHTML = videoCard(v, lang); wireVideo(main, v, lang);
  }).catch(e => {
    $('#vbox', main).innerHTML = `<div class="list" style="padding:16px"><b>Não achei um vídeo confirmado agora</b><p class="muted small" style="margin:8px 0 16px">${esc(e.message)}. Abra uma destas buscas, escolha um vídeo curto e cole o link aqui para receber o quiz.</p>
      ${[...YT_SEARCH[lang], ...GOOD_CHANNELS[lang].slice(0, 4)].map(q => `<a class="btn soft" style="margin-bottom:8px" target="_blank" rel="noopener" href="https://www.youtube.com/results?search_query=${encodeURIComponent(q)}">${esc(q)}</a>`).join('')}
      <div class="field" style="margin-top:8px"><label for="vurl">Link do vídeo que você assistiu</label><input id="vurl" inputmode="url" autocomplete="off" placeholder="https://youtu.be/..."></div><button class="btn lang" id="vpaste">Fazer o quiz</button></div>`;
    $('#vpaste', main).onclick = () => { const u = $('#vurl', main).value.trim(); if (!ytId(u)) return toast('Cole um link do YouTube'); const v = { title: 'Vídeo que você escolheu', channel: '', url: `https://www.youtube.com/watch?v=${ytId(u)}`, date: new Date().toISOString(), lang, phase };
      update(x => { x.immersion = x.immersion || { unlocked: {}, videos: [] }; x.immersion.videos = [v, ...x.immersion.videos]; }); videoQuiz(main, v, lang); };
  });
}
function videoCard(v, lang) {
  const id = ytId(v.url);
  return `<div class="list" style="padding:16px">
    <a href="${esc(v.url)}" target="_blank" rel="noopener" style="display:block"><img src="https://i.ytimg.com/vi/${id}/mqdefault.jpg" alt="" style="width:100%;border-radius:14px;aspect-ratio:16/9;object-fit:cover"></a>
    <h3 style="margin:16px 0 4px;line-height:1.3">${esc(v.title)}</h3><p class="muted small">${esc(v.channel || '')}${v.minutes ? ` · ${esc(v.minutes)} min` : ''}</p>
    ${v.why ? `<p class="small" style="margin-top:8px">${esc(v.why)}</p>` : ''}
    <a class="btn lang" style="margin-top:16px" target="_blank" rel="noopener" href="${esc(v.url)}">Assistir no YouTube</a>
    ${v.score != null ? `<p style="margin-top:16px"><b>Quiz feito: ${v.score} de ${v.total}</b> ✓</p>` : `<button class="btn soft" id="vdone" style="margin-top:8px">Assisti, fazer o quiz</button>`}
    ${v.alts && v.alts.length && v.score == null ? `<button class="link-btn" id="valt" style="margin-top:8px">Não gostei, quero outro</button>` : ''}
    <p class="muted small" style="margin-top:16px">Dica: assista com legenda em ${lang === 'zh' ? 'chinês' : 'inglês'}. Se for rápido demais, use a velocidade 0,75 do YouTube.</p></div>`;
}
function wireVideo(main, v, lang) {
  const d = $('#vdone', main); if (d) d.onclick = () => videoQuiz(main, v, lang);
  const a = $('#valt', main); if (a) a.onclick = () => { const nv = { ...v.alts[0], alts: v.alts.slice(1), date: v.date, lang, phase: v.phase };
    update(x => { const i = x.immersion.videos.findIndex(y => y.url === v.url); if (i >= 0) x.immersion.videos[i] = nv; }); $('#vbox', main).innerHTML = videoCard(nv, lang); wireVideo(main, nv, lang); };
}
async function videoQuiz(main, v, lang) {
  const box = $('#vbox', main);
  box.innerHTML = `<div class="list" style="padding:16px"><b>Preparando o quiz do vídeo...</b><p class="muted small" style="margin-top:8px">O Gemini está assistindo o vídeo. Pode levar até um minuto.</p></div>`;
  let q;
  try {
    q = await geminiVideoJson(v.url, `${myName()} (${levelLine(lang)}) just watched this video. Make a mini quiz in PORTUGUESE to check she understood the main points (not tiny details). 4 multiple-choice questions, 3 options each. Also pick 3 useful words or short phrases from the video at her level.
Return ONLY JSON: {"title": "the real video title", "questions": [["pergunta", ["opção", "opção", "opção"], index_correct]], "words": [{"word": "${lang === 'zh' ? 'hanzi' : 'word'}", ${lang === 'zh' ? '"py": "pinyin", ' : ''}"pt": "significado"}]}`);
  } catch (e) {
    box.innerHTML = `<div class="list" style="padding:16px"><b>Não consegui fazer o quiz deste vídeo</b><p class="muted small" style="margin:8px 0 16px">${esc(e.message)}</p><button class="btn lang" id="vretry">Tentar de novo</button></div>`;
    $('#vretry', main).onclick = () => videoQuiz(main, v, lang); return;
  }
  const qs = (q.questions || []).filter(x => Array.isArray(x) && Array.isArray(x[1])).slice(0, 4);
  let k = 0, right = 0;
  const show = () => {
    if (k >= qs.length) {
      update(x => { const it = x.immersion.videos.find(y => y.url === v.url); if (it) { it.score = right; it.total = qs.length; if (q.title) it.title = q.title; } });
      box.innerHTML = `<div class="list" style="padding:16px"><h3 class="one-line">Você acertou ${right} de ${qs.length}</h3><p class="small" style="margin:8px 0 16px">${right >= 3 ? 'Ótimo! Você entendeu o vídeo.' : 'Normal no começo. Assista de novo amanhã com legenda e veja quanto mais você entende.'}</p>
        ${(q.words || []).length ? `<p class="muted small">Palavras do vídeo:</p>${q.words.map((w, i) => `<div class="row" style="padding:8px 0"><span class="grow"><b${lang === 'zh' ? ' style="font-family:var(--hanzi)"' : ''}>${esc(w.word)}</b> ${w.py ? `<span class="py small">${esc(w.py)}</span>` : ''}<div class="sub">${esc(w.pt)}</div></span><button class="btn soft small-btn" data-ws="${i}">Salvar</button></div>`).join('')}` : ''}
        <div class="active-l">
          <p class="small"><b>Quanto você entendeu?</b> O ideal é entre 70% e 80%. O próximo vídeo se ajusta.</p>
          <div class="chips" id="vgot"><button class="chip" data-got="pouco">Pouco</button><button class="chip" data-got="metade">Metade</button><button class="chip" data-got="quase">Quase tudo</button><button class="chip" data-got="tudo">Tudo, fácil</button></div>
          <p class="small" style="margin-top:16px"><b>Escuta ativa</b>: volte nas partes difíceis, anote as palavras novas e conte o que entendeu. O cérebro aprende com esforço.</p>
          <div class="field"><label for="vnew">Palavras novas que você ouviu (separe por vírgula)</label><input id="vnew" autocomplete="off" placeholder="${lang === 'zh' ? '例如：喜欢, 吃饭' : 'ex.: grocery, commute'}"></div>
          <div class="field"><label for="vsum">Conte em 2 ou 3 frases o que aconteceu (no idioma ou em português)</label><textarea id="vsum" rows="3"></textarea></div>
          <button class="btn lang" id="vcheck">Conferir o meu resumo</button><div id="vsumfb" aria-live="polite"></div>
        </div>
        <a class="btn ghost" href="#/hoje" style="margin-top:16px">Voltar para Hoje</a></div>`;
      $$('[data-got]', box).forEach(b => b.onclick = () => { $$('[data-got]', box).forEach(x => x.setAttribute('aria-pressed', x === b)); update(x => { const it = x.immersion.videos.find(y => y.url === v.url); if (it) it.got = b.dataset.got; }); toast(b.dataset.got === 'pouco' ? 'O próximo vídeo vem mais fácil.' : b.dataset.got === 'tudo' ? 'O próximo vem um pouco mais difícil.' : 'Nível certo. Continue assim.'); });
      $('#vcheck', box).onclick = async () => {
        const words = $('#vnew', box).value.split(/[,，、;\n]/).map(x => x.trim()).filter(Boolean).slice(0, 10), sum = $('#vsum', box).value.trim();
        if (!sum && !words.length) return toast('Escreva pelo menos uma palavra ou uma frase.');
        const fb = $('#vsumfb', box); fb.innerHTML = '<div class="fb wait"><b>O Gemini está conferindo com o vídeo...</b></div>';
        try {
          const r = await geminiVideoJson(v.url, `${myName()} (${levelLine(lang)}) watched this video. She wrote new words she heard: ${JSON.stringify(words)} and this summary: ${JSON.stringify(sum)}.
Check against the video. Answer in Brazilian PORTUGUESE, kind and short. Return ONLY JSON: {"summary_ok": "uma frase dizendo o que ela entendeu certo", "missed": "uma frase sobre a ideia principal que faltou (vazio se nada)", "words": [{"word": "palavra como no vídeo, corrigida", ${lang === 'zh' ? '"py": "pinyin", ' : ''}"pt": "significado", "heard": true}]}`, 60000);
          fb.innerHTML = `<div class="fb good"><b>${esc(r.summary_ok || 'Boa!')}</b>${r.missed ? `<p class="small">${esc(r.missed)}</p>` : ''}${(r.words || []).length ? `<p class="small" style="margin-top:8px">Palavras (salvas para treinar):</p><p${lang === 'zh' ? ' style="font-family:var(--hanzi)"' : ''}>${r.words.map(w => `<b>${esc(w.word)}</b>${w.py ? ` <span class="py small">${esc(w.py)}</span>` : ''} ${esc(w.pt || '')}`).join(' · ')}</p>` : ''}</div>`;
          (r.words || []).slice(0, 10).forEach(w => { if (!w.word) return; if (lang === 'en') saveEnWord(w.word, w.pt || ''); else update(x => { if (!(x.zhMine || []).some(m => m[0] === w.word)) x.zhMine = [[w.word, w.py || '', w.pt || ''], ...(x.zhMine || [])]; }); });
        } catch (e) { fb.innerHTML = `<div class="fb bad"><b>Não consegui conferir agora.</b><p class="small">${esc(e.message)}</p></div>`; }
      };
      $$('[data-ws]', box).forEach(b => b.onclick = () => { const w = q.words[+b.dataset.ws]; if (lang === 'en') saveEnWord(w.word, w.pt); else update(x => { x.zhMine = [[w.word, w.py || '', w.pt], ...(x.zhMine || [])]; }); b.textContent = 'Salvo ✓'; b.disabled = true; });
      return;
    }
    const [pq, opts, ans] = qs[k];
    box.innerHTML = `<div class="list" style="padding:16px"><p class="muted small">Pergunta ${k + 1} de ${qs.length}</p><h3 style="margin:8px 0 16px;line-height:1.35">${esc(pq)}</h3><div class="quiz">${opts.map((o, i) => `<button class="q-o" data-o="${i}">${esc(o)}</button>`).join('')}</div></div>`;
    $$('.q-o', box).forEach(o => o.onclick = () => { const ok = +o.dataset.o === +ans; if (ok) right++; o.classList.add(ok ? 'right' : 'wrong'); if (!ok) $(`.q-o[data-o="${ans}"]`, box)?.classList.add('right'); $$('.q-o', box).forEach(x => x.disabled = true); setTimeout(() => { k++; show(); }, 1000); });
  };
  show();
}
function immersionCard() {
  const { phase, cur, nextPh, toNext, st, im } = immersion();
  const doneToday = (im.videos || []).some(v => v.date.slice(0, 10) === dayKey() && v.score != null);
  if (phase >= 2) return `<a class="hard-card" href="#/video-${langOfDay()}"><span class="ic t-mint">${ICON.play}</span><span style="min-width:0"><b class="one-line">Vídeo do dia${doneToday ? ' ✓' : ''}</b><span class="muted small one-line">Fase ${phase}: ${esc(cur.name)}</span></span><span class="go">${ICON.arrow}</span></a>`;
  return `<div class="hard-card" style="cursor:default"><span class="ic t-mint">${ICON.play}</span><span style="min-width:0"><b class="one-line">Vídeos liberam em ${toNext} ${toNext === 1 ? 'dia' : 'dias'}</b><span class="muted small one-line">${st} de 25 dias seguidos</span></span></div>`;
}
// caracteres já aprendidos que ainda não foram reescritos hoje (no máximo 3 por vez)
function writeDue() {
  const s = load(), wl = s.writeLvl || {}, today = dayKey();
  return HSK1.slice(0, s.zhNext).filter(w => [...w[0]].some(ch => wl[ch] && wl[ch].day !== today && wl[ch].lvl < 3 + 1)).sort((a, b) => Math.min(...[...a[0]].map(c => (wl[c] || {}).lvl || 0)) - Math.min(...[...b[0]].map(c => (wl[c] || {}).lvl || 0))).slice(0, 3);
}
function writeDueCard() {
  const due = writeDue(); if (!due.length) return '';
  return `<button class="hard-card" id="wdue"><span class="ic t-rose" style="font-family:var(--hanzi)">${esc(due[0][0][0])}</span><span style="min-width:0"><b class="one-line">Escrever de novo: ${due.map(w => w[0]).join(' ')}</b><span class="muted small one-line">Com um pouco menos de ajuda que da última vez</span></span><span class="go">${ICON.arrow}</span></button>`;
}
function zhTodayCard() {
  const n = newToday('zh'); if (n >= MIN_ZH_PER_DAY || load().zhNext >= HSK1.length || pace().zhNew === 0) return '';
  return `<button class="hard-card" id="zh3"><span class="ic t-rose" style="font-family:var(--hanzi)">字</span><span style="min-width:0"><b class="one-line">Caracteres de hoje: ${n} de ${MIN_ZH_PER_DAY}</b><span class="muted small one-line">Aprender e escrever os que faltam</span></span><span class="go">${ICON.arrow}</span></button>`;
}



// ================================================================ o método: Lembrar, Palpitar, Entender, Fazer, Fechar
// Sessão de 5 a 10 minutos por idioma. Três níveis por item; só "lembro sozinha" conta para aprendido.
const PHASE = ['', 'Lembrar', 'Palpitar', 'Entender', 'Fazer', 'Fechar'];
const phaseKick = (n, extra) => `<div class="s-kicker"><span class="phase-n">${n}</span> ${PHASE[n]}${extra ? ' · ' + esc(extra) : ''}</div>`;
const norm = t => String(t || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[’']/g, "'").replace(/[^a-z0-9' ]+/g, ' ').replace(/\s+/g, ' ').trim();
function sameish(a, b) { // tolera uma letra trocada em palavra comprida
  if (a === b) return true; if (Math.abs(a.length - b.length) > 1 || a.length < 5) return false;
  let i = 0; while (i < a.length && a[i] === b[i]) i++; return a.slice(i + 1) === b.slice(i + 1) || a.slice(i) === b.slice(i + 1) || a.slice(i + 1) === b.slice(i);
}
// confere a fala em inglês: palavra (ou expressão) dentro do que foi ouvido, ou frase quase toda
function enHeardOk(heard, target) {
  const H = norm(heard).split(' '), T = norm(target).split(' ').filter(Boolean);
  if (T.length <= 3) return T.every(t => H.some(h => sameish(h, t)));
  const hit = T.filter(t => H.some(h => sameish(h, t))).length;
  return hit / T.length >= 0.75;
}
const meaningsOf = m => String(m || '').split(/[,;/]| ou /).map(x => norm(x.replace(/\(.*?\)/g, ''))).filter(Boolean);

// Exercício com escada de pistas: ela tenta; depois pista; depois pista maior; só então a resposta.
// kind: choose (opções) | speak (fala, o app confere) | self (fala e confere ela mesma) | custom (escrita)
function mEx(body, o) {
  let hints = 0, tries = 0, finished = false;
  body.innerHTML = `${o.kicker}<div class="m-prompt">${o.prompt}</div>
    <div id="mx-area"></div><div id="mx-hint" class="m-hint" aria-live="polite"></div><div id="mx-fb" aria-live="polite"></div><div class="s-actions" id="mx-acts"></div>`;
  const area = $('#mx-area'), hintBox = $('#mx-hint'), fb = $('#mx-fb'), acts = $('#mx-acts');
  if (o.audio) { const b = $('#mx-say'); if (b) { b.onclick = () => sayBtn(b, o.audio[0], o.audio[1], o.audio[2] || 1); if (o.autoplay !== false) sayBtn(b, o.audio[0], o.audio[1], o.audio[2] || 1); } }
  const finish = (result, shown) => {
    if (finished) return; finished = true;
    const final = result === 'wrong' ? 'wrong' : (result === 'help' || hints || tries > 1 || o.lvl < 2) ? 'ok' : 'solo';
    if (o.record !== false && o.id) metodo.record(o.id, o.practice && final !== 'wrong' ? 'ok' : final, o.lvl);
    area.querySelectorAll('button, input').forEach(b => { if (!b.classList.contains('keep')) b.disabled = true; });
    const right = final !== 'wrong';
    fb.innerHTML = o.record === false
      ? `<div class="fb ${right ? 'good' : 'soft'}"><b>${right ? 'Acertou o palpite!' : 'Bom palpite! Errar aqui não conta.'}</b>${o.answerHtml ? `<div style="margin-top:8px">${o.answerHtml}</div>` : ''}</div>`
      : `<div class="fb ${right ? 'good' : 'bad'}"><b>${right ? (final === 'solo' ? 'Sozinha! ✦' : 'Isso!') : 'A resposta certa é:'}</b>${(!right || shown) && o.answerHtml ? `<div style="margin-top:8px">${o.answerHtml}</div>` : ''}${!right && o.explain ? `<p class="small" style="margin-top:8px">${esc(o.explain)}</p>` : ''}${!right && o.id ? '<p class="muted small" style="margin-top:4px">Volta amanhã, em outra frase e com mais ajuda.</p>' : ''}</div>`;
    acts.innerHTML = `${o.id && o.record !== false ? `<button class="btn ghost cold-btn" id="mx-cold" aria-pressed="false">🥶 Deu friozinho</button>` : ''}<button class="btn lang" id="mx-next">Continuar</button>`;
    const cb = $('#mx-cold'); if (cb) cb.onclick = () => { const on = cb.getAttribute('aria-pressed') !== 'true'; cb.setAttribute('aria-pressed', on); cb.classList.toggle('on', on); metodo.setCold(o.id, on); toast(on ? 'Marcado. Volta primeiro na próxima vez.' : 'Desmarcado'); };
    $('#mx-next').onclick = () => o.onDone(final);
  };
  const ladder = () => {
    const h = o.hints || [];
    acts.innerHTML = `${o.kind !== 'choose' ? `<button class="btn soft" id="mx-again">Tentar de novo</button>` : ''}${hints < h.length ? `<button class="btn ghost" id="mx-h">${hints === 0 ? 'Quero uma pista' : 'Pista maior'}</button>` : ''}<button class="btn ghost" id="mx-ans">Ver a resposta</button>`;
    const ag = $('#mx-again'); if (ag) ag.onclick = () => { fb.innerHTML = ''; acts.innerHTML = ''; if (o.kind === 'speak') speakArea(); };
    const hb = $('#mx-h'); if (hb) hb.onclick = () => { hintBox.innerHTML = `<p>💡 ${h[hints]}</p>`; hints++; fb.innerHTML = ''; ladder(); };
    $('#mx-ans').onclick = () => finish('wrong', true);
  };
  const speakArea = () => {
    area.innerHTML = `<div class="m-mic"><button class="btn lang rs-btn" id="mx-rec">${ICON.mic} Falar</button>
      <div class="mx-under"><button class="link-btn keep" id="mx-dunno">Não sei</button><span aria-hidden="true">·</span><button class="link-btn keep" id="mx-noVoice">Não dá para falar agora</button></div></div>`;
    let rec = null;
    $('#mx-dunno').onclick = () => { stopRec(); finish('wrong', true); };
    $('#mx-noVoice').onclick = () => { stopRec(); o.kind = 'self'; selfArea(); };
    const stopRec = () => { if (rec) { try { rec.stop(); } catch {} rec = null; S.rec = null; } };
    const model = () => { if (o.lang && o.target) speak(o.target, o.lang, o.lang === 'zh' ? 0.85 : 0.95); };
    $('#mx-rec').onclick = async () => {
      const b = $('#mx-rec');
      if (!rec) {
        if (!Recorder.supported()) { o.kind = 'self'; return selfArea(); }
        rec = new Recorder({ raw: o.lang === 'zh' }); S.rec = rec;
        try { await rec.start(); } catch { rec = null; S.rec = null; toast('Permita o microfone, ou toque em "Não dá para falar agora".'); return; }
        b.classList.add('live'); b.innerHTML = `${ICON.stop} Parar`; return;
      }
      b.disabled = true; b.textContent = 'Ouvindo...'; await rec.stop(); const blob = rec.blob; rec = null; S.rec = null; tries++;
      // quanto de voz chegou (para não dizer "não ouvi" quando ela falou)
      let pcm = null, energy = 0; try { pcm = await toMono16k(blob); let q = 0; for (let k = 0; k < pcm.length; k++) q += pcm[k] * pcm[k]; energy = Math.sqrt(q / Math.max(1, pcm.length)); } catch {}
      let ok = false, heard = '', silent = false;
      try {
        if (o.lang === 'zh') { const r = await checkPron(blob, o.target, 'zh'); ok = !!r.ok; heard = r.heard || ''; }
        else { const r = await transcribe(blob, 'en'); heard = r.text || ''; ok = enHeardOk(heard, o.target); }
      } catch (e) { silent = !!(e && e.silent); }
      if (ok) return finish('right');
      b.classList.remove('live'); b.innerHTML = `${ICON.mic} Falar de novo`; b.disabled = false;
      const third = tries >= 3;
      if (third) setTimeout(model, 300); // 3 tentativas: vem o áudio para ouvir e imitar
      const listen = `<div class="two-btn" style="margin-top:8px"><button class="btn soft small-btn keep" id="mx-mine">Ouvir a minha voz</button><button class="btn soft small-btn keep" id="mx-model">Ouvir o certo</button></div>`;
      if ((silent || !heard) && energy > 0.008) {
        // a voz chegou, mas o reconhecedor não entendeu as palavras: comparar ouvindo
        let toneTxt = '';
        const tn = toneNum(o.lang === 'zh' ? o.pinyin || '' : '');
        if (o.lang === 'zh' && [...o.target].length === 1 && tn >= 1 && tn <= 4 && pcm) { const g = guessTone(contour(pitchTrack(pcm))); if (g.tone) toneTxt = g.tone === tn ? `O tom saiu certo: ${TONE_INFO[tn].name}.` : `O tom saiu parecido com o ${TONE_INFO[g.tone].name}. Deveria ser o ${TONE_INFO[tn].name}: ${TONE_INFO[tn].hint}`; }
        fb.innerHTML = `<div class="fb soft"><b>Ouvi você, mas não consegui entender as palavras.</b><p class="small">${third ? 'Ouça o certo e compare com a sua voz.' : 'Isso acontece muito com sílabas curtas. Compare ouvindo:'}</p>${toneTxt ? `<p class="small">${esc(toneTxt)}</p>` : ''}${listen}
          <div class="two-btn" style="margin-top:8px"><button class="btn lang small-btn keep" id="mx-same">Ficou igual</button><button class="btn ghost small-btn keep" id="mx-diff">Ficou diferente</button></div></div>`;
        const url = URL.createObjectURL(blob);
        $('#mx-mine').onclick = () => { const au = new Audio(url); au.play().catch(() => {}); };
        $('#mx-model').onclick = model;
        $('#mx-same').onclick = () => { hints = Math.max(hints, 1); finish('right'); };
        $('#mx-diff').onclick = () => { fb.innerHTML = `<div class="fb soft"><b>Sem problema.</b><p class="small">Ouça mais uma vez e tente imitar, ou toque em "Não sei".</p></div>`; model(); ladder(); };
        return;
      }
      if (silent || !heard) {
        fb.innerHTML = `<div class="fb soft"><b>Não ouvi a sua voz.</b><p class="small">Fale perto do microfone, um pouco mais alto e devagar.${third ? ' Ouça o certo e tente imitar.' : ''}</p></div>`;
        ladder(); return;
      }
      fb.innerHTML = `<div class="fb soft"><b>${third ? 'Ouça com atenção e tente imitar.' : 'Quase.'}</b><p class="small">Eu ouvi: ${esc(heard)}</p>${listen}<p class="small">Tente de novo, peça uma pista ou toque em "Não sei".</p></div>`;
      const url = URL.createObjectURL(blob);
      $('#mx-mine').onclick = () => { const au = new Audio(url); au.play().catch(() => {}); };
      $('#mx-model').onclick = model;
      ladder();
    };
  };
  const selfArea = () => {
    area.innerHTML = `<p class="muted small" style="text-align:center;margin:8px 0">Responda em voz alta. Depois toque em Conferir.</p>`;
    acts.innerHTML = `<button class="btn lang" id="mx-check">Conferir</button>${(o.hints || []).length > hints ? `<button class="btn ghost" id="mx-h">${hints === 0 ? 'Quero uma pista' : 'Pista maior'}</button>` : ''}<button class="btn ghost" id="mx-dunno">Não sei</button>`;
    $('#mx-dunno').onclick = () => finish('wrong', true);
    const hb = $('#mx-h'); if (hb) hb.onclick = () => { hintBox.innerHTML = `<p>💡 ${o.hints[hints]}</p>`; hints++; selfArea(); };
    $('#mx-check').onclick = () => {
      fb.innerHTML = `<div class="fb soft"><b>Resposta:</b><div style="margin-top:8px">${o.answerHtml || ''}</div></div>`;
      acts.innerHTML = `<button class="btn lang" id="mx-yes">Acertei</button><button class="btn ghost" id="mx-no">Errei</button>`;
      $('#mx-yes').onclick = () => { fb.innerHTML = ''; finish('right'); };
      $('#mx-no').onclick = () => { fb.innerHTML = ''; finish('wrong', true); };
    };
  };
  if (o.kind === 'choose') {
    area.innerHTML = `<div class="q-opts">${o.options.map((x, i) => `<button class="q-o" data-o="${i}"${o.optLang === 'zh' ? ' style="font-family:var(--hanzi);font-size:22px"' : ''}>${esc(x.label)}</button>`).join('')}</div>`;
    $$('.q-o', area).forEach(b => b.onclick = () => {
      const x = o.options[+b.dataset.o]; b.classList.add(x.right ? 'right' : 'wrong');
      if (!x.right) $$('.q-o', area).forEach(y => { if (o.options[+y.dataset.o].right) y.classList.add('right'); });
      finish(x.right ? 'right' : 'wrong', !x.right);
    });
  } else if (o.kind === 'speak') speakArea();
  else if (o.kind === 'self') selfArea();
  else if (o.kind === 'custom') o.mount(area, r => finish(r));
}
function toneNum(py) {
  const t = String(py || '').normalize('NFC');
  if (/[āēīōūǖ]/.test(t)) return 1; if (/[áéíóúǘ]/.test(t)) return 2; if (/[ǎěǐǒǔǚ]/.test(t)) return 3; if (/[àèìòùǜ]/.test(t)) return 4; return 5;
}
const audioBtn = `<div class="audio-row" style="margin:8px 0"><button class="round" id="mx-say" aria-label="Ouvir">${ICON.play}</button></div>`;
const pick3 = (right, pool) => shuffle([{ label: right, right: true }, ...shuffle([...new Set(pool)].filter(x => x && x !== right)).slice(0, 2).map(label => ({ label, right: false }))]);

// ---------- frases de contexto (para errar e voltar "em outra frase")
function enContexts(w) {
  const word = norm(w.word), out = [];
  if (w.example) out.push([w.example, w.examplePt || '']);
  const has = t => norm(t).split(' ').join(' ').includes(word);
  for (const lv in VOCAB) VOCAB[lv].forEach(v => { if (has(v[2]) && v[2] !== w.example) out.push([v[2], v[3]]); });
  EN_SHADOW.forEach(p => { if (has(p[0])) out.push([p[0], p[1]]); });
  VERBS.forEach(v => v[2].forEach(f => { if (has(f[1])) out.push([f[1], f[2]]); }));
  return out.length ? out : [[w.word, w.meaning]];
}
function zhContexts(hz) {
  const known = new Set(HSK1.slice(0, load().zhNext).flatMap(w => [...w[0]]));
  const out = [];
  ZH_PHRASES.forEach(p => { if (p[0].includes(hz) && [...p[0].replace(/[，。！？、\s]/g, '')].every(c => known.has(c) || hz.includes(c))) out.push([p[0], p[1], p[2]]); });
  (load().zhMine || []).forEach(p => { if (p.zh && p.zh.includes(hz)) out.push([p.zh, p.py || '', p.pt || '']); });
  [...hz].forEach(ch => familyOf(ch).filter(f => f.known && f.hz !== hz).forEach(f => out.push([f.hz, f.py, f.pt])));
  return out;
}
const blankOut = (text, word) => { const re = new RegExp(norm(word).split(' ').map(t => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + "\\w*").join("[\\s']+"), 'i'); return esc(text).replace(re, '_____'); };

// ---------- um exercício para cada item, conforme o nível
function itemTask(it, kick, onDone, { practice = false, test = false } = {}) {
  const lvl = it.lvl;
  const T = o => test ? { ...o, hints: [], practice: false } : o; // no teste: sem pista
  if (it.lang === 'en' && it.type === 'word') {
    const w = load().enWords.find(x => x.id === it.ref);
    if (!w) { metodo.record(it.id, 'ok'); return onDone('ok'); }
    const ctxs = enContexts(w), [cx, cxPt] = ctxs[(it.ctx || 0) % ctxs.length];
    const ans = `<b class="big-en" style="font-size:26px">${esc(w.word)}</b>${ipaHtml(w)}<p class="small">${esc(cx)}</p>`;
    const base = { id: it.id, lvl, lang: 'en', target: w.word, answerHtml: ans, practice, explain: `${w.word} quer dizer “${w.meaning}”.`, onDone,
      hints: [`Começa com “${esc(w.word.slice(0, Math.max(1, Math.ceil(w.word.length / 4))))}”${ipaOf(w) ? ` e soa /${esc(ipaOf(w))}/` : ''}.`, `É “${esc(w.word.slice(0, Math.ceil(w.word.length / 2)))}…”`] };
    if (lvl === 0) return mEx($('#s-body'), T({ ...base, kind: 'choose', kicker: kick, prompt: `<p class="m-mean">${esc(w.meaning)}</p><p class="ex">${blankOut(cx, w.word)}</p><p class="muted small">Qual palavra completa?</p>`,
      options: pick3(w.word, [...load().enWords.map(x => x.word), ...(VOCAB[load().enLevel || 'A1'] || VOCAB.A1).map(v => v[0])]) }));
    if (lvl === 1) return mEx($('#s-body'), T({ ...base, kind: 'speak', kicker: kick, prompt: `<p class="m-mean">${esc(w.meaning)}</p><p class="ex">${blankOut(cx, w.word).replace('_____', `<b>${esc(w.word[0])}_____</b>`)}</p><p class="muted small">Fale a palavra que falta.</p>` }));
    return mEx($('#s-body'), T({ ...base, kind: 'speak', kicker: kick, prompt: `<p class="m-mean">${esc(w.meaning)}</p>${cxPt ? `<p class="muted">Situação: ${esc(cxPt)}</p>` : ''}<p class="muted small">Fale em inglês, sem olhar nada.</p>` }));
  }
  if (it.type === 'bloco') return blocoTask(it, kick, onDone, practice, T);
  if (it.type === 'verb') {
    const v = VERBS.find(x => x[0] === it.ref); if (!v) { metodo.record(it.id, 'ok'); return onDone('ok'); }
    const f = v[2][(it.ctx || 0) % v[2].length], [tense, en, pt, part] = f;
    const others = v[2].filter(x => x !== f).map(x => x[1]);
    const base = { id: it.id, lvl, lang: 'en', target: en, practice, onDone, answerHtml: `<p class="big-en" style="font-size:22px">${esc(en)}</p><p class="muted small">${esc(v[0])} (${esc(v[1])}), ${esc(tense)}</p>`,
      explain: `Aqui o verbo fica “${part}” (${tense}).`, hints: [`O verbo fica “${esc(part)}”.`, `Começa assim: “${esc(en.split(' ').slice(0, Math.ceil(en.split(' ').length / 2)).join(' '))}…”`] };
    const kk = kick.replace('</div>', ` · verbo ${esc(v[0])}</div>`);
    if (lvl === 0) return mEx($('#s-body'), T({ ...base, kind: 'choose', kicker: kk, prompt: `<p class="m-mean">${esc(pt)}</p><p class="muted small">Qual frase diz isso?</p>`, options: shuffle([{ label: en, right: true }, ...shuffle(others).slice(0, 2).map(label => ({ label, right: false }))]) }));
    if (lvl === 1) return mEx($('#s-body'), T({ ...base, kind: 'speak', kicker: kk, prompt: `<p class="m-mean">${esc(pt)}</p><p class="ex">Use: <b>${esc(part)}</b></p><p class="muted small">Fale a frase em inglês.</p>` }));
    return mEx($('#s-body'), T({ ...base, kind: 'speak', kicker: kk, prompt: `<p class="m-mean">${esc(pt)}</p><p class="muted small">Fale a frase em inglês, sem olhar nada.</p>` }));
  }
  // mandarim: três ligações separadas
  const w = HSK1.find(x => x[0] === it.ref); if (!w) { metodo.record(it.id, 'ok'); return onDone('ok'); }
  const [hz, py, pt] = w;
  const ans = `<span class="big-hz" style="font-size:44px">${esc(hz)}</span> <b class="py">${esc(py)}</b><p class="small">${esc(pt)}</p>`;
  const ctx = zhContexts(hz), cx = ctx.length ? ctx[(it.ctx || 0) % ctx.length] : null;
  const ctxHtml = cx ? `<p class="muted small">Em: <span style="font-family:var(--hanzi)">${esc(cx[0])}</span> · ${esc(cx[2])}</p>` : '';
  const story = (CHAR_STORY[hz[0]] || {}).s || '';
  const base = { id: it.id, lvl, lang: 'zh', target: hz, pinyin: py, answerHtml: ans + ctxHtml, practice, onDone, explain: `${hz} (${py}) quer dizer “${pt}”.${story ? ' ' + story : ''}` };
  if (it.link === 'ouvir') {
    const k = kick.replace('</div>', ' · ouvir e dizer o significado</div>');
    if (lvl < 2) return mEx($('#s-body'), T({ ...base, kind: 'choose', kicker: k, audio: [hz, 'zh', 0.85], prompt: `${audioBtn}${lvl === 1 ? `<p class="py" style="text-align:center">${esc(py)}</p>` : ''}<p class="muted small">O que você ouviu?</p>`, options: pick3(pt, HSK1.slice(0, Math.max(load().zhNext, 12)).map(x => x[2])) }));
    return mEx($('#s-body'), T({ ...base, kind: 'self', kicker: k, audio: [hz, 'zh', 0.85], prompt: `${audioBtn}<p class="muted small">Diga o significado em português.</p>`, hints: [`É sobre ${esc(pt.split(/[ ,(]/)[0].slice(0, 2))}…`, `Escrita: <span style="font-family:var(--hanzi);font-size:24px">${esc(hz)}</span> ${esc(py)}`] }));
  }
  if (it.link === 'som') {
    const k = kick.replace('</div>', ' · ver e dizer o som</div>');
    const plain = py.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    if (lvl === 0) return mEx($('#s-body'), T({ ...base, kind: 'choose', optLang: 'py', kicker: k, prompt: `<div class="big-hz" style="text-align:center">${esc(hz)}</div><p class="muted small">Como se fala?</p>`, options: pick3(py, HSK1.slice(0, Math.max(load().zhNext, 12)).map(x => x[1])) }));
    return mEx($('#s-body'), T({ ...base, kind: 'speak', kicker: k, prompt: `<div class="big-hz" style="text-align:center">${esc(hz)}</div>${lvl === 1 ? `<p class="py" style="text-align:center">${esc(plain)} <span class="muted small">(falta o tom)</span></p>` : ''}<p class="muted small">Fale em voz alta.</p>`,
      hints: [`Sem o tom: ${esc(plain)}`, `Com o tom: ${esc(py)}`] }));
  }
  // escrever de memória: cópia com contorno, depois dica rápida, depois sem modelo
  const k = kick.replace('</div>', ' · lembrar e escrever</div>');
  // a escrita nunca pula etapas: usa o nível que ela já conquistou neste caractere
  const wlOf = ch => Math.min(writeLevel(ch), lvl === 0 ? 1 : lvl === 1 ? 2 : 3);
  return mEx($('#s-body'), T({ ...base, kind: 'custom', kicker: k, audio: [hz, 'zh', 0.85], autoplay: true, prompt: `<h2 style="text-align:center"><span class="py">${esc(py)}</span> · ${esc(pt)}</h2>${audioBtn}`,
    mount: (area, done) => { const chars = [...hz]; let i = 0, bad = false, worst = 0;
      let low = false;
      const one = () => { if (i >= chars.length) return done(bad ? 'wrong' : low ? 'help' : 'right'); area.innerHTML = `<p class="muted small" style="text-align:center">${chars.length > 1 ? `Caractere ${i + 1} de ${chars.length}` : ''}</p><div id="mwb"></div>`;
        const wl = wlOf(chars[i]); if (wl < 3) low = true;
        writeChar($('#mwb', area), chars[i], { level: wl, onDone: (m, skipped) => { if (skipped || m >= 6) bad = true; if (m >= 3) low = true; worst = Math.max(worst, m); i++; one(); } }); };
      one(); } }));
}

// ---------- 1. Lembrar: palavras de dias anteriores, sem pista (no nível de cada uma)
function stepMLembrar(body, step) {
  const ids = step.ids; step.k = step.k || 0;
  if (step.k >= ids.length) return next();
  const it = metodo.item(ids[step.k]); if (!it) { step.k++; return stepMLembrar(body, step); }
  document.getElementById('session').dataset.lang = it.lang;
  itemTask(it, phaseKick(1, `${step.k + 1} de ${ids.length}`), () => { step.k++; stepMLembrar(body, step); });
}

// ---------- 2 a 4. Palpitar, Entender e Fazer, para as palavras novas
function newWordsEn(n) {
  const lv = load().enLevel || 'A1', CEF = ['A1', 'A2', 'B1', 'B2', 'C1'];
  let out = readyVocab(lv, n);
  for (let k = CEF.indexOf(lv) + 1; out.length < n && k < CEF.length; k++) out = [...out, ...readyVocab(CEF[k], n - out.length)];
  return out;
}
function stepMNovo(body, step) {
  const lang = step.lang; document.getElementById('session').dataset.lang = lang;
  if (!step.plan) {
    step.plan = [];
    if (lang === 'zh') {
      const todayChars = metodo.itemsCreatedToday('zh').map(it => it.ref).join('');
      const words = parecidos.planNew(step.n, [...todayChars]);
      words.forEach(w => step.plan.push({ zh: w }));
    } else newWordsEn(step.n).forEach(x => step.plan.push({ en: x }));
    // ordem: palpite e aula de cada palavra; depois a prática com menos ajuda; por fim, sem ajuda (intercalado)
    step.q = [];
    step.plan.forEach(p => { step.q.push({ t: 'guess', p }, { t: 'teach', p }, { t: 'help', p }); });
    step.plan.forEach(p => step.q.push({ t: 'less', p }));
    shuffle(step.plan.slice()).forEach(p => step.q.push({ t: 'solo', p }));
    step.k = 0;
    if (!step.plan.length) return next();
  }
  if (step.k >= step.q.length) return next();
  const { t, p } = step.q[step.k], go = () => { step.k++; stepMNovo(body, step); };
  if (lang === 'zh') return zhNewStep(body, t, p.zh, go);
  return enNewStep(body, t, p, go);
}
function zhNewStep(body, t, w, go) {
  const [hz, py, pt] = w;
  const ids = ['ouvir', 'som', 'escrever'].map(l => `zh:${hz}:${l}`);
  if (t === 'guess') {
    // palpite: pelo som e pelas peças, antes de ensinar. Errar não conta.
    const pieces = [...hz].map(ch => (CHAR_STORY[ch] || { p: [] }).p.map(x => pieceInfo(x)).filter(Boolean).map(x => x.e + ' ' + x.m).join(' + ')).filter(Boolean).join(' · ');
    return mEx(body, { kicker: phaseKick(2, 'palpite'), record: false, kind: 'choose', audio: [hz, 'zh', 0.85], lang: 'zh',
      prompt: `<div class="big-hz" style="text-align:center">${esc(hz)}</div>${audioBtn}${pieces ? `<p class="muted small" style="text-align:center">Peças: ${esc(pieces)}</p>` : ''}<p style="text-align:center"><b>Palpite: o que será?</b></p>`,
      options: pick3(pt, HSK1.map(x => x[2])), answerHtml: `<b class="py">${esc(py)}</b> · ${esc(pt)}`, onDone: go });
  }
  if (t === 'teach') {
    // entender: a palavra dentro de uma frase curta do nível dela
    update(s => { s.zhNext++; s.zhLearnedOn = s.zhLearnedOn || {}; [...hz].forEach(c => { if (!s.zhLearnedOn[c]) s.zhLearnedOn[c] = dayKey(); }); });
    markNew('zh');
    ids.forEach((id, i) => metodo.ensure(id, { lang: 'zh', type: 'link', link: ['ouvir', 'som', 'escrever'][i], ref: hz }));
    const ctx = zhContexts(hz)[0];
    body.innerHTML = `${phaseKick(3)}
      <div class="lesson-card"><div class="big-hz">${esc(hz)}</div><div class="py" style="font-size:1.4rem">${esc(py)}</div><p class="m-mean">${esc(pt)}</p>${toneMean(hz) ? `<p class="tone-mean">${esc(toneMean(hz))}</p>` : ''}
      ${ctx ? `<div class="m-ctx"><span style="font-family:var(--hanzi);font-size:24px">${esc(ctx[0])}</span><span class="py small">${esc(ctx[1])}</span><span class="muted small">${esc(ctx[2])}</span></div>` : ''}</div>
      <div class="audio-row" style="margin:8px 0"><button class="round" id="say" aria-label="Ouvir">${ICON.play}</button>${ctx ? `<button class="round" id="sayc" aria-label="Ouvir a frase">${ICON.play}</button>` : ''}</div>
      ${storyHtml(hz)}${familyHtml(hz)}
      <div class="s-actions"><button class="btn lang" id="go">Entendi</button></div>`;
    wireFamily(body);
    $('#say').onclick = e => sayBtn(e.currentTarget, hz, 'zh', 0.85); sayBtn($('#say'), hz, 'zh', 0.85);
    const sc = $('#sayc'); if (sc) sc.onclick = e => sayBtn(e.currentTarget, ctx[0], 'zh', 0.85);
    $('#go').onclick = go; return;
  }
  if (t === 'help') {
    // com ajuda: a animação dos traços uma vez, depois copiar
    body.innerHTML = `${phaseKick(4, 'com ajuda')}<h2 style="text-align:center"><span class="py">${esc(py)}</span> · ${esc(pt)}</h2><div id="wbx"></div>`;
    const chars = [...hz]; let i = 0, lv = 0;
    const one = () => { if (i >= chars.length) { if (lv === 0) { lv = 1; i = 0; return one(); } metodo.stepUp(ids[2]); return go(); }
      writeChar($('#wbx'), chars[i], { level: lv, onDone: () => { i++; one(); } }); };
    return one();
  }
  if (t === 'less') { const it = metodo.item(ids[1]); return itemTask({ ...it, lvl: 1 }, phaseKick(4, 'menos ajuda'), () => go(), { practice: true }); }
  // sem ajuda no mesmo dia: só ouvir e dizer o significado (escrever de memória fica para outro dia, por partes)
  const order = [{ ...metodo.item(ids[0]), lvl: 2 }];
  let j = 0; const nx = () => { if (j >= order.length) return go(); itemTask(order[j++], phaseKick(4, 'sem ajuda'), nx, { practice: false }); };
  return nx();
}
function enNewStep(body, t, p, go) {
  const x = p.en;
  if (t === 'guess') {
    return mEx(body, { kicker: phaseKick(2, 'palpite'), record: false, kind: 'choose', audio: [x.example || x.word, 'en'], lang: 'en',
      prompt: `<p class="ex" style="font-size:19px">${esc(x.example || x.word).replace(new RegExp('(' + x.word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + "\\w*)", 'i'), '<b>$1</b>')}</p>${audioBtn}<p style="text-align:center"><b>Palpite: o que quer dizer “${esc(x.word)}”?</b></p>`,
      options: pick3(x.pt, (VOCAB[load().enLevel || 'A1'] || VOCAB.A1).map(v => v[1])), answerHtml: `<b>${esc(x.word)}</b> = ${esc(x.pt)}`, onDone: go });
  }
  if (t === 'teach') {
    const id = saveEnWord(x.word, x.pt, x.example, load().enLevel || 'A1', x.example_pt, x.ipa); markNew('en');
    p.id = 'en:' + id; metodo.ensure(p.id, { lang: 'en', type: 'word', ref: id });
    body.innerHTML = `${phaseKick(3)}<div class="lesson-card"><div class="big-en">${esc(x.word)}</div>${ipaHtml(x)}<p class="m-mean">${esc(x.pt)}</p>
      ${x.example ? `<div class="m-ctx"><span>${esc(x.example)}</span><span class="muted small">${esc(x.example_pt || '')}</span></div>` : ''}</div>
      <div class="audio-row" style="margin:8px 0"><button class="round" id="say" aria-label="Ouvir">${ICON.play}</button>${x.example ? `<button class="round" id="sayc" aria-label="Ouvir a frase">${ICON.play}</button>` : ''}</div>
      <div class="s-actions"><button class="btn lang" id="go">Entendi</button></div>`;
    $('#say').onclick = e => sayBtn(e.currentTarget, x.word, 'en'); sayBtn($('#say'), x.word, 'en');
    const sc = $('#sayc'); if (sc) sc.onclick = e => sayBtn(e.currentTarget, x.example, 'en');
    $('#go').onclick = go; return;
  }
  const it = metodo.item(p.id); if (!it) return go();
  // múltipla escolha só no primeiro contato; depois, sempre falando
  if (t === 'help') return itemTask({ ...it, lvl: 0 }, phaseKick(4, 'com ajuda'), r => { if (r !== 'wrong') metodo.stepUp(p.id); go(); }, { practice: true });
  if (t === 'less') return itemTask({ ...it, lvl: 1 }, phaseKick(4, 'menos ajuda'), () => go(), { practice: true });
  return itemTask({ ...it, lvl: 2 }, phaseKick(4, 'sem ajuda'), go);
}

// verbo do dia: uma ideia por vez, outra pessoa ou outro tempo em outro dia
function stepMVerbo(body, step) {
  const s = load(), items0 = metodo.items();
  let v = VERBS.find(x => { const it = items0['vb:' + x[0]]; return it && it.due <= dayKey() && it.seen !== dayKey(); });
  if (!v) v = VERBS.find(x => !items0['vb:' + x[0]]);
  if (!v) return next();
  const id = 'vb:' + v[0];
  const it = metodo.ensure(id, { lang: 'en', type: 'verb', ref: v[0] });
  const fresh = it.created === dayKey() && !it.seen;
  document.getElementById('session').dataset.lang = 'en';
  if (fresh) {
    body.innerHTML = `${phaseKick(3, 'verbo do dia')}<div class="lesson-card"><div class="big-en">${esc(v[0])}</div><p class="m-mean">${esc(v[1])}</p>
      <div class="verb-forms">${v[2].slice(0, 3).map(f => `<div class="m-ctx"><span>${esc(f[1])}</span><span class="muted small">${esc(f[2])} · ${esc(f[0])}</span></div>`).join('')}</div></div>
      <p class="muted small">Hoje você treina uma frase. Nos próximos dias o mesmo verbo volta com outra pessoa ou outro tempo.</p>
      <div class="s-actions"><button class="btn lang" id="go">Praticar</button></div>`;
    $('#go').onclick = () => itemTask({ ...metodo.item(id), lvl: 1 }, phaseKick(4, 'verbo'), () => { update(st => { const x = st.met.items[id]; x.ctx = (x.ctx || 0) + 1; }); next(); });
    return;
  }
  itemTask(metodo.item(id), phaseKick(4, 'verbo'), () => { update(st => { const x = st.met.items[id]; x.ctx = (x.ctx || 0) + 1; }); next(); });
}

// lado a lado: dois caracteres parecidos que ela já conhece
function stepMPar(body, step) {
  const g = step.group; document.getElementById('session').dataset.lang = 'zh';
  const info = ch => HSK1.slice(0, load().zhNext).find(w => w[0] === ch) || HSK1.slice(0, load().zhNext).find(w => w[0].includes(ch)) || [ch, '', ''];
  update(s => { s.met.cmp = s.met.cmp || {}; s.met.cmp[g.join('')] = dayKey(); });
  body.innerHTML = `${phaseKick(4, 'parecidos, lado a lado')}<div class="pair-row">${g.map(ch => { const [h, p, m] = info(ch); return `<div class="pair-c"><span class="big-hz" style="font-size:64px">${esc(ch)}</span><b class="py">${esc(p)}</b><span class="small">${esc(m)}</span>${CHAR_STORY[ch] ? `<span class="muted small">${esc(CHAR_STORY[ch].s)}</span>` : ''}</div>`; }).join('')}</div>
    <p class="muted small" style="text-align:center">Olhe a diferença. Agora o teste:</p><div class="s-actions"><button class="btn lang" id="go">Testar</button></div>`;
  $('#go').onclick = () => {
    const ch = g[Math.floor(Math.random() * g.length)], [h, p, m] = info(ch);
    mEx(body, { kicker: phaseKick(4, 'parecidos'), record: false, kind: 'choose', optLang: 'zh', lang: 'zh', audio: [h, 'zh', 0.85],
      prompt: `${audioBtn}<p style="text-align:center"><b>${esc(m)}</b>: qual é?</p>`, options: g.map(c => ({ label: c, right: c === ch })), answerHtml: `<span style="font-family:var(--hanzi);font-size:30px">${esc(ch)}</span> ${esc(p)} · ${esc(m)}`, onDone: () => next() });
  };
}

// ---------- 5. Fechar: usar as palavras do dia numa fala dela e conferir
function stepMFechar(body, step) {
  const lang = step.lang; document.getElementById('session').dataset.lang = lang;
  const today = metodo.itemsCreatedToday(lang);
  if (lang === 'en') {
    const words = [...new Set(today.filter(it => it.type === 'word').map(it => (load().enWords.find(w => w.id === it.ref) || {}).word).filter(Boolean))].slice(0, 3);
    const use = words.length ? words : metodo.pickReviews('en', 3).map(it => (load().enWords.find(w => w.id === it.ref) || {}).word).filter(Boolean);
    if (!use.length) return next();
    body.innerHTML = `${phaseKick(5)}<h2>Fale sobre você</h2><p class="muted">Diga uma ou duas frases sobre o seu dia usando:</p>
      <div class="chip-row">${use.map(w => `<span class="chip">${esc(w)}</span>`).join('')}</div>
      <div class="m-mic" style="margin-top:16px"><button class="btn lang rs-btn" id="frec">${ICON.mic} Falar</button></div><div id="ffb" aria-live="polite"></div><div class="s-actions" id="facts"><button class="btn ghost" id="fself">Falei sem gravar</button><button class="link-btn" id="fskip">Pular hoje</button></div>`;
    $('#fskip').onclick = next;
    $('#fself').onclick = () => { toast('Muito bem! Falar em voz alta é o que fixa.'); next(); };
    let rec = null;
    $('#frec').onclick = async () => {
      const b = $('#frec');
      if (!rec) { if (!Recorder.supported()) return toast('Este aparelho não grava aqui. Fale em voz alta e toque em "Falei sem gravar".'); rec = new Recorder(); S.rec = rec; try { await rec.start(); } catch { rec = null; return toast('Permita o microfone, ou fale em voz alta e toque em "Falei sem gravar".'); } b.classList.add('live'); b.innerHTML = `${ICON.stop} Parar`; return; }
      b.disabled = true; b.textContent = 'Ouvindo...'; await rec.stop(); const blob = rec.blob; rec = null; S.rec = null;
      let heard = ''; try { heard = (await transcribe(blob, 'en')).text || ''; } catch (e) { heard = ''; }
      const used = use.filter(w => enHeardOk(heard, w));
      let fix = '';
      if (heard && geminiKey()) {
        try { const j = await Promise.race([geminiChat(`You check a short spoken answer by a Brazilian learner of British English. Give at most 2 corrections, only the mistakes that most hurt understanding. If it is fine, say so. Never rewrite everything. Return only JSON: {"ok": true|false, "fixes": [{"wrong": "...", "right": "...", "why_pt": "uma frase curta em português"}]}`, [{ role: 'user', text: heard }]), new Promise((_, r) => setTimeout(() => r(new Error('tempo')), 12000))]);
          const fx = (j.fixes || []).slice(0, 2); fix = fx.length ? `<div class="fix">${fx.map(f => `<p><s>${esc(f.wrong)}</s> → <b>${esc(f.right)}</b><br><span class="small muted">${esc(f.why_pt)}</span></p>`).join('')}</div>` : '<p class="small">Frase natural. ✦</p>';
        } catch {}
      }
      $('#ffb').innerHTML = `<div class="fb ${used.length ? 'good' : 'soft'}"><b>${used.length === use.length ? 'Usou todas! ✦' : used.length ? `Usou ${used.length} de ${use.length}` : 'Não ouvi as palavras do dia'}</b>${heard ? `<p class="small">Eu ouvi: ${esc(heard)}</p>` : ''}${fix}</div>`;
      b.disabled = false; b.classList.remove('live'); b.innerHTML = `${ICON.mic} Falar de novo`;
      $('#facts').innerHTML = `<button class="btn lang" id="fnx">Terminar</button>`; $('#fnx').onclick = next;
    };
    return;
  }
  // mandarim: montar uma frase só com o que já estudou e dizer em voz alta
  const words = today.filter(it => it.link === 'som').map(it => it.ref);
  const pool = pickSentences('zh', 20).filter(x => words.some(w => x.text.includes(w)));
  const pickOne = pool[0] || pickSentences('zh', 1)[0];
  if (!pickOne) {
    if (!words.length) return next();
    return mEx(body, { kicker: phaseKick(5), kind: 'speak', lang: 'zh', lvl: 2, record: false, target: words.join(''), prompt: `<h2>Diga as palavras de hoje</h2><div class="big-hz" style="text-align:center;font-size:48px">${words.map(esc).join(' ')}</div>`, answerHtml: words.map(esc).join(' '), onDone: next });
  }
  body.innerHTML = `${phaseKick(5)}<h2>Monte e diga</h2><div id="fbw"></div><div id="fsp"></div>`;
  buildWidget($('#fbw'), pickOne, 'zh', () => {
    $('#fsp').innerHTML = `<p class="muted small" style="margin-top:16px">Agora diga a frase em voz alta:</p><div id="fpb"></div><div class="s-actions"><button class="btn lang" id="fnx">Terminar</button></div>`;
    practiceBlock($('#fpb'), { text: pickOne.text, lang: 'zh' }); $('#fnx').onclick = next; });
}

// ================================================================ revisão da noite, de domingo, fala sozinha e mãos ocupadas
// palavra aprendida que tem o caractere (para dar o som e o significado na hora de escrever de memória)
function wordWith(ch) { const z = load().zhNext; return HSK1.slice(0, z).find(w => w[0] === ch) || HSK1.slice(0, z).find(w => w[0].includes(ch)) || HSK1.find(w => w[0].includes(ch)) || [ch, '', '']; }
function learnedOn(ch) { const s = load(); return (s.zhLearnedOn || {})[ch] || ((s.writeLvl || {})[ch] || {}).first || ''; }
function charsLearnedSince(days) {
  const s = load(), from = new Date(); from.setDate(from.getDate() - days); const lim = dayKey(from);
  const all = [...new Set(HSK1.slice(0, s.zhNext).flatMap(w => [...w[0]]))];
  return all.filter(ch => { const d = learnedOn(ch); return d && d > lim; });
}
function nightChars() { const t = dayKey(); return [...new Set(HSK1.slice(0, load().zhNext).flatMap(w => [...w[0]]))].filter(ch => learnedOn(ch) === t); }
function nightCard() {
  const s = load(); if (new Date().getHours() < 18 || s.nightDone === dayKey()) return '';
  const ch = nightChars(); if (!ch.length) return '';
  return `<button class="hard-card" id="night"><span class="ic t-lav"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"><path d="M19 14.5A7.5 7.5 0 0 1 9.5 5a7.5 7.5 0 1 0 9.5 9.5z"/></svg></span><span style="min-width:0"><b class="one-line">Revisão da noite: ${ch.length} ${ch.length === 1 ? 'caractere' : 'caracteres'}</b><span class="muted small one-line">3 minutos escrevendo de memória antes de dormir</span></span><span class="go">${ICON.arrow}</span></button>`;
}
function sundayChars() {
  const s = load(), retry = ((s.weekRetry || {}).chars || []).filter(Boolean);
  let pool = [...new Set([...retry, ...charsLearnedSince(7)])];
  if (pool.length < 10) { const wl = s.writeLvl || {}; const older = [...new Set(HSK1.slice(0, s.zhNext).flatMap(w => [...w[0]]))].filter(c => !pool.includes(c)).sort((a, b) => ((wl[a] || {}).lvl || 0) - ((wl[b] || {}).lvl || 0)); pool = [...pool, ...older]; }
  return pool.slice(0, 10);
}
function sundayCard() {
  const s = load(); if (new Date().getDay() !== 0 || s.sundayDone === dayKey()) return '';
  const ch = sundayChars(); if (ch.length < 3) return '';
  return `<button class="hard-card" id="sunday"><span class="ic t-butter">${RI.sun}</span><span style="min-width:0"><b class="one-line">Revisão de domingo: ${ch.length} caracteres</b><span class="muted small one-line">Os que você errar voltam na semana que vem</span></span><span class="go">${ICON.arrow}</span></button>`;
}
// escrever de memória: vê o som e o significado, escreve sem contorno
function stepRecall(body, step) {
  document.getElementById('session').dataset.lang = 'zh';
  const chars = step.chars || [], res = [];
  let i = 0;
  const go = () => {
    if (i >= chars.length) return end();
    const ch = chars[i], [hz, py, pt] = wordWith(ch);
    const pos = hz.length > 1 ? ` (o ${[...hz].indexOf(ch) + 1}º de ${hz.length})` : '';
    body.innerHTML = `<div class="s-kicker">${step.when === 'night' ? 'Revisão da noite' : 'Revisão de domingo'}: ${i + 1} de ${chars.length}</div>
      <h2>${writeLevel(ch) >= 3 ? 'De memória' : 'Escreva'}: <span class="py">${esc(py)}</span></h2><p class="muted">${esc(pt)}${esc(pos)} · <button class="link-btn" id="rsay">ouvir</button></p><div id="wbox" style="margin-top:16px"></div>`;
    $('#rsay').onclick = e => sayBtn(e.currentTarget, hz, 'zh', 0.85);
    const wl0 = writeLevel(ch);
    writeChar($('#wbox'), ch, { level: wl0, onDone: (m, skipped) => { const okk = !skipped && m <= 2; res.push({ ch, ok: okk }); const mid = `zh:${hz}:escrever`; if (metodo.item(mid)) metodo.record(mid, !okk ? 'wrong' : wl0 >= 3 ? 'solo' : 'ok', wl0 >= 3 ? 2 : wl0 >= 2 ? 1 : 0); i++; go(); } });
  };
  const end = () => {
    const wrong = res.filter(r => !r.ok).map(r => r.ch), right = res.length - wrong.length;
    update(s => { if (step.when === 'night') s.nightDone = dayKey(); else { s.sundayDone = dayKey(); s.weekRetry = { day: dayKey(), chars: wrong }; } });
    body.innerHTML = `<div class="card-face"><img class="done-art" src="img/panda-oi.webp" alt=""><h2>${right} de ${res.length} de memória</h2>
      ${wrong.length ? `<p class="muted">${step.when === 'night' ? 'Estes voltam amanhã com mais ajuda:' : 'Estes voltam na revisão do próximo domingo:'}</p><div class="big-hz" style="font-size:44px">${wrong.map(esc).join(' ')}</div>` : '<p class="script">Todos certinhos ✦</p>'}
      ${step.when === 'night' ? '<p class="muted small" style="margin-top:8px">Dormir logo depois ajuda o cérebro a guardar.</p>' : ''}</div>
      <div class="s-actions"><button class="btn lang" id="nx">Terminar</button></div>`;
    $('#nx').onclick = next;
  };
  go();
}

// 1 minuto falando sozinha, com as frases que ela já sabe como cola
const SPEAK_SECS = 60;
function speakCard() {
  if ((load().speakLog || {})[dayKey()]) return '';
  return `<button class="hard-card" id="spk1"><span class="ic t-peach">${ICON.mic}</span><span style="min-width:0"><b class="one-line">1 minuto falando sozinha</b><span class="muted small one-line">Com as frases que você já sabe</span></span><span class="go">${ICON.arrow}</span></button>`;
}
// sem perguntar: o idioma é sempre o do dia (foco em uma coisa por vez)
function langPick(body, title, sub, onPick) {
  const l = langOfDay(); document.getElementById('session').dataset.lang = l; S.lang = l; onPick(l); return;
  const def = l;
  body.innerHTML = `<div class="s-kicker">${esc(title)}</div><h2>Em qual idioma?</h2><p class="muted">${esc(sub)}</p>
    <div class="s-actions" style="display:grid;gap:8px"><button class="btn lang" data-pl="${def}">${LANG_NAME[def]}</button><button class="btn soft" data-pl="${def === 'zh' ? 'en' : 'zh'}">${LANG_NAME[def === 'zh' ? 'en' : 'zh']}</button></div>`;
  $$('[data-pl]', body).forEach(b => b.onclick = () => { const l = b.dataset.pl; document.getElementById('session').dataset.lang = l; S.lang = l; onPick(l); });
}
// ================================================================ 4.17: blocos prontos, inglês rápido, degrau da semana
function blocoList(lang) {
  return lang === 'zh'
    ? BLOCOS_ZH.map(([id, text, py, pt, ex]) => ({ id, lang, key: `zh:bloco:${id}`, text, py, pt, ex: ex.map(([t, p, q]) => ({ text: t, py: p, pt: q })) }))
    : BLOCOS_EN.map(([id, text, pt, ex]) => ({ id, lang, key: `en:bloco:${id}`, text, py: '', pt, ex: ex.map(([t, q]) => ({ text: t, py: '', pt: q })) }));
}
function blocoById(lang, id) { return blocoList(lang).find(b => b.id === id) || null; }
function blocoStats(lang) {
  const its = blocoList(lang).map(b => metodo.item(b.key));
  return { total: its.length, seen: its.filter(Boolean).length, learned: its.filter(it => it && it.learned).length,
    today: its.filter(it => it && it.created === dayKey()).length };
}
function blocoTask(it, kick, onDone, practice, T) {
  const b = blocoById(it.lang, it.ref); if (!b) { metodo.record(it.id, 'ok'); return onDone('ok'); }
  const zh = it.lang === 'zh', e = b.ex[(it.ctx || 0) % b.ex.length], lvl = it.lvl;
  const others = blocoList(it.lang).filter(x => x.id !== b.id).map(x => x.ex[(it.ctx || 0) % x.ex.length].text);
  const answerHtml = zh
    ? `<p style="font-family:var(--hanzi);font-size:26px">${esc(e.text)}</p><p class="py">${esc(e.py)}</p><p class="muted small">${esc(e.pt)}</p>`
    : `<p class="big-en" style="font-size:22px">${esc(e.text)}</p><p class="muted small">${esc(e.pt)}</p>`;
  const words = e.text.split(' ');
  const base = { id: it.id, lvl, lang: it.lang, target: e.text, pinyin: e.py, practice, onDone, answerHtml, explain: `“${b.text}” quer dizer ${b.pt}.`,
    hints: [`Use o bloco “${esc(b.text)}”.`, zh ? `Pinyin: ${esc(e.py)}` : `Começa assim: “${esc(words.slice(0, Math.max(2, Math.ceil(words.length / 2))).join(' '))}…”`] };
  const kk = kick.replace('</div>', ` · bloco</div>`);
  const lname = zh ? 'em mandarim' : 'em inglês';
  if (lvl === 0) return mEx($('#s-body'), T({ ...base, kind: 'choose', optLang: zh ? 'zh' : '', kicker: kk, prompt: `<p class="m-mean">${esc(e.pt)}</p><p class="muted small">Qual frase diz isso?</p>`,
    options: shuffle([{ label: e.text, right: true }, ...shuffle(others).slice(0, 2).map(label => ({ label, right: false }))]) }));
  if (lvl === 1) return mEx($('#s-body'), T({ ...base, kind: 'speak', kicker: kk, prompt: `<p class="m-mean">${esc(e.pt)}</p><p class="ex">Use: <b${zh ? ' style="font-family:var(--hanzi)"' : ''}>${esc(b.text)}</b></p><p class="muted small">Fale a frase ${lname}.</p>` }));
  return mEx($('#s-body'), T({ ...base, kind: 'speak', kicker: kk, prompt: `<p class="m-mean">${esc(e.pt)}</p><p class="muted small">Fale ${lname}, sem olhar nada.</p>` }));
}
// aula de blocos: até 2 novos por dia em cada idioma; depois eles voltam na revisão do método
function stepBlocos(body, step) {
  const lang = step.lang; document.getElementById('session').dataset.lang = lang;
  if (!step.q) {
    const st = blocoStats(lang), left = Math.max(0, BLOCOS_PER_DAY - st.today);
    const fresh = blocoList(lang).filter(b => !metodo.item(b.key)).slice(0, left);
    step.q = []; fresh.forEach(b => step.q.push({ t: 'teach', b }, { t: 'lvl0', b }));
    fresh.forEach(b => step.q.push({ t: 'lvl1', b }));
    step.k = 0;
    if (!fresh.length) {
      const all = st.seen === st.total;
      body.innerHTML = `<div class="s-kicker">Blocos prontos</div><h2 class="one-line">${all ? 'Você já viu todos' : 'Por hoje é isso'}</h2>
        <p class="muted">${all ? `Você já conhece os ${st.total} blocos. Eles voltam sozinhos na revisão do dia até você lembrar sem ajuda em 3 dias.` : `Hoje você já aprendeu ${BLOCOS_PER_DAY} blocos. Os próximos ficam para amanhã, para não misturar.`}</p>
        <div class="s-actions"><button class="btn lang" id="nx">Continuar</button></div>`;
      $('#nx', body).onclick = next; return;
    }
  }
  if (step.k >= step.q.length) return next();
  const { t, b } = step.q[step.k], go = () => { step.k++; stepBlocos(body, step); };
  const zh = lang === 'zh', hz = zh ? ' style="font-family:var(--hanzi)"' : '';
  if (t === 'teach') {
    metodo.ensure(b.key, { lang, type: 'bloco', ref: b.id });
    body.innerHTML = `<div class="s-kicker">Blocos prontos · novo</div>
      <div class="lesson-card bloco-card"><p class="bloco-big"${hz}>${esc(b.text)}</p>${b.py ? `<p class="py">${esc(b.py)}</p>` : ''}<p class="bloco-mean">${esc(b.pt)}</p>
        <p class="muted small bloco-how">Fale o bloco inteiro, sem traduzir palavra por palavra.</p>
        ${b.ex.map((e, i) => `<button class="bloco-ex" data-bx="${i}"><span class="bloco-play pi">${ICON.play}</span><span class="grow"><b${hz}>${esc(e.text)}</b>${e.py ? `<span class="py small">${esc(e.py)}</span>` : ''}<small class="muted">${esc(e.pt)}</small></span></button>`).join('')}
      </div>
      <div class="s-actions"><button class="btn lang" id="go">Entendi</button></div>`;
    $$('[data-bx]', body).forEach(x => x.onclick = () => sayBtn(x, b.ex[+x.dataset.bx].text, lang, zh ? 0.85 : 0.95));
    sayBtn($('[data-bx="0"]', body), b.ex[0].text, lang, zh ? 0.85 : 0.95);
    $('#go', body).onclick = go; return;
  }
  const it = metodo.item(b.key); if (!it) return go();
  itemTask({ ...it, lvl: t === 'lvl0' ? 0 : 1, ctx: t === 'lvl0' ? 0 : 1 }, `<div class="s-kicker">Blocos prontos: praticar</div>`, go);
}
// inglês rápido: ouvir a forma reduzida e escolher o que foi dito
function stepRedu(body, step) {
  step.k = step.k || 0; step.ok = step.ok || 0;
  const items = step.items;
  if (step.k >= items.length) {
    update(s => { const r = s.reduStats = s.reduStats || { n: 0, ok: 0 }; r.n += items.length; r.ok += step.ok; });
    body.innerHTML = `<div class="s-kicker">Inglês rápido</div><h2 class="one-line">${step.ok} de ${items.length} de ouvido</h2>
      <p class="muted">${step.ok === items.length ? 'Ouvido afiado! Agora essas formas vão aparecer mais fáceis nas séries.' : 'Normal errar aqui: é justamente o que fica difícil nas séries. Elas voltam nas próximas vezes.'}</p>
      <div class="s-actions"><button class="btn lang" id="nx">Continuar</button></div>`;
    $('#nx', body).onclick = next; return;
  }
  const [spoken, right, w1, w2, fast, full, pt] = items[step.k];
  const opts = shuffle([{ label: right, right: true }, { label: w1 }, { label: w2 }]);
  body.innerHTML = `<div class="s-kicker">Inglês rápido: ${step.k + 1} de ${items.length}</div><h2 class="one-line">O que a pessoa disse?</h2>
    <p class="muted small">Ouça com atenção. Pode ouvir de novo quantas vezes quiser.</p>
    <div class="audio-row" style="margin:16px 0"><button class="round" id="rsay" aria-label="Ouvir">${ICON.play}</button></div>
    <div class="q-opts">${opts.map((x, i) => `<button class="q-o" data-o="${i}">${esc(x.label)}</button>`).join('')}</div>
    <div id="rfb" aria-live="polite"></div><div class="s-actions" id="racts"></div>`;
  const play = () => sayBtn($('#rsay', body), spoken, 'en', 1);
  $('#rsay', body).onclick = play; play();
  $$('.q-o', body).forEach(b => b.onclick = () => {
    const x = opts[+b.dataset.o]; if (x.right) step.ok++;
    $$('.q-o', body).forEach(y => { y.disabled = true; if (opts[+y.dataset.o].right) y.classList.add('right'); });
    if (!x.right) b.classList.add('wrong');
    markSeen('reduSeen', spoken);
    $('#rfb', body).innerHTML = `<div class="fb ${x.right ? 'good' : 'bad'}"><b>${x.right ? 'Isso!' : 'Foi esta:'}</b>
      <p class="redu-say"><span class="redu-fast">${esc(spoken)}</span></p>
      <p class="small"><b>${esc(fast)}</b> = ${esc(full)}. ${esc(pt)}</p></div>`;
    $('#racts', body).innerHTML = `<div class="two-btn"><button class="btn soft" id="ragain">Ouvir de novo</button><button class="btn lang" id="rnext">Continuar</button></div>`;
    $('#ragain', body).onclick = e => sayBtn(e.currentTarget, spoken, 'en', 1);
    $('#rnext', body).onclick = () => { step.k++; stopSpeaking(); stepRedu(body, step); };
  });
}
// degrau da semana: só sobe quando ela usou o degrau numa conversa; se não usou, repete
function degrauNow(lang) {
  const list = DEGRAUS[lang], wk = metodo.weekKey(), d = ((load().degrau || {})[lang]) || null;
  if (!d) return { i: 0, week: wk, used: false, x: list[0], first: true };
  let i = d.i || 0;
  if (d.week < wk && d.used) i = Math.min(list.length - 1, i + 1);
  return { i, week: wk, used: d.week === wk ? !!d.used : false, x: list[i] };
}
function degrauSave(lang, used, example) {
  const n = degrauNow(lang);
  update(s => { s.degrau = s.degrau || {}; const prev = s.degrau[lang] || {}; s.degrau[lang] = { i: n.i, week: n.week, used: n.used || !!used, example: used ? example || prev.example || '' : (n.used ? prev.example || '' : ''), at: new Date().toISOString() }; });
}
function degrauRule(lang) {
  const { x } = degrauNow(lang);
  return `- STRUCTURE OF THE WEEK: naturally ${x[4]}. Model: "${x[2]}". Create 2 or 3 chances during the conversation. If she uses it, praise it in one short sentence. Never turn it into a grammar lesson.\n`;
}
// confere na própria fala dela (texto do reconhecimento de voz), sem depender da IA
const DEG_RX = {
  en: { because: [/\bthink\b/i, /\bbecause\b|\bcause\b/i], perfect: [/\b(i've|i have)\s+(never\s+|ever\s+|already\s+)?[a-z]+(ed|en|wn|ne|ght|ung|ade|een)\b/i], compare: [/\b[a-z]+er than\b|\b(more|less|better|worse) [a-z ]*than\b|\bthe (best|worst|most)\b/i],
    plans: [/\b(going to|gonna|planning to)\b/i], if1: [/\bif\b[^.?!]*\b(will|'ll)\b|\b(will|'ll)\b[^.?!]*\bif\b/i], was: [/\b(was|were) [a-z]+ing\b[^.?!]*\bwhen\b|\bwhen\b[^.?!]*\b(was|were) [a-z]+ing\b/i], usedto: [/\bused to\b/i],
    if2: [/\bif\b[^.?!]*\b(would|'d)\b|\b(would|'d)\b[^.?!]*\bif\b/i], been: [/\b(i've|i have) been [a-z]+ing\b/i], passive: [/\b(is|are|was|were) (made|built|done|written|sold|used|grown|produced|called|known)\b/i],
    said: [/\b(said that|told me|said)\b/i], if3: [/\b(would have|would've)\b/i] },
  zh: { xiang: [/我想/], ma: [/吗/], you: [/有/], xihuan: [/喜欢/], zai: [/我在/], tai: [/太.{0,6}了/], le: [/了/], keyi: [/可以.{0,10}吗/], hui: [/会/], yinwei: [/因为/] },
};
function degrauLocalHit(lang, lines) {
  const id = degrauNow(lang).x[0], rx = (DEG_RX[lang] || {})[id]; if (!rx) return '';
  const all = lines.join(' ');
  if (!rx.every(r => r.test(all))) return '';
  return (lines.find(l => rx.some(r => r.test(l))) || '').slice(0, 160);
}
function degrauCard(lang) {
  const n = degrauNow(lang), [, name, model, why] = n.x, total = DEGRAUS[lang].length;
  return `<div class="card degrau"><div class="deg-top"><span class="ic t-lav">${DEG_IC}</span><span class="grow" style="min-width:0"><span class="muted small one-line">Degrau da semana</span><b class="one-line">${esc(name)}</b><span class="muted small">${n.i + 1} de ${total}</span>${n.used ? '<span class="small deg-used">Você usou nesta semana!</span>' : ''}</span>${n.used ? `<span class="deg-ok">${ICON.check}</span>` : ''}</div>
    <p class="deg-model"${lang === 'zh' ? ' style="font-family:var(--hanzi)"' : ''}>${esc(model)}</p><p class="muted small">${n.used ? `Pronto para esta semana${(load().degrau || {})[lang]?.example ? `: “${esc(load().degrau[lang].example)}”` : ''}. O próximo degrau chega na segunda-feira, para dar tempo de a estrutura firmar.` : `${esc(why)} O Gemini vai abrir espaço para você usar. Quando usar, aparece um check aqui e o próximo degrau chega na segunda-feira.`}</p></div>`;
}
const DEG_IC = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19h5v-5h5V9h5V4"/><path d="M4 19V15"/></svg>';

// ================================================================ 4.18: troque o verbo, teste rápido do mapa, estante
const POTE_IC = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M8 3.5h8M7 6.5h10"/><path d="M7 6.5c-1.6 1.3-2.5 3-2.5 5.5v5.5A3 3 0 0 0 7.5 20.5h9a3 3 0 0 0 3-3V12c0-2.5-.9-4.2-2.5-5.5"/><path d="M9 13.5l2 1.5M13.5 12.5l1.5 2M10.5 17h3"/></svg>';
const QUICK_IC = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M13 3L5 13.5h6L10 21l8-10.5h-6z"/></svg>';
const SWAP_IC = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M4 8h13l-3-3M20 16H7l3 3"/></svg>';
const BOOK_IC = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"><path d="M5 4.5h10.5A2.5 2.5 0 0 1 18 7v12.5H7.5A2.5 2.5 0 0 1 5 17z"/><path d="M5 17a2.5 2.5 0 0 1 2.5-2.5H18"/></svg>';
function trocaBlocos(lang) {
  const T = lang === 'zh' ? TROCA_ZH : TROCA_EN;
  return blocoList(lang).filter(b => T[b.id] && metodo.item(b.key));
}
function trocaItems(lang, n) {
  const bs = trocaBlocos(lang); if (!bs.length) return [];
  const out = [], used = new Set(), V = lang === 'zh' ? VERBOS_TROCA_ZH : VERBOS_TROCA_EN;
  for (let guard = 0; out.length < n && guard < 200; guard++) {
    const b = bs[Math.floor(Math.random() * bs.length)], v = V[Math.floor(Math.random() * V.length)], key = b.id + '|' + v[0];
    if (used.has(key) || (used.size >= bs.length * V.length)) continue; used.add(key);
    if (lang === 'zh') { const [th, tp, tq] = TROCA_ZH[b.id]; out.push({ bloco: b.text, verb: v[2], text: th.replace('{hz}', v[0]), py: tp.replace('{py}', v[1]), pt: tq.replace('{pt}', v[2]) }); }
    else { const [te, tq] = TROCA_EN[b.id]; out.push({ bloco: b.text, verb: v[2], text: te.replace('{base}', v[0]).replace('{ing}', v[1]), py: '', pt: tq.replace('{inf}', v[2]).replace('{ger}', v[3]) }); }
    if (used.size >= bs.length * V.length) break;
  }
  return out;
}
function stepTrocar(body, step) {
  const lang = step.lang, zh = lang === 'zh'; document.getElementById('session').dataset.lang = lang;
  step.k = step.k || 0;
  if (!step.items.length || step.k >= step.items.length) {
    if (!step.items.length) { body.innerHTML = `<div class="s-kicker">Troque o verbo</div><h2 class="one-line">Primeiro um bloco</h2><p class="muted">Aprenda um bloco em Blocos prontos e volte aqui.</p><div class="s-actions"><button class="btn lang" id="nx">Voltar</button></div>`; $('#nx', body).onclick = next; return; }
    return next();
  }
  const x = step.items[step.k], hz = zh ? ' style="font-family:var(--hanzi)"' : '';
  mEx(body, { kind: 'speak', lvl: 2, lang, target: x.text, pinyin: x.py,
    kicker: `<div class="s-kicker">Troque o verbo: ${step.k + 1} de ${step.items.length}</div>`,
    prompt: `<p class="m-mean">${esc(x.pt)}</p><p class="ex">Bloco: <b${hz}>${esc(x.bloco)}</b></p><p class="muted small">Monte a frase e fale ${zh ? 'em mandarim' : 'em inglês'}.</p>`,
    answerHtml: zh ? `<p style="font-family:var(--hanzi);font-size:24px">${esc(x.text)}</p><p class="py">${esc(x.py)}</p>` : `<p class="big-en" style="font-size:22px">${esc(x.text)}</p>`,
    explain: `O bloco fica igual. Só muda o que vem depois: ${x.verb}.`,
    hints: [zh ? `Pinyin: ${esc(x.py)}` : `Começa assim: “${esc(x.text.split(' ').slice(0, Math.max(2, Math.ceil(x.text.split(' ').length / 2))).join(' '))}…”`],
    onDone: () => { step.k++; stepTrocar(body, step); } });
}
// teste rápido do mapa: completar a lacuna; acertou, vira "já sabia"
const cleanAns = t => String(t || '').toLowerCase().replace(/[’']/g, "'").replace(/[^a-z' ]/g, ' ').replace(/\s+/g, ' ').trim();
function stepMapQuick(body, step) {
  step.k = step.k || 0; step.got = step.got || [];
  const ws = step.words;
  if (!ws.length || step.k >= ws.length) {
    const n = step.got.length;
    body.innerHTML = `<div class="s-kicker">Teste rápido</div><h2 class="one-line">${n} ${n === 1 ? 'virou' : 'viraram'} “já sabia”</h2>
      <p class="muted">${ws.length - n ? `${ws.length - n} ${ws.length - n === 1 ? 'fica' : 'ficam'} no mapa para aprender com calma.` : 'Você sabia todas!'} Dá para desfazer tocando na palavra no mapa.</p>
      ${n ? `<p class="small quick-got">${step.got.map(esc).join(', ')}</p>` : ''}
      <div class="s-actions"><button class="btn lang" id="nx">Voltar para o mapa</button></div>`;
    $('#nx', body).onclick = next; return;
  }
  const [word, pt, ex, exPt] = ws[step.k];
  body.innerHTML = `<div class="s-kicker">Teste rápido: ${step.k + 1} de ${ws.length}</div><h2 class="one-line">Complete a frase</h2>
    <p class="ex quick-ex">${blankOut(ex, word)}</p><p class="muted">${esc(exPt)}</p>
    <form id="qf" class="quick-f"><input id="qin" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" enterkeyhint="done" aria-label="Palavra que falta" placeholder="Digite a palavra">
      <div class="two-btn"><button type="button" class="btn ghost" id="qno">Não sei</button><button type="submit" class="btn lang" id="qok">Conferir</button></div></form>
    <div id="qfb" aria-live="polite"></div><div class="s-actions" id="qacts"></div>`;
  const inp = $('#qin', body); setTimeout(() => { try { inp.focus(); } catch {} }, 50);
  const done = right => {
    $('#qf', body).querySelectorAll('input, button').forEach(b => b.disabled = true);
    if (right) { setEnKnown(word, true); step.got.push(word); }
    $('#qfb', body).innerHTML = `<div class="fb ${right ? 'good' : 'soft'}"><b>${right ? 'Sabia! Marquei como “já sabia”.' : 'Sem problema: ela fica no mapa.'}</b><p class="small"><b>${esc(word)}</b> = ${esc(pt)}</p></div>`;
    $('#qacts', body).innerHTML = `<button class="btn lang" id="qnext">Continuar</button>`;
    $('#qnext', body).onclick = () => { step.k++; stepMapQuick(body, step); };
  };
  $('#qf', body).onsubmit = e => { e.preventDefault(); const a = cleanAns(inp.value); if (!a) return inp.focus(); done(a === cleanAns(word)); };
  $('#qno', body).onclick = () => done(false);
}
// estante: livros lidos fora do app
function books(lang) { return (load().books || []).filter(b => b.lang === lang && !b.removed); }
function shelfSection(sub, lang) {
  const bs = books(lang), now = bs.filter(b => !b.done), fin = bs.filter(b => b.done);
  const sug = LIVROS_SUGESTAO[lang];
  const row = b => `<button class="row" data-book="${esc(b.id)}"><span class="ic t-lav">${BOOK_IC}</span><span class="grow"><span class="title one-line">${esc(b.title)}</span><div class="sub x-sub">${b.pages ? `${b.pages} páginas lidas` : 'Ainda não começou'}${b.last ? ` · última vez ${fmtDayBR(b.last)}` : ''}</div></span><span style="color:var(--lang)">›</span></button>`;
  sub.insertAdjacentHTML('beforeend', `<h2 class="section-title" id="shelf">Minha estante</h2>
    <p class="muted small" style="margin:-6px 0 8px">Livros que você lê fora do app. Cada leitura conta nas horas de leitura e na sequência.</p>
    ${now.length ? `<div class="list">${now.map(row).join('')}</div>` : ''}
    <form class="list shelf-add" id="shelfadd"><div class="field"><label for="bk-t">Livro que você está lendo</label><input id="bk-t" required maxlength="80" autocomplete="off" placeholder="${lang === 'zh' ? 'ex.: um graded reader de HSK 1' : 'ex.: Little Women (A1)'}"></div><button class="btn soft small-btn" type="submit" style="width:100%">Pôr na estante</button></form>
    ${fin.length ? `<p class="muted small shelf-done">Lidos até o fim: ${fin.map(b => esc(b.title)).join(', ')}</p>` : ''}
    <details class="shelf-sug"><summary>Sugestões para começar</summary>${sug.map(([lv, t]) => `<p class="small"><b>${esc(lv)}:</b> ${esc(t)}</p>`).join('')}<p class="muted small">Livros graduados são feitos para quem está aprendendo: frases curtas e um nível em cada capa.</p></details>`);
  $('#shelfadd', sub).onsubmit = e => {
    e.preventDefault(); const t = $('#bk-t', sub).value.trim().slice(0, 80); if (!t) return;
    update(s => { s.books = [...(s.books || []), { id: 'b' + Date.now().toString(36), lang, title: t, pages: 0, done: false, at: new Date().toISOString() }]; });
    toast('Livro na estante'); render();
  };
  $$('[data-book]', sub).forEach(x => x.onclick = () => sheetBook(x.dataset.book));
}
function sheetBook(id) {
  const b = (load().books || []).find(x => x.id === id); if (!b) return;
  const { el, close } = rotSheet(b.title, `
    <p class="muted small rot-p">${b.pages ? `Você já leu ${b.pages} páginas.` : 'Registre o quanto leu hoje.'} Conta como leitura no seu dia.</p>
    <b class="rot-l">Páginas lidas hoje</b>${stepper('bk-p', 5, 1, 100, 1, 'pág.')}
    <b class="rot-l">Quanto tempo</b>${stepper('bk-m', 15, 5, 180, 5, 'min')}
    <button class="btn lang rot-save" id="bk-save">Salvar leitura</button>
    <button class="btn soft" id="bk-end" style="width:100%;margin-top:8px">Terminei o livro</button>
    <button class="link-btn bk-del" id="bk-del">Tirar da estante</button>`);
  wireSteppers(el);
  const upd = f => update(s => { s.books = (s.books || []).map(x => x.id === id ? { ...x, ...f(x), at: new Date().toISOString() } : x); });
  $('#bk-save', el).onclick = () => {
    const pg = +$('#bk-p', el).textContent, min = +$('#bk-m', el).textContent;
    logOutside({ lang: b.lang, skill: 'leitura', min, what: `Livro: ${b.title} (${pg} pág.)`, day: dayKey() });
    upd(x => ({ pages: (x.pages || 0) + pg, last: dayKey() }));
    close(); toast(`${pg} páginas e ${min} min salvos.`); render();
  };
  $('#bk-end', el).onclick = () => { upd(() => ({ done: true, last: dayKey() })); close(); toast('Livro terminado! Que orgulho.'); render(); };
  $('#bk-del', el).onclick = e => {
    const bt = e.currentTarget; if (!bt.dataset.sure) { bt.dataset.sure = '1'; bt.textContent = 'Toque de novo para tirar da estante'; return; }
    upd(() => ({ removed: true })); close(); toast('Tirado da estante. As leituras continuam contando.'); render(); };
}

// 4.19: como eu digo isso? (tradução natural; se for ambígua, 2 jeitos com uma nota)
const SAY_IC = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M4 5.5h10v7H8l-4 3z"/><path d="M14 9.5h6v7h-2.5l-3.5 2.5v-2.5H14"/></svg>';
function sheetSay(lang) {
  const zh = lang === 'zh';
  if (!geminiKey()) { const { el } = rotSheet('Como eu digo isso?', `<p class="rot-p">Para usar, coloque a sua chave do Gemini em Progresso.</p><button class="btn lang rot-save" id="sy-key">Ir para Progresso</button>`); $('#sy-key', el).onclick = () => { el.remove(); location.hash = '#/progresso'; }; return; }
  const { el } = rotSheet('Como eu digo isso?', `
    <p class="muted small rot-p">Escreva em português do jeito que você falaria. Se quiser, conte onde vai usar.</p>
    <b class="rot-l">O que você quer dizer</b><textarea id="sy-pt" class="rot-ta" rows="2" maxlength="300" placeholder="Ex.: Pode me trazer a conta, por favor?"></textarea>
    <b class="rot-l">Onde (se quiser)</b><input id="sy-ctx" class="rot-in" maxlength="120" autocomplete="off" placeholder="Ex.: num restaurante, com uma amiga">
    <button class="btn lang rot-save" id="sy-go">Ver como se diz</button><div id="sy-out" aria-live="polite"></div>`);
  $('#sy-go', el).onclick = async () => {
    const pt = $('#sy-pt', el).value.trim(), ctx = $('#sy-ctx', el).value.trim(), out = $('#sy-out', el), go = $('#sy-go', el);
    if (!pt) { $('#sy-pt', el).focus(); return; }
    go.disabled = true; out.innerHTML = '<p class="muted small" style="margin-top:16px">Pensando no jeito natural...</p>';
    try {
      const r = await geminiChat(`Translate from Brazilian Portuguese to ${zh ? 'Mandarin Chinese (simplified characters, everyday spoken style, simple words)' : 'natural British English'}. Aim for natural, idiomatic usage, the way a native speaker would really say it in that situation. If the sentence is ambiguous, give the 2 most likely versions; otherwise give just 1. Return only JSON: {"options":[{"text":"...",${zh ? '"py":"pinyin with tone marks",' : ''}"note":"uma linha em português: quando usar ou o que muda"}]}`,
        [{ role: 'user', text: (ctx ? `Situação: ${ctx}\n` : '') + `Frase: ${pt}` }]);
      const ops = (r.options || []).filter(o => o && o.text).slice(0, 2);
      if (!ops.length) throw new Error('Não consegui agora. Tente de novo.');
      out.innerHTML = ops.map((o, i) => `<div class="say-op"><p class="say-t"${zh ? ' style="font-family:var(--hanzi)"' : ''}>${esc(o.text)}</p>${o.py ? `<p class="py small">${esc(o.py)}</p>` : ''}${o.note ? `<p class="muted small">${esc(o.note)}</p>` : ''}
        <div class="two-btn"><button class="btn soft" data-syp="${i}">Ouvir</button><button class="btn ghost" data-sys="${i}">Guardar</button></div></div>`).join('');
      $$('[data-syp]', out).forEach(b => b.onclick = () => sayBtn(b, ops[+b.dataset.syp].text, lang, zh ? 0.85 : 0.95));
      $$('[data-sys]', out).forEach(b => b.onclick = () => {
        const o = ops[+b.dataset.sys];
        update(s => { if (zh) { s.zhMine = s.zhMine || []; if (!s.zhMine.some(x => x[0] === o.text)) s.zhMine.unshift([o.text, o.py || '', pt]); } else { s.customShadow = s.customShadow || []; if (!s.customShadow.some(x => x[0] === o.text)) s.customShadow.unshift([o.text, pt]); } });
        b.disabled = true; b.textContent = 'Guardada'; toast(zh ? 'Guardada em Frases' : 'Guardada no Shadowing');
      });
    } catch (e) { out.innerHTML = `<p class="small" style="margin-top:16px;color:var(--rose)">${esc(e.message || 'Não deu certo agora.')}</p>`; }
    go.disabled = false; go.textContent = 'Ver de novo';
  };
}

function stepSpeakMin(body, step) {
  langPick(body, '1 minuto falando sozinha', 'Fale em voz alta, do seu jeito. Pode repetir as frases da cola.', lang => {
    const cola = pickSentences(lang, 8), ww = weekWords(lang).slice(0, 8);
    const narrar = `<div class="cola narr">${NARRAR[lang].map(x => `<div class="cola-l"><b${lang === 'zh' ? ' style="font-family:var(--hanzi)"' : ''}>${esc(x[0])}</b>${x.length > 2 ? `<span class="py small">${esc(x[1])}</span>` : ''}<small class="muted">${esc(x[x.length - 1])}</small></div>`).join('')}${ww.length ? `<p class="small narr-ww"><b>Palavras suas da semana:</b> <span${lang === 'zh' ? ' style="font-family:var(--hanzi)"' : ''}>${ww.map(esc).join(', ')}</span></p>` : ''}</div>`;
    body.innerHTML = `<div class="s-kicker">1 minuto falando sozinha</div><h2>Fale em voz alta</h2>
      <p class="muted small">Errar faz parte. O que conta é mover a boca no idioma.</p>
      <div class="rot-chips spk-mode"><button class="chip" data-sm="cola" aria-pressed="true">Com a cola</button><button class="chip" data-sm="narrar" aria-pressed="false">Narrar o agora</button></div>
      <p class="muted small spk-tip" id="sptip" hidden>Conte o que você está fazendo agora, onde está e o que vai fazer depois. Use o que você já sabe.</p>
      <div id="spbox"><div class="cola">${cola.length ? cola.map(x => `<div class="cola-l"><b${lang === 'zh' ? ' style="font-family:var(--hanzi)"' : ''}>${esc(x.text)}</b>${x.py ? `<span class="py small">${esc(x.py)}</span>` : ''}<small class="muted">${esc(x.pt)}</small></div>`).join('') : `<p class="muted">${lang === 'zh' ? 'Comece com: 你好！我叫' + esc(myName()) + '。我是巴西人。' : "Start with: Hi, I'm " + esc(myName()) + ". I'm from Brazil."}</p>`}</div>
      </div><div class="spk-timer" id="sclock">1:00</div>
      <div class="s-actions" style="display:grid;gap:8px"><button class="btn lang rs-btn" id="sgo">${ICON.mic} Começar a falar</button><div id="sres"></div></div>`;
    const colaHtml = $('#spbox', body).innerHTML;
    $$('[data-sm]', body).forEach(c => c.onclick = () => { const n = c.dataset.sm === 'narrar'; $$('[data-sm]', body).forEach(x => x.setAttribute('aria-pressed', x === c)); $('#spbox', body).innerHTML = n ? narrar : colaHtml; $('#sptip', body).hidden = !n; });
    let rec = null, iv = null, t0 = 0;
    const stop = async () => {
      clearInterval(iv); if (!rec) return; const r = rec; rec = null; S.rec = null;
      $('#sgo').disabled = true; await r.stop(); const blob = r.blob, secs = Math.round((Date.now() - t0) / 1000);
      if (secs >= 10) update(s => { s.speakLog = s.speakLog || {}; s.speakLog[dayKey()] = Math.max(secs, s.speakLog[dayKey()] || 0); });
      const url = blob ? URL.createObjectURL(blob) : '';
      $('#sres').innerHTML = `<div class="fb good"><b>${secs >= 50 ? 'Um minuto inteiro! ✦' : secs >= 10 ? `${secs} segundos falando ✦` : 'Foi rapidinho. Tente falar um pouco mais.'}</b>
        ${url ? `<button class="btn soft small-btn" id="smine" style="margin-top:8px;width:100%">Ouvir a minha voz</button>` : ''}<button class="btn soft small-btn" id="sheard" style="margin-top:8px;width:100%">O que o app entendeu</button><p class="small" id="sht"></p></div>`;
      $('#sgo').disabled = false; $('#sgo').innerHTML = `${ICON.mic} Falar de novo`;
      const m = $('#smine'); if (m) m.onclick = () => { const a = new Audio(url); a.play().catch(() => {}); };
      $('#sheard').onclick = async e => { e.currentTarget.disabled = true; $('#sht').textContent = 'Ouvindo...'; try { const tr = await transcribe(blob, lang); $('#sht').textContent = tr.text ? 'Eu ouvi: ' + tr.text : 'Não entendi as palavras, mas valeu o treino.'; } catch (x) { $('#sht').textContent = x && x.silent ? 'Não ouvi a sua voz.' : 'Não deu para ouvir agora.'; } };
      S.cleanup = () => { try { url && URL.revokeObjectURL(url); } catch {} };
    };
    $('#sgo').onclick = async () => {
      if (rec) return stop();
      rec = new Recorder(); S.rec = rec;
      try { await rec.start(); } catch { rec = null; S.rec = null; return toast('Permita o microfone para gravar.'); }
      t0 = Date.now(); $('#sgo').classList.add('live'); $('#sgo').innerHTML = `${ICON.stop} Parar`; $('#sres').innerHTML = '';
      iv = setInterval(() => { const left = Math.max(0, SPEAK_SECS - Math.round((Date.now() - t0) / 1000)); const c = $('#sclock'); if (c) c.textContent = `${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}`; if (!left) { $('#sgo').classList.remove('live'); stop(); } }, 250);
    };
    S.cleanup = () => { clearInterval(iv); };
  });
}

// mãos ocupadas: toca a frase, espera ela repetir e segue sozinho, sem tocar na tela
function stepHandsFree(body, step) {
  langPick(body, 'Mãos ocupadas', 'O app fala, você repete em voz alta e ele segue sozinho. Bom para lavar louça ou tomar banho.', async lang => {
    const items = pickSentences(lang, 12);
    if (!items.length) { body.innerHTML = `<div class="empty"><b>Ainda não há frases suas aqui</b><p class="muted">Faça alguns treinos e volte.</p></div><div class="s-actions"><button class="btn lang" id="nx">Voltar</button></div>`; $('#nx').onclick = next; return; }
    prefetchAudio(items.map(x => [x.text, lang]));
    let lock = null, paused = false, alive = true, k = 0;
    try { lock = await navigator.wakeLock?.request('screen'); } catch {}
    S.cleanup = () => { alive = false; stopSpeaking(); try { lock && lock.release(); } catch {} };
    const wait = ms => new Promise(r => { const t0 = Date.now(); const iv = setInterval(() => { if (!alive || (!paused && Date.now() - t0 >= ms)) { clearInterval(iv); r(); } }, 150); });
    const paint = (x, phase) => {
      body.innerHTML = `<div class="s-kicker">Mãos ocupadas: ${k + 1} de ${items.length}</div>
        <div class="hf-card"><p class="hf-text"${lang === 'zh' ? ' style="font-family:var(--hanzi)"' : ''}>${esc(x.text)}</p>${x.py ? `<p class="py">${esc(x.py)}</p>` : ''}<p class="muted">${esc(x.pt)}</p></div>
        <p class="hf-phase">${esc(phase)}</p>
        <div class="s-actions two-btn"><button class="btn soft" id="hfp">${paused ? 'Continuar' : 'Pausar'}</button><button class="btn ghost" id="hfs">Parar</button></div>`;
      $('#hfp').onclick = () => { paused = !paused; $('#hfp').textContent = paused ? 'Continuar' : 'Pausar'; if (paused) stopSpeaking(); };
      $('#hfs').onclick = () => { alive = false; stopSpeaking(); next(); };
    };
    for (; k < items.length && alive; k++) {
      const x = items[k], gap = Math.max(2500, (lang === 'zh' ? x.text.length * 650 : x.text.split(/\s+/).length * 600) + 1200);
      paint(x, 'Escute');
      await speak(x.text, lang, 0.9); await wait(400);
      if (!alive) break; paint(x, 'Agora você: repita em voz alta'); await wait(gap);
      if (!alive) break; paint(x, 'Mais uma vez'); await speak(x.text, lang, 0.9); await wait(gap);
    }
    if (alive) { alive = false; try { lock && lock.release(); } catch {} next(); }
  });
}

// ================================================================ base do mandarim: peças, ouvido e melodia
// historinha e peças de cada caractere da palavra (para associar o desenho ao significado)
// palavras do HSK 1 que usam o caractere: as que ela já aprendeu primeiro
function familyOf(ch) {
  const z = load().zhNext;
  return HSK1.map((w, i) => ({ w, i })).filter(x => x.w[0].length > 1 && x.w[0].includes(ch)).sort((a, b) => (a.i >= z) - (b.i >= z) || a.i - b.i).slice(0, 5).map(x => ({ hz: x.w[0], py: x.w[1], pt: x.w[2], known: x.i < z }));
}
function familyHtml(word) {
  const rows = [...new Set([...word])].map(ch => ({ ch, fam: familyOf(ch).filter(f => f.hz !== word) })).filter(r => r.fam.length);
  if (!rows.length) return '';
  return `<div class="family">${rows.map(r => `<p class="fam-t">Família do ${esc(r.ch)}</p><div class="fam-list">${r.fam.map(f => `<button class="fam-w${f.known ? '' : ' later'}" data-fam="${esc(f.hz)}"><b>${esc(f.hz)}</b><span class="py">${esc(f.py)}</span><small>${esc(f.pt)}${f.known ? '' : ' · ainda vai aprender'}</small></button>`).join('')}</div>`).join('')}</div>`;
}
function wireFamily(box) { $$('[data-fam]', box).forEach(b => b.onclick = () => sayBtn(b, b.dataset.fam, 'zh', 0.85)); }
function soundHintHtml(ch) {
  const h = SOUND_HINT[ch]; if (!h) return '';
  return `<span class="sound-hint">🔊 Pista de som: ${esc(h[0])} (${esc(h[1])}) ${h[2] === 'igual' ? 'dá o som' : 'dá um som parecido'}</span>`;
}
function storyHtml(word) {
  const parts = [...word].filter(ch => CHAR_STORY[ch] || SOUND_HINT[ch]);
  if (!parts.length) return '';
  return `<div class="story">${parts.map(ch => { const c = CHAR_STORY[ch] || { p: [], s: '' };
    return `<div class="story-row"><span class="story-hz">${esc(ch)}</span><span class="grow">${c.p.length ? `<span class="pieces">${c.p.map(p => { const i = pieceInfo(p); return `<span class="piece"><b>${esc(p)}</b>${i.e ? `<i>${i.e}</i>` : ''}<small>${esc(i.m)}</small></span>`; }).join('<span class="plus">+</span>')}</span>` : ''}${c.s ? `<span class="story-txt">${esc(c.s)}</span>` : ''}${soundHintHtml(ch)}</span></div>`; }).join('')}</div>`;
}
// Jogo das peças, devagar: primeiro uma aula que apresenta poucas peças (como para uma criança),
// depois o jogo só com as peças que ela já viu e os caracteres que ela já aprendeu.
const BASE_PIECES = ['人', '口', '女', '子', '日', '月', '木', '心', '目', '门', '马', '宀', '亻', '氵', '艹', '讠'];
function piecesOrder() {
  const s = load();
  const learnedChars = [...new Set(HSK1.slice(0, s.zhNext).flatMap(w => [...w[0]]))];
  const fromLearned = learnedChars.flatMap(ch => (CHAR_STORY[ch] ? CHAR_STORY[ch].p : [])).filter(p => PIECES[p]);
  // a forma inteira vem antes da forma de lado: 人 antes de 亻, 水 antes de 氵
  const withBase = fromLearned.flatMap(p => p === '亻' ? ['人', '亻'] : p === '氵' ? ['水', '氵'] : [p]);
  return [...new Set([...withBase, ...BASE_PIECES])];
}
function piecesTaught() { return load().piecesSeen || []; }
function stepPieces(body, step) {
  document.getElementById('session').dataset.lang = 'zh';
  const s0 = load();
  const taught0 = piecesTaught();
  const toTeach = piecesOrder().filter(p => !taught0.includes(p)).slice(0, 3);
  const learnedChars = [...new Set(HSK1.slice(0, s0.zhNext).flatMap(w => [...w[0]]))];
  const containing = p => learnedChars.concat([...new Set(HSK1.slice(s0.zhNext, s0.zhNext + 6).flatMap(w => [...w[0]]))]).filter(ch => CHAR_STORY[ch] && CHAR_STORY[ch].p.includes(p)).slice(0, 3);
  const meanOf = ch => { const w = HSK1.find(x => x[0] === ch) || HSK1.find(x => x[0].includes(ch)); return w ? w[2] : ''; };
  let phase = taught0.length ? 'teach' : 'intro', ti = 0;
  const show = () => {
    // 0) o que são as peças (só na primeira vez)
    if (phase === 'intro') {
      body.innerHTML = `<div class="s-kicker">Aula das peças</div><h2 class="one-line">Caracteres são feitos de peças</h2>
        <div class="lesson-card"><p>Pense num Lego. 🧱 Cada caractere chinês é montado com pecinhas.</p>
        <p>E cada pecinha começou como um <b>desenho</b>: 口 era uma boca 👄, 木 era uma árvore 🌳, 女 era uma mulher 👩.</p>
        <p>Quando você conhece as peças, o caractere deixa de ser um rabisco e vira uma historinha:</p>
        <div class="story-row" style="margin-top:8px"><span class="story-hz">好</span><span class="grow"><span class="pieces"><span class="piece"><b>女</b><i>👩</i><small>mulher</small></span><span class="plus">+</span><span class="piece"><b>子</b><i>👶</i><small>criança</small></span></span><span class="story-txt">Uma mulher com seu filho no colo: isso é <b>bom</b>.</span></span></div>
        <p style="margin-top:8px">Hoje você vai conhecer ${toTeach.length} peças. Sem pressa.</p></div>
        <div class="s-actions"><button class="btn lang" id="nx">Vamos lá</button></div>`;
      $('#nx').onclick = () => { phase = 'teach'; show(); };
      return;
    }
    // 1) aula: uma peça por vez
    if (phase === 'teach' && ti < toTeach.length) {
      const p = toTeach[ti], inf = PIECES[p], cs = containing(p);
      body.innerHTML = `<div class="s-kicker">Peça nova ${ti + 1} de ${toTeach.length}</div>
        <div class="lesson-piece"><span class="lp-hz">${esc(p)}</span><span class="lp-emoji">${inf.e}</span></div>
        <h2 class="one-line" style="text-align:center">${esc(p)} = ${esc(inf.m)}</h2>
        <div class="lesson-card"><p>${esc(PIECE_HOW[p] || inf.note || '')}</p>
        ${cs.length ? `<p class="muted small" style="margin-top:8px">Ela aparece em:</p><div class="pieces" style="margin-top:8px">${cs.map(ch => `<span class="piece"><b>${esc(ch)}</b><small>${esc(meanOf(ch))}</small></span>`).join('')}</div>` : ''}</div>
        <div class="s-actions"><button class="btn lang" id="nx">Entendi</button></div>`;
      $('#nx').onclick = () => { update(s => { s.piecesSeen = [...new Set([...(s.piecesSeen || []), p])]; }); ti++; show(); };
      return;
    }
    // 2) jogo: só com o que ela já viu
    return play();
  };
  const play = () => {
    const taught = piecesTaught();
    const build = learnedChars.filter(ch => CHAR_STORY[ch] && CHAR_STORY[ch].p.length >= 2 && CHAR_STORY[ch].p.every(p => taught.includes(p)));
    const rounds = [];
    const recent = [...toTeach, ...shuffle(taught.filter(p => !toTeach.includes(p)))].slice(0, 5);
    if (taught.length >= 3) recent.forEach(p => rounds.push({ t: 'piece', p }));
    shuffle(build).slice(0, 3).forEach(ch => rounds.push({ t: 'build', ch }));
    if (!rounds.length) { body.innerHTML = `<div class="empty" style="margin-top:32px"><b>Aula feita!</b>Amanhã tem mais peças. O jogo de montar começa quando você aprender um caractere feito de peças que já viu.</div><div class="s-actions"><button class="btn lang" id="nx">Concluir</button></div>`; $('#nx').onclick = () => next(); return; }
    let k = 0, right = 0;
    const round = () => {
      if (k >= rounds.length) { toast(`${right} de ${rounds.length} certas`); return next(); }
      const r = rounds[k];
      if (r.t === 'piece') {
        const info = PIECES[r.p];
        const opts = shuffle([r.p, ...shuffle(taught.filter(x => x !== r.p && PIECES[x] && PIECES[x].m !== info.m)).slice(0, 2)]);
        body.innerHTML = `<div class="s-kicker">Jogo das peças: ${k + 1} de ${rounds.length}</div><h2>Qual peça é ${info.e} ${esc(info.m)}?</h2>
          <div class="quiz pieces-quiz" style="margin-top:16px">${opts.map(o => `<button class="q-o hz-o" data-o="${esc(o)}">${esc(o)}</button>`).join('')}</div><div id="pfb"></div>`;
        $$('[data-o]').forEach(b => b.onclick = () => { const ok = b.dataset.o === r.p; if (ok) right++; trackAcc(ok); b.classList.add(ok ? 'right' : 'wrong'); if (!ok) $(`[data-o="${r.p}"]`).classList.add('right'); $$('[data-o]').forEach(x => x.disabled = true);
          $('#pfb').innerHTML = `<div class="fb ${ok ? 'good' : 'bad'}"><b>${esc(r.p)} = ${info.e} ${esc(info.m)}</b><p class="small">${esc(PIECE_HOW[r.p] || '')}</p></div><div class="s-actions"><button class="btn lang" id="nx">Continuar</button></div>`; $('#nx').onclick = () => { k++; round(); }; });
      } else {
        const c = CHAR_STORY[r.ch]; const w = HSK1.find(x => x[0] === r.ch) || HSK1.find(x => x[0].includes(r.ch));
        const extra = shuffle(taught.filter(p => !c.p.includes(p) && PIECES[p])).slice(0, 3);
        const tiles = shuffle([...c.p, ...extra]); const picked = [];
        const draw = () => {
          body.innerHTML = `<div class="s-kicker">Jogo das peças: ${k + 1} de ${rounds.length}</div><h2>Monte o caractere</h2>
            <p class="build-pt">${w ? `${esc(w[2])} · <span class="py">${esc(w[1])}</span>` : ''}</p>
            <p class="muted small">Você já aprendeu este caractere. Toque nas ${c.p.length} peças dele.</p>
            <div class="pieces pick" style="margin:16px 0">${tiles.map((p, i) => { const inf = pieceInfo(p); return `<button class="piece btn-piece${picked.includes(i) ? ' on' : ''}" data-pi="${i}"><b>${esc(p)}</b>${inf.e ? `<i>${inf.e}</i>` : ''}<small>${esc(inf.m)}</small></button>`; }).join('')}</div><div id="pfb"></div>`;
          $$('[data-pi]').forEach(b => b.onclick = () => { const i = +b.dataset.pi; const at = picked.indexOf(i); if (at >= 0) picked.splice(at, 1); else picked.push(i); if (picked.length === c.p.length) check(); else draw(); });
        };
        const check = () => {
          const ok = picked.map(i => tiles[i]).sort().join('') === [...c.p].sort().join(''); if (ok) right++; trackAcc(ok);
          $('#pfb').innerHTML = `<div class="fb ${ok ? 'good' : 'bad'}"><div class="story-row" style="margin:0"><span class="story-hz">${esc(r.ch)}</span><span class="grow"><b>${ok ? 'Isso!' : 'Quase. As peças são:'}</b> ${c.p.map(esc).join(' + ')}<span class="story-txt">${esc(c.s)}</span></span></div></div><div class="s-actions"><button class="btn lang" id="nx">Continuar</button></div>`;
          $$('[data-pi]').forEach(b => b.disabled = true); $('#nx').onclick = () => { k++; round(); };
        };
        draw();
      }
    };
    round();
  };
  show();
}

// treino de ouvido por níveis: começa com tons bem diferentes e vai juntando
const EAR_LEVELS = [
  { name: '1º ou 4º', tones: [1, 4], hint: 'Reto lá em cima ou descendo forte?' },
  { name: '2º ou 3º', tones: [2, 3], hint: 'Subindo como pergunta, ou descendo e voltando?' },
  { name: '1º ou 2º', tones: [1, 2], hint: 'Reto ou subindo?' },
  { name: '3º ou 4º', tones: [3, 4], hint: 'Bem baixinho ou descendo forte?' },
  { name: 'Os quatro', tones: [1, 2, 3, 4], hint: 'Agora todos juntos.' },
];
function earLevel() { return Math.min(EAR_LEVELS.length - 1, load().earLvl || 0); }
function stepEar(body, step) {
  document.getElementById('session').dataset.lang = 'zh';
  const L = EAR_LEVELS[step.lvl];
  const items = shuffle(TONE_SETS.flat().filter(x => L.tones.includes(x[2]))).slice(0, step.n || 10);
  prefetchAudio(items.map(x => [x[0], 'zh']));
  let k = 0, right = 0;
  const ask = () => {
    if (k >= items.length) {
      const pass = right >= Math.ceil(items.length * 0.8);
      if (pass && step.lvl === earLevel() && step.lvl < EAR_LEVELS.length - 1) update(s => { s.earLvl = step.lvl + 1; });
      body.innerHTML = `<div class="s-kicker">Treino de ouvido: ${esc(L.name)}</div><h2 class="one-line">Você acertou ${right} de ${items.length}</h2>
        <p style="margin:8px 0 16px">${pass ? (step.lvl < EAR_LEVELS.length - 1 ? `Passou! O próximo nível é <b>${esc(EAR_LEVELS[step.lvl + 1].name)}</b>.` : 'Você separa os quatro tons. Muito bem!') : `Para passar de nível são ${Math.ceil(items.length * 0.8)} de ${items.length}. Repita este nível: o ouvido aprende com repetição.`}</p>
        <div class="s-actions"><button class="btn lang" id="nx">Concluir</button></div>`;
      $('#nx').onclick = () => next(); return;
    }
    const [hz, py, tone] = items[k];
    body.innerHTML = `<div class="s-kicker">Ouvido · ${esc(L.name)}: ${k + 1} de ${items.length}</div>
      <h2>Qual tom você ouviu?</h2><p class="muted small">${esc(L.hint)}</p>
      <div class="audio-row" style="margin:24px 0"><div class="audio-item"><button class="round" id="say" aria-label="Ouvir">${ICON.play}</button><div class="round-label">Ouvir</div></div><div class="audio-item"><button class="round" id="slow" aria-label="Devagar">${ICON.slow}</button><div class="round-label">Devagar</div></div></div>
      <div class="tone-grid${L.tones.length === 2 ? ' two' : ''}">${L.tones.map(t => `<button class="tone-btn" data-t="${t}"><svg viewBox="0 0 56 30"><path d="${TONE_PATH[t]}"/></svg><b>${TONE_INFO[t].name}</b><span>${TONE_INFO[t].hint}</span></button>`).join('')}</div>
      <div class="feedback" id="fb" aria-live="polite"></div><div class="s-actions" id="acts"><button class="btn ghost" id="dunno">Não sei</button></div>`;
    $('#say').onclick = e => sayBtn(e.currentTarget, hz, 'zh');
    $('#slow').onclick = e => sayBtn(e.currentTarget, hz, 'zh', 0.6);

    sayBtn($('#say'), hz, 'zh');
    let answered = false;
    const answer = b => {
      if (answered) return; answered = true;
      const ok = !!b && +b.dataset.t === tone; if (ok) right++; trackAcc(ok);
      if (b) b.classList.add(ok ? 'right' : 'wrong'); if (!ok) $(`[data-t="${tone}"]`).classList.add('right');
      if (!b) setTimeout(() => sayBtn($('#slow'), hz, 'zh', 0.6), 300);
      $('#fb').innerHTML = `<p>${ok ? 'Isso.' : `Era o ${TONE_INFO[tone].name}.${b ? '' : ' Escute de novo, devagar.'}`}</p><span class="hz">${esc(hz)}</span><span class="py">${esc(py)}</span>${toneMean(hz) ? `<p class="tone-mean">${esc(hz)} ${esc(py)} = ${esc(toneMean(hz))}</p>` : ''}`;
      $('#acts').innerHTML = `<button class="btn ghost" id="again">Ouvir de novo</button><button class="btn lang" id="nx">Próximo</button>`;
      $('#again').onclick = e => sayBtn(e.currentTarget, hz, 'zh', 0.7);
      $('#nx').onclick = () => { k++; ask(); };
    };
    $$('[data-t]').forEach(b => b.onclick = () => answer(b));
    $('#dunno').onclick = () => answer(null);
  };
  ask();
}

// falar o tom: a linha da voz dela vai sendo desenhada ao vivo por cima da forma certa
function stepToneSpeak(body, step) {
  document.getElementById('session').dataset.lang = 'zh';
  // primeiro as sílabas que ficaram para revisar (puladas ou abaixo de 60%)
  const all = TONE_SETS.flat(), revw = (load().toneReview || []).map(h => all.find(x => x[0] === h)).filter(Boolean).slice(0, 4);
  const base = step.draw ? [...TONE_SETS[0].slice(0, 4), ...shuffle(TONE_SETS.slice(1, 4).flat()).slice(0, 4)] : shuffle(TONE_SETS.slice(0, 4).flat()).slice(0, 6);
  const items = step.items || [...revw, ...base.filter(x => !revw.some(r => r[0] === x[0]))].slice(0, Math.max(base.length, revw.length + 4));
  const nRev = step.items ? 0 : revw.length;
  const toReview = (hz, add) => update(s => { const r = new Set(s.toneReview || []); add ? r.add(hz) : r.delete(hz); s.toneReview = [...r].slice(-20); });
  prefetchAudio(items.map(x => [x[0], 'zh']));
  let k = 0;
  const show = () => {
    if (k >= items.length) return next();
    const [hz, py, tone] = items[k];
    let fails = 0;
    let passed = false;
    body.innerHTML = `<div class="s-kicker">${step.draw ? 'Área do tom' : 'Falar o tom'}: ${k + 1} de ${items.length}${k < nRev ? ' · revisão' : ''}</div>
      <div class="tone-target"><span class="big-hz">${esc(hz)}</span><span><b class="py" style="font-size:1.6rem">${esc(py)}</b>${toneMean(hz) ? `<span class="tone-mean" style="display:block">${esc(toneMean(hz))}</span>` : ''}<span class="muted small">${TONE_INFO[tone].name}: ${esc(TONE_INFO[tone].hint)}</span></span></div>
      <div id="pg">${liveSvg([], tone)}</div>
      <div class="t-level" aria-hidden="true"><span id="tlvl"></span></div>
      <p class="muted small" style="text-align:center;margin:-4px 0 10px">Tracejado: a forma certa. A linha cheia é a sua voz, desenhada enquanto você fala.</p>
      <div class="audio-row" style="margin:8px 0 16px"><div class="audio-item"><button class="round" id="say" aria-label="Ouvir">${ICON.play}</button><div class="round-label">Ouvir</div></div><div class="audio-item"><button class="round" id="slow" aria-label="Devagar">${ICON.slow}</button><div class="round-label">Devagar</div></div></div>
      <button class="btn lang rs-btn" id="trec">${ICON.mic} Falar</button>
      <div id="tfb" aria-live="polite"></div>
      <div class="s-actions"><button class="btn ghost" id="nx">${k + 1 < items.length ? 'Pular esta' : 'Concluir'}</button></div>`;
    $('#say').onclick = e => sayBtn(e.currentTarget, hz, 'zh');
    $('#slow').onclick = e => sayBtn(e.currentTarget, hz, 'zh', 0.6);
    sayBtn($('#say'), hz, 'zh');
    const goOn = () => { cleanup(); if (!passed) toReview(hz, true); k++; show(); };
    $('#nx').onclick = goOn;
    let stream = null, rec = null, stopLive = () => {}, tmr = null, busy = false, points = [], track = [], t0 = 0;
    const endBare = () => { if (!rec && stream) { stream.getTracks().forEach(t => t.stop()); setAudioSession('playback'); } stream = null; };
    const cleanup = () => { clearTimeout(tmr); stopLive(); stopLive = () => {}; busy = false; if (rec) { const r = rec; rec = null; r.stop().catch(() => {}); } endBare(); if (S) S.rec = null; };
    const finishRec = async () => {
      if (!busy) return; busy = false; clearTimeout(tmr); stopLive(); stopLive = () => {};
      const b = $('#trec'); b.disabled = true; b.innerHTML = 'Medindo a melodia...'; b.classList.remove('live');
      let blob = null;
      if (rec) { const r = rec; rec = null; try { await r.stop(); blob = r.blob; } catch {} }
      endBare(); if (S) S.rec = null;
      let c = null;
      try { if (blob && blob.size) c = contour(pitchTrack(await toMono16k(blob))); } catch {}
      if (!c) c = contour(track); // sem gravação: usa a melodia medida ao vivo
      const g = guessTone(c), sc = toneScore(c, tone);
      if (c) $('#pg').innerHTML = contourSvg(c, tone);
      const ok = !!c && sc >= TONE_PASS; trackAcc(ok);
      if (ok) { passed = true; toReview(hz, false); }
      update(s => { s.toneBest = Math.max(s.toneBest || 0, sc); });
      update(s => { s.toneSpeak = s.toneSpeak || { n: 0, ok: 0 }; s.toneSpeak.n++; if (ok) s.toneSpeak.ok++; });
      if (!ok) fails++;
      const third = !ok && fails >= 3;
      const scoreHtml = c ? `<div class="t-score"><div class="fb-head"><b>Você acertou ${sc}%</b><span class="small muted">passa com ${TONE_PASS}%</span></div><div class="t-bar"><span style="width:${sc}%"></span><i style="left:${TONE_PASS}%"></i></div></div>` : '';
      $('#tfb').innerHTML = `<div class="fb ${ok ? 'good' : 'bad'}">${scoreHtml}<b>${ok ? (sc >= 85 ? 'Lindo! Dentro do ' : 'Passou! Dentro do ') + TONE_INFO[tone].name : third ? 'Ouça com atenção e imite' : c ? 'Ainda fora do ' + TONE_INFO[tone].name : 'Tente de novo'}</b><p class="small">${c ? (ok ? '' : esc(g.tone && g.tone !== tone ? `Saiu mais parecido com o ${TONE_INFO[g.tone].name}. ` : '') + esc(TONE_TIP[tone])) : esc(g.why)}</p>${third ? '<p class="small">Vou tocar o som certo devagar. Escute a melodia e fale igual.</p>' : ''}${!ok && c ? '<p class="small muted">Se pular, esta sílaba volta na próxima vez.</p>' : ''}</div>`;
      if (third) { fails = 0; setTimeout(() => sayBtn($('#slow'), hz, 'zh', 0.6), 400); }
      if (ok) $('#nx').textContent = k + 1 < items.length ? 'Próxima sílaba' : 'Concluir';
      b.disabled = false; b.innerHTML = `${ICON.mic} Falar de novo`;
    };
    $('#trec').onclick = async () => {
      if (busy) return finishRec();
      stopSpeaking();
      try {
        if (Recorder.supported()) { rec = new Recorder({ raw: true }); await rec.start(); stream = rec.stream; }
        else { setAudioSession('play-and-record'); stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } }); }
      } catch { rec = null; endBare(); return toast('Permita o microfone para gravar. Se não der agora, toque em "Pular esta".'); }
      busy = true; points = []; track = []; t0 = performance.now();
      if (S) S.rec = { release: () => cleanup() };
      $('#tfb').innerHTML = '';
      $('#trec').innerHTML = `${ICON.stop} Pronto`; $('#trec').classList.add('live');
      let draw = 0, heardVoice = false;
      const ac = audioCtx(stream);
      stopLive = livePitch(stream, (hzv, lvl) => {
        const bar = $('#tlvl'); if (bar) bar.style.width = Math.round((lvl || 0) * 100) + '%';
        if (hzv) heardVoice = true;
        const t = (performance.now() - t0) / 1000;
        track.push(hzv);
        const prev = points.filter(p => p.st != null);
        let st = null;
        if (hzv) { const ref = prev.length ? prev[0].hz0 : hzv; st = 12 * Math.log2(hzv / ref); if (prev.length && Math.abs(st - prev[prev.length - 1].st) > 7) st = prev[prev.length - 1].st; }
        points.push({ t, st, hz0: prev.length ? prev[0].hz0 : hzv });
        if (++draw % 2 === 0) { const pg = $('#pg'); if (pg) pg.innerHTML = liveSvg(points, tone); }
      }, ac);
      tmr = setTimeout(() => finishRec(), 2500);
    };
  };
  show();
}
const TONE_TIP = {
  1: 'No 1º tom a voz fica alta e reta, como cantar uma nota comprida: "māāā".',
  2: 'No 2º tom a voz sobe, como quando nós perguntamos "hã?".',
  3: 'No 3º tom a voz desce bem baixo e depois sobe um pouquinho, como um "ah, é?" desconfiado.',
  4: 'No 4º tom a voz cai forte e rápido, como dar uma ordem: "Já!".',
};

// ================================================================ jogo da memória (mandarim)
// Pares: caractere de um lado, desenho + significado do outro. Só com o que ela já aprendeu.
const WORD_EMOJI = { '你': '👉', '好': '👍', '我': '🙋', '是': '✅', '不': '🚫', '很': '💯', '谢谢': '🙏', '再见': '👋', '吗': '❓', '他': '👨', '她': '👩', '我们': '👫', '人': '🧍', '叫': '📣', '什么': '🤷', '名字': '🏷️', '一': '1️⃣', '二': '2️⃣', '三': '3️⃣', '四': '4️⃣', '五': '5️⃣', '六': '6️⃣', '七': '7️⃣', '八': '8️⃣', '九': '9️⃣', '十': '🔟', '对不起': '🙇', '没关系': '👌', '不客气': '😊', '喜欢': '😍', '爱': '❤️', '有': '🤲', '没有': '🙅', '这': '👇', '那': '👉', '哪': '🤔', '哪儿': '📍', '谁': '🕵️', '在': '📍', '家': '🏠', '妈妈': '👩', '爸爸': '👨', '朋友': '🤝', '老师': '👩‍🏫', '学生': '🧑‍🎓', '中国': '🇨🇳', '汉语': '🀄', '说': '🗣️', '听': '👂', '看': '👀', '读': '📖', '写': '✍️', '字': '🔤', '学习': '📚', '吃': '🍽️', '喝': '🥤', '茶': '🍵', '水': '💧', '米饭': '🍚', '菜': '🥬', '水果': '🍎', '苹果': '🍏', '想': '💭', '去': '🚶‍♀️', '来': '🏃‍♀️', '回': '🔙', '做': '🛠️', '工作': '💼', '会': '🧠', '能': '💪' };
function memoryPool() {
  const s = load();
  const words = HSK1.slice(0, s.zhNext).map(w => ({ hz: w[0], py: w[1], m: w[2], e: WORD_EMOJI[w[0]] || '' }));
  const pcs = piecesTaught().filter(p => PIECES[p] && !words.some(w => w.hz === p)).map(p => ({ hz: p, py: '', m: PIECES[p].m, e: PIECES[p].e, piece: true }));
  return [...words, ...pcs];
}
function stepMemory(body, step) {
  document.getElementById('session').dataset.lang = 'zh';
  const pool = memoryPool();
  const pairsN = Math.min(pool.length, step.pairs || (load().memWins >= 3 ? 6 : 4));
  if (pairsN < 3) { body.innerHTML = `<div class="empty" style="margin-top:32px"><b>Falta um pouquinho</b>O jogo da memória usa o que você já aprendeu. Aprenda 3 palavras ou faça a aula das peças, e volte aqui.</div><div class="s-actions"><button class="btn lang" id="nx">Voltar</button></div>`; $('#nx').onclick = () => next(); return; }
  // as que ela mais precisa primeiro: palavras recentes e peças, misturadas
  const pick = shuffle([...pool.slice(-Math.max(pairsN, 8))]).slice(0, pairsN);
  prefetchAudio(pick.map(x => [x.hz, 'zh']));
  const cards = shuffle(pick.flatMap((x, i) => [{ id: i, side: 'hz', x }, { id: i, side: 'pic', x }]));
  let open = [], found = new Set(), moves = 0, lock = false;
  const t0 = Date.now();
  body.innerHTML = `<div class="s-kicker">Jogo da memória</div><h2 class="one-line">Ache os pares</h2>
    <p class="muted small">Caractere de um lado, desenho do outro. Quando achar o par, ouça a palavra.</p>
    <div class="mem-stats"><span id="mm">0 jogadas</span><span id="mf">0 de ${pairsN} pares</span></div>
    <div class="mem-grid${pairsN > 4 ? ' six' : ''}">${cards.map((c, i) => `<button class="mem" data-c="${i}" aria-label="Carta ${i + 1}"><span class="mem-in"><span class="mem-back">字</span><span class="mem-front">${c.side === 'hz' ? `<b class="mem-hz">${esc(c.x.hz)}</b>` : `<span class="mem-e">${c.x.e || '•'}</span><small>${esc(c.x.m)}</small>`}</span></span></button>`).join('')}</div>
    <div id="mmsg" class="mem-msg" aria-live="polite"></div>`;
  const el = i => body.querySelector(`[data-c="${i}"]`);
  $$('[data-c]', body).forEach(b => b.onclick = () => {
    const i = +b.dataset.c, c = cards[i];
    if (lock || found.has(c.id) || open.includes(i)) return;
    b.classList.add('up'); open.push(i);
    if (c.side === 'hz') speak(c.x.hz, 'zh');
    if (open.length < 2) return;
    moves++; $('#mm').textContent = `${moves} ${moves === 1 ? 'jogada' : 'jogadas'}`;
    const [a, bb] = open.map(k => cards[k]);
    if (a.id === bb.id) {
      found.add(a.id); open.forEach(k => el(k).classList.add('match')); open = [];
      $('#mf').textContent = `${found.size} de ${pairsN} pares`;
      $('#mmsg').innerHTML = `<b class="mem-hz-s">${esc(a.x.hz)}</b> ${a.x.py ? `<span class="py">${esc(a.x.py)}</span>` : ''} = ${a.x.e} ${esc(a.x.m)}`;
      speak(a.x.hz, 'zh');
      if (found.size === pairsN) setTimeout(win, 900);
    } else {
      lock = true;
      setTimeout(() => { open.forEach(k => el(k).classList.remove('up')); open = []; lock = false; }, 1100);
    }
  });
  const win = () => {
    const secs = Math.round((Date.now() - t0) / 1000);
    const stars = moves <= pairsN + 2 ? 3 : moves <= pairsN * 2 ? 2 : 1;
    update(s => { s.memWins = (s.memWins || 0) + 1; s.memBest = s.memBest || {}; const k = String(pairsN); if (!s.memBest[k] || moves < s.memBest[k]) s.memBest[k] = moves; });
    const best = load().memBest[String(pairsN)];
    body.insertAdjacentHTML('beforeend', `<div class="confetti" aria-hidden="true">${'🌸✨💜🎀⭐'.repeat(6).match(/./gu).map((c, i) => `<i style="left:${(i * 37) % 100}%;animation-delay:${(i % 10) * 0.08}s">${c}</i>`).join('')}</div>`);
    $('#mmsg').innerHTML = `<div class="fb good"><b class="one-line">Você achou todos! ${'⭐'.repeat(stars)}</b><p class="small">${moves} jogadas em ${secs} segundos. Seu recorde com ${pairsN} pares: ${best} jogadas.</p></div>
      <div class="two-btn" style="margin-top:8px"><button class="btn soft" id="again">Jogar de novo</button><button class="btn lang" id="nx">Concluir</button></div>`;
    $('#again').onclick = () => stepMemory(body, step);
    $('#nx').onclick = () => next();
  };
}
// ================================================================ tema da semana
const daysBetween = (a, b) => Math.round((new Date(b + 'T12:00') - new Date(a + 'T12:00')) / 864e5);
// semana do tema: só passa para a próxima depois de 7 dias SEGUIDOS fazendo o tema.
// Pulou um dia: continua no mesmo tema e a contagem recomeça do dia 1.
function themeNow() {
  const today = dayKey(), yest = addDaysKey(today, -1);
  let t = load().theme, changed = false;
  if (!t || t.v !== 2) { t = { v: 2, i: 0, days: [] }; changed = true; } // 4.2.0: todos voltam para a primeira semana
  const last = t.days[t.days.length - 1];
  const gapOk = k => { let d = addDaysKey(k, 1); while (d < today) { if (!inVacation(d)) return false; d = addDaysKey(d, 1); } return true; }; // férias não quebram o tema
  if (last && last !== today && last !== yest && !gapOk(last)) { t = { ...t, days: [] }; changed = true; }
  else if (t.days.length >= 7 && last !== today) { t = { v: 2, i: (t.i + 1) % THEMES.length, days: [] }; changed = true; }
  if (changed) { const nt = t; update(s => { s.theme = nt; }); }
  const lastNow = t.days[t.days.length - 1];
  const day = Math.min(6, lastNow === today ? t.days.length - 1 : t.days.length);
  return { theme: THEMES[t.i], day, act: THEME_DAYS[day], doneToday: lastNow === today, streak: t.days.length };
}
function addDaysKey(k, n) { const d = new Date(k + 'T12:00'); d.setDate(d.getDate() + n); return d.toISOString().slice(0, 10); }
function countThemeDay() {
  const today = dayKey();
  update(s => { const t = s.theme && s.theme.v === 2 ? s.theme : { v: 2, i: 0, days: [] }; if (t.days[t.days.length - 1] !== today) t.days = [...t.days, today]; s.theme = t; });
}
function themeDone(themeId, lang) { return ((load().themeDone || {})[themeId] || {})[lang] || {}; }
function markThemeDone(themeId, lang, act) { countThemeDay(); update(s => { s.themeDone = s.themeDone || {}; const t = s.themeDone[themeId] = s.themeDone[themeId] || {}; (t[lang] = t[lang] || {})[act] = new Date().toISOString(); }); }
function themeItems(theme, lang) { return theme[lang].expr.map(e => lang === 'zh' ? { text: e[0], py: e[1], pt: e[2] } : { text: e[0], pt: e[1] }); }
function startThemeAct(theme, lang, act) {
  const o = { lang, themeMark: { id: theme.id, act } };
  const items = themeItems(theme, lang);
  if (act === 'ouvir') return startSession('themeListen', { ...o, items, title: theme.title });
  if (act === 'repetir') return startSession('drill', { ...o, items, title: theme.title, seenKey: 'themeSeen' });
  if (act === 'montar') return startSession('build', { ...o, mode: 'tiles', items: items.map(x => ({ ...x, tokens: lang === 'zh' ? segZh(x.text) : x.text.replace(/[.,!?;:"]/g, '').split(/\s+/).filter(Boolean) })).filter(x => x.tokens.length >= 2) });
  if (act === 'rapido') return startSession('quick', { ...o, items: theme[lang].questions });
  if (act === 'situacao') return startSession('chat', { ...o, topic: theme[lang].role.title, scenario: theme[lang].role });
  if (act === 'erros') { const due = mistakesFor(lang); return due.length ? startSession('mistakes', { ...o, items: due.slice(0, 6) }) : startSession('drill', { ...o, items, title: 'Sem erros guardados: revisão do tema' }); }
  if (act === 'contar') return startSession('mono', { ...o, topic: lang === 'zh' ? `${theme[lang].expr[0][0]} (${theme.title})` : `Talk about: ${theme.title} (${theme.en.expr[0][0]})` });
}
function themeCard() {
  const { theme, day, act } = themeNow();
  return `<a class="hard-card" href="#/tema"><span class="ic t-butter">${theme.icon}</span><span style="min-width:0"><b class="one-line">Tema da semana: ${esc(theme.title)}</b><span class="muted small one-line">Dia ${day + 1}: ${esc(act.title)}</span></span><span class="go">${ICON.arrow}</span></a>`;
}
function viewTheme(main) {
  const lang = location.hash.includes('zh') ? 'zh' : location.hash.includes('en') ? 'en' : langOfDay();
  const { theme, day, doneToday } = themeNow();
  const done = themeDone(theme.id, lang);
  // só abre o idioma do dia e a atividade do dia (as anteriores ficam para repetir; as próximas, trancadas)
  const today = langOfDay(), langOpen = lang === today;
  const nm = { en: 'inglês', zh: 'mandarim' };
  main.innerHTML = `<div class="screen-head"><h1 class="one-line">${theme.icon} ${esc(theme.title)}</h1><p>Tema da semana · dia ${day + 1} de 7${doneToday ? ' · hoje já conta ✓' : ''}</p></div>
    <div class="chips" style="margin-bottom:16px"><a class="chip" aria-pressed="${lang === 'en'}" href="#/tema-en">${today !== 'en' ? '🔒 ' : ''}Inglês</a><a class="chip" aria-pressed="${lang === 'zh'}" href="#/tema-zh">${today !== 'zh' ? '🔒 ' : ''}Mandarim</a></div>
    ${langOpen ? '' : `<div class="card soft-note" style="margin-bottom:16px">Hoje é dia de ${nm[today]}. O ${nm[lang]} abre no dia dele, para você focar em uma coisa por vez.</div>`}
    <p class="muted small" style="margin-bottom:16px">Uma semana no mesmo assunto. O próximo tema só chega depois de 7 dias seguidos. Se pular um dia, o tema continua e a contagem volta para o dia 1.</p>
    <div class="list">${THEME_DAYS.map((d, i) => `<button class="row theme-row${i === day ? ' today' : ''}${!langOpen || i > day ? ' locked' : ''}" data-act="${d.id}" data-i="${i}" ${!langOpen || i > day ? 'aria-disabled="true"' : ''}><span class="t-day${done[d.id] ? ' ok' : ''}">${done[d.id] ? '✓' : i + 1}</span><span class="grow"><span class="title one-line">${esc(d.title)}${i === day ? ' · hoje' : ''}</span><div class="sub">${esc(d.what)}</div></span><span style="color:var(--lang)">›</span></button>`).join('')}</div>
    <h2 class="section-title">Expressões da semana</h2>
    <div class="list">${themeItems(theme, lang).map((x, i) => `<div class="row"><button class="round small" data-tx="${i}" aria-label="Ouvir">${ICON.play}</button><span class="grow"><span class="title"${lang === 'zh' ? ' style="font-family:var(--hanzi)"' : ''}>${esc(x.text)}</span>${x.py ? `<div class="py small">${esc(x.py)}</div>` : ''}<div class="sub">${esc(x.pt)}</div></span></div>`).join('')}</div>`;
  $$('[data-act]', main).forEach(b => b.onclick = () => {
    const i = +b.dataset.i;
    if (!langOpen) return toast(`Hoje é dia de ${nm[today]}. O ${nm[lang]} abre no dia dele.`);
    if (i > day) return toast(i === day + 1 ? (done[THEME_DAYS[day].id] || doneToday ? 'Esta abre amanhã. Hoje você já fez a sua parte.' : 'Primeiro a atividade de hoje. Esta abre amanhã.') : `Esta abre no dia ${i + 1}.`);
    startThemeAct(theme, lang, b.dataset.act);
  });
  const items = themeItems(theme, lang);
  $$('[data-tx]', main).forEach(b => b.onclick = () => sayBtn(b, items[+b.dataset.tx].text, lang, lang === 'zh' ? 0.85 : 1));
  prefetchAudio(items.map(x => [x.text, lang]));
}
function stepThemeListen(body, step) {
  const lang = step.lang; document.getElementById('session').dataset.lang = lang;
  let k = 0;
  prefetchAudio(step.items.map(x => [x.text, lang]));
  const show = () => {
    if (k >= step.items.length) return next();
    const x = step.items[k];
    body.innerHTML = `<div class="s-kicker">${esc(step.title)}: ${k + 1} de ${step.items.length}</div>
      <h2 class="listen-big"${lang === 'zh' ? ' style="font-family:var(--hanzi)"' : ''}>${esc(x.text)}</h2>${x.py ? `<p class="py" style="text-align:center">${esc(x.py)}</p>` : ''}
      <p class="listen-pt">${esc(x.pt)}</p>
      <div class="audio-row" style="margin:24px 0"><div class="audio-item"><button class="round" id="say" aria-label="Ouvir">${ICON.play}</button><div class="round-label">Ouvir</div></div><div class="audio-item"><button class="round" id="slow" aria-label="Devagar">${ICON.slow}</button><div class="round-label">Devagar</div></div></div>
      <p class="muted small" style="text-align:center">Só ouça. Amanhã você repete junto.</p>
      <div class="s-actions"><button class="btn lang" id="nx">${k + 1 < step.items.length ? 'Próxima' : 'Concluir'}</button></div>`;
    $('#say').onclick = e => sayBtn(e.currentTarget, x.text, lang, lang === 'zh' ? 0.85 : 1);
    $('#slow').onclick = e => sayBtn(e.currentTarget, x.text, lang, 0.6);
    sayBtn($('#say'), x.text, lang, lang === 'zh' ? 0.85 : 1);
    $('#nx').onclick = () => { markSeen('themeSeen', x.text); k++; show(); };
  };
  show();
}
function stepThemeMark(body, step) { markThemeDone(step.id, step.lang, step.act); next(); }

// ================================================================ caderno de erros
// Cada erro fica com o que ela disse, a forma melhor e o porquê. Volta para treino: amanhã, depois em 3, 7 e 14 dias.
const MIST_GAPS = [1, 3, 7, 14, 30];
function addMistake({ lang, said, better, why, from }) {
  if (!better || !String(better).trim()) return;
  const b = String(better).trim(), sd = String(said || '').trim();
  if (sd && sd.toLowerCase().replace(/[^\p{L}\p{N}]/gu, '') === b.toLowerCase().replace(/[^\p{L}\p{N}]/gu, '')) return;
  update(s => {
    s.mistakes = s.mistakes || [];
    const ex = s.mistakes.find(m => m.better === b && m.lang === lang);
    if (ex) { ex.said = sd || ex.said; ex.why = why || ex.why; ex.next = dayKey(); ex.step = 0; return; }
    s.mistakes.unshift({ id: 'm' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5), date: new Date().toISOString(), lang, said: sd, better: b, why: String(why || ''), from: from || '', next: dayKey(), step: 0, ok: 0 });
    s.mistakes = s.mistakes.slice(0, 300);
  });
}
function mistakesFor(lang) { const today = dayKey(); return (load().mistakes || []).filter(m => (!lang || m.lang === lang) && m.next <= today && m.step < MIST_GAPS.length); }
function mistakeResult(id, ok) {
  update(s => { const m = (s.mistakes || []).find(x => x.id === id); if (!m) return;
    if (ok) { m.ok++; const d = new Date(); d.setDate(d.getDate() + MIST_GAPS[Math.min(m.step, MIST_GAPS.length - 1)]); m.step++; m.next = dayKey(d); }
    else { const d = new Date(); d.setDate(d.getDate() + 1); m.next = dayKey(d); m.step = 0; } });
}
function mistakesCard(lang) {
  const due = mistakesFor(lang); if (!due.length) return '';
  return `<a class="hard-card" href="#/caderno"><span class="ic t-rose">${RI.pen}</span><span style="min-width:0"><b class="one-line">Caderno de erros: ${due.length} para treinar</b><span class="muted small one-line">O que você errou, na forma certa</span></span><span class="go">${ICON.arrow}</span></a>`;
}
function viewMistakes(main) {
  const all = load().mistakes || [];
  const row = m => `<div class="row mist"><span class="grow">${m.said ? `<s class="muted small">${esc(m.said)}</s>` : ''}<span class="title"${m.lang === 'zh' ? ' style="font-family:var(--hanzi)"' : ''}>${esc(m.better)}</span>${m.why ? `<div class="sub">${esc(m.why)}</div>` : ''}<div class="muted small">${m.step >= MIST_GAPS.length ? 'aprendido ✓' : m.next <= dayKey() ? 'treinar hoje' : 'volta em ' + new Date(m.next + 'T12:00').toLocaleDateString('pt-BR')}</div></span><button class="link-btn" data-del="${m.id}" aria-label="Apagar">×</button></div>`;
  main.innerHTML = `<div class="screen-head"><h1 class="one-line">Caderno de erros</h1><p>O que você errou, com a forma certa e o porquê.</p></div>
    ${['en', 'zh'].map(l => { const list = all.filter(m => m.lang === l); const due = mistakesFor(l);
      return `<h2 class="section-title">${l === 'zh' ? 'Mandarim' : 'Inglês'} (${list.length})</h2>${due.length ? `<button class="btn lang" data-train="${l}" style="margin-bottom:8px">Treinar ${due.length} agora</button>` : ''}
      ${list.length ? `<div class="list">${list.slice(0, 60).map(row).join('')}</div>` : '<div class="empty"><b>Nada aqui ainda</b>Os erros da conversa, do responder rápido e da conversa escrita aparecem aqui.</div>'}`; }).join('')}`;
  $$('[data-train]', main).forEach(b => b.onclick = () => startSession('mistakes', { lang: b.dataset.train, items: mistakesFor(b.dataset.train).slice(0, 8) }));
  $$('[data-del]', main).forEach(b => b.onclick = () => { update(s => { s.mistakes = (s.mistakes || []).filter(m => m.id !== b.dataset.del); }); render(); });
}

// ================================================================ responder rápido
// Pergunta simples, tempo generoso de iniciante; a ideia é responder sem montar a frase em português primeiro.
async function judgeAnswer(lang, q, said, sample) {
  if (!geminiKey() || !said) return null;
  try {
    return await Promise.race([new Promise((_, rej) => setTimeout(() => rej(new Error('demorou')), 9000)), geminiChat(`You check a spoken answer from ${myName()}, a Brazilian ${lang === 'zh' ? 'absolute beginner in Mandarin (HSK 1)' : 'beginner-to-intermediate learner of British English'}. Her words came from speech recognition. Accept any answer that makes sense and is correct, even if different from the example. Be kind and simple.
Return ONLY JSON: {"ok": boolean, "better": "a correct, natural ${lang === 'zh' ? 'simplified Chinese' : 'British English'} version of HER answer (keep her idea), or the same if already right", ${lang === 'zh' ? '"py": "pinyin of better", ' : ''}"why": "explicação curtíssima em português do erro, ou elogio curto se estiver certo"}`, [{ role: 'user', text: `Question: ${q}\nExample answer: ${sample}\nHer answer: ${said}` }])]);
  } catch { return null; }
}
function stepQuick(body, step) {
  const lang = step.lang; document.getElementById('session').dataset.lang = lang;
  const secs = lang === 'zh' ? 15 : 10;
  let k = 0;
  prefetchAudio(step.items.map(q => [q[0], lang]));
  const show = () => {
    if (k >= step.items.length) return next();
    const q = step.items[k];
    const [qt, qpy, qpt, ans, apy] = lang === 'zh' ? q : [q[0], '', q[1], q[2], ''];
    body.innerHTML = `<div class="s-kicker">Responder rápido: ${k + 1} de ${step.items.length}</div>
      <h2 class="listen-big"${lang === 'zh' ? ' style="font-family:var(--hanzi)"' : ''}>${esc(qt)}</h2>${qpy ? `<p class="py" style="text-align:center">${esc(qpy)}</p>` : ''}
      <button class="link-btn" id="qpt" style="display:block;margin:4px auto">Ver em português</button><p class="listen-pt" id="qptt" hidden>${esc(qpt)}</p>
      <div class="audio-row" style="margin:16px 0"><button class="round" id="say" aria-label="Ouvir">${ICON.play}</button></div>
      <div class="quick-timer" id="qt" hidden><i></i><span></span></div>
      <button class="btn rs-btn lang" id="qrec">${ICON.mic} Responder falando</button>
      <button class="link-btn" id="qhint" style="display:block;margin:8px auto">Ideia de resposta</button><p class="fx-c" id="qhintt" hidden${lang === 'zh' ? ' style="font-family:var(--hanzi);text-align:center"' : ' style="text-align:center"'}>${esc(ans)}${apy ? `<br><span class="py small">${esc(apy)}</span>` : ''}</p>
      <div id="qfb" aria-live="polite"></div>
      <div class="s-actions"><button class="btn ghost" id="nx">${k + 1 < step.items.length ? 'Próxima pergunta' : 'Concluir'}</button></div>`;
    let hinted = false;
    $('#qpt').onclick = () => { $('#qptt').hidden = false; $('#qpt').hidden = true; };
    $('#qhint').onclick = () => { hinted = true; $('#qhintt').hidden = false; $('#qhint').hidden = true; };
    $('#say').onclick = e => sayBtn(e.currentTarget, qt, lang, lang === 'zh' ? 0.8 : 0.95);
    sayBtn($('#say'), qt, lang, lang === 'zh' ? 0.8 : 0.95);
    $('#nx').onclick = () => { k++; show(); };
    let rec = null, tmr = null;
    const stop = async () => {
      clearInterval(tmr); $('#qt').hidden = true;
      const b = $('#qrec'); b.disabled = true; b.innerHTML = 'Ouvindo...';
      await rec.stop(); const blob = rec.blob; rec = null; if (S) S.rec = null;
      let said = '';
      try { said = (await transcribe(blob, lang)).text.trim(); }
      catch (e) { $('#qfb').innerHTML = `<div class="fb bad"><b>${e.silent ? 'Não ouvi a sua voz' : 'Não deu para ouvir'}</b><p class="small">${esc(e.message)}</p>${e.diag ? `<p class="diag">${esc(e.diag)}</p>` : ''}</div>`; b.disabled = false; b.innerHTML = `${ICON.mic} Responder de novo`; return; }
      $('#qfb').innerHTML = `<div class="fb wait"><b>Eu ouvi: ${esc(said)}</b><p class="small">Conferindo...</p></div>`;
      const j = await judgeAnswer(lang, qt, said, ans);
      const ok = j ? !!j.ok : null;
      if (ok !== null) trackAcc(ok && !hinted);
      if (j && !j.ok) addMistake({ lang, said, better: j.better + (j.py ? ` (${j.py})` : ''), why: j.why, from: 'responder rápido' });
      $('#qfb').innerHTML = `<div class="fb ${ok === false ? 'bad' : 'good'}"><b>${ok === null ? 'Eu ouvi: ' + esc(said) : ok ? 'Boa resposta!' : 'Quase. Uma forma melhor:'}</b>
        ${ok === null ? `<p class="small">Uma resposta possível: ${esc(ans)}</p>` : ok ? `<p class="small">${esc(j.why || '')}</p>` : `<p class="fx-c">${esc(j.better)}</p>${j.py ? `<p class="py small">${esc(j.py)}</p>` : ''}<p class="small">${esc(j.why || '')}</p><p class="fb-save">Guardei no caderno de erros.</p>`}</div>`;
      b.disabled = false; b.innerHTML = `${ICON.mic} Responder de novo`;
      $('#nx').className = 'btn lang';
    };
    $('#qrec').onclick = async () => {
      if (rec) return stop();
      rec = new Recorder(); if (S) S.rec = rec;
      try { await rec.start(); } catch { rec = null; return toast('Permita o microfone para gravar.'); }
      $('#qrec').innerHTML = `${ICON.stop} Pronto`; $('#qrec').classList.add('live');
      let left = secs; const bar = $('#qt'); bar.hidden = false;
      const draw = () => { $('i', bar).style.width = (100 * left / secs) + '%'; $('span', bar).textContent = left + ' s'; };
      draw();
      tmr = setInterval(() => { left--; draw(); if (left <= 0) stop(); }, 1000);
    };
  };
  show();
}

// ================================================================ treinar o caderno
function stepMistakes(body, step) {
  const lang = step.lang; let k = 0;
  const items = step.items;
  const clean = t => String(t).replace(/\s*\([^)]*\)\s*$/, '');
  prefetchAudio(items.map(m => [clean(m.better), lang]));
  const show = () => {
    if (k >= items.length) return next();
    const m = items[k];
    document.getElementById('session').dataset.lang = lang;
    body.innerHTML = `<div class="s-kicker">Caderno de erros: ${k + 1} de ${items.length}</div>
      ${m.said ? `<p class="muted small" style="text-align:center">Você disse: <s>${esc(m.said)}</s></p>` : ''}<div id="pb"></div>
      ${m.why ? `<div class="snd-box"><b>Por quê</b><p>${esc(m.why)}</p></div>` : ''}
      <div class="s-actions"><button class="btn lang" id="nx">${k + 1 < items.length ? 'Próximo' : 'Concluir'}</button></div>`;
    let res = null;
    practiceBlock($('#pb'), { text: clean(m.better), lang, onResult: r => { res = r.ok; } });
    $('#nx').onclick = () => { if (res !== null) mistakeResult(m.id, res); k++; show(); };
  };
  show();
}
// ================================================================ escrever passo a passo, leitura em voz alta, teste semanal
// segmentação simples do chinês: maior palavra conhecida primeiro
function segZh(text) {
  const dict = new Set([...HSK1.map(w => w[0]), ...Object.keys(ZH_EXTRA)]);
  const t = [...text], out = []; let i = 0;
  while (i < t.length) {
    if (!/[\u4e00-\u9fff]/.test(t[i])) { i++; continue; }
    let L = Math.min(4, t.length - i);
    for (; L > 1; L--) if (dict.has(t.slice(i, i + L).join(''))) break;
    out.push(t.slice(i, i + L).join('')); i += L;
  }
  return out;
}
// Só frases com o que ela já estudou: palavras aprendidas, frases praticadas, curingas treinados
function sentencePool(lang) {
  const s = load();
  const seenAt = (key, t) => (s[key] || {})[t] || '';
  const out = [];
  if (lang === 'zh') {
    const known = new Set(HSK1.slice(0, s.zhNext).map(w => w[0]));
    const add = (p, when) => { const tokens = segZh(p[0]); if (tokens.length >= 2 && tokens.length <= 8) out.push({ text: p[0], py: p[1], pt: p[2], tokens, when }); };
    (s.zhMine || []).forEach(p => add(p, '1'));
    ZH_PHRASES.forEach(p => { const w = seenAt('zhPhraseSeen', p[0]); const allKnown = segZh(p[0]).every(t => known.has(t)); if (w || allKnown) add(p, w || '0'); });
    FILLERS_ZH.forEach(p => { const w = seenAt('fillerSeen', p[0]); if (w) add(p, w); });
    THEMES.forEach(t => t.zh.expr.forEach(p => { const w = seenAt('themeSeen', p[0]); if (w) add(p, w); }));
  } else {
    const tok = t => t.replace(/[.,!?;:"]/g, '').split(/\s+/).filter(Boolean);
    const add = (text, pt, when) => { const tokens = tok(text); if (pt && tokens.length >= 2 && tokens.length <= 10) out.push({ text, pt, tokens, when }); };
    s.enWords.forEach(w => { if (w.example && w.examplePt) add(w.example, w.examplePt, w.learned || '0'); });
    s.customShadow.forEach(p => add(p[0], p[1], '1'));
    EN_SHADOW.forEach(p => { const w = seenAt('shadowSeen', p[0]); if (w) add(p[0], p[1], w); });
    FILLERS_EN.forEach(p => { const w = seenAt('fillerSeen', p[0]); if (w) add(p[0], p[1], w); });
    THEMES.forEach(t => t.en.expr.forEach(p => { const w = seenAt('themeSeen', p[0]); if (w) add(p[0], p[1], w); }));
  }
  const uniq = [...new Map(out.map(x => [x.text, x])).values()];
  return uniq;
}
function pickSentences(lang, n) {
  const s = load(); const today = dayKey();
  // frases ficam maiores conforme ela acerta: começa com até 4 peças e cresce 1 a cada 5 acertos
  const maxLen = 4 + Math.floor(((s.buildRight || {})[lang] || 0) / 5);
  const pool = sentencePool(lang);
  const fits = pool.filter(x => x.tokens.length <= maxLen);
  const use = fits.length >= Math.min(n, pool.length) ? fits : pool.sort((a, b) => a.tokens.length - b.tokens.length).slice(0, n);
  const seen = s.buildSeen || {};
  return use.sort((a, b) => (String(b.when).startsWith(today) - String(a.when).startsWith(today)) || String(seen[a.text] || '').localeCompare(String(seen[b.text] || '')) || a.tokens.length - b.tokens.length).slice(0, n);
}
const normEn = t => t.toLowerCase().replace(/[’`]/g, "'").replace(/[^a-z0-9' ]/g, ' ').replace(/\s+/g, ' ').trim();
const shuffled = a => a.map(x => [Math.random(), x]).sort((p, q) => p[0] - q[0]).map(x => x[1]);

// Montar a frase com peças (para quem ainda não sabe escrever sozinha)
function buildWidget(holder, item, lang, onDone) {
  const tiles = shuffled(item.tokens.map((t, i) => ({ t, i })));
  if (tiles.length > 1 && tiles.every((x, k) => x.i === k)) tiles.push(tiles.shift());
  const built = [];
  const zh = lang === 'zh';
  prefetchAudio([[item.text, lang], ...item.tokens.map(t => [t, lang])]);
  // o cartão pisca enquanto o som carrega e toca (assim ela sabe que o toque pegou)
  const say = t => { setTimeout(() => { const el = holder.querySelector(`[data-b="${built.length - 1}"]`); if (el) el.classList.add('loading'); Promise.resolve(speak(t, lang, 1)).catch(() => {}).finally(() => { if (el) el.classList.remove('loading'); }); }, 0); };
  const draw = () => {
    holder.innerHTML = `<p class="build-pt">${esc(item.pt)}</p>
      <div class="build-line${zh ? ' zh' : ''}" id="bl">${built.length ? built.map((x, k) => `<button class="tile on" data-b="${k}">${esc(x.t)}</button>`).join('') : '<span class="muted small">Arraste ou toque nas palavras na ordem certa</span>'}</div>
      <div class="build-bank${zh ? ' zh' : ''}">${tiles.map(x => `<button class="tile" data-t="${x.i}" ${built.includes(x) ? 'disabled' : ''}>${esc(x.t)}</button>`).join('')}</div>
      <p class="muted small" style="margin:-4px 0 12px">Toque para ouvir e colocar. Toque na frase de cima para tirar.</p>
      <div id="bfb" aria-live="polite"></div>
      <button class="btn lang" id="bok" ${built.length === tiles.length ? '' : 'disabled'}>Conferir</button>`;
    const line = $('#bl', holder);
    $$('[data-t]', holder).forEach(el => {
      const x = tiles.find(y => y.i === +el.dataset.t);
      let start = null, ghost = null;
      el.addEventListener('pointerdown', e => { if (el.disabled) return; start = [e.clientX, e.clientY]; el.setPointerCapture(e.pointerId); });
      el.addEventListener('pointermove', e => {
        if (!start) return;
        if (!ghost && Math.hypot(e.clientX - start[0], e.clientY - start[1]) > 8) { ghost = el.cloneNode(true); ghost.className = 'tile ghost'; document.body.appendChild(ghost); el.style.opacity = '.3'; }
        if (ghost) { ghost.style.left = (e.clientX - ghost.offsetWidth / 2) + 'px'; ghost.style.top = (e.clientY - ghost.offsetHeight / 2) + 'px'; }
      });
      el.addEventListener('pointerup', e => {
        if (!start) return; start = null;
        if (ghost) { ghost.remove(); ghost = null; el.style.opacity = ''; const r = line.getBoundingClientRect(); if (e.clientY < r.bottom + 30 && e.clientY > r.top - 30) { built.push(x); draw(); say(x.t); } return; }
        built.push(x); draw(); say(x.t);
      });
      el.addEventListener('pointercancel', () => { start = null; if (ghost) { ghost.remove(); ghost = null; el.style.opacity = ''; } });
    });
    $$('[data-b]', holder).forEach(b => b.onclick = () => { built.splice(+b.dataset.b, 1); draw(); });
    $('#bok', holder).onclick = () => {
      const got = built.map(x => x.t).join(zh ? '' : ' '), want = item.tokens.join(zh ? '' : ' ');
      const ok = zh ? got === want : normEn(got) === normEn(want);
      $('#bfb', holder).innerHTML = `<div class="fb ${ok ? 'good' : 'bad'}"><b>${ok ? 'Certo!' : 'Quase. A frase certa é:'}</b><p class="fx-c"${zh ? ' style="font-family:var(--hanzi)"' : ''}>${esc(item.text)}</p>${item.py ? `<p class="py small">${esc(item.py)}</p>` : ''}<button class="btn soft small-btn" id="bsay" style="width:100%;margin-top:8px">Ouvir a frase</button></div>`;
      $('#bsay', holder).onclick = e => sayBtn(e.currentTarget, item.text, lang, zh ? 0.85 : 1);
      sayBtn($('#bsay', holder), item.text, lang, zh ? 0.85 : 1);
      trackAcc(ok);
      if (ok) update(s => { s.buildRight = s.buildRight || {}; s.buildRight[lang] = (s.buildRight[lang] || 0) + 1; });
      $('#bok', holder).textContent = 'Continuar'; $('#bok', holder).onclick = () => onDone(ok);
      $$('.tile', holder).forEach(t => t.disabled = true);
    };
  };
  draw();
}
function emptyBuild(body, lang) {
  body.innerHTML = `<div class="empty" style="margin-top:32px"><b>Ainda não tem frases suas para montar</b>${lang === 'zh' ? 'Aprenda palavras em Escrever ou treine Frases. As frases para montar usam só o que você já estudou.' : 'Aprenda palavras em Palavras → Vocabulário por nível ou faça um Shadowing. As frases para montar usam só o que você já estudou.'}</div><div class="s-actions"><button class="btn lang" id="nx">Voltar</button></div>`;
  $('#nx').onclick = () => next();
}
// Traduzir escrevendo (nível intermediário): português -> idioma, com dica
function typeWidget(holder, item, lang, onDone) {
  holder.innerHTML = `<p class="build-pt">${esc(item.pt)}</p>
    <div class="field"><label for="ti">Escreva em ${lang === 'zh' ? 'pinyin ou caracteres' : 'inglês'}</label><input id="ti" autocomplete="off" autocapitalize="sentences" spellcheck="false"></div>
    <p class="muted small" id="thint"></p>
    <div class="two-btn"><button class="btn soft small-btn" id="th">Dica</button><button class="btn lang small-btn" id="tok">Conferir</button></div><div id="tfb" aria-live="polite"></div>`;
  let hints = 0;
  $('#th', holder).onclick = () => { hints++; const w = item.tokens; $('#thint', holder).textContent = 'Dica: ' + w.map((t, i) => i < hints * 2 ? t : t[0] + '…').join(' '); };
  $('#tok', holder).onclick = async () => {
    const v = $('#ti', holder).value.trim(); if (!v) return;
    let ok = lang === 'zh' ? v.replace(/\s/g, '') === item.text.replace(/[。！？，\s]/g, '') : normEn(v) === normEn(item.text), note = '';
    if (!ok && geminiKey()) {
      $('#tfb', holder).innerHTML = '<p class="muted small">Conferindo...</p>';
      try { const j = await Promise.race([new Promise((_, rej) => setTimeout(() => rej(new Error('demorou')), 8000)), geminiChat(`You check a Brazilian learner's ${lang === 'zh' ? 'Mandarin' : 'British English'} translation. Accept it if it is correct and natural, even if different from the model answer. Return ONLY JSON: {"ok": boolean, "correct": "the best correct version (close to her words)", "note": "explicação curta em português: o que estava errado e por que a forma certa é assim (o que a expressão quer dizer), ou vazio"}`, [{ role: 'user', text: `Portuguese: ${item.pt}\nModel answer: ${item.text}\nHer answer: ${v}` }])]); ok = !!j.ok; note = j.note || ''; if (j.correct) item = { ...item, shown: j.correct }; } catch {}
    }
    $('#tfb', holder).innerHTML = `<div class="fb ${ok ? 'good' : 'bad'}"><b>${ok ? 'Certo!' : 'Ainda não. O certo é:'}</b>${ok ? '' : `<p class="fx-c">${esc(item.shown || item.text)}</p>`}${note ? `<p class="small">${esc(note)}</p>` : ''}${ok ? '' : '<p class="small muted">Esta frase volta na próxima vez para você tentar de novo. Ela também foi para o caderno de erros.</p>'}</div>`;
    if (!ok) addMistake({ lang, said: v, better: item.shown || item.text, why: note, from: 'escrever traduzindo' });
    $('#ti', holder).disabled = true;
    const acts = $('.two-btn', holder);
    acts.innerHTML = `<button class="btn soft small-btn" id="tsay">Ouvir</button><button class="btn lang small-btn" id="tnext">Próxima</button>`;
    $('#tsay', holder).onclick = e => sayBtn(e.currentTarget, item.shown || item.text, lang);
    sayBtn($('#tsay', holder), item.shown || item.text, lang);
    $('#tnext', holder).onclick = () => { stopSpeaking(); onDone(ok && hints === 0 ? 1 : ok ? 0.5 : 0); };
  };
}
function stepBuild(body, step) {
  let k = 0, right = 0; const lang = step.lang; document.getElementById('session').dataset.lang = lang;
  if (!step.items.length) return emptyBuild(body, lang);
  const show = () => {
    if (k >= step.items.length) { toast(`${right} de ${step.items.length} certas`); return next(); }
    const it = step.items[k];
    body.innerHTML = `<div class="s-kicker">${step.mode === 'type' ? 'Escrever traduzindo' : 'Montar a frase'}: ${k + 1} de ${step.items.length}</div><div id="bw"></div>`;
    // errou: a frase volta primeiro na próxima vez
    const done = ok => { if (ok) right++; update(s => { s.buildSeen = s.buildSeen || {}; s.buildSeen[it.text] = ok ? new Date().toISOString() : '2000-01-01T00:00:00.000Z'; }); k++; show(); };
    (step.mode === 'type' ? typeWidget : buildWidget)($('#bw'), it, lang, done);
  };
  show();
}

// Gravar com nota (usado na leitura em voz alta e no teste)
function recScore(holder, { label = 'Gravar', target, lang, onScore, long = false }) {
  holder.innerHTML = `<button class="btn lang rs-btn" id="rs-b">${ICON.mic} ${esc(label)}</button><div id="rs-fb" aria-live="polite"></div>`;
  let rec = null;
  const b = $('#rs-b', holder), fb = $('#rs-fb', holder);
  b.onclick = async () => {
    if (!rec) {
      rec = new Recorder(); if (S) S.rec = rec;
      try { await rec.start(); } catch { rec = null; return toast('Permita o microfone para gravar.'); }
      b.classList.add('live'); b.innerHTML = `${ICON.stop} Parar e receber a nota`; return;
    }
    b.disabled = true; b.classList.remove('live'); b.innerHTML = 'Ouvindo...';
    await rec.stop(); const blob = rec.blob; rec = null; if (S) S.rec = null;
    try {
      let r;
      if (long) {
        const tr = await transcribe(blob, lang);
        // corrige só o trecho que ela leu (se parou antes do fim, não conta o resto como erro)
        let tgt = target, part = 1;
        if (lang === 'zh') { const hz = [...target]; const n = (tr.text.match(/[\u4e00-\u9fff]/g) || []).length; let c = 0, cut = hz.length; for (let i = 0; i < hz.length; i++) { if (/[\u4e00-\u9fff]/.test(hz[i])) c++; if (c >= n + 1) { cut = i + 1; break; } } tgt = hz.slice(0, cut).join(''); part = cut / hz.length; }
        else { const ws = target.split(/\s+/); const n = tr.text.split(/\s+/).filter(Boolean).length; const cut = Math.min(ws.length, n + 1); tgt = ws.slice(0, cut).join(' '); part = cut / ws.length; }
        r = await compare(tgt, tr.text, lang); r.heard = tr.text; r.secs = blob && blob.recSecs; r.part = part; r.readTarget = tgt;
      } else r = await checkPron(blob, target, lang);
      if (r.silent) { fb.innerHTML = `<div class="fb bad"><b>Não ouvi a sua voz</b><p class="small">${esc(r.tips[0])}</p>${r.diag ? `<p class="diag">${esc(r.diag)}</p>` : ''}</div>`; b.disabled = false; b.innerHTML = `${ICON.mic} ${esc(label)}`; return; }
      onScore(r, fb);
    } catch (e) { fb.innerHTML = `<div class="fb bad"><b>Não deu para corrigir</b><p class="small">${esc(e.message)}</p></div>`; }
    b.disabled = false; b.innerHTML = `${ICON.mic} Gravar de novo`;
  };
}
// Leitura em voz alta com nota (o "revisor" da leitura)
function readAloud(holder, t, lang, sentences) {
  const full = lang === 'zh' ? sentences.join('') : sentences.join(' ');
  recScore(holder, { label: 'Ler em voz alta e receber nota', target: full, lang, long: true, onScore: (r, fb) => {
    const read = r.readTarget || full;
    const words = lang === 'zh' ? (read.match(/[\u4e00-\u9fff]/g) || []).length : read.split(/\s+/).length;
    const pace = r.secs ? Math.round(words / r.secs * 60) : 0;
    const paceTxt = !pace ? '' : lang === 'zh' ? (pace < 60 ? 'Ritmo bem devagar, ótimo para começar.' : pace < 140 ? 'Ritmo bom.' : 'Ritmo rápido.') : (pace < 70 ? 'Ritmo devagar: tente ler a frase inteira sem parar.' : pace < 150 ? 'Ritmo natural.' : 'Ritmo rápido: cuidado para não engolir palavras.');
    const saved = r.missed && r.missed.length ? addHard(lang === 'zh' ? [...new Set(r.missed.map(ch => zhWordFor(ch, full)))] : r.missed, lang, 'leitura', w => sentences.find(x => x.toLowerCase().includes(w.toLowerCase())) || '') : [];
    update(s => { s.readAloud = [{ date: new Date().toISOString(), lang, id: t.id, score: r.score, pace }, ...(s.readAloud || [])].slice(0, 60); });
    fb.innerHTML = `<div class="fb ${r.score >= 85 ? 'good' : 'bad'}"><div class="fb-head"><b>Sua leitura: ${r.score}/100</b>${pace ? `<span class="fb-score">${pace} ${lang === 'zh' ? 'caracteres' : 'palavras'}/min</span>` : ''}</div>
      ${r.part && r.part < 0.95 ? `<p class="small muted">Corrigi o trecho que você leu (${Math.round(r.part * 100)}% do texto).</p>` : ''}
      <p class="small">${r.score >= 85 ? 'Leitura clara! Quase tudo foi entendido.' : r.score >= 60 ? 'Boa parte foi entendida. Treine as palavras abaixo e leia de novo.' : 'Muita coisa não foi entendida. Ouça o texto, leia devagar junto e tente de novo.'} ${paceTxt}</p>
      ${r.tips.length ? `<ul>${r.tips.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}
      ${saved.length ? `<p class="fb-save">Guardei para treinar: <b>${esc(saved.join(', '))}</b></p>` : ''}</div>`;
  } });
}

// ---------------------------------------------------------------- teste da semana e nível
const SKILL_PT = { escuta: 'Escuta', leitura: 'Leitura', fala: 'Fala', escrita: 'Escrita' };
// itens do método estudados antes desta semana: fala, escrita, leitura e escuta, sem pista
function methodTestItems(lang) {
  const wk = metodo.weekKey(), past = Object.values(metodo.items()).filter(it => it.lang === lang && it.created < wk);
  const pick = (f, n) => shuffled(past.filter(f)).slice(0, n);
  if (lang === 'zh') return [
    ...pick(it => it.link === 'som', 3).map(it => ({ type: 'mitem', skill: 'fala', id: it.id, show: 2 })),
    ...pick(it => it.link === 'escrever', 2).map(it => ({ type: 'mitem', skill: 'escrita', id: it.id, show: 2 })),
    ...pick(it => it.link === 'ouvir', 2).map(it => ({ type: 'mitem', skill: 'escuta', id: it.id, show: 2 })),
    ...pick(it => it.link === 'ouvir', 2).map(it => ({ type: 'mread', skill: 'leitura', id: it.id })),
  ];
  return [
    ...pick(it => it.type === 'word', 3).map(it => ({ type: 'mitem', skill: 'fala', id: it.id, show: 2 })),
    ...pick(it => it.type === 'verb', 1).map(it => ({ type: 'mitem', skill: 'fala', id: it.id, show: 2 })),
    ...pick(it => it.type === 'word', 2).map(it => ({ type: 'mlisten', skill: 'escuta', id: it.id })),
  ];
}
function testItems(lang) {
  const mi = methodTestItems(lang);
  if (mi.length >= 4) {
    // com itens de semanas passadas: o teste é deles, mais a escrita e a leitura que já existiam
    const old = testItemsOld(lang).filter(x => lang === 'zh' ? x.skill === 'escrita' && x.type === 'build' : ['escrita', 'leitura'].includes(x.skill));
    return [...mi, ...old.slice(0, 2)];
  }
  return testItemsOld(lang);
}
function testItemsOld(lang) {
  const items = [];
  if (lang === 'zh') {
    // só o que ela já aprendeu; com poucas palavras, o teste fica mais nos tons
    const learned = HSK1.slice(0, load().zhNext);
    const pool = learned.length >= 4 ? shuffled(learned).slice(0, 10) : [];
    const opts = (ans, all) => shuffled([ans, ...shuffled(all.filter(x => x !== ans)).slice(0, 2)]);
    pool.slice(0, 4).forEach(w => items.push({ type: 'listen', skill: 'escuta', say: w[0], q: 'O que você ouviu?', answer: w[2], options: opts(w[2], learned.map(x => x[2])) }));
    pool.slice(4, 7).forEach(w => items.push({ type: 'choose', skill: 'leitura', show: w[0], q: 'O que significa?', answer: w[2], options: opts(w[2], learned.map(x => x[2])) }));
    pool.slice(7, 10).forEach(w => items.push({ type: 'speak', skill: 'fala', show: w[0], sub: w[1], target: w[0] }));
    pickSentences('zh', 3).forEach(x => items.push({ type: 'build', skill: 'escrita', item: x }));
    const tl = EAR_LEVELS[earLevel()].tones;
    shuffled(TONE_SETS.flat().filter(x => tl.includes(x[2]))).slice(0, pool.length ? 3 : 6).forEach(([hz, py, tone]) => items.push({ type: 'choose', skill: 'escuta', say: hz, q: 'Qual tom?', answer: TONE_INFO[tone].name, options: tl.map(t => TONE_INFO[t].name) }));
  } else {
    const words = load().enWords.filter(w => w.meaning).slice(0, 30);
    const ws = shuffled(words).slice(0, 7);
    const meanings = [...words.map(w => w.meaning), ...EN_SHADOW.map(p => p[1])];
    const opts = (ans, all) => shuffled([ans, ...shuffled([...new Set(all)].filter(x => x !== ans)).slice(0, 2)]);
    const phr = pickSentences('en', 7);
    (ws.length >= 4 ? ws.slice(0, 4).map(w => [w.word, w.meaning]) : phr.slice(0, 4).map(x => [x.text, x.pt])).forEach(([say, pt]) => items.push({ type: 'listen', skill: 'escuta', say, q: 'O que você ouviu?', answer: pt, options: opts(pt, meanings) }));
    pickSentences('en', 3).forEach(x => items.push({ type: 'build', skill: 'escrita', item: x }));
    phr.slice(0, 3).forEach(x => items.push({ type: 'speak', skill: 'fala', pt: x.pt, target: x.text }));
    const t = shuffled(EN_READING)[0];
    items.push({ type: 'read', skill: 'leitura', text: t.text.slice(0, 2).join(' ') });
  }
  return items;
}
function levelOf(lang, total) {
  if (lang === 'zh') { const pct = Math.round(100 * load().zhNext / HSK1.length); return `Primeiras 150 palavras · ${pct}% · ${total >= 85 ? 'firme' : total >= 60 ? 'em progresso' : 'reforçar'}`; }
  const lv = load().enLevel || 'A1';
  return `${lv} · ${total >= 85 ? 'dominado, pode subir de nível' : total >= 60 ? 'em progresso' : 'reforçar este nível'}`;
}
function stepTest(body, step) {
  const lang = step.lang; document.getElementById('session').dataset.lang = lang;
  step.items = step.items || testItems(lang); step.k = step.k || 0; step.got = step.got || [];
  prefetchAudio(step.items.filter(x => x.say || x.target).map(x => [x.say || x.target, lang]));
  const it = step.items[step.k];
  if (!it) return testResult(body, step);
  const done = sc => { step.got.push([it.skill, sc]); if (it.id) (step.ids = step.ids || []).push(it.id); step.k++; stepTest(body, step); };
  const kick = `<div class="s-kicker">Teste da semana: ${step.k + 1} de ${step.items.length} · ${SKILL_PT[it.skill]}</div>`;
  if (it.type === 'mitem') { const mi = metodo.item(it.id); if (!mi) return done(0); return itemTask({ ...mi, lvl: it.show }, kick, r => done(r === 'wrong' ? 0 : 1), { test: true }); }
  if (it.type === 'mread' || it.type === 'mlisten') {
    const mi = metodo.item(it.id); if (!mi) return done(0);
    const zh = mi.lang === 'zh', w = zh ? HSK1.find(x => x[0] === mi.ref) : load().enWords.find(x => x.id === mi.ref);
    if (!w) return done(0);
    const [show, mean] = zh ? [w[0], w[2]] : [w.word, w.meaning];
    const pool = zh ? HSK1.slice(0, Math.max(load().zhNext, 12)).map(x => x[2]) : [...load().enWords.map(x => x.meaning), ...Object.values(VOCAB).flat().map(v => v[1])];
    return mEx(body, { kicker: kick, kind: 'choose', id: mi.id, lvl: 0, lang: mi.lang, hints: [], audio: it.type === 'mlisten' ? [show, mi.lang] : null,
      prompt: it.type === 'mlisten' ? `${audioBtn}<p class="muted small">O que você ouviu?</p>` : `<div class="big-hz" style="text-align:center">${esc(show)}</div><p class="muted small">O que significa?</p>`,
      options: pick3(mean, pool), answerHtml: `<b>${esc(show)}</b> = ${esc(mean)}`, onDone: r => done(r === 'wrong' ? 0 : 1) });
  }
  body.innerHTML = `<div class="s-kicker">Teste da semana: ${step.k + 1} de ${step.items.length} · ${SKILL_PT[it.skill]}</div><div id="tq"></div>`;
  const q = $('#tq'); const zh = lang === 'zh';
  if (it.type === 'listen' || it.type === 'choose') {
    q.innerHTML = `${it.show ? `<div class="big-hz" style="text-align:center">${esc(it.show)}</div>` : ''}${it.say ? `<div class="audio-row" style="margin:16px 0"><button class="round" id="tsay" aria-label="Ouvir">${ICON.play}</button></div>` : ''}<h2>${esc(it.q)}</h2><div class="quiz" style="margin-top:16px">${it.options.map((o, i) => `<button class="q-o" data-o="${i}">${esc(o)}</button>`).join('')}</div>`;
    if (it.say) { const b = $('#tsay'); b.onclick = () => sayBtn(b, it.say, lang, zh ? 0.85 : 1); sayBtn(b, it.say, lang, zh ? 0.85 : 1); }
    $$('.q-o', q).forEach(o => o.onclick = () => { const ok = it.options[+o.dataset.o] === it.answer; o.classList.add(ok ? 'right' : 'wrong'); if (!ok) $$('.q-o', q).find(x => it.options[+x.dataset.o] === it.answer).classList.add('right'); $$('.q-o', q).forEach(x => x.disabled = true); setTimeout(() => done(ok ? 1 : 0), 900); });
  } else if (it.type === 'build') buildWidget(q, it.item, lang, ok => done(ok ? 1 : 0));
  else if (it.type === 'type') typeWidget(q, it.item, lang, sc => done(sc));
  else if (it.type === 'speak' || it.type === 'read') {
    q.innerHTML = it.type === 'read' ? `<h2>Leia em voz alta</h2><p class="read-en" style="margin:16px 0">${esc(it.text)}</p><div id="rs"></div>`
      : it.pt ? `<h2>Diga em inglês</h2><p class="build-pt">${esc(it.pt)}</p><button class="link-btn" id="hint">Ver a frase (vale meio ponto)</button><p class="fx-c" id="hintt" hidden>${esc(it.target)}</p><div id="rs"></div>`
      : `<h2>Fale esta palavra</h2><div class="big-hz" style="text-align:center">${esc(it.show)}</div><p class="py" style="text-align:center">${esc(it.sub || '')}</p><div id="rs"></div>`;
    let hinted = false; const h = $('#hint'); if (h) h.onclick = () => { hinted = true; $('#hintt').hidden = false; h.hidden = true; };
    recScore($('#rs'), { label: 'Gravar', target: it.type === 'read' ? it.text : it.target, lang, long: it.type === 'read', onScore: (r, fb) => {
      fb.innerHTML = `<div class="fb ${r.score >= 85 ? 'good' : 'bad'}"><b>${r.score}/100</b>${r.heard ? `<p class="fb-heard">Eu ouvi: ${esc(r.heard)}</p>` : ''}</div><button class="btn lang" id="tnext" style="margin-top:8px">Continuar</button>`;
      $('#tnext').onclick = () => done(Math.min(1, r.score / 100) * (hinted ? 0.5 : 1));
    } });
    body.insertAdjacentHTML('beforeend', '<div class="s-actions"><button class="btn ghost" id="tskip">Não sei, pular</button></div>');
    $('#tskip').onclick = () => done(0);
  }
}
function testResult(body, step) {
  const lang = step.lang, by = {};
  for (const [sk, sc] of step.got) { by[sk] = by[sk] || [0, 0]; by[sk][0] += sc; by[sk][1]++; }
  const skills = Object.fromEntries(Object.entries(by).map(([k, [a, n]]) => [k, Math.round(100 * a / n)]));
  const total = Math.round(Object.values(skills).reduce((a, b) => a + b, 0) / Math.max(1, Object.keys(skills).length));
  const level = levelOf(lang, total);
  const prev = (load().tests || []).filter(t => t.lang === lang)[0];
  update(s => { s.tests = [{ date: new Date().toISOString(), lang, skills, total, level }, ...(s.tests || [])].slice(0, 52); });
  const weak = Object.entries(skills).sort((a, b) => a[1] - b[1])[0];
  let buckets = '';
  if ((step.ids || []).length) {
    const snap = metodo.snapshot(lang, [...new Set(step.ids)]), all = metodo.snapshot(lang), prevW = metodo.lastWeek(lang);
    metodo.saveWeek(lang, all);
    const row = (k, label, cls) => { const d = prevW ? all[k] - (prevW[k] || 0) : null; return `<div class="bk ${cls}"><b>${all[k]}</b><span>${label}</span>${d != null ? `<small>${d > 0 ? '+' + d : d} desde a semana passada</small>` : ''}</div>`; };
    buckets = `<h3 class="snd-ex-title">Tudo o que você estudou</h3><div class="buckets">${row('sozinha', 'lembro sozinha', 'b-ok')}${row('ajuda', 'lembro com ajuda', 'b-mid')}${row('nao', 'ainda não', 'b-no')}</div>
      <p class="muted small">Neste teste: ${snap.sozinha} sozinha, ${snap.ajuda} com ajuda, ${snap.nao} ainda não. O que ficou em "ainda não" volta amanhã com mais ajuda.</p>`;
  }
  const tip = { escuta: 'Faça o Dia corrido e o Shadowing ouvindo mais vezes.', leitura: lang === 'zh' ? 'Revise os Flashcards e leia os textos com pinyin escondido.' : 'Faça uma leitura por dia e use Ler em voz alta.', fala: 'Treine as Palavras difíceis e o Monólogo de 1 minuto.', escrita: 'Use Montar frases todos os dias antes do diário.' }[weak && weak[0]] || '';
  body.innerHTML = `<div class="s-kicker">Resultado do teste</div><h2 class="one-line">${lang === 'zh' ? 'Mandarim' : 'Inglês'}: ${total}/100</h2>
    <p style="margin:8px 0 16px"><b>Seu nível:</b> ${esc(level)}${prev ? ` <span class="muted small">(semana passada: ${prev.total})</span>` : ''}</p>
    ${buckets}
    <div class="list" style="padding:16px">${Object.entries(skills).map(([k, v]) => `<div class="sk"><span>${SKILL_PT[k]}</span><div class="bar"><i style="width:${v}%"></i></div><b>${v}</b></div>`).join('')}</div>
    ${tip ? `<div class="fb" style="margin-top:16px"><b>Para esta semana</b><p class="small">${esc(tip)}</p></div>` : ''}
    <div class="s-actions"><button class="btn lang" id="nx">Concluir</button></div>`;
  $('#nx').onclick = () => next();
}
function testDue(lang) {
  const s = load(), last = (s.tests || []).find(t => t.lang === lang);
  if (Object.keys(s.days).length < 3) return false;
  return !last || (Date.now() - new Date(last.date)) > 7 * 864e5;
}

// Treino falado de uma lista de frases (curingas, frases corrigidas do diário e do monólogo)
// Aprender palavras novas: ver, ouvir e falar. Depois ela vira flashcard (português -> inglês).
function stepVocab(body, step) {
  let k = 0; document.getElementById('session').dataset.lang = 'en';
  prefetchAudio(step.items.flatMap(x => [[x.word, 'en'], [x.example, 'en']]).filter(x => x[0]));
  const show = () => {
    const learned = k - (step.skipped || 0);
    if (k >= step.items.length || learned >= step.target) { const n = learned; toast(n ? `${n} ${n === 1 ? 'palavra nova' : 'palavras novas'} nos seus Flashcards` : 'Você já sabia todas. Tente o nível de cima!'); return next(); }
    const x = step.items[k];
    body.innerHTML = `<div class="s-kicker">Palavra nova ${step.level}: ${learned + 1} de ${step.target}</div><div id="pb"></div>
      ${x.example ? `<div class="ctx"><span class="muted small">Exemplo</span><p>${esc(x.example)}</p><p class="muted small">${esc(x.example_pt)}</p><button class="btn soft small-btn" id="exp" style="width:100%">Ouvir o exemplo</button></div>` : ''}
      <div class="s-actions two-btn"><button class="btn soft" id="known">Já sei</button><button class="btn lang" id="nx">Aprender</button></div>`;
    practiceBlock($('#pb'), { text: x.word, lang: 'en', sub: `${ipaHtml(x)}<p class="shadow-pt" style="font-size:20px;color:var(--ink);font-weight:700">${esc(x.pt)}</p>` });
    sayBtn($('#p-say'), x.word, 'en');
    const ex = $('#exp'); if (ex) ex.onclick = e => sayBtn(e.currentTarget, x.example, 'en');
    $('#nx').onclick = () => { saveEnWord(x.word, x.pt, x.example, step.level, x.example_pt, x.ipa); k++; show(); };
    // palavra que ela já lê bem: não vira flashcard e não volta mais
    $('#known').onclick = () => { update(s => { s.enKnown = [...new Set([...(s.enKnown || []), x.word.toLowerCase()])]; }); step.skipped = (step.skipped || 0) + 1; k++; show(); };
  };
  show();
}

function stepDrill(body, step) {
  const lang = step.lang; let k = 0;
  prefetchAudio(step.items.map(x => [x.text, lang]));
  const show = () => {
    if (k >= step.items.length) return next();
    const x = step.items[k];
    document.getElementById('session').dataset.lang = lang;
    body.innerHTML = `<div class="s-kicker">${esc(step.title || 'Frases')}: ${k + 1} de ${step.items.length}</div><div id="pb"></div>
      ${x.wrong ? `<p class="muted small" style="text-align:center">Você tinha dito: <s>${esc(x.wrong)}</s></p>` : ''}
      <div class="s-actions"><button class="btn lang" id="nx">${k + 1 < step.items.length ? 'Próxima frase' : 'Concluir'}</button></div>`;
    practiceBlock($('#pb'), { text: x.text, lang,
      sub: `${x.py ? `<div style="font-family:var(--pinyin);color:var(--lang);font-size:20px;margin-top:8px">${esc(x.py)}</div>` : ''}${x.pt ? `<p class="shadow-pt">${esc(x.pt)}</p>` : ''}` });
    $('#nx').onclick = () => { if (step.seenKey) markSeen(step.seenKey, x.text); k++; show(); };
  };
  show();
}
const MONO_TOPICS = {
  en: ['Tell me about your day so far.', 'What did you do last weekend?', 'Describe your home.', 'What are you working on at the moment?', 'Tell me about a film or series you like.', 'What would you do on a perfect day off?', 'Describe someone you admire.'],
  zh: ['介绍一下你自己。 (Apresente-se.)', '你今天做什么了？ (O que você fez hoje?)', '你的家有几个人？ (Quantas pessoas há na sua família?)', '你喜欢吃什么？ (Do que você gosta de comer?)', '你喜欢做什么？ (Do que você gosta de fazer?)'],
};
// Monólogo de 1 minuto (Kató Lomb: 10 minutos de monólogo por dia e "falar sozinha")
function stepMono(body, step) {
  const lang = step.lang; document.getElementById('session').dataset.lang = lang;
  const topic = step.topic || MONO_TOPICS[lang][Math.floor(Math.random() * MONO_TOPICS[lang].length)];
  body.innerHTML = `<div class="s-kicker">Monólogo de 1 minuto</div><h2 class="mono-topic"${lang === 'zh' ? ' style="font-family:var(--hanzi)"' : ''}>${esc(topic)}</h2>
    <p class="muted" style="margin:8px 0 4px">${lang === 'zh' ? 'Fale o que conseguir em chinês, em frases bem curtas. Travou? Diga em português que o Gemini te ensina.' : 'Fale sem parar por até 1 minuto. Errar faz parte: depois o app corrige e você treina a versão certa.'}</p>
    <div class="voice" style="padding-top:16px"><button class="orb" id="morb" data-state="idle" aria-label="Começar a gravar"><span class="orb-ring"></span><span class="orb-core">${ICON.mic}</span></button>
    <div class="v-state" id="mst">Toque para começar</div></div>
    <div id="mout" aria-live="polite"></div>
    <div class="s-actions"><button class="btn ghost" id="nx">Pular</button></div>`;
  const orb = $('#morb'), st = $('#mst'), out = $('#mout');
  let rec = null, t = null, left = 60;
  const finish = async () => {
    clearInterval(t); orb.disabled = true; orb.dataset.state = 'thinking'; st.textContent = 'Ouvindo o que você disse...';
    await rec.stop(); const blob = rec.blob; rec = null; if (S) S.rec = null;
    if (!blob) { st.textContent = 'A gravação não chegou'; out.innerHTML = '<p class="muted" style="text-align:center">Toque no círculo e grave de novo.</p>'; orb.disabled = false; orb.dataset.state = 'idle'; return; }
    try {
      const tr = await transcribe(blob, lang, p => { st.textContent = `Baixando a IA: ${Math.round(100 * p.loaded / p.total)}%`; });
      if (!tr.text.replace(/[\s.,!?。，！？]/g, '')) { st.textContent = 'Não ouvi nada'; out.innerHTML = '<p class="muted" style="text-align:center">Fale mais perto do microfone e tente de novo.</p>'; orb.disabled = false; orb.dataset.state = 'idle'; return; }
      orb.closest('.voice').hidden = true;
      if (!geminiKey()) { out.innerHTML = `<div class="fix"><p class="muted small">O que eu ouvi:</p><p>${esc(tr.text)}</p><p class="muted small">Com a chave do Gemini, o app também corrige e monta o treino.</p></div>`; return; }
      out.innerHTML = '<p class="muted" style="text-align:center;margin-top:16px">Corrigindo...</p>';
      const sys = lang === 'zh'
        ? 'You are a patient Mandarin teacher for a Brazilian beginner (HSK 1). Below is what she said (speech recognition, may contain errors or Portuguese). Rewrite it as up to 5 short, correct, simple Mandarin sentences that keep her meaning (if she used Portuguese, translate it simply). Return ONLY JSON: {"items":[{"said":"what she said for this sentence, as heard","correct":"correct simplified Chinese","pinyin":"pinyin with tone marks","pt":"tradução em português","note":"explicação curtíssima em português do que mudou, ou vazio"}]}'
        : 'You correct a Brazilian learner of British English. Below is a spoken monologue transcribed by speech recognition (ignore punctuation and small recognition glitches). Split it into up to 6 sentences, keep her meaning and voice, fix grammar and word choice so it sounds natural in British English. Return ONLY JSON: {"items":[{"said":"her sentence as heard","correct":"the corrected sentence","note":"explicação curtíssima em português do que mudou, ou vazio se estava certo"}]}';
      const r = await geminiChat(sys, [{ role: 'user', text: tr.text }]);
      const items = (r.items || []).filter(x => x.correct).slice(0, 6);
      update(s => {
        s.monoLog = s.monoLog || {}; s.monoLog[dayKey()] = { lang, topic, said: tr.text };
        if (lang === 'en') { for (const x of items) if (!s.customShadow.some(p => p[0] === x.correct)) s.customShadow.unshift([x.correct, '']); }
        else { s.zhMine = s.zhMine || []; for (const x of items) if (!s.zhMine.some(p => p[0] === x.correct)) s.zhMine.unshift([x.correct, x.pinyin || '', x.pt || '']); }
      });
      out.innerHTML = `<p class="muted small" style="margin:8px 0 8px">Transcrito ${tr.by === 'Groq' ? 'pelo Groq' : tr.by === 'Gemini' ? 'pelo Gemini' : 'no aparelho'}. A versão certa entrou nas suas frases de treino.</p>
        <div class="fixes">${items.map(x => `<div class="fix">${x.said && x.said.trim() !== x.correct.trim() ? `<p class="muted small"><s>${esc(x.said)}</s></p>` : ''}<p class="fx-c"${lang === 'zh' ? ' style="font-family:var(--hanzi)"' : ''}>${esc(x.correct)}</p>${x.pinyin ? `<p class="py small">${esc(x.pinyin)}</p>` : ''}${x.pt ? `<p class="muted small">${esc(x.pt)}</p>` : ''}${x.note ? `<p class="muted small">${esc(x.note)}</p>` : ''}</div>`).join('')}</div>`;
      $('#nx').textContent = 'Treinar falando a versão certa'; $('#nx').className = 'btn lang';
      $('#nx').onclick = () => { S.steps.splice(S.i + 1, 0, { kind: 'drill', lang, title: 'Versão certa', items: items.map(x => ({ text: x.correct, py: x.pinyin, pt: x.pt, wrong: x.said && x.said.trim() !== x.correct.trim() ? x.said : '' })) }); next(); };
    } catch (e) { st.textContent = e.silent ? 'Não ouvi a sua voz' : 'Não deu certo agora'; orb.closest('.voice').hidden = false; out.innerHTML = `<p style="color:var(--rose);text-align:center">${esc(e.status === 429 ? 'A cota grátis do Gemini acabou por agora.' : e.message)}</p>${e.diag ? `<p class="diag" style="text-align:center">${esc(e.diag)}</p>` : ''}`; orb.disabled = false; orb.dataset.state = 'idle'; }
  };
  orb.onclick = async () => {
    if (rec) return finish();
    rec = new Recorder(); if (S) S.rec = rec;
    try { stopSpeaking(); await rec.start(); } catch { rec = null; S.rec = null; return toast('Permita o microfone para gravar.'); }
    orb.dataset.state = 'recording'; left = 60; st.textContent = 'Gravando: 1:00 (toque para terminar)';
    t = setInterval(() => { left--; st.textContent = `Gravando: 0:${String(left).padStart(2, '0')} (toque para terminar)`; if (left <= 0) finish(); }, 1000);
  };
  $('#nx').onclick = () => { clearInterval(t); next(); };
}

function stepDiary(body) {
  document.getElementById('session').dataset.lang = 'en';
  const cur = load().diary[dayKey()] || ['', '', ''];
  body.innerHTML = `<div class="s-kicker">Diário</div><h2>Três frases sobre o seu dia</h2>
    <p class="muted" style="margin:8px 0 16px">Em inglês, curtas. Errar faz parte.</p>
    ${[0, 1, 2].map(i => `<div class="field"><label for="sd${i}">Frase ${i + 1}</label><textarea id="sd${i}" rows="2" autocapitalize="sentences">${esc(cur[i] || '')}</textarea></div>`).join('')}
    <div class="s-actions"><button class="btn lang" id="sv">Salvar e concluir</button><button class="btn ghost" id="cp">Copiar para corrigir no Claude</button></div>`;
  const read = () => [0, 1, 2].map(i => $('#sd' + i).value.trim());
  $('#cp').onclick = async () => {
    const lines = read().filter(Boolean);
    if (!lines.length) return toast('Escreva pelo menos uma frase');
    try { await navigator.clipboard.writeText(diaryPrompt(lines)); toast('Copiado. Cole no Claude.'); } catch { toast('Não deu para copiar.'); }
  };
  $('#sv').onclick = () => { update(s => { s.diary[dayKey()] = read(); }); next(); };
}

function stepCheckpoint(body) {
  const m = Math.max(1, Math.round(elapsed() / 60));
  const lang = S.lang;
  body.innerHTML = `<div class="card-face"><h2>${m === 1 ? '1 minuto feito' : m + ' minutos feitos'}</h2><p class="muted" style="max-width:30ch">O treino de hoje já conta. Se tiver mais 5 minutos, ${lang === 'en' ? 'escreva 3 frases no diário' : 'ouça e repita 3 frases'}.</p></div>
    <div class="s-actions"><button class="btn lang" id="more">${lang === 'en' ? 'Escrever no diário' : 'Fazer as frases'}</button>${geminiKey() ? '<button class="btn soft" id="talk">Conversar com o Gemini</button>' : ''}<button class="btn soft" id="mono">Falar 1 minuto sobre o seu dia</button><button class="btn ghost" id="stop">Terminar por hoje</button></div>`;
  $('#stop').onclick = next;
  $('#mono').onclick = () => { S.steps.splice(S.i + 1, 0, { kind: 'mono', lang }); next(); };
  const talk = $('#talk');
  if (talk) talk.onclick = () => { S.steps.splice(S.i + 1, 0, { kind: 'chat', lang, topic: TOPICS[lang][0] }); next(); };
  $('#more').onclick = () => {
    const extra = lang === 'en' ? { kind: 'diary' } : { kind: 'phrases', phrases: pickLeastSeen([...(load().zhMine || []), ...ZH_PHRASES], 'zhPhraseSeen', 3) };
    S.steps.splice(S.i + 1, 0, extra);
    next();
  };
}

function stepDone(body) {
  clearInterval(S.timer);
  const secs = elapsed();
  if (['daily', 'light', 'test', 'badday'].includes(S.mode) || secs >= 60 || S.saved) saveTime(true);
  const m = Math.max(1, Math.round(secs / 60));
  const st = streak();
  body.innerHTML = `<div class="card-face">
      <img class="done-art" src="img/panda-oi.webp" alt=""><div class="done-grid"><div class="tzg">${tzgSvg()}<div class="writer" id="dw"></div></div></div>
      <h2>Treino feito!</h2><p class="script">Você está indo muito bem ✦</p>
      <p class="muted">${m} ${m === 1 ? 'minuto' : 'minutos'} hoje${S.mode === "daily" ? `, ${st} ${st === 1 ? 'dia seguido' : 'dias seguidos'}` : ''}</p>
    </div>
    <div class="s-actions"><button class="btn" id="fin">Voltar ao início</button></div>`;
  const dw = $('#dw'); const size = dw.clientWidth || 146;
  window.HanziWriter.create(dw, '好', { width: size, height: size, padding: size * 0.08, showOutline: false, showCharacter: false, charDataLoader: charLoader, strokeColor: cssVar('--lang'), strokeAnimationSpeed: 1.4, delayBetweenStrokes: 120 }).animateCharacter();
  $('#fin').onclick = () => { endSession(true); location.hash = '#/hoje'; };
}

// ---------------------------------------------------------------- início
window.addEventListener('hashchange', () => { if (!/access_token=|error_description=/.test(location.hash)) render(); });
document.addEventListener('traco:loading-audio', () => toast('Preparando o áudio...'));
document.addEventListener('traco:ai-progress', e => {
  const { what, pct } = e.detail; let t = document.getElementById('aibar');
  if (!t) { t = document.createElement('div'); t.id = 'aibar'; t.className = 'toast'; t.setAttribute('role', 'status'); document.body.appendChild(t); }
  t.textContent = (what === 'tts' ? 'Baixando a voz britânica grátis' : 'Baixando a IA de correção') + `: ${pct}% (só na primeira vez)`;
  clearTimeout(t._h); t._h = setTimeout(() => t.remove(), pct >= 100 ? 1500 : 20000);
});
let warnedTts = false;
document.addEventListener('traco:tts-fallback', e => {
  if (warnedTts) return; warnedTts = true;
  toast(e.detail === 'quota'
    ? 'A voz do Gemini acabou por hoje. A voz do iPhone não toca no silencioso: tire do silencioso para ouvir.'
    : 'A voz do Gemini falhou agora. Usando a voz do iPhone, que não toca no silencioso.', 6000);
});
{ const f = document.getElementById('fab'); if (f) f.onclick = () => startSession('daily'); }
function linkDone(link) {
  if (link.type === 'recovery') { recovering = true; location.hash = '#/progresso'; setTimeout(() => toast('Crie a sua senha nova'), 400); }
  else setTimeout(() => toast('Conta conectada'), 400);
  cloud.syncNow().then(() => { if (!S) render(); });
  render();
}
// Link do e-mail de outra conta: pergunta antes de entrar, e nada desta conta passa para a outra.
function askOtherAccount(link) {
  const main = $('#main'); document.body.classList.add('locked');
  main.innerHTML = `<div class="lock"><img class="lock-mark" src="img/panda-oi.webp" alt=""><h1>Outra conta?</h1>
    <div class="card" style="text-align:left"><p style="margin-bottom:8px">Este link é da conta <b style="overflow-wrap:anywhere">${esc(link.email || 'de outra pessoa')}</b>, que não é a conta deste aparelho.</p>
    <p class="muted small" style="margin-bottom:16px">Se entrar com ela, primeiro guardo na nuvem tudo da conta atual e apago deste aparelho. A conta nova começa sem ver nada da outra.</p>
    <div style="display:grid;gap:8px"><button class="btn lang" id="lkyes">Entrar com essa conta</button><button class="btn ghost" id="lkno">Não, voltar</button></div>
    <div id="lkmsg" class="small" style="margin-top:8px" role="alert"></div></div></div>`;
  $('#lkno', main).onclick = () => { cloud.dropLink(); render(); };
  $('#lkyes', main).onclick = async e => {
    const b = e.currentTarget; b.disabled = true; b.textContent = 'Guardando tudo...';
    try { linkDone(await cloud.acceptLink()); }
    catch (err) { $('#lkmsg', main).textContent = err.message; b.disabled = false; b.textContent = 'Entrar com essa conta'; }
  };
}
let linkBusy = false;
async function handleLink() {
  if (linkBusy || !/access_token=|error_description=/.test(location.hash)) return false;
  linkBusy = true;
  try {
    const link = await cloud.takeLinkSession();
    if (!link) return false;
    if (link.error) { setTimeout(() => toast(link.error), 400); render(); }
    else if (link.other) askOtherAccount(link);
    else linkDone(link);
    return true;
  } finally { linkBusy = false; }
}
window.addEventListener('hashchange', handleLink);
{
  handleLink();
  // acesso venceu: trava a tela sem apagar nada; ao entrar de novo, continua de onde parou
  cloud.onCloud(() => { if (!cloud.account() && !document.body.classList.contains('locked')) { if (S) { if (elapsed() >= 60) saveTime(true); location.reload(); } else render(); return; } if (!S && location.hash.startsWith('#/progresso')) { const b = document.getElementById('slab'); if (b) b.textContent = cloud.syncLabel(); } });
  cloud.syncNow().then(() => { if (!S) render(); });
}
document.addEventListener('visibilitychange', () => { if (document.hidden && S && elapsed() >= 60) saveTime(true); if (!document.hidden && !S) render(); });
window.addEventListener('pagehide', () => { if (S && elapsed() >= 60) saveTime(true); });
try { navigator.storage && navigator.storage.persist && navigator.storage.persist(); } catch {}
render();
vault.loadKeys().then(() => { if (!S && cloud.account()) render(); });
setTimeout(() => { if (cloud.account()) autoDownload(); }, 2500);
// saiu ou trocou de conta em outra aba: recarrega esta, para uma conta nunca gravar na outra
window.addEventListener('storage', ev => {
  if (ev.key !== 'traco.cloud' && ev.key !== null) return;
  const was = (cloud.account() || {}).email || '';
  let now = ''; try { now = JSON.parse(ev.newValue || 'null')?.email || ''; } catch {}
  if (ev.key === null || now !== was) location.reload();
});
document.addEventListener('visibilitychange', () => { if (!document.hidden) setTimeout(autoDownload, 1500); });
window.addEventListener('online', () => setTimeout(autoDownload, 1500));

// 4.19.3: sem zoom. Bloqueia a pinça (iOS ignora user-scalable) e, se a tela voltou ampliada depois de uma atualização, volta ao tamanho normal.
document.addEventListener('gesturestart', e => e.preventDefault(), { passive: false });
document.addEventListener('gesturechange', e => e.preventDefault(), { passive: false });
document.addEventListener('touchmove', e => { if (e.touches && e.touches.length > 1) e.preventDefault(); }, { passive: false });
function resetZoom() {
  const vv = window.visualViewport; if (!vv || vv.scale <= 1.01) return;
  const m = document.querySelector('meta[name="viewport"]'); if (!m) return;
  const c = m.content; m.content = c.replace(/initial-scale=[\d.]+/, 'initial-scale=1.0001'); requestAnimationFrame(() => { m.content = c; });
}
window.addEventListener('pageshow', resetZoom); window.addEventListener('focusout', () => setTimeout(resetZoom, 60));
if (window.visualViewport) window.visualViewport.addEventListener('resize', () => setTimeout(resetZoom, 300));
if ('serviceWorker' in navigator && location.protocol === 'https:') {
  navigator.serviceWorker.register('sw.js').catch(() => {});
  let reloaded = false;
  navigator.serviceWorker.addEventListener('controllerchange', () => { if (!reloaded && !S) { reloaded = true; location.reload(); } });
}

