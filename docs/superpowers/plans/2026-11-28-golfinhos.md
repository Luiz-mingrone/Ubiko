# Golfinhos no mar: plano de implementação

> **Para quem for executar:** SUB-SKILL OBRIGATÓRIA: use superpowers:subagent-driven-development (recomendado) ou superpowers:executing-plans para implementar este plano tarefa por tarefa. Os passos usam caixas (`- [ ]`) para acompanhar o progresso.

**Objetivo:** de tempos em tempos, em pontos aleatórios do mar, um pequeno grupo de golfinhos (visto de cima) sobe à superfície, nada um trecho curto e mergulha de novo.

**Arquitetura:**
- A lógica fica num arquivo próprio, `js/golfinhos.js`, que expõe `window.Golfinhos`.
- As funções que decidem algo (onde, quando, quantos) são puras e recebem `rand` como parâmetro, então dá para testá-las numa página de testes simples, sem framework.
- A animação usa a Web Animations API (`el.animate`) sobre grupos SVG dentro de uma camada nova, `#dolphins`, no mapa (`#map`, coordenadas do viewBox 1000×2800).
- O `site-tela-cheia.html` só cria a camada e liga o agendador, passando funções que leem o estado da página: área visível, barco, cards e rolagem.

**Tecnologias:** HTML/SVG/JS puro, sem dependências, servido por `python -m http.server 5517` (configuração "esbocos" em `.claude/launch.json`).

**Spec:** não há documento de design. A especificação é o pedido do usuário nesta conversa:

> "crie uma animação pequena que aparece no mar aleatoriamente como se fosse golfinhos subindo para a superfície e mergulhando novamente"

O estado atual da página é `site-tela-cheia.html`.

As decisões abaixo marcadas como **(minha escolha)** não vieram do usuário e podem ser trocadas na revisão.

## Restrições globais

- **Vista de cima:** o mar inteiro é visto de cima ("lembre-se que a visão do mar é de cima"), então os golfinhos são silhuetas dorsais, não perfis saltando.
- **Animação pequena e discreta (minha escolha):**
  - cada golfinho mede 46 unidades do mapa de comprimento;
  - cor `#0E2F47`, um pouco mais escura que o mar `#154566`, com opacidade máxima de 0,85;
  - círculos de espuma em `#F2E1BB` com opacidade máxima de 0,45.
- **Frequência e grupo (minha escolha):**
  - intervalo aleatório entre 7000 e 15000 ms entre aparições;
  - grupo de 1 a 3 golfinhos, com 1 = 50%, 2 = 35% e 3 = 15%.
- **Duração de uma aparição (minha escolha):** 2600 ms ao todo.
  - Fases: subida de 0 a 25%, nado de 25 a 70% (60 unidades à frente na direção sorteada) e mergulho de 70 a 100%.
  - Cada golfinho seguinte do grupo começa 220 ms depois e fica 28 unidades atrás e 18 unidades para o lado, alternando o lado.
- **Fica em cima de:** fundo do mar e ondas do fundo (`#swell`).
- **Fica embaixo de:** rota, rastro, vinheta, marcas, barco e cards. A camada `#dolphins` entra logo depois de `#swell` e antes de `#route`.
- **Quando aparecer:**
  - só depois que o hero estiver todo coberto pelo mar (mesma regra do barco: `covered > 0`);
  - nunca enquanto a página rola (mesma janela de 180 ms das ondas da borda);
  - nunca com a aba escondida (`document.hidden`);
  - nunca com `prefers-reduced-motion: reduce`.
- **Onde não pode aparecer:**
  - a 90 unidades ou menos do barco;
  - a 60 unidades ou menos de uma marca (01/02/03);
  - em cima de um card visível, contando 24 px de folga;
  - em cima do título "Três ilhas, um caminho.";
  - a 60 unidades ou menos da borda da área visível.
- **Repositório:** a pasta não é um repositório git, então não há commits. No lugar de "Commit", cada tarefa termina com a verificação no navegador.

## Pontos de atenção na revisão

1. **Golfinho por cima de card, painel do celular, barco ou título.**
   - O que se espera: nunca acontece.
   - Coberto por: testes de `pickSpot` com áreas a evitar (Tarefa 1) e checagem na página (Tarefa 3).
2. **Rolagem rápida.**
   - O que se espera: nenhum golfinho surge fora da tela ou "no meio" de uma rolagem, e um que já está na tela não desliza com a rolagem. Ele continua no mesmo ponto do mapa, porque está em coordenadas do mapa.
   - Coberto por: checagem de `isPaused` na Tarefa 3.
3. **Aba em segundo plano e volta.**
   - O que se espera: ao voltar não aparecem vários grupos de uma vez, porque existe no máximo um timer pendente e um grupo por vez.
   - Coberto por: teste do agendador na Tarefa 2.
4. **Animação interrompida.** Um golfinho que não termina, por exemplo porque a janela mudou de tamanho ou a camada foi recriada, não pode ficar preso na tela.
   - O que se espera: os elementos são sempre removidos, num `finally`.
   - Coberto por: teste na Tarefa 2.
5. **Movimento reduzido.**
   - O que se espera: com `prefers-reduced-motion: reduce`, nada aparece.
   - Coberto por: teste do agendador na Tarefa 2.

---

### Tarefa 1: Decisões puras (onde, quando, quantos)

**Arquivos:**
- Criar: `js/golfinhos.js`
- Criar: `tests/golfinhos.test.html`, uma página que carrega `../js/golfinhos.js`, roda as asserções e escreve `PASS n` ou `FAIL: <nome>` num `<pre id="out">`. Também define `window.__result = {pass, fail}`.

**Interfaces:**
- Produz, em `window.Golfinhos`:
  - `nextDelay(rand: () => number): number`: ms no intervalo [7000, 15000).
  - `podSize(rand): 1|2|3`: com r = `rand()`, devolve 1 se r < 0,5; 2 se r < 0,85; senão 3.
  - `pickSpot(view, avoid, rand, tries = 20): {x, y, angle} | null`.
    - `view = {x0, y0, x1, y1}`, em unidades do mapa.
    - `avoid` é uma lista com itens `{x, y, r}` (círculo) ou `{x0, y0, x1, y1}` (retângulo).
    - `angle` é em graus, no intervalo [0, 360).
    - O ponto fica a mais de 60 unidades das bordas de `view` e fora de toda área de `avoid`.
    - O grupo inteiro precisa caber, então o ponto também precisa estar a mais de 90 unidades de qualquer área a evitar: a folga de 90 é aplicada a todos os itens.
    - Devolve `null` se nenhuma de `tries` tentativas servir, ou se `view` for menor que 2 × 60 em alguma direção.
  - `MARGIN = 60` e `CLEAR = 90`.

- [ ] **Passo 1: Escrever os testes que falham** em `tests/golfinhos.test.html`. Use um `rand` com semente (mulberry32, semente 42) e um `const(v) = () => v`.
  - `nextDelay(const(0)) === 7000`
  - `nextDelay(const(0.9999))` fica entre 14990 e 15000
  - `podSize(const(0)) === 1`
  - `podSize(const(0.6)) === 2`
  - `podSize(const(0.9)) === 3`
  - Com `view {0,0,1000,1000}` e `avoid []`, 200 sorteios: todo ponto com 60 < x < 940 e 60 < y < 940, e `0 ≤ angle < 360`.
  - Com `avoid [{x:500, y:500, r:200}]`, 200 sorteios: todo ponto não nulo fica a mais de 290 unidades de (500, 500).
  - Com `avoid [{x0:0, y0:0, x1:600, y1:1000}]`, 200 sorteios: todo ponto não nulo tem x > 690.
  - `pickSpot(view, [{x:500, y:500, r:2000}], rand) === null`
  - `pickSpot({x0:0, y0:0, x1:100, y1:1000}, [], rand) === null`, porque a área é estreita demais.
- [ ] **Passo 2: Ver os testes falhando.** Abra `http://localhost:5517/tests/golfinhos.test.html` e rode `window.__result` no navegador. Esperado: `fail > 0`, porque `Golfinhos` ainda não existe.
- [ ] **Passo 3: Implementar** `nextDelay`, `podSize`, `pickSpot`, `MARGIN` e `CLEAR` em `js/golfinhos.js`, num IIFE que atribui `window.Golfinhos`.
  - A distância até um retângulo é a distância até o ponto mais próximo dele.
- [ ] **Passo 4: Ver os testes passando.** Recarregue a página de testes. Esperado: `window.__result.fail === 0`, e `#out` começa com `PASS`.

### Tarefa 2: Desenho, animação e agendador

**Arquivos:**
- Modificar: `js/golfinhos.js`
- Modificar: `tests/golfinhos.test.html`

**Interfaces:**
- Consome: `nextDelay`, `podSize` e `pickSpot` da Tarefa 1.
- Produz:
  - `buildDolphin(): SVGGElement`
    - Um grupo com o golfinho apontando para +x: corpo em gota com 46 de comprimento e 12 de largura, duas nadadeiras peitorais e cauda em "V". O desenho é livre dentro dessas medidas.
    - Preenchimento `#0E2F47`.
  - `surface(layer: SVGGElement, spot, count: number): Promise<void>`
    - Coloca `count` golfinhos e os círculos de espuma (um ao subir e um ao mergulhar, cada um 700 ms, raio 6→34, opacidade 0,45→0) em `layer`.
    - Anima conforme as restrições globais e resolve quando tudo termina.
    - Sempre remove os elementos que criou num `finally`, inclusive se a animação for cancelada.
  - `start({layer, getView, getAvoid, isPaused, rand = Math.random}): {stop(), spawnNow()}`
    - `getView()` devolve um `view`, `getAvoid()` devolve uma lista `avoid` e `isPaused()` devolve um booleano.
    - Mantém no máximo um `setTimeout` pendente e no máximo um grupo na tela.
    - No disparo:
      - se `isPaused()`, tenta de novo em 1500 ms;
      - senão chama `pickSpot`; se o resultado for `null`, tenta de novo em 1500 ms;
      - senão chama `surface` e, quando ela termina, agenda `nextDelay`.
    - `spawnNow()` ignora o timer, mas respeita `isPaused` e o limite de um grupo por vez. Serve para verificação.
    - Se `matchMedia('(prefers-reduced-motion: reduce)').matches`, devolve um objeto com `stop` e `spawnNow` que não fazem nada.

- [ ] **Passo 1: Escrever os testes que falham** em `tests/golfinhos.test.html`. Crie um `<svg><g id="t"></g></svg>` na página de testes.
  - `buildDolphin().tagName === 'g'` e ele contém pelo menos um `path`.
  - `await surface(t, {x:500, y:500, angle:0}, 3)`: durante a animação `t.childElementCount > 0`; depois, `t.childElementCount === 0`.
  - Chame `surface(...)` e, 300 ms depois, `t.getAnimations({subtree:true}).forEach(a => a.cancel())`. Depois da promise (com `catch`), `t.childElementCount === 0`.
  - `start({..., isPaused: () => true})` seguido de `spawnNow()`: nenhum filho em `t` 100 ms depois.
  - Chame `spawnNow()` 5 vezes seguidas com `isPaused: () => false`: só um grupo, ou seja, no máximo 3 golfinhos em `t`.
  - Depois de `stop()`, `spawnNow()` não cria nada, e nenhum timer continua pendente: `stop` limpa o `setTimeout` e marca o agendador como parado.
- [ ] **Passo 2: Ver os testes falhando.** Esperado: `window.__result.fail > 0`.
- [ ] **Passo 3: Implementar** `buildDolphin`, `surface` e `start` em `js/golfinhos.js`.
  - Use `el.animate(keyframes, {duration, delay, easing: 'ease-in-out', fill: 'both'})` sobre `transform` e `opacity`. Em SVG, use `transform-box: fill-box; transform-origin: center` no grupo de cada golfinho.
  - A rotação vem de `spot.angle`.
- [ ] **Passo 4: Ver os testes passando.** Esperado: `fail === 0`.

### Tarefa 3: Ligar na página

**Arquivos:**
- Modificar: `site-tela-cheia.html`
  - Adicionar `<g id="dolphins" pointer-events="none"></g>` logo depois de `<g class="swell" id="swell"></g>`, por volta da linha 284.
  - Adicionar `<script src="js/golfinhos.js"></script>` antes do `<script>` principal, por volta da linha 349.
  - Adicionar a chamada `Golfinhos.start(...)` no fim do script principal, depois de `relayout()`, por volta da linha 500.

**Interfaces:**
- Consome: `Golfinhos.start` da Tarefa 2, e o estado que a página já tem: `G` (k, x0, mobile), `sc`, `sea`, `map`, `boat`, `cards` e `.sea-intro`.
- Produz: `window.__dolphins = Golfinhos.start(...)`, exposto só para verificação.

- [ ] **Passo 1: Implementar as funções passadas a `start`** no script principal.
  - **`getView()`:** a área visível do `#map` em unidades do mapa. Use `mr = map.getBoundingClientRect()` e `v = map.viewBox.baseVal`. Calcule `x0 = v.x + (0 − mr.left)/G.k`, `x1 = v.x + (innerWidth − mr.left)/G.k`, `y0 = (0 − mr.top)/G.k` e `y1 = (sc.clientHeight − mr.top)/G.k`, limitados ao viewBox.
  - **`getAvoid()`:**
    - o barco, como círculo de raio 90 no centro atual dele (convertido da tela para unidades do mapa);
    - as 3 marcas, como círculos de raio 60;
    - todo `.card.show`, com 24 px de folga, e `.sea-intro`, ambos como retângulos convertidos para unidades do mapa.
  - **`isPaused()`:** `true` se houve rolagem nos últimos 180 ms, ou se `sc.scrollTop − sea.offsetTop ≤ 0` (hero ainda não coberto), ou se `document.hidden`.
    - Para a rolagem, reaproveite um `lastScroll` no escopo do script. Hoje o listener que mede a rolagem está dentro do IIFE das ondas, na linha 416; mova o `lastScroll` para fora ou registre um listener próprio.
- [ ] **Passo 2: Verificar na página** (`http://localhost:5517/site-tela-cheia.html`, recarregar sem cache).
  - Role até o barco estar na marca 01 e espere 300 ms. Chame `__dolphins.spawnNow()` e, 500 ms depois, confira:
    - `document.querySelector('#dolphins').childElementCount > 0`;
    - o retângulo de cada golfinho não cruza o do barco, de nenhum `.card.show` nem de `.sea-intro`.
  - 3200 ms depois, `childElementCount === 0`.
  - Com `scrollTop = 0` (hero visível), `spawnNow()` não cria nada.
  - Durante uma rolagem contínua (scroll a cada 50 ms por 1 s), `spawnNow()` não cria nada.
  - No celular (375×812), repita o primeiro item. Lá o card é o painel fixo embaixo da tela, e o golfinho não pode aparecer atrás dele.
  - O console fica sem erros.
- [ ] **Passo 3: Conferir a sensação.** Tire uma captura no meio de uma aparição e espere 30 s sem rolar.
  - Devem surgir de 2 a 4 grupos.
  - Eles devem ser discretos: mais escuros que o mar e sem competir com o barco nem com os cards.
  - Ajuste a cor e a opacidade só se destoarem, dentro dos valores das restrições globais.
