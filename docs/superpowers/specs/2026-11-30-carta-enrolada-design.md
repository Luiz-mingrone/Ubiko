# Carta enrolada no lugar do nome da ilha: desenho

## Intenção
Hoje, quando o card de uma ilha está fechado, o nome dela aparece em branco, solto no mar. O cliente quer trocar isso por uma carta enrolada que mostra o nome. Quando o barco chega, a carta se desenrola com uma animação rápida e vira o card. A carta não deve parecer realista nem de desenho animado: deve ter cara de site profissional, ser fácil de perceber e se abrir rápido.

## Decisões do cliente (pelos modelos em `esbocos/`)
- **Estilo:** a versão 4 (`mapa-pirata-v4.html`). É só papel: sem bastões, sem pontas escuras e sem contorno. Usa as cores e a fonte do site, com linhas finas de profundidade do mar como textura em um canto.
- **Ponta do rolo:** a opção A da versão 5 (`mapa-pirata-v5.html`). As pontas são retas e há uma linha fina de emenda onde a última volta do papel termina.
- **Carta aberta:** as bordas de cima e de baixo ficam retas, sem nada enrolado.
- **Animação:** rápida, cerca de 0,5 s.
- **Celular (opção 1):** um rolo pequeno fica ao lado da marca. Quando o barco chega, o painel de baixo aparece se desenrolando com a mesma animação, e o rolo ao lado da marca some.

## Objetivos
- Com o card fechado, aparece no mar o rolo com o nome da ilha e as coordenadas. Ele substitui o nome em branco de hoje e fica no mesmo lugar.
- Quando o barco chega, o card abre se desenrolando. Quando o barco se afasta, ele se enrola de novo. Os momentos de abrir e fechar continuam os de hoje.
- Por dentro, o card aberto tem:
  - um título com o nome da ilha e as coordenadas;
  - as fotos que passam sozinhas;
  - o texto;
  - as etiquetas;
  - o botão "Quero esse passeio".

## Fora do escopo
- A rota, o barco, as paradas e o momento de abrir e fechar.
- O visualizador de fotos em tela cheia.

## O que seria um fracasso
- Ficar com cara de desenho animado ou de papel gasto.
- O barco passar por cima do rolo ou do card.
- O card parar de ficar centralizado na marca.
- O texto aparecer cortado no meio da animação e ficar assim.
- A página travar durante a rolagem.

## Abordagens
1. **Escolhida: reaproveitar o card atual.** Ele ganha a aparência de papel e a animação de desenrolar. O nome solto vira o rolo fechado. A rota, o posicionamento, as fotos e o teste continuam valendo.
2. **Descartada: criar um componente novo do zero.** Daria o mesmo resultado com mais risco, porque refaz partes que já estão testadas.

## Como fica
- **Movimento (minha decisão, para você conferir):** nos modelos, o rolo descia a partir do topo. No site, o card precisa continuar centralizado na marca. Por isso, o rolo fechado fica na altura da marca, no meio de onde o card vai aparecer. Ao abrir, o papel se desenrola **para cima e para baixo ao mesmo tempo**, a partir do meio, e os dois lados do rolo somem nas bordas. A carta aberta termina com as bordas retas, como você pediu. A vantagem é que o tamanho do card não muda durante a animação, então nada se desalinha.
- **Rolo fechado no computador:**
  - tem a largura do card, que é 40% da tela, e cerca de 50px de altura;
  - mostra o nome à esquerda e as coordenadas à direita;
  - tem as pontas retas e a linha de emenda embaixo.
- **Card aberto:**
  - papel creme com cantos quase retos (4px), no lugar do arredondado de hoje;
  - as linhas de profundidade ficam num canto;
  - fica igual nos dois temas do site.
- **Mudanças no conteúdo:**
  - o número grande "01" sai do card, porque a marca e os pontinhos 01/02/03 já mostram a ordem;
  - o título passa a ser "nome + coordenadas";
  - a seta do botão sai.
- **Coordenadas:** são aproximadas e vão marcadas no HTML para você conferir antes de publicar.
  - Ilha do Cardoso: 25°08′S 47°58′W
  - Ilha do Bom Abrigo: 25°07′S 47°52′W
  - Ilha Comprida: 24°50′S 47°40′W
- **Celular:**
  - o rolo pequeno, com cerca de 34px de altura e só o nome, fica ao lado da marca, do lado de dentro da tela;
  - o painel de baixo abre com a mesma animação a partir do meio;
  - continua valendo a regra de hoje que esconde o nome quando ele chega no topo, perto dos pontinhos.
- **Movimento reduzido:** quem desativa animações no sistema vê o card aparecer sem animação.
- **Golfinhos:** continuam desviando do rolo e do card.

**Como ficou na prática (diferenças em relação ao plano):**
- O card fechado é recortado até virar uma linha no meio, sem a faixa de 50px. O rolo em si é um elemento separado, que encolhe e some enquanto o papel cresce a partir do meio.
- Quando aberto, o recorte fica alguns pixels para fora do card para a sombra não ser cortada.
- Os cards fechados ficam inativos (`inert`): fora do Tab e dos leitores de tela.

## Verificação
- `tests/rota-check.js` precisa continuar passando nos 9 tamanhos de tela, agora também conferindo os rolos:
  - o barco não passa por cima de um rolo visível;
  - há só um card aberto por vez;
  - o card fica inteiro na tela quando aberto.
- Teste das fotos e do visualizador: as fotos só passam com o card aberto, e o visualizador abre e fecha.
- Capturas de tela no computador e no celular, com o card fechado, abrindo e aberto.

## Fica a critério de quem constrói
- Os tons exatos do papel.
- A curva da animação.
- O tamanho do rolo em cada faixa de largura de tela.
