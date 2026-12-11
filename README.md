<div align="center">

# Landing Page Starbucks

Landing page responsiva com o tema Starbucks, desenvolvida com metodologia mobile-first e animações customizadas em CSS e JavaScript, sem frameworks de layout.

![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=flat-square&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=flat-square&logo=css&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=flat-square&logo=javascript&logoColor=black)

[![Ver projeto](https://img.shields.io/badge/Ver_projeto-3642B5?style=for-the-badge&logo=googlechrome&logoColor=white)](https://otavio-2507.github.io/Starbucks/)
[![Código](https://img.shields.io/badge/C%C3%B3digo-000000?style=for-the-badge&logo=github&logoColor=white)](https://github.com/OTAVIO-2507/Starbucks)

<br>

[![Prévia do projeto](src/images/preview.jpg)](https://otavio-2507.github.io/Starbucks/)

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
- Parallax em camadas: grãos, folhas e o copo seguem o mouse conforme a distância da câmera — os de perto andam mais e desfocam
- Grãos e folhas são fotos geradas no Seedream 5.5 sobre fundo azul liso e recortadas uma a uma (14 grãos e 10 folhas, 360 KB no total)
- Copo da hero com inclinação 3D, brilho que corre pelo plástico e sombra projetada no painel verde
- Letreiro "STARBUCKS" no rodapé com chantilly que escorre conforme a rolagem chega ao fim da página
- Clientes, barista e membros do Clube com retratos de pessoas fictícias geradas por IA (Seedream 5.5), recortados em círculo
- Cada bebida pinta a hero com a própria cor (campo, painel, subtítulo e miniatura ativa), com transição suave
- Seção Caramel Macchiato presa na tela: a rolagem derrama a calda no copo (descer derrama, subir devolve), com 97 quadros de um vídeo do Seedance 2.5
- Copo da hero gira ao abrir a página: 97 quadros de um vídeo gerado a partir da própria foto, com o fundo recortado e desenhados num canvas por cima do PNG

## Decisões de projeto

Algumas escolhas que não são óbvias pelo código:

**Um só ouvinte de rolagem, agendado por quadro.** Estado do cabeçalho e link ativo do menu saem do mesmo `onScroll`, protegido por uma trava (`ticking`) que só libera dentro de `requestAnimationFrame` e registrado com `{ passive: true }`. Dois ouvintes separados fariam o dobro de leituras de layout a cada pixel rolado, e sem `passive` o navegador precisa esperar o handler antes de rolar.

**A seção ativa é a última que cruzou 35% da tela.** Não é a que está no topo nem a mais visível: é uma linha imaginária a 35% da altura da viewport, e vale a última seção cujo topo já passou dela. A regra evita o menu piscando entre dois itens quando duas seções dividem a tela.

**A revelação acontece uma vez e o observador se desliga.** Cada elemento com `data-reveal` recebe a classe e sai do `IntersectionObserver` na mesma chamada — quem já apareceu não volta a ser observado, e nada é reescondido ao rolar de volta.

**Profundidade é uma variável, não uma animação por elemento.** O script só publica a posição do mouse e da rolagem (`--px`, `--py`, `--sy`) nas faixas visíveis; cada ornamento declara a própria distância da câmera em `--d` e o CSS faz a conta. Tudo anda pela propriedade `translate`, que soma com o balanço das folhas e grãos em vez de sobrescrevê-lo. A sombra do copo anda só 1/4 do que o copo anda — a diferença entre os dois é o que separa o copo da parede.

**O chantilly é um filtro, não uma imagem.** Faixa e gotas são formas SVG simples; o filtro "goo" (desfoque + limiar de alfa) as funde num líquido só, e a máscara das letras limita o creme ao letreiro. A rolagem só muda a altura das gotas.

**O giro é uma sequência de quadros, não um vídeo.** Um `<video>` com fundo transparente não funciona igual em todos os navegadores e não deixa controlar quadro a quadro. O vídeo de 4 s é tocado em 2,8 s com aceleração senoidal, e entre dois quadros o seguinte entra por cima com a fração que falta — a 60 Hz isso esconde que o vídeo tem 24 quadros por segundo. Os quadros WebP só são baixados depois do `load`, nunca com `prefers-reduced-motion` ou economia de dados, e estão no mesmo sistema de coordenadas do PNG: o primeiro e o último caem exatamente sobre a foto, que é o que aparece com o copo parado. Durante o giro a foto fica escondida — com ela atrás, as partes transparentes do quadro deixariam ver o copo parado por baixo.

**A calda é rolagem, não tempo.** A seção é um trilho de 240vh com o palco em `position: sticky`; a fração rolada dentro do trilho escolhe o quadro. O vídeo começa no copo sem calda (editado no Seedream) e termina na própria foto do produto, então o fim da animação e a foto se encaixam. O canvas é 420px mais alto que a foto, para o fio de caramelo descer do alto da seção em vez de nascer em cima do canudo.

**O conteúdo não depende de JavaScript para existir.** Um bloco `<noscript>` força `[data-reveal] { opacity: 1 }`, e navegadores sem `IntersectionObserver` caem em `revealAll()`. Sem essas duas saídas, a animação de entrada viraria uma página em branco no primeiro cenário em que o script não rodasse.

## Tecnologias

| Tecnologia | Aplicação no projeto |
| --- | --- |
| HTML5 | Estrutura semântica da página |
| CSS3 | Variáveis de design, media queries e animações customizadas |
| JavaScript | Interações da navbar e animações |
| Google Fonts | Poppins (títulos em itálico pesado e texto) e Caveat Brush (subtítulos em pincel) |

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

