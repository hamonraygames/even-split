// Run with `node check-levels.js`. Each level's three-star line must equal the best answer for what its stars measure.
const { solveLevel, metrics } = require('./solver.js');
const { LEVELS } = require('./levels.js');

let failed = false;
const ids = LEVELS.map((lv) => lv.id);
if (ids.some((id, i) => !id || ids.indexOf(id) !== i)) { console.log('FAIL missing or duplicate level id'); failed = true; }
LEVELS.forEach((lv, i) => {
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
  let gem = '';
  if (!problem && lv.gem) {
    const tile = lv.gem.join(',');
    const best3 = solveLevel(lv, lv.stars[0], true).answers;
    const through = best3.filter((a) => a.some((e) => e.split('>').includes(tile))).length;
    if (lv.starBy || !through) problem = `no three-star answer passes the gem at ${tile}`;
    else gem = `, gem on ${through}/${best3.length}`;
  }
  failed ||= !!problem;
  console.log(`${problem ? 'FAIL' : 'ok  '} ${i + 1}. ${lv.name}: ${roads} road, ${answers.length} answer(s)${gem} ${problem}`);
});
process.exit(failed ? 1 : 0);
