// Three puzzles a day, picked by the player's own date, so no server is needed.
const Daily = (() => {
  const TIERS = Object.keys(DAILY);
  const today = (d = new Date()) => Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5);
  const saved = () => store.get('daily', {}); // { day: { tier: stars } }

  function puzzle(tier, day = today()) {
    const pool = DAILY[tier];
    return {
      ...pool[day % pool.length], daily: tier, day, why: '',
      get name() { return `${t('daily')} · ${t(`daily_${tier}`)}`; },
      get hint() { return t('dailyHint'); },
    };
  }

  function record(lv, stars) {
    const all = saved();
    all[lv.day] = { ...all[lv.day], [lv.daily]: Math.max(all[lv.day]?.[lv.daily] || 0, stars) };
    store.set('daily', all);
  }

  const stars = () => Object.values(saved()).flatMap(Object.values).reduce((sum, n) => sum + n, 0);

  // Today not played yet does not break the streak.
  function streak() {
    const all = saved();
    let day = all[today()] ? today() : today() - 1, n = 0;
    while (all[day--]) n++;
    return n;
  }

  function play(tier) {
    for (const id of ['daily', 'more', 'menu', 'card']) el(id).style.display = 'none';
    load(puzzle(tier));
  }

  function row(tier) {
    const n = saved()[today()]?.[tier] || 0;
    const b = document.createElement('button');
    b.className = 'moreRow';
    b.innerHTML = `<span class="thumb"></span><span class="info"><b>${t(`daily_${tier}`)}</b><small>${n ? `${t('solved')} · <bdi dir="ltr">${'★'.repeat(n)}${'☆'.repeat(3 - n)}</bdi>` : t('ready')}</small></span><span class="chev">›</span>`;
    b.querySelector('.thumb').appendChild(Menu.thumb(puzzle(tier)));
    b.onclick = () => play(tier);
    return b;
  }

  function open() {
    el('dailyList').innerHTML = `<p class="streak">🔥 ${t('dailyStreak', { n: streak() })}</p><p>${t('dailyNote')}</p>`;
    el('dailyList').append(...TIERS.map(row));
    el('daily').style.display = 'flex';
  }

  const note = () => `<span>🔥 ${streak()}</span><span><bdi dir="ltr">${Object.keys(saved()[today()] || {}).length}/${TIERS.length}</bdi></span>`;

  return { puzzle, record, stars, streak, open, note };
})();
