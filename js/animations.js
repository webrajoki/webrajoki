// ============================================================
// animations.js — GSAP + Custom Interactions
// ============================================================
document.addEventListener('DOMContentLoaded', () => {
  gsap.registerPlugin(ScrollTrigger);

  // ============================================================
  // 1. CUSTOM CURSOR
  // ============================================================
  const cursorDot = document.getElementById('cursor-dot');
  const cursorOutline = document.getElementById('cursor-outline');

  if (cursorDot && cursorOutline) {
    let mouseX = 0, mouseY = 0;
    let outlineX = 0, outlineY = 0;

    window.addEventListener('mousemove', (e) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      cursorDot.style.left = mouseX + 'px';
      cursorDot.style.top = mouseY + 'px';
    });

    // Lagging outline cursor
    const animateOutline = () => {
      outlineX += (mouseX - outlineX) * 0.12;
      outlineY += (mouseY - outlineY) * 0.12;
      cursorOutline.style.left = outlineX + 'px';
      cursorOutline.style.top = outlineY + 'px';
      requestAnimationFrame(animateOutline);
    };
    animateOutline();

    // Hover effect on interactive elements
    const hoverTargets = document.querySelectorAll(
      'a, button, .tech-badge, .project-card, .social-icon, .contact-method, .stat-card'
    );
    hoverTargets.forEach(el => {
      el.addEventListener('mouseenter', () => document.body.classList.add('cursor-hover'));
      el.addEventListener('mouseleave', () => document.body.classList.remove('cursor-hover'));
    });
  }

  // ============================================================
  // 2. TYPED TEXT EFFECT
  // ============================================================
  const typedEl = document.getElementById('typed-text');
  if (typedEl) {
    const roles = [
      'Frontend Developer',
      'UI/UX Enthusiast',
      'JavaScript Engineer',
      'Web Designer',
      'Problem Solver',
    ];
    let roleIdx = 0;
    let charIdx = 0;
    let deleting = false;

    const typeSpeed = 90;
    const deleteSpeed = 50;
    const pauseAfterType = 1800;
    const pauseAfterDelete = 400;

    const tick = () => {
      const currentRole = roles[roleIdx];
      if (deleting) {
        typedEl.textContent = currentRole.substring(0, charIdx - 1);
        charIdx--;
        if (charIdx === 0) {
          deleting = false;
          roleIdx = (roleIdx + 1) % roles.length;
          setTimeout(tick, pauseAfterDelete);
          return;
        }
        setTimeout(tick, deleteSpeed);
      } else {
        typedEl.textContent = currentRole.substring(0, charIdx + 1);
        charIdx++;
        if (charIdx === currentRole.length) {
          deleting = true;
          setTimeout(tick, pauseAfterType);
          return;
        }
        setTimeout(tick, typeSpeed);
      }
    };
    setTimeout(tick, 1200);
  }

  // ============================================================
  // 3. NAVBAR: SCROLL & ACTIVE LINKS
  // ============================================================
  const nav = document.querySelector('nav');
  const sections = document.querySelectorAll('section[id]');
  const navLinks = document.querySelectorAll('.nav-links a');

  window.addEventListener('scroll', () => {
    // Sticky style
    if (window.scrollY > 60) {
      nav?.classList.add('scrolled');
    } else {
      nav?.classList.remove('scrolled');
    }

    // Scrollspy
    let current = '';
    sections.forEach(section => {
      if (window.scrollY >= section.offsetTop - 250) {
        current = section.getAttribute('id');
      }
    });

    navLinks.forEach(link => {
      link.classList.remove('active');
      if (link.getAttribute('href') === `#${current}`) {
        link.classList.add('active');
      }
    });

    // Hide scroll indicator after scrolling
    const scrollIndicator = document.getElementById('scroll-indicator');
    if (scrollIndicator) {
      scrollIndicator.style.opacity = window.scrollY > 100 ? '0' : '1';
    }
  });

  // ============================================================
  // 4. HAMBURGER MENU
  // ============================================================
  const hamburgerBtn = document.getElementById('hamburger-btn');
  const navLinksList = document.getElementById('nav-links');

  if (hamburgerBtn && navLinksList) {
    hamburgerBtn.addEventListener('click', () => {
      hamburgerBtn.classList.toggle('active');
      navLinksList.classList.toggle('mobile-open');
    });

    // Close on link click
    navLinksList.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => {
        hamburgerBtn.classList.remove('active');
        navLinksList.classList.remove('mobile-open');
      });
    });
  }

  // ============================================================
  // 5. HERO ANIMATIONS (GSAP Timeline)
  // ============================================================
  const heroTl = gsap.timeline({ defaults: { ease: 'power3.out' } });
  heroTl
    .from('.hero-badge', { y: 30, opacity: 0, duration: 0.7, delay: 0.3 })
    .from('.hero h1', { y: 50, opacity: 0, duration: 0.9 }, '-=0.4')
    .from('.typed-wrapper', { y: 30, opacity: 0, duration: 0.7 }, '-=0.5')
    .from('.hero-desc', { y: 30, opacity: 0, duration: 0.7 }, '-=0.5')
    .from('.hero-btns .btn', { y: 20, opacity: 0, duration: 0.5, stagger: 0.15 }, '-=0.4')
    .from('.hero-socials .social-icon', { y: 20, opacity: 0, duration: 0.4, stagger: 0.1 }, '-=0.3')
    .from('.hero-3d-character', { x: 80, opacity: 0, duration: 1.2, ease: 'power2.out' }, 0.5);

  // ============================================================
  // 6. SCROLL FADE-UP ANIMATIONS
  // ============================================================
  const fadeEls = document.querySelectorAll('.fade-up');
  fadeEls.forEach((el) => {
    // Skip if already handled in hero timeline
    if (el.closest('.hero')) return;

    gsap.from(el, {
      scrollTrigger: {
        trigger: el,
        start: 'top 88%',
        toggleActions: 'play none none reverse',
      },
      y: 50,
      opacity: 0,
      duration: 0.85,
      ease: 'power3.out',
    });
  });

  // Project Cards Stagger
  gsap.from('.project-card', {
    scrollTrigger: {
      trigger: '.project-grid',
      start: 'top 85%',
    },
    opacity: 0,
    y: 40,
    duration: 0.6,
    stagger: 0.15,
    ease: 'power2.out',
  });

  // Tech Badges Stagger
  gsap.from('.tech-badge', {
    scrollTrigger: {
      trigger: '.badges-grid',
      start: 'top 85%',
    },
    opacity: 0,
    scale: 0.8,
    y: 20,
    duration: 0.5,
    stagger: 0.05,
    ease: 'back.out(1.5)',
  });

  // ============================================================
  // 7. SKILL BARS ANIMATION
  // ============================================================
  const skillBars = document.querySelectorAll('.skill-bar-fill');
  skillBars.forEach((bar) => {
    const targetWidth = bar.getAttribute('data-width') + '%';
    ScrollTrigger.create({
      trigger: bar,
      start: 'top 88%',
      onEnter: () => {
        bar.style.width = targetWidth;
      },
      onLeaveBack: () => {
        bar.style.width = '0%';
      },
    });
  });

  // ============================================================
  // 8. NUMBER COUNTER ANIMATION
  // ============================================================
  const statNumbers = document.querySelectorAll('.stat-number');
  statNumbers.forEach((el) => {
    const target = parseInt(el.getAttribute('data-target'), 10);
    let started = false;

    ScrollTrigger.create({
      trigger: el,
      start: 'top 88%',
      onEnter: () => {
        if (started) return;
        started = true;
        let start = 0;
        const duration = 1800;
        const startTime = performance.now();

        const updateCount = (currentTime) => {
          const elapsed = currentTime - startTime;
          const progress = Math.min(elapsed / duration, 1);
          // Ease out cubic
          const eased = 1 - Math.pow(1 - progress, 3);
          const current = Math.round(eased * target);
          el.textContent = current + (target >= 100 ? '+' : target < 5 ? '' : '+');
          if (progress < 1) requestAnimationFrame(updateCount);
          else el.textContent = target + (target >= 10 ? '+' : '');
        };
        requestAnimationFrame(updateCount);
      },
    });
  });

  // ============================================================
  // 9. CONTACT FORM
  // ============================================================
  const contactForm = document.getElementById('contact-form');
  const formSuccess = document.getElementById('form-success');
  const submitBtn = document.getElementById('form-submit');

  if (contactForm) {
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = document.getElementById('form-name').value.trim();
      const email = document.getElementById('form-email').value.trim();
      const message = document.getElementById('form-message').value.trim();

      if (!name || !email || !message) return;

      // Simulate sending
      const btnSpan = submitBtn.querySelector('span');
      const btnIcon = submitBtn.querySelector('i');
      btnSpan.textContent = 'Mengirim...';
      btnIcon.className = 'ph ph-circle-notch';
      submitBtn.disabled = true;

      setTimeout(() => {
        btnSpan.textContent = 'Kirim Pesan';
        btnIcon.className = 'ph ph-paper-plane-tilt';
        submitBtn.disabled = false;
        formSuccess.style.display = 'flex';
        contactForm.reset();
        setTimeout(() => (formSuccess.style.display = 'none'), 5000);
      }, 1800);
    });
  }

  // ============================================================
  // 10. SECTION HEADER ANIMATIONS
  // ============================================================
  gsap.utils.toArray('.section-label').forEach((label) => {
    gsap.from(label, {
      scrollTrigger: { trigger: label, start: 'top 88%' },
      opacity: 0,
      y: 20,
      duration: 0.6,
      ease: 'power2.out',
    });
  });

  gsap.utils.toArray('.section-divider').forEach((divider) => {
    gsap.from(divider, {
      scrollTrigger: { trigger: divider, start: 'top 90%' },
      scaleX: 0,
      duration: 0.8,
      ease: 'power3.out',
      transformOrigin: 'left',
    });
  });

  // Timeline items
  gsap.utils.toArray('.timeline-item').forEach((item, i) => {
    gsap.from(item, {
      scrollTrigger: { trigger: item, start: 'top 85%' },
      x: -40,
      opacity: 0,
      duration: 0.7,
      delay: i * 0.1,
      ease: 'power2.out',
    });
  });

  // Stat Cards
  gsap.utils.toArray('.stat-card').forEach((card, i) => {
    gsap.from(card, {
      scrollTrigger: { trigger: card, start: 'top 88%' },
      y: 30,
      opacity: 0,
      duration: 0.6,
      delay: i * 0.1,
      ease: 'back.out(1.5)',
    });
  });
});
