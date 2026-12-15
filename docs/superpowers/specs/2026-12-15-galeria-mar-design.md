# Galeria de fotos no mar — design

## Intenção

Depois das três ilhas, quem rolou a rota inteira ganha um trecho a mais de mar com uma galeria geral de fotos do passeio (paisagens, barco, bichos, pessoas), antes de chegar à praia e ao "Pronto para embarcar?". A galeria tem que parecer **continuação do mar e do passeio**, não uma seção de site à parte: o barco continua navegando por ela e só estaciona na areia depois.

## Objetivos

- Um trecho novo de mar entre o card do Marujá (ilha 3) e a faixa de areia, com a mesma estética: azul, ondas (`#swell`), vinheta que segue o barco, golfinhos.
- A rota do barco continua em curvas por esse trecho e termina na areia, como hoje termina depois do Marujá.
- **4 polaroides** boiando na água num montinho só, entrando com um pop (crescem além do tamanho e assentam em ~0,5 s), (encostando umas nas outras, tamanhos levemente diferentes: 92% a 110%), levemente tortas, com sombra na água. A rota contorna o montinho pela direita. (Mudança pedida depois da primeira versão, que alternava os lados da rota.)
- As polaroides mostram fotos de um **acervo maior** (as placeholders começam com 12) e se revezam: cada uma troca de foto mais ou menos a cada 5 s, com esmaecer suave, em sequência (uma de cada vez, nunca todas juntas). A mesma foto nunca aparece em duas polaroides ao mesmo tempo. A legenda troca junto.
- Tocar numa polaroide abre o **mesmo visualizador em tela cheia das ilhas** (`#lb`), na foto que estava aparecendo, e as setas, o teclado e o arrastar percorrem o acervo inteiro da galeria.

## Fora do escopo

- Fotos reais: entram espaços reservados no estilo dos de `img/ilhas/*.svg`. Trocar pelos arquivos reais depois é só substituir os arquivos e as legendas.
- Mudanças nos cards das ilhas, no Hero ou no bloco "Pronto para embarcar?" (além de descer de posição).

## Anti-objetivos (o que faria isso dar errado mesmo funcionando)

- Parecer um bloco de site colado no mar (grade, mosaico, fundo diferente).
- Fotos piscando todas ao mesmo tempo, ou trocando rápido demais (menos de ~5 s numa mesma polaroide). Trocar enquanto está visível é o objetivo; o que não pode é trocar sob o mouse, com foco do teclado ou com o visualizador aberto.
- Polaroide embaixo do barco ou cortando a linha da rota.
- O barco parar no meio do mar, ou a emenda entre o mar antigo e o trecho novo aparecer.
- Gastar bateria trocando fotos fora da tela.

## Comportamento

**Polaroides**
- Moldura clara (papel, perto de `#fbf6ea`), foto quadrada ou quase, legenda curta escrita embaixo, em PT e EN (`Idioma`).
- Inclinação fixa por polaroide, entre −6° e +6°, variando de uma para outra.
- Sombra suave na água, deslocada para baixo e à direita.
- Surgem como o texto "A rota" (`.sea-intro`): invisíveis perto do pé da tela, aparecendo e chegando ao tamanho original conforme sobem. Com movimento reduzido, só a transparência muda.
- Computador: o montinho fica à esquerda da rota, longe o bastante para não encostar nela.
- Celular: menores, o montinho à esquerda da rota, sem sair da tela. O botão do WhatsApp é fixo e as polaroides rolam por baixo dele como qualquer conteúdo; não somem ao passar (o botão fica por cima e recebe o toque). Na posição de repouso de cada polaroide (quando ela está no ponto de maior destaque da tela) ela não fica sob o botão.

**Revezamento**
- Ritmo por polaroide: cada uma troca a cada ~5 s, com as polaroides defasadas entre si (nunca duas no mesmo instante). Como só 2 ou 3 ficam na tela por vez, o conjunto troca menos que uma vez por segundo, e está certo assim.
- Uma polaroide que acaba de entrar na tela espera os ~5 s inteiros antes da primeira troca.
- Só troca polaroide visível na tela. Para quando: a aba está escondida, o visualizador está aberto, o mouse está sobre aquela polaroide ou ela tem foco do teclado (só ela para), ou "reduzir movimento" está ligado (nenhuma troca automática). No celular não há pausa extra: trocar enquanto a pessoa olha é o pedido.
- A próxima foto de uma polaroide é a próxima do acervo que não está em nenhuma outra polaroide.

**Visualizador**
- Abre na foto atual da polaroide tocada. O título segue o formato das ilhas: nome da galeria (sugestão: "Cananéia de perto" / "Cananéia up close") · legenda. A contagem é "n / 12" sobre o acervo.
- Ao navegar no visualizador, a polaroide de origem passa a mostrar a foto escolhida, como os cards das ilhas fazem (`step` → `show`), desde que essa foto não esteja em outra polaroide. Se estiver, a polaroide de origem fica como estava.
- Foco, Esc, setas e Tab funcionam como hoje.

**Barco e mapa**
- O mapa (`svg#map`, `viewBox 0 0 1000 4810`, e `#boatLayer`) cresce para baixo o necessário para o trecho novo (da ordem de +1500 unidades). Todos os lugares que usam 4810 ou `END_Y` passam a usar o novo tamanho.
- A rota (`#route`, `#wake`, `#wakeGlow`, `#routeDone` e a variante de celular `ROUTE_D_MOBILE`) continua depois do Marujá, sem quina na emenda, em curvas mais curtas que as das ilhas, passando entre as polaroides e terminando na areia como hoje (popa na areia molhada).
- Os golfinhos (`Golfinhos`, `getAvoid`) também evitam as polaroides.
- Não ganham marcador numerado (01/02/03) nem rótulo: a galeria não é uma "parada".
- O card do Marujá fecha antes de a primeira polaroide aparecer (no máximo na metade do caminho entre o Marujá e a primeira polaroide), para nunca dividir a tela com ela.
- Os marcadores 01/02/03 continuam como hoje: somem quando a areia os alcança, que agora acontece depois da galeria.

**Acessibilidade**
- Cada polaroide é um botão com rótulo ("Ver fotos: Cananéia de perto", PT/EN) e alt na imagem atual.
- O revezamento não anuncia nada para leitor de tela (sem `aria-live`).

## Abordagens consideradas

1. **Esticar o mapa do mar que já existe** *(escolhida)*: aumenta o `viewBox`, continua a rota no mesmo desenho e posiciona as polaroides como os cards, pelo mesmo código de geometria (`geom`, `layoutCards`). Ondas, vinheta, golfinhos e barco funcionam sem emenda.
2. **Um segundo mar separado abaixo do primeiro**: descartado, porque o barco teria que pular de um desenho para o outro e a emenda apareceria.
3. **Galeria por cima do mar, fora do mapa**: descartado, porque as fotos não acompanhariam a rota nem desviariam do barco em telas diferentes.

Quanto ao formato da galeria, foram mostrados três esboços (fotos boiando, mosaico na água, faixa que desliza). A pessoa escolheu **fotos boiando**, com 4 a 6 polaroides e revezamento de fotos.

## Decisões minhas (podem ser mudadas)

- 5 polaroides, 12 fotos no acervo, ~5 s por polaroide.
- Nome da galeria: "Cananéia de perto" / "Cananéia up close".
- As polaroides surgem como o texto "A rota".
- Pausa da polaroide sob o mouse ou com foco do teclado; no celular, sem pausa extra.
- Ritmo por polaroide (~5 s cada, defasadas), e não um ritmo global.
- Botão do WhatsApp por cima das polaroides, sem escondê-las.
- Card do Marujá fecha antes da primeira polaroide; marcadores 01/02/03 seguem a regra atual da areia.

## Fica para quem constrói

- Geometria exata do trecho novo (coordenadas das polaroides, curvas da rota, novo tamanho do mapa), desde que respeite as regras acima em 360×640, 375×812, 768×1024, 900×700, 1280×720 e 1440×900.
- Estrutura do código do revezamento (arquivo próprio em `js/` ou dentro de `index.html`).
- Os desenhos placeholder das 12 fotos e as legendas provisórias.
- Ajuste dos testes existentes (`tests/rota-run.js` e checks) ao novo tamanho do mapa, e testes novos para a galeria.
