// Apparition progressive des compétences et des projets au défilement.
// Chargé dans le <head> sans defer : la classe .js est posée avant le premier rendu,
// donc rien ne clignote. Sans JS (ou sans IntersectionObserver), tout reste visible.
'use strict';

(() => {
    if (!('IntersectionObserver' in window)) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    document.documentElement.classList.add('js');

    document.addEventListener('DOMContentLoaded', () => {
        const observer = new IntersectionObserver((entries) => {
            for (const entry of entries) {
                if (!entry.isIntersecting) continue;
                entry.target.classList.add('is-revealed');
                observer.unobserve(entry.target);
            }
        }, { threshold: 0.15 });

        document.querySelectorAll('[data-reveal]').forEach(el => observer.observe(el));
    });
})();
