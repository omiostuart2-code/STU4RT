// STUART HQ — shared behaviour

document.addEventListener('DOMContentLoaded', () => {
  // welcome / boot screen — plays once per browser session, only on pages that have it
  const welcome = document.getElementById('welcome-screen');
  if (welcome) {
    const pct = welcome.querySelector('.welcome-pct');
    const alreadySeen = sessionStorage.getItem('hq-welcomed');
    const finishWelcome = () => {
      welcome.classList.add('hide');
      document.body.classList.add('welcome-done');
      sessionStorage.setItem('hq-welcomed', '1');
    };
    if (alreadySeen) {
      welcome.remove();
      document.body.classList.add('welcome-done');
    } else {
      let n = 0;
      const tick = setInterval(() => {
        n = Math.min(100, n + Math.round(Math.random() * 14) + 4);
        pct.textContent = n + '%';
        if (n >= 100) clearInterval(tick);
      }, 220);
      setTimeout(finishWelcome, 2300);
      welcome.querySelector('.welcome-skip').addEventListener('click', () => {
        clearInterval(tick);
        finishWelcome();
      });
    }
  }

  // scroll-reveal: fade/rise elements into view
  const revealEls = document.querySelectorAll('.section-head, .card-grid, .panel, .gallery-grid, .social-grid, .stat-strip, .article-body, .form-panel');
  revealEls.forEach(el => {
    el.classList.add('reveal');
    if (el.classList.contains('card-grid') || el.classList.contains('gallery-grid') || el.classList.contains('social-grid')) {
      el.classList.add('reveal-stagger');
    }
  });
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('in-view');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    revealEls.forEach(el => io.observe(el));
  } else {
    revealEls.forEach(el => el.classList.add('in-view'));
  }

  // mobile nav toggle
  const toggle = document.querySelector('.nav-toggle');
  const links = document.querySelector('.nav-links');
  if (toggle && links) {
    toggle.addEventListener('click', () => links.classList.toggle('open'));
    links.querySelectorAll('a').forEach(a => a.addEventListener('click', () => links.classList.remove('open')));
  }

  // mark active nav link based on current filename
  const here = location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav-links a').forEach(a => {
    const href = a.getAttribute('href');
    if (href === here || (here === '' && href === 'index.html')) a.classList.add('active');
  });

  // lightbox for gallery
  const lightbox = document.querySelector('.lightbox');
  if (lightbox) {
    const content = lightbox.querySelector('.lightbox-content');
    document.querySelectorAll('[data-lightbox]').forEach(item => {
      item.addEventListener('click', () => {
        const type = item.dataset.type;
        const src = item.dataset.src;
        content.innerHTML = type === 'video'
          ? `<video src="${src}" controls autoplay playsinline></video>`
          : `<img src="${src}" alt="">`;
        lightbox.classList.add('open');
      });
    });
    lightbox.addEventListener('click', (e) => {
      if (e.target === lightbox || e.target.classList.contains('lightbox-close')) {
        lightbox.classList.remove('open');
        content.innerHTML = '';
      }
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') { lightbox.classList.remove('open'); content.innerHTML = ''; }
    });
  }

  // simple contact form status message (Formspree posts via fetch to stay on-page)
  const form = document.querySelector('#contact-form');
  if (form) {
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const status = document.querySelector('#form-status');
      const btn = form.querySelector('button[type="submit"]');
      btn.disabled = true; btn.textContent = 'SENDING…';
      try {
        const res = await fetch(form.action, {
          method: 'POST',
          body: new FormData(form),
          headers: { 'Accept': 'application/json' }
        });
        if (res.ok) {
          status.textContent = 'MESSAGE SENT — I\'ll read it soon.';
          status.style.color = 'var(--cyan)';
          form.reset();
        } else {
          status.textContent = 'Something went wrong — try the direct email link below instead.';
          status.style.color = 'var(--magenta)';
        }
      } catch (err) {
        status.textContent = 'Network error — try the direct email link below instead.';
        status.style.color = 'var(--magenta)';
      }
      btn.disabled = false; btn.textContent = 'SEND MESSAGE';
    });
  }
});
