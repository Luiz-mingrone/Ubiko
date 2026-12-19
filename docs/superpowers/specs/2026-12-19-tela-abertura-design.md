# Tela de abertura (loading) — desenho curto

## Por quê
Ao abrir a página, alguns itens levam alguns segundos para se encaixar no lugar. O site só refaz o layout do mar (cards, título, rota) depois que as fontes do Google chegam (`document.fonts.ready` → `relayout()`), e a foto do Hero pode chegar depois do texto. A pessoa vê as coisas pulando. Objetivo: mascarar esse tempo e encurtá-lo.

## Abordagens consideradas
- **A. Só tela de abertura**: esconde os pulos, mas não encurta a espera.
- **B. Só carregamento com prioridade** (preload da foto, conexão antecipada às fontes): não acrescenta espera, mas não esconde tudo e não dá retorno visual no 4G fraco.
- **C. A + B (escolhida pelo usuário)**: a tela esconde os pulos e o carregamento com prioridade faz ela durar menos.

Estilo escolhido no esboço `esbocos/loading-opcoes.html`: **C · Maré enchendo**. O símbolo da Ubiko (o barco da rota), primeiro só em contorno, vai se enchendo de água creme de baixo para cima, com a superfície da água ondulando.

## O que a pessoa vê
1. A página abre já coberta por uma tela azul-oceano (#154566), na altura e largura da janela, por cima de tudo, inclusive do botão do WhatsApp.
2. Se a espera passar de ~0,3 s, o símbolo aparece no centro (fade curto) e a água começa a encher, num ciclo de ~2,6 s que se repete enquanto espera. Em conexão rápida, a tela some antes do símbolo aparecer, e a pessoa só vê um instante de azul, a mesma cor do mar.
3. Quando a página fica pronta, a tela some com um fade de ~0,4 s e sai da página.

## Regras
- **Pronta** = fontes carregadas **e** foto do Hero carregada (ou com erro) **e** o `relayout()` já rodou com as fontes certas, mais um quadro de folga para o navegador desenhar.
- **Limite**: a tela sai sozinha após 4 s, mesmo que algo ainda não tenha chegado, para ninguém ficar preso.
- Enquanto a tela está no ar, a pessoa não consegue rolar nem clicar na página por baixo. Ao sair, ela é removida e não bloqueia mais nada.
- **Movimento reduzido**: sem água animada. O símbolo aparece cheio e parado.
- **Sem JavaScript**: a tela não aparece.
- **Leitor de tela**: a tela anuncia "Carregando" ("Loading" em inglês) e é removida ao terminar.
- **Carregamento com prioridade**: preload da foto do Hero (`img/hero.webp?v=2`, o mesmo endereço do CSS) e preconnect a `fonts.gstatic.com` (com `crossorigin`), além do preconnect a `fonts.googleapis.com` que já existe.
- O nível do mar, as ondas, o barco e o resto do site não mudam.

## Fica para quem construir
- Tamanho exato do símbolo (~120 px no computador, um pouco menor no celular), a curva do fade e como esperar o "um quadro de folga".
- Como a tela de abertura se integra aos testes de navegador já existentes (os testes atuais começam ~1 s depois de recarregar a página e não podem achar a tela bloqueando cliques).

## Fora do escopo
- Mudar o tamanho da foto, as fontes ou o jeito como o mar refaz o layout.
- Barra de progresso com porcentagem.
