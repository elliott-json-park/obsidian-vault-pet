// 시안 8. 세 기둥: 지금 / 오늘 / 고양이. 넓으면 나란히, 좁으면 쌓고 위에 붙는 칩으로 옮겨 다닌다
VPW.draft({
  id: 'd08',
  no: 8,
  name: '세 기둥',
  line: '지금 할 일, 오늘 할 일, 고양이를 세 기둥으로 나눈 안',
  idea: '얼마나 가까운 일인지로 묶는다. 지금(집중), 오늘(목표, 할 일, 퀘스트), 고양이(돌봄과 꾸미기). 기둥 머리에 그 기둥의 대표 단추 하나.',
  pros: [
    '기둥 머리마다 대표 단추가 하나라서 무엇을 누를지 바로 보여요. 집중 시작, 목표 바꾸기, 밥 주기.',
    '넓은 탭에서는 세 기둥이 한눈에 다 보이고 스크롤이 거의 없어요.',
    '좁은 폭에서는 위에 붙어 다니는 칩으로 기둥 사이를 한 번에 건너뛰어요. 지금 보는 기둥이 칩에 표시돼요.',
    '퀘스트 셋, 할 일, 배부름 숫자가 다 글자로 보여요. 힌트와 남은 할 일은 기둥 안에서 펼쳐요.',
    '옷장과 상점은 한 쪽 안의 두 칸이라 사고 바로 입어요.',
  ],
  cons: [
    '사이드바에서는 결국 세 기둥을 위아래로 쌓기 때문에 홈이 길어요. 칩으로 건너뛰는 것이 스크롤을 대신해요.',
    '기록과 설정이 아이콘 단추로만 머리에 있어서 처음에는 덜 눈에 띌 수 있어요.',
    '기둥이라는 묶음이 익숙해지기 전까지는 할 일이 오늘 기둥에 있다는 걸 배워야 해요.',
  ],
  solves: ['P1', 'P2', 'P3', 'P4', 'P5', 'P6', 'P7', 'P9', 'P10'],
  where: [
    '홈 지금 기둥: 집중 타이머, 쉬기, 조용히 하기',
    '홈 오늘 기둥: 오늘 목표, 할 일, 퀘스트(힌트와 바꾸기는 기둥 안에서 펼침)',
    '홈 고양이 기둥: 고양이, 경험치, 배부름, 밥 주기, 입은 옷, 꾸미기와 상점과 기록 입구',
    '홈 맨 아래: 노트 지도(한 줄 전체 폭), LP 한 줄',
    '꾸미기 쪽: 옷장, 상점, 밥 세 칸. 친구와 공방은 꾸미기 쪽 맨 아래 입구',
    '기록 쪽: 요약 숫자, 요일과 시간 지도, 배지(묶음별)',
    '설정 쪽: 묶음이 기둥처럼 나란히(좁으면 칩으로 건너뛰기)',
  ],
  news: ['작은 카드에서 할 일 체크 (새 기능)', '기둥 사이를 건너뛰는 칩 (새 기능)'],
  taste: '타일 대신 기둥을 썼어요. 타일은 기능마다 크기가 제각각이라 넓은 탭에서 빈칸이 생기는데, 기둥은 위에서 아래로 읽는 순서가 일정해서 덜 헤매요. 노트 지도는 기둥 아래 한 줄 전체 폭을 그대로 써요.',
  mood: '회청색 바탕에 주황 핀 하나. 차가운 회청이 치즈색 고양이를 따뜻하게 돋보이게 하고, 주황은 기둥 머리의 대표 단추에만 써서 눈이 갈 곳이 하나예요.',
  screens: { home: { page: 'home' }, cat: { page: 'cat', seg: 'closet' }, records: { page: 'rec' }, settings: { page: 'set' }, shop: { page: 'cat', seg: 'food' } },
  init(a) {
    a.ui.page = 'home';
    a.ui.anchor = 'now';
    a.ui.seg = 'closet';
    a.ui.slot = 'all';
  },
  render(a) {
    const { ui } = a;
    const page = { home, cat: catPage, rec: records, set: settings }[ui.page] || home;
    return `<div class="app d08">${page(a)}</div>`;
  },
  after(view, a) {
    const sc = view.querySelector('.d08 .scroll');
    if (!sc) return;
    if (a.ui.jump) {
      const el = view.querySelector('#d08-' + a.ui.jump);
      a.ui.jump = null;
      if (el) sc.scrollTop = el.offsetTop - 10;
    }
    // 지금 보이는 기둥을 칩에 표시한다 (다시 그리지 않고 칩만 바꾼다)
    const chips = [...view.querySelectorAll('.d08 [data-anchor]')];
    if (!chips.length) return;
    const mark = () => {
      const top = sc.scrollTop + 40;
      let cur = chips[0].dataset.anchor;
      for (const c of chips) {
        const el = view.querySelector('#d08-' + c.dataset.anchor);
        if (el && el.offsetTop <= top) cur = c.dataset.anchor;
      }
      if (sc.scrollTop + sc.clientHeight >= sc.scrollHeight - 4) cur = chips[chips.length - 1].dataset.anchor;
      a.ui.anchor = cur;
      chips.forEach((c) => c.setAttribute('aria-current', String(c.dataset.anchor === cur)));
    };
    sc.onscroll = mark;
    mark();
  },
  card(a) {
    const { s, D, esc, icon, fmt } = a;
    const f = s.focus;
    const t = D.openTodos(s)[0];
    const pct = Math.round(D.goalPct(s) * 100);
    return `<div class="d08 pcard">
      <div class="pc-h"><b>${esc(s.pet.name)}</b><span class="lv tnum">Lv.${s.pet.lv}</span><button class="btn ghost sm" data-act="obs" data-cmd="house">하우스 열기</button></div>
      <div class="pc-row"><span class="pc-k">지금</span>${f.on ? `<button class="btn pin" data-act="focusStop"><span class="tnum">${a.left(f.end)}</span> 멈추기</button>` : `<button class="btn pin" data-act="focusStart">${icon('hourglass', 16)}${f.min}분 집중 시작</button>`}</div>
      <div class="pc-row"><span class="pc-k">오늘</span><div class="pc-goal"><span class="tnum">${fmt(s.goal.value)} / ${fmt(s.goal.target)}${D.unit(s)}</span><span class="bar"><i style="width:${pct}%"></i></span></div></div>
      ${t ? `<div class="pc-row"><span class="pc-k"></span><label class="chk"><input type="checkbox" data-act="todoToggle" data-id="${t.id}"><span class="box" aria-hidden="true"></span><span>${esc(t.text)}</span></label></div>` : `<div class="pc-row"><span class="pc-k"></span><span class="muted">남은 할 일이 없어요</span></div>`}
      <div class="pc-row"><span class="pc-k">고양이</span><button class="btn" data-act="feed">${icon('ricebowl', 16)}밥 주기 <span class="muted tnum">${s.pet.food}%</span></button></div>
    </div>`;
  },
});

// ---------- 공통 ----------
function topBar(a, title) {
  const { icon } = a;
  return `<header class="top sub"><button class="btn ghost back" data-ui="page=home;x=">${icon('home', 16)}홈으로</button><h1>${title}</h1></header>`;
}
function col(id, title, btn, body) {
  return `<section class="col c-${id}" id="d08-${id}" aria-labelledby="d08-h-${id}"><header class="col-h"><h2 id="d08-h-${id}"><i class="pinmark" aria-hidden="true"></i>${title}</h2>${btn}</header><div class="col-b">${body}</div></section>`;
}
function todoRow(a, t) {
  return `<li class="${t.done ? 'done' : ''}"><label class="chk"><input type="checkbox" data-act="todoToggle" data-id="${t.id}" ${t.done ? 'checked' : ''}><span class="box" aria-hidden="true"></span><span class="tt">${a.esc(t.text)}</span></label></li>`;
}

// ---------- 홈 ----------
function home(a) {
  const { s, ui, D, esc, icon, fmt } = a;
  const anchors = [['now', '지금', 'hourglass'], ['today', '오늘', 'check'], ['cat', '고양이', 'catface'], ['map', '지도', 'map']];
  const head = `<header class="top">
      <nav class="anchors" aria-label="기둥으로 건너뛰기">${anchors.map(([k, l, ic]) => `<button class="anc" data-anchor="${k}" data-ui="jump=${k}" aria-current="${ui.anchor === k}">${icon(ic, 16)}<span>${l}</span></button>`).join('')}</nav>
      <b class="w-only home-t">${esc(s.pet.name)}의 하우스</b><div class="top-r"><button class="btn ghost ic" data-ui="page=rec" aria-label="기록 보기">${icon('chart', 18)}<span class="w-only">기록</span></button><button class="btn ghost ic" data-ui="page=set" aria-label="설정 열기">${icon('gear', 18)}<span class="w-only">설정</span></button></div>
    </header>`;

  // 지금
  const f = s.focus;
  const quiet = `<button class="btn ghost sm" data-act="quiet" aria-pressed="${s.quiet}">${icon(s.quiet ? 'bellOff' : 'bell', 16)}${s.quiet ? '조용히 하는 중' : '말풍선 켜짐'}</button>`;
  let now;
  if (f.on)
    now = col('now', '지금', `<button class="btn pin" data-act="focusStop">멈추기</button>`, `
      <p class="clock tnum">${a.left(f.end)}</p><p class="muted">${f.min}분 집중 중이에요. 말풍선은 쉬어요.</p>
      <span class="bar"><i ${a.span(f.start, f.end)}></i></span>${quiet}`);
  else if (f.brk)
    now = col('now', '지금', `<button class="btn pin" data-act="focusStart">다시 집중</button>`, `
      <p class="clock tnum">${a.left(f.brk.end)}</p><p class="muted">${f.brk.min}분 쉬는 중이에요.</p>
      <span class="bar"><i ${a.span(f.brk.start, f.brk.end)}></i></span><button class="btn" data-act="breakStop">쉬기 끝내기</button>`);
  else
    now = col('now', '지금', `<button class="btn pin" data-act="focusStart">${icon('hourglass', 16)}${f.min}분 집중 시작</button>`, `
      <p class="clock tnum idle">${f.min}:00</p>
      <div class="seg" role="group" aria-label="집중 길이">${f.lengths.map((m) => `<button data-act="focusMin" data-min="${m}" aria-pressed="${m === f.min}">${m}분</button>`).join('')}</div>
      ${D.breakOffer(s) ? `<div class="row2">${f.breaks.map((m) => `<button class="btn" data-act="breakStart" data-min="${m}">${m}분 쉬기</button>`).join('')}</div>` : ''}
      <p class="muted">${f.today ? `오늘 ${f.today}번, ${f.todayMin}분 집중했어요.` : `끝까지 하면 ${f.min * 2} 코인을 받아요.`}</p>${quiet}`);

  // 오늘
  const g = s.goal;
  const pct = Math.round(D.goalPct(s) * 100);
  const open = D.openTodos(s);
  const showAll = ui.x === 'todo';
  const rows = showAll ? open : open.slice(0, 4);
  const qd = D.questsDone(s);
  const goalEdit = ui.x === 'goal' ? `<div class="expand"><p class="muted">하루 목표</p><div class="seg">${[500, 1000, 2000, 3000].map((n) => `<button data-act="goalTarget" data-n="${n}" aria-pressed="${g.target === n}">${fmt(n)}자</button>`).join('')}</div></div>` : '';
  const today = col('today', '오늘', `<button class="btn ${ui.x === 'goal' ? 'on' : ''}" data-ui="x=${ui.x === 'goal' ? '' : 'goal'}" aria-expanded="${ui.x === 'goal'}">목표 바꾸기</button>`, `
    <div class="goal"><p class="gv tnum"><b>${fmt(g.value)}</b> / ${fmt(g.target)}${D.unit(s)}</p><span class="bar"><i style="width:${pct}%"></i></span>
      <p class="g-sub">${D.goalDone(s) ? `<span class="good">${icon('check', 14)}다 채웠어요. +${g.coins} 코인</span>` : `<span>${fmt(D.goalLeft(s))}${D.unit(s)} 남았어요</span>`}<span class="streak">${icon('fire', 14)}${s.streak ? `${s.streak}일 연속` : '오늘이 첫날'}</span></p></div>
    ${goalEdit}
    <h3 class="sub-h">할 일 <span class="tnum muted">${open.length}개 남음</span></h3>
    <form class="add" data-act="todoAdd" autocomplete="off"><input name="text" id="d08-add" maxlength="200" placeholder="새 할 일" aria-label="새 할 일"><button class="btn" type="submit">더하기</button></form>
    ${rows.length ? `<ul class="todos">${rows.map((t) => todoRow(a, t)).join('')}</ul>` : `<p class="empty">${s.todos.length ? `${icon('sparkle', 14)}할 일을 다 끝냈어요.` : '아직 할 일이 없어요. 위 칸에 적고 Enter 를 눌러요.'}</p>`}
    ${open.length > 4 || (showAll && D.doneTodos(s).length) ? `<button class="btn ghost sm more" data-ui="x=${showAll ? '' : 'todo'}" aria-expanded="${showAll}">${showAll ? '접기' : `${open.length - 4}개 더 보기`}</button>` : ''}
    ${showAll && D.doneTodos(s).length ? `<p class="muted small-h">끝낸 것</p><ul class="todos">${D.doneTodos(s).map((t) => todoRow(a, t)).join('')}</ul><button class="btn ghost sm" data-act="todoClear">끝낸 것 치우기</button>` : ''}
    <h3 class="sub-h">퀘스트 <span class="tnum muted">${qd}/3</span><button class="btn ghost sm" data-ui="x=${ui.x === 'quest' ? '' : 'quest'}" aria-expanded="${ui.x === 'quest'}">${ui.x === 'quest' ? '힌트 접기' : '힌트 보기'}</button></h3>
    <ul class="quests">${s.quests.map((q) => { const done = q.value >= q.target; return `<li class="${done ? 'done' : ''}"><span class="q-l">${q.lvl}</span><span class="q-t">${esc(q.text)}</span><span class="q-n tnum">${done ? icon('check', 14) : `${fmt(q.value)}/${fmt(q.target)}`}</span><span class="bar thin"><i style="width:${Math.min(100, (q.value / q.target) * 100)}%"></i></span>${ui.x === 'quest' ? `<p class="hint">${icon('bulb', 14)}${esc(q.hint)}</p>` : ''}</li>`; }).join('')}</ul>
    ${ui.x === 'quest' ? `<button class="btn sm" data-act="questSwap" ${s.questSwap ? 'disabled' : ''}>${s.questSwap ? '오늘은 이미 바꿨어요' : '안 끝낸 퀘스트 바꾸기'}</button>` : ''}`);

  // 고양이
  const xp = Math.round((s.pet.xp / s.pet.need) * 100);
  const worn = D.wornList(s).map((k) => D.costume(k)).filter(Boolean);
  const cat = col('cat', '고양이', `<button class="btn pin" data-act="feed">${icon('ricebowl', 16)}밥 주기</button>`, `
    <div class="pet"><button class="pet-c" data-act="poke" aria-label="${esc(s.pet.name)} 쓰다듬기">${a.cat({ id: 'hero', px: 96 })}</button>
      <div class="pet-m"><p class="pet-n"><b>${esc(s.pet.name)}</b><span class="lv tnum">Lv.${s.pet.lv}</span></p>
        <p class="kv"><span>경험치</span><b class="tnum">${fmt(s.pet.xp)} / ${fmt(s.pet.need)}</b></p><span class="bar thin"><i style="width:${xp}%"></i></span>
        <p class="kv"><span>배부름</span><b class="tnum">${s.pet.food}% ${D.foodWord(s.pet.food)}</b></p><span class="bar thin food"><i style="width:${s.pet.food}%"></i></span>
        <p class="kv"><span>밥</span><b class="tnum">${D.mealCount(s)}개 있어요</b></p></div></div>
    <p class="muted">${worn.length ? `입은 옷: ${worn.map((c) => esc(c.name)).join(', ')}` : '아무것도 안 입었어요.'}</p>
    <div class="doors"><button class="door" data-ui="page=cat;seg=closet">${icon('ribbon', 18)}<span>옷장</span></button><button class="door" data-ui="page=cat;seg=shop">${icon('coin', 18)}<span>상점</span></button><button class="door" data-ui="page=rec">${icon('medal', 18)}<span>기록</span></button></div>`);

  // 지도 + LP (전체 폭)
  const map = `<section class="col c-map full" id="d08-map" aria-labelledby="d08-h-map"><header class="col-h"><h2 id="d08-h-map"><i class="pinmark" aria-hidden="true"></i>노트 지도</h2><span class="muted tnum">노트 ${s.vault.notes}개, 링크 ${s.vault.links}개</span></header>
    <div class="col-b">${s.note == null ? `<div class="map-empty"><b>열린 노트가 없어요</b><span>노트를 하나 열면 그 노트와 이어진 노트들이 여기 지도로 보여요.</span></div>` : `<p class="muted">${esc(D.NOTES[s.note])} 주변. 점을 누르면 그 노트가 열려요.</p>${a.graph({ h: a.wide ? 230 : 180 })}
      <div class="row2"><button class="btn" data-act="obs" data-cmd="localGraph">로컬 그래프 열기</button><button class="btn" data-act="obs" data-cmd="graph">그래프 뷰 열기</button></div>`}</div></section>`;
  const lp = s.lp ? `<section class="lpbar full" aria-label="LP">${a.lp({ cls: 'disc' + (s.lp.playing ? ' spin' : ''), hex: '#2c3a4a' })}
      <div class="lp-t"><b>${esc(s.lp.tracks[s.lp.i])}</b><span class="muted">${esc(s.lp.album)}</span><span class="bar thin"><i data-lp-pos style="width:${s.lp.pos * 100}%"></i></span></div>
      <button class="btn ghost ic" data-act="lpNext" data-d="-1" aria-label="이전 곡">${a.lpIcon('prev', 16)}</button>
      <button class="btn pin ic" data-act="lpToggle" aria-label="${s.lp.playing ? '일시 정지' : '재생'}">${a.lpIcon(s.lp.playing ? 'pause' : 'play', 16)}</button>
      <button class="btn ghost ic" data-act="lpNext" data-d="1" aria-label="다음 곡">${a.lpIcon('next', 16)}</button></section>` : '';
  return `${head}<main class="scroll" data-scroll="home"><div class="cols">${now}${today}${cat}${map}${lp}</div></main>`;
}

// ---------- 꾸미기 ----------
function catPage(a) {
  const { s, ui, D, esc, icon, fmt } = a;
  const segs = [['closet', '옷장', 'ribbon'], ['shop', '상점', 'coin'], ['food', '밥', 'ricebowl']];
  const slots = D.DATA.slots;
  const preview = `<div class="dress-top"><div class="dt-cat">${a.cat({ id: 'hero', px: a.wide ? 128 : 104 })}</div>
    <ul class="slots" aria-label="입은 옷">${slots.map((k) => { const c = s.worn[k] && D.costume(s.worn[k]); return `<li><span class="sl">${D.slotName(k)}</span>${c ? `<span class="sv">${esc(c.name)}</span><button class="btn ghost sm" data-act="unwear" data-slot="${k}" aria-label="${D.slotName(k)} 벗기">벗기</button>` : '<span class="sv muted">비어 있음</span>'}</li>`; }).join('')}</ul></div>`;
  const tabs = `<div class="seg wide" role="tablist" aria-label="꾸미기">${segs.map(([k, l, ic]) => `<button role="tab" aria-selected="${ui.seg === k}" aria-pressed="${ui.seg === k}" data-ui="seg=${k}">${icon(ic, 16)}${l}</button>`).join('')}</div>`;
  const wallet = `<p class="wallet">${icon('coin', 16)}<b class="tnum">${fmt(s.coins)}</b> 코인</p>`;
  let body = '';
  if (ui.seg === 'food') {
    body = `<p class="muted">배부름 <b class="tnum">${s.pet.food}%</b>. 배가 고파도 벌은 없어요.</p><ul class="rows">${D.DATA.foods.map((f) => { const n = s.pantry[f.key] || 0; return `<li><span class="r-ic">${icon(f.key, 28)}</span><span class="r-t"><b>${esc(f.name)}</b><span class="muted">${f.group === 'meal' ? '밥' : '간식'}, ${n}개 있음</span></span>${n ? `<button class="btn sm pin" data-act="feed" data-food="${f.key}">주기</button>` : ''}<button class="btn sm" data-act="buyFood" data-key="${f.key}">${icon('coin', 14)}${f.price} 사기</button></li>`; }).join('')}</ul>`;
  } else {
    const shop = ui.seg === 'shop';
    const list = D.DATA.costumes.filter((c) => (shop ? !s.owned.has(c.key) : s.owned.has(c.key)) && (ui.slot === 'all' || c.slot === ui.slot));
    body = `<div class="chips" role="group" aria-label="부위">${['all', ...slots].map((k) => `<button class="chip" data-ui="slot=${k}" aria-pressed="${ui.slot === k}">${k === 'all' ? '전부' : D.slotName(k)}</button>`).join('')}</div>
      <ul class="rows items">${list.map((c) => itemRow(a, c, shop)).join('') || `<li class="empty">${shop ? '이 부위는 다 샀어요.' : '이 부위에 가진 옷이 없어요. 상점 칸에서 골라 보세요.'}</li>`}</ul>`;
  }
  const extra = `<div class="doors"><button class="door" data-act="obs" data-cmd="friends">${icon('paw', 18)}<span>동네 친구 ${s.friends.met}/${s.friends.total}</span></button><button class="door" data-act="obs" data-cmd="workshop">${icon('gem', 18)}<span>보물 공방 ${s.treasures.kinds}종</span></button></div>`;
  return `${topBar(a, '꾸미기')}<main class="scroll" data-scroll="cat-${ui.seg}"><div class="page dress">
    <div class="dress-l">${preview}<div class="furs" role="group" aria-label="털색">${D.DATA.furs.map((f) => `<button class="fur ${s.pet.fur === f.key ? 'on' : ''}" data-act="fur" data-key="${f.key}" aria-pressed="${s.pet.fur === f.key}" ${s.furs.has(f.key) ? '' : 'disabled'} aria-label="털색 ${f.name}${s.furs.has(f.key) ? '' : `, Lv.${f.level}에 열림`}">${a.cat({ id: 'fur-' + f.key, px: 32, fur: f.key, acc: 'none', still: true })}</button>`).join('')}</div></div>
    <div class="dress-r"><div class="dr-h">${tabs}${wallet}</div>${body}${extra}</div></div></main>`;
}
function itemRow(a, c, shop) {
  const { s, D, esc, icon, fmt } = a;
  const on = s.worn[c.slot] === c.key;
  const lock = D.locked(s, c);
  let btn;
  if (!shop) btn = `<button class="btn sm ${on ? 'on' : ''}" data-act="wear" data-key="${c.key}" aria-pressed="${on}">${on ? '벗기' : '입기'}</button>`;
  else if (lock) btn = `<span class="lock">${icon('lock', 14)}Lv.${c.level}에 열려요</span>`;
  else btn = `<button class="btn sm" data-act="buy" data-key="${c.key}">${icon('coin', 14)}${fmt(c.price)} 사기</button><button class="btn sm pin" data-act="buy" data-key="${c.key}" data-wear="1">사서 입기</button>`;
  return `<li class="${on ? 'worn' : ''} ${lock ? 'locked' : ''}"><span class="r-cat">${a.cat({ id: 'it-' + c.key, px: 52, acc: c.key, still: true })}</span><span class="r-t"><b>${esc(c.name)}</b><span class="muted">${D.slotName(c.slot)}${shop && !lock ? `, ${fmt(c.price)} 코인` : ''}</span></span><span class="r-b">${btn}</span></li>`;
}

// ---------- 기록 ----------
function records(a) {
  const { s, ui, D, esc, icon, fmt } = a;
  const st = s.stats;
  const nums = [['쓴 글자', fmt(st.chars)], ['링크', fmt(st.links)], ['새 노트', fmt(st.notes)], ['집중', `${fmt(st.focus)}번`], ['끝낸 할 일', fmt(st.todos)], ['연속', `${s.streak}일`]];
  const days = ['월', '화', '수', '목', '금', '토', '일'];
  const groups = [...new Set(s.badges.map((b) => b.g))];
  const heat = st.heat
    ? `<div class="heat" role="img" aria-label="요일과 시간별로 쓴 양. 평일 저녁과 주말 아침에 많이 썼어요"><span></span>${[0, 6, 12, 18].map((h) => `<span class="hx" style="grid-column:${h + 2} / span 6">${h}시</span>`).join('')}${st.heat.map((r, d) => `<span class="hy">${days[d]}</span>${r.map((v) => `<i class="v${v}"></i>`).join('')}`).join('')}</div>`
    : '<p class="empty">아직 쓴 기록이 없어요. 노트에 글을 쓰면 언제 많이 쓰는지 여기 보여요.</p>';
  return `${topBar(a, '기록')}<main class="scroll" data-scroll="rec"><div class="page rec">
    <section class="col"><header class="col-h"><h2><i class="pinmark" aria-hidden="true"></i>모은 숫자</h2><button class="btn pin" data-act="obs" data-cmd="card">자랑 카드 만들기</button></header>
      <dl class="nums">${nums.map(([k, v]) => `<div><dt>${k}</dt><dd class="tnum">${v}</dd></div>`).join('')}</dl></section>
    <section class="col"><header class="col-h"><h2><i class="pinmark" aria-hidden="true"></i>언제 많이 쓰나요</h2></header>${heat}</section>
    <section class="col badges-col"><header class="col-h"><h2><i class="pinmark" aria-hidden="true"></i>배지 <span class="tnum muted">${s.badgeDone}/${s.badgeTotal}</span></h2></header>
      ${groups.map((g) => { const bs = s.badges.filter((b) => b.g === g); return `<h3 class="sub-h">${esc(g)} <span class="tnum muted">${bs.filter((b) => b.value >= b.target).length}/${bs.length}</span></h3><ul class="badges">${bs.map((b) => { const done = b.value >= b.target; return `<li class="${done ? 'done' : ''}">${icon(done ? 'medal' : 'lock', 20)}<span class="r-t"><b>${esc(b.name)}</b><span class="muted">${esc(b.desc)}, 받는 것 ${esc(b.reward)}</span></span><span class="tnum muted">${done ? esc(b.date) : `${fmt(Math.min(b.value, b.target))}/${fmt(b.target)}`}</span></li>`; }).join('')}</ul>`; }).join('')}</section>
  </div></main>`;
}

// ---------- 설정 ----------
function settings(a) {
  const { D, esc, icon, ui } = a;
  const groups = Object.entries(D.SETTING_GROUPS);
  return `${topBar(a, '설정')}<nav class="anchors set-anc" aria-label="설정 묶음으로 건너뛰기">${groups.map(([g, l]) => `<button class="anc" data-anchor="${g}" data-ui="jump=${g}" aria-current="false">${esc(l)}</button>`).join('')}<button class="anc" data-anchor="more" data-ui="jump=more" aria-current="false">그 밖에</button></nav>
    <main class="scroll" data-scroll="set"><div class="page setcols">
    ${groups.map(([g, l]) => `<section class="col" id="d08-${g}" aria-labelledby="d08-sh-${g}"><header class="col-h"><h2 id="d08-sh-${g}"><i class="pinmark" aria-hidden="true"></i>${esc(l)}</h2></header>
      ${D.SETTINGS.filter((x) => x.g === g).map((x) => `<div class="field"><label for="f-${x.key}"><b>${esc(x.label)}</b>${x.sub ? `<span class="muted">${esc(x.sub)}</span>` : ''}</label>${a.control(x)}</div>`).join('')}</section>`).join('')}
    <section class="col" id="d08-more" aria-labelledby="d08-sh-more"><header class="col-h"><h2 id="d08-sh-more"><i class="pinmark" aria-hidden="true"></i>그 밖에</h2></header>
      ${D.SETTING_MORE.map((m) => `<button class="row-btn ${m.danger ? 'danger' : ''}" data-act="${m.act}" data-cmd="${m.cmd}"><b>${esc(m.label)}</b>${m.sub ? `<span class="muted">${esc(m.sub)}</span>` : ''}</button>`).join('')}</section>
  </div></main>`;
}
