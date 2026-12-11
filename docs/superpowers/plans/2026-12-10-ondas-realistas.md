# Ondas realistas Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Trocar a borda do mar por uma ondulação de baía realista: ondas de Gerstner andando para a direita, em camadas, com degradê, fio de luz e espuma em fios — mantendo tudo que já depende da onda.

**Architecture:** Só a faixa `svg.sea-edge` e o bloco "borda do mar" do `index.html` mudam. O SVG passa a usar pixels reais (viewBox = largura × altura da faixa, sem esticar). A matemática vem do esboço aprovado `esbocos/ondas.html` (opção 1). `edgeLift`, `edgeCrest` e o relógio congelado continuam, com `edgeCrest` agora em pixels.

**Tech Stack:** HTML/SVG/JS puros, sem dependências. Testes no navegador (`tests/rota-run.js`, que carrega `tests/mergulho-check.js`).

**Spec:** `docs/superpowers/specs/2026-12-10-ondas-realistas-design.md`

## Global Constraints

- Ondas de Gerstner andando para a direita: comprimentos 560 / 260 / 110 px, velocidades 34 / 23 / 15 px/s, inclinações .42 / .30 / .18 (soma < 1).
- Alturas 20 / 9 / 4 px numa faixa de 150 px, proporcionais à altura real da faixa (`--edge`, 80–170 px).
- Camadas: fundo (base 42%, altura ×.75, velocidade ×.55, fase 2.3), meio (52%, ×.85, ×.75, fase 1.1), frente (62%, ×1, ×1, fase 0).
- Cores: fundo #9cc6d8 a 28%, meio #2a6d93 a 75%, frente em degradê #4d93b8 (92%) → #1f5d86 → #154566; fio de luz branco a 35%, 1,2 px; espuma branca em fios (até 12 trechos) onde a crista passa de 40% da força máxima. Sem tracejado.
- Agitação ao subir: k de 1 a 1,8 multiplica as alturas; a inclinação cresce junto mas a soma fica ≤ .95.
- Sem filtros; só atributos de path mudam por quadro. Movimento reduzido: onda parada.
- Mantém: troca do botão verde pela crista, relógio congelado na rolagem, só redesenha na rolagem quando k muda.

## Review Focus

1. Celular girado / janela redimensionada: o viewBox tem de acompanhar a nova largura, senão as cristas ficam esticadas — teste "viewBox follows width" na Task 1.
2. No pico da agitação (k = 1,8) a crista não pode dar laço (x voltando para trás) — teste "no loops at max agitation".
3. A emenda de baixo da faixa não pode mostrar uma linha reta clara (a frente desce além da faixa) — teste "front covers the seam".
4. A troca do botão verde continua acontecendo antes da crista tocar o botão, agora com `edgeCrest` em px — teste existente "wave crest swallows the button" continua verde.
5. Peso no celular: no máximo 12 trechos de espuma por quadro, nenhum filtro — teste "foam bounded".

---

### Task 1: Ondulação de baía na borda do mar

**Files:**
- Modify: `index.html:493-499` (markup da faixa), bloco "borda do mar" (~linhas 832–895), `up()` (~linha 980, cálculo de `edgeGap`)
- Test: `tests/mergulho-check.js` (bloco "onda")

**Interfaces:**
- Produces: `edgeCrest(x0:number, x1:number) -> number` — x0/x1 em px a partir da borda esquerda da faixa; retorna o y mais alto (px a partir do topo da faixa) da linha da frente nesse trecho.
- Mantém: `edgeLift(p:number)` (0..1), `REDUCED` (MediaQueryList global), ids `edgeBack`, `edgeMid`, `edgeFront`, `edgeLine`; `edgeFoam` vira um `<g>` com os fios.

- [ ] **Step 1: Escrever os testes que falham** (no bloco "onda" de `tests/mergulho-check.js`, substituindo a checagem da cor da espuma tracejada)

```js
const svgE=document.querySelector('svg.sea-edge'), vb=()=>svgE.viewBox.baseVal;
const linePts=()=>el.edgeLine.getAttribute('d').slice(1).split(' L').map(s=>s.split(',').map(Number));
// pixels reais: viewBox = tamanho da faixa
if(Math.abs(vb().width-svgE.clientWidth)>1 || Math.abs(vb().height-svgE.clientHeight)>1) fails.push('viewBox not in px');
// espuma: grupo de fios, sem tracejado, no máximo 12
if(el.edgeFoam.tagName!=='g') fails.push('foam is not a group of strands');
if(svgE.querySelector('[stroke-dasharray]')) fails.push('dashed foam still there');
if(el.edgeFoam.children.length>12) fails.push('foam bounded: '+el.edgeFoam.children.length);
if(!/^url\(/.test(cs(el.edgeFront).fill)) fails.push('front has no gradient');
// anda para a direita: o perfil 250 ms depois está deslocado para a direita (2 a 20 px)
//   (correlação do y de edgeLine em x uniforme; melhor deslocamento entre -30 e +30 px)
// crista pontuda: a largura onde a linha fica acima do meio (min+max)/2 é < 45% da largura total
//   (soma dos dx dos segmentos com o meio acima; Gerstner comprime as cristas)
// no pico (go(S*.38)): x dos pontos de edgeLine nunca diminui  -> 'no loops at max agitation'
// emenda: o path de edgeFront desce até y >= altura da faixa + 4      -> 'front covers the seam'
// redimensionar: svgE.style.width='70%'; dispatchEvent(new Event('resize')); viewBox acompanha -> 'viewBox follows width'; depois limpar
```

Os comentários acima são asserções a escrever com esses nomes e limites exatos. Mantêm-se: altura da faixa, "livelier while rising", "redrawn after covered", "reduced (live)", "crest swallows the button".

- [ ] **Step 2: Rodar e ver falhar**

Run: injetar `tests/mergulho-check.js` em `http://localhost:5518/?v=o0` (1440×900) e ler `window.__mergulho`.
Expected: FAIL com "viewBox not in px", "foam is not a group of strands", "dashed foam still there", "front has no gradient", e as de direção/forma.

- [ ] **Step 3: Implementar**

- Markup: `viewBox` sem valor fixo (definido no JS), `preserveAspectRatio="none"` sai; `<defs>` com o degradê da frente em `userSpaceOnUse` (y1 = 23% da altura, y2 = altura); `edgeLine` com stroke branco .35 e 1,2 px; `edgeFoam` vira `<g fill="none" stroke="#fff" stroke-linecap="round">` com 12 paths criados uma vez.
- `size()`: lê `clientWidth/clientHeight` da faixa, ajusta viewBox e o y2 do degradê; chamada no início, no `resize` e em `relayout()`. `draw()` não lê layout.
- `surface(t, layer, step)`: Gerstner como no esboço (`x -= (s/k)·sin θ`, `y = base − A·cos θ`, força da crista `Σ s·cos θ / .9`), alturas × `H/150` × k, inclinações × min(k, .95/.9).
- Desenho: fundo, meio e frente preenchidos até `H+4` (a frente até `H+60`), linha de luz pela frente, espuma em fios como no esboço (fio principal +1,6 px e fio secundário −6/+6 px, opacidade e espessura pela força).
- `edgeCrest` em px; em `up()`: `edgeGap = er.top + edgeCrest(hbr.left-er.left, hbr.right-er.left) - hbr.bottom`.

- [ ] **Step 4: Rodar e ver passar**

Run: `tests/rota-run.js` em 1440×900, 375×812, 360×640, 768×1024, 900×700 e 1280×720 com `?lang=en`.
Expected: `pass:true` em todos, `mergulho:[]`, `fab:[]`. Medir quadros por segundo rolando: ≥ 50 em 1440×900 e 375×812. Capturas a 0 / 30 / 60% da passagem no celular e no desktop.

- [ ] **Step 5: Commit e push**

```bash
git add index.html tests/mergulho-check.js
git commit -m "Ondas de verdade: ondulação de baía andando para a direita"
git push origin main
```
