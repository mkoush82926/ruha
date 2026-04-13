/* ═══════════════════════════════════════════════════
   Ruha — App Logic & Animations  v4
   Silky-smooth, relaxing, maternal UX
═══════════════════════════════════════════════════ */
'use strict';

const qs  = (s, ctx) => (ctx || document).querySelector(s);
const qsa = (s, ctx) => [...(ctx || document).querySelectorAll(s)];

/* ══════════════════════════════════
   1. Page Loader — cream overlay that fades out
══════════════════════════════════ */
function initPageReveal() {
  const loader = qs('#pageLoader');
  if (!loader) return;
  window.addEventListener('load', () => {
    setTimeout(() => {
      loader.classList.add('fade-out');
      setTimeout(() => loader.remove(), 900);
    }, 380);
  });
}

/* ══════════════════════════════════
   2. Scroll Progress Bar (coral–sage gradient)
══════════════════════════════════ */
function initScrollProgress() {
  const bar = qs('#progressBar');
  if (!bar) return;
  const update = () => {
    const max  = document.documentElement.scrollHeight - window.innerHeight;
    const pct  = max > 0 ? window.scrollY / max : 0;
    bar.style.transform = `scaleX(${pct})`;
  };
  window.addEventListener('scroll', update, { passive: true });
}

/* ══════════════════════════════════
   3. Header — scroll state + auto-hide on down
══════════════════════════════════ */
function initHeader() {
  const header = qs('#header');
  if (!header) return;
  let lastY = 0;
  const update = () => {
    const y = window.scrollY;
    header.classList.toggle('scrolled', y > 48);
    if (y > 320) {
      if   (y > lastY + 8)  header.classList.add('nav-hidden');
      else if (y < lastY - 8) header.classList.remove('nav-hidden');
    } else {
      header.classList.remove('nav-hidden');
    }
    lastY = y;
  };
  window.addEventListener('scroll', update, { passive: true });
}

/* ══════════════════════════════════
   4. Mobile Nav — staggered item entrance + X burger
══════════════════════════════════ */
function initMobileNav() {
  const toggle = qs('#navToggle');
  const menu   = qs('#mobileMenu');
  if (!toggle || !menu) return;

  const items = qsa('#mobileMenu a, #mobileMenu .btn');

  toggle.addEventListener('click', () => {
    const isOpen = menu.classList.toggle('open');
    toggle.classList.toggle('is-open', isOpen);
    document.body.style.overflow = isOpen ? 'hidden' : '';
    items.forEach((el, i) => {
      el.style.transitionDelay = isOpen ? `${i * 55}ms` : '0ms';
    });
  });

  qsa('#mobileMenu a').forEach(el => {
    el.addEventListener('click', () => {
      menu.classList.remove('open');
      toggle.classList.remove('is-open');
      document.body.style.overflow = '';
    });
  });
}

/* ══════════════════════════════════
   5. Smooth Scroll for anchor links
══════════════════════════════════ */
function initSmoothScroll() {
  qsa('a[href^="#"]').forEach(a => {
    a.addEventListener('click', e => {
      const target = qs(a.getAttribute('href'));
      if (!target) return;
      e.preventDefault();
      const top = target.getBoundingClientRect().top + window.scrollY - 80;
      window.scrollTo({ top, behavior: 'smooth' });
    });
  });
}

/* ══════════════════════════════════
   6. Active Nav Links — section-aware highlighting
══════════════════════════════════ */
function initActiveNav() {
  const sections = qsa('section[id]');
  const links    = qsa('.nav-links a');
  if (!sections.length || !links.length) return;

  const obs = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        links.forEach(l => l.classList.toggle(
          'active',
          l.getAttribute('href') === `#${entry.target.id}`
        ));
      }
    });
  }, { threshold: 0.32, rootMargin: '-80px 0px -38% 0px' });

  sections.forEach(s => obs.observe(s));
}


/* ══════════════════════════════════
   7. Scroll Reveal — staggered fade+blur+lift
══════════════════════════════════ */
function initReveal() {
  const obs = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('revealed');
        obs.unobserve(entry.target);
      }
    });
  }, { threshold: 0.07, rootMargin: '0px 0px -48px 0px' });

  qsa('.reveal').forEach(el => obs.observe(el));
}

/* ══════════════════════════════════
   8. Hero Title — word-by-word cascade animation
══════════════════════════════════ */
function initHeroWords() {
  const title = qs('.hero-title');
  if (!title) return;

  // Split preserving <br/> and <em> tags
  const raw = title.innerHTML;
  const lines = raw.split(/<br\s*\/?>/i);

  const processLine = (line, lineIdx) => {
    // Parse: find em tags and handle separately
    const parts = line.split(/(<em>.*?<\/em>)/i);
    return parts.map(part => {
      const isEm = /^<em>/i.test(part);
      const text = isEm ? part.replace(/<\/?em>/gi, '') : part;
      const words = text.trim().split(/\s+/).filter(Boolean);
      const wrapped = words.map((word, wIdx) => {
        const delay = (lineIdx * 4 + wIdx) * 75 + 500;
        return isEm
          ? `<em class="word" style="animation-delay:${delay}ms">${word}</em>`
          : `<span class="word" style="animation-delay:${delay}ms">${word}</span>`;
      }).join(' ');
      return wrapped;
    }).join(' ');
  };

  title.innerHTML = lines
    .map((line, i) => processLine(line.trim(), i))
    .join('<br/>');
}

/* ══════════════════════════════════
   9. Parallax — Hero image subtle depth
══════════════════════════════════ */
function initParallax() {
  const img = qs('.hero-img');
  if (!img) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  let ticking = false;
  window.addEventListener('scroll', () => {
    if (ticking) return;
    requestAnimationFrame(() => {
      const shift = Math.min(window.scrollY * 0.14, 48);
      img.style.transform = `scale(1.06) translateY(${shift}px)`;
      ticking = false;
    });
    ticking = true;
  }, { passive: true });
}

/* ══════════════════════════════════
   10. Ambient Cursor Glow (desktop)
══════════════════════════════════ */
function initCursorGlow() {
  if (window.innerWidth < 900) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const glow = document.createElement('div');
  glow.className = 'cursor-glow';
  document.body.appendChild(glow);

  let mx = window.innerWidth / 2;
  let my = window.innerHeight / 2;
  let gx = mx, gy = my;

  document.addEventListener('mousemove', e => {
    mx = e.clientX;
    my = e.clientY;
  }, { passive: true });

  const lerp = (a, b, t) => a + (b - a) * t;

  (function loop() {
    gx = lerp(gx, mx, 0.045);
    gy = lerp(gy, my, 0.045);
    glow.style.transform = `translate(${gx - 210}px, ${gy - 210}px)`;
    requestAnimationFrame(loop);
  })();
}

/* ══════════════════════════════════
   11. Card 3D Tilt on hover
══════════════════════════════════ */
function initCardTilt() {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  if (window.innerWidth < 768) return;

  qsa('.service-card, .vcard, .testimonial-card').forEach(card => {
    card.addEventListener('mousemove', e => {
      const rect = card.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width  - 0.5;
      const y = (e.clientY - rect.top)  / rect.height - 0.5;
      card.style.transform = `translateY(-9px) rotateX(${-y * 5.5}deg) rotateY(${x * 5.5}deg)`;
    });
    card.addEventListener('mouseleave', () => {
      card.style.transform = '';
    });
  });
}

/* ══════════════════════════════════
   12. Back To Top Button
══════════════════════════════════ */
function initBackToTop() {
  const btn = qs('#backToTop');
  if (!btn) return;

  window.addEventListener('scroll', () => {
    btn.classList.toggle('visible', window.scrollY > 700);
  }, { passive: true });

  btn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
}

/* ══════════════════════════════════
   13. Hero image: subtle entrance scale
══════════════════════════════════ */
function initHeroImage() {
  const frame = qs('.hero-image-frame');
  if (!frame) return;
  frame.style.opacity = '0';
  frame.style.transform = 'translateY(30px) scale(0.97)';
  frame.style.transition = 'opacity 1.2s cubic-bezier(0.16,1,0.3,1), transform 1.2s cubic-bezier(0.16,1,0.3,1)';
  setTimeout(() => {
    frame.style.opacity = '1';
    frame.style.transform = 'translateY(0) scale(1)';
  }, 700);
}

/* ══════════════════════════════════
   14. WhatsApp button — magnetic pull on hover
══════════════════════════════════ */
function initWhatsAppMagnet() {
  const btn = qs('.whatsapp-btn');
  if (!btn || window.innerWidth < 768) return;

  btn.addEventListener('mousemove', e => {
    const rect = btn.getBoundingClientRect();
    const x = (e.clientX - rect.left - rect.width  / 2) * 0.12;
    const y = (e.clientY - rect.top  - rect.height / 2) * 0.12;
    btn.style.transform = `translateY(-3px) translate(${x}px, ${y}px)`;
  });
  btn.addEventListener('mouseleave', () => {
    btn.style.transform = '';
  });
}

/* ══════════════════════════════════
   15. Auto-Swipe Carousel
   Works for both #visionSlider and #testimonialsSlider
══════════════════════════════════ */
function initSlider(sliderId, slideClass, interval = 4500) {
  const wrapper = qs(`#${sliderId}`);
  if (!wrapper) return;

  const slides = qsa(`.${slideClass}`, wrapper);
  const dots   = qsa('.sdot', wrapper);
  if (!slides.length) return;

  let current   = 0;
  let timer     = null;
  let isHovered = false;

  // Show a specific slide
  function goTo(idx) {
    slides[current].classList.remove('active');
    dots[current]?.classList.remove('active');
    dots[current]?.setAttribute('aria-selected', 'false');

    current = (idx + slides.length) % slides.length;

    slides[current].classList.add('active');
    dots[current]?.classList.add('active');
    dots[current]?.setAttribute('aria-selected', 'true');
  }

  // Auto-advance
  function startAuto() {
    clearInterval(timer);
    timer = setInterval(() => {
      if (!isHovered) goTo(current + 1);
    }, interval);
  }

  // Init: show first slide
  goTo(0);
  startAuto();

  // Dot click
  dots.forEach((dot, i) => {
    dot.addEventListener('click', () => {
      goTo(i);
      startAuto(); // reset timer on manual click
    });
  });

  // Pause on hover for relaxed browsing
  wrapper.addEventListener('mouseenter', () => { isHovered = true; });
  wrapper.addEventListener('mouseleave', () => { isHovered = false; });

  // Touch swipe support
  let touchStartX = 0;
  wrapper.addEventListener('touchstart', e => {
    touchStartX = e.changedTouches[0].clientX;
  }, { passive: true });
  wrapper.addEventListener('touchend', e => {
    const dx = e.changedTouches[0].clientX - touchStartX;
    if (Math.abs(dx) > 40) {
      goTo(dx < 0 ? current + 1 : current - 1);
      startAuto();
    }
  }, { passive: true });
}

// Patch qsa to work with a context element
const qsaIn = (s, ctx) => [...(ctx || document).querySelectorAll(s)];

/* ══════════════════════════════════
   INIT ALL
══════════════════════════════════ */
document.addEventListener('DOMContentLoaded', () => {
  initPageReveal();
  initScrollProgress();
  initHeader();
  initMobileNav();
  initSmoothScroll();
  initActiveNav();
  initReveal();
  initHeroWords();
  initParallax();
  initCursorGlow();
  initCardTilt();
  initBackToTop();
  initHeroImage();
  initWhatsAppMagnet();
  initSlider('visionSlider',       'vslide', 4800);
  initSlider('testimonialsSlider', 'tslide', 5200);
});
