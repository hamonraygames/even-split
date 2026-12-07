// 1 December to 6 January. Add ?season=christmas or ?season=none to the address to see either side.
const CHRISTMAS = (() => {
  const asked = typeof location === 'undefined' ? null : new URLSearchParams(location.search).get('season');
  const now = new Date();
  return asked ? asked === 'christmas' : now.getMonth() === 11 || (now.getMonth() === 0 && now.getDate() <= 6);
})();
const EGGS = ['duck', 'carol', 'snow'];

// Always on the way of a known answer, through the gem if one is, so it can be reached. Never on a cell that already has something.
function giftCell(lv, answers) {
  const at = (list) => (list || []).map(([x, y]) => `${x},${y}`);
  const busy = new Set([
    ...['houses', 'springs', 'rocks', 'bridges', 'filters', 'painters', 'separators', 'tilts', 'pumps', 'mills', 'thin', 'weirs', 'rain'].flatMap((f) => at(lv[f])),
    ...(lv.drains || []).flatMap(([hx, hy, x, y]) => [`${hx},${hy}`, `${x},${y}`]), ...(lv.tunnels || []).flatMap(([ax, ay, bx, by]) => [`${ax},${ay}`, `${bx},${by}`]),
    ...(lv.built || []).flatMap((s) => s.split(' ')), ...at([lv.gate, lv.gem].filter(Boolean)),
  ]);
  const cells = answers.map((a) => [...new Set(a.flatMap((e) => e.split('>')))]);
  const free = (cells.find((c) => c.includes(String(lv.gem))) || cells[0]).filter((k) => !busy.has(k));
  return free[free.length >> 1];
}

const Christmas = (() => {
  const saved = (k) => store.get(k, 0) === 1;
  const gift = () => (CHRISTMAS && !saved(`gift-${level.id}`) && HINT_ANSWERS[level.id] ? giftCell(level, HINT_ANSWERS[level.id]) : null);
  const keepGift = () => { const k = gift(); if (k && nodesOf(allEdges()).has(k)) store.set(`gift-${level.id}`, 1); };
  const keepEgg = (egg) => { if (CHRISTMAS) store.set(`egg-${egg}`, 1); };

  // Looked up again only when the board changes: every change makes a new flow.
  let present = {};
  function look() {
    if (present.flow === flow) return present;
    const k = gift();
    present = { flow, level, k, taken: !!k && nodesOf(allEdges()).has(k), born: present.level === level ? present.born : performance.now() };
    return present;
  }

  // Each draw function returns true while it still moves.
  const BOB_TIME = 4000;
  function drawGift(g, time) {
    const { k, taken, born } = look();
    if (!k || solved) return false;
    const [x, y] = centre(k), age = Math.max(0, time - born), bobs = !STILL && !taken && age < BOB_TIME;
    g.save();
    // Once piped it moves to the corner, off the flow labels.
    if (taken) g.translate(x + cell * 0.3, y - cell * 0.3);
    else g.translate(x, y - (bobs ? Math.abs(Math.sin(age * Math.PI / 1000)) * cell * 0.06 : 0));
    g.scale(cell * (taken ? 0.13 : 0.2), cell * (taken ? 0.13 : 0.2));
    g.lineJoin = 'round'; g.lineWidth = 0.16; g.strokeStyle = '#7A1420';
    if (taken) { g.shadowColor = '#FFE08A'; g.shadowBlur = cell * 0.3; }
    g.fillStyle = '#E23B4A'; g.beginPath(); g.rect(-0.85, -0.3, 1.7, 1.2); g.fill(); g.stroke();
    g.shadowBlur = 0;
    g.fillStyle = '#F4606C'; g.beginPath(); g.rect(-1, -0.6, 2, 0.45); g.fill(); g.stroke();
    g.fillStyle = '#FFD45C'; g.fillRect(-0.2, -0.6, 0.4, 1.5);
    g.strokeStyle = '#FFD45C'; g.lineWidth = 0.24;
    g.beginPath(); g.ellipse(-0.4, -0.85, 0.36, 0.2, 0.5, 0, 7); g.ellipse(0.4, -0.85, 0.36, 0.2, -0.5, 0, 7); g.stroke();
    g.restore();
    return bobs;
  }

  // Jingle Bells, one note for each rock you tap.
  const TUNE = [7, 7, 7, 7, 7, 7, 7, 8, 5, 6, 7];
  let note = 0, lastRing = 0, notes = [];
  function ring(k) {
    if (Date.now() - lastRing > 4000) note = 0;
    lastRing = Date.now();
    Sound.play('bell', TUNE[note++]);
    notes.push({ at: centre(k), born: performance.now(), lean: note % 2 ? 1 : -1 });
    if (note < TUNE.length) return;
    note = 0;
    found('carol');
  }
  function drawNotes(g, time) {
    notes = notes.filter((n) => time - n.born < 1200);
    for (const { at: [x, y], born, lean } of notes) {
      const age = Math.max(0, time - born) / 1200;
      g.globalAlpha = 1 - age;
      g.font = `900 ${cell * 0.5}px ${THEME.font}`; g.textAlign = 'center'; g.lineWidth = cell * 0.08; g.lineJoin = 'round';
      const at = [lean > 0 ? '♪' : '♫', x + lean * age * cell * 0.3, y - cell * (0.2 + (STILL ? 0.3 : age * 1.1))];
      g.strokeStyle = '#7A1420'; g.strokeText(...at); g.fillStyle = '#FFD45C'; g.fillText(...at);
    }
    g.globalAlpha = 1;
    return notes.length > 0;
  }

  const FLAKES = Array.from({ length: 90 }, (_, i) => ({ x: (i * 0.755) % 1, y: (i * 0.57) % 1, r: 1.5 + (i % 4), speed: 0.035 + (i % 5) * 0.012 }));
  const SNOW_TIME = 20000;
  let taps = 0, lastTap = 0, snowing = -SNOW_TIME;
  function sky() {
    taps = Date.now() - lastTap < 2000 ? taps + 1 : 1;
    lastTap = Date.now();
    if (taps < 3 || performance.now() - snowing < SNOW_TIME) return;
    snowing = performance.now();
    found('snow');
  }
  function drawSnow(g, time) {
    const age = time - snowing;
    if (age > SNOW_TIME) return false;
    g.globalAlpha = Math.max(0, Math.min(1, age / 1500, (SNOW_TIME - age) / 3000));
    g.fillStyle = '#fff'; g.strokeStyle = 'rgba(84,120,156,.45)'; g.lineWidth = 1;
    for (const f of FLAKES) {
      const fall = STILL ? 0 : age * 0.001 * f.speed, sway = STILL ? 0 : Math.sin(age * 0.001 + f.y * 9) * 12;
      g.beginPath(); g.arc(f.x * W + sway, ((f.y + fall * 3) % 1) * H, f.r, 0, 7); g.fill(); g.stroke();
    }
    g.globalAlpha = 1;
    return true;
  }

  function found(egg) {
    keepEgg(egg);
    Sound.play('collect');
    Secret.whisper(t('new_egg', { name: t(`egg_${egg}`) }));
  }

  // True when the tap was for a rock, which can never start a pipe.
  function tap(k) {
    if (!CHRISTMAS) return false;
    if (!inside(k)) sky();
    else if (rocks.has(k)) { ring(k); return true; }
    return false;
  }

  return { tap, keepGift, found, gotEggs: () => EGGS.filter((e) => saved(`egg-${e}`)), draw: (g, time) => CHRISTMAS && [drawGift, drawNotes, drawSnow].map((f) => f(g, time)).includes(true) };
})();

if (typeof module !== 'undefined') module.exports = { giftCell };
