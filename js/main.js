/* ==========================================================================
   MAIN JAVASCRIPT - Progressive Enhancement & Interactivity
   ========================================================================== */

// Signal to CSS that JavaScript is active (enables [data-reveal] animations)
document.documentElement.classList.add('js-enabled');

document.addEventListener('DOMContentLoaded', () => {
  initCurrentYear();
  initMobileNav();
  initScrollSpy();
  initScrollReveal();
  initContactForm();
});

/**
 * Keeps the copyright year up to date automatically.
 */
function initCurrentYear() {
  const yearEl = document.getElementById('current-year');
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }
}

/**
 * Handles mobile hamburger menu toggling and accessible closing behavior.
 */
function initMobileNav() {
  const navToggle = document.getElementById('nav-toggle');
  const navMenu = document.getElementById('nav-menu');
  const navLinks = document.querySelectorAll('.nav-link');

  if (!navToggle || !navMenu) return;

  const setMenuOpen = (isOpen) => {
    navMenu.classList.toggle('is-open', isOpen);
    navToggle.classList.toggle('is-active', isOpen);
    navToggle.setAttribute('aria-expanded', String(isOpen));
  };

  navToggle.addEventListener('click', () => {
    const isCurrentlyOpen = navMenu.classList.contains('is-open');
    setMenuOpen(!isCurrentlyOpen);
  });

  // Close menu when a navigation link is clicked
  navLinks.forEach((link) => {
    link.addEventListener('click', () => setMenuOpen(false));
  });

  // Close menu on Escape key
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && navMenu.classList.contains('is-open')) {
      setMenuOpen(false);
      navToggle.focus();
    }
  });

  // Close menu when clicking outside the navbar
  document.addEventListener('click', (event) => {
    if (
      navMenu.classList.contains('is-open') &&
      !navMenu.contains(event.target) &&
      !navToggle.contains(event.target)
    ) {
      setMenuOpen(false);
    }
  });
}

/**
 * Highlights the navbar link matching the section currently in the viewport.
 */
function initScrollSpy() {
  const sections = document.querySelectorAll('main section[id]');
  const navLinks = document.querySelectorAll('.nav-link');

  if (!sections.length || !navLinks.length || !('IntersectionObserver' in window)) {
    return;
  }

  const setActiveLink = (sectionId) => {
    navLinks.forEach((link) => {
      const isMatch = link.getAttribute('href') === `#${sectionId}`;
      link.classList.toggle('active', isMatch);
    });
  };

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          setActiveLink(entry.target.id);
        }
      });
    },
    {
      // Triggers when a section crosses the upper-middle band of the viewport
      rootMargin: '-35% 0px -55% 0px',
    }
  );

  sections.forEach((section) => observer.observe(section));
}

/**
 * Reveals elements smoothly as they scroll into view.
 */
function initScrollReveal() {
  const revealElements = document.querySelectorAll('[data-reveal]');
  if (!revealElements.length) return;

  // Fallback for older browsers without IntersectionObserver
  if (!('IntersectionObserver' in window)) {
    revealElements.forEach((el) => el.classList.add('is-visible'));
    return;
  }

  const observer = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          // Animate only once to keep scrolling smooth
          obs.unobserve(entry.target);
        }
      });
    },
    {
      threshold: 0.12,
      rootMargin: '0px 0px -30px 0px',
    }
  );

  revealElements.forEach((el) => observer.observe(el));
}

/**
 * Validates the contact form on the client side and shows inline feedback.
 */
function initContactForm() {
  const form = document.getElementById('contact-form');
  const statusEl = document.getElementById('form-status');
  if (!form || !statusEl) return;

  const fields = {
    name: {
      input: document.getElementById('name'),
      error: document.getElementById('name-error'),
      validate: (value) =>
        value.trim().length >= 2 ? '' : 'Please enter your name (at least 2 characters).',
    },
    email: {
      input: document.getElementById('email'),
      error: document.getElementById('email-error'),
      validate: (value) =>
        /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim())
          ? ''
          : 'Please enter a valid email address.',
    },
    message: {
      input: document.getElementById('message'),
      error: document.getElementById('message-error'),
      validate: (value) =>
        value.trim().length >= 10 ? '' : 'Please write a message (at least 10 characters).',
    },
  };

  const setFieldError = (field, errorMessage) => {
    field.input.classList.toggle('is-invalid', Boolean(errorMessage));
    field.input.setAttribute('aria-invalid', String(Boolean(errorMessage)));
    field.error.textContent = errorMessage;
  };

  // Clear field errors dynamically as the user types
  Object.values(fields).forEach((field) => {
    field.input.addEventListener('input', () => {
      if (field.input.classList.contains('is-invalid')) {
        setFieldError(field, field.validate(field.input.value));
      }
      statusEl.textContent = '';
      statusEl.className = 'form-status';
    });
  });

  form.addEventListener('submit', (event) => {
    event.preventDefault();

    let isFormValid = true;

    Object.values(fields).forEach((field) => {
      const errorMessage = field.validate(field.input.value);
      setFieldError(field, errorMessage);
      if (errorMessage) {
        isFormValid = false;
      }
    });

    if (!isFormValid) {
      statusEl.textContent = 'Please fix the highlighted fields above.';
      statusEl.className = 'form-status is-error';
      return;
    }

    const senderName = fields.name.input.value.trim();
    statusEl.textContent = `Thanks, ${senderName}! Form validated cleanly. (Connect a backend or Formspree to send live emails.)`;
    statusEl.className = 'form-status is-success';
    form.reset();
  });
}
