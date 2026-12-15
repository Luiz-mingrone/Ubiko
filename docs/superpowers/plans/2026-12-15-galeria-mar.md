# Galeria de fotos no mar — plano de implementação

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Um trecho novo de mar depois do Marujá com 5 polaroides que revezam fotos de um acervo de 12, por onde o barco passa antes de estacionar na areia.

**Architecture:** O mapa `svg#map` (e `#boatLayer`) cresce de 4810 para `MAP_H=6310` unidades; a rota continua pelo trecho novo. As polaroides são botões HTML posicionados em unidades do mapa como os cards (`data-x`, `data-y`, `data-side`). A lógica pura do revezamento fica em `js/galeria.js` (testável em página própria); a integração (posição, surgir, visualizador) fica em `index.html`.

**Tech Stack:** HTML/CSS/SVG/JS puro, sem build. Testes no navegador: páginas `tests/*.test.html` e checks injetados por `tests/rota-run.js`.

**Spec:** `docs/superpowers/specs/2026-12-15-galeria-mar-design.md`

## Global Constraints

- 5 polaroides; acervo de 12 fotos placeholder (`img/galeria/foto-01.svg` … `foto-12.svg`), no estilo de `img/ilhas/*.svg`.
- Cada polaroide troca a cada ~5 s (`SWAP_MS=5000`), defasadas; nunca duas trocas no mesmo instante; mesma foto nunca em duas polaroides.
- Polaroide que acaba de entrar na tela espera os 5 s inteiros antes da primeira troca.
- Sem troca: aba escondida, visualizador aberto, polaroide sob o mouse ou com foco, fora da tela, `prefers-reduced-motion: reduce`.
- Nome da galeria: "Cananéia de perto" / "Cananéia up close". Rótulo do botão: "Ver fotos: Cananéia de perto" / "See photos: Cananéia up close". Legendas PT/EN via `Idioma`.
- Inclinação fixa por polaroide entre −6° e +6°. Moldura `#fbf6ea`.
- Polaroides surgem como `.sea-intro`: opacidade 0 com o topo a 90% da altura da tela, 1 a 40%; escala .6→1 (só opacidade com movimento reduzido).
- Sem marcador 01/02/03 para a galeria; marcadores continuam sumindo na areia.
- Card do Marujá fecha no máximo na metade do caminho entre o Marujá (y=3820) e a primeira polaroide.
- Celular: na posição de repouso nenhuma polaroide fica sob o botão do WhatsApp; ao rolar, o botão passa por cima (polaroides não somem).
- Tamanhos de teste: 360×640, 375×812, 768×1024, 900×700, 1280×720 (`?lang=en`), 1440×900.
- Sem `aria-live` no revezamento.

## Review Focus

1. Trocar de idioma com uma polaroide mostrando a foto 7: a legenda e o alt passam para o novo idioma na hora, sem esperar a próxima troca.
2. Redimensionar a janela (computador ↔ celular) com a galeria na tela: as polaroides se reposicionam, nenhuma fica sob a rota nem fora da tela.
3. Abrir o visualizador pela polaroide e navegar até uma foto que outra polaroide está mostrando: a polaroide de origem não duplica a foto.
4. Fechar o visualizador: o foco volta para a polaroide tocada e a contagem dos 5 s recomeça (não troca logo ao fechar).
5. Pular com a tecla End / Home pelo trecho: o barco termina na areia e o card do Marujá não aparece junto de uma polaroide.

---

### Task 1: Mapa maior e rota pela galeria

**Files:**
- Modify: `index.html` (viewBox e `height` de `#map`, `.seafill`, `#vigRect`, `#boatLayer`; laço do `#swell`; `geom()`; `END_Y`; `endY`; `getView`/`getViewFull`; `d` de `#route`, `#routeDone`, `#wake`, `#wakeGlow`; `half()` em `up()`)
- Create: `tests/galeria-check.js` (este task cria o arquivo com o bloco "mapa"; tasks 3–4 acrescentam blocos)
- Modify: `tests/rota-run.js` (carrega `galeria-check.js`, resultado em `galeria` no resumo e no `pass`)

**Interfaces:**
- Produces: `const MAP_H=6310` (global no script principal, antes de `geom`); `END_Y=MAP_H+35`; `const GAL_Y=[4330,4650,4970,5290,5610]` (alturas das 5 polaroides em unidades do mapa, usadas pela Task 3 e por `half()`).

- [ ] **Step 1: Escrever o bloco "mapa" de `tests/galeria-check.js`**

Mesmo formato dos outros checks (IIFE async, `fails`, resultado em `window.__galeria={pass,fails}`). Asserções:
```js
const vb=map.viewBox.baseVal;
if(vb.height!==6310) fails.push('map height '+vb.height);
if(boatLayer.viewBox.baseVal.height!==6310) fails.push('boatLayer height');
['.seafill','#vigRect'].forEach(s=>{ if(+document.querySelector(s).getAttribute('height')<6310) fails.push(s+' short'); });
/* a rota passa pelo trecho da galeria e termina abaixo dele */
const L=route.getTotalLength(), end=route.getPointAtLength(L);
if(!(end.y>=6290)) fails.push('route ends at '+end.y);
/* na altura de cada polaroide a rota está do lado oposto: i par (polaroide à esquerda) → rota x>=640; i ímpar → x<=360 */
GAL_Y.forEach((y,i)=>{ const x=routeXAt(y); if(i%2?x>360:x<640) fails.push('route at '+y+' x='+Math.round(x)); });
/* ondas cobrem o mapa todo */
const lastSwell=Math.max(...[...document.querySelectorAll('#swell path')].map(p=>p.getBBox().y));
if(lastSwell<6000) fails.push('swell stops at '+lastSwell);
```
`routeXAt(y)` é uma função local do check: busca binária no comprimento da rota até `getPointAtLength(l).y≈y`, como em `up()`.

- [ ] **Step 2: Rodar e ver falhar**

Run: no painel, `rota-run.js` em 1440×900.
Expected: `galeria` contém `map height 4810`.

- [ ] **Step 3: Implementar**

Trocar todo literal 4810 por `MAP_H` (no HTML: 6310 direto nos atributos). Na rota, substituir o final `C180,4485 500,4105 500,4770 L500,4845` por uma serpentina que sai do Marujá sem quina e passa alternando os lados das polaroides — pontos de virada aproximados `(720,4330) (280,4650) (720,4970) (280,5290) (720,5610)`, depois `(500,6270) L500,6345`. Lados das polaroides são os opostos: polaroide 1 à esquerda, 2 à direita, …. A curva final pode ser gerada com a mesma função de spline usada pelas ondas, ou escrita à mão; o que decide é `rota-check`: `maxTurnDeg≤2.5`, `straightRuns=0`, `xRange` dentro de [150,850] e `tipsOutermost` (na faixa 3420–4220 a rota não passa à esquerda de x=180). Ajustar as amplitudes (não as alturas `GAL_Y`) até passar. `ROUTE_D_MOBILE` continua derivado de `ROUTE_D` (só troca o início).
Em `half(i)`, para o último card: `(GAL_Y[0]-ys[i])/2*k`.

- [ ] **Step 4: Rodar e ver passar**

Run: `rota-run.js` em 360×640 e 1440×900.
Expected: `galeria` vazio, `fails` (rota) vazio, `barco`/`mergulho` vazios, `end` com o barco na areia.

- [ ] **Step 5: Commit** — `Galeria: mapa maior e rota pelo trecho novo`

### Task 2: Lógica do revezamento (`js/galeria.js`)

**Files:**
- Create: `js/galeria.js`, `tests/galeria.test.html`

**Interfaces:**
- Produces `window.Galeria`:
  - `SWAP_MS=5000`
  - `nextPhoto(current:number, shown:number[], poolSize:number) -> number` — próximo índice depois de `current` (circular) que não está em `shown`; devolve `current` se todos estiverem ocupados.
  - `initialPhotos(slots:number, poolSize:number) -> number[]` — `[0,1,…,slots-1]`.
  - `createRotator({slots:number, poolSize:number, isActive:(slot)=>boolean, onSwap:(slot,photo)=>void, now=()=>performance.now()}) -> {tick():void, shown():number[], set(slot,photo):boolean, hold(slot):void}`
    - `tick()`: para cada slot, se `isActive(slot)` é falso, zera o relógio dele (`since[slot]=now()`); se está ativo há ≥ `SWAP_MS` e nenhuma outra troca aconteceu neste mesmo `tick`, troca para `nextPhoto` e chama `onSwap`. No máximo uma troca por `tick`.
    - Defasagem: o relógio inicial do slot `i` é `now() - i*SWAP_MS/slots`.
    - `set(slot,photo)`: troca direto se a foto não está em outro slot (devolve true), senão não muda (false); reinicia o relógio do slot.
    - `hold(slot)`: reinicia o relógio do slot (usado ao fechar o visualizador).

- [ ] **Step 1: Testes em `tests/galeria.test.html`** (mesmo esqueleto de `golfinhos.test.html`; relógio falso `let t=0; now=()=>t`)
```js
ok('initial', JSON.stringify(Galeria.initialPhotos(5,12))==='[0,1,2,3,4]');
ok('next skips shown', Galeria.nextPhoto(0,[0,1,2,3,4],12)===5);
ok('next wraps', Galeria.nextPhoto(11,[11,0,1,2,3],12)===4);
ok('next all taken', Galeria.nextPhoto(2,[0,1,2],3)===2);
// rotator: todos ativos; avança o relógio de 100 em 100 ms por 30 s
//  - nunca duas trocas no mesmo tick
//  - cada slot troca a cada 5000±200 ms depois da primeira troca
//  - shown() nunca tem repetidos
//  - slot inativo não troca; ao voltar a ficar ativo espera 5000 ms inteiros
//  - set(0, foto mostrada no slot 2) devolve false e não muda; set(0, foto livre) devolve true
//  - hold(1) adia a troca do slot 1 em 5000 ms
```

- [ ] **Step 2: Abrir `tests/galeria.test.html` e ver falhar** — Expected: `Galeria` indefinido.

- [ ] **Step 3: Implementar `js/galeria.js`** (IIFE, sem DOM).

- [ ] **Step 4: Ver passar** — Expected: `PASS`, `fail 0`.

- [ ] **Step 5: Commit** — `Galeria: logica do revezamento de fotos`

### Task 3: Polaroides no mar (marcação, posição, surgir, desvios)

**Files:**
- Modify: `index.html` (seção `.galeria` dentro de `.sea`, depois do card 3; CSS; `layoutGaleria()` chamada em `relayout`/`layoutCards`; trecho em `up()`; `getAvoid` e `getAvoidGulls`)
- Modify: `js/idioma.js` (chaves EN)
- Create: `img/galeria/foto-01.svg` … `foto-12.svg`
- Modify: `tests/galeria-check.js` (bloco "polaroides")

**Interfaces:**
- Consumes: `MAP_H`, `GAL_Y`, `G` de `geom()` (Task 1).
- Produces:
  - marcação: `<div class="galeria" aria-label="Cananéia de perto" data-i18n-attr="aria-label:gal.title">` com 5 `<button type="button" class="pola" data-x data-y data-side data-tilt>` contendo `<img>` e `<span class="cap">`.
  - `const GAL_FOTOS=[{src:'img/galeria/foto-01.svg', key:'gal.f1'}, …]` (12 itens); textos PT no HTML/JS e EN em `idioma.js` (`gal.title`, `gal.open`, `gal.f1`…`gal.f12`).
  - `function riseIn(el) -> number` (0–1) extraída do trecho do `.sea-intro` em `up()` e usada pelos dois (mesma fórmula, mesmo topo sem escala).
  - `paintPola(slot:number, photo:number)` — põe `src`, `alt`, legenda e `aria-label` ("Ver fotos: Cananéia de perto" + legenda) da foto na polaroide.

- [ ] **Step 1: Bloco "polaroides" em `tests/galeria-check.js`** — para cada tamanho:
```js
const polas=[...document.querySelectorAll('.pola')];
if(polas.length!==5) fails.push('polaroids '+polas.length);
// em repouso (topo da polaroide a 45% da tela, via scroll):
//  - dentro da tela na horizontal (left>=4, right<=seaW-4)
//  - não cruza o retângulo da rota: nenhum ponto da rota (amostras a cada 5 unidades, convertidas para px) dentro do retângulo da polaroide + 12 px
//  - celular: não cruza o retângulo do .fab
//  - inclinação entre -6 e 6 graus e alterna de lado (data-side)
//  - opacity 1 e scale 1
// com o topo a 95% da tela: opacity 0
// legenda e alt em PT; Idioma.set('en') → legenda/alt/aria-label em EN na hora; Idioma.set('pt')
// card do Marujá: com o barco na altura de GAL_Y[0] - 20, nenhum .card.show
// window.__galAvoid() (= getAvoid dos golfinhos, exposto para o teste) inclui um retângulo cobrindo cada polaroide visível
// relayout depois de mudar a largura (resize_window para o tamanho seguinte da lista) mantém as regras acima
```

- [ ] **Step 2: Rodar `rota-run.js` em 360×640 — ver falhar** (`polaroids 0`).

- [ ] **Step 3: Implementar**
  - 12 placeholders SVG 1000×1000 no estilo dos de `img/ilhas/` (céu/água/mata/pôr do sol/barco/manguezal/praia/golfinho/pássaro/comunidade/píer/trilha), cada um < 4 KB; legendas provisórias descritivas.
  - Posição: como `layoutCards`, `px=G.mapLeft+(x-G.x0)*k`, `py=G.mapTop+y*k`; largura `clamp(130px, 20vw, 260px)`; lado oposto à rota naquela altura; no celular o lado direito termina antes de `seaW - 80px`.
  - Visual: moldura `#fbf6ea` com a foto quase quadrada em cima e a legenda embaixo; `transform: rotate(data-tilt)`; sombra na água com `filter: drop-shadow(4px 10px 10px rgba(6,36,58,.45))`.
  - Surgir: `riseIn` em `up()` para cada polaroide (a rotação continua aplicada junto com a escala).
  - Desvios: polaroides visíveis entram em `getAvoid` (com folga 24) e `getAvoidGulls` (folga 10); `window.__galAvoid=getAvoid`.

- [ ] **Step 4: Ver passar** nos 6 tamanhos (`galeria`, `fails`, `idioma`, `barco`, `mergulho` vazios).

- [ ] **Step 5: Commit** — `Galeria: polaroides no mar`

### Task 4: Revezamento ligado e visualizador

**Files:**
- Modify: `index.html` (carregar `js/galeria.js`; criar o rotator; generalizar `openLb`/`show`/`paint` para a galeria)
- Modify: `tests/galeria-check.js` (bloco "troca e visualizador")

**Interfaces:**
- Consumes: `Galeria.createRotator` (Task 2), `paintPola`, `GAL_FOTOS` (Task 3), `openLb(g)`/`show(g,n)`/`paint()` existentes.
- Produces: objeto galeria compatível com o visualizador: `{el, imgs:GAL_FOTOS-like [{src,alt}], title, i, origin:slot}`; `show` desse objeto chama `rotator.set(origin, n)` e, se der certo, `paintPola`.

- [ ] **Step 1: Bloco "troca e visualizador"** (relógio real; o check espera com `wait`):
```js
// rola até a polaroide 1 em repouso; anota a foto; espera 5600 ms → trocou; nenhuma foto repetida entre as 5
// polaroide fora da tela não troca em 6 s
// hover (dispatch mouseenter) na polaroide visível → não troca em 6 s; mouseleave
// focus() → não troca; blur
// clique → #lb.open; contagem "n / 12"; título começa com "Cananéia de perto · "
// seta direita até uma foto mostrada em outra polaroide → origem não muda; até uma livre → origem mostra ela
// Esc → foco volta à polaroide; ela não troca nos próximos 4500 ms
// REDUCED.matches forçado (como em mergulho-check) → nenhuma troca em 6 s
```

- [ ] **Step 2: Ver falhar** (nenhuma troca).

- [ ] **Step 3: Implementar** — `isActive(slot)`: polaroide visível na tela (retângulo cruza a área de `#scr`), `!document.hidden`, `#lb` fechado, sem hover nem foco, `!REDUCED.matches`. `tick()` num `setInterval` de 250 ms (não roda se `REDUCED.matches` estiver ligado na carga, como as galerias das ilhas). Troca com esmaecer: duas `<img>` empilhadas na polaroide, `.on` com `transition:opacity .6s`. Ao fechar o visualizador aberto por uma polaroide: `rotator.hold(origin)`.

- [ ] **Step 4: Ver passar** nos 6 tamanhos; rodar também `tests/golfinhos.test.html` e `tests/galeria.test.html`.

- [ ] **Step 5: Commit** — `Galeria: fotos revezando e visualizador`
