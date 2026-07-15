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
      'Jasa Pembuatan Website',
      'Joki Tugas Kuliah Web',
      'Landing Page Profesional',
      'Toko Online & E-Commerce',
      'Solusi Digital Terpercaya',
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
  // 6. SCROLL REVEAL ANIMATIONS (IntersectionObserver — no conflict)
  // ============================================================
  // Elements that should smoothly fade-up on scroll
  // We use IntersectionObserver + CSS transitions so GSAP doesn't clash
  const revealEls = document.querySelectorAll(
    '.fade-up:not(.hero .fade-up), .project-card, .tech-badge, .timeline-item'
  );

  revealEls.forEach((el) => {
    // Mark as hidden initially (CSS will hide them)
    el.classList.add('reveal-hidden');
  });

  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          // Slight delay for stagger effect on grouped elements
          const siblings = Array.from(
            entry.target.parentElement?.children || []
          ).filter((c) => c.classList.contains('reveal-hidden'));
          const idx = siblings.indexOf(entry.target);
          const delay = idx >= 0 ? idx * 80 : 0;

          setTimeout(() => {
            entry.target.classList.remove('reveal-hidden');
            entry.target.classList.add('revealed');
          }, delay);

          revealObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
  );

  revealEls.forEach((el) => revealObserver.observe(el));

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
    const suffix = el.getAttribute('data-suffix') || '';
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
          el.textContent = current + suffix;
          if (progress < 1) requestAnimationFrame(updateCount);
          else el.textContent = target + suffix;
        };
        requestAnimationFrame(updateCount);
      },
    });
  });

  // ============================================================
  // 9. CONTACT FORM → WHATSAPP REDIRECT
  // ============================================================
  const contactForm = document.getElementById('contact-form');
  const formSuccess = document.getElementById('form-success');
  const submitBtn = document.getElementById('form-submit');

  // Nomor WhatsApp Webra Joki (format internasional tanpa + atau 0)
  const WA_NUMBER = '6285136260828'; // Ganti dengan nomor WA aktif

  if (submitBtn) {
    submitBtn.addEventListener('click', () => {
      const name = document.getElementById('form-name').value.trim();
      const email = document.getElementById('form-email').value.trim();
      const subject = document.getElementById('form-subject').value;
      const budget = document.getElementById('form-budget').value;
      const message = document.getElementById('form-message').value.trim();

      // Validasi field wajib
      if (!name) {
        document.getElementById('form-name').focus();
        document.getElementById('form-name').style.borderColor = 'var(--accent-secondary)';
        return;
      }
      if (!email) {
        document.getElementById('form-email').focus();
        document.getElementById('form-email').style.borderColor = 'var(--accent-secondary)';
        return;
      }
      if (!subject) {
        document.getElementById('form-subject').focus();
        document.getElementById('form-subject').style.borderColor = 'var(--accent-secondary)';
        return;
      }
      if (!budget) {
        document.getElementById('form-budget').focus();
        document.getElementById('form-budget').style.borderColor = 'var(--accent-secondary)';
        return;
      }
      if (!message) {
        document.getElementById('form-message').focus();
        document.getElementById('form-message').style.borderColor = 'var(--accent-secondary)';
        return;
      }

      // Reset border warna jika valid
      ['form-name', 'form-email', 'form-subject', 'form-budget', 'form-message'].forEach(id => {
        document.getElementById(id).style.borderColor = '';
      });

      // Susun pesan otomatis
      const waMessage =
        `Halo Webra Joki! 👋\n\n` +
        `Saya tertarik memesan layanan/jasa dari website Anda.\n\n` +
        `📋 *PROJECT BRIEF PEMESANAN*\n` +
        `━━━━━━━━━━━━━━━━━\n` +
        `👤 *Nama*: ${name}\n` +
        `📧 *Email*: ${email}\n` +
        `🛠️ *Paket Layanan*: ${subject}\n` +
        `💰 *Estimasi Budget*: ${budget}\n` +
        `📝 *Detail Kebutuhan & Spesifikasi*:\n${message}\n\n` +
        `Mohon ditinjau dan segera hubungi saya kembali, terima kasih! 🙏`;

      // Encode & buka WhatsApp
      const encoded = encodeURIComponent(waMessage);
      const waURL = `https://wa.me/${WA_NUMBER}?text=${encoded}`;

      // Tampilkan feedback sukses sementara
      const btnSpan = submitBtn.querySelector('span');
      const btnIcon = submitBtn.querySelector('i');
      btnSpan.textContent = 'Membuka WhatsApp...';
      btnIcon.className = 'ph ph-circle-notch';
      submitBtn.disabled = true;

      setTimeout(() => {
        btnSpan.textContent = 'Pesan via WhatsApp';
        btnIcon.className = 'ph ph-whatsapp-logo';
        submitBtn.disabled = false;
        formSuccess.style.display = 'flex';
        contactForm.reset();
        setTimeout(() => (formSuccess.style.display = 'none'), 6000);
        window.open(waURL, '_blank');
      }, 800);
    });
  }

  // ============================================================
  // SERVICE PACKAGE BUTTONS → AUTO SELECT
  // ============================================================
  const serviceButtons = document.querySelectorAll('.service-btn');
  const formSubjectSelect = document.getElementById('form-subject');

  if (serviceButtons.length > 0 && formSubjectSelect) {
    serviceButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        const packageName = btn.getAttribute('data-package');
        if (packageName) {
          // Find matching option and select it
          for (let option of formSubjectSelect.options) {
            if (option.value.includes(packageName)) {
              formSubjectSelect.value = option.value;
              break;
            }
          }
        }
      });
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

  // Stat Cards (handled by IntersectionObserver above — no GSAP duplicate needed)

  // ============================================================
  // 11. MARKETPLACE CATEGORY FILTER
  // ============================================================
  const filterBtns = document.querySelectorAll('.market-filter-btn');
  const marketCards = document.querySelectorAll('.market-card');

  if (filterBtns.length > 0 && marketCards.length > 0) {
    filterBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        // Remove active from all
        filterBtns.forEach((b) => b.classList.remove('active'));
        // Add active to current
        btn.classList.add('active');

        const filterValue = btn.getAttribute('data-filter');

        marketCards.forEach((card) => {
          const category = card.getAttribute('data-category');
          if (filterValue === 'all' || category === filterValue) {
            card.style.display = 'flex';
            // Trigger a small GSAP animation to make it smooth
            gsap.fromTo(card, 
              { opacity: 0, y: 15 },
              { opacity: 1, y: 0, duration: 0.4, ease: 'power2.out' }
            );
          } else {
            card.style.display = 'none';
          }
        });
      });

      // Hover effect on filter buttons for custom cursor
      btn.addEventListener('mouseenter', () => document.body.classList.add('cursor-hover'));
      btn.addEventListener('mouseleave', () => document.body.classList.remove('cursor-hover'));
    });
  }

  // ============================================================
  // 12. FAQ ACCORDION TOGGLE
  // ============================================================
  const faqItems = document.querySelectorAll('.faq-item');

  if (faqItems.length > 0) {
    faqItems.forEach((item) => {
      const question = item.querySelector('.faq-question');
      const answer = item.querySelector('.faq-answer');

      if (question && answer) {
        question.addEventListener('click', () => {
          const isActive = item.classList.contains('active');

          // Close all other items first
          faqItems.forEach((otherItem) => {
            if (otherItem !== item && otherItem.classList.contains('active')) {
              otherItem.classList.remove('active');
              otherItem.querySelector('.faq-answer').style.maxHeight = '0';
            }
          });

          // Toggle current item
          if (isActive) {
            item.classList.remove('active');
            answer.style.maxHeight = '0';
          } else {
            item.classList.add('active');
            answer.style.maxHeight = answer.scrollHeight + 'px';
          }
        });

        // Hover effect for FAQ questions for custom cursor
        question.addEventListener('mouseenter', () => document.body.classList.add('cursor-hover'));
        question.addEventListener('mouseleave', () => document.body.classList.remove('cursor-hover'));
      }
    });
  }

  // ============================================================
  // 13. MARKETPLACE BUY BUTTON → WHATSAPP REDIRECT (JASA PEMBUATAN)
  // ============================================================
  const buyButtons = document.querySelectorAll('.market-buy-btn');
  if (buyButtons.length > 0) {
    buyButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        const productName = btn.getAttribute('data-product');
        const waMessage =
          `Halo Webra Joki! 👋\n\n` +
          `Saya tertarik memesan jasa pembuatan kustom dari Katalog Anda.\n\n` +
          `📦 *JASA YANG INGIN DIPESAN*\n` +
          `━━━━━━━━━━━━━━━━━\n` +
          `🛠️ *Layanan*: ${productName}\n\n` +
          `Mohon info langkah selanjutnya dan estimasi pengerjaan. Terima kasih! 🙏`;

        const encoded = encodeURIComponent(waMessage);
        const waURL = `https://wa.me/${WA_NUMBER}?text=${encoded}`;
        window.open(waURL, '_blank');
      });

      // Hover effect for buy buttons for custom cursor
      btn.addEventListener('mouseenter', () => document.body.classList.add('cursor-hover'));
      btn.addEventListener('mouseleave', () => document.body.classList.remove('cursor-hover'));
    });
  }
});
