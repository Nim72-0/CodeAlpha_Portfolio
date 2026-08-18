// ============================================================
// PORTFOLIO - MAIN APPLICATION
// ============================================================

(function() {
  'use strict';

  // ============================================================
  // CONFIGURATION
  // ============================================================
  const CONFIG = {
    SCROLL_OFFSET: 40,        // Navbar scroll threshold
    SCROLL_TOP_THRESHOLD: 500, // Scroll-to-top button threshold
    ACTIVE_NAV_OFFSET: 100,    // Active nav link offset
    ANIMATION_DELAY: 1500,     // Form submission delay (ms)
    OBSERVER_THRESHOLD: 0.1,
    OBSERVER_MARGIN: '0px 0px -50px 0px'
  };

  // ============================================================
  // DOM CACHE
  // ============================================================
  const DOM = {
    navbar: document.getElementById('navbar'),
    mobileMenuBtn: document.getElementById('mobileMenuBtn'),
    navLinks: document.getElementById('navLinks'),
    scrollTopBtn: document.getElementById('scrollTopBtn'),
    contactForm: document.getElementById('contactForm'),
    sections: document.querySelectorAll('section[id]'),
    navLinkItems: document.querySelectorAll('.nav-link'),
    anchorLinks: document.querySelectorAll('a[href^="#"]'),
    animateElements: document.querySelectorAll(
      '.project-card, .stat-card, .timeline-item, .contact-item, .skill-tag'
    )
  };

  // ============================================================
  // UTILITY FUNCTIONS
  // ============================================================
  const utils = {
    /**
     * Debounce function to limit how often a function can be called
     */
    debounce: function(func, wait = 10) {
      let timeout;
      return function(...args) {
        clearTimeout(timeout);
        timeout = setTimeout(() => func.apply(this, args), wait);
      };
    },

    /**
     * Toggle element classes
     */
    toggleClass: function(element, className, force) {
      if (element) {
        element.classList.toggle(className, force);
      }
    },

    /**
     * Get icon element from button
     */
    getIcon: function(button) {
      return button ? button.querySelector('i') : null;
    },

    /**
     * Safe query selector with error handling
     */
    qs: function(selector, parent = document) {
      try {
        return parent.querySelector(selector);
      } catch (e) {
        console.warn(`Selector "${selector}" not found`);
        return null;
      }
    }
  };

  // ============================================================
  // 1. NAVBAR SCROLL EFFECT
  // ============================================================
  function handleNavbarScroll() {
    const shouldScrolled = window.scrollY > CONFIG.SCROLL_OFFSET;
    utils.toggleClass(DOM.navbar, 'scrolled', shouldScrolled);
  }

  window.addEventListener('scroll', utils.debounce(handleNavbarScroll, 5));

  // Initial check
  handleNavbarScroll();

  // ============================================================
  // 2. MOBILE MENU TOGGLE
  // ============================================================
  if (DOM.mobileMenuBtn && DOM.navLinks) {
    const menuIcon = utils.getIcon(DOM.mobileMenuBtn);

    function toggleMobileMenu(force) {
      const isActive = typeof force === 'boolean' ? force : !DOM.navLinks.classList.contains('active');
      DOM.navLinks.classList.toggle('active', isActive);
      
      if (menuIcon) {
        menuIcon.classList.toggle('fa-bars', !isActive);
        menuIcon.classList.toggle('fa-times', isActive);
      }
    }

    DOM.mobileMenuBtn.addEventListener('click', () => toggleMobileMenu());

    // Close menu when clicking any nav link
    DOM.navLinkItems.forEach(link => {
      link.addEventListener('click', () => {
        if (DOM.navLinks.classList.contains('active')) {
          toggleMobileMenu(false);
        }
      });
    });

    // Close menu on outside click (optional enhancement)
    document.addEventListener('click', (e) => {
      const isMenuOpen = DOM.navLinks.classList.contains('active');
      const isClickInside = DOM.navLinks.contains(e.target) || DOM.mobileMenuBtn.contains(e.target);
      
      if (isMenuOpen && !isClickInside) {
        toggleMobileMenu(false);
      }
    });
  }

  // ============================================================
  // 3. ACTIVE NAV LINK ON SCROLL
  // ============================================================
  function updateActiveNavLink() {
    const scrollY = window.scrollY;
    let currentSectionId = '';

    DOM.sections.forEach(section => {
      const sectionTop = section.offsetTop - CONFIG.ACTIVE_NAV_OFFSET;
      const sectionBottom = sectionTop + section.offsetHeight;
      
      if (scrollY >= sectionTop && scrollY < sectionBottom) {
        currentSectionId = section.getAttribute('id');
      }
    });

    // Update nav links
    DOM.navLinkItems.forEach(link => {
      const href = link.getAttribute('href');
      const isActive = href === `#${currentSectionId}`;
      link.classList.toggle('active', isActive);
    });
  }

  window.addEventListener('scroll', utils.debounce(updateActiveNavLink, 10));
  updateActiveNavLink(); // Initial check

  // ============================================================
  // 4. SCROLL TO TOP BUTTON
  // ============================================================
  if (DOM.scrollTopBtn) {
    function toggleScrollTopButton() {
      const shouldShow = window.scrollY > CONFIG.SCROLL_TOP_THRESHOLD;
      DOM.scrollTopBtn.classList.toggle('visible', shouldShow);
    }

    window.addEventListener('scroll', utils.debounce(toggleScrollTopButton, 5));
    toggleScrollTopButton(); // Initial check

    DOM.scrollTopBtn.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  // ============================================================
  // 5. SMOOTH SCROLL FOR ANCHOR LINKS
  // ============================================================
  DOM.anchorLinks.forEach(anchor => {
    anchor.addEventListener('click', function(e) {
      const targetId = this.getAttribute('href');
      
      // Skip empty or # links
      if (!targetId || targetId === '#') return;
      
      const target = document.querySelector(targetId);
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ 
          behavior: 'smooth', 
          block: 'start' 
        });
        
        // Update URL without jumping (optional)
        if (history.pushState) {
          history.pushState(null, null, targetId);
        }
      }
    });
  });

  // ============================================================
  // 6. CONTACT FORM HANDLING
  // ============================================================
  if (DOM.contactForm) {
    DOM.contactForm.addEventListener('submit', function(e) {
      e.preventDefault();

      // Get form fields
      const nameInput = document.getElementById('name');
      const emailInput = document.getElementById('email');
      const messageInput = document.getElementById('message');
      
      // Validate required fields
      if (!nameInput || !emailInput || !messageInput) {
        console.error('Form fields not found');
        return;
      }

      const name = nameInput.value.trim();
      const email = emailInput.value.trim();
      const message = messageInput.value.trim();

      // Basic validation
      if (!name || !email || !message) {
        alert('Please fill in all fields.');
        return;
      }

      // Email validation
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(email)) {
        alert('Please enter a valid email address.');
        return;
      }

      const submitBtn = this.querySelector('button[type="submit"]');
      if (!submitBtn) return;

      const originalHTML = submitBtn.innerHTML;
      const originalDisabled = submitBtn.disabled;

      // Show loading state
      submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Sending...';
      submitBtn.disabled = true;

      // Simulate sending
      setTimeout(() => {
        // Success message
        alert(`✅ Thank you, ${name}!\n\nYour message has been sent successfully.\n\n📧 I'll get back to you at: ${email}\n\n📝 Message: ${message}`);
        
        // Reset form
        this.reset();
        
        // Restore button
        submitBtn.innerHTML = originalHTML;
        submitBtn.disabled = false;

        // Open Gmail with pre-filled message
        const subject = `Portfolio Contact from ${encodeURIComponent(name)}`;
        const body = `${encodeURIComponent(message)}%0A%0AFrom: ${encodeURIComponent(email)}`;
        window.open(
          `mailto:nimraashraf646@gmail.com?subject=${subject}&body=${body}`,
          '_blank'
        );
      }, CONFIG.ANIMATION_DELAY);
    });
  }

  // ============================================================
  // 7. INTERSECTION OBSERVER FOR ANIMATIONS
  // ============================================================
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.style.opacity = '1';
          entry.target.style.transform = 'translateY(0)';
          // Optional: Unobserve after animation to improve performance
          // observer.unobserve(entry.target);
        }
      });
    }, {
      threshold: CONFIG.OBSERVER_THRESHOLD,
      rootMargin: CONFIG.OBSERVER_MARGIN
    });

    DOM.animateElements.forEach(el => {
      el.style.opacity = '0';
      el.style.transform = 'translateY(30px)';
      el.style.transition = 'all 0.6s cubic-bezier(0.16, 1, 0.3, 1)';
      observer.observe(el);
    });
  } else {
    // Fallback for older browsers - show all elements
    DOM.animateElements.forEach(el => {
      el.style.opacity = '1';
      el.style.transform = 'translateY(0)';
    });
  }

  // ============================================================
  // 8. PERFORMANCE: Reduce reflows on resize
  // ============================================================
  let resizeTimer;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      // Update any dynamic calculations if needed
      updateActiveNavLink();
    }, 250);
  });

  // ============================================================
  // 9. CONSOLE BRANDING (Optional)
  // ============================================================
  console.log('%c🚀 Portfolio loaded successfully!', 'font-size: 18px; font-weight: bold; color: #3b82f6;');
  console.log('%c📧 Email: nimraashraf646@gmail.com', 'color: #64748b;');
  console.log('%c🐙 GitHub: https://github.com/Nim72-0', 'color: #64748b;');
  console.log('%c🚀 Netlify: https://app.netlify.com/teams/nimraashraf646', 'color: #64748b;');
  console.log('%c✨ Made with ❤️ by Nimra Ashraf', 'font-style: italic; color: #8b5cf6;');

})();