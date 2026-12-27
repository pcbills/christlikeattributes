/* Menu, and opening a section that a link points into. */
(() => {
  const b = document.getElementById('menu'), n = document.getElementById('nav');
  b.onclick = () => { const o = n.classList.toggle('open'); b.setAttribute('aria-expanded', o); };
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && n.classList.contains('open')) { b.click(); b.focus(); } });
})();
