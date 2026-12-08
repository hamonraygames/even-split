const Menu = (() => {
  const COLOURS = { blue: '#3F86F5', red: '#F0524F', yellow: '#F7D51D', brown: '#5E5120' };
  const thumbs = new Map();
  const chapters = LEVELS.map((lv, i) => i).filter((i) => LEVELS[i].chapter);
  const chapterStars = (s) => LEVELS.slice(s, s + 10).reduce((t, _, j) => t + starsOf(s + j), 0);

  function thumb(lv) {
    const id = `${THEME.id} ${lv.id}`;
    if (thumbs.has(id)) return thumbs.get(id);
    const c = document.createElement('canvas'), g = c.getContext('2d');
    const W = 76, H = 60, dpr = 2, u = Math.min(W / lv.cols, H / lv.rows);
    c.width = W * dpr; c.height = H * dpr;
    g.scale(dpr, dpr);
    const ox = (W - lv.cols * u) / 2, oy = (H - lv.rows * u) / 2;
    const at = (x, y) => [ox + (x + 0.5) * u, oy + (y + 0.5) * u];
    g.fillStyle = THEME.bg; g.fillRect(0, 0, W, H);
    if (THEME.secret) Art.ground(g, THEME, W, H, u, ox, oy, lv.cols, lv.rows);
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
    for (const [x, y, n, d, col] of lv.houses) {
      const [cx, cy] = at(x, y);
      g.fillStyle = COLOURS[col] || COLOURS.blue;
      g.beginPath(); g.roundRect(cx - u * 0.4, cy - u * 0.4, u * 0.8, u * 0.8, u * 0.2); g.fill();
    }
    thumbs.set(id, c);
    return c;
  }

  const starRow = (n) => [1, 2, 3].map((k) => `<svg viewBox="0 0 24 24" class="${k <= n ? 'on' : 'off'}">${STAR}</svg>`).join('');

  function levelRow(i, current) {
    const lv = LEVELS[i], n = starsOf(i), best = Score.best(lv.id);
    const b = document.createElement('button');
    b.className = `lvl ${n ? 'done' : ''} ${i === current ? 'current' : ''}`;
    const state = n ? `${t('solved')}${best ? ` · ${bigNumber(best)}` : ''}` : i === current ? `${t('current')} · ${t('ready')}` : t('ready');
    b.innerHTML = `<span class="thumb"></span><span class="info"><b>${i + 1}. ${levelText(lv, 'name')}</b><small>${state}</small>${n ? `<em>${starRow(n)}</em>` : ''}</span>${lv.gem && Shop.hasGem(i) ? '<span class="gem">◆</span>' : ''}<span class="chev">›</span>`;
    b.querySelector('.thumb').appendChild(thumb(lv));
    b.onclick = () => { close(); el('more').style.display = 'none'; el('card').style.display = 'none'; load(i); };
    return b;
  }

  function chapterBlock(s, current) {
    const lv = LEVELS[s], n = chapterStars(s), lock = locked(s);
    const sec = document.createElement('section');
    sec.innerHTML = `<header><h3>${t('chapter', { n: chapters.indexOf(s) + 1, name: chapterTitle(lv) })}</h3><span>${n}/30 ★</span></header><p class="blurb">${chapterBlurb(lv)}</p><div class="bar"><i style="width:${n / 30 * 100}%"></i></div>`;
    if (!lock) { for (let i = s; i < s + 10; i++) sec.appendChild(levelRow(i, current)); return sec; }
    sec.insertAdjacentHTML('beforeend', `<p class="need">${t('locked', { n: needed(s) - earnedBefore(s), name: chapterTitle(LEVELS[prevStart(s)]) })}</p><div class="strip"></div>`);
    for (let i = s; i < s + 10; i++) {
      const t = document.createElement('span');
      t.className = 'thumb';
      t.appendChild(thumb(LEVELS[i]));
      sec.lastChild.appendChild(t);
    }
    return sec;
  }

  const firstOpen = () => Math.max(LEVELS.findIndex((_, i) => !starsOf(i) && !locked(i)), 0);
  function totals() {
    const total = LEVELS.reduce((t, _, i) => t + starsOf(i), 0);
    return `<div class="totals"><span>${t('starsOf', { a: `<b>${total}</b>`, b: LEVELS.length * 3 })}</span><span><b>${bigNumber(Score.total())}</b> ${t('score')}</span></div>`;
  }

  function refreshMore() {
    const note = (id, html) => { el(id).querySelector('small').innerHTML = html; };
    el('moreTotals').innerHTML = totals();
    note('openDailyRow', Daily.note());
    note('levels', t('continueLevel', { n: firstOpen() + 1 }));
    note('openShop', `<span>★ ${Shop.balance()}</span>${Rewards.summary()}`);
    note('openSettings', `${t('sound', { state: t(Sound.on ? 'on' : 'off') })} · ${LANGS[lang]}`);
  }
  function openMore() {
    refreshMore();
    el('more').style.display = 'flex';
  }

  function open() {
    const current = firstOpen();
    el('menuBody').innerHTML = `<div class="hero"><h2>${t('chooseRoute')}</h2>${totals()}<button id="menuRewards" aria-label="${t('shop')}">${Rewards.summary()}</button><button id="menuContinue">${t('continueLevel', { n: current + 1 })}</button></div>`;
    el('menuRewards').onclick = () => Shop.open();
    el('menuContinue').onclick = () => { close(); el('more').style.display = 'none'; el('card').style.display = 'none'; if (current !== levelIndex) load(current); };
    chapters.forEach((s) => el('menuBody').appendChild(chapterBlock(s, current)));
    el('menu').style.display = 'flex';
    el('menuBody').querySelector('.current')?.scrollIntoView({ block: 'nearest' });
  }

  const close = () => { el('menu').style.display = 'none'; };
  addEventListener('DOMContentLoaded', () => { el('menuBack').onclick = close; });
  // Prices, sound and language may have changed on the page just closed.
  document.addEventListener('click', (e) => { if (e.target.closest('.pageBack')) refreshMore(); });
  return { open, openMore, refreshMore, thumb };
})();
