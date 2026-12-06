// Score = 1000 + pipes + resources + gem. Pipes: 50 per pipe under the 2-star line (the road limit on count-by-other levels), +250 at the 3-star line,
// +25 per pipe under the road limit. Resources: +100 per unused fork, triple fork, bridge spot or tunnel, +50 per unused device (no water through it). Gem +500.
// Score.max(level) assumes the cheapest answer with every resource unused, so it is a ceiling.
const unusedIn = (keys) => keys.filter((k) => !((flow.water.get(k) || 0) > 1e-9)).length;
const Score = {
  of() {
    const n = used(), ref = level.starBy ? level.roads : level.stars[1];
    let s = 1000;
    if (ref != null) s += 50 * Math.max(0, ref - n);
    if (!level.starBy && n <= level.stars[0]) s += 250;
    if (!level.starBy && level.roads) s += 25 * Math.max(0, level.roads - n);
    if (level.forks != null) s += 100 * Math.max(0, level.forks - splitCount(2));
    if (level.triples) s += 100 * Math.max(0, level.triples - splitCount(3));
    s += 100 * Math.max(0, (level.bridges || []).length - jumps(strokes.flat()));
    s += 100 * unusedIn(tunnels.map(([, b]) => b)) + 50 * unusedIn([...devices]);
    if (gemTaken()) s += 500;
    return s;
  },
  max(lv) {
    const n = lv.starBy ? HINT_ANSWERS[lv.id][0].length : lv.stars[0], ref = lv.starBy ? lv.roads : lv.stars[1];
    const devs = ['filters', 'painters', 'separators', 'tilts', 'pumps', 'mills', 'thin', 'weirs', 'rain'].reduce((t, k) => t + (lv[k] || []).length, 0);
    return 1000 + 50 * Math.max(0, ref - n) + (lv.starBy ? 0 : 250 + 25 * Math.max(0, (lv.roads || n) - n)) + 100 * ((lv.forks || 0) + (lv.triples || 0) + (lv.bridges || []).length + (lv.tunnels || []).length) + 50 * devs + (lv.gem ? 500 : 0);
  },
  best: (id) => { try { return +localStorage.getItem(`even-split-score-${id}`) || 0; } catch { return 0; } },
  total: () => LEVELS.reduce((t, lv) => t + Score.best(lv.id), 0),
  record() {
    const score = Score.of(), before = Score.best(level.id);
    try { if (score > before) localStorage.setItem(`even-split-score-${level.id}`, score); } catch {}
    el('cardShare').style.display = 'block';
    Score.last = { score, best: Math.max(score, before), isBest: score > before };
  },
};

const showTotal = () => { el('totalScore').textContent = t('totalScore', { n: bigNumber(Score.total()) }); };
addEventListener('DOMContentLoaded', () => {
  el('more').querySelector('h1').insertAdjacentHTML('afterend', '<p id="totalScore"></p>');
  el('openMore').addEventListener('click', showTotal);
});
