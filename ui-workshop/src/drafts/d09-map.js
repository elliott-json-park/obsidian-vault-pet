// 시안 9. 지도 먼저: 노트 지도가 첫 화면 위를 크게 채우고, 바로 아래 큰 단추 셋
VPW.draft({
  id: 'd09',
  no: 9,
  name: '지도 먼저',
  line: '노트 지도를 맨 위에 크게 두고, 그 아래 큰 단추 셋으로 바로 일하는 안',
  idea: '옵시디언에서 사람이 늘 보는 것은 노트다. 그래서 지금 노트 주변 지도를 가장 먼저 보이고, 자주 하는 세 가지(집중, 할 일, 밥)는 지도 바로 아래 큰 단추로 둔다. 나머지 화면은 메뉴 하나에서 연다.',
  pros: [
    '지금 노트와 이어진 노트가 첫 화면에 크게 보여서, 점을 눌러 바로 옮겨 다닐 수 있어요.',
    '집중 시작과 밥 주기는 큰 단추 한 번이에요. 길이나 밥을 고르고 싶을 때만 아래 칸을 펼쳐요.',
    '할 일은 지도 아래 칸에 처음부터 펼쳐져 있어서 바로 체크해요.',
    '단추가 화면 폭을 셋으로 나눠 쓰니 휴대폰에서도 엄지로 누르기 쉬워요.',
    '메뉴 하나에 모든 곳이 그림과 함께 있어서 길을 잃지 않아요.',
  ],
  cons: [
    '고양이가 첫 화면에서 작아요. 고양이를 보러 오는 사람에게는 아쉬울 수 있어요.',
    '노트를 열지 않은 처음 설치에는 맨 위가 빈 지도 안내라 덜 살아 보여요.',
    '기록과 설정이 메뉴 안에 있어서 한 번 더 눌러야 해요.',
  ],
  solves: ['P1', 'P2', 'P4', 'P5', 'P6', 'P7', 'P9', 'P10'],
  where: [
    '홈 맨 위: 노트 지도(전체 폭, 크게), 로컬 그래프와 그래프 뷰',
    '홈 큰 단추 셋: 집중 시작(바로 시작), 할 일(아래 칸 펼침), 밥 주기(바로 줌)',
    '단추 아래 칸: 집중 길이와 쉬기, 할 일 목록, 밥 고르기 가운데 하나',
    '홈 아래: 오늘 목표 한 줄, 퀘스트 셋(힌트 펼침), LP 한 줄',
    '메뉴: 홈, 옷장과 상점, 밥, 기록, 설정, 친구, 공방',
    '옷장과 상점: 한 화면에 가진 것과 살 것을 같이, 위에 입은 모습',
  ],
  news: ['작은 카드에서 할 일 체크 (새 기능)'],
  taste: '지난번에는 타일 안에 노트 지도가 있었어요. 지도를 맨 위로 올린 것은 노트를 옮겨 다니는 일이 고양이를 돌보는 일보다 훨씬 잦기 때문이에요. 지도는 늘 그래프이고 한 줄 전체 폭을 써요.',
  mood: '먹색 잉크와 청록 하나. 그래프 뷰처럼 차분한 색이라 노트 지도가 주인공이 되고, 치즈색 고양이와 코스튬은 청록 옆에서 더 따뜻하게 보여요.',
  screens: { home: { page: 'home', tool: 'todo' }, cat: { page: 'cat', own: 'all' }, records: { page: 'rec' }, settings: { page: 'set', grp: 'cat' }, shop: { page: 'food' } },
  init(a) {
    a.ui.page = 'home';
    a.ui.tool = 'todo';
    a.ui.own = 'all';
    a.ui.slot = 'all';
    a.ui.grp = 'cat';
  },
  render(a) {
    const { ui } = a;
    const page = { home, cat: catPage, food: foodPage, rec: records, set: settings }[ui.page] || home;
    return `<div class="app d09">${page(a)}${ui.sheet === 'menu' ? menu(a) : ''}</div>`;
  },
  card(a) {
    const { s, D, esc, icon } = a;
    const f = s.focus;
    const t = D.openTodos(s)[0];
    return `<div class="d09 pcard">
      <div class="pc-h"><b>${esc(s.pet.name)}</b><span class="tnum muted">Lv.${s.pet.lv}</span><button class="btn ghost sm" data-act="obs" data-cmd="house">하우스 열기</button></div>
      <p class="pc-goal tnum">오늘 ${a.fmt(s.goal.value)} / ${a.fmt(s.goal.target)}${D.unit(s)}<span class="bar"><i style="width:${Math.round(D.goalPct(s) * 100)}%"></i></span></p>
      <div class="pc-acts">
        ${f.on ? `<button class="act on" data-act="focusStop">${icon('hourglass', 20)}<b class="tnum">${a.left(f.end)}</b><span>멈추기</span></button>` : `<button class="act main" data-act="focusStart">${icon('hourglass', 20)}<b>집중 시작</b><span>${f.min}분</span></button>`}
        <button class="act" data-act="feed">${icon('ricebowl', 20)}<b>밥 주기</b><span class="tnum">${s.pet.food}%</span></button>
      </div>
      ${t ? `<label class="chk"><input type="checkbox" data-act="todoToggle" data-id="${t.id}"><span class="box" aria-hidden="true"></span><span>${esc(t.text)}</span></label>` : '<p class="muted">남은 할 일이 없어요.</p>'}
    </div>`;
  },
});

// ---------- 공통 ----------
function bar(a, title, back = true) {
  const { icon, s, esc } = a;
  return `<header class="top">${back ? `<button class="btn ghost" data-ui="page=home">${icon('map', 16)}지도로</button><h1>${title}</h1>` : `<p class="who">${a.cat({ id: 'mini', px: 32 })}<b>${esc(s.pet.name)}</b><span class="tnum muted">Lv.${s.pet.lv}</span><span class="tnum muted coin">${icon('coin', 14)}${a.fmt(s.coins)}</span></p>`}
    <button class="btn menu-b" data-ui="sheet=menu" aria-haspopup="dialog">${icon('scroll', 16)}메뉴</button></header>`;
}
function todoRow(a, t) {
  return `<li class="${t.done ? 'done' : ''}"><label class="chk"><input type="checkbox" data-act="todoToggle" data-id="${t.id}" ${t.done ? 'checked' : ''}><span class="box" aria-hidden="true"></span><span class="tt">${a.esc(t.text)}</span></label></li>`;
}
function menu(a) {
  const { icon, s } = a;
  const items = [
    ['home', '홈', 'map', 'page=home;sheet='],
    ['cat', '옷장과 상점', 'ribbon', 'page=cat;sheet='],
    ['food', '밥과 간식', 'ricebowl', 'page=food;sheet='],
    ['rec', '기록', 'chart', 'page=rec;sheet='],
    ['set', '설정', 'gear', 'page=set;sheet='],
  ];
  return `<div class="scrim" data-ui="sheet="></div><section class="menu" role="dialog" aria-modal="true" aria-labelledby="d09-menu-h">
    <header><h2 id="d09-menu-h">어디로 갈까요</h2><button class="btn ghost" data-ui="sheet=">닫기</button></header>
    <div class="m-grid">${items.map(([k, l, ic, ui]) => `<button class="m-i ${a.ui.page === k ? 'on' : ''}" data-ui="${ui}">${icon(ic, 28)}<b>${l}</b></button>`).join('')}
      <button class="m-i" data-act="obs" data-cmd="friends">${icon('paw', 28)}<b>동네 친구</b><span class="muted tnum">${s.friends.met}/${s.friends.total}</span></button>
      <button class="m-i" data-act="obs" data-cmd="workshop">${icon('gem', 28)}<b>보물 공방</b><span class="muted tnum">${s.treasures.kinds}종</span></button>
    </div></section>`;
}

// ---------- 홈 ----------
function home(a) {
  const { s, ui, D, esc, icon, fmt } = a;
  const f = s.focus;
  const hero = s.note == null
    ? `<section class="hero empty" aria-label="노트 지도"><div class="he-in">${icon('map', 32)}<h2>아직 열린 노트가 없어요</h2><p>왼쪽에서 노트를 하나 열면, 그 노트와 이어진 노트들이 여기 지도로 그려져요.</p><button class="btn" data-act="obs" data-cmd="dailyNote">오늘 일일 노트 열기</button></div><p class="hero-foot muted tnum">볼트에 노트 ${s.vault.notes}개</p></section>`
    : `<section class="hero" aria-label="노트 지도"><div class="hero-h"><div><p class="muted">지금 노트</p><h2>${esc(D.NOTES[s.note])}</h2></div><p class="muted tnum">노트 ${s.vault.notes}개, 링크 ${s.vault.links}개</p></div>
        ${a.graph({ h: a.wide ? 330 : a.phone ? 280 : 300 })}
        <div class="hero-f"><span class="muted">점을 누르면 그 노트를 열어요</span><span class="hero-btns"><button class="btn sm" data-act="obs" data-cmd="localGraph">로컬 그래프</button><button class="btn sm" data-act="obs" data-cmd="graph">그래프 뷰</button></span></div></section>`;

  const open = D.openTodos(s);
  const focusBtn = f.on
    ? `<button class="act on" data-act="focusStop">${icon('hourglass', 22)}<b class="tnum">${a.left(f.end)}</b><span>멈추기</span></button>`
    : f.brk
      ? `<button class="act on" data-act="focusStart">${icon('hourglass', 22)}<b class="tnum">${a.left(f.brk.end)}</b><span>쉬는 중, 다시 집중</span></button>`
      : `<button class="act main" data-act="focusStart">${icon('hourglass', 22)}<b>집중 시작</b><span>${f.min}분</span></button>`;
  const acts = `<div class="acts" role="group" aria-label="자주 하는 일">
    <div class="ac">${focusBtn}<button class="opt ${ui.tool === 'focus' ? 'on' : ''}" data-ui="tool=${ui.tool === 'focus' ? '' : 'focus'}" aria-expanded="${ui.tool === 'focus'}">길이 바꾸기</button></div>
    <div class="ac"><button class="act ${ui.tool === 'todo' ? 'sel' : ''}" data-ui="tool=${ui.tool === 'todo' ? '' : 'todo'}" aria-expanded="${ui.tool === 'todo'}">${icon('check', 22)}<b>할 일</b><span class="tnum">${open.length ? `${open.length}개 남음` : '없음'}</span></button><span class="opt-sp" aria-hidden="true"></span></div>
    <div class="ac"><button class="act" data-act="feed">${icon('ricebowl', 22)}<b>밥 주기</b><span class="tnum">배부름 ${s.pet.food}%</span></button><button class="opt ${ui.tool === 'feed' ? 'on' : ''}" data-ui="tool=${ui.tool === 'feed' ? '' : 'feed'}" aria-expanded="${ui.tool === 'feed'}">밥 고르기</button></div>
  </div>`;

  let panel = '';
  if (ui.tool === 'focus')
    panel = `<section class="panel" aria-label="집중 길이"><div class="seg" role="group" aria-label="집중 길이">${f.lengths.map((m) => `<button data-act="focusMin" data-min="${m}" aria-pressed="${m === f.min}">${m}분</button>`).join('')}</div>
      ${D.breakOffer(s) || f.brk ? `<div class="row2">${f.brk ? '<button class="btn" data-act="breakStop">쉬기 끝내기</button>' : f.breaks.map((m) => `<button class="btn" data-act="breakStart" data-min="${m}">${m}분 쉬기</button>`).join('')}</div>` : ''}
      <div class="p-row"><span class="muted">${f.today ? `오늘 ${f.today}번, ${f.todayMin}분 집중했어요` : `끝까지 하면 ${f.min * 2} 코인`}</span><button class="btn sm" data-act="quiet" aria-pressed="${s.quiet}">${icon(s.quiet ? 'bellOff' : 'bell', 16)}${s.quiet ? '조용히 하는 중' : '말풍선 켜짐'}</button></div></section>`;
  if (ui.tool === 'todo') {
    const done = D.doneTodos(s);
    panel = `<section class="panel" aria-label="할 일"><form class="add" data-act="todoAdd" autocomplete="off"><input name="text" id="d09-add" maxlength="200" placeholder="할 일을 적고 Enter" aria-label="새 할 일"><button class="btn" type="submit">더하기</button></form>
      ${open.length ? `<ul class="todos">${open.map((t) => todoRow(a, t)).join('')}</ul>` : `<p class="empty">${s.todos.length ? `${icon('sparkle', 14)}오늘 할 일을 다 끝냈어요.` : '할 일이 아직 없어요. 위에 하나 적어 보세요.'}</p>`}
      ${done.length ? `<div class="p-row"><span class="muted tnum">끝낸 것 ${done.length}개</span><button class="btn sm ghost" data-act="todoClear">끝낸 것 치우기</button></div>` : ''}</section>`;
  }
  if (ui.tool === 'feed')
    panel = `<section class="panel" aria-label="밥 고르기"><ul class="foods">${D.DATA.foods.filter((x) => x.group === 'meal' || s.pantry[x.key]).map((x) => { const n = s.pantry[x.key] || 0; return `<li>${icon(x.key, 26)}<span class="ft"><b>${esc(x.name)}</b><span class="muted tnum">${n}개</span></span>${n ? `<button class="btn sm main" data-act="feed" data-food="${x.key}">주기</button>` : `<button class="btn sm" data-act="buyFood" data-key="${x.key}">${icon('coin', 14)}${x.price} 사기</button>`}</li>`; }).join('')}</ul></section>`;

  const g = s.goal;
  const pct = Math.round(D.goalPct(s) * 100);
  const goal = `<section class="line goal"><div class="l-h"><h2>오늘 목표</h2><span class="tnum"><b>${fmt(g.value)}</b> / ${fmt(g.target)}${D.unit(s)}</span></div><span class="bar"><i style="width:${pct}%"></i></span>
    <p class="l-sub">${D.goalDone(s) ? `<span class="good">${icon('check', 14)}다 채웠어요. +${g.coins} 코인</span>` : `<span class="muted">${fmt(D.goalLeft(s))}${D.unit(s)} 남았어요</span>`}<span class="streak">${icon('fire', 14)}${s.streak ? `${s.streak}일 연속` : '오늘이 첫날'}</span></p></section>`;
  const qOpen = ui.hint === '1';
  const quests = `<section class="line"><div class="l-h"><h2>퀘스트 <span class="muted tnum">${D.questsDone(s)}/3</span></h2><button class="btn sm ghost" data-ui="hint=${qOpen ? '' : '1'}" aria-expanded="${qOpen}">${qOpen ? '힌트 접기' : '힌트 보기'}</button></div>
    <ul class="quests">${s.quests.map((q) => { const done = q.value >= q.target; return `<li class="${done ? 'done' : ''}"><span class="q-t">${esc(q.text)}</span><span class="tnum q-n">${done ? icon('check', 14) : `${fmt(q.value)}/${fmt(q.target)}`}</span><span class="bar thin"><i style="width:${Math.min(100, (q.value / q.target) * 100)}%"></i></span>${qOpen ? `<p class="hint">${icon('bulb', 14)}${esc(q.hint)}</p>` : ''}</li>`; }).join('')}</ul>
    ${qOpen ? `<button class="btn sm" data-act="questSwap" ${s.questSwap ? 'disabled' : ''}>${s.questSwap ? '오늘은 이미 바꿨어요' : '안 끝낸 퀘스트 바꾸기'}</button>` : ''}</section>`;
  const lp = s.lp ? `<section class="lpbar" aria-label="LP">${a.lp({ cls: 'disc' + (s.lp.playing ? ' spin' : ''), hex: '#123c3a' })}<div class="lp-t"><b>${esc(s.lp.tracks[s.lp.i])}</b><span class="bar thin"><i data-lp-pos style="width:${s.lp.pos * 100}%"></i></span></div>
      <button class="btn ghost ic" data-act="lpNext" data-d="-1" aria-label="이전 곡">${a.lpIcon('prev', 16)}</button><button class="btn main ic" data-act="lpToggle" aria-label="${s.lp.playing ? '일시 정지' : '재생'}">${a.lpIcon(s.lp.playing ? 'pause' : 'play', 16)}</button><button class="btn ghost ic" data-act="lpNext" data-d="1" aria-label="다음 곡">${a.lpIcon('next', 16)}</button></section>` : '';
  return `${bar(a, '', false)}<main class="scroll" data-scroll="home">${hero}<div class="work">${acts}${panel}</div><div class="below">${goal}${quests}${lp}</div></main>`;
}

// ---------- 옷장과 상점 ----------
function catPage(a) {
  const { s, ui, D, esc, icon, fmt } = a;
  const slots = ['all', ...D.DATA.slots];
  const list = D.DATA.costumes.filter((c) => (ui.slot === 'all' || c.slot === ui.slot) && (ui.own !== 'mine' || s.owned.has(c.key)) && (ui.own !== 'shop' || !s.owned.has(c.key)));
  const worn = D.DATA.slots.filter((k) => s.worn[k]);
  return `${bar(a, '옷장과 상점')}<main class="scroll" data-scroll="cat"><div class="page dress">
    <section class="stage-c"><div class="sc-cat">${a.cat({ id: 'hero', px: a.wide ? 160 : 104 })}</div>
      <div class="sc-side"><p class="tnum wallet">${icon('coin', 16)}<b>${fmt(s.coins)}</b> 코인</p>
        <div class="worn">${worn.length ? worn.map((k) => `<button class="tag" data-act="unwear" data-slot="${k}" aria-label="${D.slotName(k)} ${esc(D.costume(s.worn[k]) ? D.costume(s.worn[k]).name : '')} 벗기">${esc(D.costume(s.worn[k]) ? D.costume(s.worn[k]).name : s.worn[k])}<span class="x">벗기</span></button>`).join('') : '<span class="muted">아무것도 안 입었어요</span>'}</div>
        ${worn.length ? '<button class="btn sm ghost" data-act="undressAll">모두 벗기</button>' : ''}
        <div class="furs" role="group" aria-label="털색">${D.DATA.furs.map((f) => `<button class="fur ${s.pet.fur === f.key ? 'on' : ''}" data-act="fur" data-key="${f.key}" aria-pressed="${s.pet.fur === f.key}" ${s.furs.has(f.key) ? '' : 'disabled'} aria-label="털색 ${f.name}${s.furs.has(f.key) ? '' : `, Lv.${f.level}에 열림`}">${a.cat({ id: 'fur-' + f.key, px: 32, fur: f.key, acc: 'none', still: true })}</button>`).join('')}</div></div></section>
    <div class="filters"><div class="seg own" role="group" aria-label="보기">${[['all', '전부'], ['mine', '가진 것'], ['shop', '살 것']].map(([k, l]) => `<button data-ui="own=${k}" aria-pressed="${ui.own === k}">${l}</button>`).join('')}</div>
      <div class="chips" role="group" aria-label="부위">${slots.map((k) => `<button class="chip" data-ui="slot=${k}" aria-pressed="${ui.slot === k}">${k === 'all' ? '모든 부위' : D.slotName(k)}</button>`).join('')}</div></div>
    <ul class="items">${list.map((c) => { const own = s.owned.has(c.key), on = s.worn[c.slot] === c.key, lock = D.locked(s, c); return `<li class="${on ? 'on' : ''} ${lock ? 'locked' : ''}">${a.cat({ id: 'it-' + c.key, px: 72, acc: c.key, still: true })}<b>${esc(c.name)}</b><span class="muted">${D.slotName(c.slot)}</span>
      ${own ? `<button class="btn sm ${on ? '' : 'main'}" data-act="wear" data-key="${c.key}" aria-pressed="${on}">${on ? '벗기' : '입기'}</button>` : lock ? `<span class="lock">${icon('lock', 14)}Lv.${c.level}에 열려요</span>` : `<button class="btn sm" data-act="buy" data-key="${c.key}" data-wear="1">${icon('coin', 14)}${fmt(c.price)} 사서 입기</button>`}</li>`; }).join('') || '<li class="empty">여기에 맞는 옷이 없어요.</li>'}</ul>
  </div></main>`;
}
function foodPage(a) {
  const { s, D, esc, icon } = a;
  return `${bar(a, '밥과 간식')}<main class="scroll" data-scroll="food"><div class="page">
    <section class="stage-c small"><div class="sc-cat">${a.cat({ id: 'hero', px: 96 })}</div><div class="sc-side"><p class="big tnum"><b>${s.pet.food}%</b> ${D.foodWord(s.pet.food)}</p><span class="bar"><i style="width:${s.pet.food}%"></i></span><p class="muted">배가 고파도 벌은 없어요. 밥을 주면 고양이가 바닥에서 먹어요.</p><p class="tnum wallet">${icon('coin', 16)}<b>${a.fmt(s.coins)}</b> 코인</p></div></section>
    <ul class="foods big">${D.DATA.foods.map((x) => { const n = s.pantry[x.key] || 0; return `<li>${icon(x.key, 28)}<span class="ft"><b>${esc(x.name)}</b><span class="muted tnum">${x.group === 'meal' ? '밥' : '간식'}, ${n}개 있어요</span></span>${n ? `<button class="btn sm main" data-act="feed" data-food="${x.key}">주기</button>` : ''}<button class="btn sm" data-act="buyFood" data-key="${x.key}">${icon('coin', 14)}${x.price} 사기</button></li>`; }).join('')}</ul></div></main>`;
}

// ---------- 기록 ----------
function records(a) {
  const { s, D, esc, icon, fmt } = a;
  const st = s.stats;
  const max = Math.max(1, ...st.days);
  const near = s.badges.filter((b) => b.value < b.target).sort((x, y) => y.value / y.target - x.value / x.target).slice(0, 4);
  const got = s.badges.filter((b) => b.value >= b.target);
  const xpSum = st.xp ? st.xp.reduce((n, x) => n + x[1], 0) : 0;
  return `${bar(a, '기록')}<main class="scroll" data-scroll="rec"><div class="page rec">
    <section class="line"><div class="l-h"><h2>모은 것</h2><button class="btn sm main" data-act="obs" data-cmd="card">자랑 카드 만들기</button></div>
      <div class="bignums">${[['쓴 글자', st.chars], ['링크', st.links], ['새 노트', st.notes], ['집중', st.focus], ['할 일', st.todos], ['연속', s.streak]].map(([k, v]) => `<div><b class="tnum">${fmt(v)}</b><span class="muted">${k}${k === '연속' ? ' 일' : ''}</span></div>`).join('')}</div></section>
    <section class="line"><div class="l-h"><h2>최근 14일</h2>${st.days.length ? `<span class="muted tnum">가장 많이 ${fmt(max)}자</span>` : ''}</div>
      ${st.days.length ? `<div class="days" role="img" aria-label="최근 14일 동안 쓴 글자">${st.days.map((v) => `<i style="height:${Math.max(4, (v / max) * 100)}%"></i>`).join('')}</div>` : '<p class="empty">아직 쓴 기록이 없어요. 오늘 노트에 한 줄 적어 보세요.</p>'}</section>
    ${st.xp ? `<section class="line"><div class="l-h"><h2>경험치는 어디서</h2></div><div class="xpbar" role="img" aria-label="경험치 출처">${st.xp.map(([k, v], i) => `<i class="x${i}" style="flex:${v}"></i>`).join('')}</div>
      <ul class="xpleg">${st.xp.map(([k, v], i) => `<li><i class="x${i}" aria-hidden="true"></i>${esc(k)} <span class="muted tnum">${Math.round((v / xpSum) * 100)}%</span></li>`).join('')}</ul></section>` : ''}
    <section class="line"><div class="l-h"><h2>곧 받을 배지</h2><span class="muted tnum">${s.badgeDone}/${s.badgeTotal}</span></div>
      <ul class="badges">${near.map((b) => `<li>${icon('lock', 20)}<span class="bt"><b>${esc(b.name)}</b><span class="muted">${esc(b.desc)}</span><span class="bar thin"><i style="width:${(b.value / b.target) * 100}%"></i></span></span><span class="tnum muted">${fmt(b.value)}/${fmt(b.target)}</span></li>`).join('')}</ul></section>
    <section class="line"><div class="l-h"><h2>받은 배지</h2><span class="muted tnum">${got.length}개 보임</span></div>
      ${got.length ? `<ul class="badges">${got.map((b) => `<li>${icon('medal', 20)}<span class="bt"><b>${esc(b.name)}</b><span class="muted">${esc(b.desc)}, ${esc(b.reward)}</span></span><span class="muted">${esc(b.date)}</span></li>`).join('')}</ul>` : '<p class="empty">아직 받은 배지가 없어요. 첫 글자를 쓰면 바로 하나 받아요.</p>'}</section>
  </div></main>`;
}

// ---------- 설정 ----------
function settings(a) {
  const { ui, D, esc } = a;
  const groups = [...Object.entries(D.SETTING_GROUPS), ['more', '그 밖에']];
  const g = ui.grp || 'cat';
  const body = g === 'more'
    ? D.SETTING_MORE.map((m) => `<button class="row-btn ${m.danger ? 'danger' : ''}" data-act="${m.act}" data-cmd="${m.cmd}"><b>${esc(m.label)}</b>${m.sub ? `<span class="muted">${esc(m.sub)}</span>` : ''}</button>`).join('')
    : D.SETTINGS.filter((x) => x.g === g).map((x) => `<div class="field"><label for="f-${x.key}"><b>${esc(x.label)}</b>${x.sub ? `<span class="muted">${esc(x.sub)}</span>` : ''}</label>${a.control(x)}</div>`).join('');
  return `${bar(a, '설정')}<main class="scroll" data-scroll="set-${g}"><div class="page setp">
    <nav class="gnav" aria-label="설정 묶음">${groups.map(([k, l]) => `<button data-ui="grp=${k}" aria-pressed="${g === k}">${esc(l)}</button>`).join('')}</nav>
    <section class="line fields" aria-label="${esc(groups.find((x) => x[0] === g)[1])}">${body}</section></div></main>`;
}
