// Cofre das chaves do Gemini e do Groq. Cada chave só sai deste aparelho criptografada (AES-GCM de 256 bits).
// O segredo que abre o cofre nasce da senha da conta (PBKDF2 SHA-256, 600 mil voltas, sal deste app e da conta)
// e nunca é enviado nem escrito em texto: fica no IndexedDB como chave que o navegador usa, mas não deixa copiar.
// No progresso (aparelho e nuvem) só há texto embaralhado. A senha nunca é guardada.
import { load, update, keyHook } from './core.js';

export const NAMES = ['gemini', 'groq'];
const LEGACY = { gemini: 'traco.gemini', groq: 'traco.groq' }; // versões antigas: chave sem criptografia no aparelho
const DB = 'traco-cofre', ROUNDS = 600000;
let secret = null, owner = '', failed = {};
const clear = {}, seen = {};
const txt = new TextEncoder();
const b64 = u => btoa(String.fromCharCode(...u)), unb64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
const legacy = n => { try { return localStorage.getItem(LEGACY[n]) || ''; } catch { return ''; } };
const dropLegacy = n => { try { localStorage.removeItem(LEGACY[n]); } catch {} };
const stored = n => ((load().keys || {})[n] || {}).p || '';

function db(mode, f) {
  // o iPhone às vezes não responde ao IndexedDB: o app abre mesmo assim
  const limit = new Promise((_, no) => setTimeout(() => no(new Error('demorou')), 2500));
  return Promise.race([limit, new Promise((ok, no) => {
    const r = indexedDB.open(DB, 1);
    r.onupgradeneeded = () => r.result.createObjectStore('s'); r.onerror = () => no(r.error); r.onblocked = () => no(new Error('ocupado'));
    r.onsuccess = () => { const d = r.result, t = d.transaction('s', mode), q = f(t.objectStore('s')); t.oncomplete = () => { d.close(); ok(q.result); }; t.onabort = t.onerror = () => { d.close(); no(t.error); }; };
  })]);
}
async function derive(password, uid) {
  const m = await crypto.subtle.importKey('raw', txt.encode(password), 'PBKDF2', false, ['deriveKey']);
  return crypto.subtle.deriveKey({ name: 'PBKDF2', hash: 'SHA-256', salt: txt.encode('traco|chaves|' + uid), iterations: ROUNDS }, m, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
}
async function seal(plain, key, uid, n) {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  return 'v1.' + b64(iv) + '.' + b64(new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv, additionalData: txt.encode(uid + '|' + n) }, key, txt.encode(plain))));
}
async function open(pack, key, uid, n) {
  try { const [v, iv, c] = pack.split('.'); if (v !== 'v1') return ''; return new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: unb64(iv), additionalData: txt.encode(uid + '|' + n) }, key, unb64(c))); }
  catch { return ''; }
}
function put(n, pack) { update(s => { s.keys = { ...(s.keys || {}) }; s.keys[n] = { p: pack, ts: Date.now() }; }); seen[n] = pack; }

// Lê o que está guardado. Roda ao abrir o app e sempre que chega algo novo da nuvem.
export async function loadKeys() {
  if (!secret) { try { const g = await db('readonly', s => s.get('now')); if (g) { secret = g.secret; owner = g.owner; failed = g.failed || {}; } } catch {} }
  for (const n of NAMES) {
    const p = stored(n);
    if (p === seen[n]) continue;
    const c = p && secret ? await open(p, secret, owner, n) : '';
    if (p === stored(n)) { clear[n] = c; seen[n] = p; }
  }
}
// Chamado só quando a senha existe no app (entrar, confirmar a senha ou criar senha nova). A senha não é guardada.
export async function unlock(password, uid) {
  const key = await derive(password, uid), old = owner === uid ? secret : null;
  const out = {};
  for (const n of NAMES) {
    const p = stored(n), loose = legacy(n);
    let c = p ? await open(p, key, uid, n) : '', redo = false;
    if (!c && p && old) { c = await open(p, old, uid, n); redo = !!c; } // a senha mudou: troca a fechadura
    if (!c && loose) { c = loose; redo = true; }                       // chave antiga, sem criptografia
    out[n] = { c, redo, p, loose };
  }
  secret = key; owner = uid; failed = {};
  for (const n of NAMES) { const o = out[n]; clear[n] = o.c; seen[n] = o.p; if (o.p && !o.c) failed[n] = o.p; } // nem a senha de agora abre: aí sim está perdida
  try { await db('readwrite', s => s.put({ secret, owner, failed }, 'now')); } catch {}
  for (const n of NAMES) {
    const o = out[n];
    if (o.redo) put(n, await seal(o.c, key, uid, n));
    if (o.c && o.loose) dropLegacy(n); // só apaga a antiga depois de guardar a criptografada
  }
}
export const keyOf = n => clear[n] || legacy(n);
// vazia | pronta | solta (antiga, falta ligar à conta) | trancada (falta a senha de agora) | perdida (nem ela abre)
export function stateOf(n) {
  if (clear[n]) return 'pronta';
  if (legacy(n)) return 'solta';
  const p = stored(n);
  return !p ? 'vazia' : failed[n] === p ? 'perdida' : 'trancada';
}
export const anyLoose = () => NAMES.some(n => stateOf(n) === 'solta');
export const hasSecret = () => !!secret;
// Nunca guarda chave sem criptografia: sem o segredo, a tela pede a senha junto.
export async function saveKey(n, k) {
  if (!secret) throw new Error('Confirme a senha da conta para guardar a chave.');
  const p = await seal(k, secret, owner, n); clear[n] = k; put(n, p); dropLegacy(n);
}
export function removeKey(n) { clear[n] = ''; dropLegacy(n); put(n, ''); }
// sair ou trocar de conta: esquece o segredo e as chaves deste aparelho (na nuvem elas continuam criptografadas)
export async function forget() { secret = null; owner = ''; failed = {}; for (const n of NAMES) { clear[n] = ''; seen[n] = undefined; } try { await db('readwrite', s => s.clear()); } catch {} }

keyHook.get = keyOf;
