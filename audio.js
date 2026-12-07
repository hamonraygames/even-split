const store = {
  get: (k, fallback) => { try { const v = localStorage.getItem(`even-split-${k}`); return v === null ? fallback : JSON.parse(v); } catch { return fallback; } },
  set: (k, v) => { try { localStorage.setItem(`even-split-${k}`, JSON.stringify(v)); } catch {} },
};

const Sound = {
  on: store.get('sound', true),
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
    if (this.ctx.state === 'suspended') this.ctx.resume();
  },

  setOn(on) { this.on = on; store.set('sound', on); },
  setVolume(v) { this.volume = v; store.set('volume', v); if (this.master) this.master.gain.value = v; },

  tone(freq, length, delay = 0, peak = 0.3, type = 'sine') {
    const t = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator(), gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    osc.detune.value = Math.random() * 16 - 8;
    gain.gain.setValueAtTime(0, t);
    gain.gain.linearRampToValueAtTime(peak * (0.85 + Math.random() * 0.3), t + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + length);
    osc.connect(gain).connect(this.master);
    osc.start(t);
    osc.stop(t + length + 0.05);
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

document.addEventListener('pointerdown', () => { if (Sound.on) Sound.start(); });
document.addEventListener('click', (e) => { if (e.target.closest('button:not(#undo, #cardBtn, #rewardNext)')) Sound.play('tap'); });

function settingRow(tag, colour, icon, title, note) {
  const row = document.createElement(tag);
  row.className = 'moreRow';
  row.innerHTML = `<span class="tile" style="background:${colour}"><svg viewBox="0 0 24 24">${icon}</svg></span><span class="info"><b>${title}</b><small>${note}</small></span>`;
  return row;
}

// Each row builds its own control; other features can push more rows.
const SETTINGS_ROWS = [
  () => {
    const title = t('sound', { state: '' }).replace(/\s*[:：]\s*$/, '');
    const row = settingRow('button', '#4CC26E', '<path d="M4 9.500v5h3.500l5 4v-13l-5 4zM16 9.500a4 4 0 0 1 0 5M18.500 7a8 8 0 0 1 0 10"/>', title, '');
    row.insertAdjacentHTML('beforeend', '<span class="switch"></span>');
    row.setAttribute('role', 'switch');
    row.setAttribute('aria-label', title);
    const show = () => {
      row.setAttribute('aria-checked', Sound.on);
      row.querySelector('small').textContent = t(Sound.on ? 'on' : 'off');
    };
    row.onclick = () => { Sound.setOn(!Sound.on); show(); };
    show();
    return row;
  },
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
