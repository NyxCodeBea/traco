// Conta e sincronização na nuvem (Supabase).
// A chave abaixo é a chave PÚBLICA do projeto: pode ficar no app. Quem protege os dados é a regra
// do banco (RLS): cada conta só lê e grava a própria linha. A senha vai direto para o Supabase e
// nunca é guardada aqui. A chave do Gemini nunca vai para a nuvem.
import { load, replaceState, onSave, dayKey, audioCloud, wipeLocal } from './core.js';
import * as vault from './vault.js';
import { mergeMet } from './metodo.js';

const URL_ = 'https://hxskchxnljvkictkpgih.supabase.co';
const PUB = 'sb_publishable_kW43IRyYvWK1XbEkf2377Q_8sEGq1aX';
const SKEY = 'traco.cloud';
const APP_URL = 'https://nyxcodebea.github.io/traco/';
const OWNER = 'traco.dono';   // de quem é o progresso guardado neste aparelho (id da conta)
const owner = () => { try { return localStorage.getItem(OWNER) || ''; } catch { return ''; } };
const setOwner = id => { try { id ? localStorage.setItem(OWNER, id) : localStorage.removeItem(OWNER); } catch {} };
const jwt = t => { try { return JSON.parse(atob(String(t).split('.')[1].replace(/-/g, '+').replace(/_/g, '/'))); } catch { return {}; } };
// pedido com limite de tempo: sem internet ou rede ruim, nada fica parado esperando
function req(path, op = {}) {
  const c = new AbortController(), t = setTimeout(() => c.abort(), 15000);
  return fetch(URL_ + path, { ...op, signal: op.keepalive ? undefined : c.signal }).finally(() => clearTimeout(t));
}

let sess = null;
try { sess = JSON.parse(localStorage.getItem(SKEY) || 'null'); } catch {}
let lastSync = sess?.lastSync || 0;
// quem já estava conectada antes desta versão: o progresso deste aparelho é dela
if (sess && !owner()) setOwner(jwt(sess.access).sub || '');
let status = '';
const listeners = [];
export function onCloud(fn) { listeners.push(fn); }
function emit() { listeners.forEach(f => { try { f(); } catch {} }); }
function keep() { try { sess ? localStorage.setItem(SKEY, JSON.stringify(sess)) : localStorage.removeItem(SKEY); } catch {} }

export function account() { return sess ? { email: sess.email, lastSync, status } : null; }

async function authFetch(path, body) {
  let r;
  try { r = await req('/auth/v1' + path, { method: 'POST', headers: { apikey: PUB, 'Content-Type': 'application/json' }, body: JSON.stringify(body) }); }
  catch { throw new Error('Sem internet agora. Tente de novo.'); }
  const j = await r.json().catch(() => ({}));
  if (!r.ok) { const e = new Error(authMsg(j)); e.status = r.status; throw e; }
  return j;
}
function authMsg(j) {
  const m = String(j.msg || j.error_description || j.message || j.error || '').toLowerCase();
  if (m.includes('invalid login')) return 'E-mail ou senha errados.';
  if (m.includes('email not confirmed')) return 'Falta confirmar o e-mail. Abra o link que chegou na sua caixa de entrada.';
  if (m.includes('already registered') || m.includes('already been registered')) return 'Este e-mail já tem conta. Use Entrar.';
  if (m.includes('password')) return 'A senha precisa ter pelo menos 8 caracteres, com letras e números.';
  if (m.includes('rate limit') || m.includes('too many')) return 'Muitas tentativas. Espere alguns minutos e tente de novo.';
  if (m.includes('email')) return 'Confira o e-mail digitado.';
  return 'Não deu certo agora. Confira a internet e tente de novo.';
}
function setSession(j) {
  sess = { access: j.access_token, refresh: j.refresh_token, exp: Date.now() + (j.expires_in || 3600) * 1000, email: j.user?.email || sess?.email || '', lastSync };
  keep();
}
async function token() {
  if (!sess) return null;
  if (Date.now() < sess.exp - 60e3) return sess.access;
  try { setSession(await authFetch('/token?grant_type=refresh_token', { refresh_token: sess.refresh })); return sess.access; }
  catch (e) {
    if (!e.status || e.status >= 500 || e.status === 429) { status = 'Sem internet agora. Está salvo no aparelho e vai para a nuvem depois.'; emit(); return null; }
    try { const o = JSON.parse(localStorage.getItem(SKEY) || 'null'); if (o && o.refresh !== sess.refresh) { sess = o; return token(); } } catch {}
    status = 'Seu acesso venceu. Entre de novo para continuar de onde parou.'; sess = null; keep(); emit(); return null;
  }
}

export async function signUp(email, password) {
  if (password.length < 8) throw new Error('A senha precisa ter pelo menos 8 caracteres.');
  const r = await fetch(URL_ + '/auth/v1/signup?redirect_to=' + encodeURIComponent(APP_URL), { method: 'POST', headers: { apikey: PUB, 'Content-Type': 'application/json' }, body: JSON.stringify({ email, password }) });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(authMsg(j));
  if (j.access_token) { setSession(j); await syncNow(); return 'in'; }
  return 'confirm';
}
// pede a senha de novo para abrir o cofre das chaves neste aparelho (ou ligar uma chave antiga à conta)
export async function confirmPassword(password) {
  if (!sess) throw new Error('Seu acesso venceu. Entre de novo.');
  if (!password) throw new Error('Escreva a senha da sua conta.');
  return signIn(sess.email || jwt(sess.access).email || '', password);
}
export async function signIn(email, password) {
  const j = await authFetch('/token?grant_type=password', { email, password });
  // conta diferente da dona deste aparelho: começa vazia, sem ver nem herdar nada da outra
  const id = j.user?.id || jwt(j.access_token).sub || '';
  if (owner() && id && owner() !== id) { await wipeLocal({ keys: true }); await vault.forget(); }
  setOwner(id); status = '';
  setSession(j);
  await syncNow();
  try { await vault.unlock(password, id); } catch {}
  await syncNow(); // a chave criptografada sobe já
}
export async function resetPassword(email) {
  await fetch(URL_ + '/auth/v1/recover?redirect_to=' + encodeURIComponent(APP_URL), { method: 'POST', headers: { apikey: PUB, 'Content-Type': 'application/json' }, body: JSON.stringify({ email }) });
}
export async function setNewPassword(password) {
  const t = await token(); if (!t) throw new Error('Entre de novo.');
  const r = await fetch(URL_ + '/auth/v1/user', { method: 'PUT', headers: { apikey: PUB, Authorization: 'Bearer ' + t, 'Content-Type': 'application/json' }, body: JSON.stringify({ password }) });
  if (!r.ok) throw new Error(authMsg(await r.json().catch(() => ({}))));
  try { await vault.unlock(password, jwt(sess.access).sub || owner()); syncNow(); } catch {}
}
export async function signOut() {
  clearTimeout(timer); if (busy) await busy;
  if (!sess) throw new Error('Seu acesso venceu. Entre de novo para guardar tudo antes de sair.');
  if (vault.anyLoose()) throw new Error('Confirme a senha para guardar as suas chaves na conta antes de sair.');
  const t = await token();
  if (!t) throw new Error(sess ? 'Preciso de internet para guardar tudo na nuvem antes de sair. Nada foi apagado. Tente de novo daqui a pouco.' : 'Seu acesso venceu. Entre de novo para guardar tudo antes de sair.');
  try { const remote = await pull(); if (remote) replaceState(merge(load(), remote)); await push(); }
  catch { throw new Error('A nuvem não respondeu, então não saí para não perder nada. Tente de novo daqui a pouco.'); }
  clearTimeout(timer);
  sess = null; keep(); status = ''; lastSync = 0;
  req('/auth/v1/logout?scope=local', { method: 'POST', headers: { apikey: PUB, Authorization: 'Bearer ' + t } }).catch(() => {});
  await wipeLocal({ keys: true }); await vault.forget(); // tudo volta da nuvem quando ela entrar de novo
}

// Volta do link do e-mail (confirmação ou troca de senha): o Supabase manda a sessão no endereço.
// Nunca entra só porque um endereço trouxe um acesso: primeiro pergunta ao Supabase de quem é a conta.
// Se não for a dona deste aparelho, devolve 'other' e o app pede confirmação antes (acceptLink).
let pendingLink = null;
export async function takeLinkSession() {
  const h = location.hash;
  if (!/access_token=|error_description=/.test(h)) return null;
  const p = new URLSearchParams(h.slice(1));
  history.replaceState(null, '', location.pathname + '#/hoje');
  if (p.get('error_description')) return { error: 'O link do e-mail venceu ou já foi usado. Peça outro.' };
  const access = p.get('access_token') || '', refresh = p.get('refresh_token') || '';
  let user = null;
  try { const r = await req('/auth/v1/user', { headers: { apikey: PUB, Authorization: 'Bearer ' + access } }); if (r.ok) user = await r.json(); } catch {}
  if (!user || !user.id || !refresh) return { error: 'Não consegui conferir esse link agora. Abra de novo com internet, ou peça outro.' };
  const link = { j: { access_token: access, refresh_token: refresh, expires_in: Number(p.get('expires_in') || 3600), user }, type: p.get('type') || '' };
  const mine = sess ? jwt(sess.access).sub : owner();
  if (mine && mine !== user.id) { pendingLink = link; return { other: true, email: user.email || '', type: link.type }; }
  setOwner(user.id); setSession(link.j);
  return { type: link.type };
}
// Entrar com a conta do link, que é outra: se alguém está conectada, guarda tudo dela na nuvem antes de limpar.
export async function acceptLink() {
  const link = pendingLink; pendingLink = null;
  if (!link) throw new Error('O link não vale mais. Peça outro.');
  if (sess) await signOut();
  await wipeLocal({ keys: true }); await vault.forget();
  setOwner(link.j.user.id); status = ''; setSession(link.j);
  return { type: link.type };
}
export function dropLink() { pendingLink = null; }

// ---------- junção: nunca perde progresso de nenhum dos lados ----------
const maxNum = (a, b) => Math.max(Number(a) || 0, Number(b) || 0);
function mergeObjMax(a = {}, b = {}) { const o = { ...a }; for (const k in b) o[k] = (typeof b[k] === 'string' && typeof o[k] === 'string') ? (o[k] > b[k] ? o[k] : b[k]) : o[k] === undefined ? b[k] : (typeof o[k] === 'number' ? maxNum(o[k], b[k]) : o[k]); return o; }
function cardScore(c) { return [(c?.fsrs?.reps) || 0, String(c?.fsrs?.last_review || '')]; }
// tema da semana: vale o formato novo (v2); entre dois, o tema mais adiantado e a sequência mais recente
function mergeTheme(x, y) {
  const v = t => t && t.v === 2 && Array.isArray(t.days);
  if (!v(x)) return v(y) ? y : x; if (!v(y)) return x;
  if (x.i !== y.i) return x.i > y.i ? x : y;
  const lx = x.days[x.days.length - 1] || '', ly = y.days[y.days.length - 1] || '';
  return lx > ly || (lx === ly && x.days.length >= y.days.length) ? x : y;
}
export function merge(a, b) {
  if (!b) return a; if (!a) return b;
  const o = { ...b, ...a };
  o.created = [a.created, b.created].filter(Boolean).sort()[0];
  // cartões zerados num aparelho não voltam pela nuvem: vale o reinício mais recente
  o.cardsReset = [a.cardsReset, b.cardsReset].filter(Boolean).sort().pop();
  o.cards = { ...b.cards };
  for (const id in a.cards) {
    const x = a.cards[id], y = o.cards[id];
    if (!y) { o.cards[id] = x; continue; }
    const [rx, lx] = cardScore(x), [ry, ly] = cardScore(y);
    o.cards[id] = rx > ry || (rx === ry && lx >= ly) ? x : y;
  }
  if (o.cardsReset) for (const id in o.cards) if (!(o.cards[id].born > o.cardsReset)) delete o.cards[id];
  o.theme = mergeTheme(a.theme, b.theme);
  { // caderno: por caractere, fica o mais adiantado (mais folhas completas; depois mais quadradinhos)
    const ca = a.caderno || {}, cb = b.caderno || {}, cc = {};
    for (const k of new Set([...Object.keys(ca), ...Object.keys(cb)])) {
      const x = ca[k], y = cb[k]; if (!x || !y) { cc[k] = x || y; continue; }
      const sx = x.sheets || 0, sy = y.sheets || 0;
      cc[k] = sx !== sy ? (sx > sy ? x : y) : ((x.cells || []).length >= (y.cells || []).length ? x : y);
    }
    o.caderno = cc;
  }
  o.days = { ...b.days };
  for (const k in a.days) { const x = a.days[k], y = o.days[k]; if (!y) { o.days[k] = x; continue; }
    const d = { secs: maxNum(x.secs, y.secs), langs: [...new Set([...(x.langs || []), ...(y.langs || [])])] };
    if (x.sk || y.sk) { d.sk = {}; for (const l of new Set([...Object.keys(x.sk || {}), ...Object.keys(y.sk || {})])) d.sk[l] = mergeObjMax((x.sk || {})[l] || {}, (y.sk || {})[l] || {}); }
    if (x.ext || y.ext) { const m = new Map(); [...(y.ext || []), ...(x.ext || [])].forEach(e => m.set(e.at, e)); d.ext = [...m.values()]; }
    o.days[k] = d; }
  // rotina: férias (junta pela data em que foram marcadas), porquê, plano e meta do mês (fica o mais recente)
  { const m = new Map(); [...(b.vacations || []), ...(a.vacations || [])].forEach(v => m.set(v.at, v)); o.vacations = [...m.values()].sort((x, y) => x.from.localeCompare(y.from)); }
  for (const k of ['why', 'plan']) { const x = a[k] || {}, y = b[k] || {}; o[k] = { ...y }; for (const l in x) o[k][l] = !y[l] || String(x[l].at || '') >= String(y[l].at || '') ? x[l] : y[l]; }
  o.monthGoal = { ...(b.monthGoal || {}), ...(a.monthGoal || {}) };
  // estante (4.18): junta os livros dos dois aparelhos; em cada livro fica a versão mais recente
  { const m = new Map(); [...(b.books || []), ...(a.books || [])].forEach(x => { const y = m.get(x.id); if (!y || String(x.at || '') >= String(y.at || '')) m.set(x.id, x); }); o.books = [...m.values()]; }
  o.diaryTheme = { ...(b.diaryTheme || {}), ...(a.diaryTheme || {}) };
  // degrau da semana (4.17): fica o mais adiantado; na mesma semana e degrau, "usou" vence
  { const x = a.degrau || {}, y = b.degrau || {}; o.degrau = {};
    for (const l of new Set([...Object.keys(x), ...Object.keys(y)])) { const p = x[l], q = y[l]; if (!p || !q) { o.degrau[l] = p || q; continue; }
      o.degrau[l] = (p.i || 0) !== (q.i || 0) ? ((p.i || 0) > (q.i || 0) ? p : q) : (p.week || '') !== (q.week || '') ? ((p.week || '') > (q.week || '') ? p : q) : (p.used ? p : q); } }
  o.bestStreak = maxNum(a.bestStreak, b.bestStreak);
  o.newLog = { ...b.newLog };
  for (const k in a.newLog) o.newLog[k] = mergeObjMax(a.newLog[k], o.newLog[k]);
  o.diary = { ...b.diary };
  for (const k in a.diary) { const x = a.diary[k], y = o.diary[k]; o.diary[k] = !y || JSON.stringify(x).length >= JSON.stringify(y).length ? x : y; }
  for (const k of ['zhNext', 'enShadowNext', 'zhPhraseNext', 'written', 'shadowDone', 'toneRight', 'toneTotal', 'pronChecks', 'pronOk']) o[k] = maxNum(a[k], b[k]);
  for (const k of ['enWords', 'customShadow']) { const seen = new Set(); o[k] = [...(a[k] || []), ...(b[k] || [])].filter(x => { const key = JSON.stringify(Array.isArray(x) ? x : (x.id || x.word)); if (seen.has(key)) return false; seen.add(key); return true; }); }
  for (const k in o) if (/Seen$/.test(k)) o[k] = mergeObjMax(a[k], b[k]);
  o.langOverride = a.langOverride || b.langOverride || null;
  o.name = a.name || b.name || '';
  // chaves criptografadas: fica a mais recente de cada uma (apagar também vale, com a data)
  o.keys = { ...(b.keys || {}) };
  for (const k in (a.keys || {})) { const x = a.keys[k], y = o.keys[k]; o.keys[k] = !y || (x.ts || 0) >= (y.ts || 0) ? x : y; }
  o.zhLearnedOn = { ...(b.zhLearnedOn || {}), ...(a.zhLearnedOn || {}) };
  o.met = mergeMet(a.met, b.met);
  o.speakLog = mergeObjMax(a.speakLog || {}, b.speakLog || {});
  for (const k of ['nightDone', 'sundayDone']) o[k] = String(a[k] || '') > String(b[k] || '') ? a[k] : b[k];
  o.weekRetry = String((a.weekRetry || {}).day || '') >= String((b.weekRetry || {}).day || '') ? a.weekRetry : b.weekRetry;
  const byId = new Map(); [...(b.myReads || []), ...(a.myReads || [])].forEach(r => byId.set(r.id, r)); o.myReads = [...byId.values()].sort((x, y) => y.id.localeCompare(x.id));
  const zm = new Map(); [...(a.zhMine || []), ...(b.zhMine || [])].forEach(p => { if (!zm.has(p[0])) zm.set(p[0], p); }); o.zhMine = [...zm.values()];
  o.monoLog = { ...(b.monoLog || {}), ...(a.monoLog || {}) }; o.diaryFix = { ...(b.diaryFix || {}), ...(a.diaryFix || {}) };
  // listas e mapas novos: juntar os dois lados sem perder nada
  o.enKnown = [...new Set([...(a.enKnown || []), ...(b.enKnown || [])])];
  // "Já sei essa" marcado ou desfeito: vale o mais recente de cada palavra (assim o desfazer chega nos outros celulares)
  { const la = a.enKnownLog || {}, lb = b.enKnownLog || {}, log = { ...lb };
    for (const k in la) if (!log[k] || String(la[k].at) >= String(log[k].at)) log[k] = la[k];
    if (Object.keys(log).length) { o.enKnownLog = log; const set = new Set(o.enKnown.map(x => String(x).toLowerCase())); for (const k in log) log[k].on ? set.add(k) : set.delete(k); o.enKnown = [...set]; } }
  o.piecesSeen = [...new Set([...(a.piecesSeen || []), ...(b.piecesSeen || [])])];
  o.earLvl = Math.max(a.earLvl || 0, b.earLvl || 0);
  o.writeLvl = { ...(b.writeLvl || {}) };
  for (const k in (a.writeLvl || {})) { const x = a.writeLvl[k], y = o.writeLvl[k]; o.writeLvl[k] = !y || String(x.day || '') >= String(y.day || '') ? x : y; }
  for (const k of ['mistakes', 'tests', 'readAloud']) { const m = new Map(); [...(b[k] || []), ...(a[k] || [])].forEach(x => m.set(x.id || x.date, x)); o[k] = [...m.values()].sort((x, y) => String(y.date || y.id).localeCompare(String(x.date || x.id))).slice(0, 300); }
  o.hardWords = { ...(b.hardWords || {}) };
  for (const k in (a.hardWords || {})) { const x = a.hardWords[k], y = o.hardWords[k]; o.hardWords[k] = !y || String(x.last || '') >= String(y.last || '') ? x : y; }
  return o;
}

// ---------- envio e busca ----------
let busy = null, timer = null;
// Pergunta à nuvem se o acesso ainda vale. Se foi cancelado, a renovação é recusada e o app trava, sem apagar nada.
async function stillValid() {
  const t = await token(); if (!t) return null;
  let r; try { r = await req('/auth/v1/user', { headers: { apikey: PUB, Authorization: 'Bearer ' + t } }); } catch { return t; }
  if (r.status !== 401 && r.status !== 403) return t;
  sess.exp = 0; return token();
}
async function pull() {
  const t = await stillValid(); if (!t) return null;
  const r = await req('/rest/v1/progress?select=data,updated_at', { headers: { apikey: PUB, Authorization: 'Bearer ' + t } });
  if (!r.ok) throw new Error('busca ' + r.status);
  const rows = await r.json();
  return rows[0]?.data || null;
}
async function push(keepalive) {
  const t = await token(); if (!t) throw new Error('sem acesso');
  const r = await req('/rest/v1/progress?on_conflict=user_id', {
    method: 'POST', keepalive: !!keepalive,
    headers: { apikey: PUB, Authorization: 'Bearer ' + t, 'Content-Type': 'application/json', Prefer: 'resolution=merge-duplicates,return=minimal' },
    body: JSON.stringify({ data: load(), updated_at: new Date().toISOString() }),
  });
  if (!r.ok) throw new Error('envio ' + r.status);
  lastSync = Date.now(); if (sess) { sess.lastSync = lastSync; keep(); }
}
export function syncNow() {
  if (!sess) return Promise.resolve();
  if (busy) return busy;
  busy = (async () => {
    try {
      const remote = await pull();
      if (remote) { replaceState(merge(load(), remote)); await vault.loadKeys(); }
      await push();
      status = '';
    } catch (e) { if (sess) status = navigator.onLine === false ? 'Sem internet: salvo no aparelho, envio quando voltar.' : 'Não deu para sincronizar agora. Tento de novo sozinho.'; }
    busy = null; emit();
  })();
  return busy;
}
onSave(() => { if (!sess) return; clearTimeout(timer); timer = setTimeout(() => { push().then(() => { status = ''; emit(); }).catch(() => {}); }, 3000); });
document.addEventListener('visibilitychange', () => { if (!sess) return; if (document.hidden) { clearTimeout(timer); push(true).catch(() => {}); } else syncNow(); });
window.addEventListener('online', () => syncNow());
export function syncLabel() {
  if (status) return status;
  if (!lastSync) return 'Ainda não sincronizado.';
  const d = new Date(lastSync);
  return 'Salvo na nuvem ' + (dayKey(d) === dayKey() ? 'hoje' : d.toLocaleDateString('pt-BR')) + ' às ' + d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }) + '.';
}

// ---------- áudios na nuvem (pasta privada "audio"; só quem tem conta lê e grava) ----------
async function audioName(k) {
  const h = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(k));
  return [...new Uint8Array(h)].map(b => b.toString(16).padStart(2, '0')).join('') + '.mp3';
}
const missing = new Set();
audioCloud.get = async k => {
  if (!sess || missing.has(k)) return null;
  const t = await token(); if (!t) return null;
  const r = await fetch(URL_ + '/storage/v1/object/authenticated/audio/' + await audioName(k), { headers: { apikey: PUB, Authorization: 'Bearer ' + t } });
  if (!r.ok) { missing.add(k); return null; }
  const bytes = new Uint8Array(await r.arrayBuffer());
  let str = ''; for (let i = 0; i < bytes.length; i += 8192) str += String.fromCharCode.apply(null, bytes.subarray(i, i + 8192));
  return btoa(str);
};
audioCloud.put = async (k, b64) => {
  if (!sess) return;
  const t = await token(); if (!t) return;
  const bin = atob(b64); const bytes = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  await fetch(URL_ + '/storage/v1/object/audio/' + await audioName(k), { method: 'POST', headers: { apikey: PUB, Authorization: 'Bearer ' + t, 'Content-Type': 'audio/mpeg' }, body: bytes });
  missing.delete(k);
};
