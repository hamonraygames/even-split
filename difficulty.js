// Run with `node difficulty.js`. A rough hardness score per level, to spot jumps and dips. It only warns.
const { solveLevel, metrics } = require('./solver.js');
const { LEVELS } = require('./levels.js');

const WEIGHT = { road: 0.5, fork: 2, join: 3, loop: 8, trap: 2, odd: 4, mechanic: 2, fresh: 4, limit: 3, built: -0.5 };
const MECHANICS = ['springs', 'triples', 'tilts', 'bridges', 'tunnels', 'thin', 'filters', 'painters', 'separators', 'pumps', 'drains', 'mills', 'weirs', 'rain'];
const JUMP = 15;

const pairs = (path) => { const c = path.split(' '); return c.slice(1).map((to, i) => [c[i], to]); };

function shape(lv, answer) {
  const built = (lv.built || []).flatMap(pairs);
  const edges = [...built, ...answer.map((e) => e.split('>')), ...(lv.tunnels || []).map(([a, b, c, d]) => [`${a},${b}`, `${c},${d}`])];
  const out = new Map(), into = new Map(), state = new Map();
  for (const [a, b] of edges) {
    out.set(a, [...(out.get(a) || []), b]);
    into.set(b, (into.get(b) || 0) + 1);
  }
  let loop = 0;
  const walk = (a) => {
    state.set(a, 1);
    for (const b of out.get(a) || []) if (state.get(b) === 1) loop++; else if (!state.get(b)) walk(b);
    state.set(a, 2);
  };
  for (const a of out.keys()) if (!state.get(a)) walk(a);
  return { loop, join: [...into.values()].filter((n) => n > 1).length, built: built.length };
}

const seen = new Set();
function score(lv) {
  const { roads, answers, tried } = solveLevel(lv, 20);
  const { loop, join, built } = shape(lv, answers[0]);
  const used = MECHANICS.filter((m) => lv[m]);
  const fresh = used.filter((m) => !seen.has(m));
  fresh.forEach((m) => seen.add(m));
  const parts = {
    road: roads, fork: metrics(lv, answers[0]).forks, join, loop, built,
    // how many layouts reach every house for each one that is right
    trap: Math.log2(tried / answers.length),
    odd: lv.houses.some(([, , , d]) => d && (d & (d - 1))) ? 1 : 0,
    mechanic: used.length, fresh: fresh.length,
    limit: (lv.roads ? 1 : 0) + (lv.forks ? 1 : 0),
  };
  return Math.max(0, Math.round(Object.entries(WEIGHT).reduce((t, [k, w]) => t + w * parts[k], 0)));
}

if (require.main === module) {
  let previous;
  const scores = LEVELS.map((lv, i) => {
    const s = score(lv);
    if (lv.chapter) { console.log(`\n${lv.chapter}`); previous = undefined; }
    const flag = previous === undefined ? '' : s - previous > JUMP ? '  <- jump' : previous - s > JUMP ? '  <- dip' : '';
    console.log(`${String(i + 1).padStart(3)} ${lv.name.padEnd(22)} ${String(s).padStart(3)}${flag}`);
    previous = s;
    return s;
  });
  for (const [tier, pool] of Object.entries(require('./daily-levels.js').DAILY)) {
    const all = pool.map(score);
    console.log(`\nDaily ${tier}: ${Math.min(...all)} to ${Math.max(...all)}`);
  }
  if (process.argv.includes('--json')) console.log(JSON.stringify(scores));
}

module.exports = { score };
