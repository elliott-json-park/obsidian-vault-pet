// 시안 10. 숫자판: 맨 위 계기 넷이 늘 보이고, 계기를 누르면 아래 판이 그 일로 바뀐다. 할 일 판은 늘 있다
VPW.draft({
  id: 'd10',
  no: 10,
  name: '숫자판',
  line: '목표, 집중, 배부름, 퀘스트를 큰 숫자 계기 넷으로 늘 보여 주는 안',
  idea: '상태는 숫자로 한눈에, 행동은 계기 바로 밑에. 계기 넷은 늘 보이고, 계기를 누르면 아래 판이 그 일의 자세한 내용으로 바뀐다. 할 일 판은 언제나 같이 있다.',
  pros: [
    '오늘 목표, 남은 집중 시간, 배부름, 퀘스트가 큰 숫자로 늘 보여요. 마우스를 올릴 필요가 없어요.',
    '집중 시작과 밥 주기는 계기 바로 아래 단추 한 번이에요.',
    '할 일은 홈 어디서나 보이고 바로 체크해요.',
    '자세한 내용은 계기를 눌러 같은 자리에서 바꿔 봐요. 화면이 위아래로 덜 길어져요.',
    '넓은 탭에서는 고른 판과 할 일 판이 나란히 놓여요.',
  ],
  cons: [
    '숫자가 많아 차갑게 느껴질 수 있어요. 귀여운 맛은 다른 시안보다 적어요.',
    '판이 바뀐다는 것을 처음에는 눌러 봐야 알아요. 고른 계기에 표시는 해 두었어요.',
    '고양이가 홈에서는 작은 머리 띠에만 있어요.',
  ],
  solves: ['P1', 'P2', 'P4', 'P5', 'P6', 'P7', 'P9', 'P10'],
  where: [
    '홈 계기 넷: 목표(퍼센트), 집중(분 또는 남은 시간, 바로 시작), 배부름(퍼센트, 바로 밥 주기), 퀘스트(끝낸 수)',
    '홈 판: 고른 계기의 자세한 내용 + 할 일(늘 보임)',
    '홈 아래: 노트 지도(한 줄 전체 폭), LP 한 줄',
    '고양이 탭: 입은 모습과 숫자, 옷장, 상점, 밥 세 칸. 친구와 공방은 맨 아래 입구',
    '기록 탭: 모은 숫자판, 최근 7일 표, 가까운 배지 순서',
    '설정 탭: 묶음마다 줄 긋기로 나눈 한 목록',
  ],
  news: ['작은 카드에 계기 넷과 할 일 체크 (새 기능)'],
  taste: '타일 대신 계기를 썼어요. 지난번에 고르지 않은 지금 하나만 보이기와 달리, 계기 넷과 할 일은 늘 보이고 자세한 판만 바뀌어요. 그래서 볼 것은 늘 그대로이고 스크롤만 줄어요.',
  mood: '어두운 쪽이 먼저인 계기판. 숯빛 바탕에 라임 숫자와 호박색 경고 하나. 밝은 쪽은 따뜻한 회색 종이에 짙은 초록 숫자. 고양이의 치즈색이 호박색과 같은 집안이라 어울려요.',
  screens: { home: { tab: 'home' }, cat: { tab: 'cat', seg: 'closet' }, records: { tab: 'rec' }, settings: { tab: 'set' }, shop: { tab: 'cat', seg: 'food' } },
  init(a) {
    a.ui.tab = 'home';
    a.ui.panel = null;
    a.ui.seg = 'closet';
  },
  render(a) {
    const { ui, icon } = a;
    const tabs = [['home', '홈', 'home'], ['cat', '고양이', 'catface'], ['rec', '기록', 'chart'], ['set', '설정', 'gear']];
    const body = { home, cat: catPage, rec: records, set: settings }[ui.tab] || home;
    return `<div class="app d10"><nav class="tabs" role="tablist" aria-label="하우스">${tabs.map(([k, l, ic]) => `<button role="tab" aria-selected="${ui.tab === k}" data-ui="tab=${k}">${icon(ic, 16)}<span>${l}</span></button>`).join('')}</nav>
      <main class="scroll" data-scroll="main-${ui.tab}">${body(a)}</main></div>`;
  },
  card(a) {
    const { s, D, esc, icon } = a;
    const f = s.focus;
    const t = D.openTodos(s)[0];
    return `<div class="d10 pcard">
      <div class="pc-h"><b>${esc(s.pet.name)}</b><span class="tnum muted">Lv.${s.pet.lv}</span><button class="btn ghost sm" data-act="obs" data-cmd="house">하우스 열기</button></div>
      <dl class="pc-g">${gaugeVals(a).map((g) => `<div><dt>${g.label}</dt><dd class="tnum ${g.warn ? 'warn' : ''}">${g.value}<small>${g.unit}</small></dd></div>`).join('')}</dl>
      <div class="pc-b">${f.on ? `<button class="btn main" data-act="focusStop">멈추기</button>` : `<button class="btn main" data-act="focusStart">${icon('hourglass', 16)}${f.min}분 집중 시작</button>`}<button class="btn" data-act="feed">${icon('ricebowl', 16)}밥 주기</button></div>
      ${t ? `<label class="chk"><input type="checkbox" data-act="todoToggle" data-id="${t.id}"><span class="box" aria-hidden="true"></span><span>${esc(t.text)}</span></label>` : '<p class="muted">남은 할 일이 없어요.</p>'}
    </div>`;
  },
});

function gaugeVals(a) {
  const { s, D } = a;
  const f = s.focus;
  const sec = f.on ? Math.max(0, Math.ceil((f.end - Date.now()) / 1000)) : 0;
  return [
    { k: 'goal', label: '오늘 목표', value: Math.round(D.goalPct(s) * 100), unit: '%', pct: D.goalPct(s) * 100, note: D.goalDone(s) ? '다 채웠어요' : `${a.fmt(D.goalLeft(s))}${D.unit(s)} 남음` },
    { k: 'focus', label: f.on ? '집중 남은 시간' : f.brk ? '쉬는 시간' : '집중', value: f.on ? `<span data-left="${f.end}">${D.leftText(f.end)}</span>` : f.brk ? `<span data-left="${f.brk.end}">${D.leftText(f.brk.end)}</span>` : f.min, unit: f.on || f.brk ? '' : '분', pct: f.on ? D.spanPct(f.start, f.end) : 0, note: f.on ? '말풍선은 쉬어요' : `오늘 ${f.today}번`, span: f.on ? [f.start, f.end] : null, live: f.on || f.brk },
    { k: 'food', label: '배부름', value: s.pet.food, unit: '%', pct: s.pet.food, note: D.foodWord(s.pet.food), warn: s.pet.food < 25 },
    { k: 'quest', label: '퀘스트', value: D.questsDone(s), unit: '/3', pct: (D.questsDone(s) / 3) * 100, note: D.questsDone(s) === 3 ? '오늘 다 했어요' : '힌트 보기' },
  ];
}
function todoRow(a, t) {
  return `<li class="${t.done ? 'done' : ''}"><label class="chk"><input type="checkbox" data-act="todoToggle" data-id="${t.id}" ${t.done ? 'checked' : ''}><span class="box" aria-hidden="true"></span><span class="tt">${a.esc(t.text)}</span></label></li>`;
}

// ---------- 홈 ----------
function home(a) {
  const { s, ui, D, esc, icon, fmt } = a;
  const f = s.focus;
  // 넓은 탭에서는 판 두 개가 나란히: 아무것도 안 골랐으면 퀘스트 판을 같이 보인다
  const pk = ui.panel || (a.wide ? 'quest' : null);
  const closeB = ui.panel ? '${closeB}' : '';
  const head = `<div class="who">${a.cat({ id: 'hero', px: 40 })}<b>${esc(s.pet.name)}</b><span class="tnum muted">Lv.${s.pet.lv}</span><span class="streak tnum">${icon('fire', 14)}${s.streak ? `${s.streak}일 연속` : '오늘이 첫날'}</span><span class="tnum coins">${icon('coin', 14)}${fmt(s.coins)}</span></div>`;
  const sub = {
    goal: '',
    focus: f.on ? `<button class="btn sm" data-act="focusStop">멈추기</button>` : f.brk ? `<button class="btn sm main" data-act="focusStart">다시 집중</button>` : `<button class="btn sm main" data-act="focusStart">${icon('hourglass', 14)}시작</button>`,
    food: `<button class="btn sm ${s.pet.food < 50 ? 'main' : ''}" data-act="feed">${icon('ricebowl', 14)}밥 주기</button>`,
    quest: '',
  };
  const gauges = `<div class="gauges">${gaugeVals(a).map((g) => `<div class="gauge g-${g.k} ${pk === g.k ? 'on' : ''} ${g.live ? 'live' : ''}">
      <button class="g-main" data-ui="panel=${ui.panel === g.k ? '' : g.k}" aria-expanded="${ui.panel === g.k}" aria-label="${g.label} 자세히 ${ui.panel === g.k ? '닫기' : '보기'}">
        <span class="g-l">${g.label}</span><span class="g-v tnum ${g.warn ? 'warn' : ''}">${g.value}<small>${g.unit}</small></span>
        <span class="g-bar"><i ${g.span ? a.span(g.span[0], g.span[1]) : `style="width:${g.pct}%"`}></i></span><span class="g-n">${esc(g.note)}</span></button>
      ${sub[g.k] ? `<div class="g-act">${sub[g.k]}</div>` : ''}</div>`).join('')}</div>`;

  const open = D.openTodos(s);
  const done = D.doneTodos(s);
  const todo = `<section class="pane p-todo" aria-labelledby="d10-todo"><header class="p-h"><h2 id="d10-todo">할 일 <span class="tnum muted">${open.length}</span></h2>${done.length ? `<button class="btn ghost sm" data-act="todoClear">끝낸 것 치우기</button>` : ''}</header>
    <form class="add" data-act="todoAdd" autocomplete="off"><input name="text" id="d10-add" maxlength="200" placeholder="할 일을 적고 Enter" aria-label="새 할 일"><button class="btn" type="submit">더하기</button></form>
    ${open.length ? `<ul class="todos">${open.map((t) => todoRow(a, t)).join('')}</ul>` : `<p class="empty">${s.todos.length ? `${icon('sparkle', 14)}할 일을 다 끝냈어요.` : '아직 할 일이 없어요. 위에 적어 보세요.'}</p>`}
    ${done.length ? `<p class="muted small">끝낸 것 ${done.length}개</p>` : ''}</section>`;

  let pane = '';
  if (pk === 'goal') {
    const days = ['월', '화', '수', '목', '금', '토', '오늘'];
    const max = Math.max(s.goal.target, ...s.week, 1);
    pane = `<section class="pane" aria-labelledby="d10-p"><header class="p-h"><h2 id="d10-p">오늘 목표</h2>${closeB}</header>
      <p class="big tnum"><b>${fmt(s.goal.value)}</b> / ${fmt(s.goal.target)}${D.unit(s)}</p>
      <table class="tbl"><tbody>${s.week.map((v, i) => `<tr class="${v >= s.goal.target ? 'ok' : ''}"><th scope="row">${days[i]}</th><td class="tnum">${fmt(v)}</td><td class="w"><span class="bar"><i style="width:${(v / max) * 100}%"></i></span></td><td>${v >= s.goal.target ? icon('check', 14) : ''}</td></tr>`).join('')}</tbody></table>
      <p class="muted small">연속 ${s.streak}일, 가장 길게 ${s.bestStreak}일</p>
      <div class="seg" role="group" aria-label="하루 목표">${[500, 1000, 2000, 3000].map((n) => `<button data-act="goalTarget" data-n="${n}" aria-pressed="${s.goal.target === n}">${fmt(n)}자</button>`).join('')}</div></section>`;
  } else if (pk === 'focus') {
    pane = `<section class="pane" aria-labelledby="d10-p"><header class="p-h"><h2 id="d10-p">집중</h2>${closeB}</header>
      ${f.on ? `<p class="big tnum"><b>${a.left(f.end)}</b> 남음</p><button class="btn" data-act="focusStop">멈추기</button>` : `<div class="seg" role="group" aria-label="집중 길이">${f.lengths.map((m) => `<button data-act="focusMin" data-min="${m}" aria-pressed="${m === f.min}">${m}분</button>`).join('')}</div><button class="btn main wide" data-act="focusStart">${icon('hourglass', 16)}${f.min}분 집중 시작</button>`}
      ${D.breakOffer(s) ? `<div class="row2">${f.breaks.map((m) => `<button class="btn" data-act="breakStart" data-min="${m}">${m}분 쉬기</button>`).join('')}</div>` : ''}${f.brk ? `<button class="btn" data-act="breakStop">쉬기 끝내기</button>` : ''}
      <table class="tbl"><tbody><tr><th scope="row">오늘 집중</th><td class="tnum">${f.today}번</td></tr><tr><th scope="row">오늘 시간</th><td class="tnum">${f.todayMin}분</td></tr><tr><th scope="row">끝내면</th><td class="tnum">${f.min * 2} 코인</td></tr></tbody></table>
      <button class="btn sm" data-act="quiet" aria-pressed="${s.quiet}">${icon(s.quiet ? 'bellOff' : 'bell', 14)}${s.quiet ? '조용히 하는 중' : '말풍선 켜짐'}</button></section>`;
  } else if (pk === 'food') {
    pane = `<section class="pane" aria-labelledby="d10-p"><header class="p-h"><h2 id="d10-p">밥</h2>${closeB}</header>
      <ul class="rows">${D.DATA.foods.map((x) => { const n = s.pantry[x.key] || 0; return `<li>${icon(x.key, 24)}<span class="rt">${esc(x.name)}</span><span class="tnum muted">${n}개</span>${n ? `<button class="btn sm" data-act="feed" data-food="${x.key}">주기</button>` : `<button class="btn sm" data-act="buyFood" data-key="${x.key}">${x.price} 코인</button>`}</li>`; }).join('')}</ul></section>`;
  } else if (pk === 'quest') {
    pane = `<section class="pane" aria-labelledby="d10-p"><header class="p-h"><h2 id="d10-p">퀘스트</h2>${closeB}</header>
      <ul class="quests">${s.quests.map((q) => { const done2 = q.value >= q.target; return `<li class="${done2 ? 'done' : ''}"><div class="q-top"><span class="q-l">${q.lvl}</span><b>${esc(q.text)}</b><span class="tnum">${fmt(q.value)}/${fmt(q.target)}</span></div><span class="bar"><i style="width:${Math.min(100, (q.value / q.target) * 100)}%"></i></span><p class="hint">${icon('bulb', 14)}${esc(q.hint)}</p></li>`; }).join('')}</ul>
      <button class="btn sm" data-act="questSwap" ${s.questSwap ? 'disabled' : ''}>${s.questSwap ? '오늘은 이미 바꿨어요' : '안 끝낸 퀘스트 바꾸기'}</button></section>`;
  }

  const map = `<section class="pane map" aria-labelledby="d10-map"><header class="p-h"><h2 id="d10-map">노트 지도</h2><span class="tnum muted">노트 ${s.vault.notes} 링크 ${s.vault.links}</span></header>
    ${s.note == null ? `<div class="map-empty"><b>열린 노트가 없어요</b><span>노트를 열면 이어진 노트가 여기 그려져요.</span></div>` : `${a.graph({ h: a.wide ? 220 : 170 })}<div class="row2"><button class="btn" data-act="obs" data-cmd="localGraph">로컬 그래프 열기</button><button class="btn" data-act="obs" data-cmd="graph">그래프 뷰 열기</button></div>`}</section>`;
  const lp = s.lp ? `<section class="lpbar" aria-label="LP">${a.lp({ cls: 'disc' + (s.lp.playing ? ' spin' : ''), hex: '#22261f' })}<div class="lp-t"><b>${esc(s.lp.tracks[s.lp.i])}</b><span class="bar thin"><i data-lp-pos style="width:${s.lp.pos * 100}%"></i></span></div>
      <button class="btn ghost ic" data-act="lpNext" data-d="-1" aria-label="이전 곡">${a.lpIcon('prev', 16)}</button><button class="btn main ic" data-act="lpToggle" aria-label="${s.lp.playing ? '일시 정지' : '재생'}">${a.lpIcon(s.lp.playing ? 'pause' : 'play', 16)}</button><button class="btn ghost ic" data-act="lpNext" data-d="1" aria-label="다음 곡">${a.lpIcon('next', 16)}</button></section>` : '';
  return `<div class="home">${head}${gauges}<div class="panes ${pane ? 'two' : ''}">${pane}${todo}</div>${map}${lp}</div>`;
}

// ---------- 고양이 ----------
function catPage(a) {
  const { s, ui, D, esc, icon, fmt } = a;
  const segs = [['closet', '옷장', 'ribbon'], ['shop', '상점', 'coin'], ['food', '밥', 'ricebowl']];
  const xp = Math.round((s.pet.xp / s.pet.need) * 100);
  const top = `<section class="pane cat-top"><div class="ct-cat">${a.cat({ id: 'big', px: a.wide ? 144 : 112 })}</div>
    <dl class="ct-n"><div><dt>레벨</dt><dd class="tnum">${s.pet.lv}</dd></div><div><dt>경험치</dt><dd class="tnum">${xp}<small>%</small></dd></div><div><dt>배부름</dt><dd class="tnum">${s.pet.food}<small>%</small></dd></div><div><dt>코인</dt><dd class="tnum">${fmt(s.coins)}</dd></div></dl></section>`;
  const tabs = `<div class="seg" role="tablist" aria-label="고양이">${segs.map(([k, l, ic]) => `<button role="tab" aria-selected="${ui.seg === k}" aria-pressed="${ui.seg === k}" data-ui="seg=${k}">${icon(ic, 14)}${l}</button>`).join('')}</div>`;
  let body;
  if (ui.seg === 'food') {
    body = `<ul class="rows">${D.DATA.foods.map((x) => { const n = s.pantry[x.key] || 0; return `<li>${icon(x.key, 24)}<span class="rt"><b>${esc(x.name)}</b><span class="muted">${x.group === 'meal' ? '밥' : '간식'}</span></span><span class="tnum muted">${n}개</span>${n ? `<button class="btn sm main" data-act="feed" data-food="${x.key}">주기</button>` : ''}<button class="btn sm" data-act="buyFood" data-key="${x.key}">${x.price} 코인 사기</button></li>`; }).join('')}</ul>`;
  } else {
    const shop = ui.seg === 'shop';
    const list = D.DATA.costumes.filter((c) => (shop ? !s.owned.has(c.key) : s.owned.has(c.key)));
    const bySlot = D.DATA.slots.map((k) => [k, list.filter((c) => c.slot === k)]).filter(([, l]) => l.length);
    body = bySlot.length
      ? bySlot.map(([k, l]) => `<h3 class="slot-h">${D.slotName(k)}${s.worn[k] && !shop ? `<button class="btn ghost sm" data-act="unwear" data-slot="${k}">${D.slotName(k)} 벗기</button>` : ''}</h3><ul class="rows">${l.map((c) => { const on = s.worn[c.slot] === c.key, lock = D.locked(s, c); return `<li class="${on ? 'on' : ''} ${lock ? 'locked' : ''}">${a.cat({ id: 'it-' + c.key, px: 48, acc: c.key, still: true })}<span class="rt"><b>${esc(c.name)}</b>${shop ? `<span class="muted tnum">${lock ? `Lv.${c.level}에 열려요` : `${fmt(c.price)} 코인`}</span>` : on ? '<span class="good">입는 중</span>' : ''}</span>
          ${shop ? (lock ? icon('lock', 16) : `<button class="btn sm" data-act="buy" data-key="${c.key}" data-wear="1">사서 입기</button>`) : `<button class="btn sm ${on ? '' : 'main'}" data-act="wear" data-key="${c.key}" aria-pressed="${on}">${on ? '벗기' : '입기'}</button>`}</li>`; }).join('')}</ul>`).join('')
      : `<p class="empty">${shop ? '살 옷을 다 샀어요.' : '아직 가진 옷이 없어요. 상점 칸에서 골라 보세요.'}</p>`;
  }
  const furs = `<div class="furs" role="group" aria-label="털색">${D.DATA.furs.map((f) => `<button class="fur ${s.pet.fur === f.key ? 'on' : ''}" data-act="fur" data-key="${f.key}" aria-pressed="${s.pet.fur === f.key}" ${s.furs.has(f.key) ? '' : 'disabled'} aria-label="털색 ${f.name}${s.furs.has(f.key) ? '' : `, Lv.${f.level}에 열림`}">${a.cat({ id: 'fur-' + f.key, px: 32, fur: f.key, acc: 'none', still: true })}</button>`).join('')}</div>`;
  return `<div class="page cat">${top}<div class="cat-r">${tabs}${ui.seg === 'closet' ? furs : ''}${body}
    <div class="row2"><button class="btn" data-act="obs" data-cmd="friends">${icon('paw', 16)}동네 친구 ${s.friends.met}/${s.friends.total}</button><button class="btn" data-act="obs" data-cmd="workshop">${icon('gem', 16)}보물 공방</button></div></div></div>`;
}

// ---------- 기록 ----------
function records(a) {
  const { s, D, esc, icon, fmt } = a;
  const st = s.stats;
  const nums = [['쓴 글자', st.chars], ['링크', st.links], ['새 노트', st.notes], ['집중', st.focus], ['끝낸 할 일', st.todos], ['배지', s.badgeDone]];
  const days = ['월', '화', '수', '목', '금', '토', '일'];
  const last7 = st.days.slice(-7);
  const max = Math.max(1, ...last7);
  const list = [...s.badges].sort((x, y) => (x.value >= x.target) - (y.value >= y.target) || y.value / y.target - x.value / x.target);
  return `<div class="page rec">
    <section class="pane"><header class="p-h"><h2>모은 숫자</h2><button class="btn main sm" data-act="obs" data-cmd="card">자랑 카드 만들기</button></header>
      <dl class="nums">${nums.map(([k, v]) => `<div><dt>${k}</dt><dd class="tnum">${fmt(v)}</dd></div>`).join('')}</dl></section>
    <section class="pane"><header class="p-h"><h2>최근 7일</h2></header>
      ${last7.length ? `<table class="tbl"><tbody>${last7.map((v, i) => `<tr><th scope="row">${days[i]}</th><td class="tnum">${fmt(v)}자</td><td class="w"><span class="bar"><i style="width:${(v / max) * 100}%"></i></span></td></tr>`).join('')}</tbody></table>` : '<p class="empty">아직 기록이 없어요. 쓰기 시작하면 하루마다 한 줄씩 생겨요.</p>'}</section>
    <section class="pane wide-2"><header class="p-h"><h2>배지 <span class="tnum muted">${s.badgeDone}/${s.badgeTotal}</span></h2></header>
      <table class="tbl badges"><tbody>${list.map((b) => { const done = b.value >= b.target; return `<tr class="${done ? 'ok' : ''}"><td class="ic">${icon(done ? 'medal' : 'lock', 18)}</td><th scope="row"><b>${esc(b.name)}</b><span class="muted">${esc(b.desc)}</span></th><td class="tnum r">${done ? esc(b.date) : `${Math.floor((b.value / b.target) * 100)}%`}</td></tr>`; }).join('')}</tbody></table></section>
  </div>`;
}

// ---------- 설정 ----------
function settings(a) {
  const { D, esc } = a;
  return `<div class="page set">${Object.entries(D.SETTING_GROUPS).map(([g, l]) => `<section class="pane"><header class="p-h"><h2>${esc(l)}</h2></header>
      ${D.SETTINGS.filter((x) => x.g === g).map((x) => `<div class="field"><label for="f-${x.key}"><b>${esc(x.label)}</b>${x.sub ? `<span class="muted">${esc(x.sub)}</span>` : ''}</label>${a.control(x)}</div>`).join('')}</section>`).join('')}
    <section class="pane"><header class="p-h"><h2>그 밖에</h2></header>${D.SETTING_MORE.map((m) => `<button class="row-btn ${m.danger ? 'danger' : ''}" data-act="${m.act}" data-cmd="${m.cmd}"><b>${esc(m.label)}</b>${m.sub ? `<span class="muted">${esc(m.sub)}</span>` : ''}</button>`).join('')}</section></div>`;
}
