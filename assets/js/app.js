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

const luck = (word) =>
  `<em class="luck ${word === '吉' || word === '黄道' ? 'good' : 'bad'}">${esc(isEn() ? LUCK_EN[word] ?? word : word)}</em>`;

const clashHTML = (chong) =>
  isEn()
    ? `Clashes ${esc(term(chong.animal))} <small>(${esc(en.ganZhi(chong.ganZhi))})</small>`
    : `冲${esc(chong.animal)}<small>(${esc(chong.ganZhi)})</small>`;
const shaHTML = (sha) => (isEn() ? `Sha ${esc(dirName(sha).toLowerCase())}` : `煞${esc(A.normDir(sha))}`);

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
function sheetHTML(day) {
  const E = isEn();
  const L = day.lunar;
  const tags = [day.jieqi.today, ...day.festivals].filter(Boolean);
  const huang = day.pathType === '黄道';
  const pillars = E
    ? [`${en.ganZhi(day.ganzhi.year)} year`, `${en.ganZhi(day.ganzhi.month)} month`, `${en.ganZhi(day.ganzhi.day)} day`]
    : [`${day.ganzhi.year}年`, `${day.ganzhi.month}月`, `${day.ganzhi.day}日`];
  return `
    <div class="binding"><span class="b-yr">${day.y}</span><span class="b-mid">${E ? 'Tung Shing' : '通胜日历'}</span><span class="b-end">${E ? `Year of the ${esc(gloss(L.zodiac))}` : `${esc(L.zodiac)}年`}</span></div>
    <div class="perf" aria-hidden="true"></div>
    <div class="sheet-head"><span class="sheet-month">${E ? MONTH_EN[day.m - 1] : monthZh(day.m)}</span></div>
    <div class="stamp ${huang ? 'huang' : 'hei'}"><b>${esc(term(day.pathType))}</b><span>${esc(term(day.tianShen))}</span></div>
    <div class="sheet-main">
      <p class="v pillars">${pillars.map((p) => `<span>${esc(p)}</span>`).join('')}</p>
      <p class="daynum${day.red ? ' red' : ''}">${day.d}</p>
      <p class="v lunar-date">${
        E
          ? `<span>${esc(cap(en.lunarMonth(L.monthNum, L.leap)))}</span><b>Day ${L.dayNum}</b>`
          : `<span>${esc(L.month)}</span><b>${esc(L.day)}</b>`
      }</p>
    </div>
    <p class="weekday">${E ? WEEK_EN[day.week] : `星期${WEEK_ZH[day.week]}`}</p>
    ${tags.length ? `<ul class="tags">${tags.map((t) => `<li>${esc(term(t))}</li>`).join('')}</ul>` : ''}
    <div class="yiji">
      <div class="yi"><span class="mark">${E ? 'Do' : '宜'}</span><ul>${termList(day.yi, 'yi', 'day')}</ul></div>
      <div class="ji"><span class="mark">${E ? 'Avoid' : '忌'}</span><ul>${termList(day.ji, 'ji', 'day')}</ul></div>
    </div>
    <p class="sheet-foot">
      <span>${clashHTML(day.chong)}</span>
      <span>${shaHTML(day.sha)}</span>
      <span>${E ? `${esc(gloss(day.zhiXing))} day` : `${esc(day.zhiXing)}日`}</span>
      <span>${E ? `${esc(en.xiu(day.xiu.name))} mansion` : esc(day.xiu.full)}</span>
    </p>`;
}

const restartAnim = (el, cls) => {
  el.classList.remove('drop', 'settle', 'fade', 'turn');
  void el.offsetWidth; // let the animation run again
  el.classList.add(cls);
};

// Forward: the old page tears off the pad. Back: the earlier page drops in.
// dir null redraws in place (a language switch).
function turnPage(dir, html) {
  const sheet = $('#sheet');
  const animate = dir !== null && motionOK() && sheet.childElementCount > 0;
  if (animate && dir > 0) {
    const wrap = sheet.parentNode;
    wrap.querySelectorAll('.ghost').forEach((g, i, all) => { if (i < all.length - 2) g.remove(); });
    const ghost = sheet.cloneNode(true);
    ghost.removeAttribute('id');
    ghost.removeAttribute('tabindex');
    ghost.setAttribute('aria-hidden', 'true');
    ghost.classList.remove('drop', 'settle', 'fade');
    ghost.classList.add('ghost');
    Object.assign(ghost.style, {
      top: `${sheet.offsetTop}px`,
      left: `${sheet.offsetLeft}px`,
      width: `${sheet.offsetWidth}px`,
      height: `${sheet.offsetHeight}px`,
    });
    wrap.appendChild(ghost);
    ghost.addEventListener('animationend', () => ghost.remove(), { once: true });
    sheet.innerHTML = html;
    restartAnim(sheet, 'settle');
  } else {
    sheet.innerHTML = html;
    if (animate) restartAnim(sheet, dir < 0 ? 'drop' : 'fade');
  }
}

// ── the luopan: twelve double hours around eight directions ─────────
const C = 210;
const P = (r, deg) => {
  const a = ((deg - 90) * Math.PI) / 180;
  return [+(C + r * Math.cos(a)).toFixed(2), +(C + r * Math.sin(a)).toFixed(2)];
};
const sector = (r1, r2, a1, a2) => {
  const [x1, y1] = P(r2, a1), [x2, y2] = P(r2, a2), [x3, y3] = P(r1, a2), [x4, y4] = P(r1, a1);
  return `M${x1} ${y1}A${r2} ${r2} 0 0 1 ${x2} ${y2}L${x3} ${y3}A${r1} ${r1} 0 0 0 ${x4} ${y4}Z`;
};
const hourAngle = (i) => (i - 6) * 30; // 午 at the top

function dialSVG(day, sel, showNow) {
  const E = isEn();
  let s = `<defs><pattern id="hatch" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="5"/></pattern></defs>`;

  // directions ring (south on top) with the Later Heaven trigrams
  A.DIRS.forEach((dir) => {
    const a = A.dirAngle(dir);
    const [nx, ny] = P(98, a), [tx, ty] = P(80, a);
    s += `<path class="dir-seg" d="${sector(66, 112, a - 22.5, a + 22.5)}"/>
      <text class="dn" x="${nx}" y="${ny}">${E ? DIR_SHORT[dir] : dir}</text><text class="tg" x="${tx}" y="${ty}">${A.TRIGRAMS[dir]}</text>`;
  });

  // gods ring: where joy, fortune and wealth sit today, and where 煞 lies
  const shaDir = A.normDir(day.sha);
  const sa = A.dirAngle(shaDir);
  s += `<path class="sha-seg" d="${sector(112, 152, sa - 22.5, sa + 22.5)}"/>`;
  s += `<circle class="ring" cx="${C}" cy="${C}" r="112"/><circle class="ring" cx="${C}" cy="${C}" r="152"/>`;
  const byDir = {};
  [...day.gods, { key: '煞', name: '煞方', en: 'Sha', dir: shaDir, sha: true }].forEach((g) => (byDir[g.dir] ||= []).push(g));
  Object.entries(byDir).forEach(([dir, list]) => {
    list.forEach((g, k) => {
      const [x, y] = P(132, A.dirAngle(dir) + (k - (list.length - 1) / 2) * 14);
      const label = E ? `${g.en} · ${en.dir(dir)}` : `${g.name} ${dir}`;
      s += `<g class="god${g.sha ? ' sha' : ''}"><title>${esc(label)}</title><circle cx="${x}" cy="${y}" r="11.5"/><text x="${x}" y="${y}">${E ? GOD_KEY_EN[g.key] : g.key}</text></g>`;
    });
  });

  // hours ring
  day.times.forEach((t) => {
    const mid = hourAngle(t.i);
    // name above, clock range below, so the side segments don't collide
    const [cx, cy] = P(179, mid);
    const name = E ? BRANCH_ANIMAL[t.zhi] : t.zhi;
    const aria = E
      ? `${name} hour, ${t.range}, ${LUCK_EN[t.luck].toLowerCase()}, ${gloss(t.tianShen)}`
      : `${t.zhi}时 ${t.range} ${t.luck} ${t.tianShen}`;
    s += `<g class="hr ${t.luck === '吉' ? 'good' : 'bad'}" data-i="${t.i}" tabindex="0" role="button" aria-pressed="${t.i === sel}" aria-label="${esc(aria)}">
      <path d="${sector(152, 206, mid - 15, mid + 15)}"/>
      <text class="hz" x="${cx}" y="${cy - 8}">${name}</text><text class="hn" x="${cx}" y="${cy + 14}">${t.range}</text></g>`;
  });
  const ms = hourAngle(sel);
  s += `<path class="hr-sel" d="${sector(152, 206, ms - 15, ms + 15)}"/>`;

  // centre: the day pillar
  const [stem, branch] = [...day.ganzhi.day];
  s += `<circle class="hub" cx="${C}" cy="${C}" r="66"/><circle class="hub-in" cx="${C}" cy="${C}" r="58"/>
    <text class="hub-gz" x="${C}" y="${C - 15}">${esc(E ? en.stem(stem) : stem)}</text>
    <text class="hub-gz" x="${C}" y="${C + 19}">${esc(E ? en.branch(branch) : branch)}</text>`;

  if (showNow) {
    const n = new Date();
    const a = (n.getHours() + n.getMinutes() / 60 - 12) * 15;
    const [x1, y1] = P(146, a), [x2, y2] = P(210, a);
    s += `<g class="now-tick"><line class="halo" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/><line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/><circle cx="${x1}" cy="${y1}" r="3.5"/></g>`;
  }
  return `<svg viewBox="0 0 420 420" role="group" aria-label="${E ? 'Hours and directions' : '时辰与方位'}">${s}</svg>`;
}

function hourHTML(day, i) {
  const E = isEn();
  const t = day.times[i];
  const [s, e] = t.range.split('–');
  return `
    <header>
      <b class="h-zhi">${E ? `${BRANCH_ANIMAL[t.zhi]} hour` : `${t.zhi}时`}</b>
      <span class="h-range">${s}:00 – ${e}:00</span>
      <span class="h-gz">${esc(gz(t.ganZhi))}</span>
      ${luck(t.luck)}
    </header>
    <p class="h-line">${esc(term(t.tianShen))} <span class="dim">${esc(term(t.pathType))}</span> · ${clashHTML(t.chong)} · ${shaHTML(t.sha)}</p>
    <div class="mini yi"><span class="m">${E ? 'Do' : '宜'}</span><ul>${termList(t.yi, 'yi', 'hour')}</ul></div>
    <div class="mini ji"><span class="m">${E ? 'Avoid' : '忌'}</span><ul>${termList(t.ji, 'ji', 'hour')}</ul></div>`;
}

function legendHTML(day) {
  const E = isEn();
  const row = (key, name, enName, dir, cls = '') =>
    `<li><i class="dot${cls}">${E ? GOD_KEY_EN[key] : key}</i>${esc(E ? enName : name)} <b>${esc(dirName(dir))}</b></li>`;
  return `<ul class="legend">${day.gods.map((g) => row(g.key, g.name, g.en, g.dir)).join('')}${row('煞', '煞方', 'Sha', A.normDir(day.sha), ' sha')}</ul>`;
}

function almanacHTML(day) {
  const E = isEn();
  const jq = day.jieqi;
  const hou = (jq.hou.split(' ')[1] || '').trim();
  const { year, month, day: dayGz } = day.ganzhi;
  const star = day.nineStar;
  const facts = E
    ? [
        ['Pillars', `${en.ganZhi(year)} year · ${en.ganZhi(month)} month · ${en.ganZhi(dayGz)} day`, 'wide'],
        ['Day deity', `${esc(term(day.tianShen))} ${luck(day.pathType)}`],
        ['Day officer', `${esc(gloss(day.zhiXing))} day`],
        ['Clash', `${clashHTML(day.chong)} · ${shaHTML(day.sha)}`],
        ['Na yin', esc(en.nayin(day.nayin))],
        ['Mansion', `${esc(en.xiu(day.xiu.name))} <small>${esc(en.luminary(day.xiu.luminary))} · ${esc(en.beast(day.xiu.beast))}</small> ${luck(day.xiu.luck)}`],
        ['Flying star', esc(en.nineStar(star))],
        ['Fetal god', esc(en.tai(day.tai))],
        ['Moon', `${moonSVG(day.moon.day)} ${esc(en.moon(day.moon.name))}`],
        ['Solar term', `${esc(term(jq.current))} · ${esc(en.hou(hou))}: ${esc(en.wuHou(jq.wuHou))}
          <span class="next">Next: ${esc(term(jq.next.name))}, ${jq.next.d} ${MONTH_EN[jq.next.m - 1]} · ${jq.next.days === 1 ? 'tomorrow' : `in ${jq.next.days} days`}</span>`, 'wide'],
        ["Peng Zu's taboos", day.pengZu.map((l) => esc(en.pengZu(l))).join('<br>'), 'wide'],
      ]
    : [
        ['干支', `${esc(year)}年 ${esc(month)}月 ${esc(dayGz)}日`, 'wide'],
        ['值神', `${esc(day.tianShen)} ${luck(day.pathType)}`],
        ['建除', `${esc(day.zhiXing)}日`],
        ['冲煞', `${clashHTML(day.chong)} ${shaHTML(day.sha)}`],
        ['纳音', esc(day.nayin)],
        ['星宿', `<details><summary>${esc(day.xiu.full)} ${luck(day.xiu.luck)}</summary><p>${esc(day.xiu.song)}</p></details>`],
        ['九星', esc(star.num + star.colour + star.element)],
        ['胎神', esc(day.tai)],
        ['月相', `${moonSVG(day.moon.day)} ${esc(day.moon.name)}`],
        ['节气', `${esc(jq.current)} ${esc(hou)} · ${esc(jq.wuHou)}
          <span class="next">下一节气 ${esc(jq.next.name)} ${jq.next.m}月${jq.next.d}日 · ${jq.next.days === 1 ? '明日' : `${cnNum(jq.next.days)}天后`}</span>`, 'wide'],
        ['彭祖百忌', day.pengZu.map(esc).join('<br>'), 'wide'],
      ];
  const spirits = (list) => list.map((x) => `<span>${esc(E ? en.shensha(x) : x)}</span>`).join('');
  return `
    <div class="al">
      <div class="pan-col">
        <figure class="pan" id="pan">${dialSVG(day, state.hour, sameDay(day, todayYmd()))}</figure>
        ${legendHTML(day)}
        <div class="hour" id="hour" aria-live="polite">${hourHTML(day, state.hour)}</div>
      </div>
      <dl class="facts">
        ${facts.map(([label, html, cls]) => `<div class="fact${cls ? ` ${cls}` : ''}"><dt>${label}</dt><dd>${html}</dd></div>`).join('')}
      </dl>
      <div class="shensha">
        <section><h3>${E ? 'Lucky stars' : '吉神宜趋'}</h3><p>${spirits(day.jiShen)}</p></section>
        <section><h3>${E ? 'Baleful stars' : '凶煞宜忌'}</h3><p>${spirits(day.xiongSha)}</p></section>
      </div>
    </div>`;
}

function selectHour(i) {
  state.hour = i;
  const pan = $('#pan');
  pan.querySelectorAll('.hr').forEach((g) => g.setAttribute('aria-pressed', String(+g.dataset.i === i)));
  const a = hourAngle(i);
  pan.querySelector('.hr-sel').setAttribute('d', sector(152, 206, a - 15, a + 15));
  $('#hour').innerHTML = out(hourHTML(state.day, i));
}

// ── month grid ──────────────────────────────────────────────────────
const lunarYearsEn = (years) =>
  years.length > 1
    ? years.map((x) => `${en.ganZhi(x.ganZhi)} (${gloss(x.zodiac)})`).join(' – ')
    : `${en.ganZhi(years[0].ganZhi)}, Year of the ${gloss(years[0].zodiac)}`;
const lunarMonthsEn = (months) =>
  `${months.map((x) => `${x.leap ? 'leap ' : ''}${en.ordinal(x.num)}`).join(' – ')} month${months.length > 1 ? 's' : ''}`;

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

  $('#monthTitle').innerHTML = out(`<span class="mt-m">${E ? MONTH_EN[m - 1] : monthZh(m)}</span><span class="mt-yr">${y}</span>`);
  $('#monthLunar').innerHTML = out(
    E
      ? `Lunar ${esc(lunarYearsEn(mo.years))} · ${esc(lunarMonthsEn(mo.months))}`
      : `农历${mo.lunarYears.map(esc).join(' — ')} · ${mo.lunarMonths.map(esc).join(' — ')}`,
  );

  let count = 0;
  const head = [...WEEK_ZH]
    .map((w, i) => `<div class="wd${i === 0 || i === 6 ? ' we' : ''}" aria-hidden="true"><b>${E ? WEEK_EN[i].slice(0, 3) : w}</b></div>`)
    .join('');
  const cells = mo.cells
    .map((c, idx) => {
      const v = A.verdict(c, act);
      if (v === 'good' && c.inMonth) count++;
      const sel = sameDay(c, state.sel);
      const cls = [
        'cell',
        c.inMonth ? '' : 'out',
        sameDay(c, today) ? 'today' : '',
        sel ? 'sel' : '',
        c.huang ? 'huang' : 'hei',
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
      return `<button type="button" class="${cls}" data-iso="${c.iso}" aria-label="${esc(aria)}"${sel ? ' aria-current="date"' : ''} style="--i:${idx}">
        <span class="n">${c.d}</span>${label}<i class="path" aria-hidden="true"></i></button>`;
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
        : `本月宜${esc(act)} <b>${count}</b> 天`
      : E
        ? 'Pick one to light up the good days'
        : '选一项，看本月哪几天适宜',
  );
  const actIndex = String(A.ACTIVITIES.indexOf(act));
  document.querySelectorAll('#activities .chip').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.a === actIndex)));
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
  el.style.top = `${above ? r.top - h - 12 : r.bottom + 12}px`;
  el.style.setProperty('--arrow', `${Math.max(16, Math.min(r.left + r.width / 2 - x, w - 16))}px`);
  el.classList.toggle('below', !above);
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
    when = E ? `for the ${BRANCH_ANIMAL[h.zhi]} hour (${s}:00 – ${e}:00)` : `${h.zhi}时（${s}:00–${e}:00）`;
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
      <h3>${icon('calendar-days')}${E ? `Good days for it in ${MONTH_EN[day.m - 1]}` : `${day.m}月宜${esc(name)}的日子`}${good.length ? ` <b>${good.length}</b>` : ''}</h3>
      ${list}
    </section>`;
  }

  return `
    <button type="button" class="dlg-x" data-close aria-label="${esc(ui('close'))}">${icon('x')}</button>
    <header class="dlg-head">
      <span class="dlg-seal ${kind}">${icon(a.icon)}</span>
      <div>
        <p class="dlg-cat">${esc(CATS[a.cat][L])}</p>
        <h2 id="actTitle">${esc(name)}</h2>
        ${E ? `<p class="dlg-zh" lang="zh-Hans">${esc(t)}</p>` : ''}
      </div>
    </header>
    <p class="dlg-verdict ${kind}"><span class="m">${E ? (yi ? 'Do' : 'Avoid') : yi ? '宜' : '忌'}</span><span>${esc(verdict)}</span></p>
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
function renderDay(dir) {
  const E = isEn();
  const day = state.day;
  turnPage(dir, out(sheetHTML(day)));
  $('#almanac').innerHTML = out(almanacHTML(day));
  $('#yearInfo').innerHTML = out(
    E
      ? `<b>${esc(en.ganZhi(day.lunar.yearGanZhi))}</b> Year of the ${esc(gloss(day.lunar.zodiac))}`
      : `<b>${esc(day.lunar.yearGanZhi)}</b>${esc(day.lunar.zodiac)}年`,
  );
  $('#bxVol').textContent = out(`卷${cnNum(day.m)}`);
  $('#bxPage').textContent = cnNum(day.d);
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

  const almanac = $('#almanac');
  almanac.addEventListener('click', (e) => {
    const hr = e.target.closest('.hr');
    if (hr) selectHour(+hr.dataset.i);
  });
  almanac.addEventListener('keydown', (e) => {
    const hr = e.target.closest('.hr');
    if (!hr) return;
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      selectHour(+hr.dataset.i);
    }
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

  // Keep the dial's clock hand honest while the page is open.
  setInterval(() => {
    if (!state.day || !sameDay(state.sel, todayYmd())) return;
    const pan = $('#pan');
    const focused = document.activeElement?.closest?.('.hr')?.dataset.i;
    pan.innerHTML = out(dialSVG(state.day, state.hour, true));
    if (focused != null) pan.querySelector(`.hr[data-i="${focused}"]`)?.focus();
  }, 60_000);

  go(state.sel, 0);
}

init();
