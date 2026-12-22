// [Plus] 고양이 품종 그림 (core/breeds.js 의 품종 · 단계와 열쇠가 같다).
// sprite.js 의 STAGE 에 단계마다 몸 도트 · 꼬리 · 눈 · 무늬(mark)를 꽂는다.
//  - 몸 도트는 15칸 × 13줄, 맨 위 세 줄(귀)과 꾸미기 기준점(acc)은 원래 고양이와 같다 → 귀 고르기 · 코스튬이 그대로 맞는다
//  - 품종을 가르는 건 몸 윤곽 · 다리 · 꼬리 · 눈 크기와, 털색 위에 늘 그리는 무늬(mark)
//  - 진화하면 다른 형태가 된다: 몸 윤곽 · 꼬리 · 몸 뒤 조각(back) · 무늬(mark)가 단계마다 따로 (아래 '진화 형태'). 전용 모션은 core/breeds.js STAGE_MOTIONS
// mark(g, a, t) · back(g, a, t): this = PetRenderer, a = 기준점 (sprite.js 의 anchorsOf), t = 초
(function (root) {
  const S = root.PetSprite;
  if (!S || !S.STAGE) return;
  const base = S.STAGE.cat;
  const EARS3 = base.map.rows.slice(0, 3);
  const per = (t, every, len) => t % every < len;

  // 몸: 귀 세 줄은 원래 것, 나머지 10줄만 품종마다
  const body = (rows10, tail, extra = {}) => ({
    ...base,
    ...extra,
    map: { ...base.map, rows: [...EARS3, ...rows10], tail: tail || base.map.tail, _meta: undefined },
  });
  // 단계: 몸은 같고 꼬리 · 무늬만 바꿀 때
  const grow = (def, tail, mark) => ({ ...def, map: { ...def.map, tail: tail || def.map.tail, _meta: undefined }, mark });
  // 무늬 여럿을 차례로
  const marks = (...fs) =>
    function (g, a, t) {
      for (const f of fs) f.call(this, g, a, t);
    };

  /* ── 공통 무늬 조각 ── */

  // 목 둘레 갈기: 양옆으로 삐친 털과 가슴 털 (흰 털)
  function ruff(g, a) {
    const W = '#fff4e2', O = g.c.outline;
    for (const [x, d] of [[a.left, -1], [a.right, 1]]) {
      this.px(x + d, a.neck - 3, O);
      this.px(x + d, a.neck - 2, W);
      this.px(x + d * 2, a.neck - 2, O);
      this.px(x + d, a.neck - 1, W);
      this.px(x + d * 2, a.neck - 1, W);
      this.px(x + d * 3, a.neck - 1, O);
      this.px(x + d, a.neck, O);
      this.px(x + d * 2, a.neck, O);
    }
    this.pattern(['W.W.W', '.WWW.', '..W..'], a.hx - 2, a.neck - 1, { W });
  }
  // 머리 위에서 반짝이는 점 (3단계 공통 바탕)
  const twinkle = (color, spots) =>
    function (g, a, t) {
      spots.forEach(([dx, dy, ph], k) => {
        const on = Math.sin(t * 3 + ph + k) > 0.2;
        if (on) this.px(a.hx + dx, a.top + dy, color, false);
      });
    };
  // 몸 둘레를 도는 작은 빛 (n 개)
  const orbit = (color, n, r = 10, speed = 1.4) =>
    function (g, a, t) {
      for (let k = 0; k < n; k++) {
        const ang = t * speed + (k * Math.PI * 2) / n;
        const x = a.cx + Math.cos(ang) * r;
        const y = a.cy - 2 + Math.sin(ang) * r * 0.45;
        this.px(x, y, color, false);
        if (Math.sin(ang) > 0) this.px(x + 1, y, color, false);
      }
    };

  /* ══ 진화 형태 ══
   * 단계마다 다른 생물로 바뀐다: 몸 윤곽(rows) · 꼬리 · 몸 뒤에 그리는 것(back: 날개 · 다리 · 후광) · 몸 위 무늬(mark).
   * 목(acc.neck) 위는 머리라서 귀 · 코스튬 기준점은 그대로 두고, 목 아래로 몸통이 생긴다 (2단계 +1줄, 3단계 +2줄).
   */
  const mir = (rows) => rows.map((r) => r.split('').reverse().join(''));
  const form = (rows, tail, o = {}) => {
    const n = rows.length - 10;
    return { ...base, ...o, map: { ...base.map, rows: [...EARS3, ...rows], tail: tail || base.map.tail, cy: base.map.cy + n / 2, ry: base.map.ry + n / 2, _meta: undefined } };
  };
  const GOLD = '#ffd65a', WHITE = '#fff4e2';
  // 머리 뒤 둥근 테: 점 n 개, color(k) 로 칠한다. spin 은 초당 도는 양 (0 이면 멈춰 있다)
  function headRing(g, a, t, { n, rx, ry, color, spin = 0 }) {
    for (let k = 0; k < n; k++) {
      const ang = t * spin + (k * Math.PI * 2) / n;
      this.px(a.hx + Math.cos(ang) * rx, a.top + 4 + Math.sin(ang) * ry, color(k), false);
    }
  }
  // 잘 때(몸을 만다)는 큰 조각을 안 그린다
  const awake = (f) => function (g, a, t) { if (!a.curled) f.call(this, g, a, t); };
  // 등 뒤 날개 한 쌍 (천천히 퍼덕인다)
  const WING = ['...OOO..', '..OWWWO.', '.OWWWWWO', 'OWWSWWWO', 'OWWWSWWO', '.OWWWWO.', '.OWOWOO.', '..O.O...'];
  const wings = (colors) => awake(function (g, a, t) {
    const m = colors(g), up = per(t, 1.6, 0.8) ? 0 : 1;
    this.pattern(WING, a.right - 1, a.neck - 9 + up, m, false);
    this.pattern(mir(WING), a.left - 6, a.neck - 9 + up, m, false);
  });

  /* ── 치즈: 고양이 → 공부 고양이(물음표처럼 말린 꼬리 · 머리 옆 물음표가 느낌표로 · 머리 뒤의 작은 노트 그래프)
   *          → 현자(땅까지 늘어져 흔들리는 흰 수염 · 긴 흰 눈썹 · 이마 보석 · 끝이 하얗게 빛나는 긴 꼬리 · 발치의 안개) ──
   * 2026-12-22: 전엔 목도리 · 귀 뒤 연필 → 수염 · 후광 · 줄무늬 도포였다. 앉은 몸 · 종 모양 도포로 바꿨다가 옷과 겹쳐 접었다:
   * 몸은 1단계 고양이 그대로(코스튬이 맞게), 바뀌는 건 꼬리 · 몸 뒤 · 발치 · 얼굴 털뿐 */
  const cheese1 = base;
  const HEAD_CAT = ['.OBBBSBSBSBBBO.', '.OBBBBBSBBBBBO.', '.OBBBBBBBBBBBO.'];
  // 공부 고양이: 물음표처럼 말린 꼬리. 머리 옆 물음표가 3초마다 느낌표가 되고, 머리 뒤 왼쪽에 점 넷이 선으로 이어지는 작은 노트 그래프가 떠 있다.
  // 몸은 1단계 고양이 그대로라 코스튬이 꼭 맞는다 (2026-12-22, 책상다리 몸은 옷과 겹쳐 접었다)
  const GRAPH_N = [[0, -4], [-4, 1], [4, 2], [1, 5]], GRAPH_E = [[0, 1], [0, 2], [1, 3], [2, 3]];
  const cheese2 = form(
    [...HEAD_CAT, '.OBBBBBBBBBBBO.', '.OBBBBBBBBBBBO.', '.OSBBBBBBBBBSO.', '.OBBBBBBBBBBBO.', '.OBBBBBBBBBBBO.', '.OBBBBBBBBBBBO.', '.OBBOOBBOOBBOO.', '..OO..OO..OO...'],
    { x: 13, y: 2, rows: ['.OOO.', 'OBBBO', 'OBOBO', '.O.BO', '..OBO', '..OBO', '.OBO.', '.OBO.', 'OBO..', 'OO...'] },
    {
      back: awake(function (g, a, t) {
        // 노트 그래프: 1초마다 선이 하나 더 이어지고 4초마다 처음부터. 막 그어진 선은 깜빡인다
        const cx = a.hx - 13, cy = a.top + 2, n = Math.floor(t % 4) + 1;
        GRAPH_E.slice(0, n).forEach(([i, j], e) => {
          const [x1, y1] = GRAPH_N[i], [x2, y2] = GRAPH_N[j], c = e === n - 1 && per(t, 0.4, 0.2) ? '#ffffff' : '#b9c6ff';
          for (let k = 0; k <= 6; k++) this.px(cx + x1 + ((x2 - x1) * k) / 6, cy + y1 + ((y2 - y1) * k) / 6, c, false);
        });
        for (const [dx, dy] of GRAPH_N) this.pattern(['XX', 'XX'], cx + dx - 1, cy + dy - 1, { X: '#6f8bff' }, false);
      }),
      mark: awake(function (g, a, t) {
        // 머리 옆에 떠서 까딱이는 물음표. 3초마다 느낌표가 되며 반짝 (알았다!)
        const p = (t % 3) / 3, x = a.right + 3;
        if (p < 0.72) this.pattern(['XXX', '..X', '.XX', '...', '.X.'], x, a.top - 6 + (per(t, 1, 0.5) ? 0 : 1), { X: '#6f8bff' }, false);
        else {
          this.pattern(['.Y.', '.Y.', '.Y.', '...', '.Y.'], x, a.top - 6, { Y: GOLD }, false);
          if (p < 0.85) this.pattern(['W...W', '.....', '.....', '.....', 'W...W'], x - 1, a.top - 6, { W: '#fff3a8' }, false);
        }
      }),
    },
  );
  const cheese3 = form(
    [...HEAD_CAT, '.OBBBBBBBBBBBO.', '.OBBBBBBBBBBBO.', '.OBBBBBBBBBBBO.', '.OSBBBBBBBBBSO.', '.OBBBBBBBBBBBO.', '.OBBBBBBBBBBBO.', '.OBBBBBBBBBBBO.', '.OBBOOBBOOBBOO.', '..OO..OO..OO...'],
    // 끝이 하얗게 빛나는 긴 꼬리
    { x: 13, y: 0, rows: ['.OOO.', 'OLLLO', 'OLLLO', '.OLO.', '.OBO.', '.OBO.', '.OBO.', '.OBO.', 'OBO..', 'OBO..', 'OO...'] },
    {
      sparkle: '#fffbe0',
      back: awake(function (g, a, t) {
        // 발치를 감도는 안개: 양옆으로 천천히 밀려 나가며 옅어진다
        for (let k = 0; k < 3; k++) {
          const p = (t * 0.25 + k / 3) % 1, w = 3 + Math.round(p * 5), c = `rgba(255,255,255,${(0.7 * (1 - p)).toFixed(2)})`;
          for (const d of [-1, 1]) this.rect(a.cx + d * (3 + Math.round(p * 9)) - (d < 0 ? w - 1 : 0), a.ground - (k === 1 ? 1 : 0), w, 1, c);
        }
      }),
      mark: marks(awake(function (g, a, t) {
        const W = '#ffffff', s = per(t, 2.4, 1.2) ? 0 : 1;
        // 이마의 보석, 길게 늘어진 흰 눈썹
        this.pattern(['.C.', 'CWC', '.C.'], a.hx - 1, a.top + 1, { C: '#35c3dd', W });
        this.rect(a.eyeL - 1, a.ey - 2, a.ew + 1, 1, W);
        this.px(a.eyeL - 2, a.ey - 1, W);
        this.px(a.eyeL - 2, a.ey, W);
        this.rect(a.eyeR, a.ey - 2, a.ew + 1, 1, W);
        this.px(a.eyeR + a.ew + 1, a.ey - 1, W);
        this.px(a.eyeR + a.ew + 1, a.ey, W);
        // 땅까지 늘어진 수염 (옷 위로 드리운다). 아래쪽이 좌우로 흔들린다
        ['W.....W', 'WW...WW', '.WWWWW.', '.WWWWW.', '..WWW..', '..WWW..', '..WWW..'].forEach((row, j) => this.pattern([row], a.hx - 3 + (j > 4 ? s : 0), a.my + 1 + j, { W }, false));
      }), orbit('#9ff0ff', 3, 13, 1.1)),
    },
  );

  /* ── 경단: 경단 → 눈뭉치(얼음 결정 · 눈송이) → 구름(구름을 타고 무지개를 진다) ── */
  const puffTail = { x: 13, y: 6, rows: ['.OOO.', 'OLLLO', 'OLLLO', '.OOO.'] };
  const puff1 = body(
    ['.OBBBBBBBBBBBO.', '.OBBBBBBBBBBBO.', 'OBBBBBBBBBBBBBO', 'OBBBBBBBBBBBBBO', 'OBBBBBBBBBBBBBO', 'OBBBBLLLLLBBBBO', 'OBBBBLLLLLBBBBO', '.OBBBBLLLBBBBO.', '..OBBOOOOOBBO..', '..OOO.....OOO..'],
    puffTail,
    { eye: { w: 2, h: 2, spread: 3, dy: 0 } },
  );
  function puffCheeks(g, a) {
    const P = '#ff9fb2';
    for (const x of [a.eyeL - 3, a.eyeR + a.ew + 1]) this.pattern(['PP', 'PP'], x, a.my, { P });
  }
  function puffTuft(g, a, t) {
    const sway = per(t, 3, 0.5) ? 1 : 0;
    this.pattern(['.L.L.', 'LLLLL'], a.hx - 2 + sway, a.top - 2, { L: g.c.light });
  }
  const puffBase = grow(puff1, null, puffCheeks);
  const PUFF_E = { eye: { w: 2, h: 2, spread: 3, dy: 0 } };
  const BALL = ['.OBBBBBBBBBBBO.', 'OBBBBBBBBBBBBBO', 'OBBBBBBBBBBBBBO', 'OBBBBBBBBBBBBBO', 'OBBBBBBBBBBBBBO', 'OBBBBBBBBBBBBBO', 'OBBBLLLLLLLBBBO', 'OBBLLLLLLLLLBBO'];
  const ICE = { I: '#d4f1ff', i: '#7cc4f2', O: '#4b8fc0' };
  const SHARD = ['..O.', '.OIO', '.OIO', 'OIiO', 'OIiO', 'OiiO'];
  const puff2 = form(
    [...BALL, '.OBBLLLLLLLBBO.', '..OBBOOOOOBBO..', '...OO.....OO...'],
    { x: 13, y: 6, rows: ['.OOO.', 'OLLLO', 'OLLLLO', 'OLLLLO', 'OLLLO', '.OOO.'] },
    {
      ...PUFF_E,
      // 등 뒤로 솟은 얼음 결정
      back: awake(function (g, a) {
        this.pattern(SHARD, a.right - 1, a.top - 3, ICE, false);
        this.pattern(mir(SHARD), a.left - 2, a.top - 3, ICE, false);
        this.pattern(SHARD.slice(1), a.right + 2, a.top + 2, ICE, false);
        this.pattern(mir(SHARD.slice(1)), a.left - 5, a.top + 2, ICE, false);
      }),
      mark: marks(puffCheeks, awake(function (g, a, t) {
        const B = '#5fb4ee';
        this.pattern(['B.B.B', '.BBB.', 'BBBBB', '.BBB.', 'B.B.B'], a.hx - 2, a.top, { B });
        this.pattern(['I.I.I.I.I.I', 'IIIIIIIIIII'], a.left + 1, a.neck - 1, { I: '#a8dcff' });
        for (let k = 0; k < 6; k++) {
          const x = a.cx - 14 + k * 6 + Math.round(Math.sin(t + k) * 1.5);
          const y = a.top - 8 + ((t * 5 + k * 9) % 24);
          this.px(x, y, k % 2 ? '#a8dcff' : '#ffffff', false);
        }
      })),
    },
  );
  const puff3 = form(
    [...BALL, 'OBBLLLLLLLLLBBO', '.OBBLLLLLLLBBO.', '..OBBOOOOOBBO..', '...OO.....OO...'],
    { x: 13, y: 7, rows: ['.OO.OO.', 'OLLOLLO', 'OLLLLLO', '.OLLLO.', '..OOO..'] },
    {
      ...PUFF_E,
      sparkle: '#ffffff',
      // 머리 뒤 무지개
      back: awake(function (g, a) {
        const C = ['#ff6b6b', '#ffd43b', '#74c0fc'];
        C.forEach((c, k) => {
          const r = 12 - k;
          for (let d = 0; d <= 40; d++) {
            const ang = Math.PI + (d * Math.PI) / 40;
            this.px(a.hx + Math.cos(ang) * r, a.top + 5 + Math.sin(ang) * r, c, false);
          }
        });
      }),
      mark: marks(puffCheeks, puffTuft, awake(function (g, a, t) {
        // 타고 다니는 구름 (발을 덮는다) 과 둥실 떠다니는 조각구름
        const W = '#ffffff', S = '#cfe0ee', O = '#9db7cf';
        const bob = per(t, 2.4, 1.2) ? 0 : 1;
        this.pattern(['..OOO....OOOO...OO...', '.OWWWO..OWWWWO.OWWO..', 'OWWWWWOOWWWWWWOWWWWO.', 'OWWWWWWWWWWWWWWWWWWWO', '.OSSSSSSSSSSSSSSSSSO.', '..OOOOOOOOOOOOOOOOO..'], a.cx - 10, a.ground - 4 + bob, { W, S, O }, false);
        for (let k = 0; k < 2; k++) {
          const x = a.cx + (k ? 11 : -16) + Math.round(Math.sin(t * 0.8 + k * 2) * 2);
          this.pattern(['.OOO.', 'OWWWO', '.OOO.'], x, a.top - 5 + k * 4, { W, O }, false);
        }
      })),
    },
  );

  /* ── 책벌레: 책벌레 → 먹물(큰 붓 꼬리 · 머리 위로 그어지는 먹 획 · 붓끝에서 떨어지는 먹)
   *            → 박사(큰 깃펜 꼬리 · 머리 뒤를 도는 글자 셋 · 양옆에서 날아오르는 종이) ──
   * 2026-12-22: 전엔 두루마리를 메고 붓 꼬리 → 콧수염 · 나비넥타이 · 떠 있는 책이었다. 몸 윤곽이 그대로라 코스튬처럼 보여서, 거미줄 · 올빼미처럼 몸 자체가 바뀌게.
   * 몸은 두 단계 다 1단계 고양이 그대로(코스튬이 맞게). 바뀌는 건 꼬리 · 몸 뒤(back) · 발치뿐 */
  const scholar1 = body(
    ['.OBBBBBBBBBBBO.', '.OBBBBBBBBBBBO.', '.OBBBBBBBBBBBO.', '.OBBBBBBBBBBBO.', '..OBBBBBBBBBO..', '..OBMMMMMMMBO..', '..OBMMMMMMMBO..', '..OBBMMMMMBBO..', '..OBBOOOOOBBO..', '.OOOO.....OOOO.'],
    { x: 13, y: 3, rows: ['.OO.', 'OBBO', 'OBBO', 'OBBO', 'OBBO', 'OBBO', '.OO.'] },
    { eye: { w: 1, h: 2, spread: 2, dy: 0 } },
  );
  function glasses(g, a) {
    const Y = '#e2b33c';
    for (const x of [a.eyeL, a.eyeR]) {
      const l = x - 2, r = x + a.ew + 1;
      this.rect(l + 1, a.ey - 2, r - l - 1, 1, Y);
      this.rect(l + 1, a.ey + a.eh + 1, r - l - 1, 1, Y);
      this.rect(l, a.ey - 1, 1, a.eh + 2, Y);
      this.rect(r, a.ey - 1, 1, a.eh + 2, Y);
    }
    this.px(Math.round((a.eyeL + a.eyeR + a.ew) / 2) - 1, a.ey - 1, Y);
  }
  const scholarBase = grow(scholar1, null, glasses);
  const SCH_E = { eye: { w: 1, h: 2, spread: 2, dy: 0 } };
  const INK = '#2b3566';
  // 먹물: 꼬리가 큰 붓(먹 먹은 검은 끝 · 밝은 붓털 · 어두운 자루). 등 뒤 머리 위로 큰 먹 획이 4초마다 그어졌다 지워지고, 붓끝에서 먹이 떨어져 발치에 고인다
  // 몸은 1단계 고양이 그대로라 코스튬이 꼭 맞는다 (2026-12-22, 두루마리 몸은 옷이 뚫고 나오는 것처럼 보여 접었다)
  function inkSwash(g, a, t) {
    const p = (t % 4) / 4, n = 80, cx = a.hx, cy = a.top + 6;
    if (p > 0.85) return;
    const drawn = Math.min(1, p / 0.6);
    const c = p > 0.7 ? '#8a93b8' : INK;
    for (let i = 0; i <= n * drawn; i++) {
      const ang = Math.PI * (1 + i / n); // 왼쪽에서 머리 위를 지나 오른쪽으로
      const th = i < n * 0.15 || i > n * 0.75 ? 1 : 2;
      const x = cx + Math.cos(ang) * 14, y = cy + Math.sin(ang) * 10;
      for (let k = 0; k < th; k++) this.px(x, y - k, c, false);
    }
  }
  const scholar2 = form(
    ['.OBBBBBBBBBBBO.', '.OBBBBBBBBBBBO.', '.OBBBBBBBBBBBO.', '.OBBBBBBBBBBBO.', '..OBBBBBBBBBO..', '..OBMMMMMMMBO..', '..OBMMMMMMMBO..', '..OBMMMMMMMBO..', '..OBBMMMMMBBO..', '..OBBOOOOOBBO..', '.OOOO.....OOOO.'],
    // 붓 꼬리
    { x: 13, y: 1, rows: ['.OOO.', 'OOOOO', 'OLLLO', 'OLLLO', '.OLO.', '.OSO.', '.OSO.', '.OSO.', '.OSO.', '.OBO.', '.OO..'] },
    {
      ...SCH_E,
      back: awake(inkSwash),
      mark: marks(glasses, awake(function (g, a, t) {
        // 붓끝에서 자루 옆으로 떨어지는 먹물과 발치의 먹 웅덩이
        const d = (t * 14) % 14, y = a.top - 1 + d;
        if (y < a.ground) this.px(a.right + 4, y, INK, false);
        this.pattern(['.KK.', 'KKKK'], a.right + 3, a.ground - 1, { K: INK }, false);
      })),
    },
  );
  // 박사: 꼬리가 큰 깃펜(넓은 깃 · 어두운 깃대). 머리 뒤로 글자 셋이 천천히 돌고, 양옆으로 글 쓰인 종이가 날아오른다. 몸은 1단계 그대로라 코스튬이 꼭 맞는다
  const GLYPHS = [['XXX', 'X.X', 'XXX', 'X.X', 'X.X'], ['XX.', 'X.X', 'XX.', 'X.X', 'XX.'], ['.XX', 'X..', 'X..', 'X..', '.XX']];
  const scholar3 = form(
    ['.OBBBBBBBBBBBO.', '.OBBBBBBBBBBBO.', '.OBBBBBBBBBBBO.', '.OBBBBBBBBBBBO.', '..OBBBBBBBBBO..', '..OBMMMMMMMBO..', '..OBMMMMMMMBO..', '..OBMMMMMMMBO..', '..OBMMMMMMMBO..', '..OBBMMMMMBBO..', '..OBBOOOOOBBO..', '.OOOO.....OOOO.'],
    // 깃펜 꼬리
    { x: 13, y: 0, rows: ['...OO.', '..OLLO', '.OLLLO', '.OLLLO', 'OLLLLO', 'OLLLO.', 'OLLLO.', '.OLLO.', '.OLO..', '.OSO..', '.OSO..', '.OBO..', '.OO...'] },
    {
      ...SCH_E,
      sparkle: '#eef2ff',
      back: awake(function (g, a, t) {
        // 머리 뒤를 도는 글자 셋 (뒤로 돌 때 옅어진다)
        for (let k = 0; k < 3; k++) {
          const ang = t * 0.9 + (k * Math.PI * 2) / 3;
          this.pattern(GLYPHS[k], a.hx + Math.cos(ang) * 16 - 1, a.top + 1 + Math.sin(ang) * 6, { X: Math.sin(ang) > 0 ? '#6f8bff' : '#b9c6ff' }, false);
        }
        // 글 쓰인 종이 두 장이 양옆에서 천천히 날아오른다
        for (let k = 0; k < 2; k++) {
          const p = (t * 0.2 + k / 2) % 1;
          this.pattern(['PPP', 'PKP', 'PPP', 'PKP', 'PPP'], a.cx + (k ? 13 : -17) + Math.round(Math.sin(t * 1.2 + k * 2) * 2), a.ground - 2 - p * 30, { P: '#fbf6e8', K: INK }, false);
        }
      }),
      mark: glasses,
    },
  );

  /* ── 거미줄: 거미줄 → 실타래(거미 다리 한 쌍 · 배 · 겹눈) → 별그물(다리 네 쌍 · 등 뒤 큰 거미줄) ── */
  function web(g, a) {
    this.pattern(['W...W', '.W.W.', 'WWWWW', '.W.W.', 'W...W'], a.hx - 2, a.neck - 2, { W: '#d7dee8' });
  }
  const weaver1 = body(
    ['.OBBBBBSBBBBBO.', '.OBBBBBSBBBBBO.', '.OBBBBBBBBBBBO.', '.OBBBBBBBBBBBO.', '.OBBBBBBBBBBBO.', 'OBBBBBBBBBBBBBO', 'OBBBBBBBBBBBBBO', 'OBOOOBOOOBOOOBO', 'OBO.OBO.OBO.OBO', 'OOO.OOO.OOO.OOO'],
    { x: 13, y: 2, rows: ['.OO.', 'OBBO', 'OBBO', 'OBBO', 'OBBO', 'OBBO', 'OBBO', '.OO.'] },
    { eye: { w: 2, h: 1, spread: 2, dy: 1 } },
  );
  const weaverBase = grow(weaver1, null, web);
  const WEA_E = { eye: { w: 2, h: 1, spread: 2, dy: 1 } };
  const WEA_HEAD = ['.OBBBBBSBBBBBO.', '.OBBBBBSBBBBBO.', '.OBBBBBBBBBBBO.', '.OBBBBBBBBBBBO.', '.OBBBBBBBBBBBO.', 'OBBBBBBBBBBBBBO', 'OBBBBBBBBBBBBBO'];
  // 옆으로 뻗어 땅을 짚는 거미 다리 (무릎이 위로 꺾인다)
  function leg(a, d, y, reach, t, k) {
    const O = this.colors.outline, J = this.colors.light;
    const edge = d < 0 ? a.left : a.right;
    const lift = Math.sin(t * 3 + k * 1.7) > 0.85 ? 1 : 0;
    const knee = Math.ceil(reach / 2);
    for (let i = 1; i <= reach; i++) {
      const up = i <= knee ? i : knee - (i - knee) * 0.5;
      this.px(edge + d * i, y - up, i === knee ? J : O, false);
      this.px(edge + d * i, y - up + 1, O, false);
    }
    const fx = edge + d * reach, fy = Math.round(y - (knee - (reach - knee) * 0.5)) + 1;
    for (let yy = fy; yy <= a.ground - lift; yy++) this.px(fx, yy, O, false);
  }
  const extraEyes = (color, n) => function (g, a, t) {
    const on = !per(t, 3.7, 0.15);
    if (!on) return;
    this.px(a.eyeL, a.ey - 2, color);
    this.px(a.eyeR + a.ew - 1, a.ey - 2, color);
    if (n > 2) {
      this.px(a.eyeL - 2, a.ey - 1, color);
      this.px(a.eyeR + a.ew + 1, a.ey - 1, color);
      this.px(a.hx - 1, a.top + 1, color);
      this.px(a.hx + 1, a.top + 1, color);
    }
  };
  const weaver2 = form(
    [...WEA_HEAD, 'OBBBBBBBBBBBBBO', 'OBOOOBOOOBOOOBO', 'OBO.OBO.OBO.OBO', 'OOO.OOO.OOO.OOO'],
    // 꼬리 대신 실을 뽑는 통통한 배
    { x: 13, y: 5, rows: ['.OOOO.', 'OBBBBO', 'OBSSBO', 'OBBSBO', 'OBSSBO', 'OBBBBO', '.OOOO.'] },
    {
      ...WEA_E,
      back: awake(function (g, a, t) {
        leg.call(this, a, -1, a.neck, 6, t, 0);
        leg.call(this, a, 1, a.neck - 3, 4, t, 1);
      }),
      mark: marks(web, extraEyes('#ff5a5a', 2), awake(function (g, a, t) {
        // 배 끝에서 뽑아 올린 실 한 가닥
        const W = '#e9eef5', sw = per(t, 2, 1) ? 1 : 0;
        for (let j = 0; j < 9; j++) this.px(a.right + 6 + (j > 4 ? sw : 0), a.neck - 5 - j, W, false);
      })),
    },
  );
  const weaver3 = form(
    [...WEA_HEAD, 'OBBBBBBBBBBBBBO', 'OBBBBBBBBBBBBBO', 'OBOOOBOOOBOOOBO', 'OBO.OBO.OBO.OBO', 'OOO.OOO.OOO.OOO'],
    { x: 13, y: 5, rows: ['.OOOOO.', 'OBBBBBO', 'OBSBSBO', 'OBBSBBO', 'OBSBSBO', 'OBBBBBO', 'OBBBBBO', '.OOOOO.'] },
    {
      ...WEA_E,
      sparkle: '#c9f2ff',
      back: awake(function (g, a, t) {
        // 등 뒤에 펼친 별그물: 살 여덟 개와 고리 둘, 마디가 별처럼 깜빡인다
        const cx = a.hx, cy = a.top + 3, W = '#b9c6d8';
        const px0 = this.px;
        // 땅 아래로는 그리지 않는다
        const dot = (x, y, c) => { if (Math.round(y) < a.ground) px0.call(this, x, y, c, false); };
        for (let k = 0; k < 8; k++) {
          const ang = (k * Math.PI) / 4 + Math.PI / 8;
          for (let r = 4; r <= 17; r++) dot(cx + Math.cos(ang) * r, cy + Math.sin(ang) * r * 0.95, W);
          for (const r of [10, 17]) {
            const on = Math.sin(t * 2.4 + k * 1.3 + r) > 0.2;
            dot(cx + Math.cos(ang) * r, cy + Math.sin(ang) * r * 0.95, on ? '#ffffff' : '#7fe3ff');
          }
        }
        for (const r of [10, 17]) for (let d = 0; d < 64; d++) {
          const ang = (d * Math.PI) / 32;
          const sag = 1 - 0.12 * Math.abs(Math.sin(ang * 4 + Math.PI / 2));
          dot(cx + Math.cos(ang) * r * sag, cy + Math.sin(ang) * r * 0.95 * sag, W);
        }
        leg.call(this, a, -1, a.neck, 7, t, 0);
        leg.call(this, a, 1, a.neck, 7, t, 1);
        leg.call(this, a, -1, a.neck - 4, 5, t, 2);
        leg.call(this, a, 1, a.neck - 4, 5, t, 3);
      }),
      mark: marks(web, extraEyes('#7fe3ff', 6)),
    },
  );

  /* ── 올빼미: 올빼미 → 달깃(접은 날개 · 부채 꼬리 · 깃 눈썹) → 별밤(펼친 날개 · 등 뒤 초승달 · 별) ── */
  const owl1 = body(
    ['.OBBBBBBBBBBBO.', 'OBBBBBBBBBBBBBO', 'OBBBBBBBBBBBBBO', 'OBBBBBBBBBBBBBO', 'OSBBBBBBBBBBBSO', 'OSSBBBBBBBBBSSO', '.OSBBBBBBBBBSO.', '..OBBBBBBBBBO..', '...OBOOOOOBO...', '...OOO...OOO...'],
    { x: 13, y: 4, rows: ['.OO.', 'OBBO', 'OSBO', 'OBBO', 'OSBO', '.OO.'] },
    { eye: { w: 3, h: 3, spread: 2, dy: -1 } },
  );
  function moon(g, a) {
    this.pattern(['.YY', 'Y..', '.YY'], a.hx - 1, a.top, { Y: GOLD });
  }
  const owlBase = grow(owl1, null, moon);
  const OWL_E = { eye: { w: 3, h: 3, spread: 2, dy: -1 } };
  const OWL_HEAD = ['.OBBBBBBBBBBBO.', 'OBBBBBBBBBBBBBO', 'OBBBBBBBBBBBBBO', 'OBBBBBBBBBBBBBO', 'OSBBBBBBBBBBBSO', 'OSSBBBBBBBBBSSO', 'OSSSBLBLBLBSSSO', 'OSSSLBLBLBLSSSO'];
  function owlFace(g, a) {
    // 눈 위로 치켜 올라간 깃 눈썹과 작은 부리
    const L = g.c.light;
    this.pattern(['L....', '.LLLL'], a.eyeL - 2, a.ey - 2, { L });
    this.pattern(['....L', 'LLLL.'], a.eyeR, a.ey - 2, { L });
    this.pattern(['YYY', '.Y.'], a.hx - 1, a.my, { Y: '#ffb347' });
  }
  const owl2 = form(
    [...OWL_HEAD, '.OSSBBBBBBBSSO.', '..OOBOOOOOBOO..', '...OOO...OOO...'],
    { x: 13, y: 8, rows: ['.OOO.', 'OSBSO', 'OBSBO', 'OSBSO', '.OOO.'] },
    { ...OWL_E, mark: marks(moon, awake(owlFace)) },
  );
  const owl3 = form(
    [...OWL_HEAD, 'OSSSBLBLBLBSSSO', '.OSSBBBBBBBSSO.', '..OOBOOOOOBOO..', '...OOO...OOO...'],
    { x: 13, y: 8, rows: ['..OOO.', '.OSBSO', 'OSBSBO', 'OBSBSO', 'OSBSBO', '.OOOO.'] },
    {
      ...OWL_E,
      sparkle: '#fff3a8',
      back: marks(
        awake(function (g, a) {
          // 등 뒤에 걸린 큰 초승달
          this.pattern(['...YYYY..', '.YYYY....', '.YYY.....', 'YYY......', 'YYY......', 'YYY......', '.YYY.....', '.YYYY....', '...YYYY..'], a.right - 1, a.top - 9, { Y: GOLD }, false);
        }),
        wings((g) => ({ O: g.c.outline, W: g.c.body, S: g.c.stripe || g.c.shade })),
      ),
      mark: marks(moon, awake(owlFace), orbit('#fff3a8', 4, 13, 1.1)),
    },
  );

  /* ── 달리기: 바람 → 번개(번개 꼬리 · 뾰족 털 · 불꽃 튀는 전기) → 불꽃(불 갈기 · 불 꼬리 · 불 발) ── */
  const dash1 = body(
    ['.OBBBSBSBSBBBO.', '.OBBBBBBBBBBBO.', '.OBBBBBBBBBBBO.', '.OBBBBBBBBBBBO.', '.OBBBBBBBBBBBO.', '.OBBBBBBBBBBBO.', '..OBBOOOOOBBO..', '..OBO.....OBO..', '..OBO.....OBO..', '..OO......OO...'],
    { x: 13, y: 4, rows: ['.OO.', 'OBBO', '.OO.'] },
    { eye: { w: 2, h: 2, spread: 2, dy: 0 } },
  );
  function bolt(g, a) {
    for (const [x, d] of [[a.left + 1, 1], [a.right - 1, -1]]) {
      this.px(x, a.neck - 3, GOLD);
      this.px(x + d, a.neck - 2, GOLD);
      this.px(x, a.neck - 1, GOLD);
    }
  }
  function speedLines(g, a, t) {
    const off = Math.floor(t * 8) % 3;
    for (let k = 0; k < 3; k++) this.rect(a.left - 6 - off, a.neck - 4 + k * 2, 3, 1, 'rgba(255,255,255,0.7)');
  }
  const dashBase = grow(dash1, null, bolt);
  const DASH_HEAD = ['.OBBBSBSBSBBBO.', '.OBBBBBBBBBBBO.', '.OBBBBBBBBBBBO.', '.OBBBBBBBBBBBO.', 'OOBBBBBBBBBBBOO', '.OBBBBBBBBBBBO.', 'OOBBBBBBBBBBBOO', '..OBBBLLLBBBO..', '..OBBOOOOOBBO..'];
  const dash2 = form(
    [...DASH_HEAD, '..OBO.....OBO..', '..OO......OO...'],
    // 번개 모양으로 꺾인 꼬리
    { x: 13, y: 2, rows: ['....OO', '...OLO', '..OLO.', '.OLOOO', 'OLLLLO', 'OOOLO.', '..OBO.', '.OBO..', 'OBO...', 'OO....'] },
    {
      mark: marks(bolt, speedLines, awake(function (g, a, t) {
        // 이마의 번개 무늬, 몸 둘레로 튀는 전기
        this.pattern(['.YY', 'YY.', '.YY', 'YY.'], a.hx - 1, a.top, { Y: GOLD });
        for (let k = 0; k < 4; k++) {
          const n = Math.floor(t * 9 + k * 2.3);
          if (n % 3) continue;
          const x = a.cx + (((n * 7 + k * 11) % 26) - 13), y = a.top - 2 + ((n * 5 + k * 7) % 16);
          this.pattern(['Y.', '.Y', 'Y.'], x, y, { Y: k % 2 ? '#fff7b0' : GOLD }, false);
        }
      })),
    },
  );
  const FIRE = { R: '#ff5a1f', Y: '#ffc23a', W: '#fff3c4' };
  const dash3 = form(
    [...DASH_HEAD, '..OBO.....OBO..', '..OBO.....OBO..', '..OO......OO...'],
    { x: 13, y: 9, rows: ['.OO.', 'OLLO', 'OBBO', '.OO.'] },
    {
      sparkle: '#ffe9a8',
      back: awake(function (g, a, t) {
        // 머리 둘레로 타오르는 불 갈기
        const f = Math.floor(t * 9);
        for (let i = -8; i <= 8; i++) {
          const h = 2 + ((f + i * 5 + (i * i) % 3) % 4) + (Math.abs(i) < 3 ? 2 : 0);
          const y0 = a.top + 1 + Math.round(Math.abs(i) * 0.6);
          for (let j = 0; j < h; j++) this.px(a.hx + i, y0 - j, j > h - 2 ? FIRE.W : j > h - 4 ? FIRE.Y : FIRE.R, false);
        }
        for (const d of [-1, 1]) for (let j = 0; j < 7; j++) {
          const out = 1 + ((f + j * 3) % 3);
          for (let i = 1; i <= out; i++) this.px((d < 0 ? a.left : a.right) + d * i, a.top + 2 + j, i === out ? FIRE.Y : FIRE.R, false);
        }
        // 불꽃 꼬리
        const T = f % 2 ? ['..R...', '.RYR..', '.RYYR.', 'RYWYR.', 'RYWWYR', '.RYYR.', '..RR..'] : ['...R..', '..RYR.', '.RYYR.', '.RYWYR', 'RYWWYR', '.RYYR.', '..RR..'];
        this.pattern(T, a.right + 3, a.neck - 6, FIRE, false);
      }),
      mark: marks(bolt, awake(function (g, a, t) {
        const f = Math.floor(t * 9);
        this.pattern(['.YY', 'YY.', '.YY', 'YY.'], a.hx - 1, a.top, { Y: FIRE.Y });
        // 발끝의 불과 날리는 불티
        for (const x of [a.cx - 6, a.cx + 3]) this.pattern(f % 2 ? ['.R.', 'RYR'] : ['R.R', 'YRY'], x, a.ground - 1, FIRE, false);
        for (let k = 0; k < 5; k++) {
          const p = (t * 0.7 + k * 0.21) % 1;
          this.px(a.cx - 12 + k * 6 + Math.round(Math.sin(t * 2 + k) * 2), a.ground - 2 - p * 26, p > 0.6 ? FIRE.Y : FIRE.R, false);
        }
      })),
    },
  );

  /* ── 별밤 (귀함): 날씬한 허리 · 긴 다리 · 별 모양 끝의 가는 꼬리 · 이마 별 · 별가루 → 은하(몸을 두른 고리) → 천사(날개 · 고리) ──
   * 1단계도 물방울(둥근 배 · 물고기 꼬리)과 한눈에 다르게 (2026-12-19). 꼬리는 엉덩이 위쪽에서 나와 별 끝이 귀 옆까지 올라간다 */
  const starTail = { x: 13, y: 0, rows: ['..O..', '.OLO.', 'OLLLO', '.OLO.', '..OBO', '..OBO', '.OBO.', 'OO...'] };
  const star1 = body(
    ['.OBBBBBBBBBBBO.', '.OBBBBBBBBBBBO.', '.OBBBBBBBBBBBO.', '.OBBBBBBBBBBBO.', '..OBBBBBBBBBO..', '...OBBBBBBBO...', '....OBBBBBO....', '....OBOOOBO....', '....OBO.OBO....', '.....OO.OO.....'],
    starTail,
  );
  const dust = (n) =>
    function (g, a, t) {
      const spots = [[-4, 3], [3, 5], [-2, 7], [4, 8], [-5, 9], [1, 10], [5, 4], [-3, 5]].slice(0, n);
      spots.forEach(([dx, dy], k) => {
        this.px(a.hx + dx, a.top + dy, Math.sin(t * 2 + k) > 0.6 ? '#ffffff' : '#ffe98a');
      });
    };
  function halo(g, a, t) {
    const c = per(t, 1.2, 0.6) ? '#fff3a8' : GOLD;
    this.rect(a.hx - 3, a.top - 4, 7, 1, c);
    this.px(a.hx - 4, a.top - 3, c, false);
    this.px(a.hx + 4, a.top - 3, c, false);
    this.rect(a.hx - 3, a.top - 2, 7, 1, c);
  }
  const starBase = grow(star1, null, marks(dust(4), foreStar)); // foreStar 는 아래 function 선언 (끌어올려진다)
  const STAR_HEAD = ['.OBBBBBBBBBBBO.', '.OBBBBBBBBBBBO.', '.OBBBBBBBBBBBO.', '.OBBBBBBBBBBBO.', '..OBBBBBBBBBO..', '..OBBBBBBBBBO..', '...OBBBBBBBO...', '..OBBBLLLBBBO..'];
  // 몸을 두른 행성 고리: 뒤쪽 반은 back, 앞쪽 반은 mark 에서
  const ring = (front) => awake(function (g, a, t) {
    for (let d = 0; d < 48; d++) {
      const ang = (d * Math.PI) / 24;
      if (Math.sin(ang) > 0 !== front) continue;
      const x = a.cx + Math.cos(ang) * 13, y = a.neck + 1 + Math.sin(ang) * 3.2 - Math.cos(ang) * 2;
      this.px(x, y, (d + Math.floor(t * 6)) % 8 === 0 ? '#ffffff' : d % 2 ? '#ffe98a' : '#c9a8ff', false);
    }
  });
  function foreStar(g, a) {
    this.pattern(['..Y..', '.YYY.', 'YYWYY', '.YYY.', '..Y..'], a.hx - 2, a.top, { Y: GOLD, W: '#ffffff' });
  }
  const star2 = form(
    [...STAR_HEAD, '..OBBBLLLBBBO..', '...OBOOOOOBO...', '....O.....O....'],
    { x: 13, y: 1, rows: ['.OOO.', 'OLLLO', 'OLLLO', '.OOBO', '..OBO', '.OBBO', 'OBBO', 'OBBO', '.OO.'] },
    { back: ring(false), mark: marks(dust(8), foreStar, ring(true)) },
  );
  const star3 = form(
    [...STAR_HEAD, '..OBBBLLLBBBO..', '..OBBBLLLBBBO..', '...OBOOOOOBO...', '....O.....O....'],
    { x: 13, y: 2, rows: ['.OOO.', 'OLLLO', 'OLLLO', '.OOBO', '..OBO', '.OBBO', 'OBBO', 'OBBO', '.OO.'] },
    {
      sparkle: '#ffffff',
      back: wings(() => ({ O: '#8fa4c8', W: '#ffffff', S: '#dbe6f7' })),
      mark: marks(dust(8), foreStar, awake(halo), orbit('#ffffff', 3, 13, 2)),
    },
  );

  /* ── 두 꼬리 (귀함): 두꼬리 → 여우불(세 갈래 꼬리 · 붉은 무늬 · 꼬리 끝 불) → 네코마타(양쪽으로 갈라진 큰 꼬리 · 금줄 · 도깨비불) ── */
  const twinTail = { x: 13, y: 2, rows: ['O.O.', 'OBOB', 'OBOB', 'OBBO', 'OBBO', 'OBBO', '.OO.'] };
  const twin1 = body(
    ['.OBBBCBBBCBBBO.', '.OBBBBBBBBBBBO.', '.OBBBBBBBBBBBO.', '.OBBBBBBBBBBBO.', '.OBBBBLLLBBBBO.', '..OBBLLLLLBBO..', '..OBBBLLLBBBO..', '...OBBBLBBBO...', '...OBBOOOBBO...', '...OOO...OOO...'],
    twinTail,
    { eye: { w: 2, h: 2, spread: 2, dy: 0 } },
  );
  const TWIN_HEAD = ['.OBBBCBBBCBBBO.', '.OBBBBBBBBBBBO.', '.OBBBBBBBBBBBO.', '.OBBBBBBBBBBBO.', 'OOBBBLLLLLBBBOO', '.OOBLLLLLLLBOO.', '..OBBLLLLLBBO..', '..OBBBLLLBBBO..'];
  const WISP = { B: '#4f9be8', W: '#e6f6ff', b: '#9fd4ff' };
  const flameAt = function (x, y, t, k) {
    const f = Math.floor(t * 7 + k) % 2;
    this.pattern(f ? ['.b.', '.B.', 'BWB', 'BWB', '.B.'] : ['..b', '.B.', 'BWB', 'BWB', '.B.'], x - 1, y - 4, WISP, false);
  };
  function foxMarks(g, a) {
    const R = '#d9482b';
    this.pattern(['R.', 'RR'], a.eyeL - 2, a.my, { R });
    this.pattern(['.R', 'RR'], a.eyeR + a.ew, a.my, { R });
    this.pattern(['R.R', '.R.'], a.hx - 1, a.top + 1, { R });
  }
  const twin2 = form(
    [...TWIN_HEAD, '...OBBBLBBBO...', '...OBBOOOBBO...', '...OOO...OOO...'],
    // 세 갈래 꼬리
    { x: 13, y: 3, rows: ['.O.O.O.', 'OLOLOLO', 'OBOBOBO', 'OBOBOBO', 'OBBBBO.', 'OBBBO..', 'OBBO...', '.OO....'] },
    {
      back: awake(function (g, a, t) {
        for (let k = 0; k < 3; k++) flameAt.call(this, a.right + 1 + k * 2, a.top - 1 - (k === 1 ? 1 : 0), t, k);
      }),
      mark: awake(foxMarks),
    },
  );
  const BIGTAIL = ['....OOO.', '...OLLLO', '..OLLLO.', '.OLLBO..', '.OBBBO..', 'OBBBO...', 'OBBBO...', 'OBBBO...', 'OBBO....', '.OO.....'];
  const twin3 = form(
    [...TWIN_HEAD, '..OBBBLLLBBBO..', '...OBBBLBBBO...', '...OBBOOOBBO...', '...OOO...OOO...'],
    { x: 13, y: 2, rows: BIGTAIL },
    {
      sparkle: '#dff3ff',
      back: awake(function (g, a, t) {
        // 왼쪽으로 갈라진 또 하나의 꼬리 (오른쪽은 몸 도트의 꼬리), 꼬리 끝마다 도깨비불
        const c = g.c, sw = Math.round(Math.sin(t * 1.6));
        mir(BIGTAIL).forEach((row, j) => this.pattern([row], a.left - 6 - Math.round(sw * (1 - j / 9)), a.top + j, { O: c.outline, B: c.body, L: c.light }, false));
        flameAt.call(this, a.left - 5 - sw, a.top - 1, t, 0);
        flameAt.call(this, a.right + 6 + sw, a.top - 1, t, 1);
      }),
      mark: marks(awake(foxMarks), awake(function (g, a) {
        // 목에 두른 금줄과 방울
        const S = '#efe2c0', s = '#b89f6a';
        for (let i = 0; i < 11; i++) this.px(a.left + 1 + i, a.neck, i % 3 === 1 ? s : S);
        for (const dx of [-3, 3]) this.pattern(['S', 'S', 's'], a.hx + dx, a.neck + 1, { S, s });
        this.pattern(['YYY', 'YKY', '.Y.'], a.hx - 1, a.neck + 1, { Y: GOLD, K: '#7a5a12' });
      }), orbit('#9fd4ff', 3, 14, -1.3)),
    },
  );

  /* ══ 새 품종 넷 (2026-11) ══ */

  /* ── 새싹: 머리에 떡잎 → 꽃봉오리(잎 꼬리 끝의 분홍 봉오리 · 양옆 땅에서 몸 뒤로 타고 오르는 덩굴 · 발치의 새싹과 작은 꽃) → 숲지기(가지 뿔 · 꽃 · 나비 · 꽃잎) ── */
  const LEAF = { G: '#6fcf5a', g: '#3f9a3a', P: '#ff8fb5', p: '#e0608a', Y: GOLD, K: '#7a5a32', O: '#2f5a2a' };
  const SPR_HEAD = ['.OBBBBBBBBBBBO.', '.OBBBBBBBBBBBO.', 'OBBBBBBBBBBBBBO', 'OBBBBBBBBBBBBBO', 'OBBBBBBBBBBBBBO', 'OBBBBMMMMMBBBBO', '.OBBBMMMMMBBBO.'];
  const SPR_FEET = ['..OBBOOOOOBBO..', '..OOO.....OOO..'];
  function sproutLeaf(g, a, t) {
    const s = per(t, 3, 0.4) ? 1 : 0;
    this.pattern(['GG...GG', '.GGgGG.', '...g...'], a.hx - 3 + s, a.top - 2, LEAF);
  }
  const sprout1 = form([...SPR_HEAD, '.OBBBBMMMBBBBO.', ...SPR_FEET], { x: 13, y: 5, rows: ['..OO', '.OLO', 'OLLO', 'OLO.', 'OO..'] }, { mark: sproutLeaf });
  const PETAL = ['..OO.', '.OGGO', 'OGgGO', 'OGgGO', 'OGgGO', '.OGO.'];
  // 꽃봉오리: 잎 꼬리 끝에 봉오리가 맺히고, 양옆 땅에서 덩굴이 몸 뒤로 타고 오르며, 발치에 새싹과 작은 꽃이 돋는다. 몸은 1단계 그대로 (코스튬이 맞게, 2026-12-22)
  const sprout2 = form(
    [...SPR_HEAD, '.OBBBBMMMBBBBO.', '.OBBBBMMMBBBBO.', ...SPR_FEET],
    { x: 13, y: 3, rows: ['...OO', '..OLO', '.OLLO', 'OLBLO', 'OLLO.', 'OBO..', 'OO...'] },
    {
      back: awake(function (g, a, t) {
        const s = per(t, 3, 1.5) ? 0 : 1;
        for (const d of [-1, 1]) {
          const x0 = d < 0 ? a.left - 6 : a.right + 6; // 꼬리 · 봉오리와 엉키지 않게 한 발 떨어져서
          for (let j = 0; j < 12; j++) {
            const y = a.ground - j, x = x0 + d * Math.round(Math.sin(j * 0.8) * 1.5) + (j > 8 ? d * s : 0);
            this.px(x, y, LEAF.g, false);
            if (j % 4 === 2) this.pattern(d < 0 ? ['GG.', '.GG'] : ['.GG', 'GG.'], x + (d < 0 ? -3 : 1), y - 1, LEAF, false);
          }
        }
      }),
      mark: marks(sproutLeaf, awake(function (g, a, t) {
        // 꼬리 끝의 봉오리 (가끔 살짝 벌어진다)
        this.pattern(per(t, 4, 1) ? ['P.P', 'PYP', '.p.'] : ['.P.', 'PPP', '.p.'], a.right + 3, a.top + 1, LEAF, false);
        // 발치의 새싹. 둘은 가끔 작은 꽃이 핀다
        for (const [dx, f] of [[-9, 0], [-7, 1], [8, 1], [10, 0]]) {
          this.px(a.cx + dx, a.ground, LEAF.g, false);
          this.px(a.cx + dx, a.ground - 1, f && per(t + dx, 5, 2.5) ? LEAF.P : LEAF.G, false);
        }
      })),
    },
  );
  const BRANCH = ['....G..GG', '.GG.GK.G.', '.GPG.K.K.', '..GK.KK..', '...KKK...', '....K....', '....K....'];
  const sprout3 = form(
    [...SPR_HEAD, 'OBBBBBMMMBBBBBO', 'OBBSBBMMMBBSBBO', '.OBBBBMMMBBBBO.', ...SPR_FEET],
    { x: 13, y: 3, rows: ['.OO..', 'OLLO.', 'OLO..', '.OBO.', '..OBO', '..OBO', '.OBO.', 'OBO..', 'OO...'] },
    {
      sparkle: '#eaffd8',
      back: awake(function (g, a) {
        // 머리에서 뻗은 나뭇가지 뿔, 등 뒤 큰 잎
        this.pattern(BRANCH, a.hx + 1, a.top - 7, LEAF, false);
        this.pattern(mir(BRANCH), a.hx - 9, a.top - 7, LEAF, false);
        this.pattern(PETAL, a.right, a.top + 2, LEAF, false);
        this.pattern(mir(PETAL), a.left - 4, a.top + 2, LEAF, false);
      }),
      mark: marks(awake(function (g, a, t) {
        // 이마의 화관, 흩날리는 꽃잎
        this.pattern(['P.G.Y.G.P', '.G.P.P.G.'], a.hx - 4, a.top + 1, LEAF);
        for (let i = 0; i < 11; i++) this.px(a.left + 1 + i, a.neck, i % 3 === 1 ? LEAF.P : LEAF.G);
        for (let k = 0; k < 6; k++) {
          const p = (t * 0.25 + k / 6) % 1;
          this.px(a.cx - 15 + k * 6 + Math.round(Math.sin(t * 1.5 + k * 2) * 2), a.top - 8 + p * 30, k % 2 ? LEAF.P : '#ffd0e0', false);
        }
      }), orbit('#ff8fb5', 2, 14, 0.9)),
    },
  );

  /* ── 물방울: 이마 물방울 · 물고기 꼬리 → 파도(볼 지느러미 · 물보라) → 해룡(큰 지느러미 · 산호 뿔 · 수염 · 물 고리) ── */
  const SEA = { B: '#4aa8e8', b: '#9fd8ff', W: '#ffffff', O: '#2b6fa8', R: '#ff8fa3', r: '#e0607a' };
  const TIDE_HEAD = ['.OBBBBBBBBBBBO.', '.OBBBBBBBBBBBO.', '.OBBBBBBBBBBBO.', '.OBBBBBBBBBBBO.', '..OBBBBBBBBBO..', '..OBBMMMMMBBO..', '...OBMMMMMBO...'];
  const TIDE_FEET = ['...OBOOOOOBO...', '...OO.....OO...'];
  function tideFace(g, a) {
    this.pattern(['.B.', 'BbB', 'BBB', '.B.'], a.hx - 1, a.top, SEA);
    for (const [x, d] of [[a.left + 1, 1], [a.right - 1, -1]]) {
      this.px(x, a.my, SEA.B);
      this.px(x + d, a.my, SEA.B);
      this.px(x, a.my + 2, SEA.B);
    }
  }
  function tideWave(g, a, t) {
    const f = Math.floor(t * 4) % 3;
    const row = (s) => (s.repeat(8)).slice(f, f + 20);
    this.pattern([row('.b.'), row('bBb'), row('BBB')], a.cx - 10, a.ground - 2, SEA, false);
  }
  function tideBubbles(g, a, t) {
    for (let k = 0; k < 4; k++) {
      const p = (t * 0.35 + k * 0.27) % 1;
      const x = a.cx + (k % 2 ? 11 : -12) + (k > 1 ? 3 : 0) + Math.round(Math.sin(t * 2 + k) * 1.5), y = a.ground - 4 - p * 26;
      this.pattern(k % 2 ? ['.B.', 'B.B', '.B.'] : ['B'], x, y, SEA, false);
    }
  }
  const tide1 = form([...TIDE_HEAD, '...OBMMMMMBO...', ...TIDE_FEET], { x: 13, y: 4, rows: ['O...O', 'OLOLO', 'OLLLO', '.OLO.', '.OBO.', 'OBO..', 'OO...'] }, { mark: tideFace });
  const FIN = ['...OO', '..ObO', '.ObBO', 'ObBBO', '.ObBO', 'ObBBO', '.ObBO', '..OOO'];
  const tide2 = form(
    [...TIDE_HEAD, '..OBBMMMMMBBO..', '...OBMMMMMBO...', ...TIDE_FEET],
    { x: 13, y: 2, rows: ['OO...OO', 'OLO.OLO', 'OLLOLLO', '.OLLLO.', '..OLO..', '..OBO..', '.OBO...', 'OBO....', 'OO.....'] },
    {
      back: awake(function (g, a) {
        this.pattern(FIN, a.left - 4, a.top + 1, SEA, false);
        this.pattern(mir(FIN), a.right, a.top + 1, SEA, false);
      }),
      mark: marks(tideFace, awake(tideBubbles), awake(tideWave)),
    },
  );
  const FRILL = ['.....OO', '...OObO', '..ObBBO', '.ObBbBO', 'ObBBBBO', '.ObBbBO', 'ObBBBBO', '.ObBbBO', '..ObBBO', '...OOOO'];
  const tide3 = form(
    [...TIDE_HEAD, '..OBBMMMMMBBO..', '..OBSMMMMMSBO..', '...OBMMMMMBO...', ...TIDE_FEET],
    { x: 13, y: 0, rows: ['OO...OO', 'OLO.OLO', 'OLLOLLO', '.OLLLO.', '..OLO..', '..OBO..', '..OBO..', '.OBO...', '.OBO...', 'OBO....', 'OO.....'] },
    {
      sparkle: '#dff6ff',
      back: awake(function (g, a, t) {
        // 머리 뒤로 도는 물 고리, 큰 지느러미, 산호 뿔
        for (let d = 0; d < 60; d++) {
          const ang = (d * Math.PI) / 30;
          if (Math.sin(ang) > 0.55) continue;
          const c = (d + Math.floor(t * 10)) % 6 === 0 ? SEA.W : d % 2 ? SEA.B : SEA.b;
          this.px(a.hx + Math.cos(ang) * 15, a.top + 5 + Math.sin(ang) * 13, c, false);
        }
        this.pattern(FRILL, a.left - 6, a.top, SEA, false);
        this.pattern(mir(FRILL), a.right, a.top, SEA, false);
        this.pattern(['R.R..', 'R.Rr.', '.RR..', '.Rr..', '.R...'], a.hx - 7, a.top - 5, SEA, false);
        this.pattern(mir(['R.R..', 'R.Rr.', '.RR..', '.Rr..', '.R...']), a.hx + 3, a.top - 5, SEA, false);
      }),
      mark: marks(tideFace, awake(function (g, a, t) {
        // 물결치는 긴 수염
        for (let j = 0; j < 8; j++) {
          const w = Math.round(Math.sin(t * 2 + j * 0.7) * 1.2);
          this.px(a.left - 1 - Math.floor(j / 3) + w, a.my + 1 + j, SEA.b, false);
          this.px(a.right + 1 + Math.floor(j / 3) + w, a.my + 1 + j, SEA.b, false);
        }
      }), awake(tideWave), orbit('#9fd8ff', 3, 14, 1.2)),
    },
  );

  /* ── 톱니: 안테나 · 볼트 → 태엽(등의 태엽 열쇠 · 가슴 불빛) → 강철(바이저 · 추진기 · 가슴 코어 · 도는 톱니) ── */
  const MET = { K: '#4d5661', k: '#9aa5b3', Y: GOLD, y: '#d9a21f', C: '#5fe3ff', R: '#ff5a5a', W: '#ffffff', O: '#2c333c' };
  const GEAR_HEAD = ['.OBBBBBBBBBBBO.', '.OBBBBBBBBBBBO.', '.OBBBBBBBBBBBO.', '.OBBBBBBBBBBBO.', '.OBBBBBBBBBBBO.', '.OBBBBBBBBBBBO.', '..OOOOOOOOOOO..'];
  const GEAR_FEET = ['.OBBOOBBBOOBBO.', '..OO..OOO..OO..'];
  function gearBolts(g, a) {
    this.pattern(['kkk', 'kKk', 'kkk'], a.hx - 1, a.top + 1, MET);
    this.px(a.left + 2, a.my + 1, MET.k);
    this.px(a.right - 2, a.my + 1, MET.k);
  }
  function antenna(g, a, t) {
    this.rect(a.hx, a.top - 3, 1, 3, MET.K);
    this.pattern(['.R.', 'RRR', '.R.'], a.hx - 1, a.top - 6, { R: per(t, 1.6, 0.8) ? MET.R : '#8a2f2f' }, false);
  }
  const gear1 = form([...GEAR_HEAD, '.OBBSMMMMMSBBO.', ...GEAR_FEET], { x: 13, y: 5, rows: ['.OOO', '.OLO', '.OOO', 'OBO.', 'OBO.', 'OO..'] }, { mark: marks(gearBolts, awake(antenna)) });
  const gear2 = form(
    [...GEAR_HEAD, '.OBBSMMMMMSBBO.', '.OBBSMMMMMSBBO.', ...GEAR_FEET],
    { x: 13, y: 5, rows: ['.OOO', '.OLO', '.OOO', 'OBO.', 'OBO.', 'OBO.', 'OO..'] },
    {
      // 등에 꽂힌 태엽 열쇠가 돈다
      back: awake(function (g, a, t) {
        const flat = per(t, 1.2, 0.3) || per(t + 0.6, 1.2, 0.3);
        this.pattern(
          flat ? ['....O....', '...OYO...', '...OYO...', '...OYO...', '...OYO...', '....Y....', '....Y....', '....Y....'] : ['.OOO.OOO.', 'OYYYOYYYO', 'OY.YOY.YO', 'OYYYOYYYO', '.OOOYOOO.', '....Y....', '....Y....', '....Y....'],
          a.hx - 4, a.top - 8, MET, false,
        );
      }),
      mark: marks(gearBolts, awake(function (g, a, t) {
        // 가슴의 불빛, 옆으로 새는 김
        this.pattern(['KKKKK', 'KCRYK', 'KKKKK'], a.hx - 2, a.neck + 1, { ...MET, C: per(t, 1, 0.5) ? MET.C : '#2a6f80' });
        const p = (t * 0.6) % 1;
        if (p < 0.6) this.pattern(['.W', 'WW'], a.left - 3 - Math.round(p * 4), a.neck - 1 - Math.round(p * 5), { W: 'rgba(255,255,255,0.8)' }, false);
      })),
    },
  );
  const POD = ['.OOO.', 'OkkkO', 'OkKkO', 'OkKkO', 'OKKKO', '.OOO.'];
  const gear3 = form(
    [...GEAR_HEAD, 'OOBBSMMMMMSBBOO', 'OBBBSMMMMMSBBBO', 'OBBBSMMMMMSBBBO', ...GEAR_FEET],
    { x: 13, y: 7, rows: ['.OOO', '.OLO', '.OOO', 'OBO.', 'OO..'] },
    {
      sparkle: '#e8f6ff',
      back: awake(function (g, a, t) {
        // 어깨의 추진기와 불꽃, 쌍 안테나
        const f = Math.floor(t * 10) % 2;
        for (const x of [a.left - 5, a.right + 1]) {
          this.pattern(POD, x, a.neck - 4, MET, false);
          this.pattern(f ? ['.YYY.', '.RYR.', '..R..'] : ['.YYY.', '.RYR.', '.R.R.', '..R..'], x, a.neck + 2, FIRE, false);
        }
        for (const d of [-1, 1]) {
          for (let j = 0; j < 5; j++) this.px(a.hx + d * (5 + (j > 2 ? 1 : 0)), a.top - j, MET.K, false);
          this.pattern(['C', 'C'], a.hx + d * 6, a.top - 6, { C: per(t + (d > 0 ? 0.4 : 0), 0.8, 0.4) ? MET.C : MET.W }, false);
        }
      }),
      mark: marks(gearBolts, awake(function (g, a, t) {
        // 눈 위를 훑는 바이저, 뛰는 가슴 코어, 둘레를 도는 톱니
        const x0 = a.eyeL - 1, w = a.eyeR + a.ew + 1 - x0;
        this.rect(x0, a.ey - 2, w, 1, MET.C);
        this.px(x0 + (Math.floor(t * 8) % w), a.ey - 2, MET.W);
        const big = per(t, 1, 0.5);
        this.pattern(big ? ['.CCC.', 'CCWCC', 'CWWWC', 'CCWCC', '.CCC.'] : ['.....', '.CCC.', '.CWC.', '.CCC.', '.....'], a.hx - 2, a.neck + 1, MET);
        for (let k = 0; k < 2; k++) {
          const ang = t * 1.2 + k * Math.PI, turn = Math.floor(t * 4) % 2;
          this.pattern(turn ? ['.k.k.', 'kkkkk', '.kKk.', 'kkkkk', '.k.k.'] : ['k.k.k', '.kkk.', 'kkKkk', '.kkk.', 'k.k.k'], a.cx + Math.cos(ang) * 15 - 2, a.cy - 6 + Math.sin(ang) * 6, MET, false);
        }
      })),
    },
  );

  /* ── 아기용 (귀함): 작은 뿔 → 날개(박쥐 날개 · 콧김) → 화룡(큰 날개 · 긴 뿔 · 불 뿜기) ── */
  const DRG = { H: GOLD, h: '#d9a21f', M: '#a56ae8', m: '#6f3fb8', O: '#3a2458', R: '#ff5a5a', W: '#ffffff' };
  const DRG_HEAD = ['.OBBBBBBBBBBBO.', '.OBBBBBBBBBBBO.', '.OBBBBBBBBBBBO.', '.OBBBBBBBBBBBO.', '.OBBBBBBBBBBBO.', '..OBBMMMMMBBO..', '..OBMMMMMMMBO..'];
  const DRG_FEET = ['..OBBOOOOOBBO..', '..OOO.....OOO..'];
  const horns = (rows) => function (g, a) {
    this.pattern(rows, a.hx + 3, a.top - rows.length + 2, DRG, false);
    this.pattern(mir(rows), a.hx - 2 - rows[0].length, a.top - rows.length + 2, DRG, false);
  };
  function snort(g, a, t) {
    const p = (t * 0.5) % 1;
    if (p > 0.5) return;
    for (const d of [-1, 1]) this.pattern(['WW', 'WW'], a.hx + d * (3 + Math.round(p * 6)) - (d < 0 ? 1 : 0), a.my + 1 - Math.round(p * 6), { W: 'rgba(255,255,255,0.75)' }, false);
  }
  const dragon1 = form([...DRG_HEAD, '..OBBMMMMMBBO..', ...DRG_FEET], { x: 13, y: 4, rows: ['..O..', '.OLO.', 'OLLLO', '.OBO.', '.OBO.', 'OBO..', 'OO...'] }, { mark: horns(['H', 'H', 'h']) });
  const SWING = ['OOOO....', 'OMMMOO..', 'OMmMMMO.', 'OMOMmMMO', 'OO.OMOMO', '....O.O.'];
  const dragon2 = form(
    [...DRG_HEAD, '..OBMMMMMMMBO..', '..OBBMMMMMBBO..', ...DRG_FEET],
    { x: 13, y: 3, rows: ['..O..', '.OLO.', 'OLLLO', 'OLLLO', '.OBO.', '.OBO.', 'OBO..', 'OO...'] },
    {
      back: awake(function (g, a, t) {
        const up = per(t, 1.2, 0.6) ? 0 : 1;
        this.pattern(SWING, a.right - 1, a.neck - 7 + up, DRG, false);
        this.pattern(mir(SWING), a.left - 6, a.neck - 7 + up, DRG, false);
      }),
      mark: marks(horns(['.H', 'HH', 'Hh', 'h.']), awake(snort)),
    },
  );
  const BWING_UP = ['.......OOO.', '.....OOMMMO', '...OOMMmMMO', '.OOMMMmMMMO', 'OMMMmMMOMMO', 'OMmMMMO.OMO', 'OMMMOO..OMO', 'OMOO.....O.', 'OO.........'];
  const BWING_DN = ['OOOO.......', 'OMMMOOO....', 'OMmMMMMOO..', 'OMMmMMMMMO.', '.OMMmMMOMMO', '.OMMMMO.OMO', '..OMMO..OMO', '..OMO....O.', '...O.......'];
  const dragon3 = form(
    [...DRG_HEAD, '.OOBMMMMMMMBOO.', '.OBBSMMMMMSBBO.', '..OBBMMMMMBBO..', ...DRG_FEET],
    { x: 13, y: 1, rows: ['...O..', '..OLO.', '.OLLLO', '..OLO.', '..OBO.', '.OBSO.', '.OBO..', 'OBSO..', 'OBO...', 'OO....'] },
    {
      sparkle: '#ffe9ff',
      back: awake(function (g, a, t) {
        const W = per(t, 1.4, 0.7) ? BWING_UP : BWING_DN;
        this.pattern(W, a.right - 1, a.neck - 11, DRG, false);
        this.pattern(mir(W), a.left - 9, a.neck - 11, DRG, false);
      }),
      mark: marks(horns(['..H', '.HH', 'HH.', 'Hh.', 'h..']), awake(function (g, a, t) {
        this.pattern(['.R.', 'RWR', '.R.'], a.hx - 1, a.top + 1, DRG);
        // 몇 초마다 불을 뿜는다
        const p = (t % 5) / 1.2;
        if (p < 1) {
          const len = Math.round(Math.sin(p * Math.PI) * 11);
          for (let i = 1; i <= len; i++) {
            const h = Math.min(3, 1 + Math.floor(i / 3)), fl = (Math.floor(t * 12) + i) % 2;
            for (let j = -h + fl; j <= h - fl; j++) this.px(a.left - 1 - i, a.my + 1 + j, Math.abs(j) < h - 1 ? (i < 4 ? FIRE.W : FIRE.Y) : FIRE.R, false);
          }
        } else snort.call(this, g, a, t);
      }), orbit('#ffb35a', 3, 14, 1.5)),
    },
  );

  /* ── 종달새: 이마의 작은 해 · 깃털 꼬리 → 아침해(세 깃 부채 꼬리 · 등 뒤로 떠오르며 빛살을 뻗는 해) → 햇살(해 후광 · 날개 · 빛가루) ── */
  const SUN = { Y: GOLD, y: '#fff3a8', R: '#ffa64d', O: '#c7742a' };
  const LARK_HEAD = ['.OBBBBBBBBBBBO.', '.OBBBBBBBBBBBO.', 'OBBBBBBBBBBBBBO', 'OBBBBBBBBBBBBBO', '.OBBBBBBBBBBBO.', '.OBBBBMMMBBBBO.'];
  const LARK_FEET = ['..OBBBBBBBBBO..', '...OBOOOOOBO...', '...OOO...OOO...'];
  const LARK_E = { eye: { w: 2, h: 2, spread: 3, dy: 0 } };
  function larkSun(g, a, t) {
    this.pattern(['.Y.', 'YyY', '.Y.'], a.hx - 1, a.top, SUN);
    // 머리 위 깃 한 올 (가끔 까딱)
    this.pattern(per(t, 2.6, 0.4) ? ['.L', 'L.'] : ['L.', 'L.'], a.hx, a.top - 2, { L: g.c.light });
  }
  function larkCrest(g, a, t) {
    // 깃 장식 세 올 (바람에 흔들린다)
    const s = per(t, 2, 1) ? 0 : 1;
    this.pattern(['R.y.R', '.RyR.', '..R..'], a.hx - 2 + s, a.top - 5, SUN);
  }
  const lark1 = form([...LARK_HEAD, '..OBBBMMMBBBO..', ...LARK_FEET], { x: 13, y: 4, rows: ['..OO.', '.OLLO', 'OLBLO', 'OLLO.', 'OBO..', 'OO...'] }, { ...LARK_E, mark: larkSun });
  // 아침해: 꼬리가 세 깃의 부채 꼬리가 되고, 등 뒤 아침해가 빛살을 뻗는다. 몸은 1단계 그대로 (코스튬이 맞게, 2026-12-22)
  const lark2 = form(
    [...LARK_HEAD, '.OBBBBMMMBBBBO.', '..OBBBMMMBBBO..', ...LARK_FEET],
    { x: 13, y: 2, rows: ['O.O.O', 'OLOLO', 'OLLLO', 'OLBLO', '.OLO.', '.OBO.', 'OBO..', 'OO...'] },
    {
      ...LARK_E,
      back: awake(function (g, a, t) {
        // 등 뒤에서 떠오르는 아침해 (천천히 오르락내리락) 와 길어졌다 짧아지는 빛살
        const cx = a.hx, cy = a.top - 5 + (per(t, 4, 2) ? 0 : 1);
        this.pattern(['...YYYY...', '.YYyyyyYY.', 'YYyyyyyyYY', 'YYyyyyyyYY'], cx - 4, cy - 2, SUN, false);
        const len = 2 + Math.round((Math.sin(t * 1.5) + 1) * 1.5);
        for (let k = 0; k <= 6; k++) {
          const ang = Math.PI + (k * Math.PI) / 6;
          for (let r = 7; r < 7 + len; r++) this.px(cx + Math.cos(ang) * r, cy + Math.sin(ang) * r * 0.8, r % 2 ? SUN.Y : SUN.R, false);
        }
      }),
      mark: marks(larkSun, awake(larkCrest)),
    },
  );
  const lark3 = form(
    [...LARK_HEAD, 'OBBBBBMMMBBBBBO', 'OBBSBBMMMBBSBBO', '.OBBBBMMMBBBBO.', ...LARK_FEET],
    { x: 13, y: 2, rows: ['....OO', '...OLO', '..OLLO', '.OLBLO', 'OLBLO.', 'OLLO..', 'OBO...', 'OO....'] },
    {
      ...LARK_E,
      sparkle: '#fff7d6',
      back: marks(
        awake(function (g, a, t) {
          // 머리 뒤 해 후광: 둥근 테와 천천히 도는 빛살
          headRing.call(this, g, a, t, { n: 16, rx: 10, ry: 9, color: (k) => (k % 2 ? SUN.Y : SUN.y) });
          for (let k = 0; k < 8; k++) {
            const ang = t * 0.5 + (k * Math.PI * 2) / 8;
            for (let r = 12; r <= 14; r++) this.px(a.hx + Math.cos(ang) * r, a.top + 4 + Math.sin(ang) * r * 0.9, r === 14 ? SUN.y : SUN.R, false);
          }
        }),
        wings((g) => ({ O: SUN.O, W: g.c.body, S: SUN.Y })),
      ),
      mark: marks(larkSun, awake(larkCrest), awake(ruff), orbit('#ffe9a8', 3, 13, 1.2)),
    },
  );

  /* ── 모래시계: 이마의 모래시계 · 잘록한 허리 · 추 꼬리 → 흐르는 모래(커진 추 꼬리 · 추에서 발치로 줄줄 떨어져 쌓이는 모래) → 시간지기(등 뒤 시계판 · 도는 바늘 · 모래알 고리) ── */
  const SAND = { G: '#8a5a2b', g: '#f4c86a', S: '#d9a23f', W: '#fff1c2' };
  const HG_HEAD = ['.OBBBBBBBBBBBO.', 'OBBBBBBBBBBBBBO', 'OBBBBBBBBBBBBBO', 'OBBBBBBBBBBBBBO', '.OBBBBBBBBBBBO.', '..OBBBBBBBBBO..'];
  const HG_FEET = ['..OBBOOOOOBBO..', '...OO.....OO...'];
  function hourglassMark(g, a, t) {
    // 위아래가 번갈아 차는 모래
    this.pattern(per(t, 3, 1.5) ? ['GWG', '.G.', 'G.G'] : ['G.G', '.G.', 'GWG'], a.hx - 1, a.top, SAND);
  }
  function sash(g, a) {
    // 허리띠와 버클 (볼 아래, 잘록한 허리 바로 밑)
    this.rect(a.left + 2, a.neck + 1, 9, 1, SAND.G);
    this.pattern(['gSg'], a.hx - 1, a.neck + 1, SAND);
  }
  const hourglass1 = form([...HG_HEAD, '.OBBBMMMMMBBBO.', '.OBBBMMMMMBBBO.', ...HG_FEET], { x: 13, y: 5, rows: ['.OO', 'OLO', '.OO', '.O.', '.O.'] }, { mark: hourglassMark });
  // 흐르는 모래: 꼬리 끝 추가 커지고, 추에서 모래가 줄줄 떨어져 발치에 쌓이다가 3초마다 흩어진다. 몸은 1단계 그대로 (코스튬이 맞게, 2026-12-22)
  const hourglass2 = form(
    [...HG_HEAD, '.OBBBMMMMMBBBO.', '.OBBBMMMMMBBBO.', '.OBBBMMMMMBBBO.', ...HG_FEET],
    { x: 13, y: 2, rows: ['.OOO.', 'OLLLO', 'OLSLO', '.OOO.', '..O..', '..O..', '..O..', '..O..'] },
    {
      mark: marks(hourglassMark, awake(function (g, a, t) {
        const p = (t % 3) / 3, x = a.right + 3;
        // 추 옆으로 떨어지는 모래 줄기
        for (let y = a.top + 4; y < a.ground; y += 2) this.px(x, y + (Math.floor(t * 8) % 2), SAND.g, false);
        // 발치에 쌓이는 모래 더미 (3초마다 흩어진다)
        const h = Math.floor(p * 4);
        for (let j = 0; j < h; j++) {
          const w = 2 * (h - j) - 1;
          this.rect(x - (w - 1) / 2, a.ground - j, w, 1, j === h - 1 ? SAND.W : SAND.g);
        }
      })),
    },
  );
  const hourglass3 = form(
    [...HG_HEAD, '.OBBBMMMMMBBBO.', 'OBBBBMMMMMBBBBO', 'OBBSBMMMMMBSBBO', '.OBBBMMMMMBBBO.', ...HG_FEET],
    { x: 13, y: 3, rows: ['.OOO.', 'OLLLO', 'OLSLO', '.OOO.', '..O..', '..O..', '..O..'] },
    {
      sparkle: '#fff1c2',
      back: awake(function (g, a, t) {
        // 등 뒤 시계판: 둥근 테 · 눈금 · 테 안쪽을 도는 바늘
        headRing.call(this, g, a, t, { n: 20, rx: 12, ry: 11, color: (k) => (k % 5 ? SAND.G : SAND.g) });
        const ang = t * 0.8 - Math.PI / 2;
        for (let r = 7; r <= 11; r++) this.px(a.hx + Math.cos(ang) * r, a.top + 4 + Math.sin(ang) * r * 0.9, r < 11 ? SAND.S : SAND.W, false);
      }),
      mark: marks(hourglassMark, awake(sash), orbit('#f4c86a', 4, 13, 0.8)),
    },
  );

  /* ── 경단: 접힌 귀 · 동글동글 통통한 줄무늬 몸 · 발그레한 볼 · 흰 턱 → 찹쌀떡(동그란 찹쌀떡 꼬리 · 머리 뒤로 오르는 김 · 찹쌀가루 점 · 발치에 흩어진 가루) → 가가미모치(두 켤 몸 · 머리 위 잎 · 따뜻한 빛) ──
   * 2026-12-05: 처음엔 삿갓 고양이였다. 삿갓 · 초록 목걸이는 코스튬이 됐다 (kit/accessories-plus.js) */
  const DANGO_HEAD = ['.OBBBSBSBSBBBO.', '.OBBBBBSBBBBBO.', '.OBBBBBBBBBBBO.', 'OBBBBBBBBBBBBBO', 'OBBBBBBBBBBBBBO'];
  const DANGO_SIDE = ['OBSBBBMMMBBBSBO', 'OBBSBBMMMBBSBBO'];
  const DANGO_WAIST = '.OBSBBMMMBBSBO.'; // 가가미모치: 두 켤 사이 살짝 들어간 허리
  const DANGO_FEET = ['.OBBOOBBBOOBBO.', '..OO..OOO..OO..'];
  const DANGO_E = { eye: { w: 2, h: 2, spread: 3, dy: 0 } };
  // 발그레한 볼과 흰 턱 (경단 특유의 동그란 얼굴)
  function dangoFace(g, a) {
    const P = '#f4a2a4';
    for (const x of [a.eyeL - 3, a.eyeR + a.ew + 1]) this.pattern(['PP', 'PP'], x, a.my, { P });
    this.pattern(['LLL'], a.fx - 1, a.my + 2, { L: g.c.light });
  }
  const dango1 = form([...DANGO_HEAD, DANGO_SIDE[0], DANGO_SIDE[1], DANGO_SIDE[0], ...DANGO_FEET], { x: 13, y: 5, rows: ['.OO.', 'OBBO', 'OSSO', 'OBBO', 'OSSO', '.OO.'] }, { ...DANGO_E, mark: dangoFace });
  // 머리 · 어깨에 묻은 찹쌀가루. 숨 쉴 때 살짝 들썩인다
  function dangoPowder(g, a, t) {
    const b = per(t, 2.6, 1.3) ? 0 : 1;
    for (const [dx, dy] of [[-4, 1], [-1, 0], [2, 1], [5, 2], [-6, 3], [4, 4]]) this.px(a.hx + dx, a.top + dy + (dx % 2 ? b : 0), '#fffaf0');
  }
  // 찹쌀떡: 꼬리가 동그란 찹쌀떡 뭉치. 갓 쪄낸 듯 머리 뒤로 김이 오르고 발치에 찹쌀가루가 흩어져 있다. 몸은 1단계 그대로 (코스튬이 맞게, 2026-12-22)
  const dango2 = form(
    [...DANGO_HEAD, DANGO_SIDE[0], DANGO_SIDE[1], DANGO_SIDE[0], DANGO_SIDE[1], ...DANGO_FEET],
    { x: 13, y: 5, rows: ['.OOO.', 'OLLLO', 'OLLLO', 'OLLLO', '.OOO.', '.OBO.', '.OO..'] },
    {
      ...DANGO_E,
      back: awake(function (g, a, t) {
        for (let k = 0; k < 3; k++) {
          const p = (t * 0.35 + k / 3) % 1;
          this.pattern(['.W', 'W.', '.W'], a.hx - 4 + k * 4 + Math.round(Math.sin(t * 2 + k)), a.top - 3 - Math.round(p * 7), { W: `rgba(255,255,255,${(0.8 * (1 - p)).toFixed(2)})` }, false);
        }
      }),
      mark: marks(dangoFace, dangoPowder, awake(function (g, a) {
        for (const dx of [-9, -7, -3, 5, 7, 9]) this.px(a.cx + dx, a.ground, '#fffaf0', false);
      })),
    },
  );
  // 머리 위 귤잎 한 가지 (가가미모치의 꼭대기)
  function dangoLeaf(g, a) {
    this.pattern(['G.g', 'GgG', '.s.'], a.hx - 1, a.top - 3, { G: '#5fae3a', g: '#8dd05a', s: '#8a6a3a' });
  }
  const dango3 = form(
    [...DANGO_HEAD, DANGO_SIDE[0], DANGO_SIDE[1], DANGO_WAIST, DANGO_SIDE[0], DANGO_SIDE[1], ...DANGO_FEET],
    { x: 13, y: 3, rows: ['.OO.', 'OBBO', 'OSSO', 'OBBO', 'OSSO', 'OBBO', 'OSSO', '.OO.'] },
    {
      ...DANGO_E,
      sparkle: '#fff7e6',
      // 몸 둘레를 천천히 도는 따뜻한 빛
      back: awake(orbit('#ffe3a3', 6, 12, 0.35)),
      mark: marks(dangoFace, dangoPowder, awake(dangoLeaf)),
    },
  );

  Object.assign(S.STAGE, {
    cat: cheese1, cat2: cheese2, cat3: cheese3,
    puff: puffBase, puff2, puff3,
    scholar: scholarBase, scholar2, scholar3,
    weaver: weaverBase, weaver2, weaver3,
    owl: owlBase, owl2, owl3,
    dash: dashBase, dash2, dash3,
    star: starBase, star2, star3,
    twin: twin1, twin2, twin3,
    sprout: sprout1, sprout2, sprout3,
    tide: tide1, tide2, tide3,
    gear: gear1, gear2, gear3,
    dragon: dragon1, dragon2, dragon3,
    lark: lark1, lark2, lark3,
    hourglass: hourglass1, hourglass2, hourglass3,
    dango: dango1, dango2, dango3,
  });
  S.STAGES = Object.keys(S.STAGE);
})(window);
