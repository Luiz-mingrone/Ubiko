# Cards no celular: texto inteiro, rolando dentro do card

## Por quê
Em celulares baixos (ex.: 360×640) o texto do card aparece cortado em 4 linhas com "Ler mais",
e aberto ele rola numa caixinha pequena. Quem abre um card quer ler a descrição inteira sem esforço.

## O que muda (só no celular, até 819px de largura)
- O card ocupa todo o espaço livre: de 56px do topo até 12px acima do botão do WhatsApp.
- Some o "Ler mais": o texto aparece inteiro, sem corte.
- Se o conteúdo não couber nessa altura, **o card inteiro rola por dentro** com o dedo
  (foto, título e texto juntos).
- Ao chegar ao fim (ou ao começo) do card, continuar arrastando move a página normalmente
  e a viagem segue para a próxima ilha (ou volta).
- Se o texto couber, nada rola e o card fica como hoje (ex.: 375×812).

## Decisões minhas (pode corrigir)
- **Botão "Quero esse passeio" sempre visível:** a linha com ✕ e o botão fica presa no pé do card;
  só o resto rola. Assim reservar não depende de rolar até o fim.
- **Dica de que tem mais:** um leve esmaecido na parte de baixo da área que rola, enquanto houver
  texto escondido; some ao chegar ao fim.
- **Cada card abre do começo:** ao aparecer de novo, o card volta para o topo.

## O que não muda
- Computador e tablet a partir de 820px: tudo igual (inclusive o "Ler mais" no computador).
- O ritmo da viagem, a ordem das ilhas e como os cards aparecem e somem.

## Abordagens consideradas
1. **Card rola por dentro (escolhida):** mudança pequena, não mexe na viagem.
2. Card sobe junto com a página: mais natural, mas muda como os cards aparecem e somem; maior risco.

## Como saber que deu certo
- Em 360×640: nenhum "Ler mais", texto sem corte, card termina acima do WhatsApp,
  o card rola com o dedo/roda do mouse, o botão de reservar fica visível o tempo todo.
- Em 375×812: o card não rola (o texto cabe).
- Testes atuais continuam passando nos 6 tamanhos de tela.
