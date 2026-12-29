// 확인용 스크린샷.  node ui-workshop/shot.js d01 [screens] [devs] [themes] [states]
//  예: node shot.js d01 home,cat side,wide,phone light,dark using
const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');
const [id = 'd01', vs = 'home', ws = 'side', ts = 'light', ss = 'using'] = process.argv.slice(2);
const file = process.env.HTML ? path.resolve(process.env.HTML) : path.join(__dirname, 'review.html');
const out = path.join(__dirname, 'shots');
fs.mkdirSync(out, { recursive: true });
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1500, height: 1000 }, deviceScaleFactor: 1 });
  const errs = [];
  p.on('pageerror', (e) => errs.push(e.message));
  p.on('console', (m) => { if (m.type() === 'error') errs.push(m.text()); });
  for (const v of vs.split(',')) for (const w of ws.split(',')) for (const t of ts.split(',')) for (const s of ss.split(',')) {
    await p.goto(`file://${file}#/${id}?w=${w}&t=${t}&s=${s}&v=${v}&info=0`);
    await p.waitForTimeout(400);
    if (v === 'card') { await p.locator('[data-mount] >> css=.vp-floorcat').first().click(); await p.waitForTimeout(250); }
    const f = p.locator('[data-mount]').first();
    const name = `${id}-${v}-${w}-${t}-${s}.png`;
    await f.screenshot({ path: path.join(out, name) });
    console.log(name);
  }
  if (errs.length) console.log('ERR', errs.join('\n'));
  await b.close();
})();
