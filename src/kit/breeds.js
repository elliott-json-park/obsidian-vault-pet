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

  /* ── 치즈: 고양이 → 공부 고양이(넓어진 머리 · 이마와 볼과 옆구리의 줄무늬 · 굵은 고리 꼬리 · 머리 옆 물음표가 느낌표로)
   *          → 현자(하얗게 센 볼 갈기 · 가슴의 흰 수염 털 · 긴 흰 눈썹 · 머리 위까지 솟은 고리 꼬리) ──
   * 2026-12-22: 전엔 목도리 · 귀 뒤 연필 → 수염 · 후광 · 줄무늬 도포였다. 앉은 몸 · 종 모양 도포로 바꿨다가 옷과 겹쳐 접었다:
   * 두 단계 다 머리 윤곽과 털 무늬가 바뀐다. 몸통 폭은 1단계 그대로라 코스튬이 맞는다 */
  const cheese1 = base;
  // 공부 고양이: 줄무늬가 생긴다. 넓어진 머리 · 이마와 볼 · 옆구리의 줄무늬 · 굵은 고리 꼬리. 머리 옆 물음표가 3초마다 느낌표가 된다.
  // 2026-12-22: 물음표 꼬리 + 노트 그래프는 "1단계에 애니메이션만 얹은 것"으로 보여서, 털 무늬와 머리 윤곽이 바뀌게 (미리보기 후보 B)
  const cheese2 = form(
    ['.OBBBSBSBSBBBO.', 'OBBBBBSSSBBBBBO', 'OBBBBBBBBBBBBBO', 'OSSBBBBBBBBBSSO', 'OBBBBBBBBBBBBBO', '.OSSBBBBBBBSSO.', '.OBBBBBBBBBBBO.', '.OSSBBBBBBBSSO.', '.OBBBBBBBBBBBO.', '.OBBOOBBOOBBOO.', '..OO..OO..OO...'],
    { x: 13, y: 2, rows: ['.OOO.', 'OLLLO', 'OSSSO', 'OBBBO', 'OSSSO', 'OBBBO', 'OSSSO', 'OBBO.', '.OO..'] },
    {
      top: awake(function (g, a, t) {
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
  // 현자: 줄무늬가 이어지고, 볼 갈기가 하얗게 세어 아래로 뾰족하게 뻗고, 가슴으로 V자 흰 수염 털이 내려온다(몸의 털이라 옷이 덮는다).
  // 끝이 하얀 굵은 고리 꼬리가 머리 위까지 솟고, 흰 눈썹이 길다. 효과는 도는 빛 하나뿐
  // 2026-12-22: 보석 · 안개 · 옷 위로 드리우던 수염은 "얹은 물건"이라 걷어 내고 몸의 털로 바꿨다
  const cheese3 = form(
    ['.OBBBSBSBSBBBO.', 'OBBBBBSSSBBBBBO', 'OSSBBBBBBBBBSSO', 'OLLBBBBBBBBBLLO', 'OLLLBBBBBBBLLLO', 'OOLLLLBBBLLLLOO', '.OSSLLLLLLLSSO.', '.OBBBLLLLLBBBO.', '.OSSBBLLLBBSSO.', '.OBBBBBLBBBBBO.', '.OBBOOBBOOBBOO.', '..OO..OO..OO...'],
    // 끝이 하얀 굵은 고리 꼬리
    { x: 13, y: -1, rows: ['.OOO.', 'OLLLO', 'OLLLO', 'OLLLO', 'OSSSO', 'OBBBO', 'OSSSO', 'OBBBO', 'OSSSO', 'OBBBO', 'OSSSO', 'OBBBO', 'OBBO.', '.OO..'] },
    {
      sparkle: '#fffbe0',
      mark: awake(function (g, a) {
        // 길게 늘어진 흰 눈썹
        const W = '#ffffff';
        this.rect(a.eyeL - 1, a.ey - 2, a.ew + 1, 1, W);
        this.px(a.eyeL - 2, a.ey - 1, W);
        this.px(a.eyeL - 2, a.ey, W);
        this.rect(a.eyeR, a.ey - 2, a.ew + 1, 1, W);
        this.px(a.eyeR + a.ew + 1, a.ey - 1, W);
        this.px(a.eyeR + a.ew + 1, a.ey, W);
      }),
      top: orbit('#9ff0ff', 3, 13, 1.1),
    },
  );

  /* ── 모찌: 모찌 → 눈뭉치(동그란 몸 · 얼음 결정 · 이마 눈송이 · 목둘레 서리, 효과는 내리는 눈) → 구름(구름 같은 털 뭉치 · 구름 꼬리, 효과는 꼬리의 작은 무지개) ── */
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
  // 이마의 눈송이 (눈뭉치 · 구름 단계)
  function snowflake(g, a) {
    this.pattern(['B.B.B', '.BBB.', 'BBBBB', '.BBB.', 'B.B.B'], a.hx - 2, a.top, { B: '#5fb4ee' });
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
      mark: marks(puffCheeks, snowflake, awake(function (g, a) {
        // 목둘레에 맺힌 서리 털 (옷이 덮는다)
        this.pattern(['I.I.I.I.I.I', 'IIIIIIIIIII'], a.left + 1, a.neck - 1, { I: '#a8dcff' });
      })),
      // 효과 하나: 내리는 눈
      top: awake(function (g, a, t) {
        for (let k = 0; k < 6; k++) {
          const x = a.cx - 14 + k * 6 + Math.round(Math.sin(t + k) * 1.5);
          const y = a.top - 8 + ((t * 5 + k * 9) % 24);
          this.px(x, y, k % 2 ? '#a8dcff' : '#ffffff', false);
        }
      }),
    },
  );
  // 구름: 눈뭉치가 녹아 구름이 된다. 얼음 결정 대신 볼 · 어깨 · 엉덩이에 몽실몽실한 털 뭉치가 솟아 몸 윤곽이 구름처럼 울퉁불퉁하고, 꼬리도 구름이 된다.
  // 이마의 눈송이 · 머리 위 털 한 줌은 그대로. 효과는 구름 꼬리에서 피어오르는 작은 무지개 하나
  // 2026-12-22: 전엔 머리 뒤 무지개 · 발을 덮는 타는 구름 · 떠다니는 조각구름이라 2단계(얼음)와 이어지지 않고 발이 가려졌다
  const PUFF = ['.OO.', 'OWWO', 'OWWO', '.OO.'];
  const puff3 = form(
    [...BALL, 'OBBLLLLLLLLLBBO', '.OBBLLLLLLLBBO.', '..OBBOOOOOBBO..', '...OO.....OO...'],
    { x: 13, y: 7, rows: ['.OO.OO.', 'OLLOLLO', 'OLLLLLO', '.OLLLO.', '..OOO..'] },
    {
      ...PUFF_E,
      sparkle: '#ffffff',
      back: awake(function (g, a) {
        const m = { O: g.c.outline, W: g.c.light };
        for (const [x, y] of [[a.left - 3, a.top + 2], [a.left - 3, a.neck - 1], [a.left - 2, a.ground - 4], [a.right, a.top + 2], [a.right + 1, a.ground - 4]]) this.pattern(PUFF, x, y, m, false);
      }),
      // 꼬리 위의 작은 무지개는 꼬리에 붙어 흔들려서 top 이 아니라 mark 에 그린다: 우다다가 잰 폭에 들어가 캔버스 끝에서 잘리지 않게
      mark: marks(puffCheeks, puffTuft, snowflake, awake(function (g) {
        if (!g.tailAt) return;
        const c = g.tailAt(3, 0);
        ['#ff6b6b', '#ffd43b', '#74c0fc'].forEach((col, k) => {
          const r = 5 - k;
          for (let d = 0; d <= 12; d++) {
            const ang = Math.PI + (d * Math.PI) / 12;
            this.px(c.x + 3 + Math.cos(ang) * r, c.y + Math.sin(ang) * r, col, false);
          }
        });
      })),
    },
  );

  /* ── 책벌레: 책벌레 → 먹물(볼의 책장 갈기 · 가슴의 글줄 무늬 · 두루마리 꼬리)
   *            → 박사(어깨까지 내려온 책장 갈기 · 종이가 풀려 내려온 큰 두루마리 꼬리 · 머리 뒤를 도는 글자 셋) ──
   * 2026-12-22: 전엔 두루마리를 메고 붓 꼬리 → 콧수염 · 나비넥타이 · 떠 있는 책이었다. 몸 윤곽이 그대로라 코스튬처럼 보여서, 거미줄 · 올빼미처럼 몸 자체가 바뀌게.
   * 두 단계 다 볼 윤곽과 털 무늬가 바뀐다. 몸통 폭은 1단계 그대로라 코스튬이 맞는다 */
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
  // 먹물: 볼에 책장처럼 겹친 갈기(밝은 장 · 어두운 장), 가슴에 글줄 무늬, 꼬리는 끝에서 본 두루마리. 볼에 먹 얼룩 하나
  // 2026-12-22: 붓 꼬리 + 먹 획은 "1단계에 애니메이션만 얹은 것"으로 보여서, 볼 윤곽과 털 무늬가 바뀌게 (미리보기 후보 A)
  const scholar2 = form(
    ['.OBBBBBBBBBBBO.', '.OBBBBBBBBBBBO.', 'OLBBBBBBBBBBBLO', 'OSLBBBBBBBBBLSO', 'OLOBBBBBBBBBOLO', '.OOBMMMMMMMBOO.', '..OBMSMSMSMBO..', '..OBMMMMMMMBO..', '..OBBSMSMSBBO..', '..OBBOOOOOBBO..', '.OOOO.....OOOO.'],
    // 두루마리 꼬리
    { x: 13, y: 3, rows: ['.OOOO.', 'OLLLLO', 'OLSSLO', 'OLSLLO', 'OLLLLO', '.OOOO.', '.OBO..', 'OBO...', 'OO....'] },
    { ...SCH_E, mark: marks(glasses, awake(function (g, a) { this.pattern(['K.', 'KK'], a.left + 1, a.my, { K: INK }); })) },
  );
  // 박사: 볼 갈기가 책장 더미처럼 겹겹이(밝은 장 · 어두운 장) 어깨까지 내려오고 가장자리가 삐죽삐죽하다. 가슴 글줄 무늬가 늘고,
  // 꼬리는 종이가 풀려 내려온 큰 두루마리. 효과는 머리 뒤를 도는 글자 셋뿐
  // 2026-12-22: 깃펜 꼬리 · 날아오르는 종이는 "얹은 물건"이라 걷어 내고 먹물 단계의 갈기 · 두루마리를 키웠다
  const GLYPHS = [['XXX', 'X.X', 'XXX', 'X.X', 'X.X'], ['XX.', 'X.X', 'XX.', 'X.X', 'XX.'], ['.XX', 'X..', 'X..', 'X..', '.XX']];
  const scholar3 = form(
    ['.OBBBBBBBBBBBO.', 'OLOBBBBBBBBBOLO', '.OLSBBBBBBBSLO.', 'OLSLBBBBBBBLSLO', '.OLSBBBBBBBSLO.', 'OLSLMMMMMMMLSLO', '.OLSMSMSMSMSLO.', '..OLMMMMMMMLO..', '..OBMSMSMSMBO..', '..OBBMMMMMBBO..', '..OBBOOOOOBBO..', '.OOOO.....OOOO.'],
    // 풀린 두루마리 꼬리: 큰 두루마리에서 글줄이 적힌 종이가 내려온다
    { x: 13, y: 0, rows: ['.OOOOO.', 'OLLLLLO', 'OLSSSLO', 'OLSLSLO', 'OLSSSLO', 'OLLLLLO', '.OOOOO.', '.OLLO..', '.OLSO..', '.OLLO..', '.OLSO..', 'OLLO...', 'OOO....'] },
    {
      ...SCH_E,
      sparkle: '#eef2ff',
      back: awake(function (g, a, t) {
        // 머리 뒤를 도는 글자 셋 (뒤로 돌 때 옅어진다)
        for (let k = 0; k < 3; k++) {
          const ang = t * 0.9 + (k * Math.PI * 2) / 3;
          this.pattern(GLYPHS[k], a.hx + Math.cos(ang) * 16 - 1, a.top + 1 + Math.sin(ang) * 6, { X: Math.sin(ang) > 0 ? '#6f8bff' : '#b9c6ff' }, false);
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
      mark: marks(moon, awake(owlFace)),
    },
  );

  /* ── 달리기: 바람 → 번개(이마의 번개 털 무늬 · 볼의 뾰족 털 · 번개 꼬리) → 불꽃(톱니 갈기 · 두 갈래 번개 꼬리 · 꼬리 끝의 불) ── */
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
  // 번개: 이마의 번개 무늬는 털 무늬(L)라 모자가 덮는다. 볼 옆으로 삐친 털, 번개 모양으로 꺾인 꼬리. 효과는 바람 줄 하나뿐
  // 2026-12-22: 이마 무늬를 mark 로 찍어 모자 위에 떠 보였고, 몸 둘레로 튀는 전기가 옷 위에 찍혀서 걷어 냈다
  const DASH_HEAD = ['.OBBBBBLLBBBBO.', '.OBBBBLLBBBBBO.', '.OBBBBBLBBBBBO.', '.OBBBBBBBBBBBO.'];
  const dash2 = form(
    [...DASH_HEAD, 'OOBBBBBBBBBBBOO', '.OBBBBBBBBBBBO.', 'OOBBBBBBBBBBBOO', '..OBBBLLLBBBO..', '..OBBOOOOOBBO..', '..OBO.....OBO..', '..OO......OO...'],
    // 번개 모양으로 꺾인 꼬리
    { x: 13, y: 2, rows: ['....OO', '...OLO', '..OLO.', '.OLOOO', 'OLLLLO', 'OOOLO.', '..OBO.', '.OBO..', 'OBO...', 'OO....'] },
    { mark: bolt, top: speedLines },
  );
  // 불꽃: 번개 꼬리가 길어져 끝이 두 갈래로 갈라지고, 머리 양옆으로 톱니 같은 갈기(몸 뒤에 털색으로)가 자란다. 가슴의 밝은 털이 넓어지고 다리가 길다.
  // 효과는 꼬리 끝의 불 하나뿐: 꼬리가 흔들리는 대로 따라간다 (g.tailTip)
  // 2026-12-22: 전엔 2단계 몸에 불 갈기 · 불 꼬리 · 발끝 불 · 불티를 얹은 모습이었고, 불 꼬리는 제자리에 붙은 그림이라 꼬리와 따로 놀았다
  const FIRE = { R: '#ff5a1f', Y: '#ffc23a', W: '#fff3c4' };
  const DASH_MANE = ['..OO', '.OLB', 'OLBB', 'OOOB', '.OLB', 'OLBB', 'OOOO'];
  const dash3 = form(
    [...DASH_HEAD, '.OBBBBBBBBBBBO.', '.OBBBBBBBBBBBO.', '.OBBBBBBBBBBBO.', '..OBBLLLLLBBO..', '..OBBOOOOOBBO..', '..OBO.....OBO..', '..OBO.....OBO..', '..OO......OO...'],
    // 두 갈래 번개 꼬리: 엉덩이에서 옆으로 뻗어 갈기 바깥에서 솟고, 굵게 한 번 꺾여 끝이 갈라진다
    { x: 13, y: -3, rows: ['........OO.OO', '.......OLOOLO', '......OLLLLO.', '.....OLLLO...', '....OLLOOOOO.', '...OLLLLLLLO.', '...OOOOOLLO..', '......OLLO...', '......OBBO...', '......OBBO...', '.....OBBO....', '.....OBBO....', 'OOOOOBBO.....', 'OBBBBBO......', 'OOOOOO.......'] },
    {
      back: awake(function (g, a) {
        const m = { O: g.c.outline, B: g.c.body, L: g.c.light };
        this.pattern(DASH_MANE, a.left - 3, a.top + 1, m, false);
        this.pattern(mir(DASH_MANE), a.right, a.top + 1, m, false);
      }),
      mark: bolt,
      top: awake(function (g, a, t) {
        // 꼬리 끝의 불 (꼬리가 안 보이는 모션에선 없다)
        const tip = g.tailTip;
        if (!tip) return;
        const T = Math.floor(t * 8) % 2 ? ['..R...', '.RYR.R', 'RYWYRY', '.RYYYR'] : ['...R..', 'R.RYR.', 'YRYWYR', 'RYYYR.'];
        this.pattern(T, tip.x + 7, tip.y - 4, FIRE, false);
      }),
    },
  );

  /* ── 별밤 (귀함): 날씬한 허리 · 긴 다리 · 별 모양 끝의 가는 꼬리 · 이마 별 · 별가루
   *        → 은하(꼬리 끝이 소용돌이 은하로 말린다 · 가슴의 별 모양 흰 털 · 한 마디 긴 다리, 효과는 소용돌이 가운데의 반짝임)
   *        → 천사(소용돌이가 한 바퀴 반으로 커져 귀 위로 솟고 · 등에서 은하빛 날개가 돋고 · 가슴 별 털이 넓어진다) ──
   * 1단계도 물방울(둥근 배 · 물고기 꼬리)과 한눈에 다르게 (2026-12-19). 꼬리는 엉덩이 위쪽에서 나와 별 끝이 귀 옆까지 올라간다
   * 2026-12-22: 2단계는 몸을 두른 행성 고리(앞쪽 반이 옷 위로 지나갔다), 3단계는 다른 품종과 같은 흰 날개 · 머리 위 고리 · 도는 빛이라 바꿨다
   * 2026-12-23: 별 무늬(L: 꼬리 끝 별 · 가슴 별 털 · 소용돌이)는 털색과 상관없이 흰 별빛 (light). 기본 털색인 검정에선 털의 밝은 색이 몸과 거의 같아 안 보였다.
   *   3단계 소용돌이는 밝게 칠하니 어두운 칸이 눈 · 입처럼 보여서, 한 칸 간격으로 감기는 한 줄 나선으로 다시 그렸다 */
  const starTail = { x: 13, y: 0, rows: ['..O..', '.OLO.', 'OLLLO', '.OLO.', '..OBO', '..OBO', '.OBO.', 'OO...'] };
  const star1 = body(
    ['.OBBBBBBBBBBBO.', '.OBBBBBBBBBBBO.', '.OBBBBBBBBBBBO.', '.OBBBBBBBBBBBO.', '..OBBBBBBBBBO..', '...OBBBBBBBO...', '....OBBBBBO....', '....OBOOOBO....', '....OBO.OBO....', '.....OO.OO.....'],
    starTail,
    { light: WHITE },
  );
  // 별가루 자리 (머리 기준 dx, dy): 앞 넷은 볼 · 어깨, 뒤 넷은 이마 · 가슴. 세 단계 몸 어디에 찍어도 털 칸 위다
  const STAR_DUST = [[-5, 2], [5, 3], [-4, 5], [3, 5], [4, 1], [-5, 4], [-3, 6], [2, 7]];
  const dust = (n) =>
    function (g, a, t) {
      STAR_DUST.slice(0, n).forEach(([dx, dy], k) => {
        this.px(a.hx + dx, a.top + dy, Math.sin(t * 2 + k) > 0.6 ? '#ffffff' : '#ffe98a');
      });
    };
  const starBase = grow(star1, null, marks(dust(4), foreStar)); // foreStar 는 아래 function 선언 (끌어올려진다)
  // 이마 별은 정수리에서 세 줄만: 다섯 줄이던 때는 눈 줄까지 내려와 눈 안쪽에 붙었고(검정 털의 노란 눈과 한 덩이), 곁눈질하면 눈을 덮었다
  function foreStar(g, a) {
    this.pattern(['.Y.', 'YWY', '.Y.'], a.hx - 1, a.top, { Y: GOLD, W: '#ffffff' });
  }
  // 소용돌이 꼬리의 별: 첫 칸이 가운데 별빛, 나머지는 팔에 박힌 별가루. 털 무늬라 꼬리 칸 (i, j) 를 따라 흔들린다
  const galaxy = (spots) => function (g, a, t) {
    if (!g.tailAt) return;
    spots.forEach(([i, j], k) => {
      const p = g.tailAt(i, j);
      this.px(p.x, p.y, k ? (Math.sin(t * 2 + k * 1.7) > 0.4 ? '#ffffff' : '#c9b8ff') : per(t, 1.4, 0.7) ? '#ffffff' : GOLD);
    });
  };
  // 2단계의 효과 하나: 소용돌이 가운데서 가끔 십자로 번지는 빛
  const coreFlash = (i, j, every) => awake(function (g, a, t) {
    const p = t % every;
    if (!g.tailAt || p > 0.5) return;
    const c = g.tailAt(i, j), r = p < 0.25 ? 1 : 2;
    for (const [dx, dy] of [[r, 0], [-r, 0], [0, r], [0, -r]]) this.px(c.x + dx, c.y + dy, '#ffffff', false);
  });
  const STAR_HEAD = ['.OBBBBBBBBBBBO.', '.OBBBBBBBBBBBO.', '.OBBBBBBBBBBBO.', '.OBBBBBBBBBBBO.'];
  // 은하: 꼬리 끝이 한 바퀴 말린 소용돌이 은하가 되고, 가슴에 별 모양 흰 털(아래 두 끝은 다리로 이어진다)이 돋고, 다리가 한 마디 길어진다
  const star2 = form(
    [...STAR_HEAD, '..OBBBBLBBBBO..', '...OLLLLLLLO...', '....OLLLLLO....', '....OLOOOLO....', '....OBO.OBO....', '....OBO.OBO....', '.....OO.OO.....'],
    { x: 12, y: -1, rows: ['....OOO..', '...OLLLO.', '..OLOOOLO', '..OLOLOLO', '..OLOOLLO', '..OLO.OO.', '..OLO....', '.OLO.....', 'OLO......', 'OO.......'] },
    { light: WHITE, mark: marks(dust(8), foreStar, galaxy([[5, 3], [5, 1], [7, 3], [6, 4]])), top: coreFlash(5, 3, 2.8) },
  );
  // 천사: 소용돌이가 한 바퀴 반으로 커져 귀 위로 솟고, 등에서 은하빛 날개(세 깃)가 돋고, 가슴의 별 털이 어깨까지 넓어진다.
  // 효과는 2단계처럼 소용돌이 가운데의 반짝임 하나 (더 자주)
  const ANGEL = { O: '#7c6fd0', W: '#ffffff', n: '#d9d0ff', Y: GOLD };
  // 위로 솟은 깃 날개 (오른쪽). 다른 품종의 둥근 날개(WING)와 다르게 끝이 뾰족하고 깃 줄이 비스듬하다
  const STAR_WING = ['......OO.', '....OOWWO', '...OWWWnO', '..OWWWnWO', '.OWWWnWWO', 'OWWWnWWnO', 'OWWnWWnO.', 'OWnWWnO..', '.OnWnO...', '..OOO....'];
  const star3 = form(
    [...STAR_HEAD, '..OBBBBLBBBBO..', '..OLLLLLLLLLO..', '...OLLLLLLLO...', '....OLLLLLO....', '....OLOOOLO....', '....OBO.OBO....', '....OBO.OBO....', '.....OO.OO.....'],
    { x: 12, y: -6, rows: ['....OOOOO..', '...OLLLLLO.', '..OLOOOOOLO', '..OLOLLLOLO', '..OLOLOLOLO', '..OLOLOLOLO', '..OLOLOOOLO', '..OLOLLLLO.', '..OLOOOOO..', '.OLO.......', 'OLO........', 'OO.........'] },
    {
      light: WHITE,
      sparkle: '#ffffff',
      back: awake(function (g, a, t) {
        // 등에서 돋은 흰 날개: 천천히 퍼덕이고, 깃마다 별가루가 깜빡인다
        const up = per(t, 1.8, 0.9) ? 0 : 1, y = a.neck - 10 + up;
        this.pattern(STAR_WING, a.right - 1, y, ANGEL, false);
        this.pattern(mir(STAR_WING), a.left - 7, y, ANGEL, false);
        for (const [dx, dy, k] of [[6, 2, 0], [4, 5, 1], [2, 7, 2]]) {
          if (Math.sin(t * 2.2 + k * 2.1) < 0.3) continue;
          this.px(a.right - 1 + dx, y + dy, GOLD, false);
          this.px(a.left - 7 + 8 - dx, y + dy, GOLD, false);
        }
      }),
      mark: marks(dust(8), foreStar, galaxy([[6, 4], [6, 1], [9, 4], [7, 7], [5, 5]])),
      top: coreFlash(6, 4, 2),
    },
  );

  /* ── 두 꼬리 (귀함): 두꼬리 → 여우불(세 갈래 꼬리 · 붉은 무늬 · 꼬리 끝 불) → 네코마타(양쪽으로 갈라진 큰 꼬리 · 꼬리 끝 도깨비불) ──
   * 2026-12-22: 불은 꼬리 끝 칸을 따라 흔들린다 (g.tailAt). 옷 위에 그려지던 목의 금줄 · 방울과 도는 빛은 걷어 냈다 */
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
      mark: awake(foxMarks),
      // 세 갈래 꼬리 끝마다 여우불
      top: awake(function (g, a, t) {
        if (!g.tailAt) return;
        for (let k = 0; k < 3; k++) {
          const p = g.tailAt(1 + k * 2, 0);
          flameAt.call(this, p.x, p.y - 1 - (k === 1 ? 1 : 0), t, k);
        }
      }),
    },
  );
  const BIGTAIL = ['....OOO.', '...OLLLO', '..OLLLO.', '.OLLBO..', '.OBBBO..', 'OBBBO...', 'OBBBO...', 'OBBBO...', 'OBBO....', '.OO.....'];
  const twin3 = form(
    [...TWIN_HEAD, '..OBBBLLLBBBO..', '...OBBBLBBBO...', '...OBBOOOBBO...', '...OOO...OOO...'],
    { x: 13, y: 2, rows: BIGTAIL },
    {
      sparkle: '#dff3ff',
      back: awake(function (g, a, t) {
        // 왼쪽으로 갈라진 또 하나의 꼬리 (오른쪽은 몸 도트의 꼬리)와 그 끝의 도깨비불
        const c = g.c, sw = Math.round(Math.sin(t * 1.6));
        mir(BIGTAIL).forEach((row, j) => this.pattern([row], a.left - 6 - Math.round(sw * (1 - j / 9)), a.top + j, { O: c.outline, B: c.body, L: c.light }, false));
        flameAt.call(this, a.left - 4 - sw, a.top - 1, t, 0);
      }),
      mark: awake(foxMarks),
      // 오른쪽 꼬리 끝의 도깨비불 (꼬리 끝 칸을 따라간다)
      top: awake(function (g, a, t) {
        if (!g.tailAt) return;
        const p = g.tailAt(5, 0);
        flameAt.call(this, p.x, p.y - 1, t, 1);
      }),
    },
  );

  /* ══ 새 품종 넷 (2026-11) ══ */

  /* ── 새싹: 머리에 떡잎 · 잎 꼬리 → 꽃봉오리(귀 사이의 큰 봉오리 · 머리 양옆으로 늘어진 큰 잎 · 목이 생긴 몸 · 초록 잎 꼬리)
   *        → 숲지기(봉오리가 큰 꽃으로 피고 · 머리 양옆의 잎이 잎 달린 가지 뿔로 · 한 줄 더 길어진 몸 · 더 큰 잎 꼬리, 효과는 흩날리는 꽃잎) ──
   * 2026-12-22: 2단계의 땅에서 타고 오르는 덩굴 · 발치 새싹, 3단계의 화관 · 목걸이 · 도는 빛은 몸에 붙지 않은 물건이라 걷어 냈다.
   * 2026-12-24: 자라는 건 머리 위다 (떡잎 → 봉오리 → 꽃). 꼬리는 잎 모양 그대로 커지고, 꼬리 칸에 초록을 칠해 같이 흔들린다 (onTail) */
  const LEAF = { G: '#6fcf5a', g: '#3f9a3a', P: '#ff8fb5', p: '#e0608a', Y: GOLD, K: '#7a5a32', O: '#2f5a2a', W: '#ffd0e0' };
  const SPR_HEAD = ['.OBBBBBBBBBBBO.', '.OBBBBBBBBBBBO.', 'OBBBBBBBBBBBBBO', 'OBBBBBBBBBBBBBO', 'OBBBBBBBBBBBBBO', 'OBBBBMMMMMBBBBO', '.OBBBMMMMMBBBO.'];
  const SPR_FEET = ['..OBBOOOOOBBO..', '..OOO.....OOO..'];
  // 머리의 새싹 (털이라 모자가 덮는다)
  const sproutLeaf = (rows) => function (g, a, t) {
    const s = per(t, 3, 0.4) ? 1 : 0;
    this.pattern(rows, a.hx - 3 + s, a.top + 1 - rows.length, LEAF);
  };
  const sprout1 = form([...SPR_HEAD, '.OBBBBMMMBBBBO.', ...SPR_FEET], { x: 13, y: 5, rows: ['..OO', '.OLO', 'OLLO', 'OLO.', 'OO..'] }, { mark: sproutLeaf(['GG...GG', '.GGgGG.', '...g...']) });
  // 꼬리 도트 위에 색을 칠한다: rows 의 (i, j) 가 꼬리 칸 자리, 글자는 m 의 색. 줄마다 꼬리 흔들림을 따라간다
  function onTail(g, rows, m) {
    if (!g.tailAt) return;
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        if (!m[row[i]]) continue;
        const p = g.tailAt(i, j);
        this.px(p.x, p.y, m[row[i]]);
      }
    });
  }
  // 꽃봉오리: 귀 사이에서 줄기가 올라와 큰 봉오리가 맺히고(가끔 끝이 벌어져 노란 속이 보인다), 머리 양옆으로 큰 잎이 늘어지고,
  // 목이 생겨 머리와 몸통이 나뉘고, 꼬리가 통째로 초록 잎이 된다.
  // 2026-12-24: 두 층 새싹 · 배 잎맥 · 꼬리 끝 봉오리는 3칸짜리라 "1단계에 장식을 얹은 것"으로 보였다. 윤곽이 바뀌게 크게 (봉오리 · 잎은 back 이라 모자가 덮는다)
  const BUD = ['.....O.....', '....OPO....', '...OPWPO...', '..OPPWpPO..', '..OPPpPPO..', '..OPpPPpO..', '...OpPpO...', '....OgO....', '....ggg....'];
  const BUD_LEAF = ['..OO', '.OGG', 'OGgG', 'OGGg', 'OGGO', '.OO.'];
  const sprout2 = form(
    [...SPR_HEAD.slice(0, 5), '.OBBBBBBBBBBBO.', '..OBBMMMMMBBO..', '.OBBMMMMMMMBBO.', '.OBBBMMMMMBBBO.', ...SPR_FEET],
    { x: 13, y: 4, rows: ['....OO.', '...OLLO', '..OLLLO', '.OLLLLO', '.OLLLO.', '.OLLO..', 'OLLO...', 'OBO....', 'OO.....'] },
    {
      back: awake(function (g, a, t) {
        // 외곽선은 고양이 선 색: 몸에서 자란 것으로 보인다
        const s = per(t, 3, 0.4) ? 1 : 0, m = { ...LEAF, O: g.c.outline };
        this.pattern(BUD_LEAF, a.hx - 9, a.top - 3, m, false);
        this.pattern(mir(BUD_LEAF), a.hx + 6, a.top - 3, m, false);
        this.pattern(BUD, a.hx - 5 + s, a.top - 9, m, false);
        if (per(t, 5, 1)) this.px(a.hx + s, a.top - 8, LEAF.Y, false);
      }),
      mark: awake(function (g) {
        onTail.call(this, g, ['.......', '....GG.', '...GGg.', '..GGgG.', '..GgG..', '..gG...', '.gG....'], LEAF);
      }),
    },
  );
  // 숲지기: 2단계에서 이어진다. 귀 사이 봉오리가 큰 꽃으로 피고, 머리 양옆의 잎이 잎 달린 가지 뿔로 뻗고,
  // 몸이 한 줄 더 길어지고, 잎 꼬리가 더 커진다. 효과는 흩날리는 꽃잎 하나
  // 2026-12-24: 전엔 귀에서 솟은 가지 뿔 + 꼬리 끝의 꽃이었다. 2단계 봉오리가 머리로 올라가서 꽃도 머리에서 핀다
  const BLOOM = ['...OOO...', '..OPWPO..', '.OOPPPOO.', 'OPPpYpPPO', 'OWPYYYPWO', 'OPPpYpPPO', '.OOPPPOO.', '..OPPPO..', '...OgO...', '...ggg...'];
  const BRANCH = ['....GGG..', '.GG.GGK.G', 'GGG..KKGG', '.GK..KK.G', '..KK.KK..', '...KKK...', '...KK....', '..KK.....', '.KK......'];
  const sprout3 = form(
    [...SPR_HEAD.slice(0, 5), '.OBBBBBBBBBBBO.', '..OBBMMMMMBBO..', '.OBBMMMMMMMBBO.', '.OBBMMMMMMMBBO.', '.OBBBMMMMMBBBO.', ...SPR_FEET],
    { x: 13, y: 2, rows: ['.....OO.', '....OLLO', '...OLLLO', '..OLLLLO', '.OLLLLLO', '.OLLLLO.', '.OLLLO..', '.OLLO...', 'OLLO....', 'OBO.....', 'OO......'] },
    {
      sparkle: '#eaffd8',
      back: awake(function (g, a, t) {
        const s = per(t, 3, 0.4) ? 1 : 0;
        this.pattern(BRANCH, a.hx + 5, a.top - 7, LEAF, false);
        this.pattern(mir(BRANCH), a.hx - 13, a.top - 7, LEAF, false);
        this.pattern(BLOOM, a.hx - 4 + s, a.top - 10, { ...LEAF, O: g.c.outline }, false);
      }),
      mark: awake(function (g) {
        onTail.call(this, g, ['........', '.....GG.', '....GGg.', '...GGgG.', '..GGgGG.', '..GgGG..', '..gGG...', '..gG....', '.gG.....'], LEAF);
      }),
      // 효과 하나: 흩날리는 꽃잎
      top: awake(function (g, a, t) {
        for (let k = 0; k < 6; k++) {
          const p = (t * 0.25 + k / 6) % 1;
          this.px(a.cx - 15 + k * 6 + Math.round(Math.sin(t * 1.5 + k * 2) * 2), a.top - 8 + p * 30, k % 2 ? LEAF.P : LEAF.W, false);
        }
      }),
    },
  );

  /* ── 물방울: 이마 물방울 · 물고기 꼬리 → 파도(볼 지느러미 · 갈래 꼬리, 효과는 떠오르는 물방울) → 해룡(큰 지느러미 · 산호 뿔 · 물결치는 수염, 효과는 물방울) ──
   * 2026-12-22: 발을 덮던 물결 · 머리 뒤 물 고리 · 도는 빛을 걷어 냈다 (효과는 단계마다 하나) */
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
      mark: tideFace,
      top: awake(tideBubbles),
    },
  );
  const FRILL = ['.....OO', '...OObO', '..ObBBO', '.ObBbBO', 'ObBBBBO', '.ObBbBO', 'ObBBBBO', '.ObBbBO', '..ObBBO', '...OOOO'];
  const tide3 = form(
    [...TIDE_HEAD, '..OBBMMMMMBBO..', '..OBSMMMMMSBO..', '...OBMMMMMBO...', ...TIDE_FEET],
    { x: 13, y: 0, rows: ['OO...OO', 'OLO.OLO', 'OLLOLLO', '.OLLLO.', '..OLO..', '..OBO..', '..OBO..', '.OBO...', '.OBO...', 'OBO....', 'OO.....'] },
    {
      sparkle: '#dff6ff',
      back: awake(function (g, a) {
        // 큰 지느러미, 산호 뿔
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
      })),
      top: awake(tideBubbles),
    },
  );

  /* ── 톱니: 안테나 · 볼트 → 태엽(머리 양옆에서 도는 톱니 · 등의 태엽 열쇠 · 용수철 꼬리, 효과는 옆으로 새는 김)
   *        → 강철(갑옷 어깨 · 눈 위 바이저 · 머리 톱니 · 끝에 플러그가 달린 마디 꼬리, 효과는 플러그 불꽃) ──
   * 2026-12-22: 옷 위에 그려지던 가슴 불빛 · 코어, 몸에 붙지 않은 추진기 · 도는 톱니를 걷어 냈다. 태엽으로 감던 몸이 3단계에선 플러그로 충전한다 */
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
  // 머리 양옆(눈 높이)에 박혀 반 박자씩 도는 톱니. 이마 볼트는 그대로
  function cogs(g, a, t) {
    const R = Math.floor(t * 3) % 2 ? ['k.k', '.K.', 'k.k'] : ['.k.', 'kKk', '.k.'];
    this.pattern(R, a.left - 1, a.ey, MET);
    this.pattern(R, a.right - 1, a.ey, MET);
    this.pattern(['kkk', 'kKk', 'kkk'], a.hx - 1, a.top + 1, MET);
  }
  const gear1 = form([...GEAR_HEAD, '.OBBSMMMMMSBBO.', ...GEAR_FEET], { x: 13, y: 5, rows: ['.OOO', '.OLO', '.OOO', 'OBO.', 'OBO.', 'OO..'] }, { mark: marks(gearBolts, antenna) });
  // 태엽: 볼 볼트가 머리 양옆의 도는 톱니가 되고, 안테나 자리에 태엽 열쇠가 꽂혀 돌고, 꼬리는 마디진 용수철이 된다. 어깨가 넓어진다
  const gear2 = form(
    [...GEAR_HEAD, 'OBBBSMMMMMSBBBO', '.OBBSMMMMMSBBO.', ...GEAR_FEET],
    { x: 13, y: 2, rows: ['.OOO.', '.OLO.', '.OOO.', '..O..', 'OOOOO', 'OLLLO', 'OOOOO', 'OLLLO', 'OOOOO', '.OBO.', 'OBO..', 'OO...'] },
    {
      // 등에 꽂힌 태엽 열쇠가 돈다
      back: awake(function (g, a, t) {
        const flat = per(t, 1.2, 0.3) || per(t + 0.6, 1.2, 0.3);
        this.pattern(
          flat ? ['....O....', '...OYO...', '...OYO...', '...OYO...', '...OYO...', '....Y....', '....Y....', '....Y....'] : ['.OOO.OOO.', 'OYYYOYYYO', 'OY.YOY.YO', 'OYYYOYYYO', '.OOOYOOO.', '....Y....', '....Y....', '....Y....'],
          a.hx - 4, a.top - 8, MET, false,
        );
      }),
      mark: cogs,
      // 효과 하나: 옆으로 새는 김
      top: awake(function (g, a, t) {
        const p = (t * 0.6) % 1;
        if (p < 0.6) this.pattern(['.W', 'WW'], a.left - 3 - Math.round(p * 4), a.neck - 1 - Math.round(p * 5), { W: 'rgba(255,255,255,0.8)' }, false);
      }),
    },
  );
  // 강철: 어깨에 갑옷 판이 생기고, 눈 위로 바이저가 지나가고, 용수철 꼬리가 마디진 꼬리가 되어 끝에 플러그가 달린다. 효과는 플러그 끝 불꽃 하나
  const gear3 = form(
    [...GEAR_HEAD, 'OOBBSMMMMMSBBOO', 'OBBBSMMMMMSBBBO', 'OBBSSMMMMMSSBBO', ...GEAR_FEET],
    { x: 13, y: 0, rows: ['.O.O.', '.O.O.', 'OOOOO', 'OLLLO', 'OLLLO', '.OLO.', '.OSO.', 'OBO..', 'OSO..', '.OBO.', '.OSO.', 'OBO..', 'OO...'] },
    {
      sparkle: '#e8f6ff',
      mark: marks(cogs, awake(function (g, a, t) {
        // 눈 위를 훑는 바이저, 플러그 (꼬리 끝 칸에 칠한다)
        const x0 = a.eyeL - 1, w = a.eyeR + a.ew + 1 - x0;
        this.rect(x0, a.ey - 2, w, 1, MET.C);
        this.px(x0 + (Math.floor(t * 8) % w), a.ey - 2, MET.W);
        onTail.call(this, g, ['.Y.Y.', '.y.y.', 'KKKKK', 'KkkkK', 'KkCkK'], MET);
      })),
      // 효과 하나: 플러그 끝에서 가끔 튀는 불꽃
      top: awake(function (g, a, t) {
        if (!g.tailAt || !per(t, 1.7, 0.25)) return;
        const p = g.tailAt(2, 0);
        this.pattern(Math.floor(t * 12) % 2 ? ['Y.Y', '.W.', 'Y.Y'] : ['.Y.', 'YWY', '.Y.'], p.x - 1, p.y - 3, MET, false);
      }),
    },
  );

  /* ── 아기용 (귀함): 작은 뿔 → 날개(박쥐 날개 · 굵어진 뿔, 효과는 콧김) → 화룡(큰 날개 · 긴 뿔 · 줄무늬 배, 효과는 불 뿜기) ──
   * 2026-12-22: 뿔은 머리의 일부라 모자 밑에 그린다. 3단계의 이마 보석 · 콧김 · 도는 빛은 걷어 냈다 (효과는 단계마다 하나) */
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
      mark: horns(['.H', 'HH', 'Hh', 'h.']),
      top: awake(snort),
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
      mark: horns(['..H', '.HH', 'HH.', 'Hh.', 'h..']),
      top: awake(function (g, a, t) {
        // 몇 초마다 불을 뿜는다
        const p = (t % 5) / 1.2;
        if (p < 1) {
          const len = Math.round(Math.sin(p * Math.PI) * 11);
          for (let i = 1; i <= len; i++) {
            const h = Math.min(3, 1 + Math.floor(i / 3)), fl = (Math.floor(t * 12) + i) % 2;
            for (let j = -h + fl; j <= h - fl; j++) this.px(a.left - 1 - i, a.my + 1 + j, Math.abs(j) < h - 1 ? (i < 4 ? FIRE.W : FIRE.Y) : FIRE.R, false);
          }
        }
      }),
    },
  );

  /* ── 종달새: 이마의 작은 해 · 깃털 꼬리 → 아침해(옆구리에 접은 날개 · 가슴 줄무늬 · 아침놀 빛 가슴 · 세 깃 부채 꼬리 · 깃 장식)
   *          → 햇살(접었던 날개를 위로 펼치고 · 금빛 가슴 · 다섯 깃 부채 꼬리, 효과는 머리 뒤 해 후광) ──
   * 2026-12-22: 2단계의 등 뒤로 떠오르는 해, 3단계의 목 갈기(옷 위에 그려졌다) · 도는 빛을 걷어 냈다. 날개는 몸 무늬(접은 날개)에서 펼친 날개로 */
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
  // 가슴 털빛: 몸 도트의 가슴(M) 칸 자리 (a.neck = 몸 일곱째 줄), 옷이 덮는다. 2단계는 아침놀 주황, 3단계는 금빛
  const larkBreast = (c, cells) => function (g, a) {
    for (const [dx, dy] of cells) this.px(a.hx + dx, a.neck + dy, c);
  };
  const lark1 = form([...LARK_HEAD, '..OBBBMMMBBBO..', ...LARK_FEET], { x: 13, y: 4, rows: ['..OO.', '.OLLO', 'OLBLO', 'OLLO.', 'OBO..', 'OO...'] }, { ...LARK_E, mark: larkSun });
  // 아침해: 옆구리에 접은 날개 무늬, 가슴에 줄무늬와 아침놀 빛, 꼬리는 세 깃 부채, 이마 위로 깃 장식
  const lark2 = form(
    [...LARK_HEAD, '.OBSBBMMMBBSBO.', 'OBSSBMSMSMBSSBO', '.OSSSBMMMBSSSO.', '...OBOOOOOBO...', '...OOO...OOO...'],
    { x: 13, y: 2, rows: ['O.O.O', 'OLOLO', 'OLLLO', 'OLBLO', '.OLO.', '.OBO.', 'OBO..', 'OO...'] },
    { ...LARK_E, mark: marks(larkSun, awake(larkCrest), larkBreast('#ffb36b', [[-1, 0], [0, 0], [1, 0], [-2, 1], [0, 1], [2, 1], [-1, 2], [0, 2], [1, 2]])) },
  );
  // 햇살: 접었던 날개를 위로 펼친다(끝이 금빛인 뾰족한 새 날개). 옆구리 날개 무늬는 사라지고 가슴이 넓어져 금빛, 꼬리는 다섯 깃 부채. 효과는 머리 뒤 해 후광 하나
  const LARK_WING = ['.......OO', '.....OOYO', '....OYYLO', '...OYLLLO', '..OYLLLOO', '.OYLLLLLO', 'OYLLLLOO.', 'OLLLLLLO.', 'OLLOLLO..', '.OO.OO...'];
  const lark3 = form(
    [...LARK_HEAD, '.OBBBMMMMMBBBO.', 'OBBBMMSMSMMBBBO', 'OBBBMSMSMSMBBBO', '.OBBBMMMMMBBBO.', '...OBOOOOOBO...', '...OOO...OOO...'],
    { x: 13, y: 4, rows: ['O.O.O.O.O', 'OLOLOLOLO', 'OLLLLLLLO', '.OLLLLLO.', '..OLLLO..', '...OLO...', '..OBO....', '.OBO.....', 'OO.......'] },
    {
      ...LARK_E,
      sparkle: '#fff7d6',
      back: marks(
        awake(function (g, a, t) {
          // 머리 뒤 해 후광: 이어진 둥근 테에 빛이 천천히 돈다
          const f = Math.floor(t * 4);
          headRing.call(this, g, a, t, { n: 40, rx: 10, ry: 9, color: (k) => ((k + f) % 8 < 2 ? SUN.y : (k + f) % 8 < 5 ? SUN.Y : SUN.R) });
        }),
        awake(function (g, a, t) {
          // 위로 펼친 날개 (천천히 퍼덕인다)
          const m = { O: g.c.outline, L: g.c.body, Y: GOLD }, y = a.neck - 11 + (per(t, 1.4, 0.7) ? 0 : 1);
          this.pattern(LARK_WING, a.right - 1, y, m, false);
          this.pattern(mir(LARK_WING), a.left - 7, y, m, false);
        }),
      ),
      mark: marks(larkSun, awake(larkCrest), larkBreast(GOLD, [[-2, 0], [-1, 0], [0, 0], [1, 0], [2, 0], [-3, 1], [-2, 1], [0, 1], [2, 1], [3, 1], [-3, 2], [-1, 2], [1, 2], [3, 2], [-2, 3], [-1, 3], [0, 3], [1, 3], [2, 3]])),
    },
  );

  /* ── 모래시계: 이마의 모래시계 · 잘록한 허리 · 추 꼬리 → 흐르는 모래(몸이 모래시계 꼴로 잘록해지고, 잘록한 목으로 모래가 떨어져 아랫배에 쌓인다 · 커진 추 꼬리)
   *            → 시간지기(아랫배가 더 커진 모래시계 몸 · 꼬리 끝 추가 째깍이는 시계판이 된다) ──
   * 2026-12-22: 2단계의 추에서 떨어져 발치에 쌓이던 모래(꼬리와 따로 놀았다), 3단계의 등 뒤 시계판 · 허리띠(옷 위에 그려졌다) · 도는 빛을 걷어 냈다.
   * 떨어지는 모래는 몸 안의 무늬라 옷이 덮는다 */
  const SAND = { G: '#8a5a2b', g: '#f4c86a', S: '#d9a23f', W: '#fff1c2', y: '#d9a21f', K: '#5a3a1a' };
  const HG_HEAD = ['.OBBBBBBBBBBBO.', 'OBBBBBBBBBBBBBO', 'OBBBBBBBBBBBBBO', 'OBBBBBBBBBBBBBO', '.OBBBBBBBBBBBO.', '..OBBBBBBBBBO..'];
  const HG_FEET = ['..OBBOOOOOBBO..', '...OO.....OO...'];
  function hourglassMark(g, a, t) {
    // 위아래가 번갈아 차는 모래
    this.pattern(per(t, 3, 1.5) ? ['GWG', '.G.', 'G.G'] : ['G.G', '.G.', 'GWG'], a.hx - 1, a.top, SAND);
  }
  // 잘록한 목(a.neck 줄)으로 모래알이 떨어져 아랫배에 쌓이고, 다 차면 비운다. rows = 아랫배 줄마다 쌓일 수 있는 반폭 (맨 아랫줄부터)
  const sandFall = (rows) => function (g, a, t) {
    const n = rows.length, full = rows[0] + 1, L = Math.floor(((t % 8) / 8) * (full + 1));
    rows.forEach((max, j) => {
      const w = Math.min(max, L - 1 - j * 2);
      if (w >= 0) this.rect(a.hx - w, a.neck + n - j, w * 2 + 1, 1, SAND.W);
    });
    if (L < full) this.px(a.hx, a.neck + (Math.floor(t * 6) % 2), SAND.G);
  };
  const hourglass1 = form([...HG_HEAD, '.OBBBMMMMMBBBO.', '.OBBBMMMMMBBBO.', ...HG_FEET], { x: 13, y: 5, rows: ['.OO', 'OLO', '.OO', '.O.', '.O.'] }, { mark: hourglassMark });
  // 흐르는 모래: 허리가 더 잘록해져 몸이 모래시계 꼴이 되고(머리 = 윗칸, 아랫배 = 아랫칸), 목으로 모래알이 떨어져 아랫배에 쌓인다. 꼬리 끝 추가 커진다
  const hourglass2 = form(
    [...HG_HEAD, '...OOBBBBBOO...', '..OBBBBBBBBBO..', '.OBBBBBBBBBBBO.', ...HG_FEET],
    { x: 13, y: 2, rows: ['.OOO.', 'OLLLO', 'OLSLO', '.OOO.', '..O..', '..O..', '..O..', '..O..'] },
    { mark: marks(hourglassMark, awake(sandFall([5, 4]))) },
  );
  // 시간지기: 아랫배가 한 줄 더 커지고, 꼬리 끝 추가 시계판이 되어 바늘이 1초에 한 칸씩 돈다
  const hourglass3 = form(
    [...HG_HEAD, '...OOBBBBBOO...', '..OBBBBBBBBBO..', '.OBBBBBBBBBBBO.', 'OBBBBBBBBBBBBBO', '.OBBOOOOOOOBBO.', '..OOO.....OOO..'],
    { x: 13, y: 1, rows: ['..OOO..', '.OLLLO.', 'OLLLLLO', 'OLLLLLO', 'OLLLLLO', '.OLLLO.', '..OOO..', '...O...', '..O....', '.O.....', 'O......'] },
    {
      sparkle: '#fff1c2',
      mark: marks(hourglassMark, awake(sandFall([6, 5, 4])), awake(function (g, a, t) {
        onTail.call(this, g, ['..yyy..', '.yWGWy.', 'yWWWWWy', 'yGWKWGy', 'yWWWWWy', '.yWGWy.', '..yyy..'], SAND);
        if (!g.tailAt) return;
        const D = [[0, -1], [1, -1], [1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1]][Math.floor(t) % 8];
        for (const k of [1, 2]) {
          const p = g.tailAt(3 + D[0] * k, 3 + D[1] * k);
          this.px(p.x, p.y, SAND.K);
        }
      })),
    },
  );

  /* ── 경단: 접힌 귀 · 동글동글 통통한 줄무늬 몸 · 발그레한 볼 · 흰 턱 → 찹쌀떡(더 둥근 몸 · 배의 둥근 흰 무늬 · 찹쌀떡 꼬리 · 찹쌀가루, 효과는 김) → 가가미모치(두 켜 몸 · 두 켜 떡 꼬리 · 머리 위 잎, 효과는 따뜻한 빛) ──
   * 2026-12-05: 처음엔 삿갓 고양이였다. 삿갓 · 초록 목걸이는 코스튬이 됐다 (kit/accessories-plus.js) */
  const DANGO_HEAD = ['.OBBBSBSBSBBBO.', '.OBBBBBSBBBBBO.', '.OBBBBBBBBBBBO.', 'OBBBBBBBBBBBBBO', 'OBBBBBBBBBBBBBO'];
  const DANGO_SIDE = ['OBSBBBMMMBBBSBO', 'OBBSBBMMMBBSBBO'];
  const DANGO_WAIST = '.OBSBBBBBBBSBO.'; // 가가미모치: 두 켜 사이 살짝 들어간 허리. 흰 배도 여기서 끊겨 떡 두 개로 보인다
  const DANGO_FEET = ['.OBBOOBBBOOBBO.', '..OO..OOO..OO..'];
  // 배(M)는 털색과 상관없이 찹쌀떡처럼 하얗다: 털의 배 색은 몸보다 살짝 밝을 뿐이라 초코 털에선 배가 안 보였다
  const DANGO_E = { eye: { w: 2, h: 2, spread: 3, dy: 0 }, belly: WHITE };
  // 발그레한 볼과 흰 턱 (경단 특유의 동그란 얼굴). 턱은 배 무늬 한가운데 줄에 겹치므로 배와 같은 흰색
  function dangoFace(g, a) {
    const P = '#f4a2a4';
    for (const x of [a.eyeL - 3, a.eyeR + a.ew + 1]) this.pattern(['PP', 'PP'], x, a.my, { P });
    this.pattern(['LLL'], a.fx - 1, a.my + 2, { L: WHITE });
  }
  const dango1 = form([...DANGO_HEAD, DANGO_SIDE[0], DANGO_SIDE[1], DANGO_SIDE[0], ...DANGO_FEET], { x: 13, y: 5, rows: ['.OO.', 'OBBO', 'OSSO', 'OBBO', 'OSSO', '.OO.'] }, { ...DANGO_E, mark: dangoFace });
  // 머리 · 어깨에 묻은 찹쌀가루. 숨 쉴 때 살짝 들썩인다
  function dangoPowder(g, a, t) {
    const b = per(t, 2.6, 1.3) ? 0 : 1;
    for (const [dx, dy] of [[-4, 1], [-1, 0], [2, 1], [5, 2], [-6, 3], [4, 4]]) this.px(a.hx + dx, a.top + dy + (dx % 2 ? b : 0), '#fffaf0');
  }
  // 찹쌀떡(다이후쿠): 몸이 더 동그래지고 배에 소를 품은 듯 둥근 흰 무늬가 부푼다. 꼬리 끝은 짧은 대에 꽂힌 찹쌀떡 (짧은 꼬리면 떡만 남는다).
  // 머리 · 어깨에 찹쌀가루. 효과는 머리 뒤로 오르는 김 하나
  // 2026-12-22: 전엔 1단계 몸에 꼬리 · 김 · 발치 가루만 더한 모습이었다
  const dango2 = form(
    [...DANGO_HEAD, 'OBSBBBMMMBBBSBO', 'OBBSBMMMMMBSBBO', 'OBSBMMMMMMMBSBO', 'OBBSBMMMMMBSBBO', ...DANGO_FEET],
    { x: 13, y: 4, rows: ['.OOO.', 'OLLLO', 'OLLLO', 'OLLLO', '.OOO.', '.OBO.', '.OBO.', '.OOO.'] },
    {
      ...DANGO_E,
      back: awake(function (g, a, t) {
        for (let k = 0; k < 3; k++) {
          const p = (t * 0.35 + k / 3) % 1;
          this.pattern(['.W', 'W.', '.W'], a.hx - 4 + k * 4 + Math.round(Math.sin(t * 2 + k)), a.top - 3 - Math.round(p * 7), { W: `rgba(255,255,255,${(0.8 * (1 - p)).toFixed(2)})` }, false);
        }
      }),
      mark: marks(dangoFace, dangoPowder),
    },
  );
  // 머리 위 귤잎 한 가지 (가가미모치의 꼭대기, 털처럼 모자 밑에 그린다)
  function dangoLeaf(g, a) {
    this.pattern(['G.g', 'GgG', '.s.'], a.hx - 1, a.top - 3, { G: '#5fae3a', g: '#8dd05a', s: '#8a6a3a' });
  }
  // 가가미모치: 몸이 두 켜로 포개지고(허리가 살짝 들어간다), 꼬리 끝 찹쌀떡도 작은 떡이 큰 떡 위에 올라간 두 켜가 된다 (짧은 꼬리면 작은 떡만).
  // 흰 배도 가가미모치: 입 밑의 작은 떡(5칸)이 큰 떡(7 → 9칸) 위에 올라앉는다 (2026-12-23: 전엔 턱부터 발까지 곧은 세 칸 줄이었다).
  // 머리 위에 귤잎. 효과는 몸 둘레를 천천히 도는 따뜻한 빛 하나
  const dango3 = form(
    [...DANGO_HEAD, DANGO_SIDE[0], 'OBBSBMMMMMBSBBO', DANGO_WAIST, 'OBSBMMMMMMMBSBO', 'OBSMMMMMMMMMSBO', ...DANGO_FEET],
    { x: 13, y: 4, rows: ['..OOO..', '.OLLLO.', '.OOOOO.', 'OLLLLLO', 'OLLLLLO', '.OOOOO.', '..OBO..', '..OOO..'] },
    {
      ...DANGO_E,
      sparkle: '#fff7e6',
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
