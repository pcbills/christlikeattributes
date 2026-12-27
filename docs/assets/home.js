/* Home page: the wheel's caption and the small map. */
(() => {
  const { by } = CC, hint = document.getElementById('hint'), t = document.getElementById('maptext'), rest = hint.textContent;
  document.querySelectorAll('.rose a').forEach(a => {
    const on = () => { hint.textContent = by[a.dataset.id].def; }, off = () => { hint.textContent = rest; };
    a.addEventListener('pointerenter', on); a.addEventListener('focus', on); a.addEventListener('pointerleave', off); a.addEventListener('blur', off);
  });
  const show = id => { const a = by[id]; t.textContent = `If your focus is ${a.name.toLowerCase()}, your goal is ${by[a.goal].name.toLowerCase()} and your next step is ${a.goal === a.next ? 'the same' : by[a.next].name.toLowerCase()}.`; };
  CC.map(document.getElementById('map'), 'diligence', show); show('diligence');
})();
