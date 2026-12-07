const FINDS = ['triples', 'tilts', 'bridges', 'tunnels', 'thin', 'filters', 'painters', 'separators', 'pumps', 'mills', 'weirs', 'rain'].filter((f) => LEVELS.some((lv) => uses(lv, f)));
function uses(lv, f) { return f === 'triples' ? lv.triples > 0 : lv[f]?.length > 0; }
const found = (f) => LEVELS.some((lv, i) => uses(lv, f) && starsOf(i));

// Counted from the save itself, so levels solved before rewards existed count too.
function savedCount(prefix, value) {
  try { return Object.keys(localStorage).filter((k) => k.startsWith(`even-split-${prefix}`) && localStorage.getItem(k) === value).length; } catch { return 0; }
}

// One row per collectible. A prize is a theme or stars to spend. A frequent kind does not get a screen every time.
// items: the things to find by name, got(): those found so far. A christmas kind can only be earned in the season.
const KINDS = [
  { id: 'gift', colour: '#E23B4A', count: () => savedCount('gift-', '1'), prizes: [{ at: 3, theme: 'christmas' }, { at: 8, stars: 15 }], frequent: true, christmas: true },
  { id: 'egg', colour: '#3DA35D', count: () => Christmas.gotEggs().length, prizes: [{ at: EGGS.length, stars: 10 }], items: EGGS, got: () => Christmas.gotEggs(), name: (e) => t(`egg_${e}`), clue: (e) => t(`clue_${e}`), christmas: true },
  { id: 'gem', colour: '#FFC233', count: () => savedCount('gem-', '1'), prizes: [{ at: 2, theme: 'meadow' }, { at: 5, theme: 'gold' }] },
  { id: 'find', colour: '#1FB5A6', count: () => FINDS.filter(found).length, prizes: [{ at: 4, stars: 10 }, { at: 8, stars: 20 }, { at: FINDS.length, theme: 'blueprint' }], items: FINDS, got: () => FINDS.filter(found), name: (f) => t(`stat_${f}`), clue: () => '?' },
  { id: 'crown', colour: '#A565E0', count: () => savedCount('stars-', '3'), prizes: [{ at: 5, stars: 10 }, { at: 15, theme: 'winter' }, { at: 40, stars: 30 }], frequent: true },
];

const REWARD_ICONS = {
  gift: '<path d="M4 10.500H20V21.500H4Z" fill="#E23B4A" stroke="#7A1420" stroke-width="1.600"/><path d="M2.500 7H21.500V11H2.500Z" fill="#F4606C" stroke="#7A1420" stroke-width="1.600"/><path d="M12 7V21" stroke="#FFD45C" stroke-width="3.500"/><path d="M12 7C7 7 5 2.500 8 2C10.500 1.700 12 7 12 7C12 7 13.500 1.700 16 2C19 2.500 17 7 12 7Z" fill="#FFE08A" stroke="#C48A12" stroke-width="1.500"/>',
  egg: '<circle cx="12" cy="14" r="8" fill="#3DA35D" stroke="#1C5C33" stroke-width="1.700"/><path d="M4.500 12L8 15L12 12L16 15L19.500 12" fill="none" stroke="#FFE08A" stroke-width="2"/><path d="M9.500 3.500H14.500V6.500H9.500Z" fill="#FFC233" stroke="#B9871A" stroke-width="1.400"/><circle cx="8.500" cy="9.700" r="1.200" fill="#fff"/>',
  duck: '<path d="M3 12L7 14.500H11C11 12 9.500 11 9.500 8.500A4 4 0 0 1 17.500 8.500C17.500 11 20 12 20 15.500C20 19.500 16.500 21 12 21C6 21 3 18 3 12Z" fill="#FFD93B" stroke="#8F6A00" stroke-width="1.500"/><path d="M17.500 7.800L22 9L17.500 10.800Z" fill="#FF8A2A" stroke="#8F6A00" stroke-width="1.200"/><circle cx="14.500" cy="8.500" r="1" fill="#24324A"/><path d="M10 5.500L9.500 1.500L17 5Z" fill="#E23B4A" stroke="#7A1420" stroke-width="1.200"/><path d="M10 5.700H17" stroke="#fff" stroke-width="2"/>',
  carol: '<path d="M5 17.500C7 15.500 6 4.500 12 4.500S17 15.500 19 17.500Z" fill="#FFC233" stroke="#B9871A" stroke-width="1.700"/><circle cx="12" cy="19.500" r="2.200" fill="#E0900C" stroke="#B9871A" stroke-width="1.200"/><path d="M9 4.500Q12 7 15 4.500Q15.500 1.500 12 3Q8.500 1.500 9 4.500Z" fill="#E23B4A" stroke="#7A1420" stroke-width="1.100"/>',
  snow: '<path d="M12 2V22M3.300 7L20.700 17M20.700 7L3.300 17M9.500 3.500L12 6L14.500 3.500M9.500 20.500L12 18L14.500 20.500M3.500 10.500L6.800 9L6.500 5.500M20.500 13.500L17.200 15L17.500 18.500M20.500 10.500L17.200 9L17.500 5.500M3.500 13.500L6.800 15L6.500 18.500" fill="none" stroke="#4C9BE0" stroke-width="2"/>',
  gem: '<path d="M12 2.500L20 12L12 21.500L4 12Z" fill="#FFC233" stroke="#B9871A" stroke-width="1.800"/><path d="M12 2.500L9 12L12 21.500L4 12Z" fill="#FFE08A"/><path d="M12 2.500L15 12L12 21.500M4 12H20M12 2.500L9 12L12 21.500" fill="none" stroke="#B9871A" stroke-width=".9"/>',
  crown: '<path d="M4 18L2.500 7L8 11.500L12 4L16 11.500L21.500 7L20 18Z" fill="#B77BF0" stroke="#6B35A8" stroke-width="1.800"/><path d="M4 18H20V21H4Z" fill="#FFC233" stroke="#6B35A8" stroke-width="1.800"/><circle cx="12" cy="14.500" r="1.700" fill="#FFE08A"/>',
  find: '<path d="M15.500 15.500L21 21" stroke="#0E6B62" stroke-width="4.500"/><circle cx="10" cy="10" r="7" fill="#D6F7F2" stroke="#1FB5A6" stroke-width="3"/><path d="M6.500 9.500A4 4 0 0 1 9.500 6.500" fill="none" stroke="#fff" stroke-width="1.800"/>',
  tilts: '<rect x="3" y="3" width="18" height="18" rx="4" fill="#FF9A3D" stroke="#B4601A" stroke-width="1.800"/><path d="M6 12H17M13.500 8.500L17 12L13.500 15.500" fill="none" stroke="#24324A" stroke-width="2.400"/>',
  bridges: '<path d="M1.500 12H22.500" stroke="#3F86F5" stroke-width="5"/><rect x="7" y="2" width="10" height="20" rx="2" fill="#8592AA" stroke="#2F394E" stroke-width="1.800"/><path d="M7 7H17M7 12H17M7 17H17" stroke="#2F394E" stroke-width="1.200"/>',
  tunnels: '<path d="M3.500 19V11.500A8.500 8.500 0 0 1 20.500 11.500V19Z" fill="#4C5870" stroke="#2F394E" stroke-width="1.500"/><path d="M7.500 19V12.500A4.500 4.500 0 0 1 16.500 12.500V19Z" fill="#3F86F5" stroke="#1B2233" stroke-width="1.300"/><path d="M2.500 20H21.500" stroke="#8592AA" stroke-width="3"/>',
  thin: '<path d="M2 12H22" stroke="#3F86F5" stroke-width="3.500"/><rect x="5" y="7" width="14" height="10" rx="2" fill="#FFC233" stroke="#B9871A" stroke-width="1.800"/><path d="M8 12H16M10 10L8 12L10 14M14 10L16 12L14 14" fill="none" stroke="#24324A" stroke-width="1.700"/>',
  filters: '<circle cx="12" cy="12" r="9.500" fill="#F0524F" stroke="#A92B28" stroke-width="1.800"/><path d="M12 5.500C15.500 10 16.500 11.500 16.500 13.500A4.500 4.500 0 0 1 7.500 13.500C7.500 11.500 8.500 10 12 5.500Z" fill="#fff"/>',
  painters: '<path d="M6 9A6 6 0 0 1 18 9" fill="none" stroke="#A92B28" stroke-width="1.800"/><path d="M3.500 8.500H20.500L18 21.500H6Z" fill="#F0524F" stroke="#A92B28" stroke-width="1.800"/><path d="M5 11H19" stroke="#fff" stroke-width="2"/><circle cx="14.500" cy="12" r="2" fill="#fff"/>',
  separators: '<rect x="4.500" y="4.500" width="15" height="15" rx="3" fill="#fff" stroke="#4C5870" stroke-width="1.800"/><path d="M15 8.500L21.500 12L15 15.500Z" fill="#F0524F" stroke="#A92B28" stroke-width="1.200"/><path d="M8.500 15L12 21.500L15.500 15Z" fill="#3F86F5" stroke="#245DB5" stroke-width="1.200"/>',
  pumps: '<circle cx="12" cy="12" r="9.500" fill="#4CC26E" stroke="#2F9450" stroke-width="1.800"/><path d="M7 7L12 12M17 7L12 12M12 18.500V12" stroke="#DDF7E4" stroke-width="3.500"/><circle cx="12" cy="12" r="2.500" fill="#2F9450"/>',
  mills: '<path d="M12 2.500V21.500M2.500 12H21.500M5.300 5.300L18.700 18.700M18.700 5.300L5.300 18.700" stroke="#6E4A22" stroke-width="3.600"/><circle cx="12" cy="12" r="7.500" fill="#A0703A" stroke="#6E4A22" stroke-width="1.600"/><circle cx="12" cy="12" r="3.500" fill="#3F86F5" stroke="#245DB5" stroke-width="1.500"/>',
  weirs: '<rect x="4" y="4" width="16" height="16" rx="3" fill="#A9B4C2" stroke="#4C5870" stroke-width="1.800"/><path d="M15 8L22 12L15 16Z" fill="#3F86F5" stroke="#4C5870" stroke-width="1.200"/><path d="M8 15L12 22L16 15Z" fill="#fff" stroke="#4C5870" stroke-width="1.200"/>',
  rain: '<path d="M7 14.500A4.500 4.500 0 1 1 7.500 5.600A5.500 5.500 0 0 1 17.500 7A4 4 0 0 1 17.500 14.500Z" fill="#EAF1FB" stroke="#6F86A8" stroke-width="1.800"/><path d="M8 17.500L7 21M12.500 17.500L11.500 21M17 17.500L16 21" stroke="#3F86F5" stroke-width="2"/>',
};

const Rewards = (() => {
  const icon = (id) => `<svg class="rewardIcon" viewBox="0 0 24 24">${id === 'triples' ? ICONS.triple : REWARD_ICONS[id]}</svg>`;
  const tally = (a, b) => `<bdi dir="ltr">${a}/${b}</bdi>`;
  const nextPrize = (kind, n) => kind.prizes.find((p) => p.at > n);
  const prizeName = (p) => (p.theme ? t('themePrize', { name: t(`theme_${p.theme}`) }) : t('starPrize', { n: p.stars }));
  const toGo = (kind, at) => t('collect', { n: at - kind.count(), icon: icon(kind.id) });
  const live = () => KINDS.filter((k) => CHRISTMAS || !k.christmas);
  const reached = () => KINDS.flatMap((k) => k.prizes.filter((p) => k.count() >= p.at));
  const bonusStars = () => reached().reduce((sum, p) => sum + (p.stars || 0), 0);
  const snapshot = () => Object.fromEntries(KINDS.map((k) => [k.id, { count: k.count(), got: k.got?.() }]));
  const keepThemes = () => reached().forEach((p) => p.theme && Shop.own(p.theme));

  // How to get a theme that cannot be bought.
  function goalOf(theme) {
    const kind = KINDS.find((k) => k.prizes.some((p) => p.theme === theme));
    if (!kind) return null;
    const { at } = kind.prizes.find((p) => p.theme === theme);
    return { note: toGo(kind, at), progress: `${icon(kind.id)} ${tally(kind.count(), at)}` };
  }

  // About five screens on the way to each prize.
  function worthAScreen({ kind, from, to, prize }) {
    const start = kind.prizes[kind.prizes.indexOf(prize) - 1]?.at || 0;
    return from === 0 || (to - start) % Math.ceil((prize.at - start) / 5) === 0;
  }

  function changes(before) {
    const all = KINDS.map((kind) => {
      const { count: from, got } = before[kind.id], to = kind.count(), prize = nextPrize(kind, from);
      return { kind, from, to, prize, won: to >= prize?.at, isNew: got ? kind.got().filter((x) => !got.includes(x)) : [kind.id] };
    }).filter((c) => c.prize && c.to > c.from);
    const big = all.filter((c) => c.won || !c.kind.frequent);
    return big.length ? big : all.filter(worthAScreen).slice(0, 1);
  }

  function prizeCard(p, won) {
    const box = document.createElement('div');
    box.className = `prize${won ? ' won' : ''}`;
    if (p.theme) box.append(Shop.preview(THEMES.find((th) => th.id === p.theme)));
    else box.innerHTML = `<svg class="starPrize" viewBox="0 0 24 24">${STAR}</svg>`;
    box.insertAdjacentHTML('beforeend', `<b>${won || p.stars ? '' : Shop.LOCK}${prizeName(p)}</b>`);
    return box;
  }

  const bar = (kind, from, to, at) => `<div class="rewardBar" style="--from:${from / at};--to:${to / at};--c:${kind.colour}"><i></i></div>`;
  // Few enough to count: one slot each. Otherwise a bar.
  function progress(kind, from, to, at) {
    if (at > 5) return `${bar(kind, from, to, at)}<span>${tally(to, at)}</span>`;
    const slot = (_, i) => `<span class="slot ${i < from ? 'had' : i < to ? 'new' : ''}">${icon(kind.id)}</span>`;
    return `<div class="slots">${Array.from({ length: at }, slot).join('')}</div><span>${tally(to, at)}</span>`;
  }

  function showPage({ kind, from, to, prize, won, isNew }, done) {
    const sparks = Array.from({ length: 12 }, (_, i) => `<i class="spark" style="--a:${i * 30}deg;--d:${i % 2 ? 74 : 58}px"></i>`).join('');
    el('rewardHero').style.setProperty('--c', kind.colour);
    el('rewardHero').innerHTML = `<i class="rays"></i>${sparks}${isNew.map(icon).join('')}`;
    el('rewardTitle').textContent = t(`new_${kind.id}`, { name: kind.name && listAnd(isNew.map(kind.name)) });
    el('rewardHow').textContent = won ? t('unlocked') : from === 0 ? t(`how_${kind.id}`) : '';
    el('rewardHow').className = won ? 'won' : '';
    el('rewardProgress').innerHTML = progress(kind, from, to, prize.at);
    el('rewardGoal').innerHTML = won ? '' : toGo(kind, prize.at);
    el('rewardPrize').replaceChildren(prizeCard(prize, won));
    const close = () => { el('reward').style.display = 'none'; done(); };
    el('rewardUse').style.display = won && prize.theme ? 'block' : 'none';
    // A double tap on the screen before must not land here.
    const opened = performance.now(), ready = (act) => () => { if (performance.now() - opened > 400) act(); };
    el('rewardUse').onclick = ready(() => { Shop.use(prize.theme); close(); });
    el('rewardNext').onclick = ready(close);
    el('reward').style.display = 'flex';
    el('reward').firstChild.scrollTop = 0;
    Sound.play(won ? 'unlock' : 'collect');
  }

  // Call after a win is saved. Returns show(done): a screen for what is new since the last win, then done.
  let before;
  function afterWin() {
    Christmas.keepGift();
    const pages = changes(before), after = snapshot();
    keepThemes();
    return function show(done) {
      before = after;
      if (pages.length) showPage(pages.shift(), () => show(done));
      else done();
    };
  }

  const summary = () => live().filter((k) => k.id !== 'egg').map((k) => { const n = k.count(), p = nextPrize(k, n); return `<span>${icon(k.id)}${p ? tally(n, p.at) : n}</span>`; }).join('');

  // The top of the shop. Tap a row for how it works and what is left to find.
  function row(kind) {
    const n = kind.count(), over = kind.christmas && !CHRISTMAS, next = !over && nextPrize(kind, n), got = kind.got?.(), items = over ? got : kind.items;
    const note = next ? `${bar(kind, n, n, next.at)}<small>${Shop.LOCK}${prizeName(next)}</small>` : over ? '' : `<small class="done">✓ ${t('allPrizes')}</small>`;
    return `<details><summary>${icon(kind.id)}<div><b>${t(`kind_${kind.id}`)}</b>${note}</div><strong>${next ? tally(n, next.at) : n}</strong></summary>
      ${over ? '' : `<p>${t(`how_${kind.id}`)}</p>`}
      ${items ? `<div class="finds">${items.map((x) => `<span class="${got.includes(x) ? '' : 'off'}">${icon(x)}<small>${got.includes(x) ? kind.name(x) : kind.clue(x)}</small></span>`).join('')}</div>` : ''}</details>`;
  }
  const rows = () => KINDS.filter((k) => live().includes(k) || k.count()).map(row).join('');

  // Once, for players who earned prizes before rewards existed.
  let waiting = false;
  const welcome = () => { if (waiting) card(t('waiting'), t('waitingText'), t('shop'), () => Shop.open()); waiting = false; };

  addEventListener('DOMContentLoaded', () => {
    el('card').insertAdjacentHTML('afterend', `
      <div id="reward" class="overlay"><div class="card"><div id="rewardHero"></div><h1 id="rewardTitle"></h1><p id="rewardHow"></p><div id="rewardProgress" class="rewardProgress"></div><p id="rewardGoal"></p><div id="rewardPrize"></div><button id="rewardUse" data-t="use"></button><button id="rewardNext" data-t="next"></button></div></div>`);
    waiting = !store.get('rewards', 0) && reached().length > 0;
    store.set('rewards', 1);
    keepThemes();
    before = snapshot();
  });

  return { afterWin, welcome, rows, summary, goalOf, bonusStars };
})();
