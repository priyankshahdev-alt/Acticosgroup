/* Acticos Group — smooth scroll + pointer motion layer (GSAP / ScrollTrigger) */
(() => {
  'use strict';

  const doc = document;
  const root = doc.documentElement;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const gsap = window.gsap;
  const ScrollTrigger = window.ScrollTrigger;

  if (reduced || !gsap || !root.classList.contains('motion')) return;
  if (ScrollTrigger) gsap.registerPlugin(ScrollTrigger);

  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const $$ = (selector, scope = doc) => Array.from(scope.querySelectorAll(selector));
  const $ = (selector, scope = doc) => scope.querySelector(selector);

  /* ------------------------------------------------------------------------
     Header: entrance + scroll progress + scrolled state
     ------------------------------------------------------------------------ */
  const header = $('.site-header');

  gsap.from('.brand-logo', {
    opacity: 0,
    y: -14,
    duration: 0.6,
    ease: 'power3.out',
    clearProps: 'transform',
  });
  gsap.from('.primary-nav .nav-link, .header-actions > *', {
    opacity: 0,
    y: -10,
    duration: 0.55,
    stagger: 0.06,
    delay: 0.08,
    ease: 'power3.out',
    clearProps: 'transform',
  });

  if (header) {
    const progress = doc.createElement('span');
    progress.className = 'scroll-progress';
    progress.setAttribute('aria-hidden', 'true');
    header.appendChild(progress);
    gsap.set(progress, { scaleX: 0 });

    if (ScrollTrigger) {
      ScrollTrigger.create({
        start: 0,
        end: 'max',
        onUpdate: (self) => {
          gsap.set(progress, { scaleX: self.progress });
          header.classList.toggle('is-scrolled', self.scroll() > 24);
        },
        onRefresh: (self) => {
          gsap.set(progress, { scaleX: self.progress });
          header.classList.toggle('is-scrolled', self.scroll() > 24);
        },
      });
    }
  }

  /* ------------------------------------------------------------------------
     Hero: staggered entrance
     ------------------------------------------------------------------------ */
  const heroTimeline = gsap.timeline({
    defaults: { ease: 'expo.out' },
    delay: 0.04,
  });

  heroTimeline
    .from(
      '.hero-copy h1 span',
      {
        opacity: 0,
        y: 44,
        duration: 0.9,
        stagger: 0.09,
        clearProps: 'transform',
      },
      '-=0.35'
    )
    .from(
      '.hero-sub',
      { opacity: 0, y: 20, duration: 0.7, clearProps: 'transform' },
      '-=0.55'
    )
    .from(
      '.hero-visual',
      {
        opacity: 0,
        x: 36,
        duration: 1,
        ease: 'power3.out',
        clearProps: 'transform',
      },
      '-=0.65'
    )
    .from(
      '.division-slot',
      {
        opacity: 0,
        y: 42,
        duration: 0.85,
        stagger: 0.1,
        clearProps: 'transform',
      },
      '-=0.55'
    );

  /* ------------------------------------------------------------------------
     Scroll reveals for below-the-fold content
     ------------------------------------------------------------------------ */
  function revealGroup(triggerSelector, targetSelector, options = {}) {
    if (!ScrollTrigger) return;
    const trigger = $(triggerSelector);
    if (!trigger) return;
    const targets = $$(targetSelector, trigger);
    if (!targets.length) return;

    gsap.from(targets, {
      opacity: 0,
      y: options.y ?? 26,
      duration: options.duration ?? 0.8,
      ease: 'expo.out',
      stagger: options.stagger ?? 0.07,
      delay: options.delay ?? 0,
      scrollTrigger: {
        trigger,
        start: options.start ?? 'top 84%',
        once: true,
      },
    });
  }

  revealGroup('#about .about-intro', ':scope > :not(.about-bar)', {
    stagger: 0.07,
  });
  revealGroup('#about .about-copy', ':scope > *', { stagger: 0.08 });
  revealGroup('#contact .contact-details', ':scope > *', {
    stagger: 0.055,
    y: 22,
  });
  revealGroup('#contact .form-card', ':scope', { y: 32, stagger: 0 });
  revealGroup('.site-footer .footer-top', '.footer-brand, .footer-columns > div', {
    stagger: 0.08,
    y: 22,
  });

  const aboutBar = $('.about-bar');
  if (aboutBar && ScrollTrigger) {
    gsap.from(aboutBar, {
      scaleX: 0,
      transformOrigin: 'left center',
      duration: 0.7,
      ease: 'expo.out',
      scrollTrigger: { trigger: aboutBar, start: 'top 88%', once: true },
    });
  }

  const showcaseCaption = $('.showcase-caption > div');
  if (showcaseCaption && ScrollTrigger) {
    gsap.from(showcaseCaption, {
      opacity: 0,
      y: 22,
      duration: 0.8,
      ease: 'expo.out',
      scrollTrigger: { trigger: '.showcase', start: 'top 74%', once: true },
    });
  }

  /* Subtle scroll-linked parallax on the headquarters image */
  const showcaseImg = $('.showcase img');
  if (showcaseImg && ScrollTrigger) {
    gsap.fromTo(
      showcaseImg,
      { yPercent: -4, scale: 1.08 },
      {
        yPercent: 4,
        scale: 1.08,
        ease: 'none',
        scrollTrigger: {
          trigger: '.showcase',
          start: 'top bottom',
          end: 'bottom top',
          scrub: 0.6,
        },
      }
    );
  }

  /* ------------------------------------------------------------------------
     Gentle magnetic pull on primary buttons (desktop fine pointer)
     ------------------------------------------------------------------------ */
  if (finePointer) {
    $$('.btn-touch, .btn-submit').forEach((button) => {
      const magnetX = gsap.quickTo(button, 'x', { duration: 0.45, ease: 'power3.out' });
      const magnetY = gsap.quickTo(button, 'y', { duration: 0.45, ease: 'power3.out' });
      const strength = button.classList.contains('btn-submit') ? 3 : 6;

      button.addEventListener('pointermove', (event) => {
        const rect = button.getBoundingClientRect();
        magnetX(((event.clientX - (rect.left + rect.width / 2)) / rect.width) * strength * 2);
        magnetY(((event.clientY - (rect.top + rect.height / 2)) / rect.height) * strength * 2);
      });

      button.addEventListener('pointerleave', () => {
        magnetX(0);
        magnetY(0);
      });
    });
  }

  /* ------------------------------------------------------------------------
     Keep trigger positions accurate after images / fonts finish loading
     ------------------------------------------------------------------------ */
  if (ScrollTrigger) {
    const refresh = () => ScrollTrigger.refresh();
    window.addEventListener('load', refresh, { once: true });
    if (doc.fonts && doc.fonts.ready) {
      doc.fonts.ready.then(refresh).catch(() => {});
    }
  }
})();
