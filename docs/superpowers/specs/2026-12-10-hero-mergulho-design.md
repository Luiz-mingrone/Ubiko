# O mar cobrindo o Hero: mergulho com o texto afundando (desenho curto)

**Por quê:** a passagem do Hero para o mar já existe (o Hero fica parado e o mar sobe por cima), mas parece dura. O cliente apontou duas causas: a foto não reage enquanto a água sobe, e a onda é baixa, quase uma linha reta.

**Decidido pelo cliente:**
- O mar continua cobrindo o Hero com a rolagem, como hoje, mas com um efeito mais natural e bonito.
- Mistura dos esboços A e C (`esbocos/hero-mar.html`, `esbocos/hero-mar-v2.html`):
  - o texto (título "CANANÉIA", frase e botão verde) desce com a água e some (A);
  - o fundo faz o "mergulho": a foto se aproxima, embaça, escurece e fica azulada (C).

**Abordagens consideradas (esboço `esbocos/hero-mar.html`):**
- A · Maré que sobe: a foto escurece e desce, e o título afunda. Calma, mas a foto quase não muda.
- B · Água rasa: a borda do mar é transparente e mostra a foto por baixo. É a mais "real", mas não foi a escolhida.
- C · Mergulho: zoom, desfoque e tom azul na foto; o título se dissolve.
- **Escolhida:** o fundo da C com o texto da A.

**Desenho (aprovado no esboço `esbocos/hero-mar-v2.html`):**
- **Acompanha a rolagem.** O progresso p vai de 0 (topo) a 1 (Hero todo coberto), medido pela altura que o mar já subiu na tela. Rolar de volta desfaz tudo.
- **Fundo:** com p, a foto cresce até cerca de 1,2x, embaça (até ~6 px), escurece (~35%) e ganha um tom azul oceano (~60%). A suavização é a do esboço (`p*p*(3-2p)`).
- **Texto:** o bloco do texto (título, frase e botão verde) desce cerca de 18% da altura da tela e some aos poucos. O botão verde continua virando o botão fixo do WhatsApp quando a onda o alcança; a regra de troca e a animação não mudam.
- **Onda:** fica mais alta, em camadas (fundo claro, meio e frente), com uma linha de espuma branca e outra tracejada cor de areia. Agita mais enquanto sobe e acalma quando o mar já cobriu o Hero.
- **Movimento reduzido** (`prefers-reduced-motion`): sem zoom nem desfoque, e o texto não se mexe. A água sobe como hoje.

**Escolha do Claude (aceita junto com o desenho):** o desfoque não é recalculado a cada quadro. Uma cópia da foto já desfocada fica por cima da original e aparece aos poucos (só opacidade), para a rolagem não travar em celulares simples.

**Não muda:** o Hero parado (`position:sticky`), o mapa, a rota, os cards, as cores e o botão do WhatsApp.

**Verificação:**
- Capturas em 0, 30%, 60% e 100% da passagem, no celular e no computador.
- Os testes existentes (rota, cartas, idioma, barco, botão do WhatsApp) passam em todos os tamanhos.
- A rolagem continua fluida: perto de 60 quadros por segundo durante a passagem.
