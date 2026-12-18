# Traço

App pessoal para estudar inglês e mandarim de 5 a 10 minutos por dia, no iPhone.

- **Revisão espaçada (FSRS):** cada cartão volta pouco antes de você esquecer.
- **Mandarim:** treino dos 4 tons, as 150 palavras do HSK 1 com escrita dos caracteres com o dedo (ordem dos traços corrigida) e 30 frases úteis.
- **Inglês:** shadowing com gravação da sua voz, diário de 3 frases e cartões com as palavras das suas séries.
- **Conversa com o Gemini:** conversa curta em inglês ou mandarim, com tradução, correção das suas frases e voz. Também corrige o diário.
- **Progresso:** dias seguidos, o ano em quadrados e backup do progresso.

Funciona sem internet depois da primeira abertura. Os dados ficam só no aparelho.

## Publicar no GitHub Pages

1. No repositório, abra **Settings → Pages**.
2. Em **Build and deployment**, escolha **Deploy from a branch**, branch `main`, pasta `/ (root)`, e salve.
3. Em 1 a 2 minutos o endereço aparece no topo da página: `https://<usuario>.github.io/<repositorio>/`.

## Instalar no iPhone

1. Abra o endereço no **Safari**.
2. Toque em **Compartilhar** e depois em **Adicionar à Tela de Início**.
3. Abra pelo ícone. Na primeira gravação, permita o microfone.

## Chave do Gemini

A chave **nunca** vai para este repositório (ele é público). Cole a chave no app, em **Progresso → Conversa com o Gemini**. Ela fica só no aparelho e fora do backup. O app escolhe sozinho o modelo Flash mais recente que a chave pode usar.

Recomendado: no Google Cloud, restrinja a chave a sites `https://nyxcodebea.github.io/*`.

## Estrutura

| Pasta | Conteúdo |
| --- | --- |
| `index.html`, `css/`, `js/` | O app |
| `js/data.js` | Palavras HSK 1, frases de mandarim, conjuntos de tons e frases de inglês |
| `hanzi/` | Traços dos caracteres do HSK 1 (dados do projeto Make Me a Hanzi, via hanzi-writer-data) |
| `vendor/` | Hanzi Writer (MIT), ts-fsrs (MIT) e lamejs (LGPL-3.0, sem alterações, para gravar a voz em MP3) |
| `fonts/` | Schibsted Grotesk e Noto Sans (SIL Open Font License) |
| `sw.js` | Guarda o app para funcionar sem internet |

Ao mudar arquivos, aumente a versão em `sw.js` (por exemplo `traco-v2` → `traco-v3`) para o iPhone baixar a atualização.

## Conta e nuvem
O progresso é salvo no aparelho e, com login, também no Supabase (projeto `traco`).
A chave publicável em `js/cloud.js` é pública por natureza; a proteção é a regra RLS da tabela `progress` (cada conta lê e grava só a própria linha).
A chave do Gemini nunca vai para a nuvem. Senhas ficam só no Supabase.

## IAs grátis no aparelho
- Correção da pronúncia: Whisper large v3 no Groq quando há chave (guardada só no aparelho); sem chave ou se falhar, Whisper base (MIT) no aparelho via Transformers.js (Apache-2.0).
- Voz britânica em inglês: Kokoro-82M (Apache-2.0) via kokoro-js (Apache-2.0), voz bf_emma.
- Pinyin e tons: pinyin-pro (MIT).
Os modelos ficam em `hf/` (cópia da Hugging Face) e baixam uma vez para o aparelho.
