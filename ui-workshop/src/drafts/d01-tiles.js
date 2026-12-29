// 시안 1. 정돈 타일: 지난번에 고른 타일 구조는 지키고, 찾은 불편만 고친다
VPW.draft({
  id: 'd01',
  no: 1,
  name: '정돈 타일',
  line: '지난번에 고른 타일을 지키고, 작은 글자와 숨은 동작만 고친 안',
  idea: '구조는 그대로 두고 읽기와 누르기를 고친다. 타일마다 보이는 자세히 단추, 숫자로 보이는 상태, 한 화면이 된 옷장과 상점.',
  pros: [
    '모든 글자를 13px 이상, 단추를 32px 이상으로 키웠어요.',
    '타일 오른쪽 위에 자세히 단추가 보여요. 빈 곳을 눌러야 열리던 숨은 동작이 없어요.',
    '오늘 집중 횟수, 배부름 숫자, 연속 일수를 글자로 늘 보여 줘요.',
    '퀘스트 셋이 타일에 다 보이고 진행 숫자도 보여요.',
    '옷장과 상점이 한 화면이라 입어 보고 바로 살 수 있어요.',
    '설정은 묶음별로 접혀 있어 한 번에 한 묶음만 펼쳐요.',
  ],
  cons: [
    '구조가 익숙한 만큼 새로움은 적어요.',
    '사이드바에서는 여전히 노트 지도와 LP 를 보려면 조금 스크롤해야 해요.',
    '타일이 일곱 개라 처음 설치한 사람에게는 한 번에 보이는 것이 많아요.',
  ],
  solves: ['P1', 'P2', 'P3', 'P4', 'P5', 'P6', 'P8', 'P9', 'P10'],
  where: [
    '홈: 오늘 목표, 집중, 고양이, 할 일, 퀘스트, 노트 지도, LP 타일',
    '고양이 탭: 꾸미기(옷장과 상점 합침), 밥과 간식, 친구와 공방 입구',
    '기록 탭: 요약 숫자, 14일 막대, 배지 목록(배지와 통계를 한 화면에)',
    '설정 탭: 다섯 묶음을 접었다 펴는 목록, 맨 아래 자주 안 쓰는 것',
    '작은 카드: 목표, 집중 시작, 밥 주기, 할 일 두 개',
  ],
  news: ['작은 카드에서 할 일 체크 (새 기능)'],
  taste: '지난번에 고른 타일, 아이콘 탭, 한 줄 LP, 전체 폭 노트 지도를 그대로 따랐어요.',
  mood: '지금 하우스의 크림과 테라코타를 덜 붉고 더 차분하게 다듬었어요. 픽셀 고양이의 치즈색과 같은 계열이라 고양이가 튀지 않고 어울려요.',
  screens: { home: { tab: 'home' }, cat: { tab: 'cat', seg: 'dress' }, records: { tab: 'rec' }, settings: { tab: 'set' }, shop: { tab: 'cat', seg: 'food' } },
  init(a) {
    a.ui.tab = 'home';
    a.ui.seg = 'dress';
    a.ui.slot = 'all';
    a.ui.grp = 'goal';
  },

  render(a) {
    const { s, ui, esc, icon } = a;
    const tabs = [['home', '홈', 'home'], ['cat', '고양이', 'catface'], ['rec', '기록', 'chart'], ['set', '설정', 'gear']];
    const body = { home: home, cat: catPage, rec: records, set: settings }[ui.tab] || home;
    return `<div class="app d01">
      <nav class="tabs" role="tablist" aria-label="하우스">
        ${tabs.map(([k, l, ic]) => `<button role="tab" aria-selected="${ui.tab === k}" class="${ui.tab === k ? 'on' : ''}" data-ui="tab=${k};sheet=" data-k="tab-${k}">${icon(ic, 20)}<span>${l}</span></button>`).join('')}
      </nav>
      <main class="scroll" data-scroll="main-${ui.tab}">${body(a)}</main>
      ${ui.sheet ? sheet(a) : ''}
    </div>`;
  },

  card(a) {
    const { s, D, esc, icon, fmt } = a;
    const pct = Math.round(D.goalPct(s) * 100);
    const open = D.openTodos(s).slice(0, 2);
    const f = s.focus;
    return `<div class="d01 pcard">
      <div class="pc-h"><b>${esc(s.pet.name)}</b><span class="lv">Lv.${s.pet.lv}</span><button class="btn ghost sm" data-act="obs" data-cmd="house">하우스 열기</button></div>
      <div class="pc-goal"><span>오늘 목표</span><b class="tnum">${fmt(s.goal.value)} / ${fmt(s.goal.target)}${D.unit(s)}</b></div>
      <div class="bar"><i style="width:${pct}%"></i></div>
      <div class="pc-btns">
        ${f.on ? `<button class="btn primary" data-act="focusStop">${icon('hourglass', 16)}<span class="tnum">${a.left(f.end)}</span> 멈추기</button>` : `<button class="btn primary" data-act="focusStart">${icon('hourglass', 16)}${f.min}분 집중 시작</button>`}
        <button class="btn" data-act="feed">${icon('ricebowl', 16)}밥 주기 <span class="tnum muted">${s.pet.food}%</span></button>
      </div>
      ${open.length ? `<ul class="pc-todo">${open.map((t) => `<li><label class="chk"><input type="checkbox" data-act="todoToggle" data-id="${t.id}"><span class="box" aria-hidden="true"></span><span>${esc(t.text)}</span></label></li>`).join('')}</ul>` : `<p class="muted pc-empty">남은 할 일이 없어요.</p>`}
    </div>`;
  },
});

// ---------- 홈 ----------
function d01Tile(id, title, right, body, cls = '') {
  return `<section class="tile t-${id} ${cls}" aria-labelledby="t1-${id}"><header class="t-h"><h2 id="t1-${id}">${title}</h2>${right}</header>${body}</section>`;
}
function d01More(id, label = '자세히') {
  return `<button class="btn ghost sm more" data-ui="sheet=${id}" aria-haspopup="dialog">${label}</button>`;
}
function home(a) {
  const { s, D, esc, icon, fmt } = a;
  const g = s.goal;
  const pct = Math.round(D.goalPct(s) * 100);
  const max = Math.max(g.target, ...s.week, 1);
  const goal = d01Tile('goal', '오늘 목표', d01More('goal'), `
    <div class="g-row"><p class="big tnum"><b>${fmt(g.value)}</b><span> / ${fmt(g.target)}${D.unit(s)}</span></p>
      <div class="week" aria-label="최근 7일">${s.week.map((v, i) => `<i class="${v >= g.target ? 'on' : ''} ${i === 6 ? 'today' : ''}" style="height:${Math.max(8, (v / max) * 100)}%"></i>`).join('')}</div></div>
    <div class="bar" role="progressbar" aria-label="오늘 목표" aria-valuenow="${pct}" aria-valuemin="0" aria-valuemax="100"><i style="width:${pct}%"></i></div>
    <p class="sub">${D.goalDone(s) ? `<b class="good">${icon('check', 14)}다 채웠어요. +${g.coins} 코인</b>` : `${fmt(D.goalLeft(s))}${D.unit(s)} 남았어요`}<span class="streak">${icon('fire', 14)}${s.streak ? `${s.streak}일 연속` : '오늘부터 시작'}</span></p>`, 'wide2');

  const f = s.focus;
  const quiet = `<button class="btn ghost sm icon-only ${s.quiet ? 'on' : ''}" data-act="quiet" aria-pressed="${s.quiet}" aria-label="${s.quiet ? '말풍선 다시 켜기' : '말풍선 조용히'}">${icon(s.quiet ? 'bellOff' : 'bell', 16)}</button>`;
  let fb;
  if (f.on) fb = `<p class="f-left tnum">${a.left(f.end)}</p><p class="sub">집중하는 중이에요. 말풍선은 쉬어요.</p><div class="bar light"><i ${a.span(f.start, f.end)}></i></div><button class="btn wide-btn" data-act="focusStop">멈추기</button>`;
  else if (f.brk) fb = `<p class="f-left tnum">${a.left(f.brk.end)}</p><p class="sub">${f.brk.min}분 쉬는 중</p><div class="bar light"><i ${a.span(f.brk.start, f.brk.end)}></i></div><div class="row2"><button class="btn" data-act="focusStart">다시 집중</button><button class="btn" data-act="breakStop">쉬기 끝</button></div>`;
  else
    fb = `<div class="seg" role="group" aria-label="집중 길이">${f.lengths.map((m) => `<button data-act="focusMin" data-min="${m}" aria-pressed="${m === f.min}">${m}분</button>`).join('')}</div>
      <button class="btn primary wide-btn go" data-act="focusStart">${icon('hourglass', 16)}${f.min}분 집중 시작</button>
      ${D.breakOffer(s) ? `<div class="row2">${f.breaks.map((m) => `<button class="btn" data-act="breakStart" data-min="${m}">${m}분 쉬기</button>`).join('')}</div>` : ''}
      <p class="sub">${f.today ? `오늘 ${f.today}번, ${f.todayMin}분 집중했어요` : `끝내면 ${f.min * 2} 코인`}</p>`;
  const focus = d01Tile('focus', f.on ? '집중 중' : f.brk ? '쉬는 중' : '집중', quiet, fb, f.on || f.brk ? 'running' : '');

  const xpPct = Math.round((s.pet.xp / s.pet.need) * 100);
  const cat = d01Tile('cat', `<span class="nm">${esc(s.pet.name)}</span>`, `<span class="lv tnum">Lv.${s.pet.lv}</span>`, `
    <div class="c-body"><button class="cat-btn" data-act="poke" aria-label="${esc(s.pet.name)} 쓰다듬기">${a.cat({ id: 'hero', px: 84 })}</button>
      <div class="c-meta">
        <p class="meta-row"><span>경험치</span><b class="tnum">${xpPct}%</b></p><div class="bar thin"><i style="width:${xpPct}%"></i></div>
        <p class="meta-row"><span>배부름</span><b class="tnum ${s.pet.food < 25 ? 'warn' : ''}">${s.pet.food}%</b></p><div class="bar thin food"><i style="width:${s.pet.food}%"></i></div>
      </div></div>
    <button class="btn ${s.pet.food < 50 ? 'primary' : ''} wide-btn" data-act="feed">${icon('ricebowl', 16)}밥 주기 <span class="muted-in">${D.mealCount(s)}개</span></button>
    <button class="btn ghost sm wide-btn" data-ui="tab=cat;seg=dress">${icon('ribbon', 14)}꾸미기</button>`);

  const open = D.openTodos(s);
  const rows = open.slice(0, 3);
  const todo = d01Tile('todo', `할 일 <span class="count tnum">${open.length}</span>`, d01More('todo', open.length > 3 ? `${open.length - 3}개 더 보기` : '자세히'), `
    <form class="add" data-act="todoAdd" autocomplete="off"><input name="text" id="d01-add" maxlength="200" placeholder="할 일을 적고 Enter" aria-label="새 할 일"><button class="btn" type="submit">더하기</button></form>
    ${rows.length ? `<ul class="todos">${rows.map((t) => todoRow(a, t)).join('')}</ul>` : `<p class="empty">${s.todos.length ? `${icon('sparkle', 14)}할 일을 다 끝냈어요.` : '아직 할 일이 없어요. 위에 적어 보세요.'}</p>`}`, 'wide2');

  const qd = D.questsDone(s);
  const quests = d01Tile('quest', `퀘스트 <span class="count tnum">${qd}/3</span>`, d01More('quest', '힌트 보기'), `
    <ul class="quests">${s.quests.map((q) => { const p = Math.min(100, (q.value / q.target) * 100); const done = q.value >= q.target; return `<li class="${done ? 'done' : ''}"><span class="q-l lv-${q.lvl}">${q.lvl}</span><span class="q-t">${esc(q.text)}</span><span class="q-n tnum">${done ? icon('check', 14) : `${fmt(q.value)}/${fmt(q.target)}`}</span><span class="bar thin"><i style="width:${p}%"></i></span></li>`; }).join('')}</ul>`, 'wide2');

  const map = d01Tile('map', '노트 지도', `<span class="sub tnum">노트 ${s.vault.notes}개, 링크 ${s.vault.links}개</span>`, s.note == null ? `<div class="map-empty"><p>노트를 열면 그 노트 주변이 지도로 보여요.</p></div>` : `
    ${a.graph({ h: a.wide ? 220 : 170 })}
    <div class="row2"><button class="btn" data-act="obs" data-cmd="localGraph">로컬 그래프 열기</button><button class="btn" data-act="obs" data-cmd="graph">그래프 뷰 열기</button></div>`, 'full');

  const lp = s.lp ? `<section class="tile t-lp full" aria-label="LP">
      <div class="lp">${a.lp({ cls: 'disc' + (s.lp.playing ? ' spin' : ''), hex: '#2b3a55', pat: 'plain' })}
        <div class="lp-t"><b>${esc(s.lp.tracks[s.lp.i])}</b><span>${esc(s.lp.album)}</span><span class="bar thin"><i data-lp-pos style="width:${s.lp.pos * 100}%"></i></span></div>
        <button class="btn ghost sm icon-only" data-act="lpNext" data-d="-1" aria-label="이전 곡">${a.lpIcon('prev', 16)}</button>
        <button class="btn primary sm icon-only" data-act="lpToggle" aria-label="${s.lp.playing ? '일시 정지' : '재생'}">${a.lpIcon(s.lp.playing ? 'pause' : 'play', 16)}</button>
        <button class="btn ghost sm icon-only" data-act="lpNext" data-d="1" aria-label="다음 곡">${a.lpIcon('next', 16)}</button>
      </div></section>` : '';
  return `<div class="grid">${goal}${focus}${cat}${todo}${quests}${map}${lp}</div>`;
}
function todoRow(a, t) {
  return `<li class="${t.done ? 'done' : ''}"><label class="chk"><input type="checkbox" data-act="todoToggle" data-id="${t.id}" ${t.done ? 'checked' : ''}><span class="box" aria-hidden="true"></span><span class="tt">${a.esc(t.text)}</span></label></li>`;
}

// ---------- 시트 ----------
function sheet(a) {
  const { s, ui, D, esc, icon, fmt } = a;
  let title = '', body = '', acts = '';
  if (ui.sheet === 'goal') {
    title = '오늘 목표';
    const days = ['월', '화', '수', '목', '금', '토', '오늘'];
    const max = Math.max(s.goal.target, ...s.week, 1);
    body = `<ul class="weekrows">${s.week.map((v, i) => `<li class="${v >= s.goal.target ? 'on' : ''}"><span>${days[i]}</span><span class="bar"><i style="width:${(v / max) * 100}%"></i></span><b class="tnum">${fmt(v)}</b></li>`).join('')}</ul>
      <p class="sub">연속 ${s.streak}일, 가장 길게 ${s.bestStreak}일</p>
      <h3>하루 목표 바꾸기</h3><div class="seg">${[500, 1000, 2000, 3000].map((n) => `<button data-act="goalTarget" data-n="${n}" aria-pressed="${s.goal.target === n}">${fmt(n)}자</button>`).join('')}</div>`;
  } else if (ui.sheet === 'todo') {
    title = '할 일';
    const open = D.openTodos(s), done = D.doneTodos(s);
    acts = done.length ? `<button class="btn ghost sm" data-act="todoClear">끝낸 것 치우기</button>` : '';
    body = `<form class="add" data-act="todoAdd" autocomplete="off"><input name="text" id="d01-add2" maxlength="200" placeholder="할 일을 적고 Enter" aria-label="새 할 일"><button class="btn" type="submit">더하기</button></form>
      ${open.length ? `<ul class="todos">${open.map((t) => todoRow(a, t)).join('')}</ul>` : '<p class="empty">남은 할 일이 없어요.</p>'}
      ${done.length ? `<h3>끝낸 것 ${done.length}</h3><ul class="todos">${done.map((t) => todoRow(a, t)).join('')}</ul>` : ''}
      <p class="sub">할 일은 Vault Pet 안에만 저장돼요. 노트는 만들거나 고치지 않아요.</p>`;
  } else if (ui.sheet === 'quest') {
    title = '오늘의 퀘스트';
    acts = `<button class="btn ghost sm" data-act="questSwap" ${s.questSwap ? 'disabled' : ''}>${s.questSwap ? '오늘은 바꿨어요' : '안 끝낸 것 바꾸기'}</button>`;
    body = `<ul class="qcards">${s.quests.map((q) => `<li class="${q.value >= q.target ? 'done' : ''}"><div class="q-top"><span class="q-l lv-${q.lvl}">${q.lvl}</span><b>${esc(q.text)}</b><span class="tnum">${fmt(q.value)}/${fmt(q.target)}</span></div><p class="hint">${icon('bulb', 14)}${esc(q.hint)}</p></li>`).join('')}</ul>`;
  }
  return `<div class="sheet-bg" data-ui="sheet="></div><section class="sheet" role="dialog" aria-modal="true" aria-labelledby="d01-sh"><header class="sh-h"><h2 id="d01-sh">${title}</h2>${acts}<button class="btn ghost sm icon-only" data-ui="sheet=" aria-label="닫기">닫기</button></header><div class="sh-b" data-scroll="sheet">${body}</div></section>`;
}

// ---------- 고양이 ----------
function catPage(a) {
  const { s, ui, D, esc, icon, fmt } = a;
  const segs = [['dress', '꾸미기'], ['food', '밥과 간식'], ['more', '친구와 공방']];
  const head = `<div class="seg big" role="tablist" aria-label="고양이">${segs.map(([k, l]) => `<button role="tab" aria-selected="${ui.seg === k}" data-ui="seg=${k}" aria-pressed="${ui.seg === k}">${l}</button>`).join('')}</div>`;
  const wallet = `<p class="wallet">${icon('coin', 16)}<b class="tnum">${fmt(s.coins)}</b> 코인</p>`;
  if (ui.seg === 'food') {
    const foods = D.DATA.foods;
    return `<div class="page">${head}<div class="pg-h"><h2>밥과 간식</h2>${wallet}</div>
      <div class="feedbox"><button class="cat-btn" data-act="poke" aria-label="쓰다듬기">${a.cat({ id: 'hero', px: 72 })}</button><div><p class="meta-row"><span>배부름</span><b class="tnum">${s.pet.food}% ${D.foodWord(s.pet.food)}</b></p><div class="bar food"><i style="width:${s.pet.food}%"></i></div><p class="sub">배부름은 벌이 아니라 덤이에요. 배고파도 잘 놀아요.</p></div></div>
      <ul class="foods">${foods.map((f) => { const n = s.pantry[f.key] || 0; return `<li><span class="f-ic">${icon(f.key, 28)}</span><span class="f-t"><b>${esc(f.name)}</b><span class="sub">${f.group === 'meal' ? '밥' : '간식'}, ${n}개 있음</span></span>
        ${n ? `<button class="btn sm" data-act="feed" data-food="${f.key}">주기</button>` : ''}<button class="btn ghost sm" data-act="buyFood" data-key="${f.key}">${icon('coin', 14)}${f.price} 사기</button></li>`; }).join('')}</ul></div>`;
  }
  if (ui.seg === 'more') {
    return `<div class="page">${head}
      <div class="link-cards">
        <button class="lcard" data-act="obs" data-cmd="friends">${icon('paw', 24)}<b>동네 친구</b><span class="sub">${s.friends.met}/${s.friends.total} 만남${s.friends.now ? `, 지금 ${esc(s.friends.now)}가 놀러 왔어요` : ''}</span></button>
        <button class="lcard" data-act="obs" data-cmd="workshop">${icon('gem', 24)}<b>보물 공방</b><span class="sub">보물 ${s.treasures.kinds}/${s.treasures.total}종</span></button>
      </div><p class="sub">친구와 공방은 설정에서 끌 수 있어요. 끄면 이 칸도 사라져요.</p></div>`;
  }
  // 꾸미기: 옷장 + 상점
  const slots = ['all', ...D.DATA.slots.filter((k) => k !== 'set'), 'set'];
  const list = D.DATA.costumes.filter((c) => (ui.slot === 'all' || c.slot === ui.slot) && (!ui.mine || s.owned.has(c.key)));
  const worn = D.DATA.slots.filter((k) => s.worn[k]);
  return `<div class="page">${head}
    <div class="dress">
      <div class="preview"><div class="pv-cat">${a.cat({ id: 'hero', px: a.wide ? 144 : 112 })}</div>
        <div class="pv-side"><h2>입은 것</h2>${worn.length ? `<ul class="worn">${worn.map((k) => `<li><span class="sub">${D.slotName(k)}</span><b>${esc(D.costume(s.worn[k]) ? D.costume(s.worn[k]).name : s.worn[k])}</b><button class="btn ghost sm icon-only" data-act="unwear" data-slot="${k}" aria-label="${D.slotName(k)} 벗기">벗기</button></li>`).join('')}</ul><button class="btn ghost sm" data-act="undressAll">모두 벗기</button>` : '<p class="sub">아무것도 안 입었어요.</p>'}
        <div class="furs" role="group" aria-label="털색">${D.DATA.furs.map((f) => `<button class="fur ${s.pet.fur === f.key ? 'on' : ''}" data-act="fur" data-key="${f.key}" aria-pressed="${s.pet.fur === f.key}" ${s.furs.has(f.key) ? '' : 'disabled'} aria-label="털색 ${f.name}${s.furs.has(f.key) ? '' : ` Lv.${f.level}에 열림`}">${a.cat({ id: 'fur-' + f.key, px: 32, fur: f.key, acc: 'none', still: true })}</button>`).join('')}</div></div></div>
      <div class="filters"><div class="chips" role="group" aria-label="부위">${slots.map((k) => `<button class="chip" data-ui="slot=${k}" aria-pressed="${ui.slot === k}">${k === 'all' ? '전부' : D.slotName(k)}</button>`).join('')}</div>
        <label class="mine"><input type="checkbox" data-ui="mine=!" ${ui.mine ? 'checked' : ''}><span class="box" aria-hidden="true"></span>가진 것만</label>${wallet}</div>
      <ul class="items">${list.map((c) => item(a, c)).join('') || '<li class="empty">이 부위에 가진 코스튬이 없어요.</li>'}</ul>
    </div></div>`;
}
function item(a, c) {
  const { s, D, esc, icon, fmt } = a;
  const own = s.owned.has(c.key);
  const on = s.worn[c.slot] === c.key;
  const lock = D.locked(s, c);
  const btn = own
    ? `<button class="btn sm ${on ? 'on' : ''}" data-act="wear" data-key="${c.key}" aria-pressed="${on}">${on ? '벗기' : '입기'}</button>`
    : lock
      ? `<span class="lock">${icon('lock', 14)}Lv.${c.level}</span>`
      : `<button class="btn sm primary" data-act="buy" data-key="${c.key}" data-wear="1" ${s.coins < c.price ? 'aria-disabled="true"' : ''}>${icon('coin', 14)}${fmt(c.price)} 사서 입기</button>`;
  return `<li class="it ${on ? 'worn' : ''} ${lock ? 'locked' : ''}"><span class="it-slot">${D.slotName(c.slot)}</span>${a.cat({ id: 'it-' + c.key, px: 64, acc: c.key, still: true })}<b>${esc(c.name)}</b>${btn}</li>`;
}

// ---------- 기록 ----------
function records(a) {
  const { s, ui, D, esc, icon, fmt } = a;
  const st = s.stats;
  const nums = [['쓴 글자', st.chars], ['링크', st.links], ['새 노트', st.notes], ['집중', st.focus], ['끝낸 할 일', st.todos], ['연속', s.streak + '일']];
  const max = Math.max(1, ...st.days);
  const f = ui.bf || 'all';
  const list = s.badges.filter((b) => f === 'all' || (f === 'done' ? b.value >= b.target : b.value < b.target));
  return `<div class="page">
    <div class="pg-h"><h2>기록</h2><button class="btn ghost sm" data-act="obs" data-cmd="card">자랑 카드 만들기</button></div>
    <div class="nums">${nums.map(([l, v]) => `<div><span class="sub">${l}</span><b class="tnum">${typeof v === 'number' ? fmt(v) : v}</b></div>`).join('')}</div>
    <section class="panel"><h3>최근 14일 쓴 글자</h3>${st.days.length ? `<div class="days">${st.days.map((v) => `<i style="height:${Math.max(3, (v / max) * 100)}%" title=""></i>`).join('')}</div><p class="sub">가장 많이 쓴 날 ${fmt(max)}자</p>` : '<p class="empty">아직 기록이 없어요. 노트에 글을 쓰면 여기에 쌓여요.</p>'}</section>
    <section class="panel"><div class="pg-h"><h3>배지 <span class="tnum">${s.badgeDone}/${s.badgeTotal}</span></h3>
      <div class="chips">${[['all', '전부'], ['todo', '하는 중'], ['done', '받은 것']].map(([k, l]) => `<button class="chip" data-ui="bf=${k}" aria-pressed="${f === k}">${l}</button>`).join('')}</div></div>
      <ul class="badges">${list.map((b) => { const done = b.value >= b.target; return `<li class="${done ? 'done' : ''}">${icon(done ? 'medal' : 'lock', 20)}<span class="b-t"><b>${esc(b.name)}</b><span class="sub">${esc(b.desc)}, 보상 ${esc(b.reward)}</span></span><span class="b-n tnum">${done ? esc(b.date) : `${fmt(Math.min(b.value, b.target))}/${fmt(b.target)}`}</span></li>`; }).join('') || '<li class="empty">여기에 맞는 배지가 없어요.</li>'}</ul></section>
  </div>`;
}

// ---------- 설정 ----------
function settings(a) {
  const { s, ui, D, esc } = a;
  const groups = Object.entries(D.SETTING_GROUPS);
  return `<div class="page"><div class="pg-h"><h2>설정</h2></div>
    <div class="acc">${groups.map(([g, label]) => { const open = ui.grp === g; const items = D.SETTINGS.filter((x) => x.g === g); return `<section class="acc-i ${open ? 'open' : ''}"><h3><button class="acc-b" data-ui="grp=${open ? '' : g}" aria-expanded="${open}"><span>${label}</span><span class="sub">${items.length}개</span><span class="chev" aria-hidden="true">${open ? '−' : '+'}</span></button></h3>
      ${open ? `<div class="acc-p">${items.map((x) => `<div class="field"><label for="f-${x.key}"><b>${esc(x.label)}</b>${x.sub ? `<span class="sub">${esc(x.sub)}</span>` : ''}</label>${a.control(x)}</div>`).join('')}</div>` : ''}</section>`; }).join('')}</div>
    <section class="panel more-set"><h3>그 밖에</h3>${D.SETTING_MORE.map((m) => `<button class="row-btn ${m.danger ? 'danger' : ''}" data-act="${m.act}" data-cmd="${m.cmd}"><b>${esc(m.label)}</b>${m.sub ? `<span class="sub">${esc(m.sub)}</span>` : ''}</button>`).join('')}</section></div>`;
}
