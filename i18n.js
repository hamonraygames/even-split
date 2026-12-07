// One file per language in i18n/ calls addLang. A missing key falls back to English.
// Level and hint texts have their English in levels.js and hint-text.js. `node i18n/keys.js` lists every key.
const LANGS = {}, STRINGS = {};
function addLang(code, name, strings) { LANGS[code] = name; STRINGS[code] = strings; }

const SUPPORTED = ['en', 'es', 'fr', 'de', 'it', 'pt', 'tr', 'ru', 'uk', 'fa', 'ar', 'zh', 'ja', 'ko'];
let lang;
try { lang = localStorage.getItem('even-split-lang'); } catch {}
lang ||= navigator.languages?.map((l) => l.split('-')[0]).find((l) => SUPPORTED.includes(l)) || 'en';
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
const DIGITS = { fa: '۰۱۲۳۴۵۶۷۸۹', ar: '٠١٢٣٤٥٦٧٨٩' };
const ALL_DIGITS = /[0-9۰-۹٠-٩]/g, HAS_DIGIT = /[0-9۰-۹٠-٩]/;
const digitIndex = (c) => { const n = c.charCodeAt(0); return n < 0x660 ? n - 48 : n < 0x6F0 ? n - 0x660 : n - 0x6F0; };
const digits = (s) => String(s).replace(ALL_DIGITS, (c) => (DIGITS[lang] || '0123456789')[digitIndex(c)]);
const bigNumber = (n) => digits(n.toLocaleString('en'));

// Page and canvas text get the language's own digits, so no call site has to convert.
function localiseDigits(root) {
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  for (let n = walker.nextNode(); n; n = walker.nextNode()) {
    if (HAS_DIGIT.test(n.data) && !/^(STYLE|SCRIPT)$/.test(n.parentNode.nodeName)) n.data = digits(n.data);
  }
}
for (const m of ['fillText', 'strokeText', 'measureText']) {
  const original = CanvasRenderingContext2D.prototype[m];
  CanvasRenderingContext2D.prototype[m] = function (text, ...rest) { return original.call(this, DIGITS[lang] ? digits(text) : text, ...rest); };
}
let digitWatch;
function watchDigits() {
  digitWatch?.disconnect();
  digitWatch = null;
  if (!DIGITS[lang]) return;
  digitWatch = new MutationObserver((records) => {
    digitWatch.disconnect();
    records.forEach((r) => r.addedNodes.forEach((n) => n.isConnected && localiseDigits(n.nodeType === 3 ? n.parentNode : n)));
    digitWatch.observe(document.body, { childList: true, subtree: true });
  });
  digitWatch.observe(document.body, { childList: true, subtree: true });
}

// Static markup is tagged: data-t="key" sets the text, data-t-label="key" sets aria-label (and title if present).
function applyLang() {
  document.documentElement.lang = lang;
  document.documentElement.dir = direction();
  document.querySelectorAll('[data-t]').forEach((e) => { e.textContent = t(e.dataset.t); });
  document.querySelectorAll('[data-t-label]').forEach((e) => {
    e.setAttribute('aria-label', t(e.dataset.tLabel));
    if (e.hasAttribute('title')) e.title = t(e.dataset.tLabel);
  });
  localiseDigits(document.body);
  watchDigits();
}

function setLang(code) {
  lang = code;
  try { localStorage.setItem('even-split-lang', code); } catch {}
  applyLang();
}
