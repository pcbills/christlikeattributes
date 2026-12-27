/* The complementary pairs assessment, with Paul's 20 questions and tie-breaker. */
(() => {
  const { by, store } = CC, X = window.CC_CONTENT, $ = i => document.getElementById(i);
  const K = { C: 'charity', D: 'diligence', H: 'hope', V: 'virtue', U: 'humility', F: 'faith', O: 'obedience', P: 'patience' };
  const Q = [
    ['C', 'The most important part of a job is the people I work with', 'D', 'The most important part of a job is getting the work done'],
    ['H', 'I can be a procrastinator', 'V', 'I can be a perfectionist'],
    ['P', 'It’s easy for me to forgive others’ weaknesses', 'O', 'It’s easy for me to push people to do better'],
    ['U', 'Yes, I have seen great miracles, but life is usually just average', 'F', 'I see miracles every day, even in the plainest detail of life'],
    ['P', 'I don’t often think about the blessings I’m promised', 'O', 'I wonder frequently when the blessings I was promised will come'],
    ['P', 'I could probably be more assertive', 'O', 'I could probably listen to others more'],
    ['H', 'Sometimes, I’m too relaxed because I know things will work out', 'V', 'Sometimes, I’m too uptight because I’m thinking about everything that could go wrong'],
    ['U', 'I’m like most people', 'F', 'I am unique'],
    ['C', 'I don’t get as much done, but everyone likes me', 'D', 'I’m not as well-liked, but I’m always more productive'],
    ['P', 'I can be easily persuaded', 'O', 'I can be easily annoyed'],
    ['H', 'When I see bad things happening in the world, I focus on how it’s getting better', 'V', 'When I see bad things happening in the world, I focus on figuring out why it’s happening'],
    ['U', 'I look to others around me for help and guidance', 'F', 'I look to scriptures and prayer for help and guidance'],
    ['C', 'Happiness comes from spending time with others', 'D', 'Happiness comes from accomplishing something great'],
    ['U', 'Anything I’ve accomplished, I did with help', 'F', 'I have worked very hard, and I’ve seen it pay off. Anyone can do the same.'],
    ['H', 'It’s better to look to how things will improve', 'V', 'It’s better to be real about how things are now'],
    ['C', 'Even if I see a fault in others, I have a hard time correcting it', 'D', 'To be our best, it’s necessary to let people know their mistakes, even if it’s hard to hear'],
    ['H', 'I tend to focus on how I’ll be better in the future', 'V', 'I tend to focus on how I need to improve now'],
    ['P', 'I could probably work harder to improve', 'O', 'I could probably relax more often'],
    ['C', 'At the end of an event I attend, I make sure to let the host/organizer know they did a good job', 'D', 'At the end of an event I attend, I make sure to help clean up'],
    ['U', 'Of my own strength, I am nothing', 'F', 'I can do all things in Christ which strengtheneth me'],
  ];
  const TIE = { C: 'Aware of others’ needs', D: 'Focused on my worthy goals', H: 'Sure about my future', V: 'Sure about who I am', U: 'Focused on others', F: 'Able to make a difference in the world', O: 'Exact in keeping commandments', P: 'Relaxed and in the moment' };
  const app = $('quiz'), panes = $('panes'); let ans = [], at = 0;
  const view = html => { app.innerHTML = html; const h = app.querySelector('h1,h2'); h.tabIndex = -1; h.focus({ preventScroll: true }); if (app.getBoundingClientRect().top < 0) scrollTo(0, 0); };
  const meter = () => { panes.hidden = false; panes.innerHTML = Q.map((_, i) => `<i class="${ans[i] ? 'on' : ''}${i === at ? ' at' : ''}"></i>`).join(''); };

  function ask(i) {
    at = i; meter(); const q = Q[i];
    view(`<form><h2>Question ${i + 1} of ${Q.length}</h2><p>Which do you agree with more, or think more often?</p><div class="two">${[0, 2].map(k => `<label><input type="radio" name="a" id="a${k}" value="${q[k]}" ${ans[i] === q[k] ? 'checked' : ''}><span>${q[k + 1]}</span></label>`).join('')}</div><p class="go"><button class="btn line" type="button" id="prev">${i ? 'Back' : 'Cancel'}</button><button class="btn" id="fwd" ${ans[i] ? '' : 'disabled'}>${i < Q.length - 1 ? 'Next' : 'See my results'}</button></p></form>`);
    const f = app.querySelector('form'); let tapped = false;
    f.querySelectorAll('label').forEach(l => l.addEventListener('pointerup', () => { tapped = true; }));
    f.addEventListener('change', e => { ans[i] = e.target.value; $('fwd').disabled = false; meter(); if (tapped) setTimeout(() => at === i && $('fwd') && next(), 260); tapped = false; });
    const next = () => (i < Q.length - 1 ? ask(i + 1) : tally());
    f.onsubmit = e => { e.preventDefault(); if (ans[i]) next(); };
    $('prev').onclick = () => (i ? ask(i - 1) : location.reload());
  }
  function tally() {
    const n = Object.fromEntries(Object.keys(K).map(k => [k, 0])); ans.forEach(a => n[a]++);
    const hi = Math.max(...Object.values(n)), tied = Object.keys(n).filter(k => n[k] === hi);
    tied.length > 1 ? tie(n, tied) : done(n, tied[0]);
  }
  function tie(n, tied) {
    at = -1; panes.hidden = true;
    view(`<h2>One more: a tie-breaker</h2><p>You have more than one attribute with the same high score. Choose the option that would make the biggest difference in your life right now.</p><p class="lead">“Right now, it would make the biggest difference in my life if I could be more ______.”</p><div class="two">${tied.map(k => `<button type="button" class="opt" data-k="${k}">${TIE[k]}</button>`).join('')}</div><p class="go"><button class="btn line" type="button" id="prev">Back to question 20</button></p>`);
    app.querySelectorAll('.opt').forEach(b => { b.onclick = () => done(n, b.dataset.k); }); $('prev').onclick = () => ask(Q.length - 1);
  }
  function done(n, k) { const r = { n, focus: K[k], when: new Date().toLocaleDateString() }; store.set('result', r); result(r); }
  function result(r) {
    at = -1; panes.hidden = true; const f = by[r.focus], g = by[f.goal], x = by[f.next], same = g === x;
    const card = (a, t, p) => `<a class="chip" href="attributes/${a.id}.html" style="--c:${a.color};--on:${a.on}"><span>${t}</span><b>${a.name}</b><em>${p}</em></a>`;
    const bar = (l, m) => { const a = by[K[l]], b = by[K[m]]; return `<li><b>${a.name}</b><span class="bar" role="img" aria-label="${a.name} ${r.n[l]}, ${b.name} ${r.n[m]}">${[...Array(5)].map((_, i) => `<i style="background:${i < r.n[l] ? a.color : b.color}"></i>`).join('')}</span><b>${b.name}</b><span class="n">${r.n[l]}</span><span></span><span class="n">${r.n[m]}</span></li>`; };
    view(`<h2>Your focus right now is ${f.name.toLowerCase()}</h2><p>That’s the attribute you lean on most at the moment, by your answers${r.when ? ` on ${r.when}` : ''}. It may change, and that’s the point.</p>
      <div class="chips">${card(f, 'Focus', 'The one you lean on most right now.')}${card(g, 'Goal', 'The one most likely being tested in your life right now.')}${card(x, 'Next step', same ? 'Your goal is also your next step.' : 'The one likely easiest for you to develop next.')}</div>
      <div class="split"><div><h3>Why ${g.name.toLowerCase()} is your goal</h3><p>Every effort to develop an attribute brings a blessing, and each blessing brings a temptation with it. ${f.name} brings <b>${f.blessing.toLowerCase()}</b>. The temptation that follows is <b>${f.tempt.toLowerCase()}</b>, and that tests ${g.name.toLowerCase()}.</p>
      <h3>${same ? 'You’re at a “big leap”' : `Why ${x.name.toLowerCase()} comes first`}</h3><p>${same ? 'People stay stuck here longer than in the other positions, because it requires a more significant change of heart and mind to cross from doing to becoming, or back again.' : 'You don’t always head immediately toward your goal. The next step is the attribute that will be easiest to develop next, because it’s next in the natural pattern. It leads through the others until you land at your goal.'}</p>
      <p class="go"><a class="btn" href="attributes/${x.id}.html#steps">Steps and tips for ${x.name.toLowerCase()}</a></p></div><div id="rmap"></div></div>
      <h3>How your answers fell</h3><ul class="bars">${bar('C', 'D')}${bar('H', 'V')}${bar('P', 'O')}${bar('U', 'F')}</ul>
      <p class="go"><button class="btn line" type="button" id="again">Take it again</button> <a class="btn line" href="excuses.html#build">Check it against your excuses</a></p><p class="small">Your result is kept only in this browser. Nothing is sent anywhere.</p>`);
    $('rmap').innerHTML = CC.mapSVG(f.id, 'attributes/'); $('again').onclick = start;
  }
  const start = () => { ans = []; ask(0); };
  $('start').onclick = start; const old = store.get('result');
  if (old && by[old.focus] && old.n) { const b = $('last'); b.hidden = false; b.textContent = `See my last result (${by[old.focus].name})`; b.onclick = () => result(old); }
})();
