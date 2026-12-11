# Ondas realistas na borda do mar (desenho curto)

## Intenção
A borda do mar que cobre o Hero parece desenho: as ondas balançam no lugar como gelatina, a crista é redonda
como o vale, as cores são chapadas e a espuma é um tracejado que parece marcação de estrada. O cliente quer
"ondas com movimento mais realista e parecendo ondas de verdade", no clima de uma **baía calma** (combina com a
foto da lagoa com reflexo e com um passeio de barco tranquilo).

## Objetivos
- Ondas compridas que **andam numa direção só** (para a direita); as camadas de trás andam mais devagar (profundidade).
- Forma de onda de verdade: **crista um pouco pontuda, vale largo e achatado** (onda de Gerstner).
- Água em **degradê**: mais clara e um pouco transparente na beirada, funda embaixo; um fio de luz na superfície.
- **Espuma em fios** que nascem nas cristas mais altas e somem; o tracejado sai.

## Fora do escopo / o que não pode acontecer
- Onda de praia quebrando, espirros, pontinhos de espuma, brilhos piscando (opções 2 e 3 do esboço, recusadas).
- Não pode pesar no celular: continua um SVG redesenhado a cada quadro, sem filtro.
- Não pode estragar o que já funciona: o mergulho da foto, o texto afundando, a troca do botão verde pela crista
  (`edgeCrest`), a agitação maior enquanto o mar sobe (`edgeLift`), o relógio que congela durante a rolagem e a
  onda parada com movimento reduzido.

## Caminhos considerados
1. **SVG atual com matemática nova — escolhido.** Leve, mantém as ligações com o resto da página.
2. Canvas pixel a pixel (espuma em pontinhos, brilhos): mais gasto no celular e exige refazer a ligação com o botão.
3. WebGL (luz calculada em cada ponto): o mais realista, mas pesado para uma faixa de ~170 px e precisa de versão reserva.
Um vídeo de onda real foi descartado: não acompanha a rolagem nem a troca do botão.
Esboço dos três: `esbocos/ondas.html`.

## Como fica (decidido no esboço aprovado)
- Mesma onda do esboço: 3 componentes de Gerstner andando para a direita, comprimentos 560 / 260 / 110 px,
  velocidades 34 / 23 / 15 px/s, inclinações .42 / .30 / .18 (soma < 1, sem laço).
  Camadas: fundo (base 42%, altura ×.75, velocidade ×.55), meio (52%, ×.85, ×.75), frente (62%, ×1, ×1).
- Alturas proporcionais à altura da faixa (no esboço, 20 / 9 / 4 px numa faixa de 150 px), para valer de 80 a 170 px.
- O desenho passa a usar **pixels reais da tela** (o viewBox acompanha a largura), para a crista não ficar
  esticada nas telas largas nem espremida no celular.
- Cores do esboço: fundo azul-claro #9cc6d8 a 28%, meio #2a6d93 a 75%, frente em degradê #4d93b8 → #1f5d86 → #154566;
  fio de luz branco a 35%; espuma branca em fios (até 12 trechos) onde a crista passa de 40% da força máxima.
- Agitação ao subir: o fator k (1 → 1,8) aumenta a altura; a inclinação cresce junto mas fica limitada
  (soma ≤ .95), para a crista não dar laço.

## Decisões minhas (o cliente pode corrigir)
- Direção para a direita, como no esboço.
- O azul-claro do fundo substitui a faixa cor de areia que havia atrás (no esboço ficou mais natural).
- O esboço `esbocos/ondas.html` fica no projeto, como os outros esboços.

## Para quem constrói
- A troca do botão continua usando `edgeCrest(x0,x1)`, agora em pixels da faixa; ajustar a conversão em `up()`.
- Testes do mergulho: atualizar os da onda (camadas existem, espuma sem tracejado, a onda anda para a direita,
  crista mais pontuda que o vale, agita mais ao subir, para com movimento reduzido) e manter o resto verde
  nos 6 tamanhos de tela.
