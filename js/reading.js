// Textos de leitura. Inglês britânico (nível intermediário) e mandarim HSK 1.
// Mandarim: cada frase vem separada em palavras (espaço) para tocar e ver o significado.

export const EN_READING = [
  {
    id: 'en-cafe', title: 'A Saturday morning café', level: 'Fácil',
    text: [
      "Every Saturday morning, Laura walks to the little café at the end of her road.",
      "She always orders the same thing: a flat white and a slice of toast with marmalade.",
      "The owner, Tom, knows her by name and usually starts making her coffee before she reaches the counter.",
      "Laura likes to sit by the window and watch the street wake up.",
      "Some people are walking their dogs, others are queuing at the bakery across the road.",
      "Last week, though, her favourite table was taken, so she had to sit at the back.",
      "She ended up chatting to an elderly man who used to be a lorry driver.",
      "He told her stories about driving all over Europe in the seventies.",
      "Laura enjoyed it so much that she now hopes her table is taken more often.",
    ],
    words: { 'flat white': 'café com leite cremoso (tipo de café)', marmalade: 'geleia de laranja', counter: 'balcão', queuing: 'fazendo fila', 'across the road': 'do outro lado da rua', taken: 'ocupada', 'ended up': 'acabou (fazendo algo)', elderly: 'idoso', 'used to be': 'costumava ser, era antes', lorry: 'caminhão (britânico)' },
    questions: [
      ['What does Laura usually drink?', ['A flat white', 'A cup of tea', 'Orange juice'], 0],
      ['Why did she sit at the back last week?', ['It was raining', 'Her favourite table was taken', 'Tom asked her to'], 1],
      ['What did the elderly man use to do?', ['He was a teacher', 'He owned the café', 'He drove a lorry'], 2],
    ],
  },
  {
    id: 'en-agency', title: 'A busy day at the agency', level: 'Médio',
    text: [
      "Priya runs a small digital agency in Manchester with four members of staff.",
      "On Monday, a client rang at half past eight to say their new campaign had to go live that afternoon, not on Friday.",
      "Priya called a quick meeting and split the work between the team.",
      "The designer sorted out the images, the copywriter rewrote the captions, and Priya checked the budget for the adverts.",
      "By two o'clock, everything was ready, but the client then asked for one more change to the logo.",
      "Instead of panicking, Priya explained that the change would delay the launch by a day.",
      "To her surprise, the client agreed straight away.",
      "That evening, she wrote a short note for the team: plan ahead, but always leave room for surprises.",
    ],
    words: { runs: 'administra, comanda', staff: 'funcionários, equipe', rang: 'telefonou (passado de ring)', 'go live': 'entrar no ar', split: 'dividiu', 'sorted out': 'resolveu, organizou', copywriter: 'redator', captions: 'legendas', adverts: 'anúncios (britânico)', delay: 'atrasar', 'straight away': 'na hora, imediatamente', 'leave room for': 'deixar espaço para' },
    questions: [
      ['What did the client want on Monday?', ['A cheaper campaign', 'The campaign to go live that afternoon', 'A new designer'], 1],
      ['What happened at two o\'clock?', ['The client asked for another change', 'The website crashed', 'The team went home'], 0],
      ['How did the client react to the delay?', ['They were angry', 'They cancelled', 'They agreed immediately'], 2],
    ],
  },
  {
    id: 'en-train', title: 'The train that never came', level: 'Médio',
    text: [
      "Daniel had a job interview in London at ten o'clock, so he arrived at the station in plenty of time.",
      "At quarter past eight, the board showed that his train had been cancelled.",
      "A voice over the speakers apologised for the inconvenience and blamed a fault with the signals.",
      "Daniel's heart sank. The next train wasn't due for another hour.",
      "He considered getting a taxi, but the fare would have been far too expensive.",
      "In the end, he shared a car with two strangers who were also heading into the city.",
      "They got stuck in traffic, of course, and he arrived ten minutes late.",
      "Luckily, the interviewer had come by train as well, and she arrived twenty minutes after him.",
    ],
    words: { 'in plenty of time': 'com bastante antecedência', board: 'painel (de horários)', apologised: 'pediu desculpas', blamed: 'culpou', fault: 'defeito, falha', 'heart sank': 'ficou desanimado', due: 'previsto para chegar', fare: 'preço da passagem', 'heading into': 'indo para', 'got stuck': 'ficaram presos' },
    questions: [
      ['Why was the train cancelled?', ['Bad weather', 'A problem with the signals', 'The driver was ill'], 1],
      ['Why didn\'t Daniel take a taxi?', ['It was too expensive', 'There were no taxis', 'He doesn\'t like cars'], 0],
      ['Who arrived last?', ['Daniel', 'The two strangers', 'The interviewer'], 2],
    ],
  },
  {
    id: 'en-flat', title: 'Looking for a flat', level: 'Médio',
    text: [
      "When Sophie moved to Bristol for work, she spent three weeks looking for a flat.",
      "Most of the places she viewed were either too small or miles away from the city centre.",
      "One landlord showed her a 'cosy' studio that was really a kitchen with a bed in it.",
      "Another flat was lovely, but the rent was more than half of her salary.",
      "She was about to give up when a colleague mentioned that her flatmate was moving out.",
      "The room was bright, the rent was reasonable, and the bus stop was just round the corner.",
      "Sophie signed the contract the next day.",
      "Six months later, she and her new flatmate are best friends and they cook dinner together every Sunday.",
    ],
    words: { flat: 'apartamento (britânico)', viewed: 'visitou (um imóvel)', landlord: 'proprietário, senhorio', cosy: 'aconchegante', rent: 'aluguel', 'give up': 'desistir', flatmate: 'colega de apartamento', 'moving out': 'se mudando (para fora)', reasonable: 'razoável', 'round the corner': 'logo ali na esquina' },
    questions: [
      ['What was wrong with the "cosy" studio?', ['It was too expensive', 'It was basically a kitchen with a bed', 'It had no windows'], 1],
      ['How did Sophie find her room?', ['Through a colleague', 'On a website', 'From the landlord'], 0],
      ['What do Sophie and her flatmate do on Sundays?', ['Go to the cinema', 'Clean the flat', 'Cook dinner together'], 2],
    ],
  },
  {
    id: 'en-holiday', title: 'A rainy holiday in Cornwall', level: 'Fácil',
    text: [
      "Mark and Jess booked a week in a cottage in Cornwall for their summer holiday.",
      "They had planned to spend every day on the beach, but it rained for five days out of seven.",
      "At first, they were rather disappointed.",
      "Then they discovered a tiny bookshop in the village and an old pub with a real fire.",
      "They spent the afternoons reading, playing cards and trying the local pasties.",
      "On the last day, the sun finally came out and they went for a long walk along the cliffs.",
      "When friends asked about the trip, Jess said it was the most relaxing holiday they had ever had.",
    ],
    words: { booked: 'reservaram', cottage: 'casinha de campo', 'rather disappointed': 'bem decepcionados', tiny: 'minúscula', pub: 'bar tradicional britânico', pasties: 'pastéis assados típicos da Cornualha', 'came out': 'apareceu (o sol)', cliffs: 'falésias', relaxing: 'tranquilo, relaxante' },
    questions: [
      ['How many days did it rain?', ['Two', 'Five', 'Seven'], 1],
      ['What did they do in the afternoons?', ['Read, played cards and ate pasties', 'Went surfing', 'Visited museums'], 0],
      ['How did Jess describe the trip?', ['A disaster', 'Too expensive', 'The most relaxing holiday ever'], 2],
    ],
  },
];

// Mandarim: [frase separada por espaços, pinyin, tradução]
export const ZH_READING = [
  {
    id: 'zh-eu', title: '我叫 Bia', titlePt: 'Eu me chamo Bia', level: 'HSK 1',
    lines: [
      ['你好 ！ 我 叫 Bia 。', 'Nǐ hǎo! Wǒ jiào Bia.', 'Olá! Eu me chamo Bia.'],
      ['我 是 巴西 人 。', 'Wǒ shì Bāxī rén.', 'Eu sou brasileira.'],
      ['我 有 一 个 中国 朋友 。', 'Wǒ yǒu yí ge Zhōngguó péngyou.', 'Eu tenho um amigo chinês.'],
      ['他 叫 王明 ， 他 是 老师 。', 'Tā jiào Wáng Míng, tā shì lǎoshī.', 'Ele se chama Wang Ming, ele é professor.'],
      ['我们 都 喜欢 喝 茶 。', 'Wǒmen dōu xǐhuan hē chá.', 'Nós dois gostamos de beber chá.'],
    ],
    questions: [
      ['De onde a Bia é?', ['Da China', 'Do Brasil', 'De Pequim'], 1],
      ['O que o Wang Ming faz?', ['É professor', 'É médico', 'É estudante'], 0],
      ['O que os dois gostam de beber?', ['Água', 'Café', 'Chá'], 2],
    ],
  },
  {
    id: 'zh-familia', title: '我 的 家', titlePt: 'Minha família', level: 'HSK 1',
    lines: [
      ['我 家 有 四 个 人 。', 'Wǒ jiā yǒu sì ge rén.', 'Na minha família há quatro pessoas.'],
      ['爸爸 、 妈妈 、 女儿 和 我 。', 'Bàba, māma, nǚ\'ér hé wǒ.', 'Papai, mamãe, minha filha e eu.'],
      ['我 女儿 六 岁 ， 她 很 漂亮 。', 'Wǒ nǚ\'ér liù suì, tā hěn piàoliang.', 'Minha filha tem seis anos, ela é muito bonita.'],
      ['她 喜欢 猫 ， 不 喜欢 狗 。', 'Tā xǐhuan māo, bù xǐhuan gǒu.', 'Ela gosta de gatos, não gosta de cachorros.'],
      ['我们 家 有 一 个 小 猫 。', 'Wǒmen jiā yǒu yí ge xiǎo māo.', 'Em casa nós temos um gatinho.'],
    ],
    questions: [
      ['Quantas pessoas há na família?', ['Três', 'Quatro', 'Seis'], 1],
      ['Quantos anos tem a filha?', ['Seis', 'Quatro', 'Dez'], 0],
      ['Que animal eles têm em casa?', ['Um cachorro', 'Nenhum', 'Um gatinho'], 2],
    ],
  },
  {
    id: 'zh-loja', title: '买 东西', titlePt: 'Fazendo compras', level: 'HSK 1',
    lines: [
      ['今天 下午 我 去 商店 买 东西 。', 'Jīntiān xiàwǔ wǒ qù shāngdiàn mǎi dōngxi.', 'Hoje à tarde eu vou à loja fazer compras.'],
      ['我 想 买 一 些 水果 和 一 件 衣服 。', 'Wǒ xiǎng mǎi yìxiē shuǐguǒ hé yí jiàn yīfu.', 'Quero comprar umas frutas e uma roupa.'],
      ['苹果 多少 钱 ？', 'Píngguǒ duōshao qián?', 'Quanto custam as maçãs?'],
      ['五 块 钱 。', 'Wǔ kuài qián.', 'Cinco yuans.'],
      ['衣服 太 大 了 ， 我 不 买 。', 'Yīfu tài dà le, wǒ bù mǎi.', 'A roupa é grande demais, eu não vou comprar.'],
    ],
    questions: [
      ['Quando ela vai à loja?', ['Hoje à tarde', 'Amanhã de manhã', 'Ontem'], 0],
      ['Quanto custam as maçãs?', ['Dez yuans', 'Cinco yuans', 'Três yuans'], 1],
      ['Por que ela não compra a roupa?', ['É cara', 'É feia', 'É grande demais'], 2],
    ],
  },
  {
    id: 'zh-tempo', title: '今天 天气 怎么样 ？', titlePt: 'Como está o tempo hoje?', level: 'HSK 1',
    lines: [
      ['今天 天气 很 冷 。', 'Jīntiān tiānqì hěn lěng.', 'Hoje o tempo está muito frio.'],
      ['下午 会 下雨 。', 'Xiàwǔ huì xiàyǔ.', 'À tarde vai chover.'],
      ['我 不 想 去 学校 ， 我 想 在 家 睡觉 。', 'Wǒ bù xiǎng qù xuéxiào, wǒ xiǎng zài jiā shuìjiào.', 'Não quero ir à escola, quero dormir em casa.'],
      ['妈妈 说 ： 「 不 行 ！ 」', 'Māma shuō: "Bù xíng!"', 'Mamãe diz: "Nada disso!"'],
      ['我 坐 出租车 去 学校 。', 'Wǒ zuò chūzūchē qù xuéxiào.', 'Eu vou à escola de táxi.'],
    ],
    questions: [
      ['Como está o tempo hoje?', ['Quente', 'Frio', 'Ensolarado'], 1],
      ['O que vai acontecer à tarde?', ['Vai chover', 'Vai nevar', 'Vai fazer sol'], 0],
      ['Como a pessoa vai à escola?', ['A pé', 'De avião', 'De táxi'], 2],
    ],
  },
  {
    id: 'zh-restaurante', title: '在 饭馆', titlePt: 'No restaurante', level: 'HSK 1',
    lines: [
      ['中午 我 和 同学 去 饭馆 吃 饭 。', 'Zhōngwǔ wǒ hé tóngxué qù fànguǎn chī fàn.', 'Ao meio-dia eu e um colega vamos comer num restaurante.'],
      ['我 想 吃 米饭 和 菜 。', 'Wǒ xiǎng chī mǐfàn hé cài.', 'Quero comer arroz e um prato.'],
      ['我 同学 想 喝 茶 。', 'Wǒ tóngxué xiǎng hē chá.', 'Meu colega quer beber chá.'],
      ['小姐 ， 请 给 我们 两 杯 茶 。', 'Xiǎojiě, qǐng gěi wǒmen liǎng bēi chá.', 'Moça, por favor, traga duas xícaras de chá para nós.'],
      ['菜 很 好吃 ， 我们 很 高兴 。', 'Cài hěn hǎochī, wǒmen hěn gāoxìng.', 'A comida está ótima, nós estamos muito contentes.'],
    ],
    questions: [
      ['Quando eles vão ao restaurante?', ['De manhã', 'Ao meio-dia', 'À noite'], 1],
      ['Quantas xícaras de chá eles pedem?', ['Duas', 'Uma', 'Três'], 0],
      ['Como estava a comida?', ['Fria', 'Cara', 'Ótima'], 2],
    ],
  },
];

// Palavras dos textos que não estão no HSK 1 do app
export const ZH_EXTRA = {
  '你好': ['nǐ hǎo', 'olá'], '巴西': ['Bāxī', 'Brasil'], '王明': ['Wáng Míng', 'Wang Ming (nome)'], '女儿': ['nǚ\'ér', 'filha'],
  '件': ['jiàn', 'classificador de roupas'], '一': ['yī', 'um'], '不': ['bù', 'não'], '行': ['xíng', 'pode, tudo bem'],
  '饭': ['fàn', 'refeição, comida'], '给': ['gěi', 'dar, para'], '两': ['liǎng', 'dois (antes de quantidade)'], '杯': ['bēi', 'copo, xícara'],
  '好吃': ['hǎochī', 'gostoso'], '会': ['huì', 'ir (acontecer), saber fazer'], '去': ['qù', 'ir'],
};
