const SHARE_W = 1080, SHARE_H = 1920;
const STAR_PATH = new Path2D('M12 4.5l2.2 4.7 5 .6-3.7 3.4 1 5-4.5-2.5-4.5 2.5 1-5-3.7-3.4 5-.6z');

function roundRect(g, x, y, w, h, r, fill) {
  g.fillStyle = fill;
  g.beginPath();
  g.roundRect(x, y, w, h, r);
  g.fill();
}

function text(g, s, x, y, size, colour, maxWidth = 940) {
  g.font = `800 ${size}px ${THEME.font}`;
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

// Instagram story. Its buttons cover roughly the top and bottom 220px, so keep content between.
function shareCanvas() {
  const out = document.createElement('canvas');
  out.width = SHARE_W;
  out.height = SHARE_H;
  const g = out.getContext('2d');
  g.fillStyle = THEME.bg;
  g.fillRect(0, 0, SHARE_W, SHARE_H);

  text(g, t('appName'), 540, 320, 112, THEME.text);
  text(g, levelText(level, 'name'), 540, 405, 52, THEME.text);

  const dpr = canvas.width / W;
  const [xs, ys] = [0, 1].map((i) => [...allEdges().flat(), ...springs.keys(), ...houses.keys(), ...devices].map((k) => cellOf(k)[i]));
  const box = { x: 40, y: 460, w: 1000, h: 700 };
  const bw = (Math.max(...xs) - Math.min(...xs) + 1.5) * cell, bh = (Math.max(...ys) - Math.min(...ys) + 1.5) * cell;
  const k = Math.min(box.w / bw, box.h / bh);
  const cx = ox + (Math.min(...xs) + Math.max(...xs) + 1) / 2 * cell, cy = oy + (Math.min(...ys) + Math.max(...ys) + 1) / 2 * cell;
  const x0 = cx - box.w / k / 2, y0 = cy - box.h / k / 2;
  g.save();
  g.beginPath();
  g.roundRect(box.x, box.y, box.w, box.h, 48);
  g.clip();
  g.drawImage(canvas, x0 * dpr, y0 * dpr, box.w / k * dpr, box.h / k * dpr, box.x, box.y, box.w, box.h);
  g.restore();
  g.strokeStyle = THEME.dot;
  g.lineWidth = 4;
  g.beginPath();
  g.roundRect(box.x, box.y, box.w, box.h, 48);
  g.stroke();

  roundRect(g, 40, 1200, 1000, 500, 48, '#fff');
  drawStars(g, 540, 1250, stars());
  text(g, t('points', { n: bigNumber(Score.last.score) }), 540, 1485, 80, '#E0780C');

  const tiles = statRows().filter((r) => r.value !== '–').slice(0, 4);
  const tw = 220, gap = 16, left = 540 - (tiles.length * tw + (tiles.length - 1) * gap) / 2;
  tiles.forEach((r, i) => {
    const x = left + i * (tw + gap);
    roundRect(g, x, 1540, tw, 120, 28, '#F1F5FA');
    text(g, r.value, x + tw / 2, 1598, 48, '#24324A', tw - 20);
    text(g, r.label.toLocaleUpperCase(lang), x + tw / 2, 1638, 22, '#6B778C', tw - 20);
  });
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
