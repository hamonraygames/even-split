// Finds every cheapest road network that solves a level. Cost = road tiles the player adds.
// In the browser flow.js already defines these as globals.
if (typeof module !== 'undefined') var { solveDrains, tiltWeight, side, fixedExits, separatorSpills, dryMills, anyMixed, inPurple } = require('./flow.js');

function solveLevel(lv, maxRoads = 14, all = false) {
  const { cols, rows } = lv;
  const N = cols * rows;
  const idx = (x, y) => y * cols + x;
  const name = [];
  for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) name.push(`${x},${y}`);
  const springs = [...(lv.springs || [[...lv.gate, 1, 1]]).map(([x, y, n, d, c]) => [idx(x, y), n / d, c || 'blue']),
    ...(lv.drains || []).map(([, , x, y, , , c]) => [idx(x, y), 0, c || 'brown', true])];
  const colours = [...new Set(springs.map(([, , c]) => c))];
  const isSpring = new Set(springs.map(([i]) => i));
  const weight = tiltWeight(lv.tilts);
  const triples = lv.triples ?? 0;
  let triplesUsed = 0, forksUsed = 0;
  const forks = lv.forks ?? Infinity;
  const thin = (lv.thin || []).map(([x, y, n, d]) => [name[idx(x, y)], n / d]);
  const target = new Map();
  for (const [x, y, n, d, c] of lv.houses) {
    const wants = target.get(idx(x, y)) || target.set(idx(x, y), new Map()).get(idx(x, y));
    wants.set(c || 'blue', (wants.get(c || 'blue') || 0) + n / d);
  }
  const bridges = new Set((lv.bridges || []).map(([x, y]) => idx(x, y)));
  const blocked = new Set([...(lv.rocks || []).map(([x, y]) => idx(x, y)), ...bridges]);
  const exits = new Map([...fixedExits(lv)].map(([k, sides]) => [name.indexOf(k), sides]));

  const has = new Set();
  const fixedOuts = Array.from({ length: N }, () => []);
  for (const stroke of [...(lv.built || []), ...(lv.tunnels || []).map(([ax, ay, bx, by]) => `${ax},${ay} ${bx},${by}`)]) {
    const cells = stroke.split(' ').map((c) => idx(...c.split(',').map(Number)));
    for (let i = 1; i < cells.length; i++) {
      fixedOuts[cells[i - 1]].push(cells[i]);
      has.add(cells[i - 1] * N + cells[i]);
    }
  }
  const builtEdges = [...has].map((e) => [Math.floor(e / N), e % N]);
  const fedByBuilt = new Set(builtEdges.map(([, b]) => b));

  const neighbours = Array.from({ length: N }, (_, i) => {
    const x = i % cols, y = Math.floor(i / cols);
    return [[1, 0], [0, 1], [-1, 0], [0, -1]]
      .map(([dx, dy]) => {
        const a = x + dx, b = y + dy;
        const inside = a >= 0 && b >= 0 && a < cols && b < rows;
        return inside && bridges.has(idx(a, b)) ? [a + dx, b + dy] : [a, b];
      })
      .filter(([a, b]) => a >= 0 && b >= 0 && a < cols && b < rows)
      .map(([a, b]) => idx(a, b))
      .filter((j) => !isSpring.has(j) && !blocked.has(j) && (!exits.has(i) || exits.get(i).includes(side(name[i], name[j]))));
  });

  let budget, found, tried;
  const added = [];
  const seen = new Uint8Array(N);
  const queue = [];
  const houseIn = new Map([...target.keys()].map((h) => [h, 0]));

  function discover(v, undo) {
    if (target.has(v)) { houseIn.set(v, houseIn.get(v) + 1); undo.push(() => houseIn.set(v, houseIn.get(v) - 1)); }
    else if (!seen[v]) { seen[v] = 1; queue.push(v); undo.push(() => { seen[v] = 0; queue.pop(); }); }
  }

  function leaf() {
    for (const n of houseIn.values()) if (!n) return;
    tried++;
    const edges = [...builtEdges, ...added].map(([a, b]) => [name[a], name[b]]);
    const sourcesBy = Object.fromEntries(colours.map((c) => [c, Object.fromEntries(springs.filter(([, , sc, drain]) => sc === c && !drain).map(([i, v]) => [name[i], v]))]));
    const flows = solveDrains(edges, sourcesBy, colours, weight, lv)?.parts;
    if (!flows || dryMills(flows).size || anyMixed(flows, colours, lv) || separatorSpills(lv, edges, flows).size) return;
    const water = (k, c) => flows[c].water.get(k) || 0;
    for (const [k, cap] of thin) if (colours.reduce((t, c) => t + water(k, c), 0) > cap + 1e-9) return;
    for (const [h, wants] of target) {
      if (wants.has('mix')) {
        if (colours.some((c) => (inPurple(c) ? water(name[h], c) < 1e-9 : water(name[h], c) > 1e-9)) || Math.abs(colours.reduce((t, c) => t + water(name[h], c), 0) - wants.get('mix')) > 1e-9) return;
      } else for (const c of colours) if (Math.abs(water(name[h], c) - (wants.get(c) || 0)) > 1e-9) return;
    }
    found.push(added.map(([a, b]) => `${name[a]}>${name[b]}`));
  }

  function dfs(qi) {
    let open = 0;
    for (let i = qi; i < queue.length; i++) if (!fixedOuts[queue[i]].length) open++;
    let missing = 0;
    for (const [h, n] of houseIn) if (!n && !fedByBuilt.has(h)) missing++;
    if (added.length + Math.max(open, missing) > budget) return;
    if (qi === queue.length) return leaf();

    const u = queue[qi], undo = [];
    for (const v of fixedOuts[u]) discover(v, undo);
    const fixed = fixedOuts[u].length;
    const options = neighbours[u].filter((v) => !has.has(u * N + v) && !has.has(v * N + u));
    const picks = [];
    if (fixed >= 1) picks.push([]);
    const most = exits.has(u) ? 4 : triples > triplesUsed ? 3 : 2;
    const grow = (from, pick) => {
      for (let i = from; i < options.length; i++) {
        const next = [...pick, options[i]];
        if (fixed + next.length <= most) { picks.push(next); grow(i + 1, next); }
      }
    };
    grow(0, []);

    for (const pick of picks) {
      if (added.length + pick.length > budget) continue;
      const triple = !exits.has(u) && fixed + pick.length === 3;
      const fork = !exits.has(u) && fixed + pick.length >= 2;
      if (forksUsed + fork > forks) continue;
      if (triple) triplesUsed++;
      if (fork) forksUsed++;
      const inner = [];
      for (const v of pick) { has.add(u * N + v); added.push([u, v]); discover(v, inner); }
      dfs(qi + 1);
      if (triple) triplesUsed--;
      if (fork) forksUsed--;
      while (inner.length) inner.pop()();
      for (const v of pick) { has.delete(u * N + v); added.pop(); }
    }
    while (undo.length) undo.pop()();
  }

  if (all) {
    budget = maxRoads;
    found = [];
    tried = 0;
    seen.fill(0);
    queue.length = 0;
    for (const [i] of springs) { seen[i] = 1; queue.push(i); }
    dfs(0);
    return { answers: found };
  }
  for (budget = 0; budget <= maxRoads; budget++) {
    found = [];
    tried = 0;
    seen.fill(0);
    queue.length = 0;
    for (const [i] of springs) { seen[i] = 1; queue.push(i); }
    dfs(0);
    if (found.length) return { roads: budget, answers: found, tried };
  }
  return { roads: null, answers: [] };
}

function metrics(lv, answer) {
  const pairs = [...(lv.built || []).flatMap((st) => { const c = st.split(' '); return c.slice(1).map((x, i) => [c[i], x]); }),
    ...(lv.tunnels || []).map(([ax, ay, bx, by]) => [`${ax},${ay}`, `${bx},${by}`]), ...answer.map((e) => e.split('>'))];
  const outs = {};
  const exits = fixedExits(lv);
  for (const [a] of pairs) if (!exits.has(a)) outs[a] = (outs[a] || 0) + 1;
  const jump = (e) => { const [a, b] = e.split('>').map((c) => c.split(',').map(Number)); return Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) === 2; };
  return {
    roads: answer.length,
    forks: Object.values(outs).filter((n) => n >= 2).length,
    triples: Object.values(outs).filter((n) => n >= 3).length,
    bridges: answer.filter(jump).length,
  };
}

if (typeof module !== 'undefined') module.exports = { solveLevel, metrics };
