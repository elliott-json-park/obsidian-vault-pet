// 시안 6. 타이머 무대: 첫 화면 위쪽이 큰 집중 링. 고양이는 링 안에 앉는다
VPW.draft({
  id: 'd06',
  no: 6,
  name: '타이머 무대',
  line: '첫 화면 위쪽을 큰 집중 링 하나에 내준 안',
  idea: '하우스를 여는 가장 큰 까닭을 집중이라고 보고, 링과 시작 단추 하나를 무대 가운데 둔다. 고양이는 링 안에서 같이 기다린다. 나머지는 그 아래 한 줄씩.',
  pros: [
    '하우스를 열면 바로 큰 시작 단추가 보여요. 길이를 고르고 한 번 누르면 끝이에요.',
    '집중하는 동안 남은 시간이 링과 큰 숫자로 보여서 멀리서도 읽혀요.',
    '목표와 배부름은 한 줄씩이라 자리를 적게 쓰고, 밥 주기도 첫 화면에서 한 번에 돼요.',
    '자세히 보기는 가운데 대화 상자로 열려서 지금 보던 자리를 잃지 않아요.',
    '상점에서 옷을 누르면 지금 입은 옷에 겹쳐 입어 본 모습을 크게 보고 살 수 있어요.',
  ],
  cons: [
    '글쓰기 목표가 더 중요한 사람에게는 링이 자리를 많이 차지해요.',
    '사이드바에서는 할 일이 링 아래로 내려가서 조금 스크롤해야 보여요.',
    '설정이 톱니 단추 안에 있어 탭보다 덜 눈에 띄어요.',
  ],
  solves: ['P1', 'P2', 'P3', 'P4', 'P5', 'P6', 'P8', 'P10'],
  where: [
    '지금 탭: 집중 링과 시작, 목표 한 줄, 배부름 한 줄과 밥 주기, 할 일, 퀘스트, 노트 지도, LP',
    '고양이 탭: 가진 옷, 상점, 밥 세 칸. 옷을 누르면 입어 보기 대화 상자',
    '기록 탭: 숫자, 14일 막대, 배지',
    '설정: 오른쪽 위 톱니. 자주 바꾸는 다섯 가지가 먼저, 나머지는 묶음을 누르면 대화 상자로',
    '친구와 공방: 고양이 탭의 밥 칸 아래 입구',
    '작은 카드: 작은 링, 집중 시작, 목표, 밥 주기, 할 일 하나',
  ],
  news: ['상점의 입어 보기 대화 상자 (새 기능)'],
  taste: '지난번에 고른 타일을 쓰지 않고 집중 하나를 키웠어요. 집중에는 분명한 시작 단추가 있어야 한다는 말을 가장 크게 따른 안이에요. 지도는 한 줄 전체 폭 그래프, 탭 아이콘, 한 줄 LP 는 지켰어요.',
  mood: '토마토 빨강 하나만 쓰고 나머지는 따뜻한 흰색과 먹색이에요. 뽀모도로 타이머가 떠오르는 색이고, 치즈색 고양이와 같은 따뜻한 쪽이라 링 안에서 잘 어울려요.',
  screens: { home: { tab: 'now' }, cat: { tab: 'cat', seg: 'mine' }, records: { tab: 'rec' }, settings: { tab: 'set' }, shop: { tab: 'cat', seg: 'food' } },
  init(a) {
    a.ui.tab = 'now';
    a.ui.seg = 'mine';
  },
  render(a) {
    const { ui, icon } = a;
    const tabs = [['now', '지금', 'hourglass'], ['cat', '고양이', 'catface'], ['rec', '기록', 'chart']];
    const P = { now, cat, rec, set }[ui.tab] || now;
    return `<div class="app d06">
      <header class="top"><nav class="tabs" role="tablist" aria-label="하우스">${tabs.map(([k, l, ic]) => `<button role="tab" aria-selected="${ui.tab === k}" class="${ui.tab === k ? 'on' : ''}" data-ui="tab=${k};modal=" data-k="t-${k}">${icon(ic, 18)}<span>${l}</span></button>`).join('')}</nav>
        <button class="gear ${ui.tab === 'set' ? 'on' : ''}" data-ui="tab=set;modal=" aria-pressed="${ui.tab === 'set'}" aria-label="설정">${icon('gear', 20)}</button></header>
      <main class="main" data-scroll="m-${ui.tab}">${P(a)}</main>
      ${ui.modal ? modal(a) : ''}
    </div>`;
  },
  card(a) {
    const { s, D, esc, icon, fmt } = a;
    const f = s.focus;
    const t = D.openTodos(s)[0];
    const pct = Math.round(D.goalPct(s) * 100);
    const ring = f.on ? `data-ring="${f.start}|${f.end}" style="--p:${D.spanPct(f.start, f.end) / 100}"` : 'style="--p:0"';
    return `<div class="d06 pcard">
      <div class="pc-top"><div class="ring sm ${f.on ? 'run' : ''}" ${ring}><span class="rin tnum">${f.on ? a.left(f.end) : `${f.min}분`}</span></div>
        <div class="pc-r"><p><b>${esc(s.pet.name)}</b> <span class="mut">Lv.${s.pet.lv}</span></p>
        ${f.on ? `<button class="btn" data-act="focusStop">멈추기</button>` : `<button class="btn red" data-act="focusStart">${f.min}분 집중 시작</button>`}</div></div>
      <p class="line"><span>목표</span><span class="bar"><i style="width:${pct}%"></i></span><b class="tnum">${pct}%</b></p>
      <div class="pc-b"><button class="btn sm" data-act="feed">${icon('ricebowl', 14)}밥 주기 ${s.pet.food}%</button><button class="btn sm ghost" data-act="obs" data-cmd="house">하우스 열기</button></div>
      ${t ? `<label class="chk"><input type="checkbox" data-act="todoToggle" data-id="${t.id}"><span class="box" aria-hidden="true"></span><span>${esc(t.text)}</span></label>` : ''}
    </div>`;
  },
});

// ---------- 지금 ----------
function stage(a) {
  const { s, D, esc, icon } = a;
  const f = s.focus;
  let ring, label, inner, btns;
  if (f.on) {
    ring = `data-ring="${f.start}|${f.end}" style="--p:${D.spanPct(f.start, f.end) / 100}"`;
    label = '집중하는 중';
    inner = `<b class="tnum">${a.left(f.end)}</b>`;
    btns = `<button class="btn big" data-act="focusStop">멈추기</button><p class="mut">말풍선은 쉬어요. 끝나면 ${f.min * 2} 코인</p>`;
  } else if (f.brk) {
    ring = `data-ring="${f.brk.start}|${f.brk.end}" style="--p:${D.spanPct(f.brk.start, f.brk.end) / 100}"`;
    label = `${f.brk.min}분 쉬는 중`;
    inner = `<b class="tnum">${a.left(f.brk.end)}</b>`;
    btns = `<div class="two"><button class="btn big red" data-act="focusStart">다시 집중</button><button class="btn big" data-act="breakStop">쉬기 끝</button></div>`;
  } else {
    ring = 'style="--p:0"';
    label = f.today ? `오늘 ${f.today}번, ${f.todayMin}분 집중했어요` : '한 판 해 볼까요?';
    inner = `<b class="tnum">${f.min}<small>분</small></b>`;
    btns = `<div class="lens" role="group" aria-label="집중 길이">${f.lengths.map((m) => `<button data-act="focusMin" data-min="${m}" aria-pressed="${m === f.min}">${m}분</button>`).join('')}</div>
      <button class="btn big red go" data-act="focusStart">${icon('hourglass', 18)}${f.min}분 집중 시작</button>
      ${D.breakOffer(s) ? `<div class="two">${f.breaks.map((m) => `<button class="btn" data-act="breakStart" data-min="${m}">${m}분 쉬기</button>`).join('')}</div>` : ''}`;
  }
  return `<section class="stage ${f.on ? 'run' : f.brk ? 'brk' : ''}" aria-label="집중">
    <div class="ring ${f.on || f.brk ? 'run' : ''}" ${ring}><div class="rin">${a.cat({ id: 'hero', px: 76, label: s.pet.name })}${inner}</div></div>
    <p class="st-l">${label}</p>
    <div class="st-b">${btns}</div>
    <button class="quiet" data-act="quiet" aria-pressed="${s.quiet}">${icon(s.quiet ? 'bellOff' : 'bell', 14)}${s.quiet ? '말풍선 쉬는 중' : '말풍선 켜짐'}</button>
  </section>`;
}
function todoLi(a, t) {
  return `<li class="${t.done ? 'done' : ''}"><label class="chk"><input type="checkbox" data-act="todoToggle" data-id="${t.id}" ${t.done ? 'checked' : ''}><span class="box" aria-hidden="true"></span><span class="tt">${a.esc(t.text)}</span></label></li>`;
}
function addForm(id) {
  return `<form class="add" data-act="todoAdd" autocomplete="off"><input name="text" id="${id}" maxlength="200" placeholder="할 일을 적고 Enter" aria-label="새 할 일"><button class="btn" type="submit">더하기</button></form>`;
}
function now(a) {
  const { s, D, esc, icon, fmt } = a;
  const pct = Math.round(D.goalPct(s) * 100);
  const goal = `<button class="line goal" data-ui="modal=goal" aria-haspopup="dialog"><span class="lt">오늘 목표</span><span class="bar"><i style="width:${pct}%"></i></span><b class="tnum">${fmt(s.goal.value)}<span class="mut">/${fmt(s.goal.target)}${D.unit(s)}</span></b><span class="more">자세히</span></button>
    <p class="sub">${D.goalDone(s) ? `다 채웠어요. +${s.goal.coins} 코인` : `${fmt(D.goalLeft(s))}${D.unit(s)} 남았어요`}<span>${icon('fire', 14)}${s.streak ? `${s.streak}일 연속` : '오늘 시작'}</span></p>`;
  const care = `<div class="line care"><span class="lt">배부름</span><span class="bar food"><i style="width:${s.pet.food}%"></i></span><b class="tnum">${s.pet.food}%</b><button class="btn sm" data-act="feed">${icon('ricebowl', 14)}밥 주기</button></div>`;
  const open = D.openTodos(s);
  const todo = `<section class="sec"><div class="sh"><h2>할 일 <span class="mut tnum">${open.length}</span></h2><button class="lnk" data-ui="modal=todo" aria-haspopup="dialog">모두 보기</button></div>${addForm('d06-add')}
    ${open.length ? `<ul class="todos">${open.slice(0, 4).map((t) => todoLi(a, t)).join('')}</ul>` : `<p class="empty">${s.todos.length ? '할 일을 다 끝냈어요.' : '아직 할 일이 없어요. 위에 적어 보세요.'}</p>`}</section>`;
  const quests = `<section class="sec"><div class="sh"><h2>퀘스트 <span class="mut tnum">${D.questsDone(s)}/3</span></h2><button class="lnk" data-ui="modal=quest" aria-haspopup="dialog">힌트 보기</button></div>
    <ul class="quests">${s.quests.map((q) => { const d = q.value >= q.target; return `<li class="${d ? 'done' : ''}"><span class="qt">${esc(q.text)}</span><span class="qn tnum">${d ? icon('check', 14) : `${fmt(q.value)}/${fmt(q.target)}`}</span><span class="bar thin"><i style="width:${Math.min(100, (q.value / q.target) * 100)}%"></i></span></li>`; }).join('')}</ul></section>`;
  const map = `<section class="sec mapsec"><div class="sh"><h2>노트 지도</h2><span class="mut tnum">노트 ${s.vault.notes}개, 링크 ${s.vault.links}개</span></div>
    ${s.note == null ? '<p class="empty box2">노트를 열면 그 노트 주변이 지도로 보여요.</p>' : `${a.graph({ h: a.wide ? 240 : 180 })}<div class="two"><button class="btn" data-act="obs" data-cmd="localGraph">로컬 그래프 열기</button><button class="btn" data-act="obs" data-cmd="graph">그래프 뷰 열기</button></div>`}</section>`;
  const lp = s.lp ? `<section class="lp" aria-label="LP">${a.lp({ cls: 'disc' + (s.lp.playing ? ' spin' : ''), hex: '#3a1a16', label: '#e8d9c6' })}<div class="lp-t"><b>${esc(s.lp.tracks[s.lp.i])}</b><span class="bar thin"><i data-lp-pos style="width:${s.lp.pos * 100}%"></i></span></div>
    <button class="btn ghost ic" data-act="lpNext" data-d="-1" aria-label="이전 곡">${a.lpIcon('prev', 16)}</button><button class="btn ic" data-act="lpToggle" aria-label="${s.lp.playing ? '일시 정지' : '재생'}">${a.lpIcon(s.lp.playing ? 'pause' : 'play', 16)}</button><button class="btn ghost ic" data-act="lpNext" data-d="1" aria-label="다음 곡">${a.lpIcon('next', 16)}</button></section>` : '';
  return `<div class="nowg"><div class="left">${stage(a)}</div><div class="right"><section class="sec lines">${goal}${care}</section>${todo}${quests}</div><div class="full">${map}${lp}</div></div>`;
}

// ---------- 대화 상자 ----------
function modal(a) {
  const { s, ui, D, esc, icon, fmt } = a;
  let title = '', body = '', foot = '';
  if (ui.modal === 'goal') {
    title = '오늘 목표';
    const days = ['월', '화', '수', '목', '금', '토', '오늘'];
    const max = Math.max(s.goal.target, ...s.week, 1);
    body = `<ul class="week">${s.week.map((v, i) => `<li class="${v >= s.goal.target ? 'on' : ''}"><span>${days[i]}</span><span class="bar"><i style="width:${(v / max) * 100}%"></i></span><b class="tnum">${fmt(v)}</b></li>`).join('')}</ul>
      <p class="mut">연속 ${s.streak}일, 가장 길게 ${s.bestStreak}일</p><h3>하루 목표</h3><div class="lens">${[500, 1000, 2000, 3000].map((n) => `<button data-act="goalTarget" data-n="${n}" aria-pressed="${s.goal.target === n}">${fmt(n)}자</button>`).join('')}</div>`;
  } else if (ui.modal === 'todo') {
    title = '할 일';
    const open = D.openTodos(s), done = D.doneTodos(s);
    body = `${addForm('d06-add2')}${open.length ? `<ul class="todos">${open.map((t) => todoLi(a, t)).join('')}</ul>` : '<p class="empty">남은 할 일이 없어요.</p>'}
      ${done.length ? `<h3>끝낸 것 ${done.length}</h3><ul class="todos">${done.map((t) => todoLi(a, t)).join('')}</ul>` : ''}<p class="mut">할 일은 Vault Pet 안에만 저장돼요.</p>`;
    foot = done.length ? `<button class="btn" data-act="todoClear">끝낸 것 치우기</button>` : '';
  } else if (ui.modal === 'quest') {
    title = '오늘의 퀘스트';
    body = `<ul class="qcards">${s.quests.map((q) => `<li class="${q.value >= q.target ? 'done' : ''}"><p class="qh"><span class="ql">${q.lvl}</span><b>${esc(q.text)}</b><span class="tnum mut">${fmt(q.value)}/${fmt(q.target)}</span></p><p class="mut hint">${icon('bulb', 14)}${esc(q.hint)}</p></li>`).join('')}</ul>`;
    foot = `<button class="btn" data-act="questSwap" ${s.questSwap ? 'disabled' : ''}>${s.questSwap ? '오늘은 바꿨어요' : '안 끝낸 것 바꾸기'}</button>`;
  } else if (ui.modal === 'item') {
    const c = D.costume(ui.item);
    if (!c) return '';
    const own = s.owned.has(c.key), on = s.worn[c.slot] === c.key, lock = D.locked(s, c);
    const tryOn = { ...s.worn };
    if (c.slot === 'set') Object.keys(tryOn).forEach((k) => delete tryOn[k]);
    else delete tryOn.set;
    tryOn[c.slot] = c.key;
    const acc = D.DATA.slots.map((k) => tryOn[k]).filter(Boolean).join(',');
    title = esc(c.name);
    body = `<div class="try">${a.cat({ id: 'try-' + c.key, px: 160, acc })}<p class="mut">${D.slotName(c.slot)}, ${own ? '가진 옷' : lock ? `Lv.${c.level}에 열려요` : `${fmt(c.price)} 코인`}</p><p class="mut">지금 입은 옷에 겹쳐 입어 본 모습이에요.</p></div>`;
    foot = own ? `<button class="btn red" data-act="wear" data-key="${c.key}" data-ui="modal=">${on ? '벗기' : '입기'}</button>` : lock ? `<span class="mut">${icon('lock', 14)}레벨이 모자라요</span>` : `<button class="btn red" data-act="buy" data-key="${c.key}" data-wear="1" data-ui="modal=">${fmt(c.price)} 코인에 사서 입기</button>`;
  } else if (ui.modal.startsWith('set-')) {
    const g = ui.modal.slice(4);
    title = D.SETTING_GROUPS[g] || '그 밖에';
    body = g === 'more' ? D.SETTING_MORE.map((m) => `<button class="rowbtn ${m.danger ? 'danger' : ''}" data-act="${m.act}" data-cmd="${m.cmd}"><b>${esc(m.label)}</b>${m.sub ? `<span class="mut">${esc(m.sub)}</span>` : ''}</button>`).join('') : D.SETTINGS.filter((x) => x.g === g).map((x) => field(a, x, 'm')).join('');
  }
  return `<div class="scrim" data-ui="modal="></div><section class="dlg" role="dialog" aria-modal="true" aria-labelledby="d06-dh"><header class="dh"><h2 id="d06-dh">${title}</h2><button class="btn ghost sm" data-ui="modal=" aria-label="닫기">닫기</button></header><div class="db" data-scroll="dlg">${body}</div>${foot ? `<footer class="df">${foot}</footer>` : ''}</section>`;
}
function field(a, x, p = 'f') {
  return `<div class="field"><label for="${p}-${x.key}"><b>${a.esc(x.label)}</b>${x.sub ? `<span class="mut">${a.esc(x.sub)}</span>` : ''}</label>${a.control(x, p)}</div>`;
}

// ---------- 고양이 ----------
function cat(a) {
  const { s, ui, D, esc, icon, fmt } = a;
  const segs = [['mine', '가진 옷'], ['shop', '상점'], ['food', '밥']];
  const xp = Math.round((s.pet.xp / s.pet.need) * 100);
  const hero = `<section class="pedestal"><button class="catbtn" data-act="poke" aria-label="${esc(s.pet.name)} 쓰다듬기">${a.cat({ id: 'hero', px: a.wide ? 150 : 120 })}</button>
    <div class="pd-r"><h1>${esc(s.pet.name)} <span class="red-t">Lv.${s.pet.lv}</span></h1><p class="line"><span class="lt">경험치</span><span class="bar"><i style="width:${xp}%"></i></span><b class="tnum">${xp}%</b></p>
    <p class="mut">${icon('coin', 14)} <b class="tnum ink">${fmt(s.coins)}</b> 코인</p>${Object.keys(s.worn).length ? `<button class="btn sm ghost" data-act="undressAll">모두 벗기</button>` : ''}</div></section>
    <div class="lens tabsl" role="tablist" aria-label="고양이">${segs.map(([k, l]) => `<button role="tab" aria-selected="${ui.seg === k}" aria-pressed="${ui.seg === k}" data-ui="seg=${k}">${l}</button>`).join('')}</div>`;
  if (ui.seg === 'food') {
    return `${hero}<section class="sec"><div class="line care"><span class="lt">배부름</span><span class="bar food"><i style="width:${s.pet.food}%"></i></span><b class="tnum">${s.pet.food}%</b></div>
      <ul class="rows">${D.DATA.foods.map((f) => { const n = s.pantry[f.key] || 0; return `<li>${icon(f.key, 28)}<span class="rt"><b>${esc(f.name)}</b><span class="mut">${n}개 있어요</span></span>${n ? `<button class="btn sm" data-act="feed" data-food="${f.key}">주기</button>` : ''}<button class="btn sm ghost" data-act="buyFood" data-key="${f.key}">${f.price} 코인에 사기</button></li>`; }).join('')}</ul></section>
      <div class="two"><button class="btn" data-act="obs" data-cmd="friends">${icon('paw', 16)}동네 친구 ${s.friends.met}/${s.friends.total}</button><button class="btn" data-act="obs" data-cmd="workshop">${icon('gem', 16)}보물 공방</button></div>`;
  }
  const shop = ui.seg === 'shop';
  const list = D.DATA.costumes.filter((c) => (shop ? !s.owned.has(c.key) : s.owned.has(c.key)));
  return `${hero}${!shop ? `<div class="furs" role="group" aria-label="털색">${D.DATA.furs.map((f) => `<button class="fur ${s.pet.fur === f.key ? 'on' : ''}" data-act="fur" data-key="${f.key}" aria-pressed="${s.pet.fur === f.key}" ${s.furs.has(f.key) ? '' : 'disabled'} aria-label="털색 ${f.name}">${a.cat({ id: 'fur-' + f.key, px: 30, fur: f.key, acc: 'none', still: true })}</button>`).join('')}</div>` : ''}
    <ul class="grid">${list.map((c) => { const on = s.worn[c.slot] === c.key; const lock = D.locked(s, c); return `<li><button class="cell ${on ? 'on' : ''} ${lock ? 'locked' : ''}" data-ui="modal=item;item=${c.key}" aria-haspopup="dialog">${a.cat({ id: 'g-' + c.key, px: 60, acc: c.key, still: true })}<b>${esc(c.name)}</b><span class="mut">${on ? '입는 중' : shop ? (lock ? `Lv.${c.level}` : `${fmt(c.price)} 코인`) : D.slotName(c.slot)}</span></button></li>`; }).join('') || `<li class="empty">${shop ? '다 샀어요.' : '아직 가진 옷이 없어요. 상점에서 골라 보세요.'}</li>`}</ul>`;
}

// ---------- 기록 ----------
function rec(a) {
  const { s, ui, D, esc, icon, fmt } = a;
  const st = s.stats;
  const max = Math.max(1, ...st.days);
  const f = ui.bf || 'all';
  const list = s.badges.filter((b) => f === 'all' || (f === 'done' ? b.value >= b.target : b.value < b.target));
  return `<div class="pg"><div class="sh"><h1>기록</h1><button class="btn sm" data-act="obs" data-cmd="card">자랑 카드 만들기</button></div>
    <dl class="nums">${[['쓴 글자', st.chars], ['링크', st.links], ['새 노트', st.notes], ['집중', st.focus], ['할 일', st.todos], ['연속', s.streak]].map(([l, v]) => `<div><dt class="mut">${l}</dt><dd class="tnum">${fmt(v)}</dd></div>`).join('')}</dl>
    <section class="sec"><h2>최근 14일</h2>${st.days.length ? `<div class="days">${st.days.map((v) => `<i style="height:${Math.max(3, (v / max) * 100)}%"></i>`).join('')}</div>` : '<p class="empty">글을 쓰면 여기에 쌓여요.</p>'}</section>
    <section class="sec"><div class="sh"><h2>배지 <span class="mut tnum">${s.badgeDone}/${s.badgeTotal}</span></h2><div class="lens sm">${[['all', '전부'], ['todo', '하는 중'], ['done', '받음']].map(([k, l]) => `<button data-ui="bf=${k}" aria-pressed="${f === k}">${l}</button>`).join('')}</div></div>
    <ul class="rows">${list.map((b) => { const d = b.value >= b.target; return `<li class="${d ? '' : 'dim'}">${icon(d ? 'medal' : 'lock', 20)}<span class="rt"><b>${esc(b.name)}</b><span class="mut">${esc(b.desc)}</span></span><span class="mut tnum">${d ? esc(b.date) : `${fmt(Math.min(b.value, b.target))}/${fmt(b.target)}`}</span></li>`; }).join('') || '<li class="empty">여기에 맞는 배지가 없어요.</li>'}</ul></section></div>`;
}

// ---------- 설정 ----------
function set(a) {
  const { D, esc } = a;
  const keys = ['petName', 'goalTarget', 'focusMin', 'pomodoro', 'mute'];
  const often = keys.map((k) => D.SETTINGS.find((x) => x.key === k));
  const groups = [...Object.entries(D.SETTING_GROUPS), ['more', '그 밖에']];
  return `<div class="pg"><div class="sh"><h1>설정</h1><button class="btn sm ghost" data-ui="tab=now">닫기</button></div>
    <section class="sec"><h2>자주 바꾸는 것</h2>${often.map((x) => field(a, x)).join('')}</section>
    <section class="sec"><h2>모든 설정</h2><ul class="rows">${groups.map(([g, l]) => `<li><button class="rowbtn" data-ui="modal=set-${g}" aria-haspopup="dialog"><b>${l}</b><span class="mut">${g === 'more' ? '모션, 폴더, 초기화' : `${D.SETTINGS.filter((x) => x.g === g).map((x) => x.label).slice(0, 3).join(', ')}`}</span></button></li>`).join('')}</ul></section></div>`;
}
