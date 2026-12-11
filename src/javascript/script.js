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
       GIRO DO COPO
       Um vídeo de 4 s (gerado a partir da própria foto, que é o
       primeiro e o último quadro) virou 97 quadros WebP com o fundo
       recortado. Eles só são baixados depois que a página carrega e
       são desenhados num canvas por cima do PNG — por isso o copo
       parado continua sendo a foto em alta resolução.
       ============================================================= */
    const SPIN = {
        slide: 0,                       // Tropical
        path: 'src/images/spin/tropical/',
        frames: 97,
        // o vídeo tem 4 s a 24 fps; tocado em 2,8 s com aceleração ele
        // começa e termina suave e passa rápido pelo meio, como um giro de mão
        duration: 2800,
        // onde o recorte dos quadros cai, em pixels do PNG original
        rect: [199.3, 232.76, 621.51, 1020.11]
    };

    const spinCanvas = document.querySelector('.cup-spin');
    const spinStage = document.querySelector('.cup-3d');
    const spinCtx = spinCanvas ? spinCanvas.getContext('2d') : null;
    const motionOff = window.matchMedia('(prefers-reduced-motion: reduce)');
    const saveData = navigator.connection && navigator.connection.saveData;
    let spinLoading = null;
    let spinFrame = 0;
    let spinPlaying = false;

    function loadSpin() {
        if (!spinLoading) {
            const jobs = [];
            for (let i = 1; i <= SPIN.frames; i++) {
                const img = new Image();
                img.decoding = 'async';
                img.src = SPIN.path + String(i).padStart(3, '0') + '.webp';
                // ImageBitmap já fica decodificado e pronto para a placa de vídeo:
                // nada de decodificar imagem no meio da animação
                jobs.push(img.decode().then(() =>
                    window.createImageBitmap ? createImageBitmap(img) : img));
            }
            spinLoading = Promise.all(jobs);
        }
        return spinLoading;
    }

    function stopSpin() {
        if (spinFrame) cancelAnimationFrame(spinFrame);
        spinFrame = 0;
        spinPlaying = false;
        if (spinStage) spinStage.classList.remove('is-spinning');
    }

    function playSpin() {
        if (!spinCtx || spinPlaying || motionOff.matches || saveData || heroIndex !== SPIN.slide) return;

        loadSpin().then(frames => {
            if (spinPlaying || heroIndex !== SPIN.slide) return;
            spinPlaying = true;

            // o canvas herda a normalização de arte da foto que ele cobre
            const ref = getComputedStyle(heroImage);
            spinCanvas.style.setProperty('--art-scale', ref.getPropertyValue('--art-scale'));
            spinCanvas.style.setProperty('--art-shift', ref.getPropertyValue('--art-shift'));
            spinCtx.imageSmoothingQuality = 'high';

            const [x, y, w, h] = SPIN.rect;
            const last = frames.length - 1;
            const start = performance.now();
            let first = true;

            // senoide: devagar nas pontas, rápido no meio
            const ease = t => 0.5 - Math.cos(Math.PI * t) / 2;

            const tick = (now) => {
                const t = Math.min(1, (now - start) / SPIN.duration);
                if (t >= 1) {
                    stopSpin();
                    return;
                }
                // posição "entre" dois quadros: a 60 Hz a tela pede mais
                // imagens do que o vídeo tem, então o quadro seguinte entra
                // por cima com a fração que falta — some o efeito de picote
                const pos = ease(t) * last;
                const i = Math.floor(pos);
                const mix = pos - i;
                spinCtx.clearRect(0, 0, spinCanvas.width, spinCanvas.height);
                spinCtx.globalAlpha = 1;
                spinCtx.drawImage(frames[i], x, y, w, h);
                if (mix > 0.02 && i < last) {
                    spinCtx.globalAlpha = mix;
                    spinCtx.drawImage(frames[i + 1], x, y, w, h);
                    spinCtx.globalAlpha = 1;
                }
                // só troca a foto pelo canvas depois do primeiro quadro desenhado
                if (first) {
                    spinStage.classList.add('is-spinning');
                    first = false;
                }
                spinFrame = requestAnimationFrame(tick);
            };
            spinFrame = requestAnimationFrame(tick);
        }).catch(() => {
            // sem os quadros, o copo só fica parado — que é o estado normal
            spinLoading = null;
        });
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
        stopSpin();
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

        // voltou para a bebida que tem giro: gira depois que o copo assenta
        if (heroIndex === SPIN.slide) window.setTimeout(playSpin, 550);
    }

    if (heroImage && heroThumbs.length) {
        heroThumbs.forEach(thumb => {
            thumb.addEventListener('click', () => showSlide(Number(thumb.dataset.slide)));
        });

        document.querySelectorAll('.hero-arrow').forEach(arrow => {
            arrow.addEventListener('click', () => showSlide(heroIndex + Number(arrow.dataset.dir)));
        });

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
        });

        if (emptyState) emptyState.hidden = visible > 0;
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
       PROFUNDIDADE
       O mouse e a rolagem viram três variáveis por faixa (--px, --py,
       --sy); o CSS decide quanto cada camada anda com elas. Só as
       faixas visíveis são atualizadas, e o laço de animação só roda
       enquanto o movimento suavizado ainda não chegou ao alvo.
       ============================================================= */
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');
    const scenes = Array.from(document.querySelectorAll('[data-parallax]'));
    const home = document.getElementById('home');
    const visibleScenes = new Set();

    // grãos e folhas da hero, em três distâncias da câmera (left/top em %,
    // largura em px, n = qual foto). Adaptado do prompt do site da Vigor:
    // "espalha grão por grão pelo topo inteiro sem tirar o foco do pote";
    // "o pegador tá pequeno, deixa maior, entrando cortado pela borda";
    // "os mais perto da câmera andam mais rápido e ficam desfocados,
    //  os do fundo quase não se mexem"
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
        { layer: 'far', kind: 'bean', n: 11, x: 95, y: 38, w: 22, rot: 50, d: .16 },
        { layer: 'far', kind: 'bean', n: 4, x: 90, y: 66, w: 18, rot: -70, d: .14 },
        // meio: nítidos, no plano do copo
        { layer: 'mid', kind: 'bean', n: 1, x: 2, y: 70, w: 50, rot: -25, d: .5 },
        { layer: 'mid', kind: 'bean', n: 7, x: 49, y: 32, w: 40, rot: 35, d: .45 },
        { layer: 'mid', kind: 'bean', n: 12, x: 54, y: 81, w: 52, rot: -60, d: .55 },
        { layer: 'mid', kind: 'bean', n: 9, x: 8, y: 41, w: 36, rot: 80, d: .42 },
        { layer: 'mid', kind: 'bean', n: 3, x: 44, y: 14, w: 34, rot: -15, d: .44 },
        { layer: 'mid', kind: 'bean', n: 13, x: 97, y: 21, w: 42, rot: 25, d: .5 },
        { layer: 'mid', kind: 'leaf', n: 4, x: 53, y: 57, w: 120, rot: 20, d: .4 },
        { layer: 'mid', kind: 'leaf', n: 9, x: 96, y: 54, w: 150, rot: -100, d: .45 },
        // perto da câmera: grandes, desfocados, por cima do copo; as folhas
        // grandes entram cortadas pela borda da tela, como o pegador do mel
        { layer: 'front', kind: 'leaf', n: 3, edge: 'left', y: 66, w: 380, rot: -35, d: 1, blur: 3 },
        { layer: 'front', kind: 'leaf', n: 1, x: 44, y: 78, w: 330, rot: 18, d: .95, blur: 3.5 },
        { layer: 'front', kind: 'leaf', n: 8, x: 89, y: -4, w: 260, rot: 150, d: .9, blur: 2.5 },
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
        // balanços fora de fase, senão os grãos mexem todos juntos
        img.style.animationDelay = (-((o.x || 0) * 7 + o.y * 3) % 11) + 's';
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

    function writePointer() {
        const x = currentX.toFixed(4);
        const y = currentY.toFixed(4);
        visibleScenes.forEach(scene => {
            scene.style.setProperty('--px', x);
            scene.style.setProperty('--py', y);
        });
    }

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
        writePointer();
    }

    function kickPointer() {
        if (!pointerFrame) pointerFrame = requestAnimationFrame(pointerStep);
    }

    function depthScroll() {
        if (reduceMotion.matches) return;
        const vh = window.innerHeight;
        visibleScenes.forEach(scene => {
            const rect = scene.getBoundingClientRect();
            // a hero repousa no topo da página; as outras, centradas na tela
            const offset = scene === home
                ? rect.top * 0.35
                : (rect.top + rect.height / 2 - vh / 2) * 0.12;
            scene.style.setProperty('--sy', offset.toFixed(1) + 'px');
        });
    }

    if ('IntersectionObserver' in window && scenes.length) {
        const sceneObserver = new IntersectionObserver(entries => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    visibleScenes.add(entry.target);
                } else {
                    visibleScenes.delete(entry.target);
                }
            });
            depthScroll();
            writePointer();
        }, { rootMargin: '120px 0px' });

        scenes.forEach(scene => sceneObserver.observe(scene));
        scrollHooks.push(depthScroll);

        window.addEventListener('pointermove', (e) => {
            if (e.pointerType !== 'mouse' || reduceMotion.matches || !finePointer.matches) return;
            targetX = (e.clientX / window.innerWidth) * 2 - 1;
            targetY = (e.clientY / window.innerHeight) * 2 - 1;
            kickPointer();
        }, { passive: true });

        // mouse saiu da janela: tudo volta devagar para o lugar
        document.documentElement.addEventListener('mouseleave', () => {
            targetX = 0;
            targetY = 0;
            kickPointer();
        });
    }

    /* =============================================================
       LETREIRO COM CHANTILLY
       O creme é uma faixa no alto das letras mais gotas que descem.
       Tudo passa pelo filtro "goo" (que funde as formas num líquido
       só) e pela máscara das letras (o creme só existe sobre elas).
       A rolagem até o fim da página decide o tamanho das gotas.
       ============================================================= */
    const wordmark = document.querySelector('.wordmark');
    const cream = document.querySelector('.wordmark-cream');

    if (wordmark && cream) {
        const ns = 'http://www.w3.org/2000/svg';
        const CAP_TOP = 62;        // topo das maiúsculas no viewBox
        const BASELINE = 226;      // linha de base do texto
        const COAT = CAP_TOP + 20; // até onde o creme cobre sem escorrer

        // gerador fixo: o creme escorre igual em toda visita
        let seed = 2507;
        const rand = () => {
            seed = (seed * 1664525 + 1013904223) % 4294967296;
            return seed / 4294967296;
        };

        const band = document.createElementNS(ns, 'rect');
        band.setAttribute('x', 0);
        band.setAttribute('y', 0);
        band.setAttribute('width', 1200);
        band.setAttribute('height', COAT);
        cream.appendChild(band);

        // borda ondulada: bolinhas na linha do creme que o goo funde
        for (let x = 4; x < 1200; x += 13 + rand() * 9) {
            const c = document.createElementNS(ns, 'circle');
            c.setAttribute('cx', x.toFixed(1));
            c.setAttribute('cy', (COAT - 2 + rand() * 6).toFixed(1));
            c.setAttribute('r', (6 + rand() * 9).toFixed(1));
            cream.appendChild(c);
        }

        const drips = [];
        // poucas gotas, a maioria curta: o nome precisa continuar legível
        for (let i = 0; i < 30; i++) {
            const x = 8 + rand() * 1184;
            const w = 7 + rand() * 7;
            const max = 14 + Math.pow(rand(), 1.7) * (BASELINE - COAT - 34);
            const delay = rand() * 0.4;
            const body = document.createElementNS(ns, 'rect');
            const tip = document.createElementNS(ns, 'circle');
            body.setAttribute('x', (x - w / 2).toFixed(1));
            body.setAttribute('y', COAT - 8);
            body.setAttribute('width', w.toFixed(1));
            body.setAttribute('rx', (w / 2).toFixed(1));
            tip.setAttribute('cx', x.toFixed(1));
            tip.setAttribute('r', (w * 0.64).toFixed(1));
            cream.appendChild(body);
            cream.appendChild(tip);
            drips.push({ body, tip, max, delay });
        }

        let lastProgress = -1;

        function drawCream(progress) {
            if (Math.abs(progress - lastProgress) < 0.002) return;
            lastProgress = progress;
            drips.forEach(d => {
                const t = Math.min(1, Math.max(0, (progress - d.delay) / (1 - d.delay)));
                // sai devagar, ganha velocidade e assenta: como creme pesado
                const eased = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
                const len = 6 + (d.max - 6) * eased;
                d.body.setAttribute('height', (len + 8).toFixed(1));
                d.tip.setAttribute('cy', (COAT + len - 2).toFixed(1));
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
            // começa quando o letreiro entra pela base da tela e termina
            // no fim da página — a rolagem que sobra é o tempo do creme
            const start = rect.top + window.scrollY - vh + rect.height * 0.25;
            const end = document.documentElement.scrollHeight - vh;
            const span = Math.max(1, end - start);
            drawCream(Math.min(1, Math.max(0, (window.scrollY - start) / span)));
        }

        scrollHooks.push(wordmarkScroll);
        wordmarkScroll();
    }

    /* =============================================================
       CALDA NA ROLAGEM
       Vídeo do Seedance 2.5 que começa no copo sem calda e termina na
       foto do Caramel Macchiato. Os quadros (fundo recortado) ficam no
       sistema de coordenadas do PNG; a posição da rolagem dentro do
       trilho escolhe o quadro, e o seguinte entra misturado com a fração
       que falta. Descer derrama, subir devolve.
       ============================================================= */
    const CALDA = {
        path: 'src/images/calda/',
        frames: 97,
        // em pixels do PNG, já somados os 420px que o canvas tem a mais
        // em cima para caber o fio de caramelo caindo
        rect: [160.14, 0.41, 679.16, 1851.88]
    };

    const caldaSection = document.getElementById('calda');
    const caldaTrack = document.querySelector('.calda-track');
    const caldaVisual = document.querySelector('.calda-visual');
    const caldaCanvas = document.querySelector('.calda-canvas');
    const caldaPhoto = document.querySelector('.calda-photo');
    const caldaSteps = Array.from(document.querySelectorAll('.calda-steps li'));
    const caldaCtx = caldaCanvas ? caldaCanvas.getContext('2d') : null;
    let caldaFrames = null;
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
            caldaSteps.forEach((step, i) => step.classList.toggle('is-on', p >= i * 0.36 - 0.01));
        }
        if (!caldaFrames) return;
        const last = caldaFrames.length - 1;
        const pos = p * last;
        if (Math.abs(pos - caldaDrawn) < 0.01) return;
        caldaDrawn = pos;
        const i = Math.floor(pos);
        const mix = pos - i;
        const [x, y, w, h] = CALDA.rect;
        caldaCtx.clearRect(0, 0, 1024, 1956);
        caldaCtx.globalAlpha = 1;
        caldaCtx.drawImage(caldaFrames[i], x, y, w, h);
        if (mix > 0.02 && i < last) {
            caldaCtx.globalAlpha = mix;
            caldaCtx.drawImage(caldaFrames[i + 1], x, y, w, h);
            caldaCtx.globalAlpha = 1;
        }
    }

    // o canvas guarda só os pixels que a tela mostra (tamanho exibido x
    // densidade da tela), não os 1024x1956 do PNG: menos pixels a pintar
    // por quadro. O desenho continua em coordenadas do PNG via escala
    function sizeCalda() {
        const cssW = caldaCanvas.clientWidth;
        if (!cssW) return;
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        // com contain, o PNG ocupa a altura da caixa: escala = altura / 1956
        const k = Math.min(1, (caldaCanvas.clientHeight * dpr) / 1956);
        caldaCanvas.width = Math.round(1024 * k);
        caldaCanvas.height = Math.round(1956 * k);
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

    function loadCalda() {
        const jobs = [];
        for (let i = 1; i <= CALDA.frames; i++) {
            const img = new Image();
            img.decoding = 'async';
            img.src = CALDA.path + String(i).padStart(3, '0') + '.webp';
            jobs.push(img.decode().then(() =>
                window.createImageBitmap ? createImageBitmap(img) : img));
        }
        Promise.all(jobs).then(frames => {
            caldaFrames = frames;
            const ref = getComputedStyle(caldaPhoto);
            caldaCanvas.style.setProperty('--art-scale', ref.getPropertyValue('--art-scale'));
            caldaCanvas.style.setProperty('--art-shift', ref.getPropertyValue('--art-shift'));
            caldaVisual.classList.add('is-ready');
            sizeCalda();
            window.addEventListener('resize', sizeCalda, { passive: true });
        }).catch(() => {
            // sem os quadros fica a foto final, que já é o estado "com calda"
        });
    }

    if (caldaSection && caldaTrack && !motionOff.matches) {
        // palavra, brilho e passos funcionam mesmo sem os quadros
        scrollHooks.push(caldaScroll);
        caldaScroll();

        if (caldaCtx && CALDA.frames && !saveData && 'IntersectionObserver' in window) {
            // só baixa os quadros quando a seção está chegando
            const caldaObserver = new IntersectionObserver((entries, obs) => {
                if (entries.some(e => e.isIntersecting)) {
                    obs.disconnect();
                    loadCalda();
                }
            }, { rootMargin: '900px 0px' });
            caldaObserver.observe(caldaTrack);
        }
    }

    // primeiro giro: meio segundo depois de a página terminar de carregar
    function firstSpin() {
        window.setTimeout(playSpin, 500);
    }
    if (document.readyState === 'complete') {
        firstSpin();
    } else {
        window.addEventListener('load', firstSpin, { once: true });
    }

    onScroll();
});
