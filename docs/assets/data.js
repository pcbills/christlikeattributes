/* The facts the whole site is built from: colors, order, definitions, pairs.
   Used by the pages in the browser and by build.mjs. */
var CC = (function () {
  const INK = '#1c1430', W = '#fff';
  // Listed clockwise around the color wheel, starting at the top.
  const list = [
    { id: 'charity', name: 'Charity', color: '#c4122f', on: W, kind: 'be', def: 'True love is complete comprehension of another’s existence. Charity is any act of true love.', ref: '1 Corinthians 13:13',
      blessing: 'Commitment and comfort', bref: 'Colossians 3:14', tempt: 'Tolerance', tquote: '“Real love for the sinner may compel courageous confrontation—not acquiescence!” – President Russell M. Nelson', goal: 'diligence', next: 'diligence' },
    { id: 'virtue', name: 'Virtue and Integrity', short: 'Virtue', color: '#d92d62', on: W, kind: 'do', def: 'Virtue is the power of a pattern of purity. Integrity is the work of virtue.', ref: 'Doctrine and Covenants 121:45-46',
      blessing: 'Integrity', bref: 'Alma 31:5', tempt: 'Cynicism', tquote: '“Without hope, what will keep the remaining idealism from also souring into cynicism” – Neal A. Maxwell', goal: 'hope', next: 'obedience' },
    { id: 'obedience', name: 'Obedience', color: '#63309f', on: W, kind: 'do', def: 'Obedience is aligning your will with God’s.', ref: 'Ecclesiastes 12:13',
      blessing: 'Promised blessings', bref: 'Doctrine and Covenants 130:21', tempt: 'Entitlement', tref: 'Alma 32:37-39', goal: 'patience', next: 'patience' },
    { id: 'faith', name: 'Faith', color: '#1467c4', on: W, kind: 'do', def: 'Faith is action before evidence.', ref: 'Moroni 7:33',
      blessing: 'Miracles', bref: '2 Nephi 26:13', tempt: 'Forgetting the Lord, pride', tref: 'Alma 37:41-42', goal: 'humility', next: 'virtue' },
    { id: 'knowledge', name: 'Knowledge', color: '#5fd0b4', on: INK, kind: 'all', def: 'Knowledge is a habit of learning.', ref: 'Doctrine and Covenants 76:5-10' },
    { id: 'diligence', name: 'Diligence', color: '#0b8040', on: W, kind: 'do', def: 'Diligence is purposeful, loving effort.', ref: 'Moroni 9:6',
      blessing: 'Power, opportunity, freedom', bref: 'Doctrine and Covenants 58:27-28', tempt: 'Greed, selfishness', tref: 'Doctrine and Covenants 121:37-39', goal: 'charity', next: 'faith' },
    { id: 'hope', name: 'Hope', color: '#ffe135', on: INK, kind: 'be', def: 'Hope is belief in better.', ref: 'Moroni 7:41',
      blessing: 'Vision', bref: '2 Nephi 31:20', tempt: 'Embellishment', tref: 'Mormon 8:31', goal: 'virtue', next: 'humility' },
    { id: 'patience', name: 'Patience', color: '#f7b21a', on: INK, kind: 'be', def: 'Patience is appreciating the present.', ref: 'Doctrine and Covenants 67:13',
      blessing: 'Contentment', bref: '1 Thessalonians 1:3-4', tempt: 'Complacency', tquote: '“Complacency can affect even the seasoned adult. The better and the longer you serve, the more likely that the tempter can place this lie in your mind: ‘You have earned a rest.’” – President Henry B. Eyring', goal: 'obedience', next: 'hope' },
    { id: 'humility', name: 'Humility', color: '#ee7a22', on: INK, kind: 'be', def: 'Humility is turning outward from yourself.', ref: 'Alma 26:12',
      blessing: 'Discernment', bref: 'Ether 12:27', tempt: 'Apathy', tref: 'Doctrine and Covenants 45:26', goal: 'faith', next: 'charity' },
  ];
  const by = Object.fromEntries(list.map(a => [a.id, a]));
  list.forEach(a => { a.short = a.short || a.name; });
  // The eternal round, from Doctrine and Covenants 4 with knowledge at the center.
  const path = ['diligence', 'faith', 'virtue', 'obedience', 'patience', 'hope', 'humility', 'charity'];
  const wheel = list.map(a => a.id);

  // ---- The map ----
  const TW = 124, TH = 88, col = i => 30 + i * 152, TOP = 54, BOT = 298;
  const spot = {};
  ['charity', 'humility', 'hope', 'patience'].forEach((id, i) => { spot[id] = [col(i), TOP]; });
  ['diligence', 'faith', 'virtue', 'obedience'].forEach((id, i) => { spot[id] = [col(i), BOT]; });
  const head = (x, y, d, c) => `<path d="M-9 -9L7 0L-9 9Z" transform="translate(${x} ${y}) rotate(${d})" fill="${c}"/>`;
  function arrows(line) {
    let s = '';
    for (let i = 0; i < 3; i++) {
      const g = col(i) + TW + 15;
      s += head(g, BOT + TH / 2, 0, by[['faith', 'virtue', 'obedience'][i]].color);
      s += head(g, TOP + TH / 2, 180, by[['charity', 'humility', 'hope'][i]].color);
    }
    const R = col(3) + TW, L = col(0), ty = TOP + TH / 2, by_ = BOT + TH / 2;
    s += `<path d="M${R + 3} ${by_}C${R + 32} ${by_ - 40} ${R + 32} ${ty + 40} ${R + 12} ${ty + 6}" fill="none" stroke="${by.patience.color}" stroke-width="5"/>` + head(R + 9, ty + 3, 218, by.patience.color);
    s += `<path d="M${L - 3} ${ty}C${L - 32} ${ty + 40} ${L - 32} ${by_ - 40} ${L - 12} ${by_ - 6}" fill="none" stroke="${by.diligence.color}" stroke-width="5"/>` + head(L - 9, by_ - 3, 38, by.diligence.color);
    [0, 1, 2, 3].forEach(i => {
      const x = col(i) + TW / 2, a = TOP + TH + 12, b = BOT - 12;
      s += `<path d="M${x} ${a + 8}V${b - 8}" stroke="${line}" stroke-width="3" stroke-dasharray="2 7" stroke-linecap="round"/>`;
      s += `<path d="M${x - 8} ${a + 10}L${x} ${a}L${x + 8} ${a + 10}M${x - 8} ${b - 10}L${x} ${b}L${x + 8} ${b - 10}" fill="none" stroke="${line}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>`;
    });
    return s;
  }
  const lines = a => a.id === 'virtue' ? ['Virtue', 'Integrity'] : [a.short];
  function label(a, x, y, size, fill) {
    const l = lines(a);
    return `<text text-anchor="middle" font-size="${size}" fill="${fill}">` + l.map((t, i) => `<tspan x="${x}" y="${y + (i - (l.length - 1) / 2) * size * 1.05 + size * .33}">${t}</tspan>`).join('') + '</text>';
  }
  // focus: attribute id or null. links: prefix for plain links, or null for buttons.
  function mapSVG(focus, links) {
    const f = focus && by[focus], role = {};
    if (f) { role[f.next] = 'Next step'; role[f.goal] = f.goal === f.next ? 'Goal and next' : 'Goal'; role[focus] = 'Focus'; }
    let s = `<svg class="map" viewBox="0 0 640 440" role="group" aria-label="Map of the Christlike attributes">` + arrows('#1c1430');
    s += `<text class="cap" x="168" y="178" text-anchor="middle">Be</text><text class="cap" x="168" y="282" text-anchor="middle">Do</text>`;
    const k = by.knowledge;
    const tile = (id, x, y, w, h) => {
      const a = by[id], on = role[id], dim = f && !on && id !== 'knowledge';
      const tag = on ? `<text class="tag" x="${x + w / 2}" y="${y < 200 ? y - 14 : y + h + 28}" text-anchor="middle">${on}</text>` : '';
      const body = `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="14" fill="${a.color}" ${id === focus ? 'stroke="#1c1430" stroke-width="6"' : ''}/>` + label(a, x + w / 2, y + h / 2, 23, a.on);
      const cls = `class="tile${dim ? ' dim' : ''}"`;
      return tag + (links != null ? `<a ${cls} href="${links}${id}.html">${body}</a>` : id === 'knowledge' ? `<g ${cls}>${body}</g>` : `<g ${cls} role="button" tabindex="0" data-id="${id}" aria-pressed="${id === focus}" aria-label="${a.name}${on ? ', ' + on : ''}">${body}</g>`);
    };
    s += tile('knowledge', 262, 190, 116, 60);
    path.forEach(id => { s += tile(id, spot[id][0], spot[id][1], TW, TH); });
    return s + '</svg>';
  }
  // Puts a live map in el. pick(id) runs when someone chooses an attribute.
  function map(el, focus, pick) {
    const draw = (id, refocus) => {
      el.innerHTML = mapSVG(id, null);
      if (refocus) el.querySelector(`[data-id="${id}"]`).focus({ preventScroll: true });
    };
    const go = e => {
      const t = e.target.closest('[data-id]'); if (!t) return;
      if (e.type === 'keydown') { if (e.key !== 'Enter' && e.key !== ' ') return; e.preventDefault(); }
      draw(t.dataset.id, e.type === 'keydown'); pick && pick(t.dataset.id);
    };
    el.onclick = go; el.onkeydown = go; draw(focus);
    return draw;
  }

  // ---- The rose window ----
  const P = (r, d) => [r * Math.sin(d * Math.PI / 180), -r * Math.cos(d * Math.PI / 180)].map(n => n.toFixed(1)).join(' ');
  const pane = (r0, r1, a0, a1) => `M${P(r0, a0)}A${r0} ${r0} 0 0 1 ${P(r0, a1)}L${P(r1, a1)}A${r1} ${r1} 0 0 0 ${P(r1, a0)}Z`;
  function windowSVG(prefix, only) {
    const tint = [.0, .26, .1, .34, .06, .2, .14];
    let s = `<svg class="rose" viewBox="-372 -372 744 744" role="group" aria-label="Color wheel of the Christlike attributes"><circle r="352" fill="#1c1430"/>`;
    list.forEach((a, i) => {
      const m = i * 40, g = 1.1; let p = '';
      const add = (d, k, dark) => { p += `<path d="${d}" fill="${a.color}"/><path d="${d}" fill="${dark ? '#1c1430' : '#fff'}" opacity="${tint[(k + i * 2) % 7] * (dark ? .55 : 1)}"/>`; };
      add(pane(86, 142, m - 20 + g, m - .5), 1); add(pane(86, 142, m + .5, m + 20 - g), 4);
      p += `<path d="${pane(147, 262, m - 20 + g * .7, m + 20 - g * .7)}" fill="${a.color}"/>`;
      [-20, -6.6, 6.7].forEach((o, k) => add(pane(267, k === 1 ? 344 : 322, m + o + g * .5, m + o + 13.3 - g * .5), k, k !== 1));
      [-13.3, 13.3].forEach(o => { p += `<circle cx="${P(334, m + o).split(' ')[0]}" cy="${P(334, m + o).split(' ')[1]}" r="8.5" fill="${a.color}"/><circle cx="${P(334, m + o).split(' ')[0]}" cy="${P(334, m + o).split(' ')[1]}" r="8.5" fill="#fff" opacity=".35"/>`; });
      const [x, y] = P(207, m).split(' ').map(Number);
      s += `<a href="${prefix}${a.id}.html" data-id="${a.id}" aria-label="${a.name}: ${a.def}">${p}${label(a, x, y, 26, a.on)}</a>`;
    });
    return s + '<circle r="80" fill="#fff"/></svg>';
  }
  const store = { get(k) { try { return JSON.parse(localStorage.getItem('cc-' + k)); } catch (e) { return null; } }, set(k, v) { try { localStorage.setItem('cc-' + k, JSON.stringify(v)); } catch (e) { /* private mode */ } } };
  return { list, by, path, wheel, INK, map, mapSVG, arrows, windowSVG, label, lines, spot, TW, TH, store };
})();
if (typeof module !== 'undefined') module.exports = CC;
