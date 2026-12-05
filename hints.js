const Hints = (() => {
  const KEY = 'even-split-hints', MAX = 5;
  const shown = {}, solved = {};

  const tokens = () => { try { return +localStorage.getItem(KEY) || 0; } catch { return 0; } };
  const add = (n) => { try { localStorage.setItem(KEY, Math.max(0, Math.min(MAX, tokens() + n))); } catch {} };
  const cost = (lv) => (shown[lv.id] ? 2 : 1);
  const edges = (lv) => (shown[lv.id] || []).map((e) => e.split('>'));
  const answers = (lv) => solved[lv.id] ||= HINT_ANSWERS[lv.id] || solveLevel(lv, 16).answers;

  // placed: the player's pipes as "a>b"; fits: could the player draw it now.
  function take(lv, placed, fits) {
    const known = [...placed, ...(shown[lv.id] || [])];
    const fit = (a) => known.filter((e) => a.includes(e)).length;
    const best = answers(lv).reduce((b, a) => (fit(a) > fit(b) ? a : b));
    const missing = best.filter((e) => !known.includes(e));
    if (!missing.length) return 'Your pipes already hold the answer. Undo the extra ones.';
    const edge = missing.find(fits);
    if (!edge) return (shown[lv.id] || []).some((e) => !placed.includes(e) && fits(e)) ? 'Build the glowing pipe first.' : 'No hint fits right now. Undo a pipe and try again.';
    if (!tokens()) return 'No hints left. Get 3 stars on a level to earn one.';
    if (tokens() < cost(lv)) return `Another hint here costs ${cost(lv)}. You have ${tokens()}.`;
    add(-cost(lv));
    (shown[lv.id] ||= []).push(edge);
    return placed.every((e) => best.includes(e)) ? 'Build the glowing pipe.' : 'Build the glowing pipe. Some of your pipes are off the best route.';
  }

  return { MAX, tokens, add, cost, edges, take };
})();
