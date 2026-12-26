import './preferences.js';
import '../styles/main.scss';

document.documentElement.classList.add('js');

function syncLanguageLinks() {
  for (const link of document.querySelectorAll('.language-switch a')) {
    link.search = location.search;
    link.hash = location.hash;
  }
}
syncLanguageLinks();
const languageLinks = [...document.querySelectorAll('.language-switch a')];
if (languageLinks.length && document.referrer) {
  const previous = new URL(document.referrer);
  if (previous.origin === location.origin && previous.pathname !== location.pathname &&
      languageLinks.some(link => link.pathname === previous.pathname)) {
    document.documentElement.classList.add('language-arrival');
  }
}
window.addEventListener('hashchange', syncLanguageLinks);

const quickContact = document.querySelector('.quick-contact');
if (quickContact) {
  document.addEventListener('click', event => {
    if (!quickContact.contains(event.target)) quickContact.open = false;
  });
  quickContact.addEventListener('focusout', event => {
    if (!quickContact.contains(event.relatedTarget)) quickContact.open = false;
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && quickContact.open) {
      quickContact.open = false;
      quickContact.querySelector('summary').focus();
    }
  });
}

const openDisclosureFromHash = () => {
  const target = location.hash ? document.getElementById(decodeURIComponent(location.hash.slice(1))) : null;
  if (target instanceof HTMLDetailsElement) target.open = true;
};
openDisclosureFromHash();
window.addEventListener('hashchange', openDisclosureFromHash);

const revealItems = document.querySelectorAll('.service-grid > div, .steps > li');
if (revealItems.length && 'IntersectionObserver' in window &&
    !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const revealObserver = new IntersectionObserver((entries) => {
    let delay = 0;
    for (const { isIntersecting, target } of entries) {
      if (!isIntersecting) continue;
      revealObserver.unobserve(target);
      if (target.matches(':focus-within')) continue;

      const finishReveal = () => {
        target.classList.remove('is-revealing');
        target.style.removeProperty('--reveal-delay');
        target.removeEventListener('animationend', finishReveal);
        target.removeEventListener('animationcancel', finishReveal);
      };
      target.addEventListener('animationend', finishReveal);
      target.addEventListener('animationcancel', finishReveal);
      target.style.setProperty('--reveal-delay', `${delay}ms`);
      target.classList.add('is-revealing');
      delay = Math.min(delay + 45, 90);
    }
  }, { threshold: 0.12 });

  for (const item of revealItems) revealObserver.observe(item);
}

const menu = document.querySelector('#site-menu');
const menuToggle = document.querySelector('[aria-controls="site-menu"]');
if (menu && menuToggle) {
  const setMenuOpen = (isOpen, returnFocus = false) => {
    menu.classList.toggle('is-open', isOpen);
    menuToggle.setAttribute('aria-expanded', String(isOpen));
    if (returnFocus) menuToggle.focus();
  };

  menuToggle.addEventListener('click', () => {
    setMenuOpen(menuToggle.getAttribute('aria-expanded') !== 'true');
  });
  menu.addEventListener('click', (event) => {
    if (event.target.closest('a') && menuToggle.getAttribute('aria-expanded') === 'true') {
      setMenuOpen(false);
    }
  });
  document.addEventListener('pointerdown', (event) => {
    if (!menu.contains(event.target) && !menuToggle.contains(event.target)) setMenuOpen(false);
  });
  document.addEventListener('focusin', (event) => {
    if (!menu.contains(event.target) && !menuToggle.contains(event.target)) setMenuOpen(false);
  });
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && menuToggle.getAttribute('aria-expanded') === 'true') {
      setMenuOpen(false, true);
    }
  });

  const desktopNavigation = window.matchMedia('(min-width: 1200px)');
  desktopNavigation.addEventListener('change', (event) => {
    if (event.matches) setMenuOpen(false);
  });
}
