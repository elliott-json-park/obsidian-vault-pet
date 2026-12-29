// 시안 2. 엄지 독: 아래 탭 바 + 그 위에 늘 붙어 있는 집중 독. 자세히는 새 화면으로 밀려 들어온다
VPW.draft({
  id: 'd02',
  no: 2,
  name: '엄지 독',
  line: '집중 단추를 화면 아래에 늘 붙여 두고, 탭도 엄지가 닿는 아래로 내린 안',
  idea: '가장 자주 하는 집중 시작은 어느 탭에서든 아래 독에서 한 번에. 홈은 자주 하는 것(할 일)과 가끔 보는 것(퀘스트, 지도, LP)을 나눠 쌓고, 자세히는 뒤로 단추가 있는 새 화면으로 연다.',
  pros: [
    '집중 시작과 멈추기가 모든 탭의 같은 자리에 있어요. 기록이나 상점을 보다가도 바로 시작해요.',
    '휴대폰에서 탭과 큰 단추가 엄지가 닿는 아래쪽에 모여 있어요.',
    '홈 맨 위 세 칸에 목표, 배부름, 연속 일수가 숫자로 늘 보여요. 밥 주기도 그 칸에서 바로 눌러요.',
    '자세히는 화면 전체로 열려서 글이 넓고, 뒤로 단추 하나로 돌아와요.',
    '설정은 묶음 목록에서 하나를 눌러 들어가는 식이라 한 화면이 짧아요.',
  ],
  cons: [
    '독과 탭 바가 아래를 늘 차지해서 사이드바에서는 내용이 보이는 높이가 줄어요.',
    '새 화면으로 들어가면 홈의 다른 타일은 안 보여요. 비교하며 보기는 어려워요.',
    '데스크톱 사이드바에서 탭이 아래에 있는 것은 옵시디언의 다른 창과 달라 낯설 수 있어요.',
  ],
  solves: ['P1', 'P2', 'P3', 'P4', 'P5', 'P6', 'P8', 'P10'],
  where: [
    '아래 독: 집중 길이 고르기, 집중 시작, 남은 시간, 멈추기, 쉬기 (모든 탭)',
    '홈: 고양이 머리 줄, 상태 세 칸(목표, 배부름과 밥 주기, 연속), 자주(할 일), 가끔(퀘스트, 노트 지도, LP)',
    '홈의 새 화면: 할 일 전체, 퀘스트 힌트와 바꾸기, 목표 주간 기록',
    '고양이 탭: 옷장, 상점, 밥 세 칸. 친구와 공방은 고양이 탭 맨 아래 입구',
    '기록 탭: 요약 숫자, 14일 막대, 배지는 새 화면에서 전부',
    '설정 탭: 묶음 목록, 누르면 그 묶음만 새 화면으로',
    '작은 카드: 상태 세 칸, 집중 시작, 밥 주기, 첫 할 일 하나',
  ],
  news: ['작은 카드에서 첫 할 일 체크 (새 기능)'],
  taste: '지난번에 고른 위 아이콘 탭 대신 아래 탭 바를 썼어요. 휴대폰 베타와 좁은 사이드바에서 엄지와 마우스가 아래 한곳에서 움직이게 하려는 것이에요. 타일 대신 묶음 목록이라 더 미니멀해요.',
  mood: '귀리색 종이에 숲 초록 하나만 강조색으로 썼어요. 초록은 집중과 끝냄의 색으로 읽히고, 치즈색 고양이와 보색에 가까워 고양이가 또렷이 보여요. 어두운 테마는 초록빛 도는 검정이에요.',
  screens: { home: { tab: 'home' }, cat: { tab: 'cat', seg: 'closet' }, records: { tab: 'rec' }, settings: { tab: 'set' }, shop: { tab: 'cat', seg: 'food' } },
  init(a) {
    a.ui.tab = 'home';
    a.ui.seg = 'closet';
    a.ui.slot = 'all';
  },
  render(a) {
    const { ui, icon } = a;
    const tabs = [['home', '홈', 'home'], ['cat', '고양이', 'catface'], ['rec', '기록', 'chart'], ['set', '설정', 'gear']];
    const page = ui.push ? pushPage(a) : ({ home, cat: catPage, rec: records, set: settings }[ui.tab] || home)(a);
    return `<div class="app d02">
      <main class="scroll" data-scroll="m-${ui.tab}-${ui.push || ''}">${page}</main>
      ${dock(a)}
      <nav class="tabbar" role="tablist" aria-label="하우스">${tabs.map(([k, l, ic]) => `<button role="tab" aria-selected="${ui.tab === k}" class="${ui.tab === k ? 'on' : ''}" data-ui="tab=${k};push=" data-k="tab-${k}">${icon(ic, 20)}<span>${l}</span></button>`).join('')}</nav>
    </div>`;
  },
  card(a) {
    const { s, D, esc, icon } = a;
    const f = s.focus;
    const first = D.openTodos(s)[0];
    return `<div class="d02 pcard">
      <div class="pc-h"><b>${esc(s.pet.name)}</b><span class="muted tnum">Lv.${s.pet.lv}</span><button class="btn ghost sm" data-act="obs" data-cmd="house">하우스 열기</button></div>
      <div class="strip mini">${cells(a, true)}</div>
      ${f.on ? `<button class="btn go" data-act="focusStop"><span class="tnum">${a.left(f.end)}</span> 남음, 멈추기</button>` : `<button class="btn go" data-act="focusStart">${icon('hourglass', 16)}${f.min}분 집중 시작</button>`}
      ${first ? `<label class="chk"><input type="checkbox" data-act="todoToggle" data-id="${first.id}"><span class="box" aria-hidden="true"></span><span>${esc(first.text)}</span></label>` : `<p class="muted">남은 할 일이 없어요.</p>`}
    </div>`;
  },
});

// ---------- 상태 세 칸 ----------
function cells(a, mini) {
  const { s, D, icon, fmt } = a;
  const pct = Math.round(D.goalPct(s) * 100);
  const tag = mini ? 'div' : 'button';
  return `<${tag} class="cell ${mini ? '' : 'tap'}" ${mini ? '' : 'data-ui="push=goal" aria-label="오늘 목표 자세히"'}><span class="c-l">오늘 목표</span><b class="tnum">${D.goalDone(s) ? '달성' : pct + '%'}</b><span class="c-s tnum">${fmt(s.goal.value)}/${fmt(s.goal.target)}${D.unit(s)}</span><span class="bar"><i style="width:${pct}%"></i></span></${tag}>
    <div class="cell"><span class="c-l">배부름</span><b class="tnum ${s.pet.food < 25 ? 'warn' : ''}">${s.pet.food}%</b><button class="btn sm feed" data-act="feed">${icon('ricebowl', 14)}밥 주기</button></div>
    <div class="cell"><span class="c-l">연속</span><b class="tnum">${s.streak}일</b><span class="c-s">${s.streak ? `최고 ${s.bestStreak}일` : '오늘부터'}</span></div>`;
}

// ---------- 집중 독 ----------
function dock(a) {
  const { s, D, icon } = a;
  const f = s.focus;
  const quiet = `<button class="btn ghost sm icon-only" data-act="quiet" aria-pressed="${s.quiet}" aria-label="${s.quiet ? '말풍선 다시 켜기' : '말풍선 조용히'}">${icon(s.quiet ? 'bellOff' : 'bell', 16)}</button>`;
  if (f.on)
    return `<section class="dock run" aria-label="집중"><div class="dk-row"><div class="dk-t"><span class="dk-l">집중 중</span><b class="tnum dk-big">${a.left(f.end)}</b></div>${quiet}<button class="btn stop" data-act="focusStop">멈추기</button></div><span class="bar"><i ${a.span(f.start, f.end)}></i></span><p class="dk-s">말풍선은 쉬어요. 끝나면 ${f.min * 2} 코인</p></section>`;
  if (f.brk)
    return `<section class="dock run brk" aria-label="쉬는 시간"><div class="dk-row"><div class="dk-t"><span class="dk-l">${f.brk.min}분 쉬는 중</span><b class="tnum dk-big">${a.left(f.brk.end)}</b></div><button class="btn stop" data-act="breakStop">쉬기 끝</button><button class="btn stop" data-act="focusStart">다시 집중</button></div><span class="bar"><i ${a.span(f.brk.start, f.brk.end)}></i></span></section>`;
  const offer = D.breakOffer(s) ? `<div class="dk-brk">${f.breaks.map((m) => `<button class="btn sm" data-act="breakStart" data-min="${m}">${m}분 쉬기</button>`).join('')}</div>` : '';
  return `<section class="dock" aria-label="집중">${offer}<div class="dk-row">
      <div class="chips" role="group" aria-label="집중 길이">${f.lengths.map((m) => `<button class="chip" data-act="focusMin" data-min="${m}" aria-pressed="${m === f.min}">${m}분</button>`).join('')}</div>
      <button class="btn go" data-act="focusStart">${icon('hourglass', 16)}집중 시작</button></div>
      <p class="dk-s">${f.today ? `오늘 ${f.today}번, ${f.todayMin}분 집중했어요` : `${f.min}분 끝내면 ${f.min * 2} 코인`}</p></section>`;
}

// ---------- 홈 ----------
function todoRow(a, t) {
  return `<li class="${t.done ? 'done' : ''}"><label class="chk"><input type="checkbox" data-act="todoToggle" data-id="${t.id}" ${t.done ? 'checked' : ''}><span class="box" aria-hidden="true"></span><span class="tt">${a.esc(t.text)}</span></label></li>`;
}
function addForm(id) {
  return `<form class="add" data-act="todoAdd" autocomplete="off"><input name="text" id="${id}" maxlength="200" placeholder="할 일 적기" aria-label="새 할 일"><button class="btn" type="submit">더하기</button></form>`;
}
function home(a) {
  const { s, D, esc, icon, fmt } = a;
  const xp = Math.round((s.pet.xp / s.pet.need) * 100);
  const open = D.openTodos(s);
  const qd = D.questsDone(s);
  const head = `<header class="me"><button class="cat-btn" data-act="poke" aria-label="${esc(s.pet.name)} 쓰다듬기">${a.cat({ id: 'hero', px: 64 })}</button>
    <div class="me-t"><p><b>${esc(s.pet.name)}</b> <span class="lv tnum">Lv.${s.pet.lv}</span> <span class="muted">${esc(D.moodWord(s))}</span></p><span class="bar thin"><i style="width:${xp}%"></i></span><p class="muted tnum">경험치 ${xp}%, 다음 레벨까지 ${fmt(s.pet.need - s.pet.xp)}</p></div></header>`;
  const todo = `<section class="sec"><div class="sec-h"><h2>할 일 <span class="muted tnum">${open.length}</span></h2><button class="btn ghost sm" data-ui="push=todo">전체 보기</button></div>
    ${addForm('d02-add')}
    ${open.length ? `<ul class="todos">${open.slice(0, 4).map((t) => todoRow(a, t)).join('')}</ul>` : `<p class="empty">${s.todos.length ? '할 일을 다 끝냈어요.' : '아직 할 일이 없어요. 위에 적어 보세요.'}</p>`}</section>`;
  const quests = `<section class="sec"><div class="sec-h"><h2>오늘의 퀘스트 <span class="muted tnum">${qd}/3</span></h2><button class="btn ghost sm" data-ui="push=quest">힌트 보기</button></div>
    <ul class="quests">${s.quests.map((q) => { const done = q.value >= q.target; return `<li class="${done ? 'done' : ''}"><span class="q-t">${esc(q.text)}</span><span class="q-n tnum">${done ? icon('check', 14) : `${fmt(q.value)}/${fmt(q.target)}`}</span><span class="bar thin"><i style="width:${Math.min(100, (q.value / q.target) * 100)}%"></i></span></li>`; }).join('')}</ul></section>`;
  const map = `<section class="sec"><div class="sec-h"><h2>노트 지도</h2><span class="muted tnum">노트 ${s.vault.notes}개, 링크 ${s.vault.links}개</span></div>
    ${s.note == null ? `<div class="map-empty">노트를 열면 그 노트 주변이 지도로 보여요.</div>` : `${a.graph({ h: a.wide ? 200 : 160 })}<div class="row2"><button class="btn" data-act="obs" data-cmd="localGraph">로컬 그래프</button><button class="btn" data-act="obs" data-cmd="graph">그래프 뷰</button></div>`}</section>`;
  const lp = s.lp ? `<section class="sec lp" aria-label="LP">${a.lp({ cls: 'disc' + (s.lp.playing ? ' spin' : ''), hex: '#23402e' })}<div class="lp-t"><b>${esc(s.lp.tracks[s.lp.i])}</b><span class="bar thin"><i data-lp-pos style="width:${s.lp.pos * 100}%"></i></span></div>
    <button class="btn ghost sm icon-only" data-act="lpNext" data-d="-1" aria-label="이전 곡">${a.lpIcon('prev', 16)}</button><button class="btn sm icon-only" data-act="lpToggle" aria-label="${s.lp.playing ? '일시 정지' : '재생'}">${a.lpIcon(s.lp.playing ? 'pause' : 'play', 16)}</button><button class="btn ghost sm icon-only" data-act="lpNext" data-d="1" aria-label="다음 곡">${a.lpIcon('next', 16)}</button></section>` : '';
  return `${head}<div class="strip">${cells(a)}</div>
    <div class="cols"><div class="col"><h3 class="grp">자주</h3>${todo}</div><div class="col"><h3 class="grp">가끔</h3>${quests}${lp}</div></div>${map}`;
}

// ---------- 새 화면 ----------
function pushPage(a) {
  const { s, ui, D, esc, icon, fmt } = a;
  let title = '', body = '', act = '';
  const p = ui.push;
  if (p === 'todo') {
    title = '할 일 전체';
    const open = D.openTodos(s), done = D.doneTodos(s);
    if (done.length) act = `<button class="btn ghost sm" data-act="todoClear">끝낸 것 치우기</button>`;
    body = `${addForm('d02-add2')}${open.length ? `<ul class="todos">${open.map((t) => todoRow(a, t)).join('')}</ul>` : '<p class="empty">남은 할 일이 없어요.</p>'}
      ${done.length ? `<h3 class="grp">끝낸 것 ${done.length}개</h3><ul class="todos">${done.map((t) => todoRow(a, t)).join('')}</ul>` : ''}<p class="muted">할 일은 Vault Pet 안에만 저장돼요. 노트는 고치지 않아요.</p>`;
  } else if (p === 'quest') {
    title = '오늘의 퀘스트';
    act = `<button class="btn ghost sm" data-act="questSwap" ${s.questSwap ? 'disabled' : ''}>${s.questSwap ? '오늘은 바꿨어요' : '안 끝낸 것 바꾸기'}</button>`;
    body = `<ul class="qlist">${s.quests.map((q) => `<li class="${q.value >= q.target ? 'done' : ''}"><div class="q-top"><span class="tag">${q.lvl}</span><b>${esc(q.text)}</b><span class="tnum muted">${fmt(q.value)}/${fmt(q.target)}</span></div><p class="hint">${icon('bulb', 14)}<span>${esc(q.hint)}</span></p></li>`).join('')}</ul>`;
  } else if (p === 'goal') {
    title = '오늘 목표';
    const days = ['월', '화', '수', '목', '금', '토', '오늘'];
    const max = Math.max(s.goal.target, ...s.week, 1);
    body = `<p class="big tnum"><b>${fmt(s.goal.value)}</b> / ${fmt(s.goal.target)}${D.unit(s)}</p><ul class="week">${s.week.map((v, i) => `<li class="${v >= s.goal.target ? 'on' : ''}"><span>${days[i]}</span><span class="bar"><i style="width:${(v / max) * 100}%"></i></span><b class="tnum">${fmt(v)}</b></li>`).join('')}</ul>
      <h3 class="grp">하루 목표</h3><div class="chips">${[500, 1000, 2000, 3000].map((n) => `<button class="chip" data-act="goalTarget" data-n="${n}" aria-pressed="${s.goal.target === n}">${fmt(n)}자</button>`).join('')}</div>`;
  } else if (p === 'badges') {
    title = `배지 ${s.badgeDone}/${s.badgeTotal}`;
    body = `<ul class="rows">${s.badges.map((b) => { const done = b.value >= b.target; return `<li class="${done ? 'done' : ''}">${icon(done ? 'medal' : 'lock', 20)}<span class="r-t"><b>${esc(b.name)}</b><span class="muted">${esc(b.desc)}, 보상 ${esc(b.reward)}</span></span><span class="tnum muted">${done ? esc(b.date) : `${fmt(Math.min(b.value, b.target))}/${fmt(b.target)}`}</span></li>`; }).join('')}</ul>`;
  } else if (p.startsWith('set-')) {
    const g = p.slice(4);
    title = D.SETTING_GROUPS[g] || '설정';
    body = `<div class="fields">${D.SETTINGS.filter((x) => x.g === g).map((x) => `<div class="field"><label for="f-${x.key}"><b>${esc(x.label)}</b>${x.sub ? `<span class="muted">${esc(x.sub)}</span>` : ''}</label>${a.control(x)}</div>`).join('')}</div>`;
  }
  return `<div class="push"><header class="ph"><button class="btn ghost sm back" data-ui="push=" aria-label="뒤로">${icon('door', 14)}뒤로</button><h2>${esc(title)}</h2>${act}</header><div class="pb">${body}</div></div>`;
}

// ---------- 고양이 ----------
function catPage(a) {
  const { s, ui, D, esc, icon, fmt } = a;
  const segs = [['closet', '옷장'], ['shop', '상점'], ['food', '밥']];
  const worn = D.DATA.slots.filter((k) => s.worn[k]);
  let body = '';
  if (ui.seg === 'food') {
    body = `<ul class="rows">${D.DATA.foods.map((f) => { const n = s.pantry[f.key] || 0; return `<li><span class="ic">${icon(f.key, 28)}</span><span class="r-t"><b>${esc(f.name)}</b><span class="muted tnum">${f.group === 'meal' ? '밥' : '간식'}, ${n}개 있음</span></span>${n ? `<button class="btn sm" data-act="feed" data-food="${f.key}">주기</button>` : ''}<button class="btn ghost sm" data-act="buyFood" data-key="${f.key}">${icon('coin', 14)}${f.price}</button></li>`; }).join('')}</ul>`;
  } else {
    const slots = ['all', ...D.DATA.slots];
    const shop = ui.seg === 'shop';
    const list = D.DATA.costumes.filter((c) => (ui.slot === 'all' || c.slot === ui.slot) && (shop ? !s.owned.has(c.key) : s.owned.has(c.key)));
    const chips = `<div class="chips scrollx" role="group" aria-label="부위">${slots.map((k) => `<button class="chip" data-ui="slot=${k}" aria-pressed="${ui.slot === k}">${k === 'all' ? '전부' : D.slotName(k)}</button>`).join('')}</div>`;
    if (shop) {
      body = `${chips}<ul class="rows shop">${list.map((c) => { const lock = D.locked(s, c); return `<li class="${lock ? 'locked' : ''}">${a.cat({ id: 'sh-' + c.key, px: 48, acc: c.key, still: true })}<span class="r-t"><b>${esc(c.name)}</b><span class="muted">${D.slotName(c.slot)}${lock ? `, Lv.${c.level}에 열려요` : ''}</span></span>${lock ? `<span class="lock">${icon('lock', 14)}Lv.${c.level}</span>` : `<button class="btn sm" data-act="buy" data-key="${c.key}" data-wear="1">${icon('coin', 14)}${fmt(c.price)} 사서 입기</button>`}</li>`; }).join('') || '<li class="empty">이 부위는 다 샀어요.</li>'}</ul>`;
    } else {
      body = `${chips}${list.length ? `<ul class="closet">${list.map((c) => { const on = s.worn[c.slot] === c.key; return `<li><button class="it ${on ? 'on' : ''}" data-act="wear" data-key="${c.key}" aria-pressed="${on}">${a.cat({ id: 'cl-' + c.key, px: 56, acc: c.key, still: true })}<span>${esc(c.name)}</span><span class="it-s">${on ? '입는 중' : '입기'}</span></button></li>`; }).join('')}</ul>` : `<p class="empty">${s.owned.size ? '이 부위에 가진 옷이 없어요.' : '아직 가진 옷이 없어요. 상점에서 골라 보세요.'}</p>${s.owned.size ? '' : `<button class="btn" data-ui="seg=shop">상점 보기</button>`}`}`;
    }
  }
  return `<div class="page"><div class="dresser"><div class="pv">${a.cat({ id: 'hero', px: a.wide ? 128 : 96 })}</div><div class="pv-t"><p><b>${esc(s.pet.name)}</b> <span class="lv tnum">Lv.${s.pet.lv}</span></p><p class="muted tnum">${icon('coin', 14)}${fmt(s.coins)} 코인</p>
      <div class="wornchips">${worn.length ? worn.map((k) => `<button class="chip sm" data-act="unwear" data-slot="${k}" aria-label="${D.slotName(k)} 벗기">${esc((D.costume(s.worn[k]) || {}).name || s.worn[k])} 벗기</button>`).join('') : '<span class="muted">입은 옷이 없어요</span>'}</div></div></div>
    <div class="seg" role="tablist" aria-label="고양이">${segs.map(([k, l]) => `<button role="tab" aria-selected="${ui.seg === k}" data-ui="seg=${k}">${l}</button>`).join('')}</div>
    ${body}
    <div class="row2 entries"><button class="btn" data-act="obs" data-cmd="friends">${icon('paw', 16)}동네 친구 ${s.friends.met}/${s.friends.total}</button><button class="btn" data-act="obs" data-cmd="workshop">${icon('gem', 16)}보물 공방</button></div></div>`;
}

// ---------- 기록 ----------
function records(a) {
  const { s, D, esc, icon, fmt } = a;
  const st = s.stats;
  const max = Math.max(1, ...st.days);
  const nums = [['쓴 글자', fmt(st.chars)], ['링크', fmt(st.links)], ['새 노트', fmt(st.notes)], ['집중', fmt(st.focus) + '번'], ['끝낸 할 일', fmt(st.todos)], ['연속', s.streak + '일']];
  const recent = s.badges.filter((b) => b.value >= b.target).slice(-3);
  return `<div class="page"><div class="sec-h"><h2 class="pt">기록</h2><button class="btn ghost sm" data-act="obs" data-cmd="card">자랑 카드</button></div>
    <dl class="nums">${nums.map(([l, v]) => `<div><dt>${l}</dt><dd class="tnum">${v}</dd></div>`).join('')}</dl>
    <section class="sec"><div class="sec-h"><h2>최근 14일</h2><button class="btn ghost sm" data-ui="push=goal">목표 기록</button></div>${st.days.length ? `<div class="days">${st.days.map((v) => `<i style="height:${Math.max(3, (v / max) * 100)}%"></i>`).join('')}</div>` : '<p class="empty">아직 기록이 없어요. 노트에 쓰면 여기에 쌓여요.</p>'}</section>
    <section class="sec"><div class="sec-h"><h2>배지 <span class="muted tnum">${s.badgeDone}/${s.badgeTotal}</span></h2><button class="btn ghost sm" data-ui="push=badges">전부 보기</button></div>
      ${recent.length ? `<ul class="rows">${recent.map((b) => `<li>${icon('medal', 20)}<span class="r-t"><b>${esc(b.name)}</b><span class="muted">${esc(b.desc)}</span></span><span class="muted">${esc(b.date)}</span></li>`).join('')}</ul>` : '<p class="empty">첫 글자를 쓰면 첫 배지를 받아요.</p>'}</section></div>`;
}

// ---------- 설정 ----------
function settings(a) {
  const { D, esc, icon } = a;
  const ic = { cat: 'catface', goal: 'hourglass', talk: 'chat', life: 'clock', extra: 'gear' };
  return `<div class="page"><h2 class="pt">설정</h2>
    <ul class="menu">${Object.entries(D.SETTING_GROUPS).map(([g, l]) => { const items = D.SETTINGS.filter((x) => x.g === g); return `<li><button data-ui="push=set-${g}">${icon(ic[g], 20)}<span class="r-t"><b>${l}</b><span class="muted">${items.map((x) => x.label).slice(0, 3).join(', ')}</span></span><span class="go-arrow" aria-hidden="true"></span></button></li>`; }).join('')}</ul>
    <h3 class="grp">그 밖에</h3><ul class="menu">${D.SETTING_MORE.map((m) => `<li><button class="${m.danger ? 'danger' : ''}" data-act="${m.act}" data-cmd="${m.cmd}"><span class="r-t"><b>${esc(m.label)}</b>${m.sub ? `<span class="muted">${esc(m.sub)}</span>` : ''}</span></button></li>`).join('')}</ul></div>`;
}
