# Ubiko

Landing page de passeios de barco pelas ilhas de Cananéia. O barco navega por uma rota no mar enquanto a página rola e, em cada ilha, uma carta enrolada se abre com fotos e o botão de reserva pelo WhatsApp.

## Como abrir

É um site estático, sem etapa de build. Sirva a pasta com qualquer servidor local, por exemplo:

```
python -m http.server 5517
```

e abra `http://localhost:5517/`.

## Antes de publicar de verdade

- Número de WhatsApp da empresa em `WHATSAPP_NUMERO`, no script de `index.html`.
- Logo, fotos reais das ilhas (`img/ilhas/`), textos dos passeios e dados do rodapé.
- Conferir as coordenadas das ilhas (`data-coord` em cada card).

## Pastas

- `js/golfinhos.js`: animação dos golfinhos.
- `img/`: foto do topo e fotos provisórias das ilhas.
- `tests/`: testes que rodam no navegador (rota do barco, carta enrolada, golfinhos).
- `esbocos/`: modelos de estudo da carta enrolada.
- `docs/`: documentos de desenho e planos de cada mudança.
