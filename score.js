// 1000 base; +50 per pipe under the 2-star line (the pipe limit on count-by-other levels); +250 at the 3-star pipe line;
// +100 per unused fork or triple fork the level allows; +300 for no waste (always, on levels where water is used up); +500 for the gem.
const Score = {
  of() {
    const ref = level.starBy ? level.roads : level.stars[1];
    let s = 1000;
    if (ref != null) s += 50 * Math.max(0, ref - used());
    if (!level.starBy && used() <= level.stars[0]) s += 250;
    if (level.forks != null) s += 100 * Math.max(0, level.forks - splitCount(2));
    if (level.triples) s += 100 * Math.max(0, level.triples - splitCount(3));
    if (lossy() || wasted() < 1e-7) s += 300;
    if (gemTaken()) s += 500;
    return s;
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

addEventListener('DOMContentLoaded', () => {
  el('more').querySelector('h1').insertAdjacentHTML('afterend', '<p id="totalScore"></p>');
  el('openMore').addEventListener('click', () => { el('totalScore').textContent = `Total score ${Score.total().toLocaleString()}`; });
});
