# Botão do WhatsApp: do Hero para o botão fixo (desenho curto)

**Por quê:** no Hero aparecem dois botões de reserva ao mesmo tempo (o verde "Reservar pelo WhatsApp" e o botão redondo fixo). Deve haver um só.

**Decidido pelo cliente:**
- No Hero, o botão fixo (`#fab`) não aparece; o botão verde do Hero é o único.
- Ao passar do Hero para a Rota, o botão verde "se transforma" no botão fixo, com uma animação de transição.
- A animação roda sozinha (não acompanha o dedo): dispara num ponto da rolagem e dura cerca de meio segundo.

**Abordagens:**
- **Escolhida:** o próprio botão fixo faz a animação. Na hora da troca ele assume o lugar e o formato do botão verde (mesma posição, largura, altura e cantos) e encolhe até o canto, virando o botão redondo. O botão verde some no mesmo instante.
- **Descartada:** animação que acompanha a rolagem (posição ligada ao dedo). Pode tremer no celular e deixa um botão meio encolhido parado no meio da tela.
- **Descartada:** uma cópia só para a animação. Seria um terceiro botão para manter em sincronia.

**Como funciona hoje:** o Hero fica parado (`position:sticky`) e o mar sobe por cima dele. `#fab` fica fora do `#scr`, em `.frame`, e `up()` liga a classe `.off` quando a seção final (`.dock`) entra na tela (o botão some ali). O botão verde do Hero é `.hero .btn`.

**Desenho (escolhas do Claude, aceitas pelo cliente):**
- **Ponto da troca:** quando a borda de cima do mar (a onda) alcança o botão verde. Antes disso: só o botão verde. Depois: só o botão fixo.
- **Animação de ida (~0,5 s):** o botão fixo parte do retângulo do botão verde (verde, com o texto) e vai até o canto, virando círculo; o texto some no começo. O botão verde fica invisível desde o início da animação.
- **Volta:** rolando para cima e passando do mesmo ponto, a animação roda ao contrário e o botão verde reaparece.
- **Seção final:** continua como hoje; o botão fixo some quando "Pronto para embarcar?" entra na tela.
- **Movimento reduzido** (`prefers-reduced-motion`): sem voo; um botão some e o outro aparece com um esmaecer rápido.
- **Um só de cada vez:** o botão escondido não recebe clique nem foco (Tab).

**Verificação:** no topo, só o botão verde está visível e clicável; na Rota, só o botão fixo; de volta ao topo, o verde volta; na seção final, nenhum botão fixo. Testado no celular, tablet e computador, com captura da animação no meio do caminho.
