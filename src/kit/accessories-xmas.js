// 크리스마스 코스튬 9벌 (2026-12-22, Elliott 이 시안에서 고름). 상점 목록은 core/shop.js, 이름은 i18n.js
(function (root) {
  const { GROUND, sway, hash, heldPaw, wear, hood, isFace } = root.PetSprite.costumeKit;
  const TAU = Math.PI * 2, RED = '#d9303b', DR = '#a01f2b', GR = '#2f8f4a', DG = '#1f6a38', GOLD = '#ffd65a', SNOW = '#ffffff', SH = '#dfe8f2';
  const alpha = (r, al, fn) => { const p = r.ctx.globalAlpha; r.ctx.globalAlpha = p * Math.max(0, Math.min(1, al)); fn(); r.ctx.globalAlpha = p; };
  const line = (r, x0, y0, x1, y1, col, solid = false) => { const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)))); for (let i = 0; i <= n; i++) r.px(Math.round(x0 + ((x1 - x0) * i) / n), Math.round(y0 + ((y1 - y0) * i) / n), col, solid); };
  const isEye = (a, x, y) => y >= a.ey && y < a.ey + a.eh && ((x >= a.eyeL && x < a.eyeL + a.ew) || (x >= a.eyeR && x < a.eyeR + a.ew));

  const XMAS = {
    snowmanset: {
      front(g, a, c, t) {
        hood(this, g, a, (dx, y, x) => (isEye(a, x, y) ? null : Math.abs(dx) >= 5 ? SH : SNOW));
        wear(this, g, a, (dx, dy, x, y, leg) => {
          return dx === 0 && (dy === 1 || dy === 3) ? '#2b2b33' : Math.abs(dx) >= 5 || leg ? SH : SNOW;
        });
        // 숯 입과 당근 코
        const sy = a.my + 2;
        if (!a.curled) { for (let x = a.left; x <= a.right; x++) { this.px(x, sy, (x + 40) % 3 ? RED : DR); } this.pattern(['RRr', 'RRr', 'WRW'], a.hx + 3, sy + 1, { R: RED, r: DR, W: SNOW }); }
        this.pattern(['OOOO.', '.ooOO'], a.fx, a.my, { O: '#ff8a2a', o: '#d9641a' });
        // 실크해트와 호랑가시
        this.pattern(['.KKKKK.', '.KBBBK.', '.KBBBK.', '.KRRRK.', 'KKKKKKK'], a.hx - 3, a.top - 4 + (a.curled ? 0 : sway(t, 2, 0.6)), { K: '#1c1c24', B: '#34343f', R: RED });
        if (a.curled) return;
        // 나뭇가지 팔: 오른팔은 인사한다
        const w = Math.round(Math.sin(t * 6) * 1.5), lx = a.left - 1, rx = a.right + 1, y = a.my + 4, T = '#6b4226';
        line(this, lx, y, lx - 5, y - 2, T); this.px(lx - 4, y - 3, T); this.px(lx - 6, y - 3, T); this.px(lx - 6, y - 1, T);
        line(this, rx, y - 1, rx + 5, y - 6 + w, T); this.px(rx + 6, y - 8 + w, T); this.px(rx + 4, y - 8 + w, T); this.px(rx + 7, y - 6 + w, T);
        // 조금씩 녹는 중
        for (let d = -9; d <= 9; d++) this.px(a.cx + d, GROUND + 1, Math.abs(d) > 7 ? 'rgba(143,200,240,.5)' : 'rgba(143,200,240,.85)', false);
        const p = (t % 1.9) / 1.9; if (p < 0.6) this.px(a.right + 1, a.my + 5 + Math.round((p / 0.6) * (GROUND - a.my - 5)), '#8fc8f0', false);
      },
    },
    snowglobe: {
      front(g, a, c, t) {
        const cx = a.hx, q = t % 6, shake = q < 0.7 ? Math.round(Math.sin(t * 34)) : 0, x = cx + shake, cy = a.top - 9;
        const In = (dx, dy) => dx * dx + dy * dy <= 58;
        for (let dy = -9; dy <= 7; dy++) for (let dx = -9; dx <= 9; dx++) {
          const d = dx * dx + dy * dy;
          if (d > 74) continue;
          this.px(x + dx, cy + dy, d > 58 ? c.K : dy > 3 ? (dy === 4 ? SNOW : SH) : dy < -3 ? '#2f4f8a' : '#4a72b5');
        }
        // 작은 집과 트리
        this.pattern(['..W..', '.WWW.', 'WWWWW', 'RRRRR', 'RYRBR', 'RRRBR'], x - 5, cy - 2, { W: SNOW, R: '#c23b3b', Y: Math.floor(t * 2) % 5 ? '#ffe27a' : '#ffb02a', B: '#6b3f1a' });
        this.pattern(['..Y..', '..G..', '.GGG.', '.gGG.', 'GGGgG', '..B..'], x + 1, cy - 2, { Y: GOLD, G: GR, g: '#59b86f', B: '#6b3f1a' });
        // 흔들고 나면 눈이 많이 날린다
        const n = q < 3 ? 16 : 7;
        for (let i = 0; i < n; i++) { const fx = -7 + ((hash(i) * 14 + Math.sin(t * 1.4 + i) * 2 + 14) % 14), fy = -7 + ((hash(i + 30) * 13 + t * (q < 3 ? 7 : 3)) % 13); if (In(fx, fy) && fy < 5) this.px(x + fx, cy + fy, SNOW); }
        for (const [dx, dy] of [[-5, -4], [-6, -3], [-6, -2], [-4, -5]]) this.px(x + dx, cy + dy, 'rgba(255,255,255,.75)');
        // 받침
        this.pattern(['.KKKKKKKKKKKKK.', 'KRRRRRRRRRRRRRK', 'KYyYyYyYyYyYyYK', 'KKKKKKKKKKKKKKK'], cx - 7, a.top - 2, { K: c.K, R: '#8a2f35', Y: GOLD, y: '#c8921f' });
      },
    },
    treeglasses: {
      // 렌즈마다 트리가 한 그루. 테에 박힌 알전구가 번갈아 켜진다
      front(g, a, c, t) {
        const k = Math.floor(t * 3), y = a.ey - 2, L = ['#ffe23a', '#6ad0ff', '#ffffff'];
        [a.eyeL, a.eyeR + 1].forEach((x, s) => {
          this.pattern(['RRRRR', 'RWGWR', 'RGGGR', 'RGGGR', 'RWBWR', 'RRRRR'], x - 2, y, { R: RED, W: '#f4fbff', G: GR, B: '#6b3f1a' });
          [[-2, 0], [0, 0], [2, 0], [2, 3], [1, 5], [-1, 5], [-2, 3]].forEach(([dx, dy], n) => { if ((n + k + s) % 3 === 0) this.px(x + dx, y + dy, L[(n + k) % 3]); });
          this.px(x + ((k + s) % 2 ? 1 : -1), y + 3, GOLD);
        });
        this.px(a.fx, a.ey, RED);
        for (let x = a.left + 1; x < a.eyeL - 2; x++) this.px(x, a.ey, DR);
        for (let x = a.eyeR + 4; x < a.right; x++) this.px(x, a.ey, DR);
      },
    },
    uglysweater: {
      back(g, a, c, t) {
        if (a.curled) return;
        // 풀린 실과 실뭉치
        const x = a.left - 9, r = Math.round(Math.sin(t * 1.5) * 1.5);
        for (let i = 0; i <= 8; i++) this.px(a.left - i, GROUND + (i > 1 && i < 6 ? 1 : 0), RED, false);
        this.ellipse(x + r, GROUND - 2, 3, 2.8, RED, c.K); this.px(x + r - 1, GROUND - 3, '#ff8a8a'); line(this, x + r - 2, GROUND - 1, x + r + 1, GROUND - 3, DR);
      },
      front(g, a, c, t) {
        const on = Math.floor(t * 2.5) % 2;
        wear(this, g, a, (dx, dy, x, y, leg) => {
          const u = (dx + 24) % 4, z = (dx + 24) % 2;
          if (leg) return null;
          if (dy <= -2) return GR;
          if (dy === 0 || dy === 2) return z ? SNOW : RED;
          if (dy === 1) return u === 0 ? (on ? '#ffe23a' : '#6ad0ff') : u === 2 ? (on ? '#6ad0ff' : '#ffe23a') : RED;
          return dy >= 3 ? (z ? DG : GR) : Math.abs(dx) >= 5 ? DR : RED;
        });
      },
    },
    giftsack: {
      back(g, a, c, t) {
        const x = a.left - 6, y = a.curled ? GROUND - 6 : GROUND - 7, hop = (k) => -Math.round(Math.abs(Math.sin(t * 3 + k)) * 2);
        // 삐져나온 선물들
        let h = hop(0); this.pattern(['.KRK.KRK.', '.KKRKRKK.', 'KGGGRGGGK', 'KRRRRRRRK', 'KGGGRGGGK', 'KGGGRGGGK', 'KGGGRGGGK'], x - 8, y - 14 + h, { K: c.K, G: '#3fae5a', R: '#ffe27a' });
        h = hop(1.4); this.pattern(['.KK..KK.', 'KBBKKBBK', 'KBBBBBBK', 'KBEBBEBK', 'KBBNNBBK', '.KBBBBK.', '.KBBBBK.'], x - 1, y - 14 + h, { K: c.K, B: '#c08a56', E: '#2b1a10', N: '#f3d3a8' });
        h = hop(2.6); this.pattern(['.WRW', 'R..R', 'W..W', 'R...', 'W...', 'R...'], x - 4, y - 18 + h, { W: SNOW, R: RED });
        // 자루
        this.ellipse(x, y, 8.4, 7.4, '#b8303a', c.K);
        for (let j = -4; j <= 5; j++) this.px(x + 5 + (j > 2 ? -1 : 0), y + j, DR);
        for (let i = -7; i <= 7; i++) { this.px(x + i, y - 7, (i + 20) % 2 ? SNOW : SH); this.px(x + i, y - 8, SNOW); if (Math.abs(i) === 7) this.px(x + i * 1.14, y - 7, c.K); }
        this.pattern(['PPP', 'PpP', 'PPP'], x - 4, y + 1, { P: '#e0b04a', p: '#c8921f' });
        line(this, x + 7, y - 4, a.left + 1, a.my + 2, '#7a1a24');
      },
    },
    fireplace: {
      back(g, a, c, t) {
        const x0 = a.hx - 16, W = 33, y0 = a.earTop - 13, K = c.K;
        for (let y = y0 + 4; y <= GROUND; y++) for (let i = 1; i < W - 1; i++) {
          const j = y - y0, open = Math.abs(i - 16) < 11 && y > y0 + 11, arch = Math.abs(i - 16) === 11 && y > y0 + 11 || (Math.abs(i - 16) < 12 && y === y0 + 11);
          const m = j % 3 === 1 || (i + (Math.floor((j + 2) / 3) % 2) * 3) % 6 === 0;
          this.px(x0 + i, y, i === 1 || i === W - 2 ? K : arch ? K : open ? (y > GROUND - 1 ? '#5a2a1a' : '#2b1a18') : m ? '#d9b39c' : '#b05a40', false);
        }
        // 불: 고양이 양옆으로 일렁인다
        for (let d = -9; d <= 9; d++) {
          const h = 7 + 5 * Math.abs(Math.sin(d * 1.1 + 1)) + 2.5 * Math.sin(t * 9 + d * 1.7);
          for (let k = 0; k < h && GROUND - 1 - k > y0 + 12; k++) this.px(a.hx + d, GROUND - 1 - k, k < h * 0.35 ? '#fff0a0' : k < h * 0.68 ? '#ffb02a' : '#ff5a1f', false);
        }
        for (let d = -10; d <= 10; d++) this.px(a.hx + d, GROUND, d % 4 ? '#7a4a26' : '#4a2a18', false);
        // 선반, 눈처럼 흰 천, 초
        for (let i = -1; i <= W; i++) { this.px(x0 + i, y0 + 2, '#8a5a34', false); this.px(x0 + i, y0 + 3, K, false); this.px(x0 + i, y0 + 1, K, false); }
        [3, 9, 23, 29].forEach((i, n) => { const h = n % 3 ? 4 : 3, f = Math.floor(t * 7 + n * 2) % 2; for (let k = 0; k < h; k++) this.px(x0 + i, y0 - k, n % 2 ? RED : SNOW, false); this.px(x0 + i, y0 - h, f ? '#ffe23a' : '#ffb02a', false); if (f) this.px(x0 + i, y0 - h - 1, '#ff8a2a', false); });
        for (let i = 11; i < 22; i++) { this.px(x0 + i, y0, i % 3 ? GR : RED, false); if (i % 2) this.px(x0 + i, y0 - 1, DG, false); }
        // 걸어 둔 양말
        for (const [x, m, s] of [[x0 + 1, RED, 0], [x0 + W - 7, GR, 1]]) { const w = Math.round(Math.sin(t * 2 + s * 2) * 0.6); this.pattern(['KWWWK.', 'KWWWK.', 'KCCCK.', 'KCCCK.', 'KCCCCK', 'KWCCCK', '.KKKK.'], x + w, y0 + 4, { K, W: SNOW, C: m }, false); }
      },
    },
    candycane: {
      hand: true,
      front(g, a, c, t) {
        const st = (k) => ((Math.floor(k / 2 - t * 3) % 3) + 3) % 3 === 0 ? RED : SNOW;
        const put = (x, y, k) => { for (const [i, j] of [[-1, 0], [2, 0], [0, -1], [1, -1], [0, 2], [1, 2], [-1, 1], [2, 1]]) if (!done.has(`${x + i},${y + j}`)) this.px(x + i, y + j, c.K); };
        const pts = [], done = new Set();
        if (a.curled) for (let i = 0; i < 12; i++) pts.push([a.right + 1 + i, GROUND - 1]);
        else {
          const x = a.right + 3, y1 = a.top - 7;
          for (let y = GROUND - 1; y > y1; y--) pts.push([x, y]);
          for (let i = 0; i <= 8; i++) { const th = Math.PI - (i / 8) * Math.PI; pts.push([Math.round(x + 4 + Math.cos(th) * 4), Math.round(y1 - Math.sin(th) * 4)]); }
          pts.push([x + 8, y1 + 1], [x + 8, y1 + 2]);
        }
        for (const [x, y] of pts) for (const [i, j] of [[0, 0], [1, 0], [0, 1], [1, 1]]) done.add(`${x + i},${y + j}`);
        pts.forEach(([x, y]) => put(x, y));
        pts.forEach(([x, y], k) => { for (const [i, j] of [[0, 0], [1, 0], [0, 1], [1, 1]]) this.px(x + i, y + j, st(k)); });
        if (a.curled) return;
        this.pattern(['GG.GG', 'GGRGG', '.G.G.'], a.right + 1, a.cy - 6, { G: GR, R: RED });
        heldPaw(this, g, a.right + 2, a.cy + 2);
        if (t % 2.2 < 0.35) this.pattern(['.W.', 'WWW', '.W.'], a.right + 9, a.top - 11, { W: '#ffffff' }, false);
      },
    },
    charitybell: {
      hand: true,
      front(g, a, c, t) {
        if (a.curled) { this.pattern(['.KKK..', 'KYYYKK', 'KYyYBB', 'KYYYKK', '.KKK..'], a.right + 1, GROUND - 4, { K: c.K, Y: GOLD, y: '#fff0b0', B: '#8a5a34' }); return; }
        const q = t % 2.6, ring = q < 1.5, s = ring ? Math.round(Math.sin(t * 16) * 1.6) : 0, x = a.right + 2, y = a.cy - 1;
        this.pattern(['KBBK', 'KBbK', 'KBBK', 'KBBK'], x + 1, y - 4, { K: c.K, B: '#8a5a34', b: '#b8804e' });
        this.pattern(['...KKK...', '..KYYyK..', '.KYHYYyK.', '.KYHYYyK.', 'KYYHYYYyK', 'KyyyyyyyK', 'KKKKKKKKK'], x - 2 + s, y, { K: c.K, Y: GOLD, y: '#c8921f', H: '#fff6c8' });
        this.pattern(['BB'], x + 2 - s, y + 7, { B: '#8a5a1a' });
        heldPaw(this, g, x + 2, y - 2);
        if (ring) for (const [dx, dy] of [[9, 1], [9, 6], [7, -5]]) { const o = Math.floor(t * 8) % 2; this.px(x + dx + o * Math.sign(dx), y + dy, '#ffb02a', false); this.px(x + dx + (o + 1) * Math.sign(dx), y + dy - 1, '#ffb02a', false); }
        // 모금 냄비와 세 발 받침. 동전이 톡
        const px = a.left - 14, py = GROUND - 8;
        line(this, px + 5, py - 8, px + 1, GROUND, '#5a4a44', true); line(this, px + 5, py - 8, px + 9, GROUND, '#5a4a44', true);
        this.pattern(['.KKKKKKKKK.', 'KDDDKKKDDDK', 'KRRRRRRRRRK', 'KRRWWWWWRRK', 'KrRRRRRRRrK', '.KrrrrrrrK.', '..KKKKKKK..'], px, py - 2, { K: c.K, R: RED, r: DR, D: '#ff6a6a', W: SNOW });
        const p = (q - 1.5) / 0.8; if (p > 0 && p < 1) this.pattern(['YY', 'Yy'], px + 5, py - 14 + p * p * 12, { Y: GOLD, y: '#c8921f' }, false);
      },
    },
    moonsleigh: {
      back(g, a, c, t) {
        const mx = a.hx + 4, my = 11;
        for (let dy = -10; dy <= 10; dy++) for (let dx = -10; dx <= 10; dx++) { const d = dx * dx + dy * dy; if (d > 97) continue; const cr = [[-4, 3, 2.3], [4, -4, 1.8], [3, 5, 1.3], [-4, -5, 1.2]].some(([cx, cy, q]) => Math.hypot(dx - cx, dy - cy) < q); this.px(mx + dx, my + dy, d > 80 ? '#f3d98a' : cr ? '#f1dc98' : '#fff2c0', false); }
        const q = (t % 6) / 6, x = Math.round(-26 + q * 82), y = Math.round(9 + Math.sin(q * TAU) * 3), D = '#3a2a3e';
        // 순록 둘, 산타와 썰매
        for (let i = 0; i < 2; i++) this.pattern(Math.floor(t * 8 + i) % 2 ? ['...D.D', '....DD', '....DR', 'DDDDD.', '.DDDD.', 'D....D'] : ['...D.D', '....DD', '....DR', 'DDDDD.', '.DDDD.', '.D..D.'], x + 12 + i * 7, y - 1 + (Math.floor(t * 6 + i) % 2 ? 0 : -1), { D: i ? '#6b4226' : '#7d5130', R: i ? '#ff3b3b' : '#7d5130' }, false);
        line(this, x + 9, y + 2, x + 13, y + 2, '#c8921f');
        this.pattern(['...RR....', '..WWW....', '.BBRSR..K', 'KBBRRRR.K', 'KDDDDDDDK', '.KDDDDDK.', 'K.K...K..', '.KKKKKKKK'], x, y - 4, { R: RED, W: SNOW, S: '#ffd9b8', B: '#8a5a34', D: GR, K: '#c8921f' }, false);
        for (let i = 1; i < 12; i++) if ((i + Math.floor(t * 8)) % 2) alpha(this, 1 - i / 12, () => this.px(x - i * 1.7, y + 3 + Math.sin(i * 0.9 + t * 3) * 1.6, i % 3 ? GOLD : SNOW, false));
      },
    },
  };

  Object.assign(root.PetSprite.ACCESSORIES, XMAS);
})(window);
