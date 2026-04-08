/* ============================================================
   SVD PACKERS AND MOVERS — script.js
   Handles: Preloader, Navbar, Smooth Scroll, Scroll Animations
   ============================================================ */

'use strict';

/* ── 1. PRELOADER ── */
window.addEventListener('load', () => {
  const preloader = document.getElementById('preloader');
  if (!preloader) return;
  setTimeout(() => {
    preloader.classList.add('hidden');
    // Kick off hero reveal after preloader fades
    document.querySelectorAll('.hero .reveal').forEach((el, i) => {
      setTimeout(() => el.classList.add('visible'), 200 + i * 120);
    });
  }, 2000);
});


/* ── 2. NAVBAR — scroll state + active link ── */
const navbar = document.getElementById('navbar');
const navLinks = document.querySelectorAll('.nav-link');
const sections = document.querySelectorAll('section[id]');

function updateNavbar() {
  if (window.scrollY > 40) {
    navbar.classList.add('scrolled');
  } else {
    navbar.classList.remove('scrolled');
  }

  // Active link highlighting
  let currentSection = '';
  sections.forEach(sec => {
    const top = sec.offsetTop - 100;
    if (window.scrollY >= top) currentSection = sec.getAttribute('id');
  });
  navLinks.forEach(link => {
    link.classList.remove('active');
    if (link.getAttribute('href') === `#${currentSection}`) {
      link.classList.add('active');
    }
  });
}
window.addEventListener('scroll', updateNavbar, { passive: true });
updateNavbar();


/* ── 3. HAMBURGER MENU ── */
const hamburger = document.getElementById('hamburger');
const navLinksContainer = document.getElementById('navLinks');

hamburger.addEventListener('click', () => {
  hamburger.classList.toggle('open');
  navLinksContainer.classList.toggle('open');
});

// Close menu on link click
navLinksContainer.querySelectorAll('.nav-link').forEach(link => {
  link.addEventListener('click', () => {
    hamburger.classList.remove('open');
    navLinksContainer.classList.remove('open');
  });
});

// Close on outside click
document.addEventListener('click', (e) => {
  if (!navbar.contains(e.target)) {
    hamburger.classList.remove('open');
    navLinksContainer.classList.remove('open');
  }
});


/* ── 4. SCROLL REVEAL ANIMATIONS ── */
const revealElements = document.querySelectorAll('.reveal');

const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
      // Unobserve after reveal for performance
      revealObserver.unobserve(entry.target);
    }
  });
}, {
  threshold: 0.12,
  rootMargin: '0px 0px -40px 0px'
});

revealElements.forEach(el => {
  // Skip hero reveals — handled by preloader callback
  if (!el.closest('.hero')) {
    revealObserver.observe(el);
  }
});


/* ── 5. SMOOTH SCROLL for anchor links ── */
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', function (e) {
    const href = this.getAttribute('href');
    if (href === '#') return;
    const target = document.querySelector(href);
    if (!target) return;
    e.preventDefault();
    const offset = parseInt(getComputedStyle(document.documentElement)
      .getPropertyValue('--nav-h')) || 72;
    const top = target.getBoundingClientRect().top + window.scrollY - offset;
    window.scrollTo({ top, behavior: 'smooth' });
  });
});


/* ── 6. FLOATING WHATSAPP — show/hide on scroll ── */
const floatWa = document.getElementById('floatWa');
let lastScroll = 0;

window.addEventListener('scroll', () => {
  const current = window.scrollY;
  if (floatWa) {
    // Always visible but pulse when scrolling up
    if (current < lastScroll && current > 300) {
      floatWa.style.transform = 'scale(1.08)';
    } else {
      floatWa.style.transform = '';
    }
  }
  lastScroll = current;
}, { passive: true });


/* ── 7. SERVICE CARD TILT EFFECT (desktop only) ── */
if (window.matchMedia('(min-width: 768px)').matches) {
  document.querySelectorAll('.service-card:not(.service-cta-card)').forEach(card => {
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const x = ((e.clientX - rect.left) / rect.width - 0.5) * 10;
      const y = ((e.clientY - rect.top) / rect.height - 0.5) * -10;
      card.style.transform = `translateY(-6px) rotateX(${y}deg) rotateY(${x}deg)`;
    });
    card.addEventListener('mouseleave', () => {
      card.style.transform = '';
    });
  });
}


/* ── 8. STAT COUNTER ANIMATION ── */
function animateCounter(el, target, duration = 1800) {
  const start = performance.now();
  const startVal = 0;
  const update = (now) => {
    const elapsed = now - start;
    const progress = Math.min(elapsed / duration, 1);
    // Ease out cubic
    const eased = 1 - Math.pow(1 - progress, 3);
    el.textContent = Math.round(startVal + (target - startVal) * eased);
    if (progress < 1) requestAnimationFrame(update);
  };
  requestAnimationFrame(update);
}

const statsObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (!entry.isIntersecting) return;
    statsObserver.unobserve(entry.target);
    const num = entry.target.querySelector('.why-big-number');
    if (num) {
      const match = num.textContent.match(/\d+/);
      if (match) {
        const target = parseInt(match[0]);
        const suffix = num.querySelector('.gold');
        const suffixText = suffix ? suffix.outerHTML : '';
        num.innerHTML = '0' + suffixText;
        const textNode = num.childNodes[0];
        let count = 0;
        const timer = setInterval(() => {
          count++;
          textNode.textContent = count;
          if (count >= target) clearInterval(timer);
        }, 18);
      }
    }
    // Animate why-stat-card numbers
    entry.target.querySelectorAll('.why-stat-card strong').forEach(el => {
      const original = el.textContent;
      const match = original.match(/(\d+)/);
      if (match) {
        const target = parseInt(match[1]);
        const suffix = original.replace(/\d+/, '');
        let count = 0;
        const step = Math.max(1, Math.floor(target / 40));
        const timer = setInterval(() => {
          count = Math.min(count + step, target);
          el.textContent = count + suffix;
          if (count >= target) clearInterval(timer);
        }, 40);
      }
    });
  });
}, { threshold: 0.3 });

const whyVisual = document.querySelector('.why-visual');
if (whyVisual) statsObserver.observe(whyVisual);


/* ── 9. HERO PARALLAX (subtle) ── */
const heroShapes = document.querySelectorAll('.shape');
window.addEventListener('scroll', () => {
  const y = window.scrollY;
  heroShapes.forEach((shape, i) => {
    const speed = 0.06 + i * 0.03;
    shape.style.transform = `translate(0, ${y * speed}px)`;
  });
}, { passive: true });


/* ── 10. NAV LINK CLICK RIPPLE ── */
navLinks.forEach(link => {
  link.addEventListener('click', function (e) {
    const ripple = document.createElement('span');
    ripple.style.cssText = `
      position:absolute; border-radius:50%; background:rgba(26,79,168,0.15);
      width:100px; height:100px; margin:-50px;
      top:${e.offsetY}px; left:${e.offsetX}px;
      animation: rippleAnim 0.5s linear forwards;
      pointer-events:none;
    `;
    if (!document.getElementById('ripple-style')) {
      const style = document.createElement('style');
      style.id = 'ripple-style';
      style.textContent = '@keyframes rippleAnim{to{transform:scale(2);opacity:0}}';
      document.head.appendChild(style);
    }
    this.style.position = 'relative';
    this.style.overflow = 'hidden';
    this.appendChild(ripple);
    setTimeout(() => ripple.remove(), 500);
  });
});


/* ── INIT LOG ── */
console.log('%c SVD Packers & Movers 🚛 ', 'background:#1A4FA8;color:#D4AF37;font-size:1rem;font-weight:bold;padding:6px 12px;border-radius:6px;');
