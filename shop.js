const THEMES = [
  { id: 'meadow', name: 'Meadow', price: 0, bg: '#CFE8B5', text: '#24324A', dot: 'rgba(36,50,74,.12)', pipeEdge: '#4C5870', pipe: '#8592AA', built: '#2B3447', builtPipe: '#6C7891', house: '#fff', houseInk: '#24324A', shade: 'rgba(36,50,74,.82)' },
  { id: 'sunset', name: 'Sunset', price: 10, bg: '#FFD3A5', text: '#4A2A3A', dot: 'rgba(74,42,58,.15)', pipeEdge: '#7A4A5A', pipe: '#C78A8A', built: '#4A2A3A', builtPipe: '#9A6A72', house: '#FFF6EC', houseInk: '#4A2A3A', shade: 'rgba(74,42,58,.82)' },
  { id: 'night', name: 'Night', price: 25, bg: '#1E2A44', text: '#E9EEF5', dot: 'rgba(255,255,255,.14)', pipeEdge: '#0F1626', pipe: '#4A5878', built: '#070B14', builtPipe: '#36425C', house: '#F4F1E0', houseInk: '#1E2A44', shade: '#3B4C73' },
  { id: 'candy', name: 'Candy', price: 45, bg: '#FFD6EC', text: '#5A2D5A', dot: 'rgba(90,45,90,.15)', pipeEdge: '#B05A9A', pipe: '#F2A2D6', built: '#7A3A70', builtPipe: '#D27FBA', house: '#fff', houseInk: '#5A2D5A', shade: 'rgba(90,45,90,.82)' },
  { id: 'mono', name: 'Mono', price: 70, bg: '#E6E6E6', text: '#222', dot: 'rgba(0,0,0,.14)', pipeEdge: '#555', pipe: '#A8A8A8', built: '#222', builtPipe: '#777', house: '#fff', houseInk: '#222', shade: 'rgba(34,34,34,.82)' },
  { id: 'gold', name: 'Gold', gems: 5, bg: '#FFF1C2', text: '#5A4300', dot: 'rgba(90,67,0,.15)', pipeEdge: '#B8860B', pipe: '#F0C75A', built: '#6B4E00', builtPipe: '#C9A13A', house: '#FFFDF3', houseInk: '#5A4300', shade: 'rgba(90,67,0,.82)' },
];
const THEME = { ...THEMES[0] };
const HINT_PRICE = 5;

const Shop = (() => {
  let state = { owned: ['meadow'], equipped: 'meadow', spent: 0 };
  try { state = { ...state, ...JSON.parse(localStorage.getItem('even-split-shop')) }; } catch {}
  const save = () => { try { localStorage.setItem('even-split-shop', JSON.stringify(state)); } catch {} };

  const earned = () => LEVELS.reduce((t, _, i) => t + starsOf(i), 0);
  const balance = () => earned() - state.spent;
  const hasGem = (i) => { try { return !!localStorage.getItem(`even-split-gem-${LEVELS[i].id}`); } catch { return false; } };
  const gems = () => LEVELS.filter((_, i) => hasGem(i)).length;
  const owns = (t) => state.owned.includes(t.id) || (t.gems && gems() >= t.gems);

  function equip(id) {
    Object.assign(THEME, THEMES.find((t) => t.id === id) || THEMES[0]);
    document.documentElement.style.setProperty('--bg', THEME.bg);
    document.documentElement.style.setProperty('--text', THEME.text);
    document.documentElement.style.setProperty('--shade', THEME.shade);
  }

  function spend(n) {
    if (balance() < n) return false;
    state.spent += n;
    save();
    return true;
  }

  function row(label, btn, onClick, disabled) {
    const r = document.createElement('div');
    r.className = 'shopRow';
    r.innerHTML = `<span>${label}</span><button${disabled ? ' disabled' : ''}>${btn}</button>`;
    r.querySelector('button').onclick = () => { onClick(); render(); };
    return r;
  }

  function render() {
    document.getElementById('shopBalance').textContent = `★ ${balance()} to spend · ◆ ${gems()} gems`;
    const list = document.getElementById('shopList');
    list.innerHTML = '';
    for (const t of THEMES) {
      const label = `<i style="background:${t.bg};border-color:${t.pipeEdge}"></i>${t.name}`;
      if (state.equipped === t.id) list.appendChild(row(label, 'On', () => {}, true));
      else if (owns(t)) list.appendChild(row(label, 'Use', () => { state.equipped = t.id; save(); equip(t.id); }));
      else if (t.gems) list.appendChild(row(label, `◆ ${t.gems}`, () => {}, true));
      else list.appendChild(row(label, `★ ${t.price}`, () => { if (spend(t.price)) { state.owned.push(t.id); save(); } }, balance() < t.price));
    }
    // Hint tokens: only when the hints feature (window.Hints) is present.
    if (window.Hints) list.appendChild(row(`Hint token (have ${Hints.tokens()})`, `★ ${HINT_PRICE}`, () => { if (spend(HINT_PRICE)) Hints.add(1); }, balance() < HINT_PRICE));
  }

  function open() {
    render();
    document.getElementById('shop').style.display = 'flex';
  }

  equip(state.equipped);
  return { open, hasGem, gems };
})();
