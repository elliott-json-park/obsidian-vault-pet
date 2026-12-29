// 시안 5. 밤 레일: 왼쪽 세로 레일로 기능마다 제 쪽을 연다
VPW.draft({
  id: 'd05',
  no: 5,
  name: '밤 레일',
  line: '왼쪽 레일 일곱 칸으로 기능마다 제 쪽을 여는 안',
  idea: '홈 한 장에 다 넣지 않고, 기능마다 한 쪽을 준다. 레일은 늘 보이니 어디서든 한 번에 간다. 개요 쪽은 자주 하는 세 가지만.',
  pros: [
    '집중, 할 일, 지도, 고양이, 기록, 설정이 모두 레일에서 한 번에 열려요. 작은 탭 속 작은 탭이 없어요.',
    '쪽마다 가장 중요한 단추 하나가 머리 오른쪽에 같은 자리로 있어요.',
    '개요 쪽은 집중 시작, 할 일 체크, 밥 주기만 있어 사이드바에서도 스크롤 없이 보여요.',
    '노트 지도 쪽은 지도를 크게 보여 주고, 이웃 노트를 단추 목록으로도 줘서 키보드로 열 수 있어요.',
    '어두운 테마가 먼저라 밤에 쓰는 사람 눈이 덜 부셔요.',
  ],
  cons: [
    '사이드바 340px 에서 레일 56px 를 빼면 내용 폭이 280px 남짓이라 빠듯해요.',
    '개요에 퀘스트와 지도가 없어서, 그걸 보려면 한 번 더 눌러야 해요.',
    '쪽이 일곱 개라 처음에는 어디에 무엇이 있는지 익혀야 해요.',
  ],
  solves: ['P1', 'P2', 'P3', 'P4', 'P5', 'P7', 'P8', 'P10'],
  where: [
    '개요: 오늘 목표 한 줄, 집중 시작, 할 일 세 개, 밥 주기, 넓으면 퀘스트와 지도까지 두 단',
    '집중 쪽: 큰 남은 시간, 길이 고르기, 쉬기, 오늘 횟수',
    '할 일 쪽: 전체 목록, 끝낸 것 접기, 퀘스트 셋',
    '지도 쪽: 큰 노트 지도, 이웃 노트 단추, 로컬 그래프와 그래프 뷰',
    '고양이 쪽: 옷장, 상점, 밥 세 칸 (친구와 공방은 맨 아래 입구)',
    '기록 쪽: 숫자, 14일 막대, 시간대 그림, 배지',
    '설정 쪽: 묶음 다섯을 위 칩으로 골라 한 묶음씩',
    'LP: 개요 맨 아래 한 줄 재생 바',
  ],
  news: ['지도 쪽의 이웃 노트 단추 목록 (새 기능)'],
  taste: '지난번에 고른 타일 홈 대신 레일을 썼어요. 홈 한 장이 길어지는 문제(P7)를 쪽을 나눠 풀기 위해서예요. 지도는 그래프로 한 줄 전체 폭, 집중 시작 단추, 아이콘 탭, 한 줄 LP 는 지켰어요.',
  mood: '깊은 남색 밤에 스탠드 불빛 같은 노란색 하나만 써요. 치즈색 고양이가 어두운 바탕에서 등불처럼 또렷하게 떠요. 밝은 테마는 옅은 푸른 회색 종이에 남색 글씨예요.',
  screens: { home: { pg: 'over' }, cat: { pg: 'cat', seg: 'dress' }, records: { pg: 'rec' }, settings: { pg: 'set' }, shop: { pg: 'cat', seg: 'shop' } },
  init(a) {
    a.ui.pg = 'over';
    a.ui.seg = 'dress';
    a.ui.grp = 'cat';
  },
  render(a) {
    const { ui, icon } = a;
    const nav = [['over', '개요', 'home'], ['focus', '집중', 'hourglass'], ['todo', '할 일', 'check'], ['map', '지도', 'map'], ['cat', '고양이', 'catface'], ['rec', '기록', 'chart'], ['set', '설정', 'gear']];
    const P = { over, focus, todo, map, cat, rec, set }[ui.pg] || over;
    return `<div class="app d05">
      <nav class="rail" role="tablist" aria-orientation="vertical" aria-label="하우스">${nav.map(([k, l, ic]) => `<button class="${ui.pg === k ? 'on' : ''}" data-ui="pg=${k}" data-k="pg-${k}" role="tab" aria-selected="${ui.pg === k}">${icon(ic, 20)}<span>${l}</span></button>`).join('')}</nav>
      <main class="pg" data-scroll="pg-${ui.pg}">${P(a)}</main>
    </div>`;
  },
  card(a) {
    const { s, D, esc, icon, fmt } = a;
    const f = s.focus;
    const pct = Math.round(D.goalPct(s) * 100);
    const t = D.openTodos(s)[0];
    return `<div class="d05 pcard">
      <div class="pc-h">${icon('catface', 16)}<b>${esc(s.pet.name)}</b><span class="mut">Lv.${s.pet.lv}</span><button class="btn ghost sm" data-act="obs" data-cmd="house">하우스</button></div>
      <p class="pc-g"><span>목표 ${pct}%</span><span class="tnum">${fmt(s.goal.value)}/${fmt(s.goal.target)}${D.unit(s)}</span></p>
      <div class="bar"><i style="width:${pct}%"></i></div>
      ${f.on ? `<button class="btn lamp wide" data-act="focusStop">${icon('hourglass', 16)}<span class="tnum">${a.left(f.end)}</span> 남음, 멈추기</button>` : `<button class="btn lamp wide" data-act="focusStart">${icon('hourglass', 16)}${f.min}분 집중 시작</button>`}
      <div class="pc-row"><button class="btn sm" data-act="feed">${icon('ricebowl', 14)}밥 주기 ${s.pet.food}%</button>
      ${t ? `<label class="chk sm"><input type="checkbox" data-act="todoToggle" data-id="${t.id}"><span class="box" aria-hidden="true"></span><span class="tt">${esc(t.text)}</span></label>` : '<span class="mut">할 일 없음</span>'}</div>
    </div>`;
  },
});

function head(title, sub, btn) {
  return `<header class="ph"><div><h1>${title}</h1>${sub ? `<p class="mut">${sub}</p>` : ''}</div>${btn || ''}</header>`;
}
function focusBtn(a, cls = '') {
  const f = a.s.focus;
  if (f.on) return `<button class="btn ${cls}" data-act="focusStop">멈추기</button>`;
  if (f.brk) return `<button class="btn ${cls}" data-act="breakStop">쉬기 끝</button>`;
  return `<button class="btn lamp ${cls}" data-act="focusStart">${a.icon('hourglass', 16)}${f.min}분 집중 시작</button>`;
}
function todoLi(a, t, del = true) {
  return `<li class="${t.done ? 'done' : ''}"><label class="chk"><input type="checkbox" data-act="todoToggle" data-id="${t.id}" ${t.done ? 'checked' : ''}><span class="box" aria-hidden="true"></span><span class="tt">${a.esc(t.text)}</span></label>${del ? '' : '<!--'}<button class="btn ghost sm del" data-act="todoDel" data-id="${t.id}" aria-label="${a.esc(t.text)} 지우기">지우기</button>${del ? '' : '-->'}</li>`;
}
function addForm(id) {
  return `<form class="add" data-act="todoAdd" autocomplete="off"><input name="text" id="${id}" maxlength="200" placeholder="할 일을 적고 Enter" aria-label="새 할 일"><button class="btn" type="submit">더하기</button></form>`;
}
function goalLine(a) {
  const { s, D, fmt, icon } = a;
  const pct = Math.round(D.goalPct(s) * 100);
  return `<section class="blk goal"><div class="row"><h2>오늘 목표</h2><span class="streak">${icon('fire', 14)}${s.streak ? `${s.streak}일 연속` : '오늘 시작'}</span></div>
    <p class="gv tnum"><b>${fmt(s.goal.value)}</b> / ${fmt(s.goal.target)}${D.unit(s)}<span class="mut">${D.goalDone(s) ? `다 채웠어요, +${s.goal.coins} 코인` : `${fmt(D.goalLeft(s))}${D.unit(s)} 남음`}</span></p>
    <div class="bar" role="progressbar" aria-label="오늘 목표" aria-valuenow="${pct}" aria-valuemin="0" aria-valuemax="100"><i style="width:${pct}%"></i></div></section>`;
}
function focusBlock(a) {
  const { s } = a;
  const f = s.focus;
  if (f.on) return `<section class="blk fnow"><p class="mut">집중하는 중, 말풍선은 쉬어요</p><p class="ft tnum">${a.left(f.end)}</p><div class="bar"><i ${a.span(f.start, f.end)}></i></div>${focusBtn(a, 'wide')}</section>`;
  if (f.brk) return `<section class="blk fnow"><p class="mut">${f.brk.min}분 쉬는 중</p><p class="ft tnum">${a.left(f.brk.end)}</p><div class="bar"><i ${a.span(f.brk.start, f.brk.end)}></i></div><div class="two"><button class="btn" data-act="focusStart">다시 집중</button><button class="btn" data-act="breakStop">쉬기 끝</button></div></section>`;
  return `<section class="blk fidle"><div class="seg" role="group" aria-label="집중 길이">${f.lengths.map((m) => `<button data-act="focusMin" data-min="${m}" aria-pressed="${m === f.min}">${m}분</button>`).join('')}</div>${focusBtn(a, 'wide big')}
    <p class="mut">${f.today ? `오늘 ${f.today}번, ${f.todayMin}분 집중했어요` : `끝내면 ${f.min * 2} 코인을 받아요`}</p></section>`;
}
function lpBar(a) {
  const { s, esc } = a;
  if (!s.lp) return '';
  return `<section class="lp" aria-label="LP">${a.lp({ cls: 'disc' + (s.lp.playing ? ' spin' : ''), hex: '#1d2a44', label: '#f2c14e' })}
    <div class="lp-t"><b>${esc(s.lp.tracks[s.lp.i])}</b><span class="bar thin"><i data-lp-pos style="width:${s.lp.pos * 100}%"></i></span></div>
    <button class="btn ghost ic" data-act="lpNext" data-d="-1" aria-label="이전 곡">${a.lpIcon('prev', 16)}</button>
    <button class="btn ic lampo" data-act="lpToggle" aria-label="${s.lp.playing ? '일시 정지' : '재생'}">${a.lpIcon(s.lp.playing ? 'pause' : 'play', 16)}</button>
    <button class="btn ghost ic" data-act="lpNext" data-d="1" aria-label="다음 곡">${a.lpIcon('next', 16)}</button></section>`;
}
function questList(a) {
  const { s, esc, fmt, icon } = a;
  return `<ul class="quests">${s.quests.map((q) => { const done = q.value >= q.target; return `<li class="${done ? 'done' : ''}"><span class="ql">${q.lvl}</span><span class="qt">${esc(q.text)}</span><span class="qn tnum">${done ? icon('check', 14) : `${fmt(q.value)}/${fmt(q.target)}`}</span><span class="bar thin"><i style="width:${Math.min(100, (q.value / q.target) * 100)}%"></i></span></li>`; }).join('')}</ul>`;
}

// ---------- 개요 ----------
function over(a) {
  const { s, D, esc, icon } = a;
  const open = D.openTodos(s);
  const cat = `<section class="blk catb"><button class="catbtn" data-act="poke" aria-label="${esc(s.pet.name)} 쓰다듬기">${a.cat({ id: 'hero', px: 72 })}</button>
    <div class="cmeta"><p class="row"><b>${esc(s.pet.name)}</b><span class="lv tnum">Lv.${s.pet.lv}</span></p>
      <p class="row mut"><span>배부름</span><b class="tnum">${s.pet.food}%</b></p><div class="bar thin food"><i style="width:${s.pet.food}%"></i></div>
      <button class="btn sm" data-act="feed">${icon('ricebowl', 14)}밥 주기</button></div></section>`;
  const todo = `<section class="blk"><div class="row"><h2>할 일 <span class="mut tnum">${open.length}</span></h2><button class="btn ghost sm" data-ui="pg=todo">모두 보기</button></div>
    ${addForm('d05-add')}${open.length ? `<ul class="todos">${open.slice(0, 3).map((t) => todoLi(a, t, false)).join('')}</ul>` : `<p class="empty">${s.todos.length ? '할 일을 다 끝냈어요.' : '아직 할 일이 없어요.'}</p>`}</section>`;
  const right = a.wide ? `<section class="blk"><div class="row"><h2>퀘스트 <span class="mut tnum">${D.questsDone(s)}/3</span></h2></div>${questList(a)}</section>` : '';
  const map = `<section class="blk"><div class="row"><h2>노트 지도</h2><button class="btn ghost sm" data-ui="pg=map">크게 보기</button></div>${s.note == null ? '<p class="empty">노트를 열면 주변 노트가 보여요.</p>' : a.graph({ h: a.wide ? 220 : 170 })}</section>`;
  return `${head('개요', D.goalDone(s) ? '오늘 목표를 다 채웠어요' : s.focus.on ? '집중하는 중이에요' : '오늘도 조금씩 써 봐요', focusBtn(a))}
    <div class="cols"><div class="col">${goalLine(a)}${s.focus.on || s.focus.brk ? focusBlock(a) : D.breakOffer(s) ? `<section class="blk"><p class="mut">한 판 끝! 잠깐 쉴까요?</p><div class="two">${s.focus.breaks.map((m) => `<button class="btn" data-act="breakStart" data-min="${m}">${m}분 쉬기</button>`).join('')}</div></section>` : ''}${a.wide ? '' : cat}${todo}</div>${right ? `<div class="col">${cat}${right}</div>` : ''}</div>${map}${lpBar(a)}`;
}

// ---------- 집중 ----------
function focus(a) {
  const { s, icon } = a;
  const quiet = `<button class="btn ghost sm" data-act="quiet" aria-pressed="${s.quiet}">${icon(s.quiet ? 'bellOff' : 'bell', 14)}${s.quiet ? '말풍선 켜기' : '조용히'}</button>`;
  return `${head('집중', '끝내면 1분에 2 코인', focusBtn(a))}${focusBlock(a)}
    <section class="blk"><div class="row"><h2>오늘</h2>${quiet}</div><div class="nums"><div><span class="mut">횟수</span><b class="tnum">${s.focus.today}번</b></div><div><span class="mut">시간</span><b class="tnum">${s.focus.todayMin}분</b></div><div><span class="mut">뽀모도로</span><b>${s.settings.pomodoro ? '켬' : '끔'}</b></div></div>
    <p class="mut">뽀모도로를 켜면 쉬는 시간과 다음 판이 저절로 시작돼요. 설정의 목표와 집중에서 바꿔요.</p></section>`;
}

// ---------- 할 일 ----------
function todo(a) {
  const { s, D, ui } = a;
  const open = D.openTodos(s), done = D.doneTodos(s);
  return `${head('할 일', 'Vault Pet 안에만 저장돼요. 노트는 고치지 않아요.', done.length ? `<button class="btn" data-act="todoClear">끝낸 것 치우기</button>` : '')}
    <section class="blk">${addForm('d05-add2')}${open.length ? `<ul class="todos">${open.map((t) => todoLi(a, t)).join('')}</ul>` : `<p class="empty">${s.todos.length ? '남은 할 일이 없어요. 잘했어요.' : '아직 할 일이 없어요. 위에 적어 보세요.'}</p>`}
    ${done.length ? `<button class="fold" data-ui="fold=!" aria-expanded="${!!ui.fold}">끝낸 것 ${done.length}개 ${ui.fold ? '접기' : '펼치기'}</button>${ui.fold ? `<ul class="todos">${done.map((t) => todoLi(a, t)).join('')}</ul>` : ''}` : ''}</section>
    <section class="blk"><div class="row"><h2>오늘의 퀘스트 <span class="mut tnum">${D.questsDone(s)}/3</span></h2><button class="btn ghost sm" data-act="questSwap" ${s.questSwap ? 'disabled' : ''}>${s.questSwap ? '오늘은 바꿨어요' : '안 끝낸 것 바꾸기'}</button></div>${questList(a)}
    <ul class="hints">${s.quests.map((q) => `<li>${a.icon('bulb', 14)}<span>${a.esc(q.hint)}</span></li>`).join('')}</ul></section>`;
}

// ---------- 지도 ----------
function map(a) {
  const { s, D, esc } = a;
  if (s.note == null) return `${head('노트 지도', `노트 ${s.vault.notes}개, 링크 ${s.vault.links}개`, `<button class="btn lamp" data-act="obs" data-cmd="graph">그래프 뷰 열기</button>`)}<section class="blk"><p class="empty big">노트를 하나 열면 그 노트와 이어진 노트가 여기에 지도로 보여요.</p></section>`;
  const nb = D.neighbors(s.note);
  return `${head('노트 지도', `'${esc(D.NOTES[s.note])}' 주변, 노트 ${s.vault.notes}개, 링크 ${s.vault.links}개`, `<button class="btn lamp" data-act="obs" data-cmd="localGraph">로컬 그래프 열기</button>`)}
    <section class="blk mapb">${a.graph({ h: a.wide ? 380 : 300 })}<button class="btn" data-act="obs" data-cmd="graph">그래프 뷰 열기</button></section>
    <section class="blk"><h2>바로 이어진 노트 ${nb.length}개</h2><ul class="nb">${nb.map((i) => `<li><button class="btn ghost" data-act="openNote" data-note="${i}">${a.icon('scroll', 14)}${esc(D.NOTES[i])}</button></li>`).join('')}</ul></section>`;
}

// ---------- 고양이 ----------
function cat(a) {
  const { s, ui, D, esc, icon, fmt } = a;
  const segs = [['dress', '옷장'], ['shop', '상점'], ['food', '밥']];
  const wallet = `<span class="wallet">${icon('coin', 16)}<b class="tnum">${fmt(s.coins)}</b></span>`;
  const top = `${head(esc(s.pet.name), `Lv.${s.pet.lv}, 경험치 ${Math.round((s.pet.xp / s.pet.need) * 100)}%`, wallet)}
    <div class="stagecat"><button class="catbtn" data-act="poke" aria-label="쓰다듬기">${a.cat({ id: 'hero', px: a.wide ? 128 : 104 })}</button>
      <div class="wornl">${D.DATA.slots.filter((k) => s.worn[k]).map((k) => `<button class="tag" data-act="unwear" data-slot="${k}" aria-label="${D.slotName(k)} 벗기">${D.slotName(k)} ${esc(D.costume(s.worn[k]).name)} <span class="x">벗기</span></button>`).join('') || '<span class="mut">아무것도 안 입었어요</span>'}</div></div>
    <div class="seg wide3" role="tablist">${segs.map(([k, l]) => `<button role="tab" aria-selected="${ui.seg === k}" aria-pressed="${ui.seg === k}" data-ui="seg=${k}">${l}</button>`).join('')}</div>`;
  if (ui.seg === 'food') {
    return `${top}<section class="blk"><p class="row"><span>배부름 ${D.foodWord(s.pet.food)}</span><b class="tnum">${s.pet.food}%</b></p><div class="bar food"><i style="width:${s.pet.food}%"></i></div></section>
      <ul class="list">${D.DATA.foods.map((f) => { const n = s.pantry[f.key] || 0; return `<li>${icon(f.key, 28)}<span class="lt"><b>${esc(f.name)}</b><span class="mut">${f.group === 'meal' ? '밥' : '간식'}, ${n}개</span></span>${n ? `<button class="btn sm" data-act="feed" data-food="${f.key}">주기</button>` : ''}<button class="btn ghost sm" data-act="buyFood" data-key="${f.key}">${f.price} 코인</button></li>`; }).join('')}</ul>
      <div class="two"><button class="btn" data-act="obs" data-cmd="friends">${icon('paw', 16)}동네 친구</button><button class="btn" data-act="obs" data-cmd="workshop">${icon('gem', 16)}보물 공방</button></div>`;
  }
  const shop = ui.seg === 'shop';
  const list = D.DATA.costumes.filter((c) => (shop ? !s.owned.has(c.key) : s.owned.has(c.key)));
  const items = list.map((c) => {
    const on = s.worn[c.slot] === c.key;
    const lock = D.locked(s, c);
    const btn = !shop ? `<button class="btn sm ${on ? 'lampo' : ''}" data-act="wear" data-key="${c.key}" aria-pressed="${on}">${on ? '벗기' : '입기'}</button>` : lock ? `<span class="mut lock">${icon('lock', 14)}Lv.${c.level}</span>` : `<button class="btn sm lamp" data-act="buy" data-key="${c.key}" data-wear="1">${fmt(c.price)} 코인에 사기</button>`;
    return `<li class="it ${on ? 'on' : ''} ${lock ? 'locked' : ''}">${a.cat({ id: 'it-' + c.key, px: 56, acc: c.key, still: true })}<span class="lt"><b>${esc(c.name)}</b><span class="mut">${D.slotName(c.slot)}</span></span>${btn}</li>`;
  }).join('');
  return `${top}${!shop ? `<div class="furs" role="group" aria-label="털색">${D.DATA.furs.map((f) => `<button class="fur ${s.pet.fur === f.key ? 'on' : ''}" data-act="fur" data-key="${f.key}" aria-pressed="${s.pet.fur === f.key}" ${s.furs.has(f.key) ? '' : 'disabled'} aria-label="털색 ${f.name}">${a.cat({ id: 'fur-' + f.key, px: 30, fur: f.key, acc: 'none', still: true })}</button>`).join('')}</div>` : ''}
    <ul class="list items">${items || `<li class="empty">${shop ? '살 수 있는 것을 다 샀어요.' : '아직 가진 옷이 없어요. 상점에서 골라 보세요.'}</li>`}</ul>
    ${!shop && Object.keys(s.worn).length ? `<button class="btn ghost" data-act="undressAll">모두 벗기</button>` : ''}`;
}

// ---------- 기록 ----------
function rec(a) {
  const { s, ui, D, esc, icon, fmt } = a;
  const st = s.stats;
  const max = Math.max(1, ...st.days);
  const f = ui.bf || 'all';
  const list = s.badges.filter((b) => f === 'all' || (f === 'done' ? b.value >= b.target : b.value < b.target));
  const days = ['월', '화', '수', '목', '금', '토', '일'];
  return `${head('기록', `배지 ${s.badgeDone}/${s.badgeTotal}`, `<button class="btn" data-act="obs" data-cmd="card">자랑 카드</button>`)}
    <div class="nums six">${[['글자', st.chars], ['링크', st.links], ['새 노트', st.notes], ['집중', st.focus], ['할 일', st.todos], ['연속', s.streak]].map(([l, v]) => `<div><span class="mut">${l}</span><b class="tnum">${fmt(v)}</b></div>`).join('')}</div>
    <section class="blk"><h2>최근 14일</h2>${st.days.length ? `<div class="days">${st.days.map((v) => `<i style="height:${Math.max(3, (v / max) * 100)}%"></i>`).join('')}</div>` : '<p class="empty">글을 쓰면 여기에 쌓여요.</p>'}</section>
    ${st.heat ? `<section class="blk"><h2>잘 쓰는 시간</h2><div class="heat" role="img" aria-label="평일 저녁과 주말 아침에 많이 써요">${st.heat.map((r, i) => `<span class="hd">${days[i]}</span>${r.map((v) => `<i class="h${v}"></i>`).join('')}`).join('')}</div><p class="mut">평일 저녁과 주말 아침에 많이 써요</p></section>` : ''}
    <section class="blk"><div class="row"><h2>배지</h2><div class="seg">${[['all', '전부'], ['todo', '하는 중'], ['done', '받음']].map(([k, l]) => `<button data-ui="bf=${k}" aria-pressed="${f === k}">${l}</button>`).join('')}</div></div>
    <ul class="list">${list.map((b) => { const d = b.value >= b.target; return `<li class="${d ? '' : 'dim'}">${icon(d ? 'medal' : 'lock', 20)}<span class="lt"><b>${esc(b.name)}</b><span class="mut">${esc(b.desc)}, ${esc(b.reward)}</span></span><span class="mut tnum">${d ? esc(b.date) : `${fmt(Math.min(b.value, b.target))}/${fmt(b.target)}`}</span></li>`; }).join('') || '<li class="empty">여기에 맞는 배지가 없어요.</li>'}</ul></section>`;
}

// ---------- 설정 ----------
function set(a) {
  const { ui, D, esc } = a;
  const groups = Object.entries(D.SETTING_GROUPS);
  const items = D.SETTINGS.filter((x) => x.g === ui.grp);
  return `${head('설정', '바꾸면 바로 저장돼요', '')}
    <div class="chips" role="tablist" aria-label="설정 묶음">${groups.map(([g, l]) => `<button role="tab" aria-selected="${ui.grp === g}" aria-pressed="${ui.grp === g}" data-ui="grp=${g}">${l}</button>`).join('')}<button aria-pressed="${ui.grp === 'more'}" data-ui="grp=more">그 밖에</button></div>
    <section class="blk fields">${ui.grp === 'more' ? D.SETTING_MORE.map((m) => `<button class="rowbtn ${m.danger ? 'danger' : ''}" data-act="${m.act}" data-cmd="${m.cmd}"><b>${esc(m.label)}</b>${m.sub ? `<span class="mut">${esc(m.sub)}</span>` : ''}</button>`).join('') : items.map((x) => `<div class="field"><label for="f-${x.key}"><b>${esc(x.label)}</b>${x.sub ? `<span class="mut">${esc(x.sub)}</span>` : ''}</label>${a.control(x)}</div>`).join('')}</section>`;
}
