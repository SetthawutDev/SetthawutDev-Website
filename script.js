'use strict';
const menu = document.querySelector('.menu');
const nav = document.querySelector('#nav-links');
menu.addEventListener('click', () => {
  const open = menu.getAttribute('aria-expanded') !== 'true';
  menu.setAttribute('aria-expanded', String(open));
  nav.classList.toggle('open', open);
});
nav.querySelectorAll('a').forEach(link => link.addEventListener('click', () => {
  menu.setAttribute('aria-expanded', 'false');
  nav.classList.remove('open');
}));
const courseFilterButtons = [...document.querySelectorAll('#course-certificates button[data-filter]')];
const additionalCourses = [...document.querySelectorAll('#cert-grid > .credential')];
const courseFilterStatus = document.querySelector('#filter-status');

function filterCourses(category) {
  courseFilterButtons.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.filter === category)));
  let count = 0;
  additionalCourses.forEach(card => {
    const show = category === 'all' || card.dataset.category === category;
    card.hidden = !show;
    if (show) count++;
  });
  courseFilterStatus.textContent = `${count} additional course certificates shown`;
}
courseFilterButtons.forEach(button => button.addEventListener('click', () => filterCourses(button.dataset.filter)));
filterCourses('all');

const railLinks = [...document.querySelectorAll('.section-rail a')];
const railSections = railLinks.map(link => document.getElementById(link.hash.slice(1)));
const railItemOpacity = [1, 0.42, 0.18, 0.06];
const railLineOpacity = [1, 0.65, 0.35];
let activeRailIndex = -1;
let railUpdatePending = false;

function updateSectionRail() {
  railUpdatePending = false;
  const readingPosition = Math.min(240, Math.max(100, window.innerHeight * 0.35));
  let nextIndex = 0;

  railSections.forEach((section, index) => {
    if (section.getBoundingClientRect().top <= readingPosition) nextIndex = index;
  });

  const pageBottom = window.scrollY + window.innerHeight;
  if (pageBottom >= document.documentElement.scrollHeight - 2) nextIndex = railLinks.length - 1;
  if (nextIndex === activeRailIndex) return;
  activeRailIndex = nextIndex;

  railLinks.forEach((link, index) => {
    if (index === nextIndex) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');

    const distance = Math.abs(index - nextIndex);
    link.style.setProperty('--rail-item-opacity', railItemOpacity[Math.min(distance, railItemOpacity.length - 1)]);
    link.style.setProperty('--rail-line-opacity', railLineOpacity[Math.min(distance, railLineOpacity.length - 1)]);
  });
}

function scheduleRailUpdate() {
  if (railUpdatePending) return;
  railUpdatePending = true;
  requestAnimationFrame(updateSectionRail);
}

window.addEventListener('scroll', scheduleRailUpdate, { passive: true });
window.addEventListener('resize', scheduleRailUpdate);
window.addEventListener('pageshow', scheduleRailUpdate);
scheduleRailUpdate();
