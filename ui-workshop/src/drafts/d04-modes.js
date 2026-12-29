// 시안 4. 두 갈래: 맨 위 큰 스위치로 글쓰기와 고양이를 나누고, 기록과 설정은 옆 서랍
VPW.draft({
  id: 'd04',
  no: 4,
  name: '두 갈래',
  line: '하우스를 글쓰기와 고양이 두 갈래로만 나누고, 기록과 설정은 옆 서랍으로 뺀 안',
  idea: '하우스에서 하는 일은 결국 둘이다. 글을 쓰려고 오거나, 고양이를 돌보러 온다. 맨 위 큰 스위치 하나로 이 둘만 고르게 하고, 자주 안 여는 기록과 설정은 머리의 아이콘 두 개로 옆에서 꺼낸다.',
  pros: [
    '고를 것이 둘뿐이라 어디에 무엇이 있는지 헷갈리지 않아요.',
    '머리 띠에 배부름, 연속, 코인이 늘 보이고, 배부름 칩을 누르면 바로 밥을 줘요.',
    '옷장과 상점이 한 목록이에요. 가진 옷이 먼저, 살 수 있는 옷이 그 뒤에 이어져서 오가지 않아요.',
    '자세히는 그 자리에서 아래로 펼쳐져요. 다른 곳으로 가지 않아 길을 잃지 않아요.',
    '기록과 설정은 서랍이라 닫으면 보던 자리 그대로예요.',
  ],
  cons: [
    '글쓰기 쪽이 한 줄로 길어서 사이드바에서는 노트 지도까지 스크롤해야 해요.',
    '기록과 설정이 아이콘 두 개라 처음에는 눈에 덜 띄어요.',
    '펼친 곳이 여럿이면 화면이 길어져서, 한 번에 하나만 펼치게 했어요.',
  ],
  solves: ['P1', 'P2', 'P3', 'P4', 'P5', 'P6', 'P8', 'P10'],
  where: [
    '머리 띠: 고양이, 이름, Lv, 경험치, 배부름 칩(누르면 밥), 연속 칩(누르면 기록), 코인 칩(누르면 상점), 기록과 설정 아이콘',
    '글쓰기: 집중, 오늘 목표, 할 일, 퀘스트, 노트 지도, LP. 자세히는 제자리 펼침',
    '고양이: 돌보기(밥 주기, 밥 사기), 꾸미기(옷장과 상점이 한 목록), 친구와 공방 입구',
    '기록 서랍: 요약 숫자, 14일 막대, 배지',
    '설정 서랍: 묶음 칩으로 고르고 그 묶음만 보기',
    '작은 카드: 배부름과 밥, 목표, 집중 시작, 하우스 열기',
  ],
  news: [],
  taste: '지난번에 고른 아이콘 탭 넷 대신 스위치 둘과 아이콘 둘이에요. 고르는 수를 줄여서 더 미니멀하게 했어요. 홈은 타일 대신 위에서 아래로 읽는 묶음이에요.',
  mood: '세이지 초록과 오트밀이에요. 둘 다 채도가 낮아 픽셀 고양이와 코스튬의 진한 색이 주인공이 돼요. 종이처럼 차분해서 글 쓰는 화면 옆에 두어도 눈이 덜 피곤해요.',
  screens: { home: { mode: 'write' }, cat: { mode: 'cat' }, records: { mode: 'write', drawer: 'rec' }, settings: { mode: 'write', drawer: 'set' }, shop: { mode: 'cat', slot: 'all' } },
  init(a) {
    a.ui.mode = 'write';
    a.ui.slot = 'all';
    a.ui.sg = 'cat';
  },
  render(a) {
    const { s, ui, D, esc, icon, fmt } = a;
    const xp = Math.round((s.pet.xp / s.pet.need) * 100);
    const head = `<header class="band">
      <button class="cat-btn" data-act="poke" aria-label="${esc(s.pet.name)} 쓰다듬기">${a.cat({ id: 'hero', px: 52 })}</button>
      <div class="who"><p><b>${esc(s.pet.name)}</b> <span class="lv tnum">Lv.${s.pet.lv}</span></p><span class="bar xp" role="progressbar" aria-label="경험치" aria-valuenow="${xp}" aria-valuemin="0" aria-valuemax="100"><i style="width:${xp}%"></i></span></div>
      <div class="hicons"><button class="hi ${ui.drawer === 'rec' ? 'on' : ''}" data-ui="drawer=${ui.drawer === 'rec' ? '' : 'rec'}" aria-expanded="${ui.drawer === 'rec'}" aria-label="기록 ${ui.drawer === 'rec' ? '닫기' : '열기'}">${icon('chart', 18)}<span>기록</span></button><button class="hi ${ui.drawer === 'set' ? 'on' : ''}" data-ui="drawer=${ui.drawer === 'set' ? '' : 'set'}" aria-expanded="${ui.drawer === 'set'}" aria-label="설정 ${ui.drawer === 'set' ? '닫기' : '열기'}">${icon('gear', 18)}<span>설정</span></button></div>
      <div class="chips">
        <button class="chip ${s.pet.food < 25 ? 'hungry' : ''}" data-act="feed">${icon('ricebowl', 14)}배부름 <b class="tnum">${s.pet.food}%</b><span class="go">밥 주기</span></button>
        <button class="chip" data-ui="drawer=${ui.drawer === 'rec' ? '' : 'rec'}">${icon('fire', 14)}연속 <b class="tnum">${s.streak}일</b></button>
        <button class="chip" data-ui="mode=cat;slot=all;drawer=">${icon('coin', 14)}<b class="tnum">${fmt(s.coins)}</b></button>
      </div></header>`;
    const sw = `<div class="switch" role="tablist" aria-label="갈래">${[['write', '글쓰기', 'scroll'], ['cat', '고양이', 'catface']].map(([k, l, ic]) => `<button role="tab" aria-selected="${ui.mode === k}" data-ui="mode=${k};open=" data-k="mode-${k}">${icon(ic, 18)}${l}</button>`).join('')}</div>`;
    return `<div class="app d04">${head}${sw}
      <main class="scroll" data-scroll="m-${ui.mode}">${ui.mode === 'cat' ? catMode(a) : writeMode(a)}</main>
      ${ui.drawer ? drawer(a) : ''}</div>`;
  },
  card(a) {
    const { s, D, esc, icon, fmt } = a;
    const f = s.focus;
    const pct = Math.round(D.goalPct(s) * 100);
    return `<div class="d04 pcard">
      <div class="pc-h"><b>${esc(s.pet.name)}</b><span class="lv tnum">Lv.${s.pet.lv}</span><button class="btn ghost sm" data-act="obs" data-cmd="house">하우스 열기</button></div>
      <div class="chips"><button class="chip" data-act="feed">${icon('ricebowl', 14)}배부름 <b class="tnum">${s.pet.food}%</b><span class="go">밥 주기</span></button><span class="chip ro">목표 <b class="tnum">${pct}%</b></span></div>
      ${f.on ? `<button class="btn main" data-act="focusStop"><span class="tnum">${a.left(f.end)}</span>남음, 멈추기</button>` : `<button class="btn main" data-act="focusStart">${icon('hourglass', 16)}${f.min}분 집중 시작</button>`}
    </div>`;
  },
});

// ---------- 글쓰기 ----------
function sec(a, id, title, aside, body, more) {
  const open = a.ui.open === id;
  return `<section class="sec s-${id} ${open ? 'open' : ''}" aria-labelledby="d04-${id}"><div class="sec-h"><h2 id="d04-${id}">${title}</h2>${aside || ''}${more ? `<button class="btn ghost sm" data-ui="open=${open ? '' : id}" aria-expanded="${open}">${open ? '접기' : more}</button>` : ''}</div>${body}${open && a._more ? `<div class="more">${a._more}</div>` : ''}</section>`;
}
function todoRow(a, t) {
  return `<li class="${t.done ? 'done' : ''}"><label class="chk"><input type="checkbox" data-act="todoToggle" data-id="${t.id}" ${t.done ? 'checked' : ''}><span class="box" aria-hidden="true"></span><span class="tt">${a.esc(t.text)}</span></label></li>`;
}
function writeMode(a) {
  const { s, ui, D, esc, icon, fmt } = a;
  const f = s.focus;
  let fb;
  if (f.on) fb = `<div class="run"><p class="tnum big">${a.left(f.end)}</p><div class="run-r"><span class="bar"><i ${a.span(f.start, f.end)}></i></span><p class="muted">집중하는 중이에요. 말풍선은 쉬어요.</p></div><button class="btn" data-act="focusStop">멈추기</button></div>`;
  else if (f.brk) fb = `<div class="run"><p class="tnum big">${a.left(f.brk.end)}</p><div class="run-r"><span class="bar"><i ${a.span(f.brk.start, f.brk.end)}></i></span><p class="muted">${f.brk.min}분 쉬는 중</p></div><button class="btn" data-act="breakStop">쉬기 끝</button><button class="btn" data-act="focusStart">다시 집중</button></div>`;
  else fb = `<div class="fgo"><div class="seg" role="group" aria-label="집중 길이">${f.lengths.map((m) => `<button data-act="focusMin" data-min="${m}" aria-pressed="${m === f.min}">${m}분</button>`).join('')}</div><button class="btn main" data-act="focusStart">${icon('hourglass', 16)}집중 시작</button></div>
    ${D.breakOffer(s) ? `<div class="brk">${f.breaks.map((m) => `<button class="btn sm" data-act="breakStart" data-min="${m}">${m}분 쉬기</button>`).join('')}</div>` : ''}`;
  const focus = sec(a, 'focus', f.on ? '집중 중' : f.brk ? '쉬는 중' : '집중', `<span class="muted tnum">${f.today ? `오늘 ${f.today}번, ${f.todayMin}분` : `끝내면 ${f.min * 2} 코인`}</span>`, fb);

  const pct = Math.round(D.goalPct(s) * 100);
  const days = ['월', '화', '수', '목', '금', '토', '오늘'];
  const max = Math.max(s.goal.target, ...s.week, 1);
  a._more = ui.open === 'goal' ? `<ul class="wk">${s.week.map((v, i) => `<li class="${v >= s.goal.target ? 'on' : ''}"><span>${days[i]}</span><span class="bar"><i style="width:${(v / max) * 100}%"></i></span><b class="tnum">${fmt(v)}</b></li>`).join('')}</ul><p class="muted">가장 길게 ${s.bestStreak}일 이어 썼어요.</p><div class="brk">${[500, 1000, 2000].map((n) => `<button class="btn sm" data-act="goalTarget" data-n="${n}" aria-pressed="${s.goal.target === n}">하루 ${fmt(n)}자</button>`).join('')}</div>` : '';
  const goal = sec(a, 'goal', '오늘 목표', '', `<div class="gl"><p class="tnum"><b>${fmt(s.goal.value)}</b> / ${fmt(s.goal.target)}${D.unit(s)}</p><span class="muted">${D.goalDone(s) ? `다 채웠어요. +${s.goal.coins} 코인` : `${fmt(D.goalLeft(s))}${D.unit(s)} 남았어요`}</span></div><span class="bar thick" role="progressbar" aria-label="오늘 목표" aria-valuenow="${pct}" aria-valuemin="0" aria-valuemax="100"><i style="width:${pct}%"></i></span>`, '주간 보기');

  const open = D.openTodos(s), done = D.doneTodos(s);
  a._more = ui.open === 'todo' ? `${open.length > 3 ? `<ul class="todos">${open.slice(3).map((t) => todoRow(a, t)).join('')}</ul>` : ''}${done.length ? `<p class="sub-h">끝낸 것 ${done.length}개</p><ul class="todos">${done.map((t) => todoRow(a, t)).join('')}</ul><button class="btn sm" data-act="todoClear">끝낸 것 치우기</button>` : '<p class="muted">끝낸 할 일이 아직 없어요.</p>'}` : '';
  const todo = sec(a, 'todo', `할 일 <span class="muted tnum">${open.length}</span>`, '', `<form class="add" data-act="todoAdd" autocomplete="off"><input name="text" id="d04-add" maxlength="200" placeholder="할 일을 적고 Enter" aria-label="새 할 일"><button class="btn" type="submit">더하기</button></form>
    ${open.length ? `<ul class="todos">${open.slice(0, 3).map((t) => todoRow(a, t)).join('')}</ul>` : `<p class="muted">${s.todos.length ? '할 일을 다 끝냈어요.' : '아직 할 일이 없어요.'}</p>`}`, open.length > 3 ? `${open.length - 3}개 더` : '끝낸 것');

  a._more = ui.open === 'quest' ? `<ul class="hints">${s.quests.map((q) => `<li>${icon('bulb', 14)}<span><b>${esc(q.text)}</b> ${esc(q.hint)}</span></li>`).join('')}</ul><button class="btn sm" data-act="questSwap" ${s.questSwap ? 'disabled' : ''}>${s.questSwap ? '오늘은 바꿨어요' : '안 끝낸 퀘스트 바꾸기'}</button>` : '';
  const quest = sec(a, 'quest', `퀘스트 <span class="muted tnum">${D.questsDone(s)}/3</span>`, '', `<ul class="qs">${s.quests.map((q) => { const dn = q.value >= q.target; return `<li class="${dn ? 'done' : ''}"><span class="ql">${q.lvl}</span><span class="qt">${esc(q.text)}</span><span class="tnum qn">${dn ? icon('check', 14) : `${fmt(q.value)}/${fmt(q.target)}`}</span></li>`; }).join('')}</ul>`, '힌트');

  a._more = '';
  const map = sec(a, 'map', '노트 지도', `<span class="muted tnum">노트 ${s.vault.notes}개, 링크 ${s.vault.links}개</span>`, s.note == null ? `<div class="map-empty">노트를 열면 그 노트 주변이 지도로 보여요.</div>` : `${a.graph({ h: a.wide ? 220 : 170 })}<div class="brk"><button class="btn sm" data-act="obs" data-cmd="localGraph">로컬 그래프 열기</button><button class="btn sm" data-act="obs" data-cmd="graph">그래프 뷰 열기</button></div>`);
  const lp = s.lp ? `<section class="sec lp" aria-label="LP">${a.lp({ cls: 'disc' + (s.lp.playing ? ' spin' : ''), hex: '#4f6b55', label: '#f3efe6' })}<div class="lp-t"><b>${esc(s.lp.tracks[s.lp.i])}</b><span class="bar"><i data-lp-pos style="width:${s.lp.pos * 100}%"></i></span></div>
    <button class="btn ghost icon" data-act="lpNext" data-d="-1" aria-label="이전 곡">${a.lpIcon('prev', 16)}</button><button class="btn icon" data-act="lpToggle" aria-label="${s.lp.playing ? '일시 정지' : '재생'}">${a.lpIcon(s.lp.playing ? 'pause' : 'play', 16)}</button><button class="btn ghost icon" data-act="lpNext" data-d="1" aria-label="다음 곡">${a.lpIcon('next', 16)}</button></section>` : '';
  return `<div class="wgrid"><div class="wc">${focus}${goal}${quest}</div><div class="wc">${todo}${lp}</div></div>${map}`;
}

// ---------- 고양이 ----------
function catMode(a) {
  const { s, ui, D, esc, icon, fmt } = a;
  const meals = D.DATA.foods;
  const care = `<section class="sec"><div class="sec-h"><h2>돌보기</h2><span class="muted">${D.foodWord(s.pet.food)}</span></div>
    <div class="care"><span class="bar thick food"><i style="width:${s.pet.food}%"></i></span><b class="tnum">${s.pet.food}%</b></div>
    <ul class="pantry">${meals.map((f) => { const n = s.pantry[f.key] || 0; return `<li class="${n ? '' : 'none'}"><span class="pi">${icon(f.key, 26)}</span><span class="pn"><b>${esc(f.name)}</b><span class="muted tnum">${n}개</span></span>${n ? `<button class="btn sm" data-act="feed" data-food="${f.key}">주기</button>` : ''}<button class="btn ghost sm" data-act="buyFood" data-key="${f.key}">${icon('coin', 14)}${f.price}</button></li>`; }).join('')}</ul></section>`;
  const slots = ['all', ...D.DATA.slots];
  const rank = (c) => (s.owned.has(c.key) ? 0 : D.locked(s, c) ? 2 : 1);
  const list = D.DATA.costumes.filter((c) => ui.slot === 'all' || c.slot === ui.slot).sort((x, y) => rank(x) - rank(y) || x.price - y.price);
  let last = -1;
  const items = list.map((c) => {
    const r = rank(c);
    const head = r !== last ? `<li class="divi">${['가진 옷', '살 수 있는 옷', '레벨이 오르면 열려요'][r]}</li>` : '';
    last = r;
    const on = s.worn[c.slot] === c.key;
    const btn = r === 0 ? `<button class="btn sm ${on ? 'on' : ''}" data-act="wear" data-key="${c.key}" aria-pressed="${on}">${on ? '벗기' : '입기'}</button>` : r === 1 ? `<button class="btn sm main" data-act="buy" data-key="${c.key}" data-wear="1">${icon('coin', 14)}${fmt(c.price)} 사서 입기</button>` : `<span class="muted lock">${icon('lock', 14)}Lv.${c.level}</span>`;
    return `${head}<li class="it ${on ? 'worn' : ''} ${r === 2 ? 'locked' : ''}">${a.cat({ id: 'w-' + c.key, px: 56, acc: c.key, still: true })}<b>${esc(c.name)}</b><span class="muted">${D.slotName(c.slot)}</span>${btn}</li>`;
  }).join('');
  const worn = D.wornList(s);
  const dress = `<section class="sec"><div class="sec-h"><h2>꾸미기</h2>${worn.length ? `<button class="btn ghost sm" data-act="undressAll">모두 벗기</button>` : ''}</div>
    <div class="stage">${a.cat({ id: 'big', px: a.wide ? 150 : 112 })}<div><p class="muted">입은 옷</p><p>${worn.length ? worn.map((k) => esc((D.costume(k) || {}).name || k)).join(', ') : '아무것도 안 입었어요'}</p>
      <div class="furs" role="group" aria-label="털색">${D.DATA.furs.map((f) => `<button class="fur ${s.pet.fur === f.key ? 'on' : ''}" data-act="fur" data-key="${f.key}" aria-pressed="${s.pet.fur === f.key}" ${s.furs.has(f.key) ? '' : 'disabled'} aria-label="털색 ${f.name}${s.furs.has(f.key) ? '' : `, Lv.${f.level}에 열려요`}">${a.cat({ id: 'f-' + f.key, px: 30, fur: f.key, acc: 'none', still: true })}</button>`).join('')}</div></div></div>
    <div class="slots" role="group" aria-label="부위">${slots.map((k) => `<button data-ui="slot=${k}" aria-pressed="${ui.slot === k}">${k === 'all' ? '전부' : D.slotName(k)}</button>`).join('')}</div>
    <ul class="items">${items}</ul></section>`;
  const more = `<section class="sec"><div class="ent"><button class="btn" data-act="obs" data-cmd="friends">${icon('paw', 16)}동네 친구 ${s.friends.met}/${s.friends.total}</button><button class="btn" data-act="obs" data-cmd="workshop">${icon('gem', 16)}보물 공방</button></div></section>`;
  return `<div class="cgrid"><div class="cc">${care}${more}</div><div class="cc">${dress}</div></div>`;
}

// ---------- 서랍 ----------
function drawer(a) {
  const { s, ui, D, esc, icon, fmt } = a;
  let title, body;
  if (ui.drawer === 'rec') {
    title = '기록';
    const st = s.stats;
    const max = Math.max(1, ...st.days);
    const nums = [['쓴 글자', fmt(st.chars)], ['링크', fmt(st.links)], ['새 노트', fmt(st.notes)], ['집중', fmt(st.focus) + '번'], ['끝낸 할 일', fmt(st.todos)], ['연속', s.streak + '일']];
    body = `<dl class="nums">${nums.map(([l, v]) => `<div><dt>${l}</dt><dd class="tnum">${v}</dd></div>`).join('')}</dl>
      <h3>최근 14일</h3>${st.days.length ? `<div class="days">${st.days.map((v) => `<i style="height:${Math.max(3, (v / max) * 100)}%"></i>`).join('')}</div>` : '<p class="muted">아직 기록이 없어요. 노트에 글을 쓰면 쌓여요.</p>'}
      <div class="sec-h"><h3>배지 <span class="muted tnum">${s.badgeDone}/${s.badgeTotal}</span></h3><button class="btn ghost sm" data-act="obs" data-cmd="card">자랑 카드</button></div>
      <ul class="badges">${s.badges.map((b) => { const dn = b.value >= b.target; return `<li class="${dn ? 'done' : ''}">${icon(dn ? 'medal' : 'lock', 22)}<b>${esc(b.name)}</b><span class="muted">${dn ? esc(b.date) : `${Math.floor((Math.min(b.value, b.target) / b.target) * 100)}%`}</span></li>`; }).join('')}</ul>`;
  } else {
    title = '설정';
    const groups = Object.entries(D.SETTING_GROUPS);
    const g = ui.sg || 'cat';
    body = `<div class="sgs" role="group" aria-label="설정 묶음">${groups.map(([k, l]) => `<button data-ui="sg=${k}" aria-pressed="${g === k}">${l}</button>`).join('')}<button data-ui="sg=more" aria-pressed="${g === 'more'}">그 밖에</button></div>
      ${g === 'more' ? `<div class="fields">${D.SETTING_MORE.map((m) => `<button class="row ${m.danger ? 'danger' : ''}" data-act="${m.act}" data-cmd="${m.cmd}"><b>${esc(m.label)}</b>${m.sub ? `<span class="muted">${esc(m.sub)}</span>` : ''}</button>`).join('')}</div>`
        : `<div class="fields">${D.SETTINGS.filter((x) => x.g === g).map((x) => `<div class="field"><label for="f-${x.key}"><b>${esc(x.label)}</b>${x.sub ? `<span class="muted">${esc(x.sub)}</span>` : ''}</label>${a.control(x)}</div>`).join('')}</div>`}`;
  }
  return `<div class="dr-bg" data-ui="drawer="></div><aside class="drawer" role="dialog" aria-modal="true" aria-labelledby="d04-dt"><header><h2 id="d04-dt">${title}</h2><button class="btn ghost sm" data-ui="drawer=">닫기</button></header><div class="dr-b" data-scroll="dr-${ui.drawer}">${body}</div></aside>`;
}
