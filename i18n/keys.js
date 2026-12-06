// `node i18n/keys.js` prints every key with its English text. `node i18n/keys.js fa` prints only what fa.js still misses.
const { LEVELS } = require('../levels.js');
const { HINT_TEXT } = require('../hint-text.js');

const strings = {};
global.addLang = (code, name, dictionary) => { strings[code] = dictionary; };
require('./en.js');

const keys = { ...strings.en };
for (const lv of LEVELS) {
  if (lv.chapter) Object.assign(keys, { [`chapter.${lv.id}.title`]: lv.chapter, [`chapter.${lv.id}.blurb`]: lv.blurb });
  for (const field of ['name', 'hint', 'why', 'finale']) if (lv[field]) keys[`lvl.${lv.id}.${field}`] = lv[field];
}
for (const hint of HINT_TEXT) {
  for (const field of ['look', 'lookMany', 'assume', 'rule']) if (hint[field]) keys[`hint.${hint.id}.${field}`] = hint[field];
}

const code = process.argv[2];
if (code) {
  require(`./${code}.js`);
  for (const key in strings[code]) delete keys[key];
}
console.log(JSON.stringify(keys, null, 2));
