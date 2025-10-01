// script.js
document.addEventListener('DOMContentLoaded', () => {
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const header = document.querySelector('.topbar');
  const navToggle = document.querySelector('.nav__toggle');
  const navMenu = document.querySelector('.nav__menu');

  /* Navigation mobile */
  if (navToggle && navMenu) {
    navToggle.addEventListener('click', () => {
      const isExpanded = navToggle.getAttribute('aria-expanded') === 'true';
      navToggle.setAttribute('aria-expanded', String(!isExpanded));
      navMenu.classList.toggle('nav__menu--open');
    });

    navMenu.querySelectorAll('.nav__link').forEach((link) => {
      link.addEventListener('click', () => {
        navToggle.setAttribute('aria-expanded', 'false');
        navMenu.classList.remove('nav__menu--open');
      });
    });
  }

  /* Scroll avec offset header */
  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener('click', (event) => {
      const targetId = anchor.getAttribute('href');
      if (!targetId || targetId === '#') return;
      const targetElement = document.querySelector(targetId);
      if (!targetElement) return;

      event.preventDefault();

      const headerHeight = header ? header.offsetHeight : 0;
      const elementPosition = targetElement.getBoundingClientRect().top + window.scrollY;
      const offsetPosition = elementPosition - headerHeight - 16;

      window.scrollTo({
        top: offsetPosition,
        behavior: prefersReducedMotion ? 'auto' : 'smooth'
      });

      targetElement.setAttribute('tabindex', '-1');
      targetElement.focus({ preventScroll: true });
      targetElement.addEventListener('blur', () => {
        targetElement.removeAttribute('tabindex');
      }, { once: true });
    });
  });

  /* Accordéons FAQ accessibles */
  const accordionButtons = document.querySelectorAll('.faq__question');
  accordionButtons.forEach((button) => {
    button.addEventListener('click', () => {
      const expanded = button.getAttribute('aria-expanded') === 'true';
      accordionButtons.forEach((btn) => {
        const contentId = btn.getAttribute('aria-controls');
        const content = document.getElementById(contentId);
        btn.setAttribute('aria-expanded', 'false');
        if (content) content.hidden = true;
      });
      if (!expanded) {
        button.setAttribute('aria-expanded', 'true');
        const answerId = button.getAttribute('aria-controls');
        const answer = document.getElementById(answerId);
        if (answer) answer.hidden = false;
      }
    });

    button.addEventListener('keydown', (event) => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        button.click();
      }
    });
  });

  /* Slider témoignages */
  const slides = Array.from(document.querySelectorAll('.testimonials__slide'));
  const controls = document.querySelectorAll('.testimonials__control');
  let currentSlide = 0;

  const updateSlides = (nextIndex) => {
    slides[currentSlide].classList.remove('is-active');
    currentSlide = (nextIndex + slides.length) % slides.length;
    slides[currentSlide].classList.add('is-active');
  };

  controls.forEach((control) => {
    control.addEventListener('click', () => {
      const direction = control.dataset.direction === 'next' ? 1 : -1;
      updateSlides(currentSlide + direction);
    });
  });

  if (!prefersReducedMotion) {
    let autoRotation = setInterval(() => updateSlides(currentSlide + 1), 8000);
    const testimonials = document.querySelector('.testimonials__viewport');
    testimonials.addEventListener('mouseenter', () => clearInterval(autoRotation));
    testimonials.addEventListener('mouseleave', () => {
      autoRotation = setInterval(() => updateSlides(currentSlide + 1), 8000);
    });
  }

  /* Validation formulaire */
  const form = document.getElementById('contact-form');
  const successMessage = document.getElementById('contact-success');

  if (form) {
    const fields = Array.from(form.elements).filter((el) => el.tagName !== 'BUTTON');

    const setError = (input, message) => {
      const errorEl = document.getElementById(`error-${input.id}`);
      if (errorEl) {
        errorEl.textContent = message;
      }
      input.setAttribute('aria-invalid', 'true');
    };

    const clearError = (input) => {
      const errorEl = document.getElementById(`error-${input.id}`);
      if (errorEl) {
        errorEl.textContent = '';
      }
      input.removeAttribute('aria-invalid');
    };

    const validateField = (input) => {
      if (input.type === 'checkbox' && !input.checked) {
        setError(input, 'Merci de valider la politique de confidentialité.');
        return false;
      }

      if (!input.checkValidity()) {
        let message = 'Ce champ est requis.';
        if (input.type === 'email') {
          message = 'Veuillez saisir un email valide.';
        } else if (input.type === 'tel') {
          message = 'Veuillez indiquer un numéro de téléphone valide.';
        } else if (input.tagName === 'SELECT') {
          message = 'Merci de sélectionner une option.';
        }
        setError(input, message);
        return false;
      }

      clearError(input);
      return true;
    };

    fields.forEach((input) => {
      input.addEventListener('blur', () => validateField(input));
      input.addEventListener('input', () => {
        if (input.id === 'consent') return;
        validateField(input);
      });
    });

    form.addEventListener('submit', (event) => {
      event.preventDefault();
      let isValid = true;

      fields.forEach((input) => {
        const valid = validateField(input);
        if (!valid) isValid = false;
      });

      if (!isValid) {
        form.querySelector('[aria-invalid="true"]')?.focus();
        return;
      }

      form.reset();
      fields.forEach((input) => clearError(input));
      if (successMessage) {
        successMessage.hidden = false;
        successMessage.focus({ preventScroll: true });
        setTimeout(() => {
          successMessage.hidden = true;
        }, 7000);
      }
    });
  }
});
