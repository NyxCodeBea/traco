// O método de estudo: cada item tem 3 níveis e uma regra clara de "aprendido".
//   nível 0: reconheço entre opções · nível 1: completo com pista · nível 2: lembro sozinha
// "Aprendido" = lembrou sozinha (nível 2, sem pista) em 3 dias diferentes. Nunca conta duas vezes no mesmo dia.
// Depois de aprendido, volta em cerca de 1, 3, 7, 16 e 35 dias.
// Errou: o item volta amanhã, em outra frase, um nível abaixo.
import { load, update, dayKey } from './core.js';

export const INTERVALS = [1, 3, 7, 16, 35];
export const MAX_REVIEWS = 8;
export const SOLO_DAYS = 3;
export const LEVEL_NAME = ['reconheço entre opções', 'completo com pista', 'lembro sozinha'];

export function addDays(day, n) { const d = new Date(day + 'T12:00:00'); d.setDate(d.getDate() + n); return dayKey(d); }
const today = () => dayKey();
const met = s => { const m = (s.met = s.met || { items: {}, days: {}, weeks: {}, zhOrder: null, cmp: {} }); for (const k of ['items', 'days', 'weeks', 'cmp']) m[k] = m[k] || {}; return m; };
export const items = () => (load().met || {}).items || {};
export const item = id => items()[id] || null;

// cria o item se ainda não existe (chega no nível 0, para praticar hoje)
export function ensure(id, props) {
  if (item(id)) return item(id);
  update(s => { const m = met(s); if (!m.items[id]) m.items[id] = { id, lvl: 0, solo: [], learned: false, step: 0, due: today(), cold: false, last: '', ctx: 0, created: today(), ...props }; });
  return item(id);
}

// result: 'solo' (nível 2, sem pista) | 'ok' (acertou com ajuda ou em nível mais baixo) | 'wrong'
// shown: o nível em que o exercício foi mostrado
export function record(id, result, shown) {
  const t = today();
  update(s => {
    const m = met(s), it = m.items[id]; if (!it) return;
    const d = (m.days[t] = m.days[t] || {}); const a = (d[it.lang] = d[it.lang] || { ok: 0, n: 0 });
    a.n++; if (result !== 'wrong') a.ok++;
    const lvl = shown == null ? it.lvl : shown;
    it.seen = t; it.last = result;
    if (result === 'wrong') {
      it.lvl = Math.max(0, Math.min(it.lvl, lvl) - 1); it.due = addDays(t, 1); it.wrongOn = t; it.ctx = (it.ctx || 0) + 1;
      if (it.learned) { it.learned = false; it.step = 0; it.solo = (it.solo || []).slice(-1); }
      return;
    }
    if (result === 'solo' && lvl >= 2) {
      it.lvl = 2; it.cold = false;
      // no dia em que aprendeu ainda é memória curta: não conta como dia "sozinha"
      if (it.created === t) { it.due = addDays(t, 1); return; }
      if (it.solo.includes(t)) return; // o mesmo dia nunca conta duas vezes
      it.solo = [...it.solo, t].slice(-12);
      if (!it.learned && new Set(it.solo).size >= SOLO_DAYS) { it.learned = true; it.learnedOn = t; it.step = 0; it.due = addDays(t, INTERVALS[0]); }
      else if (it.learned) { it.step = Math.min(it.step + 1, INTERVALS.length - 1); it.due = addDays(t, INTERVALS[it.step]); }
      else it.due = addDays(t, 1);
      return;
    }
    // acertou com ajuda: sobe um nível (até lembrar sozinha); aprendido que precisou de pista volta antes
    it.lvl = Math.max(it.lvl, Math.min(2, lvl + 1));
    if (it.learned) { it.step = Math.max(0, it.step - 1); it.due = addDays(t, INTERVALS[it.step]); }
    else it.due = addDays(t, 1);
  });
}
export const itemsCreatedToday = lang => Object.values(items()).filter(it => it.lang === lang && it.created === today());
// acertou ainda dentro da aula de hoje: sobe o nível sem mexer na data
export function stepUp(id) { update(s => { const it = met(s).items[id]; if (it && it.lvl < 2) it.lvl++; }); }
export function setCold(id, on = true) { update(s => { const it = met(s).items[id]; if (it) { it.cold = on; if (on) it.due = addDays(today(), 1) < it.due ? addDays(today(), 1) : it.due; } }); }

// Até 8 revisões. Se ela faltou uns dias, não acumula: escolhe as mais importantes.
export function pickReviews(lang, max = MAX_REVIEWS) {
  const t = today();
  const due = Object.values(items()).filter(it => it.lang === lang && it.due <= t && it.created !== t && it.seen !== t);
  const score = it => (it.cold ? 1000 : 0) + (it.wrongOn && it.wrongOn >= addDays(t, -2) ? 500 : 0) + (!it.learned ? 200 + it.lvl * -10 : 0)
    + Math.min(60, Math.round((new Date(t) - new Date(it.due)) / 864e5)) + (it.type === 'link' && it.link === 'som' ? 1 : 0);
  // uma ligação por palavra por sessão, para variar
  const byRef = new Set(), out = [];
  for (const it of due.sort((a, b) => score(b) - score(a))) { const k = it.ref + '|' + (it.type || ''); if (byRef.has(k)) continue; byRef.add(k); out.push(it); if (out.length >= max) break; }
  return out;
}
export const dueTotal = lang => Object.values(items()).filter(it => (!lang || it.lang === lang) && it.due <= today()).length;
// atraso de verdade (mais de 3 dias esperando): é isso que segura as palavras novas
export const backlog = () => { const lim = addDays(today(), -3); return Object.values(items()).filter(it => it.due <= lim).length; };

// Como está cada item: lembro sozinha | lembro com ajuda | ainda não
export function bucket(it) {
  if (!it) return 'nao';
  if (it.last === 'wrong' || (!it.last && it.lvl === 0)) return 'nao';
  if (it.learned || (it.last === 'solo' && it.lvl >= 2)) return 'sozinha';
  return 'ajuda';
}
export function snapshot(lang, ids) {
  const out = { sozinha: 0, ajuda: 0, nao: 0 };
  (ids || Object.keys(items())).map(item).filter(it => it && it.lang === lang).forEach(it => out[bucket(it)]++);
  return out;
}
export function weekKey(d = new Date()) { const x = new Date(d); x.setDate(x.getDate() - ((x.getDay() + 6) % 7)); return dayKey(x); }
export function saveWeek(lang, snap) { const w = weekKey(); update(s => { const m = met(s); m.weeks[w] = { ...(m.weeks[w] || {}), [lang]: snap }; }); }
export function lastWeek(lang) { const w = weekKey(), ks = Object.keys((load().met || {}).weeks || {}).filter(k => k < w).sort(); const k = ks[ks.length - 1]; return k ? (load().met.weeks[k] || {})[lang] || null : null; }

// Nível certo: acertou quase tudo em 3 dias seguidos de estudo: sobe um pouco. Errou muito: desce, sem bronca.
export function levelAdjust(lang) {
  const days = (load().met || {}).days || {};
  const ds = Object.keys(days).filter(d => d < today() && (days[d][lang] || {}).n >= 4).sort().slice(-3);
  const acc = d => days[d][lang].ok / days[d][lang].n;
  if (ds.length && acc(ds[ds.length - 1]) < 0.6) return { adj: -1, msg: 'Ontem foi puxado. Hoje vamos com menos coisa nova e mais ajuda.' };
  if (ds.length === 3 && ds.every(d => acc(d) >= 0.9)) return { adj: 1, msg: 'Você acertou quase tudo nos últimos 3 dias. Subimos um pouquinho.' };
  return { adj: 0, msg: '' };
}

// O que ela já tinha estudado entra na fila do método (o que estava aprendido continua aprendido).
// Roda sempre que o app abre ou recebe dados da nuvem; só grava quando falta algum item.
export function migrate(hsk1, enWords, cards, reviewState) {
  const s0 = load(), have = (s0.met || {}).items || {}, t = today();
  const learnedCard = id => { const c = (cards || {})[id]; return !!(c && c.fsrs && c.fsrs.reps > 0 && c.fsrs.state === reviewState); };
  const add = []; let k = 0; const spread = L => addDays(t, L ? 1 + (k++ % 7) : (k++ % 3));
  hsk1.slice(0, s0.zhNext || 0).forEach(w => ['ouvir', 'som', 'escrever'].forEach(link => {
    const id = `zh:${w[0]}:${link}`; if (have[id]) return;
    const L = learnedCard('zh-' + w[0]);
    add.push({ id, lang: 'zh', type: 'link', link, ref: w[0], lvl: L ? 2 : 1, solo: [], learned: L, step: 0, due: spread(L), cold: false, last: L ? 'solo' : 'ok', ctx: 0, created: '2000-01-01', migrated: true });
  }));
  (enWords || []).forEach(w => {
    const id = 'en:' + w.id; if (have[id]) return;
    const L = learnedCard(w.id);
    add.push({ id, lang: 'en', type: 'word', ref: w.id, lvl: L ? 2 : 1, solo: [], learned: L, step: 0, due: spread(L), cold: false, last: L ? 'solo' : 'ok', ctx: 0, created: '2000-01-01', migrated: true });
  });
  if (add.length) update(s => { const m = met(s); add.forEach(x => { if (!m.items[x.id]) m.items[x.id] = x; }); });
  return add.length;
}
// sincronização: junta os itens de dois aparelhos (fica o que foi visto por último)
export function mergeMet(a, b) {
  if (!a) return b; if (!b) return a;
  const o = { ...b, ...a, items: { ...(b.items || {}) }, days: { ...(b.days || {}) }, weeks: { ...(b.weeks || {}), ...(a.weeks || {}) }, cmp: { ...(b.cmp || {}), ...(a.cmp || {}) } };
  for (const [k, x] of Object.entries(a.items || {})) { const y = o.items[k]; o.items[k] = !y || String(x.seen || x.created || '') >= String(y.seen || y.created || '') ? x : y; }
  for (const [d, x] of Object.entries(a.days || {})) { const y = o.days[d] || {}; o.days[d] = { ...y }; for (const l in x) o.days[d][l] = !y[l] || x[l].n >= y[l].n ? x[l] : y[l]; }
  o.zhOrder = !a.zhOrder ? b.zhOrder : !b.zhOrder ? a.zhOrder : (a.zhOrder.ts || 0) >= (b.zhOrder.ts || 0) ? a.zhOrder : b.zhOrder;
  o.mig = a.mig || b.mig;
  return o;
}
