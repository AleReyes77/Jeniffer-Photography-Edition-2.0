
(function() {
    'use strict';
    
    // Esperar a que el DOM esté listo
    document.addEventListener('DOMContentLoaded', init);
    
    function init() {
        initImageFallbacks();
        initNavigation();
        initActiveNavOnScroll();
        initHeroScroll();
        initFadeInObserver();
        initCards();
        initForm();
    }
    
    // ===== IMÁGENES DE RESPALDO =====
    // Antes era un onerror en cada etiqueta; así la política de seguridad puede prohibir código en línea.
    function initImageFallbacks() {
        document.querySelectorAll('img[data-respaldo]').forEach(img => {
            const usarRespaldo = () => { img.src = img.dataset.respaldo; };
            if (img.complete && img.naturalWidth === 0) usarRespaldo();
            else img.addEventListener('error', usarRespaldo, { once: true });
        });
    }
    
    // ===== NAVEGACIÓN HAMBURGUESA =====
    function initNavigation() {
        const hamburger = document.getElementById('hamburger');
        const navLinks = document.getElementById('navLinks');
        
        if (!hamburger || !navLinks) return;
        
        hamburger.addEventListener('click', (e) => {
            e.stopPropagation();
            hamburger.classList.toggle('active');
            navLinks.classList.toggle('active');
        });
        
        // Cerrar menú al hacer clic en un enlace
        document.querySelectorAll('.nav-link').forEach(link => {
            link.addEventListener('click', () => {
                hamburger.classList.remove('active');
                navLinks.classList.remove('active');
            });
        });
        
        // Cerrar menú al hacer clic fuera
        document.addEventListener('click', (e) => {
            if (navLinks.classList.contains('active') && 
                !navLinks.contains(e.target) && 
                !hamburger.contains(e.target)) {
                hamburger.classList.remove('active');
                navLinks.classList.remove('active');
            }
        });
    }
    
    // ===== NAVEGACIÓN ACTIVA BASADA EN SCROLL =====
    function initActiveNavOnScroll() {
        const sections = document.querySelectorAll('section[id]');
        const navLinks = document.querySelectorAll('.nav-link');
        
        if (sections.length === 0 || navLinks.length === 0) return;
        
        window.addEventListener('scroll', () => {
            let current = '';
            const scrollPosition = window.scrollY + 100;
            
            sections.forEach(section => {
                const sectionTop = section.offsetTop;
                const sectionHeight = section.clientHeight;
                
                if (scrollPosition >= sectionTop && scrollPosition < sectionTop + sectionHeight) {
                    current = section.getAttribute('id');
                }
            });
            
            navLinks.forEach(link => {
                link.classList.remove('active');
                const href = link.getAttribute('href').substring(1);
                if (href === current) {
                    link.classList.add('active');
                }
            });
        });
    }
    
    // ===== EFECTO DE DESLIZAMIENTO DEL HERO =====
    function initHeroScroll() {
        const heroSection = document.querySelector('.hero-cinematic');
        const portfolioSection = document.getElementById('portfolio');
        
        if (!heroSection || !portfolioSection) return;
        
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    heroSection.classList.add('hide-up');
                } else {
                    if (entry.boundingClientRect.top > 0) {
                        heroSection.classList.remove('hide-up');
                    }
                }
            });
        }, { threshold: 0.1 });
        
        observer.observe(portfolioSection);
    }
    
    // ===== INTERSECCIÓN PARA FADE-IN DE SECCIONES =====
    function initFadeInObserver() {
        const fadeElements = document.querySelectorAll('.fade-in');
        
        if (fadeElements.length === 0) return;
        
        const fadeObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('visible');
                    fadeObserver.unobserve(entry.target);
                }
            });
        }, { threshold: 0.2 });
        
        fadeElements.forEach(el => fadeObserver.observe(el));
    }
    
    // ===== EFECTO DE TARJETAS (PORTFOLIO) =====
    function initCards() {
        const cards = document.getElementsByClassName('card');
        const cover = document.getElementById('cover');
        const openContent = document.getElementById('open-content');
        const openContentText = document.getElementById('open-content-text');
        const openContentImage = document.getElementById('open-content-image');
        const closeContent = document.getElementById('close-content');
        
        if (!cards.length || !cover || !openContent || !closeContent) return;
        
        let pageIsOpen = false;
        let windowWidth = window.innerWidth;
        let windowHeight = window.innerHeight;
        let currentCard = null;
        
        const descriptions = {
            1: '<p>Serie "Sueños de Medianoche": Retratos que exploran la dualidad entre la vigilia y el sueño. El morado profundo evoca misterio y la iluminación lateral crea sombras alargadas que esconden secretos.</p><p>Modelo: Valentina Rossi. Esta serie fue publicada en Vogue Italia Online.</p>',
            2: '<p>Naturaleza muerta con un toque contemporáneo. Flores preservadas en tonos púrpura y objetos de vidrio que refractan la luz creando un ambiente casi irreal.</p><p>Inspirado en la fotografía holandesa del siglo XVII, con una paleta de color neovioleta.</p>',
            3: '<p>Alta costura en escenarios urbanos. Vestidos de diseñadores emergentes contrastan con la arquitectura brutalista de la ciudad. El viento y el movimiento son protagonistas.</p><p>Colaboración con el diseñador Carlos García para la Semana de la Moda de Madrid.</p>',
            4: '<p>Editorial oscura para la revista "Noir". Modelos con maquillaje dramático y vestimenta de cuero y terciopelo. La iluminación de claroscuro remite al cine expresionista alemán.</p><p>Fotografiado en estudio con fondos pintados a mano y efectos de humo morado.</p>'
        };
        
        function attachListeners() {
            for (let i = 0; i < cards.length; i++) {
                cards[i].addEventListener('click', (e) => {
                    e.preventDefault();
                    const card = e.target.closest('.card');
                    if (!card || pageIsOpen) return;
                    const cardId = card.dataset.id || (i + 1).toString();
                    onCardClick(card, cardId);
                });
            }
            
            closeContent.addEventListener('click', (e) => {
                e.preventDefault();
                onCloseClick();
            });
            
            window.addEventListener('resize', () => {
                windowWidth = window.innerWidth;
                windowHeight = window.innerHeight;
                if (pageIsOpen && currentCard) {
                    const pos = currentCard.getBoundingClientRect();
                    setCoverPos(pos);
                    scaleCoverToWindow(pos);
                }
            });
        }
        
        function onCardClick(card, cardId) {
            if (pageIsOpen) return;
            
            currentCard = card;
            card.classList.add('clicked');
            animateOtherCards(card, true);
            
            setTimeout(() => animateCoverUp(card, cardId), 500);
            openContent.classList.add('open');
        }
        
        function animateCoverUp(card, cardId) {
            const cardPos = card.getBoundingClientRect();
            const cardStyle = getComputedStyle(card);
            
            setCoverPos(cardPos);
            cover.style.backgroundColor = cardStyle.backgroundColor;
            scaleCoverToWindow(cardPos);
            
            const title = card.querySelector('h1')?.textContent || 'Jeniffer Photography';
            const description = descriptions[cardId] || descriptions[1];
            
            openContentText.innerHTML = description; // textos fijos de este archivo
            const heading = document.createElement('h1');
            heading.textContent = title;
            openContentText.prepend(heading);
            openContentImage.src = card.querySelector('img')?.src || '';
            
            setTimeout(() => {
                window.scrollTo({ top: 0, behavior: 'smooth' });
                pageIsOpen = true;
            }, 300);
        }
        
        function animateCoverBack(card) {
            const cardPos = card.getBoundingClientRect();
            setCoverPos(cardPos);
            scaleCoverToWindow(cardPos);
            cover.style.transform = 'scaleX(1) scaleY(1) translate3d(0,0,0)';
            
            setTimeout(() => {
                openContentText.innerHTML = '';
                openContentImage.src = '';
                cover.style.width = '0px';
                cover.style.height = '0px';
                pageIsOpen = false;
                currentCard.classList.remove('clicked');
            }, 310);
        }
        
        function setCoverPos(pos) {
            cover.style.left = pos.left + 'px';
            cover.style.top = pos.top + 'px';
            cover.style.width = pos.width + 'px';
            cover.style.height = pos.height + 'px';
        }
        
        function scaleCoverToWindow(pos) {
            const scaleX = windowWidth / pos.width;
            const scaleY = windowHeight / pos.height;
            const offsetX = (windowWidth / 2 - pos.width / 2 - pos.left) / scaleX;
            const offsetY = (windowHeight / 2 - pos.height / 2 - pos.top) / scaleY;
            cover.style.transform = `scaleX(${scaleX}) scaleY(${scaleY}) translate3d(${offsetX}px, ${offsetY}px, 0px)`;
        }
        
        function onCloseClick() {
            if (!pageIsOpen || !currentCard) return;
            
            openContent.classList.remove('open');
            animateCoverBack(currentCard);
            animateOtherCards(currentCard, false);
        }
        
        function animateOtherCards(card, out) {
            let delay = 100;
            for (let i = 0; i < cards.length; i++) {
                if (cards[i] === card) continue;
                if (out) {
                    setTimeout(() => cards[i].classList.add('out'), delay);
                } else {
                    setTimeout(() => cards[i].classList.remove('out'), delay);
                }
                delay += 100;
            }
        }
        
        attachListeners();
        windowWidth = window.innerWidth;
        windowHeight = window.innerHeight;
    }
    
    // ===== FORMULARIO DE CONTACTO =====
    function initForm() {
        const form = document.getElementById('contactForm');
        
        if (!form) return;
        
        form.addEventListener('submit', (e) => {
            e.preventDefault();
            
            const name = document.getElementById('name');
            const email = document.getElementById('email');
            const message = document.getElementById('message');
            
            if (!name.value.trim() || !email.value.trim() || !message.value.trim()) {
                alert('Por favor completa todos los campos');
                return;
            }
            
            if (!email.value.includes('@') || !email.value.includes('.')) {
                alert('Por favor ingresa un email válido');
                return;
            }
            
            alert('✨ Mensaje enviado con éxito. Te contactaré pronto.');
            form.reset();
        });
    }
})();