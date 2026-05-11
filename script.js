'use strict';

document.addEventListener('DOMContentLoaded', () => {
  initSpotlight();
  initProgressBar();
  initBanner();
  initNavbar();
  initHamburger();
  initScrollFades();
  initCounters();
  initTyping();
  initGalleryFilter();
  initLightbox();
  initBackToTop();
  initPageTransitions();
  initImageTilt();
});

/* ══════════════════════════════════════
   CURSOR SPOTLIGHT
══════════════════════════════════════ */
function initSpotlight() {
  const el = document.getElementById('spotlight');
  if (!el) return;
  let pending = false;
  document.addEventListener('mousemove', e => {
    if (pending) return;
    pending = true;
    requestAnimationFrame(() => {
      el.style.setProperty('--cx', e.clientX + 'px');
      el.style.setProperty('--cy', e.clientY + 'px');
      pending = false;
    });
  });
}

/* ══════════════════════════════════════
   READING PROGRESS BAR
══════════════════════════════════════ */
function initProgressBar() {
  const bar = document.getElementById('progress-bar');
  if (!bar) return;
  window.addEventListener('scroll', () => {
    const scrolled = document.documentElement.scrollTop;
    const total    = document.documentElement.scrollHeight - window.innerHeight;
    bar.style.width = (total > 0 ? (scrolled / total) * 100 : 0) + '%';
  }, { passive: true });
}

/* ══════════════════════════════════════
   STUDENT BANNER (dismiss + persist)
══════════════════════════════════════ */
function initBanner() {
  const banner = document.getElementById('banner');
  const btn    = document.getElementById('banner-close');
  if (!banner || !btn) return;

  if (sessionStorage.getItem('banner-dismissed')) {
    banner.style.display = 'none';
    return;
  }

  btn.addEventListener('click', () => {
    const h = banner.offsetHeight;
    banner.style.maxHeight = h + 'px';
    banner.style.overflow  = 'hidden';
    // Double rAF ensures the browser paints the starting height before animating to 0
    requestAnimationFrame(() => requestAnimationFrame(() => {
      banner.style.transition    = 'max-height 0.4s ease, opacity 0.4s ease, padding 0.4s ease';
      banner.style.maxHeight     = '0';
      banner.style.opacity       = '0';
      banner.style.paddingTop    = '0';
      banner.style.paddingBottom = '0';
      banner.style.minHeight     = '0';
    }));
    sessionStorage.setItem('banner-dismissed', '1');
  });
}

/* ══════════════════════════════════════
   NAVBAR — shrink + active link
══════════════════════════════════════ */
function initNavbar() {
  const nav = document.getElementById('navbar');
  if (!nav) return;

  window.addEventListener('scroll', () => {
    nav.classList.toggle('shrunk', window.scrollY > 60);
  }, { passive: true });

  // Derive current page filename from pathname
  const raw      = window.location.pathname;
  const filename = raw.split('/').pop() || 'index.html';

  const markActive = container => {
    if (!container) return;
    container.querySelectorAll('a[href]').forEach(a => {
      const linkFile = (a.getAttribute('href') || '').split('#')[0] || 'index.html';
      if (linkFile === filename || (filename === '' && linkFile === 'index.html')) {
        a.classList.add('active');
      }
    });
  };

  markActive(nav);
  markActive(document.getElementById('mobile-menu'));
}

/* ══════════════════════════════════════
   HAMBURGER MENU
══════════════════════════════════════ */
function initHamburger() {
  const btn     = document.getElementById('hamburger');
  const menu    = document.getElementById('mobile-menu');
  const overlay = document.getElementById('menu-overlay');
  if (!btn || !menu || !overlay) return;

  const open = () => {
    btn.classList.add('open');
    menu.classList.add('open');
    overlay.classList.add('visible');
    document.body.style.overflow = 'hidden';
    btn.setAttribute('aria-expanded', 'true');
  };

  const close = () => {
    btn.classList.remove('open');
    menu.classList.remove('open');
    overlay.classList.remove('visible');
    document.body.style.overflow = '';
    btn.setAttribute('aria-expanded', 'false');
  };

  btn.addEventListener('click',   () => menu.classList.contains('open') ? close() : open());
  overlay.addEventListener('click', close);
  document.addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
}

/* ══════════════════════════════════════
   SCROLL FADE-IN (.fade-up + .clip-reveal)
══════════════════════════════════════ */
function initScrollFades() {
  const els = document.querySelectorAll('.fade-up, .clip-reveal');
  if (!els.length) return;

  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1 });

  els.forEach(el => observer.observe(el));
}

/* ══════════════════════════════════════
   ANIMATED COUNTERS
══════════════════════════════════════ */
function initCounters() {
  const nums = document.querySelectorAll('.stat-num[data-count]');
  if (!nums.length) return;

  const easeOut  = t => 1 - Math.pow(1 - t, 3);
  const DURATION = 2000;

  const obs = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      obs.unobserve(entry.target);
      const target = +entry.target.dataset.count;
      const start  = performance.now();
      const tick   = now => {
        const p = Math.min((now - start) / DURATION, 1);
        entry.target.textContent = Math.round(easeOut(p) * target).toLocaleString();
        if (p < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    });
  }, { threshold: 0.5 });

  nums.forEach(n => obs.observe(n));
}

/* ══════════════════════════════════════
   TYPING EFFECT (home page hero only)
══════════════════════════════════════ */
function initTyping() {
  const el = document.getElementById('typed-title');
  if (!el) return;

  const text = 'UAE FRONTLINE HEROES';
  let i = 0;

  const timer = setInterval(() => {
    el.textContent += text[i];
    i++;
    if (i >= text.length) {
      clearInterval(timer);
      // Remove blinking cursor a short while after typing finishes
      setTimeout(() => el.classList.add('done'), 900);
    }
  }, 80);
}

/* ══════════════════════════════════════
   GALLERY FILTER
══════════════════════════════════════ */
function initGalleryFilter() {
  const btns  = document.querySelectorAll('.filter-btn');
  const items = document.querySelectorAll('.masonry-item');
  if (!btns.length || !items.length) return;

  btns.forEach(btn => {
    btn.addEventListener('click', () => {
      btns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      const filter = btn.dataset.filter;
      let delay = 0;

      items.forEach(item => {
        const match = filter === 'all' || item.dataset.category === filter;
        if (match) {
          item.style.transitionDelay = (delay * 60) + 'ms';
          item.classList.remove('hidden');
          delay++;
        } else {
          item.style.transitionDelay = '0ms';
          item.classList.add('hidden');
        }
      });
    });
  });
}

/* ══════════════════════════════════════
   LIGHTBOX
══════════════════════════════════════ */
function initLightbox() {
  const items    = document.querySelectorAll('.masonry-item');
  const lb       = document.getElementById('lightbox');
  const backdrop = document.getElementById('lb-backdrop');
  const lbImg    = document.getElementById('lb-img');
  const lbCap    = document.getElementById('lb-cap');
  const closeBtn = document.getElementById('lb-close');
  const prevBtn  = document.getElementById('lb-prev');
  const nextBtn  = document.getElementById('lb-next');

  if (!lb || !backdrop || !lbImg || !items.length) return;

  let current     = 0;
  let touchStartX = 0;

  const getVisible = () => Array.from(items).filter(it => !it.classList.contains('hidden'));

  const show = idx => {
    const visible = getVisible();
    if (!visible.length) return;
    current = ((idx % visible.length) + visible.length) % visible.length;
    const item = visible[current];
    const img  = item.querySelector('img');
    lbImg.src              = img.src;
    lbImg.alt              = img.alt;
    lbCap.textContent      = item.dataset.caption || '';
    lb.hidden              = false;
    backdrop.hidden        = false;
    closeBtn.hidden        = false;
    prevBtn.hidden         = false;
    nextBtn.hidden         = false;
    document.body.style.overflow = 'hidden';
    closeBtn.focus();
  };

  const hide = () => {
    lb.hidden              = true;
    backdrop.hidden        = true;
    closeBtn.hidden        = true;
    prevBtn.hidden         = true;
    nextBtn.hidden         = true;
    document.body.style.overflow = '';
  };

  const navigate = dir => {
    const visible = getVisible();
    if (!visible.length) return;
    current = ((current + dir) + visible.length) % visible.length;
    const item = visible[current];
    const img  = item.querySelector('img');
    lbImg.src         = img.src;
    lbImg.alt         = img.alt;
    lbCap.textContent = item.dataset.caption || '';
  };

  // Open on item click (click bubbles from zoom button too)
  items.forEach(item => {
    item.addEventListener('click', () => {
      if (item.classList.contains('hidden')) return;
      show(getVisible().indexOf(item));
    });
  });

  closeBtn.addEventListener('click',  hide);
  backdrop.addEventListener('click',  hide);
  prevBtn.addEventListener('click',   () => navigate(-1));
  nextBtn.addEventListener('click',   () => navigate(1));

  // Keyboard navigation + close
  document.addEventListener('keydown', e => {
    if (lb.hidden) return;
    if (e.key === 'Escape')     hide();
    if (e.key === 'ArrowLeft')  navigate(-1);
    if (e.key === 'ArrowRight') navigate(1);
  });

  // Touch swipe
  lb.addEventListener('touchstart', e => {
    touchStartX = e.touches[0].clientX;
  }, { passive: true });

  lb.addEventListener('touchend', e => {
    const delta = touchStartX - e.changedTouches[0].clientX;
    if (Math.abs(delta) > 50) navigate(delta > 0 ? 1 : -1);
  });
}

/* ══════════════════════════════════════
   BACK TO TOP
══════════════════════════════════════ */
function initBackToTop() {
  const btn = document.getElementById('back-to-top');
  if (!btn) return;

  window.addEventListener('scroll', () => {
    btn.classList.toggle('visible', window.scrollY > 400);
  }, { passive: true });

  btn.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
}

/* ══════════════════════════════════════
   3D IMAGE TILT
══════════════════════════════════════ */
function initImageTilt() {
  if ('ontouchstart' in window) return;

  document.querySelectorAll('.hero-stage').forEach(stage => {
    const target = stage.querySelector('.img-stack, .img-single');
    if (!target) return;

    stage.addEventListener('mousemove', e => {
      const rect = stage.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width - 0.5;
      const y = (e.clientY - rect.top) / rect.height - 0.5;
      target.style.transform =
        `perspective(1000px) rotateY(${x * 14}deg) rotateX(${-y * 9}deg) scale(1.03)`;
    });

    stage.addEventListener('mouseleave', () => {
      target.style.transform =
        'perspective(1000px) rotateY(0deg) rotateX(0deg) scale(1)';
    });
  });
}

/* ══════════════════════════════════════
   PAGE TRANSITIONS
══════════════════════════════════════ */
function initPageTransitions() {
  document.querySelectorAll('a[href]').forEach(a => {
    const href = a.getAttribute('href');
    if (!href) return;
    // Skip external, anchor-only, protocol links
    if (href.startsWith('http') ||
        href.startsWith('//') ||
        href.startsWith('#') ||
        href.startsWith('mailto:') ||
        href.startsWith('tel:')) return;

    a.addEventListener('click', e => {
      e.preventDefault();
      document.body.style.animation = 'pageFadeOut 0.28s ease forwards';
      setTimeout(() => { window.location.href = href; }, 280);
    });
  });
}
