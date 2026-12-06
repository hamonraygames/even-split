// Water arriving at a cell splits between the roads leaving it, evenly unless weight(a, b) says otherwise.
// edges: [[fromKey, toKey]], sources: { key: amount }. Returns null if water is trapped in a loop.
function solveFlow(edges, sources, weight = () => 1, keep = () => 1) {
  const nodes = [...new Set([...Object.keys(sources), ...edges.flat()])];
  const index = new Map(nodes.map((k, i) => [k, i]));
  const outs = new Map(nodes.map((k) => [k, 0]));
  for (const [a, b] of edges) outs.set(a, outs.get(a) + weight(a, b));
  const share = (a, b) => { const w = weight(a, b); return w && keep(a) * w / outs.get(a); };

  const n = nodes.length;
  const m = nodes.map((_, i) => { const row = new Array(n + 1).fill(0); row[i] = 1; return row; });
  for (const [a, b] of edges) m[index.get(b)][index.get(a)] -= share(a, b);
  for (const [k, v] of Object.entries(sources)) m[index.get(k)][n] += v;

  for (let c = 0; c < n; c++) {
    let p = c;
    for (let r = c + 1; r < n; r++) if (Math.abs(m[r][c]) > Math.abs(m[p][c])) p = r;
    if (Math.abs(m[p][c]) < 1e-12) return null;
    [m[c], m[p]] = [m[p], m[c]];
    for (let r = 0; r < n; r++) {
      if (r === c || m[r][c] === 0) continue;
      const f = m[r][c] / m[c][c];
      for (let k = c; k <= n; k++) m[r][k] -= f * m[c][k];
    }
  }
  const water = new Map(nodes.map((k, i) => [k, m[i][n] / m[i][i]]));
  return { water, outs, along: (a, b) => water.get(a) * share(a, b) };
}

function side(a, b) {
  const [ax, ay] = a.split(',').map(Number), [bx, by] = b.split(',').map(Number);
  return bx > ax ? 'E' : bx < ax ? 'W' : by > ay ? 'S' : 'N';
}

// tilts: [[x, y, { E: 2 }]] makes the cell send twice as much east; unlisted roads weigh 1.
function tiltWeight(tilts = []) {
  const at = new Map(tilts.map(([x, y, w]) => [`${x},${y}`, w]));
  return (a, b) => {
    const w = at.get(a);
    return w ? w[side(a, b)] ?? 1 : 1;
  };
}

// separators: [[x, y, { red: 'E', blue: 'S' }]] send each colour out of its own side only.
function separatorWeight(separators = [], colour, weight) {
  const at = new Map(separators.map(([x, y, exits]) => [`${x},${y}`, exits]));
  return (a, b) => (at.has(a) ? +(at.get(a)[colour] === side(a, b)) : weight(a, b));
}

// Separators and weirs let water out only by these sides.
function fixedExits(lv) {
  return new Map([...(lv.separators || []), ...(lv.weirs || [])].map(([x, y, exits]) => [`${x},${y}`, Object.values(exits)]));
}

// weirs: [[x, y, { main: 'E', over: 'S' }, n, d]] send the first n/d out of main and the rest out of over.
// shares: how much of its water each weir sends to main. A side without a pipe loses its water.
function weirSplit(edges, weirs = [], shares, weight) {
  const at = new Map(weirs.map(([x, y, exits], i) => [`${x},${y}`, { exits, main: shares[i] }]));
  const part = (a, b) => {
    const { exits, main } = at.get(a), s = side(a, b);
    return s === exits.main ? main : s === exits.over ? 1 - main : 0;
  };
  return {
    weight: (a, b) => (at.has(a) ? part(a, b) : weight(a, b)),
    keep: (a) => (at.has(a) ? edges.filter(([x]) => x === a).reduce((t, [, b]) => t + part(a, b), 0) : 1),
  };
}

// rain: [[x, y, n, d]] adds n/d blue water to a pipe through that cell, so the level needs a blue spring.
function addRain(edges, rain = [], blue) {
  for (const [x, y, n, d] of rain) {
    const k = `${x},${y}`;
    if (edges.some((e) => e.includes(k))) blue[k] = (blue[k] || 0) + n / d;
  }
}

// How much water is stuck in each separator or weir: water with no pipe out of its side, or no side at all.
function separatorSpills(lv, edges, parts) {
  const separators = (lv.separators || []).map(([x, y, exits]) => {
    const k = `${x},${y}`;
    const stuck = Object.keys(parts).filter((c) => !edges.some(([a, b]) => a === k && side(a, b) === exits[c]));
    return [k, stuck.reduce((t, c) => t + (parts[c].water.get(k) || 0), 0)];
  });
  const weirs = (lv.weirs || []).map(([x, y]) => {
    const k = `${x},${y}`, outs = edges.filter(([a]) => a === k);
    return [k, Object.values(parts).reduce((t, p) => outs.reduce((left, [a, b]) => left - p.along(a, b), t + (p.water.get(k) || 0)), 0)];
  });
  return new Map([...separators, ...weirs].filter(([, w]) => w > 1e-9));
}

// filters: [[x, y, 'red']] lets only red water leave that cell; other colours stop there.
function filterKeep(filters = [], colour) {
  const at = new Map(filters.map(([x, y, c]) => [`${x},${y}`, c]));
  return (a) => (at.has(a) && at.get(a) !== colour ? 0 : 1);
}

// mills: [[x, y, n, d]] drink n/d of the water reaching them and pass the rest on. A dry mill (less than n/d) passes nothing.
// Negative water means a pump loop that never settles, so it returns null.
function solveMills(edges, sources, weight, keep, mills = []) {
  const take = new Map(mills.map(([x, y, n, d]) => [`${x},${y}`, n / d]));
  let dry = new Set();
  for (let round = 0; round <= mills.length; round++) {
    const src = { ...sources };
    for (const [k, t] of take) if (!dry.has(k)) src[k] = (src[k] || 0) - t;
    const f = solveFlow(edges, src, weight, (a) => (dry.has(a) ? 0 : keep(a)));
    if (!f) return null;
    const next = new Set([...take].filter(([k, t]) => (f.water.get(k) || 0) + (dry.has(k) ? 0 : t) < t - 1e-9).map(([k]) => k));
    if (next.size === dry.size && [...next].every((k) => dry.has(k))) {
      if ([...f.water.values()].some((w) => w < -1e-9)) return null;
      return Object.assign(f, { dry });
    }
    dry = next;
  }
  return null;
}

// 'mix' mills and houses mean purple, even in a level that also has yellow.
function inPurple(c) {
  return c === 'blue' || c === 'red';
}

// A mill's fifth entry is its colour, blue by default. 'mix' drinks half of n/d in blue and half in red.
function millsFor(mills = [], colour) {
  return mills.flatMap(([x, y, n, d, c = 'blue']) => {
    if (c === colour) return [[x, y, n, d]];
    return c === 'mix' && inPurple(colour) ? [[x, y, n, 2 * d]] : [];
  });
}

function dryMills(parts) {
  return new Set(Object.values(parts).flatMap((p) => [...p.dry]));
}

// painters: [[x, y, 'red']] recolours every colour arriving at that cell to the given colour.
// pumps: [[x, y, 2]] multiply the water leaving that cell.
function solveColourFlows(edges, sourcesBy, colours, weight, lv, weirKeep = () => 1) {
  const painters = lv.painters || [];
  const pump = new Map((lv.pumps || []).map(([x, y, p]) => [`${x},${y}`, p]));
  const keepFor = (c) => {
    const f = filterKeep(lv.filters, c), at = new Map(painters.map(([x, y, p]) => [`${x},${y}`, p]));
    return (a) => (at.has(a) && at.get(a) !== c ? 0 : f(a) * (pump.get(a) ?? 1) * weirKeep(a));
  };
  const inject = Object.fromEntries(colours.map((c) => [c, {}]));
  let parts;
  for (let round = 0; round < (painters.length ? 400 : 1); round++) {
    parts = {};
    for (const c of colours) {
      parts[c] = solveMills(edges, { ...sourcesBy[c], ...inject[c] }, separatorWeight(lv.separators, c, weight), keepFor(c), millsFor(lv.mills, c));
      if (!parts[c]) return null;
    }
    let delta = 0;
    for (const [x, y, p] of painters) {
      const k = `${x},${y}`;
      const next = colours.filter((c) => c !== p).reduce((t, c) => t + (parts[c].water.get(k) || 0), 0);
      delta = Math.max(delta, Math.abs(next - (inject[p][k] || 0)));
      inject[p][k] = next;
    }
    if (delta < 1e-14) break;
  }
  return parts;
}

// drains: [[hx, hy, x, y, n, d, c]] send n/d of the water reaching (hx, hy) out of (x, y) as colour c, brown by default.
// A brown drain takes the clean water a house got; a clean drain is a treatment plant and takes brown.
// Recycled water can change the amount that made it, and a weir's split depends on its water, so repeat until both settle; if they never do, return null.
function solveDrains(edges, sourcesBy, colours, weight, lv) {
  const drains = lv.drains || [], amounts = drains.map(() => 0);
  const weirs = lv.weirs || [], shares = weirs.map(() => 0.5);
  for (let round = 0; round < 400; round++) {
    const src = Object.fromEntries(colours.map((c) => [c, { ...sourcesBy[c] }]));
    drains.forEach(([, , x, y, , , c = 'brown'], i) => { src[c][`${x},${y}`] = amounts[i]; });
    addRain(edges, lv.rain, src.blue);
    const split = weirSplit(edges, weirs, shares, weight);
    const parts = solveColourFlows(edges, src, colours, split.weight, lv, split.keep);
    if (!parts) return null;
    let delta = 0;
    drains.forEach(([hx, hy, , , n, d, c = 'brown'], i) => {
      const next = colours.filter((o) => (o === 'brown') !== (c === 'brown')).reduce((t, o) => t + (parts[o].water.get(`${hx},${hy}`) || 0), 0) * n / d;
      delta = Math.max(delta, Math.abs(next - amounts[i]));
      amounts[i] = next;
    });
    weirs.forEach(([x, y, , n, d], i) => {
      const water = colours.reduce((t, c) => t + (parts[c].water.get(`${x},${y}`) || 0), 0);
      const next = water > n / d ? n / d / water : 1;
      delta = Math.max(delta, Math.abs(next - shares[i]));
      shares[i] = (shares[i] + next) / 2; // Half steps, or a loop through the weir can swing forever.
    });
    if (delta < 1e-12) return { parts, amounts };
  }
  return null;
}

// True if some water can never leave: every cell must lead to a road end.
function trapped(edges) {
  const outs = new Map(), back = new Map();
  for (const [a, b] of edges) {
    outs.set(a, (outs.get(a) || 0) + 1);
    if (!back.has(b)) back.set(b, []);
    back.get(b).push(a);
  }
  const nodes = new Set(edges.flat());
  const reach = new Set([...nodes].filter((k) => !outs.get(k)));
  const todo = [...reach];
  while (todo.length) for (const a of back.get(todo.pop()) || []) if (!reach.has(a)) { reach.add(a); todo.push(a); }
  return reach.size < nodes.size;
}

function fraction(x) {
  if (Math.abs(x) < 1e-9) return '0';
  for (let d = 1; d <= 512; d++) {
    const n = Math.round(x * d);
    if (Math.abs(n / d - x) < 1e-7) return d === 1 ? `${n}` : `${n}/${d}`;
  }
  return x.toFixed(3);
}

// A garden wants clean and brown water, so it is the only place they may meet.
function isGarden(lv, k) {
  const wants = lv.houses.filter(([x, y]) => `${x},${y}` === k).map(([, , , , c]) => c || 'blue');
  return wants.includes('brown') && wants.some((c) => c !== 'brown');
}

function mixedAt(parts, colours, k, lv) {
  if (!parts.brown) return false;
  const at = (c) => parts[c].water.get(k) || 0;
  return at('brown') > 1e-9 && colours.some((c) => c !== 'brown' && at(c) > 1e-9) && !isGarden(lv, k);
}

function anyMixed(parts, colours, lv) {
  return !!parts.brown && [...parts.brown.water.keys()].some((k) => mixedAt(parts, colours, k, lv));
}

if (typeof module !== 'undefined') module.exports = { inPurple, isGarden, mixedAt, anyMixed, dryMills, solveFlow, solveColourFlows, solveDrains, tiltWeight, side, fixedExits, separatorSpills, filterKeep, trapped, fraction };
