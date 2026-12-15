# Texto sobre a empresa no começo do mar

## Para quê
Antes de escolher o destino, o visitante precisa entender que a Ubiko é uma empresa de **transporte turístico** de barco. O mar ganha duas partes: primeiro um texto curto sobre a empresa, depois as ilhas, que continuam como estão.

## O que muda
- **Texto sobre a empresa** no começo do mar, no espaço hoje vazio entre o topo do mar e a ilha 01. No computador fica do lado direito, porque ali a rota desce para a esquerda.
- **Título "Escolha um de nossos destinos"** sai do topo do mar e vai para logo antes da ilha 01 (Pereirinha). O texto é o mesmo de hoje (decisão do usuário).
- O texto e o título **surgem de dentro do mar** do mesmo jeito que o título surge hoje: invisíveis embaixo, crescendo de 60% até o tamanho certo conforme sobem na tela.

## Texto provisório
É genérico até a empresa passar as informações. Não afirma horários, capacidade nem licenças.

- PT, título: **Transporte turístico em Cananéia**
- PT, texto: A Ubiko leva você de barco até as ilhas e praias da região. Escolha o destino, combine a data pelo WhatsApp e a gente cuida da travessia.
- EN, título: **Boat transfers in Cananéia**
- EN, texto: Ubiko takes you by boat to the islands and beaches of the region. Pick a destination, set the date on WhatsApp and we take care of the crossing.

## Regras
- Nem o texto nem o título ficam sobre a rota, o barco, as gaivotas ou os golfinhos. Os golfinhos desviam deles, como já fazem com o título.
- O título nunca divide a tela com o card aberto da Pereirinha. Ele vem antes, e o card abre depois.
- Os dois funcionam nos 6 tamanhos de tela testados (360×640, 375×812, 768×1024, 900×700, 1280×720 em inglês e 1440×900), sem sair da tela nem ficar sob o botão do WhatsApp quando parados.
- Com "reduzir movimento" ligado, aparecem sem crescer.

## Abordagens consideradas
- **A, escolhida:** usar o mar vazio que já existe antes da ilha 01. Não mexe no mapa nem na rota, e a rolagem até a primeira ilha continua igual.
- **B:** um trecho novo de mar calmo antes de o barco sair. Dá mais destaque ao texto, mas toda a rota desce e a rolagem fica mais longa.
- **C:** um bloco fora da água entre o topo e o mar. Quebra a ideia de tudo acontecer no mar.

## Decisões deixadas para quem constrói
- **No celular** a tela é estreita demais para dividir com a rota. O texto pode ocupar a largura toda no lugar onde o título está hoje, acima da saída do barco. Se não couber, o barco pode sair um pouco mais abaixo, ajustando só o começo da rota no celular.
- Tamanho da letra do texto: o mesmo do texto dos cards; o título da empresa fica menor que "Escolha um de nossos destinos".
