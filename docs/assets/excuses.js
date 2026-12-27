/* Excuses: the formula, the practice deck and the open-ended exercise. */
(() => {
  const { by, path, store, mapSVG } = CC, X = window.CC_CONTENT, $ = i => document.getElementById(i);
  const esc = s => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const tiles = (name, on) => `<div class="pickers" role="group" aria-label="${name}">${path.map(id => `<button type="button" data-id="${id}" style="--c:${by[id].color};--on:${by[id].on}" aria-pressed="${on === id}">${by[id].short === 'Virtue' ? 'Virtue / Integrity' : by[id].name}</button>`).join('')}</div>`;
  const turn = id => { const a = by[id]; return `focus <b>${a.name.toLowerCase()}</b>, goal <b>${by[a.goal].name.toLowerCase()}</b>, next step <b>${by[a.next].name.toLowerCase()}</b>`; };

  // The formula, in the three orders it usually comes in
  const F = { want: ['w', 'the lesson to go well'], act: ['x', 'the kids won’t listen'], good: ['g', 'worked so hard preparing'] };
  const v = k => `<mark class="${F[k][0]}">${esc(($('f-' + k).value.trim() || F[k][1]))}</mark>`;
  let order = 0, mine = null;
  const say = () => { $('said').innerHTML = [() => `“I wanted ${v('want')}. It didn’t happen because ${v('act')}, even though I ${v('good')}.”`, () => `“Even though I ${v('good')}, I didn’t get what I wanted, ${v('want')}, because ${v('act')}.”`, () => `“Because ${v('act')}, I didn’t get what I wanted, ${v('want')}, even though I ${v('good')}.”`][order](); };
  for (const k in F) $('f-' + k).addEventListener('input', say);
  $('shuffle').onclick = () => { order = (order + 1) % 3; say(); }; say();
  $('mine').innerHTML = tiles('What you were holding up');
  $('mine').onclick = e => { const b = e.target.closest('[data-id]'); if (!b) return; mine = b.dataset.id; const a = by[mine], g = by[a.goal], n = by[a.next]; $('mine').querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b)); $('mineout').innerHTML = `<div class="split"><div><h3>That points to ${a.name.toLowerCase()}</h3><p>So: ${turn(mine)}. Try answering yourself the way I answer others:</p><ol><li><b>Acknowledge</b> the effort and the ${a.name.toLowerCase()} you’re already showing.</li><li><b>Introduce ${g.name.toLowerCase()}</b> and how it completes ${a.name.toLowerCase()} here. ${g.def}</li><li><b>Encourage the next step</b>${a.goal === a.next ? `, which is also ${g.name.toLowerCase()}.` : `: ${n.name.toLowerCase()}. ${n.def}`}</li></ol><p class="go"><a class="btn" href="attributes/${n.id}.html#steps">Steps and tips for ${n.name.toLowerCase()}</a></p></div><div>${mapSVG(mine, 'attributes/')}</div></div>`; };

  // Practice: one pass through every excuse in a random order, then a finish card
  const deck = X.excuses.map((_, i) => i), total = deck.length;
  let at, marks; // marks[n]: whether answer n matched
  function shuffle() { for (let i = total - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [deck[i], deck[j]] = [deck[j], deck[i]]; } at = 0; marks = []; }
  function progress() {
    const done = marks.length, hit = marks.filter(Boolean).length;
    $('score').innerHTML = `<span>${done} of ${total} done${done ? `, ${hit} matched` : ''}</span><span class="bar" aria-hidden="true"><i style="width:${done / total * 100}%"></i></span>`;
  }
  function deal() {
    const e = X.excuses[deck[at]];
    $('card').innerHTML = `<p class="quote">${esc(e.quote)}</p><p>What good attribute is this person holding up?</p>${tiles('Your answer')}<div id="ans" aria-live="polite"></div>`;
    progress();
  }
  function finish() {
    const hit = marks.filter(Boolean).length;
    $('card').innerHTML = `<h3 tabindex="-1">You’ve done all ${total}</h3><p>You matched ${hit === total ? 'every one' : `${hit} of ${total}`}. Now try some without an answer key, or go through these again in a new order.</p><p class="go"><button class="btn" type="button" id="again">Practice again</button><a class="btn line" href="#unkeyed">Try it without an answer key</a></p>`;
    $('card').querySelector('h3').focus({ preventScroll: true });
  }
  $('card').onclick = ev => {
    const b = ev.target.closest('.pickers [data-id]'), e = X.excuses[deck[at]];
    if (b && !$('ans').innerHTML) {
      const ok = b.dataset.id === e.a; marks.push(ok); $('card').querySelectorAll('.pickers button').forEach(x => { x.disabled = true; x.classList.toggle('right', x.dataset.id === e.a); x.classList.toggle('wrong', x === b && !ok); });
      $('ans').innerHTML = `<h3>${ok ? 'Yes' : 'I hear'} ${by[e.a].name.toLowerCase()}</h3><div class="split"><div><p>So: ${turn(e.a)}.</p>${e.say ? `<h4>What I might say</h4>${e.say}<details><summary>My thoughts on this one</summary>${e.why}</details>` : ''}</div><div>${mapSVG(e.a, 'attributes/')}</div></div><p class="go"><button class="btn" type="button" id="deal">${at < total - 1 ? 'Next excuse' : 'See how you did'}</button></p>`;
      progress();
    }
    const go = ev.target.id;
    if (go === 'deal') { at++; at < total ? deal() : finish(); }
    if (go === 'again') { shuffle(); deal(); }
    if (go === 'deal' || go === 'again') $('practice').scrollIntoView({ block: 'start' });
  };
  shuffle(); deal();

  // Open-ended: no answer key
  const notes = store.get('notes') || {}; let q = 0;
  const open = X.open;
  function draw() {
    const o = open[q], n = notes[q] || {};
    $('open').innerHTML = `<p class="quote">${esc(o.quote)}</p>${o.by ? `<p>${esc(o.by)}</p>` : ''}<p>${o.by ? 'Which attribute is this advice emphasizing?' : 'Which attribute are they trying to emphasize?'}</p>${tiles('Your focus attribute', n.a)}<p>${n.a ? 'By the map: ' + turn(n.a) + '.' : 'Pick one and the map gives you the goal and next step.'}</p><label for="note">${o.by ? 'Which complementary attribute might slip if you focused too much on this advice?' : 'What might you say to this person, or to yourself?'}</label><textarea id="note" rows="4">${esc(n.t || '')}</textarea><p class="go"><button class="btn line" type="button" id="op" ${q ? '' : 'disabled'}>Back</button><button class="btn" type="button" id="on" ${q < open.length - 1 ? '' : 'disabled'}>Next</button><span>${q + 1} of ${open.length}</span></p>`;
  }
  const keep = o => { notes[q] = { ...notes[q], ...o }; store.set('notes', notes); };
  $('open').addEventListener('input', e => { if (e.target.id === 'note') keep({ t: e.target.value }); });
  $('open').addEventListener('click', e => { const b = e.target.closest('[data-id]'); if (b) { keep({ a: b.dataset.id }); draw(); $('open').querySelector(`[data-id=${b.dataset.id}]`).focus({ preventScroll: true }); } if (e.target.id === 'op') { q--; draw(); } if (e.target.id === 'on') { q++; draw(); } });
  draw();
})();
