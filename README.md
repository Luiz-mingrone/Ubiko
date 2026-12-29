# Ubiko

Landing page de passeios de barco pelas ilhas de Cananéia. O barco navega por uma rota no mar enquanto a página rola e, em cada ilha, uma carta enrolada se abre com fotos e o botão de reserva pelo WhatsApp.

## Como abrir

É um site estático, sem etapa de build. Sirva a pasta com qualquer servidor local, por exemplo:

```
python -m http.server 5517
```

e abra `http://localhost:5517/`.

## Cores

- **Cor principal: azul oceano `#154566`.** É a cor da marca: favicon, ícones e onde for preciso uma cor só.
- Paleta completa: azul-marinho `#151E3F`, areia `#F2E1BB`, marrom-escuro `#220C10`, azul oceano `#154566`, laranja `#F58A55` (destaque; substituiu o azul claro).
- Laranja sobre areia tem pouco contraste: dentro dos cards o foco do teclado fica azul oceano.

## Antes de publicar de verdade

- Número de WhatsApp da empresa em `WHATSAPP_NUMERO`, no script de `index.html`.
- Perguntas frequentes: respostas em `index.html` (seção `.faq`) e, em inglês e espanhol, em `js/idioma.js` (`faq.q1`, `faq.a1`…). O mar cresce sozinho para caber mais perguntas.
- Logo, fotos reais das ilhas (`img/ilhas/`), textos dos passeios e dados do rodapé.
- Conferir as coordenadas das ilhas (`data-coord` em cada card).
- Duração e horário de saída de cada passeio: a linha abaixo do subtítulo (`.meta` em cada card) ainda diz "Cerca de 4 h · saída às 9 h (exemplo)". Trocar também em `js/idioma.js` (`c1.meta`, `c2.meta`, `c3.meta`, em inglês e em espanhol).

## Ideias guardadas

- **Água viva no topo** (o rio da foto se mexe devagar): pronta e otimizada em `esbocos/agua-viva.html`, mas ainda não usada no site por escolha do dono. Desenha só o rio, na resolução da foto, a 30 quadros por segundo, e para fora da vista. O esboço tem um botão que mede o desempenho no aparelho.
  - Para usar: levar o canvas e o script para dentro de `.photo`, no `index.html`, e pausar durante o mergulho.
  - Se a foto do topo mudar, reajustar a linha d'água (`TOPO` e o `mix(.548,.590,…)` do desenho) e a proporção da foto (`AR`).

## Pastas

- `js/golfinhos.js`: animação dos golfinhos.
- `img/`: foto do topo e fotos provisórias das ilhas.
- `tests/`: testes que rodam no navegador (rota do barco, carta enrolada, golfinhos).
- `esbocos/`: modelos de estudo da carta enrolada.
- `docs/`: documentos de desenho e planos de cada mudança.
