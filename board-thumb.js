// Draws a still picture of a level on a small canvas.
// pipes: ghosted [[from, to]], rings: cells to highlight, labels: [[cell, neighbour, text]] beside the pipe between them.
const BoardThumb = (() => {
  const FILL = { blue: '#3F86F5', red: '#F0524F', yellow: '#F7D51D', brown: '#5E5120', mix: '#9B59D0' };
  const TUNNEL = ['#FF9A3D', '#1FB5A6', '#E86AB0', '#8E7CFF', '#7BC043'];
  const STEP = { E: [1, 0], W: [-1, 0], S: [0, 1], N: [0, -1] };
  const DARK = '#24324A';

  function draw(canvas, lv, { width = 280, maxHeight = 300, pipes = [], rings = [], labels = [] } = {}) {
    const cell = Math.min(width / (lv.cols + 0.5), maxHeight / (lv.rows + 0.5), 56), dpr = window.devicePixelRatio || 1;
    const w = cell * (lv.cols + 0.5), h = cell * (lv.rows + 0.5);
    canvas.width = w * dpr; canvas.height = h * dpr;
    canvas.style.width = `${w}px`; canvas.style.height = `${h}px`;
    const c = canvas.getContext('2d');
    c.scale(dpr, dpr);
    c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round';

    const at = (x, y) => [(x + 0.75) * cell, (y + 0.75) * cell];
    const mid = (k) => at(...k.split(',').map(Number));
    const disc = (x, y, r, fill, edge) => {
      c.beginPath(); c.arc(x, y, r * cell, 0, 7); c.fillStyle = fill; c.fill();
      if (edge) { c.strokeStyle = edge; c.lineWidth = cell * 0.05; c.stroke(); }
    };
    const box = (x, y, r, fill, edge = DARK) => {
      c.beginPath(); c.roundRect(x - r * cell, y - r * cell, r * 2 * cell, r * 2 * cell, cell * 0.1);
      c.fillStyle = fill; c.fill(); c.strokeStyle = edge; c.lineWidth = cell * 0.04; c.stroke();
    };
    const text = (s, x, y, size, ink, halo) => {
      c.font = `800 ${cell * size}px ui-rounded, system-ui, sans-serif`;
      if (halo) { c.strokeStyle = halo; c.lineWidth = cell * 0.09; c.strokeText(s, x, y); }
      c.fillStyle = ink; c.fillText(s, x, y);
    };
    const ink = (colour) => (colour === 'yellow' ? DARK : '#fff');
    const pipe = (a, b, size, colour) => {
      c.strokeStyle = colour; c.lineWidth = cell * size; c.lineCap = 'round';
      c.beginPath(); c.moveTo(...mid(a)); c.lineTo(...mid(b)); c.stroke();
    };
    const pointer = (x, y, side, fill, r = 0.36) => {
      const [dx, dy] = STEP[side], p = (u, v) => [x + (dx * u - dy * v) * cell, y + (dy * u + dx * v) * cell];
      c.beginPath(); c.moveTo(...p(r, 0)); c.lineTo(...p(r - 0.18, 0.13)); c.lineTo(...p(r - 0.18, -0.13)); c.closePath();
      c.fillStyle = fill; c.fill(); c.strokeStyle = DARK; c.lineWidth = cell * 0.03; c.stroke();
    };
    const arrow = (a, b) => {
      const [ax, ay] = mid(a), [bx, by] = mid(b);
      pointer((ax + bx) / 2, (ay + by) / 2, side(a, b), '#fff', 0.1);
    };

    for (let x = 0; x < lv.cols; x++) for (let y = 0; y < lv.rows; y++) disc(...at(x, y), 0.05, THEME.dot);
    for (const [x, y] of lv.bridges || []) { const [cx, cy] = at(x, y); box(cx, cy, 0.42, THEME.dot, THEME.dot); }
    for (const [x, y] of lv.rocks) {
      const [cx, cy] = at(x, y);
      c.beginPath();
      [[-0.38, 0.28], [-0.2, -0.12], [0.02, -0.32], [0.22, -0.1], [0.38, 0.28]].forEach(([dx, dy]) => c.lineTo(cx + dx * cell, cy + dy * cell));
      c.closePath(); c.fillStyle = '#9AA7A0'; c.fill(); c.strokeStyle = '#6B7A74'; c.lineWidth = cell * 0.05; c.stroke();
    }

    for (const k of rings) {
      const [x, y] = mid(k);
      c.save(); c.shadowColor = '#FFB400'; c.shadowBlur = cell * 0.3 * dpr;
      c.beginPath(); c.arc(x, y, cell * 0.46, 0, 7);
      c.fillStyle = 'rgba(255,214,90,.45)'; c.fill(); c.strokeStyle = '#FFB400'; c.lineWidth = cell * 0.08; c.stroke();
      c.restore();
    }
    const built = (lv.built || []).flatMap((s) => { const k = s.split(' '); return k.slice(1).map((b, i) => [k[i], b]); });
    for (const [a, b] of built) pipe(a, b, 0.36, THEME.built);
    for (const [a, b] of built) pipe(a, b, 0.2, THEME.builtPipe);
    for (const [a, b] of built) arrow(a, b);

    for (const [a, b] of pipes) pipe(a, b, 0.32, '#8DB8F7');
    for (const [a, b] of pipes) pipe(a, b, 0.22, '#C3DAFB');
    for (const [a, b] of pipes) arrow(a, b);

    (lv.tunnels || []).forEach(([ax, ay, bx, by], i) => [[ax, ay, 'S'], [bx, by, 'N']].forEach(([x, y, way]) => {
      const [cx, cy] = at(x, y);
      box(cx, cy, 0.3, way === 'S' ? '#0B101C' : '#6B7A96', TUNNEL[i % TUNNEL.length]);
      pointer(cx, cy, way, TUNNEL[i % TUNNEL.length], 0.1);
    }));
    for (const [hx, hy, x, y, , , colour = 'brown'] of lv.drains || []) {
      pipe(`${hx},${hy}`, `${x},${y}`, 0.16, FILL[colour]);
      disc(...at(x, y), 0.24, FILL[colour], DARK);
    }
    for (const [x, y, n, d, colour = 'blue'] of lv.springs || [[...lv.gate, 1, 1]]) {
      disc(...at(x, y), 0.32, FILL[colour], DARK);
      text(fraction(n / d), ...at(x, y), 0.28, ink(colour));
    }
    if (lv.gem) { const [x, y] = at(...lv.gem); text('◆', x, y, 0.36, '#FFC233', '#B9871A'); }

    const badge = (list, shape, fill, label) => (list || []).forEach((item) => {
      const [x, y] = at(item[0], item[1]);
      (shape === 'box' ? box : disc)(x, y, 0.3, fill(item), DARK);
      if (label) text(label(item), x, y, 0.22, '#fff', DARK);
    });
    badge(lv.pumps, 'disc', () => '#4CC26E', ([, , p]) => `×${p}`);
    badge(lv.mills, 'disc', ([, , , , colour = 'blue']) => (colour === 'blue' ? '#A0703A' : FILL[colour]), ([, , n, d]) => `−${fraction(n / d)}`);
    badge(lv.filters, 'disc', ([, , colour]) => FILL[colour], () => 'only');
    badge(lv.painters, 'box', ([, , colour]) => FILL[colour], () => 'dye');
    badge(lv.rain, 'disc', () => '#8FA9CC', ([, , n, d]) => `+${fraction(n / d)}`);
    badge(lv.tilts, 'box', () => '#FF9A3D');
    for (const [x, y, parts] of lv.tilts || []) for (const [s, n] of Object.entries(parts)) { pointer(...at(x, y), s, '#fff', 0.42); text(`${n}`, ...at(x, y), 0.24, DARK); }
    badge(lv.separators, 'box', () => '#fff');
    for (const [x, y, exits] of lv.separators || []) for (const [colour, s] of Object.entries(exits)) pointer(...at(x, y), s, FILL[colour]);
    badge(lv.weirs, 'box', () => '#7C8A9C', ([, , , n, d]) => fraction(n / d));
    for (const [x, y, exits] of lv.weirs || []) { pointer(...at(x, y), exits.main, FILL.blue, 0.46); pointer(...at(x, y), exits.over, '#fff', 0.46); }
    for (const [x, y, n, d] of lv.thin || []) { const [cx, cy] = at(x, y); text(`max ${n}/${d}`, cx, cy - cell * 0.32, 0.2, DARK, '#FFC233'); }

    const houses = new Map();
    for (const [x, y, n, d, colour = 'blue'] of lv.houses) houses.set(`${x},${y}`, [...(houses.get(`${x},${y}`) || []), { n, d, colour }]);
    for (const [k, wants] of houses) {
      const [x, y] = mid(k), s = cell * 0.36, stripe = (s * 2.2) / wants.length;
      c.strokeStyle = DARK; c.lineWidth = cell * 0.04;
      c.beginPath(); c.roundRect(x - s * 0.9, y - s * 0.45, s * 1.8, s * 1.35, s * 0.2); c.fillStyle = THEME.house; c.fill(); c.stroke();
      c.beginPath(); c.moveTo(x - s * 1.1, y - s * 0.4); c.lineTo(x, y - s * 1.2); c.lineTo(x + s * 1.1, y - s * 0.4); c.closePath();
      c.save(); c.clip();
      wants.forEach((want, i) => { c.fillStyle = FILL[want.colour]; c.fillRect(x - s * 1.1 + i * stripe, y - s * 1.2, stripe + 1, s); });
      c.restore(); c.stroke();
      wants.forEach(({ n, d, colour }, i) => text(lv.equal ? '=' : fraction(n / d), x, y + s * 0.24 + (i - (wants.length - 1) / 2) * cell * 0.22,
        wants.length > 1 ? 0.21 : 0.27, wants.length > 1 ? (colour === 'yellow' ? '#9A7B00' : FILL[colour]) : THEME.houseInk));
    }

    // Each side of a cell has its own corner, so labels around one cell never overlap.
    const CORNER = { E: [0.5, -0.28], N: [-0.34, -0.5], W: [-0.5, 0.28], S: [0.34, 0.5] };
    for (const [k, next, label] of labels) {
      const [x, y] = mid(k), [dx, dy] = CORNER[side(k, next)];
      text(label, x + dx * cell, y + dy * cell, 0.27, DARK, '#fff');
    }
  }

  return { draw };
})();
