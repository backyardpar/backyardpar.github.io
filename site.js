'use strict';
// The native disclosure exposes expanded/collapsed state even without JavaScript.
const menu = document.getElementById('mobileNav');
menu.addEventListener('keydown', e => {
  if (e.key === 'Escape' && menu.open) {
    menu.open = false;
    menu.querySelector('summary').focus();
  }
});
menu.addEventListener('focusout', e => {
  if (e.relatedTarget && !menu.contains(e.relatedTarget)) menu.open = false;
});
document.addEventListener('click', e => {
  if (!menu.contains(e.target)) menu.open = false;
});
