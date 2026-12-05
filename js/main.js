/* ==========================================================================
   R3C Creative Studio — Lógica de interfaz (UI)
   Menú móvil, scroll reveal, tilt 3D, contadores, parallax, partículas,
   sección "Equipo" y galería del Portafolio.
   Se ejecuta una vez el DOM está listo (DOMContentLoaded).
   ========================================================================== */

document.addEventListener('DOMContentLoaded', function() {

    // ── Mobile Menu ──
    const mobileMenuBtn = document.getElementById('mobile-menu-btn');
    const mobileMenu = document.getElementById('mobile-menu');

    function openMenu() {
        mobileMenuBtn.classList.add('open');
        mobileMenu.classList.add('open');
        mobileMenu.inert = false;
        mobileMenu.setAttribute('aria-hidden', 'false');
        mobileMenuBtn.setAttribute('aria-expanded', 'true');
        document.body.style.overflow = 'hidden';
    }

    function closeMenu() {
        mobileMenuBtn.classList.remove('open');
        mobileMenu.classList.remove('open');
        mobileMenu.inert = true;
        mobileMenu.setAttribute('aria-hidden', 'true');
        mobileMenuBtn.setAttribute('aria-expanded', 'false');
        document.body.style.overflow = '';
    }

    mobileMenuBtn.addEventListener('click', () => {
        mobileMenuBtn.classList.contains('open') ? closeMenu() : openMenu();
    });

    mobileMenu.querySelectorAll('a').forEach(link => {
        link.addEventListener('click', closeMenu);
    });

    // ── Navbar scroll ──
    const navbar = document.getElementById('navbar');
    window.addEventListener('scroll', () => {
        navbar.classList.toggle('scrolled', window.scrollY > 20);
    }, { passive: true });

    // ── Scroll Progress ──
    const progressBar = document.getElementById('scroll-progress');
    window.addEventListener('scroll', () => {
        const scrollTop = window.scrollY;
        const docHeight = document.documentElement.scrollHeight - window.innerHeight;
        const progress = (scrollTop / docHeight) * 100;
        progressBar.style.width = progress + '%';
    }, { passive: true });

    // ── Custom Cursor ──
    const cursor = document.getElementById('custom-cursor');
    const isTouch = window.matchMedia('(pointer: coarse)').matches;
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (cursor && !isTouch && !prefersReduced) {
        document.body.classList.add('has-custom-cursor');
        cursor.classList.add('active');

        document.addEventListener('mousemove', (e) => {
            cursor.style.left = e.clientX + 'px';
            cursor.style.top = e.clientY + 'px';
        });

        // Hover effect on interactive elements
        const hoverTargets = document.querySelectorAll('a, button, .tilt-card, .step-node');
        hoverTargets.forEach(el => {
            el.addEventListener('mouseenter', () => cursor.classList.add('hover'));
            el.addEventListener('mouseleave', () => cursor.classList.remove('hover'));
        });

        // Hide cursor when leaving the window
        document.addEventListener('mouseleave', () => {
            cursor.classList.remove('active');
        });
        document.addEventListener('mouseenter', () => {
            cursor.classList.add('active');
        });
    }

    // ── Scroll Reveal (multiple variants) ──
    const revealEls = document.querySelectorAll('.reveal:not(.revealed), .reveal-scale:not(.revealed), .reveal-rotate:not(.revealed)');
    if ('IntersectionObserver' in window && revealEls.length) {
        const revealObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('revealed');
                    revealObserver.unobserve(entry.target);
                }
            });
        }, { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });
        revealEls.forEach(el => revealObserver.observe(el));
    } else {
        revealEls.forEach(el => el.classList.add('revealed'));
    }

    // ── 3D Tilt ──
    const tiltCards = document.querySelectorAll('.tilt-card');
    if (!prefersReduced && !isTouch) {
        tiltCards.forEach(card => {
            const maxTilt = 8;
            card.addEventListener('mousemove', (e) => {
                const rect = card.getBoundingClientRect();
                const px = (e.clientX - rect.left) / rect.width;
                const py = (e.clientY - rect.top) / rect.height;
                const rotateY = (px - 0.5) * maxTilt * 2;
                const rotateX = (0.5 - py) * maxTilt * 2;
                card.style.transform =
                    `perspective(1200px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-4px)`;
                card.style.setProperty('--mx', `${px * 100}%`);
                card.style.setProperty('--my', `${py * 100}%`);
            });
            card.addEventListener('mouseleave', () => {
                card.style.transform = 'perspective(1200px) rotateX(0deg) rotateY(0deg) translateY(0)';
            });
        });
    }

    // ── Spotlight ──
    const spotlightPairs = [
        ['hero-section', 'hero-spotlight'],
        ['servicios', 'servicios-spotlight'],
        ['contacto', 'contacto-spotlight'],
    ];
    if (!isTouch) {
        spotlightPairs.forEach(([sectionId, glowId]) => {
            const section = document.getElementById(sectionId);
            const glow = document.getElementById(glowId);
            if (!section || !glow) return;
            section.addEventListener('mousemove', (e) => {
                const rect = section.getBoundingClientRect();
                const x = ((e.clientX - rect.left) / rect.width) * 100;
                const y = ((e.clientY - rect.top) / rect.height) * 100;
                glow.style.setProperty('--x', `${x}%`);
                glow.style.setProperty('--y', `${y}%`);
            });
        });
    }

    // ── Counters ──
    const counters = document.querySelectorAll('.counter');
    if (counters.length && !prefersReduced) {
        const animateCounter = (el) => {
            const target = parseInt(el.dataset.target, 10) || 0;
            const prefix = el.dataset.prefix || '';
            const suffix = el.dataset.suffix || '';
            const duration = 1400;
            const start = performance.now();

            function step(now) {
                const progress = Math.min((now - start) / duration, 1);
                const eased = 1 - Math.pow(1 - progress, 3);
                el.textContent = prefix + Math.round(eased * target) + suffix;
                if (progress < 1) requestAnimationFrame(step);
            }
            requestAnimationFrame(step);
        };
        if ('IntersectionObserver' in window) {
            const counterObserver = new IntersectionObserver((entries) => {
                entries.forEach(entry => {
                    if (entry.isIntersecting) {
                        animateCounter(entry.target);
                        counterObserver.unobserve(entry.target);
                    }
                });
            }, { threshold: 0.5 });
            counters.forEach(c => counterObserver.observe(c));
        } else {
            counters.forEach(animateCounter);
        }
    }

    // ── Parallax ──
    const parallaxEls = document.querySelectorAll('.parallax-layer');
    if (parallaxEls.length && !prefersReduced) {
        let parallaxTicking = false;

        function updateParallax() {
            const vh = window.innerHeight;
            parallaxEls.forEach(el => {
                const speed = parseFloat(el.dataset.speed || '0.1');
                const rect = el.getBoundingClientRect();
                const centerDelta = (rect.top + rect.height / 2) - vh / 2;
                el.style.transform = `translateY(${centerDelta * speed * -0.2}px)`;
            });
            parallaxTicking = false;
        }
        window.addEventListener('scroll', () => {
            if (!parallaxTicking) {
                requestAnimationFrame(updateParallax);
                parallaxTicking = true;
            }
        }, { passive: true });
        updateParallax();
    }

    // ── ¿Quieres ser parte? → WhatsApp con mensaje prellenado ──
    const joinForm = document.getElementById('join-form');
    if (joinForm) {
        joinForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const nombre = joinForm.nombre.value.trim();
            const contacto = joinForm.contacto.value.trim();
            const portafolio = joinForm.portafolio.value.trim();
            const err = document.getElementById('join-error');
            if (!nombre || !contacto || !portafolio) { err.classList.remove('hidden'); return; }
            err.classList.add('hidden');
            const msg = 'Hola R3C 👋 Quiero ser parte del equipo.\nNombre: ' + nombre + '\nContacto: ' + contacto + '\nPortafolio: ' + portafolio;
            window.open('https://api.whatsapp.com/send/?phone=529842110363&text=' + encodeURIComponent(msg), '_blank', 'noopener');
        });
    }

    // ── Portafolio: galería por categoría (lightbox) ──
    // Cada tarjeta .portfolio-card tiene un <ul data-gallery> con sus fotos.
    // Clic → abre SOLO las fotos de esa categoría. Flechas en desktop,
    // swipe en celular, teclado (← → Esc).
    const lightbox = document.getElementById('portfolio-lightbox');
    if (lightbox) {
        const lbImg = document.getElementById('lightbox-img');
        const lbTitle = document.getElementById('lightbox-title');
        const lbCounter = document.getElementById('lightbox-counter');
        const lbCaption = document.getElementById('lightbox-caption');
        const lbPrev = document.getElementById('lightbox-prev');
        const lbNext = document.getElementById('lightbox-next');
        const lbClose = document.getElementById('lightbox-close');
        let items = [];
        let index = 0;
        let opener = null;

        function render() {
            const item = items[index];
            lbImg.src = item.src;
            lbImg.alt = item.alt;
            lbCaption.textContent = item.alt;
            lbCounter.textContent = items.length > 1 ? (index + 1) + ' / ' + items.length : '';
            const single = items.length < 2;
            lbPrev.classList.toggle('md:flex', !single);
            lbNext.classList.toggle('md:flex', !single);
            // Precarga la siguiente foto
            if (!single) new Image().src = items[(index + 1) % items.length].src;
        }

        function go(step) {
            if (items.length < 2) return;
            index = (index + step + items.length) % items.length;
            render();
        }

        function openGallery(card, trigger) {
            items = Array.from(card.querySelectorAll('[data-gallery] img')).map(img => ({
                src: img.getAttribute('src'),
                alt: img.getAttribute('alt') || ''
            }));
            if (!items.length) return;
            index = 0;
            opener = trigger;
            lbTitle.textContent = trigger.dataset.galleryTitle || '';
            render();
            lightbox.hidden = false;
            document.body.style.overflow = 'hidden';
            requestAnimationFrame(() => lightbox.classList.add('open'));
            lbClose.focus();
        }

        function closeGallery() {
            lightbox.classList.remove('open');
            lightbox.hidden = true;
            document.body.style.overflow = '';
            lbImg.src = 'data:,';
            if (opener) opener.focus();
        }

        document.querySelectorAll('.js-portfolio-open').forEach(btn => {
            btn.addEventListener('click', () => openGallery(btn.closest('.portfolio-card'), btn));
        });

        lbPrev.addEventListener('click', () => go(-1));
        lbNext.addEventListener('click', () => go(1));
        lbClose.addEventListener('click', closeGallery);

        // Clic en el fondo (fuera de la foto y los botones) cierra
        lightbox.addEventListener('click', (e) => {
            if (e.target === lightbox || e.target.tagName === 'FIGURE') closeGallery();
        });

        document.addEventListener('keydown', (e) => {
            if (lightbox.hidden) return;
            if (e.key === 'Escape') closeGallery();
            else if (e.key === 'ArrowLeft') go(-1);
            else if (e.key === 'ArrowRight') go(1);
            else if (e.key === 'Tab') {
                // Mantiene el foco dentro de la galería
                const focusables = Array.from(lightbox.querySelectorAll('button')).filter(b => b.offsetParent !== null);
                const first = focusables[0];
                const last = focusables[focusables.length - 1];
                if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
                else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
            }
        });

        // Swipe en celular
        let lbTouchX = 0;
        let lbTouchY = 0;
        lightbox.addEventListener('touchstart', (e) => {
            lbTouchX = e.touches[0].clientX;
            lbTouchY = e.touches[0].clientY;
        }, { passive: true });
        lightbox.addEventListener('touchend', (e) => {
            const dx = e.changedTouches[0].clientX - lbTouchX;
            const dy = e.changedTouches[0].clientY - lbTouchY;
            if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) go(dx < 0 ? 1 : -1);
            else if (dy > 90 && Math.abs(dy) > Math.abs(dx)) closeGallery(); // deslizar hacia abajo cierra
        }, { passive: true });
    }

    // ── Audiovisual: previews 9:16 (hover/visible) + modal con video completo y sonido ──
    const videoModal = document.getElementById('video-modal');
    const videoTriggers = document.querySelectorAll('.js-video-open');
    if (videoModal && videoTriggers.length) {
        const vmTitle = document.getElementById('video-modal-title');
        const vmPlayer = document.getElementById('video-modal-player');
        const vmPlaceholder = document.getElementById('video-modal-placeholder');
        const vmDesc = document.getElementById('video-modal-desc');
        const vmWa = document.getElementById('video-modal-wa');
        const vmSocial = document.getElementById('video-modal-social');
        const vmSocialLabel = document.getElementById('video-modal-social-label');
        const vmClose = document.getElementById('video-modal-close');
        const previewVideos = [];
        let vmOpener = null;

        function ensurePreviewVideo(card, previewSrc) {
            let vid = card.querySelector('.av-preview-video');
            if (vid || !previewSrc) return vid;
            const frame = card.querySelector('.av-frame');
            if (!frame) return null;
            vid = document.createElement('video');
            vid.className = 'av-preview-video';
            vid.muted = true;
            vid.loop = true;
            vid.playsInline = true;
            vid.preload = 'metadata';
            vid.setAttribute('aria-hidden', 'true');
            vid.src = previewSrc;
            frame.insertBefore(vid, frame.firstChild);
            previewVideos.push({ card, vid });
            return vid;
        }

        function playPreview(card, previewSrc) {
            if (prefersReduced || !previewSrc) return;
            const vid = ensurePreviewVideo(card, previewSrc);
            if (!vid) return;
            vid.play().then(() => card.classList.add('is-playing')).catch(() => {});
        }

        function stopPreview(card) {
            const vid = card.querySelector('.av-preview-video');
            if (!vid) return;
            vid.pause();
            card.classList.remove('is-playing');
        }

        function pauseAllPreviews() {
            previewVideos.forEach(({ card, vid }) => {
                vid.pause();
                card.classList.remove('is-playing');
            });
        }

        const mobilePreviewCards = [];
        videoTriggers.forEach(btn => {
            const card = btn.closest('.av-card');
            const previewSrc = (btn.dataset.videoPreview || '').trim();

            if (card && previewSrc && !prefersReduced) {
                if (isTouch) {
                    mobilePreviewCards.push({ card, previewSrc });
                } else {
                    card.addEventListener('mouseenter', () => playPreview(card, previewSrc));
                    card.addEventListener('mouseleave', () => stopPreview(card));
                    btn.addEventListener('focus', () => playPreview(card, previewSrc));
                    btn.addEventListener('blur', () => stopPreview(card));
                }
            }

            btn.addEventListener('click', () => openVideoModal(btn));
        });

        // En celular: reproduce en silencio solo la tarjeta centrada en pantalla
        if (mobilePreviewCards.length && 'IntersectionObserver' in window) {
            const avObserver = new IntersectionObserver((entries) => {
                entries.forEach(entry => {
                    const item = mobilePreviewCards.find(c => c.card === entry.target);
                    if (!item) return;
                    if (entry.isIntersecting && videoModal.hidden) {
                        playPreview(item.card, item.previewSrc);
                    } else {
                        stopPreview(item.card);
                    }
                });
            }, { threshold: 0.65 });
            mobilePreviewCards.forEach(({ card }) => avObserver.observe(card));
        }

        function openVideoModal(trigger) {
            pauseAllPreviews();
            vmOpener = trigger;
            const title = trigger.dataset.videoTitle || 'Audiovisual';
            const subtitle = trigger.dataset.videoSubtitle || '';
            const fullSrc = (trigger.dataset.videoFull || '').trim();
            const posterSrc = (trigger.dataset.videoPoster || '').trim();
            const socialUrl = (trigger.dataset.videoSocial || '').trim();
            const socialLabel = trigger.dataset.videoSocialLabel || 'Ver en Instagram';

            vmTitle.textContent = title;
            const waText = 'Hola R3C 👋 Vi su categoría de ' + title + ' en Audiovisual y me gustaría cotizar videos para mi marca.';
            vmWa.href = 'https://api.whatsapp.com/send/?phone=529842110363&text=' + encodeURIComponent(waText);

            if (socialUrl) {
                vmSocial.href = socialUrl;
                vmSocialLabel.textContent = socialLabel;
                vmSocial.hidden = false;
            } else {
                vmSocial.hidden = true;
            }

            if (fullSrc) {
                vmPlaceholder.hidden = true;
                vmPlayer.hidden = false;
                if (posterSrc) vmPlayer.poster = posterSrc;
                else vmPlayer.removeAttribute('poster');
                vmPlayer.src = fullSrc;
                vmPlayer.muted = false;
                vmPlayer.load();
                vmPlayer.play().catch(() => {});
            } else {
                vmPlayer.pause();
                vmPlayer.removeAttribute('src');
                vmPlayer.hidden = true;
                vmPlaceholder.hidden = false;
                vmDesc.textContent = subtitle;
            }

            videoModal.hidden = false;
            document.body.style.overflow = 'hidden';
            requestAnimationFrame(() => videoModal.classList.add('open'));
            vmClose.focus();
        }

        function closeVideoModal() {
            videoModal.classList.remove('open');
            videoModal.hidden = true;
            document.body.style.overflow = '';
            vmPlayer.pause();
            vmPlayer.removeAttribute('src');
            vmPlayer.load();
            if (vmOpener) vmOpener.focus();
        }

        vmClose.addEventListener('click', closeVideoModal);
        videoModal.addEventListener('click', (e) => {
            if (e.target === videoModal) closeVideoModal();
        });

        document.addEventListener('keydown', (e) => {
            if (videoModal.hidden) return;
            if (e.key === 'Escape') closeVideoModal();
            else if (e.key === 'Tab') {
                const focusables = Array.from(videoModal.querySelectorAll('button, a[href], video')).filter(el => !el.hidden && el.offsetParent !== null);
                if (!focusables.length) return;
                const first = focusables[0];
                const last = focusables[focusables.length - 1];
                if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
                else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
            }
        });
    }

});