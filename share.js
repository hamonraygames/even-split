const SHARE_SIZE = 1080;
const STAR_PATH = new Path2D('M12 4.5l2.2 4.7 5 .6-3.7 3.4 1 5-4.5-2.5-4.5 2.5 1-5-3.7-3.4 5-.6z');
const FONT = 'ui-rounded, "SF Pro Rounded", system-ui, sans-serif';

function roundRect(g, x, y, w, h, r, fill) {
  g.fillStyle = fill;
  g.beginPath();
  g.roundRect(x, y, w, h, r);
  g.fill();
}

function text(g, s, x, y, size, colour, maxWidth = 940) {
  g.font = `800 ${size}px ${FONT}`;
  g.fillStyle = colour;
  g.textAlign = 'center';
  g.direction = direction();
  g.fillText(s, x, y, maxWidth);
}

function drawStars(g, cx, y, earned) {
  const size = 130;
  [0, 1, 2].forEach((i) => {
    g.save();
    g.translate(cx + (i - 1) * 150 - size / 2, y + (i === 1 ? -14 : 0));
    g.scale(size / 24, size / 24);
    g.fillStyle = i < earned ? '#FFC21A' : '#C6D2E3';
    g.strokeStyle = i < earned ? '#FFC21A' : '#C6D2E3';
    g.lineWidth = 3.2;
    g.lineJoin = 'round';
    g.fill(STAR_PATH);
    g.stroke(STAR_PATH);
    g.restore();
  });
}

function shareCanvas() {
  const out = document.createElement('canvas');
  out.width = out.height = SHARE_SIZE;
  const g = out.getContext('2d');
  g.fillStyle = getComputedStyle(document.body).backgroundColor;
  g.fillRect(0, 0, SHARE_SIZE, SHARE_SIZE);

  const dpr = canvas.width / W;
  const [xs, ys] = [0, 1].map((i) => [...allEdges().flat(), ...springs.keys(), ...houses.keys(), ...devices].map((k) => cellOf(k)[i]));
  const pad = cell * 0.75;
  const x0 = Math.max(0, ox + Math.min(...xs) * cell - pad), x1 = Math.min(W, ox + (Math.max(...xs) + 1) * cell + pad);
  const y0 = Math.max(0, oy + Math.min(...ys) * cell - pad), y1 = Math.min(H, oy + (Math.max(...ys) + 1) * cell + pad);
  const box = { x: 60, y: 60, w: 960, h: 520 };
  const k = Math.min(box.w / (x1 - x0), box.h / (y1 - y0));
  const w = (x1 - x0) * k, h = (y1 - y0) * k;
  g.drawImage(canvas, x0 * dpr, y0 * dpr, (x1 - x0) * dpr, (y1 - y0) * dpr, box.x + (box.w - w) / 2, box.y + (box.h - h) / 2, w, h);

  roundRect(g, 40, 600, 1000, 415, 48, '#fff');
  text(g, levelText(level, 'name'), 540, 672, 64, '#24324A');
  drawStars(g, 540, 690, stars());
  text(g, t('points', { n: bigNumber(Score.last.score) }), 540, 880, 56, '#E0780C');

  const tiles = statRows().filter((r) => r.value !== '–').slice(0, 4);
  const tw = 220, gap = 16, left = 540 - (tiles.length * tw + (tiles.length - 1) * gap) / 2;
  tiles.forEach((r, i) => {
    const x = left + i * (tw + gap);
    roundRect(g, x, 905, tw, 90, 24, '#F1F5FA');
    text(g, r.value, x + tw / 2, 947, 38, '#24324A', tw - 20);
    text(g, r.label.toUpperCase(), x + tw / 2, 981, 20, '#6B778C', tw - 20);
  });
  text(g, t('appName'), 540, 1055, 30, THEME.text);
  return out;
}

async function shareResult() {
  const blob = await new Promise((done) => shareCanvas().toBlob(done, 'image/png'));
  const file = new File([blob], `even-split-${level.id}.png`, { type: 'image/png' });
  if (navigator.canShare?.({ files: [file] })) {
    try { await navigator.share({ files: [file], title: `${t('appName')}: ${levelText(level, 'name')}` }); } catch {}
    return;
  }
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = file.name;
  a.click();
  URL.revokeObjectURL(a.href);
}

addEventListener('DOMContentLoaded', () => {
  el('cardBtn').insertAdjacentHTML('afterend', '<button id="cardShare" data-t="share"></button>');
  el('cardShare').onclick = shareResult;
});
document.head.insertAdjacentHTML('beforeend', '<style>#cardShare { display: none; background: #E9EEF5; box-shadow: 0 6px 0 #C6D2E3; color: #24324A; }</style>');
