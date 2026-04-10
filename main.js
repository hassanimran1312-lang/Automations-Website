// ── Config ────────────────────────────────────────────────────────────────────
const FORM_ENDPOINT = '';                 // POST URL. Empty = mailto fallback.
const FORM_EMAIL    = 'hello@noctura.co';
const CALENDLY_URL  = '#';               // Replace with your Calendly link.

// ── Loader ────────────────────────────────────────────────────────────────────
function initLoader() {
  const overlay  = document.getElementById('loader');
  const progress = document.getElementById('loader-progress');
  const lineIds  = ['l1', 'l2', 'l3', 'l4'];
  const delays   = [400, 700, 700, 300];
  const total    = delays.reduce((a, b) => a + b, 0);
  let   idx      = 0;
  let   elapsed  = 0;

  function showNext() {
    if (idx >= lineIds.length) {
      progress.style.width = '100%';
      setTimeout(() => {
        overlay.classList.add('done');
        setTimeout(() => overlay.remove(), 550);
      }, 400);
      return;
    }
    document.getElementById(lineIds[idx]).classList.add('visible');
    elapsed += delays[idx];
    progress.style.width = Math.round((elapsed / total) * 92) + '%';
    setTimeout(showNext, delays[idx]);
    idx++;
  }

  setTimeout(showNext, 300);
}


// ── Scroll Driver ─────────────────────────────────────────────────────────────
function initScrollDriver() {
  const scrollHint = document.getElementById('scroll-hint');
  let hintDone = false;
  window.addEventListener('scroll', () => {
    if (!hintDone && window.scrollY > 10) { scrollHint.style.opacity = '0'; hintDone = true; }
  });
}

// ── Navigation ────────────────────────────────────────────────────────────────
function initNav() {
  const nav       = document.getElementById('nav');
  const hamburger = document.getElementById('hamburger');
  const mobileNav = document.getElementById('mobile-nav');
  const closeBtn  = document.getElementById('mobile-close');

  window.addEventListener('scroll', () => nav.classList.toggle('scrolled', window.scrollY > 10));

  hamburger.addEventListener('click', () => {
    mobileNav.classList.add('open');
    mobileNav.setAttribute('aria-hidden', 'false');
  });

  function closeMobile() {
    mobileNav.classList.remove('open');
    mobileNav.setAttribute('aria-hidden', 'true');
  }

  closeBtn.addEventListener('click', closeMobile);
  mobileNav.querySelectorAll('a').forEach(a => a.addEventListener('click', closeMobile));

  document.querySelectorAll('a[href^="#"]').forEach(a => {
    a.addEventListener('click', e => {
      const target = document.querySelector(a.getAttribute('href'));
      if (!target) return;
      e.preventDefault();
      target.scrollIntoView({ behavior: 'smooth' });
    });
  });
}

// ── Magnetic Cursor ───────────────────────────────────────────────────────────
function initMagneticCursor() {
  const targets = [
    document.getElementById('hero-headline'),
    document.getElementById('hero-sub'),
    document.getElementById('hero-ctas'),
  ].filter(Boolean);

  const MAX = 12, LERP = 0.08;
  const cur = targets.map(() => ({ x: 0, y: 0 }));
  const dst = targets.map(() => ({ x: 0, y: 0 }));
  let mouse = { x: window.innerWidth / 2, y: window.innerHeight / 2 };
  let active = true;

  window.addEventListener('mousemove', e => { mouse.x = e.clientX; mouse.y = e.clientY; });
  window.addEventListener('scroll', () => {
    active = window.scrollY < window.innerHeight * 0.8;
    if (!active) targets.forEach((el, i) => {
      cur[i].x = cur[i].y = 0;
      el.style.transform = 'translate(0,0)';
    });
  });

  (function tick() {
    requestAnimationFrame(tick);
    if (!active) return;
    const cx = window.innerWidth / 2, cy = window.innerHeight / 2;
    targets.forEach((el, i) => {
      dst[i].x = ((mouse.x - cx) / cx) * MAX;
      dst[i].y = ((mouse.y - cy) / cy) * MAX;
      cur[i].x += (dst[i].x - cur[i].x) * LERP;
      cur[i].y += (dst[i].y - cur[i].y) * LERP;
      el.style.transform = `translate(${cur[i].x.toFixed(2)}px,${cur[i].y.toFixed(2)}px)`;
    });
  })();
}

// ── Section Reveals ───────────────────────────────────────────────────────────
function initReveal() {
  const obs = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const siblings = Array.from(entry.target.parentElement.children);
      const delay    = siblings.indexOf(entry.target) * 100;
      setTimeout(() => entry.target.classList.add('visible'), delay);
      obs.unobserve(entry.target);
    });
  }, { threshold: 0.15 });

  document.querySelectorAll('.reveal').forEach(el => obs.observe(el));
}

// ── Stats Count-Up ────────────────────────────────────────────────────────────
function initStats() {
  function easeOut(t) { return 1 - Math.pow(1 - t, 3); }

  function animateStat(el) {
    const target = parseInt(el.dataset.target, 10);
    const suffix = el.dataset.suffix || '';
    const start  = Date.now();
    (function tick() {
      const p = Math.min(1, (Date.now() - start) / 1200);
      el.textContent = Math.round(easeOut(p) * target) + suffix;
      if (p < 1) requestAnimationFrame(tick);
    })();
  }

  const obs = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      animateStat(entry.target);
      obs.unobserve(entry.target);
    });
  }, { threshold: 0.5 });

  document.querySelectorAll('[data-target]').forEach(el => obs.observe(el));
}

// ── Testimonial Slider ────────────────────────────────────────────────────────
function initSlider() {
  const track   = document.getElementById('slider-track');
  const dotsEl  = document.getElementById('slider-dots');
  const prevBtn = document.getElementById('slide-prev');
  const nextBtn = document.getElementById('slide-next');
  const cards   = Array.from(track.querySelectorAll('.testimonial-card'));
  const total   = cards.length;
  let   current = 0;

  cards.forEach((_, i) => {
    const d = document.createElement('div');
    d.className = 'slider-dot' + (i === 0 ? ' active' : '');
    d.addEventListener('click', () => goTo(i));
    dotsEl.appendChild(d);
  });

  function getDots() { return Array.from(dotsEl.querySelectorAll('.slider-dot')); }

  function goTo(idx) {
    current = Math.max(0, Math.min(total - 1, idx));
    const cardW = cards[0].offsetWidth + 20;
    track.style.transform = `translateX(-${current * cardW}px)`;
    getDots().forEach((d, i) => d.classList.toggle('active', i === current));
    prevBtn.disabled = current === 0;
    nextBtn.disabled = current === total - 1;
  }

  prevBtn.addEventListener('click', () => goTo(current - 1));
  nextBtn.addEventListener('click', () => goTo(current + 1));

  // Desktop drag
  let dragStart = null;
  track.addEventListener('mousedown', e => { dragStart = e.clientX; track.classList.add('dragging'); });
  window.addEventListener('mouseup', e => {
    if (dragStart === null) return;
    const delta = dragStart - e.clientX;
    if (Math.abs(delta) > 50) goTo(delta > 0 ? current + 1 : current - 1);
    dragStart = null;
    track.classList.remove('dragging');
  });

  // Mobile swipe
  let touchStart = null;
  track.addEventListener('touchstart', e => { touchStart = e.touches[0].clientX; }, { passive: true });
  track.addEventListener('touchend', e => {
    if (touchStart === null) return;
    const delta = touchStart - e.changedTouches[0].clientX;
    if (Math.abs(delta) > 50) goTo(delta > 0 ? current + 1 : current - 1);
    touchStart = null;
  });

  window.addEventListener('resize', () => goTo(current));
  goTo(0);
}

// ── Contact Form ──────────────────────────────────────────────────────────────
function initForm() {
  const form      = document.getElementById('contact-form');
  const submitBtn = document.getElementById('form-submit');
  const errorEl   = document.getElementById('form-error');
  const successEl = document.getElementById('form-success');

  document.getElementById('calendly-link').href = CALENDLY_URL;

  function validEmail(v) { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v); }
  function showErr(msg)  { errorEl.textContent = msg; errorEl.style.display = 'block'; }
  function hideErr()     { errorEl.style.display = 'none'; }

  function showSuccess() {
    form.style.transition = 'opacity 0.4s ease';
    form.style.opacity = '0';
    setTimeout(() => {
      form.style.display = 'none';
      successEl.style.display = 'flex';
      setTimeout(() => { successEl.style.opacity = '1'; }, 50);
    }, 400);
  }

  form.addEventListener('submit', async e => {
    e.preventDefault();
    hideErr();

    const name    = document.getElementById('f-name').value.trim();
    const email   = document.getElementById('f-email').value.trim();
    const message = document.getElementById('f-message').value.trim();

    if (!name)              return showErr('Please enter your name.');
    if (!validEmail(email)) return showErr('Please enter a valid email address.');
    if (!message)           return showErr('Please describe your project.');

    submitBtn.disabled    = true;
    submitBtn.textContent = 'Sending...';

    try {
      if (FORM_ENDPOINT) {
        const res = await fetch(FORM_ENDPOINT, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ name, email, message }),
        });
        if (!res.ok) throw new Error('Server error');
      } else {
        const sub  = encodeURIComponent('Project Inquiry from ' + name);
        const body = encodeURIComponent(`Name: ${name}\nEmail: ${email}\n\n${message}`);
        window.location.href = `mailto:${FORM_EMAIL}?subject=${sub}&body=${body}`;
      }
      showSuccess();
    } catch {
      submitBtn.disabled    = false;
      submitBtn.textContent = 'Send Message \u2192';
      showErr('Something went wrong. Please try again or email us directly.');
    }
  });
}

// ── Bootstrap ─────────────────────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  initLoader();
  initScrollDriver();
  initNav();
  initMagneticCursor();
  initReveal();
  initStats();
  initSlider();
  initForm();
});
