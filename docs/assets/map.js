/* The "using the map" page: pick a focus, see the goal and next step. */
(() => {
  const { by, store } = CC, info = document.getElementById('route'), saved = store.get('result');
  const show = id => {
    const a = by[id], g = by[a.goal], n = by[a.next];
    info.innerHTML = `<h3>If your focus is ${a.name.toLowerCase()}</h3><p>${a.name} brings <b>${a.blessing.toLowerCase()}</b>. The temptation that follows is <b>${a.tempt.toLowerCase()}</b>, which tests <b>${g.name.toLowerCase()}</b>. That’s your goal.</p><p>${a.goal === a.next ? `${g.name} is also your next step. This is one of the two “big leap” positions, where you switch between doing and becoming.` : `Your next step is <b>${n.name.toLowerCase()}</b>, the attribute that will be easiest to develop next because it follows ${a.name.toLowerCase()} in the pattern.`}</p><p class="go"><a class="btn" href="attributes/${n.id}.html#steps">Steps and tips for ${n.name.toLowerCase()}</a></p>`;
  };
  const start = saved && by[saved.focus] ? saved.focus : 'diligence';
  if (saved && by[saved.focus]) document.getElementById('from').textContent = `This is set to ${by[start].name.toLowerCase()}, from your last assessment. Tap any other attribute to move.`;
  CC.map(document.getElementById('map'), start, show); show(start);
})();
