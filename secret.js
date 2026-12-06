// One dot of this level blinks. Catch it once per bit of the code shown in the shop.
const Secret = (() => {
  const LEVEL = 'make-purple';
  const PATH = ['1,1', '3,2', '2,0', '0,1', '3,1', '1,2'];
  let caught = 0;

  const code = () => (LEVELS.findIndex((lv) => lv.id === LEVEL) + 1).toString(2);
  // A pipe over the dot hides it.
  const awake = () => level.id === LEVEL && !solved && !Shop.hasPiece() && !nodesOf(allEdges()).has(PATH[caught]);

  function draw(t) {
    if (!awake()) return;
    const [x, y] = centre(PATH[caught]);
    ctx.globalAlpha = Math.max(0, Math.sin(t * 0.003));
    ctx.fillStyle = '#00C46A';
    circle(x, y, cell * 0.06);
    ctx.fill();
    ctx.globalAlpha = 1;
  }

  function tap(k) {
    if (!awake() || k !== PATH[caught]) return false;
    caught++;
    Sound.play('step', caught);
    say(code().slice(0, caught));
    if (caught === PATH.length) reveal();
    return true;
  }

  function reveal() {
    caught = 0;
    Shop.findPiece();
    Sound.play('win');
    say(level.hint);
    el('secret').style.display = 'flex';
    el('secretShop').onclick = () => { el('secret').style.display = 'none'; Shop.open(); };
  }

  return { code, draw, tap };
})();
