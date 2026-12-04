(() => {
  'use strict';
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- smooth scrolling (Lenis, falls back to CSS smooth) ---------- */
  let lenis = null;
  if (window.Lenis && !reduce) {
    lenis = new Lenis({ duration: 1.25, easing: t => Math.min(1, 1.001 - Math.pow(2, -10 * t)), smoothWheel: true });
    const raf = t => { lenis.raf(t); requestAnimationFrame(raf); };
    requestAnimationFrame(raf);
    document.documentElement.classList.add('lenis', 'lenis-smooth');
  }
  const scrollToEl = (el, off = -70) => lenis ? lenis.scrollTo(el, { offset: off, duration: 1.6 }) : el.scrollIntoView({ behavior: 'smooth' });
  $$('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
    const id = a.getAttribute('href');
    if (id.length < 2) return;
    const el = id === '#top' ? document.body : $(id);
    if (!el) return;
    e.preventDefault();
    closeMenu();
    id === '#top' ? (lenis ? lenis.scrollTo(0, { duration: 1.6 }) : scrollTo({ top: 0, behavior: 'smooth' })) : scrollToEl(el);
  }));

  /* ---------- header: blur on scroll, hide on scroll-down, active link ---------- */
  const header = $('.site-header');
  let lastY = 0;
  const onScroll = () => {
    const y = scrollY;
    header.classList.toggle('stuck', y > 20);
    header.classList.toggle('hide', y > lastY && y > 500 && !$('#nav').classList.contains('open'));
    lastY = y;
    parallax();
  };
  const links = $$('.nav a');
  const targets = links.map(a => $(a.getAttribute('href') === '#top' ? '.hero' : a.getAttribute('href')));
  const spy = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { const i = targets.indexOf(e.target); links.forEach((l, k) => l.classList.toggle('active', k === i)); }
  }), { rootMargin: '-45% 0px -50% 0px' });
  targets.forEach(t => t && spy.observe(t));

  /* ---------- mobile menu ---------- */
  const burger = $('#burger'), nav = $('#nav');
  function closeMenu() { nav.classList.remove('open'); burger.setAttribute('aria-expanded', 'false'); lenis && lenis.start(); }
  burger.addEventListener('click', () => {
    const open = nav.classList.toggle('open');
    burger.setAttribute('aria-expanded', open);
    lenis && (open ? lenis.stop() : lenis.start());
  });

  /* ---------- hero title: letter reveal ---------- */
  const t = $('.hero-title .split');
  t.setAttribute('aria-label', t.textContent);
  t.innerHTML = [...t.textContent].map((c, i) => `<span class="ch" aria-hidden="true" style="animation-delay:${0.05 * i}s">${c === ' ' ? '&nbsp;' : c}</span>`).join('');

  /* ---------- scroll reveal ---------- */
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
  }), { threshold: .12, rootMargin: '0px 0px -6% 0px' });
  $$('.reveal').forEach(el => io.observe(el));

  /* ---------- counters ---------- */
  const fmt = (n, el) => el.dataset.nocomma ? String(n) : (el.dataset.pad ? String(n).padStart(+el.dataset.pad, '0') : n.toLocaleString('en-US'));
  const cio = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    cio.unobserve(e.target);
    const el = e.target, end = +el.dataset.count, suf = el.dataset.suffix || '';
    const start = el.dataset.nocomma ? end - 40 : 0, dur = 1800, t0 = performance.now();
    const tick = now => {
      const p = Math.min(1, (now - t0) / dur), v = Math.round(start + (end - start) * (1 - Math.pow(1 - p, 4)));
      el.textContent = fmt(v, el) + suf;
      if (p < 1) requestAnimationFrame(tick);
    };
    reduce ? (el.textContent = fmt(end, el) + suf) : requestAnimationFrame(tick);
  }), { threshold: .6 });
  $$('[data-count]').forEach(el => cio.observe(el));

  /* ---------- parallax ---------- */
  const pItems = $$('[data-parallax]'), heroMedia = $('#heroMedia');
  function parallax() {
    if (reduce) return;
    const vh = innerHeight;
    pItems.forEach(img => {
      const r = img.parentElement.getBoundingClientRect();
      if (r.bottom < 0 || r.top > vh) return;
      const p = (r.top + r.height / 2 - vh / 2) / vh;
      img.style.transform = `translate3d(0,${p * -7}%,0)`;
    });
    if (scrollY < vh * 1.2) {
      const m = heroMedia.firstElementChild, k = scrollY * .12;
      heroMedia.querySelectorAll('video,.hero-poster').forEach(n => n.style.transform = `translate3d(0,${k}px,0)`);
    }
  }
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- hero video: swap poster out once playing ---------- */
  const vid = $('#heroVideo');
  const playing = () => heroMedia.classList.add('playing');
  vid.addEventListener('playing', playing);
  vid.addEventListener('error', () => heroMedia.classList.remove('playing'), true);
  vid.play && vid.play().catch(() => {});
  document.addEventListener('visibilitychange', () => document.hidden ? vid.pause() : vid.play().catch(() => {}));

  /* ---------- image fallback (if a remote HD image fails) ---------- */
  $$('.img-box img, .hero-poster').forEach(img => {
    const fail = () => img.parentElement.classList.add('img-fail');
    img.addEventListener('error', fail);
    if (img.complete && img.naturalWidth === 0 && img.src) fail();
  });

  /* ---------- process tabs ---------- */
  const steps = [
    { t: 'Understand Your Needs', p: 'We take the time to listen, understand your goals, and recommend the right properties for you.', b: 'Talk to an Expert', i: 'photo-1521791136064-7986c2920216' },
    { t: 'Visit With Confidence', p: 'Book a viewing that suits your schedule. We walk you through every detail, on site or virtually.', b: 'Schedule a Visit', i: 'photo-1600607687920-4e2a09cf159d' },
    { t: 'Guidance At Every Step', p: 'Paperwork, valuations, financing and negotiations — our advisors handle the complexity for you.', b: 'Get Assistance', i: 'photo-1560518883-ce09059eeffa' },
    { t: 'Close With Peace of Mind', p: 'Transparent terms and a smooth handover, so you can move into your next chapter without surprises.', b: 'Start Your Deal', i: 'photo-1600585154340-be6161a56a0c' }
  ];
  const copy = $('.process-copy'), pImg = $('#pImg');
  $$('.tab').forEach(tab => tab.addEventListener('click', () => {
    $$('.tab').forEach(x => x.classList.toggle('active', x === tab));
    const s = steps[+tab.dataset.tab];
    copy.classList.add('swap'); pImg.style.opacity = 0;
    setTimeout(() => {
      $('#pTitle').textContent = s.t; $('#pText').textContent = s.p;
      $('#pBtn').firstChild.textContent = s.b + ' ';
      pImg.parentElement.classList.remove('img-fail');
      pImg.src = `https://images.unsplash.com/${s.i}?auto=format&fit=crop&w=2000&q=88`;
      pImg.onload = () => pImg.style.opacity = 1;
      pImg.onerror = () => { pImg.style.opacity = 1; };
      copy.classList.remove('swap');
    }, 350);
  }));

  /* ---------- listings carousel ---------- */
  const cards = $('#cards');
  const step = () => { const c = cards.firstElementChild; return c.getBoundingClientRect().width + 22; };
  const upd = () => {
    const max = cards.scrollWidth - cards.clientWidth - 4;
    $('#prev').classList.toggle('on', cards.scrollLeft > 4);
    $('#next').classList.toggle('on', cards.scrollLeft < max);
  };
  $('#next').addEventListener('click', () => { const max = cards.scrollWidth - cards.clientWidth - 4; cards.scrollLeft >= max ? cards.scrollTo({ left: 0, behavior: 'smooth' }) : cards.scrollBy({ left: step(), behavior: 'smooth' }); });
  $('#prev').addEventListener('click', () => cards.scrollBy({ left: -step(), behavior: 'smooth' }));
  cards.addEventListener('scroll', upd, { passive: true });
  cards.addEventListener('wheel', e => e.stopPropagation(), { passive: true });
  cards.setAttribute('data-lenis-prevent-wheel', '');
  addEventListener('resize', upd); upd();
  $$('.fav').forEach(f => f.addEventListener('click', () => f.classList.toggle('on')));

  /* ---------- magnetic buttons (desktop) ---------- */
  if (matchMedia('(hover:hover)').matches && !reduce) {
    $$('.btn').forEach(b => {
      b.addEventListener('mousemove', e => { const r = b.getBoundingClientRect(); b.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * .15}px,${(e.clientY - r.top - r.height / 2) * .25 - 3}px)`; });
      b.addEventListener('mouseleave', () => b.style.transform = '');
    });
  }

  /* ---------- newsletter ---------- */
  $('#news').addEventListener('submit', e => { e.preventDefault(); e.target.hidden = true; $('#newsOk').hidden = false; });
  $('#yr').textContent = new Date().getFullYear();
})();
