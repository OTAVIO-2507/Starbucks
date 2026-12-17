<div align="center">

# Landing Page Starbucks

Landing page responsiva com o tema Starbucks, desenvolvida com metodologia mobile-first e animações customizadas em CSS e JavaScript, sem frameworks de layout.

![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=flat-square&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=flat-square&logo=css&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=flat-square&logo=javascript&logoColor=black)

[![Ver projeto](https://img.shields.io/badge/Ver_projeto-3642B5?style=for-the-badge&logo=googlechrome&logoColor=white)](https://otavio-2507.github.io/Starbucks/)
[![Código](https://img.shields.io/badge/C%C3%B3digo-000000?style=for-the-badge&logo=github&logoColor=white)](https://github.com/OTAVIO-2507/Starbucks)

<br>

[![Prévia do projeto](src/images/capa-readme-matcha.jpg)](https://otavio-2507.github.io/Starbucks/)

</div>

## Visão geral

O projeto reproduz uma página promocional no estilo da marca Starbucks, construída primeiro para telas pequenas e progressivamente adaptada para desktop. A organização do CSS separa variáveis de design (cores, tipografia), navegação e estilos gerais em arquivos próprios, e as animações de entrada e interação foram escritas manualmente, sem bibliotecas.

## Funcionalidades

- Layout mobile-first com adaptação progressiva para telas maiores
- Navbar responsiva com menu para dispositivos móveis
- Vitrine de produtos com imagens da linha da marca
- Seção institucional com fundo e composição próprios
- Animações suaves de entrada e interação em CSS e JavaScript
- Design tokens centralizados em `variables.css`
- Página parada: o único movimento contínuo são os grãos e as folhas da hero, que seguem o mouse enquanto ele passa por cima dela, conforme a distância da câmera — os de perto andam mais e desfocam
- Grãos e folhas são fotos geradas no Seedream 5.5 sobre fundo azul liso e recortadas uma a uma (14 grãos e 10 folhas, 360 KB no total)
- Copo da hero parado, com sombra projetada no painel colorido. As fotos dos produtos passaram por uma correção de tom (meios-tons mais densos, brancos sem estourar, um pouco mais de cor), porque saíram claras e leitosas demais
- Letreiro "STARBUCKS" no rodapé com chantilly: com a rolagem até o fim da página, a cobertura desce pelo topo das letras e as gotas escorrem da esquerda para a direita
- Clientes, barista e membros do Clube com retratos de pessoas fictícias geradas por IA (Seedream 5.5), recortados em círculo
- Cada bebida pinta a hero com a própria cor (campo, painel, subtítulo e miniatura ativa), com transição suave
- Seção Caramel Macchiato presa na tela: a rolagem derrama a calda no copo (descer derrama, subir devolve), com 97 quadros de um vídeo do Seedance 2.5 em 1080p, a partir de uma foto 3K do Seedream 5.5. O copo fica sobre a mesma composição do destaque da Loja (disco claro com anel tracejado, disco de cor com traços curvos, folhas e grão), e o caramelo sobe dentro do disco de cor, e as etapas (espresso, leite e baunilha, calda) acendem uma por vez numa trilha numerada igual à da origem
- No celular, padrões de apps de café (Starbucks, Blank Street, Zomato, Glovo, pesquisados no Mobbin): filtros do menu numa linha que desliza, bebidas num carrossel com o próximo card aparecendo pela metade e barra de progresso, barra fixa "Peça agora" que aparece depois da hero e some no rodapé, troca de bebida na hero deslizando o dedo sobre o copo, títulos à esquerda e nenhuma folha decorativa por cima do texto

## Decisões de projeto

Algumas escolhas que não são óbvias pelo código:

**Um só ouvinte de rolagem, agendado por quadro.** Estado do cabeçalho e link ativo do menu saem do mesmo `onScroll`, protegido por uma trava (`ticking`) que só libera dentro de `requestAnimationFrame` e registrado com `{ passive: true }`. Dois ouvintes separados fariam o dobro de leituras de layout a cada pixel rolado, e sem `passive` o navegador precisa esperar o handler antes de rolar.

**A seção ativa é a última que cruzou 35% da tela.** Não é a que está no topo nem a mais visível: é uma linha imaginária a 35% da altura da viewport, e vale a última seção cujo topo já passou dela. A regra evita o menu piscando entre dois itens quando duas seções dividem a tela.

**A revelação acontece uma vez e o observador se desliga.** Cada elemento com `data-reveal` recebe a classe e sai do `IntersectionObserver` na mesma chamada — quem já apareceu não volta a ser observado, e nada é reescondido ao rolar de volta.

**Profundidade é uma variável, não uma animação por elemento.** O script só publica a posição do mouse dentro da hero (`--px`, `--py`), e só enquanto ele está sobre ela; cada grão e folha declara a própria distância da câmera em `--d` e o CSS faz a conta. O movimento usa a propriedade `translate`, que soma com a rotação de cada ornamento em vez de sobrescrevê-la. Ao sair da hero, tudo volta devagar para o lugar. O resto da página não tem movimento contínuo: o copo, os ornamentos das outras seções e os anéis da origem ficam parados.

**O chantilly é um filtro, não uma imagem.** Faixa e gotas são formas SVG simples; o filtro "goo" (desfoque + limiar de alfa) as funde num líquido só, e a máscara das letras limita o creme ao letreiro. A palavra fica no tamanho natural da fonte (o script só escolhe o tamanho para ela ocupar a largura), e as gotas não são sorteadas: o script desenha a palavra numa tela invisível e procura as hastes verticais onde uma gota cabe inteira, para ela escorrer pela face da letra e nunca cair no vão entre duas. A rolagem conduz a cobertura e depois as gotas.

**A calda é rolagem, não tempo.** Um `<video>` com fundo transparente não funciona igual em todos os navegadores e não deixa controlar quadro a quadro, então a calda é uma sequência de quadros WebP desenhada num canvas. A seção é um trilho de 300vh com o palco em `position: sticky`; a fração rolada dentro do trilho escolhe o quadro, sempre o mais próximo (misturar dois quadros mostraria dois fios de caramelo). O vídeo começa no copo sem calda (editado no Seedream) e termina na foto do produto. Só o topo do copo muda, então cada quadro guarda só o topo (800 x 880) com a borda de baixo esfumada, e o corpo é uma imagem fixa por baixo: 97 quadros em 2,4 MB com o copo três vezes maior que na versão anterior. As bordas do recorte passam por um "desfranjamento": a máscara afina 1 px e a faixa da borda recebe a cor do interior vizinho, para o reflexo azulado do fundo do vídeo não virar um contorno claro em volta do copo. Os quadros carregam em ordem de prioridade: o corpo e o primeiro quadro (o copo sem calda) chegam primeiro e já liberam a cena; depois o último e o resto do mais espaçado para o mais fino, e até lá a rolagem usa o quadro mais próximo já carregado. O download começa assim que a página termina de carregar, e com a animação ligada a foto com calda nunca aparece antes da hora, mesmo descendo rápido até a seção.

**O conteúdo não depende de JavaScript para existir.** Um bloco `<noscript>` força `[data-reveal] { opacity: 1 }`, e navegadores sem `IntersectionObserver` caem em `revealAll()`. Sem essas duas saídas, a animação de entrada viraria uma página em branco no primeiro cenário em que o script não rodasse.

## Tecnologias

| Tecnologia | Aplicação no projeto |
| --- | --- |
| HTML5 | Estrutura semântica da página |
| CSS3 | Variáveis de design, media queries e animações customizadas |
| JavaScript | Interações da navbar e animações |
| Google Fonts | Nunito Sans em tudo: substituta livre da SoDo Sans, a fonte exclusiva que a Starbucks usa em quase todo o site. Hierarquia por peso e tamanho, títulos em 800 com só a primeira letra maiúscula |

## Como executar

```bash
git clone https://github.com/OTAVIO-2507/Starbucks.git
cd Starbucks
```

Abra o arquivo `index.html` no navegador. As dependências são carregadas via CDN.

## Estrutura do projeto

```
Starbucks/
├── index.html              Página única
└── src/
    ├── css/
    │   ├── variables.css   Tokens de design (cores, tipografia)
    │   ├── navbar.css      Estilos da navegação
    │   └── styles.css      Estilos gerais e seções
    ├── images/             Produtos, logos e fundos
    └── javascript/         Interações
```

## Referências

Projeto desenvolvido como estudo a partir do tutorial de Larissa Kich: [Landing Page com HTML, CSS e JavaScript — Mobile First (YouTube)](https://www.youtube.com/watch?v=ik-njdH5Q5c).

