// Explica a ordem dos traços: o nome de cada traço e qual regra faz ele vir naquela hora.
// Os dados vêm do Hanzi Writer (medianas dos traços, caixa de 1024, y para cima).

export const STROKE_RULES = [
  ['De cima para baixo', 'O que fica em cima vem antes: 三 é feito do traço de cima para o de baixo.'],
  ['Da esquerda para a direita', 'O lado esquerdo vem antes do direito: em 你, primeiro 亻 e depois 尔.'],
  ['Horizontal antes da vertical que cruza', 'Quando dois traços se cruzam, o deitado vem primeiro: 十.'],
  ['Diagonal esquerda primeiro', 'Em 人 e 八, o traço que desce para a esquerda vem antes do que desce para a direita.'],
  ['De fora para dentro', 'Primeiro a moldura e depois o que fica dentro: 月, 同.'],
  ['Feche a caixa por último', 'Paredes, depois o miolo, e a tampa de baixo no final: 国, 回.'],
  ['O do meio antes dos lados', 'Quando os lados são iguais, o meio vem primeiro: 小, 水.'],
  ['O pontinho por último', 'O ponto de cima à direita fica para o fim: 我, 犬.'],
];

export const WHY_ORDER = [
  'A mão anda sempre para a frente, sem voltar. Por isso fica rápido e o traço sai bonito.',
  'O caractere sai com as proporções certas, porque cada parte já encontra o seu lugar.',
  'Todo mundo escreve na mesma ordem, então você consegue ler o que outras pessoas escrevem à mão.',
  'Vira uma coreografia: a mão decora o caminho, e isso ajuda a lembrar do caractere.',
  'O teclado de escrever à mão do celular e os dicionários usam essa ordem para achar o caractere.',
];

const P = pts => pts.map(([x, y]) => [x, 900 - y]); // y para baixo, como na tela

function info(pts) {
  const p = P(pts);
  const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
  let len = 0; const segs = [];
  for (let i = 1; i < p.length; i++) { const dx = p[i][0] - p[i - 1][0], dy = p[i][1] - p[i - 1][1]; const l = Math.hypot(dx, dy); len += l; if (l > 4) segs.push([dx / l, dy / l, l]); }
  const [sx, sy] = p[0], [ex, ey] = p[p.length - 1];
  // canto: o ponto mais longe da linha reta início-fim; ângulo entre as duas pernas
  const chord = Math.hypot(ex - sx, ey - sy) || 1;
  let far = 0, fi = 0;
  p.forEach(([x, y], i) => { const d = Math.abs((ex - sx) * (sy - y) - (sx - x) * (ey - sy)) / chord; if (d > far) { far = d; fi = i; } });
  let turn = 0, turnAt = 1;
  if (far / Math.max(chord, len * 0.5) > 0.16 && fi > 0 && fi < p.length - 1) {
    const [cx, cy] = p[fi];
    const a1 = [cx - sx, cy - sy], a2 = [ex - cx, ey - cy];
    const l1 = Math.hypot(...a1), l2 = Math.hypot(...a2);
    if (l1 > 20 && l2 > 20) { turn = Math.acos(Math.max(-1, Math.min(1, (a1[0] * a2[0] + a1[1] * a2[1]) / (l1 * l2)))) * 180 / Math.PI; turnAt = l1 / (l1 + l2); }
  }
  // gancho: o último pedacinho (até 25% do traço) sai numa direção bem diferente
  let hook = false;
  { let acc = 0, k = p.length - 1; for (let i = p.length - 1; i > 0; i--) { acc += Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]); if (acc > len * 0.08) { k = i - 1; break; } }
    let acc2 = 0; for (let i = p.length - 1; i > k; i--) acc2 += Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]);
    if (k > 0 && acc2 < len * 0.3) { const vm = [p[k][0] - sx, p[k][1] - sy], ve = [ex - p[k][0], ey - p[k][1]]; const l1 = Math.hypot(...vm), l2 = Math.hypot(...ve); if (l1 > 0 && l2 > 0) { const a = Math.acos(Math.max(-1, Math.min(1, (vm[0] * ve[0] + vm[1] * ve[1]) / (l1 * l2)))) * 180 / Math.PI; if (a > 70) hook = true; } } }
  return { hook, p, sx, sy, ex, ey, dx: ex - sx, dy: ey - sy, len, minX: Math.min(...xs), maxX: Math.max(...xs), minY: Math.min(...ys), maxY: Math.max(...ys), turn, turnAt, cx: (Math.min(...xs) + Math.max(...xs)) / 2 };
}

function kind(s) {
  if (s.hook && s.len > 190 && Math.abs(s.dx) < Math.abs(s.dy) * 0.6) return { k: 'hook', name: 'vertical com gancho (竖钩 shùgōu)' };
  if (s.turn > 55 && s.turnAt >= 0.8) return { k: 'hook', name: Math.abs(s.dx) < Math.abs(s.dy) ? 'vertical com gancho (竖钩 shùgōu)' : 'traço com gancho (钩 gōu)' };
  if (s.turn > 55 && s.turnAt > 0.15) return { k: 'turn', name: s.hook ? 'traço com dobra e gancho (折钩 zhégōu)' : 'traço com dobra (折 zhé)' };
  if (s.hook && s.len > 190) return { k: 'hook', name: Math.abs(s.dx) < Math.abs(s.dy) * 0.5 ? 'vertical com gancho (竖钩 shùgōu)' : 'traço com gancho (钩 gōu)' };
  if (s.len < 190 && !(Math.abs(s.dy) < Math.abs(s.dx) * 0.4 && s.dx > 0)) return { k: 'dot', name: 'ponto (点 diǎn)' };
  const ax = Math.abs(s.dx), ay = Math.abs(s.dy);
  if (ay < ax * 0.4 && s.dx > 0) return { k: 'h', name: 'horizontal (横 héng)' };
  if (s.dy > 0 && (s.dx >= 0 ? ax < ay * 0.45 : ax < ay * 0.25)) return { k: 'v', name: 'vertical (竖 shù)' };
  if (s.dx < 0 && s.dy > 0) return { k: 'pie', name: 'diagonal para a esquerda (撇 piě)' };
  if (s.dx > 0 && s.dy > 0) return { k: 'na', name: 'diagonal para a direita (捺 nà)' };
  if (s.dx > 0 && s.dy < 0) return { k: 'ti', name: 'traço que sobe (提 tí)' };
  return { k: 'other', name: 'traço' };
}

const crosses = (v, h) => v.minX > h.minX - 20 && v.maxX < h.maxX + 20 && h.sy > v.minY + 25 && h.sy < v.maxY - 25;

export function explainStrokes(medians) {
  const S = medians.map(info);
  const K = S.map(kind);
  const all = { minX: Math.min(...S.map(s => s.minX)), maxX: Math.max(...S.map(s => s.maxX)), minY: Math.min(...S.map(s => s.minY)), maxY: Math.max(...S.map(s => s.maxY)) };
  const W = all.maxX - all.minX || 1, H = all.maxY - all.minY || 1;
  return S.map((s, i) => {
    const k = K[i], prev = S.slice(0, i), pk = K.slice(0, i);
    let why;
    if (i === 0) why = 'Começa pelo traço de cima, à esquerda: é por onde a mão começa.';
    else {
      // moldura: uma vertical e um traço com dobra que começam no mesmo canto de cima (口, 日, 月, 国)
      let frame = null;
      prev.forEach((v, a) => { if (pk[a].k !== 'v' && pk[a].k !== 'pie') return; prev.forEach((t, b) => { if (b === a || (pk[b].k !== 'turn' && pk[b].k !== 'hook')) return; if (Math.abs(t.sx - v.sx) < 120 && Math.abs(t.sy - v.sy) < 90 && t.maxX - v.minX > 200) frame = { minX: v.minX, maxX: t.maxX, minY: Math.min(v.minY, t.minY), maxY: Math.max(v.maxY, t.maxY) }; }); });
      const frameL = !!frame, frameR = !!frame;
      const isLast = i === S.length - 1;
      const pb = { minX: Math.min(...prev.map(q => q.minX)), maxX: Math.max(...prev.map(q => q.maxX)), minY: Math.min(...prev.map(q => q.minY)), maxY: Math.max(...prev.map(q => q.maxY)) };
      if (isLast && k.k === 'dot' && s.cx > all.minX + W * 0.6 && s.minY < all.minY + H * 0.35) why = 'O pontinho de cima à direita fica por último.';
      else if ((k.k === 'turn' || k.k === 'hook') && prev.some((q, j) => (pk[j].k === 'v' || pk[j].k === 'pie') && Math.abs(s.sx - q.sx) < 120 && Math.abs(s.sy - q.sy) < 90) && s.maxX - s.minX > 150) why = 'Depois da parede da esquerda, a de cima e a da direita saem num traço só, sem tirar o dedo.';
      else if (k.k === 'h' && frame && Math.abs(s.sy - frame.maxY) < 70 && (s.maxX - s.minX) > (frame.maxX - frame.minX) * 0.4 && s.sy > frame.minY + (frame.maxY - frame.minY) * 0.7) why = 'Feche a caixa por último: primeiro as paredes e o que vai dentro, a tampa de baixo no fim.';
      else if (frame && s.minX > frame.minX + 10 && s.maxX < frame.maxX - 10 && s.minY > frame.minY && s.maxY < frame.maxY + 10) why = 'De fora para dentro: a moldura já está pronta, agora vem o que fica dentro.';
      else if ((k.k === 'v' || k.k === 'pie' || k.k === 'hook') && prev.some((q, j) => pk[j].k === 'h' && crosses(s, q))) why = 'Horizontal antes da vertical: a vertical cruza o traço deitado, então vem depois dele.';
      else if (k.k === 'na' && pk[i - 1] && pk[i - 1].k === 'pie') why = 'Diagonal da esquerda antes da diagonal da direita.';
      else if (pk.length && i <= 2 && prev.some((q, j) => (pk[j].k === 'v' || pk[j].k === 'hook') && Math.abs(q.cx - (all.minX + W / 2)) < W * 0.15) && Math.abs(s.cx - (all.minX + W / 2)) > W * 0.2) why = 'O do meio antes dos lados: o traço central já foi, agora vêm os lados.';
      else if (s.minY > S[i - 1].maxY - 20) why = 'De cima para baixo: esta parte fica mais embaixo.';
      else if (s.minX > pb.maxX - 40 || (s.minX > S[i - 1].maxX - 30 && s.sx > pb.minX + W * 0.4)) why = 'Da esquerda para a direita: esta parte fica mais à direita.';
      else why = 'Segue o caminho da mão: de cima para baixo e da esquerda para a direita.';
    }
    return { name: k.name, why };
  });
}
