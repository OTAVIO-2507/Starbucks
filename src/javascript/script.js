document.addEventListener('DOMContentLoaded', function () {

    /* =============================================================
       MENU MOBILE
       ============================================================= */
    const header = document.getElementById('header');
    const mobileBtn = document.querySelector('.btn-mobile');
    const navLinks = document.getElementById('nav-links');
    const mobileIcon = mobileBtn.querySelector('i');

    function setMenu(open) {
        navLinks.classList.toggle('show', open);
        mobileBtn.setAttribute('aria-expanded', String(open));
        mobileBtn.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
        mobileIcon.classList.toggle('fa-times', open);
        mobileIcon.classList.toggle('fa-bars', !open);
    }

    mobileBtn.addEventListener('click', () => {
        setMenu(!navLinks.classList.contains('show'));
    });

    // Fecha o menu ao escolher um destino ou apertar Esc
    navLinks.addEventListener('click', (e) => {
        if (e.target.closest('a')) setMenu(false);
    });

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && navLinks.classList.contains('show')) {
            setMenu(false);
            mobileBtn.focus();
        }
    });

    /* =============================================================
       LINK ATIVO + HEADER AO ROLAR
       Um único handler de scroll, agendado por requestAnimationFrame.
       ============================================================= */
    const navAnchors = Array.from(document.querySelectorAll('#nav-links a'));
    const sections = Array.from(document.querySelectorAll('main section[id]'));

    function setActiveMenuItem(sectionId) {
        navAnchors.forEach(link => {
            const isActive = link.getAttribute('href') === '#' + sectionId;
            link.classList.toggle('active', isActive);
            if (isActive) {
                link.setAttribute('aria-current', 'true');
            } else {
                link.removeAttribute('aria-current');
            }
        });
    }

    // efeitos que dependem da rolagem se registram aqui, para continuar
    // existindo um só ouvinte de scroll na página
    const scrollHooks = [];

    function onScroll() {
        header.classList.toggle('scrolled', window.scrollY > 40);

        // A seção ativa é a última cujo topo já passou de 35% da viewport.
        const line = window.scrollY + window.innerHeight * 0.35;
        let current = sections[0];
        for (const section of sections) {
            if (section.offsetTop <= line) current = section;
        }
        if (current) setActiveMenuItem(current.id);

        // os efeitos de profundidade leem a rolagem no mesmo quadro
        scrollHooks.forEach(hook => hook());
    }

    let ticking = false;
    window.addEventListener('scroll', () => {
        if (ticking) return;
        ticking = true;
        requestAnimationFrame(() => {
            onScroll();
            ticking = false;
        });
    }, { passive: true });

    onScroll();

    /* =============================================================
       ENTRADA DOS ELEMENTOS
       Um só gesto: sobe, desfoca e assenta. Tudo que entra na tela
       é revelado uma vez e nunca mais escondido.
       ============================================================= */
    const revealTargets = Array.from(document.querySelectorAll('[data-reveal]'));

    function revealAll() {
        revealTargets.forEach(el => el.classList.add('revealed'));
    }

    if (!('IntersectionObserver' in window)) {
        revealAll();
    } else {
        const revealObserver = new IntersectionObserver((entries, obs) => {
            entries.forEach(entry => {
                if (!entry.isIntersecting) return;
                entry.target.classList.add('revealed');
                obs.unobserve(entry.target);
            });
        }, { threshold: 0.15, rootMargin: '0px 0px -8% 0px' });

        revealTargets.forEach(el => revealObserver.observe(el));

        // Rede de segurança: nada fica invisível por falha do observer.
        setTimeout(revealAll, 3000);
    }

    /* =============================================================
       CARROSSEL DA HERO
       As miniaturas e as setas trocam o copo e o nome vertical.
       ============================================================= */
    const heroSlides = [
        // field: o campo escuro da hero; panel: o painel atrás do copo.
        // Cada bebida pinta a hero com a própria cor, como a troca de sabor
        // do site conceito da Vigor
        { img: 'src/images/products/7.webp', nome: 'Tropical', alt: 'Refresco tropical gelado com chantilly', field: '#1f0d0a', panel: '#e4572e' },
        { img: 'src/images/products/1.webp', nome: 'Chocolate', alt: 'Bebida gelada de chocolate com chantilly e raspas', field: '#170e0a', panel: '#7a4a32' },
        { img: 'src/images/products/4.webp', nome: 'Manga', alt: 'Bebida gelada de manga com chantilly e calda', field: '#1d1306', panel: '#e9a11b' },
        { img: 'src/images/products/5.webp', nome: 'Matcha', alt: 'Bebida gelada de matcha com chantilly', field: '#0b1e19', panel: '#0f9d63' },
        { img: 'src/images/products/2.webp', nome: 'Morango', alt: 'Bebida gelada de morango com chantilly', field: '#200b12', panel: '#df4f7c' }
    ];

    const heroSection = document.getElementById('home');

    // o copo principal; sombra e brilho são cópias que seguem a mesma bebida
    const heroImage = document.querySelector('.cup-3d .home-image');
    const heroLayers = Array.from(document.querySelectorAll('[data-cup-layer]'));
    const heroThumbs = Array.from(document.querySelectorAll('.hero-thumb'));
    const heroWords = Array.from(document.querySelectorAll('.hero-word span'));
    const heroStatus = document.querySelector('[role="status"]');
    const heroFav = document.querySelector('.hero-fav');
    let heroIndex = 0;

    function showSlide(index) {
        heroIndex = (index + heroSlides.length) % heroSlides.length;
        const slide = heroSlides[heroIndex];

        heroLayers.forEach(layer => { layer.src = slide.img; });
        heroImage.alt = slide.alt;

        if (heroSection) {
            heroSection.style.setProperty('--hero-field', slide.field);
            heroSection.style.setProperty('--hero-panel', slide.panel);
        }
        heroWords.forEach(word => { word.textContent = slide.nome; });
        heroThumbs.forEach((thumb, i) => thumb.classList.toggle('is-active', i === heroIndex));

        // trocar de bebida zera o favorito — ele pertence à bebida, não ao botão
        heroFav.setAttribute('aria-pressed', 'false');
        heroFav.setAttribute('aria-label', `Salvar ${slide.nome} nos favoritos`);

        heroStatus.textContent = slide.nome;

        // reinicia a entrada do copo para dar peso à troca
        heroLayers.forEach(layer => layer.classList.remove('is-swapping'));
        void heroImage.offsetWidth;
        heroLayers.forEach(layer => layer.classList.add('is-swapping'));
    }

    if (heroImage && heroThumbs.length) {
        heroThumbs.forEach(thumb => {
            thumb.addEventListener('click', () => showSlide(Number(thumb.dataset.slide)));
        });

        document.querySelectorAll('.hero-arrow').forEach(arrow => {
            arrow.addEventListener('click', () => showSlide(heroIndex + Number(arrow.dataset.dir)));
        });

    // no celular, deslizar o dedo sobre o copo troca a bebida, como num carrossel
    const heroVisual = document.querySelector('#home .home-visual');
    if (heroVisual) {
        let touchX = 0, touchY = 0;
        heroVisual.addEventListener('touchstart', (e) => {
            touchX = e.touches[0].clientX;
            touchY = e.touches[0].clientY;
        }, { passive: true });
        heroVisual.addEventListener('touchend', (e) => {
            const dx = e.changedTouches[0].clientX - touchX;
            const dy = e.changedTouches[0].clientY - touchY;
            // só gesto claramente horizontal: a rolagem vertical continua livre
            if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.3) {
                showSlide(heroIndex + (dx < 0 ? 1 : -1));
            }
        }, { passive: true });
    }

        heroFav.addEventListener('click', () => {
            const on = heroFav.getAttribute('aria-pressed') === 'true';
            heroFav.setAttribute('aria-pressed', String(!on));
        });
    }

    /* =============================================================
       FILTRO DO MENU
       ============================================================= */
    const filterButtons = Array.from(document.querySelectorAll('.filter-btn'));
    const productCards = Array.from(document.querySelectorAll('.product-card'));
    const emptyState = document.querySelector('.products-empty');
    const cardsTrack = document.querySelector('.products-cards');
    const cardsProgress = document.querySelector('.products-progress');

    /* barra do carrossel de bebidas (celular): largura = parte visível,
       posição = quanto já rolou */
    function updateCardsProgress() {
        if (!cardsTrack || !cardsProgress) return;
        const max = cardsTrack.scrollWidth - cardsTrack.clientWidth;
        const share = cardsTrack.scrollWidth ? cardsTrack.clientWidth / cardsTrack.scrollWidth : 1;
        cardsProgress.style.setProperty('--sw', Math.min(1, share).toFixed(3));
        cardsProgress.style.setProperty('--sp', max > 0 ? (cardsTrack.scrollLeft / max).toFixed(3) : '0');
    }

    if (cardsTrack) {
        cardsTrack.addEventListener('scroll', updateCardsProgress, { passive: true });
        window.addEventListener('resize', updateCardsProgress, { passive: true });
        updateCardsProgress();
    }

    function applyFilter(value) {
        let visible = 0;

        productCards.forEach(card => {
            const match = value === 'all' || card.dataset.category === value;
            card.hidden = !match;
            if (match) {
                card.classList.add('revealed');
                visible++;
            }
        });

        filterButtons.forEach(button => {
            const isOn = button.dataset.filter === value;
            button.classList.toggle('active', isOn);
            button.setAttribute('aria-pressed', String(isOn));
            // no celular a fileira de filtros rola: traz o escolhido para a vista
            if (isOn && button.parentElement.scrollWidth > button.parentElement.clientWidth) {
                const row = button.parentElement;
                row.scrollTo({ left: button.offsetLeft - (row.clientWidth - button.offsetWidth) / 2, behavior: 'smooth' });
            }
        });

        if (emptyState) emptyState.hidden = visible > 0;

        // no celular a grade é um carrossel: o filtro recomeça do primeiro card
        if (cardsTrack) {
            cardsTrack.scrollLeft = 0;
            updateCardsProgress();
        }
    }

    filterButtons.forEach(button => {
        button.addEventListener('click', () => applyFilter(button.dataset.filter));
    });

    const emptyReset = document.querySelector('.products-empty .link-btn');
    if (emptyReset) {
        emptyReset.addEventListener('click', () => {
            applyFilter('all');
            document.querySelector('.menu-filters .filter-btn').focus();
        });
    }

    /* =============================================================
       PROFUNDIDADE NA HERO
       Só os grãos e as folhas da hero se mexem, e só com o mouse
       passando por cima dela. A posição do mouse vira duas variáveis
       (--px, --py) e o CSS decide quanto cada camada anda com elas.
       O laço de animação só roda enquanto o movimento suavizado
       ainda não chegou ao alvo.
       ============================================================= */
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');
    const home = document.getElementById('home');

    const heroOrnaments = [
        // longe: pequenos, mais escuros, quase parados — dão profundidade
        { layer: 'far', kind: 'bean', n: 4, x: 6, y: 14, w: 22, rot: 20, d: .14 },
        { layer: 'far', kind: 'bean', n: 6, x: 13, y: 31, w: 18, rot: -50, d: .12 },
        { layer: 'far', kind: 'bean', n: 8, x: 3, y: 57, w: 24, rot: 75, d: .16 },
        { layer: 'far', kind: 'bean', n: 11, x: 10, y: 90, w: 20, rot: -20, d: .14 },
        { layer: 'far', kind: 'bean', n: 2, x: 25, y: 11, w: 18, rot: 40, d: .12 },
        { layer: 'far', kind: 'bean', n: 13, x: 34, y: 15, w: 22, rot: -65, d: .15 },
        { layer: 'far', kind: 'bean', n: 5, x: 41, y: 14, w: 17, rot: 15, d: .12 },
        { layer: 'far', kind: 'bean', n: 10, x: 51, y: 22, w: 21, rot: 110, d: .16 },
        { layer: 'far', kind: 'bean', n: 14, x: 52, y: 47, w: 19, rot: -30, d: .14 },
        { layer: 'far', kind: 'bean', n: 3, x: 49, y: 64, w: 23, rot: 60, d: .18 },
        { layer: 'far', kind: 'bean', n: 9, x: 38, y: 87, w: 20, rot: -80, d: .15 },
        { layer: 'far', kind: 'bean', n: 7, x: 26, y: 95, w: 18, rot: 30, d: .12 },
        { layer: 'far', kind: 'bean', n: 12, x: 58, y: 15, w: 18, rot: -10, d: .13 },
        { layer: 'far', kind: 'bean', n: 1, x: 84, y: 12, w: 16, rot: 85, d: .12 },
        { layer: 'far', kind: 'bean', n: 6, x: 72, y: 95, w: 20, rot: -45, d: .15 },
        { layer: 'far', kind: 'bean', n: 11, x: 71, y: 6, w: 22, rot: 50, d: .16 },
        { layer: 'far', kind: 'bean', n: 4, x: 64, y: 93, w: 18, rot: -70, d: .14 },
        // meio: nítidos, no plano do copo
        { layer: 'mid', kind: 'bean', n: 1, x: 2, y: 70, w: 50, rot: -25, d: .5 },
        { layer: 'mid', kind: 'bean', n: 7, x: 49, y: 32, w: 40, rot: 35, d: .45 },
        { layer: 'mid', kind: 'bean', n: 12, x: 54, y: 81, w: 52, rot: -60, d: .55 },
        { layer: 'mid', kind: 'bean', n: 9, x: 8, y: 41, w: 36, rot: 80, d: .42 },
        { layer: 'mid', kind: 'bean', n: 3, x: 44, y: 14, w: 34, rot: -15, d: .44 },
        { layer: 'mid', kind: 'bean', n: 13, x: 76, y: 9, w: 34, rot: 25, d: .5 },
        { layer: 'mid', kind: 'leaf', n: 4, x: 53, y: 57, w: 120, rot: 20, d: .4 },
        { layer: 'mid', kind: 'leaf', n: 9, x: 99, y: 95, w: 130, rot: -40, d: .45 },
        // A coluna da palavra vertical (borda direita do painel) fica livre:
        // nenhum enfeite cai sobre as letras, qualquer que seja a bebida.
        // perto da câmera: grandes, desfocados, por cima do copo; as folhas
        // grandes entram cortadas pela borda da tela, como o pegador do mel
        { layer: 'front', kind: 'leaf', n: 3, edge: 'left', y: 66, w: 380, rot: -35, d: 1, blur: 3 },
        { layer: 'front', kind: 'leaf', n: 1, x: 44, y: 78, w: 330, rot: 18, d: .95, blur: 3.5 },
        { layer: 'front', kind: 'leaf', n: 8, x: 99, y: -9, w: 230, rot: 165, d: .9, blur: 2.5 },
        { layer: 'front', kind: 'bean', n: 5, x: 47, y: 15, w: 105, rot: 40, d: .9, blur: 5 },
        { layer: 'front', kind: 'bean', n: 10, x: 60, y: 76, w: 120, rot: -20, d: 1, blur: 6 },
        { layer: 'front', kind: 'bean', n: 2, x: 79, y: 79, w: 86, rot: 70, d: .85, blur: 4 },
        { layer: 'front', kind: 'bean', n: 14, x: 40, y: 84, w: 74, rot: -55, d: .8, blur: 3 }
    ];

    function makeOrnament(o) {
        const img = new Image();
        img.src = 'src/images/ingredientes/' + (o.kind === 'leaf' ? 'folha' : 'grao') + '-' +
            String(o.n).padStart(2, '0') + '.webp';
        img.alt = '';
        img.decoding = 'async';
        img.setAttribute('aria-hidden', 'true');
        img.className = o.kind + ' deco-extra is-' + o.layer;
        // edge: presa ao começo da coluna de texto, nunca por cima dela
        if (o.edge) img.classList.add('is-edge-' + o.edge);
        else img.style.left = o.x + '%';
        img.style.top = o.y + '%';
        // as larguras foram medidas numa tela de 1920px; em telas menores os
        // ornamentos encolhem na mesma proporção, sem invadir texto e botões
        img.style.width = 'min(' + o.w + 'px, ' + (o.w / 19.2).toFixed(2) + 'vw)';
        img.style.setProperty('--rot', o.rot + 'deg');
        img.style.setProperty('--d', o.d);
        if (o.blur) img.style.setProperty('--blur', o.blur + 'px');
        return img;
    }

    if (home) {
        const back = home.querySelector('.deco');
        const front = home.querySelector('.deco-front');
        heroOrnaments.forEach(o => {
            const parent = o.layer === 'front' ? front : back;
            if (parent) parent.appendChild(makeOrnament(o));
        });
    }

    let targetX = 0, targetY = 0, currentX = 0, currentY = 0;
    let pointerFrame = 0;

    function pointerStep() {
        pointerFrame = 0;
        // aproxima 14% por quadro: segue o mouse de perto, mas ainda com peso
        currentX += (targetX - currentX) * 0.14;
        currentY += (targetY - currentY) * 0.14;
        if (Math.abs(targetX - currentX) < 0.0008 && Math.abs(targetY - currentY) < 0.0008) {
            currentX = targetX;
            currentY = targetY;
        } else {
            pointerFrame = requestAnimationFrame(pointerStep);
        }
        home.style.setProperty('--px', currentX.toFixed(4));
        home.style.setProperty('--py', currentY.toFixed(4));
    }

    function kickPointer() {
        if (!pointerFrame) pointerFrame = requestAnimationFrame(pointerStep);
    }

    if (home) {
        // posição do mouse dentro da hero, de -1 a 1 nos dois eixos
        home.addEventListener('pointermove', (e) => {
            if (e.pointerType !== 'mouse' || reduceMotion.matches || !finePointer.matches) return;
            const rect = home.getBoundingClientRect();
            targetX = ((e.clientX - rect.left) / rect.width) * 2 - 1;
            targetY = ((e.clientY - rect.top) / rect.height) * 2 - 1;
            kickPointer();
        }, { passive: true });

        // o mouse saiu da hero: grãos e folhas voltam devagar para o lugar
        home.addEventListener('pointerleave', () => {
            targetX = 0;
            targetY = 0;
            kickPointer();
        });
    }

    /* =============================================================
       PEDIDO FIXO NO CELULAR
       A barra aparece quando a hero sai da tela e some quando o rodapé
       entra (lá o letreiro e os links já fazem esse papel). No desktop o
       CSS nem a mostra.
       ============================================================= */
    const mobileCta = document.querySelector('.mobile-cta');
    const ctaHero = document.getElementById('home');
    const footerEl = document.querySelector('footer');

    if (mobileCta && ctaHero && 'IntersectionObserver' in window) {
        let heroOn = true, footerOn = false, caldaOn = false;
        // também sai na seção do caramelo, que tem o próprio "Ver no menu"
        // e ficava com o botão coberto pela barra
        const syncCta = () => mobileCta.classList.toggle('is-visible', !heroOn && !footerOn && !caldaOn);
        const caldaEl = document.getElementById('calda');
        if (caldaEl) {
            new IntersectionObserver(([e]) => { caldaOn = e.isIntersecting; syncCta(); }, { rootMargin: '-30% 0px -30% 0px' }).observe(caldaEl);
        }
        new IntersectionObserver(([e]) => { heroOn = e.isIntersecting; syncCta(); }, { threshold: 0.15 }).observe(ctaHero);
        if (footerEl) {
            new IntersectionObserver(([e]) => { footerOn = e.isIntersecting; syncCta(); }).observe(footerEl);
        }
    }

    /* =============================================================
       LETREIRO COM CHANTILLY
       A palavra fica no tamanho natural da fonte, sem esticar: o script
       só escolhe o tamanho para ela ocupar a largura do letreiro.
       O creme é a cobertura no topo das letras mais gotas que escorrem.
       As gotas não são sorteadas pela palavra toda: o script desenha o
       texto numa tela invisível e procura as hastes verticais de cada
       letra onde uma gota cabe inteira, para ela escorrer pela face da
       letra e nunca cair no vão entre duas.
       A rolagem até o fim da página conduz a animação em dois tempos:
       a cobertura desce pelo topo das letras e, logo depois, as gotas
       escorrem da esquerda para a direita, como creme sendo despejado.
       ============================================================= */
    const wordmark = document.querySelector('.wordmark');
    const cream = document.querySelector('.wordmark-cream');
    const gloss = document.querySelector('.wordmark-gloss');

    if (wordmark && cream) {
        const ns = 'http://www.w3.org/2000/svg';
        const VB_W = 1200;
        const TARGET_W = 1150;     // largura da palavra no viewBox
        const BASELINE = 226;
        const CAP = 0.705;         // altura das maiúsculas da Nunito Sans, em em
        const texts = wordmark.querySelectorAll('.wordmark-text');

        // gerador fixo: o creme escorre igual em toda visita
        let seed = 2507;
        const rand = () => {
            seed = (seed * 1664525 + 1013904223) % 4294967296;
            return seed / 4294967296;
        };
        const svgEl = (tag, attrs, parent) => {
            const el = document.createElementNS(ns, tag);
            for (const k in attrs) el.setAttribute(k, attrs[k]);
            parent.appendChild(el);
            return el;
        };

        let parts = null;          // cobertura, borda e gotas, depois de montadas
        let lastProgress = -1;

        function build() {
            // tamanho da fonte para a palavra ocupar TARGET_W sem distorcer
            texts.forEach(t => { t.style.fontSize = '200px'; });
            const natural = texts[0].getComputedTextLength() || 1;
            const size = Math.min(262, 200 * TARGET_W / natural);
            texts.forEach(t => { t.style.fontSize = size.toFixed(1) + 'px'; });
            const capTop = BASELINE - CAP * size;
            const coat = capTop + CAP * size * 0.26;   // até onde a cobertura chega
            // a área do letreiro abraça as letras: sem vão em cima nem embaixo
            const svg = wordmark.querySelector('svg');
            const vbTop = Math.floor(capTop - 18);
            svg.setAttribute('viewBox', `0 ${vbTop} ${VB_W} ${BASELINE + 16 - vbTop}`);

            // a mesma palavra numa tela invisível, para achar as hastes
            const W = VB_W, H = 250;
            const cv = document.createElement('canvas');
            cv.width = W;
            cv.height = H;
            const ctx = cv.getContext('2d', { willReadFrequently: true });
            ctx.font = `900 ${size}px "Nunito Sans", sans-serif`;
            ctx.textAlign = 'center';
            ctx.textBaseline = 'alphabetic';
            ctx.fillText('STARBUCKS', W / 2, BASELINE);
            const px = ctx.getImageData(0, 0, W, H).data;
            const filled = (x, y) => px[(y * W + Math.round(x)) * 4 + 3] > 200;
            // quantos px a coluna x continua dentro da letra a partir da cobertura
            const run = x => {
                let y = Math.round(coat) + 2;
                while (y < BASELINE - 4 && filled(x, y)) y++;
                return y - coat;
            };

            // candidatas: colunas em que uma gota de largura w cabe inteira
            const candidates = [];
            for (let x = 6; x < W - 6; x += 3) {
                const w = 13 + rand() * 7;
                const len = Math.min(run(x - w / 2), run(x), run(x + w / 2));
                if (len > 34) candidates.push({ x, w, room: len - 12 });
            }
            // escolhe com folga entre elas; nem toda haste ganha gota
            const drips = [];
            let lastX = -99;
            candidates.forEach(c => {
                if (c.x - lastX < 40 || rand() < 0.25) return;
                lastX = c.x;
                drips.push(c);
            });

            cream.replaceChildren();
            if (gloss) gloss.replaceChildren();

            const band = svgEl('rect', { x: 0, y: capTop - 14, width: VB_W, height: 0 }, cream);
            const rim = [];
            for (let x = 4; x < VB_W; x += 12 + rand() * 8) {
                rim.push(svgEl('circle', { cx: x.toFixed(1), cy: 0, r: (5 + rand() * 7).toFixed(1) }, cream));
            }
            const dripEls = drips.map(d => {
                // atraso pela posição: o creme corre da esquerda para a direita
                const delay = 0.22 + (d.x / VB_W) * 0.38 + rand() * 0.06;
                const max = d.room * (0.4 + Math.pow(rand(), 0.7) * 0.6);
                return {
                    delay, max,
                    body: svgEl('rect', { x: (d.x - d.w / 2).toFixed(1), y: (coat - 8).toFixed(1), width: d.w.toFixed(1), rx: (d.w / 2).toFixed(1), height: 0 }, cream),
                    tip: svgEl('circle', { cx: d.x.toFixed(1), cy: coat.toFixed(1), r: (d.w * 0.66).toFixed(1) }, cream)
                };
            });
            // brilho: um fio claro logo abaixo do topo da cobertura
            const shine = gloss ? svgEl('rect', { x: 0, y: (capTop + 3).toFixed(1), width: VB_W, height: 0, rx: 3 }, gloss) : null;

            parts = { capTop, coat, band, rim, dripEls, shine };
            lastProgress = -1;
            wordmarkScroll();
        }

        const ease = t => t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
        const clamp01 = t => Math.min(1, Math.max(0, t));

        function drawCream(progress) {
            if (!parts || Math.abs(progress - lastProgress) < 0.002) return;
            lastProgress = progress;
            const { capTop, coat, band, rim, dripEls, shine } = parts;
            // 1º tempo: a cobertura desce do topo das letras até a linha dela
            const c = ease(clamp01(progress / 0.3));
            const edge = capTop + (coat - capTop) * c;
            band.setAttribute('height', Math.max(0, edge - (capTop - 14)).toFixed(1));
            rim.forEach(r => r.setAttribute('cy', (edge - 2).toFixed(1)));
            if (shine) shine.setAttribute('height', (4 * c).toFixed(1));
            // 2º tempo: as gotas escorrem, cada uma no seu momento
            dripEls.forEach(d => {
                const t = ease(clamp01((progress - d.delay) / 0.4));
                const len = d.max * t;
                d.body.setAttribute('height', (len + 8).toFixed(1));
                d.tip.setAttribute('cy', (coat + len - 2).toFixed(1));
                d.tip.setAttribute('opacity', t > 0.02 ? 1 : 0);
            });
        }

        function wordmarkScroll() {
            if (reduceMotion.matches) {
                drawCream(1);
                return;
            }
            const rect = wordmark.getBoundingClientRect();
            const vh = window.innerHeight;
            if (rect.top > vh) {
                drawCream(0);
                return;
            }
            // começa quando o letreiro entra pela base da tela e termina no
            // fim da página: a rolagem que sobra é o tempo do creme
            const start = rect.top + window.scrollY - vh + rect.height * 0.2;
            const end = document.documentElement.scrollHeight - vh;
            const span = Math.max(1, end - start);
            drawCream(clamp01((window.scrollY - start) / span));
        }

        scrollHooks.push(wordmarkScroll);
        // a medição precisa da fonte de verdade, não da reserva do sistema
        (document.fonts ? document.fonts.load('900 100px "Nunito Sans"') : Promise.resolve())
            .catch(() => null)
            .then(build);
    }

    /* =============================================================
       CALDA NA ROLAGEM
       Vídeo do Seedance 2.5 em 1080p que começa no copo sem calda e
       termina na foto do Caramel Macchiato. Só o topo do copo muda (o fio
       cai e a treliça se forma), então os quadros guardam só o topo; o
       corpo é uma imagem fixa por baixo. A posição da rolagem dentro do
       trilho escolhe o quadro, sempre o mais próximo.
       Descer derrama, subir devolve.
       ============================================================= */
    const motionOff = window.matchMedia('(prefers-reduced-motion: reduce)');
    const saveData = navigator.connection && navigator.connection.saveData;
    const CALDA = {
        path: 'src/images/calda/',
        frames: 97,
        // o recorte do vídeo é w x h; os quadros cobrem as primeiras topH
        // linhas, com a borda de baixo esfumada sobre o corpo fixo
        w: 800,
        h: 1780,
        topH: 880
    };

    const caldaSection = document.getElementById('calda');
    const caldaTrack = document.querySelector('.calda-track');
    const caldaVisual = document.querySelector('.calda-visual');
    const caldaCanvas = document.querySelector('.calda-canvas');
    const caldaBody = document.querySelector('.calda-body');
    const caldaLayers = Array.from(document.querySelectorAll('.calda-steps li'));
    const caldaCtx = caldaCanvas ? caldaCanvas.getContext('2d') : null;
    let caldaFrames = [];   // quadros já decodificados, por índice
    let caldaReady = false; // corpo e primeiro quadro prontos: a cena pode começar
    let caldaTarget = 0;    // onde a rolagem manda a calda estar (0 → 1)
    let caldaCurrent = 0;   // onde ela está agora, alcançando o alvo
    let caldaLoop = 0;
    let caldaDrawn = -1;

    // rolagem dentro do trilho → progresso da calda. Os primeiros 10%
    // seguram o copo limpo e os últimos 14% seguram o resultado: a cena
    // tem começo e fim em vez de já entrar derramando
    function caldaProgress() {
        const rect = caldaTrack.getBoundingClientRect();
        const run = rect.height - window.innerHeight;
        const t = Math.min(1, Math.max(0, -rect.top / Math.max(1, run)));
        return Math.min(1, Math.max(0, (t - 0.10) / 0.76));
    }

    let caldaP = -1;

    function paintCalda(p) {
        // a variável só muda quando o valor muda de verdade: cada troca
        // recalcula o estilo da seção inteira
        if (Math.abs(p - caldaP) >= 0.001) {
            caldaP = p;
            caldaSection.style.setProperty('--p', p.toFixed(3));
            // uma camada por terço da calda; as que já passaram ficam meio acesas
            const active = Math.min(caldaLayers.length - 1, Math.floor(p * caldaLayers.length));
            caldaLayers.forEach((layer, i) => {
                layer.classList.toggle('is-active', i === active);
                layer.classList.toggle('is-done', i < active);
            });
        }
        if (!caldaReady) return;
        // quadro mais próximo, sem misturar dois: o fio de caramelo muda de
        // lugar de um quadro para o outro, e a mistura mostraria dois fios.
        // A inércia da rolagem já deixa a troca de quadros suave.
        // Enquanto nem todos chegaram, vale o mais próximo já carregado
        const want = Math.round(p * (CALDA.frames - 1));
        const i = nearestFrame(want);
        if (i < 0 || i === caldaDrawn) return;
        caldaDrawn = i;
        caldaCtx.clearRect(0, 0, CALDA.w, CALDA.topH);
        caldaCtx.drawImage(caldaFrames[i], 0, 0, CALDA.w, CALDA.topH);
    }

    function nearestFrame(want) {
        for (let d = 0; d < CALDA.frames; d++) {
            if (caldaFrames[want - d]) return want - d;
            if (caldaFrames[want + d]) return want + d;
        }
        return -1;
    }

    // o canvas guarda só os pixels que a tela mostra (tamanho exibido x
    // densidade da tela), não os 800x880 do recorte: menos pixels a pintar
    // por quadro. O desenho continua em coordenadas do PNG via escala
    function sizeCalda() {
        const cssW = caldaCanvas.clientWidth;
        if (!cssW) return;
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        // a caixa tem a proporção do canvas: escala = altura exibida / altura
        const k = Math.min(1, (caldaCanvas.clientHeight * dpr) / CALDA.topH);
        caldaCanvas.width = Math.round(CALDA.w * k);
        caldaCanvas.height = Math.round(CALDA.topH * k);
        caldaCtx.setTransform(k, 0, 0, k, 0, 0);
        caldaCtx.imageSmoothingEnabled = true;
        caldaCtx.imageSmoothingQuality = 'medium';
        caldaDrawn = -1;
        paintCalda(caldaCurrent);
    }

    // inércia: a calda persegue a rolagem a 12% por quadro. Um giro da
    // roda do mouse vira um derramar contínuo em vez de um salto
    function caldaStep() {
        caldaLoop = 0;
        caldaCurrent += (caldaTarget - caldaCurrent) * 0.12;
        if (Math.abs(caldaTarget - caldaCurrent) < 0.0005) caldaCurrent = caldaTarget;
        else caldaLoop = requestAnimationFrame(caldaStep);
        paintCalda(caldaCurrent);
    }

    function caldaScroll() {
        if (!caldaTrack) return;
        const rect = caldaTrack.getBoundingClientRect();
        if (rect.bottom < -200 || rect.top > window.innerHeight + 200) return;
        caldaTarget = caldaProgress();
        if (!caldaLoop) caldaLoop = requestAnimationFrame(caldaStep);
    }

    // Ordem de carregamento: o corpo e o primeiro quadro (o copo sem calda)
    // vêm antes de tudo, e com eles a cena já começa. Depois o último quadro
    // e o resto do mais espaçado para o mais fino (de 16 em 16, de 8 em 8...):
    // logo no início a rolagem já tem a calda inteira, só com menos quadros,
    // e cada quadro novo preenche um vão
    function frameOrder() {
        const order = [0, CALDA.frames - 1];
        const seen = new Set(order);
        for (let step = 16; step >= 1; step = step / 2) {
            for (let i = 0; i < CALDA.frames; i += step) {
                if (!seen.has(i)) { seen.add(i); order.push(i); }
            }
        }
        return order;
    }

    function loadFrame(i) {
        const img = new Image();
        img.decoding = 'async';
        img.src = CALDA.path + String(i + 1).padStart(3, '0') + '.webp';
        return img.decode()
            .then(() => (window.createImageBitmap ? createImageBitmap(img) : img))
            .then(frame => {
                caldaFrames[i] = frame;
                // redesenha se o quadro novo fica mais perto de onde a calda está
                if (caldaReady) {
                    const want = Math.round(caldaCurrent * (CALDA.frames - 1));
                    if (Math.abs(i - want) < Math.abs(caldaDrawn - want)) {
                        caldaDrawn = -1;
                        paintCalda(caldaCurrent);
                    }
                }
            });
    }

    let caldaLoading = false;

    function loadCalda() {
        if (caldaLoading) return;
        caldaLoading = true;
        const order = frameOrder();
        const first = [loadFrame(order.shift())];
        if (caldaBody) {
            caldaBody.loading = 'eager';
            first.push(caldaBody.decode());
        }
        Promise.all(first).then(() => {
            caldaReady = true;
            caldaVisual.classList.add('is-ready');
            sizeCalda();
            window.addEventListener('resize', sizeCalda, { passive: true });
            // o resto em fila, poucos por vez, sem disputar a rede com a página
            let next = 0;
            const pump = () => {
                if (next >= order.length) return;
                loadFrame(order[next++]).catch(() => null).then(pump);
            };
            for (let k = 0; k < 4; k++) pump();
        }).catch(() => {
            // sem os quadros fica a foto final, que já é o estado "com calda"
            caldaVisual.classList.remove('is-animated');
        });
    }

    if (caldaCanvas) {
        caldaCanvas.width = CALDA.w;
        caldaCanvas.height = CALDA.topH;
        caldaCanvas.style.setProperty('--calda-top', (CALDA.topH / CALDA.h).toFixed(4));
    }

    if (caldaSection && caldaTrack && !motionOff.matches) {
        // disco, progresso e camadas funcionam mesmo sem os quadros
        scrollHooks.push(caldaScroll);
        caldaScroll();

        if (caldaCtx && CALDA.frames && !saveData) {
            // com a animação ligada, a foto final (com calda) não aparece: a
            // cena começa no copo sem calda, mesmo descendo rápido até aqui
            caldaVisual.classList.add('is-animated');
            // baixa assim que a página termina de carregar, sem esperar a
            // seção chegar perto; se a pessoa chegar antes, começa na hora
            if (document.readyState === 'complete') loadCalda();
            else window.addEventListener('load', loadCalda, { once: true });
            if ('IntersectionObserver' in window) {
                const caldaObserver = new IntersectionObserver((entries, obs) => {
                    if (entries.some(e => e.isIntersecting)) {
                        obs.disconnect();
                        loadCalda();
                    }
                }, { rootMargin: '1600px 0px' });
                caldaObserver.observe(caldaTrack);
            }
        }
    }

    onScroll();
});
