// 10개 시안의 홈을 한 장에 모은다.  node ui-workshop/overview.js  →  ui-workshop/overview.png
// 사이드바 폭(340), 밝은 테마, 쓰는 중 상태. 같은 조건으로 나란히 놓아 서로 비슷한 것이 없는지 본다
const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');
const file = process.env.HTML ? path.resolve(process.env.HTML) : path.join(__dirname, 'review.html');
const theme = process.env.THEME || 'light';
const dev = process.env.DEV || 'side';
const outFile = process.env.OUTPNG ? path.resolve(process.env.OUTPNG) : path.join(__dirname, 'overview.png');
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1500, height: 1000 }, deviceScaleFactor: 1 });
  await p.goto('file://' + file);
  await p.waitForTimeout(400);
  const ds = await p.evaluate(() => window.VPW.drafts.map((d) => ({ id: d.id, no: d.no, name: d.name, line: d.line })));
  const shots = [];
  for (const d of ds) {
    await p.goto(`file://${file}#/${d.id}?w=${dev}&t=${theme}&s=using&v=home&info=0`);
    await p.waitForTimeout(500);
    const buf = await p.locator('[data-mount]').first().screenshot();
    shots.push({ ...d, img: buf.toString('base64') });
  }
  const cols = dev === 'wide' ? 2 : 5;
  const q = await b.newPage({ viewport: { width: 400, height: 400 }, deviceScaleFactor: 1.5 });
  const fontCss = fs.readFileSync(file, 'utf8').match(/@font-face\{[^}]+\}/g).join('\n');
  await q.setContent(`<style>${fontCss}
    body{margin:0;padding:28px;background:#ebe9e4;font-family:"Pretendard VP",sans-serif;color:#1d1c1a;width:max-content}
    h1{margin:0 0 4px;font-size:22px} p.s{margin:0 0 20px;color:#5f5b55;font-size:14px}
    .g{display:grid;grid-template-columns:repeat(${cols},auto);gap:22px 18px}
    figure{margin:0} img{display:block;border-radius:10px;box-shadow:0 1px 2px rgba(0,0,0,.08),0 6px 20px rgba(0,0,0,.08);${dev === 'wide' ? 'width:720px' : ''}}
    figcaption{margin-top:8px;font-size:14px;max-width:340px} figcaption b{display:block;font-size:15px}</style>
    <h1>Vault Pet 화면 시안 ${shots.length}개, 홈</h1><p class="s">${dev === 'wide' ? '넓은 탭' : '사이드바 340px'}, ${theme === 'dark' ? '어두운' : '밝은'} 테마, 쓰는 중. 화면 속 숫자와 글은 예시예요.</p>
    <div class="g">${shots.map((s) => `<figure><img src="data:image/png;base64,${s.img}"><figcaption><b>시안 ${s.no} ${s.name}</b>${s.line}</figcaption></figure>`).join('')}</div>`);
  await q.waitForTimeout(300);
  await q.screenshot({ path: outFile, fullPage: true });
  console.log(path.relative(process.cwd(), outFile));
  await b.close();
})();
