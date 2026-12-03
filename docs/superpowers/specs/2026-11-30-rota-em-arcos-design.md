# Rota em arcos — desenho curto

## Intenção
A rota atual desce reta junto de cada marca e vira de repente para cruzar a tela. Isso parece duro. O pedido é um movimento contínuo e suave, como o traço que o cliente desenhou: o barco vem do alto, abre um arco largo para fora, passa pela ponta e volta por baixo do card até a próxima ilha.

## Objetivos
- A rota é uma sequência de arcos sem nenhum trecho reto e sem viradas bruscas.
- **Decisão do cliente (opção A):** cada marca fica na ponta do arco, que é o ponto mais externo da curva. Ali a tangente é vertical, então o barco para virado para baixo, em cima da marca, com o card centralizado ao lado.
- O barco nunca passa por cima nem por baixo de um card visível, em nenhum tamanho de tela.
- A responsividade continua valendo do celular (375px) até 2560px.

## Fora do escopo
- Rota calculada por tela (opção 2, descartada).
- Mudar o layout dos cards, as fotos ou o comportamento do painel no celular.

## O que seria um fracasso
- O barco encostar num card.
- O barco não parar exatamente na marca.
- O barco não terminar na areia.
- Rolagem horizontal.
- O arco passar por cima dos pontinhos 01/02/03 da esquerda.

## Abordagens
1. **Rota fixa desenhada à mão (escolhida).** Arcos em curvas de Bézier, dimensionados para a pior tela. São previsíveis e verificados por teste. O custo é que em telas baixas sobra folga.
2. Rota calculada pelo JS a partir da altura real dos cards. Fica justa em cada tela, mas é mais frágil: o rastro precisa ser recalculado e a rota muda quando a janela é redimensionada.

## Como fica
- As marcas continuam em x = 180 (ilhas 01 e 03) e x = 820 (ilha 02). Cada uma é a ponta do seu arco.
- Entre duas marcas, a rota é um arco contínuo, com formato próximo de meia elipse: sai vertical da ponta, cruza o centro em diagonal e chega vertical na ponta seguinte.
- **Espaçamento:** em telas de 2560px o card chega a cerca de 905px de altura, o que dá uns 320 unidades do mapa para cada lado da marca. Para o arco ainda estar colado à marca nessa altura, cada meio arco precisa de uns 750 unidades. Com isso, as paradas passam de 1200 para cerca de 1500 unidades de distância, uns 25% a mais de rolagem entre as ilhas. É mais do que os 15% que eu estimei antes. O número exato sai do teste.
- **Começo e fim:** o barco sai do topo e entra na primeira ponta por um arco. Depois da ilha 03, volta por baixo do card e termina no centro, na areia, como hoje.
- **Constantes:** a altura do mapa, `END_Y`, os `data-y` dos cards e das marcas e o enquadramento do celular (`80 0 840 H`) acompanham o novo comprimento.

**Valores finais (ajustados pelo teste):**
- Espaçamento S = 1200, o mesmo de antes, portanto sem rolagem a mais.
- Marcas em y = 1420, 2620 e 3820.
- Mapa com H = 4810 e END_Y = 4845.
- Todas as curvas com fator de tangente c = 0,7.

Para manter o espaçamento, a folga entre a marca e o card subiu de 60 para 140 unidades (`gap=140*k+24` em `layoutCards`). Sem isso, o barco real (~100 unidades) e o card de 905px exigiriam S ≈ 1900. O cliente aprovou essa mudança em 30/11/2026.

## Verificação
Rodar `tests/rota-check.js` em 375×812, 768×1024, 900×700, 1280×720, 1366×768, 1920×1080 e 2560×1440. Em todos, o resultado esperado é:
- 0 contatos entre barco e card;
- barco na marca em cada parada;
- card inteiro na tela;
- barco termina na areia;
- sem rolagem horizontal.

Além disso, conferir com uma captura de tela que o formato lembra o traço do cliente.

## Fica a critério de quem constrói
Os pontos de controle exatos das curvas e o ajuste fino do espaçamento, desde que o teste passe.
