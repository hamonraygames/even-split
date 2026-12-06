// The "Puzzle tips" page for the level being played.
const Hints = (() => {
  const page = document.createElement('div');
  page.id = 'tips';
  document.body.appendChild(page);

  const edgesOf = (answer) => answer.map((e) => e.split('>'));
  const colourName = (c) => (colours.length === 1 ? '' : ` ${{ mix: 'purple', brown: 'waste' }[c] || c}`);
  const and = (items) => items.join(' and ');

  const kindOf = (k) => {
    const h = houses.get(k);
    return h.cleans ? 'treatment plant' : isGarden(level, k) ? 'garden' : h.wants.every((w) => w.c === 'brown') ? 'factory' : 'house';
  };

  // Every cell water reaches after leaving the start cells, nearest first.
  function downstream(edges, starts) {
    const found = new Set(), todo = [...starts];
    while (todo.length) {
      const k = todo.shift();
      for (const [a, b] of edges) if (a === k && !found.has(b)) { found.add(b); todo.push(b); }
    }
    return [...found];
  }

  function study() {
    const answers = HINT_ANSWERS[level.id].map(edgesOf);
    const gem = level.gem && key(...level.gem);
    const answer = answers.find((a) => a.flat().includes(gem)) || answers[0];
    const edges = [...built, ...answer];
    const flow = solveColours(edges);
    const cells = [...new Set([...springs.keys(), ...downstream(edges, springs.keys())])];
    const forks = cells.filter((k) => splits(k, edges) >= 2);
    const net = {
      answer, edges, flow, forks,
      joins: cells.filter((k) => inCount(k, edges) >= 2),
      loops: forks.filter((k) => downstream(edges, [k]).includes(k)),
    };
    net.found = HINT_TEXT.filter((m) => m.has(level, net));
    net.subject = net.found[net.found.length - 1];
    return net;
  }

  // ['a', 'a', 'b'] becomes ['2 many a each', '1 one b'].
  function grouped(items, one, many) {
    return [...new Set(items)].map((item) => {
      const n = items.filter((x) => x === item).length;
      return n === 1 ? `1 ${one} ${item}` : `${n} ${many} ${item} each`;
    });
  }

  function freshLook({ found }) {
    const amount = ({ n, d, c }) => fraction(n / d) + colourName(c);
    const wants = { house: [], garden: [], factory: [], 'treatment plant': [] };
    for (const [k, h] of houses) wants[kindOf(k)].push(and(h.wants.map(amount)));
    const given = [...springs.values()].filter((s) => !s.drain).map((s) => fraction(s.amount) + colourName(s.c));
    const plural = { factory: 'factories' };
    const lines = [
      ...grouped(given, 'spring gives', 'springs give'),
      ...(level.equal ? [`${houses.size} houses all want the same amount`] : Object.entries(wants).flatMap(([kind, w]) => grouped(w, `${kind} wants`, `${plural[kind] || `${kind}s`} want`))),
    ].map((l) => `${l}.`);
    const special = found.filter((m) => m.look).map((m) => m.look(level));
    return { text: `<p>${level.hint}</p><ul>${[...lines, ...special].map((l) => `<li>${l}</li>`).join('')}</ul>` };
  }

  function experiment({ answer, edges, flow, subject }) {
    const pipes = [answer[0]];
    while (pipes.length < Math.min(3, Math.ceil(answer.length / 2))) {
      const end = pipes[pipes.length - 1][1];
      const next = answer.filter(([a]) => a === end);
      if (houses.has(end) || devices.has(end) || next.length !== 1 || outCount(end, edges) > 1) break;
      pipes.push(next[0]);
    }
    const start = pipes[0][0], end = pipes[pipes.length - 1][1];
    const wet = edges.filter(([a, b]) => flow.along(a, b) > 1e-9);
    const house = [end, ...downstream(wet, [end])].find((k) => houses.has(k));
    const from = springs.has(start) ? `the ringed${colourName(springs.get(start).c)} spring` : 'the ringed spot on the pipe that is already there';
    return {
      text: `<p>Start at ${from} and draw the pale blue pipe. ${house === end ? 'It goes straight to' : 'Its water is on the way to'} the ringed ${kindOf(house)}. Then look at what is still missing.</p>`,
      board: { pipes, rings: [start, house] },
      rule: subject.rule,
    };
  }

  function watch({ answer, edges, flow, subject, forks, joins, loops }) {
    const used = edges.flat();
    const tile = (level[subject.tiles] || []).map(([x, y]) => key(x, y)).find((k) => used.includes(k));
    const spot = tile || (subject.id === 'join' && joins[0]) || loops[0] || forks[0] || answer[answer.length - 1][1];
    const amount = (along) => colours.map((c) => [along(c), c]).filter(([w]) => w > 1e-9).map(([w, c]) => fraction(w) + colourName(c)).join(' + ');
    const onPipe = ([a, b]) => amount((c) => flow.parts[c].along(a, b));
    const into = edges.filter(([, b]) => b === spot), out = edges.filter(([a]) => a === spot);
    const source = springs.get(spot);
    const arrives = amount((c) => into.reduce((t, [a, b]) => t + flow.parts[c].along(a, b), source?.c === c ? source.amount : 0));
    const leaves = out.map(onPipe).filter(Boolean);
    return {
      text: `<p>${level.why}</p><p>Look at the ringed spot: ${arrives} ${source ? 'starts here' : arrives.includes('+') ? 'come in' : 'comes in'}${leaves.length ? `, and ${and(leaves)} ${leaves.length > 1 ? 'go' : 'goes'} out` : ''}.</p>`,
      board: {
        pipes: answer.filter((e) => e.includes(spot)), rings: [spot],
        labels: [...into, ...out].filter((e) => !isTunnel(e)).map(([a, b]) => [spot, a === spot ? b : a, colours.map((c) => flow.parts[c].along(a, b)).filter((w) => w > 1e-9).map(fraction).join('+')]),
      },
    };
  }

  function answerCard({ answer }) {
    const by = level.starBy || 'roads';
    const best = metrics(level, answer.map((e) => e.join('>')))[by] <= level.stars[0];
    return {
      text: `<p>${best ? 'This is one way to get three stars.' : `This works, but it is not the three-star answer. You can do it with fewer ${AIM[by]}.`}</p>`,
      board: { pipes: answer },
      confirm: true,
    };
  }

  function cardElement({ title, text, board, rule, confirm }, number) {
    const card = document.createElement('section');
    card.innerHTML = `<h2><b>${number}</b>${title}</h2><button class="reveal" aria-expanded="false">Tap to reveal</button><div class="tip" hidden>${text}</div>`;
    const row = card.querySelector('.reveal'), tip = card.querySelector('.tip');
    if (board) {
      const canvas = document.createElement('canvas');
      tip.appendChild(canvas);
      BoardThumb.draw(canvas, level, { width: Math.min(innerWidth, 480) - 84, ...board });
    }
    if (rule) tip.insertAdjacentHTML('beforeend', `<p class="rule"><b>Remember</b> ${rule}</p>`);
    let asked = false;
    row.onclick = () => {
      const ask = confirm && tip.hidden && !asked;
      asked = ask;
      if (!ask) tip.hidden = !tip.hidden;
      row.textContent = ask ? 'Sure? Tap again to see the answer' : tip.hidden ? 'Tap to reveal' : 'Tap to hide';
      row.setAttribute('aria-expanded', !tip.hidden);
    };
    return card;
  }

  function open() {
    if (!HINT_ANSWERS[level.id]) return;
    const net = study();
    const cards = [
      { title: 'Take a fresh look', ...freshLook(net) },
      { title: 'Question an assumption', text: `<p>${net.subject.assume}</p>` },
      { title: 'Try an experiment', ...experiment(net) },
      { title: 'Watch what happens', ...watch(net) },
      { title: 'Stuck? Show the answer', ...answerCard(net) },
    ];
    update(); // solveColours in study() changed what the drains on the board show.
    page.innerHTML = `<header><button id="tipsBack" aria-label="${t('back')}"><svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg></button><h1>${t('tipsTitle')}</h1></header><div id="tipsLevel"><small>${t('level', { n: levelIndex + 1 })}</small>${level.name}</div>`;
    cards.forEach((c, i) => page.appendChild(cardElement(c, i + 1)));
    el('tipsBack').onclick = () => { page.style.display = 'none'; };
    page.style.display = 'block';
    page.scrollTop = 0;
  }

  document.head.insertAdjacentHTML('beforeend', `<style>
#tips { position: fixed; inset: 0; display: none; overflow-y: auto; box-sizing: border-box; padding: max(8px, env(safe-area-inset-top)) max(14px, calc(50% - 240px)) max(24px, env(safe-area-inset-bottom)); background: var(--bg, #CFE8B5); }
#tips header { display: flex; align-items: center; margin-bottom: 12px; }
#tips h1 { flex: 1; margin: 0 44px 0 0; text-align: center; font-size: 20px; letter-spacing: .06em; color: var(--text, #24324A); }
#tipsBack { width: 44px; height: 44px; padding: 0; border: 0; border-radius: 22px; background: #fff; box-shadow: 0 2px 0 rgba(36,50,74,.25); }
#tipsBack svg { display: block; margin: auto; width: 22px; height: 22px; fill: none; stroke: #24324A; stroke-width: 3; stroke-linecap: round; stroke-linejoin: round; }
#tipsLevel, #tips section { margin-bottom: 14px; padding: 14px 16px; border-radius: 20px; background: #fff; box-shadow: 0 4px 0 rgba(36,50,74,.2); color: #24324A; }
#tipsLevel { text-align: center; font-size: 22px; font-weight: 800; }
#tipsLevel small { display: block; font-size: 13px; color: #6B778C; }
#tips h2 { display: flex; align-items: center; gap: 10px; margin: 0 0 10px; font-size: 18px; }
#tips h2 b { flex: none; width: 28px; line-height: 28px; border-radius: 14px; background: #FFC233; text-align: center; font-size: 15px; }
#tips .reveal { width: 100%; min-height: 44px; border: 0; border-radius: 14px; background: #E9EEF5; color: #4C5870; font: inherit; font-size: 15px; font-weight: 800; }
#tips .tip { margin-top: 12px; font-size: 16px; font-weight: 600; line-height: 1.4; }
#tips p { margin: 0 0 10px; }
#tips ul { margin: 0; padding-left: 20px; }
#tips canvas { margin: 0 auto; border-radius: 14px; background: var(--bg, #CFE8B5); touch-action: auto; }
#tips .rule { margin: 10px 0 0; padding: 8px 12px; border-radius: 12px; background: #FFF3CF; font-size: 14px; }
</style>`);

  return { open };
})();
