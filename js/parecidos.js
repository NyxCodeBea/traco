// Caracteres muito parecidos não entram no mesmo dia. Quando os dois já são conhecidos, aí sim são comparados lado a lado.
import { HSK1 } from './data.js';
import { load, update } from './core.js';

export const SIMILAR = [
  ['人', '八', '大', '太', '天'],
  ['他', '她'],
  ['吗', '妈'],
  ['九', '几', '儿'],
  ['午', '年'],
  ['上', '下'],
  ['东', '车'],
  ['小', '少'],
  ['子', '字', '学', '了'],
  ['京', '亮', '高'],
  ['名', '多'],
  ['茶', '菜'],
  ['来', '米'],
  ['今', '会'],
  ['问', '同'],
];
const GROUP = {}; SIMILAR.forEach((g, i) => g.forEach(c => { GROUP[c] = i; }));
export const groupOf = ch => GROUP[ch];
export function clash(word, chars) {
  return [...word].some(c => GROUP[c] != null && chars.some(o => o !== c && GROUP[o] === GROUP[c]));
}

// A ordem das palavras do HSK 1 é a da lista, mas pode ser trocada para afastar parecidos.
// A troca fica no progresso (sincroniza) e é aplicada na própria lista, só depois do que ela já aprendeu.
const ORIGINAL = HSK1.slice();
export function applyOrder() {
  const o = ((load().met || {}).zhOrder || {}).list;
  if (!o || !o.length) return;
  const byHz = new Map(ORIGINAL.map(w => [w[0], w]));
  const seen = new Set(), out = [];
  o.forEach(h => { const w = byHz.get(h); if (w && !seen.has(h)) { out.push(w); seen.add(h); } });
  ORIGINAL.forEach(w => { if (!seen.has(w[0])) out.push(w); });
  HSK1.splice(0, HSK1.length, ...out);
}
// Antes de ensinar n palavras novas: se a próxima tem um caractere parecido com um de hoje, ela vai para depois.
export function planNew(n, todayChars) {
  const s = load(), z = s.zhNext || 0, chars = [...todayChars];
  const list = HSK1.map(w => w[0]);
  let changed = false;
  for (let k = 0; k < n && z + k < list.length; k++) {
    const i = z + k;
    if (!clash(list[i], chars)) { chars.push(...list[i]); continue; }
    const j = list.findIndex((h, x) => x > i && !clash(h, chars));
    if (j < 0) break;
    const [w] = list.splice(j, 1); list.splice(i, 0, w); changed = true;
    chars.push(...w);
  }
  if (changed) { update(st => { st.met = st.met || { items: {}, days: {}, weeks: {}, cmp: {} }; st.met.zhOrder = { list, ts: Date.now() }; }); applyOrder(); }
  return HSK1.slice(z, z + n);
}
// grupos com 2 ou mais caracteres já conhecidos (nenhum aprendido hoje): bons para comparar lado a lado
export function readyPairs(knownChars, learnedToday) {
  return SIMILAR.map(g => g.filter(c => knownChars.includes(c) && !learnedToday.includes(c))).filter(g => g.length >= 2);
}
