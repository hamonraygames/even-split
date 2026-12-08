const store = {
  get: (k, fallback) => { try { const v = localStorage.getItem(`even-split-${k}`); return v === null ? fallback : JSON.parse(v); } catch { return fallback; } },
  set: (k, v) => { try { localStorage.setItem(`even-split-${k}`, JSON.stringify(v)); } catch {} },
};

const Sound = {
  on: store.get('sound', true),
  music: store.get('music', true),
  volume: store.get('volume', 0.3),
  ctx: null,
  master: null,

  start() {
    if (!this.ctx) {
      this.ctx = new (window.AudioContext || window.webkitAudioContext)();
      this.master = this.ctx.createGain();
      this.master.connect(this.ctx.destination);
      // Fade in, so the first note after loading does not thump.
      this.master.gain.setValueAtTime(0, this.ctx.currentTime);
      this.master.gain.linearRampToValueAtTime(this.volume, this.ctx.currentTime + 0.25);
    }
    if (this.ctx.state === 'suspended' && !document.hidden) this.ctx.resume();
  },

  setOn(on) { this.on = on; store.set('sound', on); },
  setMusic(on) { this.music = on; store.set('music', on); },
  setVolume(v) { this.volume = v; store.set('volume', v); if (this.master) this.master.gain.value = v; },

  tone(freq, length, delay = 0, peak = 0.3, type = 'sine', out = this.master) {
    const t = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator(), gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    osc.detune.value = Math.random() * 16 - 8;
    gain.gain.setValueAtTime(0, t);
    gain.gain.linearRampToValueAtTime(peak * (0.85 + Math.random() * 0.3), t + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + length);
    osc.connect(gain).connect(out);
    osc.start(t);
    osc.stop(t + length + 0.05);
    return osc;
  },

  // Never the same variation twice in a row.
  pick(name, count) {
    let i = Math.floor(Math.random() * count);
    if (count > 1 && i === this.last[name]) i = (i + 1) % count;
    return (this.last[name] = i);
  },
  last: {},
  played: {},

  play(name, n = 0) {
    if (!this.on || this.volume <= 0) return;
    // A drag can hit the same limit on every pointer move.
    if (name === 'limit' && Date.now() - this.played.limit < 500) return;
    this.played[name] = Date.now();
    this.start();
    const variants = SOUNDS[name];
    // Each note: [step on the scale, seconds, delay, loudness, wave]
    for (const [step, length, delay = 0, peak = 0.25, type] of variants[this.pick(name, variants.length)](n)) this.tone(pitch(step), length, delay, peak, type);
  },
};

const SCALE = [0, 2, 4, 7, 9];
const pitch = (step) => 262 * 2 ** (Math.floor(step / 5) + SCALE[((step % 5) + 5) % 5] / 12);
const arpeggio = (steps, gap, length, peak) => steps.map((s, i) => [s, length, i * gap, peak]);

const SOUNDS = {
  tap: [() => [[5, 0.06, 0, 0.18]], () => [[6, 0.06, 0, 0.18]], () => [[7, 0.05, 0, 0.16]]],
  pipe: [() => [[0, 0.12]], () => [[2, 0.12]], () => [[1, 0.1, 0, 0.3, 'triangle']]],
  // Climbs as the pipe grows.
  step: [(n) => [[3 + (n % 10), 0.06, 0, 0.14]], (n) => [[3 + (n % 10), 0.05, 0, 0.12, 'triangle']], (n) => [[4 + (n % 10), 0.05, 0, 0.12]]],
  fork: [() => arpeggio([2, 4], 0.07, 0.14), () => arpeggio([1, 4], 0.07, 0.14), () => arpeggio([3, 5], 0.06, 0.14)],
  join: [() => [[2, 0.3, 0, 0.18], [4, 0.3, 0, 0.18], [7, 0.45, 0.12]], () => [[0, 0.3, 0, 0.18], [3, 0.3, 0, 0.18], [5, 0.45, 0.12]]],
  // Higher for each house already satisfied.
  house: [(n) => arpeggio([5 + n, 7 + n, 10 + n], 0.08, 0.35), (n) => arpeggio([7 + n, 5 + n, 10 + n], 0.08, 0.35)],
  limit: [() => [[-5, 0.18, 0, 0.35, 'triangle'], [-7, 0.25, 0.11, 0.3, 'triangle']], () => [[-6, 0.16, 0, 0.35, 'triangle'], [-6, 0.22, 0.14, 0.25, 'triangle']]],
  invalid: [() => [[1, 0.09, 0, 0.3, 'square'], [-1, 0.14, 0.09, 0.2, 'square']], () => [[0, 0.09, 0, 0.3, 'square'], [-2, 0.14, 0.09, 0.2, 'square']]],
  undo: [() => arpeggio([4, 2], 0.06, 0.1), () => arpeggio([3, 0], 0.06, 0.1)],
  win: [
    () => arpeggio([5, 7, 8, 10], 0.11, 0.6),
    () => arpeggio([5, 8, 7, 10, 12], 0.09, 0.5),
    () => [...arpeggio([3, 5, 7], 0.1, 0.4), [10, 0.8, 0.34], [7, 0.8, 0.34, 0.15]],
  ],
  collect: [() => [...arpeggio([7, 10], 0.09, 0.35), [12, 0.5, 0.18, 0.18]], () => [...arpeggio([8, 10], 0.09, 0.35), [13, 0.5, 0.18, 0.18]]],
  // The long chord lands as the prize lights up.
  unlock: [() => [...arpeggio([5, 7, 10], 0.12, 0.3, 0.2), [10, 0.9, 0.6, 0.22], [12, 0.9, 0.6, 0.16], [15, 1.1, 0.7, 0.14]]],
  bell: [(n) => [[n, 0.6, 0, 0.28], [n + 5, 0.4, 0, 0.1], [n + 10, 0.25, 0, 0.05]]],
  quack: [() => [[6, 0.09, 0, 0.14, 'sawtooth'], [4, 0.12, 0.07, 0.14, 'sawtooth'], [6, 0.09, 0.26, 0.14, 'sawtooth'], [4, 0.14, 0.33, 0.14, 'sawtooth']]],
  star: [(n) => [[10 + 2 * n, 0.3, n * 0.15, 0.2], [15 + 2 * n, 0.2, n * 0.15 + 0.05, 0.08]]],
};

// Only speed and tone change by theme: the key stays, so the effects stay in tune. octave: 5 scale steps each.
const MOOD = { bar: 4, bright: 900, wave: 'sine', octave: 0, loud: 0.05 };
const MOODS = {
  meadow: { bright: 1200 },
  sunset: { bar: 4.4, bright: 700, octave: -5 },
  night: { bar: 4.8, bright: 550, octave: -5 },
  candy: { bar: 3.6, bright: 1600, wave: 'triangle' },
  mono: { bright: 700, wave: 'triangle', octave: -5 },
  gold: { bright: 1800, wave: 'triangle' },
  winter: { bar: 4.4, bright: 1400, octave: 5, loud: 0.035 },
  blueprint: { bar: 3.8, wave: 'triangle' },
  christmas: { bar: 3.6, bright: 1600, octave: 5, loud: 0.035 },
  hacker: { bar: 3.4, bright: 700, wave: 'square', loud: 0.015 },
};

// One random bar at a time, so it never loops exactly. The melody gets busier as houses get their water.
const Music = {
  BAR: MOOD.bar,
  // MIDI notes, bass first.
  CHORDS: [[48, 55, 59, 64], [45, 55, 60, 64], [41, 57, 60, 64], [43, 55, 59, 64], [48, 55, 59, 64], [40, 55, 59, 62], [41, 55, 57, 64], [43, 55, 60, 62]],
  bus: null,
  next: 0,
  count: 0,
  step: 9,

  tick() {
    const ctx = Sound.ctx;
    if (!ctx || ctx.state !== 'running' || document.hidden) return;
    if (!Sound.on || !Sound.music) { if (this.bus) this.stop(); return; }
    if (!this.bus) this.open();
    if (this.next < ctx.currentTime + 1) this.bar();
  },

  open() {
    const ctx = Sound.ctx;
    this.bus = ctx.createGain();
    this.bus.gain.setValueAtTime(0, ctx.currentTime);
    this.bus.gain.linearRampToValueAtTime(1, ctx.currentTime + 4);
    this.bus.connect(Sound.master);
    this.warm = ctx.createBiquadFilter();
    this.warm.connect(this.bus);
    this.bells = ctx.createGain();
    this.bells.connect(this.bus);
    const delay = ctx.createDelay(), echo = ctx.createGain();
    delay.delayTime.value = 0.375;
    echo.gain.value = 0.4;
    this.bells.connect(delay).connect(echo).connect(this.bus);
    echo.connect(delay);
    this.next = ctx.currentTime + 0.1;
  },

  stop() {
    const bus = this.bus, t = Sound.ctx.currentTime;
    bus.gain.cancelScheduledValues(t);
    bus.gain.setValueAtTime(bus.gain.value, t);
    bus.gain.linearRampToValueAtTime(0, t + 0.5);
    setTimeout(() => bus.disconnect(), 600);
    this.bus = null;
  },

  bar() {
    const now = Sound.ctx.currentTime, t = Math.max(this.next, now + 0.05), mood = { ...MOOD, ...MOODS[THEME.id] };
    this.BAR = mood.bar;
    this.warm.frequency.setValueAtTime(mood.bright, t);
    const chord = this.CHORDS[this.count++ % this.CHORDS.length].map((note) => 440 * 2 ** ((note - 69) / 12));
    for (const freq of chord) this.pad(freq, t);
    // A light pulse that walks up the chord.
    chord.forEach((freq, i) => Sound.tone(freq * 2, 0.6, t - now + i * this.BAR / 4, 0.045, 'triangle', this.warm));
    const busy = 0.25 + 0.6 * heard.houses.length / houses.size;
    for (let beat = 0; beat < 8; beat++) {
      if (beat % 2) this.drop(t + beat * this.BAR / 8);
      if (Math.random() > busy) continue;
      this.step = Math.min(14, Math.max(5, this.step + [-2, -1, 1, 2][Math.floor(Math.random() * 4)]));
      Sound.tone(pitch(this.step + mood.octave), 2.5, t - now + beat * this.BAR / 8, mood.loud, mood.wave, this.bells);
    }
    this.next = t + this.BAR;
  },

  // A water drop: a short note that bends upwards.
  drop(t) {
    const freq = pitch(8 + Math.floor(Math.random() * 5));
    const osc = Sound.tone(freq, 0.12, t - Sound.ctx.currentTime, 0.06, 'sine', this.bells);
    osc.frequency.setValueAtTime(freq, t);
    osc.frequency.exponentialRampToValueAtTime(freq * 1.8, t + 0.08);
  },

  // Swells in and lingers into the next bar. Two slightly detuned voices make it warm.
  pad(freq, t) {
    const ctx = Sound.ctx, gain = ctx.createGain(), end = t + this.BAR + 2;
    gain.gain.setValueAtTime(0, t);
    gain.gain.linearRampToValueAtTime(0.025, t + 1.2);
    gain.gain.setValueAtTime(0.025, t + this.BAR);
    gain.gain.linearRampToValueAtTime(0, end);
    gain.connect(this.warm);
    for (const detune of [-6, 6]) {
      const osc = ctx.createOscillator();
      osc.type = 'triangle';
      osc.frequency.value = freq;
      osc.detune.value = detune;
      osc.connect(gain);
      osc.start(t);
      osc.stop(end);
    }
  },
};
setInterval(() => Music.tick(), 500);

// A touch only unlocks audio when the finger lifts.
for (const type of ['pointerdown', 'pointerup']) document.addEventListener(type, () => { if (Sound.on) Sound.start(); });
document.addEventListener('visibilitychange', () => {
  if (document.hidden) Sound.ctx?.suspend();
  else if (Sound.ctx) Sound.start();
});
document.addEventListener('click', (e) => { if (e.target.closest('button:not(#undo, #cardBtn, #rewardNext)')) Sound.play('tap'); });

function settingRow(tag, colour, icon, title, note) {
  const row = document.createElement(tag);
  row.className = 'moreRow';
  row.innerHTML = `<span class="tile" style="background:${colour}"><svg viewBox="0 0 24 24">${icon}</svg></span><span class="info"><b>${title}</b><small>${note}</small></span>`;
  return row;
}

function switchRow(colour, icon, title, isOn, setOn) {
  const row = settingRow('button', colour, icon, title, '');
  row.insertAdjacentHTML('beforeend', '<span class="switch"></span>');
  row.setAttribute('role', 'switch');
  row.setAttribute('aria-label', title);
  const show = () => {
    row.setAttribute('aria-checked', isOn());
    row.querySelector('small').textContent = t(isOn() ? 'on' : 'off');
  };
  row.onclick = () => { setOn(!isOn()); show(); };
  show();
  return row;
}

// Each row builds its own control; other features can push more rows.
const SETTINGS_ROWS = [
  () => switchRow('#4CC26E', '<path d="M4 9.500v5h3.500l5 4v-13l-5 4zM16 9.500a4 4 0 0 1 0 5M18.500 7a8 8 0 0 1 0 10"/>',
    t('sound', { state: '' }).replace(/\s*[:：]\s*$/, ''), () => Sound.on, (on) => Sound.setOn(on)),
  () => switchRow('#B57BE0', '<path d="M9 18V6l10-2v12"/><circle cx="6.500" cy="18" r="2.500"/><circle cx="16.500" cy="16" r="2.500"/>',
    t('music'), () => Sound.music, (on) => Sound.setMusic(on)),
  () => {
    const row = settingRow('div', '#FFB01F', '<path d="M5 14v3M10 11v6M15 8v9M20 5v12"/>', t('volume'), '');
    const slider = document.createElement('input');
    slider.type = 'range';
    slider.min = 0;
    slider.max = 100;
    slider.value = Math.round(Sound.volume * 100);
    slider.setAttribute('aria-label', t('volume'));
    const show = () => {
      slider.style.setProperty('--at', slider.value / 100);
      row.querySelector('small').textContent = `${slider.value}%`;
    };
    slider.oninput = () => { Sound.setVolume(slider.value / 100); show(); };
    slider.onchange = () => Sound.play('tap');
    row.querySelector('.info').append(slider);
    show();
    return row;
  },
  () => {
    const row = settingRow('div', '#6B8FC2', '<circle cx="12" cy="12" r="8.500"/><path d="M3.500 12h17M12 3.500c5 5 5 12 0 17c-5-5-5-12 0-17"/>', t('language'), LANGS[lang]);
    const list = document.createElement('div');
    list.className = 'langs';
    list.setAttribute('role', 'radiogroup');
    list.setAttribute('aria-label', t('language'));
    list.innerHTML = Object.entries(LANGS).map(([code, name]) => `<label lang="${code}"><input type="radio" name="lang" value="${code}"${code === lang ? ' checked' : ''}><span>${name}</span></label>`).join('');
    list.onchange = (e) => {
      setLang(e.target.value); Shop.refreshFont(); say(levelText(level, 'hint')); update(); Menu.refreshMore();
      const body = document.getElementById('settingsRows'), scrolled = body.scrollTop;
      openSettings();
      body.scrollTop = scrolled;
      body.querySelector('.langs :checked').focus();
    };
    row.append(list);
    return row;
  },
];

function openSettings() {
  document.getElementById('settingsRows').replaceChildren(...SETTINGS_ROWS.map((row) => row()));
  document.getElementById('settings').style.display = 'flex';
}
