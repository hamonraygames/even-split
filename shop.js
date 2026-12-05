const THEMES = [
  { id: 'meadow', name: 'Meadow', price: 0, bg: '#CFE8B5', text: '#24324A', dot: 'rgba(36,50,74,.12)', pipeEdge: '#4C5870', pipe: '#8592AA', built: '#2B3447', builtPipe: '#6C7891', house: '#fff', houseInk: '#24324A' },
  { id: 'sunset', name: 'Sunset', price: 10, bg: '#FFD3A5', text: '#4A2A3A', dot: 'rgba(74,42,58,.15)', pipeEdge: '#7A4A5A', pipe: '#C78A8A', built: '#4A2A3A', builtPipe: '#9A6A72', house: '#FFF6EC', houseInk: '#4A2A3A' },
  { id: 'night', name: 'Night', price: 25, bg: '#1E2A44', text: '#E9EEF5', dot: 'rgba(255,255,255,.14)', pipeEdge: '#0F1626', pipe: '#4A5878', built: '#070B14', builtPipe: '#36425C', house: '#F4F1E0', houseInk: '#1E2A44' },
  { id: 'candy', name: 'Candy', price: 45, bg: '#FFD6EC', text: '#5A2D5A', dot: 'rgba(90,45,90,.15)', pipeEdge: '#B05A9A', pipe: '#F2A2D6', built: '#7A3A70', builtPipe: '#D27FBA', house: '#fff', houseInk: '#5A2D5A' },
  { id: 'mono', name: 'Mono', price: 70, bg: '#E6E6E6', text: '#222', dot: 'rgba(0,0,0,.14)', pipeEdge: '#555', pipe: '#A8A8A8', built: '#222', builtPipe: '#777', house: '#fff', houseInk: '#222' },
  { id: 'gold', name: 'Gold', gems: 5, bg: '#FFF1C2', text: '#5A4300', dot: 'rgba(90,67,0,.15)', pipeEdge: '#B8860B', pipe: '#F0C75A', built: '#6B4E00', builtPipe: '#C9A13A', house: '#FFFDF3', houseInk: '#5A4300' },
];
const THEME = { ...THEMES[0] };
