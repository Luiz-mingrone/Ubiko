# Barco que troca de cor ao clicar (desenho curto)

**Por quê:** uma surpresa escondida para quem clicar no barco. Não é um recurso anunciado.

**Decidido pelo cliente:**
- Cada clique (ou toque) no barco passa para a próxima cor do ciclo:
  branco `#FFFFFF` → areia `#F2E1BB` → laranja `#F58A55` → amarelo `#FFD166` → azul claro `#55DDE0` → volta ao branco.
- Sem dica nenhuma: sem texto, sem animação chamando o clique e sem cursor de "mãozinha" sobre o barco.
- A troca de cor é instantânea (sem transição).
- Cada visita começa no branco (a cor escolhida não é guardada).
- O barco ganha uma sombra escura suave, em todas as cores, para o tom areia continuar visível quando ele para na faixa de areia no fim da rota.

**Abordagens:**
- **Escolhida:** uma área de toque invisível só em volta do barco, um pouco maior que ele, dentro da camada do barco (`#boatLayer`). O resto da camada continua sem receber clique, então a rolagem no celular não muda.
- **Descartada:** deixar a camada inteira do barco clicável. Ela cobre o mapa todo e travaria a rolagem e os toques no celular.

**Como funciona hoje:** o barco é o logo Ubiko (`#boatShape`), com uma cor só (`fill="#ffffff"` no grupo), desenhado em `<g id="boat">` dentro de `#boatLayer`, que tem `pointer-events:none`. O `up()` move o barco com `transform`.

**Desenho:**
- A cor do barco vem de uma variável CSS no `#boat` (o grupo do logo passa a usar `fill="var(--boat, #fff)"` ou equivalente).
- Um círculo transparente dentro de `#boat` (acompanha o barco), com `pointer-events:all`, e raio um pouco maior que o logo. O clique nele avança o ciclo.
- Sombra: `drop-shadow` escuro e suave no barco.
- O barco continua `aria-hidden` (é enfeite; não entra no Tab).

**Verificação:** clicar 5 vezes passa pelas 5 cores e volta ao branco; rolar com o dedo por cima do barco continua rolando a página no celular; os testes de rota, cartas e idioma continuam passando.
