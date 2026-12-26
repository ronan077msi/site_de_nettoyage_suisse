import { localise } from './language.js';

const settings = document.querySelector('.cookie-settings');
const panel = document.querySelector('.cookie-panel');
const filters = document.querySelector('.faq-filters');
const buttons = [...document.querySelectorAll('[data-theme]')];
const entries = [...document.querySelectorAll('.faq-entry')];
const consentKey = 'pn_cookie_choice';
const themeKey = 'pn_faq_theme';
const readCookie = key => document.cookie.split('; ').find(item => item.startsWith(key + '='))?.slice(key.length + 1);
function writeCookie(key, value, days) {
  const secure = location.protocol === 'https:' ? '; Secure' : '';
  document.cookie = key + '=' + value + '; Path=' + import.meta.env.BASE_URL + '; Max-Age=' + days * 86400 + '; SameSite=Lax' + secure;
}

let selected = 'tout';
function showTheme(theme) {
  selected = theme;
  let count = 0;
  for (const entry of entries) {
    entry.hidden = theme !== 'tout' && entry.dataset.topic !== theme;
    if (!entry.hidden) count++;
  }
  for (const button of buttons) button.setAttribute('aria-pressed', String(button.dataset.theme === theme));
  document.querySelector('#faq-count').textContent = count + (count === 1
    ? localise(' question affichée', ' question shown', ' Frage angezeigt')
    : localise(' questions affichées', ' questions shown', ' Fragen angezeigt'));
}

if (filters) {
  filters.hidden = false;
  const saved = readCookie(consentKey) === 'allow' && readCookie(themeKey);
  if (buttons.some(button => button.dataset.theme === saved)) showTheme(saved);
  filters.addEventListener('click', event => {
    const button = event.target.closest('[data-theme]');
    if (!button) return;
    showTheme(button.dataset.theme);
    if (readCookie(consentKey) === 'allow') writeCookie(themeKey, selected, 180);
  });
}

if (panel && settings) {
  settings.hidden = false;
  panel.hidden = ['allow', 'deny'].includes(readCookie(consentKey));
  settings.addEventListener('click', () => {
    const choice = readCookie(consentKey);
    panel.querySelector('.cookie-current').textContent = choice === 'allow'
      ? localise('Mémorisation activée.', 'Your FAQ topic is saved.', 'Ihr FAQ-Thema wird gespeichert.')
      : choice === 'deny'
        ? localise('Mémorisation désactivée.', 'Your FAQ topic is not saved.', 'Ihr FAQ-Thema wird nicht gespeichert.')
        : '';
    panel.hidden = false;
    panel.querySelector('h2').focus();
  });
  panel.addEventListener('click', event => {
    const choice = event.target.closest('[data-choice]')?.dataset.choice;
    if (!choice) return;
    writeCookie(consentKey, choice, 180);
    if (choice === 'deny') writeCookie(themeKey, '', 0);
    else if (filters) writeCookie(themeKey, selected, 180);
    panel.hidden = true;
    if (event.detail === 0) settings.focus();
  });
}
