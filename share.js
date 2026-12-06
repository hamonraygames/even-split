const SHARE_SIZE = 1080;
const STAR_PATH = new Path2D('M12 4.5l2.2 4.7 5 .6-3.7 3.4 1 5-4.5-2.5-4.5 2.5 1-5-3.7-3.4 5-.6z');
const FONT = 'ui-rounded, "SF Pro Rounded", system-ui, sans-serif';

function roundRect(g, x, y, w, h, r, fill) {
  g.fillStyle = fill;
  g.beginPath();
  g.roundRect(x, y, w, h, r);
  g.fill();
}

function text(g, s, x, y, size, colour, weight = 800) {
  g.font = `${weight} ${size}px ${FONT}`;
  g.fillStyle = colour;
  g.textAlign = 'center';
  g.fillText(s, x, y);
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

  const dpr = canvas.width / W, pad = cell * 0.3;
  const sx = ox - pad, sy = oy - pad, sw = cell * level.cols + 2 * pad, sh = cell * level.rows + 2 * pad;
  const box = { x: 60, y: 60, w: 960, h: 520 };
  const k = Math.min(box.w / sw, box.h / sh);
  g.drawImage(canvas, sx * dpr, sy * dpr, sw * dpr, sh * dpr, box.x + (box.w - sw * k) / 2, box.y + (box.h - sh * k) / 2, sw * k, sh * k);

  roundRect(g, 40, 600, 1000, 440, 48, '#fff');
  text(g, level.name, 540, 685, 64, '#24324A');
  drawStars(g, 540, 700, stars());
  text(g, `${Score.last.score.toLocaleString()} points`, 540, 900, 56, '#E0780C');

  const tiles = statRows().filter((r) => r.label !== 'Gem' || r.value !== '–').slice(0, 4);
  const tw = 220, gap = 16, left = 540 - (tiles.length * tw + (tiles.length - 1) * gap) / 2;
  tiles.forEach((r, i) => {
    const x = left + i * (tw + gap);
    roundRect(g, x, 925, tw, 100, 24, '#F1F5FA');
    text(g, r.value, x + tw / 2, 970, 40, '#24324A');
    text(g, r.label.toUpperCase(), x + tw / 2, 1005, 20, '#6B778C');
  });
  text(g, 'Even Split', 540, 1070, 30, 'rgba(36,50,74,.7)');
  return out;
}

async function shareResult() {
  const blob = await new Promise((done) => shareCanvas().toBlob(done, 'image/png'));
  const file = new File([blob], `even-split-${level.id}.png`, { type: 'image/png' });
  if (navigator.canShare?.({ files: [file] })) {
    try { await navigator.share({ files: [file], title: `Even Split: ${level.name}` }); } catch {}
    return;
  }
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = file.name;
  a.click();
  URL.revokeObjectURL(a.href);
}

addEventListener('DOMContentLoaded', () => {
  el('cardBtn').insertAdjacentHTML('afterend', '<button id="cardShare">Share</button>');
  el('cardShare').onclick = shareResult;
});
document.head.insertAdjacentHTML('beforeend', '<style>#cardShare { background: #E9EEF5; box-shadow: 0 6px 0 #C6D2E3; color: #24324A; }</style>');
