(function () {
    'use strict';

    var docEl = document.documentElement;
    if (docEl.dataset.motionReady === 'true') return;
    docEl.dataset.motionReady = 'true';

    var hiddenSelectors = [
        '#navbar',
        '#hero > *',
        'section.scroll-mt-24 > div.border-b',
        '.studio-card',
        'footer .max-w-6xl > *'
    ];

    function all(selector, context) {
        return Array.prototype.slice.call((context || document).querySelectorAll(selector));
    }

    function showAll() {
        docEl.classList.remove('js-anim');
        hiddenSelectors.forEach(function (selector) {
            all(selector).forEach(function (element) {
                element.style.opacity = '';
                element.style.visibility = '';
                element.style.transform = '';
            });
        });
    }

    var reducedMotion = false;
    try {
        reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    } catch (e) {}

    if (!docEl.classList.contains('js-anim') || typeof window.gsap === 'undefined' || reducedMotion) {
        showAll();
        return;
    }

    try {
        if (typeof window.ScrollTrigger !== 'undefined') {
            window.gsap.registerPlugin(window.ScrollTrigger);
        }
        initMotion(window.gsap);
    } catch (error) {
        showAll();
        if (window.console) console.warn('[gsap]', error);
    }

    function initMotion(gsap) {
        var ScrollTrigger = window.ScrollTrigger;
        var canHover = window.matchMedia && window.matchMedia('(hover: hover)').matches;

        // Brand motion: animated name, soft spotlight and a staged hero entrance.
        var heroName = document.querySelector('#hero h1 span');
        if (heroName) heroName.classList.add('hero-name');

        var intro = gsap.timeline({ defaults: { ease: 'power4.out' } });
        intro.from('#navbar', { autoAlpha: 0, y: -64, duration: 0.8 })
            .from('#hero > *', { autoAlpha: 0, y: 42, duration: 0.9, stagger: 0.09 }, 0.18)
            .set('#hero a', { autoAlpha: 0, y: 22, scale: 0.94 })
            .to('#hero a', { autoAlpha: 1, y: 0, scale: 1, duration: 0.7, stagger: 0.085, ease: 'back.out(1.7)' }, 0.9);

        // Scroll progress is scrubbed directly by ScrollTrigger.
        var progressLine = document.getElementById('scrollProgress');
        if (progressLine && ScrollTrigger) {
            gsap.to(progressLine, {
                width: '100%',
                ease: 'none',
                scrollTrigger: { trigger: document.body, start: 'top top', end: 'bottom bottom', scrub: 0.18 }
            });
        }

        // Section titles slide in when their section enters the viewport.
        all('section.scroll-mt-24').forEach(function (section) {
            var header = section.querySelector(':scope > div.border-b');
            if (!header || !ScrollTrigger) return;
            gsap.from(header, {
                autoAlpha: 0,
                x: -30,
                duration: 0.82,
                ease: 'power4.out',
                scrollTrigger: { trigger: header, start: 'top 88%', once: true }
            });
        });

        // Every card cascades in, then reacts to the pointer with lift, glow and sheen.
        all('.studio-card').forEach(function (card, index) {
            if (ScrollTrigger) {
                gsap.from(card, {
                    autoAlpha: 0,
                    y: 52,
                    scale: 0.975,
                    duration: 0.9,
                    delay: (index % 4) * 0.085,
                    ease: 'power4.out',
                    scrollTrigger: { trigger: card, start: 'top 90%', once: true }
                });
            } else {
                gsap.from(card, { autoAlpha: 0, y: 52, duration: 0.9, ease: 'power4.out' });
            }

            card.addEventListener('pointermove', function (event) {
                var rect = card.getBoundingClientRect();
                card.style.setProperty('--card-x', ((event.clientX - rect.left) / rect.width * 100) + '%');
                card.style.setProperty('--card-y', ((event.clientY - rect.top) / rect.height * 100) + '%');
            }, { passive: true });

            if (canHover) {
                card.addEventListener('mouseenter', function () {
                    gsap.to(card, { scale: 1.015, y: -6, duration: 0.36, ease: 'power2.out', overwrite: 'auto' });
                });
                card.addEventListener('mouseleave', function () {
                    gsap.to(card, { scale: 1, y: 0, duration: 0.52, ease: 'power2.out', overwrite: 'auto' });
                });
            }
        });

        // Profile tags and skill badges pop in with ScrollTrigger staggered callbacks.
        all('#about .tag-pill').forEach(function (tag, index) {
            if (!ScrollTrigger) return;
            gsap.from(tag, {
                autoAlpha: 0,
                y: 12,
                scale: 0.86,
                duration: 0.5,
                delay: index * 0.055,
                ease: 'back.out(1.7)',
                scrollTrigger: { trigger: tag, start: 'top 92%', once: true }
            });
        });

        all('#skills .tag-pill').forEach(function (tag, index) {
            if (!ScrollTrigger) return;
            gsap.from(tag, {
                autoAlpha: 0,
                y: 10,
                scale: 0.88,
                duration: 0.52,
                delay: (index % 4) * 0.07,
                ease: 'back.out(1.7)',
                scrollTrigger: { trigger: tag, start: 'top 92%', once: true }
            });
        });

        // Skill icons float at different rhythms instead of using a single synchronized loop.
        all('#skills .studio-card > div.w-10').forEach(function (icon, index) {
            gsap.fromTo(icon,
                { y: -7, rotation: -3 },
                { y: 7, rotation: 3, duration: 1.9 + (index % 3) * 0.32, delay: index * 0.12, repeat: -1, yoyo: true, ease: 'sine.inOut' }
            );
        });

        // Contact icons bounce only on hover so the resting page stays calm.
        all('#contact .studio-card').forEach(function (card) {
            var icon = card.querySelector('i');
            if (!icon || !canHover) return;
            card.addEventListener('mouseenter', function () {
                gsap.to(icon, { rotation: 8, scale: 1.13, y: -4, duration: 0.42, ease: 'back.out(1.7)', overwrite: 'auto' });
            });
            card.addEventListener('mouseleave', function () {
                gsap.to(icon, { rotation: 0, scale: 1, y: 0, duration: 0.35, ease: 'power2.out', overwrite: 'auto' });
            });
        });

        // Magnetic-feeling links: the cursor nudges buttons without changing layout.
        all('#hero a, #projects a, #contact a').forEach(function (link) {
            if (!canHover) return;
            var moveX = gsap.quickTo(link, 'x', { duration: 0.26, ease: 'power2.out' });
            var moveY = gsap.quickTo(link, 'y', { duration: 0.26, ease: 'power2.out' });
            link.addEventListener('pointermove', function (event) {
                var rect = link.getBoundingClientRect();
                moveX((event.clientX - (rect.left + rect.width / 2)) * 0.08);
                moveY((event.clientY - (rect.top + rect.height / 2)) * 0.08);
            });
            link.addEventListener('pointerleave', function () {
                gsap.to(link, { x: 0, y: 0, duration: 0.55, ease: 'elastic.out(1, 0.55)' });
            });
        });

        // Footer arrives last with its own staggered reveal.
        if (ScrollTrigger) {
            gsap.from('footer .max-w-6xl > *', {
                autoAlpha: 0,
                y: 24,
                duration: 0.72,
                stagger: 0.12,
                ease: 'power4.out',
                scrollTrigger: { trigger: 'footer', start: 'top 92%', once: true }
            });
        }

        // Pointer-following ambient spotlight, throttled to one paint per frame.
        var pointerFrame = null;
        document.addEventListener('pointermove', function (event) {
            if (pointerFrame) return;
            pointerFrame = window.requestAnimationFrame(function () {
                docEl.style.setProperty('--cursor-x', event.clientX + 'px');
                docEl.style.setProperty('--cursor-y', event.clientY + 'px');
                pointerFrame = null;
            });
        }, { passive: true });

        // The fixed nav slides away while reading down and returns when reading up.
        var nav = document.getElementById('navbar');
        var lastScrollY = window.scrollY;
        var scrollFrame = null;
        window.addEventListener('scroll', function () {
            if (scrollFrame) return;
            scrollFrame = window.requestAnimationFrame(function () {
                var currentY = window.scrollY;
                if (nav && currentY > 180 && currentY > lastScrollY + 5) {
                    gsap.to(nav, { yPercent: -110, autoAlpha: 0.3, duration: 0.25, overwrite: 'auto' });
                } else if (nav && currentY < lastScrollY - 5) {
                    gsap.to(nav, { yPercent: 0, autoAlpha: 1, duration: 0.32, overwrite: 'auto' });
                }
                lastScrollY = currentY;
                scrollFrame = null;
            });
        }, { passive: true });

        // Theme toggle and back-to-top button each get a small GSAP feedback animation.
        var themeToggle = document.getElementById('themeToggle');
        var themeIcon = document.getElementById('themeIcon');
        if (themeToggle && themeIcon) {
            themeToggle.addEventListener('click', function () {
                gsap.fromTo(themeIcon, { rotation: 0, scale: 1 }, { rotation: 180, scale: 0.72, duration: 0.24, ease: 'power2.in', yoyo: true, repeat: 1 });
            });
        }

        var backToTop = document.getElementById('backToTop');
        if (backToTop) {
            backToTop.addEventListener('click', function () {
                var icon = backToTop.querySelector('i');
                if (icon) gsap.fromTo(icon, { y: 0 }, { y: -7, duration: 0.26, ease: 'power2.out', yoyo: true, repeat: 1 });
            });
        }

        if (ScrollTrigger) ScrollTrigger.refresh();
    }
})();
