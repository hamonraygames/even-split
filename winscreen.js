const jumps = (edges) => edges.filter(([a, b]) => { const [ax, ay] = cellOf(a), [bx, by] = cellOf(b); return Math.abs(ax - bx) + Math.abs(ay - by) === 2; }).length;
const splitCount = (min) => { const edges = [...built, ...strokes.flat()]; return [...nodesOf(edges)].filter((k) => splits(k, edges) >= min).length; };
const gemTaken = () => !!level.gem && allEdges().flat().includes(key(...level.gem));
const lossy = () => ['mills', 'filters', 'painters', 'weirs', 'rain'].some((t) => level[t] && level[t].length !== 0);
const wasted = () => Math.max(0, [...springs.values()].reduce((t, s) => t + s.amount, 0) - [...houses.keys()].reduce((t, k) => t + mixTotal(k), 0));

// One row per resource. Add a new kind here: label, icon (key of ICONS), used(), max/best (optional).
const STATS = [
  { label: 'Pipes', icon: 'road', used: () => used(), max: () => level.roads, best: () => !level.starBy && level.stars[0] },
  { label: 'Forks', icon: 'fork', used: () => splitCount(2), max: () => level.forks, best: () => level.starBy === 'forks' && level.stars[0] },
  { label: 'Triple forks', icon: 'triple', used: () => splitCount(3), max: () => level.triples, best: () => level.starBy === 'triples' && level.stars[0] },
  { label: 'Bridges', used: () => jumps(strokes.flat()), show: () => (level.bridges || []).length, best: () => level.starBy === 'bridges' && level.stars[0] },
  { label: 'Tunnels', used: () => level.tunnels.length, show: () => (level.tunnels || []).length },
  ...['pumps', 'mills', 'filters', 'painters', 'separators', 'tilts', 'thin', 'weirs', 'rain'].map((t) => ({ label: { thin: 'Thin pipes', rain: 'Rain clouds' }[t] || t[0].toUpperCase() + t.slice(1), used: () => level[t].length, show: () => (level[t] || []).length })),
];

function statRows() {
  const rows = STATS.filter((s) => s.show ? s.show() : s.max?.() != null || s.used() > 0 || s.best?.() !== undefined && s.best() !== false)
    .map((s) => {
      const max = s.max?.(), best = s.best?.();
      const sub = [max != null ? `of ${max}` : '', best ? `best ${best}` : ''].filter(Boolean).join(' · ');
      return { label: s.label, value: s.used(), sub, icon: s.icon };
    });
  if (level.gem) rows.push({ label: 'Gem', value: gemTaken() ? '◆' : '–', sub: gemTaken() ? 'collected' : 'missed' });
  const w = wasted();
  if (!lossy()) rows.push({ label: 'Water wasted', value: w < 1e-7 ? 'None' : `${Math.round(w * 100)}%`, sub: w < 1e-7 ? 'perfect' : 'of the spring' });
  return rows;
}

const statTile = (r) => `<div class="stat">${r.icon ? `<svg viewBox="0 0 24 24">${ICONS[r.icon]}</svg>` : ''}<b>${r.value}</b><span>${r.label}</span><small>${r.sub || '&nbsp;'}</small></div>`;
const scoreTile = () => { const { score, best, isBest } = Score.last; return `<div class="score"><span>Score</span><b>${score.toLocaleString()}</b><small>${isBest ? 'New best!' : `Best ${best.toLocaleString()}`} · max ${Score.max(level).toLocaleString()}</small></div>`; };
const winStats = () => scoreTile() + statRows().map(statTile).join('');

document.head.insertAdjacentHTML('beforeend', `<style>
#card .card { background: linear-gradient(#FFF8DE, #fff 160px); }
#card h1 { background: linear-gradient(#FFB400, #E0780C); -webkit-background-clip: text; background-clip: text; color: transparent; }
#cardStars svg { width: 76px; height: 76px; }
#cardStars svg:nth-child(2) { margin-top: -14px; }
#cardStats { display: grid; grid-template-columns: repeat(2, 1fr); gap: 8px; overflow-y: auto; min-height: 0; }
#cardStats .score { grid-column: 1 / -1; padding: 8px; border-radius: 16px; background: #FFEDB0; text-align: center; }
#cardStats .score span { padding: 0; background: none; font-size: 12px; font-weight: 800; color: #8A6A10; text-transform: uppercase; letter-spacing: .04em; }
#cardStats .score b { display: block; font-size: 34px; line-height: 1.1; color: #24324A; }
#cardStats .score small { font-size: 12px; font-weight: 800; color: #8A6A10; }
#cardStats .stat { position: relative; padding: 8px 6px; border-radius: 16px; background: #F1F5FA; text-align: center; }
#cardStats .stat svg { position: absolute; top: 6px; left: 6px; width: 20px; height: 20px; }
#cardStats .stat b { display: block; font-size: 26px; line-height: 1.1; color: #24324A; }
#cardStats .stat span { display: block; font-size: 12px; font-weight: 800; color: #6B778C; text-transform: uppercase; letter-spacing: .04em; }
#cardStats .stat small { display: block; font-size: 12px; font-weight: 700; color: #8A96AB; }
</style>`);
