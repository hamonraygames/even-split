// Run with `node check-levels.js` (add --hints to rewrite hint-answers.js). Each level's three-star line must equal the best answer for what its stars measure.
const { solveLevel, metrics } = require('./solver.js');
const { LEVELS } = require('./levels.js');
const { DAILY } = require('./daily-levels.js');
const { HINT_ANSWERS } = require('./hint-answers.js');
const fs = require('fs');

let failed = false;
const hints = {};
const all = [...LEVELS, ...Object.values(DAILY).flat()];
const ids = all.map((lv) => lv.id);
if (ids.some((id, i) => !id || ids.indexOf(id) !== i)) { console.log('FAIL missing or duplicate level id'); failed = true; }
all.forEach((lv, i) => {
  const best = lv.starBy ? undefined : lv.stars[0];
  const { roads, answers } = lv.starBy ? solveLevel(lv, 16) : solveLevel(lv, best);
  let problem = '';
  if (roads === null) problem = 'no answer';
  else if (best !== undefined && roads !== best) problem = `three stars at ${best} but cheapest answer uses ${roads}`;
  else if (!lv.starBy && lv.roads && answers.length > 1) problem = `${answers.length} cheapest answers`;
  else if (!lv.starBy && lv.roads && lv.roads < lv.stars[1]) problem = 'road limit is below the two-star line';
  if (!problem && lv.starBy) {
    const all = solveLevel(lv, lv.roads, true).answers.map((a) => metrics(lv, a)[lv.starBy]);
    if (!all.length || Math.min(...all) !== lv.stars[0]) problem = `${lv.starBy} three-star line is ${lv.stars[0]} but the best answer is ${Math.min(...all)}`;
  }
  hints[lv.id] = answers;
  if (!problem && HINT_ANSWERS[lv.id] && JSON.stringify(HINT_ANSWERS[lv.id]) !== JSON.stringify(answers)) problem = 'hint answers are stale, run node check-levels.js --hints';
  let gem = '';
  if (!problem && lv.gem) {
    const tile = lv.gem.join(',');
    const best3 = solveLevel(lv, lv.stars[0], true).answers;
    const through = best3.filter((a) => a.some((e) => e.split('>').includes(tile))).length;
    if (lv.starBy || !through) problem = `no three-star answer passes the gem at ${tile}`;
    else gem = `, gem on ${through}/${best3.length}`;
  }
  failed ||= !!problem;
  console.log(`${problem ? 'FAIL' : 'ok  '} ${i + 1}. ${lv.name || lv.id}: ${roads} road, ${answers.length} answer(s)${gem} ${problem}`);
});
if (process.argv.includes('--hints')) fs.writeFileSync('hint-answers.js', `// Cheapest answers per level, written by \`node check-levels.js --hints\`.\nconst HINT_ANSWERS = {\n${Object.entries(hints).map(([id, a]) => `  '${id}': ${JSON.stringify(a)},`).join('\n')}\n};\n\nif (typeof module !== 'undefined') module.exports = { HINT_ANSWERS };\n`);
process.exit(failed ? 1 : 0);
