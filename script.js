/* ══════════════════════════════════════════════════════════
   LUXURY BIRTHDAY WEBSITE — script.js
   Nguyễn Bá Tùng · 25/05/1974 — 25/05/2026
══════════════════════════════════════════════════════════ */

'use strict';

/* ══════════════════════════════════════════════════════════
   1. LOADER
══════════════════════════════════════════════════════════ */
(function initLoader() {
  const loader = document.getElementById('loader');
  const canvas = document.getElementById('loader-canvas');
  const ctx    = canvas.getContext('2d');

  let W, H, particles = [], raf;

  function resize() {
    W = canvas.width  = window.innerWidth;
    H = canvas.height = window.innerHeight;
  }

  function spawnParticle() {
    return {
      x: Math.random() * W,
      y: H + 10,
      r: Math.random() * 2.5 + 0.5,
      speed: Math.random() * 0.8 + 0.3,
      opacity: Math.random() * 0.5 + 0.2,
      hue: Math.random() < 0.6 ? 'gold' : 'red',
      drift: (Math.random() - 0.5) * 0.5,
    };
  }

  function drawParticles() {
    ctx.clearRect(0, 0, W, H);
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.y    -= p.speed;
      p.x    += p.drift;
      p.opacity -= 0.002;
      if (p.y < -10 || p.opacity <= 0) { particles.splice(i, 1); continue; }
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = p.hue === 'gold'
        ? `rgba(201,168,76,${p.opacity})`
        : `rgba(196,30,58,${p.opacity})`;
      ctx.fill();
    }
    if (Math.random() < 0.25) particles.push(spawnParticle());
    raf = requestAnimationFrame(drawParticles);
  }

  resize();
  window.addEventListener('resize', resize);
  drawParticles();

  // Dismiss loader after fill animation completes (~3.2s)
  setTimeout(() => {
    loader.classList.add('hidden');
    cancelAnimationFrame(raf);
    initAll(); // boot the rest of the page
  }, 3200);
})();


/* ══════════════════════════════════════════════════════════
   2. MAIN INIT — called after loader is gone
══════════════════════════════════════════════════════════ */
function initAll() {
  initCursor();
  initParticles();
  initReveal();
  initTimelineReveal();
  initParallax();
  initMessageReveal();
  initHeroEntrance();
}


/* ══════════════════════════════════════════════════════════
   3. CUSTOM CURSOR
══════════════════════════════════════════════════════════ */
function initCursor() {
  const glow = document.getElementById('cursor-glow');
  const dot  = document.getElementById('cursor-dot');

  let mx = window.innerWidth / 2, my = window.innerHeight / 2;
  let gx = mx, gy = my;

  document.addEventListener('mousemove', e => {
    mx = e.clientX;
    my = e.clientY;
    dot.style.left = mx + 'px';
    dot.style.top  = my + 'px';
  });

  // Glow follows with lag
  (function animateCursor() {
    gx += (mx - gx) * 0.08;
    gy += (my - gy) * 0.08;
    glow.style.left = gx + 'px';
    glow.style.top  = gy + 'px';
    requestAnimationFrame(animateCursor);
  })();

  // Scale dot on hover over interactive elements
  document.querySelectorAll('a, button, .gc-inner, .tl-card').forEach(el => {
    el.addEventListener('mouseenter', () => {
      dot.style.transform  = 'translate(-50%, -50%) scale(2.5)';
      dot.style.background = '#c41e3a';
    });
    el.addEventListener('mouseleave', () => {
      dot.style.transform  = 'translate(-50%, -50%) scale(1)';
      dot.style.background = '#c9a84c';
    });
  });

  // Change glow color by section
  const sections = document.querySelectorAll('section');
  const sectionObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const id = entry.target.id;
      const colors = {
        hero:        'rgba(196,30,58,0.12)',
        message:     'rgba(201,168,76,0.10)',
        gallery:     'rgba(196,30,58,0.10)',
        timeline:    'rgba(201,168,76,0.10)',
        'final-wish':'rgba(196,30,58,0.14)',
      };
      glow.style.background = `radial-gradient(circle, ${colors[id] || 'rgba(196,30,58,0.10)'} 0%, transparent 70%)`;
    });
  }, { threshold: 0.3 });

  sections.forEach(s => sectionObserver.observe(s));
}


/* ══════════════════════════════════════════════════════════
   4. AMBIENT PARTICLES (floating embers / orbs)
══════════════════════════════════════════════════════════ */
function initParticles() {
  const canvas = document.getElementById('particles-canvas');
  const ctx    = canvas.getContext('2d');

  let W, H;
  const PARTICLE_COUNT = 55;
  let particles = [];

  function resize() {
    W = canvas.width  = window.innerWidth;
    H = canvas.height = window.innerHeight;
  }

  class Particle {
    constructor() { this.reset(true); }

    reset(initial = false) {
      this.x      = Math.random() * W;
      this.y      = initial ? Math.random() * H : H + 20;
      this.r      = Math.random() * 2.2 + 0.4;
      this.speedY = Math.random() * 0.35 + 0.1;
      this.speedX = (Math.random() - 0.5) * 0.25;
      this.life   = 0;
      this.maxLife= Math.random() * 500 + 300;
      this.type   = Math.random() < 0.55 ? 'gold' : 'red';
      this.twinkle= Math.random() * Math.PI * 2;
      this.twinkleSpeed = Math.random() * 0.03 + 0.01;
    }

    update() {
      this.y      -= this.speedY;
      this.x      += this.speedX;
      this.life++;
      this.twinkle += this.twinkleSpeed;
      if (this.y < -20 || this.life > this.maxLife) this.reset();
    }

    draw() {
      const progress = this.life / this.maxLife;
      const fade = progress < 0.1
        ? progress / 0.1
        : progress > 0.8
          ? 1 - (progress - 0.8) / 0.2
          : 1;
      const twinkle = 0.6 + Math.sin(this.twinkle) * 0.4;
      const alpha   = fade * twinkle;

      ctx.beginPath();
      ctx.arc(this.x, this.y, this.r, 0, Math.PI * 2);

      if (this.type === 'gold') {
        ctx.fillStyle = `rgba(201, 168, 76, ${alpha * 0.75})`;
        ctx.shadowColor = 'rgba(240, 208, 128, 0.6)';
      } else {
        ctx.fillStyle = `rgba(196, 30, 58, ${alpha * 0.6})`;
        ctx.shadowColor = 'rgba(196, 30, 58, 0.5)';
      }
      ctx.shadowBlur = 8;
      ctx.fill();
      ctx.shadowBlur = 0;
    }
  }

  resize();
  window.addEventListener('resize', resize);
  for (let i = 0; i < PARTICLE_COUNT; i++) particles.push(new Particle());

  (function animate() {
    ctx.clearRect(0, 0, W, H);
    particles.forEach(p => { p.update(); p.draw(); });
    requestAnimationFrame(animate);
  })();
}


/* ══════════════════════════════════════════════════════════
   5. SCROLL REVEAL — general [data-reveal] elements
══════════════════════════════════════════════════════════ */
function initReveal() {
  const elements = document.querySelectorAll('[data-reveal]');

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const el    = entry.target;
      const delay = parseInt(el.dataset.delay || '0', 10);

      setTimeout(() => {
        el.classList.add('revealed');
        // For message lines, also handle msg-line class
        if (el.classList.contains('msg-line')) {
          el.style.opacity = '1';
          el.style.transform = 'none';
        }
      }, delay);

      observer.unobserve(el);
    });
  }, {
    threshold: 0.12,
    rootMargin: '0px 0px -40px 0px',
  });

  elements.forEach(el => observer.observe(el));

  // Message lines use data-reveal="fade-up" but also need explicit css
  const msgLines = document.querySelectorAll('.msg-line');
  const msgObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry, i) => {
      if (!entry.isIntersecting) return;
      const el = entry.target;
      const idx = [...msgLines].indexOf(el);
      setTimeout(() => {
        el.style.transition = 'opacity 0.9s cubic-bezier(0.16,1,0.3,1), transform 0.9s cubic-bezier(0.16,1,0.3,1)';
        el.style.opacity = '1';
        el.style.transform = 'translateY(0)';
      }, idx * 80 + 100);
      msgObserver.unobserve(el);
    });
  }, { threshold: 0.1, rootMargin: '0px 0px -30px 0px' });

  msgLines.forEach(el => {
    el.style.transform = 'translateY(30px)';
    msgObserver.observe(el);
  });

  // Section label, title, gold-rule (not [data-reveal])
  const sectionEls = document.querySelectorAll('.section-label, .section-title, .gold-rule');
  const secObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const el = entry.target;
      el.style.transition = 'opacity 0.9s cubic-bezier(0.16,1,0.3,1), transform 0.9s cubic-bezier(0.16,1,0.3,1)';
      el.style.opacity = '1';
      el.style.transform = el.classList.contains('gold-rule') ? 'scaleX(1)' : 'translateY(0)';
      secObserver.unobserve(el);
    });
  }, { threshold: 0.2 });

  sectionEls.forEach(el => {
    el.style.transform = el.classList.contains('gold-rule') ? 'scaleX(0)' : 'translateY(24px)';
    secObserver.observe(el);
  });

  // Gallery cards
  const galleryCards = document.querySelectorAll('.gallery-card');
  const gcObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const el = entry.target;
      const delay = parseInt(el.dataset.delay || '0', 10);
      setTimeout(() => {
        el.style.transition = 'opacity 1s cubic-bezier(0.16,1,0.3,1), transform 1s cubic-bezier(0.16,1,0.3,1)';
        el.style.opacity = '1';
        el.style.transform = 'translateY(0)';
      }, delay);
      gcObserver.unobserve(el);
    });
  }, { threshold: 0.1 });

  galleryCards.forEach(el => {
    el.style.transform = 'translateY(50px)';
    gcObserver.observe(el);
  });
}


/* ══════════════════════════════════════════════════════════
   6. TIMELINE REVEAL
══════════════════════════════════════════════════════════ */
function initTimelineReveal() {
  const items = document.querySelectorAll('.tl-item');

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry, i) => {
      if (!entry.isIntersecting) return;
      const el = entry.target;
      const isLeft = el.classList.contains('tl-left');
      const delay  = 100;

      setTimeout(() => {
        el.style.transition = 'opacity 1s cubic-bezier(0.16,1,0.3,1), transform 1s cubic-bezic(0.16,1,0.3,1)';
        el.style.opacity    = '1';
        el.style.transform  = 'translateX(0)';
        // Dot pulse
        const dot = el.querySelector('.tl-dot');
        if (dot) {
          dot.style.transition = 'box-shadow 0.5s ease';
          dot.style.boxShadow  = '0 0 30px rgba(201,168,76,0.4), 0 0 60px rgba(196,30,58,0.2)';
        }
      }, delay);
      observer.unobserve(el);
    });
  }, { threshold: 0.2 });

  items.forEach((el, i) => {
    const isLeft = el.classList.contains('tl-left');
    el.style.transform = isLeft ? 'translateX(-60px)' : 'translateX(60px)';
    observer.observe(el);
  });
}


/* ══════════════════════════════════════════════════════════
   7. PARALLAX
══════════════════════════════════════════════════════════ */
function initParallax() {
  const heroImg = document.getElementById('hero-img');
  const heroBg  = document.querySelector('.hero-bg-gradient');
  let ticking   = false;

  window.addEventListener('scroll', () => {
    if (ticking) return;
    requestAnimationFrame(() => {
      const scrollY = window.scrollY;
      const heroH   = document.getElementById('hero')?.offsetHeight || window.innerHeight;

      if (scrollY < heroH) {
        const progress = scrollY / heroH;
        if (heroImg) {
          heroImg.style.transform = `scale(1.06) translateY(${progress * 30}px)`;
        }
        if (heroBg) {
          heroBg.style.transform = `translateY(${progress * 60}px)`;
        }
      }
      ticking = false;
    });
    ticking = true;
  });
}


/* ══════════════════════════════════════════════════════════
   8. MESSAGE SECTION — staggered line reveal
══════════════════════════════════════════════════════════ */
function initMessageReveal() {
  // Already handled inside initReveal for .msg-line
  // This function handles the glowing underline on .glow-text
  const glowTexts = document.querySelectorAll('.glow-text');
  const obs = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      entry.target.style.textShadow = '0 0 25px rgba(240,208,128,0.5)';
      obs.unobserve(entry.target);
    });
  }, { threshold: 0.5 });
  glowTexts.forEach(el => obs.observe(el));
}


/* ══════════════════════════════════════════════════════════
   9. HERO ENTRANCE ANIMATION
══════════════════════════════════════════════════════════ */
function initHeroEntrance() {
  const heroEls = document.querySelectorAll('[data-reveal]');

  // Staggered entrance: eyebrow → title → date → subtitle → divider → badge
  const heroRevealOrder = [
    '.hero-eyebrow',
    '.hero-title',
    '.hero-date',
    '.hero-subtitle',
    '.hero-divider',
    '.hero-name-badge',
    '.hero-image-col',
    '.scroll-prompt',
  ];

  heroRevealOrder.forEach((sel, i) => {
    const el = document.querySelector(sel);
    if (!el) return;
    const baseDelay = parseInt(el.dataset.delay || 0, 10);
    setTimeout(() => {
      el.style.transition = 'opacity 1.1s cubic-bezier(0.16,1,0.3,1), transform 1.1s cubic-bezier(0.16,1,0.3,1)';
      el.classList.add('revealed');
    }, 300 + baseDelay);
  });

  // Ornament fade-in is handled by CSS animation
}


/* ══════════════════════════════════════════════════════════
   10. WISH SECTION — special reveal
══════════════════════════════════════════════════════════ */
(function initWishSection() {
  const wishEls = [
    '.wish-eyebrow',
    '.wish-title',
    '.wish-body',
    '.heart-wrap',
    '.signature-block',
  ];

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      wishEls.forEach((sel, i) => {
        const el = document.querySelector(sel);
        if (!el) return;
        setTimeout(() => {
          el.style.transition = 'opacity 1.1s cubic-bezier(0.16,1,0.3,1), transform 1.1s cubic-bezier(0.16,1,0.3,1)';
          el.style.opacity    = '1';
          el.style.transform  = 'translateY(0)';
        }, i * 180 + 100);
      });
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.15 });

  const wishSection = document.getElementById('final-wish');
  if (wishSection) {
    // Init state
    wishEls.forEach(sel => {
      const el = document.querySelector(sel);
      if (el) { el.style.transform = 'translateY(30px)'; }
    });
    observer.observe(wishSection);
  }
})();


/* ══════════════════════════════════════════════════════════
   11. FLOATING LANTERNS (wish section background)
══════════════════════════════════════════════════════════ */
(function animateLanternsBg() {
  const lanterns = document.querySelectorAll('.wish-lanterns-bg span');
  lanterns.forEach((el, i) => {
    el.style.animation = `lanternFloat ${3 + i * 0.4}s ${i * 0.3}s ease-in-out infinite alternate`;
  });

  // Inject keyframe
  const style = document.createElement('style');
  style.textContent = `
    @keyframes lanternFloat {
      from { transform: translateY(0px) rotate(-2deg); opacity: 0.04; }
      to   { transform: translateY(-18px) rotate(2deg); opacity: 0.07; }
    }
  `;
  document.head.appendChild(style);
})();


/* ══════════════════════════════════════════════════════════
   12. SCROLL-TRIGGERED TIMELINE SPINE DRAW
══════════════════════════════════════════════════════════ */
(function animateTimelineSpine() {
  const spine = document.querySelector('.tl-spine');
  if (!spine) return;

  spine.style.backgroundSize = '100% 0%';
  spine.style.backgroundPosition = 'top';
  spine.style.transition = 'none';

  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      spine.style.transition = 'background-size 2s cubic-bezier(0.16,1,0.3,1)';
      spine.style.backgroundSize = '100% 100%';
      observer.unobserve(spine);
    });
  }, { threshold: 0.05 });

  const tlSection = document.getElementById('timeline');
  if (tlSection) observer.observe(tlSection);
})();


/* ══════════════════════════════════════════════════════════
   13. SMOOTH SECTION BACKGROUND TRANSITIONS
══════════════════════════════════════════════════════════ */
(function initSectionBgTransitions() {
  let lastSection = null;

  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting && entry.target !== lastSection) {
        lastSection = entry.target;
        // subtle glow shift on body
        const id = entry.target.id;
        if (id === 'final-wish') {
          document.body.style.transition = 'background 1.5s ease';
        }
      }
    });
  }, { threshold: 0.4 });

  document.querySelectorAll('section').forEach(s => observer.observe(s));
})();


/* ══════════════════════════════════════════════════════════
   14. AGE NUMBER — count-up animation
══════════════════════════════════════════════════════════ */
(function initAgeCounter() {
  const el = document.querySelector('.age-num');
  if (!el) return;

  const target = 52;
  let started  = false;

  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting || started) return;
      started = true;

      let count = 0;
      const duration = 1500;
      const step = duration / target;

      const interval = setInterval(() => {
        count++;
        el.textContent = count;
        if (count >= target) {
          clearInterval(interval);
          el.textContent = target;
        }
      }, step);

      observer.unobserve(el);
    });
  }, { threshold: 0.8 });

  observer.observe(el);
})();


/* ══════════════════════════════════════════════════════════
   15. SCROLL-LINKED OPACITY FOR SCROLL PROMPT
══════════════════════════════════════════════════════════ */
(function initScrollPromptFade() {
  const prompt = document.querySelector('.scroll-prompt');
  if (!prompt) return;

  window.addEventListener('scroll', () => {
    const scrollY = window.scrollY;
    const opacity = Math.max(0, 1 - scrollY / 200);
    prompt.style.opacity = opacity;
  }, { passive: true });
})();


/* ══════════════════════════════════════════════════════════
   16. GALLERY — reflective shimmer on hover
══════════════════════════════════════════════════════════ */
(function initGalleryShimmer() {
  document.querySelectorAll('.gc-inner').forEach(card => {
    card.addEventListener('mousemove', e => {
      const rect   = card.getBoundingClientRect();
      const x = ((e.clientX - rect.left) / rect.width)  * 100;
      const y = ((e.clientY - rect.top)  / rect.height) * 100;
      card.style.setProperty('--mx', x + '%');
      card.style.setProperty('--my', y + '%');
    });
  });

  // Inject shimmer CSS rule
  const style = document.createElement('style');
  style.textContent = `
    .gc-inner::before {
      content: '';
      position: absolute;
      inset: 0;
      background: radial-gradient(
        circle 120px at var(--mx, 50%) var(--my, 50%),
        rgba(255,255,255,0.05),
        transparent 70%
      );
      opacity: 0;
      transition: opacity 0.3s;
      z-index: 3;
      pointer-events: none;
    }
    .gc-inner:hover::before { opacity: 1; }
  `;
  document.head.appendChild(style);
})();


/* ══════════════════════════════════════════════════════════
   17. SMOOTH SCROLL for anchor links
══════════════════════════════════════════════════════════ */
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', e => {
    e.preventDefault();
    const target = document.querySelector(anchor.getAttribute('href'));
    if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
});