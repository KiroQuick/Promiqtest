/* PROMIQ — Cinema Noir Editorial | GSAP 3 + ScrollTrigger + Lenis */
gsap.registerPlugin(ScrollTrigger);

/* ---------- Smooth scroll (Lenis driven by GSAP ticker) ---------- */
const lenis = new Lenis({ lerp: 0.09, smoothWheel: true });
lenis.on('scroll', ScrollTrigger.update);
gsap.ticker.add((t) => lenis.raf(t * 1000));
gsap.ticker.lagSmoothing(0);

const $ = (s, c = document) => c.querySelector(s);
const $$ = (s, c = document) => [...c.querySelectorAll(s)];

/* Hide broken images gracefully */
$$('img').forEach((img) => img.addEventListener('error', () => { img.style.visibility = 'hidden'; }));

/* ---------- Live timecode ---------- */
function initTimecode() {
  const el = $('#timecode');
  const start = performance.now();
  const pad = (n) => String(n).padStart(2, '0');
  gsap.ticker.add(() => {
    const ms = performance.now() - start;
    const f = Math.floor((ms % 1000) / (1000 / 24));
    const s = Math.floor(ms / 1000);
    el.textContent = `${pad(Math.floor(s / 3600))}:${pad(Math.floor(s / 60) % 60)}:${pad(s % 60)}:${pad(f)}`;
  });
}
initTimecode();

/* ---------- Magnetic cursor ---------- */
function initCursor() {
  const cur = $('.cursor');
  const label = $('.cursor__label');
  const preview = $('.preview');
  const prevImg = $('img', preview);
  const mm = gsap.matchMedia();

  mm.add('(hover:hover) and (pointer:fine)', () => {
    const cx = gsap.quickTo(cur, 'x', { duration: 0.35, ease: 'power3' });
    const cy = gsap.quickTo(cur, 'y', { duration: 0.35, ease: 'power3' });
    const px = gsap.quickTo(preview, 'x', { duration: 0.6, ease: 'power3' });
    const py = gsap.quickTo(preview, 'y', { duration: 0.6, ease: 'power3' });
    const rot = gsap.quickTo(preview, 'rotation', { duration: 0.6, ease: 'power3' });
    let lastX = 0;

    const move = (e) => {
      cx(e.clientX); cy(e.clientY);
      px(e.clientX + 30); py(e.clientY - 120);
      rot(gsap.utils.clamp(-8, 8, (e.clientX - lastX) * 0.4));
      lastX = e.clientX;
    };
    window.addEventListener('mousemove', move);

    const cleanups = [];
    $$('[data-cursor]').forEach((el) => {
      const enter = () => {
        label.textContent = el.dataset.cursor;
        cur.classList.add('has-label');
        gsap.to(cur, { width: 92, height: 92, marginLeft: -46, marginTop: -46, duration: 0.5, ease: 'power3.out' });
        gsap.to(label, { opacity: 1, duration: 0.25 });
      };
      const leave = () => {
        cur.classList.remove('has-label');
        gsap.to(cur, { width: 14, height: 14, marginLeft: -7, marginTop: -7, duration: 0.4, ease: 'power3.out' });
        gsap.to(label, { opacity: 0, duration: 0.15 });
      };
      el.addEventListener('mouseenter', enter);
      el.addEventListener('mouseleave', leave);
      cleanups.push(() => { el.removeEventListener('mouseenter', enter); el.removeEventListener('mouseleave', leave); });
    });

    /* Index rows: floating preview + weight shift via CSS */
    $$('.row').forEach((row) => {
      row.addEventListener('mouseenter', () => {
        prevImg.src = row.dataset.img;
        gsap.to(preview, { opacity: 1, clipPath: 'inset(0 0 0% 0)', duration: 0.6, ease: 'power4.out', overwrite: true });
      });
      row.addEventListener('mouseleave', () => {
        gsap.to(preview, { opacity: 0, clipPath: 'inset(0 0 100% 0)', duration: 0.45, ease: 'power3.in', overwrite: true });
      });
    });

    return () => { window.removeEventListener('mousemove', move); cleanups.forEach((f) => f()); };
  });
}
initCursor();

/* ---------- Act I: opening title sequence ---------- */
function actOne() {
  const tl = gsap.timeline({ defaults: { ease: 'power4.out' } });
  tl.from('.hero__bg', { scale: 1.15, duration: 2.4, ease: 'power3.out' }, 0)
    .from('.hero__bg img', { opacity: 0, duration: 1.6, ease: 'power2.out' }, 0)
    .from('.reveal-line > span', { yPercent: 100, duration: 1.2 }, 0.4)
    .from('.line__in', { yPercent: 100, duration: 1.4, stagger: 0.14 }, 0.5)
    .from('.hero__foot > *', { opacity: 0, y: 20, duration: 1, stagger: 0.15 }, 1.4)
    .from('.hud > *', { opacity: 0, y: -16, duration: 1, stagger: 0.1 }, 1.0);

  /* Hero scroll-out parallax */
  gsap.to('.hero__bg', { yPercent: 18, scale: 1.05, ease: 'none',
    scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
  gsap.to('.hero__title', { yPercent: -25, opacity: 0.2, ease: 'none',
    scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
}

/* ---------- Act II: parallax gallery ---------- */
function actTwo() {
  gsap.from('.gallery .section-head .display', { yPercent: 40, opacity: 0, duration: 1.2, ease: 'power4.out',
    scrollTrigger: { trigger: '.gallery .section-head', start: 'top 85%' } });

  $$('.g').forEach((fig) => {
    const mask = $('.g__mask', fig);
    const img = $('img', fig);
    const speed = parseFloat(fig.dataset.speed || 1);

    /* clip-path curtain reveal */
    gsap.fromTo(mask, { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.4, ease: 'power4.inOut',
      scrollTrigger: { trigger: fig, start: 'top 85%' } });
    gsap.from(img, { scale: 1.3, duration: 1.8, ease: 'power3.out',
      scrollTrigger: { trigger: fig, start: 'top 85%' } });

    /* staggered scrub speeds */
    gsap.fromTo(img, { yPercent: -10 * speed }, { yPercent: 10 * speed, ease: 'none',
      scrollTrigger: { trigger: fig, start: 'top bottom', end: 'bottom top', scrub: true } });
    gsap.to(fig, { y: -60 * (speed - 0.9), ease: 'none',
      scrollTrigger: { trigger: fig, start: 'top bottom', end: 'bottom top', scrub: 0.8 } });
  });
}

/* ---------- Act III: pinned horizontal showcase ---------- */
function actThree() {
  const mm = gsap.matchMedia();
  const track = $('.showcase__track');
  const bar = $('#showBar');
  const now = $('#panelNow');
  const panels = $$('.panel');

  mm.add('(min-width:900px)', () => {
    const dist = () => track.scrollWidth - window.innerWidth;
    gsap.to(track, {
      x: () => -dist(), ease: 'none',
      scrollTrigger: {
        trigger: '.showcase', start: 'top top', end: () => '+=' + dist(),
        pin: true, scrub: 1, anticipatePin: 1, invalidateOnRefresh: true,
        onUpdate: (self) => {
          gsap.set(bar, { scaleX: self.progress });
          const i = Math.min(panels.length, Math.floor(self.progress * panels.length) + 1);
          now.textContent = String(i).padStart(2, '0');
        }
      }
    });
    panels.forEach((p) => {
      gsap.fromTo($('img', p), { scale: 1.25 }, { scale: 1, ease: 'none',
        scrollTrigger: { trigger: p, containerAnimation: ScrollTrigger.getAll().pop()?.animation, start: 'left 90%', end: 'left 20%', scrub: true } });
    });
  });

  mm.add('(max-width:899px)', () => {
    panels.forEach((p, i) => {
      gsap.from(p, { clipPath: 'inset(100% 0 0 0)', duration: 1.2, ease: 'power4.out', scrollTrigger: { trigger: p, start: 'top 85%' } });
      ScrollTrigger.create({ trigger: p, start: 'top center', end: 'bottom center', onToggle: (s) => s.isActive && (now.textContent = String(i + 1).padStart(2, '0')) });
    });
  });
}

/* ---------- Act IV: index + footer curtain ---------- */
function actFour() {
  gsap.from('.row', { yPercent: 40, opacity: 0, duration: 1, ease: 'power4.out', stagger: 0.1,
    scrollTrigger: { trigger: '.index__list', start: 'top 85%' } });
  gsap.from('.footer__in > *', { yPercent: 20, opacity: 0, duration: 1.2, ease: 'power4.out', stagger: 0.12,
    scrollTrigger: { trigger: 'main', start: 'bottom 90%', toggleActions: 'play none none reverse' } });
}

/* ---------- Global progress + chapter indicator ---------- */
function globalHud() {
  gsap.to('#progressBar', { scaleX: 1, ease: 'none',
    scrollTrigger: { start: 0, end: 'max', scrub: 0.3 } });
  const cn = $('#chapterNow');
  $$('[data-chapter]').forEach((sec) => {
    ScrollTrigger.create({ trigger: sec, start: 'top 55%', end: 'bottom 55%',
      onToggle: (s) => s.isActive && (cn.textContent = sec.dataset.chapter) });
  });
}

/* ---------- Boot inside a gsap.context ---------- */
const ctx = gsap.context(() => {
  actOne(); actTwo(); actThree(); actFour(); globalHud();
});

window.addEventListener('load', () => ScrollTrigger.refresh());
