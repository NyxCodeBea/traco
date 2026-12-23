// Como a boca faz cada som: desenho da boca vista de lado (corte), com língua, lábios e o ar.
// A boca fica virada para a esquerda. Tudo é calculado aqui, sem imagens externas.

const PALATE = [[50, 86], [56, 88], [64, 81], [74, 76], [90, 70], [110, 64], [135, 60], [160, 61], [185, 66], [200, 76], [206, 92], [203, 104]];

// curva suave passando pelos pontos (Catmull-Rom)
function smooth(pts, close = false) {
  const p = close ? [pts[pts.length - 1], ...pts, pts[0], pts[1]] : [pts[0], ...pts, pts[pts.length - 1]];
  let d = `M ${pts[0][0]} ${pts[0][1]}`;
  for (let i = 1; i < p.length - 2; i++) {
    const [p0, p1, p2, p3] = [p[i - 1], p[i], p[i + 1], p[i + 2]];
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += ` C ${c1[0].toFixed(1)} ${c1[1].toFixed(1)}, ${c2[0].toFixed(1)} ${c2[1].toFixed(1)}, ${p2[0]} ${p2[1]}`;
  }
  return d + (close ? ' Z' : '');
}

// posições da língua: ponta, lâmina (frente), dorso (meio), costas
const TONGUE = {
  rest: { tip: [58, 126], blade: [90, 120], dors: [150, 110], back: [198, 124] },
  dental: { tip: [58, 99], blade: [80, 110], dors: [150, 112], back: [198, 124] },
  dentalS: { tip: [59, 104], blade: [80, 112], dors: [150, 112], back: [198, 124] },
  retro: { tip: [87, 72], blade: [100, 98], dors: [150, 108], back: [198, 124], curl: true },
  retroOpen: { tip: [87, 79], blade: [101, 101], dors: [150, 108], back: [198, 124], curl: true },
  palatal: { tip: [57, 122], blade: [92, 71], dors: [140, 86], back: [198, 118] },
  palatalOpen: { tip: [57, 122], blade: [92, 77], dors: [140, 88], back: [198, 118] },
  high: { tip: [57, 122], blade: [95, 81], dors: [138, 76], back: [198, 116] },
  alveolar: { tip: [66, 82], blade: [86, 96], dors: [150, 104], back: [198, 122] },
  velar: { tip: [58, 126], blade: [104, 116], dors: [160, 82], back: [192, 73] },
  velarOpen: { tip: [58, 126], blade: [104, 116], dors: [160, 90], back: [192, 84] },
  backHigh: { tip: [58, 126], blade: [100, 116], dors: [168, 74], back: [198, 104] },
  backMid: { tip: [58, 126], blade: [100, 116], dors: [165, 84], back: [198, 108] },
};

function tonguePath(t) {
  const root = [212, 196];
  if (t.curl) {
    // ponta dobrada para cima e para trás, mostrando a parte de baixo da língua
    const top = [root, [210, 140], t.back, t.dors, t.blade, [t.tip[0] - 6, t.tip[1] + 14], t.tip];
    const under = [t.tip, [t.tip[0] + 9, t.tip[1] + 10], [t.blade[0] - 4, t.blade[1] + 22], [80, 140], [130, 172], root];
    return smooth(top) + ' ' + smooth(under).replace(/^M [^C]+/, '') + ' Z';
  }
  const top = [root, [210, 140], t.back, t.dors, t.blade, t.tip];
  const under = [t.tip, [t.tip[0] + 5, t.tip[1] + 12], [76, 138], [130, 172], root];
  return smooth(top) + ' ' + smooth(under).replace(/^M [^C]+/, '') + ' Z';
}

function lips(kind) {
  // kind: neutral | spread | round
  const dx = kind === 'round' ? -9 : kind === 'spread' ? 3 : 0;
  const open = kind === 'round' ? 5 : kind === 'spread' ? 7 : 10;
  const up = 104 + (10 - open) / 2, lo = 110 - (10 - open) / 2;
  const fat = kind === 'round' ? 3 : 0;
  const upper = smooth([[46, 84], [36 + dx, 86 - fat], [28 + dx - fat, 95], [31 + dx, up], [44, up + 1]]);
  const lower = smooth([[44, lo], [31 + dx, lo], [28 + dx - fat, 120 + fat], [36 + dx, 130 + fat], [48, 131]]);
  return `<path d="${upper}" class="m-lip"/><path d="${lower}" class="m-lip"/>`;
}

function air(kind, t) {
  if (!kind) return '';
  const [x, y] = kind === 'velar' ? [186, 80] : kind === 'palatal' ? [92, 75] : kind === 'retro' ? [87, 76] : kind === 'dental' ? [58, 101] : [60, 101];
  const path = `M ${x + 6} ${y} Q ${(x + 40) / 2} ${y + 14}, 40 104 L 6 104`;
  return `<path d="${path}" class="m-air"/><path d="M 12 98 L 4 104 L 12 110" class="m-air-head"/>`;
}
function puff() {
  return `<g class="m-puff"><circle cx="14" cy="92" r="7"/><circle cx="8" cy="104" r="8"/><circle cx="15" cy="116" r="7"/><text x="11" y="137" text-anchor="middle">ar!</text></g>`;
}
function buzz() {
  return `<g class="m-buzz"><path d="M 226 150 q 5 -4 10 0 q 5 4 10 0"/><path d="M 226 160 q 5 -4 10 0 q 5 4 10 0"/><text x="236" y="178" text-anchor="middle">voz</text></g>`;
}

export function mouthSvg(cfg, { label = '' } = {}) {
  const t = TONGUE[cfg.tongue] || TONGUE.rest;
  const contact = cfg.contact ? `<circle cx="${cfg.contact[0]}" cy="${cfg.contact[1]}" r="6" class="m-contact"/>` : '';
  return `<svg viewBox="0 0 250 215" class="mouth" role="img" aria-label="${label}">
    <path d="M 120 0 C 92 2, 70 14, 58 30 C 48 44, 30 52, 17 62 C 12 66, 14 72, 22 74 C 30 76, 36 78, 40 86 L 40 128 C 38 140, 32 152, 38 164 C 46 178, 70 186, 92 196 C 104 202, 110 208, 112 215 L 250 215 L 250 0 Z" class="m-head"/>
    <path d="M 44 100 L 50 107 L 56 88 L 64 81 L 74 76 ${smooth(PALATE).replace(/^M [^C]+/, '').trim().replace(/^C/, 'C')} C 212 108, 220 124, 224 140 L 226 215 L 212 196 C 140 176, 70 150, 57 131 L 51 112 Z" class="m-cavity"/>
    <path d="${smooth(PALATE)} C 212 108, 220 124, 224 140 L 226 215" class="m-palate"/>
    <path d="M 46 85 C 46 92, 47 100, 50 107 C 53 104, 55 96, 56 88 Z" class="m-tooth"/>
    <path d="M 48 128 C 48 122, 49 116, 51 111 C 54 116, 56 122, 57 130 Z" class="m-tooth"/>
    <path d="${tonguePath(t)}" class="m-tongue"/>
    ${lips(cfg.lips || 'neutral')}
    <circle cx="96" cy="40" r="3" class="m-eye"/>
    ${contact}
    ${air(cfg.air, t)}
    ${cfg.puff ? puff() : ''}
    ${cfg.voice ? buzz() : ''}
  </svg>`;
}

// Os sons do mandarim que mais confundem quem fala português.
// ex: palavras do HSK 1/2 para ouvir; pt: o que fazer; br: parecido em português; err: erro comum.
export const ZH_SOUNDS = [
  { id: 'zh', bridge: ["Diga \"dji\" bem curto, como o \"dj\" de \"adjetivo\".", "Repita várias vezes e, a cada vez, leve a ponta da língua um pouquinho mais para trás no céu da boca.", "Quando a ponta estiver dobrada, atrás da gengiva, diga \"dje\": é o 这 zhè."], pair: [["知", "zhī"], ["鸡", "jī"]], title: 'zh', group: 'Língua dobrada para trás', fig: { tongue: 'retro', contact: [87, 72], lips: 'neutral' },
    steps: ['Dobre a ponta da língua para cima e para trás, até encostar no céu da boca, atrás da gengiva de cima.', 'Solte com um "dj" curto, sem sopro de ar.'],
    br: 'Parecido com o "dj" de "adjetivo", mas com a língua dobrada para trás.', err: 'Falar "z" ou "j" do português.', ex: [['这', 'zhè', 'este'], ['中国', 'zhōngguó', 'China']] },
  { id: 'ch', bridge: ["Diga \"tchau\" e fique só no \"tch\".", "Ponha a mão na frente da boca e sopre mais forte no \"tch\": tem que sentir o ar.", "Agora dobre a ponta da língua para trás e repita, com o sopro: 吃 chī."], pair: [["吃", "chī"], ["七", "qī"]], title: 'ch', group: 'Língua dobrada para trás', fig: { tongue: 'retro', contact: [87, 72], puff: true },
    steps: ['Mesma posição do zh: ponta da língua dobrada para trás, encostada.', 'Solte com um "tch" e um sopro forte de ar.'],
    br: 'Como o "tch" de "tchau", com a língua dobrada para trás e mais ar.', err: 'Falar "x" de "xícara" ou esquecer o sopro.', ex: [['吃', 'chī', 'comer'], ['茶', 'chá', 'chá']] },
  { id: 'sh', bridge: ["Faça um \"xxxx\" comprido, como quem pede silêncio.", "Sem parar o som, deslize a ponta da língua para trás pelo céu da boca. O som fica mais grosso.", "Pare onde ficou grosso e diga 是 shì."], pair: [["十", "shí"], ["习", "xí"]], title: 'sh', group: 'Língua dobrada para trás', fig: { tongue: 'retroOpen', air: 'retro' },
    steps: ['Dobre a ponta da língua para trás, quase encostando no céu da boca.', 'Deixe o ar passar pelo espacinho, sem parar.'],
    br: 'Como o "x" de "xícara", mas com a língua dobrada para trás.', err: 'Falar o "x" do português com a língua reta.', ex: [['是', 'shì', 'ser'], ['书', 'shū', 'livro']] },
  { id: 'r', bridge: ["Faça o \"xxxx\" grosso do sh, com a língua dobrada para trás.", "Sem mexer a língua, ligue a voz, como um \"jjjj\" de \"já\". Ponha a mão no pescoço e sinta vibrar.", "Diga 热 rè sem tirar a língua do lugar. A ponta fica solta, sem encostar."], pair: [["热", "rè"], ["乐", "lè"]], title: 'r', group: 'Língua dobrada para trás', fig: { tongue: 'retroOpen', air: 'retro', voice: true },
    steps: ['Mesma posição do sh: língua dobrada para trás, sem encostar.', 'Agora ligue a voz: o pescoço vibra.'],
    br: 'Fica entre o "j" de "já" e o "r" do inglês em "run". Não tem "r" de português.', err: 'Falar "r" de "rato" ou "r" de "caro".', ex: [['人', 'rén', 'pessoa'], ['热', 'rè', 'quente']] },
  { id: 'j', bridge: ["Diga \"dia\" do jeito carioca (\"djia\").", "Coloque a ponta da língua atrás dos dentes de baixo e repita, sorrindo.", "Agora diga 家 jiā."], pair: [["鸡", "jī"], ["知", "zhī"]], title: 'j', group: 'Ponta da língua embaixo', fig: { tongue: 'palatal', contact: [92, 71], lips: 'spread' },
    steps: ['Ponta da língua para baixo, atrás dos dentes de baixo.', 'A frente da língua encosta no céu da boca. Sorria um pouco e solte, sem sopro.'],
    br: 'Quase o "di" de "dia" no jeito carioca.', err: 'Falar o "j" de "janela".', ex: [['几', 'jǐ', 'quantos'], ['家', 'jiā', 'casa']] },
  { id: 'q', bridge: ["Diga \"tia\" do jeito carioca (\"tchia\").", "Ponta da língua atrás dos dentes de baixo e um sorriso.", "Sopre forte no \"tch\", com a mão na frente da boca: 七 qī."], pair: [["七", "qī"], ["吃", "chī"]], title: 'q', group: 'Ponta da língua embaixo', fig: { tongue: 'palatal', contact: [92, 71], lips: 'spread', puff: true },
    steps: ['Mesma posição do j: ponta embaixo, frente da língua no céu da boca, sorrindo.', 'Solte com um sopro forte de ar.'],
    br: 'Como o "ti" de "tia" no jeito carioca ("tchia"), com mais ar.', err: 'Falar "k" ou "ku", por causa da letra q.', ex: [['七', 'qī', 'sete'], ['去', 'qù', 'ir']] },
  { id: 'x', bridge: ["Sorria bem largo.", "Encoste a ponta da língua atrás dos dentes de baixo e faça um \"xxx\" fininho, como um passarinho.", "Junte com \"ie\": 谢 xiè."], pair: [["西", "xī"], ["诗", "shī"]], title: 'x', group: 'Ponta da língua embaixo', fig: { tongue: 'palatalOpen', air: 'palatal', lips: 'spread' },
    steps: ['Ponta da língua embaixo, atrás dos dentes de baixo.', 'A frente da língua chega perto do céu da boca, sem encostar. Sorria e deixe o ar sair.'],
    br: 'Um "x" de "xícara" mais fininho, sorrindo, com a ponta da língua embaixo.', err: 'Falar "ks" ou o "x" grosso do português.', ex: [['谢谢', 'xièxie', 'obrigado'], ['小', 'xiǎo', 'pequeno']] },
  { id: 'z', bridge: ["Diga \"pods\" e fique só no \"ds\" do final.", "Faça o \"ds\" e logo uma vogal: \"dzai\".", "Curto e sem sopro: 在 zài."], pair: [["在", "zài"], ["债", "zhài"]], title: 'z', group: 'Ponta da língua nos dentes', fig: { tongue: 'dental', contact: [58, 99] },
    steps: ['Ponta da língua encostada atrás dos dentes de cima.', 'Solte com um "ds" curto, sem sopro.'],
    br: 'Como o "ds" de "pods". Não é o "z" de "zebra".', err: 'Falar "z" de "zebra".', ex: [['在', 'zài', 'estar em'], ['坐', 'zuò', 'sentar']] },
  { id: 'c', bridge: ["Diga \"gatos\" e fique só no \"ts\" do final.", "Faça \"ts\" com bastante ar, como quem diz \"tsc, tsc\".", "Agora com a vogal: 菜 cài."], pair: [["菜", "cài"], ["柴", "chái"]], title: 'c', group: 'Ponta da língua nos dentes', fig: { tongue: 'dental', contact: [58, 99], puff: true },
    steps: ['Ponta da língua atrás dos dentes de cima, como no z.', 'Solte com "ts" e um sopro forte de ar.'],
    br: 'Como o "ts" de "tsé-tsé", com bastante ar.', err: 'Falar "k" ou "s", por causa da letra c.', ex: [['菜', 'cài', 'prato, comida'], ['从', 'cóng', 'desde']] },
  { id: 'h', bridge: ["Diga \"carro\" do jeito carioca e segure o \"rr\" arranhado.", "Faça esse mesmo som no começo: \"rrao\".", "É o 好 hǎo. Não pode ficar mudo como o \"h\" de \"hora\"."], pair: [["喝", "hē"], ["歌", "gē"]], title: 'h', group: 'Fundo da boca', fig: { tongue: 'velarOpen', air: 'velar' },
    steps: ['O fundo da língua sobe perto da garganta, sem encostar.', 'O ar passa arranhando de leve.'],
    br: 'Quase igual ao "rr" de "carro" no jeito carioca.', err: 'Deixar mudo, como o "h" de "hora".', ex: [['好', 'hǎo', 'bom'], ['喝', 'hē', 'beber']] },
  { id: 'u', bridge: ["Diga \"iiii\" comprido.", "Sem mexer a língua, faça biquinho devagar. O som muda sozinho.", "Se virar \"u\", a língua desceu: volte ao \"i\" e tente de novo. Depois diga 女 nǚ."], pair: [["女", "nǚ"], ["努", "nǔ"]], title: 'ü', group: 'Vogais', fig: { tongue: 'high', lips: 'round' },
    steps: ['Fale um "i" e não mexa a língua.', 'Agora faça biquinho, como se fosse falar "u".'],
    br: 'Não existe em português. É o "u" do francês em "tu".', err: 'Falar "u" ou "iu". Atenção: depois de j, q, x e y, o ü é escrito só u (qù, xué, yú).', ex: [['女', 'nǚ', 'mulher'], ['去', 'qù', 'ir']] },
  { id: 'e', bridge: ["Diga \"ôôô\" comprido.", "Sem mexer a língua, solte o biquinho: lábios relaxados, quase sorrindo.", "O som que sai é o e: 饿 è, 喝 hē."], pair: [["喝", "hē"], ["黑", "hēi"]], title: 'e', group: 'Vogais', fig: { tongue: 'backMid', lips: 'spread' },
    steps: ['Fale um "ô", mas sem fazer biquinho: lábios soltos ou de leve sorriso.', 'O som sai do fundo da boca, quase um "â" vindo da garganta.'],
    br: 'Fica entre o "ô" e o "â". Não é o "é" do português.', err: 'Falar "é" (hé, ré).', ex: [['饿', 'è', 'com fome'], ['喝', 'hē', 'beber']] },
  { id: 'ng', bridge: ["Diga \"manga\" devagar e pare no \"mang\", antes do \"ga\". A língua fecha lá atrás.", "Segure esse final sem soltar o \"g\": \"fang\".", "Compare com o -n: em \"fan\", a ponta da língua vai atrás dos dentes de cima. 饭 fàn, 房 fáng."], pair: [["饭", "fàn"], ["房", "fáng"]], title: 'n e ng', group: 'Finais', fig: { tongue: 'velar', contact: [190, 70] },
    steps: ['No final -n, a ponta da língua encosta atrás da gengiva de cima.', 'No final -ng, a ponta fica embaixo e o fundo da língua sobe e fecha lá atrás (como no desenho). A boca fica aberta.'],
    br: 'O -ng é o som do inglês em "sing". Em português, nós só fazemos o nariz soar, sem fechar com a língua.', err: 'Trocar -an por -ang, ou deixar o final mudo.', ex: [['饭', 'fàn', 'comida (-n)'], ['中', 'zhōng', 'meio (-ng)']] },
  { id: 'asp', bridge: ["Ponha a mão na frente da boca.", "Diga \"pá\" soprando forte: tem que sentir o ar. É o p do mandarim: 怕 pà.", "Agora diga \"pá\" sem nenhum ar, bem seco. É o b do mandarim: 爸 bà."], pair: [["爸", "bà"], ["怕", "pà"]], title: 'p t k', group: 'Com ou sem ar', fig: { tongue: 'rest', puff: true },
    steps: ['p, t, k, q, ch e c saem com um sopro forte. Teste com a mão na frente da boca: tem que sentir o ar.', 'b, d, g, j, zh e z saem SEM sopro e sem voz: soam como um p, t, k bem suave.'],
    br: 'O "b" do mandarim soa entre o nosso "b" e o "p". A diferença é o ar, não a voz.', err: 'Falar o b, d, g com voz, como em português.', ex: [['爸爸', 'bàba', 'pai (sem ar)'], ['他', 'tā', 'ele (com ar)']] },
];

// Que sons tem numa sílaba em pinyin sem tom (ex.: 'zhong', 'qu', 'nü')
export function soundsOf(base) {
  const b = String(base || '').toLowerCase().replace('v', 'ü');
  const out = [];
  const ini = (b.match(/^(zh|ch|sh|[bpmfdtnlgkhjqxrzcsyw])/) || [''])[0];
  if (['zh', 'ch', 'sh', 'r', 'j', 'q', 'x', 'z', 'c', 'h'].includes(ini)) out.push(ini);
  const fin = b.slice(ini.length);
  if (/ü/.test(b) || (['j', 'q', 'x', 'y'].includes(ini) && /^u/.test(fin))) out.push('u');
  if (/^e(ng|n)?$/.test(fin) && !/^(ie|ue|üe)/.test(fin) && fin === 'e') out.push('e');
  if (/ng$/.test(b) || /[^g]n$/.test(b)) out.push('ng');
  if (['p', 't', 'k', 'b', 'd', 'g'].includes(ini)) out.push('asp');
  return out;
}
export const soundById = id => ZH_SOUNDS.find(s => s.id === id);
