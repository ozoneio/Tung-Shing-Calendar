// English for the almanac's vocabulary, used when the page is switched to EN.
// Written for readers who grew up with a 通胜 at home but don't read every term.
// These are plain-language renderings, not literal translations.

const TERMS = {
  // ── 宜忌 activities ──────────────────────────────────────────
  祭祀: 'Offerings & worship',
  祈福: 'Pray for blessings',
  求嗣: 'Pray for children',
  开光: 'Consecrate a statue',
  塑绘: 'Sculpt or paint deities',
  齐醮: 'Altar rites',
  斋醮: 'Taoist fasting rites',
  沐浴: 'Ritual bathing',
  酬神: 'Thank the gods',
  造庙: 'Build a temple',
  祀灶: 'Kitchen God offering',
  焚香: 'Burn incense',
  谢土: 'Thank the Earth God',
  出火: 'Move the altar',
  雕刻: 'Carving',
  嫁娶: 'Wedding',
  订婚: 'Engagement',
  纳采: 'Betrothal gifts',
  问名: 'Exchange birth details',
  纳婿: 'Take in a son-in-law',
  归宁: "Bride's homecoming",
  安床: 'Place a bed',
  合帐: 'Hang bed curtains',
  冠笄: 'Coming-of-age rite',
  订盟: 'Seal a pact',
  进人口: 'Add to the household',
  裁衣: 'Tailor clothes',
  挽面: 'Facial threading',
  开容: 'Facial grooming',
  修坟: 'Repair a grave',
  启钻: 'Exhumation',
  破土: 'Break ground for a grave',
  安葬: 'Burial',
  立碑: 'Erect a tombstone',
  成服: 'Put on mourning dress',
  除服: 'Lay aside mourning dress',
  开生坟: 'Prepare a tomb in life',
  合寿木: 'Make a coffin',
  入殓: 'Encoffining',
  移柩: 'Move a coffin',
  普渡: 'Offerings for wandering souls',
  入宅: 'Move into a new home',
  安香: 'Set up the incense altar',
  安门: 'Hang a door',
  修造: 'Building & repairs',
  起基: 'Lay foundations',
  动土: 'Groundbreaking',
  上梁: 'Raise the roof beam',
  竖柱: 'Raise pillars',
  开井开池: 'Dig wells & ponds',
  作陂放水: 'Dam & release water',
  拆卸: 'Dismantle',
  破屋: 'Tear down a house',
  坏垣: 'Pull down walls',
  补垣: 'Mend walls',
  伐木做梁: 'Fell timber for beams',
  作灶: 'Build a stove',
  解除: 'Cleansing & clearing',
  开柱眼: 'Bore pillar holes',
  穿屏扇架: 'Fit screens & frames',
  盖屋合脊: 'Roof a house',
  开厕: 'Dig a latrine',
  造仓: 'Build a granary',
  塞穴: 'Seal up holes',
  平治道涂: 'Repair roads',
  造桥: 'Build a bridge',
  作厕: 'Build a latrine',
  筑堤: 'Build embankments',
  开池: 'Dig a pond',
  伐木: 'Fell trees',
  开渠: 'Dig channels',
  掘井: 'Dig a well',
  扫舍: 'Clean the house',
  放水: 'Release water',
  造屋: 'Build a house',
  合脊: 'Close the roof ridge',
  造畜稠: 'Build animal pens',
  修门: 'Repair doors',
  定磉: 'Set pillar bases',
  作梁: 'Make beams',
  修饰垣墙: 'Decorate walls',
  架马: 'Set up trestles',
  开市: 'Grand opening',
  挂匾: 'Hang a signboard',
  纳财: 'Collect money',
  求财: 'Seek wealth',
  开仓: 'Open the storehouse',
  买车: 'Buy a vehicle',
  置产: 'Buy property',
  雇佣: 'Hire staff',
  出货财: 'Ship goods',
  安机械: 'Install machinery',
  造车器: 'Build vehicles',
  经络: 'Weaving',
  酝酿: 'Brewing',
  作染: 'Dyeing',
  鼓铸: 'Metal casting',
  造船: 'Build a boat',
  割蜜: 'Harvest honey',
  栽种: 'Planting',
  取渔: 'Fishing',
  结网: 'Weave nets',
  牧养: 'Herding',
  安碓磑: 'Install millstones',
  习艺: 'Learn a craft',
  入学: 'Start school',
  理发: 'Haircut',
  探病: 'Visit the sick',
  见贵: 'Meet important people',
  乘船: 'Board a boat',
  渡水: 'Cross water',
  针灸: 'Acupuncture',
  出行: 'Travel',
  移徙: 'Move house',
  分居: 'Set up separate homes',
  剃头: 'Shave the head',
  整手足甲: 'Trim nails',
  纳畜: 'Buy livestock',
  捕捉: 'Trapping',
  畋猎: 'Hunting',
  教牛马: 'Train livestock',
  会亲友: 'Visit family & friends',
  赴任: 'Take up a post',
  求医: 'See a doctor',
  治病: 'Medical treatment',
  词讼: 'Lawsuits',
  起基动土: 'Lay foundations',
  破屋坏垣: 'Demolition',
  盖屋: 'Roof a house',
  造仓库: 'Build a warehouse',
  立券交易: 'Sign & trade',
  交易: 'Deals & trade',
  立券: 'Sign contracts',
  安机: 'Install machines',
  会友: 'Meet friends',
  求医疗病: 'Seek medical treatment',
  诸事不宜: 'Avoid all major affairs',
  馀事勿取: 'Nothing else advised',
  行丧: 'Funeral rites',
  断蚁: 'Get rid of ants',
  归岫: 'Return to the hills',
  无: 'None',

  // ── 值神 day deities ────────────────────────────────────────
  青龙: 'Azure Dragon',
  明堂: 'Bright Hall',
  天刑: 'Heavenly Punishment',
  朱雀: 'Vermilion Bird',
  金匮: 'Golden Casket',
  天德: 'Heavenly Virtue',
  白虎: 'White Tiger',
  玉堂: 'Jade Hall',
  天牢: 'Heavenly Prison',
  玄武: 'Black Tortoise',
  司命: 'Master of Fate',
  勾陈: 'Hook Array',
  黄道: 'Yellow Path',
  黑道: 'Black Path',

  // ── 建除十二神 day officers ─────────────────────────────────
  建: 'Establish', 除: 'Remove', 满: 'Full', 平: 'Level',
  定: 'Settle', 执: 'Hold', 破: 'Break', 危: 'Danger',
  成: 'Success', 收: 'Harvest', 开: 'Open', 闭: 'Close',

  // ── 生肖 zodiac ─────────────────────────────────────────────
  鼠: 'Rat', 牛: 'Ox', 虎: 'Tiger', 兔: 'Rabbit', 龙: 'Dragon', 蛇: 'Snake',
  马: 'Horse', 羊: 'Goat', 猴: 'Monkey', 鸡: 'Rooster', 狗: 'Dog', 猪: 'Pig',

  // ── 方位 directions ─────────────────────────────────────────
  东: 'East', 南: 'South', 西: 'West', 北: 'North',
  东南: 'Southeast', 西南: 'Southwest', 西北: 'Northwest', 东北: 'Northeast',

  // ── 二十四节气 solar terms ──────────────────────────────────
  立春: 'Start of Spring', 雨水: 'Rain Water', 惊蛰: 'Insects Awaken', 春分: 'Spring Equinox',
  清明: 'Clear & Bright', 谷雨: 'Grain Rain', 立夏: 'Start of Summer', 小满: 'Grain Buds',
  芒种: 'Grain in Ear', 夏至: 'Summer Solstice', 小暑: 'Minor Heat', 大暑: 'Major Heat',
  立秋: 'Start of Autumn', 处暑: 'Heat Withdraws', 白露: 'White Dew', 秋分: 'Autumn Equinox',
  寒露: 'Cold Dew', 霜降: 'Frost Descends', 立冬: 'Start of Winter', 小雪: 'Minor Snow',
  大雪: 'Major Snow', 冬至: 'Winter Solstice', 小寒: 'Minor Cold', 大寒: 'Major Cold',

  // ── 节日 festivals ──────────────────────────────────────────
  春节: 'Lunar New Year', 元宵节: 'Lantern Festival', 龙头节: 'Dragon Raises Its Head',
  端午节: 'Dragon Boat Festival', 七夕节: 'Qixi', 中秋节: 'Mid-Autumn Festival',
  重阳节: 'Double Ninth', 腊八节: 'Laba Festival', 除夕: "New Year's Eve",
  人日: "Everyone's Birthday", 上巳节: 'Shangsi Festival', 寒食节: 'Cold Food Day',
  中元节: 'Hungry Ghost Festival', 下元节: 'Xiayuan Festival', 尾牙: 'Year-end Feast',
  寒衣节: 'Winter Clothes Day', 天公诞: "Jade Emperor's Birthday",
  元旦节: "New Year's Day", 情人节: "Valentine's Day", 平安夜: 'Christmas Eve', 圣诞节: 'Christmas',
};

export function gloss(term) {
  return TERMS[term] ?? TERMS[String(term).replace(/^正/, '')] ?? '';
}

// ── 神煞 the day's lucky and baleful spirits ─────────────────────
// Names of stars and spirits; plain renderings, kept short enough to list.
const SHENSHA = {
  天恩: "Heaven's Grace", 母仓: 'Mother Granary', 时阳: 'Seasonal Yang', 生气: 'Living Qi',
  益后: 'Blessed Heirs', 灾煞: 'Calamity Sha', 天火: 'Heavenly Fire', 四忌: 'Four Taboos',
  八龙: 'Eight Dragons', 复日: 'Repeating Day', 续世: 'Continued Line', 月煞: 'Month Sha',
  月虚: 'Month Emptiness', 血支: 'Blood Branch', 天贼: 'Heavenly Thief', 五虚: 'Five Voids',
  土符: 'Earth Talisman', 归忌: 'Homecoming Taboo', 血忌: 'Blood Taboo', 月德: 'Monthly Virtue',
  月恩: 'Monthly Grace', 四相: 'Four Ministers', 王日: 'King Day', 天仓: 'Heavenly Granary',
  不将: 'Unopposed', 五合: 'Five Unions', 鸣吠对: 'Answering Cries', 月建: 'Month Founder',
  小时: 'Minor Season', 土府: 'Earth Mansion', 往亡: 'Going to Ruin', 要安: 'Firm Peace',
  死神: 'Death Spirit', 天马: 'Heavenly Horse', 九虎: 'Nine Tigers', 七鸟: 'Seven Birds',
  六蛇: 'Six Snakes', 官日: 'Official Day', 吉期: 'Lucky Date', 玉宇: 'Jade Palace',
  大时: 'Major Season', 大败: 'Great Defeat', 咸池: 'Salt Pool', 守日: 'Guardian Day',
  天巫: 'Heavenly Shaman', 福德: 'Fortune & Virtue', 六仪: 'Six Graces', 金堂: 'Golden Hall',
  厌对: 'Loathing Opposite', 招摇: 'Beckoning Star', 九空: 'Nine Voids', 九坎: 'Nine Pits',
  九焦: 'Nine Scorchings', 相日: 'Minister Day', 宝光: 'Precious Light', 天罡: 'Dipper Handle',
  月刑: 'Month Punishment', 月害: 'Month Harm', 游祸: 'Roving Misfortune', 重日: 'Doubled Day',
  时德: 'Seasonal Virtue', 民日: "People's Day", 三合: 'Triple Harmony', 临日: 'Arrival Day',
  时阴: 'Seasonal Yin', 鸣吠: 'Cock & Dog', 死气: 'Dead Qi', 地囊: 'Earth Sack',
  月德合: 'Monthly Virtue Union', 敬安: 'Respectful Peace', 普护: 'Universal Guard',
  解神: 'Releasing Spirit', 小耗: 'Minor Drain', 天德合: 'Heavenly Virtue Union',
  月空: 'Month Void', 驿马: 'Post Horse', 天后: 'Heavenly Empress', 除神: 'Clearing Spirit',
  月破: 'Month Breaker', 大耗: 'Great Drain', 五离: 'Five Partings', 阴德: 'Hidden Virtue',
  福生: 'Fortune Born', 天吏: 'Heavenly Clerk', 致死: 'Deadly', 元武: 'Dark Warrior',
  阳德: 'Open Virtue', 天喜: 'Heavenly Joy', 天医: 'Heavenly Healer', 月厌: 'Month Loathing',
  地火: 'Earth Fire', 四击: 'Four Strikes', 大煞: 'Great Sha', 大会: 'Great Gathering',
  天愿: "Heaven's Wish", 六合: 'Six Harmonies', 五富: 'Five Riches', 圣心: 'Sage Heart',
  河魁: 'River Chief', 劫煞: 'Robbery Sha', 四穷: 'Four Exhaustions', 触水龙: 'Water Dragon',
  八风: 'Eight Winds', 天赦: 'Heavenly Pardon', 五墓: 'Five Tombs', 八专: 'Eight Singles',
  阴错: 'Yin Mistake', 四耗: 'Four Drains', 阳错: 'Yang Mistake', 四废: 'Four Wastes',
  三阴: 'Triple Yin', 小会: 'Minor Gathering', 阴道冲阳: 'Yin Strikes Yang', 单阴: 'Lone Yin',
  孤辰: 'Lonely Star', 阴位: 'Yin Seat', 行狠: 'Ruthless', 了戾: 'Perverse End',
  绝阴: 'Yin Cut Off', 纯阳: 'Pure Yang', 岁薄: 'Thin Year', 阴阳交破: 'Yin & Yang Broken',
  阴阳俱错: 'Yin & Yang Astray', 阴阳击冲: 'Yin & Yang Collide', 逐阵: 'Pursuing Ranks',
  阳错阴冲: 'Yang Astray, Yin Clash', 七符: 'Seven Talismans', 天狗: 'Heavenly Dog',
  成日: 'Success Day', 天符: 'Heavenly Talisman', 孤阳: 'Lone Yang', 绝阳: 'Yang Cut Off',
  纯阴: 'Pure Yin', 阴神: 'Yin Spirit', 解除: 'Release', 阳破阴冲: 'Yang Broken, Yin Clash',
  三丧: 'Triple Mourning', 鬼哭: 'Ghosts Weep', 大退: 'Great Retreat', 四离: 'Four Partings',
};

// ── 纳音 the sound element of the day's pillar ───────────────────
const NAYIN = {
  海中金: 'Gold in the Sea', 炉中火: 'Fire in the Furnace', 大林木: 'Great Forest Wood',
  路旁土: 'Roadside Earth', 剑锋金: 'Sword-edge Metal', 山头火: 'Fire on the Hilltop',
  涧下水: 'Water in the Ravine', 城头土: 'City-wall Earth', 白蜡金: 'White Wax Metal',
  杨柳木: 'Willow Wood', 泉中水: 'Spring Water', 屋上土: 'Rooftop Earth',
  霹雳火: 'Thunderbolt Fire', 松柏木: 'Pine & Cypress Wood', 长流水: 'Long-flowing Water',
  沙中金: 'Gold in the Sand', 山下火: 'Fire below the Hill', 平地木: 'Flatland Wood',
  壁上土: 'Earth on the Wall', 金箔金: 'Gold Leaf', 覆灯火: 'Lamp Fire',
  天河水: 'Milky Way Water', 大驿土: 'Highway Earth', 钗钏金: 'Hairpin Gold',
  桑柘木: 'Mulberry Wood', 大溪水: 'Great Stream Water', 沙中土: 'Earth in the Sand',
  天上火: 'Fire in the Sky', 石榴木: 'Pomegranate Wood', 大海水: 'Great Sea Water',
};

// ── 二十八宿 lunar mansions, with their ruling luminary and beast ─
const XIU = {
  角: 'Horn', 亢: 'Neck', 氐: 'Root', 房: 'Room', 心: 'Heart', 尾: 'Tail', 箕: 'Winnowing Basket',
  斗: 'Dipper', 牛: 'Ox', 女: 'Girl', 虚: 'Emptiness', 危: 'Rooftop', 室: 'Encampment', 壁: 'Wall',
  奎: 'Legs', 娄: 'Bond', 胃: 'Stomach', 昴: 'Hairy Head', 毕: 'Net', 觜: 'Turtle Beak', 参: 'Three Stars',
  井: 'Well', 鬼: 'Ghost', 柳: 'Willow', 星: 'Star', 张: 'Extended Net', 翼: 'Wings', 轸: 'Chariot',
};
const LUMINARY = { 木: 'Wood', 金: 'Metal', 土: 'Earth', 日: 'Sun', 月: 'Moon', 火: 'Fire', 水: 'Water' };
const XIU_BEAST = {
  蛟: 'Flood Dragon', 龙: 'Dragon', 貉: 'Badger', 兔: 'Hare', 狐: 'Fox', 虎: 'Tiger', 豹: 'Leopard',
  獬: 'Unicorn', 牛: 'Ox', 蝠: 'Bat', 鼠: 'Rat', 燕: 'Swallow', 猪: 'Pig', 獝: 'Porcupine',
  狼: 'Wolf', 狗: 'Dog', 彘: 'Pheasant', 鸡: 'Rooster', 乌: 'Crow', 猴: 'Monkey', 猿: 'Ape',
  犴: 'Wild Dog', 羊: 'Goat', 獐: 'River Deer', 马: 'Horse', 鹿: 'Deer', 蛇: 'Snake', 蚓: 'Earthworm',
};

// ── 月相 moon phases by name ─────────────────────────────────────
const MOON = {
  朔: 'New moon', 既朔: 'Just past new', 蛾眉新: 'New crescent', 蛾眉: 'Crescent', 夕: 'Evening moon',
  上弦: 'First quarter', 九夜: 'Ninth night', 宵: 'Night moon', 渐盈凸: 'Waxing gibbous',
  小望: 'Nearly full', 望: 'Full moon', 既望: 'Just past full', 立待: 'Standing-wait moon',
  居待: 'Sitting-wait moon', 寝待: 'Lying-wait moon', 更待: 'Midnight moon', 渐亏凸: 'Waning gibbous',
  下弦: 'Last quarter', 有明: 'Dawn moon', 蛾眉残: 'Old crescent', 残: 'Waning sliver',
  晓: 'Daybreak moon', 晦: 'Dark moon',
};

// ── 七十二候 the seventy-two pentads, three to each solar term ────
const HOU = { 初候: '1st pentad', 二候: '2nd pentad', 三候: '3rd pentad' };
const WUHOU = {
  蚯蚓结: 'Earthworms knot up', 麋角解: 'Elk shed their antlers', 水泉动: 'Springs begin to stir',
  雁北乡: 'Wild geese turn north', 鹊始巢: 'Magpies start their nests', 雉始雊: 'Pheasants begin to call',
  鸡始乳: 'Hens begin to brood', 征鸟厉疾: 'Hawks fly fierce and fast', 水泽腹坚: 'Ponds freeze through',
  东风解冻: 'East wind thaws the ice', 蛰虫始振: 'Hibernating insects stir', 鱼陟负冰: 'Fish rise under the ice',
  獭祭鱼: 'Otters lay out their fish', 候雁北: 'Wild geese fly north', 草木萌动: 'Plants begin to bud',
  桃始华: 'Peach trees begin to bloom', 仓庚鸣: 'Orioles sing', 鹰化为鸠: 'Hawks turn into doves',
  玄鸟至: 'Swallows return', 雷乃发声: 'Thunder speaks', 始电: 'Lightning begins',
  桐始华: 'Paulownias bloom', 田鼠化为鴽: 'Field mice turn into quail', 虹始见: 'Rainbows appear',
  萍始生: 'Duckweed appears', 鸣鸠拂其羽: 'Turtledoves preen', 戴胜降于桑: 'Hoopoes alight on mulberries',
  蝼蝈鸣: 'Mole crickets chirp', 蚯蚓出: 'Earthworms come up', 王瓜生: 'Snake gourds sprout',
  苦菜秀: 'Sow thistle flowers', 靡草死: 'Fine grasses wither', 麦秋至: 'Wheat ripens',
  螳螂生: 'Mantises hatch', 鵙始鸣: 'Shrikes begin to call', 反舌无声: 'Mockingbirds fall silent',
  鹿角解: 'Deer shed their antlers', 蜩始鸣: 'Cicadas begin to sing', 半夏生: 'Crow-dipper sprouts',
  温风至: 'Warm winds arrive', 蟋蟀居壁: 'Crickets shelter in the walls', 鹰始挚: 'Young hawks learn to hunt',
  腐草为萤: 'Rotting grass turns to fireflies', 土润溽暑: 'Damp soil, sultry heat', 大雨行时: 'Heavy rains fall',
  凉风至: 'Cool winds arrive', 白露降: 'White dew forms', 寒蝉鸣: 'Autumn cicadas sing',
  鹰乃祭鸟: 'Hawks lay out their prey', 天地始肃: 'Heaven and earth grow austere', 禾乃登: 'Grain ripens',
  鸿雁来: 'Wild geese arrive', 玄鸟归: 'Swallows leave', 群鸟养羞: 'Birds store food',
  雷始收声: 'Thunder falls silent', 蛰虫坯户: 'Insects seal their burrows', 水始涸: 'Waters begin to dry',
  鸿雁来宾: 'Wild geese gather', 雀入大水为蛤: 'Sparrows enter the sea as clams', 菊有黄花: 'Chrysanthemums bloom yellow',
  豺乃祭兽: 'Jackals lay out their prey', 草木黄落: 'Leaves yellow and fall', 蛰虫咸俯: 'Insects burrow down',
  水始冰: 'Water begins to freeze', 地始冻: 'The ground begins to freeze', 雉入大水为蜃: 'Pheasants enter the sea as clams',
  虹藏不见: 'Rainbows hide away', 天气上升地气下降: "Heaven's qi rises, earth's qi sinks", 闭塞而成冬: 'All closes in for winter',
  鹖鴠不鸣: 'Night birds fall silent', 虎始交: 'Tigers begin to mate', 荔挺出: 'Iris shoots appear',
};

// ── 彭祖百忌 Peng Zu's taboos, one for the day's stem, one for its branch ─
const PENGZU = {
  甲不开仓财物耗散: "Jia: don't open the granary, or goods will drain away",
  乙不栽植千株不长: "Yi: don't plant; not one in a thousand would grow",
  丙不修灶必见灾殃: "Bing: don't repair the stove, or disaster follows",
  丁不剃头头必生疮: "Ding: don't shave the head, or sores break out",
  戊不受田田主不祥: "Wu: don't take on land; it bodes ill for the owner",
  己不破券二比并亡: "Ji: don't break a contract, or both sides lose",
  庚不经络织机虚张: "Geng: don't string the loom; the weaving comes to nothing",
  辛不合酱主人不尝: "Xin: don't make sauce; the master won't taste it",
  壬不泱水更难提防: "Ren: don't release water; it will be hard to hold back",
  癸不词讼理弱敌强: "Gui: don't go to law; your case is weak, your rival strong",
  子不问卜自惹祸殃: "Zi: don't consult a diviner, or you invite trouble",
  丑不冠带主不还乡: "Chou: no capping rites, or the master won't come home",
  寅不祭祀神鬼不尝: "Yin: make no offerings; the spirits won't partake",
  卯不穿井水泉不香: "Mao: dig no well; the water won't be sweet",
  辰不哭泣必主重丧: "Chen: don't weep, or mourning comes twice",
  巳不远行财物伏藏: "Si: don't travel far; wealth stays hidden",
  午不苫盖屋主更张: "Wu: don't thatch a roof, or the house changes hands",
  未不服药毒气入肠: "Wei: take no medicine, or poison reaches the gut",
  申不安床鬼祟入房: "Shen: don't set up a bed, or spirits enter the room",
  酉不会客醉坐颠狂: "You: receive no guests, or drink turns to madness",
  戌不吃犬作怪上床: "Xu: eat no dog, or strange things come to bed",
  亥不嫁娶不利新郎: "Hai: don't marry; it bodes ill for the groom",
};

// ── 胎神 where the fetal spirit rests today ───────────────────────
// The library writes e.g. "碓磨炉 外东南": the places it occupies, then where.
const TAI_PLACES = [
  ['占大门', 'main gate'], ['占房床', 'bed'], ['占碓磨', 'mortar & mill'], ['占门', 'door'],
  ['碓磨', 'mortar & mill'], ['厨灶', 'kitchen stove'], ['仓库', 'storeroom'], ['房床', 'bed'],
  ['大门', 'main gate'], ['门', 'door'], ['碓', 'mortar'], ['磨', 'mill'], ['厕', 'privy'],
  ['炉', 'furnace'], ['床', 'bed'], ['栖', 'roost'], ['厨', 'kitchen'], ['灶', 'stove'],
];

const STEM = { 甲: 'Jia', 乙: 'Yi', 丙: 'Bing', 丁: 'Ding', 戊: 'Wu', 己: 'Ji', 庚: 'Geng', 辛: 'Xin', 壬: 'Ren', 癸: 'Gui' };
const BRANCH = { 子: 'zi', 丑: 'chou', 寅: 'yin', 卯: 'mao', 辰: 'chen', 巳: 'si', 午: 'wu', 未: 'wei', 申: 'shen', 酉: 'you', 戌: 'xu', 亥: 'hai' };
export const BRANCH_ANIMAL = {
  子: 'Rat', 丑: 'Ox', 寅: 'Tiger', 卯: 'Rabbit', 辰: 'Dragon', 巳: 'Snake',
  午: 'Horse', 未: 'Goat', 申: 'Monkey', 酉: 'Rooster', 戌: 'Dog', 亥: 'Pig',
};
const CN_DIGIT = { 一: 1, 二: 2, 三: 3, 四: 4, 五: 5, 六: 6, 七: 7, 八: 8, 九: 9 };
const STAR_COLOUR = { 白: 'White', 黑: 'Black', 碧: 'Jade', 绿: 'Green', 黄: 'Yellow', 赤: 'Red', 紫: 'Purple' };
const ELEMENT = { 金: 'Metal', 木: 'Wood', 水: 'Water', 火: 'Fire', 土: 'Earth' };

const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);

// English renderings for the composite values the almanac prints.
// Each returns plain text (not HTML) and falls back to the Chinese.
export const en = {
  ordinal(n) {
    const t = n % 100;
    const suf = t >= 11 && t <= 13 ? 'th' : ['th', 'st', 'nd', 'rd'][n % 10] || 'th';
    return `${n}${suf}`;
  },
  // 丙午 → Bingwu, 庚 → Geng, 申 → Shen
  ganZhi: (gz) => [...String(gz)].map((c, i) => (i === 0 ? STEM[c] ?? cap(BRANCH[c] ?? c) : BRANCH[c] ?? STEM[c]?.toLowerCase() ?? c)).join(''),
  stem: (c) => STEM[c] ?? c,
  branch: (c) => cap(BRANCH[c] ?? c),
  lunarMonth: (num, leap) => `${leap ? 'leap ' : ''}${en.ordinal(num)} month`,
  dir: (d) => (d === '中' || d === '中宫' ? 'Centre' : gloss(d) || d),
  shensha: (name) => SHENSHA[name] || gloss(name) || name,
  nayin: (name) => NAYIN[name] ?? name,
  xiu: (name) => XIU[name] ?? name,
  luminary: (c) => LUMINARY[c] ?? c,
  beast: (c) => XIU_BEAST[c] || gloss(c) || c,
  moon: (name) => MOON[name] ?? name,
  hou: (name) => HOU[name] ?? name,
  wuHou: (name) => WUHOU[name] ?? name,
  pengZu: (line) => PENGZU[line] ?? line,
  nineStar: ({ num, colour, element }) =>
    `${CN_DIGIT[num] ?? num} ${STAR_COLOUR[colour] ?? colour} · ${ELEMENT[element] ?? element}`,
  tai(text) {
    const [places = '', where = ''] = String(text).split(' ');
    const found = [];
    for (let rest = places; rest; ) {
      const hit = TAI_PLACES.find(([zh]) => rest.startsWith(zh));
      if (!hit) return text;
      found.push(hit[1]);
      rest = rest.slice(hit[0].length);
    }
    const inside = where.startsWith('房内');
    const dir = where.replace(/^(外|房内)/, '');
    const side = dir === '中' ? 'centre' : `${dir.startsWith('正') ? 'due ' : ''}${en.dir(dir.replace(/^正/, '')).toLowerCase()}`;
    return `${cap(found.join(', '))} · ${inside ? 'in the room' : 'outside'}, ${side}`;
  },
};

// Which strings have an English rendering; the tests use this to find gaps.
export const hasEnglish = {
  shensha: (n) => n in SHENSHA || Boolean(gloss(n)),
  nayin: (n) => n in NAYIN,
  xiu: (n) => n in XIU,
  luminary: (c) => c in LUMINARY,
  beast: (c) => c in XIU_BEAST,
  moon: (n) => n in MOON,
  hou: (n) => n in HOU,
  wuHou: (n) => n in WUHOU,
  pengZu: (l) => l in PENGZU,
  tai: (t) => en.tai(t) !== t,
};
