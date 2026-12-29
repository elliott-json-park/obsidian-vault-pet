// 여러 스크린샷을 한 장으로.  node montage.js out.png a.png b.png ... (scale 은 SCALE 환경 변수)
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
const [out, ...files] = process.argv.slice(2);
const scale = Number(process.env.SCALE || 0.5);
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: Number(process.env.W || 1800), height: 800 } });
  const imgs = files.map((f) => `<figure><img src="data:image/png;base64,${fs.readFileSync(f).toString('base64')}" style="zoom:${scale}"><figcaption>${path.basename(f, '.png')}</figcaption></figure>`).join('');
  await p.setContent(`<style>body{margin:0;padding:10px;background:#888;display:flex;flex-wrap:wrap;gap:10px;align-items:flex-start;font:12px sans-serif}figure{margin:0;background:#fff}figcaption{padding:2px 4px}</style>${imgs}`);
  await p.waitForTimeout(200);
  await p.screenshot({ path: out, fullPage: true });
  await b.close();
})();
