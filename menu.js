const Menu = (() => {
  const COLOURS = { blue: '#3F86F5', red: '#F0524F', yellow: '#F7D51D', brown: '#5E5120' };
  const thumbs = new Map();
  const chapters = LEVELS.map((lv, i) => i).filter((i) => LEVELS[i].chapter);
  const chapterStars = (s) => LEVELS.slice(s, s + 10).reduce((t, _, j) => t + starsOf(s + j), 0);

  function thumb(i) {
    const id = `${THEME.id} ${i}`;
    if (thumbs.has(id)) return thumbs.get(id);
    const lv = LEVELS[i], c = document.createElement('canvas'), g = c.getContext('2d');
    const u = Math.min(72 / lv.cols, 56 / lv.rows), dpr = 2;
    c.width = lv.cols * u * dpr; c.height = lv.rows * u * dpr;
    c.style.width = `${lv.cols * u}px`; c.style.height = `${lv.rows * u}px`;
    g.scale(dpr, dpr);
    const at = (x, y) => [(x + 0.5) * u, (y + 0.5) * u];
    g.fillStyle = THEME.bg; g.fillRect(0, 0, lv.cols * u, lv.rows * u);
    for (const [x, y] of lv.rocks) Art.rock(g, THEME, ...at(x, y), u, x, y);
    g.strokeStyle = THEME.pipeEdge; g.lineWidth = u * 0.22; g.lineCap = 'round';
    for (const s of lv.built || []) {
      const p = s.split(' ').map((k) => at(...k.split(',').map(Number)));
      g.beginPath(); p.forEach(([x, y], j) => (j ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke();
    }
    for (const [x, y, n, d, col] of lv.springs || [[...lv.gate, 1, 1]]) {
      g.fillStyle = COLOURS[col] || COLOURS.blue;
      g.beginPath(); g.arc(...at(x, y), u * 0.36, 0, 7); g.fill();
    }
    const label = u >= 14;
    g.font = `800 ${Math.max(u * 0.4, 7)}px system-ui`; g.textAlign = 'center'; g.textBaseline = 'middle';
    for (const [x, y, n, d, col] of lv.houses) {
      const [cx, cy] = at(x, y);
      g.fillStyle = label ? '#fff' : COLOURS[col] || COLOURS.blue; g.strokeStyle = COLOURS[col] || COLOURS.blue; g.lineWidth = 2;
      g.beginPath(); g.roundRect(cx - u * 0.42, cy - u * 0.38, u * 0.84, u * 0.76, 3); g.fill(); g.stroke();
      if (label) { g.fillStyle = '#24324A'; g.fillText(d === 1 ? `${n}` : `${n}/${d}`, cx, cy + 0.5); }
    }
    thumbs.set(id, c);
    return c;
  }

  const starRow = (n) => [1, 2, 3].map((k) => `<svg viewBox="0 0 24 24" class="${k <= n ? 'on' : 'off'}">${STAR}</svg>`).join('');

  function levelRow(i, current) {
    const lv = LEVELS[i], n = starsOf(i), best = Score.best(lv.id);
    const b = document.createElement('button');
    b.className = `lvl ${n ? 'done' : ''} ${i === current ? 'current' : ''}`;
    const state = n ? `SOLVED${best ? ` · ${best.toLocaleString()}` : ''}` : i === current ? 'CURRENT · Ready to play' : 'Ready to play';
    b.innerHTML = `<span class="thumb"></span><span class="info"><b>${i + 1}. ${lv.name}</b><small>${state}</small>${n ? `<em>${starRow(n)}</em>` : ''}</span>${lv.gem && Shop.hasGem(i) ? '<span class="gem">◆</span>' : ''}<span class="chev">›</span>`;
    b.querySelector('.thumb').appendChild(thumb(i));
    b.onclick = () => { close(); el('more').style.display = 'none'; el('card').style.display = 'none'; load(i); };
    return b;
  }

  function chapterBlock(s, current) {
    const lv = LEVELS[s], n = chapterStars(s), lock = locked(s);
    const sec = document.createElement('section');
    sec.innerHTML = `<header><h3>Chapter ${chapters.indexOf(s) + 1} · ${lv.chapter}</h3><span>${n}/30 ★</span></header><p class="blurb">${lv.blurb || ''}</p><div class="bar"><i style="width:${n / 30 * 100}%"></i></div>`;
    if (!lock) { for (let i = s; i < s + 10; i++) sec.appendChild(levelRow(i, current)); return sec; }
    sec.insertAdjacentHTML('beforeend', `<p class="need">🔒 Locked · ${needed(s) - earnedBefore(s)} more ★ needed in ${LEVELS[prevStart(s)].chapter}</p><div class="strip"></div>`);
    for (let i = s; i < s + 10; i++) {
      const t = document.createElement('span');
      t.className = 'thumb';
      t.appendChild(thumb(i));
      sec.lastChild.appendChild(t);
    }
    return sec;
  }

  function open() {
    const current = Math.max(LEVELS.findIndex((_, i) => !starsOf(i) && !locked(i)), 0);
    const total = LEVELS.reduce((t, _, i) => t + starsOf(i), 0);
    el('menuBody').innerHTML = `<div class="hero"><h2>Choose your route</h2><div class="totals"><span><b>${total}</b> of ${LEVELS.length * 3} ★</span><span><b>${Score.total().toLocaleString()}</b> score</span></div><button id="menuContinue">Continue · Level ${current + 1}</button></div>`;
    el('menuContinue').onclick = () => { close(); el('more').style.display = 'none'; el('card').style.display = 'none'; if (current !== levelIndex) load(current); };
    chapters.forEach((s) => el('menuBody').appendChild(chapterBlock(s, current)));
    el('menu').style.display = 'flex';
    el('menuBody').querySelector('.current')?.scrollIntoView({ block: 'nearest' });
  }

  const close = () => { el('menu').style.display = 'none'; };
  addEventListener('DOMContentLoaded', () => { el('menuBack').onclick = close; });
  return { open };
})();
