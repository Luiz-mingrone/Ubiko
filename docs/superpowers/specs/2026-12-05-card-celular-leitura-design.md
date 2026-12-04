# Card das ilhas no celular: mais fácil de ler (desenho curto)

**Por quê:** no celular, o card da Praia do Pereirinha ficou ruim de ler:
- o texto aparecia cortado em 4 linhas com "Ler mais";
- o nome quebrava em duas linhas ("Praia do / Pereirinha").

**Decidido pelo cliente:**
- Novo texto do Pereirinha: "A Praia do Pereirinha é um dos passeios mais conhecidos de Cananéia e fica a uma curta travessia de barco da cidade. Um dos grandes atrativos do passeio é a possibilidade de avistar os Botos-cinza. Além da extensa faixa de areia e águas geralmente tranquilas o local oferece a oportunidade de conhecer de perto a natureza preservada da Ilha do Cardoso."
- As etiquetas (duração, saída, inclusos) saem **dos 3 cards**.
- O nome não quebra de linha. Para isso, as coordenadas podem diminuir e mudar de lugar, e podem até sair, se ainda faltar espaço.
- O card e o texto podem ficar mais largos.

**Abordagens:**
- **Escolhida:** ajustar só o layout do celular (coordenadas, margens, tamanho da letra). O computador já lia bem.
- **Descartada:** encolher o texto para caber, porque piora a leitura, que é justamente o problema.

**Desenho (celular, até 819px):**
- **Coordenadas:** saem da linha do nome e vão, menores (11px), para o espaço acima do nome, à direita. O nome fica com a largura toda, sem quebrar linha (`nowrap`). O tamanho dele acompanha a largura da tela, até no máximo 28px.
- **Card mais largo:** margem lateral de 16 para 10px e respiro interno de 22 para 18px.
- **Texto:** de 15 para 16px.
- **"Ler mais":** continua existindo só para telas baixas, onde o texto não caiba. Para isso, o card do celular pode ir até logo acima do botão do WhatsApp (antes parava em 72% da tela, o que cortava o texto mesmo num celular comum).
- **Computador estreito (ex.: 900px):** o nome também não quebra; se não houver espaço ao lado dele, as coordenadas descem para a linha de baixo, à direita.

**Também:** o texto novo vai traduzido para o inglês, e as traduções das etiquetas saem de `js/idioma.js`.

**Verificação:** os testes de rota, cartas e idioma precisam passar em 375×812 e nos tamanhos de computador. Mais um teste novo: no celular, o nome de cada ilha cabe numa linha só.
