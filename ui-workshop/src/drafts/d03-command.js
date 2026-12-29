// 시안 3. 명령 상자: 맨 위 입력칸 하나로 할 일 더하기, 집중 시작, 화면 찾기를 다 한다
VPW.draft({
  id: 'd03',
  no: 3,
  name: '명령 상자',
  line: '맨 위 입력칸 하나에 적기만 하면 할 일, 집중, 밥, 화면 이동이 되는 안',
  idea: '옵시디언을 쓰는 사람은 명령 팔레트에 익숙하다. 하우스 맨 위에 입력칸을 두고, 적은 글에 맞는 일을 바로 아래에 띄운다. Enter 한 번이면 할 일이 들어가고, 키 하나로 집중과 밥을 한다.',
  pros: [
    '할 일 더하기가 입력칸에 적고 Enter 한 번이에요. 어느 화면에 있든 같아요.',
    '"점심", "상점"처럼 적으면 그 설정이나 화면으로 바로 가요. 찾기 어려운 설정을 찾느라 스크롤하지 않아요.',
    'F 집중, E 밥 주기, / 입력칸처럼 키 안내가 화면에 글자로 보여요. 마우스 없이도 다 돼요.',
    '홈 카드가 작고 두 줄이라 사이드바에서도 노트 지도까지 거의 한 화면에 들어와요.',
    '설정 화면 맨 위에 찾기 칸이 있어 항목 이름으로 걸러 봐요.',
  ],
  cons: [
    '입력칸이 무엇을 할 수 있는지 처음에는 알기 어려워요. 그래서 비어 있을 때 추천을 보여 줘요.',
    '키 안내는 휴대폰에서는 쓸모가 없어서 숨겨요. 휴대폰에서는 장점이 줄어요.',
    '카드가 작아서 고양이 그림이 다른 시안보다 작아요.',
  ],
  solves: ['P1', 'P2', 'P3', 'P4', 'P5', 'P6', 'P7', 'P8'],
  where: [
    '맨 위 입력칸: 할 일 더하기, 집중 시작과 멈추기, 밥 주기, 퀘스트 바꾸기, 화면 이동, 설정 찾기, 노트 열기, 할 일 끝내기',
    '입력칸 옆 아이콘 줄: 홈, 고양이, 기록, 설정',
    '홈: 집중, 오늘 목표, 고양이, 퀘스트 카드 두 줄, 할 일, 노트 지도, LP',
    '자세히(할 일 전부, 퀘스트 힌트, 목표 주간)는 떠 있는 작은 창',
    '고양이: 옷과 상점 한 표, 밥, 친구와 공방 입구',
    '기록: 요약 숫자, 요일과 시간 표, 배지',
    '설정: 찾기 칸 + 묶음별 항목',
    '작은 카드: 할 일 입력칸, 집중 시작, 밥 주기',
  ],
  news: ['하우스 안 명령 입력칸과 키 단축 (새 기능)', '설정 찾기 (새 기능)', '작은 카드에서 할 일 더하기 (새 기능)'],
  taste: '기존 탭 대신 입력칸이 주인공이에요. 꾸밈을 거의 빼고 글과 줄로만 나눠서, 지난번에 말한 미니멀과 읽기 쉬움 쪽으로 더 갔어요. 탭은 아이콘과 글자로 남겨 두었어요.',
  mood: '흑연 같은 무채색에 호박색 하나만 강조로 썼어요. 픽셀 고양이의 치즈색과 호박색이 같은 따뜻한 쪽이라, 무채색 화면에서 고양이와 강조만 따뜻하게 떠요. 어두운 테마가 가장 이 시안다워요.',
  screens: { home: { page: 'home' }, cat: { page: 'cat', seg: 'wear' }, records: { page: 'rec' }, settings: { page: 'set' }, shop: { page: 'cat', seg: 'food' } },
  init(a) {
    a.ui.page = 'home';
    a.ui.seg = 'wear';
    a.ui.own = 'all';
    a.ui.q = '';
    a.ui.sel = 0;
  },
  keys(e, a) {
    const t = e.target;
    const inQ = t && t.id === 'd03-q';
    if (inQ) {
      const list = a._list ? a._list() : [];
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault();
        if (!list.length) return true;
        a.ui.sel = (a.ui.sel + (e.key === 'ArrowDown' ? 1 : -1) + list.length) % list.length;
        a._paint && a._paint();
        return true;
      }
      if (e.key === 'Enter') {
        if (e.isComposing) return true;
        e.preventDefault();
        const b = a._btn && a._btn(a.ui.sel);
        if (b) b.click();
        return true;
      }
      if (e.key === 'Escape') {
        if (a.ui.q) { a.ui.q = ''; a.ui.sel = 0; a.render(); return true; }
        return false;
      }
      return true;
    }
    if (t && t.closest && t.closest('input,textarea,select')) return false;
    if (e.ctrlKey || e.metaKey || e.altKey) return false;
    const k = e.key.toLowerCase();
    if (k === '/' || k === 't') { e.preventDefault(); a._focusQ && a._focusQ(); return true; }
    if (k === 'f') { a.act(a.s.focus.on ? 'focusStop' : 'focusStart'); return true; }
    if (k === 'e') { a.act('feed'); return true; }
    const tabs = { 1: 'home', 2: 'cat', 3: 'rec', 4: 'set' };
    if (tabs[k]) { a.set({ page: tabs[k], pop: null }); return true; }
    return false;
  },
  after(view, a) {
    const q = view.querySelector('#d03-q');
    const box = view.querySelector('.sug');
    if (!q || !box) return;
    a._list = () => sugList(a);
    a._btn = (i) => box.querySelectorAll('button')[i];
    a._focusQ = () => q.focus();
    a._paint = () => { box.innerHTML = sugHtml(a); box.hidden = !a.ui.q; };
    q.addEventListener('input', () => { a.ui.q = q.value; a.ui.sel = 0; a._paint(); });
  },
  render(a) {
    const { ui, icon, esc } = a;
    const nav = [['home', '홈', 'home'], ['cat', '고양이', 'catface'], ['rec', '기록', 'chart'], ['set', '설정', 'gear']];
    const page = ({ home, cat: catPage, rec: records, set: settings }[ui.page] || home)(a);
    return `<div class="app d03" tabindex="-1">
      <header class="top">
        <div class="cmd">${icon('chat', 16)}<input id="d03-q" type="text" aria-label="무엇을 할까요" autocomplete="off" value="${esc(ui.q || '')}" placeholder="무엇을 할까요? 할 일도 여기에" aria-describedby="d03-keys"><kbd class="kbd-in">/</kbd></div>
        <div class="sug" role="listbox" aria-label="할 수 있는 일" ${ui.q ? '' : 'hidden'}>${sugHtml(a)}</div>
        <nav class="nav" aria-label="하우스">${nav.map(([k, l, ic], i) => `<button class="${ui.page === k ? 'on' : ''}" aria-current="${ui.page === k ? 'page' : 'false'}" data-ui="page=${k};pop=" data-k="nav-${k}">${icon(ic, 16)}<span>${l}</span><kbd>${i + 1}</kbd></button>`).join('')}</nav>
      </header>
      <main class="scroll" data-scroll="m-${ui.page}">${page}</main>
      <p class="keys" id="d03-keys"><span><kbd>F</kbd>집중</span><span><kbd>E</kbd>밥 주기</span><span><kbd>/</kbd>입력칸</span><span><kbd>1</kbd>~<kbd>4</kbd>화면</span></p>
      ${ui.pop ? pop(a) : ''}
    </div>`;
  },
  card(a) {
    const { s, D, icon, esc } = a;
    const f = s.focus;
    const pct = Math.round(D.goalPct(s) * 100);
    return `<div class="d03 pcard">
      <div class="pc-h"><b>${esc(s.pet.name)}</b><span class="muted tnum">Lv.${s.pet.lv}</span><span class="muted tnum pc-g">목표 ${pct}%</span><button class="btn ghost sm" data-act="obs" data-cmd="house">하우스</button></div>
      <form class="pc-add" data-act="todoAdd" autocomplete="off"><input name="text" id="d03-cadd" maxlength="200" placeholder="할 일 적고 Enter" aria-label="새 할 일"></form>
      <div class="pc-btns">${f.on ? `<button class="btn amber" data-act="focusStop"><span class="tnum">${a.left(f.end)}</span>멈추기</button>` : `<button class="btn amber" data-act="focusStart">${icon('hourglass', 14)}${f.min}분 집중</button>`}<button class="btn" data-act="feed">${icon('ricebowl', 14)}밥 주기 <span class="muted tnum">${s.pet.food}%</span></button></div>
      <p class="muted pc-n tnum">남은 할 일 ${D.openTodos(s).length}개</p>
    </div>`;
  },
});

// ---------- 입력칸 추천 ----------
function sugList(a) {
  const { s, D } = a;
  const q = String(a.ui.q || '').trim();
  if (!q) return [];
  const low = q.toLowerCase();
  const out = [];
  const add = (label, attrs, kind, keys = '') => out.push({ label, attrs, kind, keys });
  const f = s.focus;
  if (f.on) add('집중 멈추기', 'data-act="focusStop"', '집중', '집중 멈춤 그만 정지 focus');
  f.lengths.forEach((m) => add(`${m}분 집중 시작`, `data-act="focusStart" data-min="${m}"`, '집중', `집중 시작 타이머 뽀모도로 ${m} focus`));
  add('밥 주기', 'data-act="feed"', '고양이', '밥 먹이 배고 feed');
  add(s.quiet ? '말풍선 다시 켜기' : '말풍선 조용히', 'data-act="quiet"', '고양이', '조용 말풍선 알림 방해');
  add('안 끝낸 퀘스트 바꾸기', 'data-act="questSwap"', '퀘스트', '퀘스트 바꾸 quest');
  add('옷장 열기', 'data-ui="page=cat;seg=wear;own=mine;pop="', '화면', '옷장 옷 코스튬 입');
  add('상점 열기', 'data-ui="page=cat;seg=wear;own=shop;pop="', '화면', '상점 사기 구매 코인 shop');
  add('밥 사기', 'data-ui="page=cat;seg=food;pop="', '화면', '밥 간식 사기 상점');
  add('기록 보기', 'data-ui="page=rec;pop="', '화면', '기록 통계 배지 stats');
  add('할 일 전부 보기', 'data-ui="pop=todo"', '화면', '할 일 전부 목록 todo');
  add('퀘스트 힌트 보기', 'data-ui="pop=quest"', '화면', '퀘스트 힌트');
  add('오늘 목표 자세히', 'data-ui="pop=goal"', '화면', '목표 주간 goal');
  add('로컬 그래프 열기', 'data-act="obs" data-cmd="localGraph"', '옵시디언', '그래프 로컬 지도 graph');
  D.SETTINGS.forEach((x) => add(`설정: ${x.label}`, `data-ui="page=set;sq=${x.label};pop="`, '설정', `설정 ${x.label} ${x.sub || ''}`));
  D.openTodos(s).forEach((t) => add(`끝내기: ${t.text}`, `data-act="todoToggle" data-id="${t.id}"`, '할 일', t.text));
  D.NOTES.forEach((n, i) => add(`노트 열기: ${n}`, `data-act="openNote" data-note="${i}"`, '노트', n));
  const hit = out.filter((x) => (x.label + ' ' + x.keys).toLowerCase().includes(low)).slice(0, 6);
  const todo = { label: `할 일로 더하기: "${q}"`, attrs: `data-act="todoAdd" data-text="${D.esc(q)}"`, kind: '할 일' };
  // 딱 맞는 명령이 없으면 할 일 더하기가 맨 위
  const bare = (l) => l.replace(/^[^:]+: /, '').toLowerCase();
  hit.sort((x, y) => Number(bare(y.label).startsWith(low)) - Number(bare(x.label).startsWith(low)));
  return hit.length && bare(hit[0].label).startsWith(low) ? [...hit, todo] : [todo, ...hit];
}
function sugHtml(a) {
  const list = sugList(a);
  const sel = Math.min(a.ui.sel || 0, Math.max(0, list.length - 1));
  return list.map((x, i) => `<button role="option" aria-selected="${i === sel}" class="${i === sel ? 'on' : ''}" ${x.attrs.includes('data-ui="') ? x.attrs.replace('data-ui="', 'data-ui="q=;') : x.attrs + ' data-ui="q="'} data-k="sug-${i}"><span class="s-l">${a.esc(x.label)}</span><span class="s-k">${x.kind}</span>${i === sel ? '<kbd>Enter</kbd>' : ''}</button>`).join('');
}

// ---------- 홈 ----------
function todoRow(a, t) {
  return `<li class="${t.done ? 'done' : ''}"><label class="chk"><input type="checkbox" data-act="todoToggle" data-id="${t.id}" ${t.done ? 'checked' : ''}><span class="box" aria-hidden="true"></span><span class="tt">${a.esc(t.text)}</span></label></li>`;
}
function home(a) {
  const { s, D, esc, icon, fmt } = a;
  const f = s.focus;
  const pct = Math.round(D.goalPct(s) * 100);
  const focus = f.on
    ? `<section class="card c-focus run"><h2>집중 중</h2><p class="num tnum">${a.left(f.end)}</p><span class="bar"><i ${a.span(f.start, f.end)}></i></span><button class="btn" data-act="focusStop">멈추기 <kbd>F</kbd></button></section>`
    : f.brk
      ? `<section class="card c-focus run"><h2>${f.brk.min}분 쉬는 중</h2><p class="num tnum">${a.left(f.brk.end)}</p><span class="bar"><i ${a.span(f.brk.start, f.brk.end)}></i></span><div class="two"><button class="btn" data-act="focusStart">다시 집중</button><button class="btn" data-act="breakStop">쉬기 끝</button></div></section>`
      : `<section class="card c-focus"><h2>집중</h2><div class="mins" role="group" aria-label="집중 길이">${f.lengths.map((m) => `<button data-act="focusMin" data-min="${m}" aria-pressed="${m === f.min}">${m}</button>`).join('')}<span class="muted">분</span></div>
        <button class="btn amber" data-act="focusStart">${icon('hourglass', 14)}집중 시작 <kbd>F</kbd></button>
        ${D.breakOffer(s) ? `<div class="two">${f.breaks.map((m) => `<button class="btn" data-act="breakStart" data-min="${m}">${m}분 쉬기</button>`).join('')}</div>` : ''}
        <p class="muted small tnum">${f.today ? `오늘 ${f.today}번, ${f.todayMin}분` : `끝내면 ${f.min * 2} 코인`}</p></section>`;
  const goal = `<section class="card"><h2><button class="h-btn" data-ui="pop=goal" aria-haspopup="dialog">오늘 목표 <span class="more">자세히</span></button></h2>
    <p class="num tnum">${pct}<span class="u">%</span></p><span class="bar"><i style="width:${pct}%"></i></span>
    <p class="muted small tnum">${fmt(s.goal.value)}/${fmt(s.goal.target)}${D.unit(s)}</p><p class="small tnum">${icon('fire', 14)}${s.streak ? `${s.streak}일 연속` : '오늘부터'}</p></section>`;
  const xp = Math.round((s.pet.xp / s.pet.need) * 100);
  const cat = `<section class="card c-cat half2"><h2>${esc(s.pet.name)} <span class="muted tnum">Lv.${s.pet.lv}</span></h2>
    <div class="c-row"><button class="cat-btn" data-act="poke" aria-label="${esc(s.pet.name)} 쓰다듬기">${a.cat({ id: 'hero', px: 64 })}</button><dl class="mini"><div><dt>경험치</dt><dd class="tnum">${xp}%</dd></div><div><dt>배부름</dt><dd class="tnum ${s.pet.food < 25 ? 'warn' : ''}">${s.pet.food}%</dd></div></dl></div>
    <button class="btn" data-act="feed">${icon('ricebowl', 14)}밥 주기 <kbd>E</kbd></button></section>`;
  const qd = D.questsDone(s);
  const quest = `<section class="card half2"><h2><button class="h-btn" data-ui="pop=quest" aria-haspopup="dialog">퀘스트 <span class="muted tnum">${qd}/3</span><span class="more">힌트</span></button></h2>
    <ul class="ql">${s.quests.map((q) => { const done = q.value >= q.target; return `<li class="${done ? 'done' : ''}"><span>${esc(q.text)}</span><span class="tnum muted">${done ? icon('check', 14) : `${fmt(q.value)}/${fmt(q.target)}`}</span></li>`; }).join('')}</ul></section>`;
  const open = D.openTodos(s);
  const todo = `<section class="card wide todo-c"><h2><button class="h-btn" data-ui="pop=todo" aria-haspopup="dialog">할 일 <span class="muted tnum">${open.length}</span><span class="more">전부</span></button></h2>
    ${open.length ? `<ul class="todos">${open.slice(0, 4).map((t) => todoRow(a, t)).join('')}</ul>` : `<p class="muted">${s.todos.length ? '할 일을 다 끝냈어요.' : '할 일이 없어요. 맨 위 입력칸에 적고 Enter 를 누르세요.'}</p>`}</section>`;
  const map = `<section class="card wide"><h2>노트 지도 <span class="muted tnum">노트 ${s.vault.notes}, 링크 ${s.vault.links}</span></h2>
    ${s.note == null ? `<div class="map-empty">노트를 열면 그 노트 주변이 보여요.</div>` : `${a.graph({ h: a.wide ? 210 : 150 })}<div class="two"><button class="btn" data-act="obs" data-cmd="localGraph">로컬 그래프</button><button class="btn" data-act="obs" data-cmd="graph">그래프 뷰</button></div>`}</section>`;
  const lp = s.lp ? `<section class="card wide lp">${a.lp({ cls: 'disc' + (s.lp.playing ? ' spin' : ''), hex: '#2a2a2a', label: '#f2a93b' })}<div class="lp-t"><b>${esc(s.lp.tracks[s.lp.i])}</b><span class="bar"><i data-lp-pos style="width:${s.lp.pos * 100}%"></i></span></div>
    <button class="btn icon" data-act="lpNext" data-d="-1" aria-label="이전 곡">${a.lpIcon('prev', 16)}</button><button class="btn icon" data-act="lpToggle" aria-label="${s.lp.playing ? '일시 정지' : '재생'}">${a.lpIcon(s.lp.playing ? 'pause' : 'play', 16)}</button><button class="btn icon" data-act="lpNext" data-d="1" aria-label="다음 곡">${a.lpIcon('next', 16)}</button></section>` : '';
  return `<div class="grid">${focus}${goal}${cat}${quest}${todo}${map}${lp}</div>`;
}

// ---------- 떠 있는 작은 창 ----------
function pop(a) {
  const { s, ui, D, esc, icon, fmt } = a;
  let title = '', body = '', act = '';
  if (ui.pop === 'todo') {
    const open = D.openTodos(s), done = D.doneTodos(s);
    title = '할 일';
    if (done.length) act = `<button class="btn sm" data-act="todoClear">끝낸 것 치우기</button>`;
    body = `<form class="add" data-act="todoAdd" autocomplete="off"><input name="text" id="d03-add" maxlength="200" placeholder="새 할 일" aria-label="새 할 일"><button class="btn" type="submit">더하기</button></form>
      ${open.length ? `<ul class="todos">${open.map((t) => `${todoRow(a, t).slice(0, -5)}<button class="btn sm ghost" data-act="todoDel" data-id="${t.id}" aria-label="${esc(t.text)} 지우기">지우기</button></li>`).join('')}</ul>` : '<p class="muted">남은 할 일이 없어요.</p>'}
      ${done.length ? `<h3>끝낸 것</h3><ul class="todos">${done.map((t) => todoRow(a, t)).join('')}</ul>` : ''}`;
  } else if (ui.pop === 'quest') {
    title = '오늘의 퀘스트';
    act = `<button class="btn sm" data-act="questSwap" ${s.questSwap ? 'disabled' : ''}>${s.questSwap ? '오늘은 바꿨어요' : '안 끝낸 것 바꾸기'}</button>`;
    body = `<ul class="qh">${s.quests.map((q) => `<li class="${q.value >= q.target ? 'done' : ''}"><p><span class="tag">${q.lvl}</span><b>${esc(q.text)}</b><span class="tnum muted">${fmt(q.value)}/${fmt(q.target)}</span></p><p class="muted">${esc(q.hint)}</p></li>`).join('')}</ul>`;
  } else if (ui.pop === 'goal') {
    title = '오늘 목표';
    const days = ['월', '화', '수', '목', '금', '토', '오늘'];
    const max = Math.max(s.goal.target, ...s.week, 1);
    body = `<ul class="wk">${s.week.map((v, i) => `<li class="${v >= s.goal.target ? 'on' : ''}"><span>${days[i]}</span><span class="bar"><i style="width:${(v / max) * 100}%"></i></span><b class="tnum">${fmt(v)}</b></li>`).join('')}</ul>
      <p class="muted">연속 ${s.streak}일, 가장 길게 ${s.bestStreak}일</p>
      <div class="two">${[1000, 2000].map((n) => `<button class="btn" data-act="goalTarget" data-n="${n}" aria-pressed="${s.goal.target === n}">하루 ${fmt(n)}자로</button>`).join('')}</div>`;
  }
  return `<div class="pop-bg" data-ui="pop="></div><section class="pop" role="dialog" aria-modal="true" aria-labelledby="d03-pt"><header><h2 id="d03-pt">${title}</h2>${act}<button class="btn sm ghost" data-ui="pop=" aria-label="닫기">닫기 <kbd>Esc</kbd></button></header><div class="pop-b" data-scroll="pop">${body}</div></section>`;
}

// ---------- 고양이 ----------
function catPage(a) {
  const { s, ui, D, esc, icon, fmt } = a;
  const segs = [['wear', '옷과 상점'], ['food', '밥'], ['more', '친구와 공방']];
  let body = '';
  if (ui.seg === 'food') {
    body = `<table class="tbl"><thead><tr><th>밥과 간식</th><th>있음</th><th>사기와 주기</th></tr></thead><tbody>${D.DATA.foods.map((f) => { const n = s.pantry[f.key] || 0; return `<tr><td><span class="nm">${icon(f.key, 24)}${esc(f.name)}</span></td><td class="tnum">${n}</td><td class="acts">${n ? `<button class="btn sm" data-act="feed" data-food="${f.key}">주기</button>` : ''}<button class="btn sm ghost" data-act="buyFood" data-key="${f.key}">${f.price} 코인에 사기</button></td></tr>`; }).join('')}</tbody></table>`;
  } else if (ui.seg === 'more') {
    body = `<ul class="links"><li><button class="row" data-act="obs" data-cmd="friends">${icon('paw', 20)}<span><b>동네 친구</b><span class="muted">${s.friends.met}/${s.friends.total} 만남</span></span></button></li><li><button class="row" data-act="obs" data-cmd="workshop">${icon('gem', 20)}<span><b>보물 공방</b><span class="muted">보물 ${s.treasures.kinds}/${s.treasures.total}종</span></span></button></li></ul>`;
  } else {
    const filt = [['all', '전부'], ['mine', '가진 것'], ['shop', '살 것']];
    const list = D.DATA.costumes.filter((c) => (ui.own === 'mine' ? s.owned.has(c.key) : ui.own === 'shop' ? !s.owned.has(c.key) : true) && (!ui.slot || ui.slot === 'all' || c.slot === ui.slot));
    body = `<div class="bar-f"><div class="seg" role="group" aria-label="보기">${filt.map(([k, l]) => `<button data-ui="own=${k}" aria-pressed="${ui.own === k}">${l}</button>`).join('')}</div>
      <label class="slotsel"><select data-ui-input="slot" aria-label="부위">${['all', ...D.DATA.slots].map((k) => `<option value="${k}" ${(ui.slot || 'all') === k ? 'selected' : ''}>${k === 'all' ? '모든 부위' : D.slotName(k)}</option>`).join('')}</select></label></div>
      <ul class="costumes">${list.map((c) => { const own = s.owned.has(c.key), on = s.worn[c.slot] === c.key, lock = D.locked(s, c); return `<li class="${on ? 'on' : ''} ${lock ? 'lock' : ''}">${a.cat({ id: 'c-' + c.key, px: 44, acc: c.key, still: true })}<span class="nm2"><b>${esc(c.name)}</b><span class="muted">${D.slotName(c.slot)}${own ? ', 가짐' : lock ? `, Lv.${c.level}부터` : `, ${fmt(c.price)} 코인`}</span></span>
        ${own ? `<button class="btn sm ${on ? 'amber' : ''}" data-act="wear" data-key="${c.key}" aria-pressed="${on}">${on ? '벗기' : '입기'}</button>` : lock ? `<span class="muted small">${icon('lock', 14)}</span>` : `<button class="btn sm" data-act="buy" data-key="${c.key}" data-wear="1">사서 입기</button>`}</li>`; }).join('') || '<li class="muted">여기에 맞는 옷이 없어요.</li>'}</ul>`;
  }
  const worn = D.wornList(s);
  return `<div class="page"><section class="who">${a.cat({ id: 'hero', px: a.wide ? 112 : 80 })}<div><h2>${esc(s.pet.name)} <span class="muted tnum">Lv.${s.pet.lv}</span></h2><p class="muted tnum">${icon('coin', 14)}${fmt(s.coins)} 코인, 배부름 ${s.pet.food}%</p><p class="small">${worn.length ? `입은 것: ${worn.map((k) => esc((D.costume(k) || {}).name || k)).join(', ')}` : '입은 옷이 없어요'}</p>${worn.length ? `<button class="btn sm ghost" data-act="undressAll">모두 벗기</button>` : ''}</div></section>
    <div class="tabs" role="tablist" aria-label="고양이">${segs.map(([k, l]) => `<button role="tab" aria-selected="${ui.seg === k}" data-ui="seg=${k}">${l}</button>`).join('')}</div>${body}</div>`;
}

// ---------- 기록 ----------
function records(a) {
  const { s, D, esc, icon, fmt } = a;
  const st = s.stats;
  const nums = [['글자', fmt(st.chars)], ['링크', fmt(st.links)], ['새 노트', fmt(st.notes)], ['집중', fmt(st.focus)], ['할 일', fmt(st.todos)], ['연속', s.streak + '일']];
  const days = ['월', '화', '수', '목', '금', '토', '일'];
  const heat = st.heat ? `<div class="heat" role="img" aria-label="요일과 시간별로 쓴 양. 평일 저녁과 주말 아침에 많이 썼어요">${st.heat.map((row, d) => `<span class="hd">${days[d]}</span>${row.map((v) => `<i class="h${v}"></i>`).join('')}`).join('')}<span></span>${[0, 6, 12, 18].map((h) => `<span class="hh" style="grid-column:${h + 2} / span 6">${h}시</span>`).join('')}</div>` : '<p class="muted">아직 쓴 기록이 없어요. 노트에 쓰면 언제 많이 쓰는지 여기 보여요.</p>';
  return `<div class="page"><div class="ph"><h2>기록</h2><button class="btn sm" data-act="obs" data-cmd="card">자랑 카드 만들기</button></div>
    <dl class="nums">${nums.map(([l, v]) => `<div><dt>${l}</dt><dd class="tnum">${v}</dd></div>`).join('')}</dl>
    <section><h3>언제 쓰나요</h3>${heat}</section>
    <section><h3>배지 <span class="muted tnum">${s.badgeDone}/${s.badgeTotal}</span></h3><ul class="bl">${s.badges.map((b) => { const done = b.value >= b.target; return `<li class="${done ? 'done' : ''}">${icon(done ? 'medal' : 'lock', 18)}<span><b>${esc(b.name)}</b> <span class="muted">${esc(b.desc)}</span></span><span class="tnum muted">${done ? esc(b.date) : `${Math.floor((Math.min(b.value, b.target) / b.target) * 100)}%`}</span></li>`; }).join('')}</ul></section></div>`;
}

// ---------- 설정 ----------
function settings(a) {
  const { ui, D, esc } = a;
  const sq = String(ui.sq || '').trim();
  const hit = (x) => !sq || (x.label + (x.sub || '')).includes(sq);
  const groups = Object.entries(D.SETTING_GROUPS).map(([g, l]) => [l, D.SETTINGS.filter((x) => x.g === g && hit(x))]).filter(([, l]) => l.length);
  return `<div class="page"><div class="ph"><h2>설정</h2></div>
    <form class="sfind" data-act="toast" data-msg="${sq ? `'${esc(sq)}' 찾은 결과예요` : '찾을 말을 적어 주세요'}" autocomplete="off"><input id="d03-sq" type="search" aria-label="설정 찾기" value="${esc(sq)}" placeholder="설정 찾기 (예: 점심)" data-ui-input="sq">${sq ? `<button class="btn sm ghost" type="button" data-ui="sq=">지우기</button>` : ''}</form>
    ${groups.length ? groups.map(([l, items]) => `<section class="sg"><h3>${l}</h3>${items.map((x) => `<div class="field"><label for="f-${x.key}"><b>${esc(x.label)}</b>${x.sub ? `<span class="muted">${esc(x.sub)}</span>` : ''}</label>${a.control(x)}</div>`).join('')}</section>`).join('') : `<p class="muted">'${esc(sq)}'에 맞는 설정이 없어요.</p>`}
    ${sq ? '' : `<section class="sg"><h3>그 밖에</h3>${D.SETTING_MORE.map((m) => `<button class="row ${m.danger ? 'danger' : ''}" data-act="${m.act}" data-cmd="${m.cmd}"><span><b>${esc(m.label)}</b>${m.sub ? `<span class="muted">${esc(m.sub)}</span>` : ''}</span></button>`).join('')}</section>`}</div>`;
}
