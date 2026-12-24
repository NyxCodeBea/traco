// Tema da semana: um assunto por semana, e todos os treinos usam ele.
// Conteúdo para iniciante: frases curtas do dia a dia, inglês britânico e mandarim do HSK 1.

export const THEMES = [
  { id: 'eu', title: 'Apresentar-se', icon: '👋',
    en: {
      expr: [["Hi, I'm {N}.", 'Oi, eu sou a {N}.'], ['Nice to meet you.', 'Prazer em te conhecer.'], ["I'm from Brazil.", 'Eu sou do Brasil.'], ['I work in marketing.', 'Eu trabalho com marketing.'], ['Where are you from?', 'De onde você é?'], ['What do you do?', 'O que você faz?'], ['How about you?', 'E você?'], ['See you later!', 'Até mais!']],
      questions: [["What's your name?", 'Qual é o seu nome?', 'My name is {N}.'], ['Where are you from?', 'De onde você é?', "I'm from Brazil."], ['What do you do?', 'O que você faz?', 'I work in marketing.'], ['How are you today?', 'Como você está hoje?', "I'm fine, thanks."], ['Do you like your job?', 'Você gosta do seu trabalho?', 'Yes, I love my job.']],
      role: { title: 'Conhecendo alguém num evento', ai: 'a friendly person she meets at an event in London', start: "Hi! I don't think we've met. I'm Tom." } },
    zh: {
      expr: [['你好！', 'nǐ hǎo!', 'Olá!'], ['我叫{N}。', 'wǒ jiào {N}.', 'Meu nome é {N}.'], ['我是巴西人。', 'wǒ shì Bāxī rén.', 'Sou brasileira.'], ['很高兴认识你。', 'hěn gāoxìng rènshi nǐ.', 'Prazer em te conhecer.'], ['你叫什么名字？', 'nǐ jiào shénme míngzi?', 'Como você se chama?'], ['再见！', 'zàijiàn!', 'Tchau!']],
      questions: [['你叫什么名字？', 'nǐ jiào shénme míngzi?', 'Como você se chama?', '我叫{N}。', 'wǒ jiào {N}.'], ['你是哪国人？', 'nǐ shì nǎ guó rén?', 'De que país você é?', '我是巴西人。', 'wǒ shì Bāxī rén.'], ['你好吗？', 'nǐ hǎo ma?', 'Tudo bem?', '我很好，谢谢。', 'wǒ hěn hǎo, xièxie.'], ['你是老师吗？', 'nǐ shì lǎoshī ma?', 'Você é professora?', '我不是老师。', 'wǒ bú shì lǎoshī.']],
      role: { title: 'Conhecendo um colega chinês', ai: 'a Chinese classmate meeting her for the first time', start: '你好！我叫王明。' } } },

  { id: 'cafe', title: 'No café', icon: '☕',
    en: {
      expr: [['Can I have a coffee, please?', 'Pode me dar um café, por favor?'], ['A cup of tea, please.', 'Uma xícara de chá, por favor.'], ['How much is it?', 'Quanto é?'], ['To take away, please.', 'Para levar, por favor.'], ['Can I pay by card?', 'Posso pagar com cartão?'], ["That's all, thank you.", 'É só isso, obrigada.'], ["It's delicious!", 'Está delicioso!'], ['Can I have some water?', 'Pode me dar uma água?']],
      questions: [['What would you like?', 'O que você gostaria?', 'A coffee, please.'], ['Anything else?', 'Mais alguma coisa?', "No, that's all, thanks."], ['Eat in or take away?', 'Para comer aqui ou para levar?', 'To take away, please.'], ['Do you like tea or coffee?', 'Você gosta de chá ou de café?', 'I like coffee.'], ['How would you like to pay?', 'Como você quer pagar?', 'By card, please.']],
      role: { title: 'Pedindo no café', ai: 'a barista in a London café', start: 'Hiya! What can I get you?' } },
    zh: {
      expr: [['我要一杯茶。', 'wǒ yào yì bēi chá.', 'Quero uma xícara de chá.'], ['我想喝咖啡。', 'wǒ xiǎng hē kāfēi.', 'Quero tomar café.'], ['多少钱？', 'duōshao qián?', 'Quanto custa?'], ['很好喝！', 'hěn hǎohē!', 'Muito gostoso! (bebida)'], ['谢谢！', 'xièxie!', 'Obrigada!'], ['我想吃米饭。', 'wǒ xiǎng chī mǐfàn.', 'Quero comer arroz.']],
      questions: [['你要什么？', 'nǐ yào shénme?', 'O que você quer?', '我要一杯茶。', 'wǒ yào yì bēi chá.'], ['你喜欢喝什么？', 'nǐ xǐhuan hē shénme?', 'O que você gosta de beber?', '我喜欢喝茶。', 'wǒ xǐhuan hē chá.'], ['你想吃什么？', 'nǐ xiǎng chī shénme?', 'O que você quer comer?', '我想吃米饭。', 'wǒ xiǎng chī mǐfàn.'], ['好喝吗？', 'hǎohē ma?', 'Está gostoso?', '很好喝！', 'hěn hǎohē!']],
      role: { title: 'Pedindo no café', ai: 'a friendly waiter in a Beijing café', start: '你好！你要喝什么？' } } },

  { id: 'familia', title: 'Família', icon: '🏡',
    en: {
      expr: [['This is my family.', 'Esta é a minha família.'], ['I have a brother.', 'Eu tenho um irmão.'], ['I have two sisters.', 'Eu tenho duas irmãs.'], ['We live together.', 'Nós moramos juntos.'], ['Do you have kids?', 'Você tem filhos?'], ["She's my best friend.", 'Ela é a minha melhor amiga.'], ['We have a dog.', 'Nós temos um cachorro.'], ['My family is small.', 'A minha família é pequena.']],
      questions: [['Do you have brothers or sisters?', 'Você tem irmãos?', 'Yes, I have a brother.'], ['Who do you live with?', 'Com quem você mora?', 'I live with my family.'], ['Do you have a pet?', 'Você tem um bichinho?', 'Yes, I have a dog.'], ['Is your family big?', 'A sua família é grande?', "No, it's small."], ['Do you have kids?', 'Você tem filhos?', 'No, I don\'t.']],
      role: { title: 'Falando da família com uma amiga nova', ai: 'a new British friend having tea with her', start: 'So, tell me about your family!' } },
    zh: {
      expr: [['这是我妈妈。', 'zhè shì wǒ māma.', 'Esta é a minha mãe.'], ['我家有四口人。', 'wǒ jiā yǒu sì kǒu rén.', 'Minha família tem quatro pessoas.'], ['我有一个哥哥。', 'wǒ yǒu yí ge gēge.', 'Tenho um irmão mais velho.'], ['我爸爸很忙。', 'wǒ bàba hěn máng.', 'Meu pai é muito ocupado.'], ['你有孩子吗？', 'nǐ yǒu háizi ma?', 'Você tem filhos?'], ['我爱我的家。', 'wǒ ài wǒ de jiā.', 'Eu amo a minha família.']],
      questions: [['你家有几口人？', 'nǐ jiā yǒu jǐ kǒu rén?', 'Quantas pessoas tem a sua família?', '我家有四口人。', 'wǒ jiā yǒu sì kǒu rén.'], ['你有哥哥吗？', 'nǐ yǒu gēge ma?', 'Você tem irmão mais velho?', '我有一个哥哥。', 'wǒ yǒu yí ge gēge.'], ['你妈妈忙吗？', 'nǐ māma máng ma?', 'Sua mãe é ocupada?', '她很忙。', 'tā hěn máng.'], ['你有孩子吗？', 'nǐ yǒu háizi ma?', 'Você tem filhos?', '没有。', 'méiyǒu.']],
      role: { title: 'Mostrando fotos da família', ai: 'a Chinese friend looking at her family photos', start: '这是谁？' } } },

  { id: 'dia', title: 'Meu dia', icon: '🌞',
    en: {
      expr: [['I wake up at seven.', 'Eu acordo às sete.'], ['I have breakfast at home.', 'Eu tomo café da manhã em casa.'], ['I go to work by car.', 'Eu vou trabalhar de carro.'], ['I have lunch at one.', 'Eu almoço à uma.'], ['I finish work at six.', 'Eu termino o trabalho às seis.'], ['In the evening, I watch TV.', 'À noite, eu vejo TV.'], ['I go to bed at eleven.', 'Eu vou dormir às onze.'], ["I'm very busy today.", 'Hoje estou muito ocupada.']],
      questions: [['What time do you wake up?', 'Que horas você acorda?', 'I wake up at seven.'], ['How do you go to work?', 'Como você vai trabalhar?', 'I go by car.'], ['What do you do in the evening?', 'O que você faz à noite?', 'I watch TV.'], ['Are you busy today?', 'Você está ocupada hoje?', "Yes, I'm very busy."], ['What time do you go to bed?', 'Que horas você vai dormir?', 'I go to bed at eleven.']],
      role: { title: 'Contando o seu dia', ai: 'a friendly colleague asking about her day', start: "Morning! How's your day going so far?" } },
    zh: {
      expr: [['我七点起床。', 'wǒ qī diǎn qǐchuáng.', 'Eu acordo às sete.'], ['我去工作。', 'wǒ qù gōngzuò.', 'Eu vou trabalhar.'], ['我中午吃饭。', 'wǒ zhōngwǔ chī fàn.', 'Eu almoço ao meio-dia.'], ['我今天很忙。', 'wǒ jīntiān hěn máng.', 'Hoje estou muito ocupada.'], ['我晚上看电视。', 'wǒ wǎnshang kàn diànshì.', 'À noite eu vejo TV.'], ['我十一点睡觉。', 'wǒ shíyī diǎn shuìjiào.', 'Eu durmo às onze.']],
      questions: [['你几点起床？', 'nǐ jǐ diǎn qǐchuáng?', 'Que horas você acorda?', '我七点起床。', 'wǒ qī diǎn qǐchuáng.'], ['你今天忙吗？', 'nǐ jīntiān máng ma?', 'Você está ocupada hoje?', '我今天很忙。', 'wǒ jīntiān hěn máng.'], ['你晚上做什么？', 'nǐ wǎnshang zuò shénme?', 'O que você faz à noite?', '我晚上看电视。', 'wǒ wǎnshang kàn diànshì.'], ['你几点睡觉？', 'nǐ jǐ diǎn shuìjiào?', 'Que horas você dorme?', '我十一点睡觉。', 'wǒ shíyī diǎn shuìjiào.']],
      role: { title: 'Contando o seu dia', ai: 'a Chinese colleague asking about her day', start: '你今天忙吗？' } } },

  { id: 'compras', title: 'Compras', icon: '🛍️',
    en: {
      expr: [['How much is this?', 'Quanto custa isto?'], ["It's too expensive.", 'Está caro demais.'], ['Do you have it in blue?', 'Tem em azul?'], ['Can I try it on?', 'Posso experimentar?'], ["I'm just looking, thanks.", 'Só estou olhando, obrigada.'], ["I'll take it.", 'Vou levar.'], ['Do you have a smaller size?', 'Tem um tamanho menor?'], ['Where is the changing room?', 'Onde fica o provador?']],
      questions: [['Can I help you?', 'Posso ajudar?', "I'm just looking, thanks."], ['What size are you?', 'Qual é o seu tamanho?', "I'm a small."], ['Do you want this one?', 'Você quer este?', "Yes, I'll take it."], ['Cash or card?', 'Dinheiro ou cartão?', 'Card, please.'], ['Do you like this colour?', 'Você gosta desta cor?', 'Yes, I love it.']],
      role: { title: 'Comprando roupa numa loja', ai: 'a shop assistant in a clothes shop in London', start: 'Hello! Are you looking for anything in particular?' } },
    zh: {
      expr: [['这个多少钱？', 'zhège duōshao qián?', 'Quanto custa isto?'], ['太贵了！', 'tài guì le!', 'Caro demais!'], ['我要这个。', 'wǒ yào zhège.', 'Quero este.'], ['有大的吗？', 'yǒu dà de ma?', 'Tem maior?'], ['我想买衣服。', 'wǒ xiǎng mǎi yīfu.', 'Quero comprar roupa.'], ['很漂亮！', 'hěn piàoliang!', 'Muito bonito!']],
      questions: [['你想买什么？', 'nǐ xiǎng mǎi shénme?', 'O que você quer comprar?', '我想买衣服。', 'wǒ xiǎng mǎi yīfu.'], ['你要这个吗？', 'nǐ yào zhège ma?', 'Você quer este?', '我要这个。', 'wǒ yào zhège.'], ['这个怎么样？', 'zhège zěnmeyàng?', 'Que tal este?', '很漂亮！', 'hěn piàoliang!'], ['贵吗？', 'guì ma?', 'É caro?', '太贵了！', 'tài guì le!']],
      role: { title: 'Comprando numa loja', ai: 'a shop assistant in a Beijing shop who speaks slowly', start: '你好！你想买什么？' } } },

  { id: 'viagem', title: 'Viagem e hotel', icon: '🧳',
    en: {
      expr: [['I have a reservation.', 'Eu tenho uma reserva.'], ['For three nights.', 'Por três noites.'], ['What time is breakfast?', 'Que horas é o café da manhã?'], ['Where is the lift?', 'Onde fica o elevador?'], ['Can I have the Wi-Fi password?', 'Pode me passar a senha do Wi-Fi?'], ['Is there a pharmacy near here?', 'Tem uma farmácia aqui perto?'], ['Can you call a taxi for me?', 'Pode chamar um táxi para mim?'], ['Thank you for your help.', 'Obrigada pela ajuda.']],
      questions: [['Do you have a reservation?', 'Você tem reserva?', 'Yes, I have a reservation.'], ['How many nights?', 'Quantas noites?', 'Three nights.'], ['Can I see your passport?', 'Posso ver o seu passaporte?', 'Yes, here you are.'], ['Is this your first time in London?', 'É a sua primeira vez em Londres?', "Yes, it's my first time."], ['Do you need anything else?', 'Precisa de mais alguma coisa?', 'No, thank you.']],
      role: { title: 'Check-in no hotel', ai: 'a hotel receptionist in London', start: 'Good evening! Welcome. Are you checking in?' } },
    zh: {
      expr: [['我想去北京。', 'wǒ xiǎng qù Běijīng.', 'Quero ir a Pequim.'], ['我住三天。', 'wǒ zhù sān tiān.', 'Vou ficar três dias.'], ['我坐飞机去。', 'wǒ zuò fēijī qù.', 'Vou de avião.'], ['请问，饭店在哪儿？', 'qǐngwèn, fàndiàn zài nǎr?', 'Por favor, onde fica o hotel?'], ['这儿很漂亮！', 'zhèr hěn piàoliang!', 'Aqui é muito bonito!'], ['谢谢你！', 'xièxie nǐ!', 'Obrigada!']],
      questions: [['你想去哪儿？', 'nǐ xiǎng qù nǎr?', 'Aonde você quer ir?', '我想去北京。', 'wǒ xiǎng qù Běijīng.'], ['你住几天？', 'nǐ zhù jǐ tiān?', 'Quantos dias você vai ficar?', '我住三天。', 'wǒ zhù sān tiān.'], ['你怎么去？', 'nǐ zěnme qù?', 'Como você vai?', '我坐飞机去。', 'wǒ zuò fēijī qù.'], ['北京漂亮吗？', 'Běijīng piàoliang ma?', 'Pequim é bonita?', '很漂亮！', 'hěn piàoliang!']],
      role: { title: 'Chegando no hotel em Pequim', ai: 'a hotel receptionist in Beijing who speaks slowly', start: '你好！欢迎！你叫什么名字？' } } },
];

// Os 7 dias do tema: cada dia uma atividade, ligada à anterior (rotina da Zoe)
export const THEME_DAYS = [
  { id: 'ouvir', title: 'Ouvir as expressões', what: 'Ouça cada expressão e veja o que ela quer dizer.' },
  { id: 'repetir', title: 'Repetir junto', what: 'Ouça e repita as expressões, com correção da pronúncia.' },
  { id: 'montar', title: 'Montar frases', what: 'Monte as expressões com os cartões.' },
  { id: 'rapido', title: 'Responder rápido', what: 'Responda falando, sem traduzir de cabeça.' },
  { id: 'situacao', title: 'Situação real', what: 'Converse com o Gemini como se estivesse lá.' },
  { id: 'erros', title: 'Caderno de erros', what: 'Treine o que você errou na semana.' },
  { id: 'contar', title: 'Falar sozinha', what: 'Fale um minuto sobre o tema, do seu jeito.' },
];

// Situações extras para a conversa (além das dos temas)
export const EXTRA_ROLES = {
  en: [{ title: 'Pedindo comida no restaurante', ai: 'a waiter in a British pub', start: 'Hi there! Are you ready to order?' }, { title: 'Pedindo informação na rua', ai: 'a kind stranger in London', start: 'You look a bit lost. Can I help?' }, { title: 'Novo vizinho', ai: 'her new neighbour in London', start: "Oh, hello! You must be the new neighbour. I'm Sarah." }],
  zh: [{ title: 'Pedindo comida no restaurante', ai: 'a waiter in a small Beijing restaurant who speaks slowly', start: '你好！你想吃什么？' }, { title: 'Pegando um táxi', ai: 'a friendly taxi driver in Beijing', start: '你好！你去哪儿？' }],
};
