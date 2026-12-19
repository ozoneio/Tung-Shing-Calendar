import * as A from './almanac.js';
import { gloss, en, BRANCH_ANIMAL } from './glossary.js';
import { UI, LANGS, initialLang, toHant } from './i18n.js';
import { ACTS, ACT_KEYS, CATS, actIndex } from './activities.js';
import { SPRITE } from './icons.js';

const $ = (sel) => document.querySelector(sel);
const esc = (s) =>
  String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);

const CN = ['〇', '一', '二', '三', '四', '五', '六', '七', '八', '九', '十'];
const cnNum = (n) =>
  n <= 10 ? CN[n] : n < 20 ? `十${CN[n % 10] === '〇' ? '' : CN[n % 10]}` : `${CN[Math.floor(n / 10)]}十${n % 10 ? CN[n % 10] : ''}`;
const monthZh = (m) => `${cnNum(m)}月`;
const WEEK_ZH = '日一二三四五六';
const WEEK_EN = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const MONTH_EN = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

const motionOK = () => !matchMedia('(prefers-reduced-motion: reduce)').matches;

// ── dates ───────────────────────────────────────────────────────────
const todayYmd = () => {
  const n = new Date();
  return { y: n.getFullYear(), m: n.getMonth() + 1, d: n.getDate() };
};
const sameDay = (a, b) => a.y === b.y && a.m === b.m && a.d === b.d;
const utc = ({ y, m, d }) => Date.UTC(y, m - 1, d);
const shiftDays = (date, n) => {
  const t = new Date(utc(date) + n * 86400000);
  return { y: t.getUTCFullYear(), m: t.getUTCMonth() + 1, d: t.getUTCDate() };
};
const parseIso = (s) => {
  const r = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s || '');
  if (!r) return null;
  const [y, m, d] = [+r[1], +r[2], +r[3]];
  if (y < 1901 || y > 2099 || m < 1 || m > 12 || d < 1 || d > new Date(Date.UTC(y, m, 0)).getUTCDate()) return null;
  return { y, m, d };
};

const store = {
  get: (k) => { try { return localStorage.getItem(k); } catch { return null; } },
  set: (k, v) => { try { localStorage.setItem(k, v); } catch { /* private mode */ } },
};

const state = {
  sel: parseIso(decodeURIComponent(location.hash.slice(1))) || todayYmd(),
  view: null,
  day: null,
  hour: A.hourIndex(new Date().getHours()),
  activity: null,
  // 'hans' | 'hant' | 'en'. An earlier version saved only an EN switch.
  lang: initialLang(
    store.get('tungshing.lang') ?? (store.get('tungshing.en') === '1' ? 'en' : null),
    navigator.languages?.length ? navigator.languages : [navigator.language],
  ),
};
state.view = { y: state.sel.y, m: state.sel.m };

// ── language ────────────────────────────────────────────────────────
// Everything is written in simplified Chinese or English; 繁 is converted
// from the simplified markup just before it reaches the page.
const isEn = () => state.lang === 'en';
const out = (html) => (state.lang === 'hant' ? toHant(html) : html);
const ui = (key) => UI[key][isEn() ? 'en' : 'zh'];
// Chinese that stays on the page in every language (the lunar column, seals).
const zhLang = () => (state.lang === 'hant' ? 'zh-Hant' : 'zh-Hans');

// Almanac vocabulary: activities, deities, officers, signs, terms, festivals.
const term = (t) => (isEn() ? gloss(t) || t : t);
const dirName = (d) => (isEn() ? en.dir(A.normDir(d)) : A.normDir(d));
const gz = (s) => (isEn() ? en.ganZhi(s) : s);
const LUCK_EN = { 吉: 'Good', 凶: 'Bad', 黄道: 'Yellow Path', 黑道: 'Black Path' };
const DIR_SHORT = { 南: 'S', 西南: 'SW', 西: 'W', 西北: 'NW', 北: 'N', 东北: 'NE', 东: 'E', 东南: 'SE' };
const GOD_KEY_EN = { 喜: 'J', 福: 'F', 财: 'W', 阳: 'D', 阴: 'N', 煞: '×' };

// ── small renderers (they return simplified Chinese or English) ─────
const icon = (name) => `<svg class="ic" aria-hidden="true" focusable="false"><use href="#i-${name}"/></svg>`;

// A 宜 or 忌 item: its icon, and a button that explains it. kind is 'yi' or
// 'ji'; scope 'day' or 'hour'. Activities are named by index, never by the
// Chinese key, so the 繁 conversion of the markup can't break the lookup.
function termList(list, kind, scope) {
  return list
    .map((t) => {
      const i = actIndex(t);
      if (i < 0) return `<li><span class="act plain">${esc(term(t))}</span></li>`;
      return `<li><button type="button" class="act" data-a="${i}" data-k="${kind}" data-s="${scope}" aria-haspopup="dialog">${icon(ACTS[t].icon)}<span>${esc(term(t))}</span></button></li>`;
    })
    .join('');
}

const isGood = (word) => word === '吉' || word === '黄道';
const luck = (word) =>
  `<em class="luck ${isGood(word) ? 'good' : 'bad'}">${esc(isEn() ? LUCK_EN[word] ?? word : word)}</em>`;

const clashHTML = (chong) =>
  isEn()
    ? `Clashes ${esc(term(chong.animal))} <small>(${esc(en.ganZhi(chong.ganZhi))})</small>`
    : `冲${esc(chong.animal)}<small>(${esc(chong.ganZhi)})</small>`;
const shaHTML = (sha) => (isEn() ? `sha ${esc(dirName(sha).toLowerCase())}` : `煞${esc(A.normDir(sha))}`);

// A square seal: 宜 in cinnabar, 忌 in ink. The character stays Chinese in
// every language; English adds its meaning beside it.
const seal = (kind, size = '') =>
  `<span class="seal ${kind}${size ? ` ${size}` : ''}"><b lang="${zhLang()}" aria-hidden="${isEn()}">${kind === 'yi' ? '宜' : '忌'}</b>${
    isEn() ? `<span class="seal-en">${kind === 'yi' ? 'Do' : 'Avoid'}</span>` : ''
  }</span>`;

function moonSVG(lunarDay) {
  const r = 10, c = 12;
  const p = ((lunarDay - 0.5) / 29.53) % 1; // 0 new → 0.5 full
  const waxing = p < 0.5;
  const k = Math.cos(2 * Math.PI * p);
  const rx = (Math.abs(k) * r).toFixed(2);
  const outer = waxing ? 1 : 0;
  const inner = waxing ? (k > 0 ? 0 : 1) : k > 0 ? 1 : 0;
  return `<svg class="moon" viewBox="0 0 24 24" aria-hidden="true"><circle class="moon-dark" cx="${c}" cy="${c}" r="${r}"/><path class="moon-lit" d="M${c} ${c - r}A${r} ${r} 0 0 ${outer} ${c} ${c + r}A${rx} ${r} 0 0 ${inner} ${c} ${c - r}Z"/><circle class="moon-rim" cx="${c}" cy="${c}" r="${r}"/></svg>`;
}

// ── the day sheet ───────────────────────────────────────────────────
// Two vertical columns ruled in red, as on a printed almanac page: the
// pillars, then the lunar date. Beside them the tear-off numeral, then 宜 / 忌.
function sheetHTML(day) {
  const E = isEn();
  const L = day.lunar;
  const huang = day.pathType === '黄道';
  const tags = [day.jieqi.today, ...day.festivals].filter(Boolean);
  const vert = (s) => [...s].map((c) => `<span>${esc(c)}</span>`).join('');
  const pillarsZh = [`${day.ganzhi.year}年`, `${day.ganzhi.month}月`, `${day.ganzhi.day}日`];
  const pillarsEn = `${en.ganZhi(day.ganzhi.year)} year, ${en.ganZhi(day.ganzhi.month)} month, ${en.ganZhi(day.ganzhi.day)} day`;
  const lunarText = E ? `${cap(en.lunarMonth(L.monthNum, L.leap))}, day ${L.dayNum}` : `农历${L.month}${L.day}`;
  const jq = day.jieqi.next;
  const nextTerm = E
    ? `${esc(term(jq.name))} ${jq.days === 1 ? 'tomorrow' : `in ${jq.days} days`}`
    : `${esc(jq.name)} · ${jq.days === 1 ? '明日' : `${jq.days}天后`}`;

  return `
    <div class="cols" lang="${zhLang()}" aria-hidden="true">
      <p class="col pillars">${pillarsZh.map((p) => `<span class="pl">${vert(p)}</span>`).join('')}</p>
      <p class="col lunar"><span class="lm">${vert(L.month)}</span><span class="ld">${vert(L.day)}</span></p>
    </div>
    <div class="date">
      <p class="ym">${E ? `${MONTH_EN[day.m - 1]} ${day.y}` : `${day.y}年 ${monthZh(day.m)}`}</p>
      <p class="num${day.red ? ' red' : ''}">${day.d}</p>
      <p class="wk"><span>${E ? WEEK_EN[day.week] : `星期${WEEK_ZH[day.week]}`}</span>${tags.map((t) => `<span class="tag">${esc(term(t))}</span>`).join('')}</p>
      <p class="sr">${esc(lunarText)}. ${esc(E ? pillarsEn : pillarsZh.join(' '))}.</p>
      ${E ? `<p class="lunar-en">${esc(lunarText)}<br><span>${esc(pillarsEn)}</span></p>` : ''}
      <ul class="marks">
        <li class="path ${huang ? 'huang' : 'hei'}"><i aria-hidden="true"></i><b>${esc(term(day.pathType))}</b> ${esc(term(day.tianShen))}</li>
        <li>${E ? `${esc(gloss(day.zhiXing))} day` : `${esc(day.zhiXing)}日`}</li>
        <li>${clashHTML(day.chong)}, ${shaHTML(day.sha)}</li>
        <li class="next-term">${E ? 'Next term: ' : '下一节气 '}${nextTerm}</li>
      </ul>
    </div>
    <div class="yiji">
      <div class="yj yi">${seal('yi', 'lg')}<ul>${termList(day.yi, 'yi', 'day')}</ul></div>
      <div class="yj ji">${seal('ji', 'lg')}<ul>${termList(day.ji, 'ji', 'day')}</ul></div>
    </div>`;
}

const restartAnim = (el, cls) => {
  el.classList.remove('fwd', 'back', 'fade', 'turn');
  void el.offsetWidth; // let the animation run again
  el.classList.add(cls);
};

// The page's one orchestrated motion: the sheet lifts away and the next one
// settles in, up for a later day and down for an earlier one.
function turnPage(dir, html) {
  const sheet = $('#sheet');
  const animate = dir !== null && motionOK() && sheet.childElementCount > 0;
  sheet.innerHTML = html;
  if (animate) restartAnim(sheet, dir > 0 ? 'fwd' : dir < 0 ? 'back' : 'fade');
}

// ── the twelve double hours, as a ribbon from 23:00 to 23:00 ────────
function hoursHTML(day, sel, showNow) {
  const E = isEn();
  const cells = day.times
    .map((t) => {
      const name = E ? BRANCH_ANIMAL[t.zhi] : t.zhi;
      const aria = E
        ? `${name} hour, ${t.range}, ${LUCK_EN[t.luck].toLowerCase()}, ${gloss(t.tianShen)}`
        : `${t.zhi}时 ${t.range} ${t.luck} ${t.tianShen}`;
      return `<button type="button" class="hr ${isGood(t.luck) ? 'good' : 'bad'}" data-i="${t.i}" aria-pressed="${t.i === sel}" aria-label="${esc(aria)}">
        <b class="hz" lang="${E ? 'en' : zhLang()}">${esc(name)}</b><span class="hn">${t.range}</span><span class="hl">${esc(E ? LUCK_EN[t.luck] : t.luck)}</span></button>`;
    })
    .join('');
  let needle = '';
  if (showNow) {
    const n = new Date();
    const pos = (((n.getHours() + 1) % 24) + n.getMinutes() / 60) / 24;
    needle = `<i class="now" style="--at:${(pos * 100).toFixed(2)}%" aria-hidden="true"></i>`;
  }
  return `<div class="ribbon" role="group" aria-label="${E ? 'Double hours' : '十二时辰'}">${cells}${needle}</div>
    <div class="hour" id="hour" aria-live="polite">${hourHTML(day, sel)}</div>`;
}

function hourHTML(day, i) {
  const E = isEn();
  const t = day.times[i];
  const [s, e] = t.range.split('–');
  return `
    <header class="h-head">
      <h3>${E ? `${BRANCH_ANIMAL[t.zhi]} hour` : `${t.zhi}时`}</h3>
      <span class="h-range">${s}:00–${e}:00</span>
      ${luck(t.luck)}
      <span class="h-line">${esc(gz(t.ganZhi))}, ${esc(term(t.tianShen))}, ${clashHTML(t.chong)}, ${shaHTML(t.sha)}</span>
    </header>
    <div class="h-lists">
      <div class="yj yi">${seal('yi', 'sm')}<ul>${termList(t.yi, 'yi', 'hour')}</ul></div>
      <div class="yj ji">${seal('ji', 'sm')}<ul>${termList(t.ji, 'ji', 'hour')}</ul></div>
    </div>`;
}

function selectHour(i) {
  state.hour = i;
  document.querySelectorAll('#hoursBody .hr').forEach((b) => b.setAttribute('aria-pressed', String(+b.dataset.i === i)));
  $('#hour').innerHTML = out(hourHTML(state.day, i));
}

// ── the direction plate: eight trigrams, south at the top ──────────
const C = 150;
const P = (r, deg) => {
  const a = ((deg - 90) * Math.PI) / 180;
  return [+(C + r * Math.cos(a)).toFixed(2), +(C + r * Math.sin(a)).toFixed(2)];
};
const oct = (r) => A.DIRS.map((d) => P(r, A.dirAngle(d) - 22.5).join(',')).join(' ');
const wedge = (r1, r2, a) => {
  const pts = [P(r2, a - 22.5), P(r2, a + 22.5), P(r1, a + 22.5), P(r1, a - 22.5)];
  return `M${pts.map((p) => p.join(' ')).join('L')}Z`;
};

function plateSVG(day) {
  const E = isEn();
  const shaDir = A.normDir(day.sha);
  let s = `<defs><pattern id="hatch" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="6"/></pattern></defs>`;
  s += `<path class="sha-seg" d="${wedge(58, 142, A.dirAngle(shaDir))}"/>`;
  s += `<polygon class="oct" points="${oct(142)}"/><polygon class="oct in" points="${oct(58)}"/>`;
  A.DIRS.forEach((d) => {
    const a = A.dirAngle(d);
    const [x1, y1] = P(58, a - 22.5), [x2, y2] = P(142, a - 22.5);
    const [nx, ny] = P(124, a), [tx, ty] = P(72, a);
    s += `<line class="spoke" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/>
      <text class="dn" x="${nx}" y="${ny}">${E ? DIR_SHORT[d] : d}</text><text class="tg" x="${tx}" y="${ty}">${A.TRIGRAMS[d]}</text>`;
  });
  const byDir = {};
  [...day.gods, { key: '煞', name: '煞方', en: 'Sha', dir: shaDir, sha: true }].forEach((g) => (byDir[g.dir] ||= []).push(g));
  Object.entries(byDir).forEach(([dir, list]) => {
    list.forEach((g, k) => {
      const [x, y] = P(98, A.dirAngle(dir) + (k - (list.length - 1) / 2) * 15);
      const label = E ? `${g.en}, ${en.dir(dir)}` : `${g.name} ${dir}`;
      s += `<g class="god${g.sha ? ' sha' : ''}"><title>${esc(label)}</title><circle cx="${x}" cy="${y}" r="11"/><text x="${x}" y="${y}">${E ? GOD_KEY_EN[g.key] : g.key}</text></g>`;
    });
  });
  const [stem, branch] = [...day.ganzhi.day];
  s += `<text class="hub" x="${C}" y="${C - 13}">${esc(E ? en.stem(stem) : stem)}</text><text class="hub" x="${C}" y="${C + 15}">${esc(E ? en.branch(branch) : branch)}</text>`;
  return `<svg viewBox="0 0 300 300" role="img" aria-label="${E ? 'Directions of the gods today, south at the top' : '今日诸神方位，上南下北'}">${s}</svg>`;
}

function legendHTML(day) {
  const E = isEn();
  const row = (key, name, enName, dir, cls = '') =>
    `<li><i class="dot${cls}">${E ? GOD_KEY_EN[key] : key}</i><span>${esc(E ? enName : name)}</span><b>${esc(dirName(dir))}</b></li>`;
  return `<ul class="legend">${day.gods.map((g) => row(g.key, g.name, g.en, g.dir)).join('')}${row('煞', '煞方', 'Sha', A.normDir(day.sha), ' sha')}</ul>`;
}

function almanacHTML(day) {
  const E = isEn();
  const jq = day.jieqi;
  const hou = (jq.hou.split(' ')[1] || '').trim();
  const star = day.nineStar;
  const facts = E
    ? [
        ['Na yin', esc(en.nayin(day.nayin))],
        ['Mansion', `${esc(en.xiu(day.xiu.name))} ${luck(day.xiu.luck)}<small>${esc(en.luminary(day.xiu.luminary))}, ${esc(en.beast(day.xiu.beast))}</small>`],
        ['Flying star', esc(en.nineStar(star))],
        ['Fetal god', esc(en.tai(day.tai))],
        ['Moon', `${moonSVG(day.moon.day)} ${esc(en.moon(day.moon.name))}`],
        ['Solar term', `${esc(term(jq.current))}, ${esc(en.hou(hou).toLowerCase())}<small>${esc(en.wuHou(jq.wuHou))}</small>`],
        ["Peng Zu's taboos", day.pengZu.map((l) => esc(en.pengZu(l))).join('<br>'), 'wide'],
      ]
    : [
        ['纳音', esc(day.nayin)],
        ['星宿', `<details><summary>${esc(day.xiu.full)} ${luck(day.xiu.luck)}</summary><p>${esc(day.xiu.song)}</p></details>`],
        ['九星', esc(star.num + star.colour + star.element)],
        ['胎神', esc(day.tai)],
        ['月相', `${moonSVG(day.moon.day)} ${esc(day.moon.name)}`],
        ['节气', `${esc(jq.current)}${esc(hou)}<small>${esc(jq.wuHou)}</small>`],
        ['彭祖百忌', day.pengZu.map(esc).join('<br>'), 'wide'],
      ];
  const spirits = (list) => list.map((x) => `<li>${esc(E ? en.shensha(x) : x)}</li>`).join('');
  return `
    <div class="al">
      <figure class="plate">
        ${plateSVG(day)}
        <figcaption>${legendHTML(day)}</figcaption>
      </figure>
      <div class="al-text">
        <dl class="facts">
          ${facts.map(([label, html, cls]) => `<div class="fact${cls ? ` ${cls}` : ''}"><dt>${label}</dt><dd>${html}</dd></div>`).join('')}
        </dl>
        <div class="shensha">
          <section class="good"><h3>${E ? 'Lucky stars' : '吉神宜趋'}</h3><ul>${spirits(day.jiShen)}</ul></section>
          <section class="bad"><h3>${E ? 'Baleful stars' : '凶煞宜忌'}</h3><ul>${spirits(day.xiongSha)}</ul></section>
        </div>
      </div>
    </div>`;
}

// ── month grid ──────────────────────────────────────────────────────
const lunarYearsEn = (years) =>
  years.length > 1
    ? years.map((x) => `${en.ganZhi(x.ganZhi)} (${gloss(x.zodiac)})`).join(' to ')
    : `${en.ganZhi(years[0].ganZhi)}, Year of the ${gloss(years[0].zodiac)}`;
const lunarMonthsEn = (months) =>
  `${months.map((x) => `${x.leap ? 'leap ' : ''}${en.ordinal(x.num)}`).join(' and ')} month${months.length > 1 ? 's' : ''}`;

function renderChips() {
  $('#activities').innerHTML = out(
    A.ACTIVITIES.map(
      (a, i) => `<button type="button" class="chip" data-a="${i}" aria-pressed="${a === state.activity}">${icon(ACTS[a].icon)}<span>${esc(term(a))}</span></button>`,
    ).join(''),
  );
}

function renderMonth(animate = false) {
  const E = isEn();
  const { y, m } = state.view;
  const mo = A.getMonth(y, m);
  const today = todayYmd();
  const act = state.activity;

  $('#monthTitle').innerHTML = out(E ? `${MONTH_EN[m - 1]} <span>${y}</span>` : `${monthZh(m)} <span>${y}</span>`);
  $('#monthLunar').innerHTML = out(
    E
      ? `Lunar ${esc(lunarYearsEn(mo.years))}, ${esc(lunarMonthsEn(mo.months))}`
      : `农历${mo.lunarYears.map(esc).join('至')} · ${mo.lunarMonths.map(esc).join('至')}`,
  );

  let count = 0;
  const head = [...WEEK_ZH]
    .map((w, i) => `<div class="wd${i === 0 ? ' sun' : ''}" aria-hidden="true">${E ? WEEK_EN[i].slice(0, 3) : w}</div>`)
    .join('');
  const cells = mo.cells
    .map((c) => {
      const v = A.verdict(c, act);
      if (v === 'good' && c.inMonth) count++;
      const sel = sameDay(c, state.sel);
      const cls = [
        'cell',
        c.inMonth ? '' : 'out',
        sameDay(c, today) ? 'today' : '',
        sel ? 'sel' : '',
        c.huang ? 'huang' : '',
        c.week === 0 || c.festivals.length || c.jieqi ? 'red' : '',
        c.lunarFirst ? 'first' : '',
        v || '',
      ].filter(Boolean).join(' ');
      const lunarLabel = E
        ? c.lunarFirst
          ? `${c.leap ? 'Leap' : 'Month'} ${c.lunarMonthNum}`
          : `${c.lunarMonthNum}/${c.lunarDayNum}`
        : c.lunarLabel;
      const label = c.label ? `<span class="fest">${esc(term(c.label))}</span>` : `<span class="ld">${esc(lunarLabel)}</span>`;
      const aria = E
        ? `${WEEK_EN[c.week]} ${c.d} ${MONTH_EN[c.m - 1]}, lunar ${en.lunarMonth(c.lunarMonthNum, c.leap)} day ${c.lunarDayNum}${c.label ? `, ${term(c.label)}` : ''}, ${c.huang ? 'yellow path' : 'black path'}${v === 'good' ? `, good for ${gloss(act).toLowerCase()}` : v === 'bad' ? `, avoid ${gloss(act).toLowerCase()}` : ''}`
        : `${c.m}月${c.d}日 星期${WEEK_ZH[c.week]}，农历${c.lunarMonth}${c.lunarDay}${c.label ? `，${c.label}` : ''}，${c.huang ? '黄道' : '黑道'}${v === 'good' ? `，宜${act}` : v === 'bad' ? `，忌${act}` : ''}`;
      const verdictMark = v ? `<b class="vm" aria-hidden="true">${v === 'good' ? '宜' : '忌'}</b>` : '';
      return `<button type="button" class="${cls}" data-iso="${c.iso}" aria-label="${esc(aria)}"${sel ? ' aria-current="date"' : ''}>
        <span class="n">${c.d}</span>${label}${verdictMark}</button>`;
    })
    .join('');
  const grid = $('#grid');
  grid.innerHTML = out(head + cells);
  if (animate && motionOK()) restartAnim(grid, 'turn');

  const days = E ? `day${count === 1 ? '' : 's'}` : '';
  $('#zeriResult').innerHTML = out(
    act
      ? E
        ? `<b>${count}</b> good ${days} this month for ${esc(gloss(act).toLowerCase())}`
        : `本月宜${esc(act)}的日子 <b>${count}</b> 天`
      : E
        ? 'Pick an activity to see which days suit it.'
        : '选一项，看本月哪几天适宜。',
  );
  const ai = String(A.ACTIVITIES.indexOf(act));
  document.querySelectorAll('#activities .chip').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.a === ai)));
}

// ── 宜忌 explained: a hover card, and a dialog on click ─────────────
const actOf = (btn) => ACT_KEYS[+btn.dataset.a];
const lang2 = () => (isEn() ? 'en' : 'zh');

function tipHTML(t) {
  const a = ACTS[t];
  const L = lang2();
  return `<p class="tip-head">${icon(a.icon)}<b>${esc(term(t))}</b><span>${esc(CATS[a.cat][L])}</span></p>
    <p class="tip-now">${esc(a[L].now)}</p>
    <p class="tip-hint">${esc(ui('actHint'))}</p>`;
}

const tip = { timer: 0, btn: null };
function placeTip(btn) {
  const el = $('#actTip');
  const r = btn.getBoundingClientRect();
  const vw = document.documentElement.clientWidth;
  const { offsetWidth: w, offsetHeight: h } = el;
  const x = Math.max(10, Math.min(r.left + r.width / 2 - w / 2, vw - w - 10));
  const above = r.top - h - 12 >= 8;
  el.style.left = `${x}px`;
  el.style.top = `${above ? r.top - h - 10 : r.bottom + 10}px`;
}
function showTip(btn) {
  clearTimeout(tip.timer);
  const el = $('#actTip');
  tip.btn = btn;
  el.innerHTML = out(tipHTML(actOf(btn)));
  el.dataset.k = btn.dataset.k;
  el.hidden = false;
  placeTip(btn);
  el.classList.add('on');
}
function hideTip() {
  clearTimeout(tip.timer);
  tip.btn = null;
  const el = $('#actTip');
  el.classList.remove('on');
  el.hidden = true;
}

function dialogHTML(t, kind, scope) {
  const E = isEn();
  const L = lang2();
  const a = ACTS[t];
  const day = state.day;
  const name = term(t);
  const yi = kind === 'yi';
  const isToday = sameDay(day, todayYmd());

  let when;
  if (scope === 'hour') {
    const h = day.times[state.hour];
    const [s, e] = h.range.split('–');
    when = E ? `for the ${BRANCH_ANIMAL[h.zhi]} hour (${s}:00–${e}:00)` : `${h.zhi}时（${s}:00–${e}:00）`;
  } else {
    when = E ? (isToday ? 'today' : `on ${day.d} ${MONTH_EN[day.m - 1]}`) : isToday ? '今天' : `${day.m}月${day.d}日`;
  }
  const later = scope === 'hour' ? (E ? 'another hour' : '另选时辰') : E ? 'another day' : '另择一天';
  const verdict =
    a.cat === 'general'
      ? E ? `Written under Avoid ${when}.` : `${when}的「忌」写着这一条。`
      : yi
        ? E ? `Listed under Do ${when}: a good time for it.` : `${when}列在「宜」：若有这类安排，正是时候。`
        : E ? `Listed under Avoid ${when}: if it can wait, choose ${later}.` : `${when}列在「忌」：能改期的话，不妨${later}。`;

  let days = '';
  if (a.cat !== 'general') {
    const good = A.getMonth(day.y, day.m).cells.filter((c) => c.inMonth && A.verdict(c, t) === 'good');
    const today = todayYmd();
    const list = good.length
      ? `<div class="gd-list">${good
          .map((c) => {
            const cls = ['gd', sameDay(c, day) ? 'sel' : '', sameDay(c, today) ? 'today' : ''].filter(Boolean).join(' ');
            const label = E ? `${WEEK_EN[c.week]} ${c.d} ${MONTH_EN[c.m - 1]}` : `${c.m}月${c.d}日 星期${WEEK_ZH[c.week]}`;
            return `<button type="button" class="${cls}" data-iso="${c.iso}" aria-label="${esc(label)}"${sameDay(c, day) ? ' aria-current="date"' : ''}><b>${c.d}</b><span>${E ? WEEK_EN[c.week].slice(0, 3) : `周${WEEK_ZH[c.week]}`}</span></button>`;
          })
          .join('')}</div>`
      : `<p class="gd-none">${E ? 'No day this month lists it under Do.' : '本月没有哪一天把它列为「宜」。'}</p>`;
    days = `<section class="dlg-days">
      <h3>${E ? `Good days for it in ${MONTH_EN[day.m - 1]}` : `${day.m}月宜${esc(name)}的日子`}${good.length ? ` <b>${good.length}</b>` : ''}</h3>
      ${list}
    </section>`;
  }

  return `
    <button type="button" class="dlg-x" data-close aria-label="${esc(ui('close'))}">${icon('x')}</button>
    <header class="dlg-head">
      <span class="dlg-icon ${kind}">${icon(a.icon)}</span>
      <div>
        <p class="dlg-cat">${esc(CATS[a.cat][L])}</p>
        <h2 id="actTitle">${esc(name)}${E ? ` <span class="dlg-zh" lang="zh-Hans">${esc(t)}</span>` : ''}</h2>
      </div>
    </header>
    <p class="dlg-verdict ${kind}">${seal(kind, 'sm')}<span>${esc(verdict)}</span></p>
    <dl class="dlg-def">
      <div><dt>${esc(ui('actThen'))}</dt><dd>${esc(a[L].was)}</dd></div>
      <div><dt>${esc(ui('actToday'))}</dt><dd>${esc(a[L].now)}</dd></div>
    </dl>
    ${days}`;
}

function openAct(btn) {
  hideTip();
  const dlg = $('#actDlg');
  $('#actBody').innerHTML = out(dialogHTML(actOf(btn), btn.dataset.k, btn.dataset.s));
  dlg.showModal();
  dlg.querySelector('.dlg-x').focus();
}

function wireActs() {
  const isAct = (e) => e.target.closest?.('.act:not(.plain)');
  // Hover (a mouse only) or keyboard focus shows the card; a click opens the dialog.
  document.addEventListener('pointerover', (e) => {
    if (e.pointerType !== 'mouse') return;
    const btn = isAct(e);
    if (!btn || btn === tip.btn) return;
    clearTimeout(tip.timer);
    // once a card is up, moving along the list swaps it at once
    tip.timer = setTimeout(() => showTip(btn), $('#actTip').hidden ? 220 : 0);
  });
  document.addEventListener('pointerout', (e) => {
    const btn = isAct(e);
    if (!btn || btn.contains(e.relatedTarget)) return;
    clearTimeout(tip.timer);
    tip.timer = setTimeout(hideTip, 90);
  });
  document.addEventListener('focusin', (e) => {
    const btn = isAct(e);
    if (btn && btn.matches(':focus-visible')) showTip(btn);
  });
  document.addEventListener('focusout', (e) => { if (isAct(e)) hideTip(); });
  document.addEventListener('click', (e) => {
    const btn = isAct(e);
    if (btn) openAct(btn);
  });
  window.addEventListener('scroll', () => { if (tip.btn) hideTip(); }, { passive: true });
  window.addEventListener('resize', () => { if (tip.btn) hideTip(); });

  const dlg = $('#actDlg');
  dlg.addEventListener('click', (e) => {
    if (e.target === dlg || e.target.closest('[data-close]')) { dlg.close(); return; }
    const gd = e.target.closest('.gd');
    const d = gd && parseIso(gd.dataset.iso);
    if (!d) return;
    dlg.close();
    if (!sameDay(d, state.sel)) jump(d);
    $('#sheet').focus({ preventScroll: true });
    $('#sheet').scrollIntoView({ behavior: motionOK() ? 'smooth' : 'auto', block: 'nearest' });
  });
}

// ── navigation ──────────────────────────────────────────────────────
function renderHours() {
  const day = state.day;
  const isToday = sameDay(day, todayYmd());
  $('#hoursBody').innerHTML = out(hoursHTML(day, state.hour, isToday));
  const good = day.times.filter((t) => isGood(t.luck)).length;
  $('#hoursNote').innerHTML = out(isEn() ? `${good} of 12 hours are good` : `十二时辰中 ${good} 个吉时`);
}

function renderDay(dir) {
  const E = isEn();
  const day = state.day;
  turnPage(dir, out(sheetHTML(day)));
  renderHours();
  $('#almanacBody').innerHTML = out(almanacHTML(day));
  $('#yearInfo').innerHTML = out(
    E ? `${esc(en.ganZhi(day.lunar.yearGanZhi))}, Year of the ${esc(gloss(day.lunar.zodiac))}` : `${esc(day.lunar.yearGanZhi)}${esc(day.lunar.zodiac)}年`,
  );
  $('#picker').value = day.iso;
  $('#todayBtn').classList.toggle('is-today', sameDay(state.sel, todayYmd()));
  document.title = out(
    E
      ? `${WEEK_EN[day.week]} ${day.d} ${MONTH_EN[day.m - 1]} ${day.y} · Tung Shing`
      : `${day.m}月${day.d}日 ${day.lunar.month}${day.lunar.day} · 通胜`,
  );
}

function go(date, dir = 0) {
  const monthChanged = state.view.y !== date.y || state.view.m !== date.m;
  state.sel = date;
  state.view = { y: date.y, m: date.m };
  const day = (state.day = A.getDay(date.y, date.m, date.d));
  const isToday = sameDay(date, todayYmd());

  renderDay(dir);
  renderMonth(monthChanged);
  $('#announce').textContent = out(
    isEn()
      ? `${day.d} ${MONTH_EN[day.m - 1]} ${day.y}, lunar ${en.lunarMonth(day.lunar.monthNum, day.lunar.leap)} day ${day.lunar.dayNum}, ${gloss(day.tianShen)}, ${gloss(day.pathType)}`
      : `${day.y}年${day.m}月${day.d}日，农历${day.lunar.month}${day.lunar.day}，${day.pathType}${day.tianShen}`,
  );

  const url = isToday ? location.pathname + location.search : `#${day.iso}`;
  history.replaceState(null, '', url);
}

const step = (n) => go(shiftDays(state.sel, n), Math.sign(n));
const jump = (date) => go(date, Math.sign(utc(date) - utc(state.sel)));

// ── language switch ─────────────────────────────────────────────────
// The traditional Kai face is only fetched once someone picks 繁.
const HANT_FONT = 'https://fonts.googleapis.com/css2?family=LXGW+WenKai+TC:wght@400;700&display=swap';
function loadHantFont() {
  if (document.getElementById('font-hant')) return;
  const link = Object.assign(document.createElement('link'), { id: 'font-hant', rel: 'stylesheet', href: HANT_FONT });
  document.head.appendChild(link);
}

// Static text in index.html carries data-t (content) or data-ta
// ("attr:key attr:key") pointing at a UI string.
function applyStatic() {
  document.querySelectorAll('[data-t]').forEach((el) => { el.innerHTML = out(ui(el.dataset.t)); });
  document.querySelectorAll('[data-ta]').forEach((el) => {
    for (const pair of el.dataset.ta.split(' ')) {
      const [attr, key] = pair.split(':');
      el.setAttribute(attr, out(ui(key)));
    }
  });
  $('meta[name="description"]').setAttribute('content', out(ui('description')));
}

function setLang(lang, save = false) {
  state.lang = lang;
  document.documentElement.lang = LANGS[lang].html;
  if (lang === 'hant') loadHantFont();
  if (save) store.set('tungshing.lang', lang);
  document.querySelectorAll('#langs [data-lang]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.lang === lang)));
  applyStatic();
  renderChips();
  if (state.day) {
    renderDay(null);
    renderMonth();
  }
}

// ── wiring ──────────────────────────────────────────────────────────
function init() {
  document.body.insertAdjacentHTML('afterbegin', SPRITE);
  setLang(state.lang);
  if (typeof globalThis.Solar === 'undefined') {
    $('#sheet').innerHTML = `<p class="error">${out(ui('loadError'))}</p>`;
    return;
  }

  $('#prevDay').addEventListener('click', () => step(-1));
  $('#nextDay').addEventListener('click', () => step(1));
  $('#todayBtn').addEventListener('click', () => jump(todayYmd()));
  $('#picker').addEventListener('change', (e) => {
    const d = parseIso(e.target.value);
    if (d) jump(d);
  });
  $('#langs').addEventListener('click', (e) => {
    const b = e.target.closest('[data-lang]');
    if (b && b.dataset.lang !== state.lang) setLang(b.dataset.lang, true);
  });

  $('#prevMonth').addEventListener('click', () => {
    const { y, m } = state.view;
    state.view = m === 1 ? { y: y - 1, m: 12 } : { y, m: m - 1 };
    renderMonth(true);
  });
  $('#nextMonth').addEventListener('click', () => {
    const { y, m } = state.view;
    state.view = m === 12 ? { y: y + 1, m: 1 } : { y, m: m + 1 };
    renderMonth(true);
  });
  $('#grid').addEventListener('click', (e) => {
    const btn = e.target.closest('.cell');
    const d = btn && parseIso(btn.dataset.iso);
    if (d && !sameDay(d, state.sel)) jump(d);
  });
  $('#activities').addEventListener('click', (e) => {
    const chip = e.target.closest('.chip');
    if (!chip) return;
    const act = A.ACTIVITIES[+chip.dataset.a];
    state.activity = state.activity === act ? null : act;
    renderMonth();
  });

  wireActs();

  $('#hoursBody').addEventListener('click', (e) => {
    const hr = e.target.closest('.hr');
    if (hr) selectHour(+hr.dataset.i);
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && tip.btn) hideTip();
    if (e.altKey || e.ctrlKey || e.metaKey || e.defaultPrevented || $('#actDlg').open) return;
    if (/^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName)) return;
    if (e.key === 'ArrowLeft') { e.preventDefault(); step(-1); }
    else if (e.key === 'ArrowRight') { e.preventDefault(); step(1); }
    else if (e.key === 't' || e.key === 'T') jump(todayYmd());
  });

  window.addEventListener('hashchange', () => {
    const d = parseIso(decodeURIComponent(location.hash.slice(1)));
    if (d && !sameDay(d, state.sel)) jump(d);
  });

  // Keep the hour needle honest while the page is open.
  setInterval(() => {
    if (!state.day || !sameDay(state.sel, todayYmd())) return;
    const now = $('#hoursBody .now');
    if (!now) return;
    const n = new Date();
    now.style.setProperty('--at', `${(((((n.getHours() + 1) % 24) + n.getMinutes() / 60) / 24) * 100).toFixed(2)}%`);
  }, 60_000);

  go(state.sel, 0);
}

init();
