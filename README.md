# Ubiko

Landing page de passeios de barco pelas ilhas de Cananéia. O barco navega por uma rota no mar enquanto a página rola e, em cada ilha, uma carta enrolada se abre com fotos e o botão de reserva pelo WhatsApp.

## Como abrir

É um site estático, sem etapa de build. Sirva a pasta com qualquer servidor local, por exemplo:

```
python -m http.server 5517
```

e abra `http://localhost:5517/`.

## Cores

- **Cor principal: azul cobalto `#1D4E9E` (o mar).** É a cor da marca: favicon, ícones e onde for preciso uma cor só.
- Paleta completa: azul cobalto `#1D4E9E`, areia `#E9D3A8`, claro `#FBF7EF`, azul-noite `#13213D`, telha `#BA4C1B`, telha clara `#F0905F`.
- Telha sobre areia tem pouco contraste para texto pequeno; nos cards os links ficam em azul cobalto.

## Antes de publicar de verdade

- Número de WhatsApp da empresa em `WHATSAPP_NUMERO`, no script de `index.html`.
- Logo, fotos reais das ilhas (`img/ilhas/`), textos dos passeios e dados do rodapé.
- Conferir as coordenadas das ilhas (`data-coord` em cada card).
- Duração e horário de saída de cada passeio: a linha abaixo do subtítulo (`.meta` em cada card) ainda diz "Cerca de 4 h · saída às 9 h (exemplo)". Trocar também em `js/idioma.js` (`c1.meta`, `c2.meta`, `c3.meta`).

## Pastas

- `js/golfinhos.js`: animação dos golfinhos.
- `img/`: foto do topo e fotos provisórias das ilhas.
- `tests/`: testes que rodam no navegador (rota do barco, carta enrolada, golfinhos).
- `esbocos/`: modelos de estudo da carta enrolada.
- `docs/`: documentos de desenho e planos de cada mudança.
