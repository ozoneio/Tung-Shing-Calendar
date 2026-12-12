// Turns lunar-javascript (loaded as a classic script that defines globals
// such as Solar and SolarUtil) into plain objects the page can render.

const lib = () => globalThis;

export const BRANCHES = ['子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥'];

// Compass with south at the top, as on a traditional luopan.
// Angles run clockwise from the top of the dial.
export const DIRS = ['南', '西南', '西', '西北', '北', '东北', '东', '东南'];
export const TRIGRAMS = { 南: '☲', 西南: '☷', 西: '☱', 西北: '☰', 北: '☵', 东北: '☶', 东: '☳', 东南: '☴' };
export const normDir = (d) => String(d || '').replace(/^正/, '');
export const dirAngle = (d) => DIRS.indexOf(normDir(d)) * 45;

export const pad = (n) => String(n).padStart(2, '0');
export const isoOf = (y, m, d) => `${y}-${pad(m)}-${pad(d)}`;

// 子 runs 23:00–01:00, 丑 01:00–03:00 … 亥 21:00–23:00
export const hourRange = (i) => `${pad((i * 2 + 23) % 24)}–${pad((i * 2 + 1) % 24)}`;
export const hourIndex = (h) => Math.floor(((h + 1) % 24) / 2);

// Activities offered in the month view's date picker (择日).
export const ACTIVITIES = ['嫁娶', '入宅', '移徙', '开市', '交易', '出行', '动土', '安床', '求医', '理发', '祭祀', '安葬'];

// Festivals worth printing on the page. The library knows many more
// (mainland commemorations and so on); these are the ones shared across
// Chinese communities, plus a few global dates people plan around.
const LUNAR_OTHER_KEEP = new Set(['人日', '上巳节', '寒食节', '中元节', '下元节', '尾牙', '寒衣节']);
const SOLAR_KEEP = new Set(['元旦节', '情人节', '平安夜', '圣诞节']);
const CUSTOM_LUNAR = { '1-9': '天公诞' };

export function festivalsOf(solar, lunar) {
  const list = [...lunar.getFestivals()];
  const custom = CUSTOM_LUNAR[`${lunar.getMonth()}-${lunar.getDay()}`];
  if (custom) list.push(custom);
  list.push(...lunar.getOtherFestivals().filter((f) => LUNAR_OTHER_KEEP.has(f)));
  list.push(...solar.getFestivals().filter((f) => SOLAR_KEEP.has(f)));
  return [...new Set(list)];
}

const monthLabel = (lunar) => `${lunar.getMonthInChinese()}月`;

const daysBetween = (a, b) =>
  Math.round(
    (Date.UTC(b.getYear(), b.getMonth() - 1, b.getDay()) - Date.UTC(a.getYear(), a.getMonth() - 1, a.getDay())) /
      86400000,
  );

const chongOf = (desc, animal) => ({ animal, ganZhi: (String(desc).match(/\((.+)\)/) || [])[1] || '' });

export function getDay(y, m, d) {
  const { Solar } = lib();
  const solar = Solar.fromYmd(y, m, d);
  const lunar = solar.getLunar();

  const current = lunar.getPrevJieQi(true); // includes today
  const next = lunar.getNextJieQi(true); // strictly after today
  const nextSolar = next.getSolar();
  const star = lunar.getDayNineStar();

  const times = lunar
    .getTimes()
    .slice(0, 12) // the 13th entry is the late 子 hour belonging to tomorrow
    .map((t, i) => ({
      i,
      zhi: t.getZhi(),
      ganZhi: t.getGanZhi(),
      luck: t.getTianShenLuck(),
      tianShen: t.getTianShen(),
      pathType: t.getTianShenType(),
      chong: chongOf(t.getChongDesc(), t.getChongShengXiao()),
      sha: t.getSha(),
      yi: t.getYi(),
      ji: t.getJi(),
      range: hourRange(i),
    }));

  const festivals = festivalsOf(solar, lunar);
  const jieqiToday = lunar.getJieQi();

  return {
    y, m, d,
    iso: isoOf(y, m, d),
    week: solar.getWeek(),
    lunar: {
      yearCn: lunar.getYearInChinese(),
      yearGanZhi: lunar.getYearInGanZhi(),
      zodiac: lunar.getYearShengXiao(),
      month: monthLabel(lunar),
      day: lunar.getDayInChinese(),
      monthNum: Math.abs(lunar.getMonth()),
      dayNum: lunar.getDay(),
      leap: lunar.getMonth() < 0,
    },
    // Pillars follow the solar terms: the year turns at 立春, months at each 节.
    ganzhi: {
      year: lunar.getYearInGanZhiByLiChun(),
      month: lunar.getMonthInGanZhiExact(),
      day: lunar.getDayInGanZhi(),
    },
    nayin: lunar.getDayNaYin(),
    tianShen: lunar.getDayTianShen(),
    pathType: lunar.getDayTianShenType(),
    pathLuck: lunar.getDayTianShenLuck(),
    zhiXing: lunar.getZhiXing(),
    xiu: {
      name: lunar.getXiu(),
      luminary: lunar.getZheng(),
      beast: lunar.getAnimal(),
      full: lunar.getXiu() + lunar.getZheng() + lunar.getAnimal(),
      luck: lunar.getXiuLuck(),
      song: lunar.getXiuSong(),
      gong: lunar.getGong(),
      shou: lunar.getShou(),
    },
    nineStar: { num: star.getNumber(), colour: star.getColor(), element: star.getWuXing() },
    chong: chongOf(lunar.getDayChongDesc(), lunar.getDayChongShengXiao()),
    sha: lunar.getDaySha(),
    tai: lunar.getDayPositionTai(),
    pengZu: [lunar.getPengZuGan(), lunar.getPengZuZhi()],
    yi: lunar.getDayYi(),
    ji: lunar.getDayJi(),
    jiShen: lunar.getDayJiShen(),
    xiongSha: lunar.getDayXiongSha(),
    jieqi: {
      today: jieqiToday,
      current: current.getName(),
      hou: lunar.getHou(),
      wuHou: lunar.getWuHou(),
      next: {
        name: next.getName(),
        m: nextSolar.getMonth(),
        d: nextSolar.getDay(),
        days: daysBetween(solar, nextSolar),
      },
    },
    moon: { name: lunar.getYueXiang(), day: lunar.getDay() },
    festivals,
    gods: [
      { key: '喜', name: '喜神', en: 'Joy', dir: normDir(lunar.getDayPositionXiDesc()) },
      { key: '福', name: '福神', en: 'Fortune', dir: normDir(lunar.getDayPositionFuDesc()) },
      { key: '财', name: '财神', en: 'Wealth', dir: normDir(lunar.getDayPositionCaiDesc()) },
      { key: '阳', name: '阳贵', en: 'Day noble', dir: normDir(lunar.getDayPositionYangGuiDesc()) },
      { key: '阴', name: '阴贵', en: 'Night noble', dir: normDir(lunar.getDayPositionYinGuiDesc()) },
    ],
    times,
    red: solar.getWeek() === 0 || festivals.length > 0 || Boolean(jieqiToday),
  };
}

function cellOf(solar, inMonth) {
  const lunar = solar.getLunar();
  const jieqi = lunar.getJieQi();
  const festivals = festivalsOf(solar, lunar);
  const first = lunar.getDay() === 1;
  return {
    y: solar.getYear(),
    m: solar.getMonth(),
    d: solar.getDay(),
    iso: isoOf(solar.getYear(), solar.getMonth(), solar.getDay()),
    week: solar.getWeek(),
    inMonth,
    lunarYear: `${lunar.getYearInGanZhi()}${lunar.getYearShengXiao()}年`,
    lunarYearGanZhi: lunar.getYearInGanZhi(),
    zodiac: lunar.getYearShengXiao(),
    lunarMonth: monthLabel(lunar),
    lunarMonthNum: Math.abs(lunar.getMonth()),
    leap: lunar.getMonth() < 0,
    lunarDay: lunar.getDayInChinese(),
    lunarDayNum: lunar.getDay(),
    lunarLabel: first ? monthLabel(lunar) : lunar.getDayInChinese(),
    lunarFirst: first,
    jieqi,
    festivals,
    label: jieqi || festivals[0] || '',
    huang: lunar.getDayTianShenType() === '黄道',
    tianShen: lunar.getDayTianShen(),
    zhiXing: lunar.getZhiXing(),
    yi: lunar.getDayYi(),
    ji: lunar.getDayJi(),
  };
}

// A Sunday-first grid covering the whole Gregorian month.
export function getMonth(y, m) {
  const { Solar, SolarUtil } = lib();
  const first = Solar.fromYmd(y, m, 1);
  const lead = first.getWeek();
  const total = Math.ceil((lead + SolarUtil.getDaysOfMonth(y, m)) / 7) * 7;
  const cells = [];
  let s = first.next(-lead);
  for (let i = 0; i < total; i++) {
    cells.push(cellOf(s, s.getMonth() === m));
    s = s.next(1);
  }
  const inMonth = cells.filter((c) => c.inMonth);
  const firstOf = (key) => [...new Map(inMonth.map((c) => [c[key], c])).values()];
  return {
    y, m, cells,
    lunarMonths: firstOf('lunarMonth').map((c) => c.lunarMonth),
    lunarYears: firstOf('lunarYear').map((c) => c.lunarYear), // two when New Year falls in this month
    // the same, as parts the English view can word itself
    months: firstOf('lunarMonth').map((c) => ({ num: c.lunarMonthNum, leap: c.leap })),
    years: firstOf('lunarYear').map((c) => ({ ganZhi: c.lunarYearGanZhi, zodiac: c.zodiac })),
  };
}

// 'good' when the activity is listed under 宜, 'bad' under 忌 (or 诸事不宜).
export function verdict(cell, act) {
  if (!act) return null;
  if (cell.ji.includes('诸事不宜') || cell.ji.some((t) => t.includes(act))) return 'bad';
  if (cell.yi.some((t) => t.includes(act))) return 'good';
  return null;
}
