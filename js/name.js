// O nome da pessoa não fica no código do app: vem do progresso dela, só depois de entrar na conta.
// O conteúdo de estudo usa {N} no lugar do nome, e aqui trocamos pelo nome dela.
import { load } from './core.js';
import { ZH_PHRASES } from './data.js';
import { ZH_READING, EN_READING } from './reading.js';
import { THEMES } from './themes.js';

// só letras, espaço, ponto e hífen: o nome nunca vira código na página
export const cleanName = n => String(n || '').replace(/[<>&"'`{}\\/=]/g, '').trim().slice(0, 24);
export const myName = () => cleanName(load().name);
const spots = [];
(function find(o) {
  if (!o || typeof o !== 'object') return;
  for (const k of Object.keys(o)) {
    const v = o[k];
    if (typeof v === 'string') { if (v.includes('{N}')) spots.push([o, k, v]); }
    else find(v);
  }
})([ZH_PHRASES, ZH_READING, EN_READING, THEMES]);
let done = null;
export function personalize() {
  const n = myName() || 'Ana';
  if (n === done) return;
  for (const [o, k, t] of spots) o[k] = t.split('{N}').join(n);
  done = n;
}
