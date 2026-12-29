// 코스튬 10벌 (2026-12-29, Elliott 이 2차 시안에서 고름). 상점 목록은 core/shop.js, 이름은 i18n.js
(function (root) {
  const { GROUND: F, sway, hash, heldPaw, outlined, wear, hood, star } = root.PetSprite.costumeKit;
  const TAU = Math.PI * 2;
  const fade = (r, al, fn) => { const p = r.ctx.globalAlpha; r.ctx.globalAlpha = p * Math.max(0, Math.min(1, al)); fn(); r.ctx.globalAlpha = p; };
  const line = (r, x0, y0, x1, y1, col, solid = false) => { const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)))); for (let i = 0; i <= n; i++) r.px(x0 + ((x1 - x0) * i) / n, y0 + ((y1 - y0) * i) / n, col, solid); };
  const flip = (rows) => rows.map((s) => [...s].reverse().join(''));
  const D3 = { 0: ['XXX', 'X.X', 'X.X', 'X.X', 'XXX'], 1: ['.X.', 'XX.', '.X.', '.X.', 'XXX'], 2: ['XXX', '..X', 'XXX', 'X..', 'XXX'], 3: ['XXX', '..X', '.XX', '..X', 'XXX'], 4: ['X.X', 'X.X', 'XXX', '..X', '..X'], 5: ['XXX', 'X..', 'XXX', '..X', 'XXX'], 6: ['XXX', 'X..', 'XXX', 'X.X', 'XXX'], 7: ['XXX', '..X', '..X', '.X.', '.X.'], 8: ['XXX', 'X.X', 'XXX', 'X.X', 'XXX'], 9: ['XXX', 'X.X', 'XXX', '..X', 'XXX'], ':': ['.', 'X', '.', 'X', '.'] };
  // 글자는 왼쪽을 볼 때(그림이 통째로 뒤집힐 때) 미리 뒤집어 둔다
  const word = (r, s) => { let rows = ['', '', '', '', '']; [...s].forEach((ch, i) => { rows = rows.map((q, k) => q + (i ? '.' : '') + D3[ch][k]); }); return r.facing < 0 ? rows.map((q) => [...q].reverse().join('')) : rows; };

  const NEW = {
    // ================= 세트 =================
    cupnoodle: {
      // 컵라면 통에 몸을 담그고 머리에 면을 얹었다. 3분 타이머가 줄어들고 김이 오른다
      front(g, a, c, t) {
        const N = '#ffd96a', n = '#e8ae35', R = '#e23b3b', W = '#ffffff';
        // 컵: 위가 넓다
        const y0 = a.curled ? a.ey + 1 : a.my + 1, y1 = F;
        for (let y = y0; y <= y1; y++) {
          const k = y - y0, w = 9 - Math.floor(k / 2);
          for (let d = -w; d <= w; d++) {
            if (y < a.my + 2 && Math.abs(d) <= 2 && !a.curled) continue;
            this.px(a.hx + d, y, Math.abs(d) === w || y === y1 ? c.K : k === 0 ? W : k === 1 ? '#f1e8da' : k === 2 ? '#ffd65a' : Math.abs(d) >= w - 2 ? '#b32a2f' : R);
          }
        }
        for (const d of [-9, 9]) this.px(a.hx + d, y0 - 1, c.K);
        // 머리에 얹힌 면
        const top = a.top + 1;
        hood(this, g, a, (dx, y, x) => (y <= a.top + 2 ? ((x + Math.floor(y / 2) * 2 + (y % 2)) % 4 < 2 ? N : n) : null));
        this.pattern(['..KKKK..KKKKKK...', '.KNnNnKKNnNnNnK..', 'KNnNNnNnNnNNnNnK.', 'KnNnnNnNnNnnNnNK.', 'KNnNnNnNNnNnNNnK.'], a.hx - 8, top - 6, { K: c.K, N, n });
        [-8, -6, 6, 8].forEach((d, i) => { const L = 4 + (i % 2) * 2 + sway(t, 2, 1); for (let k = 0; k < L; k++) { const x = a.hx + d + (k % 3 === 1 ? 1 : 0); this.px(x, top - 1 + k, k % 2 ? n : N); if (Math.abs(d) === 8) this.px(x + Math.sign(d), top - 1 + k, c.K); } });
        // 달걀 반쪽, 어묵, 젓가락
        outlined(this, ['.WWW.', 'WYYyW', 'WYYYW', '.WWW.'], a.hx - 6, top - 8, { W, Y: '#ffb02a', y: '#ffd27a' }, c.K);
        this.pattern(['.PPP.', 'PWWWP', 'PWPWP', '.PPP.'], a.hx + 1, top - 7, { P: '#ff8fae', W });
        const s = Math.round(Math.sin(t * 2.4));
        line(this, a.hx + 5, top - 4, a.hx + 12 + s, top - 17, '#8a3b22', true); line(this, a.hx + 7, top - 4, a.hx + 15 + s, top - 15, '#b85a34', true);
        // 김
        for (let i = 0; i < 3; i++) { const p = (t * 0.4 + i / 3) % 1; fade(this, Math.sin(p * Math.PI) * 0.8, () => { const x = a.hx - 9 + i * 5 + Math.sin(p * 7 + i) * 1.5, y = top - 9 - p * 9; this.px(x, y, '#b9c4d0', false); this.px(x + 1, y + 1, '#b9c4d0', false); this.px(x, y + 2, '#b9c4d0', false); }); }
        // 3분 타이머
        const left = 180 - (Math.floor(t * 2) % 181), hot = left < 6, tx = word(this, `${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}`), bx = a.hx - 7, by = top - 27, bw = tx[0].length;
        for (let y = -2; y < 7; y++) for (let x = -2; x < bw + 2; x++) if (!((y === -2 || y === 6) && (x === -2 || x === bw + 1))) this.px(bx + x, by + y, hot ? '#e23b3b' : '#2b2b36', false);
        this.pattern(tx, bx, by, { X: hot ? '#ffffff' : '#7dffb0' }, false);
      },
    },
    vendingcat: {
      // 고양이 얼굴이 창으로 보이는 자판기. 4초마다 캔이 덜컹 나와 굴러간다
      front(g, a, c, t) {
        const R = '#e8423f', r = '#b52a2c', x0 = a.hx - 10, x1 = a.hx + 10, y0 = a.curled ? a.earTop - 6 : a.earTop - 11, y1 = F;
        const D = ['#4aa3ff', '#ffd23f', '#5fd07a', '#ff8a3c', '#b784f5', '#ff6f9c', '#7fe0e8'];
        for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
          const dx = x - a.hx;
          if (x === x0 || x === x1 || y === y0 || y === y1) { if (!((x === x0 || x === x1) && (y === y0 || y === y1))) this.px(x, y, c.K); continue; }
          if (Math.abs(dx) <= 6 && y >= a.top + 1 && y <= a.my + 2) { if (Math.abs(dx) === 6 || y === a.top + 1 || y === a.my + 2) this.px(x, y, '#ffffff'); continue; }
          this.px(x, y, x >= x1 - 1 ? r : x === x0 + 1 ? '#ff7a70' : R);
        }
        // 귀 모양 지붕
        for (const s of [-1, 1]) this.pattern(['.KK.', 'KRRK', 'KRRK'], a.hx + s * 6 - (s > 0 ? 1 : 2), y0 - 2, { K: c.K, R });
        // 진열장: 불 켜진 캔 두 줄
        const lit = Math.floor(t * 2) % 7;
        [y0 + 2, y0 + 7].slice(0, a.curled ? 1 : 2).forEach((y, n) => {
          for (let x = x0 + 2; x <= x1 - 3; x++) for (let k = 0; k < 4; k++) this.px(x, y + k, k === 3 ? '#8f98a6' : '#eaf6ff');
          for (let i = 0; i < 5; i++) { const id = (i + n * 3) % 7, x = x0 + 3 + i * 3; for (let k = 0; k < 3; k++) { this.px(x, y + k, k === 0 ? '#c3ccd6' : D[id]); this.px(x + 1, y + k, k === 0 ? '#c3ccd6' : id === lit ? '#ffffff' : D[id]); } }
        });
        // 버튼
        for (let k = 0; k < 3; k++) this.px(x1 - 2, a.top + 3 + k * 2, k === Math.floor(t * 2) % 3 ? '#9dff9a' : '#ffd0c8');
        if (a.curled) return;
        // 배출구에서 캔이 덜컹 나와 굴러간다
        for (let x = a.hx - 5; x <= a.hx + 5; x++) this.px(x, F - 1, '#2b2b33');
        const q = t % 4, col = D[Math.floor(t / 4) % 7];
        if (q < 0.5) this.pattern(['WCC'], a.hx - 1, F - 1, { W: '#dfe5ee', C: col });
        else if (q < 2.6) { const x = Math.round(a.hx - 11 - (q - 0.5) * 6); outlined(this, Math.floor(q * 8) % 2 ? ['CWC', 'CCC', 'CCC'] : ['CCC', 'CCW', 'CCC'], x, F - 2, { C: col, W: '#ffffff' }, c.K, { solid: false }); }
      },
    },
    astrocat: {
      // 둥근 유리 헬멧과 우주복. 달 바닥에 깃발을 꽂고 꼬마 지구가 돈다
      back(g, a, c, t) {
        // 달 바닥, 꽂아 둔 깃발
        for (let d = -21; d <= 21; d++) { this.px(a.cx + d, F + 1, Math.abs(d) > 18 ? '#c9cbd6' : '#dfe1ea', false); if (Math.abs(d) < 19) this.px(a.cx + d, F + 2, (d + 40) % 7 < 2 ? '#a4a7b8' : '#bfc2d0', false); }
        const x = a.left - 5;
        for (let y = F - 17; y <= F; y++) this.px(x, y, y % 5 ? '#9aa1b0' : '#dfe5ee');
        this.pattern(Math.floor(t * 3) % 2 ? ['KKKKKKKKK', 'BBBBBBBBK', 'BWWBWBBBK', 'WWWWWBBBK', 'BWWBWBBBK', 'BBBBBBBBK', 'KKKKKKKKK'] : ['KKKKKKKKK', 'BBBBBBBBK', 'BWWBWBBBK', 'WWWWWBBBK', 'BWWBWBBK.', 'BBBBBBBK.', 'KKKKKKKK.'], x - 9, F - 17, { K: c.K, B: '#3f7fe0', W: '#ffffff' });
      },
      front(g, a, c, t) {
        const W = '#ffffff', w = '#d3d9e4';
        hood(this, g, a, (dx, y, x) => (y < a.ey + 3 ? null : W));
        wear(this, g, a, (dx, dy, x, y, leg) => (leg ? (Math.abs(dx) >= 4 ? w : '#8d97a8') : dy === 0 && dx === -3 ? '#ff5a5a' : dy === 0 && dx === -1 ? '#ffd23f' : dy === 0 && dx === 1 ? '#5fd07a' : dy === -2 && Math.abs(dx) >= 4 ? '#ff8a3c' : Math.abs(dx) >= 5 ? w : W));
        // 헬멧: 귀까지 덮는 둥근 유리, 금색 목테
        const cy = a.ey - 1;
        const inn = (x, y) => (x / 9.6) ** 2 + (y / 9) ** 2 <= 1 && y <= 7;
        for (let y = -10; y <= 8; y++) for (let x = -11; x <= 11; x++) {
          if (!inn(x, y)) { if (inn(x - 1, y) || inn(x + 1, y) || inn(x, y - 1) || inn(x, y + 1)) this.px(a.hx + x, cy + y, c.K); continue; }
          if (y >= 6) this.px(a.hx + x, cy + y, y === 6 ? '#ffd65a' : '#e0a01f');
          else if (!inn(x - 1, y) || !inn(x + 1, y) || !inn(x, y - 1)) this.px(a.hx + x, cy + y, '#ffffff');
          else if (!(Math.abs(x) <= 6 && y >= -5)) this.px(a.hx + x, cy + y, 'rgba(120,190,255,.34)');
        }
        const gl = Math.floor(t * 1.5) % 6 ? 0 : 1;
        for (let k = 0; k < 4; k++) this.px(a.hx - 6 + k, cy - 3 - k + gl, 'rgba(255,255,255,.95)');
        // 안테나 불빛, 떠도는 별과 꼬마 지구
        for (let k = 0; k < 3; k++) this.px(a.hx + 4, cy - 9 - k, '#8d97a8');
        this.px(a.hx + 4, cy - 12, Math.floor(t * 2) % 2 ? '#ff4d4d' : '#ffb3b3');
        const u = t * 0.7, ex = a.hx + Math.cos(u) * 15, ey = a.top - 18 + Math.sin(u) * 4;
        this.ellipse(ex, ey, 3.6, 3.6, (x, y) => ((x * 3 + y * 5 + Math.floor(t * 2)) % 7 < 3 ? '#5fc46a' : '#3f8fe0'), '#1f4f8a');
        for (let i = 0; i < 6; i++) { const x = a.hx - 20 + hash(i) * 40, y = 4 + hash(i + 9) * 18; if ((Math.floor(t * 2) + i) % 3) this.px(x, y, i % 2 ? '#ffd65a' : '#8fc0ff', false); else star(this, Math.round(x), Math.round(y), '#ffd65a'); }
      },
    },
    // ================= 머리 =================
    birthdaycake: {
      // 이 단 딸기 케이크. 촛불을 불어도 다시 켜진다
      front(g, a, c, t) {
        const m = { K: c.K, W: '#fffaf3', P: '#ffb3c8', R: '#ef3b4f', S: '#f3cf8e' }, y = a.top - 11;
        this.pattern(['....R...R...R....', '...KRKKKRKKKRK...', '..KWWWWWWWWWWWK..', '..KPWPPWPPWPPWK..', '..KSSSSSSSSSSSK..', '.RKKKRKKKRKKKRKR.', 'KRWWWRWWWRWWWRWRK', 'KWWWWWWWWWWWWWWWK', 'KPWPPWPPWPPWPPWPK', 'KSSSSSSSSSSSSSSSK', 'KRRRRRRRRRRRRRRRK', 'KKKKKKKKKKKKKKKKK'], a.hx - 8, y, m);
        // 촛불: 5초마다 불었는데 다시 켜진다
        const q = t % 5, out = q > 3.6 && q < 4.6;
        [-2, 2].forEach((d, i) => {
          const x = a.hx + d;
          for (let k = 0; k <= 4; k++) { this.px(x, y - k, (k + i) % 2 ? ['#4aa3ff', '#ff6f9c'][i] : '#ffffff'); this.px(x - 1, y - k, c.K); this.px(x + 1, y - k, c.K); }
          if (!out) { const f = Math.floor(t * 9 + i) % 2; this.px(x, y - 5, '#ff8a2a'); this.px(x, y - 6, '#ffd23f'); this.px(x + (f ? 1 : -1), y - 6, '#ffb02a'); this.px(x, y - 7 - f, '#ff8a2a', false); }
          else { const p = q - 3.6; for (const e of [0, 2, 4]) this.px(x + Math.sin(p * 8 + e) * 1.2, y - 6 - e - p * 6, '#a9adb8', false); }
        });
      },
    },
    hamsterwheel: {
      // 머리 위 쳇바퀴에서 햄스터가 땀 흘리며 달린다
      front(g, a, c, t) {
        const cx = a.hx, cy = a.top - 9, th = t * 5;
        for (const s of [-1, 1]) line(this, cx, cy, cx + s * 6, a.top, '#4aa3b8', true);
        for (let d = -7; d <= 7; d++) this.px(cx + d, a.top, Math.abs(d) === 7 ? c.K : '#5cc0d6');
        for (let y = -10; y <= 10; y++) for (let x = -10; x <= 10; x++) { const d = Math.hypot(x, y); if (d > 9.6 || d < 6.6) continue; const n = Math.floor(((Math.atan2(y, x) + th) / TAU) * 16 + 32) % 2; this.px(cx + x, cy + y, d > 8.6 || d < 7.2 ? c.K : n ? '#ff8fb0' : '#ffe0ea'); }
        for (let i = 0; i < 3; i++) { const u = th + (i / 3) * Math.PI; line(this, cx + Math.cos(u) * 6, cy + Math.sin(u) * 6, cx - Math.cos(u) * 6, cy - Math.sin(u) * 6, 'rgba(120,140,160,.45)'); }
        // 전력 질주 햄스터
        const f = Math.floor(t * 12) % 2;
        this.pattern(['..KK..KK..', '.KBWKKWBK.', 'KBBBBBBBBK', 'KBBBEBBEBK', 'KBWWWWPWWK', f ? '.KWKWWKWK.' : '.KKWKKWKK.'], cx - 5, cy + (f ? 0 : 1), { K: c.K, B: '#e8b06a', W: '#fff6e8', E: '#1f1410', P: '#ff8fa3' });
        const p = (t * 1.5) % 1;
        for (const s of [0, 0.5]) { const q = (p + s) % 1; this.px(cx - 11 - q * 4, cy + 2 - q * 4, '#7cc4f2', false); this.px(cx - 11 - q * 4, cy + 3 - q * 4, '#7cc4f2', false); }
      },
    },
    dimsum: {
      // 대나무 찜통 뚜껑이 열리면 만두 삼 형제가 고개를 내민다
      front(g, a, c, t) {
        const m = { K: c.K, B: '#d9a45c', b: '#b5803c', L: '#f0c98a' }, q = t % 5, open = q > 1.2 && q < 4 ? Math.round(6 * Math.min(1, (q - 1.2) / 0.3, (4 - q) / 0.3)) : 0, y = a.top - 5;
        // 찜통 안 만두 삼형제
        if (open > 1) [-8, -2, 4].forEach((d, i) => outlined(this, ['..w..', '.WwW.', 'WWWWW', 'WEWEW', 'WWPWW'], a.hx + d, y - 4 - (Math.floor(t * 5 + i) % 3 === 0 ? 1 : 0), { W: '#fffaf0', w: '#d9c4a5', E: '#2b1a10', P: '#ff8fa3' }, c.K));
        this.pattern(['KKKKKKKKKKKKKKKKK', 'KLBBLBBLBBLBBLBBK', 'KbbbbbbbbbbbbbbbK', 'KKKKKKKKKKKKKKKKK', 'KLBBLBBLBBLBBLBBK', 'KbbbbbbbbbbbbbbbK', '.KKKKKKKKKKKKKKK.'], a.hx - 8, y, m);
        const ly = Math.round(y - 4 - open * 1.2);
        this.pattern(['......KKKKK......', '....KKLBLBLKK....', '..KKBLBLBLBLBKK..', '.KLBLBLBLBLBLBLK.', 'KKKKKKKKKKKKKKKKK'], a.hx - 8, ly, m);
        this.pattern(['KKK', 'KbK'], a.hx - 1, ly - 2, m);
        for (let i = 0; i < 4; i++) { const p = (t * 0.45 + i / 4) % 1, s = i % 2 ? 1 : -1; fade(this, (open ? 0.95 : 0.5) * (1 - p), () => this.ellipse(a.hx + s * (10 + p * 3) + Math.sin(p * 6), y - 1 - p * 12, 1 + p * 1.6, 0.8 + p, '#c3ccd8', null)); }
      },
    },
    // ================= 몸 =================
    blanketroll: {
      // 머리부터 이불을 돌돌 말고 얼굴만 내놓았다. 별무늬 이불에 잠꼬대 Z
      front(g, a, c, t) {
        const B = '#8fb8f0', b = '#6f9adb', W = '#ffffff', Y = '#ffe27a', y0 = a.top + (a.curled ? 0 : 1), n = F - y0;
        // 얼굴만 내놓고 머리부터 돌돌
        for (let k = -3; k <= n; k++) { const y = y0 + k, w = k < 0 ? [6, 8, 9][k + 3] : k > n - 2 ? 10 : 10 + (k > 3 ? 1 : 0); for (let d = -w; d <= w; d++) { const face = Math.abs(d) <= 5 && k >= 1 && y <= a.my + 1; if (face) continue; const rim = Math.abs(d) <= 6 && k >= 0 && y <= a.my + 2; const edge = Math.abs(d) === w || k === -3 || y === F; this.px(a.hx + d, y, edge ? c.K : rim ? W : hash(d * 5 + k * 17) > 0.93 ? Y : (d + k + 60) % 9 < 2 ? b : B); } }
        for (let k = 0; k < 6; k++) this.px(a.hx + 3 + Math.floor(k / 2), a.my + 3 + Math.min(k, F - a.my - 4), b);
        // 삐져나온 귀 끝, 베개, 잠꼬대
        for (const s of [-1, 1]) this.pattern(['.K.', 'KBK', 'KBK'], a.hx + s * 4 - 1, y0 - 5, { K: c.K, B: g.c.body });
        const Zs = [['ZZZ', '.Z.', 'ZZZ'], ['ZZZZ', '..Z.', '.Z..', 'ZZZZ']];
        for (let i = 0; i < 3; i++) { const p = (t * 0.33 + i / 3) % 1; fade(this, Math.sin(p * Math.PI) * 1.3, () => { const r = Zs[p > 0.45 ? 1 : 0]; this.pattern(this.facing < 0 ? flip(r) : r, a.right + 1 + p * 9 + Math.sin(p * 7) * 1.4, a.top - 5 - p * 17, { Z: '#7d8bff' }, false); }); }
      },
    },
    // ================= 등 =================
    ducklings: {
      // 뒤따르는 오리 둘, 머리에 올라탄 오리 하나, 반대쪽에서 헐레벌떡 뛰는 막내
      back(g, a, c, t) {
        const y0 = F - 5, m = { Y: '#ffd84a', y: '#f2b01c', K: '#2b1a10', O: '#ff7a2a', W: '#fff3b0' };
        // 엄마를 졸졸. 막내는 자꾸 뒤처진다
        const lag = (t % 5) / 5, last = lag < 0.6 ? lag * 5 : (1 - lag) * 7.5;
        [[a.left - 7, 0], [a.left - 14, 1]].forEach(([x, i]) => { const h = Math.floor(t * 6 + i) % 2; outlined(this, h ? ['.YYY.', 'YYKYO', 'YWYY.', 'YYYY.', '.O..O'] : ['.YYY.', 'YYKYO', 'YWYY.', 'YYYY.', '..OO.'], x, y0 - (h ? 1 : 0) + 1, m, c.K); });
        // 막내는 반대쪽 끝에서 헐레벌떡
        const x = a.right + 6 + Math.round(last), h = Math.floor(t * 11) % 2;
        outlined(this, h ? ['.YYY.', 'OYKYY', '.YYWY', '.YYYY', 'O..O.'] : ['.YYY.', 'OYKYY', '.YYWY', '.YYYY', '.OO..'], x, y0 + 1 - h * 2, m, c.K);
        if (last > 1.5) { this.px(x + 6, y0 - 2, '#5bb8f5', false); this.px(x + 7, y0 - 4, '#5bb8f5', false); this.pattern(['g.g', '.g.'], x + 7, F - 1, { g: '#c9c2b4' }, false); }
        // 하나는 머리에 올라탔다
        outlined(this, ['.YYY.', 'YYKYO', 'YWYY.', 'YYYY.', 'YYYY.'], a.hx - 2, a.top - 4 - (Math.floor(t * 3) % 2), m, c.K);
      },
    },
    // ================= 손 =================
    goldfishbag: {
      // 물이 찰랑이는 봉지 안에서 금붕어가 왔다 갔다 한다
      hand: true,
      front(g, a, c, t) {
        const sw = Math.round(Math.sin(t * 2) * 1.2), cx = a.right + 8 + (a.curled ? 0 : sw), cy = a.curled ? F - 6 : a.cy + 1, px = a.right + 5, py = a.cy - 9;
        if (!a.curled) { line(this, px, py + 2, cx, cy - 8, '#e8506a', true); line(this, a.right, a.cy, px - 1, py + 3, c.K); line(this, a.right, a.cy + 1, px - 1, py + 4, g.c.body); line(this, a.right, a.cy + 2, px, py + 4, c.K); }
        const inB = (x, y) => (y < -4 ? Math.abs(x) <= 2 + (y + 8) * 0.9 : (x / 6.4) ** 2 + (y / 6.4) ** 2 <= 1) && y >= -7;
        for (let y = -8; y <= 7; y++) for (let x = -8; x <= 8; x++) { if (inB(x, y)) { const lv = -2 + Math.round(Math.sin(x * 0.8 + t * 3) * 0.5); this.px(cx + x, cy + y, y === lv ? '#e6f7ff' : y > lv ? (x > 3 ? 'rgba(96,180,240,.85)' : 'rgba(130,205,250,.8)') : 'rgba(225,242,255,.65)'); } else if (inB(x - 1, y) || inB(x + 1, y) || inB(x, y - 1) || inB(x, y + 1)) this.px(cx + x, cy + y, '#3f6f9c'); }
        this.pattern(['R.R', '.R.'], cx - 1, cy - 9, { R: '#e8506a' });
        // 금붕어가 뱅글
        const u = Math.sin(t * 1.5), dir = Math.cos(t * 1.5) > 0 ? 1 : -1, f = Math.floor(t * 8) % 2;
        const fish = [f ? 'O..OO..' : '...OO..', 'OOOOOOO', '.OOWOKO', f ? 'O.OOOO.' : 'OO.OOO.'];
        this.pattern(dir > 0 ? fish : flip(fish), Math.round(cx - 3 + u * 2), cy + Math.round(Math.sin(t * 2.2)), { O: '#ff5a2a', W: '#ffd0a8', K: '#1f1410' });
        for (let i = 0; i < 2; i++) { const p = (t * 0.7 + i / 2) % 1; this.px(cx + 3 - i * 5, cy + 4 - p * 6, '#ffffff'); }
        this.px(cx - 4, cy - 2, '#ffffff'); this.px(cx - 5, cy - 1, '#ffffff'); this.px(cx - 5, cy, '#ffffff');
        if (!a.curled) heldPaw(this, g, px, py + 2);
      },
    },
    happypainter: {
      // 이젤 위 풍경화가 9초마다 하늘부터 나무까지 차례로 완성된다
      hand: true,
      front(g, a, c, t) {
        if (a.curled) { outlined(this, ['.BBBBBBB.', 'BBRBYBGBB', 'BBBBBBUBB', '.BBB.BBB.'], a.right + 1, F - 3, { B: '#d9a45c', R: '#e8423f', Y: '#ffd23f', G: '#5fb84a', U: '#4fb4ff' }, c.K); return; }
        // 이젤 위에 풍경화가 7초 만에 완성되고 2초 쉰다
        const x0 = Math.min(33, a.right + 4), y0 = a.top - 13, W = 14, H = 13, p = Math.min(1, (t % 9) / 7);
        line(this, x0 + 3, y0 + H, x0 - 1, F, '#8a5a34', true); line(this, x0 + 10, y0 + H, x0 + 14, F, '#8a5a34', true); line(this, x0 + 7, y0 - 3, x0 + 7, F - 3, '#6b4226', true);
        for (let y = -1; y <= H; y++) for (let x = -1; x <= W; x++) {
          const e = x < 0 || y < 0 || x === W || y === H; let col = '#ffffff';
          if (!e) { const done = (k) => p * 6 > k + x / W; const mt = Math.min(Math.abs(x - 4) + 4, Math.abs(x - 10) + 3); if (done(0)) col = y < 5 ? '#9ad8ff' : '#cdeeff'; if (done(1) && Math.hypot(x - 10.5, y - 2.5) < 2) col = '#ffc53a'; if (done(2) && y >= mt) col = y < mt + 1.6 ? '#ffffff' : '#7a8fc0'; if (done(3) && y >= 9) col = (x + y) % 5 === 0 ? '#ffffff' : '#4fa0e0'; if (done(4) && y >= 8 - Math.abs(x - 1) * 1.3 && x < 5) col = (x + y) % 2 ? '#2f7a3f' : '#4fae5a'; }
          this.px(x0 + x, y0 + y, e ? c.K : col);
        }
        // 붓질
        const bx = x0 - 1 + ((p * 6) % 1) * W * 0.55, by = y0 + 5 + Math.sin(t * 9) * 2, hx = a.right + 2, hy = a.cy;
        if (p < 1) { line(this, hx, hy, bx, by, '#6b4226', true); line(this, hx + 1, hy, bx + 1, by, '#a8713a', true); this.pattern(['XX', 'XX'], bx, by - 1, { X: ['#4fb4ff', '#ffc53a', '#7a8fc0', '#4fa0e0', '#4fae5a', '#e8506a'][Math.min(5, Math.floor(p * 6))] }); }
        else { star(this, x0 + W, y0 - 1, '#ffc53a'); star(this, x0 - 2, y0 + 3, '#ffc53a'); }
        heldPaw(this, g, hx, hy + 1);
        // 물감 팔레트와 콧수염
        outlined(this, ['.BBBBB.', 'BRBYBBB', 'BBBBBUB', '.BGBB..'], a.left - 6, a.cy + 1, { B: '#e8bb7a', R: '#e8423f', Y: '#ffd23f', U: '#4fb4ff', G: '#5fb84a' }, c.K);
        this.pattern(['.KK.', 'KKKK'], a.fx - 2, a.my + 2, { K: '#6b3f1a' });
      },
    },
  };

  Object.assign(root.PetSprite.ACCESSORIES, NEW);
})(window);
