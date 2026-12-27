// Turns the text in content/ into the pages in docs/. No packages needed: node build.mjs
import { readFileSync as read, writeFileSync as write } from 'node:fs';
import { createRequire } from 'node:module';
const CC = createRequire(import.meta.url)('./docs/assets/data.js');
const { list, by, path, wheel } = CC;
const json = f => JSON.parse(read(`content/${f}.json`, 'utf8'));
const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

// ---- Scripture links ----
const books = {};
const add = (vol, s) => s.split('|').forEach(x => { const [n, c] = x.split('='); books[n] = `${vol}/${c}`; });
add('ot', 'Genesis=gen|Psalms=ps|Proverbs=prov|Ecclesiastes=eccl|Ezekiel=ezek|Joshua=josh|Malachi=mal|Zech.=zech');
add('nt', 'Matthew=matt|Mark=mark|Luke=luke|John=john|1 Corinthians=1-cor|1 Cor.=1-cor|Ephesians=eph|Philippians=philip|Colossians=col|1 Thessalonians=1-thes|1 Timothy=1-tim|James=james|2 Peter=2-pet|1 John=1-jn');
add('bofm', '1 Nephi=1-ne|2 Nephi=2-ne|Jacob=jacob|Words of Mormon=w-of-m|Mosiah=mosiah|Alma=alma|Helaman=hel|3 Nephi=3-ne|Mormon=morm|Ether=ether|Moroni=moro');
add('dc-testament', 'Doctrine and Covenants=dc|D&amp;C=dc');
add('pgp', 'Moses=moses|Joseph Smith History=js-h');
const names = Object.keys(books).sort((a, b) => b.length - a.length).map(n => n.replace('.', '\\.')).join('|');
const url = (b, c, v, w) => `https://www.churchofjesuschrist.org/study/scriptures/${books[b]}/${c}?lang=eng${v ? `&amp;id=p${v}${w ? '-p' + w : ''}#p${v}` : ''}`;
const a = (b, c, v, w, t) => `<a href="${url(b, c, v, w)}">${t}</a>`;
const verse = new RegExp(`(${names}) (\\d+): ?(\\d+)(?:[-–](\\d+))?((?:, ?(?:and )?\\d+(?::\\d+)?(?:-\\d+)?)*)`, 'g');
const chapters = new RegExp(`^(${names}) ([\\d, -]+)$`);
const link = html => html.replace(verse, (m, b, c, v, w, more) => a(b, c, v, w, `${b} ${c}:${v}${w ? '-' + w : ''}`) + more.replace(/(\d+):(\d+)/g, (t, c2, v2) => a(b, c2, v2, '', t)))
  .replace(new RegExp(`\\(see (${names}) (\\d+)\\)`, 'g'), (m, b, c) => `(see ${a(b, c, '', '', `${b} ${c}`)})`);
const text = s => link(esc(s));
// ---- Talk and article links: content/talks.json gives the speaker's last name, the title and the address ----
const talks = json('talks').sort((x, y) => y.title.length - x.title.length);
const talk = s => {
  const flat = s.replace(/--/g, '—').toLowerCase();
  const t = talks.find(t => new RegExp(`\\b${t.by}\\b`).test(s) && flat.includes(t.title.toLowerCase()));
  if (!t) return null;
  const line = s.replace(/--/g, '—'), i = flat.indexOf(t.title.toLowerCase()), j = i + t.title.length;
  return `${esc(line.slice(0, i))}<a href="${esc(t.url)}">${esc(line.slice(i, j))}</a>${esc(line.slice(j))}`;
};
const study = s => { const m = esc(s).match(chapters); return m ? `${m[1]} ` + m[2].replace(/\d+/g, c => a(m[1], c, '', '', c)) : talk(s) ?? text(s); };

// ---- A small Markdown reader: ## sections, ### steps, paragraphs, > quotes, - lists ----
const blocks = md => md.split(/\n{2,}/).map(b => b.trim()).filter(b => b && !b.startsWith('<!--')).map(b =>
  b === '[[telescope]]' ? telescope : b.startsWith('- ') ? `<ul class="study">${b.split('\n').map(l => `<li>${study(l.slice(2))}</li>`).join('')}</ul>`
    : b.startsWith('>') ? `<blockquote>${b.replace(/^> ?/gm, '').split(/\n\s*\n/).map(p => `<p>${text(p)}</p>`).join('')}</blockquote>` : `<p>${text(b)}</p>`).join('\n');
function sections(md) {
  const out = {}; md.split(/^## /m).slice(1).forEach(s => { const i = s.indexOf('\n'); out[s.slice(0, i).trim()] = s.slice(i).trim(); }); return out;
}
const steps = md => { const [intro, ...rest] = md.split(/^### /m); return blocks(intro) + rest.map((s, k) => { const i = s.indexOf('\n'); return `<details${k ? '' : ' open'}><summary>${esc(s.slice(0, i).trim())}</summary>${blocks(s.slice(i))}</details>`; }).join('\n'); };

// Paul's telescope: vision, goal, plan, work. It only magnifies when each piece is bigger than the last.
const tube = (sizes, sun) => { let x = 20, s = ''; ['Work', 'Plan', 'Goal', 'Vision'].forEach((n, i) => { const h = sizes[i], w = 92; s += `<rect x="${x}" y="${120 - h / 2}" width="${w}" height="${h}" rx="6" fill="${['#8a4b12', '#a85d17', '#c4731f', '#dd8a2c'][i]}"/><rect x="${x}" y="${120 - h / 2 + h * .14}" width="${w}" height="${h * .13}" fill="#fff" opacity=".3"/><rect x="${x + w - 9}" y="${120 - h / 2 - 4}" width="9" height="${h + 8}" rx="3" fill="#1c1430"/><text x="${x + w / 2 - 4}" y="${120 + h / 2 + 26}" text-anchor="middle" font-size="19">${n}</text>`; x += w; }); return s + `<circle cx="505" cy="120" r="${sun}" fill="#ffe135"/><circle cx="505" cy="120" r="${sun * 1.35}" fill="none" stroke="#f7b21a" stroke-width="5" stroke-dasharray="4 12"/><text x="505" y="${120 + sun * 1.35 + 26}" text-anchor="middle" font-size="19">Future</text>`; };
const telescope = `<figure class="scope"><svg viewBox="0 0 600 240" role="img" aria-label="A telescope whose pieces grow from work, to plan, to goal, to vision, pointed at a large, bright future.">${tube([44, 72, 104, 140], 62)}</svg><svg viewBox="0 0 600 240" role="img" aria-label="The same telescope backwards: work is the biggest piece and vision the smallest, so the future looks small.">${tube([140, 104, 72, 44], 16)}</svg><figcaption>When the vision is bigger than the work, the future looks closer. When the work is bigger, it looks farther away.</figcaption></figure>`;

// ---- Page frame ----
const nav = [['explore', 'How it fits together'], ['attributes', 'Attributes'], ['assessment', 'Assessment'], ['map', 'Use the map'], ['excuses', 'Excuses'], ['story', 'The story'], ['about', 'About']];
const mark = `<svg viewBox="-50 -50 100 100" aria-hidden="true">${list.map((x, i) => { const p = d => { const t = (i * 40 + d) * Math.PI / 180; return `${(48 * Math.sin(t)).toFixed(1)} ${(-48 * Math.cos(t)).toFixed(1)}`; }; return `<path d="M0 0L${p(-20)}A48 48 0 0 1 ${p(20)}Z" fill="${x.color}"/>`; }).join('')}<circle r="15" fill="#fff"/></svg>`;
function page(file, { title, desc, body, scripts = [], cls = '' }) {
  const up = file.includes('/') ? '../' : '', here = file.split('/')[0].replace('.html', '');
  write(`docs/${file}`, `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title}</title>
<meta name="description" content="${desc.replace(/"/g, '&quot;')}">
<meta name="theme-color" content="#ffffff">
<link rel="icon" href="${up}assets/icon.svg" type="image/svg+xml">
<link rel="stylesheet" href="${up}assets/style.css">
</head>
<body class="${cls}">
<a class="skip" href="#main">Skip to content</a>
<header class="top"><a class="brand" href="${up}index.html">${mark}<span>Colors of Christ</span></a>
<button type="button" id="menu" aria-expanded="false" aria-controls="nav">Menu</button>
<nav id="nav" aria-label="Main">${nav.map(([h, t]) => `<a href="${up}${h}.html"${h === here ? ' aria-current="page"' : ''}>${t}</a>`).join('')}</nav></header>
<main id="main">
${body}
</main>
<footer class="foot"><div class="stripe" aria-hidden="true">${wheel.map(i => `<i style="background:${by[i].color}"></i>`).join('')}</div>
<div class="in"><p><b>Colors of Christ</b> is a personal study by Paul Bills. It represents one person’s own understanding, and it is not an official publication of The Church of Jesus Christ of Latter-day Saints.</p>
<nav aria-label="Footer">${nav.map(([h, t]) => `<a href="${up}${h}.html">${t}</a>`).join('')}</nav></div></footer>
<script src="${up}assets/data.js"></script>
<script src="${up}assets/site.js"></script>
${scripts.map(s => `<script src="${up}assets/${s}.js"></script>`).join('\n')}
</body>
</html>
`);
}
const pane = x => `<svg class="glass" viewBox="0 0 400 400" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="400" height="400" fill="#1c1430"/>${[['M-10 -10H128L96 118L-10 150Z', .1], ['M134 -10H290L262 92L102 116Z', .32], ['M296 -10H410V128L268 94Z', .16], ['M-10 157L95 124L150 246L-10 292Z', .24], ['M101 122L262 98L300 214L156 243Z', 0], ['M268 100L410 135V262L306 214Z', .4], ['M-10 299L150 252L138 410H-10Z', .06], ['M156 249L301 220L322 410H144Z', .2], ['M307 220L410 269V410H328Z', .1]].map(([d, o]) => `<path d="${d}" fill="${x.color}"/><path d="${d}" fill="#fff" opacity="${o}"/>`).join('')}</svg>`;

// ---- Content for the interactive pages ----
const relations = json('relations').map(r => ({ ...r, refHTML: text(r.ref), html: r.text.map(p => `<p>${text(p)}</p>`).join('') }));
const excuses = json('excuses').map(e => ({ a: e.a, quote: e.quote, why: (e.why || []).map(p => `<p>${text(p)}</p>`).join(''), say: (e.say || []).map(p => `<p>${text(p)}</p>`).join('') }));
write('docs/assets/content.js', '/* Made by build.mjs from content/. Edit the files there, not this one. */\nwindow.CC_CONTENT = ' + JSON.stringify({ relations: relations.map(({ text: _, ...r }) => r), excuses, open: json('open'), refs: Object.fromEntries(list.map(x => [x.id, text(x.ref)])) }) + ';\n');
write('docs/assets/icon.svg', mark.replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" '));
write('docs/.nojekyll', '');

// ---- Home ----
const rows = up => `<div class="rows">${['charity', 'humility', 'patience', 'hope', 'diligence', 'knowledge', 'faith', 'obedience', 'virtue'].map(i => { const x = by[i]; return `<a href="${up}${i}.html" style="--c:${x.color};--on:${x.on}"><b>${x.name}</b><span>${x.def}</span></a>`; }).join('')}</div>`;
page('index.html', {
  title: 'Colors of Christ', cls: 'home', scripts: ['content', 'home'],
  desc: 'An interactive study of the Christlike attributes by Paul Bills: a color wheel, a map, an assessment and practical steps for becoming more like the Savior.',
  body: `<section class="hero"><div class="beams" aria-hidden="true"></div><div class="words"><h1>Colors of Christ</h1>
<p class="lead">With the proper prism, the light of Christ’s character can be split, revealing the “colors” that we often call Christlike attributes.</p>
<p class="go"><a class="btn" href="assessment.html">Take the assessment</a> <a class="btn line" href="explore.html">See how it fits together</a></p>
<p id="hint" aria-hidden="true">Choose a color to learn about it.</p></div><div class="wheel">${CC.windowSVG('attributes/')}</div></section>
<section class="band head"><h2>Nine attributes, each in a few words</h2></section>${rows('attributes/')}
<section class="band split"><div><h2>A map for what to work on next</h2><p>At any given time, there’s likely one attribute you base most of your thoughts and actions around. That’s your focus. Straight across the map is your goal, the one most likely being tested right now. Follow the arrow and you have your next step.</p><p id="maptext" aria-live="polite"></p><p class="go"><a class="btn" href="map.html">Learn to use the map</a></p></div><div id="map"></div></section>
<section class="ink"><div class="band split"><div><h2>Listen to your own excuses</h2><p>When things aren’t going your way, stop and ask yourself what excuses you are giving. The good thing you say about yourself in an excuse points straight to your focus.</p><p class="go"><a class="btn" href="excuses.html">Practice on real excuses</a></p></div><p class="quote">“<mark class="g">I’ll get there</mark> eventually. No need to push myself too hard today.”</p></div></section>
<section class="band split"><div><h2>You may already know this story</h2><p class="go"><a class="btn line" href="story.html">Read the missionary’s story</a></p></div><p class="lead">A fresh, righteous young man with a strong testimony and a drive to work finally leaves the MTC and enters the mission field. On his first day, he doesn’t even take time to unpack.</p></section>`,
});

// ---- Theory explorer ----
page('explore.html', {
  title: 'How it fits together – Colors of Christ', scripts: ['content', 'explorer'], cls: 'explore',
  desc: 'Click through my theory of the Christlike attributes, from white light to color wheel to map.',
  body: `<h1 class="vh">How the Christlike attributes fit together</h1><div class="explorer"><div class="stage"><svg id="stage" viewBox="0 0 640 600" role="group" aria-label="Diagram for this step"></svg></div>
<div class="side"><div id="dots" role="group" aria-label="Steps"></div><div id="step"></div><p class="go ctl"><button class="btn line" type="button" id="back">Back</button><button class="btn" type="button" id="next">Next</button></p></div></div>
<noscript><p class="band">This walk-through needs JavaScript. The <a href="attributes.html">attribute pages</a> work without it.</p></noscript>`,
});

// ---- Attributes ----
page('attributes.html', {
  title: 'The attributes – Colors of Christ', desc: 'Definitions, examples from the Savior, and steps for each Christlike attribute.',
  body: `<section class="band"><h1>The attributes</h1><p class="lead">Each page has a definition, examples of how the Savior showed the attribute, steps and tips to develop it, and places to study more.</p></section>${rows('attributes/')}`,
});
list.forEach(x => {
  const s = sections(read(`content/attributes/${x.id}.md`, 'utf8')), g = by[x.goal], n = by[x.next], k = x.id === 'knowledge', nm = x.short.toLowerCase();
  const rel = relations.filter(r => r.pair.includes(x.id)), ex = excuses.filter(e => e.a === x.id), i = path.indexOf(x.id);
  const toc = [['definition', 'Definition'], ...(k ? [] : [['savior', 'Examples from the Savior'], ['steps', 'Steps and tips'], ['focus', 'When it’s your focus'], ['excuses', 'Excuses it hides in']]), ['neighbors', 'Its neighbors'], ...(k ? [] : [['study', 'Additional study']])];
  page(`attributes/${x.id}.html`, {
    title: `${x.name} – Colors of Christ`, desc: x.def + ' Definition, examples from the Savior, and steps to develop it.', cls: 'attr',
    body: `<div style="--c:${x.color};--on:${x.on}"><section class="cover">${pane(x)}<div class="words"><h1>${x.name}</h1><p class="def">${x.def}</p><p>${text(x.ref)}</p></div></section>
${k ? '' : `<ol class="flow"><li><span>${x.short} brings</span><b>${x.blessing}</b><em>${text(x.bref)}</em></li><li><span>Then comes the temptation</span><b>${x.tempt}</b>${x.tref ? `<em>${text(x.tref)}</em>` : ''}</li><li><span>Which tests your goal</span><b><a href="${g.id}.html">${g.name}</a></b></li><li><span>So your next step is</span><b><a href="${n.id}.html">${n.name}</a></b>${g === n ? '<em>One of the two “big leaps”</em>' : ''}</li></ol>`}
<div class="band read"><nav class="toc" aria-label="On this page">${toc.map(([h, t]) => `<a href="#${h}">${t}</a>`).join('')}</nav><article>
<section id="definition"><h2>Definition</h2>${blocks(s.Definition)}<details><summary>Where this definition comes from</summary>${blocks(s['Finding the definition'])}</details></section>
${k ? '' : `<section id="savior"><h2>Examples from the Savior</h2>${blocks(s['Examples from the Savior'])}</section>
<section id="steps"><h2>Steps and tips</h2>${steps(s['Steps and tips'])}</section>
<section id="focus"><h2>When ${nm} is your focus</h2>${blocks(s['The temptation that follows'])}${x.tquote ? `<blockquote><p>${x.tquote}</p></blockquote>` : ''}<div class="mapbox">${CC.mapSVG(x.id, '')}</div></section>
<section id="excuses"><h2>Excuses ${nm} hides in</h2>${ex.filter(e => e.say).map(e => `<div class="ex"><p class="quote">${esc(e.quote)}</p>${e.say}<details><summary>My thoughts on this one</summary>${e.why}</details></div>`).join('')}<p class="go"><a class="btn line" href="../excuses.html">Practice spotting these</a></p></section>`}
<section id="neighbors"><h2>Its neighbors on the color wheel</h2>${rel.map(r => { const o = by[r.pair.find(p => p !== x.id)]; return `<details><summary><i class="dot" style="background:${o.color}"></i>${x.name} and ${o.name.toLowerCase()}</summary><blockquote><p>${esc(r.quote)}</p><footer>${r.refHTML}</footer></blockquote>${r.html}<p><a href="${o.id}.html">Go to ${o.name.toLowerCase()}</a></p></details>`; }).join('')}</section>
${k ? '' : `<section id="study"><h2>Additional study</h2>${blocks(s['Additional study'])}</section>`}
</article></div>
${k ? '' : `<nav class="round" aria-label="Along the path">${[[by[path[(i + 7) % 8]], 'Before'], [n, 'Next on the path']].map(([o, t]) => `<a href="${o.id}.html" style="--c:${o.color};--on:${o.on}"><span>${t}</span><b>${o.name}</b></a>`).join('')}</nav>`}</div>`,
  });
});

// ---- Assessment ----
page('assessment.html', {
  title: 'Assessment – Colors of Christ', scripts: ['content', 'assessment'], cls: 'assess', desc: 'Twenty quick pairs of statements that point to your focus, goal and next-step attributes.',
  body: `<div class="band"><div id="panes" aria-hidden="true" hidden></div><div id="quiz"><h1>Where are you right now?</h1><p class="lead">For each pair of statements, select the one you agree with more or think more often. Don’t overthink it—go with your gut.</p><p>There are 20 pairs. For a lot of them you may say or think both, so pick the one you’ve been saying more recently, as in the last few weeks. You’ll finish with a focus, a goal and a next step.</p><p class="go"><button class="btn" type="button" id="start">Start the assessment</button><button class="btn line" type="button" id="last" hidden></button></p></div></div>`,
});

// ---- Using the map ----
page('map.html', {
  title: 'Use the map – Colors of Christ', scripts: ['content', 'map'], desc: 'Find your focus, goal and next-step attributes on the map, and know what to do next.',
  body: `<section class="band"><h1>Use the map</h1><p class="lead">Your focus, your goal and your next step are always connected. Find any one and the map gives you the other two.</p></section>
<section class="band split tight"><div id="map"></div><div><p id="from">Tap where you think you are. The map does the rest.</p><div id="route" aria-live="polite"></div></div></section>
<section class="three"><div><h2>Focus</h2><p class="lead">Which Christlike attribute most drives my thoughts and actions right now?</p><p>It’s what you exhibit most, and what your friends and family would likely point out first when asked to describe you. The same action could have very different motivation for different people. Raking the leaves could be a show of diligence, to keep your yard in order; or an act of charity for your spouse.</p></div>
<div><h2>Goal</h2><p class="lead">Which attribute do I lack or ignore the most right now?</p><p>Because we base most of our thoughts and actions on one attribute, we are more often exposed to that attribute’s temptations, and we let its complement slip a bit. It’s where you know you will grow the most, because it’s where you lack the most currently.</p></div>
<div><h2>Next step</h2><p class="lead">Which attribute would be easiest for me to develop next?</p><p>You don’t always head immediately toward your goal. If your focus is diligence and your goal is charity, your best next step is to add faith to your diligence. This will lead naturally through the other attributes until you eventually land at charity.</p></div></section>
<section class="band split"><div><h2>The two big leaps</h2><p>The only two times your next step and your goal are the same is when you are at charity or obedience. People stay stuck at one or the other for much longer than they do the other positions.</p><p>That’s because each of these spots requires a more significant change of heart and mind to cross, as you switch from doing to becoming or back again.</p></div>
<div><h2>Three ways to find where you are</h2><dl><dt><a href="assessment.html">The complementary pairs assessment</a></dt><dd>Twenty pairs of statements that target your goal and focus directly. A great place to start.</dd><dt><a href="excuses.html">Your own excuses</a></dt><dd>The quickest and most helpful method day to day, when there’s no time for an assessment.</dd><dt>The Preach My Gospel attribute activity</dt><dd>A self-assessment in chapter 6. It’s not uncommon to have one half of a complementary pair show up in your top two attributes, and the other in the bottom one or two.</dd></dl></div></section>`,
});

// ---- Excuses ----
page('excuses.html', {
  title: 'Excuses – Colors of Christ', scripts: ['content', 'excuses'], desc: 'Listen to excuses, hear the attribute behind them, and find the goal and next step.',
  body: `<section class="band"><h1>Listen to your own excuses</h1><p class="lead">You’re not going to have time every day—or even every week, or month—to sit down and go through an assessment. Over the years, the method I have found quickest and most helpful is to simply listen to my own excuses.</p><p class="go"><a class="btn" href="#practice">Go straight to the practice</a><a class="btn line" href="#build">Build one of yours</a></p>
<h2>Every excuse has a pattern</h2><p>Our excuses have a pretty consistent structure for the most part. To make a great excuse, simply follow this formula:</p><p class="quote formula">“<mark class="w">What I wanted</mark> didn’t happen because <mark class="x">someone else’s action</mark>, even though I <mark class="g">positive action or attitude</mark>.”</p><p>It doesn’t have to always be in that order, but most excuses have some slight variation on each of those pieces. For example, “My primary class isn’t going well because those kids won’t just shut their mouths and listen, even though <mark class="g">I’ve worked so hard preparing their lesson</mark>!” I’m sure you’ve either said or heard this excuse in a wide variety of settings over the years.</p></section>
<section class="tint"><div class="band split top-align"><div><h2>Find the attribute in it</h2><p>The good news is that this excuse gives you everything you need to know about your focus and goal attributes. The positive action or attitude points you to the focus attribute you, or the excuse giver, is trying to exhibit.</p><p>Which Christlike attribute relates to working hard? Of course, it’s diligence. Because we know that, we automatically know their goal is charity and their next step is faith, thanks to <a href="map.html">the map</a>.</p><p>What will most help this teacher in the long run is charity. However, if you tell this person now that he or she needs to love the students, the reaction will probably be angry or at the very least indignant. “I do love the kids,” this teacher will likely insist. “They just don’t listen to me.” Instead, it will likely be much easier to invite this person to add faith to their diligence.</p></div><div>${CC.mapSVG('diligence', 'attributes/')}</div></div></section>
<section class="band"><h2>Then answer it</h2><p>The principles will always remain the same:</p><ol class="answer"><li><b>Acknowledge</b> the effort and the attribute they are clearly focusing on.<q>I know, you’re so diligent with your lessons every time. Kids can be hard to keep engaged.</q></li><li><b>Introduce the goal attribute</b> and how it complements the focus attribute in the given situation.<q>It really takes a blessing of charity to see them and love them and inspire them.</q></li><li><b>Encourage</b> with the clear next step.<q>It might help now to focus on increasing your faith along with your diligence: pray longer and harder to know how to best help these kids, and use the scriptures more often in your preparation and in class. Let the Holy Ghost guide you even more to where you need to go with your class.</q></li></ol>
<p>You can follow this process with yourself as well. When things aren’t going your way, it can be an enlightening exercise to stop and ask yourself what excuses you are giving. When you ask yourself questions like, “Why didn’t I go to church this week?” the explanations you give yourself can be powerful clues to your own focus, goal, and next-step attributes.</p><p>With even a little practice, you’ll be able to use this in every aspect of your life—personal, church, work, family, and otherwise. For me, it has become so natural I hardly think about it anymore.</p></section>
<section class="line-top" id="practice"><div class="band"><h2>Practice hearing it in others</h2><p id="score"></p><div id="card"></div></div></section>
<section class="tint" id="unkeyed"><div class="band"><h2>Now without an answer key</h2><p>Ten more excuses, then five pieces of advice from famous leaders and celebrities. Decide for yourself, and write what you might say. Your notes stay in this browser.</p><div id="open"></div></div></section>
<section class="ink" id="build"><div class="band split"><div><h2>Build one of yours</h2><p>Something didn’t happen. Whose fault was it, and what do you want credit for?</p><label for="f-want">What I wanted</label><input id="f-want" placeholder="the lesson to go well" autocomplete="off"><label for="f-act">What someone else did, or didn’t do</label><input id="f-act" placeholder="the kids won’t listen" autocomplete="off"><label for="f-good">The good thing I did: “even though I…”</label><input id="f-good" placeholder="worked so hard preparing" autocomplete="off"></div><div><p class="quote" id="said" aria-live="polite"></p><p class="go"><button class="btn line" type="button" id="shuffle">Say it in another order</button></p><p>The order changes, but the <mark class="g">good thing you did</mark> is almost always in there. That’s the part to listen to.</p></div></div></section>
<section class="band"><h2>Which attribute does the good part sound like?</h2><div id="mine"></div><div id="mineout" aria-live="polite"></div></section>`,
});

// ---- The story ----
const st = json('story').story, tone = [null, 'diligence', 'faith', 'faith', 'virtue', 'obedience', 'patience', 'hope', 'hope', 'humility', 'humility', 'humility', 'charity', 'charity', 'diligence', null, null];
const acts = []; st.forEach((p, i) => { const l = acts.at(-1); l && l.t === tone[i] ? l.p.push(p) : acts.push({ t: tone[i], p: [p] }); });
page('story.html', {
  title: 'The story – Colors of Christ', cls: 'story', desc: 'A missionary’s journey through the Christlike attributes, from diligence to charity and around again.',
  body: `<section class="band"><h1>The good missionary</h1><p class="lead">${esc(st[0])}</p></section>
${acts.slice(1).map(c => { const x = c.t && by[c.t]; return `<section class="act" style="${x ? `--c:${x.color};--on:${x.on}` : '--c:#1c1430;--on:#fff'}"><h2>${x ? `<a href="attributes/${x.id}.html">${x.name}</a>` : 'And around again'}</h2><div>${c.p.map(p => `<p>${text(p)}</p>`).join('')}</div></section>`; }).join('\n')}
<section class="band"><h2>Does it sound familiar?</h2><p>Whether from your own experience in a mission or life, or from hearing the stories of others, the character progression in that story feels natural to most people.</p><p class="go"><a class="btn" href="explore.html">See the pattern behind it</a> <a class="btn line" href="assessment.html">Find your place in it</a></p></section>`,
});

// ---- About ----
const after = json('story').after;
page('about.html', {
  title: 'About – Colors of Christ', desc: 'Where Colors of Christ came from, what it is and isn’t, and its references.',
  body: `<div class="band read"><nav class="toc" aria-label="On this page"><a href="#what">What this is</a><a href="#origin">Where it began</a><a href="#refs">References</a></nav><article><h1>About this study</h1>
<section id="what"><p class="lead">I’m Paul Bills, and Colors of Christ is my primer on the Christlike attributes. It’s based on chapter 6 of Preach My Gospel, and I’ve developed it over several years.</p><p>It represents my own understanding. It is not an official publication of The Church of Jesus Christ of Latter-day Saints.</p>${after.slice(1).map(p => `<p>${text(p)}</p>`).join('')}</section>
<section id="origin"><h2>Where it began</h2><p>This very study all began with a very specific, targeted question. On my mission, I asked sincerely: “Why don’t people listen to us?” An obvious question that every missionary asks, but I really wrestled for an answer.</p>
<div class="chips">${[['hope', '“I don’t have time”', 'A better future where they were free to make their own choices'], ['faith', '“I already have a religion”', 'Miracles in their own time'], ['charity', '“I’m not that kind of person”', 'The true love of Christ, which can change hearts']].map(([i, q, w]) => `<a class="chip" href="attributes/${i}.html" style="--c:${by[i].color};--on:${by[i].on}"><span>${q}</span><b>${by[i].name}</b><em>${w}</em></a>`).join('')}</div>
<p>Those answers led to a closer look at the Christlike attributes, and the color wheel and map followed over the course of the whole second year of my mission.</p></section>
<section id="refs"><h2>References</h2><ul class="refs">${read('content/references.txt', 'utf8').trim().split('\n').map(r => `<li>${talk(r) ?? esc(r)}</li>`).join('')}</ul></section></article></div>`,
});
console.log('Built', 9 + list.length - 1, 'pages into docs/');
