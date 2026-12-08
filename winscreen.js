const jumps = (edges) => edges.filter(([a, b]) => { const [ax, ay] = cellOf(a), [bx, by] = cellOf(b); return Math.abs(ax - bx) + Math.abs(ay - by) === 2; }).length;
const splitCount = (min) => { const edges = [...built, ...strokes.flat()]; return [...nodesOf(edges)].filter((k) => splits(k, edges) >= min).length; };
const gemTaken = () => !!level.gem && allEdges().flat().includes(key(...level.gem));
const lossy = () => ['mills', 'filters', 'painters', 'weirs', 'rain'].some((t) => level[t] && level[t].length !== 0);
const wasted = () => Math.max(0, [...springs.values()].reduce((t, s) => t + s.amount, 0) - [...houses.keys()].reduce((t, k) => t + mixTotal(k), 0));

// One row per resource. Add a new kind here: label, icon (key of ICONS), used(), max/best (optional).
const STATS = [
  { label: 'roads', icon: 'road', used: () => used(), max: () => level.roads, best: () => !level.starBy && level.stars[0] },
  { label: 'forks', icon: 'fork', used: () => splitCount(2), max: () => level.forks, best: () => level.starBy === 'forks' && level.stars[0] },
  { label: 'triples', icon: 'triple', used: () => splitCount(3), max: () => level.triples, best: () => level.starBy === 'triples' && level.stars[0] },
  { label: 'bridges', used: () => jumps(strokes.flat()), show: () => (level.bridges || []).length, best: () => level.starBy === 'bridges' && level.stars[0] },
  { label: 'tunnels', used: () => level.tunnels.length, show: () => (level.tunnels || []).length },
  ...['pumps', 'mills', 'filters', 'painters', 'separators', 'tilts', 'thin', 'weirs', 'rain'].map((t) => ({ label: t, used: () => level[t].length, show: () => (level[t] || []).length })),
];

function statRows() {
  const rows = STATS.filter((s) => s.show ? s.show() : s.max?.() != null || s.used() > 0 || s.best?.() !== undefined && s.best() !== false)
    .map((s) => {
      const max = s.max?.(), best = s.best?.();
      const sub = [max != null ? t('ofN', { n: max }) : '', best ? t('bestN', { n: best }) : ''].filter(Boolean).join(' · ');
      return { label: t(`stat_${s.label}`), value: s.used(), sub, icon: s.icon };
    });
  if (level.gem) rows.push({ label: t('gem'), value: gemTaken() ? '◆' : '–', sub: t(gemTaken() ? 'collected' : 'missed') });
  const w = wasted();
  if (!lossy() && (level.daily || levelIndex >= LEVELS.findIndex((l) => l.id === 'lost-water'))) rows.push({ label: t('wasted'), value: w < 1e-7 ? t('none') : `${Math.round(w * 100)}%`, sub: t(w < 1e-7 ? 'perfect' : 'ofSpring') });
  return rows;
}

const statTile = (r) => `<div class="stat">${r.icon ? `<svg viewBox="0 0 24 24">${ICONS[r.icon]}</svg>` : ''}<b>${r.value}</b><span>${r.label}</span><small>${r.sub}</small></div>`;
const scoreTile = () => { const { score, best, isBest } = Score.last; return `<div class="score"><span>${t('score')}</span><b>${bigNumber(score)}</b><small>${isBest ? t('newBest') : t('best', { n: bigNumber(best) })} · ${t('max', { n: bigNumber(Score.max(level)) })}</small></div>`; };
function countUp(node, to) {
  if (STILL) return;
  const start = performance.now();
  const tick = (now) => {
    const part = Math.min(Math.max(now - start, 0) / 700, 1);
    node.textContent = bigNumber(Math.round(to * (1 - (1 - part) ** 3)));
    if (part < 1) requestAnimationFrame(tick);
  };
  tick(start);
}
const winStats = () => scoreTile() + statRows().map(statTile).join('');

document.head.insertAdjacentHTML('beforeend', `<style>
#card .card { background: linear-gradient(#FFF8DE, #fff 160px); }
#card h1 { background: linear-gradient(#FFB400, #E0780C); -webkit-background-clip: text; background-clip: text; color: transparent; }
#cardStars svg { width: 76px; height: 76px; }
#cardStars svg:nth-child(2) { margin-top: -14px; }
#cardStats { display: grid; grid-template-columns: repeat(auto-fit, minmax(84px, 1fr)); gap: 8px; overflow-y: auto; min-height: 0; }
#cardStats .score { grid-column: 1 / -1; padding: 8px; border-radius: 16px; background: #FFEDB0; text-align: center; }
#cardStats .score span { padding: 0; background: none; font-size: 12px; font-weight: 800; color: #8A6A10; text-transform: uppercase; letter-spacing: .04em; }
#cardStats .score b { display: block; font-size: 34px; line-height: 1.1; color: #24324A; }
#cardStats .score small { font-size: 12px; font-weight: 800; color: #8A6A10; }
#cardStats .stat { position: relative; padding: 8px 6px; border-radius: 16px; background: #F1F5FA; text-align: center; }
#cardStats .stat svg { position: absolute; top: 6px; inset-inline-start: 6px; width: 20px; height: 20px; }
#cardStats .stat b { display: block; font-size: 26px; line-height: 1.1; color: #24324A; }
#cardStats .stat span { display: block; font-size: 12px; font-weight: 800; color: #6B778C; text-transform: uppercase; letter-spacing: .04em; }
#cardStats .stat small { display: block; font-size: 12px; font-weight: 700; color: #8A96AB; }
@media (max-height: 700px) {
  #card { padding-block: 8px 14px; }
  #card .card { flex-flow: row wrap; gap: 6px; padding: 12px 16px 18px; overflow-y: auto; }
  #card .card > * { flex: none; width: 100%; }
  #card p { font-size: 14px; line-height: 1.3; }
  #card h1 { font-size: 22px; }
  #cardStars svg { width: 46px; height: 46px; }
  #cardStars svg:nth-child(2) { margin-top: -8px; }
  #cardStats { grid-template-columns: 1fr 1fr; gap: 6px; overflow: visible; }
  #cardStats .score { padding: 3px; }
  #cardStats .score b { font-size: 24px; line-height: 1; }
  #cardStats .stat { display: grid; grid-template-columns: auto 1fr; align-content: center; column-gap: 6px; padding: 5px 8px; border-radius: 12px; text-align: start; }
  #cardStats .stat:last-child:nth-child(even) { grid-column: 1 / -1; }
  #cardStats .stat svg { display: none; }
  #cardStats .stat b { grid-row: 1 / 3; align-self: center; font-size: 17px; }
  #cardStats .stat :is(span, small) { min-width: 0; padding: 0; font-size: 11px; line-height: 1.2; letter-spacing: 0; text-transform: none; -webkit-hyphens: auto; hyphens: auto; overflow-wrap: anywhere; }
  #cardStats .stat small:empty { display: none; }
  #card button { height: 46px; font-size: 19px; }
  #card .card > :is(#cardShare, #cardRetry) { flex: 1; width: auto; margin-top: 4px; font-size: 17px; }
}
</style>`);
