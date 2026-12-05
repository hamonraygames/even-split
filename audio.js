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
      this.setVolume(this.volume);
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
    gain.gain.setValueAtTime(0, t);
    gain.gain.linearRampToValueAtTime(peak, t + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + length);
    osc.connect(gain).connect(this.master);
    osc.start(t);
    osc.stop(t + length + 0.05);
  },

  play(name, n = 0) {
    if (!this.on || this.volume <= 0) return;
    this.start();
    const tone = (...a) => this.tone(...a);
    if (name === 'tap') tone(520, 0.06, 0, 0.2);
    if (name === 'pipe') tone(300, 0.1, 0, 0.3);
    if (name === 'step') tone(380 + (n % 8) * 25, 0.05, 0, 0.15);
    if (name === 'fork') { tone(330, 0.12, 0, 0.3); tone(440, 0.14, 0.07, 0.3); }
    if (name === 'undo') { tone(400, 0.08, 0, 0.25); tone(300, 0.1, 0.06, 0.25); }
    if (name === 'win') [523, 659, 784].forEach((f, i) => tone(f, 0.5, i * 0.12, 0.25));
    if (name === 'star') tone(880 + n * 220, 0.3, n * 0.15, 0.2);
  },
};

document.addEventListener('pointerdown', () => { if (Sound.on) Sound.start(); });
document.addEventListener('click', (e) => { if (e.target.closest('button:not(#undo)')) Sound.play('tap'); });

// Each row builds its own control; other features can push more rows.
const SETTINGS_ROWS = [
  () => {
    const b = document.createElement('button');
    const show = () => { b.textContent = `Sound: ${Sound.on ? 'On' : 'Off'}`; };
    b.onclick = () => { Sound.setOn(!Sound.on); show(); };
    show();
    return b;
  },
  () => {
    const label = document.createElement('label');
    label.textContent = 'Volume';
    const slider = document.createElement('input');
    slider.type = 'range';
    slider.min = 0;
    slider.max = 100;
    slider.value = Math.round(Sound.volume * 100);
    slider.oninput = () => Sound.setVolume(slider.value / 100);
    slider.onchange = () => Sound.play('tap');
    label.appendChild(slider);
    return label;
  },
];

function openSettings() {
  document.getElementById('settingsRows').replaceChildren(...SETTINGS_ROWS.map((row) => row()));
  document.getElementById('settings').style.display = 'flex';
}
