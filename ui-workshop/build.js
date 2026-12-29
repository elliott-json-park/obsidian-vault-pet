'use strict';
/*
 * ui-workshop/review.html 을 만든다.   node ui-workshop/build.js
 *
 * - 고양이 · 코스튬 · 아이콘은 src/kit 의 진짜 그림 코드를 그대로 넣는다 (sprite.js, accessories*.js, motions.js, pixelart.js)
 * - 코스튬 · 밥 목록과 가격은 src/core/shop.js, 한국어 이름은 src/kit/i18n.js 에서 읽는다
 * - 글꼴은 fonts/ 의 Pretendard 두 굵기를 쓰는 글자만 추려(pyftsubset) woff2 로 넣는다
 * - 시안은 src/drafts/dNN-*.js · dNN-*.css 한 쌍씩. 공통 데이터와 동작은 src/core.js
 * 플러그인 코드는 읽기만 하고 고치지 않는다.
 */
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const here = __dirname;
const root = path.resolve(here, '..');
const read = (p) => fs.readFileSync(path.resolve(root, p), 'utf8');
const OUT = process.env.OUT ? path.resolve(process.env.OUT) : path.join(here, 'review.html');

// ---------- 1) 그림 코드 (빌드 순서는 scripts/build.js 의 COMMON 과 같다) ----------
const KIT = [
  'src/kit/pixelart.js',
  'src/kit/sprite.js',
  'src/kit/accessories.js',
  'src/kit/accessories-workshop-b.js',
  'src/kit/accessories-workshop-c.js',
  'src/kit/accessories-workshop-a.js',
  'src/kit/accessories-back6.js',
  'src/kit/accessories-fx6.js',
  'src/kit/accessories-hand6.js',
  'src/kit/accessories-head6.js',
  'src/kit/accessories-sets6.js',
  'src/kit/accessories-7.js',
  'src/kit/accessories-star.js',
  'src/kit/accessories-xmas.js',
  'src/kit/accessories-10.js',
  'src/kit/motions.js',
  'src/kit/lp.js',
];
const kitJs = KIT.map((f) => `/* ${f} */\n${read(f)}`).join('\n;\n');

// ---------- 2) 상점 데이터 ----------
const shop = require(path.join(root, 'src/core/shop.js'));
const growth = require(path.join(root, 'src/core/growth.js'));
const i18n = read('src/kit/i18n.js') + '\n' + read('src/kit/i18n-obsidian.js');
const koName = (key) => {
  const re = new RegExp(`'item\\.${key}':\\s*'((?:[^'\\\\]|\\\\.)*)'`, 'g');
  let m;
  let out = null;
  while ((m = re.exec(i18n))) if (/[가-힣]/.test(m[1])) out = out || m[1].replace(/\\'/g, "'");
  return out;
};
const PICK = [
  'sprout', 'glasses', 'mustache', 'bananahat', 'greenonion', 'mosquito', 'nerd', 'socks', 'scarf', 'bellcollar', 'headphones', 'bunny',
  'beanie', 'flowercrown', 'treeglasses', 'candycane', 'uglysweater', 'snowglobe', 'giftsack', 'fireflies', 'wizard', 'herocape', 'starwand',
  'archmage', 'fireplace', 'moonsleigh', 'ninjaset', 'snowmanset', 'crown', 'wings', 'sakura', 'tophat',
];
const costumes = PICK.map((k) => {
  const a = shop.ACCESSORIES.find((x) => x.key === k);
  if (!a) throw new Error('없는 코스튬 ' + k);
  return { key: k, slot: a.slot, price: a.price, level: a.level || 1, name: koName(k) || k };
});
const MEALS = ['milk', 'pouch', 'tuna', 'chicken', 'salmon', 'omurice'];
const SNACKS = ['churu', 'anchovy', 'creamtaiyaki', 'cookieMilk'];
const foodOf = (k) => {
  const f = shop.FOODS.find((x) => x.key === k);
  if (!f) throw new Error('없는 밥 ' + k);
  return { key: k, group: f.group, price: f.price, name: koName(k) || k };
};
const foods = [...MEALS, ...SNACKS].map(foodOf);
const FURS_KO = { cheese: '치즈', cream: '크림', gray: '회색', white: '흰색', black: '검정', ginger: '생강', socks: '흰 양말', silver: '은빛', choco: '초코', blue: '블루' };
const furs = growth.FURS.filter((f) => FURS_KO[f.key]).map((f) => ({ key: f.key, level: f.level, name: FURS_KO[f.key] }));
// LP 단추 그림은 하우스(house.js)의 LP_ICONS 를 그대로 가져온다
const houseJs = read('src/kit/house.js');
const lpIcons = {};
const lpBlock = houseJs.slice(houseJs.indexOf('const LP_ICONS = {'), houseJs.indexOf('};', houseJs.indexOf('const LP_ICONS = {')));
for (const m of lpBlock.matchAll(/(\w+): '([^']+)'/g)) lpIcons[m[1]] = m[2];
const DATA = { costumes, foods, furs, slots: shop.COSTUME_SLOTS, lpIcons };

// ---------- 3) 시안 원본 ----------
const src = (p) => fs.readFileSync(path.join(here, 'src', p), 'utf8');
const draftDir = path.join(here, 'src', 'drafts');
const draftFiles = fs.readdirSync(draftDir).filter((f) => /^d\d\d-.*\.js$/.test(f)).filter((f) => !process.env.ONLY || process.env.ONLY.split(',').some((k) => f.startsWith(k))).sort();
const drafts = draftFiles.map((f) => {
  const css = path.join(draftDir, f.replace(/\.js$/, '.css'));
  return { js: fs.readFileSync(path.join(draftDir, f), 'utf8'), css: fs.existsSync(css) ? fs.readFileSync(css, 'utf8') : '' };
});

const coreJs = src('core.js');
const partsJs = src('parts.js');
const baseCss = src('base.css');
const reviewJs = src('reco.js') + '\n;\n' + src('review.js');
const reviewCss = src('review.css');
const shell = src('review.html');

// ---------- 4) 글꼴: 쓰는 글자만 ----------
const allText = [coreJs, partsJs, baseCss, reviewJs, reviewCss, shell, JSON.stringify(DATA), ...drafts.map((d) => d.js + d.css)].join('');
const chars = new Set(allText);
for (let c = 0x20; c < 0x7f; c++) chars.add(String.fromCharCode(c));
for (const c of '·×←→↑↓…%°') chars.add(c);
const textFile = path.join(here, '.cache', 'chars.txt');
fs.mkdirSync(path.dirname(textFile), { recursive: true });
fs.writeFileSync(textFile, [...chars].join(''));
function subset(weight) {
  const outFile = path.join(here, '.cache', `pretendard-${weight}.woff2`);
  execFileSync('pyftsubset', [path.join(root, 'fonts', `Pretendard-${weight}.otf`), `--text-file=${textFile}`, '--flavor=woff2', `--output-file=${outFile}`, '--layout-features=kern,liga,tnum', '--no-hinting'], { stdio: 'pipe' });
  return fs.readFileSync(outFile).toString('base64');
}
const fontCss = `@font-face{font-family:"Pretendard VP";font-weight:400;font-style:normal;font-display:block;src:url(data:font/woff2;base64,${subset('Regular')}) format("woff2")}
@font-face{font-family:"Pretendard VP";font-weight:700;font-style:normal;font-display:block;src:url(data:font/woff2;base64,${subset('Bold')}) format("woff2")}`;

// ---------- 5) 지금 화면 (비교용) ----------
const homePng = 'data:image/png;base64,' + fs.readFileSync(path.join(root, 'docs', 'home.png')).toString('base64');

// ---------- 6) 합치기 ----------
const safe = (s) => s.replace(/<\/script/gi, '<\\/script');
const draftsJs = drafts.map((d, i) => `/* ${draftFiles[i]} */\n(function () {\n${d.js}\n})();\nVPW.lastCss(${JSON.stringify(d.css)});`).join('\n;\n');
const html = shell
  .replace('/*FONT_CSS*/', () => fontCss)
  .replace('/*REVIEW_CSS*/', () => reviewCss)
  .replace('/*SCRIPTS*/', () =>
    safe(
      [
        `window.VPW_DATA=${JSON.stringify(DATA)};`,
        `window.VPW_HOME_PNG=${JSON.stringify(homePng)};`,
        `window.VPW_BASE_CSS=${JSON.stringify(baseCss)};`,
        kitJs,
        coreJs,
        partsJs,
        draftsJs,
        reviewJs,
      ].join('\n;\n'),
    ),
  );
fs.writeFileSync(OUT, html);
console.log(`${path.relative(root, OUT)}  ${(html.length / 1024 / 1024).toFixed(2)} MB  시안 ${drafts.length}개  글자 ${chars.size}자`);
