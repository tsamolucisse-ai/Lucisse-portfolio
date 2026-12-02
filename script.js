/**
 * ================================================================
 * ALEX MORGAN PORTFOLIO — SCRIPT.JS
 * Author: Alex Morgan
 * Description: Complete vanilla JavaScript for the portfolio.
 *              Includes: Preloader, Theme Toggle, Typed Text,
 *              Smooth Scroll, Scroll Reveal, Particle Canvas,
 *              3D Tilt Effect, Portfolio Filter, Stats Counter,
 *              Skill Bars, Contact Form Validation, Navbar Logic,
 *              and more.
 * ================================================================
 */

'use strict';

/* ================================================================
   UTILITY HELPERS
   ================================================================ */

/**
 * Shorthand querySelector
 * @param {string} selector
 * @param {Element} [parent=document]
 */
const qs  = (selector, parent = document) => parent.querySelector(selector);
const qsa = (selector, parent = document) => [...parent.querySelectorAll(selector)];


/* ================================================================
   1. PRELOADER
   ================================================================ */

const initPreloader = () => {
  const preloader = qs('#preloader');
  if (!preloader) return;

  // Hide preloader after window loads (min 1.5s for animation)
  const hide = () => {
    setTimeout(() => {
      preloader.classList.add('hidden');
      // Remove from DOM after transition
      preloader.addEventListener('transitionend', () => {
        preloader.remove();
        // Trigger entrance animations
        triggerHeroAnimations();
      }, { once: true });
    }, 1500);
  };

  if (document.readyState === 'complete') {
    hide();
  } else {
    window.addEventListener('load', hide);
  }
};


/* ================================================================
   2. THEME TOGGLE (Light / Dark Mode)
   ================================================================ */

const initThemeToggle = () => {
  const toggle = qs('#theme-toggle');
  const html   = document.documentElement;

  if (!toggle) return;

  // Load saved preference, default to dark
  const savedTheme = localStorage.getItem('portfolio-theme') || 'dark';
  html.setAttribute('data-theme', savedTheme);

  toggle.addEventListener('click', () => {
    const current  = html.getAttribute('data-theme');
    const newTheme = current === 'dark' ? 'light' : 'dark';

    html.setAttribute('data-theme', newTheme);
    localStorage.setItem('portfolio-theme', newTheme);

    // Announce theme change for screen readers
    toggle.setAttribute('aria-label',
      `Switch to ${newTheme === 'dark' ? 'light' : 'dark'} mode`
    );
  });
};


/* ================================================================
   3. TYPED TEXT ANIMATION
   ================================================================ */

const initTypedText = () => {
  const typedEl  = qs('#typed-text');
  if (!typedEl) return;

  const roles = [
    'Web Developer',
    'Graphic Designer',
    'Motion Graphics Artist',
    'Digital Marketer',
  ];

  let roleIndex  = 0;
  let charIndex  = 0;
  let isDeleting = false;
  let isPaused   = false;

  const TYPE_SPEED   = 80;   // ms per character when typing
  const DELETE_SPEED = 45;   // ms per character when deleting
  const PAUSE_AFTER  = 2000; // ms to pause after full word

  const type = () => {
    const currentRole = roles[roleIndex];

    if (isDeleting) {
      // Remove one character
      typedEl.textContent = currentRole.substring(0, charIndex - 1);
      charIndex--;
    } else {
      // Add one character
      typedEl.textContent = currentRole.substring(0, charIndex + 1);
      charIndex++;
    }

    // Word fully typed — pause then start deleting
    if (!isDeleting && charIndex === currentRole.length) {
      if (!isPaused) {
        isPaused = true;
        setTimeout(() => {
          isDeleting = true;
          isPaused   = false;
          type();
        }, PAUSE_AFTER);
        return;
      }
    }

    // Word fully deleted — move to next role
    if (isDeleting && charIndex === 0) {
      isDeleting  = false;
      roleIndex   = (roleIndex + 1) % roles.length;
    }

    const speed = isDeleting ? DELETE_SPEED : TYPE_SPEED;
    setTimeout(type, speed);
  };

  // Start typing after a short delay
  setTimeout(type, 800);
};


/* ================================================================
   4. PARTICLE / NETWORK CANVAS BACKGROUND
   ================================================================ */

const initHeroCanvas = () => {
  const canvas = qs('#hero-canvas');
  if (!canvas) return;

  const ctx    = canvas.getContext('2d');
  let W, H, particles, animId;

  // Resize canvas to fill hero section
  const resize = () => {
    W = canvas.width  = canvas.offsetWidth;
    H = canvas.height = canvas.offsetHeight;
  };

  // Get accent color from CSS variable
  const getAccentColor = () => {
    const theme  = document.documentElement.getAttribute('data-theme');
    return theme === 'light' ? '2, 132, 199' : '56, 189, 248';
  };

  // Particle class
  class Particle {
    constructor() {
      this.reset();
    }

    reset() {
      this.x    = Math.random() * W;
      this.y    = Math.random() * H;
      this.vx   = (Math.random() - 0.5) * 0.5;
      this.vy   = (Math.random() - 0.5) * 0.5;
      this.r    = Math.random() * 2 + 1;
      this.alpha = Math.random() * 0.5 + 0.2;
    }

    update() {
      this.x += this.vx;
      this.y += this.vy;

      // Wrap around edges
      if (this.x < 0) this.x = W;
      if (this.x > W) this.x = 0;
      if (this.y < 0) this.y = H;
      if (this.y > H) this.y = 0;
    }

    draw() {
      const color = getAccentColor();
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${color}, ${this.alpha})`;
      ctx.fill();
    }
  }

  // Draw connecting lines between nearby particles
  const drawConnections = () => {
    const color       = getAccentColor();
    const maxDistance = 120;

    for (let i = 0; i < particles.length; i++) {
      for (let j = i + 1; j < particles.length; j++) {
        const dx   = particles[i].x - particles[j].x;
        const dy   = particles[i].y - particles[j].y;
        const dist = Math.sqrt(dx * dx + dy * dy);

        if (dist < maxDistance) {
          const alpha = (1 - dist / maxDistance) * 0.15;
          ctx.beginPath();
          ctx.moveTo(particles[i].x, particles[i].y);
          ctx.lineTo(particles[j].x, particles[j].y);
          ctx.strokeStyle = `rgba(${color}, ${alpha})`;
          ctx.lineWidth   = 0.8;
          ctx.stroke();
        }
      }
    }
  };

  // Initialize particles
  const init = () => {
    resize();
    // Responsive particle count
    const count = Math.min(60, Math.floor((W * H) / 20000));
    particles   = Array.from({ length: count }, () => new Particle());
  };

  // Animation loop
  const animate = () => {
    ctx.clearRect(0, 0, W, H);

    particles.forEach(p => {
      p.update();
      p.draw();
    });

    drawConnections();

    animId = requestAnimationFrame(animate);
  };

  // Pause animation when tab is hidden (performance)
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      cancelAnimationFrame(animId);
    } else {
      animate();
    }
  });

  // Handle resize
  let resizeTimer;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      init();
    }, 200);
  });

  init();
  animate();
};


/* ================================================================
   5. 3D TILT EFFECT ON HERO PHOTO
   ================================================================ */

const initTiltEffect = () => {
  const card = qs('#tilt-card');
  if (!card) return;

  // Skip on touch devices
  if (window.matchMedia('(hover: none)').matches) return;

  const MAX_TILT = 12; // degrees

  card.addEventListener('mousemove', (e) => {
    const rect   = card.getBoundingClientRect();
    const cx     = rect.left + rect.width  / 2;
    const cy     = rect.top  + rect.height / 2;
    const dx     = (e.clientX - cx) / (rect.width  / 2);
    const dy     = (e.clientY - cy) / (rect.height / 2);

    const rotateX = -dy * MAX_TILT;
    const rotateY =  dx * MAX_TILT;

    card.style.transform = `perspective(800px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale3d(1.04,1.04,1.04)`;
  });

  card.addEventListener('mouseleave', () => {
    card.style.transform = 'perspective(800px) rotateX(0deg) rotateY(0deg) scale3d(1,1,1)';
    card.style.transition = 'transform 0.5s cubic-bezier(0.4, 0, 0.2, 1)';
    setTimeout(() => { card.style.transition = ''; }, 500);
  });

  card.addEventListener('mouseenter', () => {
    card.style.transition = 'transform 0.1s ease';
  });
};


/* ================================================================
   6. NAVIGATION BAR — Scroll Behavior & Active Link
   ================================================================ */

const initNavbar = () => {
  const navbar      = qs('#navbar');
  const navLinks    = qsa('.nav-link');
  const sections    = qsa('section[id]');

  if (!navbar) return;

  // Add scrolled class for shadow
  const handleScroll = () => {
    if (window.scrollY > 20) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }

    // Update active nav link based on scroll position
    let current = '';

    sections.forEach(section => {
      const sectionTop    = section.offsetTop - 120;
      const sectionBottom = sectionTop + section.offsetHeight;

      if (window.scrollY >= sectionTop && window.scrollY < sectionBottom) {
        current = section.getAttribute('id');
      }
    });

    navLinks.forEach(link => {
      link.classList.toggle('active', link.dataset.section === current);
    });
  };

  window.addEventListener('scroll', handleScroll, { passive: true });
  handleScroll(); // run once on load
};


/* ================================================================
   7. HAMBURGER MENU (Mobile)
   ================================================================ */

const initHamburger = () => {
  const hamburger  = qs('#hamburger');
  const mobileMenu = qs('#mobile-menu');
  const mobileLinks = qsa('.mobile-link');

  if (!hamburger || !mobileMenu) return;

  const toggle = () => {
    const isOpen = hamburger.classList.toggle('open');
    mobileMenu.classList.toggle('open', isOpen);
    hamburger.setAttribute('aria-expanded', String(isOpen));
    mobileMenu.setAttribute('aria-hidden', String(!isOpen));
    document.body.style.overflow = isOpen ? 'hidden' : '';
  };

  const close = () => {
    hamburger.classList.remove('open');
    mobileMenu.classList.remove('open');
    hamburger.setAttribute('aria-expanded', 'false');
    mobileMenu.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  };

  hamburger.addEventListener('click', toggle);

  // Close when a link is clicked
  mobileLinks.forEach(link => link.addEventListener('click', close));

  // Close on outside click
  document.addEventListener('click', (e) => {
    if (!hamburger.contains(e.target) && !mobileMenu.contains(e.target)) {
      close();
    }
  });

  // Close on Escape key
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') close();
  });
};


/* ================================================================
   8. SMOOTH SCROLL FOR ALL NAV LINKS
   ================================================================ */

const initSmoothScroll = () => {
  const NAV_HEIGHT = parseInt(
    getComputedStyle(document.documentElement).getPropertyValue('--nav-height') || '72'
  );

  // Handle all anchor links pointing to same-page sections
  document.addEventListener('click', (e) => {
    const link = e.target.closest('a[href^="#"]');
    if (!link) return;

    const targetId = link.getAttribute('href');
    if (targetId === '#') return;

    const target = qs(targetId);
    if (!target) return;

    e.preventDefault();

    const targetTop = target.getBoundingClientRect().top + window.scrollY - NAV_HEIGHT;

    window.scrollTo({
      top:      targetTop,
      behavior: 'smooth',
    });
  });
};


/* ================================================================
   9. SCROLL REVEAL ANIMATION (Intersection Observer)
   ================================================================ */

const initScrollReveal = () => {
  const revealElements = qsa('.reveal-up, .reveal-left, .reveal-right');

  if (!revealElements.length) return;

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          // Animate skill bars if inside
          const bars = qsa('.skill-bar-fill', entry.target.closest('.service-card') || entry.target);
          bars.forEach(bar => animateSkillBar(bar));
          // Stop observing after animation
          observer.unobserve(entry.target);
        }
      });
    },
    {
      threshold:   0.12,
      rootMargin: '0px 0px -50px 0px',
    }
  );

  revealElements.forEach(el => observer.observe(el));
};


/* ================================================================
   10. SKILL BAR ANIMATION
   ================================================================ */

const animateSkillBar = (bar) => {
  if (!bar || bar.dataset.animated) return;
  bar.dataset.animated = 'true';

  const targetWidth = bar.dataset.width || '0';
  bar.style.width   = `${targetWidth}%`;
};

// Also observe service cards specifically for skill bars
const initSkillBars = () => {
  const cards = qsa('.service-card');

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const bars = qsa('.skill-bar-fill', entry.target);
          bars.forEach(bar => animateSkillBar(bar));
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.3 }
  );

  cards.forEach(card => observer.observe(card));
};


/* ================================================================
   11. STATS COUNTER ANIMATION
   ================================================================ */

const initStatsCounter = () => {
  const statNumbers = qsa('.stat-number');
  if (!statNumbers.length) return;

  const animateCounter = (el) => {
    if (el.dataset.counted) return;
    el.dataset.counted = 'true';

    const target    = parseInt(el.dataset.target) || 0;
    const duration  = 1800; // ms
    const step      = 16;   // ~60fps
    const increment = target / (duration / step);
    let current     = 0;

    const timer = setInterval(() => {
      current += increment;
      if (current >= target) {
        current = target;
        clearInterval(timer);
      }
      el.textContent = Math.floor(current);
    }, step);
  };

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          animateCounter(entry.target);
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.5 }
  );

  statNumbers.forEach(el => observer.observe(el));
};


/* ================================================================
   12. PORTFOLIO FILTER SYSTEM
   ================================================================ */

const initPortfolioFilter = () => {
  const filterBtns  = qsa('.filter-btn');
  const cards       = qsa('.portfolio-card');
  const grid        = qs('#portfolio-grid');

  if (!filterBtns.length || !cards.length) return;

  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      // Update active state
      filterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      const filter = btn.dataset.filter;

      // Animate cards
      cards.forEach(card => {
        const category = card.dataset.category;
        const show     = filter === 'all' || category === filter;

        if (!show) {
          // Hide card
          card.classList.add('hiding');
          card.addEventListener('animationend', () => {
            card.classList.add('hidden');
            card.classList.remove('hiding');
          }, { once: true });
        } else {
          // Show card
          card.classList.remove('hidden', 'hiding');
          card.classList.add('showing');
          card.addEventListener('animationend', () => {
            card.classList.remove('showing');
          }, { once: true });
        }
      });

      // Update aria-live announcement
      const visibleCount = [...cards].filter(c => !c.classList.contains('hidden')).length;
      if (grid) {
        grid.setAttribute('aria-label', `Showing ${visibleCount} projects`);
      }
    });
  });
};


/* ================================================================
   13. CONTACT FORM VALIDATION & SUBMISSION
   ================================================================ */

const initContactForm = () => {
  const form       = qs('#contact-form');
  const submitBtn  = qs('#submit-btn');
  const successMsg = qs('#form-success');

  if (!form) return;

  // Real-time validation helpers
  const validators = {
    name: (v) => {
      if (!v.trim())              return 'Full name is required.';
      if (v.trim().length < 2)    return 'Name must be at least 2 characters.';
      return '';
    },
    email: (v) => {
      if (!v.trim())              return 'Email address is required.';
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) return 'Please enter a valid email address.';
      return '';
    },
    subject: (v) => {
      if (!v)                     return 'Please select a service.';
      return '';
    },
    message: (v) => {
      if (!v.trim())              return 'Message is required.';
      if (v.trim().length < 20)   return 'Message must be at least 20 characters.';
      return '';
    },
  };

  const showError = (fieldName, message) => {
    const errorEl = qs(`#${fieldName}-error`);
    const input   = qs(`#${fieldName}`, form);
    if (errorEl) errorEl.textContent = message;
    if (input)   input.classList.toggle('error', !!message);
  };

  const clearError = (fieldName) => showError(fieldName, '');

  // Add styles for error state
  const style = document.createElement('style');
  style.textContent = `
    .form-input.error {
      border-color: #f87171 !important;
      box-shadow: 0 0 0 3px rgba(248, 113, 113, 0.15) !important;
    }
  `;
  document.head.appendChild(style);

  // Live validation on blur
  ['name', 'email', 'subject', 'message'].forEach(field => {
    const input = qs(`#${field}`, form);
    if (!input) return;

    input.addEventListener('blur', () => {
      const error = validators[field](input.value);
      showError(field, error);
    });

    input.addEventListener('input', () => {
      if (input.classList.contains('error')) {
        const error = validators[field](input.value);
        showError(field, error);
      }
    });
  });

  // Form submission
  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    // Validate all fields
    let isValid = true;
    ['name', 'email', 'subject', 'message'].forEach(field => {
      const input = qs(`#${field}`, form);
      if (!input) return;
      const error = validators[field](input.value);
      showError(field, error);
      if (error) isValid = false;
    });

    if (!isValid) return;

    // Show loading state
    submitBtn.classList.add('loading');
    submitBtn.disabled = true;

    // Simulate async form submission (replace with actual fetch/API call)
    await new Promise(resolve => setTimeout(resolve, 2000));

    // Success
    submitBtn.classList.remove('loading');
    submitBtn.disabled = false;
    form.reset();
    ['name', 'email', 'subject', 'message'].forEach(clearError);

    if (successMsg) {
      successMsg.removeAttribute('hidden');
      successMsg.scrollIntoView({ behavior: 'smooth', block: 'nearest' });

      // Hide success after 6 seconds
      setTimeout(() => {
        successMsg.setAttribute('hidden', '');
      }, 6000);
    }
  });
};


/* ================================================================
   14. BACK TO TOP BUTTON
   ================================================================ */

const initBackToTop = () => {
  const btn = qs('#back-to-top');
  if (!btn) return;

  window.addEventListener('scroll', () => {
    if (window.scrollY > 500) {
      btn.removeAttribute('hidden');
    } else {
      btn.setAttribute('hidden', '');
    }
  }, { passive: true });

  btn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
};


/* ================================================================
   15. HERO ENTRANCE ANIMATIONS
   ================================================================ */

const triggerHeroAnimations = () => {
  const heroText  = qs('.hero-text');
  const heroPhoto = qs('.hero-photo-wrapper');

  // Small stagger between left and right
  if (heroText) {
    setTimeout(() => heroText.classList.add('visible'), 100);
  }
  if (heroPhoto) {
    setTimeout(() => heroPhoto.classList.add('visible'), 300);
  }
};


/* ================================================================
   16. DYNAMIC FOOTER YEAR
   ================================================================ */

const initFooterYear = () => {
  const yearEl = qs('#year');
  if (yearEl) {
    yearEl.textContent = new Date().getFullYear();
  }
};


/* ================================================================
   17. MOUSE CURSOR GLOW EFFECT (Desktop only)
   ================================================================ */

const initCursorGlow = () => {
  // Only on non-touch devices
  if (window.matchMedia('(hover: none)').matches) return;

  const glow = document.createElement('div');
  glow.id = 'cursor-glow';
  Object.assign(glow.style, {
    position:        'fixed',
    width:           '300px',
    height:          '300px',
    borderRadius:    '50%',
    pointerEvents:   'none',
    zIndex:          '0',
    transform:       'translate(-50%, -50%)',
    transition:      'opacity 0.3s ease',
    background:      'radial-gradient(circle, rgba(56,189,248,0.06) 0%, transparent 70%)',
    opacity:         '0',
  });
  document.body.appendChild(glow);

  let mouseX = 0, mouseY = 0;
  let glowX  = 0, glowY  = 0;

  document.addEventListener('mousemove', (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
    glow.style.opacity = '1';
  });

  document.addEventListener('mouseleave', () => {
    glow.style.opacity = '0';
  });

  // Smooth follow
  const followCursor = () => {
    glowX += (mouseX - glowX) * 0.08;
    glowY += (mouseY - glowY) * 0.08;
    glow.style.left = `${glowX}px`;
    glow.style.top  = `${glowY}px`;
    requestAnimationFrame(followCursor);
  };

  followCursor();
};


/* ================================================================
   18. SERVICE CARD — Dynamic Glow Color on Hover
   ================================================================ */

const initCardGlowColors = () => {
  const cards = qsa('.service-card');

  cards.forEach(card => {
    const glowEl   = qs('.card-glow', card);
    const iconWrap = qs('.card-icon-wrapper', card);
    if (!glowEl || !iconWrap) return;

    const color = getComputedStyle(iconWrap).getPropertyValue('--card-color').trim();

    card.addEventListener('mouseenter', () => {
      glowEl.style.background = `radial-gradient(circle at 50% 50%, ${color}15, transparent 70%)`;
    });

    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const x    = ((e.clientX - rect.left) / rect.width)  * 100;
      const y    = ((e.clientY - rect.top)  / rect.height) * 100;
      glowEl.style.background = `radial-gradient(circle at ${x}% ${y}%, ${color}20, transparent 60%)`;
    });
  });
};


/* ================================================================
   19. NAVIGATION LINK RIPPLE EFFECT
   ================================================================ */

const initNavRipple = () => {
  const navLinks = qsa('.nav-link, .mobile-link');

  navLinks.forEach(link => {
    link.addEventListener('click', function (e) {
      // Remove existing ripples
      const existing = qs('.nav-ripple', this);
      if (existing) existing.remove();

      const ripple = document.createElement('span');
      ripple.className = 'nav-ripple';
      const size = Math.max(this.offsetWidth, this.offsetHeight);

      Object.assign(ripple.style, {
        position:     'absolute',
        width:        `${size}px`,
        height:       `${size}px`,
        borderRadius: '50%',
        background:   'rgba(56,189,248,0.2)',
        transform:    'scale(0)',
        animation:    'ripple-expand 0.5s ease-out forwards',
        top:          '50%',
        left:         '50%',
        marginTop:    `-${size / 2}px`,
        marginLeft:   `-${size / 2}px`,
        pointerEvents:'none',
      });

      this.style.position = 'relative';
      this.style.overflow = 'hidden';
      this.appendChild(ripple);

      ripple.addEventListener('animationend', () => ripple.remove());
    });
  });

  // Add keyframe for ripple
  const style = document.createElement('style');
  style.textContent = `
    @keyframes ripple-expand {
      from { transform: scale(0); opacity: 1; }
      to   { transform: scale(2.5); opacity: 0; }
    }
  `;
  document.head.appendChild(style);
};


/* ================================================================
   20. LAZY IMAGE LOADING (Future-proof placeholder)
   ================================================================ */

const initLazyLoad = () => {
  const images = qsa('img[data-src]');
  if (!images.length) return;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const img    = entry.target;
        img.src      = img.dataset.src;
        img.removeAttribute('data-src');
        observer.unobserve(img);
      }
    });
  });

  images.forEach(img => observer.observe(img));
};


/* ================================================================
   21. PORTFOLIO CARD HOVER SOUND (Visual feedback alternative)
   ================================================================ */

// Using visual micro-animation on portfolio card instead
const initPortfolioHoverEffects = () => {
  const cards = qsa('.portfolio-card');

  cards.forEach(card => {
    card.addEventListener('mouseenter', () => {
      card.style.zIndex = '2';
    });

    card.addEventListener('mouseleave', () => {
      setTimeout(() => { card.style.zIndex = ''; }, 300);
    });
  });
};


/* ================================================================
   22. ACTIVE SECTION PROGRESS INDICATOR
   ================================================================ */

const initScrollProgress = () => {
  const bar = document.createElement('div');
  Object.assign(bar.style, {
    position:        'fixed',
    top:             '0',
    left:            '0',
    height:          '3px',
    background:      'linear-gradient(to right, #38bdf8, #a78bfa)',
    zIndex:          '9999',
    width:           '0%',
    transition:      'width 0.1s linear',
    transformOrigin: 'left',
  });
  bar.setAttribute('role', 'progressbar');
  bar.setAttribute('aria-hidden', 'true');
  document.body.appendChild(bar);

  window.addEventListener('scroll', () => {
    const scrollTop  = window.scrollY;
    const docHeight  = document.documentElement.scrollHeight - window.innerHeight;
    const progress   = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
    bar.style.width  = `${progress}%`;
  }, { passive: true });
};


/* ================================================================
   INITIALIZE ALL MODULES
   ================================================================ */

const init = () => {
  // Core UI
  initPreloader();
  initThemeToggle();
  initFooterYear();

  // Navigation
  initNavbar();
  initHamburger();
  initSmoothScroll();
  initNavRipple();

  // Hero
  initTypedText();
  initHeroCanvas();
  initTiltEffect();

  // Animations & Effects
  initScrollReveal();
  initSkillBars();
  initStatsCounter();
  initScrollProgress();
  initCursorGlow();

  // Portfolio
  initPortfolioFilter();
  initPortfolioHoverEffects();

  // Cards
  initCardGlowColors();

  // Contact
  initContactForm();

  // Utilities
  initBackToTop();
  initLazyLoad();

  console.info('%c🚀 Portfolio Initialized — Alex Morgan', 
    'color: #38bdf8; font-size: 14px; font-weight: bold;');
};

// Run when DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}
