'use strict';

const portfolioMotion = window.matchMedia('(prefers-reduced-motion: no-preference)');
const motionEasing = getComputedStyle(document.documentElement).getPropertyValue('--motion-ease').trim() || 'ease-out';

function setupScrollReveals() {
  const groups = [
    { selector: '.stats-strip > .stat-item', duration: 450, stagger: 4 },
    { selector: '.section-head, #contact h2, #certificates, .certificate-subsection > h4', duration: 450 },
    { selector: '.feature-project', duration: 500 },
    { selector: '.project-grid > .project-card', duration: 500, stagger: 3 },
    { selector: '#projects .diagram-panel', duration: 450, fadeOnly: true },
    { selector: '.principles > article', duration: 500, stagger: 4 },
    { selector: '.awards > .credential', duration: 450, stagger: 2 },
    { selector: '.professional-credential', duration: 450 },
    { selector: '.credentials-grid > .credential', duration: 450, stagger: 3 }
  ];

  const observer = new IntersectionObserver(entries => {
    entries.forEach(({ target, isIntersecting }) => {
      if (!isIntersecting) return;
      observer.unobserve(target);
      target.classList.replace('motion-pending', 'motion-revealing');
    });
  }, { rootMargin: '0px 0px 72px 0px' });

  groups.forEach(({ selector, duration, stagger, fadeOnly }) => {
    document.querySelectorAll(selector).forEach((element, index) => {
      element.style.setProperty('--motion-duration', `${duration}ms`);
      if (stagger) element.style.setProperty('--motion-delay', `calc(var(--motion-step) * ${index % stagger})`);
      if (fadeOnly) element.style.setProperty('--motion-offset', '0px');
      element.classList.add('motion-pending');
      observer.observe(element);
    });
  });

  ['animationend', 'animationcancel'].forEach(type => {
    document.addEventListener(type, event => {
      if (event.animationName === 'motion-enter') event.target.classList.remove('motion-revealing');
    });
  });

  document.addEventListener('focusin', event => {
    let element = event.target.closest('.motion-pending, .motion-revealing');
    while (element) {
      observer.unobserve(element);
      element.classList.remove('motion-pending', 'motion-revealing');
      element = element.parentElement.closest('.motion-pending, .motion-revealing');
    }
  });

  portfolioMotion.addEventListener('change', () => {
    if (portfolioMotion.matches) return;
    observer.disconnect();
    document.querySelectorAll('.motion-pending, .motion-revealing').forEach(element => {
      element.classList.remove('motion-pending', 'motion-revealing');
    });
  });
}

function setupDisclosureMotion(details) {
  const [summary, ...content] = details.children;
  let animation;
  let opening;

  function finish() {
    if (!animation) return;
    details.open = opening;
    animation.cancel();
    animation = undefined;
    delete details.dataset.motionDisclosure;
    content.forEach(element => { element.inert = false; });
  }

  summary.addEventListener('click', event => {
    if (!portfolioMotion.matches || event.defaultPrevented) return;
    event.preventDefault();

    const startHeight = details.getBoundingClientRect().height;
    opening = animation ? !opening : !details.open;
    animation?.cancel();

    if (!opening && content.some(element => element.contains(document.activeElement))) {
      summary.focus({ preventScroll: true });
    }

    details.dataset.motionDisclosure = opening ? 'opening' : 'closing';
    content.forEach(element => { element.inert = true; });
    details.open = opening;
    const endHeight = details.getBoundingClientRect().height;
    details.open = true;

    const nextAnimation = details.animate([
      { height: `${startHeight}px` },
      { height: `${endHeight}px` }
    ], { duration: 260, easing: motionEasing, fill: 'both' });

    animation = nextAnimation;
    nextAnimation.onfinish = () => {
      if (animation === nextAnimation) finish();
    };
  });

  portfolioMotion.addEventListener('change', () => {
    if (!portfolioMotion.matches) finish();
  });
}

function setupCourseFilterMotion() {
  const filters = document.querySelector('#course-certificates .filters');
  const grid = document.querySelector('#cert-grid');
  let animation;

  const observer = new MutationObserver(changes => {
    if (!portfolioMotion.matches || !changes.some(({ target, oldValue }) => target.getAttribute('aria-pressed') !== oldValue)) {
      return;
    }

    animation?.cancel();
    animation = grid.animate([{ opacity: .65 }, { opacity: 1 }], { duration: 200, easing: motionEasing });
  });

  observer.observe(filters, { attributes: true, attributeFilter: ['aria-pressed'], attributeOldValue: true, subtree: true });
  portfolioMotion.addEventListener('change', () => {
    if (!portfolioMotion.matches) animation?.cancel();
  });
}

if (portfolioMotion.matches) {
  document.documentElement.classList.add('motion-enabled');
  if ('IntersectionObserver' in window) setupScrollReveals();

  portfolioMotion.addEventListener('change', () => {
    if (!portfolioMotion.matches) document.documentElement.classList.remove('motion-enabled');
  });
}

if (typeof Element.prototype.animate === 'function') {
  if ('inert' in HTMLElement.prototype) {
    document.querySelectorAll('.project-contributions, #education .course-group, .program-coursework').forEach(setupDisclosureMotion);
  }

  setupCourseFilterMotion();
}
