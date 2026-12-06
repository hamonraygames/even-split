// One file per language in i18n/ calls addLang. A missing key falls back to English.
// Level and hint texts have their English in levels.js and hint-text.js. `node i18n/keys.js` lists every key.
const LANGS = {}, STRINGS = {};
function addLang(code, name, strings) { LANGS[code] = name; STRINGS[code] = strings; }

let lang = 'en';
try { lang = localStorage.getItem('even-split-lang') || 'en'; } catch {}
const direction = () => (['ar', 'fa'].includes(lang) ? 'rtl' : 'ltr');

const t = (key, vars = {}, english = STRINGS.en[key]) => (STRINGS[lang]?.[key] ?? english ?? key).replace(/\{(\w+)\}/g, (_, k) => vars[k]);
const levelText = (lv, field) => t(`lvl.${lv.id}.${field}`, {}, lv[field]);
const chapterTitle = (lv) => t(`chapter.${lv.id}.title`, {}, lv.chapter);
const chapterBlurb = (lv) => t(`chapter.${lv.id}.blurb`, {}, lv.blurb);
const hintText = (hint, field, vars) => t(`hint.${hint.id}.${field}`, vars, hint[field]);

const listAnd = (items) => items.reduce((a, b) => t('and', { a, b }));
const listOr = (items) => items.reduce((a, b) => t('or', { a, b }));
const colourName = (c) => t(`colour_${c}`);
const withColour = (n, c) => t('amountColour', { n, colour: colourName(c) });
// Western digits in every language.
const bigNumber = (n) => n.toLocaleString(`${lang}-u-nu-latn`);

// Static markup is tagged: data-t="key" sets the text, data-t-label="key" sets aria-label (and title if present).
function applyLang() {
  document.documentElement.lang = lang;
  document.documentElement.dir = direction();
  document.querySelectorAll('[data-t]').forEach((e) => { e.textContent = t(e.dataset.t); });
  document.querySelectorAll('[data-t-label]').forEach((e) => {
    e.setAttribute('aria-label', t(e.dataset.tLabel));
    if (e.hasAttribute('title')) e.title = t(e.dataset.tLabel);
  });
}

function setLang(code) {
  lang = code;
  try { localStorage.setItem('even-split-lang', code); } catch {}
  applyLang();
}
