/* The theory explorer: nine shapes that morph from wheel, to circle, to line, to map. */
(() => {
  const { list, by, path, wheel, spot, TW, TH, arrows, lines } = CC, X = window.CC_CONTENT;
  const svg = document.getElementById('stage'), panel = document.getElementById('step'), steps = document.getElementById('dots');
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const CX = 320, CY = 300, N = 64, rad = d => d * Math.PI / 180;
  const at = (r, d, cx = CX, cy = CY) => [cx + r * Math.sin(rad(d)), cy - r * Math.cos(rad(d))];

  // Every shape is the same number of points, so any one can turn into any other.
  function wedge(m, half, r0, r1) {
    const p = []; for (let i = 0; i < N; i++) p.push(at(r1, m - half + 2 * half * i / (N - 1)));
    for (let i = 0; i < N; i++) p.push(at(r0, m + half - 2 * half * i / (N - 1))); return p;
  }
  function dot(cx, cy, r, m = 0) { const p = []; for (let i = 0; i < 2 * N; i++) p.push(at(r, m - 90 + 360 * i / (2 * N), cx, cy)); return p; }
  function tile(x, y, w, h) {
    const p = [], e = .22; for (let i = 0; i < 2 * N; i++) {
      const t = Math.PI + Math.PI * i / N, c = Math.cos(t), s = Math.sin(t);
      p.push([x + w / 2 + Math.sign(c) * Math.abs(c) ** e * w / 2, y + h / 2 + Math.sign(s) * Math.abs(s) ** e * h / 2]);
    } return p;
  }
  const a9 = id => wheel.indexOf(id) * 40, eight = wheel.filter(i => i !== 'knowledge'), a8 = id => eight.indexOf(id) * 45;
  const seq9 = ['diligence', 'faith', 'virtue', 'knowledge', 'obedience', 'patience', 'hope', 'humility', 'charity'];
  const seqP = ['diligence', 'faith', 'virtue', 'knowledge', 'obedience', 'patience', 'humility', 'hope', 'charity'];
  const seqD = [...seq9.slice(1), 'diligence']; // the order as printed in Doctrine and Covenants 4
  const R = 186, INK = '#1c1430';

  // Where each attribute sits in each arrangement: points, label place, label size, label color, opacity.
  const place = {
    light: a => ({ p: wedge(a9(a.id), 20.6, 0, 232), fill: '#fff', o: 1, lo: 0, l: at(150, a9(a.id)), s: 22 }),
    hidden: a => ({ p: dot(CX, CY, 3), fill: a.color, o: 0, lo: 0, l: [CX, CY], s: 22 }),
    primary: a => ({ ...place.wheel(a), o: +['faith', 'hope', 'charity'].includes(a.id), lo: +['faith', 'hope', 'charity'].includes(a.id) }),
    wheel: a => ({ p: wedge(a9(a.id), 19.6, 26, 232), fill: a.color, o: 1, lo: 1, l: at(152, a9(a.id)), s: 21, on: a.on }),
    ring: a => { const [x, y] = at(R, a9(a.id)); return { p: dot(x, y, 15, a9(a.id)), fill: a.color, o: 1, lo: 1, l: out(a9(a.id)), s: 23, on: '#fff' }; },
    ring8: a => { if (a.id === 'knowledge') return { p: dot(CX, CY, 58), fill: a.color, o: 1, lo: 1, l: [CX, CY], s: 21, on: INK }; const [x, y] = at(R, a8(a.id)); return { p: dot(x, y, 17, a8(a.id)), fill: a.color, o: 1, lo: 1, l: out(a8(a.id)), s: 23, on: '#fff' }; },
    line: a => { if (a.id === 'knowledge') return place.hidden(a); const i = path.indexOf(a.id), x = 20 + i * 76; return { p: tile(x, 330, 68, 170), fill: a.color, o: 1, lo: 1, l: [x + 34, 415], s: 24, on: a.on, turn: -90 }; },
    fold: a => { if (a.id === 'knowledge') return place.hidden(a); const [x, y] = spot[a.id]; const top = y < 200; return { p: tile(20 + (x - 30) / 152 * 152, top ? 190 : 306, 144, 108), fill: a.color, o: 1, lo: 1, l: [20 + (x - 30) + 72, (top ? 190 : 306) + 54], s: 25, on: a.on }; },
    map: a => { if (a.id === 'knowledge') return { p: tile(262, 270, 116, 60), fill: a.color, o: 1, lo: 1, l: [320, 300], s: 22, on: INK }; const [x, y] = spot[a.id]; return { p: tile(x, y + 80, TW, TH), fill: a.color, o: 1, lo: 1, l: [x + TW / 2, y + 80 + TH / 2], s: 23, on: a.on }; },
  };
  function out(d) { // label just outside the circle, kept inside the frame
    const [x, y] = at(R + 40, d), s = Math.sin(rad(d)); return [Math.max(62, Math.min(578, x + s * 50)), y];
  }

  const poly = (ids, ang, c, r = R - 22) => `<path d="M${ids.map(i => at(r, ang(i)).map(n => n.toFixed(1)).join(' ')).join('L')}" fill="none" stroke="${c}" stroke-width="3" stroke-linejoin="round"/>`;
  const nums = (ids, ang, r = R - 40) => ids.map((id, i) => { const [x, y] = at(r, ang(id)); return `<circle cx="${x}" cy="${y}" r="15" fill="${INK}" stroke="#fff" stroke-width="1.5"/><text x="${x}" y="${y + 6.5}" text-anchor="middle" font-size="19" fill="#fff">${i + 1}</text>`; }).join('');
  const divide = (d, e) => { const [x1, y1] = at(285, d), [x2, y2] = at(285, e); return `<path d="M${x1} ${y1}L${x2} ${y2}" stroke="#fff" stroke-width="3" stroke-dasharray="10 9"/><text x="${x1 - 40}" y="${y1 + 14}" class="big">Be</text><text x="${x2 + (e > 210 ? -14 : 30)}" y="${y2 + (e > 210 ? 32 : 2)}" class="big">Do</text>`; };

  // The three lists, with each word tied to the attribute it belongs to.
  const L3 = [
    ['2 Peter 1:5-8', [['Diligence', 'diligence'], ['Faith', 'faith'], ['Virtue', 'virtue'], ['Knowledge', 'knowledge'], ['Temperance', 'obedience'], ['Patience', 'patience'], ['Godliness', 'humility'], ['Brotherly kindness', 'hope'], ['Charity', 'charity']]],
    ['D&C 4:5-6', [['Faith', 'faith'], ['Virtue', 'virtue'], ['Knowledge', 'knowledge'], ['Temperance', 'obedience'], ['Patience', 'patience'], ['Brotherly kindness', 'hope'], ['Godliness', 'humility'], ['Charity', 'charity'], ['Humility', 'humility'], ['Diligence', 'diligence']]],
    ['Preach My Gospel', [['Faith', 'faith'], ['Hope', 'hope'], ['Charity and love', 'charity'], ['Virtue', 'virtue'], ['Integrity', 'virtue'], ['Knowledge', 'knowledge'], ['Patience', 'patience'], ['Humility', 'humility'], ['Diligence', 'diligence'], ['Obedience', 'obedience']]],
  ];
  const merge = {
    obedience: ['Temperance and obedience', '“We subject our immediate desires to that of our Father in Heaven, who we trust will bring us greater joy than the momentary happiness of whatever carnal appetite pulls at us right now.” The absence of temperance in the Preach My Gospel list is explained by the presence of obedience, as obedience encompasses temperance.'],
    humility: ['Godliness and humility', 'Godliness cannot be gained with ambition, but only given through grace. Only when we are humble, recognizing our limits and gratefully accepting the grace of Christ to make up what we lack, can we become godly. In other words, godliness is a divine result of true humility.'],
    hope: ['Brotherly kindness and hope', 'Much like godliness is the divine gift to the truly humble, brotherly kindness is the inevitable expression of heartfelt hope. Every kindness has a ripple effect, inspiring other kindness in turn. And as kindness spreads, so does hope.'],
    virtue: ['Integrity and virtue', 'Integrity was added to Preach My Gospel in the second edition, announced in June 2023. Both integrity and virtue are about being true and being whole, so they are kept linked here as different shades of the same Christlike attribute.'],
  };
  const lists = `<g class="lists">` + L3.map(([h, ws], c) => `<text x="${112 + c * 208}" y="66" text-anchor="middle" font-size="20" fill="#fff">${h.replace('&', '&amp;')}</text>` + ws.map(([w, id], r) => { const a = by[id], y = 84 + r * 49; return `<g class="word" data-id="${id}" role="button" tabindex="0" aria-label="${w}, ${a.name}"><rect x="${14 + c * 208}" y="${y}" width="196" height="42" rx="8" fill="${a.color}"/><text x="${112 + c * 208}" y="${y + 28}" text-anchor="middle" font-size="20" fill="${a.on}">${w}</text></g>`; }).join('')).join('') + '</g>';

  const over = {
    lists,
    seams: X.relations.map((r, i) => { const d = a9(r.pair[0]) + 20 * (r.pair[0] === 'humility' && r.pair[1] === 'charity' ? 1 : -1), [x, y] = at(252, d); return `<g class="seam" data-seam="${i}" role="button" tabindex="0" aria-label="${by[r.pair[0]].name} and ${by[r.pair[1]].name}, ${r.ref}"><path d="M${at(30, d).join(' ')}L${at(236, d).join(' ')}" stroke="#fff" stroke-width="0"/><circle cx="${x}" cy="${y}" r="28" fill="transparent"/><circle cx="${x}" cy="${y}" r="17" fill="#fff"/><path d="M${x - 7} ${y}h14M${x} ${y - 7}v14" stroke="${INK}" stroke-width="3" stroke-linecap="round"/></g>`; }).join(''),
    ring: `<circle cx="${CX}" cy="${CY}" r="${R}" fill="none" stroke="#fff" stroke-width="3" opacity=".75"/>`,
    two: poly(seqP, a9, '#6db8ff', R - 14) + poly(seqD, a9, '#ff7d8e', R - 24) + `<g font-size="20"><path d="M40 560h34" stroke="#6db8ff" stroke-width="5"/><text x="84" y="567" fill="#fff">2 Peter 1:5-8</text><path d="M360 560h34" stroke="#ff7d8e" stroke-width="5"/><text x="404" y="567" fill="#fff">D&amp;C 4:5-6</text></g>`,
    one: poly(seq9, a9, '#fff', R - 40) + nums(seq9, a9),
    divide9: divide(20, 220), divide8: divide(22.5, 202.5),
    cross: ['charity', 'virtue', 'obedience', 'faith'].map(i => { const b = by[i].goal, p = at(R - 18, a8(i)), q = at(R - 18, a8(b)); return `<path class="dia" data-pair="${i} ${b}" d="M${p.join(' ')}L${q.join(' ')}" stroke="#fff" stroke-width="3"/>`; }).join(''),
    num8: nums(path, a8, R - 42),
    arcs: [0, 1, 2, 3].map(i => { const x1 = 54 + i * 76, x2 = 54 + (7 - i) * 76, r = (x2 - x1) / 2; return `<path d="M${x1} 322A${r} ${r * .95} 0 0 1 ${x2} 322" fill="none" stroke="${by[path[i]].color}" stroke-width="7"/><path d="M${x1} 322A${r} ${r * .95} 0 0 1 ${x2} 322" fill="none" stroke="${by[path[7 - i]].color}" stroke-width="7" stroke-dasharray="14 14"/>`; }).join('') + path.map((_, i) => `<text x="${54 + i * 76}" y="534" text-anchor="middle" font-size="22" fill="#fff">${i + 1}</text>`).join(''),
    arrows: `<g transform="translate(0 80)">${arrows('#fff')}</g><text x="168" y="258" class="big" text-anchor="middle">Be</text><text x="168" y="362" class="big" text-anchor="middle">Do</text>`,
  };

  const def = id => `<h3>${by[id].name}</h3><p class="lead">${by[id].def}</p><p>${X.refs[id]}</p><p><a href="attributes/${id}.html">Read the full page on ${by[id].name.toLowerCase()}</a></p>`;
  const pair = id => { if (id === 'knowledge') return `<h3>Knowledge</h3><p>Knowledge is both a precedent and a result of any and all effort to become more like Christ. You can think of knowledge as the axle of the Christlike attribute wheel.</p>`; const a = by[id], b = by[a.goal]; return `<h3>${a.name} and ${b.name}</h3><p>${a.name} is number ${path.indexOf(id) + 1}, ${a.kind === 'do' ? 'an attribute of action' : 'an attribute of character'}. Directly across the circle is ${b.name.toLowerCase()}, number ${path.indexOf(b.id) + 1}, ${b.kind === 'do' ? 'an attribute of action' : 'an attribute of character'}.</p>`; };
  const route = id => { if (id === 'knowledge') return pair(id); const a = by[id]; return `<h3>If your focus is ${a.name}</h3><p>Your goal is <b>${by[a.goal].name}</b>, straight across. Your next step is <b>${by[a.next].name}</b>${a.goal === a.next ? ', the same attribute. This is one of the two “big leap” positions.' : ', following the arrow.'}</p>`; };
  const seam = i => { const r = X.relations[i]; return `<h3>${by[r.pair[0]].name} and ${by[r.pair[1]].name}</h3><blockquote><p>${r.quote}</p><footer>${r.refHTML}</footer></blockquote>${r.html}`; };

  const S = [
    { t: 'White light', at: 'light', on: [], h: `<p>Our image of the Lord Jesus Christ is often literally white—blinding white, “above the brightness of the sun.” How can we become the light that we can barely stand to look upon?</p><p>When a specially cut piece of glass catches light just right, the white light separates into colors. What was one is now many, and can be studied piece by piece.</p><p>Scriptures and modern-day revelation are the prism through which the white light of Christ becomes the many colors of Christlike attributes.</p>` },
    { t: 'Three lists, one list', at: 'hidden', on: ['lists'], h: `<p>Three revelations in particular refract the character of Christ quite concisely. They’re similar, but not quite the same. By understanding the definitions, we come to see that they share the same attributes, in slightly different shades of the same color.</p>`, ask: 'Tap a word to find it in all three lists.', pick: id => (merge[id] ? `<h3>${merge[id][0]}</h3><p>${merge[id][1]}</p>` : `<h3>${by[id].name}</h3><p>Appears by name in all three lists.</p>`) },
    { t: 'Three primary colors', at: 'primary', on: [], h: `<p>A color wheel starts with three primary colors. Ours are easy to identify: faith, hope, and charity, the three attributes always set apart from the rest.</p><p>Joseph B. Wirthlin called them the “three foundation elements of celestial character.”</p>`, ask: 'Tap a color for its definition.', pick: def },
    { t: 'The full color wheel', at: 'wheel', on: ['seams'], h: `<p>The other six fill the spaces between, each placed by scriptures that relate it to its neighbors and back to the primaries. All of the attributes relate to each other, but the same patterns kept appearing, and this arrangement made the most sense.</p>`, ask: 'Tap a + between two colors to see the scripture that joins them, or tap a color for its definition.', pick: def },
    { t: 'Two paths through the circle', at: 'ring', on: ['ring', 'two'], h: `<p>In 2 Peter and Doctrine and Covenants 4, the order matters. Peter says to <i>add to</i> your faith virtue, and to virtue knowledge: a series of steps.</p><p>Trace both lists around the wheel and they travel nearly the same road. 2 Peter begins with diligence, right where Doctrine and Covenants ends. That is the first evidence that this progression is a circle, not a line.</p><p>Moroni also explains this cycle: “perfect love … endureth by diligence unto prayer” (Moroni 8:26).</p>` },
    { t: 'One eternal round', at: 'ring', on: ['ring', 'one'], h: `<p>To simplify, start with diligence and follow the path of Doctrine and Covenants 4, the more recent revelation.</p><p>We do not develop Christlike attributes one by one until we reach the end of a line, but rather visit them again and again, doing a little better each time, as many times as it takes to become truly like the Savior.</p>`, ask: 'Tap an attribute for its definition.', pick: def },
    { t: 'Do and be', at: 'ring', on: ['ring', 'one', 'divide9'], h: `<p>Notice how 1–5 are all on one half of the circle, then we cross from obedience to patience to the other half for 6–9.</p><p>Diligence, faith, virtue, knowledge, and obedience are attributes of action, or <b>do</b> attributes. Patience, hope, humility, and charity are attributes of character, or <b>be</b> attributes.</p><p>What we do influences who we become, which in turn guides what we do next.</p>` },
    { t: 'Knowledge moves to the center', at: 'ring8', on: ['ring', 'cross', 'num8', 'divide8'], h: `<p>Before we can do or be, we must learn. And as we do and become, we keep learning. It doesn’t seem quite right, then, to have knowledge as just one step in the sequence.</p><p>As soon as we make this change, a new pattern becomes clear. Every attribute sits directly across from its complement: one “do” and one “be,” two complementary colors, and opposite numbers in the sequence.</p>`, ask: 'Tap an attribute to see its pair.', pick: pair },
    { t: 'Eight in a line', at: 'line', on: ['arcs'], h: `<p>Put the attributes in line by sequence, then draw an arc connecting each pair. None of the arcs overlap.</p><p>Color and sequence were determined independently: sequence from Doctrine and Covenants, color by a study of how the attributes relate throughout the scriptures. Seeing the two match up shows a level of coordination that I never expected to find when starting this study.</p>` },
    { t: 'Fold the line', at: 'fold', on: [], h: `<p>Now “fold” the line. Move each attribute on the right along its arc, and it lands on top of its pair on the left.</p><p>Four pairs, each with exactly one “be” attribute and one “do” attribute.</p>`, ask: 'Tap an attribute to see its pair.', pick: pair },
    { t: 'The map', at: 'map', on: ['arrows'], h: `<p>In this image, it all comes together. This, more than any other, is your road map to developing Christlike attributes.</p><p>At each step there is a clear goal attribute, the one directly across, and a clear next-step attribute, the one that follows in sequence. With every step we take, our knowledge grows.</p>`, ask: 'Tap where you think you are right now.', pick: route, end: `<p class="go"><a class="btn" href="assessment.html">Find where you are</a> <a class="btn line" href="map.html">Learn to use the map</a></p>` },
  ];

  // ---- Build the stage once; only positions change afterwards ----
  svg.innerHTML = `<g id="under"></g><g id="nodes"></g><g id="over"></g>`;
  const [under, nodes, top] = ['under', 'nodes', 'over'].map(i => svg.querySelector('#' + i));
  for (const k in over) { const g = document.createElementNS('http://www.w3.org/2000/svg', 'g'); g.id = 'o-' + k; g.setAttribute('class', 'layer'); g.innerHTML = over[k]; (['ring', 'two', 'one', 'cross', 'arrows', 'arcs', 'divide8', 'divide9', 'num8'].includes(k) ? under : top).append(g); }
  nodes.innerHTML = list.map(a => `<g class="node" data-id="${a.id}" role="button" aria-label="${a.name}"><path/><text text-anchor="middle">${lines(a).map(t => `<tspan>${t}</tspan>`).join('')}</text></g>`).join('');
  const N9 = list.map((a, i) => { const g = nodes.children[i]; return { a, g, path: g.firstChild, text: g.lastChild, spans: [...g.querySelectorAll('tspan')], now: null }; });

  function paint(n, s) {
    n.path.setAttribute('d', 'M' + s.p.map(q => q[0].toFixed(1) + ' ' + q[1].toFixed(1)).join('L') + 'Z');
    n.g.style.opacity = s.o; n.text.style.opacity = s.lo; n.text.setAttribute('font-size', s.s);
    n.text.setAttribute('transform', `translate(${s.l[0].toFixed(1)} ${s.l[1].toFixed(1)}) rotate(${s.turn || 0})`);
    n.spans.forEach((t, i) => { t.setAttribute('x', 0); t.setAttribute('y', ((i - (n.spans.length - 1) / 2) * s.s * 1.05 + s.s * .33).toFixed(1)); });
  }
  const mix = (a, b, t) => a + (b - a) * t;
  let run = 0, cur = -1;
  function show(i, instant) {
    if (i === cur || !S[i]) return; const first = cur < 0; cur = i; const s = S[i], id = ++run, from = N9.map(n => n.now), to = N9.map(n => ({ turn: 0, on: '#fff', ...place[s.at](n.a) }));
    svg.querySelectorAll('.layer').forEach(g => g.classList.toggle('on', s.on.includes(g.id.slice(2)))); svg.classList.remove('picked');
    svg.querySelectorAll('.hit').forEach(g => g.classList.remove('hit'));
    N9.forEach((n, k) => { n.path.style.fill = to[k].fill; n.text.style.fill = to[k].on; const live = !!s.pick && to[k].o > 0; n.g.classList.toggle('live', live); live ? n.g.setAttribute('tabindex', 0) : n.g.removeAttribute('tabindex'); });
    const step = t => { const e = t < .5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2; N9.forEach((n, k) => { const a = from[k] || to[k], b = to[k]; n.now = { p: b.p.map((q, j) => [mix(a.p[j][0], q[0], e), mix(a.p[j][1], q[1], e)]), l: [mix(a.l[0], b.l[0], e), mix(a.l[1], b.l[1], e)], s: mix(a.s, b.s, e), o: mix(a.o, b.o, e), lo: mix(a.lo, b.lo, e), turn: mix(a.turn || 0, b.turn, e) }; paint(n, n.now); }); };
    if (first || instant || still) step(1); else { const t0 = performance.now(); const f = t => { if (id !== run) return; const k = Math.min(1, Math.max(0, (t - t0) / 900)); step(k); if (k < 1) requestAnimationFrame(f); }; requestAnimationFrame(f); }
    panel.innerHTML = `<h2 tabindex="-1">${s.t}</h2>${s.h}${s.ask ? `<div class="ask" aria-live="polite"><p>${s.ask}</p></div>` : ''}${s.end || ''}`;
    steps.querySelectorAll('button').forEach((b, k) => { b.setAttribute('aria-current', k === i ? 'step' : 'false'); b.classList.toggle('past', k < i); });
    document.getElementById('back').disabled = i === 0;
    const nx = document.getElementById('next'); nx.disabled = i === S.length - 1; nx.textContent = i < S.length - 1 ? 'Next: ' + S[i + 1].t : 'You’ve reached the map';
    if (!first) { history.replaceState(null, '', '#step-' + (i + 1)); panel.firstChild.focus({ preventScroll: true }); }
  }
  function pick(e) {
    const g = e.target.closest('[data-seam],.node.live,.word'); if (!g || !S[cur].pick) return;
    if (e.type === 'keydown') { if (e.key !== 'Enter' && e.key !== ' ') return; e.preventDefault(); }
    const id = g.dataset.id, box = panel.querySelector('.ask');
    svg.querySelectorAll('.hit').forEach(x => x.classList.remove('hit')); svg.classList.add('picked');
    if (g.dataset.seam) { const r = X.relations[g.dataset.seam]; g.classList.add('hit'); r.pair.forEach(p => nodes.querySelector(`[data-id=${p}]`).classList.add('hit')); box.innerHTML = seam(g.dataset.seam); }
    else {
      const w = S[cur], also = [id]; const a = by[id];
      if (a.goal && (w.pick === pair || w.pick === route)) also.push(a.goal); if (w.pick === route && a.next) also.push(a.next);
      also.forEach(x => svg.querySelectorAll(`[data-id=${x}]`).forEach(n => n.classList.add('hit'))); box.innerHTML = w.pick(id);
    }
    if (box.getBoundingClientRect().top > innerHeight - 200) box.scrollIntoView({ behavior: still ? 'auto' : 'smooth', block: 'start' });
  }
  svg.addEventListener('click', pick); svg.addEventListener('keydown', pick);
  steps.innerHTML = S.map((s, i) => `<button type="button" aria-label="Step ${i + 1}: ${s.t}" title="${s.t}"></button>`).join('');
  steps.addEventListener('click', e => { const i = [...steps.children].indexOf(e.target); if (i >= 0) show(i); });
  document.getElementById('back').onclick = () => show(cur - 1); document.getElementById('next').onclick = () => show(cur + 1);
  document.addEventListener('keydown', e => { if (e.target.closest('input,textarea,select')) return; if (e.key === 'ArrowRight') show(cur + 1); if (e.key === 'ArrowLeft') show(cur - 1); });
  const fromHash = () => (+(location.hash.match(/^#step-(\d+)$/) || [])[1] || 1) - 1;
  addEventListener('hashchange', () => show(fromHash())); show(Math.min(fromHash(), S.length - 1), true);
})();
