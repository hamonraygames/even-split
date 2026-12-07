const STILL = matchMedia('(prefers-reduced-motion: reduce)').matches;

// One dot of this level blinks. Catch it once per bit of the code shown in the shop.
const Secret = (() => {
  const LEVEL = 'make-purple';
  const PATH = ['1,1', '3,0', '2,0', '0,1', '2,2', '1,2'];
  let caught = 0;

  const code = () => (LEVELS.findIndex((lv) => lv.id === LEVEL) + 1).toString(2);
  // A pipe over the dot hides it.
  const awake = () => level.id === LEVEL && !solved && !Shop.hasPiece() && !nodesOf(allEdges()).has(PATH[caught]);

  function draw() {
    if (flow !== seen) { seen = flow; wake(); }
    if (!awake()) return;
    const [x, y] = centre(PATH[caught]);
    ctx.globalAlpha = Math.max(0, Math.sin(performance.now() * 0.003));
    ctx.fillStyle = '#00C46A';
    circle(x, y, cell * 0.06);
    ctx.fill();
    ctx.globalAlpha = 1;
  }

  function tap(k) {
    wake();
    if (houses.has(k) && houseRight(k, houses.get(k))) { knock(k); return !tail(k); }
    if (!awake() || k !== PATH[caught]) return Christmas.tap(k);
    caught++;
    Sound.play('step', caught);
    say(code().slice(0, caught));
    if (caught === PATH.length) reveal();
    return true;
  }

  function reveal() {
    caught = 0;
    Shop.findPiece();
    Sound.play('win');
    say(level.hint);
    el('secret').style.display = 'flex';
    el('secretShop').onclick = () => { el('secret').style.display = 'none'; Shop.open('hacker'); };
  }

  function whisper(text) {
    say(text);
    const shown = el('hint').textContent;
    setTimeout(() => { if (el('hint').textContent === shown) say(levelText(level, 'hint')); }, 3000);
  }

  // Knock three times on a house that has its share, and a duck sails over to it.
  let knocks = 0, lastKnock = 0, duck = null;
  function knock(k) {
    knocks = Date.now() - lastKnock < 2500 ? knocks + 1 : 1;
    lastKnock = Date.now();
    Sound.play('pipe');
    if (knocks < 3) return whisper(t('knock'));
    const route = waterRoute(k);
    if (duck || !route) return;
    knocks = 0;
    duck = { route: route.map(centre), born: performance.now(), level: levelIndex };
  }

  function waterRoute(house) {
    const from = new Map([...springs.keys()].map((k) => [k, null])), todo = [...from.keys()];
    for (const a of todo) for (const [x, b] of allEdges()) if (x === a && !from.has(b) && flow.along(a, b) > 1e-9) { from.set(b, a); todo.push(b); }
    if (!from.has(house)) return null;
    const route = [house];
    while (from.get(route[0])) route.unshift(from.get(route[0]));
    return route;
  }

  function drawDuck(g, time) {
    if (!duck) return false;
    const step = Math.max(0, time - duck.born) / 700, i = Math.min(Math.floor(step), duck.route.length - 2);
    if (duck.level !== levelIndex) { duck = null; return false; }
    if (step > duck.route.length) {
      duck = null;
      Sound.play('quack');
      if (CHRISTMAS) Christmas.found('duck'); else whisper(t('quack'));
      return false;
    }
    const part = Math.min(step - i, 1), [[ax, ay], [bx, by]] = [duck.route[i], duck.route[i + 1]];
    g.save();
    g.translate(ax + (bx - ax) * part, ay + (by - ay) * part - cell * 0.08);
    g.scale(cell * 0.3 * (bx < ax ? -1 : 1), cell * 0.3);
    g.rotate(Math.sin(time * 0.008) * 0.12);
    const oval = (x, y, rx, ry, colour) => { g.fillStyle = colour; g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, 7); g.stroke(); g.fill(); };
    const shape = (points, colour) => { g.fillStyle = colour; g.beginPath(); points.forEach((p) => g.lineTo(...p)); g.closePath(); g.stroke(); g.fill(); };
    g.lineWidth = 0.18; g.lineJoin = 'round'; g.strokeStyle = '#8F6A00';
    shape([[-0.5, 0.1], [-1.15, -0.25], [-0.8, 0.5]], '#FFD93B');
    oval(-0.1, 0.3, 0.85, 0.5, '#FFD93B');
    shape([[0.75, -0.5], [1.25, -0.35], [0.75, -0.15]], '#FF8A2A');
    oval(0.4, -0.4, 0.45, 0.45, '#FFD93B');
    g.fillStyle = '#24324A'; g.beginPath(); g.arc(0.55, -0.5, 0.09, 0, 7); g.fill();
    g.fillStyle = '#F2B90F'; g.beginPath(); g.ellipse(-0.2, 0.25, 0.4, 0.22, 0.2, 0, 7); g.fill();
    if (CHRISTMAS) {
      g.strokeStyle = '#7A1420'; g.lineWidth = 0.12;
      shape([[0.02, -0.75], [0.8, -0.8], [0.1, -1.45]], '#E23B4A');
      g.fillStyle = '#fff'; g.beginPath(); g.roundRect(-0.06, -0.88, 0.95, 0.22, 0.1); g.fill();
      g.beginPath(); g.arc(0.08, -1.42, 0.17, 0, 7); g.fill();
    }
    g.restore();
    return true;
  }

  // A clear sheet over the board, under the buttons. Painted after a tap or a change, then only while something moves.
  let seen, waiting = false;
  function wake() {
    if (!waiting) requestAnimationFrame(paint);
    waiting = true;
  }
  function paint(time) {
    waiting = false;
    const dpr = canvas.width / W;
    if (sheet.width !== canvas.width || sheet.height !== canvas.height) { sheet.width = canvas.width; sheet.height = canvas.height; }
    const g = sheet.getContext('2d');
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.clearRect(0, 0, W, H);
    const festive = Christmas.draw(g, time), sailing = drawDuck(g, time);
    if (festive || sailing) wake();
  }
  const sheet = document.createElement('canvas');
  sheet.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;pointer-events:none';
  addEventListener('DOMContentLoaded', () => { canvas.after(sheet); });
  addEventListener('resize', wake);

  return { code, draw, tap, whisper };
})();
