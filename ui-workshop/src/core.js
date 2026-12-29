// 시안 10개가 같이 쓰는 데이터와 동작.
// 시안마다 상태를 따로 가진다(createState). 시안은 render(api) 로 HTML 글을 돌려주고,
// 누르는 일은 data-act(진짜 기능) · data-ui(시안 안 화면 이동) 로 적는다. 여기서 한꺼번에 받는다.
(function (W) {
  const DATA = W.VPW_DATA;
  const DAY = 86400000;
  const MIN = 60000;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const fmt = (n) => Math.round(Number(n) || 0).toLocaleString('ko-KR');
  const reduceMotion = () => !!(W.matchMedia && W.matchMedia('(prefers-reduced-motion: reduce)').matches);

  // ---------- 예시 데이터 ----------
  const NOTES = ['연말 계획', '올해 돌아보기', '아침 루틴', '겨울 독서', '아토믹 해빗', '몰입', '사이드 프로젝트', '환경 설계', '일일 노트', '습관 목록', '데모 날짜', '읽을 책', '산책 기록', '회고 질문', '새해 목표'];
  const LINKS = [[0, 1], [0, 2], [0, 3], [0, 6], [0, 14], [1, 13], [1, 6], [1, 2], [2, 9], [2, 12], [3, 4], [3, 5], [3, 11], [4, 9], [4, 7], [5, 7], [6, 10], [6, 7], [8, 0], [8, 12], [9, 7], [11, 4], [13, 14], [14, 9], [10, 1]];
  const QUEST_POOL = [
    { lvl: '어려움', text: '고아 노트 2개에 링크 달기', hint: '링크가 하나도 없는 노트를 열고 [[ 를 적어 다른 노트를 이어 보세요.', target: 2 },
    { lvl: '보통', text: '일일 노트에 500자 쓰기', hint: '왼쪽 달력 아이콘으로 오늘 일일 노트를 열어요.', target: 500 },
    { lvl: '쉬움', text: '노트에 태그 하나 달기', hint: '본문에 #과 낱말을 붙여 적으면 태그가 돼요.', target: 1 },
    { lvl: '어려움', text: '노트 3개를 폴더로 옮기기', hint: '노트를 왼쪽 폴더 위로 끌어다 놓아요.', target: 3 },
    { lvl: '보통', text: '속성 2개 더하기', hint: '노트 맨 위에서 --- 를 적으면 속성 칸이 생겨요.', target: 2 },
    { lvl: '쉬움', text: '그래프 뷰 한 번 열기', hint: '왼쪽 리본의 그래프 아이콘을 눌러요.', target: 1 },
  ];
  const BADGES = [
    { g: '글쓰기', name: '첫 글자', desc: '처음으로 글을 썼어요', target: 1 },
    { g: '글쓰기', name: '몸풀기', desc: '100자 쓰기', target: 100 },
    { g: '글쓰기', name: '한 페이지', desc: '1,000자 쓰기', target: 1000 },
    { g: '글쓰기', name: '단편 하나', desc: '10,000자 쓰기', target: 10000 },
    { g: '글쓰기', name: '책 한 권', desc: '300,000자 쓰기', target: 300000 },
    { g: '목표와 집중', name: '첫 목표', desc: '오늘 목표를 처음 채웠어요', target: 1 },
    { g: '목표와 집중', name: '집중 열 번', desc: '집중을 10번 마치기', target: 10 },
    { g: '목표와 집중', name: '할 일 50개', desc: '할 일 50개 끝내기', target: 50 },
    { g: '링크', name: '첫 연결', desc: '링크 하나 달기', target: 1 },
    { g: '링크', name: '거미줄', desc: '링크 500개 달기', target: 500 },
    { g: '옵시디언 쓰기', name: '태그 수집가', desc: '태그 30개 달기', target: 30 },
    { g: '옵시디언 쓰기', name: '그래프 탐험', desc: '그래프 뷰 10번 열기', target: 10 },
    { g: '정리 습관', name: '고아 구조대', desc: '고아 노트 20개 잇기', target: 20 },
    { g: '연속', name: '일주일', desc: '7일 연속 쓰기', target: 7 },
    { g: '연속', name: '한 달', desc: '30일 연속 쓰기', target: 30 },
  ];
  const BADGE_REWARD = ['새싹 핀', '참치 2개', '우유 2개', '동그란 안경', '마법사 고깔', '코인 100', '코인 200', '연어 2개', '코인 50', '목도리', '코인 150', '헤드폰', '꽃 화관', '코인 300', '별 지팡이'];
  // 쓰는 중인 사람의 배지 진행 (예시 숫자)
  const BADGE_USING = [1, 100, 1000, 10000, 128400, 1, 54, 38, 1, 412, 30, 6, 11, 7, 15];

  const SETTINGS = [
    { g: 'cat', key: 'petName', label: '이름', type: 'text' },
    { g: 'cat', key: 'size', label: '크기', sub: '바닥에 있는 고양이 크기', type: 'range', min: 1, max: 5 },
    { g: 'cat', key: 'showPet', label: '바닥에 고양이 보이기', sub: '끄면 하우스에서만 만나요', type: 'switch' },
    { g: 'goal', key: 'goalOn', label: '오늘 목표 쓰기', sub: '채우면 100 코인', type: 'switch' },
    { g: 'goal', key: 'goalUnit', label: '세는 단위', type: 'select', options: [['chars', '글자'], ['words', '단어']] },
    { g: 'goal', key: 'goalTarget', label: '하루 목표', type: 'number', min: 10, max: 100000, step: 10 },
    { g: 'goal', key: 'focusMin', label: '집중 기본 길이', type: 'select', options: [['15', '15분'], ['25', '25분'], ['50', '50분']] },
    { g: 'goal', key: 'pomodoro', label: '뽀모도로 연속', sub: '쉬는 시간과 다음 판이 저절로 시작돼요', type: 'switch' },
    { g: 'talk', key: 'bubbles', label: '말풍선', type: 'switch' },
    { g: 'talk', key: 'chatter', label: '잡담', sub: '쉬는 틈에만 말을 걸어요', type: 'switch' },
    { g: 'talk', key: 'tips', label: '옵시디언 팁', type: 'switch' },
    { g: 'talk', key: 'mute', label: '소리 끄기', type: 'switch' },
    { g: 'life', key: 'lunch', label: '점심 알림', type: 'time' },
    { g: 'life', key: 'dinner', label: '저녁 알림', type: 'time' },
    { g: 'life', key: 'restMin', label: '쉬자는 알림', sub: '이만큼 쓰면 쉬자고 해요(분)', type: 'number', min: 15, max: 600, step: 5 },
    { g: 'life', key: 'bedtime', label: '잘 시간', type: 'time' },
    { g: 'life', key: 'lateNight', label: '늦은 밤 잔소리', type: 'switch' },
    { g: 'extra', key: 'friendsOn', label: '동네 친구', sub: '가끔 친구가 놀러 와요', type: 'switch' },
    { g: 'extra', key: 'workshopOn', label: '보물 공방', sub: '주운 보물로 코스튬을 만들어요', type: 'switch' },
    { g: 'extra', key: 'theme', label: '하우스 테마', type: 'select', options: [['auto', '옵시디언 따라가기'], ['light', '밝게'], ['dark', '어둡게']] },
    { g: 'extra', key: 'language', label: '언어', type: 'select', options: [['ko', '한국어'], ['en', 'English'], ['zh', '中文'], ['ru', 'Русский']] },
  ];
  const SETTING_GROUPS = { cat: '고양이', goal: '목표와 집중', talk: '말과 소리', life: '생활 알림', extra: '기능과 화면' };
  // 설정 맨 아래에 따로 두는 것 (자주 안 쓰는 것)
  const SETTING_MORE = [
    { act: 'obs', cmd: 'motions', label: '모션 고르기', sub: '상황마다 움직임 60가지' },
    { act: 'obs', cmd: 'folders', label: '셀 폴더 고르기', sub: '빼고 싶은 폴더를 골라요' },
    { act: 'obs', cmd: 'position', label: '고양이 자리 처음으로' },
    { act: 'obs', cmd: 'welcome', label: '처음 안내 다시 보기' },
    { act: 'obs', cmd: 'news', label: '새 소식 보기' },
    { act: 'obs', cmd: 'reset', label: '모든 기록 지우기', danger: true },
  ];

  // ---------- 상태 ----------
  const SCENARIOS = { new: '처음 설치', using: '쓰는 중', focus: '집중 중', done: '목표 달성' };
  function createState(kind) {
    const now = Date.now();
    const fresh = kind === 'new';
    const s = {
      kind,
      now,
      pet: { name: '미소', lv: fresh ? 1 : 38, xp: fresh ? 0 : 873, need: fresh ? 100 : 1325, food: fresh ? 80 : kind === 'done' ? 64 : 72, fur: 'cheese', ears: 'perk', tail: 'long', mood: kind === 'focus' ? 'thinking' : 'idle' },
      coins: fresh ? 1000 : 14772,
      earned: fresh ? 0 : 21272,
      streak: fresh ? 0 : 15,
      bestStreak: fresh ? 0 : 23,
      goal: { on: true, unit: 'chars', target: 1000, value: fresh ? 0 : kind === 'done' ? 1124 : 640, coins: 100 },
      week: fresh ? [0, 0, 0, 0, 0, 0, 0] : [820, 1210, 430, 1040, 1180, 990, 640],
      focus: { on: false, min: 25, start: 0, end: 0, brk: null, lastAt: 0, today: fresh ? 0 : 2, todayMin: fresh ? 0 : 50, lengths: [15, 25, 50], breaks: [5, 10] },
      quiet: false,
      todos: fresh
        ? []
        : [
            { id: 1, text: '올해 돌아보기 마무리', done: false },
            { id: 2, text: '선물 포장하기', done: false },
            { id: 3, text: '겨울 독서 한 권 고르기', done: false },
            { id: 4, text: '사이드 프로젝트 데모 날짜 정하기', done: false },
            { id: 5, text: '마지막 청구서 보내기', done: true },
          ],
      nextId: 10,
      quests: QUEST_POOL.slice(0, 3).map((q, i) => ({ ...q, id: i, value: fresh ? 0 : [1, 320, 1][i] })),
      questSwap: false,
      note: fresh ? null : 0, // 지금 열린 노트 (NOTES 의 번호). 처음 설치에는 열린 노트가 없다
      vault: fresh ? { notes: 3, links: 0 } : { notes: 15, links: 25 },
      pantry: fresh ? { milk: 2 } : { tuna: 3, chicken: 1, milk: 2, churu: 4 },
      owned: new Set(fresh ? [] : ['sprout', 'glasses', 'scarf', 'snowglobe', 'wizard', 'starwand', 'fireflies', 'headphones', 'uglysweater', 'bellcollar', 'nerd', 'beanie']),
      worn: fresh ? {} : { head: 'snowglobe', neck: 'scarf' },
      outfits: fresh ? [null, null, null] : [{ head: 'wizard', hand: 'starwand', effect: 'fireflies' }, null, null],
      furs: new Set(fresh ? ['cheese'] : ['cheese', 'cream', 'gray', 'white', 'black', 'ginger', 'socks', 'silver']),
      lp: fresh ? null : { album: '겨울 플레이리스트', tracks: ['눈 오는 밤', '따뜻한 차', '창가 자리'], i: 0, playing: false, pos: 0.32, len: 214, repeat: 'all' },
      friends: fresh ? { met: 0, total: 12 } : { met: 7, total: 12, now: '보리' },
      treasures: fresh ? { kinds: 0, total: 48 } : { kinds: 19, total: 48 },
      badges: BADGES.map((b, i) => ({ ...b, reward: BADGE_REWARD[i], value: fresh ? 0 : BADGE_USING[i], date: fresh ? null : BADGE_USING[i] >= b.target ? `12월 ${3 + i}일` : null })),
      badgeTotal: 174,
      badgeDone: fresh ? 0 : 61,
      stats: fresh
        ? { chars: 0, links: 0, notes: 0, sessions: 0, focus: 0, todos: 0, days: [], heat: null, xp: null }
        : {
            chars: 128400, links: 412, notes: 86, sessions: 131, focus: 54, todos: 38,
            days: [620, 1340, 0, 880, 1720, 960, 410, 1150, 1520, 0, 760, 1390, 1210, 640],
            heat: heatmap(),
            xp: [['글자', 12840], ['링크', 4120], ['새 노트', 1720], ['집중', 1350], ['할 일', 190], ['퀘스트와 배지', 2600]],
          },
      settings: { petName: '미소', size: 3, showPet: true, goalOn: true, goalUnit: 'chars', goalTarget: 1000, focusMin: '25', pomodoro: false, bubbles: true, chatter: true, tips: true, mute: false, lunch: '12:30', dinner: '19:00', restMin: 120, bedtime: '00:30', lateNight: true, friendsOn: true, workshopOn: true, theme: 'auto', language: 'ko' },
      fx: [], // 고양이에게 보낼 동작 (eat, happy …)
    };
    if (kind === 'focus') {
      s.focus.on = true;
      s.focus.start = now - 7 * MIN - 36000;
      s.focus.end = s.focus.start + 25 * MIN;
      s.quiet = true;
    }
    if (kind === 'done') {
      s.todos.forEach((x) => (x.done = true));
      s.quests.forEach((q) => (q.value = q.target));
      s.focus.today = 4;
      s.focus.todayMin = 100;
      s.week[6] = 1124;
      s.pet.mood = 'active';
    }
    return s;
  }
  function heatmap() {
    // 요일(월~일) × 시간 24칸. 평일 저녁 · 주말 아침에 많이 쓴 모양 (예시)
    const out = [];
    for (let d = 0; d < 7; d++) {
      const row = [];
      for (let h = 0; h < 24; h++) {
        const wk = d < 5;
        let v = 0;
        if (wk && h >= 20 && h <= 23) v = 0.5 + 0.5 * Math.sin((h - 19) * 0.9 + d);
        if (wk && h >= 9 && h <= 11) v = 0.25 + 0.15 * ((d + h) % 3);
        if (!wk && h >= 8 && h <= 12) v = 0.55 + 0.35 * Math.cos(h - 10 + d);
        if (h >= 1 && h <= 6) v = 0;
        row.push(clamp(Math.round(v * 4), 0, 4));
      }
      out.push(row);
    }
    return out;
  }

  // ---------- 계산 ----------
  const costume = (k) => DATA.costumes.find((c) => c.key === k);
  const food = (k) => DATA.foods.find((f) => f.key === k);
  const GAIN = { milk: 15, pouch: 20, tuna: 25, chicken: 28, salmon: 35, omurice: 40, churu: 8, anchovy: 6, creamtaiyaki: 10, cookieMilk: 10 };
  const D = {
    NOTES, LINKS, SCENARIOS, SETTINGS, SETTING_GROUPS, SETTING_MORE, DATA, DAY, MIN,
    esc, fmt, clamp, reduceMotion, costume, food,
    goalPct: (s) => (s.goal.target ? clamp(s.goal.value / s.goal.target, 0, 1) : 0),
    goalDone: (s) => s.goal.value >= s.goal.target,
    goalLeft: (s) => Math.max(0, s.goal.target - s.goal.value),
    unit: (s) => (s.goal.unit === 'words' ? '단어' : '자'),
    unitWord: (s) => (s.goal.unit === 'words' ? '단어' : '글자'),
    openTodos: (s) => s.todos.filter((x) => !x.done),
    doneTodos: (s) => s.todos.filter((x) => x.done),
    questsDone: (s) => s.quests.filter((q) => q.value >= q.target).length,
    meals: (s) => DATA.foods.filter((f) => f.group === 'meal' && s.pantry[f.key] > 0),
    mealCount: (s) => DATA.foods.reduce((n, f) => n + (f.group === 'meal' ? s.pantry[f.key] || 0 : 0), 0),
    wornList: (s) => DATA.slots.map((k) => s.worn[k]).filter(Boolean),
    accString: (s) => DATA.slots.map((k) => s.worn[k]).filter(Boolean).join(',') || 'none',
    SLOT_ORDER: ['head', 'face', 'neck', 'back', 'hand', 'effect', 'set'],
    slotName: (k) => ({ set: '세트', head: '머리', face: '얼굴', neck: '몸', back: '등', hand: '손', effect: '효과' })[k] || k,
    canBuy: (s, c) => s.coins >= c.price && s.pet.lv >= c.level,
    locked: (s, c) => s.pet.lv < c.level,
    leftText: (end) => {
      const sec = Math.max(0, Math.ceil((end - Date.now()) / 1000));
      return `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}`;
    },
    spanPct: (a, b) => clamp(((Date.now() - a) / Math.max(1, b - a)) * 100, 0, 100),
    breakOffer: (s) => !s.focus.on && !s.focus.brk && s.focus.lastAt && Date.now() - s.focus.lastAt < 30 * MIN,
    foodWord: (v) => (v >= 90 ? '배불러요' : v >= 50 ? '든든해요' : v >= 25 ? '출출해요' : '배고파요'),
    moodWord: (s) => ({ thinking: '같이 쓰는 중', idle: '빈둥빈둥', active: '신났어요', sleeping: '자는 중' })[s.pet.mood] || '빈둥빈둥',
    neighbors: (i) => {
      const out = new Set();
      LINKS.forEach(([a, b]) => {
        if (a === i) out.add(b);
        if (b === i) out.add(a);
      });
      return [...out];
    },
    lpTime: (sec) => `${Math.floor(sec / 60)}:${String(Math.floor(sec % 60)).padStart(2, '0')}`,
  };

  // ---------- 동작 ----------
  // 결과: { ok, msg, go } . msg 는 알림으로 띄우고, go 는 시안이 따라갈 곳(예: 밥이 없어 상점)
  const ACTS = {
    focusStart(s, p) {
      const min = Number(p.min) || s.focus.min || 25;
      s.focus.min = min;
      s.focus.on = true;
      s.focus.brk = null;
      s.focus.start = Date.now();
      s.focus.end = s.focus.start + min * MIN;
      s.quiet = true;
      s.pet.mood = 'thinking';
      return { ok: true, msg: `${min}분 집중을 시작했어요. 알림은 잠시 꺼 둘게요.` };
    },
    focusStop(s) {
      if (!s.focus.on) return { ok: false };
      s.focus.on = false;
      s.focus.lastAt = Date.now();
      s.quiet = false;
      s.pet.mood = 'idle';
      return { ok: true, msg: '집중을 멈췄어요. 괜찮아요, 잃는 건 없어요.' };
    },
    focusMin(s, p) {
      s.focus.min = Number(p.min) || 25;
      return { ok: true };
    },
    breakStart(s, p) {
      const m = Number(p.min) || 5;
      s.focus.brk = { min: m, start: Date.now(), end: Date.now() + m * MIN };
      return { ok: true, msg: `${m}분 쉬어요. 끝나면 불러 줄게요.` };
    },
    breakStop(s) {
      s.focus.brk = null;
      s.focus.lastAt = 0;
      return { ok: true };
    },
    quiet(s) {
      s.quiet = !s.quiet;
      return { ok: true, msg: s.quiet ? '조용히 할게요. 말풍선을 쉬어요.' : '다시 말을 걸게요.' };
    },
    todoAdd(s, p) {
      const text = String(p.text || '').trim().slice(0, 200);
      if (!text) return { ok: false, msg: '할 일을 먼저 적어 주세요.' };
      s.todos.unshift({ id: s.nextId++, text, done: false });
      return { ok: true, clear: true };
    },
    todoToggle(s, p) {
      const x = s.todos.find((t) => t.id === Number(p.id));
      if (!x) return { ok: false };
      x.done = !x.done;
      if (x.done) {
        s.coins += 5;
        s.pet.xp = Math.min(s.pet.need - 1, s.pet.xp + 5);
        s.fx.push('happy');
        return { ok: true, msg: `끝! +5 코인` };
      }
      s.coins -= 5;
      return { ok: true };
    },
    todoDel(s, p) {
      s.todos = s.todos.filter((t) => t.id !== Number(p.id));
      return { ok: true, msg: '할 일을 지웠어요.' };
    },
    todoClear(s) {
      const n = s.todos.filter((t) => t.done).length;
      s.todos = s.todos.filter((t) => !t.done);
      return { ok: true, msg: n ? `끝낸 할 일 ${n}개를 치웠어요.` : '치울 것이 없어요.' };
    },
    feed(s, p) {
      let key = p.food;
      if (!key) {
        const m = D.meals(s);
        key = m.length ? m[0].key : null;
      }
      if (!key || !(s.pantry[key] > 0)) return { ok: false, go: 'shop', msg: '밥이 없어요. 상점에서 사 주세요.' };
      if (s.pet.food >= 100) return { ok: false, msg: '지금은 배가 불러요.' };
      s.pantry[key]--;
      s.pet.food = Math.min(100, s.pet.food + (GAIN[key] || 20));
      s.fx.push('eat');
      return { ok: true, msg: `${food(key).name}을(를) 줬어요. 배부름 ${s.pet.food}%` };
    },
    buyFood(s, p) {
      const f = food(p.key);
      if (!f) return { ok: false };
      if (s.coins < f.price) return { ok: false, msg: '코인이 모자라요.' };
      s.coins -= f.price;
      s.pantry[f.key] = (s.pantry[f.key] || 0) + 1;
      return { ok: true, msg: `${f.name} 1개를 샀어요.` };
    },
    wear(s, p) {
      const c = costume(p.key);
      if (!c || !s.owned.has(c.key)) return { ok: false, msg: '먼저 사야 입을 수 있어요.' };
      if (s.worn[c.slot] === c.key) {
        delete s.worn[c.slot];
        return { ok: true, msg: `${c.name}을(를) 벗었어요.` };
      }
      if (c.slot === 'set') s.worn = {};
      else delete s.worn.set;
      s.worn[c.slot] = c.key;
      s.fx.push('happy');
      return { ok: true, msg: `${c.name}을(를) 입었어요.` };
    },
    unwear(s, p) {
      delete s.worn[p.slot];
      return { ok: true };
    },
    undressAll(s) {
      s.worn = {};
      return { ok: true, msg: '모두 벗었어요.' };
    },
    buy(s, p) {
      const c = costume(p.key);
      if (!c || s.owned.has(c.key)) return { ok: false };
      if (D.locked(s, c)) return { ok: false, msg: `Lv.${c.level}에 열려요.` };
      if (s.coins < c.price) return { ok: false, msg: `코인이 ${fmt(c.price - s.coins)} 모자라요.` };
      s.coins -= c.price;
      s.owned.add(c.key);
      if (p.wear) return { ...ACTS.wear(s, p), msg: `${c.name}을(를) 사서 입었어요.` };
      return { ok: true, msg: `${c.name}을(를) 샀어요.` };
    },
    fur(s, p) {
      if (!s.furs.has(p.key)) return { ok: false, msg: '아직 열리지 않은 털색이에요.' };
      s.pet.fur = p.key;
      return { ok: true };
    },
    outfitSave(s, p) {
      s.outfits[Number(p.n)] = { ...s.worn };
      return { ok: true, msg: `옷 ${Number(p.n) + 1}에 저장했어요.` };
    },
    outfitWear(s, p) {
      const o = s.outfits[Number(p.n)];
      if (!o) return { ok: false, msg: '저장한 옷이 없어요.' };
      s.worn = { ...o };
      s.fx.push('happy');
      return { ok: true };
    },
    questSwap(s) {
      if (s.questSwap) return { ok: false, msg: '퀘스트 바꾸기는 하루에 한 번이에요.' };
      s.questSwap = true;
      let k = 3;
      s.quests = s.quests.map((q) => (q.value >= q.target ? q : { ...QUEST_POOL[k++ % QUEST_POOL.length], id: q.id + 10, value: 0 }));
      return { ok: true, msg: '안 끝낸 퀘스트를 새로 바꿨어요.' };
    },
    goalTarget(s, p) {
      s.goal.target = clamp(Number(p.n) || s.goal.target, 10, 100000);
      s.settings.goalTarget = s.goal.target;
      return { ok: true };
    },
    setting(s, p) {
      let v = p.value;
      const def = SETTINGS.find((x) => x.key === p.key);
      if (def && def.type === 'switch') v = v === true || v === 'true' || v === 'on';
      if (def && (def.type === 'number' || def.type === 'range')) v = clamp(Number(v) || 0, def.min, def.max);
      s.settings[p.key] = v;
      if (p.key === 'petName') s.pet.name = String(v).slice(0, 12) || '미소';
      if (p.key === 'goalTarget') s.goal.target = v;
      if (p.key === 'goalOn') s.goal.on = v;
      if (p.key === 'goalUnit') s.goal.unit = v;
      if (p.key === 'focusMin') s.focus.min = Number(v);
      return { ok: true, msg: '저장했어요.' };
    },
    poke(s) {
      s.fx.push('happy');
      return { ok: true };
    },
    openNote(s, p) {
      const i = Number(p.note);
      if (!(i >= 0)) return { ok: false };
      s.note = i;
      return { ok: true, msg: `'${NOTES[i]}' 노트를 열어요.` };
    },
    lpToggle(s) {
      if (!s.lp) return { ok: false };
      s.lp.playing = !s.lp.playing;
      return { ok: true };
    },
    lpNext(s, p) {
      if (!s.lp) return { ok: false };
      const n = s.lp.tracks.length;
      s.lp.i = (s.lp.i + (Number(p.d) || 1) + n) % n;
      s.lp.pos = 0;
      return { ok: true };
    },
    lpRepeat(s) {
      if (!s.lp) return { ok: false };
      s.lp.repeat = { off: 'all', all: 'one', one: 'off' }[s.lp.repeat];
      return { ok: true, msg: { off: '반복 안 함', all: '모든 판 반복', one: '한 곡 반복' }[s.lp.repeat] };
    },
    // 옵시디언 쪽으로 넘기는 일 (시안에서는 무엇이 열리는지만 알려 준다)
    obs(s, p) {
      const M = {
        localGraph: '옵시디언의 로컬 그래프가 열려요.',
        graph: '옵시디언의 그래프 뷰가 열려요.',
        motions: '모션 고르는 창이 열려요.',
        folders: '셀 폴더를 고르는 목록이 열려요.',
        position: '고양이를 처음 자리로 옮겼어요.',
        welcome: '처음 안내가 다시 열려요.',
        news: '새 소식이 열려요.',
        reset: '실제로는 확인 글자를 적어야 지워져요. 시안에서는 지우지 않아요.',
        friends: '동네 친구 도감이 열려요.',
        workshop: '보물 공방이 열려요.',
        card: '자랑 카드 만들기가 열려요.',
        house: '하우스가 열려요.',
        lpAdd: '음악 파일을 고르는 창이 열려요.',
        orphans: '링크가 없는 노트 목록이 열려요.',
        dailyNote: '오늘 일일 노트가 열려요.',
        palette: '옵시디언 명령 팔레트에서도 같은 일을 할 수 있어요.',
      };
      return { ok: true, msg: M[p.cmd] || '옵시디언에서 열려요.' };
    },
    toast(s, p) {
      return { ok: true, msg: p.msg };
    },
  };

  // 시간이 흐르면 생기는 일 (집중이 끝남, LP 가 흐름)
  function tick(s) {
    let changed = false;
    const now = Date.now();
    if (s.focus.on && now >= s.focus.end) {
      s.focus.on = false;
      s.focus.lastAt = now;
      s.focus.today++;
      s.focus.todayMin += s.focus.min;
      s.coins += s.focus.min * 2;
      s.quiet = false;
      s.pet.mood = 'active';
      s.fx.push('happy');
      changed = { msg: `집중 끝! +${s.focus.min * 2} 코인` };
    }
    if (s.focus.brk && now >= s.focus.brk.end) {
      s.focus.brk = null;
      changed = { msg: '쉬는 시간이 끝났어요. 다시 해 볼까요?' };
    }
    if (s.lp && s.lp.playing) {
      s.lp.pos += 1 / s.lp.len;
      if (s.lp.pos >= 1) {
        s.lp.pos = 0;
        s.lp.i = (s.lp.i + 1) % s.lp.tracks.length;
        changed = changed || {};
      }
    }
    return changed;
  }

  W.VPD = Object.assign(D, { createState, ACTS, tick });
})(window);
