import Collapse from 'bootstrap/js/dist/collapse';
import '../styles/main.scss';

document.documentElement.classList.add('js');

const menu = document.querySelector('#site-menu');
if (menu) {
  menu.addEventListener('click', (event) => {
    if (event.target.closest('a') && menu.classList.contains('show')) {
      Collapse.getOrCreateInstance(menu, { toggle: false }).hide();
    }
  });
  menu.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && menu.classList.contains('show')) {
      Collapse.getOrCreateInstance(menu, { toggle: false }).hide();
      document.querySelector('[aria-controls="site-menu"]').focus();
    }
  });
}
