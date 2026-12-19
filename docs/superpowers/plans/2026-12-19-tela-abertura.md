# Tela de abertura — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Cobrir a página com uma tela azul-oceano (símbolo da Ubiko enchendo de água) até as fontes, a foto do Hero e o layout do mar estarem prontos, e buscar foto e fontes com prioridade.

**Architecture:** A marcação `#abertura` é o primeiro filho do `<body>` e o CSS fica no `<style>` do `<head>`, para cobrir a página desde o primeiro quadro. A lógica de fechamento fica no script principal de `index.html`, junto de `relayout()`: espera `document.fonts.ready` (e roda `relayout()`), a foto do Hero e dois quadros. Um limite de 4 s, contado do início da navegação, fecha de qualquer jeito. O teste abre a página num iframe do mesmo site para observar a tela desde o começo.

**Tech Stack:** HTML/CSS/JS estático, sem dependências. Testes de navegador injetados via `tests/rota-run.js`.

**Spec:** `docs/superpowers/specs/2026-12-19-tela-abertura-design.md` (estilo de referência: `esbocos/loading-opcoes.html`, opção C)

## Global Constraints

- Fundo da tela: `#154566` (ocean), símbolo e água em creme `#F2E1BB`.
- O símbolo só aparece se a espera passar de ~0,3 s (atraso de animação de 0,3 s). A água enche num ciclo de ~2,6 s que se repete.
- Fade de saída ~0,4 s. Depois disso a tela é removida do DOM.
- Pronta = fontes carregadas **e** foto do Hero carregada ou com erro **e** `relayout()` rodou depois das fontes, + um quadro de folga.
- Limite: 4 s (`ABERTURA_MAX=4000`), contados de `performance.now()` = 0.
- Cobre tudo, inclusive o botão do WhatsApp (`.fab`). Bloqueia clique e rolagem por baixo enquanto está no ar.
- Movimento reduzido: sem água animada, símbolo cheio e parado.
- Sem JavaScript: a tela não aparece (`<noscript>` esconde).
- Leitor de tela: `role="status"`, rótulo "Carregando" / "Loading".
- Preload da foto: `<link rel="preload" as="image" href="img/hero.webp?v=2">` (mesmo endereço do CSS). Preconnect: `https://fonts.gstatic.com` com `crossorigin`, além do preconnect a `fonts.googleapis.com` que já existe.
- O resto do site não muda. Os testes atuais (rota-run nos 6 tamanhos: 360×640, 375×812, 768×1024, 900×700, 1280×720 `?lang=en`, 1440×900) continuam passando.

## Review Focus

1. Rede lenta ou foto que nunca chega: a tela sai aos 4 s e a página continua usável (verificado só lendo o código: o teste não consegue segurar a rede).
2. Fontes do Google bloqueadas ou offline: `document.fonts.ready` ainda resolve (com as fontes de reserva) e a tela sai, sem esperar o limite.
3. `prefers-reduced-motion: reduce`: símbolo cheio e parado, sem ciclo de água. O iframe do teste não emula essa preferência.
4. Foto do Hero com erro (404): conta como "pronta" pela regra, e a tela não fica presa.
5. Voltar para a página pelo botão Voltar (cache de navegação): a tela não reaparece por cima de uma página já pronta, e nada fica bloqueando cliques.

---

### Task 1: Tela de abertura + carregamento com prioridade

**Files:**
- Modify: `index.html` (head: preload/preconnect e CSS; body: marcação; script principal: fechamento)
- Modify: `js/idioma.js` (chave EN `abertura`)
- Create: `tests/abertura-check.js`
- Modify: `tests/rota-run.js` (roda o teste novo e inclui o resultado em `__rotaSummary` como `abertura`)

**Interfaces:**
- Produces (no `window` da página):
  - `const ABERTURA_MAX=4000`
  - `window.__aberturaFechou = {ms:number, motivo:'pronta'|'limite', fontes:string, foto:boolean}`, gravado uma única vez no momento em que o fade começa (`fontes` = `document.fonts.status`, `foto` = a foto carregou sem erro).
  - Marcação: `<div id="abertura" role="status" aria-label="Carregando" data-i18n-attr="aria-label:abertura">` contendo o SVG do símbolo (contorno + água recortada pelo símbolo, como na opção C do esboço). Classe `.sai` dispara o fade.
- Consumes: `relayout()`, `document.fonts.ready` e `Idioma` (`data-i18n-attr`), já existentes.

- [ ] **Step 1: Write the failing test `tests/abertura-check.js`**

Resultado em `window.__abertura={pass,fails}`. O teste abre `'/?abertura='+Date.now()` (com `&lang=en` na segunda rodada) num iframe do tamanho da janela, posicionado fora da tela (`left:-10000px`), e remove o iframe no fim. Asserções:

```js
// assim que o documento do iframe existir (readyState !== 'loading'):
const a=doc.getElementById('abertura');
if(!a) fails.push('abertura missing');
// cobre a janela inteira e fica acima do botão do WhatsApp
r=a.getBoundingClientRect(); if(r.left>0||r.top>0||r.right<W.innerWidth||r.bottom<W.innerHeight) fails.push('abertura does not cover the viewport');
if(+cs(a).zIndex <= +cs(doc.querySelector('.fab')).zIndex) fails.push('abertura below the fab');
if(cs(a).backgroundColor!=='rgb(21, 69, 102)') fails.push('abertura bg '+cs(a).backgroundColor);
if(a.getAttribute('role')!=='status') fails.push('abertura role');
if(a.getAttribute('aria-label')!==(en?'Loading':'Carregando')) fails.push('abertura label '+a.getAttribute('aria-label'));
// o símbolo só surge depois de ~0,3 s
const sim=a.querySelector('svg'); if(parseFloat(cs(sim).animationDelay)<0.3) fails.push('symbol shows without delay');
// sai do DOM até ABERTURA_MAX + 1500 ms
// (espera em passos de 50 ms; ao sumir, guarda o topo do h1 do Hero e o top inline de .sea-intro)
if(stillThere) fails.push('abertura never removed');
const f=W.__aberturaFechou;
if(!f) fails.push('__aberturaFechou missing');
else {
  if(f.ms>W.ABERTURA_MAX+100) fails.push('closed late '+Math.round(f.ms));
  if(f.motivo==='pronta'&&(f.fontes!=='loaded'||!f.foto)) fails.push('closed as ready before fonts/photo');
}
// nada pula depois que a tela sai: 1 s depois, h1 do Hero e .sea-intro no mesmo lugar (±1 px)
if(Math.abs(h1Top1s-h1Top0)>1||Math.abs(introTop1s-introTop0)>1) fails.push('layout moved after reveal');
// carregamento com prioridade e <noscript>
if(!doc.querySelector('link[rel=preload][as=image][href="img/hero.webp?v=2"]')) fails.push('hero preload missing');
if(!doc.querySelector('link[rel=preconnect][href="https://fonts.gstatic.com"][crossorigin]')) fails.push('gstatic preconnect missing');
if(!/<noscript>[^]*#abertura[^]*<\/noscript>/.test(htmlText)) fails.push('noscript rule missing');   // htmlText = fetch('/index.html').text()
```

`W.ABERTURA_MAX` vem do script da página. Se for `const`, ele não fica em `window`; nesse caso, leia `W.eval('ABERTURA_MAX')`. Em `tests/rota-run.js`, rode `abertura-check.js` antes de `rota-check.js`, entre `pass` e o resumo como `abertura`.

- [ ] **Step 2: Run test to verify it fails**

Run (aba do preview, 1440×900): injetar `tests/rota-run.js` e ler `window.__rotaSummary`.
Expected: `pass:false`, `abertura:["abertura missing", …]`.

- [ ] **Step 3: Implement in `index.html` and `js/idioma.js`**

- Head: os dois `<link>` da Global Constraints, CSS de `#abertura` e `<noscript><style>#abertura{display:none}</style></noscript>`.
- CSS: `position:fixed; inset:0`, z-index acima de tudo (1000), fundo `#154566`, símbolo centralizado (~120 px; ~96 px abaixo de 820 px de largura). O símbolo entra com fade de 0,3 s de atraso, e a água enche em loop de 2,6 s. `.sai`: `opacity:0`, transição de 0,4 s, `pointer-events:none`. Em `prefers-reduced-motion: reduce`, a água fica parada e cheia.
- Body: `#abertura` como primeiro filho, com o SVG da opção C. Monte o recorte com `<path transform=…>` direto dentro do `<clipPath>`: grupos `<g>` dentro de clipPath são ignorados.
- Script principal, logo depois de `document.fonts&&document.fonts.ready.then(relayout);`: `ABERTURA_MAX`, uma promessa da foto (`new Image()` com o mesmo endereço, resolve em load/error), e `Promise.all([fontes→relayout, foto])` → dois `requestAnimationFrame` → `fecharAbertura('pronta')`. Mais `setTimeout(()=>fecharAbertura('limite'), Math.max(0, ABERTURA_MAX-performance.now()))`.
- `fecharAbertura(motivo)` só age uma vez. Ela grava `__aberturaFechou`, põe `.sai` e remove o elemento no `transitionend`, com reserva de 600 ms.
- `js/idioma.js`: `'abertura':'Loading'` na tabela EN (em PT vale o atributo do HTML).

- [ ] **Step 4: Run tests to verify they pass**

Run: rota-run nos 6 tamanhos (360×640, 375×812, 768×1024, 900×700, 1280×720 `?lang=en` e depois `Idioma.set('pt')`, 1440×900). Para cada tamanho, recarregue a página e espere ~1 s antes de injetar.
Expected: `pass:true` em todos. Uma falha isolada já conhecida (voo do fab, pop da galeria ou carta) só vale se passar ao rodar de novo.

- [ ] **Step 5: Commit**

```bash
git add index.html js/idioma.js tests/abertura-check.js tests/rota-run.js
git commit -m "Tela de abertura: maré enchendo o símbolo enquanto a página se arruma"
```
