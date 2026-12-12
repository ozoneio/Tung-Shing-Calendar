// Builds assets/js/hant-data.js, the data behind toHant() in assets/js/i18n.js.
//
//   npm install          (once, for the opencc-js dev dependency)
//   npm run build:hant   (after changing any Chinese text the page shows)
//
// OpenCC does the simplified → traditional conversion (Taiwan forms), phrase by
// phrase. Shipping all of OpenCC would cost the page about a megabyte, so this
// script feeds it every string the page can show: the calendar library's tables,
// our own interface text, and several years of real almanac output. It keeps
// only what those strings need, a character map plus the phrases where a word
// changes a character's form, and then checks that the small converter gives
// OpenCC's answer for every one of them.
import { readFileSync, writeFileSync } from 'node:fs';
import vm from 'node:vm';
import * as OpenCC from 'opencc-js';

const root = new URL('../', import.meta.url);
const read = (p) => readFileSync(new URL(p, root), 'utf8');
const opencc = OpenCC.Converter({ from: 'cn', to: 'tw' });

// On an almanac page these characters keep their almanac reading. OpenCC's
// single-character defaults are the everyday ones: 丑 → 醜 (ugly), 斗 → 鬥
// (fight), 干 → 幹 (do), 凶 → 兇 (fierce), 咸 → 鹹 (salty), 历 → 歷 (history),
// 冲 → 衝 (charge), 征 → 徵 (summon). Here 丑 is the earthly branch, 斗 the
// Dipper mansion, 干 a heavenly stem, 凶 ill-omened, 咸 "all" (蛰虫咸俯),
// 历 the calendar (曆), 冲 the clash of 冲煞 (沖), and 征鸟 a bird of prey.
const OVERRIDE = { 丑: '丑', 斗: '斗', 干: '干', 凶: '凶', 咸: '咸', 历: '曆', 冲: '沖', 征: '征' };

const single = (c) => OVERRIDE[c] ?? opencc(c);

// The wanted result for a string: OpenCC's phrase-aware conversion, except that
// where OpenCC only fell back to a character's default, the override wins.
function target(s) {
  const t = opencc(s);
  if (t.length !== s.length) return t;
  let r = '';
  for (let i = 0; i < s.length; i++) r += s[i] in OVERRIDE && t[i] === opencc(s[i]) ? OVERRIDE[s[i]] : t[i];
  return r;
}

// ── corpus: everything the page can show ───────────────────────────
const CJK = /[\u3400-\u9fff\uf900-\ufaff]+/g;
const corpus = new Set();
const addText = (s) => { for (const m of String(s).matchAll(CJK)) corpus.add(m[0]); };
const stripComments = (src) => src.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:'"\\])\/\/.*$/gm, '$1');

for (const f of [
  'assets/vendor/lunar-javascript/lunar.js',
  'assets/js/app.js',
  'assets/js/almanac.js',
  'assets/js/i18n.js',
  'assets/js/activities.js',
]) addText(stripComments(read(f)));
addText(read('index.html').replace(/<!--[\s\S]*?-->/g, ''));

vm.runInThisContext(read('assets/vendor/lunar-javascript/lunar.js'));
const A = await import(new URL('assets/js/almanac.js', root));
const walk = (v) => {
  if (typeof v === 'string') addText(v);
  else if (v && typeof v === 'object') Object.values(v).forEach(walk);
};
const days = (y) => (new Date(Date.UTC(y, 1, 29)).getUTCMonth() === 1 ? 366 : 365);
for (let y = 2023; y <= 2030; y++) {
  for (let m = 1; m <= 12; m++) walk(A.getMonth(y, m));
  for (let i = 0; i < days(y); i++) {
    const t = new Date(Date.UTC(y, 0, 1 + i));
    const day = A.getDay(y, t.getUTCMonth() + 1, t.getUTCDate());
    walk(day);
    // a few of the joins app.js makes
    addText(`冲${day.chong.animal}煞${day.sha}${day.zhiXing}日`);
    day.times.forEach((h) => addText(`${h.zhi}时冲${h.chong.animal}煞${h.sha}`));
  }
}
// short weekday names on the dialog's date buttons (周一 → 週一)
for (const w of '日一二三四五六') addText(`周${w}`);
const runs = [...corpus].sort();

// ── the compact converter (the same algorithm as toHant) ───────────
const CHARS = new Map();
for (const c of new Set(runs.join(''))) {
  const t = single(c);
  if (t.length !== 1) throw new Error(`${c} → ${t}: not a single character`);
  if (t !== c) CHARS.set(c, t);
}
const PHRASES = new Map();
const convert = (s) => {
  const longest = Math.max(1, ...[...PHRASES.keys()].map((k) => k.length));
  let out = '';
  for (let i = 0; i < s.length; ) {
    let hit = 0;
    for (let len = Math.min(longest, s.length - i); len >= 2 && !hit; len--) {
      const p = PHRASES.get(s.slice(i, i + len));
      if (p !== undefined) { out += p; hit = len; }
    }
    if (hit) { i += hit; continue; }
    out += CHARS.get(s[i]) ?? s[i];
    i++;
  }
  return out;
};

// Where the character map gets a run wrong, add the shortest phrase around the
// first wrong character that converts correctly on its own.
for (let pass = 0; pass < 8; pass++) {
  let changed = false;
  for (const r of runs) {
    const want = target(r);
    const got = convert(r);
    if (got === want) continue;
    changed = true;
    if (want.length !== r.length) { PHRASES.set(r, want); continue; }
    let i = 0;
    while (got[i] === want[i]) i++;
    let fixed = false;
    for (let len = 2; len <= r.length && !fixed; len++) {
      for (let a = Math.max(0, i - len + 1); a <= Math.min(i, r.length - len); a++) {
        const w = r.slice(a, a + len);
        if (PHRASES.has(w)) continue;
        const tw = target(w);
        if (tw === want.slice(a, a + len)) { PHRASES.set(w, tw); fixed = true; break; }
      }
    }
    if (!fixed) PHRASES.set(r, want);
  }
  if (!changed) break;
}

const wrong = runs.filter((r) => convert(r) !== target(r));
if (wrong.length) throw new Error(`still wrong: ${wrong.slice(0, 10).join(' ')}`);

const file = `// Generated by tools/build-hant.mjs from OpenCC (simplified → Taiwan traditional).
// Do not edit by hand: run \`npm run build:hant\` instead.
// ${CHARS.size} characters and ${PHRASES.size} phrases, covering ${runs.length} strings the page can show.

// Pairs: each simplified character followed by its traditional form.
export const CHARS = ${JSON.stringify([...CHARS].map(([a, b]) => a + b).join(''))};

// Phrases where a word changes a character's form (农历 → 農曆, 干支 stays 干支).
export const PHRASES = ${JSON.stringify(Object.fromEntries([...PHRASES].sort(([a], [b]) => (a < b ? -1 : 1))), null, 0)};
`;
writeFileSync(new URL('assets/js/hant-data.js', root), file);
console.log(`hant-data.js: ${CHARS.size} characters, ${PHRASES.size} phrases, ${runs.length} strings checked`);
