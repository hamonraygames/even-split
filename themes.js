// Theme art is drawn in unit coordinates around (0, 0): 1 is a cell for ground, rocks, springs and pipes, and half a house for houses.
const { THEMES, Art } = (() => {
  const P = (d) => new Path2D(d);

  function fill(g, colour, path) { g.fillStyle = colour; g.fill(path); }
  function stroke(g, colour, width, path) { g.strokeStyle = colour; g.lineWidth = width; g.stroke(path); }
  function both(g, colour, edge, width, path) { fill(g, colour, path); stroke(g, edge, width, path); }
  function disc(g, colour, x, y, r) { g.fillStyle = colour; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }

  const ring = (r) => P(`M${r} 0A${r} ${r} 0 1 1 ${-r} 0A${r} ${r} 0 1 1 ${r} 0Z`);
  const around = (n, f) => P(Array.from({ length: n }, (_, i) => f((i * 2 * Math.PI) / n)).join(''));
  const at = (a, r) => `${(Math.cos(a) * r).toFixed(3)} ${(Math.sin(a) * r).toFixed(3)}`;

  const CLASSIC_WALL = P('M-.76-.5H.76Q.96-.5.96-.3V.7Q.96.9.76.9H-.76Q-.96.9-.96.7V-.3Q-.96-.5-.76-.5Z');
  const PLANT_ROOF = P('M-1-.5V-1L0-.5V-1L1-.5Z');
  const CLEANER_ROOF = P('M-.8-.5A.8.8 0 0 1 .8-.5Z');

  const BOULDERS = [
    { fill: '#9AA7A0', edge: '#6B7A74', body: P('M12 74L24 40L44 20L66 30L86 74Z'), facet: P('M44 20L66 30L86 74L58 74L50 44Z'), cracks: P('M30 52l10 6M44 20l-2 18') },
    { fill: '#9EA9A0', edge: '#6E7B73', body: P('M24 74L32 34L52 12L70 38L78 74Z'), facet: P('M52 12L70 38L78 74L56 74L52 40Z'), cracks: P('M36 50l10 4M52 12l-4 20') },
    { fill: '#97A49D', edge: '#697871', body: P('M6 74L18 50L40 40L66 44L84 56L94 74Z'), facet: P('M40 40L66 44L84 56L94 74L60 74Z'), cracks: P('M24 58l10 4M66 44l-4 12') },
    { fill: '#9CA89F', edge: '#6C7A72', body: P('M8 74L14 54L28 46L42 74ZM36 74L46 38L64 22L84 40L92 74Z'), facet: P('M64 22L84 40L92 74L66 74L62 44Z'), cracks: P('M18 62l6 4M50 48l8 6') },
    { fill: '#98A59E', edge: '#6A7972', body: P('M14 74L22 46L50 26L62 34L88 74Z'), facet: P('M50 26L62 34L88 74L56 74Z'), cracks: P('M28 56l10 6M50 26l-2 16') },
  ];

  const TUFT = P('M-.02.07Q-.04-.02-.11-.06M0 .07V-.11M.02.07Q.04-.02.11-.06');
  const PETALS = around(5, (a) => { const x = Math.cos(a) * 0.05, y = Math.sin(a) * 0.05; return `M${x + 0.035} ${y}A.035 .035 0 1 1 ${x - 0.035} ${y}A.035 .035 0 1 1 ${x + 0.035} ${y}Z`; });
  const MOSS = P('M10 76Q14 62 24 68Q30 58 40 68Q50 62 56 70Q68 60 74 69Q86 62 90 76Z');
  const meadow = {
    wall: CLASSIC_WALL,
    roof: P('M-1.2-.46L-.2-1.2Q0-1.32.2-1.2L1.2-.46Q1.16-.3.95-.36H-.95Q-1.16-.3-1.2-.46Z'),
    timber: P('M-.78-.4V.82M.78-.4V.82'),
    box: P('M-.94.92Q-.9.6-.72.72Q-.6.6-.5.92ZM.94.92Q.9.6.72.72Q.6.6.5.92Z'),
    shingles: P('M-.72-.62q.18.16.36 0q.18.16.36 0q.18.16.36 0q.18.16.36 0M-.36-.88q.18.16.36 0q.18.16.36 0'),
    chimney: P('M.42-1.28H.7V-.74L.42-.94Z'),
    wallTrim(g) {
      stroke(g, '#C99B6B', 0.14, this.timber);
      fill(g, '#5FAE4A', this.box);
      disc(g, '#FF7FB5', -0.72, 0.72, 0.08); disc(g, '#FFD23F', 0.72, 0.72, 0.08);
    },
    roofTrim(g) {
      stroke(g, 'rgba(0,0,0,.22)', 0.06, this.shingles);
      both(g, '#C9785A', '#7A3F2A', 0.08, this.chimney);
    },
    rock(g, v) {
      const r = BOULDERS[Math.floor(v * BOULDERS.length)];
      g.scale(0.011, 0.011); g.translate(-50, -47);
      both(g, r.fill, r.edge, 5, r.body);
      fill(g, 'rgba(255,255,255,.18)', r.facet);
      stroke(g, r.edge, 3.5, r.cracks);
      both(g, '#7DBB58', '#4F8A3A', 3, MOSS);
    },
    stones: around(9, (a) => `M${at(a, 0.34)}L${at(a, 0.43)}`),
    stoneRing: ring(0.42),
    spring(g) { both(g, '#B4BDB8', '#6B7A74', 0.04, this.stoneRing); stroke(g, '#6B7A74', 0.035, this.stones); },
    pipe(g, x, built) {
      g.fillStyle = built ? '#5E3420' : '#9A5B3C'; g.fillRect(x - 0.1, -0.28, 0.2, 0.56);
      g.fillStyle = built ? '#B07A5A' : '#EDBE9B'; g.fillRect(x - 0.06, -0.24, 0.12, 0.48);
    },
    ground(g, v) {
      if (v < 0.45) stroke(g, '#86B863', 0.035, TUFT);
      else if (v < 0.7) { fill(g, v < 0.58 ? '#FFFFFF' : '#F9A8CB', PETALS); disc(g, '#F2B632', 0, 0, 0.03); }
    },
  };

  const DUNE = P('M-.2.02Q-.1-.07 0 .02T.2.02M-.1.1Q0 .03.1.1');
  const CACTUS = P('M0 .14V-.14M0 .04H-.09V-.05M0 0H.09V-.09');
  const sunset = {
    wall: P('M-.92-.5H.92L1.02.9H-1.02Z'),
    roof: P('M0-1.3Q-.25-.74-1.2-.56L-1.14-.36Q-.9-.18-.68-.36Q-.45-.18-.22-.36Q0-.18.22-.36Q.45-.18.68-.36Q.9-.18 1.14-.36L1.2-.56Q.25-.74 0-1.3Z'),
    stripes: P('M0-1.3Q-.12-.8-.68-.62V-.36Q-.45-.18-.22-.36V-.62Q-.06-.8 0-1.3ZM0-1.3Q.12-.8.68-.62V-.36Q.45-.18.22-.36V-.62Q.06-.8 0-1.3Z'),
    flaps: P('M-.8.9L-.98.9L-.9-.1ZM.8.9L.98.9L.9-.1Z'),
    flag: P('M0-1.54L.34-1.42L0-1.3Z'),
    wallTrim(g) { fill(g, '#F0B48A', this.flaps); },
    roofTrim(g) { fill(g, 'rgba(255,255,255,.4)', this.stripes); both(g, '#FFB03A', '#7A4A2A', 0.06, this.flag); },
    mesas: [P('M-.44.32L-.36.02H-.28L-.22-.3H.1L.16-.06H.32L.44.32Z'), P('M-.44.32L-.38-.02H-.16L-.1-.36H.26L.34.04L.42.32Z')],
    strata: P('M-.22-.14H.1M-.32.08H.3M-.36.2H.36'),
    rock(g, v) { both(g, '#CF7650', '#7F3D35', 0.055, this.mesas[v < 0.5 ? 0 : 1]); stroke(g, '#F0A673', 0.045, this.strata); },
    rays: around(12, (a) => `M${at(a - 0.2, 0.35)}L${at(a, 0.48)}L${at(a + 0.2, 0.35)}Z`),
    spring(g) { both(g, '#FFB03A', '#C2622F', 0.025, this.rays); },
    leaf: P('M0-.22Q.02-.4.2-.4Q.18-.24 0-.22Z'),
    pipe(g, x, built) {
      g.fillStyle = built ? '#43261F' : '#7A5230';
      for (let i = -1; i <= 1; i += 2) { g.beginPath(); g.ellipse(x + i * 0.2, 0, 0.045, 0.27, 0, 0, 7); g.fill(); }
      if (built) return;
      g.translate(x, 0); both(g, '#7FA650', '#4C6B2E', 0.025, this.leaf);
    },
    ground(g, v) {
      if (v < 0.5) stroke(g, '#EDB27E', 0.03, DUNE);
      else if (v < 0.62) stroke(g, '#8FA863', 0.06, CACTUS);
    },
  };

  const SPARK = P('M0-.1Q.015-.015.1 0Q.015.015 0 .1Q-.015.015-.1 0Q-.015-.015 0-.1Z');
  const MOON = P('M.04-.1A.1.1 0 1 0 .1.05A.08.08 0 0 1 .04-.1Z');
  const night = {
    wall: CLASSIC_WALL,
    roof: P('M0-1.36L.42-.78L1.22-.4H-1.22L-.42-.78Z'),
    window: P('M-.76.76V0Q-.76-.36 0-.36T.76 0V.76Z'),
    roofMoon: P('M.06-.92A.17.17 0 1 0 .17-.64A.15.15 0 0 1 .06-.92Z'),
    wallTrim(g) { both(g, '#FFF0B8', '#E5B94A', 0.05, this.window); },
    roofTrim(g) {
      fill(g, '#FFF0B8', this.roofMoon);
      for (let i = -1; i <= 1; i += 2) { disc(g, 'rgba(255,214,102,.3)', i * 1.12, -0.18, 0.26); disc(g, '#FFD666', i * 1.12, -0.18, 0.12); }
    },
    shards: P('M-.4.32L-.36.02L-.24-.1L-.14.32ZM-.18.32L-.14-.26L.02-.42L.16-.22L.18.32ZM.14.32L.24 0L.34-.08L.42.32Z'),
    facets: P('M.02-.42L.16-.22L.18.32H.04ZM-.24-.1L-.14.32H-.22ZM.34-.08L.42.32H.32Z'),
    rock(g) { both(g, '#7F78B5', '#C4BCF2', 0.035, this.shards); fill(g, '#57508C', this.facets); },
    halo: ring(0.44),
    orbit: ring(0.4),
    spring(g) {
      fill(g, 'rgba(233,238,245,.22)', this.halo); stroke(g, '#E9EEF5', 0.025, this.orbit);
      for (let i = 0; i < 4; i++) { g.rotate(Math.PI / 2); g.translate(0.29, 0.29); fill(g, '#FFF0B8', SPARK); g.translate(-0.29, -0.29); }
    },
    pipe(g, x, built) {
      for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j += 2) disc(g, built ? '#6F7FA8' : '#FFE9A8', x + i * 0.25, j * 0.21, built ? 0.022 : 0.034);
    },
    ground(g, v) {
      if (v < 0.35) fill(g, '#8E9CC6', SPARK);
      else if (v < 0.7) disc(g, '#5F6F9C', 0, 0, 0.022);
      else if (v < 0.76) fill(g, '#C9C6A8', MOON);
    },
  };

  const SPRINKLE = P('M-.05 0H.05');
  const SPRINKLES = ['#FF7FB5', '#8C7BE0', '#4DBFB0', '#FFB03A', '#FFFFFF'];
  const candy = {
    wall: P('M-1.04-.5H1.04L.82.9H-.82Z'),
    roof: P('M-1.05-.36C-1.36-.42-1.3-.85-.94-.82C-.95-1.08-.62-1.18-.44-1.06C-.3-1.34.3-1.34.44-1.06C.62-1.18.95-1.08.94-.82C1.3-.85 1.36-.42 1.05-.36Q.8-.2.55-.36Q.28-.2 0-.36Q-.28-.2-.55-.36Q-.8-.2-1.05-.36Z'),
    pleats: P('M-.78-.4L-.62.82M-.4-.4L-.32.82M0-.4V.82M.4-.4L.32.82M.78-.4L.62.82'),
    toppings: P('M-.7-.6l.12-.08M-.3-.86l.1.1M.2-.6l.14.04M.62-.78l.06-.12M-.2-.5l.1-.06'),
    stem: P('M0-1.36Q.04-1.52.18-1.54'),
    wallTrim(g) { stroke(g, '#FFD3E8', 0.07, this.pleats); },
    roofTrim(g) {
      stroke(g, '#FFFFFF', 0.09, this.toppings);
      stroke(g, '#5E8A3A', 0.06, this.stem);
      disc(g, '#8E1F45', 0, -1.24, 0.19); disc(g, '#E0386E', 0, -1.24, 0.14);
    },
    drop: P('M-.42.28C-.36-.5.2-.5.22.28Q.22.34.14.34H-.34Q-.42.34-.42.28Z'),
    smallDrop: P('M.1.3C.12-.14.42-.14.44.3Q.44.34.4.34H.14Q.1.34.1.3Z'),
    sugar: P('M-.22-.06h.001M-.06-.16h.001M.04.02h.001M-.28.14h.001M-.12.12h.001M.06.2h.001M.26.1h.001M.34.2h.001M.24.24h.001'),
    rock(g, v) {
      both(g, v < 0.33 ? '#A98BE0' : v < 0.66 ? '#63C2B4' : '#F2A65A', '#7A3A70', 0.045, this.drop);
      both(g, '#FF9CCB', '#7A3A70', 0.045, this.smallDrop);
      stroke(g, 'rgba(255,255,255,.75)', 0.045, this.sugar);
    },
    donut: ring(0.43),
    icing: around(16, (a) => `M${at(a, 0.37)}L${at(a + 0.12, 0.4)}`),
    spring(g) { both(g, '#FF9CCB', '#A0522D', 0.04, this.donut); stroke(g, '#FFFFFF', 0.03, this.icing); },
    pipe(g, x, built) {
      g.fillStyle = built ? '#A8568F' : '#FF7FB5';
      g.beginPath();
      for (let i = -1; i <= 1; i++) { const s = x + i * 0.25; g.moveTo(s - 0.12, 0.19); g.lineTo(s, 0.19); g.lineTo(s + 0.12, -0.19); g.lineTo(s, -0.19); }
      g.fill();
    },
    ground(g, v) {
      if (v > 0.75) return;
      g.rotate(v * 40);
      stroke(g, SPRINKLES[Math.floor(v * 100) % SPRINKLES.length], 0.045, SPRINKLE);
    },
  };

  const PLUS = P('M-.06 0H.06M0-.06V.06');
  const mono = {
    wall: P('M-.96-.5H.96V.9H-.96Z'),
    roof: P('M-1.12-1.28L1.12-.74V-.42H-1.12Z'),
    hatch: P('M.68.84L.9.62M.68.6L.9.38M.68.36L.9.14M.68.12L.9-.1M.68-.12L.9-.34'),
    ribs: P('M-.75-1.12V-.48M-.38-1.02V-.48M0-.94V-.48M.38-.84V-.48M.75-.76V-.48'),
    wallTrim(g) { stroke(g, '#B5B5B5', 0.04, this.hatch); },
    roofTrim(g) { stroke(g, 'rgba(255,255,255,.55)', 0.05, this.ribs); },
    top: P('M0-.4L.36-.2L0 0L-.36-.2Z'),
    left: P('M-.36-.2L0 0V.4L-.36.2Z'),
    right: P('M.36-.2L0 0V.4L.36.2Z'),
    rock(g) {
      both(g, '#D4D4D4', '#333', 0.04, this.top); both(g, '#9A9A9A', '#333', 0.04, this.left); both(g, '#6A6A6A', '#333', 0.04, this.right);
    },
    plate: P('M-.4-.4H.4V.4H-.4Z'),
    bolts: P('M-.31-.31h.001M.31-.31h.001M-.31.31h.001M.31.31h.001'),
    spring(g) { both(g, '#FFFFFF', '#222', 0.04, this.plate); stroke(g, '#222', 0.07, this.bolts); },
    pipe(g, x, built) {
      g.fillStyle = built ? '#222' : '#555';
      g.fillRect(x - 0.08, -0.3, 0.06, 0.6); g.fillRect(x + 0.02, -0.3, 0.06, 0.6);
    },
    ground(g) { stroke(g, '#C2C2C2', 0.02, PLUS); },
  };

  const FAN = P('M-.15.08A.15.15 0 0 1 .15.08M-.1.08A.1.1 0 0 1 .1.08M-.05.08A.05.05 0 0 1 .05.08');
  const gold = {
    wall: P('M-.94-.5H.94V.7H1.06V.9H-1.06V.7H-.94Z'),
    roof: P('M-1.2-.4V-.6L0-1.3L1.2-.6V-.4Z'),
    columns: P('M-.84-.36V.66M-.7-.36V.66M.7-.36V.66M.84-.36V.66'),
    cornice: P('M-1.1-.58H1.1'),
    wallTrim(g) { stroke(g, '#E3B93E', 0.08, this.columns); },
    roofTrim(g) {
      stroke(g, '#FFE9A0', 0.07, this.cornice);
      disc(g, '#FFE9A0', 0, -0.84, 0.13);
      for (let i = -1; i <= 1; i++) { const y = i ? -0.68 : -1.36; disc(g, '#8A6100', i * 1.14, y, 0.15); disc(g, '#FFD34D', i * 1.14, y, 0.1); }
    },
    marble: P('M-.42.32L-.38-.02L-.14-.34L.18-.3L.38-.04L.42.32Z'),
    shade: P('M.18-.3L.38-.04L.42.32H.1L.04-.04Z'),
    veins: P('M-.14-.34L-.1-.1L-.24.08L-.16.3M-.1-.1L.04-.04L.1.3M.04-.04L.18-.3'),
    rock(g) { both(g, '#F7F1E3', '#8F7640', 0.05, this.marble); fill(g, '#DCCFB2', this.shade); stroke(g, '#D9A51E', 0.035, this.veins); },
    medal: ring(0.42),
    beads: around(16, (a) => `M${at(a, 0.39)}h.001`),
    spring(g) { both(g, '#D9A51E', '#8A6100', 0.035, this.medal); stroke(g, '#FFF1C2', 0.06, this.beads); },
    pipe(g, x, built) {
      for (let i = -1; i <= 1; i += 2) {
        g.fillStyle = built ? '#4A3500' : '#8A6100'; g.fillRect(x + i * 0.13 - 0.05, -0.28, 0.1, 0.56);
        g.fillStyle = built ? '#A37F2A' : '#FFD34D'; g.fillRect(x + i * 0.13 - 0.025, -0.255, 0.05, 0.51);
      }
      for (let j = -1; j <= 1; j += 2) disc(g, built ? '#A37F2A' : '#FFE9A0', x, j * 0.21, 0.045);
    },
    ground(g, v) { if (v < 0.6) stroke(g, '#E8CC7A', 0.02, FAN); },
  };

  const BITS = [P('M-.04-.07H.04V.07H-.04Z'), P('M-.04-.04L0-.07V.07M-.04.07H.04')];
  const PROMPT = P('M-.12-.07L-.04 0L-.12 .07M.01 .08H.12');
  const hacker = {
    wall: P('M-.96-.5H.96V.74H.4V.9H-.4V.74H-.96Z'),
    roof: P('M-1.1-.42V-.8L-.8-1.12H.8L1.1-.8V-.42Z'),
    screen: P('M-.8-.36H.8V.6H-.8Z'),
    scanlines: P('M-.76-.2H.76M-.76 0H.76M-.76.2H.76M-.76.4H.76'),
    vents: P('M-.75-.62H.1M-.75-.84H.1'),
    wallTrim(g) { both(g, '#C4FFDD', '#00E676', 0.05, this.screen); stroke(g, 'rgba(0,120,60,.16)', 0.05, this.scanlines); },
    roofTrim(g) { stroke(g, 'rgba(0,0,0,.4)', 0.07, this.vents); disc(g, '#39FF9C', 0.48, -0.73, 0.1); disc(g, '#5CF2FF', 0.78, -0.73, 0.1); },
    pins: P('M-.2-.4V.4M0-.4V.4M.2-.4V.4M-.4-.2H.4M-.4 0H.4M-.4.2H.4'),
    chip: P('M-.3-.3H.3V.3H-.3Z'),
    core: P('M-.14-.14H.14V.14H-.14Z'),
    rock(g, v) {
      stroke(g, '#3E8F6B', 0.06, this.pins);
      both(g, '#10261C', '#3E8F6B', 0.04, this.chip);
      stroke(g, v < 0.5 ? '#39FF9C' : '#5CF2FF', 0.03, this.core);
    },
    hex: P('M.46 0L.23.398H-.23L-.46 0L-.23-.398H.23Z'),
    nodes: around(6, (a) => `M${at(a, 0.46)}h.001`),
    spring(g) { both(g, '#0A2A1C', '#39FF9C', 0.03, this.hex); stroke(g, '#5CF2FF', 0.08, this.nodes); },
    pipe(g, x, built) {
      g.fillStyle = built ? '#5CF2FF' : '#B6FFD8';
      for (let i = -1; i <= 1; i += 2) { g.fillRect(x - 0.22, i * 0.21 - 0.015, 0.16, 0.03); g.fillRect(x + 0.04, i * 0.21 - 0.015, 0.04, 0.03); }
    },
    ground(g, v) {
      if (v < 0.75) stroke(g, v < 0.15 ? '#1F7A4D' : '#12432C', 0.022, BITS[Math.floor(v * 100) % 2]);
      else if (v < 0.8) stroke(g, '#1B6A75', 0.025, PROMPT);
    },
  };

  const FLAKE = around(6, (a) => `M0 0L${at(a, 0.1)}`);
  const winter = {
    wall: CLASSIC_WALL,
    roof: P('M-1.2-.4L0-1.3L1.2-.4Z'),
    snow: P('M-1.26-.42Q-1.2-.7-.9-.8L-.1-1.36Q0-1.42.1-1.36L.9-.8Q1.2-.7 1.26-.42Q1.1-.36.98-.52Q.8-.62.66-.66Q.5-.52.36-.82Q.2-.72 0-1Q-.2-.72-.36-.82Q-.5-.52-.66-.66Q-.8-.62-.98-.52Q-1.1-.36-1.26-.42Z'),
    logs: P('M-.9-.12H-.72M-.9.2H-.72M-.9.52H-.72M.72-.12H.9M.72.2H.9M.72.52H.9'),
    drift: P('M-1.06.96Q-.9.62-.5.8Q0 .66.5.8Q.9.62 1.06.96Z'),
    wallTrim(g) { stroke(g, '#B08A66', 0.1, this.logs); fill(g, '#FFFFFF', this.drift); },
    roofTrim(g) { both(g, '#FFFFFF', '#7FA3C4', 0.06, this.snow); },
    arms: P('M-.2.02L-.4-.12M-.34-.08L-.36-.2M.2.02L.4-.12M.34-.08L.36-.2'),
    scarf: P('M-.15-.06Q0 .04.15-.06M.08-.02L.13.12'),
    nose: P('M0-.2L.14-.16L0-.13Z'),
    rock(g) {
      stroke(g, '#7A5638', 0.035, this.arms);
      for (const [y, r] of [[0.16, 0.25], [-0.2, 0.17]]) { disc(g, '#54789C', 0, y, r + 0.02); disc(g, '#FFFFFF', 0, y, r - 0.02); }
      stroke(g, '#3F86C9', 0.07, this.scarf);
      fill(g, '#F2812B', this.nose);
      for (const [x, y] of [[-0.06, -0.25], [0.06, -0.25], [0, 0.14], [0, 0.26]]) disc(g, '#22384F', x, y, 0.022);
    },
    ice: ring(0.42),
    shine: around(8, (a) => `M${at(a, 0.35)}L${at(a, 0.4)}`),
    spring(g) { both(g, '#FFFFFF', '#7FA3C4', 0.035, this.ice); stroke(g, '#9CC4E4', 0.045, this.shine); },
    pipe(g, x, built) {
      g.fillStyle = built ? '#8FA9C2' : '#FFFFFF';
      for (let i = -1; i <= 1; i += 2) { g.beginPath(); g.ellipse(x + i * 0.18, -0.2, 0.12, 0.045, 0, 0, 7); g.fill(); }
    },
    ground(g, v) {
      if (v < 0.35) stroke(g, '#FFFFFF', 0.025, FLAKE);
      else if (v < 0.75) disc(g, '#FFFFFF', 0, 0, 0.035);
    },
  };

  const HOLLY = P('M0 0Q-.06-.07-.14-.05Q-.11.03 0 0ZM0 0Q.06-.07.14-.05Q.11.03 0 0Z');
  const christmas = {
    wall: CLASSIC_WALL,
    roof: P('M-1.2-.42L-.1-1.24Q0-1.32.1-1.24L1.2-.42Q1.1-.32.95-.36H-.95Q-1.1-.32-1.2-.42Z'),
    canes: P('M-.8-.34V.8M.8-.34V.8'),
    stripes: P('M-.87-.1L-.73-.2M-.87.18L-.73.08M-.87.46L-.73.36M-.87.74L-.73.64M.73-.1L.87-.2M.73.18L.87.08M.73.46L.87.36M.73.74L.87.64'),
    snow: P('M-.52-.94L-.1-1.28Q0-1.36.1-1.28L.52-.94Q.4-.78.26-.94Q.12-.7 0-.92Q-.14-.76-.26-.94Q-.4-.78-.52-.94Z'),
    wire: P('M-1.02-.36Q-.76-.18-.5-.36Q-.25-.18 0-.36Q.25-.18.5-.36Q.76-.18 1.02-.36'),
    wallTrim(g) { stroke(g, '#FFFFFF', 0.2, this.canes); stroke(g, '#D8404C', 0.07, this.stripes); },
    roofTrim(g) {
      both(g, '#FFFFFF', '#B7C9D6', 0.05, this.snow);
      stroke(g, '#0C3226', 0.045, this.wire);
      for (let i = -2; i < 2; i++) { disc(g, '#8A6100', i * 0.5 + 0.25, -0.25, 0.1); disc(g, '#FFE27A', i * 0.5 + 0.25, -0.25, 0.07); }
    },
    trunk: P('M-.06.24H.06V.4H-.06Z'),
    tree: P('M0-.36L.2-.1H.12L.29.1H.19L.37.29H-.37L-.19.1H-.29L-.12-.1H-.2Z'),
    tinsel: P('M-.1-.14Q.02-.06.13-.12M-.19.06Q.02.17.2.07M-.27.25Q.02.35.28.24'),
    star: P('M0-.48L.03-.4L.11-.39L.05-.34L.07-.26L0-.3L-.07-.26L-.05-.34L-.11-.39L-.03-.4Z'),
    rock(g, v) {
      fill(g, '#8B5A34', this.trunk);
      both(g, '#57B277', '#08231A', 0.05, this.tree);
      stroke(g, '#FFE9A8', 0.03, this.tinsel);
      const balls = [[-0.06, -0.02, '#FF5C68'], [0.1, 0.01, '#FFFFFF'], [0.12, 0.19, '#FF5C68'], [-0.12, 0.18, '#FFFFFF']];
      for (const [x, y, colour] of balls) disc(g, colour, v < 0.5 ? x : -x, y, 0.035);
      both(g, '#FFD45C', '#8A6100', 0.02, this.star);
    },
    wreath: ring(0.41),
    needles: around(22, (a) => `M${at(a, 0.35)}L${at(a + 0.12, 0.47)}`),
    spring(g) {
      both(g, '#4FA66D', '#08231A', 0.035, this.wreath);
      stroke(g, '#8AD3A2', 0.03, this.needles);
      for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3 + 0.5; disc(g, i % 2 ? '#FFD45C' : '#FF5C68', Math.cos(a) * 0.41, Math.sin(a) * 0.41, 0.04); }
    },
    pipe(g, x, built) {
      for (let j = -1; j <= 1; j += 2) {
        g.fillStyle = built ? '#3F1212' : '#7A1420'; g.fillRect(x - 0.08, j * 0.235 - 0.05, 0.16, 0.1);
        g.fillStyle = built ? '#B07A6A' : '#E23B4A'; g.fillRect(x - 0.05, j * 0.235 - 0.03, 0.1, 0.06);
      }
    },
    ground(g, v) {
      if (v < 0.3) stroke(g, 'rgba(255,255,255,.3)', 0.02, FLAKE);
      else if (v < 0.5) disc(g, 'rgba(255,255,255,.35)', 0, 0, 0.025);
      else if (v < 0.62) { fill(g, '#4FA66D', HOLLY); disc(g, '#FF5C68', -0.02, 0.015, 0.025); disc(g, '#FF5C68', 0.03, 0.02, 0.025); }
    },
  };

  const GRID = P('M-.5 0H.5M0-.5V.5');
  const blueprint = {
    wall: P('M-.96-.5H.96V.9H-.96Z'),
    roof: P('M-1.12-.42L0-1.2L1.12-.42Z'),
    sizes: P('M-.82.62V.78M.82.62V.78M-.82.7H.82'),
    beams: P('M0-1.1V-.46M-.56-.8V-.46M.56-.8V-.46'),
    wallTrim(g) { stroke(g, '#6FA0DC', 0.045, this.sizes); },
    roofTrim(g) { stroke(g, 'rgba(255,255,255,.8)', 0.05, this.beams); },
    box: P('M-.34-.34H.34V.34H-.34Z'),
    cross: P('M-.34-.34L.34.34M.34-.34L-.34.34'),
    rock(g) { both(g, '#173F78', '#DCE9FA', 0.04, this.box); stroke(g, '#8DB6EA', 0.025, this.cross); },
    dial: ring(0.4),
    ticks: around(12, (a) => `M${at(a, 0.4)}L${at(a, 0.47)}`),
    spring(g) { stroke(g, '#DCE9FA', 0.025, this.dial); stroke(g, '#DCE9FA', 0.03, this.ticks); },
    pipe(g, x, built) {
      g.fillStyle = built ? '#8DB6EA' : '#3E6FB3';
      for (let i = -2; i <= 2; i++) g.fillRect(x + i * 0.2 - 0.012, -0.19, 0.024, i % 2 ? 0.06 : 0.1);
    },
    ground(g) { stroke(g, 'rgba(255,255,255,.13)', 0.015, GRID); },
  };

  const simple = {
    wall: P('M-.96-.5H.96V.9H-.96Z'),
    roof: P('M-1.12-.42L0-1.2L1.12-.42Z'),
    wallTrim() {}, roofTrim() {},
    rock(g) { both(g, '#B8C2CF', '#8895A7', 0.06, ring(0.4)); },
    spring() {}, pipe() {}, ground() {},
  };

  // bed is the ground a pipe lies on; cap is how pipes end and turn.
  const THEMES = [
    { id: 'simple', name: 'Simple', price: 0, art: simple, cap: 'round', bg: '#F4F6FA', bed: '#F4F6FA', text: '#24324A', dot: 'rgba(36,50,74,.12)', pipeEdge: '#6B778C', pipe: '#C9D3E0', built: '#24324A', builtPipe: '#8A96AB', house: '#fff', houseInk: '#24324A', shade: 'rgba(36,50,74,.82)' },
    { id: 'meadow', name: 'Meadow', art: meadow, cap: 'round', bg: '#CFE8B5', bed: '#B9D69B', text: '#24324A', dot: 'rgba(36,50,74,.12)', pipeEdge: '#9A5B3C', pipe: '#DDAA86', built: '#5E3420', builtPipe: '#B07A5A', house: '#FFFBF0', houseInk: '#24324A', shade: 'rgba(36,50,74,.82)' },
    { id: 'sunset', name: 'Sunset', price: 10, art: sunset, cap: 'round', bg: '#FFD3A5', bed: '#F3BE8C', text: '#4A2A3A', dot: 'rgba(74,42,58,.15)', pipeEdge: '#7A5230', pipe: '#B7A068', built: '#43261F', builtPipe: '#8A7448', house: '#FFF6EC', houseInk: '#4A2A3A', shade: 'rgba(74,42,58,.82)' },
    { id: 'night', name: 'Night', price: 25, art: night, cap: 'round', bg: '#1E2A44', bed: '#33446F', text: '#E9EEF5', dot: 'rgba(255,255,255,.14)', pipeEdge: '#8C9BD6', pipe: '#4A5878', built: '#070B14', builtPipe: '#36425C', house: '#46558A', houseInk: '#1E2A44', shade: '#3B4C73' },
    { id: 'candy', name: 'Candy', price: 45, art: candy, cap: 'round', bg: '#FFD6EC', bed: '#FFC0E0', text: '#5A2D5A', dot: 'rgba(90,45,90,.15)', pipeEdge: '#B05A9A', pipe: '#FFF5FA', built: '#7A3A70', builtPipe: '#D27FBA', house: '#fff', houseInk: '#5A2D5A', shade: 'rgba(90,45,90,.82)' },
    { id: 'mono', name: 'Mono', price: 70, art: mono, cap: 'square', bg: '#E6E6E6', bed: '#F6F6F6', text: '#222', dot: 'rgba(0,0,0,.14)', pipeEdge: '#555', pipe: '#A8A8A8', built: '#222', builtPipe: '#777', house: '#fff', houseInk: '#222', shade: 'rgba(34,34,34,.82)' },
    { id: 'gold', name: 'Gold', art: gold, cap: 'round', bg: '#FFF1C2', bed: '#F5DF9C', text: '#5A4300', dot: 'rgba(90,67,0,.15)', pipeEdge: '#B8860B', pipe: '#DDD1B8', built: '#6B4E00', builtPipe: '#C9A13A', house: '#FFFDF3', houseInk: '#5A4300', shade: 'rgba(90,67,0,.82)' },
    { id: 'winter', name: 'Winter', art: winter, cap: 'round', bg: '#D3E5F3', bed: '#BFD6E9', text: '#1F3A56', dot: 'rgba(31,58,86,.16)', pipeEdge: '#54789C', pipe: '#E6F0F8', built: '#22384F', builtPipe: '#7E98B2', house: '#FFFDF8', houseInk: '#1F3A56', shade: 'rgba(31,58,86,.85)' },
    { id: 'blueprint', name: 'Blueprint', art: blueprint, cap: 'square', bg: '#1F5091', bed: '#1A4580', text: '#FFFFFF', dot: 'rgba(255,255,255,.3)', pipeEdge: '#8DB6EA', pipe: '#E3EEFB', built: '#0B2850', builtPipe: '#A9C3E4', house: '#F4F8FE', houseInk: '#123763', shade: '#0E2F5C' },
    { id: 'christmas', name: 'Christmas', christmas: true, art: christmas, cap: 'round', bg: '#1B4A3B', bed: '#143B2F', text: '#FFF6E0', dot: 'rgba(255,246,224,.28)', pipeEdge: '#D9A93F', pipe: '#FFF6EA', built: '#6E2323', builtPipe: '#D9B8A0', house: '#FFF9EE', houseInk: '#24324A', shade: '#0A281E' },
    { id: 'hacker', name: 'Hacker', price: 120, secret: true, art: hacker, cap: 'square', font: '"JetBrains Mono", Vazirmatn, monospace', bg: '#050B08', bed: '#0A1A12', text: '#39FF9C', dot: 'rgba(57,255,156,.3)', pipeEdge: '#00C46A', pipe: '#06281A', built: '#14808F', builtPipe: '#1C4A50', house: '#12301F', houseInk: '#04140C', shade: '#0F4A30' },
  ];
  for (const t of THEMES) t.font ||= 'Nunito, Vazirmatn, sans-serif';

  function place(g, x, y, size) {
    g.save();
    g.translate(x, y); g.scale(size, size);
    g.lineCap = 'round'; g.lineJoin = 'round';
  }

  const scatter = (x, y) => { const s = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453; return s - Math.floor(s); };

  // Decoration sits on cell corners, where no pipe runs, and goes on past the board to the screen edges.
  function ground(g, theme, w, h, cell, ox, oy, cols, rows) {
    for (let x = -Math.ceil(ox / cell); ox + x * cell < w; x++) for (let y = -Math.ceil(oy / cell); oy + y * cell < h; y++) {
      place(g, ox + x * cell, oy + y * cell, cell);
      theme.art.ground(g, scatter(x + 50, y + 50));
      g.restore();
    }
    for (let x = 0; x < cols; x++) for (let y = 0; y < rows; y++) disc(g, theme.dot, ox + (x + 0.5) * cell, oy + (y + 0.5) * cell, cell * 0.05);
  }

  function rock(g, theme, cx, cy, cell, x, y) {
    place(g, cx, cy, cell);
    theme.art.rock(g, scatter(x, y));
    g.restore();
  }

  function spring(g, theme, x, y, cell, water, edge) {
    place(g, x, y, cell);
    theme.art.spring(g);
    g.restore();
    g.fillStyle = water; g.strokeStyle = edge; g.lineWidth = cell * 0.05;
    g.beginPath(); g.arc(x, y, cell * 0.32, 0, 7); g.fill(); g.stroke();
  }

  // The pattern on a pipe, once for each cell it crosses.
  function pipe(g, theme, x1, y1, x2, y2, cell, built) {
    const cells = Math.max(1, Math.round(Math.hypot(x2 - x1, y2 - y1) / cell));
    for (let i = 0; i < cells; i++) {
      place(g, x1, y1, cell);
      g.rotate(Math.atan2(y2 - y1, x2 - x1));
      theme.art.pipe(g, i + 0.5, built);
      g.restore();
    }
  }

  // A garden has bushes and flowers where a house has its roof.
  const BUSHES = [[-0.62, -0.74, 0.34], [0.62, -0.74, 0.34], [0, -0.86, 0.45]];
  const FLOWERS = [[-0.62, -0.82, '#FF8FC7'], [0, -1, '#FFD23F'], [0.62, -0.82, '#FF8FC7']];

  // kind: 'house', 'garden', 'plant' or 'cleaner'. The roof colours say which water it wants.
  function house(g, theme, x, y, s, kind, roofs, edge) {
    const { art } = theme;
    place(g, x, y, s);
    if (kind === 'plant') { g.fillStyle = edge; g.fillRect(-0.77, -1.25, 0.33, 0.8); }
    fill(g, theme.house, art.wall);
    art.wallTrim(g);
    stroke(g, edge, 0.12, art.wall);
    if (kind === 'garden') {
      for (const [bx, by, r] of BUSHES) { disc(g, '#6CBF4B', bx, by, r); g.stroke(); }
      for (const [fx, fy, colour] of FLOWERS) disc(g, colour, fx, fy, 0.15);
    } else {
      const roof = kind === 'plant' ? PLANT_ROOF : kind === 'cleaner' ? CLEANER_ROOF : art.roof;
      g.save();
      g.clip(roof);
      for (let i = 0; i < roofs.length; i++) { g.fillStyle = roofs[i]; g.fillRect(-1.4 + (i * 2.8) / roofs.length, -1.4, 2.8 / roofs.length + 0.02, 1.3); }
      g.restore();
      stroke(g, edge, 0.12, roof);
      if (kind === 'house') art.roofTrim(g);
    }
    g.restore();
  }

  return { THEMES, Art: { ground, rock, spring, pipe, house } };
})();
const THEME = { ...THEMES[0] };
