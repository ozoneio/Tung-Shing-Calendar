<div align="center">

<img src="assets/img/favicon.svg" width="84" alt="">

# 通胜 · Tung Shing

**The Chinese almanac, one tear-off page a day.**<br>
宜忌 · 冲煞 · 时辰吉凶, in 简体, 繁體 and English.

[![Open the almanac](https://img.shields.io/badge/Open_the_almanac-%E2%86%92-bf3a20?style=for-the-badge&labelColor=1e1915)](https://ozoneio.github.io/Tung-Shing-Calendar/)

</div>

![The day sheet, the luopan dial and the almanac table for Lunar New Year 2027](.github/readme/desktop.jpg)

*Tung Shing* (通勝) is the Cantonese name for the Chinese almanac, the 通書. The name changed because 書 sounds like 輸, "to lose". For generations it hung in kitchens and shopfronts and decided when to marry, move house, open a shop or get a haircut. This is that almanac as a web page, printed in cinnabar and ink on aged paper.

## What's on the page

**The day sheet.** A tear-off calendar page: the date, the lunar date, the 干支 pillars running down the side, a 黄道 or 黑道 seal stamped at an angle, and the day's 宜 (do) and 忌 (avoid). Step forward a day and the page tears off the pad. Step back and the earlier page drops in.

**Every 宜 and 忌, explained for today.** Almanac wording is centuries old: few people today know what 纳采, 冠笄 or 安碓磑 mean. Each item has an icon. Hover over it to see what it means in modern life, or click or tap it for the full card: what it meant then, what it covers now, and the days this month that suit it. All 141 activities are covered in 简体, 繁體 and English.

<p align="center"><img src=".github/readme/dialog.jpg" width="520" alt="The card for 纳采: betrothal gifts then, meeting the parents with presents now, and the eight good days for it in February 2027"></p>

**The luopan dial.** The twelve double hours (时辰) ring the eight directions, with south at the top as on a geomancer's compass. Lucky hours are in cinnabar, and a needle marks the current time. Inside the ring sit today's gods of joy, fortune and wealth, the two noble helpers, and the hatched direction of 煞. Tap any hour to read its own 宜 and 忌.

**The almanac table.** 值神, 建除, 冲煞, 纳音, the lunar mansion and its verse, the flying star, 胎神, the moon's phase, the solar term with its pentad (物候), and 彭祖百忌. Below them are the day's lucky and baleful stars.

<p align="center">
  <img src=".github/readme/phone-hans.jpg" width="31%" alt="The page in simplified Chinese on a phone">
  <img src=".github/readme/phone-hant.jpg" width="31%" alt="The same page in traditional Chinese">
  <img src=".github/readme/phone-en.jpg" width="31%" alt="The same page in English">
</p>
<p align="center"><sub>The same morning in 简体, 繁體 and English.</sub></p>

**Three languages, all the way down.** The 简 · 繁 · EN switch changes every word, not just the headings. 繁 uses the readings an almanac needs, so 丑 stays 丑 (not 醜), 冲 becomes 沖, 干支 keeps its 干, and 历 becomes 曆. The English covers all 141 宜忌 activities, 152 lucky and baleful stars, the 72 pentads and Peng Zu's taboos. First visits follow the browser's language, and the choice is remembered.

**择日, find a good day.** Pick an activity and the month lights up the days that suit it, with 宜 and 忌 seals on each cell.

![February 2027 with weddings selected: eight good days, Lunar New Year and the Lantern Festival marked](.github/readme/month.jpg)

## Small things worth knowing

- `←` and `→` turn the page, and `T` jumps back to today.
- Every date has its own link, such as [`#2027-02-06`](https://ozoneio.github.io/Tung-Shing-Calendar/#2027-02-06) for Lunar New Year 2027.
- Every Chinese character is set in Kai (楷体), using the free font 霞鹜文楷.
- Everything is calculated in your browser for any date from 1901 to 2099. There is no server code and no analytics.
- It respects reduced-motion settings: the tearing and stamping animations switch off.

## Run it locally

ES modules need a web server, so opening `index.html` straight from disk won't work.

```powershell
npm run serve
```

Then open <http://localhost:8137>. Any static server will do.

## Tests

```powershell
npm test
```

Node's built-in test runner, no packages needed. The tests check known dates (Lunar New Year 2024–2026, solar-term boundaries), the hour and compass layout, the month grid, that every value the page can print has English and every 宜忌 item has an icon and an explanation across twelve years of output, that 简 → 繁 keeps the almanac readings, and how a first visit picks its language.

## Editing text and icons

繁 is converted from the simplified text as the page renders, using a small table (`assets/js/hant-data.js`, about 3.6 KB). The table is generated with [OpenCC](https://github.com/nk2028/opencc-js) from every string the page can show, and checked against OpenCC itself. After changing any Chinese text, regenerate it:

```powershell
npm install
```
```powershell
npm run build:hant
```

The plain-language explanations and icon names for each 宜忌 item live in `assets/js/activities.js`. Icons come from [Lucide](https://lucide.dev); after changing an icon name, rebuild the sprite:

```powershell
npm run build:icons
```

## Deploy your own copy

It's a static site with no build step, so GitHub Pages serves the repository as it is.

1. Fork this repository, or push a copy to your own.
2. Open **Settings → Pages**, choose **Deploy from a branch**, then branch `main` and folder `/ (root)`.
3. A minute or two later the site is at `https://<your-user>.github.io/Tung-Shing-Calendar/`.

All paths are relative, so it works under any project path. `.nojekyll` tells Pages to serve the files untouched.

<details>
<summary><b>Project layout</b></summary>

```
index.html                         page shell
assets/css/style.css               all styling
assets/js/app.js                   rendering, interaction, language switch
assets/js/almanac.js               turns the library's output into plain data
assets/js/glossary.js              English for the almanac's terms
assets/js/activities.js            宜忌 explanations, categories and icon names
assets/js/icons.js                 generated icon sprite
assets/js/i18n.js                  interface text (中文 / EN) and the 简 → 繁 converter
assets/js/hant-data.js             generated 简 → 繁 table
assets/vendor/lunar-javascript/    vendored calendar library (MIT)
assets/vendor/lucide/LICENSE       icon licence (ISC)
tools/build-hant.mjs               regenerates hant-data.js
tools/build-icons.mjs              regenerates icons.js
tests/almanac.test.mjs             data and language tests
.github/readme/                    screenshots for this file
```

</details>

## Credits

- Calendar calculations: [lunar-javascript](https://github.com/6tail/lunar-javascript) v1.7.9 by 6tail, MIT licence (see `assets/vendor/lunar-javascript/LICENSE`).
- Chinese type: [LXGW WenKai 霞鹜文楷](https://github.com/lxgw/LxgwWenKai) (SIL OFL), from jsDelivr, and its Taiwan-standard cut LXGW WenKai TC from Google Fonts.
- Latin type: Gloock and IM Fell English, from Google Fonts.
- Icons: [Lucide](https://lucide.dev), ISC licence.
- Traditional conversion data: [OpenCC](https://github.com/BYVoid/OpenCC), Apache 2.0.

<div align="center"><br><sub>仅供民俗文化参考 · For cultural interest, not for decisions that matter.</sub></div>
