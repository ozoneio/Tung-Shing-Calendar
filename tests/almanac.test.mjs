// Run with: npm test   (or: node --test)
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

// Load the vendored library the way the browser does: as a classic script
// that puts Solar, Lunar, SolarUtil… on the global object.
vm.runInThisContext(readFileSync(new URL('../assets/vendor/lunar-javascript/lunar.js', import.meta.url), 'utf8'));

const A = await import('../assets/js/almanac.js');
const { gloss, en, hasEnglish } = await import('../assets/js/glossary.js');
const { toHant, initialLang, UI } = await import('../assets/js/i18n.js');
const { ACTS, ACT_KEYS, CATS, UI_ICONS, actIndex } = await import('../assets/js/activities.js');
const { SPRITE } = await import('../assets/js/icons.js');

test('Lunar New Year lands on the right Gregorian dates', () => {
  for (const [y, m, d] of [[2024, 2, 10], [2025, 1, 29], [2026, 2, 17]]) {
    const day = A.getDay(y, m, d);
    assert.equal(day.lunar.month, '正月');
    assert.equal(day.lunar.day, '初一');
    assert.ok(day.festivals.includes('春节'), `${day.iso} should be 春节`);
    assert.equal(day.red, true);
  }
  assert.ok(A.getDay(2026, 2, 16).festivals.includes('除夕'));
});

test('a known day reads correctly', () => {
  const day = A.getDay(2026, 12, 12);
  assert.equal(day.lunar.month + day.lunar.day, '冬月初四');
  assert.deepEqual(day.ganzhi, { year: '丙午', month: '庚子', day: '庚申' });
  assert.equal(day.tianShen, '青龙');
  assert.equal(day.pathType, '黄道');
  assert.equal(day.zhiXing, '成');
  assert.deepEqual(day.chong, { animal: '虎', ganZhi: '甲寅' });
  assert.equal(day.sha, '南');
  assert.equal(day.jieqi.current, '大雪');
  assert.deepEqual(day.jieqi.next, { name: '冬至', m: 12, d: 22, days: 10 });
  assert.equal(day.times.length, 12);
  assert.equal(day.times[0].zhi, '子');
  assert.equal(day.times[11].zhi, '亥');
  assert.ok(day.gods.every((g) => A.DIRS.includes(g.dir)), 'god directions map onto the compass');
});

test('on a solar-term day, that term is current and the next one is ahead', () => {
  const day = A.getDay(2026, 12, 22);
  assert.equal(day.jieqi.today, '冬至');
  assert.equal(day.jieqi.current, '冬至');
  assert.equal(day.jieqi.next.name, '小寒');
});

test('double hours map onto clock hours', () => {
  assert.equal(A.hourRange(0), '23–01');
  assert.equal(A.hourRange(6), '11–13');
  assert.equal(A.hourRange(11), '21–23');
  assert.equal(A.hourIndex(23), 0);
  assert.equal(A.hourIndex(0), 0);
  assert.equal(A.hourIndex(1), 1);
  assert.equal(A.hourIndex(12), 6);
  assert.equal(A.hourIndex(22), 11);
});

test('compass puts south on top and east on the left', () => {
  assert.equal(A.dirAngle('正南'), 0);
  assert.equal(A.dirAngle('西'), 90);
  assert.equal(A.dirAngle('北'), 180);
  assert.equal(A.dirAngle('正东'), 270);
});

test('month grid starts on Sunday and covers the month', () => {
  const mo = A.getMonth(2026, 12);
  assert.equal(mo.cells.length % 7, 0);
  assert.equal(mo.cells[0].iso, '2026-11-29');
  assert.equal(mo.cells[0].week, 0);
  assert.equal(mo.cells.filter((c) => c.inMonth).length, 31);
  assert.equal(mo.cells.find((c) => c.iso === '2026-12-22').label, '冬至');
  assert.ok(mo.lunarMonths.includes('冬月'));
  assert.deepEqual(mo.lunarYears, ['丙午马年']);
  assert.deepEqual(mo.years, [{ ganZhi: '丙午', zodiac: '马' }]);
  assert.deepEqual(mo.months, [{ num: 10, leap: false }, { num: 11, leap: false }]);
});

test('a month holding Lunar New Year spans two lunar years', () => {
  assert.deepEqual(A.getMonth(2026, 2).lunarYears, ['乙巳蛇年', '丙午马年']);
});

test('activity verdicts read 宜 and 忌', () => {
  const cell = { yi: ['嫁娶', '立券交易'], ji: ['动土'] };
  assert.equal(A.verdict(cell, '嫁娶'), 'good');
  assert.equal(A.verdict(cell, '交易'), 'good');
  assert.equal(A.verdict(cell, '动土'), 'bad');
  assert.equal(A.verdict(cell, '出行'), null);
  assert.equal(A.verdict({ yi: ['嫁娶'], ji: ['诸事不宜'] }, '嫁娶'), 'bad');
});

test('every term the page prints has an English gloss', () => {
  const missing = new Set();
  const check = (t) => { if (!gloss(t)) missing.add(t); };
  for (let y = 2025; y <= 2027; y++) {
    for (let m = 1; m <= 12; m++) {
      for (const c of A.getMonth(y, m).cells) {
        [...c.yi, ...c.ji, c.tianShen, c.zhiXing, c.jieqi, ...c.festivals].filter(Boolean).forEach(check);
      }
    }
  }
  const day = A.getDay(2026, 12, 12);
  day.times.forEach((t) => [...t.yi, ...t.ji, t.tianShen, t.chong.animal].forEach(check));
  assert.deepEqual([...missing], []);
});

test('every almanac value the EN page prints has English', () => {
  const missing = {};
  const check = (kind, v) => { if (v && !hasEnglish[kind](v)) (missing[kind] ||= new Set()).add(v); };
  // Twelve years covers every pentad, mansion, moon phase and spirit the library uses.
  for (let t = Date.UTC(2020, 0, 1); t < Date.UTC(2032, 0, 1); t += 86400000) {
    const d = new Date(t);
    const lunar = Solar.fromYmd(d.getUTCFullYear(), d.getUTCMonth() + 1, d.getUTCDate()).getLunar();
    [...lunar.getDayJiShen(), ...lunar.getDayXiongSha()].forEach((x) => check('shensha', x));
    check('nayin', lunar.getDayNaYin());
    check('xiu', lunar.getXiu());
    check('luminary', lunar.getZheng());
    check('beast', lunar.getAnimal());
    check('moon', lunar.getYueXiang());
    check('hou', lunar.getHou().split(' ')[1]);
    check('wuHou', lunar.getWuHou());
    check('pengZu', lunar.getPengZuGan());
    check('pengZu', lunar.getPengZuZhi());
    check('tai', lunar.getDayPositionTai());
  }
  assert.deepEqual(Object.fromEntries(Object.entries(missing).map(([k, v]) => [k, [...v]])), {});
});

test('English renderings of composite values', () => {
  assert.equal(en.ganZhi('丙午'), 'Bingwu');
  assert.equal(en.ganZhi('庚申'), 'Gengshen');
  assert.equal(en.stem('庚'), 'Geng');
  assert.equal(en.branch('申'), 'Shen');
  assert.equal(en.ordinal(1), '1st');
  assert.equal(en.ordinal(2), '2nd');
  assert.equal(en.ordinal(11), '11th');
  assert.equal(en.ordinal(22), '22nd');
  assert.equal(en.lunarMonth(6, true), 'leap 6th month');
  assert.equal(en.tai('碓磨炉 外东南'), 'Mortar & mill, furnace · outside, southeast');
  assert.equal(en.tai('占门床 外正南'), 'Door, bed · outside, due south');
  assert.equal(en.tai('房床栖 房内中'), 'Bed, roost · in the room, centre');
  assert.equal(en.nineStar({ num: '四', colour: '绿', element: '木' }), '4 Green · Wood');
  assert.equal(en.dir('正南'), 'South');
});

test('简 → 繁 keeps the almanac readings of ambiguous characters', () => {
  const cases = {
    通胜日历: '通勝日曆', 农历: '農曆', 黄道: '黃道', 冲虎: '沖虎', 煞南: '煞南',
    乙丑: '乙丑', 丑时: '丑時', 大凶: '大凶', 吉凶: '吉凶', 斗木獬: '斗木獬', 干支: '干支',
    理发: '理髮', 纳采: '納采', 天后: '天后', 益后: '益後', 谷雨: '穀雨', 蛰虫咸俯: '蟄蟲咸俯',
    征鸟厉疾: '征鳥厲疾', 后一日: '後一日', 冬月初四: '冬月初四', 腊月: '臘月',
  };
  for (const [hans, hant] of Object.entries(cases)) assert.equal(toHant(hans), hant, hans);
  // markup, Latin text and characters with no simplified form pass through
  assert.equal(toHant('<b class="luck">吉</b> Tung Shing 12'), '<b class="luck">吉</b> Tung Shing 12');
  assert.equal(toHant('通勝'), '通勝');
});

test('every interface string exists in both languages', () => {
  for (const [key, v] of Object.entries(UI)) {
    assert.ok(v.zh && v.en, key);
    assert.ok(!/[㐀-鿿]/.test(v.en) || key.startsWith('seal') || key === 'bxTitle' || key === 'p1', `${key} has Chinese in EN`);
  }
});

test('first visit picks the language from the browser', () => {
  assert.equal(initialLang('en', ['zh-CN']), 'en');
  assert.equal(initialLang(null, ['zh-TW', 'en']), 'hant');
  assert.equal(initialLang(null, ['zh-Hant-HK']), 'hant');
  assert.equal(initialLang(null, ['zh-CN']), 'hans');
  assert.equal(initialLang(null, ['en-GB', 'zh-HK']), 'hant');
  assert.equal(initialLang(null, ['en-US']), 'hans');
  assert.equal(initialLang('bogus', []), 'hans');
});

test('every 宜忌 item the page can print has an icon and an explanation', () => {
  const seen = new Set();
  for (let y = 2020; y <= 2031; y++) {
    for (let m = 1; m <= 12; m++) {
      for (let d = 1; d <= new Date(Date.UTC(y, m, 0)).getUTCDate(); d++) {
        const day = A.getDay(y, m, d);
        [...day.yi, ...day.ji, ...day.times.flatMap((t) => [...t.yi, ...t.ji])].forEach((t) => seen.add(t));
      }
    }
  }
  seen.delete('无'); // printed as plain text when a list is empty
  const missing = [...seen].filter((t) => !(t in ACTS));
  assert.deepEqual(missing, [], `no explanation for: ${missing.join(' ')}`);
  for (const a of A.ACTIVITIES) assert.ok(a in ACTS, `择日 chip ${a} has no explanation`);

  const CJK = /[\u3400-\u9fff]/;
  for (const [t, a] of Object.entries(ACTS)) {
    assert.ok(a.cat in CATS, `${t}: unknown category ${a.cat}`);
    for (const L of ['zh', 'en']) for (const k of ['was', 'now']) assert.ok(a[L][k]?.trim(), `${t}: ${L}.${k} is empty`);
    assert.ok(!CJK.test(a.en.was + a.en.now), `${t}: Chinese in the English text`);
    assert.ok(gloss(t), `${t}: no English name`);
    assert.equal(ACT_KEYS[actIndex(t)], t);
  }
});

test('every icon the page uses is in the sprite', () => {
  const names = new Set([...Object.values(ACTS).map((a) => a.icon), ...UI_ICONS]);
  for (const n of names) assert.ok(SPRITE.includes(`id="i-${n}"`), `icon ${n} missing: run npm run build:icons`);
});

test('the 繁 table covers the explanations', () => {
  assert.equal(toHant(ACTS['开市'].zh.now), '開業、新店開張、產品發佈、新年開工。');
  assert.equal(toHant('周一'), '週一');
  assert.equal(toHant(CATS.family.zh), '婚嫁家庭');
});
