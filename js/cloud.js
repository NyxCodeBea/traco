// Conta e sincronização na nuvem (Supabase).
// A chave abaixo é a chave PÚBLICA do projeto: pode ficar no app. Quem protege os dados é a regra
// do banco (RLS): cada conta só lê e grava a própria linha. A senha vai direto para o Supabase e
// nunca é guardada aqui. A chave do Gemini nunca vai para a nuvem.
import { load, replaceState, onSave, dayKey, audioCloud } from './core.js';

const URL_ = 'https://hxskchxnljvkictkpgih.supabase.co';
const PUB = 'sb_publishable_kW43IRyYvWK1XbEkf2377Q_8sEGq1aX';
const SKEY = 'traco.cloud';
const APP_URL = 'https://nyxcodebea.github.io/traco/';

let sess = null;
try { sess = JSON.parse(localStorage.getItem(SKEY) || 'null'); } catch {}
let lastSync = sess?.lastSync || 0;
let status = '';
const listeners = [];
export function onCloud(fn) { listeners.push(fn); }
function emit() { listeners.forEach(f => { try { f(); } catch {} }); }
function keep() { try { sess ? localStorage.setItem(SKEY, JSON.stringify(sess)) : localStorage.removeItem(SKEY); } catch {} }

export function account() { return sess ? { email: sess.email, lastSync, status } : null; }

async function authFetch(path, body) {
  const r = await fetch(URL_ + '/auth/v1' + path, { method: 'POST', headers: { apikey: PUB, 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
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
  catch (e) { if (!e.status) { status = 'Sem internet agora.'; emit(); return null; } status = 'Entre de novo na sua conta.'; sess = null; keep(); emit(); return null; }
}

export async function signUp(email, password) {
  if (password.length < 8) throw new Error('A senha precisa ter pelo menos 8 caracteres.');
  const r = await fetch(URL_ + '/auth/v1/signup?redirect_to=' + encodeURIComponent(APP_URL), { method: 'POST', headers: { apikey: PUB, 'Content-Type': 'application/json' }, body: JSON.stringify({ email, password }) });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(authMsg(j));
  if (j.access_token) { setSession(j); await syncNow(); return 'in'; }
  return 'confirm';
}
export async function signIn(email, password) {
  setSession(await authFetch('/token?grant_type=password', { email, password }));
  await syncNow();
}
export async function resetPassword(email) {
  await fetch(URL_ + '/auth/v1/recover?redirect_to=' + encodeURIComponent(APP_URL), { method: 'POST', headers: { apikey: PUB, 'Content-Type': 'application/json' }, body: JSON.stringify({ email }) });
}
export async function setNewPassword(password) {
  const t = await token(); if (!t) throw new Error('Entre de novo.');
  const r = await fetch(URL_ + '/auth/v1/user', { method: 'PUT', headers: { apikey: PUB, Authorization: 'Bearer ' + t, 'Content-Type': 'application/json' }, body: JSON.stringify({ password }) });
  if (!r.ok) throw new Error(authMsg(await r.json().catch(() => ({}))));
}
export async function signOut() {
  await push().catch(() => {});
  const t = sess?.access;
  sess = null; keep(); status = ''; emit();
  if (t) fetch(URL_ + '/auth/v1/logout', { method: 'POST', headers: { apikey: PUB, Authorization: 'Bearer ' + t } }).catch(() => {});
}

// Volta do link do e-mail (confirmação ou troca de senha): o Supabase manda a sessão no endereço.
export function takeLinkSession() {
  const h = location.hash;
  if (!/access_token=|error_description=/.test(h)) return null;
  const p = new URLSearchParams(h.slice(1));
  history.replaceState(null, '', location.pathname + '#/progresso');
  if (p.get('error_description')) return { error: 'O link do e-mail venceu ou já foi usado. Peça outro.' };
  sess = { access: p.get('access_token'), refresh: p.get('refresh_token'), exp: Date.now() + Number(p.get('expires_in') || 3600) * 1000, email: '', lastSync };
  try { sess.email = JSON.parse(atob(sess.access.split('.')[1].replace(/-/g, '+').replace(/_/g, '/'))).email || ''; } catch {}
  keep();
  return { type: p.get('type') };
}

// ---------- junção: nunca perde progresso de nenhum dos lados ----------
const maxNum = (a, b) => Math.max(Number(a) || 0, Number(b) || 0);
function mergeObjMax(a = {}, b = {}) { const o = { ...a }; for (const k in b) o[k] = (typeof b[k] === 'string' && typeof o[k] === 'string') ? (o[k] > b[k] ? o[k] : b[k]) : o[k] === undefined ? b[k] : (typeof o[k] === 'number' ? maxNum(o[k], b[k]) : o[k]); return o; }
function cardScore(c) { return [(c?.fsrs?.reps) || 0, String(c?.fsrs?.last_review || '')]; }
export function merge(a, b) {
  if (!b) return a; if (!a) return b;
  const o = { ...b, ...a };
  o.created = [a.created, b.created].filter(Boolean).sort()[0];
  o.cards = { ...b.cards };
  for (const id in a.cards) {
    const x = a.cards[id], y = o.cards[id];
    if (!y) { o.cards[id] = x; continue; }
    const [rx, lx] = cardScore(x), [ry, ly] = cardScore(y);
    o.cards[id] = rx > ry || (rx === ry && lx >= ly) ? x : y;
  }
  o.days = { ...b.days };
  for (const k in a.days) { const x = a.days[k], y = o.days[k]; o.days[k] = y ? { secs: maxNum(x.secs, y.secs), langs: [...new Set([...(x.langs || []), ...(y.langs || [])])] } : x; }
  o.newLog = { ...b.newLog };
  for (const k in a.newLog) o.newLog[k] = mergeObjMax(a.newLog[k], o.newLog[k]);
  o.diary = { ...b.diary };
  for (const k in a.diary) { const x = a.diary[k], y = o.diary[k]; o.diary[k] = !y || JSON.stringify(x).length >= JSON.stringify(y).length ? x : y; }
  for (const k of ['zhNext', 'enShadowNext', 'zhPhraseNext', 'written', 'shadowDone', 'toneRight', 'toneTotal', 'pronChecks', 'pronOk']) o[k] = maxNum(a[k], b[k]);
  for (const k of ['enWords', 'customShadow']) { const seen = new Set(); o[k] = [...(a[k] || []), ...(b[k] || [])].filter(x => { const key = JSON.stringify(Array.isArray(x) ? x : (x.id || x.word)); if (seen.has(key)) return false; seen.add(key); return true; }); }
  for (const k in o) if (/Seen$/.test(k)) o[k] = mergeObjMax(a[k], b[k]);
  o.langOverride = a.langOverride || b.langOverride || null;
  const byId = new Map(); [...(b.myReads || []), ...(a.myReads || [])].forEach(r => byId.set(r.id, r)); o.myReads = [...byId.values()].sort((x, y) => y.id.localeCompare(x.id));
  const zm = new Map(); [...(a.zhMine || []), ...(b.zhMine || [])].forEach(p => { if (!zm.has(p[0])) zm.set(p[0], p); }); o.zhMine = [...zm.values()];
  o.monoLog = { ...(b.monoLog || {}), ...(a.monoLog || {}) }; o.diaryFix = { ...(b.diaryFix || {}), ...(a.diaryFix || {}) };
  // listas e mapas novos: juntar os dois lados sem perder nada
  o.enKnown = [...new Set([...(a.enKnown || []), ...(b.enKnown || [])])];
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
async function pull() {
  const t = await token(); if (!t) return null;
  const r = await fetch(URL_ + '/rest/v1/progress?select=data,updated_at', { headers: { apikey: PUB, Authorization: 'Bearer ' + t } });
  if (!r.ok) throw new Error('busca ' + r.status);
  const rows = await r.json();
  return rows[0]?.data || null;
}
async function push(keepalive) {
  const t = await token(); if (!t) return;
  const r = await fetch(URL_ + '/rest/v1/progress?on_conflict=user_id', {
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
      if (remote) replaceState(merge(load(), remote));
      await push();
      status = '';
    } catch (e) { status = navigator.onLine === false ? 'Sem internet: salvo no aparelho, envio quando voltar.' : 'Não deu para sincronizar agora. Tento de novo sozinho.'; }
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
