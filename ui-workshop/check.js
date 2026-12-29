// 자동 확인.  node ui-workshop/check.js [d01,d02 …]
// 콘솔 오류, 네트워크 요청, 가로 넘침, 잘린 글자, 작은 글자, 글자 대비, 누르는 자리 크기, 모든 단추의 반응,
// 줄표와 가운뎃점, 상태 바꾸기, 저장이 막힌 환경, 결과 복사(복사가 될 때와 막혔을 때)를 본다.
const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');
const file = process.env.HTML ? path.resolve(process.env.HTML) : path.join(__dirname, 'review.html');
const url = 'file://' + file;
const only = process.argv[2] ? process.argv[2].split(',') : null;
const out = path.join(__dirname, 'shots');
fs.mkdirSync(out, { recursive: true });

const SCREENS = ['home', 'cat', 'records', 'settings', 'card'];
const DEVS = ['side', 'wide', 'phone'];
const THEMES = ['light', 'dark'];
const STATES = ['new', 'using', 'focus', 'done'];

// 페이지 안에서 도는 검사 (시안 화면 하나)
function inspect() {
  const inst = [...window.VPW.instances][0];
  const view = inst.view;
  const root = inst.rootEl.getBoundingClientRect();
  const dev = inst.o.dev;
  const hit = dev === 'phone' ? 44 : 32;
  const res = { overflow: [], clipped: [], small: [], contrast: [], target: [], dash: [] };
  const name = (el) => (el.className && typeof el.className === 'string' ? '.' + el.className.trim().split(/\s+/).slice(0, 2).join('.') : el.tagName.toLowerCase()) + (el.textContent ? ` "${el.textContent.trim().slice(0, 24)}"` : '');
  const visible = (el) => {
    const r = el.getBoundingClientRect();
    if (r.width < 1 || r.height < 1) return false;
    const cs = getComputedStyle(el);
    return cs.visibility !== 'hidden' && cs.display !== 'none' && Number(cs.opacity) > 0.05;
  };
  // 실제로 화면에 보이는 칸인지 (스크롤 밖은 뺀다)
  const clippedAway = (el) => {
    const r = el.getBoundingClientRect();
    let p = el.parentElement;
    while (p && p !== view) {
      const cs = getComputedStyle(p);
      if (/(auto|scroll|hidden|clip)/.test(cs.overflowX + cs.overflowY)) {
        const q = p.getBoundingClientRect();
        if (r.bottom <= q.top + 1 || r.top >= q.bottom - 1 || r.right <= q.left + 1 || r.left >= q.right - 1) return true;
      }
      p = p.parentElement;
    }
    return r.bottom <= root.top || r.top >= root.bottom;
  };
  const scrollerX = (el) => {
    let p = el.parentElement;
    while (p && p !== view) {
      const cs = getComputedStyle(p);
      if (/(auto|scroll)/.test(cs.overflowX) && !/(auto|scroll)/.test(cs.overflowY)) return true;
      p = p.parentElement;
    }
    return false;
  };
  const rgb = (c) => {
    const m = c.match(/rgba?\(([^)]+)\)/);
    if (!m) return null;
    const p = m[1].split(/[ ,/]+/).filter(Boolean).map(Number);
    return { r: p[0], g: p[1], b: p[2], a: p.length > 3 ? p[3] : 1 };
  };
  const lum = (c) => {
    const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; };
    return 0.2126 * f(c.r) + 0.7152 * f(c.g) + 0.0722 * f(c.b);
  };
  const blend = (top, bot) => ({ r: top.r * top.a + bot.r * (1 - top.a), g: top.g * top.a + bot.g * (1 - top.a), b: top.b * top.a + bot.b * (1 - top.a), a: 1 });
  const bgOf = (el) => {
    const stack = [];
    let p = el;
    while (p) {
      const cs = getComputedStyle(p);
      if (cs.backgroundImage && cs.backgroundImage !== 'none' && !/gradient/.test(cs.backgroundImage)) return null;
      const c = rgb(cs.backgroundColor);
      if (c && c.a > 0) { stack.push(c); if (c.a >= 1) break; }
      p = p.parentElement || (p.getRootNode() && p.getRootNode().host) || null;
      if (p && p.tagName === 'BODY') break;
    }
    let out = { r: 255, g: 255, b: 255, a: 1 };
    for (let i = stack.length - 1; i >= 0; i--) out = blend(stack[i], out);
    return out;
  };
  const all = view.querySelectorAll('*');
  for (const el of all) {
    if (!visible(el) || clippedAway(el)) continue;
    const r = el.getBoundingClientRect();
    if (!scrollerX(el) && (r.right > root.right + 1 || r.left < root.left - 1)) res.overflow.push(name(el));
    const own = [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim());
    if (own) {
      const cs = getComputedStyle(el);
      const fs = parseFloat(cs.fontSize);
      if (fs < 12.95) res.small.push(`${name(el)} ${fs}px`);
      if (el.scrollWidth > el.clientWidth + 1 && /(hidden|clip)/.test(cs.overflowX) && el.clientWidth > 0) res.clipped.push(name(el) + (cs.textOverflow === 'ellipsis' ? ' (말줄임)' : ''));
      if (/[—·]/.test([...el.childNodes].filter((n) => n.nodeType === 3).map((n) => n.textContent).join(''))) res.dash.push(name(el));
      const fg = rgb(cs.color);
      const bg = bgOf(el);
      if (fg && bg) {
        const f = fg.a < 1 ? blend(fg, bg) : fg;
        const L1 = lum(f), L2 = lum(bg);
        const ratio = (Math.max(L1, L2) + 0.05) / (Math.min(L1, L2) + 0.05);
        const big = fs >= 24 || (fs >= 18.6 && Number(cs.fontWeight) >= 700);
        const opa = (() => { let o = 1, p = el; while (p && p !== view) { o *= Number(getComputedStyle(p).opacity); p = p.parentElement; } return o; })();
        const dis = el.closest('button:disabled,[aria-disabled="true"],.locked');
        if (!dis && opa > 0.9 && ratio < (big ? 3 : 4.5)) res.contrast.push(`${name(el)} ${ratio.toFixed(2)}`);
      }
    }
    if (el.matches('button, select, input:not([type=checkbox]):not([type=radio]):not([type=range]), [role=tab], a[href]') && !el.closest('.vp-scene .vp-note')) {
      const tr = el.getBoundingClientRect();
      const lab = el.closest('label');
      const box = lab ? lab.getBoundingClientRect() : tr;
      if (Math.min(box.height, tr.height) < hit - 0.5 || box.width < hit - 0.5) res.target.push(`${name(el)} ${Math.round(tr.width)}x${Math.round(tr.height)}`);
    }
    if (el.matches('input[type=checkbox], input[type=radio]')) {
      const lab = el.closest('label');
      const b = (lab || el).getBoundingClientRect();
      if (b.height < hit - 0.5) res.target.push(`${name(lab || el)} 체크 ${Math.round(b.width)}x${Math.round(b.height)}`);
    }
  }
  for (const k in res) res[k] = [...new Set(res[k])];
  return res;
}

// 모든 단추를 하나씩 눌러 반응이 있는지 본다 (화면 하나)
async function pressAll(p, screen) {
  return p.evaluate(async (screen) => {
    const inst = [...window.VPW.instances][0];
    const wait = () => new Promise((r) => setTimeout(r, 30));
    inst.set({ reset: true, screen: 'home' });
    inst.set({ screen });
    const sel = 'button, [data-act]:not(form), [data-ui], input[type=checkbox], select';
    const count = inst.view.querySelectorAll(sel).length;
    const dead = [];
    const snap = () => inst.view.innerHTML + '|' + inst.toastEl.textContent + '|' + inst.toastEl.className + '|' + JSON.stringify(inst.ui) + '|' + JSON.stringify({ ...inst.s, owned: [...inst.s.owned], furs: [...inst.s.furs] }) + '|' + [...inst.cats.values()].map((c) => c.r.action || '').join(',');
    for (let i = 0; i < Math.min(count, 120); i++) {
      inst.set({ reset: true, screen: 'home' });
      inst.set({ screen });
      if (screen === 'card') { const fc = inst.view.querySelector('.vp-floorcat'); if (fc && i > 0) { fc.click(); await wait(); } }
      const els = inst.view.querySelectorAll(sel);
      const el = els[i];
      if (!el) continue;
      if (el.closest('form') && el.type === 'submit') {
        const inp = el.closest('form').querySelector('input[name]');
        if (inp) inp.value = '시험 할 일';
      }
      if (el.disabled || el.getAttribute('aria-disabled') === 'true' || el.getAttribute('aria-pressed') === 'true' || el.getAttribute('aria-selected') === 'true' || el.classList.contains('vp-floorcat') && i > 0) continue;
      for (const c of inst.cats.values()) c.r.action = null;
      inst.toastEl.textContent = '';
      inst.toastEl.className = 'vp-toast';
      const before = snap();
      if (el.tagName === 'SELECT') {
        const o = [...el.options].find((x) => !x.selected);
        if (!o) continue;
        el.value = o.value;
        el.dispatchEvent(new Event('change', { bubbles: true }));
      } else el.click();
      await wait();
      if (snap() === before) dead.push((el.getAttribute('aria-label') || el.textContent || el.dataset.act || el.dataset.ui || el.tagName).trim().slice(0, 30));
    }
    inst.set({ reset: true, screen: 'home' });
    return { count, dead };
  }, screen);
}

(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 1500, height: 1000 }, deviceScaleFactor: 1, permissions: ['clipboard-read', 'clipboard-write'] });
  const p = await ctx.newPage();
  const errs = [];
  const net = [];
  p.on('pageerror', (e) => errs.push(e.message));
  p.on('console', (m) => { if (m.type() === 'error') errs.push(m.text()); });
  p.on('request', (r) => { if (!/^(file|data|blob|about):/.test(r.url())) net.push(r.url()); });
  await p.goto(url);
  await p.waitForTimeout(500);
  const ids = (await p.evaluate(() => window.VPW.drafts.map((d) => d.id))).filter((id) => !only || only.includes(id));
  const report = {};
  const lines = [];
  for (const id of ids) {
    const R = (report[id] = { errors: [], issues: {}, dead: {}, states: null });
    const before = errs.length;
    for (const dev of DEVS)
      for (const theme of THEMES)
        for (const screen of SCREENS) {
          const states = screen === 'home' ? STATES : ['using'];
          for (const st of states) {
            await p.goto(`${url}#/${id}?w=${dev}&t=${theme}&s=${st}&v=${screen}&info=0`);
            await p.waitForTimeout(120);
            if (screen === 'card') {
              await p.evaluate(() => { const inst = [...window.VPW.instances][0]; const b = inst.view.querySelector('.vp-floorcat'); if (b) b.click(); });
              await p.waitForTimeout(60);
            }
            const r = await p.evaluate(inspect);
            for (const k in r) for (const x of r[k]) {
              const key = `${k}: ${x}`;
              (R.issues[key] = R.issues[key] || []).push(`${screen}/${dev}/${theme}/${st}`);
            }
          }
        }
    // 단추 반응 (사이드바, 밝게)
    await p.goto(`${url}#/${id}?w=side&t=light&s=using&v=home&info=0`);
    await p.waitForTimeout(150);
    for (const screen of SCREENS) R.dead[screen] = await pressAll(p, screen);
    // 상태 바꾸기: 네 상태의 홈이 서로 다른지
    R.states = await p.evaluate(() => {
      const inst = [...window.VPW.instances][0];
      const html = {};
      for (const s of ['new', 'using', 'focus', 'done']) { inst.set({ scenario: s, screen: 'home' }); html[s] = inst.view.innerHTML.replace(/data-left="\d+"|data-span="[^"]+"|style="width:[^"]+"/g, ''); }
      return new Set(Object.values(html)).size === 4 ? '네 상태 모두 다르게 그려져요' : '같은 화면이 있어요';
    });
    R.errors = errs.slice(before);
    const iss = Object.keys(R.issues);
    const deadAll = Object.entries(R.dead).flatMap(([k, v]) => v.dead.map((d) => `${k}: ${d}`));
    lines.push(`## ${id}  오류 ${R.errors.length}  문제 ${iss.length}  반응 없는 단추 ${deadAll.length}  (${R.states})`);
    R.errors.slice(0, 5).forEach((e) => lines.push('  오류 ' + e));
    iss.slice(0, 60).forEach((k) => lines.push(`  ${k}  [${R.issues[k].length}곳, 예: ${R.issues[k][0]}]`));
    deadAll.slice(0, 30).forEach((d) => lines.push('  반응 없음 ' + d));
    console.log(lines.slice(-1 - Math.min(iss.length, 60) - Math.min(deadAll.length, 30) - Math.min(R.errors.length, 5)).join('\n'));
  }

  // ---------- 보는 페이지 ----------
  const page = [];
  // 결과 복사 (복사가 될 때)
  await p.goto(`${url}#/${ids[0]}?w=side&t=light&s=using&v=home`);
  await p.waitForTimeout(200);
  await p.click('[data-verdict="like"]');
  await p.click('.rv-parts label:first-child');
  await p.fill('#rv-memo', '시험 메모');
  await p.click('[data-copy]');
  await p.waitForTimeout(200);
  const clip = await p.evaluate(() => navigator.clipboard.readText().catch(() => ''));
  page.push(clip.includes('좋아요') && clip.includes('시험 메모') ? '결과 복사: 복사됨, 글에 판단과 메모가 들어 있어요' : '결과 복사: 실패 ' + clip.slice(0, 80));
  // 새로 고쳐도 남는지
  await p.reload();
  await p.waitForTimeout(300);
  const kept = await p.evaluate(() => document.querySelector('[data-verdict="like"]').getAttribute('aria-pressed') === 'true' && document.querySelector('#rv-memo').value === '시험 메모');
  page.push(kept ? '새로 고침 뒤에도 고른 것이 남아요' : '새로 고침 뒤에 사라졌어요');
  // 복사가 막혔을 때
  await p.evaluate(() => {
    navigator.clipboard.writeText = () => Promise.reject(new Error('blocked'));
    document.execCommand = () => false;
  });
  await p.click('[data-copy]');
  await p.waitForTimeout(200);
  const fallback = await p.evaluate(() => !document.querySelector('#copybox').hidden && document.querySelector('#copybox-t').value.includes('시험 메모'));
  page.push(fallback ? '복사가 막히면 글을 고를 수 있는 창이 떠요' : '복사가 막혔을 때 창이 안 떠요');
  await p.evaluate(() => localStorage.clear());
  // 저장이 막힌 환경
  const ctx2 = await b.newContext();
  await ctx2.addInitScript(() => {
    Object.defineProperty(window, 'localStorage', { get() { throw new Error('SecurityError'); } });
  });
  const p2 = await ctx2.newPage();
  const errs2 = [];
  p2.on('pageerror', (e) => errs2.push(e.message));
  await p2.goto(url);
  await p2.waitForTimeout(300);
  await p2.goto(`${url}#/${ids[0]}?w=side`);
  await p2.waitForTimeout(300);
  await p2.click('[data-verdict="part"]');
  page.push(errs2.length ? '저장이 막힌 환경: 오류 ' + errs2.join(' / ') : '저장이 막힌 환경에서도 오류 없이 돌아가요');
  await ctx2.close();
  page.push(net.length ? '네트워크 요청 있음: ' + [...new Set(net)].join(', ') : '네트워크 요청 없음');
  lines.push('## 보는 페이지', ...page.map((x) => '  ' + x));
  console.log(['## 보는 페이지', ...page.map((x) => '  ' + x)].join('\n'));
  fs.writeFileSync(path.join(out, 'check.txt'), lines.join('\n') + '\n');
  fs.writeFileSync(path.join(out, 'check.json'), JSON.stringify(report, null, 1));
  await b.close();
})();
