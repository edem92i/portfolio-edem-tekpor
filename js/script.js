/* =====================================================================
   PORTFOLIO — TEKPOR Edem Mawulolo
   Script principal (JavaScript Vanilla)
   Sommaire :
     1. Utilitaires
     2. Écran de chargement
     3. Curseur personnalisé
     4. Navigation (scroll, menu mobile, lien actif)
     5. Défilement doux (liens data-scroll)
     6. Effet machine à écrire (hero)
     7. Fond animé "réseau" (canvas)
     8. Révélation au scroll (IntersectionObserver)
     9. Compteurs animés (statistiques)
    10. Barres de compétences animées
    11. Bouton retour en haut
    12. Galerie + Lightbox
    13. Formulaire de contact
    14. Année du footer
   ===================================================================== */

(() => {
  'use strict';

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isTouchDevice = window.matchMedia('(hover: none), (pointer: coarse)').matches;

  /* -------------------------------------------------------------------
     1. UTILITAIRES
  ------------------------------------------------------------------- */
  const $ = (selector, scope = document) => scope.querySelector(selector);
  const $$ = (selector, scope = document) => Array.from(scope.querySelectorAll(selector));

  const clamp = (value, min, max) => Math.min(Math.max(value, min), max);

  /* -------------------------------------------------------------------
     2. ÉCRAN DE CHARGEMENT
  ------------------------------------------------------------------- */
  function initLoader() {
    const loader = $('#loader');
    if (!loader) return;

    const hide = () => {
      loader.classList.add('is-hidden');
      document.body.classList.remove('is-loading');
    };

    // Durée minimale pour laisser l'animation du système se jouer,
    // mais on n'attend jamais plus que le chargement réel de la page.
    const minDelay = prefersReducedMotion ? 150 : 1100;
    window.addEventListener('load', () => setTimeout(hide, minDelay));
    // Filet de sécurité si l'événement "load" tarde (ex. police lente)
    setTimeout(hide, 4000);
  }

  /* -------------------------------------------------------------------
     3. CURSEUR PERSONNALISÉ
  ------------------------------------------------------------------- */
  function initCustomCursor() {
    if (isTouchDevice || prefersReducedMotion) return;

    const dot = $('#cursorDot');
    const ring = $('#cursorRing');
    if (!dot || !ring) return;

    document.body.classList.add('has-custom-cursor');

    let mouseX = window.innerWidth / 2;
    let mouseY = window.innerHeight / 2;
    let ringX = mouseX;
    let ringY = mouseY;

    window.addEventListener('mousemove', (e) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      dot.style.left = `${mouseX}px`;
      dot.style.top = `${mouseY}px`;
    });

    // Le halo suit avec un léger retard (lerp) pour un effet fluide
    function animateRing() {
      ringX += (mouseX - ringX) * 0.18;
      ringY += (mouseY - ringY) * 0.18;
      ring.style.left = `${ringX}px`;
      ring.style.top = `${ringY}px`;
      requestAnimationFrame(animateRing);
    }
    requestAnimationFrame(animateRing);

    const interactiveSelector = 'a, button, input, textarea, .gallery__item, [data-cursor-hover]';
    document.addEventListener('mouseover', (e) => {
      if (e.target.closest(interactiveSelector)) ring.classList.add('is-active');
    });
    document.addEventListener('mouseout', (e) => {
      if (e.target.closest(interactiveSelector)) ring.classList.remove('is-active');
    });
  }

  /* -------------------------------------------------------------------
     4. NAVIGATION
  ------------------------------------------------------------------- */
  function initNav() {
    const nav = $('#siteNav');
    const toggle = $('#navToggle');
    const menu = $('#navMenu');
    const links = $$('.nav__link');

    if (nav) {
      const onScroll = () => nav.classList.toggle('is-scrolled', window.scrollY > 12);
      onScroll();
      window.addEventListener('scroll', onScroll, { passive: true });
    }

    if (toggle && menu) {
      const closeMenu = () => {
        toggle.classList.remove('is-open');
        menu.classList.remove('is-open');
        toggle.setAttribute('aria-expanded', 'false');
        toggle.setAttribute('aria-label', 'Ouvrir le menu');
      };
      const openMenu = () => {
        toggle.classList.add('is-open');
        menu.classList.add('is-open');
        toggle.setAttribute('aria-expanded', 'true');
        toggle.setAttribute('aria-label', 'Fermer le menu');
      };
      toggle.addEventListener('click', () => {
        menu.classList.contains('is-open') ? closeMenu() : openMenu();
      });
      links.forEach((link) => link.addEventListener('click', closeMenu));
      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') closeMenu();
      });
    }

    // Mise en surbrillance du lien actif selon la section visible
    const sections = $$('main section[id]');
    if (sections.length && links.length) {
      const spy = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            const link = links.find((l) => l.getAttribute('href') === `#${entry.target.id}`);
            if (!link) return;
            if (entry.isIntersecting) {
              links.forEach((l) => l.classList.remove('is-active'));
              link.classList.add('is-active');
            }
          });
        },
        { rootMargin: '-45% 0px -50% 0px', threshold: 0 }
      );
      sections.forEach((section) => spy.observe(section));
    }
  }

  /* -------------------------------------------------------------------
     5. DÉFILEMENT DOUX
  ------------------------------------------------------------------- */
  function initSmoothScroll() {
    $$('a[href^="#"]').forEach((link) => {
      link.addEventListener('click', (e) => {
        const targetId = link.getAttribute('href');
        if (!targetId || targetId === '#') {
          // Lien non encore branché (ex. GitHub / Démo / réseaux sociaux à venir) :
          // on évite le saut en haut de page provoqué par le comportement par défaut.
          e.preventDefault();
          return;
        }
        const target = $(targetId);
        if (!target) return;
        e.preventDefault();
        target.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth', block: 'start' });
      });
    });
  }

  /* -------------------------------------------------------------------
     6. EFFET MACHINE À ÉCRIRE
  ------------------------------------------------------------------- */
  function initTypewriter() {
    const el = $('#typewriter');
    if (!el) return;

    const phrases = [
      'Administrateur Système',
      'Développeur Web',
      'Passionné de Cybersécurité',
      'Étudiant en Systèmes et Réseaux',
    ];

    if (prefersReducedMotion) {
      el.textContent = phrases[0];
      return;
    }

    let phraseIndex = 0;
    let charIndex = 0;
    let isDeleting = false;

    function tick() {
      const current = phrases[phraseIndex];

      if (isDeleting) {
        charIndex -= 1;
      } else {
        charIndex += 1;
      }

      el.textContent = current.slice(0, charIndex);

      let delay = isDeleting ? 45 : 85;

      if (!isDeleting && charIndex === current.length) {
        delay = 1600;
        isDeleting = true;
      } else if (isDeleting && charIndex === 0) {
        isDeleting = false;
        phraseIndex = (phraseIndex + 1) % phrases.length;
        delay = 300;
      }

      setTimeout(tick, delay);
    }

    tick();
  }

  /* -------------------------------------------------------------------
     7. FOND ANIMÉ "RÉSEAU" (canvas)
  ------------------------------------------------------------------- */
  function initNetworkCanvas() {
    const canvas = $('#networkCanvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const hero = canvas.closest('.hero');

    let width, height, nodes;
    const NODE_COUNT = prefersReducedMotion ? 0 : 46;
    const LINK_DIST = 130;

    function resize() {
      width = canvas.width = hero.offsetWidth * devicePixelRatio;
      height = canvas.height = hero.offsetHeight * devicePixelRatio;
      canvas.style.width = `${hero.offsetWidth}px`;
      canvas.style.height = `${hero.offsetHeight}px`;
    }

    function makeNodes() {
      nodes = Array.from({ length: NODE_COUNT }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.35 * devicePixelRatio,
        vy: (Math.random() - 0.5) * 0.35 * devicePixelRatio,
      }));
    }

    function step() {
      ctx.clearRect(0, 0, width, height);

      nodes.forEach((n) => {
        n.x += n.vx;
        n.y += n.vy;
        if (n.x < 0 || n.x > width) n.vx *= -1;
        if (n.y < 0 || n.y > height) n.vy *= -1;
      });

      for (let i = 0; i < nodes.length; i++) {
        for (let j = i + 1; j < nodes.length; j++) {
          const a = nodes[i];
          const b = nodes[j];
          const dx = a.x - b.x;
          const dy = a.y - b.y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          const maxDist = LINK_DIST * devicePixelRatio;
          if (dist < maxDist) {
            ctx.strokeStyle = `rgba(79, 140, 255, ${0.16 * (1 - dist / maxDist)})`;
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
          }
        }
      }

      nodes.forEach((n) => {
        ctx.fillStyle = 'rgba(139, 124, 246, 0.55)';
        ctx.beginPath();
        ctx.arc(n.x, n.y, 1.6 * devicePixelRatio, 0, Math.PI * 2);
        ctx.fill();
      });

      requestAnimationFrame(step);
    }

    resize();
    if (NODE_COUNT > 0) {
      makeNodes();
      requestAnimationFrame(step);
    }

    let resizeTimer;
    window.addEventListener('resize', () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => {
        resize();
        if (NODE_COUNT > 0) makeNodes();
      }, 200);
    });
  }

  /* -------------------------------------------------------------------
     8. RÉVÉLATION AU SCROLL
  ------------------------------------------------------------------- */
  function initScrollReveal() {
    const items = $$('[data-reveal]');
    if (!items.length) return;

    if (prefersReducedMotion) {
      items.forEach((el) => el.classList.add('is-visible'));
      return;
    }

    // Décalage progressif des éléments regroupés (cartes, listes) pour un effet en cascade
    const groups = new Map();
    items.forEach((el) => {
      const parent = el.parentElement;
      const list = groups.get(parent) || [];
      list.push(el);
      groups.set(parent, list);
    });
    groups.forEach((list) => {
      list.forEach((el, i) => {
        el.style.setProperty('--reveal-delay', `${Math.min(i * 0.08, 0.4)}s`);
      });
    });

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.15, rootMargin: '0px 0px -60px 0px' }
    );

    items.forEach((el) => observer.observe(el));
  }

  /* -------------------------------------------------------------------
     9. COMPTEURS ANIMÉS
  ------------------------------------------------------------------- */
  function initCounters() {
    const counters = $$('.stat__num');
    if (!counters.length) return;

    function animateCounter(el) {
      const target = parseInt(el.dataset.count, 10) || 0;
      if (prefersReducedMotion) {
        el.textContent = target;
        return;
      }
      const duration = 1400;
      const start = performance.now();

      function frame(now) {
        const progress = clamp((now - start) / duration, 0, 1);
        const eased = 1 - Math.pow(1 - progress, 3); // ease-out cubic
        el.textContent = Math.round(eased * target);
        if (progress < 1) requestAnimationFrame(frame);
      }
      requestAnimationFrame(frame);
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            animateCounter(entry.target);
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.6 }
    );

    counters.forEach((el) => observer.observe(el));
  }

  /* -------------------------------------------------------------------
     10. BARRES DE COMPÉTENCES ANIMÉES
  ------------------------------------------------------------------- */
  function initSkillBars() {
    const skills = $$('.skill');
    if (!skills.length) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const fill = $('.skill-bar__fill', entry.target);
            const level = clamp(parseInt(entry.target.dataset.level, 10) || 0, 0, 100);
            if (fill) fill.style.width = `${level}%`;
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.4 }
    );

    skills.forEach((el) => observer.observe(el));
  }

  /* -------------------------------------------------------------------
     11. BOUTON RETOUR EN HAUT
  ------------------------------------------------------------------- */
  function initBackToTop() {
    const btn = $('#backToTop');
    if (!btn) return;

    window.addEventListener(
      'scroll',
      () => btn.classList.toggle('is-visible', window.scrollY > 600),
      { passive: true }
    );

    btn.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
    });
  }

  /* -------------------------------------------------------------------
     12. GALERIE + LIGHTBOX
  ------------------------------------------------------------------- */
  function initLightbox() {
    const items = $$('.gallery__item');
    const lightbox = $('#lightbox');
    if (!items.length || !lightbox) return;

    const frame = $('#lightboxFrame');
    const icon = $('#lightboxIcon');
    const caption = $('#lightboxCaption');
    const closeBtn = $('#lightboxClose');
    const prevBtn = $('#lightboxPrev');
    const nextBtn = $('#lightboxNext');

    let currentIndex = 0;
    let lastFocused = null;

    function render(index) {
      currentIndex = (index + items.length) % items.length;
      const item = items[currentIndex];
      const iconClass = $('i', item)?.className || 'fa-solid fa-image';

      frame.style.setProperty('--thumb-a', getComputedStyle(item).getPropertyValue('--thumb-a'));
      frame.style.setProperty('--thumb-b', getComputedStyle(item).getPropertyValue('--thumb-b'));
      icon.className = iconClass;
      caption.textContent = item.dataset.caption || '';
    }

    function open(index) {
      lastFocused = document.activeElement;
      render(index);
      lightbox.classList.add('is-open');
      lightbox.setAttribute('aria-hidden', 'false');
      closeBtn.focus();
      document.body.style.overflow = 'hidden';
    }

    function close() {
      lightbox.classList.remove('is-open');
      lightbox.setAttribute('aria-hidden', 'true');
      document.body.style.overflow = '';
      if (lastFocused) lastFocused.focus();
    }

    items.forEach((item, index) => {
      item.addEventListener('click', () => open(index));
    });

    closeBtn.addEventListener('click', close);
    prevBtn.addEventListener('click', () => render(currentIndex - 1));
    nextBtn.addEventListener('click', () => render(currentIndex + 1));

    lightbox.addEventListener('click', (e) => {
      if (e.target === lightbox) close();
    });

    document.addEventListener('keydown', (e) => {
      if (!lightbox.classList.contains('is-open')) return;
      if (e.key === 'Escape') close();
      if (e.key === 'ArrowLeft') render(currentIndex - 1);
      if (e.key === 'ArrowRight') render(currentIndex + 1);
    });
  }

  /* -------------------------------------------------------------------
     13. FORMULAIRE DE CONTACT
     Site statique (GitHub Pages) : aucun backend n'est configuré.
     Le formulaire ouvre le client mail de l'utilisateur avec les
     champs pré-remplis. Pour un envoi silencieux sans redirection,
     brancher un service comme Formspree, EmailJS ou Web3Forms ici.
  ------------------------------------------------------------------- */
  function initContactForm() {
    const form = $('#contactForm');
    const status = $('#formStatus');
    if (!form) return;

    form.addEventListener('submit', (e) => {
      e.preventDefault();

      if (!form.checkValidity()) {
        form.reportValidity();
        return;
      }

      const name = $('#name').value.trim();
      const email = $('#email').value.trim();
      const subject = $('#subject').value.trim();
      const message = $('#message').value.trim();

      const body = `Nom : ${name}\nEmail : ${email}\n\n${message}`;
      const mailto = `mailto:tekpormawulolo@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

      window.location.href = mailto;

      if (status) {
        status.textContent = 'Ouverture de votre client mail…';
        setTimeout(() => { status.textContent = ''; }, 5000);
      }

      form.reset();
    });
  }

  /* -------------------------------------------------------------------
     14. ANNÉE DU FOOTER
  ------------------------------------------------------------------- */
  function initFooterYear() {
    const el = $('#year');
    if (el) el.textContent = new Date().getFullYear();
  }

  /* -------------------------------------------------------------------
     INITIALISATION
  ------------------------------------------------------------------- */
  document.addEventListener('DOMContentLoaded', () => {
    initLoader();
    initCustomCursor();
    initNav();
    initSmoothScroll();
    initTypewriter();
    initNetworkCanvas();
    initScrollReveal();
    initCounters();
    initSkillBars();
    initBackToTop();
    initLightbox();
    initContactForm();
    initFooterYear();
  });
})();
