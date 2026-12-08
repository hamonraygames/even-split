const Shop = (() => {
  let state = { owned: ['simple'], equipped: 'simple', spent: 0, piece: false };
  let saved;
  try { saved = localStorage.getItem('even-split-shop'); } catch {}
  try { state = { ...state, ...JSON.parse(saved) }; } catch {}
  // Old saves already own Meadow; just add Simple.
  if (saved && !state.owned.includes('simple')) state.owned.push('simple');
  const save = () => { try { localStorage.setItem('even-split-shop', JSON.stringify(state)); } catch {} };

  // Stars from replaced levels stay spendable.
  const retired = () => [...new Set([...OLD_IDS, ...PREV_IDS])].filter((id) => !LEVELS.some((lv) => lv.id === id)).reduce((t, id) => t + starsById(id), 0);
  const earned = () => LEVELS.reduce((t, _, i) => t + starsOf(i), 0) + retired() + Rewards.bonusStars() + Daily.stars();
  const balance = () => earned() - state.spent;
  const hasGem = (i) => { try { return !!localStorage.getItem(`even-split-gem-${LEVELS[i].id}`); } catch { return false; } };
  const owns = (t) => state.owned.includes(t.id);
  const own = (id) => { if (!state.owned.includes(id)) { state.owned.push(id); save(); } };

  function equip(id) {
    Object.assign(THEME, THEMES.find((t) => t.id === id) || THEMES[0]);
    // Persian and Arabic take Vazirmatn's own spaces; the Latin fonts' are too wide, above all the mono one.
    if (direction() === 'rtl') THEME.font = 'Vazirmatn, Nunito, sans-serif';
    document.documentElement.dataset.theme = THEME.id;
    document.documentElement.style.setProperty('--bg', THEME.bg);
    document.documentElement.style.setProperty('--text', THEME.text);
    document.documentElement.style.setProperty('--shade', THEME.shade);
    document.documentElement.style.setProperty('--font', THEME.font);
  }

  function use(id) {
    state.equipped = id;
    save();
    equip(id);
  }

  function spend(n) {
    if (balance() < n) return false;
    state.spent += n;
    save();
    return true;
  }

  function row(label, btn, onClick, disabled) {
    const r = document.createElement('div');
    r.className = 'shopRow';
    r.innerHTML = `<span>${label}</span><button${disabled ? ' disabled' : ''}>${btn}</button>`;
    r.querySelector('button').onclick = () => { onClick(); render(); };
    return r;
  }

  // A tiny board drawn with the game's own art: a spring forking to two houses, past a rock.
  const PREVIEW = { cols: 5, rows: 2, rock: [0, 1], spring: [0, 0], houses: [[4, 0], [4, 1]],
    pipes: [[0, 0, 1, 0, 1], [1, 0, 2, 0, 1], [2, 0, 3, 0, 0.5], [3, 0, 3.65, 0, 0.5], [2, 0, 2, 1, 0.5], [2, 1, 3, 1, 0.5], [3, 1, 3.65, 1, 0.5]] };
  function preview(t) {
    const cell = 56, w = 296, h = 136, dpr = window.devicePixelRatio || 1;
    const ox = (w - PREVIEW.cols * cell) / 2, oy = (h - PREVIEW.rows * cell) / 2 + 4;
    const px = (x) => ox + (x + 0.5) * cell, py = (y) => oy + (y + 0.5) * cell;
    const c = document.createElement('canvas'), g = c.getContext('2d');
    c.width = w * dpr; c.height = h * dpr;
    g.scale(dpr, dpr);
    g.fillStyle = t.bg; g.fillRect(0, 0, w, h);
    Art.ground(g, t, w, h, cell, ox, oy, PREVIEW.cols, PREVIEW.rows);
    Art.rock(g, t, px(PREVIEW.rock[0]), py(PREVIEW.rock[1]), cell, ...PREVIEW.rock);
    const pipes = (width, colour) => {
      for (const [x1, y1, x2, y2, flow] of PREVIEW.pipes) {
        g.lineCap = x2 % 1 ? 'butt' : t.cap;
        g.strokeStyle = colour; g.lineWidth = cell * (width || 0.07 + 0.24 * flow);
        g.beginPath(); g.moveTo(px(x1), py(y1)); g.lineTo(px(x2), py(y2)); g.stroke();
      }
    };
    pipes(0.6, t.bed); pipes(0.46, t.pipeEdge); pipes(0.38, t.pipe);
    for (const [x1, y1, x2, y2] of PREVIEW.pipes) Art.pipe(g, t, px(x1), py(y1), px(x2), py(y2), cell, false);
    pipes(0, WATER.blue);
    g.textAlign = 'center'; g.textBaseline = 'middle';
    const text = (label, x, y, size, colour) => { g.font = `800 ${cell * size}px ${t.font}`; g.fillStyle = colour; g.fillText(label, x, y); };
    const [sx, sy] = PREVIEW.spring;
    Art.spring(g, t, px(sx), py(sy), cell, WATER.blue, EDGE.blue);
    text('1', px(sx), py(sy) + 1, 0.3, '#fff');
    for (const [x, y] of PREVIEW.houses) {
      Art.house(g, t, px(x), py(y), cell * 0.36, 'house', [WATER.blue], EDGE.blue);
      text('1/2', px(x), py(y) + cell * 0.065, 0.26, t.houseInk);
    }
    return c;
  }

  const LOCK = '<svg class="lock" viewBox="0 0 24 24"><path d="M8 11V8a4 4 0 0 1 8 0v3" fill="none" stroke="#24324A" stroke-width="2.5"/><rect x="5.5" y="10.5" width="13" height="9.5" rx="2.5" fill="#24324A"/></svg>';
  function themeRow(th) {
    const label = (note) => `<b>${t('theme_' + th.id)}${owns(th) ? '' : LOCK}<small>${note}</small></b>`;
    if (state.equipped === th.id) return row(label(t('inUse')), t('isOn'), () => {}, true);
    if (owns(th)) return row(label(t('yours')), t('use'), () => use(th.id));
    const goal = Rewards.goalOf(th.id);
    if (goal) return row(label(goal.note), goal.progress, () => {}, true);
    const short = th.price - balance();
    return row(label(short > 0 ? t('starsNeeded', { n: short }) : t('readyToBuy')), `★ ${th.price}`, () => { if (spend(th.price)) own(th.id); }, short > 0);
  }

  const hidden = (th) => th.secret && !state.piece && !owns(th);

  function staticPreview() {
    const w = 296, h = 136, size = 17, dpr = window.devicePixelRatio || 1;
    const c = document.createElement('canvas'), g = c.getContext('2d');
    c.width = w * dpr; c.height = h * dpr;
    g.scale(dpr, dpr);
    g.fillStyle = '#050B08'; g.fillRect(0, 0, w, h);
    g.font = '700 14px "JetBrains Mono", monospace'; g.textAlign = 'center'; g.textBaseline = 'middle';
    const bits = Secret.code();
    for (let y = 0; y < 8; y++) for (let x = 0; x < 17; x++) {
      const bit = y === 4 && bits[x - 6];
      g.fillStyle = bit ? '#39FF9C' : `rgba(57,255,156,${0.08 + Math.random() * 0.2})`;
      g.fillText(bit || '01#/<>$%'[Math.floor(Math.random() * 8)], (x + 0.7) * size, (y + 0.5) * size);
    }
    return c;
  }

  function secretCard() {
    const c = document.createElement('div');
    c.className = 'themeCard secret';
    c.append(staticPreview(), row(`<b>???${LOCK}<small>${t('secretTeaser')}</small></b>`, '???', () => {}, true));
    return c;
  }

  function themeCard(t) {
    const c = document.createElement('div');
    c.id = `theme-${t.id}`;
    c.className = `themeCard${state.equipped === t.id ? ' on' : ''}`;
    c.append(preview(t), themeRow(t));
    return c;
  }

  function render() {
    document.getElementById('shopBalance').textContent = t('balance', { stars: balance() });
    const list = document.getElementById('shopList');
    const scrolled = list.scrollTop;
    list.querySelectorAll('.themeCard').forEach((c) => c.remove());
    for (const t of THEMES.filter((th) => !th.christmas || CHRISTMAS || owns(th))) list.appendChild(hidden(t) ? secretCard() : themeCard(t));
    list.scrollTop = scrolled;
  }

  function open(theme) {
    document.getElementById('shopKinds').innerHTML = Rewards.rows();
    render();
    document.getElementById('shop').style.display = 'flex';
    document.getElementById('shopList').scrollTop = 0;
    if (theme) document.getElementById(`theme-${theme}`).scrollIntoView({ block: 'center' });
  }

  equip(state.equipped);
  document.fonts.load('800 16px Nunito');
  document.fonts.load('800 16px Vazirmatn', 'آ');
  document.fonts.load('800 16px "JetBrains Mono"');
  return { open, balance, own, use, preview, LOCK, refreshFont: () => equip(state.equipped), hasGem, hasPiece: () => state.piece, findPiece: () => { state.piece = true; save(); } };
})();
