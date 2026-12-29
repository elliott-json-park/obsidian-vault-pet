// 시안 7. 할 일 먼저: 홈의 대부분이 할 일. 목표, 집중, 배부름은 머리의 작은 계기
VPW.draft({
  id: 'd07',
  no: 7,
  name: '할 일 먼저',
  line: '홈을 할 일 목록으로 채우고, 나머지는 머리의 작은 계기로 줄인 안',
  idea: '하루에 가장 자주 만지는 것은 할 일이라고 보고, 큰 입력칸과 큰 체크 칸을 홈 한가운데 둔다. 목표와 집중과 배부름은 머리의 계기 셋으로 늘 보이고, 누르면 오른쪽 서랍에서 자세히 연다.',
  pros: [
    '하우스를 열자마자 입력칸에 글을 적을 수 있어요. 체크 칸은 줄 전체라 누르기 쉬워요.',
    '목표, 집중, 배부름이 머리에 숫자로 늘 보여요. 스크롤해도 가려지지 않아요.',
    '집중 시작과 밥 주기가 머리에 있어서 어디까지 내려가 있어도 한 번에 눌러요.',
    '옷은 부위 칸을 누르면 그 부위의 가진 옷과 살 옷이 한 서랍에 같이 나와요.',
    '설정은 찾기 칸에 몇 글자 적으면 바로 걸러져요.',
  ],
  cons: [
    '할 일을 쓰지 않는 사람에게는 홈 가운데가 비어 보여요.',
    '계기 셋은 작아서 처음에는 누르면 열린다는 것을 모를 수 있어요. 그래서 계기 아래에 자세히 글자를 붙였어요.',
    '아래 메뉴와 머리 줄이 늘 자리를 차지해서 사이드바에서는 목록이 보이는 높이가 줄어요.',
  ],
  solves: ['P1', 'P2', 'P3', 'P4', 'P5', 'P7', 'P8', 'P9', 'P10'],
  where: [
    '머리: 목표, 집중, 배부름 계기 셋과 집중 시작, 밥 주기',
    '할 일 탭(홈): 입력칸, 할 일 목록, 끝낸 것 접기, 퀘스트, 노트 지도, LP',
    '오른쪽 서랍: 목표(7일, 목표 바꾸기), 집중(길이, 쉬기, 오늘 횟수), 고양이(경험치, 배부름)',
    '고양이 탭: 입은 모습과 부위 칸 일곱. 부위를 누르면 가진 옷과 상점이 같은 서랍에. 아래에 밥과 간식, 친구와 공방 입구',
    '기록 탭: 한 줄 요약, 14일 막대, 배지',
    '설정 탭: 찾기 칸과 묶음 제목이 붙어 다니는 한 목록',
    '작은 카드: 할 일 더하기와 세 개 체크, 집중 시작, 밥 주기',
  ],
  news: ['설정 찾기 칸 (새 기능)', '작은 카드에서 할 일 더하기와 체크 (새 기능)', '부위별 옷 서랍에서 입기와 사기를 한 번에 (새 기능)'],
  taste: '지난번에 고른 타일 대신 목록을 가운데 두었어요. 할 일만 크게 보여 주고 목표와 퀘스트는 따로 두어서, 셋을 합친 오늘 목록은 아니에요. 지도는 한 줄 전체 폭 그래프, 집중 시작 단추, 아이콘 메뉴, 한 줄 LP 는 지켰어요.',
  mood: '맑은 하늘색과 잉크 남색 두 가지로 차분한 일 도구 느낌을 냈어요. 따뜻한 치즈색 고양이가 차가운 바탕에서 가장 따뜻한 점이 되어 눈이 먼저 가요.',
  screens: { home: { tab: 'todo' }, cat: { tab: 'cat' }, records: { tab: 'rec' }, settings: { tab: 'set' }, shop: { tab: 'cat', drawer: 'slot', slot: 'head' } },
  init(a) {
    a.ui.tab = 'todo';
  },
  render(a) {
    const { ui, icon } = a;
    const nav = [['todo', '할 일', 'check'], ['cat', '고양이', 'catface'], ['rec', '기록', 'chart'], ['set', '설정', 'gear']];
    const P = { todo, cat, rec, set }[ui.tab] || todo;
    return `<div class="app d07">
      ${meters(a)}
      <main class="main" data-scroll="m-${ui.tab}">${P(a)}</main>
      <nav class="bnav" role="tablist" aria-label="하우스">${nav.map(([k, l, ic]) => `<button role="tab" aria-selected="${ui.tab === k}" class="${ui.tab === k ? 'on' : ''}" data-ui="tab=${k};drawer=" data-k="n-${k}">${icon(ic, 20)}<span>${l}</span></button>`).join('')}</nav>
      ${ui.drawer ? drawer(a) : ''}
    </div>`;
  },
  card(a) {
    const { s, D, esc, icon } = a;
    const f = s.focus;
    const open = D.openTodos(s).slice(0, 3);
    return `<div class="d07 pcard">
      <div class="pc-h"><b>${esc(s.pet.name)}의 할 일</b><button class="btn ghost sm" data-act="obs" data-cmd="house">하우스 열기</button></div>
      <form class="add sm" data-act="todoAdd" autocomplete="off"><input name="text" id="d07-cadd" maxlength="200" placeholder="할 일 더하기" aria-label="새 할 일"><button class="btn sm" type="submit">더하기</button></form>
      ${open.length ? `<ul class="todos">${open.map((t) => todoLi(a, t)).join('')}</ul>` : '<p class="mut">남은 할 일이 없어요.</p>'}
      <div class="pc-b">${f.on ? `<button class="btn" data-act="focusStop"><span class="tnum">${a.left(f.end)}</span> 멈추기</button>` : `<button class="btn pri" data-act="focusStart">${icon('hourglass', 14)}${f.min}분 집중 시작</button>`}<button class="btn" data-act="feed">${icon('ricebowl', 14)}밥 주기 ${s.pet.food}%</button></div>
    </div>`;
  },
});

function meters(a) {
  const { s, D, icon, fmt } = a;
  const f = s.focus;
  const pct = Math.round(D.goalPct(s) * 100);
  const m = (k, ic, label, val, cls = '') => `<button class="meter ${cls} ${a.ui.drawer === k ? 'on' : ''}" data-ui="drawer=${k}" aria-haspopup="dialog" aria-label="${label} ${String(val).replace(/<[^>]+>/g, '')}, 자세히">${icon(ic, 16)}<span class="mv"><span class="ml">${label}</span><b class="tnum">${val}</b></span><span class="mx">자세히</span></button>`;
  return `<header class="head">
    <div class="meters">${m('goal', 'fire', '목표', D.goalDone(s) ? '다 채움' : pct + '%', D.goalDone(s) ? 'good' : '')}${m('focus', 'hourglass', f.on ? '집중 중' : f.brk ? '쉬는 중' : '집중', f.on ? `<span data-left="${f.end}">${D.leftText(f.end)}</span>` : f.brk ? `<span data-left="${f.brk.end}">${D.leftText(f.brk.end)}</span>` : `오늘 ${f.today}번`, f.on ? 'run' : '')}${m('cat', 'ricebowl', '배부름', s.pet.food + '%', s.pet.food < 25 ? 'warn' : '')}</div>
    <div class="acts">${f.on ? `<button class="btn" data-act="focusStop">집중 멈추기</button>` : f.brk ? `<button class="btn" data-act="breakStop">쉬기 끝</button>` : `<button class="btn pri" data-act="focusStart">${icon('hourglass', 16)}${f.min}분 집중 시작</button>`}<button class="btn" data-act="feed">${icon('ricebowl', 16)}밥 주기</button></div>
  </header>`;
}
function todoLi(a, t) {
  return `<li class="${t.done ? 'done' : ''}"><label class="chk"><input type="checkbox" data-act="todoToggle" data-id="${t.id}" ${t.done ? 'checked' : ''}><span class="box" aria-hidden="true"></span><span class="tt">${a.esc(t.text)}</span></label></li>`;
}

// ---------- 할 일 (홈) ----------
function todo(a) {
  const { s, ui, D, esc, icon, fmt } = a;
  const open = D.openTodos(s), done = D.doneTodos(s);
  const list = `<section class="inbox">
    <form class="add big" data-act="todoAdd" autocomplete="off"><input name="text" id="d07-add" maxlength="200" placeholder="무엇을 할까요? 적고 Enter" aria-label="새 할 일"><button class="btn pri" type="submit">더하기</button></form>
    ${open.length ? `<ul class="todos big">${open.map((t) => todoLi(a, t)).join('')}</ul>` : `<div class="empty">${a.cat({ id: 'hero', px: 64, label: s.pet.name })}<p>${s.todos.length ? '할 일을 다 끝냈어요. 오늘 잘했어요.' : '아직 할 일이 없어요. 위 칸에 하나 적어 보세요.'}</p></div>`}
    ${done.length ? `<div class="fold"><button class="lnk" data-ui="fold=!" aria-expanded="${!!ui.fold}">끝낸 것 ${done.length}개 ${ui.fold ? '접기' : '보기'}</button>${ui.fold ? `<button class="lnk" data-act="todoClear">모두 치우기</button>` : ''}</div>${ui.fold ? `<ul class="todos big">${done.map((t) => todoLi(a, t)).join('')}</ul>` : ''}` : ''}
  </section>`;
  const quests = `<section class="sec"><div class="sh"><h2>오늘의 퀘스트 <span class="mut tnum">${D.questsDone(s)}/3</span></h2><button class="btn ghost sm" data-act="questSwap" ${s.questSwap ? 'disabled' : ''}>${s.questSwap ? '오늘은 바꿨어요' : '안 끝낸 것 바꾸기'}</button></div>
    <ul class="quests">${s.quests.map((q) => { const d = q.value >= q.target; const o = ui.qh === String(q.id); return `<li class="${d ? 'done' : ''}"><button class="qrow" data-ui="qh=${o ? '' : q.id}" aria-expanded="${o}"><span class="ql">${q.lvl}</span><span class="qt">${esc(q.text)}</span><span class="qn tnum">${d ? icon('check', 14) : `${fmt(q.value)}/${fmt(q.target)}`}</span></button><span class="bar thin"><i style="width:${Math.min(100, (q.value / q.target) * 100)}%"></i></span>${o ? `<p class="hint">${icon('bulb', 14)}${esc(q.hint)}</p>` : ''}</li>`; }).join('')}</ul>
    <p class="mut small">퀘스트를 누르면 하는 법이 열려요.</p></section>`;
  const map = `<section class="sec"><div class="sh"><h2>노트 지도</h2><span class="mut tnum">노트 ${s.vault.notes}개, 링크 ${s.vault.links}개</span></div>
    ${s.note == null ? '<p class="mapempty">노트를 열면 그 노트 주변이 지도로 보여요.</p>' : `${a.graph({ h: a.wide ? 230 : 170 })}<div class="two"><button class="btn" data-act="obs" data-cmd="localGraph">로컬 그래프 열기</button><button class="btn" data-act="obs" data-cmd="graph">그래프 뷰 열기</button></div>`}</section>`;
  const lp = s.lp ? `<section class="lp" aria-label="LP">${a.lp({ cls: 'disc' + (s.lp.playing ? ' spin' : ''), hex: '#18324f', label: '#9fd0f5' })}<div class="lp-t"><b>${esc(s.lp.tracks[s.lp.i])}</b><span class="bar thin"><i data-lp-pos style="width:${s.lp.pos * 100}%"></i></span></div>
    <button class="btn ghost ic" data-act="lpNext" data-d="-1" aria-label="이전 곡">${a.lpIcon('prev', 16)}</button><button class="btn ic" data-act="lpToggle" aria-label="${s.lp.playing ? '일시 정지' : '재생'}">${a.lpIcon(s.lp.playing ? 'pause' : 'play', 16)}</button><button class="btn ghost ic" data-act="lpNext" data-d="1" aria-label="다음 곡">${a.lpIcon('next', 16)}</button></section>` : '';
  return `<div class="tg"><div class="tg-l">${list}</div><div class="tg-r">${quests}${lp}</div><div class="tg-f">${map}</div></div>`;
}

// ---------- 서랍 ----------
function drawer(a) {
  const { s, ui, D, esc, icon, fmt } = a;
  let title = '', body = '';
  const f = s.focus;
  if (ui.drawer === 'goal') {
    title = '오늘 목표';
    const days = ['월', '화', '수', '목', '금', '토', '오늘'];
    const max = Math.max(s.goal.target, ...s.week, 1);
    const pct = Math.round(D.goalPct(s) * 100);
    body = `<p class="dbig tnum"><b>${fmt(s.goal.value)}</b> / ${fmt(s.goal.target)}${D.unit(s)}</p><span class="bar"><i style="width:${pct}%"></i></span>
      <p class="mut">${D.goalDone(s) ? `다 채웠어요. +${s.goal.coins} 코인` : `${fmt(D.goalLeft(s))}${D.unit(s)} 남았어요`}. 연속 ${s.streak}일, 가장 길게 ${s.bestStreak}일</p>
      <ul class="week">${s.week.map((v, i) => `<li class="${v >= s.goal.target ? 'on' : ''}"><span>${days[i]}</span><span class="bar"><i style="width:${(v / max) * 100}%"></i></span><b class="tnum">${fmt(v)}</b></li>`).join('')}</ul>
      <h3>하루 목표</h3><div class="seg">${[500, 1000, 2000].map((n) => `<button data-act="goalTarget" data-n="${n}" aria-pressed="${s.goal.target === n}">${fmt(n)}자</button>`).join('')}</div>`;
  } else if (ui.drawer === 'focus') {
    title = '집중';
    body = f.on
      ? `<p class="dbig tnum"><b>${a.left(f.end)}</b> 남음</p><span class="bar"><i ${a.span(f.start, f.end)}></i></span><p class="mut">말풍선은 쉬어요. 끝나면 ${f.min * 2} 코인</p><button class="btn wide" data-act="focusStop">멈추기</button>`
      : f.brk
        ? `<p class="dbig tnum"><b>${a.left(f.brk.end)}</b> 쉬는 중</p><span class="bar"><i ${a.span(f.brk.start, f.brk.end)}></i></span><div class="two"><button class="btn pri" data-act="focusStart">다시 집중</button><button class="btn" data-act="breakStop">쉬기 끝</button></div>`
        : `<h3>길이</h3><div class="seg">${f.lengths.map((m) => `<button data-act="focusMin" data-min="${m}" aria-pressed="${m === f.min}">${m}분</button>`).join('')}</div><button class="btn pri wide big" data-act="focusStart">${icon('hourglass', 16)}${f.min}분 집중 시작</button>
          ${D.breakOffer(s) ? `<h3>잠깐 쉴까요?</h3><div class="two">${f.breaks.map((m) => `<button class="btn" data-act="breakStart" data-min="${m}">${m}분 쉬기</button>`).join('')}</div>` : ''}`;
    body += `<h3>오늘</h3><p>${f.today}번, ${f.todayMin}분 집중했어요.</p><button class="btn ghost" data-act="quiet" aria-pressed="${s.quiet}">${icon(s.quiet ? 'bellOff' : 'bell', 14)}${s.quiet ? '말풍선 다시 켜기' : '말풍선 조용히'}</button>`;
  } else if (ui.drawer === 'cat') {
    title = esc(s.pet.name);
    const xp = Math.round((s.pet.xp / s.pet.need) * 100);
    body = `<div class="dcat"><button class="catbtn" data-act="poke" aria-label="쓰다듬기">${a.cat({ id: 'hero', px: 112 })}</button><p><b>Lv.${s.pet.lv}</b> <span class="mut">${D.moodWord(s)}</span></p></div>
      <p class="row"><span>경험치</span><b class="tnum">${xp}%</b></p><span class="bar"><i style="width:${xp}%"></i></span>
      <p class="row"><span>배부름 ${D.foodWord(s.pet.food)}</span><b class="tnum">${s.pet.food}%</b></p><span class="bar food"><i style="width:${s.pet.food}%"></i></span>
      <div class="two"><button class="btn pri" data-act="feed">${icon('ricebowl', 16)}밥 주기</button><button class="btn" data-ui="tab=cat;drawer=">${icon('ribbon', 16)}꾸미기</button></div>
      <p class="mut">밥 ${D.mealCount(s)}개 남았어요. 배부름은 벌이 아니라 덤이에요.</p>`;
  } else if (ui.drawer === 'slot') {
    const k = ui.slot || 'head';
    title = `${D.slotName(k)} 옷`;
    const list = D.DATA.costumes.filter((c) => c.slot === k);
    const mine = list.filter((c) => s.owned.has(c.key)), buy = list.filter((c) => !s.owned.has(c.key));
    const row = (c) => {
      const on = s.worn[c.slot] === c.key, own = s.owned.has(c.key), lock = D.locked(s, c);
      const btn = own ? `<button class="btn sm ${on ? 'on' : ''}" data-act="wear" data-key="${c.key}" aria-pressed="${on}">${on ? '벗기' : '입기'}</button>` : lock ? `<span class="mut lock">${icon('lock', 14)}Lv.${c.level}</span>` : `<button class="btn sm pri" data-act="buy" data-key="${c.key}" data-wear="1">${fmt(c.price)} 코인에 사기</button>`;
      return `<li class="${on ? 'on' : ''} ${lock ? 'locked' : ''}">${a.cat({ id: 'd-' + c.key, px: 52, acc: c.key, still: true })}<span class="rt"><b>${esc(c.name)}</b>${on ? '<span class="mut">입는 중</span>' : ''}</span>${btn}</li>`;
    };
    body = `<p class="mut">${icon('coin', 14)} <b class="tnum">${fmt(s.coins)}</b> 코인</p><h3>가진 옷 ${mine.length}</h3>${mine.length ? `<ul class="rows">${mine.map(row).join('')}</ul>` : '<p class="mut">이 부위에 가진 옷이 없어요.</p>'}
      <h3>상점 ${buy.length}</h3>${buy.length ? `<ul class="rows">${buy.map(row).join('')}</ul>` : '<p class="mut">이 부위 옷을 다 샀어요.</p>'}`;
  }
  return `<div class="scrim" data-ui="drawer="></div><aside class="drawer" role="dialog" aria-modal="true" aria-labelledby="d07-dh"><header class="dh"><h2 id="d07-dh">${title}</h2><button class="btn ghost sm" data-ui="drawer=" aria-label="닫기">닫기</button></header><div class="db" data-scroll="dr">${body}</div></aside>`;
}

// ---------- 고양이 ----------
function cat(a) {
  const { s, D, esc, icon, fmt } = a;
  const slots = ['head', 'face', 'neck', 'back', 'hand', 'effect', 'set'];
  return `<div class="pg">
    <section class="dress"><button class="catbtn" data-act="poke" aria-label="${esc(s.pet.name)} 쓰다듬기">${a.cat({ id: 'hero', px: a.wide ? 150 : 116 })}</button>
      <div class="dr"><h1>${esc(s.pet.name)} <span class="acc-t">Lv.${s.pet.lv}</span></h1><p class="mut">${icon('coin', 14)} <b class="tnum ink">${fmt(s.coins)}</b> 코인</p>
      ${Object.keys(s.worn).length ? `<button class="btn sm ghost" data-act="undressAll">모두 벗기</button>` : ''}</div></section>
    <section class="sec"><h2>부위를 골라 입히거나 사요</h2><ul class="slots">${slots.map((k) => { const w = s.worn[k] && D.costume(s.worn[k]); return `<li><button class="slot ${w ? 'has' : ''}" data-ui="drawer=slot;slot=${k}" aria-haspopup="dialog"><span class="sn">${D.slotName(k)}</span><span class="sv">${w ? esc(w.name) : '비어 있음'}</span></button></li>`; }).join('')}</ul></section>
    <section class="sec"><h2>털색</h2><div class="furs" role="group" aria-label="털색">${D.DATA.furs.map((f) => `<button class="fur ${s.pet.fur === f.key ? 'on' : ''}" data-act="fur" data-key="${f.key}" aria-pressed="${s.pet.fur === f.key}" ${s.furs.has(f.key) ? '' : 'disabled'} aria-label="털색 ${f.name}">${a.cat({ id: 'fur-' + f.key, px: 30, fur: f.key, acc: 'none', still: true })}</button>`).join('')}</div></section>
    <section class="sec"><div class="sh"><h2>밥과 간식</h2><span class="mut tnum">배부름 ${s.pet.food}%</span></div>
      <ul class="rows">${D.DATA.foods.map((f) => { const n = s.pantry[f.key] || 0; return `<li>${icon(f.key, 26)}<span class="rt"><b>${esc(f.name)}</b><span class="mut">${n}개</span></span>${n ? `<button class="btn sm" data-act="feed" data-food="${f.key}">주기</button>` : ''}<button class="btn sm ghost" data-act="buyFood" data-key="${f.key}">${f.price} 코인에 사기</button></li>`; }).join('')}</ul></section>
    <section class="sec two"><button class="btn" data-act="obs" data-cmd="friends">${icon('paw', 16)}동네 친구</button><button class="btn" data-act="obs" data-cmd="workshop">${icon('gem', 16)}보물 공방</button></section>
  </div>`;
}

// ---------- 기록 ----------
function rec(a) {
  const { s, ui, D, esc, icon, fmt } = a;
  const st = s.stats;
  const max = Math.max(1, ...st.days);
  const f = ui.bf || 'todo';
  const list = s.badges.filter((b) => f === 'all' || (f === 'done' ? b.value >= b.target : b.value < b.target));
  return `<div class="pg">
    <section class="sec"><div class="sh"><h1>기록</h1><button class="btn sm" data-act="obs" data-cmd="card">자랑 카드</button></div>
      <p class="summary">${st.chars ? `지금까지 <b class="tnum">${fmt(st.chars)}</b>자를 쓰고, 링크 <b class="tnum">${fmt(st.links)}</b>개를 달고, 할 일 <b class="tnum">${fmt(st.todos)}</b>개를 끝냈어요. 집중은 <b class="tnum">${fmt(st.focus)}</b>번이에요.` : '아직 기록이 없어요. 노트에 글을 쓰면 여기에 쌓여요.'}</p>
      ${st.days.length ? `<div class="days" aria-label="최근 14일">${st.days.map((v) => `<i style="height:${Math.max(3, (v / max) * 100)}%"></i>`).join('')}</div><p class="mut small">최근 14일 쓴 글자</p>` : ''}</section>
    <section class="sec"><div class="sh"><h2>배지 <span class="mut tnum">${s.badgeDone}/${s.badgeTotal}</span></h2><div class="seg">${[['todo', '하는 중'], ['done', '받음'], ['all', '전부']].map(([k, l]) => `<button data-ui="bf=${k}" aria-pressed="${f === k}">${l}</button>`).join('')}</div></div>
      <ul class="badges">${list.map((b) => { const d = b.value >= b.target; const p = Math.min(100, (b.value / b.target) * 100); return `<li class="${d ? 'got' : ''}">${icon(d ? 'medal' : 'lock', 20)}<span class="rt"><b>${esc(b.name)}</b><span class="mut">${esc(b.desc)}, 보상 ${esc(b.reward)}</span>${d ? '' : `<span class="bar thin"><i style="width:${p}%"></i></span>`}</span><span class="mut tnum">${d ? esc(b.date) : `${fmt(Math.min(b.value, b.target))}/${fmt(b.target)}`}</span></li>`; }).join('') || '<li class="mut">여기에 맞는 배지가 없어요.</li>'}</ul></section>
  </div>`;
}

// ---------- 설정 ----------
function set(a) {
  const { ui, D, esc } = a;
  const q = (ui.q || '').trim();
  const hit = (x) => !q || (x.label + (x.sub || '')).includes(q);
  const groups = Object.entries(D.SETTING_GROUPS).map(([g, l]) => [l, D.SETTINGS.filter((x) => x.g === g && hit(x))]).filter(([, l]) => l.length);
  const more = D.SETTING_MORE.filter((m) => !q || (m.label + (m.sub || '')).includes(q));
  return `<div class="pg set">
    <div class="find"><input type="search" id="d07-q" aria-label="설정 찾기" data-ui-live="q" value="${esc(ui.q || '')}" placeholder="설정 찾기, 예: 알림" autocomplete="off"></div>
    ${groups.map(([l, items]) => `<section class="sgrp"><h2>${l}</h2>${items.map((x) => `<div class="field"><label for="f-${x.key}"><b>${esc(x.label)}</b>${x.sub ? `<span class="mut">${esc(x.sub)}</span>` : ''}</label>${a.control(x)}</div>`).join('')}</section>`).join('')}
    ${more.length ? `<section class="sgrp"><h2>그 밖에</h2>${more.map((m) => `<button class="rowbtn ${m.danger ? 'danger' : ''}" data-act="${m.act}" data-cmd="${m.cmd}"><b>${esc(m.label)}</b>${m.sub ? `<span class="mut">${esc(m.sub)}</span>` : ''}</button>`).join('')}</section>` : ''}
    ${!groups.length && !more.length ? `<p class="mut nohit">'${esc(q)}' 에 맞는 설정이 없어요.</p>` : ''}
  </div>`;
}
