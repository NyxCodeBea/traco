// 4.17: blocos prontos, inglês rápido, degrau da semana e narrar o agora.
// Frases e explicações escritas para o Traço.

// Blocos prontos: pedaços de frase que nativos usam inteiros, sem traduzir na cabeça.
// [id, bloco, significado, [[exemplo, tradução], [exemplo, tradução]]]
export const BLOCOS_EN = [
  ['wondering', 'I was wondering if', 'eu queria saber se (jeito educado de pedir)', [['I was wondering if you could help me.', 'Eu queria saber se você pode me ajudar.'], ['I was wondering if the shop is open on Sunday.', 'Eu queria saber se a loja abre no domingo.']]],
  ['thing', 'The thing is', 'o problema é que / a questão é', [["The thing is, I don't have time.", 'O problema é que eu não tenho tempo.'], ["The thing is, it's too expensive.", 'A questão é que está caro demais.']]],
  ['depends', 'It depends on', 'depende de', [['It depends on the weather.', 'Depende do tempo.'], ['It depends on the price.', 'Depende do preço.']]],
  ['about', "I'm about to", 'estou prestes a / já vou', [["I'm about to leave.", 'Estou saindo agora.'], ["I'm about to start dinner.", 'Já vou começar o jantar.']]],
  ['notsure', "I'm not sure, but", 'não tenho certeza, mas', [["I'm not sure, but I think it's on Monday.", 'Não tenho certeza, mas acho que é na segunda.'], ["I'm not sure, but she lives near here.", 'Não tenho certeza, mas ela mora aqui perto.']]],
  ['mind', 'Would you mind', 'você se importaria de', [['Would you mind closing the window?', 'Você se importaria de fechar a janela?'], ['Would you mind waiting a minute?', 'Você se importaria de esperar um minuto?']]],
  ['forward', "I'm looking forward to", 'estou ansiosa por (algo bom)', [["I'm looking forward to the trip.", 'Estou ansiosa pela viagem.'], ["I'm looking forward to seeing you.", 'Estou ansiosa para te ver.']]],
  ['ages', "It's been ages since", 'faz séculos que não', [["It's been ages since I saw her.", 'Faz séculos que não vejo ela.'], ["It's been ages since I went to the beach.", 'Faz séculos que não vou à praia.']]],
  ['happen', 'Do you happen to know', 'por acaso você sabe', [['Do you happen to know where the station is?', 'Por acaso você sabe onde fica a estação?'], ['Do you happen to know her number?', 'Por acaso você sabe o número dela?']]],
  ['rather', "I'd rather", 'eu prefiro (fazer)', [["I'd rather stay at home tonight.", 'Prefiro ficar em casa hoje à noite.'], ["I'd rather have tea, thanks.", 'Prefiro chá, obrigada.']]],
  ['asfar', 'As far as I know', 'até onde eu sei', [['As far as I know, the shop closes at six.', 'Até onde eu sei, a loja fecha às seis.'], ["As far as I know, he's still in London.", 'Até onde eu sei, ele ainda está em Londres.']]],
  ['mean', 'What I mean is', 'o que eu quero dizer é', [['What I mean is, we need more time.', 'O que eu quero dizer é que precisamos de mais tempo.'], ['What I mean is, I like the idea.', 'O que eu quero dizer é que gosto da ideia.']]],
  ['honest', 'To be honest', 'para ser sincera', [["To be honest, I didn't like the film.", 'Para ser sincera, não gostei do filme.'], ["To be honest, I'm a bit tired.", 'Para ser sincera, estou um pouco cansada.']]],
  ['meaning', "I've been meaning to", 'faz tempo que quero', [["I've been meaning to call you.", 'Faz tempo que quero te ligar.'], ["I've been meaning to read that book.", 'Faz tempo que quero ler esse livro.']]],
  ['howabout', 'How about', 'que tal', [['How about going to the park?', 'Que tal ir ao parque?'], ['How about Friday?', 'Que tal sexta?']]],
  ['worth', "It's not worth", 'não vale a pena', [["It's not worth waiting.", 'Não vale a pena esperar.'], ["It's not worth the money.", 'Não vale o dinheiro.']]],
  ['used', "I'm used to", 'estou acostumada a', [["I'm used to waking up early.", 'Estou acostumada a acordar cedo.'], ["I'm used to the noise.", 'Estou acostumada com o barulho.']]],
  ['turns', 'It turns out', 'no fim das contas / acontece que', [['It turns out she was right.', 'No fim das contas, ela estava certa.'], ['It turns out the shop was closed.', 'Acontece que a loja estava fechada.']]],
  ['letknow', 'Let me know if', 'me avisa se', [['Let me know if you need anything.', 'Me avisa se precisar de alguma coisa.'], ['Let me know if you can come.', 'Me avisa se você puder vir.']]],
  ['ended', 'I ended up', 'acabei (fazendo)', [['I ended up staying at home.', 'Acabei ficando em casa.'], ['I ended up buying two.', 'Acabei comprando dois.']]],
];

// [id, bloco, pinyin, significado, [[exemplo, pinyin, tradução], ...]]
export const BLOCOS_ZH = [
  ['xiang', '我想…', 'wǒ xiǎng…', 'eu quero / eu queria', [['我想喝水。', 'wǒ xiǎng hē shuǐ.', 'Eu quero beber água.'], ['我想去中国。', 'wǒ xiǎng qù Zhōngguó.', 'Eu quero ir para a China.']]],
  ['yaobuyao', '你要不要…？', 'nǐ yào bu yào…?', 'você quer…? (oferecer)', [['你要不要喝茶？', 'nǐ yào bu yào hē chá?', 'Você quer tomar chá?'], ['你要不要去？', 'nǐ yào bu yào qù?', 'Você quer ir?']]],
  ['zenmeshuo', '…怎么说？', '…zěnme shuō?', 'como se diz…?', [['这个怎么说？', 'zhège zěnme shuō?', 'Como se diz isto?'], ['这个中文怎么说？', 'zhège Zhōngwén zěnme shuō?', 'Como se diz isto em chinês?']]],
  ['zai', '我在…', 'wǒ zài…', 'estou em / estou fazendo', [['我在家。', 'wǒ zài jiā.', 'Estou em casa.'], ['我在学中文。', 'wǒ zài xué Zhōngwén.', 'Estou estudando chinês.']]],
  ['xihuan', '我喜欢…', 'wǒ xǐhuan…', 'eu gosto de', [['我喜欢喝茶。', 'wǒ xǐhuan hē chá.', 'Eu gosto de tomar chá.'], ['我喜欢看书。', 'wǒ xǐhuan kàn shū.', 'Eu gosto de ler.']]],
  ['tai', '太…了', 'tài…le', 'muito…! / …demais', [['太好了！', 'tài hǎo le!', 'Que ótimo!'], ['太贵了！', 'tài guì le!', 'Caro demais!']]],
  ['keyi', '…可以吗？', '…kěyǐ ma?', 'pode…? / tudo bem…?', [['我可以坐这儿吗？', 'wǒ kěyǐ zuò zhèr ma?', 'Posso sentar aqui?'], ['明天可以吗？', 'míngtiān kěyǐ ma?', 'Amanhã pode?']]],
  ['nar', '…在哪儿？', '…zài nǎr?', 'onde fica…? / onde está…?', [['洗手间在哪儿？', 'xǐshǒujiān zài nǎr?', 'Onde fica o banheiro?'], ['你在哪儿？', 'nǐ zài nǎr?', 'Onde você está?']]],
  ['buzhidao', '我不知道…', 'wǒ bù zhīdào…', 'eu não sei…', [['我不知道他是谁。', 'wǒ bù zhīdào tā shì shéi.', 'Não sei quem ele é.'], ['我不知道怎么说。', 'wǒ bù zhīdào zěnme shuō.', 'Não sei como dizer.']]],
  ['duoshao', '…多少钱？', '…duōshao qián?', 'quanto custa…?', [['这个多少钱？', 'zhège duōshao qián?', 'Quanto custa isto?'], ['一杯茶多少钱？', 'yì bēi chá duōshao qián?', 'Quanto custa um chá?']]],
];
export const BLOCOS_PER_DAY = 2;

// Inglês rápido: como as pessoas falam de verdade. O app fala a forma rápida e ela escolhe o que foi dito.
// [falado, certo, errado 1, errado 2, forma rápida, forma completa, tradução]
export const REDUCOES = [
  ["I'm gonna call you later.", "I'm going to call you later.", 'I want to call you later.', "I've got to call you later.", 'gonna', 'going to', 'Vou te ligar mais tarde.'],
  ['I wanna go home.', 'I want to go home.', "I'm going to go home.", 'I have to go home.', 'wanna', 'want to', 'Quero ir para casa.'],
  ['I gotta go now.', "I've got to go now.", "I'm going to go now.", 'I want to go now.', 'gotta', '(have) got to', 'Tenho que ir agora.'],
  ["It's kinda cold today.", "It's kind of cold today.", "It's sort of old today.", "It's a cold day today.", 'kinda', 'kind of', 'Está meio frio hoje.'],
  ['Lemme see.', 'Let me see.', "Let's see.", 'Let him see.', 'lemme', 'let me', 'Deixa eu ver.'],
  ['Gimme a minute.', 'Give me a minute.', 'Give him a minute.', 'Give it a minute.', 'gimme', 'give me', 'Me dá um minuto.'],
  ['I dunno.', "I don't know.", 'I do know.', "I don't mind.", 'dunno', "don't know", 'Não sei.'],
  ['Whatcha doing?', 'What are you doing?', 'What did you do?', 'Where are you going?', 'whatcha', 'what are you', 'O que você está fazendo?'],
  ['Get outta here!', 'Get out of here!', 'Get over here!', 'Get off here!', 'outta', 'out of', 'Sai daqui! (ou: não acredito!)'],
  ["There's a lotta people.", 'There are a lot of people.', 'There are a few people.', "There aren't many people.", 'lotta', 'lot of', 'Tem muitas pessoas aqui.'],
  ['Fancy a cuppa?', 'Do you fancy a cup of tea?', 'Do you fancy a cake?', 'Do you fancy a copy?', 'cuppa', 'cup of (tea)', 'Aceita um chá? (bem britânico)'],
  ["C'mon, we're late!", "Come on, we're late!", "Calm down, we're late!", "Come in, we're late!", "c'mon", 'come on', 'Vamos, estamos atrasadas!'],
  ["I stayed home 'cause it was raining.", 'I stayed home because it was raining.', 'I stayed home when it was raining.', 'I stayed home so it was raining.', "'cause", 'because', 'Fiquei em casa porque estava chovendo.'],
  ['See ya tomorrow!', 'See you tomorrow!', 'See you today!', 'See you on Monday!', 'ya', 'you', 'Até amanhã!'],
];

// Degrau da semana: uma estrutura um pouco mais difícil por semana, para sair do "falo sempre do mesmo jeito".
// Só sobe quando ela usou o degrau atual numa conversa.
// [id, nome, modelo, explicação, instrução para a IA]
export const DEGRAUS = {
  en: [
    ['because', 'Opinião com motivo', 'I think… because…', 'Dar a sua opinião e dizer o porquê.', 'ask for her opinion and the reason, so she says "I think ... because ..."'],
    ['perfect', 'Experiências', "I've… / I've never…", 'Contar o que você já fez ou nunca fez.', 'ask about life experiences, so she uses the present perfect ("I have been...", "I have never...")'],
    ['compare', 'Comparar', '…is better than… / the best…', 'Comparar duas coisas.', 'ask her to compare things, so she uses comparatives and superlatives'],
    ['plans', 'Planos', "I'm going to… / I'm planning to…", 'Falar do que você vai fazer.', 'ask about her plans, so she uses "going to" and "planning to"'],
    ['if1', 'Se acontecer', "If it rains, I'll…", 'Dizer o que você faz se algo acontecer.', 'ask "what will you do if...", so she uses the first conditional'],
    ['was', 'Cena do passado', 'I was… when…', 'Contar o que estava acontecendo quando algo aconteceu.', 'ask her to tell a small story, so she uses the past continuous with "when"'],
    ['usedto', 'Antigamente', 'I used to…', 'Contar um hábito que você tinha antes.', 'ask what she used to do as a child or years ago, so she uses "used to"'],
    ['if2', 'Imaginar', 'If I had…, I would…', 'Imaginar uma situação que não é real.', 'ask imaginary questions ("what would you do if..."), so she uses the second conditional'],
    ['been', 'Há quanto tempo', "I've been… for…", 'Dizer há quanto tempo você faz algo.', 'ask how long she has been doing things, so she uses the present perfect continuous with "for" or "since"'],
    ['passive', 'Quem fez não importa', 'It was made… / It is used…', 'Falar do que foi feito, sem dizer quem fez.', 'ask how things are made or where they come from, so she uses the passive voice'],
    ['said', 'Contar o que alguém disse', 'She said that… / He told me…', 'Repetir o que outra pessoa falou.', 'ask her to tell you what someone said to her, so she uses reported speech'],
    ['if3', 'Se tivesse sido diferente', 'If I had known, I would have…', 'Falar de algo do passado que poderia ter sido diferente.', 'ask about past decisions and what could have been different, so she uses the third conditional'],
  ],
  zh: [
    ['xiang', 'O que você quer', '我想… (wǒ xiǎng…)', 'Dizer o que você quer fazer.', 'ask what she wants to do, so she answers with 我想…'],
    ['ma', 'Perguntar', '…吗？ (…ma?)', 'Fazer perguntas de sim ou não.', 'invite her to ask you yes/no questions with 吗'],
    ['you', 'Ter ou não ter', '我有… / 我没有… (wǒ yǒu / wǒ méiyǒu)', 'Dizer o que você tem e o que não tem.', 'ask what she has, so she uses 有 and 没有'],
    ['xihuan', 'Do que gosta', '我喜欢… (wǒ xǐhuan…)', 'Dizer do que você gosta.', 'ask what she likes, so she uses 我喜欢…'],
    ['zai', 'Onde você está', '我在… (wǒ zài…)', 'Dizer onde você está ou o que está fazendo.', 'ask where she is and what she is doing, so she uses 我在…'],
    ['tai', 'Reagir', '太…了 (tài…le)', 'Reagir: que ótimo, caro demais.', 'say things she can react to, so she uses 太…了'],
    ['le', 'O que já aconteceu', '…了 (…le)', 'Contar algo que já aconteceu.', 'ask what she did today, so she uses 了 for finished actions'],
    ['keyi', 'Pedir permissão', '我可以…吗？ (wǒ kěyǐ…ma?)', 'Pedir licença para fazer algo.', 'create a situation where she asks permission with 可以…吗'],
    ['hui', 'O que você sabe fazer', '我会… (wǒ huì…)', 'Dizer o que você sabe fazer.', 'ask what she can do (skills), so she uses 会'],
    ['yinwei', 'Explicar o motivo', '因为…所以… (yīnwèi…suǒyǐ…)', 'Dar um motivo e a consequência.', 'ask why, so she answers with 因为…所以…'],
  ],
};

// Narrar o agora: começos de frase para contar o que está acontecendo.
export const NARRAR = {
  en: [["Right now I'm…", 'Agora eu estou…'], ["I'm in the…", 'Estou no / na…'], ["Next, I'm going to…", 'Depois eu vou…'], ["Today I've already…", 'Hoje eu já…']],
  zh: [['我现在在…', 'wǒ xiànzài zài…', 'Agora estou em…'], ['我在…', 'wǒ zài…', 'Estou fazendo…'], ['我想…', 'wǒ xiǎng…', 'Eu quero…'], ['今天我…', 'jīntiān wǒ…', 'Hoje eu…']],
};

// 4.18: troque o verbo — o mesmo bloco com verbos diferentes.
// bloco id → [modelo em inglês com {base} ou {ing}, modelo em português com {inf} ou {ger}]
export const TROCA_EN = {
  rather: ["I'd rather {base}.", 'Prefiro {inf}.'],
  about: ["I'm about to {base}.", 'Já vou {inf}.'],
  meaning: ["I've been meaning to {base}.", 'Faz tempo que quero {inf}.'],
  howabout: ['How about {ing}?', 'Que tal {inf}?'],
  used: ["I'm used to {ing}.", 'Estou acostumada a {inf}.'],
  ended: ['I ended up {ing}.', 'Acabei {ger}.'],
  mind: ['Would you mind {ing}?', 'Você se importaria de {inf}?'],
  forward: ["I'm looking forward to {ing}.", 'Estou ansiosa para {inf}.'],
  worth: ["It's not worth {ing}.", 'Não vale a pena {inf}.'],
};
// [base, -ing, infinitivo, gerúndio]
export const VERBOS_TROCA_EN = [
  ['watch a film', 'watching a film', 'assistir a um filme', 'assistindo a um filme'],
  ['cook dinner', 'cooking dinner', 'fazer o jantar', 'fazendo o jantar'],
  ['call my mum', 'calling my mum', 'ligar para a minha mãe', 'ligando para a minha mãe'],
  ['go to the beach', 'going to the beach', 'ir à praia', 'indo à praia'],
  ['read a book', 'reading a book', 'ler um livro', 'lendo um livro'],
  ['study English', 'studying English', 'estudar inglês', 'estudando inglês'],
  ['buy a new phone', 'buying a new phone', 'comprar um celular novo', 'comprando um celular novo'],
  ['walk home', 'walking home', 'voltar para casa a pé', 'voltando para casa a pé'],
  ['take a nap', 'taking a nap', 'tirar um cochilo', 'tirando um cochilo'],
];
// bloco id → [modelo em caracteres, modelo em pinyin, modelo em português]
export const TROCA_ZH = {
  xiang: ['我想{hz}。', 'wǒ xiǎng {py}.', 'Eu quero {pt}.'],
  yaobuyao: ['你要不要{hz}？', 'nǐ yào bu yào {py}?', 'Você quer {pt}?'],
  xihuan: ['我喜欢{hz}。', 'wǒ xǐhuan {py}.', 'Eu gosto de {pt}.'],
  keyi: ['我可以{hz}吗？', 'wǒ kěyǐ {py} ma?', 'Posso {pt}?'],
};
// [caracteres, pinyin, português (infinitivo)]
export const VERBOS_TROCA_ZH = [
  ['喝茶', 'hē chá', 'tomar chá'], ['看书', 'kàn shū', 'ler'], ['吃饭', 'chī fàn', 'comer'], ['去商店', 'qù shāngdiàn', 'ir à loja'],
  ['学中文', 'xué Zhōngwén', 'estudar chinês'], ['看电视', 'kàn diànshì', 'ver TV'], ['喝水', 'hē shuǐ', 'beber água'],
];

// 4.18: temas de escrita do Diário. [id, nome, pedido, dicas para as 3 frases]
export const TEMAS_ESCRITA = [
  ['livre', 'Livre', 'Três frases curtas sobre o seu dia.', ['Today I…', 'I felt…', 'Tomorrow I want to…']],
  ['carta', 'Carta', 'Escreva uma cartinha para alguém: o que você quer contar ou agradecer?', ['Dear …,', 'I wanted to tell you that…', 'Love, …']],
  ['opiniao', 'Opinião', 'Dê a sua opinião sobre algo e explique o porquê.', ['I think…', 'because…', 'On the other hand,…']],
  ['lugar', 'Um lugar', 'Descreva um lugar de que você gosta: como é e por que você gosta.', ['My favourite place is…', 'It has…', 'I like it because…']],
  ['lembranca', 'Lembrança', 'Conte uma lembrança boa. Use o passado.', ['When I was…,', 'I remember that…', 'It was…']],
  ['plano', 'Um plano', 'Conte um plano para os próximos meses.', ["This year I'm going to…", 'First, I…', "I'm looking forward to…"]],
];

// 4.18: sugestões de livros graduados (feitos para quem está aprendendo), por nível.
export const LIVROS_SUGESTAO = {
  en: [
    ['Pré-A1', 'Robin Hood · Romeo and Juliet · The Knight’s Tale'],
    ['A1', 'Little Women · The Railway Children · The Phantom of the Opera'],
    ['A2', 'The Picture of Dorian Gray · Wonder · Dynasties: Chimpanzees'],
  ],
  zh: [['HSK 1 e 2', 'Procure por “graded reader HSK 1” ou “Chinese graded reader nível 1”: histórias com as palavras mais usadas.']],
};
// 4.19.2: os primeiros blocos também abrem o "troque o verbo"
TROCA_EN.wondering = ['I was wondering if you could {base}.', 'Eu queria saber se você poderia {inf}.'];
TROCA_EN.thing = ['The thing is, I need to {base}.', 'O problema é que eu preciso {inf}.'];
TROCA_EN.letknow = ['Let me know if you want to {base}.', 'Me avisa se você quiser {inf}.'];

// 4.20: pote de perguntas do Diário — cada dia sorteia uma pergunta diferente para escrever. [pergunta em inglês, tradução]
export const POTE = [
  ['What did you eat today, and was it good?', 'O que você comeu hoje? Estava bom?'],
  ['What is something that made you smile this week?', 'O que te fez sorrir nesta semana?'],
  ['Describe your bedroom in three sentences.', 'Descreva o seu quarto em três frases.'],
  ['What would you do with a free day tomorrow?', 'O que você faria com um dia livre amanhã?'],
  ['Who is a person you admire, and why?', 'Quem é uma pessoa que você admira, e por quê?'],
  ['What is the best trip you have ever taken?', 'Qual foi a melhor viagem que você já fez?'],
  ['What is a small habit you want to start?', 'Que pequeno hábito você quer começar?'],
  ['What did you learn today?', 'O que você aprendeu hoje?'],
  ['Describe the weather and how it makes you feel.', 'Descreva o tempo e como ele faz você se sentir.'],
  ['What is your favourite song right now, and why?', 'Qual é a sua música favorita agora, e por quê?'],
  ['If you could live in any city, which one would it be?', 'Se pudesse morar em qualquer cidade, qual seria?'],
  ['What was difficult today, and how did you deal with it?', 'O que foi difícil hoje, e como você lidou com isso?'],
  ['What is a film you would watch again?', 'Que filme você assistiria de novo?'],
  ['Write about your morning routine.', 'Escreva sobre a sua rotina da manhã.'],
  ['What are you looking forward to this month?', 'O que você está esperando com vontade neste mês?'],
  ['Describe a smell that reminds you of your childhood.', 'Descreva um cheiro que te lembra a infância.'],
  ['What would you tell yourself five years ago?', 'O que você diria para você de cinco anos atrás?'],
  ['What is something you are proud of?', 'Do que você se orgulha?'],
  ['Describe your perfect weekend.', 'Descreva o seu fim de semana perfeito.'],
  ['What is a skill you would like to learn?', 'Que habilidade você gostaria de aprender?'],
  ['Who did you talk to today, and about what?', 'Com quem você conversou hoje, e sobre o quê?'],
  ['What is your favourite place in your city?', 'Qual é o seu lugar favorito na sua cidade?'],
  ['What makes a good friend?', 'O que faz alguém ser uma boa amiga?'],
  ['What did you do last weekend?', 'O que você fez no último fim de semana?'],
  ['Describe a meal you could eat every day.', 'Descreva uma comida que você comeria todo dia.'],
  ['What is a goal you have for this year?', 'Qual é uma meta sua para este ano?'],
  ['What is something you changed your mind about?', 'Sobre o que você mudou de ideia?'],
  ['Write a thank-you note to someone.', 'Escreva um bilhete de agradecimento para alguém.'],
  ['What would your ideal job look like?', 'Como seria o seu trabalho ideal?'],
  ['What is the last thing you bought, and why?', 'Qual foi a última coisa que você comprou, e por quê?'],
  ['Describe an animal you like.', 'Descreva um animal de que você gosta.'],
  ['What do you do when you feel tired?', 'O que você faz quando se sente cansada?'],
  ['What is a tradition in your family?', 'Qual é uma tradição da sua família?'],
  ['If you could learn any language by tomorrow, which one?', 'Se pudesse aprender qualquer idioma até amanhã, qual seria?'],
  ['What did you do today that you did not plan?', 'O que você fez hoje sem ter planejado?'],
  ['Describe your dream house.', 'Descreva a casa dos seus sonhos.'],
  ['What is a book or series you recommend?', 'Que livro ou série você recomenda?'],
  ['What do you like about your work?', 'Do que você gosta no seu trabalho?'],
  ['What would you like to do more often?', 'O que você gostaria de fazer com mais frequência?'],
  ['Write about a place you want to visit in Europe.', 'Escreva sobre um lugar que você quer conhecer na Europa.'],
];
