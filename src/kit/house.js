// 하우스 창: 펫 상태, 퀘스트, 업적, 꾸미기, 통계, 설정, 첫 실행 안내.
// 2.0.0: 홈은 옵시디언을 쓰는 데 도움이 되는 것들(목표 · 집중 타이머 · 할 일 · 퀘스트 · 노트 지도 · 최근 노트).
//  동네 친구 · 보물 공방 탭, 먹고 싶은 것 · 오늘의 소식 칸, 그날의 기분 딱지, 상점의 모션 페이지는 없앴다.
// 2.2.0: 동네 친구 · 보물 공방 탭 · 인벤토리의 보물 페이지가 돌아왔다 (이슈 #9). 설정에서 끄면 숨는다 (frOn · wsOn)
// (옵시디언판: 데스크톱판 house.js 사본. 옵시디언 탭 속 iframe 에서 돈다. 바꾼 곳에는 [옵시디언] 표시)
const $ = (sel, el = document) => el.querySelector(sel);
const $$ = (sel, el = document) => [...el.querySelectorAll(sel)];
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

const T = new I18N.Strings();
const t = (key, vars) => T.t(key, vars);
const locale = () => T.locale;
const fmt = (n) => Math.round(n).toLocaleString(locale());
const compact = (n) => new Intl.NumberFormat(locale(), { notation: 'compact', maximumFractionDigits: 1 }).format(n);
// 단계 이름은 i18n 이 갖는다 (growth.js 는 key 만 보낸다)
const stageName = (key) => (key ? t('stage.' + key) : '');
// 경험치 내역의 이유. 예전 버전이 저장한 건 그냥 문자열이라 그대로 보여준다
const why = (b) => (b.why && typeof b.why === 'object' ? t(b.why.k, b.why.v) : String(b.why || ''));
// 크기는 1~5 다섯 단계 (배율 1~3배를 0.5배씩. main/main.js 의 effScale)
const scaleStep = (v) => Math.max(1, Math.min(5, Math.round(Number(v) || 5)));
// 아이콘은 전부 도트다 (renderer/pixelart.js). 이모지는 기기마다 모양이 달라서 안 쓴다
const icon = (name, px = 16) => PixelArt.svg(name, px);
// 먹이 카드의 배부름: 도트 아이콘 + 숫자 한 줄. 뜻은 마우스를 올리면
// 먹었을 때 특별한 일이 있는 먹이(프리미엄)는 그 밑에 효과를 짧게 한 줄 (i18n 'foodFx.<키>', 긴 설명은 'foodFxTip.<키>'. 없으면 줄도 없다)
const FOOD_FX_ICON = { otoroOmakase: 'lock', royalTable: 'lock', dragonKingFeast: 'lock', afternoonTea: 'lock', dragonCandy: 'lock', cloudMallow: 'sparkle', roomService: 'sparkle', goldMouseChoco: 'gem', fortuneCookie: 'star', mysteryBox: 'gift' };
// 돌아온 두 기능을 켰나 (설정 friendsOn · workshopOn, 2.2.0). 꺼도 가진 것은 그대로고 화면에서만 숨는다
const frOn = () => !(D && D.settings && D.settings.friendsOn === false);
const wsOn = () => !(D && D.settings && D.settings.workshopOn === false);
// 공방을 켰으면 황금 쥐 초콜릿 · 포춘 쿠키 · 구름 마시멜로는 보물 · 깜짝 이벤트 효과라 그 글로 ('foodFxWs.<키>', 'foodFxTipWs.<키>')
const fxWs = (key) => wsOn() && t('foodFxWs.' + key) !== 'foodFxWs.' + key;
const foodFx = (key) => {
  const ws = fxWs(key);
  const k = (ws ? 'foodFxWs.' : 'foodFx.') + key;
  const s = t(k);
  if (s === k) return '';
  const tk = (ws ? 'foodFxTipWs.' : 'foodFxTip.') + key;
  const tip = t(tk);
  return `<div class="food-fx" title="${esc(tip === tk ? s : tip)}">${FOOD_FX_ICON[key] ? icon(FOOD_FX_ICON[key], 11) : ''}${esc(s)}</div>`;
};
// 움직이는 먹이(프리미엄)는 data-anim 을 달아 두면 아래 루프가 프레임을 바꿔 그린다
// [옵시디언] iframe 이라 숨긴 고양이·뒤에 깔린 탭·접은 사이드바에서도 document.hidden 이 false 다. 화면에 안 보이면 쉰다
const offscreen = () => document.hidden || !!(window.frameElement && !window.frameElement.getClientRects().length);
const foodArt = (key, px) => `<div class="art"${PixelArt.FOOD_ANIM[key] ? ` data-anim="${key}" data-px="${px}"` : ''}>${icon(key, px)}</div>`;
setInterval(() => {
  if (offscreen()) return;
  const now = Date.now();
  for (const el of document.querySelectorAll('[data-anim]')) {
    const a = PixelArt.FOOD_ANIM[el.dataset.anim];
    const f = Math.floor(now / a.ms) % a.frames;
    if (el.dataset.f === String(f)) continue;
    el.dataset.f = f;
    el.innerHTML = PixelArt.svg(el.dataset.anim, +el.dataset.px, '', f);
  }
}, 60);
// 어려운 말 옆에 붙는 (i). 마우스를 올리면 설명이 뜬다 (아래 '설명 말풍선')
const info = (key) => `<span class="info" tabindex="0" data-tip="${esc(t('tip.' + key))}">i</span>`;
// 큰 토큰 수는 Claude Code 화면처럼 영어 줄임(7.1B)으로
const bigTok = (n) => new Intl.NumberFormat('en-US', { notation: 'compact', maximumFractionDigits: 1 }).format(n || 0);
const hourName = (h) =>
  h == null ? '-'
  : T.lang === 'en' ? `${h % 12 || 12} ${h < 12 ? 'AM' : 'PM'}`
  : T.lang === 'ru' ? `${h}:00`
  : T.lang === 'zh' ? (h === 0 ? '凌晨0点' : h === 12 ? '中午12点' : `${h < 6 ? '凌晨' : h < 12 ? '上午' : h < 18 ? '下午' : '晚上'}${h % 12}点`)
  : `${h < 12 ? '오전' : '오후'} ${h % 12 || 12}시`;
const coins = (n, px = 14) => `${icon('coin', px)}<span>${t('shop.coin', { n: fmt(n) })}</span>`;
// 고양이가 한 마리뿐이면 단계 얘기(로드맵·시작 단계 고르기)를 통째로 숨긴다
const oneStage = () => !D || !D.stages || D.stages.length < 2;
const MOOD_ICON = { thinking: 'laptop', waiting: 'bang', active: 'eye', idle: 'leaf', sleepy: 'doze', sleeping: 'zzz', hungry: 'ricebowl' };

let D = null;
// [옵시디언] 처음 열 탭은 플러그인이 window.KC_TAB 으로 넣어 준다 (iframe 이라 주소 # 을 못 쓴다)
// 위 탭은 넷. tab 은 속 화면 이름이라 말풍선 · 명령 링크가 그대로 통한다. 묶음의 첫 화면이 그 탭을 눌렀을 때 열린다
const GROUPS = { cat: ['wardrobe', 'shop', 'more', 'friends', 'workshop'], record: ['stats', 'achievements'] };
// 고양이 탭 맨 위의 작은 탭 셋. 친구와 공방 화면은 'more' 의 문으로 들어간다. 기록 탭은 한 화면이라 작은 탭이 없다
const SUBTABS = { cat: ['wardrobe', 'shop', 'more'] };
const SUB_OF = { friends: 'more', workshop: 'more' };
const groupOf = (t) => Object.keys(GROUPS).find((g) => GROUPS[g].includes(t)) || t;
const groupLast = {};
let tab = (window.KC_TAB ? '#' + window.KC_TAB : location.hash || '#home').slice(1) || 'home';
let minis = [];
// 통계 맨 위에서 고양이가 건네는 위로 한마디. 탭에 들어올 때마다 새로 고른다 (데이터가 바뀔 때마다 바뀌면 읽다가 사라진다)
let insightLine = null;
// 누적 기록 아래 책 비교 한 줄. 처음 쓴 날부터의 출력 토큰으로 센다. 위로 한마디처럼 탭에 들어올 때마다 새로 고른다
let bookLine = null;

// 유명한 책의 단어 수 (영어판 기준, 여러 단어 수 집계 사이트에서 공통으로 쓰는 값).
// [옵시디언] 쓴 글자(공백 뺀 글자)로 빗댄다. 영어는 단어 하나가 공백 빼고 4~5자쯤이라 단어 수 × 4.5 로 어림한다
const TOKENS_PER_WORD = 4.5;
const BOOKS = [
  { key: 'littlePrince', words: 16_535 },
  { key: 'gatsby', words: 47_094 },
  { key: 'nineteen84', words: 88_942 },
  { key: 'hobbit', words: 95_022 },
  { key: 'mobyDick', words: 206_052 },
  { key: 'crime', words: 211_591 },
  { key: 'anna', words: 349_736 },
  { key: 'lotr', words: 455_125 },
  { key: 'lesMis', words: 565_728 },
  { key: 'warPeace', words: 587_287 },
  { key: 'bible', words: 783_137 },
  { key: 'harryPotter', words: 1_084_625 },
  { key: 'proust', words: 1_267_069 },
  { key: 'iceFire', words: 1_736_054 },
];
// 지금까지 쓴 글자를 책에 빗댄 한 줄. 1배 넘는 책 중에서 하나를 골라 몇 배인지 말한다.
// 아직 가장 얇은 책보다 적으면 그 책의 몇 %인지
function bookCompare(tokens) {
  const tok = (b) => b.words * TOKENS_PER_WORD;
  const over = BOOKS.filter((b) => tokens >= tok(b));
  if (!over.length) return t('book.part', { book: t('book.' + BOOKS[0].key), p: Math.max(1, Math.round((tokens / tok(BOOKS[0])) * 100)) });
  // 너무 큰 배수(수천 배)는 와닿지 않으니 두꺼운 책 쪽에서 고른다
  const pool = over.slice(-4);
  const b = pool[Math.floor(Math.random() * pool.length)];
  const x = tokens / tok(b);
  const times = x >= 10 ? fmt(x) : (Math.round(x * 10) / 10).toLocaleString(locale());
  return t('book.times', { book: t('book.' + b.key), x: times, words: fmt(b.words) });
}
// 가계부: 통계 화면에 항목마다 보여 줄 줄 수, 팝업에 넣을 전체 가계부
const LEDGER_SHOWN = 3;
let ledgerFull = '';

// ---------- 설명 말풍선 ----------
// (i) 에 마우스를 올리거나 키보드로 가면 그 옆에 설명이 뜬다. 패널 밖으로 잘리지 않게 화면에 띄운다
const tipEl = document.createElement('div');
tipEl.className = 'tip';
tipEl.hidden = true;
document.body.appendChild(tipEl);
function showTip(el) {
  tipEl.textContent = el.dataset.tip;
  tipEl.hidden = false;
  const r = el.getBoundingClientRect();
  const w = tipEl.offsetWidth;
  const h = tipEl.offsetHeight;
  tipEl.style.left = `${Math.max(8, Math.min(window.innerWidth - w - 8, r.left + r.width / 2 - w / 2))}px`;
  tipEl.style.top = `${r.top - h - 6 < 8 ? r.bottom + 6 : r.top - h - 6}px`;
}
const hideTip = () => (tipEl.hidden = true);
for (const [ev, on] of [['mouseover', true], ['focusin', true], ['mouseout', false], ['focusout', false]]) {
  document.addEventListener(ev, (e) => {
    const el = e.target.closest && e.target.closest('.info');
    if (!el) return;
    on ? showTip(el) : hideTip();
  });
}
document.addEventListener('scroll', hideTip, true);

// ---------- 팝업 ----------
// 바깥을 누르거나 Esc 를 누르거나 닫기 버튼을 누르면 닫힌다. onClose 는 닫힐 때 한 번
let modalClose = null;
function openModal(html, cls = '', onClose = null) {
  const el = $('#modal');
  el.className = 'modal ' + cls;
  el.innerHTML = `<div class="panel modal-box">${html}</div>`;
  el.hidden = false;
  modalClose = onClose;
  $$('[data-close]', el).forEach((b) => b.addEventListener('click', closeModal));
  return el;
}
function closeModal() {
  const el = $('#modal');
  if (el.hidden) return;
  el.hidden = true;
  el.innerHTML = '';
  minis = minis.filter((m) => document.body.contains(m.canvas));
  const f = modalClose;
  modalClose = null;
  if (f) f();
}
$('#modal').addEventListener('mousedown', (e) => {
  if (e.target.id === 'modal') closeModal();
});
document.addEventListener('keydown', (e) => {
  if (e.key !== 'Escape') return;
  if (!$('#modal').hidden) closeModal();
  else closeSheet();
});

// ---------- 스프라이트 ----------

const hero = new PetSprite.PetRenderer($('#hero'));
const heroHome = $('.hero');

function mini(canvas) {
  const r = new PetSprite.PetRenderer(canvas);
  r.setStage(canvas.dataset.stage || 'cat');
  r.setAccessory(canvas.dataset.acc || 'none');
  if (canvas.dataset.fur) r.fur = PetSprite.GUEST_FURS[Number(canvas.dataset.fur)];
  // 내 고양이 털색. data-furkey 로 따로 정하거나(털색 고르기), data-plain 이면 기본 치즈(장난감 시연)
  else if (canvas.dataset.furkey) r.setFur(canvas.dataset.furkey);
  else if (!canvas.dataset.plain && D && D.settings) r.setFur(D.settings.fur);
  // 내 고양이 귀 모양. data-ears 로 따로 정하거나(귀 고르기). 손님 고양이 · 장난감 시연(data-plain)은 기본 귀
  if (canvas.dataset.ears) r.setEars(canvas.dataset.ears);
  else if (canvas.dataset.fur == null && !canvas.dataset.plain && D && D.settings) r.setEars(D.settings.ears);
  // 꼬리 모양도 귀와 같다 (data-tail 로 따로 정하거나 내 고양이 것)
  if (canvas.dataset.tail) r.setTail(canvas.dataset.tail);
  else if (canvas.dataset.fur == null && !canvas.dataset.plain && D && D.settings) r.setTail(D.settings.tail);
  r.setMood(canvas.dataset.mood || 'idle');
  r.demo = canvas.dataset.motion || null;
  r.demoGap = 0;
  return r;
}

// ---------- 보물 상자 ----------
// 깜짝 이벤트로 주운 하찮은 보물들. 아직 못 찾은 건 까만 그림자와 ???
function treasureBox() {
  const T5 = D.treasures;
  if (!T5) return '';
  // 한 번이라도 주운 건(seen) 공방 재료로 다 써서 0개여도 이름이 보인다 (×0 은 흐리게)
  const cells = T5.list
    .map((x) =>
      x.count || x.seen
        ? `<div class="panel tcell tr-${x.rarity} ${x.count ? '' : 'used'}" title="${esc(t('treasure.' + x.key))}">
            <span class="trar">${t('rarity.' + x.rarity)}</span>${icon(x.key, 40)}
            <div class="tnm">${esc(t('treasure.' + x.key))}</div>${x.count !== 1 ? `<div class="tcnt">×${x.count}</div>` : ''}</div>`
        : `<div class="panel tcell unknown">${icon(x.key, 40)}<div class="tnm">???</div></div>`,
    )
    .join('');
  return `<h2 class="tbox-title">${t('treasure.title')} <span class="muted">${T5.kinds} / ${T5.total}</span></h2>
    <p class="muted" style="margin-top:-4px">${t('treasure.sub')}</p>
    <div class="tbox">${cells}</div>`;
}

// 동네 친구 도감. 한 번도 안 온 친구는 그림자와 ???. 카드를 누르면 TMI 가 펼쳐진다
let friendOpen = null;
function friendArt(f, mood) {
  // 고양이 친구는 sprite.js, 동물 친구는 friends.js 로 그린다 (animate 가 돌린다)
  return f.art
    ? `<canvas class="pixel fart" width="48" height="48" data-friend-art="${f.art}"></canvas>`
    : `<canvas class="pixel" data-stage="cat" data-fur="${f.fur}" data-acc="${(f.wear || []).join(',') || 'none'}" data-mood="${mood}"></canvas>`;
}
function guestBox() {
  const F = D.friends;
  if (!F) return '';
  const now = F.now;
  const nowCard = now
    ? `<div class="panel fr-now">${icon('paw', 16)}<b>${esc(t('fr.' + now.id + '.nick'))} ${esc(t('fr.' + now.id + '.name'))}</b>
        <span class="muted">${t('fr.visiting', { m: Math.max(1, Math.ceil((now.until - Date.now()) / 60000)) })}</span></div>`
    : '';
  const cards = F.list.map((f) => {
    if (!f.visits) {
      return `<div class="panel gcell unknown">${friendArt(f, 'idle')}<div class="gnm">???</div><div class="gsub">${t('fr.unknown')}</div></div>`;
    }
    const hearts = [1, 2, 3].map((i) => `<span class="${i <= f.level ? 'on' : ''}">${icon('heart', 11)}</span>`).join('');
    const open = friendOpen === f.id;
    const tmi = open
      ? `<div class="fr-motto"><small>${t('fr.motto')}</small>“${esc(t('fr.' + f.id + '.motto'))}”</div>
         <ul class="fr-tmi">${[1, 2, 3, 4].map((i) => `<li>${esc(t('fr.' + f.id + '.tmi' + i))}</li>`).join('')}</ul>
         <div class="gsub">${t('fr.like')} · ${esc(t('fr.' + f.id + '.like'))}</div>
         <div class="gsub">${t('fr.home')} · ${esc(t('fr.' + f.id + '.home'))}</div>`
      : '';
    // 부르기: 단짝만. 다른 친구가 와 있거나 쉬는 중이면 이유를 보여 준다
    const why = f.can === 'notBest' ? t('fr.callNotBest') : f.can === 'busy' ? t('fr.callBusy') : f.can === 'cooldown' ? t('fr.callCool', { m: Math.max(1, Math.ceil((F.callReadyAt - Date.now()) / 60000)) }) : '';
    const call = f.level >= 3 || f.can !== 'notBest'
      ? `<button class="btn small ${f.can ? '' : 'primary'}" data-fr-call="${f.id}" ${f.can ? 'disabled' : ''}>${icon('bell', 12)}${t('fr.call')}</button>${why ? `<div class="gsub">${esc(why)}</div>` : ''}`
      : `<div class="gsub">${esc(why)}</div>`;
    // 선물하기: 단짝 고양이 친구만. 고양이 친구인데 아직 단짝이 아니면 안내만
    const gift = f.giftable
      ? `<button class="btn small" data-fr-gift="${f.id}">${icon('gift', 12)}${t('fr.giftBtn')}</button>`
      : f.fur != null ? `<div class="gsub">${t('fr.giftHint')}</div>` : '';
    return `<div class="panel gcell ${open ? 'open' : ''}" data-fr-card="${f.id}">
      ${friendArt(f, 'active')}
      <div class="fr-nick">${esc(t('fr.' + f.id + '.nick'))}</div>
      <div class="gnm">${esc(t('fr.' + f.id + '.name'))} <span class="glv">${t('friend.' + f.level)}</span></div>
      <div class="gsub">${esc(t('fr.' + f.id + '.species'))}</div>
      <div class="ghearts">${hearts}</div>
      <div class="fr-bar"><i style="width:${f.next ? Math.round(((f.pts - (f.prev || 0)) / (f.next - (f.prev || 0))) * 100) : 100}%"></i></div>
      <div class="gsub">${f.next ? t('fr.next', { n: f.next - f.pts, level: t('friend.' + (f.level + 1)) }) : t('fr.bondMaxShort')}</div>
      <div class="gsub">${t('fr.visits', { n: f.visits })}</div>
      ${tmi}
      <div class="fr-more">${open ? t('fr.tmiClose') : t('fr.tmiOpen')}</div>
      <div class="fr-call">${call}${gift}</div>
    </div>`;
  }).join('');
  return `<h2>${t('fr.title')}</h2>
    <p class="muted" style="margin-top:-4px">${t('fr.sub')}</p>
    ${nowCard}
    <div class="gbox">${cards}</div>`;
}

// ---------- 자랑 카드 · 리캡 카드 ----------
// 데스크톱판 8차 (2026-10-09): 한 장짜리 자랑 카드를 '내가 고르는 카드'로 바꿨다.
//  기간(이번 달 · 지난달 · 처음부터) · 넣을 칸(최대 6) · 색 테마 · 고양이 자세 · 이름/레벨/잔디 · 한 줄 문구를 고른다.
//  고른 것은 settings.cardPrefs 에 남아 다음에 열어도 그대로다 (호스트가 core/recap.js 의 cleanCardPrefs 로 거른다).
//  [옵시디언] 숫자는 core/recap.js 가 글쓰기 기록(쓴 글자 · 링크 · 새 노트 · 세션 · 폴더)으로 센다.
//  1080×1350 (게시물 4:5) · 1080×1920 (스토리 9:16) PNG
const CARD_CELLS = ['written', 'links', 'notes', 'sessions', 'days', 'streak', 'busiest', 'peak', 'folder', 'coins', 'achievements', 'level', 'xp', 'folders'];
const CARD_MAX = 6;
const CARD_DEFAULT = { format: 'post', period: 'month', cells: ['written', 'days', 'streak', 'busiest', 'peak', 'links'], theme: 'cream', pose: 'idle', grass: true, name: true, level: true, caption: '' };
const CARD_THEMES = {
  cream: { bg: '#fbf5ec', band: '#f3e3d1', ink: '#3a2118', muted: '#8b6f60', accent: '#d97757', cell: '#f1e6d6', off: '#ece1d2', on: [217, 119, 87], frame: '#3a2118' },
  night: { bg: '#1c1a33', band: '#2a2550', ink: '#f4ecff', muted: '#a99cc9', accent: '#ffd84a', cell: '#2f2a55', off: '#2a2648', on: [255, 216, 74], frame: '#0d0b20' },
  mint: { bg: '#f1fbf6', band: '#d7f2e5', ink: '#1f3a30', muted: '#5f8a79', accent: '#2f9e75', cell: '#e2f5ec', off: '#dcefe6', on: [47, 158, 117], frame: '#1f3a30' },
  sakura: { bg: '#fff5f7', band: '#ffe0e8', ink: '#4a2430', muted: '#a06a7a', accent: '#e8638a', cell: '#ffe9ef', off: '#f7e3e8', on: [232, 99, 138], frame: '#4a2430' },
};
const CARD_POSES = ['idle', 'thinking', 'waiting', 'sleeping'];
let cardPrefs = null; // 지금 편집 중인 카드 설정
let cardData = {}; // 기간별 recap 숫자 (열 때마다 새로 받는다)

function cardPrefsNow() {
  const p = { ...CARD_DEFAULT, ...(D.settings.cardPrefs || {}) };
  if (!Array.isArray(p.cells)) p.cells = CARD_DEFAULT.cells.slice();
  return p;
}

// 기간 이름: '2026년 10월' · 'October 2026' · '지금까지'
function cardPeriodName(R) {
  if (R.kind === 'all') return t('rc.periodAll');
  return new Date(R.year, R.month - 1, 1).toLocaleDateString(locale(), { year: 'numeric', month: 'long' });
}

// [옵시디언] 데스크톱판은 '처음부터'를 Claude Code 통계 화면 숫자로 덮었다. 옵시디언판은 recap 숫자 그대로
function cardNumbers(R) {
  return R;
}

// 칸 하나 → [이름, 값]
function cardCell(id, R) {
  const day = (k) => {
    if (!k) return '-';
    const [y, m, d] = k.split('-').map(Number);
    return new Date(y, m - 1, d).toLocaleDateString(locale(), { month: 'short', day: 'numeric' });
  };
  switch (id) {
    case 'written': return [t('vc.written'), compact(R.written || 0)];
    case 'links': return [t('vc.links'), fmt(R.links)];
    case 'notes': return [t('rc.notes'), fmt(R.notes)];
    case 'sessions': return [t('vc.sessions'), fmt(R.sessions)];
    case 'days': return [t('cc.days'), t('rc.nDays', { n: fmt(R.activeDays) })];
    case 'streak': return [t('rc.streak'), t('rc.nDays', { n: fmt(R.streak) })];
    case 'busiest': return [t('rc.busiest'), R.busiest ? day(R.busiest.day) : '-'];
    case 'peak': return [t('cc.peak'), hourName(R.peakHour)];
    case 'folder': return [t('vc.folder'), R.favFolder || '-'];
    case 'coins': return [t('rc.coins'), fmt(R.coins)];
    case 'achievements': return [t('rc.achievements'), fmt(R.achievements)];
    case 'level': return [t('rc.level'), R.levelFrom === R.levelTo ? `Lv.${R.levelTo}` : `Lv.${R.levelFrom} → ${R.levelTo}`];
    case 'xp': return [t('rc.xp'), '+' + fmt(R.xp)];
    case 'folders': return [t('rc.folders'), fmt(R.folders)];
  }
  return [id, '-'];
}

function drawCard(P = cardPrefsNow(), raw = cardData[P.period]) {
  const R = cardNumbers(raw || { kind: P.period, daily: {}, year: new Date().getFullYear(), month: new Date().getMonth() + 1 });
  const TH = CARD_THEMES[P.theme] || CARD_THEMES.cream;
  // post = 1080×1350 (인스타 게시물 4:5), story = 1080×1920 (스토리 9:16). 스토리는 고양이 띠와 고양이를 키운다
  const story = P.format === 'story';
  const W = 540;
  const Hh = story ? 960 : 675;
  const BAND = story ? 400 : 250;
  const S = 2;
  const cv = document.createElement('canvas');
  cv.width = W * S;
  cv.height = Hh * S;
  const g = cv.getContext('2d');
  g.scale(S, S);
  g.imageSmoothingEnabled = false;
  // 중국어는 프리텐다드에 없는 한자를 중국어 글꼴로 (맑은 고딕의 한자로 섞여 나오지 않게)
  const cjk = T.lang === 'zh' ? "'PingFang SC', 'Microsoft YaHei', 'Noto Sans CJK SC', 'Noto Sans SC', 'Source Han Sans SC', " : '';
  const font = (w, px) => `${w} ${px}px Pretendard, ${cjk}'Malgun Gothic', sans-serif`;
  const text = (s, x, y, f, color = TH.ink, align = 'center') => {
    g.font = f;
    g.fillStyle = color;
    g.textAlign = align;
    g.fillText(s, x, y);
  };
  // 너무 긴 글은 줄여서 넣는다
  const fit = (s, max, f) => {
    g.font = f;
    let v = String(s);
    while (v.length > 1 && g.measureText(v).width > max) v = v.slice(0, -2) + '…';
    return v;
  };

  // 바탕과 도트 테두리
  g.fillStyle = TH.bg;
  g.fillRect(0, 0, W, Hh);
  g.fillStyle = TH.band;
  g.fillRect(0, 0, W, BAND);
  g.fillStyle = TH.frame;
  for (const [x, y, w, h] of [[12, 12, W - 24, 4], [12, Hh - 16, W - 24, 4], [12, 12, 4, Hh - 24], [W - 16, 12, 4, Hh - 24]]) g.fillRect(x, y, w, h);
  g.fillStyle = 'rgba(0,0,0,0.18)';
  g.fillRect(16, Hh - 12, W - 24, 4);
  g.fillRect(W - 12, 16, 4, Hh - 24);
  // 밤 테마는 띠에 별을 몇 개 뿌린다
  if (P.theme === 'night') {
    g.fillStyle = 'rgba(255,246,200,0.8)';
    for (let i = 0; i < 26; i++) g.fillRect(24 + ((i * 97) % (W - 48)), 24 + ((i * 53) % (BAND - 40)), i % 4 ? 2 : 3, i % 4 ? 2 : 3);
  }

  text('VAULT PET', 36, 48, font(700, 14), TH.accent, 'left');
  text(cardPeriodName(R), W - 36, 48, font(700, 13), TH.muted, 'right');

  // 고양이 (지금 입은 꾸미기 · 털색 그대로, 고른 자세로)
  const cat = document.createElement('canvas');
  const r = new PetSprite.PetRenderer(cat);
  r.setStage(D.growth ? D.growth.stageKey : 'cat');
  r.setAccessory(D.settings.accessory || 'none');
  r.setFur(D.settings.fur);
  r.setEars(D.settings.ears);
  r.setTail(D.settings.tail);
  r.setMood(CARD_POSES.includes(P.pose) ? P.pose : 'idle');
  r.frame();
  const CAT = story ? 480 : 320;
  g.drawImage(cat, (W - CAT) / 2, story ? -90 : -92, CAT, CAT);

  // 이름 · 레벨 · 한 줄
  let y = BAND + 38;
  if (P.name) {
    text(fit(D.settings.petName, W - 80, font(700, 30)), W / 2, y, font(700, 30));
    y += 26;
  }
  if (P.level) {
    const gr = D.growth;
    const lvText = gr && gr.maxed && gr.stars ? `Lv.${gr.level} ★${fmt(gr.stars)}` : `Lv.${gr ? gr.level : 1}`;
    text(lvText, W / 2, y, font(700, 16), TH.accent);
    y += 30;
  } else y += 6;
  const head = P.caption && P.caption.trim()
    ? P.caption.trim()
    : R.kind === 'all'
      ? t('card.headline', { tokens: compact(R.written || 0) })
      : t('rc.headline', { period: cardPeriodName(R), tokens: compact(R.written || 0) });
  text(fit(head, W - 70, font(400, 15)), W / 2, y, font(400, 15), TH.ink);

  // 고른 칸 (최대 6). 셋씩 한 줄, 모자라면 가운데로
  const ids = (P.cells || []).slice(0, CARD_MAX);
  const cw = 150;
  const ch = 58;
  const top = y + 20;
  ids.forEach((id, i) => {
    const row = Math.floor(i / 3);
    const inRow = Math.min(3, ids.length - row * 3);
    const gx = (W - cw * inRow - 12 * (inRow - 1)) / 2;
    const x = gx + (i % 3) * (cw + 12);
    const yy = top + row * (ch + 10);
    const [k, v] = cardCell(id, R);
    g.fillStyle = TH.cell;
    g.fillRect(x, yy, cw, ch);
    text(fit(k, cw - 20, font(400, 11)), x + 12, yy + 22, font(400, 11), TH.muted, 'left');
    text(fit(v, cw - 20, font(700, 18)), x + 12, yy + 46, font(700, 18), TH.ink, 'left');
  });
  const afterCells = top + Math.ceil(ids.length / 3) * (ch + 10) + (ids.length ? 6 : 0);

  // 잔디: 달 카드는 그달 달력(요일 × 주), 처음부터 카드는 최근 20주
  if (P.grass) {
    const daily = R.daily || {};
    const key = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    const today = new Date();
    const cellsArr = [];
    let cols;
    if (R.kind === 'all') {
      cols = 20;
      const start = new Date(today.getFullYear(), today.getMonth(), today.getDate() - today.getDay() - (cols - 1) * 7);
      for (let i = 0; i < cols * 7; i++) {
        const d = new Date(start.getFullYear(), start.getMonth(), start.getDate() + i);
        cellsArr.push(d > today ? null : daily[key(d)] || 0);
      }
    } else {
      const first = new Date(R.year, R.month - 1, 1);
      const lastDay = new Date(R.year, R.month, 0).getDate();
      const lead = first.getDay();
      cols = Math.ceil((lead + lastDay) / 7);
      // 달력은 열 = 주, 줄 = 요일 (잔디와 같은 방향)
      for (let i = 0; i < cols * 7; i++) cellsArr.push(null);
      for (let dn = 1; dn <= lastDay; dn++) {
        const idx = lead + dn - 1;
        const col = Math.floor(idx / 7);
        const row = idx % 7;
        const d = new Date(R.year, R.month - 1, dn);
        cellsArr[col * 7 + row] = d > today ? -1 : daily[key(d)] || 0; // -1 = 아직 안 온 날 (흐린 칸)
      }
    }
    const room = Hh - 66 - afterCells;
    const cell = Math.max(8, Math.min(R.kind === 'all' ? (story ? 18 : 13) : story ? 26 : 18, Math.floor((room - 6 * 3) / 7)));
    const gap = 3;
    const max = Math.max(1, ...cellsArr.filter((v) => v != null && v >= 0));
    const hx = (W - cols * (cell + gap) + gap) / 2;
    const hy = afterCells + Math.max(0, (room - 7 * (cell + gap)) / 2);
    cellsArr.forEach((v, i) => {
      if (v == null) return;
      const col = Math.floor(i / 7);
      const row = i % 7;
      g.globalAlpha = v < 0 ? 0.4 : 1;
      g.fillStyle = v > 0 ? `rgba(${TH.on.join(',')},${(0.25 + (v / max) * 0.75).toFixed(2)})` : TH.off;
      g.fillRect(hx + col * (cell + gap), hy + row * (cell + gap), cell, cell);
    });
    g.globalAlpha = 1;
  }

  // 처음부터 카드는 책에 빗대기 한 줄을 남긴다
  if (R.kind === 'all') {
    const bookLine = cardBook(R.written || 0);
    if (bookLine) text(bookLine, W / 2, Hh - 61, font(400, 12), TH.muted);
  }
  text(t('card.footer'), W / 2, Hh - 37, font(700, 12), TH.accent);
  return cv;
}

// 카드용 책 비교: 가장 두꺼운 책보다 몇 배인지
function cardBook(tokens) {
  const b = BOOKS[BOOKS.length - 1];
  const x = tokens / (b.words * TOKENS_PER_WORD);
  return x >= 1 ? t('card.book', { book: t('book.' + b.key), x: fmt(x) }) : '';
}

// 자랑 문구: 기간에 맞춰
function cardShareText(P, raw) {
  const R = cardNumbers(raw || {});
  const lv = D.growth ? D.growth.level : 1;
  if (P.period === 'all' || !raw) return t('card.shareText', { name: D.settings.petName, lv, tokens: fmt(D.vault.written), days: fmt(D.vault.activeDays) });
  return t('rc.shareText', { name: D.settings.petName, lv, period: cardPeriodName(R), tokens: fmt(R.written || 0), days: fmt(R.activeDays) });
}

async function openCard() {
  cardPrefs = cardPrefsNow();
  cardData = {};
  cardData[cardPrefs.period] = await pet.recap(cardPrefs.period);
  const chip = (attr, v, on, label) => `<button class="chip ${on ? 'on' : ''}" ${attr}="${v}">${label}</button>`;
  const el = openModal(
    `<div class="modal-top"><h2>${t('card.title')}</h2><button class="btn ghost small" data-close>${t('modal.close')}</button></div>
    <p class="muted" style="margin:0 0 10px;font-size:12px">${t('card.sub')}</p>
    <div class="card-edit">
      <div class="card-slot"></div>
      <div class="card-opts"></div>
    </div>
    <div class="modal-foot card-actions">
      <button class="btn" id="card-text">${t('card.copyText')}</button>
      <button class="btn" id="card-copy">${t('card.copyImage')}</button>
      <button class="btn primary" id="card-save">${t('card.save')}</button>
    </div>`,
    'modal-card',
  );
  let saveTimer = null;
  const remember = () => {
    clearTimeout(saveTimer);
    saveTimer = setTimeout(() => pet.set({ cardPrefs }).then(apply), 500);
  };
  const paint = () => {
    const cv = drawCard(cardPrefs);
    cv.className = 'card-img';
    // 미리보기는 그린 캔버스를 그대로 붙인다 (창의 보안 정책이 data: 이미지를 막아서 <img> 로는 안 보인다)
    $('.card-slot', el).replaceChildren(cv);
    return cv;
  };
  const opts = () => {
    const P = cardPrefs;
    const n = P.cells.length;
    $('.card-opts', el).innerHTML = `
      <div class="copt"><b>${t('rc.optFormat')}</b><div class="chips">${['post', 'story'].map((k) => chip('data-cp-format', k, (P.format || 'post') === k, t('rc.format.' + k))).join('')}</div></div>
      <div class="copt"><b>${t('rc.optPeriod')}</b><div class="chips">${['month', 'last', 'all'].map((k) => chip('data-cp-period', k, P.period === k, t('rc.period.' + k))).join('')}</div></div>
      <div class="copt"><b>${t('rc.optCells', { n, max: CARD_MAX })}</b><div class="chips">${CARD_CELLS.map((k) => chip('data-cp-cell', k, P.cells.includes(k), cardCell(k, {}).at(0))).join('')}</div></div>
      <div class="copt"><b>${t('rc.optTheme')}</b><div class="chips">${Object.keys(CARD_THEMES).map((k) => `<button class="chip swatch ${P.theme === k ? 'on' : ''}" data-cp-theme="${k}"><i style="background:${CARD_THEMES[k].band};border-color:${CARD_THEMES[k].accent}"></i>${t('rc.theme.' + k)}</button>`).join('')}</div></div>
      <div class="copt"><b>${t('rc.optPose')}</b><div class="chips">${CARD_POSES.map((k) => chip('data-cp-pose', k, P.pose === k, t('rc.pose.' + k))).join('')}</div></div>
      <div class="copt"><b>${t('rc.optShow')}</b><div class="chips">${['name', 'level', 'grass'].map((k) => chip('data-cp-show', k, P[k], t('rc.show.' + k))).join('')}</div></div>
      <div class="copt"><b>${t('rc.optCaption')}</b><input type="text" id="cp-caption" maxlength="40" value="${esc(P.caption || '')}" placeholder="${esc(t('rc.captionPh'))}"></div>`;
    $$('[data-cp-period]', el).forEach((b) =>
      b.addEventListener('click', async () => {
        P.period = b.dataset.cpPeriod;
        if (!cardData[P.period]) cardData[P.period] = await pet.recap(P.period);
        opts();
        paint();
        remember();
      }),
    );
    $$('[data-cp-cell]', el).forEach((b) =>
      b.addEventListener('click', () => {
        const k = b.dataset.cpCell;
        if (P.cells.includes(k)) P.cells = P.cells.filter((x) => x !== k);
        else if (P.cells.length < CARD_MAX) P.cells = [...P.cells, k];
        else return toast(t('rc.cellsFull', { max: CARD_MAX }), 'bang');
        opts();
        paint();
        remember();
      }),
    );
    for (const [attr, key] of [['data-cp-theme', 'theme'], ['data-cp-pose', 'pose'], ['data-cp-format', 'format']])
      $$(`[${attr}]`, el).forEach((b) =>
        b.addEventListener('click', () => {
          P[key] = b.getAttribute(attr);
          opts();
          paint();
          remember();
        }),
      );
    $$('[data-cp-show]', el).forEach((b) =>
      b.addEventListener('click', () => {
        P[b.dataset.cpShow] = !P[b.dataset.cpShow];
        opts();
        paint();
        remember();
      }),
    );
    const cap = $('#cp-caption', el);
    cap.addEventListener('input', () => {
      P.caption = cap.value.slice(0, 40);
      paint();
      remember();
    });
  };
  opts();
  paint();
  const url = () => drawCard(cardPrefs).toDataURL('image/png');
  $('#card-save', el).onclick = async () => {
    if (await pet.saveCard(url(), D.settings.petName)) toast(t('card.saved'), 'check');
  };
  $('#card-copy', el).onclick = async () => {
    await pet.copyCard(url());
    toast(t('card.copied'), 'check');
  };
  $('#card-text', el).onclick = async () => {
    await pet.copyText(cardShareText(cardPrefs, cardData[cardPrefs.period]));
    toast(t('card.textCopied'), 'check');
  };
}

// ---------- 모션 카드와 편집 창 ----------

// 이 모션을 작은 캔버스로 보여 줄 때 붙일 속성. type·curl·wait 는 기분 자세라 그 기분으로
const motionCanvasAttr = (key) => (PEEK_MOOD[key] ? `data-mood="${PEEK_MOOD[key]}"` : `data-motion="${key}"`);
const stageNow = () => (D.growth ? D.growth.stageKey : 'cat');
// 이 상황의 모션을 껐나 (2.0.0, 설정 motionsOff)
const motionOff = (key) => !!(D.motion && (D.motion.off || []).includes(key));

// 이 자리에 지금 골라 둔 모션들
function motionsIn(sl) {
  if (!sl.multi) return [D.motion.chosen[sl.key]].filter(Boolean);
  return sl.key === 'idle' ? D.motion.idle : (D.motion.lists || {})[sl.key] || [];
}

function motionCard(sl) {
  const on = motionsIn(sl);
  const off = motionOff(sl.key);
  const thumbs = off
    ? `<p class="muted mcard-empty">${t('mot.offNote')}</p>`
    : on.length
    ? on
        .map(
          (k) => `<div class="mthumb on" data-motion-key="${k}" title="${esc(t('set.peekHint'))}">
            <canvas class="pixel" data-stage="${stageNow()}" data-acc="${esc(D.settings.accessory || 'none')}" ${motionCanvasAttr(k)}></canvas>
            <span>${esc(t('motion.' + k))}</span></div>`,
        )
        .join('')
    : `<p class="muted mcard-empty">${t('mot.off')}</p>`;
  // 2.0.0: 상황마다 켜고 끄는 스위치. 끄면 그 상황엔 모션 없이 (고양이가 머무는 상황은 기본 자세로)
  return `<div class="panel mcard ${sl.multi ? 'multi' : ''} ${off ? 'off' : ''}">
    <div class="mcard-top"><b>${t('slot.' + sl.key)}</b><label class="switch mini" title="${esc(t(off ? 'mot.turnOn' : 'mot.turnOff'))}"><input type="checkbox" data-moff="${sl.key}" ${off ? '' : 'checked'}><span></span></label></div>
    <small class="muted">${t('slot.' + sl.key + 'Sub')}</small>
    <div class="mstrip">${thumbs}</div>
    ${off ? '' : `<div class="mcard-foot"><span class="mtag">${!sl.multi ? t('mot.one') : on.length > 1 ? t('mot.many', { n: on.length }) : t('mot.count', { n: on.length })}</span><button class="btn ghost small mcard-btn" data-medit="${sl.key}">${icon('gear', 12)}${t('mot.edit')}</button></div>`}
  </div>`;
}

// 설정의 모션 칸 12개를 4묶음으로 보여 준다 (2026-10-10). 안쪽 칸 구조는 그대로 (main/shop.js MOTION_SLOTS)
const MOTION_GROUPS = [
  ['work', ['work', 'workLong', 'workHour']],
  ['claude', ['waiting', 'done']],
  ['rest', ['idle', 'hungry', 'rest', 'sleep']],
  ['joy', ['levelup', 'wear', 'poke']],
];
const mgroupOpen = new Set(); // 펼쳐 둔 묶음 (창을 다시 그려도 그대로)
function motionGroups() {
  return MOTION_GROUPS.map(([g, keys]) => {
    const slots = keys.map((k) => D.shop.slots.find((x) => x.key === k)).filter(Boolean);
    const n = new Set(slots.flatMap((sl) => motionsIn(sl))).size;
    return `<details class="mgroup" data-mgroup="${g}" ${mgroupOpen.has(g) ? 'open' : ''}>
      <summary><b>${t('mgroup.' + g)}</b><span class="muted small">${t('mgroup.sub.' + g)}</span><span class="mtag">${t('mgroup.count', { s: slots.length, n })}</span></summary>
      <div class="mcards">${slots.map(motionCard).join('')}</div>
    </details>`;
  }).join('');
}

// 끌어다 놓는 모션 편집 창.
//  위: 미리보기(마우스를 올린 모션을 크게) · 고른 모션 칸(여기로 끌어다 놓는다)
//  아래: 권장 모션 → 다른 모션. 2.0.0 부터 모션은 모두 열려 있다 (산 것 · 잠긴 것이 없다)
//  끌어다 놓기 말고 눌러도 넣고 뺄 수 있다. 저장을 눌러야 적용된다
function openMotionEditor(slotKey) {
  const sl = D.shop.slots.find((x) => x.key === slotKey);
  if (!sl) return;
  let picked = motionsIn(sl).slice();
  let query = '';
  const more = D.shop.motion;
  const BASIC = new Set(['type', 'curl', 'wait', 'happy', 'levelup', 'wave']);
  // 이 자리에 끼울 수 있는 것 전부: 이 자리의 기본 모션 + 다른 기본 모션(기본 자세 빼고) + 나머지 모션
  const freeAll = [...new Set(D.shop.slots.flatMap((x) => x.free))].filter((k) => !BASIC.has(k));
  const all = [...new Set([...sl.free, ...freeAll, ...more.map((m) => m.key)])];
  const info = (k) => {
    const m = more.find((x) => x.key === k);
    return { key: k, rec: sl.free.includes(k) || (!!m && m.slots.includes(sl.key)) };
  };
  const rec = all.map(info).filter((x) => x.rec);
  const others = all.map(info).filter((x) => !x.rec);

  const chip = (x, where) => `<div class="mchip ${where === 'pool' && picked.includes(x.key) ? 'picked' : ''}" data-k="${x.key}" data-where="${where}" draggable="true">
      ${where === 'sel' ? icon('check', 11) : ''}<span>${esc(t('motion.' + x.key))}</span>
      ${where === 'sel' && sl.multi ? '<i class="mx">×</i>' : ''}</div>`;
  const match = (x) => !query || t('motion.' + x.key).toLowerCase().includes(query);

  const el = openModal(
    `<div class="modal-top"><h2>${t('slot.' + sl.key)}</h2><button class="btn ghost small" data-close>${t('modal.close')}</button></div>
    <p class="muted medit-sub">${t('slot.' + sl.key + 'Sub')}<br>${sl.multi ? t('mot.hintMany') : t('mot.hintOne')}</p>
    <div class="medit-top">
      <div class="medit-preview"><canvas class="pixel" id="mprev"></canvas><span id="mprev-nm"></span></div>
      <div class="mzone-wrap"><div class="mzone-lbl">${t('mot.selected')}</div><div class="mzone" id="mz-sel"></div></div>
    </div>
    <input type="text" id="msearch" class="msearch" placeholder="${esc(t('mot.search'))}" autocomplete="off" spellcheck="false">
    <div class="mpool" id="mz-pool"></div>
    <div class="modal-foot"><button class="btn ghost" data-close>${t('mot.cancel')}</button><button class="btn primary" id="msave">${t('mot.save')}</button></div>`,
    'modal-motion',
  );

  // 미리보기 캔버스 하나를 모션만 갈아 끼우며 쓴다
  const prevCanvas = $('#mprev', el);
  let prev = null;
  const preview = (k) => {
    if (prev && prev.key === k) return;
    minis = minis.filter((m) => m !== (prev && prev.r));
    prevCanvas.dataset.stage = stageNow();
    prevCanvas.dataset.acc = D.settings.accessory || 'none';
    delete prevCanvas.dataset.motion;
    delete prevCanvas.dataset.mood;
    if (PEEK_MOOD[k]) prevCanvas.dataset.mood = PEEK_MOOD[k];
    else prevCanvas.dataset.motion = k;
    const r = mini(prevCanvas);
    if (r.demo) r.play(r.demo);
    minis.push(r);
    prev = { key: k, r };
    $('#mprev-nm', el).textContent = t('motion.' + k);
  };

  const add = (k) => {
    if (sl.multi) {
      if (!picked.includes(k)) picked.push(k);
    } else picked = [k];
    preview(k);
    draw();
  };
  const remove = (k) => {
    if (!sl.multi) return; // 하나만 고르는 자리는 빼지 않고 다른 걸 놓아서 바꾼다
    if (picked.length <= 1 && sl.key !== 'idle') return toast(t('mot.needOne'), 'bang');
    picked = picked.filter((x) => x !== k);
    draw();
  };

  function draw() {
    $('#mz-sel', el).innerHTML = picked.length
      ? picked.map((k) => chip(info(k), 'sel')).join('')
      : `<span class="mzone-empty">${t('mot.drop')}</span>`;
    const sec = (title, list) => {
      const shown = list.filter(match);
      return shown.length ? `<div class="mpool-lbl">${title}</div><div class="mpool-row">${shown.map((x) => chip(x, 'pool')).join('')}</div>` : '';
    };
    $('#mz-pool', el).innerHTML = sec(t('mot.rec'), rec) + sec(t('mot.other'), others) || `<p class="muted">${t('mot.noMatch')}</p>`;
    bindChips();
  }

  function bindChips() {
    $$('.mchip', el).forEach((c) => {
      const k = c.dataset.k;
      c.addEventListener('mouseenter', () => preview(k));
      c.addEventListener('click', (e) => {
        if (c.dataset.where === 'sel') remove(k);
        else if (sl.multi && picked.includes(k)) remove(k);
        else add(k);
        e.stopPropagation();
      });
      c.addEventListener('dragstart', (e) => {
        e.dataTransfer.setData('text/plain', JSON.stringify({ k, from: c.dataset.where }));
        e.dataTransfer.effectAllowed = 'move';
        c.classList.add('dragging');
        preview(k);
      });
      c.addEventListener('dragend', () => c.classList.remove('dragging'));
    });
  }

  // 놓는 곳: 고른 모션 칸에 놓으면 넣고, 목록 쪽에 놓으면 뺀다
  const zone = (id, onDrop) => {
    const z = $(id, el);
    z.addEventListener('dragover', (e) => {
      e.preventDefault();
      z.classList.add('over');
    });
    z.addEventListener('dragleave', () => z.classList.remove('over'));
    z.addEventListener('drop', (e) => {
      e.preventDefault();
      z.classList.remove('over');
      try {
        onDrop(JSON.parse(e.dataTransfer.getData('text/plain')));
      } catch {
        // 모르는 걸 끌어왔다
      }
    });
  };
  zone('#mz-sel', (d) => d.from === 'pool' && add(d.k));
  zone('#mz-pool', (d) => d.from === 'sel' && remove(d.k));

  $('#msearch', el).addEventListener('input', (e) => {
    query = e.target.value.trim().toLowerCase();
    draw();
  });

  $('#msave', el).addEventListener('click', async () => {
    const before = motionsIn(sl);
    const patch = !sl.multi ? { motions: { [sl.key]: picked[0] } } : sl.key === 'idle' ? { idleMotions: picked } : { motions: { [sl.key]: picked } };
    await apply(await pet.set(patch));
    // 새로 넣은 모션은 바탕화면 고양이와 여기 고양이가 한 번 해 보인다
    const added = picked.find((k) => !before.includes(k));
    if (added) {
      pet.preview(added);
      hero.play(added);
    }
    closeModal();
    toast(t('toast.motionsSaved', { slot: t('slot.' + sl.key) }), 'check');
    const y = $('#view').scrollTop;
    renderView();
    $('#view').scrollTop = y;
  });

  draw();
  preview(picked[0] || rec[0].key);
}

// ---------- 모션 미리보기 창 ----------
// 설정의 모션 칩을 우클릭하면 마우스 옆에 뜬다. 바깥을 누르거나 Esc·스크롤하면 닫힌다.
// type·curl·wait 는 모션이 아니라 기분 자세라서 그 기분으로 보여 준다
const PEEK_MOOD = { type: 'thinking', curl: 'sleeping', wait: 'waiting' };
let peek = null;

function showMotionPeek(el, e) {
  closeMotionPeek();
  const key = el.dataset.motionKey;
  const stage = D.growth ? D.growth.stageKey : 'cat';
  const mood = PEEK_MOOD[key];
  const state = el.dataset.locked ? t('set.peekLocked') : el.classList.contains('on') ? t('set.peekOn') : t('set.peekOff');
  const box = document.createElement('div');
  box.className = 'motion-peek';
  box.innerHTML = `<canvas class="pixel" data-stage="${stage}" data-acc="${esc(D.settings.accessory || 'none')}" ${mood ? `data-mood="${mood}"` : `data-motion="${key}"`}></canvas>
    <div class="nm">${esc(t('motion.' + key))}</div>
    <div class="st">${state}</div>`;
  document.body.appendChild(box);
  const r = box.getBoundingClientRect();
  box.style.left = `${Math.max(8, Math.min(window.innerWidth - r.width - 8, e.clientX + 14))}px`;
  box.style.top = `${Math.max(8, Math.min(window.innerHeight - r.height - 8, e.clientY + 14))}px`;
  const m = mini(box.querySelector('canvas'));
  if (m.demo) m.play(m.demo);
  minis.push(m);
  peek = { box, m };
}

function closeMotionPeek() {
  if (!peek) return;
  peek.box.remove();
  minis = minis.filter((x) => x !== peek.m);
  peek = null;
}

// 상점의 장난감 카드를 우클릭하면 고양이가 그 장난감을 갖고 노는 모습을 보여 준다.
// 장난감마다 놀이 자세(toys.js)를 차례로 돌린다. 'carry' 는 쥐돌이를 물고 총총
const TOY_PEEK = {
  // 4차 장난감 (자세는 toys.js)
  sunbeam: ['toyBask', 'toyBelly', 'toySunNap'],
  quilt: ['toyCrouch', 'toyWiggle', 'pounce', 'toyTrap'],
  fishbowl: ['toyStare', 'toyPawDip', 'toyWet'],
  shellgame: ['toyWatch', 'toyYay', 'toyBlep'],
  volley: ['toyWatch', 'toyLeap', 'toyYay'],
  simon: ['toyLeap', 'toyWatch', 'toyYay'],
  ball: ['toyWiggle', 'pounce', 'toyBat'],
  jingle: ['pounce', 'toyBat', 'toyWiggle'],
  yarn: ['toyYarn', 'toyTangle'],
  catnip: ['toyKick', 'toyHigh'],
  windup: ['toyWiggle', 'toyPin'],
  wand: ['toyChatter', 'toyLeap', 'toySwipe'],
  bubbles: ['toyLeap', 'toyPop'],
  laser: ['toyWiggle', 'pounce', 'toyPeek'],
  box: ['toyBoxIn', 'toyBoxHide', 'toyBoxPeek', 'toyBoxCozy'],
  bag: ['toyBagIn', 'toyBag', 'toyBagPeek'],
  scratcher: ['toyScratch', 'toyScratchLoaf'],
  // 2차 장난감
  grenade: ['toyBat', 'toyBlown', 'toySoot'],
  squirtgun: ['toyChatter', 'toyWet', 'toySulk'],
  balloon: ['toyLeap', 'toySwipe', 'startle'],
  yoyo: ['toyChatter', 'toySwipe'],
  cup: ['toyDeadpan', 'toySwipe', 'toyDeadpan'],
  bananapeel: ['toySlip', 'toyPretend'],
  catwheel: ['toyWheel', 'toySlip', 'toyDizzy'],
  vacuum: ['toyHide', 'toyPeek', 'toyHiss', 'toyRide'],
  boxtower: ['toyLeap', 'toyPerch', 'toyKing'],
  magichat: ['toyWatch', 'pounce', 'toyProud', 'toyAchoo'],
  slotmachine: ['toyWatch', 'toyYay', 'toyWatch', 'toyPunch'],
  snowball: ['toySnowman', 'toyBat'],
  rccar: ['toyWiggle', 'pounce', 'toySitOn', 'toyRide'],
  ufotoy: ['toyFloat', 'toyLeap'],
  ballshooter: ['pounce', 'toyBat', 'pounce'],
  jumprope: ['toyLeap', 'toyLeap', 'toyTrip'],
  catlaptop: ['toyLaptopNap', 'toyTypeFast'],
  // 함께 하는 놀이
  whackcat: ['toyPeek', 'toyDizzy'],
  rps: ['toyWatch', 'toyYay', 'toySulk'],
  domino: ['toyWatch', 'toySwipe', 'toyYay'],
  tugrope: ['toyChatter', 'toyYay'],
  trampoline: ['toyLeap', 'toyLeap', 'toyYay'],
};
// 고양이가 직접 그리는 큰 장난감은 따로 아이콘을 띄우지 않는다
const TOY_DRAWN = new Set(['box', 'bag', 'scratcher', 'yarn', 'catnip', 'catwheel', 'catlaptop']);

// 함께 하는 놀이 카드에 붙는 것: 최고 기록, 줄다리기 난이도 (가진 것만)
const TOY_RECORD = { whackcat: 'whackcat', rps: 'rps', trampoline: 'trampoline', jumprope: 'jumprope', quilt: 'quilt', shellgame: 'shellgame', volley: 'volley', simon: 'simon' };
// 장난감 카드 정보 칸: 하는 일 태그 + 기록·난이도. [옵시디언] 기록·난이도 줄이 붙으면 태그는 한 줄만 (tags-1, house.css)
function toyTags(it, inShop = false) {
  const extra = toyExtra(it, inShop);
  return `<div class="tags${extra ? ' tags-1' : ''}"><span>${esc(t('toyDo.' + it.key))}</span></div>${extra}`;
}
// inShop: 상점 카드에서는 줄다리기 난이도 버튼을 빼고 기록만 (카드 규격을 맞추려고. 난이도는 인벤토리 카드에서 고른다)
function toyExtra(it, inShop = false) {
  if (!it.owned) return '';
  const rec = TOY_RECORD[it.key];
  const n = rec ? (D.toyRecords || {})[rec] || 0 : 0;
  let s = n ? `<div class="toy-rec">${icon('trophy', 11)}${esc(t('game.rec.' + it.key, { n }))}</div>` : '';
  if (it.key === 'tugrope' && !inShop) {
    const lv = D.settings.tugLevel || 'mid';
    s += `<div class="tug-lv" title="${esc(t('game.tugLevel'))}">${['easy', 'mid', 'hard'].map((k) => `<button class="${k === lv ? 'on' : ''}" data-tug-lv="${k}">${t('game.tugLv.' + k)}</button>`).join('')}</div>`;
  }
  return s;
}

function showToyPeek(key, e) {
  closeMotionPeek();
  const stage = D.growth ? D.growth.stageKey : 'cat';
  const box = document.createElement('div');
  box.className = 'motion-peek toy-peek';
  box.innerHTML = `<div class="stagebox"><canvas class="pixel" data-stage="${stage}" data-acc="${esc(D.settings.accessory || 'none')}"></canvas>${TOY_DRAWN.has(key) ? '' : `<span class="toyart">${icon(key, 34)}</span>`}</div>
    <div class="nm">${esc(t('item.' + key))}</div>
    <div class="st">${esc(t('toyHow.' + key))}</div>`;
  document.body.appendChild(box);
  const r = box.getBoundingClientRect();
  box.style.left = `${Math.max(8, Math.min(window.innerWidth - r.width - 8, e.clientX + 14))}px`;
  box.style.top = `${Math.max(8, Math.min(window.innerHeight - r.height - 8, e.clientY + 14))}px`;
  const m = mini(box.querySelector('canvas'));
  m.seq = TOY_PEEK[key] || ['pounce'];
  m.seqAt = 0;
  minis.push(m);
  peek = { box, m };
}

// 장난감 미리보기: 동작이 끝나면 다음 자세로
function stepToySeq(m) {
  if (m.action && !(m.carryUntil && performance.now() < m.carryUntil)) return;
  if (m.carryUntil && performance.now() < m.carryUntil) return;
  if (m.carryUntil) {
    m.carryUntil = 0;
    m.carry = null;
    m.setMove(0);
  }
  const k = m.seq[m.seqAt++ % m.seq.length];
  if (k === 'carry') {
    m.carry = 'mouse';
    m.setMove(40);
    m.carryUntil = performance.now() + 1800;
    return;
  }
  m.play(k, { times: 1 });
}

document.addEventListener('mousedown', (e) => peek && !peek.box.contains(e.target) && closeMotionPeek());
document.addEventListener('keydown', (e) => e.key === 'Escape' && closeMotionPeek());
document.addEventListener('scroll', closeMotionPeek, true);

function animate() {
  const off = offscreen();
  if (!off) {
    hero.frame();
    const ft = performance.now() / 1000;
    for (const c of document.querySelectorAll('canvas[data-friend-art]')) {
      const g = c.getContext('2d');
      g.clearRect(0, 0, 48, 48);
      PetFriends.draw(g, c.dataset.friendArt, ft + (c.dataset.off ? Number(c.dataset.off) : 0), 'idle', 1);
    }
    for (const m of minis) {
      if (m.seq) stepToySeq(m);
      // 미리보기 모션은 끝나면 잠깐 쉬었다가 다시 한다
      if (m.demo && !m.action && (m.demoGap += 1) > 12) {
        m.demoGap = 0;
        m.play(m.demo);
      }
      m.frame();
    }
  }
  setTimeout(animate, off ? 250 : 70);
}

// 7차 업적 카드의 한 줄 팁 ("이런 기능이 있었구나"). 팁이 없는 업적은 비운다
function achTip(id) {
  const key = 'ach.' + id + '.tip';
  const v = t(key);
  return v && v !== key ? `<div class="ach-tip">${icon('bulb', 11)}<span>${esc(v)}</span></div>` : '';
}

// ---------- 털색 고르기 ----------
// 레벨이 닿은 털색만 고를 수 있다. 잠긴 건 '레벨 N에 열려요'
function furCells() {
  const lv = D.growth ? D.growth.level : 1;
  const now = D.settings.fur || 'cheese';
  const stage = D.growth ? D.growth.stageKey : 'cat';
  return (D.furs || [])
    .map((f) => {
      // 별 전용 털색은 별 상점에서 산 것만 (8차)
      const starRow = f.stars ? (D.shop.star || []).find((x) => x.key === 'fur_' + f.key) : null;
      const open = f.stars ? !!(starRow && starRow.owned) : lv >= f.level || D.settings.devMode;
      return `<button class="fur-cell ${f.key === now ? 'on' : ''} ${open ? '' : 'locked'}" aria-pressed="${f.key === now}" ${open ? `data-fur-pick="${f.key}"` : 'disabled'}>
        <span class="fur-view"><canvas class="pixel" data-stage="${stage}" data-acc="none" data-furkey="${f.key}"></canvas></span>
        <span class="nm">${esc(t('fur.' + f.key))}</span>
        <span class="lv">${f.key === now ? t('dress.furNow') : open ? '' : f.stars ? icon('star', 10) + t('ward.furStar', { n: f.stars }) : icon('lock', 10) + t('ward.furLocked', { n: f.level })}</span>
      </button>`;
    })
    .join('');
}

// ---------- 귀 모양 고르기 (2026-10-10) ----------
// 레벨과 상관없이 13가지가 다 열려 있다. 첫 실행 안내(이름 짓기)와 옷장이 같은 칸을 쓴다
function earCells(now) {
  const stage = D.growth ? D.growth.stageKey : 'cat';
  return PetSprite.EAR_KEYS.map(
    (k) => `<button class="fur-cell ${k === now ? 'on' : ''}" data-ear-pick="${k}">
        <span class="fur-view"><canvas class="pixel" data-stage="${stage}" data-acc="none" data-ears="${k}"></canvas></span>
        <span class="nm">${esc(t('ear.' + k))}</span>
      </button>`,
  ).join('');
}

// ---------- 꼬리 고르기 (2.11.0, 이슈 #23) ----------
// 귀 고르기와 같은 칸
function tailCells() {
  const now = D.settings.tail || 'long';
  const stage = D.growth ? D.growth.stageKey : 'cat';
  return PetSprite.TAIL_KEYS.map(
    (k) => `<button class="fur-cell ${k === now ? 'on' : ''}" data-tail-pick="${k}" aria-pressed="${k === now}">
        <span class="fur-view"><canvas class="pixel" data-stage="${stage}" data-acc="none" data-tail="${k}"></canvas></span>
        <span class="nm">${esc(t('tail.' + k))}</span>
      </button>`,
  ).join('');
}

// ---------- 세트 전용 모션 ----------
// 세트 카드에 붙는 버튼. 전용 모션이 있는 세트만
function setMoBtn(key) {
  const list = D.shop.setMotions && D.shop.setMotions[key];
  return list && list.length ? `<button class="btn ghost small setmo" data-setmo="${key}">${icon('sparkle', 11)}${t('shop.setMotions')}</button>` : '';
}
// 그 세트를 입은 고양이가 전용 모션 셋을 차례로 해 보인다
function openSetMotions(key) {
  const list = (D.shop.setMotions && D.shop.setMotions[key]) || [];
  const stage = D.growth ? D.growth.stageKey : 'cat';
  // 레벨이 모자라 잠긴 세트는 상점 카드처럼 모션도 그림자로만 (가진 건 가진 것)
  const it = (D.shop.acc || []).find((x) => x.key === key);
  const locked = !!it && it.locked && !it.owned;
  const cells = list
    .map((m) => `<div class="setmo-cell ${locked ? 'locked' : ''}"><canvas class="pixel" data-stage="${stage}" data-acc="${key}" data-motion="${m}"></canvas><div class="nm">${esc(t('motion.' + m))}</div></div>`)
    .join('');
  const el = openModal(
    `<div class="modal-top"><h2>${esc(t('item.' + key))} · ${t('shop.setMotions')}</h2><button class="btn ghost small" data-close>${t('modal.close')}</button></div>
    <p class="muted" style="margin-top:-4px">${locked ? `${icon('lock', 11)}${t('shop.needLevel', { n: it.level })} · ` : ''}${t('shop.setMotionsSub')}</p>
    <div class="setmo-grid">${cells}</div>`,
    'setmo-modal',
  );
  minis.push(...$$('canvas[data-stage]', el).map(mini));
}

// ---------- 친구에게 선물하기 ----------
// 단짝 고양이 친구에게 공방 코스튬을 준다. 고르면 아래에 한 번 더 묻고, 주면 인벤토리에서 빠진다 (main/friends.js 의 gift)
function openFriendGift(id) {
  const f = D.friends.list.find((x) => x.id === id);
  if (!f) return;
  const mine = D.workshop ? D.workshop.recipes.filter((r) => r.owned) : [];
  const name = t('fr.' + id + '.name');
  const cells = mine
    .map((r) => `<button class="gift-cell" data-gift-pick="${r.key}"><span class="wtag">${t('cslot.' + r.slot)}</span><canvas class="pixel" data-stage="cat" data-fur="${f.fur}" data-acc="${r.key}"></canvas><div class="nm">${esc(t('item.' + r.key))}</div></button>`)
    .join('');
  const el = openModal(
    `<div class="modal-top"><h2>${esc(t('fr.giftTitle', { name }))}</h2><button class="btn ghost small" data-close>${t('modal.close')}</button></div>
    <p class="muted" style="margin-top:-4px">${t('fr.giftSub')}</p>
    ${mine.length ? `<div class="gift-grid">${cells}</div>` : `<p class="muted">${t('fr.giftNone')}</p>`}
    <div class="modal-foot gift-foot" hidden></div>`,
    'gift-modal',
  );
  minis.push(...$$('canvas[data-stage]', el).map(mini));
  const foot = $('.gift-foot', el);
  $$('[data-gift-pick]', el).forEach((b) =>
    b.addEventListener('click', () => {
      $$('[data-gift-pick]', el).forEach((x) => x.classList.toggle('on', x === b));
      const r = mine.find((x) => x.key === b.dataset.giftPick);
      const item = t('item.' + r.key);
      const lost = (f.wearBy || {})[r.slot];
      foot.hidden = false;
      foot.innerHTML = `<span>${esc(t('fr.giftConfirm', { item, name }))}${lost ? `<br><small class="muted">${esc(t('fr.giftLost', { item: t('item.' + lost) }))}</small>` : ''}</span>
        <button class="btn primary" data-gift-go>${icon('gift', 13)}${t('fr.giftBtn')}</button>`;
      $('[data-gift-go]', foot).addEventListener('click', async () => {
        const res = await pet.friendGift(id, r.key);
        if (res && res.data) await apply(res.data);
        closeModal();
        if (res && res.result && res.result.ok) toast(t('fr.gifted', { name, item }), 'gift');
        renderView();
      });
    }),
  );
}

// ---------- 장난감 사용법 ----------
// 예전엔 기본 고양이가 갖고 노는 장면을 움직여 보여 줬다(시연). 2026-09-24 부터 글로만 설명한다:
// 꺼내는 법 · 노는 법(toyHow) · 고양이 반응(toyDo) · 끝내는 법. 보고 바로 살 수도 있다
function openToyDemo(key) {
  // 산 거나 못 사는 건 버튼 대신 카드와 같은 안내
  const it = D.shop.toy.find((x) => x.key === key);
  const buyRow = !it
    ? ''
    : it.owned
      ? `<span class="own">${t('shop.owned')}</span>`
      : it.locked
        ? `<span class="muted">${t('shop.needLevel', { n: it.level })}</span>`
        : it.blocker === 'coins'
          ? `<span class="muted">${t('shop.needCoins')}</span>`
          : `<button class="btn primary" id="toy-buy">${D.shop.dev ? icon('coin', 13) + t('shop.free') : coins(it.price, 13)} · ${t('shop.buy')}</button>`;
  const step = (ic, title, body) => `<li>${icon(ic, 16)}<div><b>${title}</b><p>${esc(body)}</p></div></li>`;
  const el = openModal(
    `<div class="modal-top"><h2>${esc(t('item.' + key))} · ${t('shop.guide')}</h2><button class="btn ghost small" data-close>${t('modal.close')}</button></div>
    <div class="toy-guide-head">${icon(key, 48)}<p class="muted">${esc(t('toyDo.' + key))}</p></div>
    <ol class="toy-guide">
      ${step('paw', t('guide.take'), t('guide.takeBody'))}
      ${step('sparkle', t('guide.play'), t('toyHow.' + key))}
      ${step('check', t('guide.stop'), t('guide.stopBody'))}
    </ol>
    ${buyRow ? `<div class="modal-foot">${buyRow}</div>` : ''}`,
    'toy-modal',
  );
  // 사기는 상점 카드의 '사기' 버튼을 그대로 누른다 (살 때 하는 일·알림을 한 군데서만)
  const tb = $('#toy-buy', el);
  if (tb)
    tb.onclick = () => {
      closeModal();
      const b = $(`#view [data-buy="${key}"]`);
      if (b) b.click();
    };
}

// ---------- 공통 ----------

// 레벨이 올라 새로 살 수 있게 된 상점 물건 (코스튬·모션·장난감). 상점 탭 빨간 점 · 카드의 NEW · '새로 열림' 칩이 쓴다.
// 해금 알림은 말풍선 없이 이것만 한다. 처음 켰을 때는 이미 열려 있던 것을 다 본 걸로 친다 (한꺼번에 NEW 가 뜨지 않게)
let seenUnlocks = null;
try {
  const raw = window.KC_STORE.get('seenUnlocks');
  if (raw) seenUnlocks = new Set(JSON.parse(raw));
} catch {
  // 저장소를 못 쓰면 켤 때마다 지금 열린 것부터 센다
}
function saveUnlocks() {
  try {
    window.KC_STORE.set('seenUnlocks', JSON.stringify([...seenUnlocks]));
  } catch {
    // 무시
  }
}
function newUnlocks() {
  if (!D || !D.shop) return [];
  const open = [...D.shop.acc, ...D.shop.toy].filter((x) => x.level && !x.locked && !x.owned);
  if (!seenUnlocks) {
    seenUnlocks = new Set(open.map((x) => x.key));
    saveUnlocks();
  }
  return open.filter((x) => !seenUnlocks.has(x.key));
}
function markUnlocksSeen(keys) {
  if (!keys.length) return;
  for (const k of keys) seenUnlocks.add(k);
  saveUnlocks();
  renderTop();
}

let seenItems = new Set();
try {
  seenItems = new Set(JSON.parse(window.KC_STORE.get('seenItems') || '[]'));
} catch {
  // 저장소를 못 쓰면 매번 새로 본다
}
function markItemsSeen() {
  for (const it of D.game.items) if (it.unlocked) seenItems.add(it.key);
  try {
    window.KC_STORE.set('seenItems', JSON.stringify([...seenItems]));
  } catch {
    // 무시
  }
  renderTop();
}

// 아래쪽 알림. 저절로 사라지거나 누르면 바로 스르륵 사라진다
function toast(text, name) {
  const el = $('#toast');
  el.innerHTML = (name ? icon(PixelArt.has(name) ? name : 'gift', 15) : '') + `<span>${esc(text)}</span>`;
  clearTimeout(toast.t);
  clearTimeout(toast.t2);
  el.classList.remove('out');
  el.hidden = false;
  toast.t = setTimeout(hideToast, 2200);
}
function hideToast() {
  const el = $('#toast');
  if (el.hidden || el.classList.contains('out')) return;
  clearTimeout(toast.t);
  el.classList.add('out');
  toast.t2 = setTimeout(() => {
    el.hidden = true;
    el.classList.remove('out');
  }, 320);
}
$('#toast').addEventListener('click', hideToast);

// 앱 테마 (데스크톱판 8차 후속): auto = 어두우면 코코아, 아니면 크림. 색은 house.css 의 토큰.
// [옵시디언] auto 는 옵시디언 테마의 밝기를 따른다 (plugin/frame.js 가 <html> 에 theme-dark · theme-light 를 단다)
const THEMES = ['auto', 'cream', 'cocoa', 'mint', 'sakura', 'choco'];
const THEME_SWATCH = { cream: ['#faf6ef', '#d97757'], cocoa: ['#1e1814', '#d97757'], mint: ['#eef7f2', '#2f9e7e'], sakura: ['#fdf2f4', '#e0708c'], choco: ['#f3e7da', '#8b4f2c'] };
const darkMq = matchMedia('(prefers-color-scheme: dark)');
const themeOf = (k) => (THEMES.includes(k) ? k : 'auto');
function applyTheme() {
  const k = themeOf(D && D.settings.theme);
  const dark = window.KC_OBSIDIAN ? document.documentElement.classList.contains('theme-dark') : darkMq.matches;
  const eff = k === 'auto' ? (dark ? 'cocoa' : 'cream') : k;
  document.documentElement.dataset.theme = eff;
  document.documentElement.classList.toggle('dark', eff === 'cocoa');
}
darkMq.addEventListener('change', () => D && applyTheme());
// [옵시디언] 옵시디언 테마를 바꾸면 frame.js 가 <html> 의 theme-dark 를 바꾼다. 그때 다시 칠한다
if (window.KC_OBSIDIAN && window.MutationObserver) {
  let wasDark = document.documentElement.classList.contains('theme-dark');
  new MutationObserver(() => {
    const now = document.documentElement.classList.contains('theme-dark');
    if (now === wasDark) return;
    wasDark = now;
    if (D) applyTheme();
  }).observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
}

function renderTop() {
  const g = D.growth;
  const s = D.settings;
  applyTheme();
  T.set(s.language, s.personality);
  document.documentElement.lang = T.locale;
  document.title = t('top.title', { name: s.petName });
  $('#h-name').textContent = s.petName;
  hero.setAccessory(s.accessory);
  hero.setFur(s.fur);
  hero.setEars(s.ears);
  hero.setTail(s.tail);
  hero.setMood(D.mood);
  hero.setMoodMotions(D.motion ? D.motion.mood : {});
  if (g) {
    hero.setStage(g.stageKey);
    // 만렙(Lv80) 뒤 별: 레벨 옆에 별 도트와 개수 (main/growth.js 의 stars · starNext · maxed)
    const stars = Number(g.stars) > 0 ? Math.floor(Number(g.stars)) : 0;
    $('#h-lv').innerHTML =
      esc(oneStage() ? `Lv.${g.level}` : `Lv.${g.level} · ${stageName(g.stageKey)}`) +
      (stars ? ` <span class="lv-stars" title="${esc(t('top.stars', { n: stars }))}">${icon('star', 11)}${stars}</span>` : '');
    // 만렙이면 levelFloor~levelCeil 이 다음 별까지의 구간이라 막대는 그대로 그리면 된다
    const into = g.xp - g.levelFloor;
    const need = g.levelCeil - g.levelFloor;
    $('#h-xpbar').style.width = `${need > 0 ? (into / need) * 100 : 100}%`;
    $('#h-xptext').textContent = `${fmt(into)} / ${fmt(need)} XP`;
    if (g.maxed) $('.xp').title = t('top.starTip', { left: fmt(g.starNext), n: stars });
    else $('.xp').removeAttribute('title');
  } else {
    $('#h-lv').textContent = '';
    $('#h-xptext').textContent = t('top.reading');
  }
  // 지금 상태 (2.0.0: 그날의 기분 딱지는 없앴다)
  $('#h-mood').innerHTML =
    (D.quiet ? icon('bellOff', 13) + `<span>${esc(t('mood.quiet'))}</span>` : '') +
    icon(MOOD_ICON[D.mood] || 'leaf', 13) +
    `<span>${esc(t('mood.' + D.mood))}</span>`;
  const st = D.game.streak;
  // 개발자 모드 버튼. 배포 전에 house.html 의 #dev 와 함께 지운다
  $('#dev').classList.toggle('on', !!s.devMode);
  $('#dev').textContent = s.devMode ? t('dev.on') : t('dev.off');
  $('#dev').title = t('dev.title');
  $('#dev').hidden = !!D.release; // 배포판에는 버튼 자체가 없다
  $('#h-streak').innerHTML = t('top.streak', { n: icon('fire', 17) + st.current });
  $('#h-streak').title = t('top.streakTitle');

  const q = D.game.quests;
  const done = q.filter((x) => x.done).length;
  // [옵시디언] 사이드바처럼 좁을 때는 탭 이름을 숨기므로, 마우스를 올리면 이름이 보이게
  for (const b of $$('#tabs button')) {
    $('.tx', b).textContent = t('tab.' + b.dataset.tab);
    b.title = t('tab.' + b.dataset.tab);
  }
  // 끈 기능의 탭은 숨기고, 보고 있던 탭이 숨었으면 홈으로 (다른 창 · 다른 기기에서 껐을 때)
  for (const b of $$('#tabs button')) b.hidden = tabHidden(b.dataset.tab);
  if (tabHidden(tab)) tab = 'home';
  $('#dot-cat').hidden = !subDot('wardrobe') && !subDot('shop');
  $$('#tabs button').forEach((b) => {
    const on = b.dataset.tab === groupOf(tab);
    b.classList.toggle('on', on);
    b.setAttribute('aria-selected', String(on));
    b.tabIndex = on ? 0 : -1;
    if (on) $('#view').setAttribute('aria-label', $('.tx', b).textContent);
    // 영어처럼 글이 길어지면 탭 줄이 넘치니, 고른 탭은 항상 보이게 끌어온다
    if (on) b.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  });
}

const subDot = (k) => (k === 'wardrobe' ? D.game.items.some((it) => it.unlocked && !seenItems.has(it.key)) || newUnlocks().some((x) => x.slot) : k === 'shop' ? newUnlocks().some((x) => !x.slot) : false);
// 고양이 탭 맨 위의 작은 탭
function subNav() {
  const g = SUBTABS[groupOf(tab)];
  if (!g) return '';
  const cur = SUB_OF[tab] || tab;
  return `<nav class="subtabs" role="tablist">${g.filter((k) => !tabHidden(k)).map((k) => `<button role="tab" aria-selected="${k === cur}" class="${k === cur ? 'on' : ''}" data-sub="${k}">${esc(t('seg.' + k))}${subDot(k) ? '<span class="dot"></span>' : ''}</button>`).join('')}</nav>`;
}
const tabHtml = () => (isTab(tab) ? subNav() + TABS[tab]() : '');

// ---------- 탭 ----------

// [옵시디언 1.5.0] 오늘의 목표 + 집중 시간 (호스트의 D.goal · D.focus = core/goals.js)
// 3.0: 목표와 집중 타이머가 저마다 타일이 되었다 (goalTile · focusTile)
const focusLeft = (end) => {
  const s = Math.max(0, Math.ceil((end - Date.now()) / 1000));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
};
const spanPct = (start, end) => Math.max(0, Math.min(100, ((Date.now() - start) / Math.max(1, end - start)) * 100));
const BREAK_OFFER_MS = 30 * 60_000; // 집중을 마친 뒤 이만큼은 '잠깐 쉴까요?' 를 보여 준다
// 집중 · 쉬기 남은 시간과 막대를 1초마다 (호스트는 끝 시각만 준다)
setInterval(() => {
  for (const el of $$('[data-left]')) el.textContent = focusLeft(Number(el.dataset.left));
  for (const el of $$('[data-span]')) {
    const [a, b] = el.dataset.span.split('|').map(Number);
    el.style.width = spanPct(a, b) + '%';
  }
}, 1000);
// ---------- 홈 타일 (3.0) ----------
// 홈은 스크롤 없이 한눈에 보이는 타일이다. 자주 하는 일(집중 시작 · 할 일 체크와 추가 · 밥 · 재생)은 타일에서 바로 하고,
// 타일의 › 단추를 누르면 자세한 내용이 아래에서 올라온다 (시트). 시트는 #view 안에 같이 그려서 누르는 동작 · 다시 그리기를 그대로 쓴다.
// 순서 · 보이기는 설정 homeLayout = [{ id, on }]. 없으면 기본 순서
const HOME_SECTIONS = ['goal', 'focus', 'cat', 'todo', 'quests', 'map', 'lp'];
const TODO_ROWS = 3; // 할 일 타일에 보이는 줄 수
function homeLayout() {
  const raw = Array.isArray(D.settings.homeLayout) ? D.settings.homeLayout : [];
  const out = raw.filter((x) => x && HOME_SECTIONS.includes(x.id)).map((x) => ({ id: x.id, on: x.on !== false }));
  if (!out.length) return HOME_SECTIONS.map((id) => ({ id, on: true }));
  // 저장해 둔 순서에 없는 새 타일은 기본 순서에서 바로 앞에 있던 타일 뒤에 끼운다
  HOME_SECTIONS.forEach((id, i) => {
    if (out.some((x) => x.id === id)) return;
    const at = i ? out.findIndex((x) => x.id === HOME_SECTIONS[i - 1]) : -1;
    // 집중 타이머는 원래 목표 칸 안에 있었다. 목표를 숨겨 둔 사람에게는 같이 숨긴다
    out.splice(at + 1, 0, { id, on: id === 'focus' && at >= 0 ? out[at].on : true });
  });
  return out;
}
const homeSecName = (id) =>
  ({ goal: t('home.goalTitle'), focus: t('home.focusLabel'), map: t('home.mapTitle'), todo: t('todo.title'), cat: D.settings.petName, quests: t('quests.title'), lp: t('lp.title') })[id];

// 시트 (타일을 누르면 올라오는 자세한 화면)
let sheet = null; // 열린 시트 id
let sheetPainted = null; // 지금 그려져 있는 시트 id (새로 열 때만 올라오는 움직임을 준다)
function sheetHtml() {
  if (!sheet) return '';
  if (!SHEETS[sheet] || (sheet === 'lp' && !(D.lp && D.lp.owned))) {
    sheet = null;
    return '';
  }
  return `<div class="sheet-bg ${sheetPainted === sheet ? '' : 'opening'}" data-sheet-close></div>${SHEETS[sheet]()}`;
}
function homeRepaint() {
  if (tab === 'home') renderView();
}
function openSheet(id, focusSel) {
  sheet = id;
  homeRepaint();
  const el = (focusSel && $(focusSel)) || $('.sheet');
  if (el) el.focus({ preventScroll: true });
}
function closeSheet() {
  if (!sheet) return;
  const from = sheet;
  sheet = null;
  const done = () => {
    if (tab !== 'home' || sheet) return;
    renderView();
    const b = $(`.home [data-sheet="${from}"]`);
    if (b) b.focus({ preventScroll: true });
  };
  if (reduceMotion()) return done();
  $$('.sheet, .sheet-bg').forEach((e) => e.classList.add('closing'));
  setTimeout(done, 150);
}

// 홈 꾸미기 창: 끌어서 순서, 스위치로 보이기. 바꾸면 바로 저장
function openHomeLayout() {
  let list = homeLayout();
  const el = openModal(
    `<div class="modal-top"><h2>${t('home.layoutTitle')}</h2><button class="btn ghost small" data-close>${t('modal.close')}</button></div>
    <p class="muted" style="margin-top:-4px">${t('home.layoutSub')}</p>
    <ul class="hl-list" id="hl-list"></ul>
    <div class="modal-foot"><button class="btn ghost" id="hl-reset">${t('home.layoutReset')}</button><button class="btn primary" data-close>${t('wn.ok')}</button></div>`,
    'hl-modal',
  );
  const save = async () => {
    await apply(await pet.set({ homeLayout: list }));
    renderView();
  };
  const draw = () => {
    $('#hl-list', el).innerHTML = list
      .map((x, i) => `<li class="hl-row ${x.on ? '' : 'off'}" draggable="true" data-hl="${x.id}">
        <span class="grip" tabindex="0" role="button" data-hl-grip="${i}" aria-label="${esc(t('home.layoutGrip'))}" title="${esc(t('home.layoutGrip'))}">⠿</span>
        <span class="nm">${esc(homeSecName(x.id))}</span>
        <label class="switch mini"><input type="checkbox" data-hl-on="${x.id}" ${x.on ? 'checked' : ''} aria-label="${esc(homeSecName(x.id))}"><span></span></label></li>`)
      .join('');
    $$('[data-hl-on]', el).forEach((c) =>
      c.addEventListener('change', () => {
        list = list.map((x) => (x.id === c.dataset.hlOn ? { ...x, on: c.checked } : x));
        draw();
        save();
      }),
    );
    // 키보드: 손잡이에서 ↑↓
    $$('[data-hl-grip]', el).forEach((g) =>
      g.addEventListener('keydown', (e) => {
        const i = Number(g.dataset.hlGrip);
        const to = e.key === 'ArrowUp' ? i - 1 : e.key === 'ArrowDown' ? i + 1 : -1;
        if (to < 0 || to >= list.length) return;
        e.preventDefault();
        const [x] = list.splice(i, 1);
        list.splice(to, 0, x);
        draw();
        save();
        const n = $(`[data-hl-grip="${to}"]`, el);
        if (n) n.focus();
      }),
    );
    dragList($('#hl-list', el), '[data-hl]', (from, to) => {
      const [x] = list.splice(from, 1);
      list.splice(to, 0, x);
      draw();
      save();
    });
  };
  draw();
  $('#hl-reset', el).addEventListener('click', () => {
    list = HOME_SECTIONS.map((id) => ({ id, on: true }));
    draw();
    save();
  });
}

// 목록 끌어다 놓기 (할 일 · 홈 꾸미기). 놓을 자리에 줄이 보이고, 놓으면 onMove(원래 순번, 새 순번)
function dragList(ul, rowSel, onMove) {
  let from = -1;
  const rows = () => $$(rowSel, ul);
  const clear = () => rows().forEach((r) => r.classList.remove('drop-before', 'drop-after', 'dragging'));
  const target = (y) => {
    const list = rows();
    for (let i = 0; i < list.length; i++) {
      const r = list[i].getBoundingClientRect();
      if (y < r.top + r.height / 2) return i;
    }
    return list.length;
  };
  rows().forEach((r, i) => {
    r.addEventListener('dragstart', (e) => {
      from = i;
      e.dataTransfer.effectAllowed = 'move';
      e.dataTransfer.setData('text/plain', String(i));
      r.classList.add('dragging');
    });
    r.addEventListener('dragend', () => {
      from = -1;
      clear();
    });
  });
  ul.addEventListener('dragover', (e) => {
    if (from < 0) return;
    e.preventDefault();
    const to = target(e.clientY);
    const list = rows();
    list.forEach((r) => r.classList.remove('drop-before', 'drop-after'));
    if (to < list.length) list[to].classList.add('drop-before');
    else if (list.length) list[list.length - 1].classList.add('drop-after');
  });
  ul.addEventListener('drop', (e) => {
    if (from < 0) return;
    e.preventDefault();
    let to = target(e.clientY);
    if (to > from) to--;
    const f = from;
    from = -1;
    clear();
    if (to !== f) onMove(f, to);
  });
}

// ---------- 글과 자리의 약속 (3.3.0) ----------
//  1) 제목은 상자 안에 있는 것만 말한다. 제목 옆 글은 센 것과 세는 말을 같이 쓴다 (4개 남음)
//  2) › 가 붙은 단추는 더 넓은 화면을 연다. 단추 이름이 그 화면에 있는 것을 말한다
//  3) 설명은 그 숫자나 단추 바로 옆에만 둔다
//  4) 집중과 고양이는 같은 다섯 줄 (제목 · 그림 · 상태 · 단추 · 결과) 이라 가로로도 짝이 맞는다
const CHEV = '<i class="chev" aria-hidden="true"></i>';
const goBtn = (attrs, label, cls = '') => `<button class="btn ghost small go ${cls}" ${attrs}>${label}${CHEV}</button>`;
const sayTxt = (txt) => `<span class="say">${txt}</span>`;
const barHtml = (pct, cls = '') => `<span class="mbar ${cls}"><i style="width:${Math.max(0, Math.min(100, pct))}%"></i></span>`;
const goalAmount = (n) => t(D.goal && D.goal.unit === 'words' ? 'goal.presetW' : 'goal.presetC', { n: fmt(n) }); // 1,000자 · 300단어

// 시트 하나: 제목 줄(그 칸의 버튼 + 닫기) + 내용
function homeSec(id, title, acts, body) {
  return `<section class="sheet ${sheetPainted === id ? '' : 'opening'}" id="hs-${id}" role="dialog" aria-modal="true" aria-labelledby="hs-t-${id}" tabindex="-1">
    <div class="sheet-h"><h2 id="hs-t-${id}">${title}</h2><div class="hsec-acts">${acts}<button class="btn small" data-sheet-close>${t('modal.close')}</button></div></div>
    <div class="sheet-b">${body}</div>
  </section>`;
}
const tile = (id, title, right, body, cls = '') => `<section class="tile t-${id} ${cls}" aria-labelledby="th-${id}">
    <div class="t-h"><h2 id="th-${id}">${title}</h2>${right}</div>${body}
  </section>`;
// 다섯 줄짜리 타일 (집중 · 고양이)
const tileFive = (id, title, right, rows, cls = '') => tile(id, title, right, rows.map((r, i) => `<div class="r r${i + 1}">${r}</div>`).join(''), 'five ' + cls);

// 오늘의 목표: 숫자 → 막대 → 지난 이레. 목표를 껐으면 정하기 단추
function goalWeek() {
  const g = D.goal;
  const key = g.unit === 'words' ? 'w' : 'c';
  const rows = (D.daily || []).slice(-7).map((d, i, a) => ({ day: d.day, today: i === a.length - 1, n: i === a.length - 1 ? g.value : d[key] || 0, done: !!(g.week[i] && g.week[i].done) }));
  const max = Math.max(g.target, ...rows.map((r) => r.n), 1);
  return { rows: rows.map((r) => ({ ...r, pct: Math.round((r.n / max) * 100) })), at: (g.target / max) * 100, hits: rows.filter((r) => r.done).length };
}
const dayName = (r, style) => (r.today ? t('dash.today') : new Intl.DateTimeFormat(T.locale, { weekday: style }).format(new Date(r.day + 'T12:00')));
function goalTile() {
  const g = D.goal;
  if (!g) return tile('goal', t('home.goalTitle'), '', `<p class="t-sub">${t('home.reading')}</p>`);
  if (!g.on) return tile('goal', t('home.goalOffTitle'), '', `<p class="t-sub">${t('home.goalOffDesc', { coins: fmt(g.coins) })}</p><button class="btn" data-act="goalEdit">${t('home.goalSet')}</button>`, 'off');
  const st = D.game.streak.current;
  const W = g.unit === 'words' ? 'W' : 'C';
  const pct = Math.round(g.pct * 100);
  const w = goalWeek();
  const dots = w.rows.map((r) => `<i class="${r.done ? 'on' : ''} ${r.today ? 'today' : ''}">${r.today ? `<span class="wide">${t('dash.today')}</span><span class="thin">${esc(dayName({ day: r.day }, 'narrow'))}</span>` : esc(dayName(r, 'narrow'))}</i>`).join('');
  const last = D.all && D.all.c
    ? `<button class="week" data-sheet="goal" aria-haspopup="dialog" aria-label="${esc(t('week.open', { n: w.hits }))}"><span class="wk" aria-hidden="true">${dots}</span><span class="wk-n">${t('week.hits', { n: w.hits })}${CHEV}</span></button>`
    : `<p class="t-sub">${t('tile.goalFresh', { coins: fmt(g.coins) })}</p>`;
  return tile('goal', t('home.goalTitle'), st ? sayTxt(icon('fire', 14) + t('tile.streak', { n: fmt(st) })) : '', `
    <div class="tg-row"><p class="tg-v"><b>${fmt(g.value)}</b> <span>${t('home.goalSlash' + W, { target: fmt(g.target) })}</span></p><p class="tg-left ${g.done ? 'good' : ''}">${g.done ? t('tile.goalFull') : t('home.goalLeft' + W, { n: fmt(g.left) })}</p></div>
    <div class="mbar ${g.done ? 'good' : ''}" role="progressbar" aria-label="${esc(t('home.goalTitle'))}" aria-valuenow="${pct}" aria-valuemin="0" aria-valuemax="100"><i style="width:${pct}%"></i></div>
    ${last}`);
}
function goalSheet() {
  const g = D.goal;
  const w = goalWeek();
  const rows = w.rows.map((r) => `<li class="${r.done ? 'on' : ''} ${r.today ? 'today' : ''}"><span>${esc(dayName(r, 'short'))}</span><span class="gw-track">${barHtml(r.pct, r.done ? 'good' : '')}<em style="left:${w.at}%"></em></span><b>${fmt(r.n)}</b></li>`).join('');
  const streak = [g.current ? t('home.goalStreak', { d: g.current }) : '', g.best ? t('home.goalBest', { d: g.best }) : ''].filter(Boolean).join(', ');
  return homeSec('goal', t('week.title'), '', `
    <p class="sh-lead">${t('week.lead', { n: w.hits })}</p>
    <ul class="gw">${rows}</ul>
    <p class="t-sub gw-key"><em></em>${t('week.key', { n: goalAmount(g.target) })}</p>
    ${streak ? `<p class="t-sub">${streak}</p>` : ''}
    <section class="sh-box"><h3>${t('week.change')}${sayTxt(t('goal.unit.' + g.unit))}</h3>
      <div class="tf-seg">${GOAL_PRESETS[g.unit].slice(0, 4).map((n) => `<button data-goal-pick="${n}" aria-pressed="${n === g.target}" aria-label="${esc(goalAmount(n))}">${fmt(n)}</button>`).join('')}</div>
      ${goBtn('data-set-open="goal"', t('week.custom'))}</section>`);
}

// 집중 타이머: 길이를 고르고 시작 단추를 누른다. 시작하면 25:00 자리에서 그대로 시간이 준다
function focusTile() {
  const f = D.focus || { on: false, min: 25 };
  const tot = f.total || {};
  const min = f.min || 25;
  const rnd = (n) => (n ? sayTxt(t('tile.round', { n, of: f.rounds || 4 })) : ''); // 포모도로 몇 번째 판인지
  const reward = (m) => `<p>${t('tile.focusReward', { coins: fmt(m * 2) })}</p>`;
  const clock = (end) => `<p class="clock" data-left="${end}">${focusLeft(end)}</p>`;
  const run = (start, end, m) => `<div class="run"><span class="mbar"><i data-span="${start}|${end}" style="width:${spanPct(start, end)}%"></i></span><p>${t('tile.leftOf', { m })}</p></div>`;
  if (f.on) {
    const m = Math.round((f.end - f.start) / 60_000);
    return tileFive('focus', t('tile.focusOn'), rnd(f.round), [clock(f.end), run(f.start, f.end, m), `<button class="btn full" data-act="focusStop">${t('home.focusStop')}</button>`, reward(m)], 'on');
  }
  if (f.brk)
    return tileFive('focus', t('tile.breakOn'), rnd(f.brk.round), [
      clock(f.brk.end), run(f.brk.end - f.brk.min * 60_000, f.brk.end, f.brk.min),
      `<button class="btn full" data-act="focusStart">${t('home.focusAgain')}</button>`,
      `<button class="btn ghost small full" data-act="breakStop">${t('home.breakStop')}</button>`,
    ], 'on brk');
  const offer = tot.lastAt && Date.now() - tot.lastAt < BREAK_OFFER_MS;
  const seg = `<div class="tf-seg" role="group" aria-label="${esc(t('focus.setLen'))}">${(f.lengths || [15, 25, 50]).map((m) => `<button data-focus-min="${m}" aria-pressed="${m === min}" aria-label="${esc(t('home.focusMin', { m }))}">${t('tile.min', { m })}</button>`).join('')}</div>`;
  return tileFive('focus', t('tile.focus'), tot.today ? sayTxt(t('tile.focusToday', { m: fmt(tot.todayMin || 0) })) : '', [
    `<p class="clock">${min}:00</p>`, seg,
    `<button class="btn primary full" data-act="focusStart">${t('tile.focusGo')}</button>`,
    offer ? `<div class="row2">${(f.breaks || [5, 10]).map((m) => `<button class="btn small" data-act="breakStart" data-min="${m}">${t('home.breakBtn', { m })}</button>`).join('')}</div>` : reward(min),
  ]);
}

// 고양이: 그림은 하나뿐인 #hero 를 이 자리로 옮겨 온다 (paintView). 누르면 쓰다듬기
const mealCount = () => D.shop.food.reduce((n, x) => n + (x.group === 'meal' ? x.stock || 0 : 0), 0);
const catSlot = (cls = '') => {
  const label = esc(t('tile.petName', { name: D.settings.petName }));
  return `<button class="cat-slot ${cls}" id="cat-slot" data-act="poke" title="${esc(t('mood.' + D.mood))}" aria-label="${label}"></button>`;
};
const gaugeNow = () => (D.gauge ? D.gauge.food : 100);
function catTile() {
  const g = D.growth;
  const food = gaugeNow();
  const n = mealCount();
  const need = g ? g.levelCeil - g.levelFloor : 0;
  const xp = g && need > 0 ? Math.floor(((g.xp - g.levelFloor) / need) * 100) : 100;
  const stars = g && Number(g.stars) > 0 ? ` <span class="lv-stars">${icon('star', 11)}${Math.floor(g.stars)}</span>` : '';
  const row = (k, v, cls, warn) => `<dt>${k}</dt><dd>${barHtml(v, cls)}<b class="${warn ? 'warn' : ''}">${v}%</b></dd>`;
  return tileFive('cat', esc(D.settings.petName), goBtn('data-go="wardrobe"', t('seg.wardrobe')), [
    catSlot(),
    `<dl class="meters">${g ? row(`Lv.${g.level}${stars}`, xp, '') : ''}${row(t('gauge.food'), food, 'food', food < 25)}</dl>`,
    n ? `<button class="btn full ${food < 50 ? 'tint' : ''}" data-act="feed">${icon('ricebowl', 14)}${t('home.feed')}</button>` : `<button class="btn full" data-shop-go="meal">${t('tray.noMeals')}</button>`,
    `<p>${n ? t('tile.meals', { n: fmt(n) }) : t('tile.noMeals')}</p>`,
  ]);
}

// 할 일: 타일에서 바로 적고 바로 체크한다. 방금 체크한 일은 다른 탭으로 갈 때까지 그 자리에 남는다 (잘못 눌러도 되돌리게)
const todoKept = new Map(); // id → 체크할 때 있던 줄
function todoShown() {
  const T2 = D.todos || { open: [], done: [] };
  const rows = [...T2.open];
  const kept = T2.done.filter((x) => todoKept.has(x.id)).sort((a, b) => todoKept.get(a.id) - todoKept.get(b.id));
  for (const x of kept) rows.splice(Math.min(todoKept.get(x.id), rows.length), 0, x);
  return rows.slice(0, TODO_ROWS);
}
const todoForm = (T2) => {
  const full = T2.open.length + T2.done.length >= (T2.max || 100);
  return `<form class="todo-add" autocomplete="off"><input type="text" id="todo-new" maxlength="${T2.maxText || 200}" placeholder="${esc(t('todo.new'))}" ${full ? 'disabled' : ''} aria-label="${esc(t('todo.new'))}"><button class="btn" type="submit" ${full ? 'disabled' : ''}>${t('todo.add')}</button></form>`;
};
const todoCheck = (x, tag = 'label') => `<${tag} class="todo-check"><input type="checkbox" data-todo-toggle="${x.id}" ${x.done ? 'checked' : ''} aria-label="${esc(x.text)}"><span class="box">${x.done ? icon('check', 11) : ''}</span></${tag}>`;
function todoTile() {
  const T2 = D.todos || { open: [], done: [] };
  const n = T2.open.length;
  const rows = todoShown().map((x) => `<li class="todo ${x.done ? 'done' : ''}"><label class="todo-line">${todoCheck(x, 'span')}<span class="todo-t">${esc(x.text)}</span></label></li>`).join('');
  const go = n > TODO_ROWS ? t('todo.all') : n || T2.done.length ? t('todo.tidy') : '';
  // 시트가 열려 있으면 거기에 같은 입력칸이 있어서 여기 것은 빼 둔다
  return tile('todo', t('todo.title') + (n ? sayTxt(t('todo.left', { n: fmt(n) })) : ''), go ? goBtn('data-sheet="todo" aria-haspopup="dialog"', go) : '', `
    ${sheet === 'todo' ? '<div class="todo-add ph"></div>' : todoForm(T2)}
    ${rows ? `<ul class="todos">${rows}</ul>` : `<p class="t-sub">${T2.done.length ? t('todo.allDone', { n: fmt(T2.done.length) }) : t('todo.first')}</p>`}`);
}

// 퀘스트: 셋 모두. 안 끝낸 것 먼저
const questWait = () => {
  // 분 단위로 올림한 뒤 시·분으로 나눈다 ('1시간 60분' 이 안 나오게)
  const mins = Math.max(1, Math.ceil(Math.max(0, ((D.game.questInfo || {}).nextAt || 0) - Date.now()) / 6e4));
  return t('quest.wait', { t: mins < 60 ? t('quest.m', { m: mins }) : t('quest.hm', { h: Math.floor(mins / 60), m: mins % 60 }) });
};
function questTile() {
  const q = D.game.quests;
  const done = q.filter((x) => x.done).length;
  const qi = D.game.questInfo || {};
  const all = !!q.length && done === q.length;
  const fresh = qi.canRefresh && !qi.free; // 새 퀘스트를 받을 때가 됐다
  const row = (x) => `<li class="${x.done ? 'done' : ''}"><span class="tq-l">${t('ach.tier.' + x.tier)}</span><span class="tq-t">${esc(x.text)}</span><span class="tq-n">${x.done ? icon('check', 13) : `${fmt(x.value)}/${fmt(x.target)}`}</span>${x.done ? '' : barHtml((x.value / x.target) * 100, 'thin')}</li>`;
  return tile('quests', t('tray.quests') + (q.length ? sayTxt(all ? t('quest.allDone') : t('quest.count', { n: done, of: q.length })) : ''), q.length ? goBtn('data-sheet="quests" aria-haspopup="dialog"', t(all ? 'quest.reward' : 'quest.hints')) : '', `
    ${q.length ? `<ul class="tq">${[...q].sort((a, b) => a.done - b.done).map(row).join('')}</ul>` : `<p class="t-sub">${t('home.reading')}</p>`}
    ${fresh ? `<button class="btn full" data-act="questRefresh">${t('quest.get')}</button>` : all ? `<p class="t-sub">${questWait()}</p>` : ''}`);
}

// LP: 판 · 곡 · 진행 막대 · 단추가 한 줄 (LP 테이블을 산 사람만). 앨범 이름을 누르면 선반과 곡 목록이 열린다
function lpTile() {
  const L = D.lp;
  const now = L.now;
  const alb = (now && L.albums.find((a) => a.key === now.album)) || L.albums.find((a) => a.key === L.view) || L.albums[0] || null;
  const tr = now && alb ? alb.tracks[now.idx] : null;
  const st = alb ? alb.style : L.style;
  const playing = !!(now && now.playing);
  const label = esc(t(playing ? 'lp.pause' : 'lp.play'));
  // 아직 튼 적이 없으면 재생 단추가 첫 LP 의 첫 곡을 튼다. LP 가 하나도 없으면 시트를 연다
  const how = now ? 'data-lp-ctl="toggle"' : alb && alb.tracks.length ? `data-lp-album="${esc(alb.key)}"` : 'data-sheet="lp"';
  const step = (k) => `<button class="lp-ic" data-lp-ctl="${k}" title="${esc(t('lp.' + k))}" aria-label="${esc(t('lp.' + k))}" ${now ? '' : 'disabled'}>${lpIcon(k)}</button>`;
  const title = tr ? tr.title : alb ? t('lp.idle') : t('lp.emptyTitle');
  return `<section class="tile t-lp ${playing ? 'playing' : ''}" aria-label="${esc(t('lp.title'))}"><div class="tl-row">
      <div class="lp-disc ${playing ? 'spin' : ''}">${lpCanvas(st.hex, st.pat, alb ? alb.label : '#f2c14e')}</div>
      <div class="tl-t"><b title="${esc(title)}">${esc(title)}</b><button class="tl-alb" data-sheet="lp" aria-haspopup="dialog"><span>${esc(alb ? lpAlbumName(alb) : t('lp.add'))}</span>${CHEV}</button><span class="mbar thin"><i data-lp-pos></i></span></div>
      ${step('prev')}<button class="lp-ic main" ${how} title="${label}" aria-label="${label}">${lpIcon(playing ? 'pause' : 'play')}</button>${step('next')}</div></section>`;
}

// 노트 지도: 그래프가 타일 안에서 바로 움직인다 (끌기 · 확대 · 노트 열기). 볼트 전체 수는 전체를 여는 단추에 적는다
// 그림은 mountGraph 가 그린다 (여기 글은 그래프가 바뀔 때만 달라져서, 데이터가 와도 다시 그리지 않는다)
function mapTile() {
  const H = D.home;
  const G = H && H.graph;
  const has = !!(G && G.nodes.length);
  const mid = has && G.nodes.find((x) => x.path === G.center);
  const body = has
    ? `${mid ? `<p class="t-sub">${t('map.around', { name: `<b>${esc(mid.name)}</b>` })}</p>` : ''}
      <div class="mini-graph-wrap" data-graph="${graphKey(G)}"><svg class="mini-graph" role="group" aria-label="${esc(t('home.mapTitle'))}"></svg></div>
      <div class="row2"><button class="btn two" data-act="localGraph"><b>${t('home.localGraph')}</b><span>${t('map.local')}</span></button><button class="btn two" data-act="graph"><b>${t('home.graphView')}</b><span>${t('map.all', { n: fmt(H.notes) })}</span></button></div>`
    : `<p class="tm-none">${t(H ? 'home.mapNone' : 'home.reading')}</p>`;
  return tile('map', t('home.mapTitle'), '', body);
}

const TILES = { goal: goalTile, focus: focusTile, cat: catTile, todo: todoTile, quests: questTile, lp: lpTile, map: mapTile };
const SHEETS = { goal: goalSheet, todo: () => todoPanel(), quests: () => TABS.__questsBody(), lp: () => lpPanel() };
// 집중과 고양이가 붙어 있으면 한 줄에 짝으로 놓는다. 넓은 탭(두 칸)에서 짝이 없는 칸은 한 줄로 넓힌다
const HOME_WIDE = ['map', 'lp'];
function homeGrid() {
  const ids = homeLayout().filter((x) => x.on && (x.id !== 'lp' || (D.lp && D.lp.owned))).map((x) => x.id);
  const units = [];
  for (const id of ids) {
    const prev = units[units.length - 1];
    if (['focus', 'cat'].includes(id) && prev && prev.length === 1 && ['focus', 'cat'].includes(prev[0])) prev.push(id);
    else units.push([id]);
  }
  let open = -1; // 옆자리가 빈 칸
  const wide = units.map((u) => HOME_WIDE.includes(u[0]));
  units.forEach((u, i) => {
    if (HOME_WIDE.includes(u[0])) {
      if (open >= 0) wide[open] = true;
      open = -1;
    } else open = open >= 0 ? -1 : i;
  });
  if (open >= 0) wide[open] = true;
  return units.map((u, i) => `<div class="cell ${wide[i] ? 'wide' : ''} ${u.length > 1 ? 'pair' : ''}">${u.map((id) => TILES[id]()).join('')}</div>`).join('');
}

// 할 일 시트: 플러그인 안에만 있는 목록. 노트를 만들지 않는다 (core/todos.js)
let todoEditing = null; // 고치는 중인 할 일 id
function todoPanel() {
  const T2 = D.todos || { open: [], done: [] };
  // 2.0.1: 안 끝낸 할 일은 손잡이(⠿)를 끌어 순서를 바꾼다. 손잡이에서 ↑↓ 키로도
  const row = (x, i) =>
    todoEditing === x.id
      ? `<li class="todo editing"><input type="text" class="todo-edit" data-todo-edit="${x.id}" value="${esc(x.text)}" maxlength="${T2.maxText || 200}" aria-label="${esc(t('todo.editLbl'))}"></li>`
      : `<li class="todo ${x.done ? 'done' : ''}" ${x.done ? '' : `data-todo-row="${x.id}"`}>
        ${x.done ? '' : `<span class="todo-grip" tabindex="0" role="button" data-todo-grip="${x.id}" data-i="${i}" aria-label="${esc(t('todo.dragHint'))}" title="${esc(t('todo.dragHint'))}">⠿</span>`}
        ${todoCheck(x)}
        <span class="todo-t" data-todo-text="${x.id}" title="${esc(t('todo.editHint'))}">${esc(x.text)}</span>
        <span class="todo-acts"><button class="ic" data-todo-del="${x.id}" aria-label="${esc(t('todo.del'))}" title="${esc(t('todo.del'))}">×</button></span>
      </li>`;
  return homeSec('todo', t('todo.title'), '', `${todoForm(T2)}
    <section><div class="sh-sub"><h3>${t('todo.openN', { n: fmt(T2.open.length) })}</h3></div>
      ${T2.open.length ? `<ul class="todos" id="todo-open">${T2.open.map(row).join('')}</ul>` : `<p class="t-sub">${t('todo.none')}</p>`}</section>
    ${T2.done.length ? `<section><div class="sh-sub"><h3>${t('todo.doneN', { n: fmt(T2.done.length) })}</h3><button class="btn ghost small" data-act="todoClear">${t('todo.clearAll')}</button></div>
      <ul class="todos done-list">${T2.done.map(row).join('')}</ul></section>` : ''}
    <p class="t-sub">${t('todo.where')}</p>`);
}

// ---------- 노트 지도 (2.0.1, 2.9.0 옵시디언 그래프 뷰처럼): 움직이는 그래프 ----------
// 노드끼리 서로 밀어내고(전하), 링크는 용수철처럼 당기고, 모두 가운데로 살짝 끌린다(중력). 처음엔 흩어졌다가 자리를 잡으며
// 천천히 멈춘다(알파가 식는다). 노드를 끌면 다시 살아나고, 놓으면 제자리를 찾아간다. 마우스를 올리면 그 노드와 이웃만 밝게.
// 2.9.0: 옵시디언 그래프 뷰처럼 바꿨다.
//  - 상자 벽이 없다. 노드는 어디로든 가고, 화면이 그래프 전체에 저절로 맞춘다(맞춤). 직접 옮기거나 확대하면 맞춤을 멈추고, 빈 곳을 두 번 누르면 다시 맞춘다
//  - 그림을 늘려 그리지 않는다. 칸 너비 그대로(픽셀 1:1) 그려서 넓은 탭에서도 좁은 사이드바에서도 글자 · 노드 크기가 같다
//  - 이름은 노드 아래에, 확대해도 같은 크기. 작게 보일 때는 흐려지고(옵시디언의 글자 흐려짐) 가운데 노드 · 마우스를 올린 노드와 이웃은 늘 보인다
//  - 휠: 지도를 한 번 누른 뒤에는 그냥 휠로 확대(지도 밖으로 나가면 다시 홈 스크롤). 누르기 전에는 Ctrl(⌘)+휠
//  - Ctrl(⌘)+클릭은 새 탭에서 연다
// 홈을 다시 그려도(데이터가 와도) 같은 노드는 그 자리 · 속도 그대로 이어서 움직인다 (graphSim 에 남겨 둔다)
const GRAPH_H_MIN = 220;
const GRAPH_H_MAX = 340;
const GRAPH_PAD = 22; // 맞춤 때 가장자리 여백 (이름 자리 포함)
const SVGNS = 'http://www.w3.org/2000/svg';
const graphSim = { key: '', center: '', nodes: [], links: [], nbr: [], byPath: new Map(), alpha: 0, alphaTarget: 0, svg: null, zoom: null, raf: 0, timer: 0, w: 300, h: GRAPH_H_MIN, view: { x: 150, y: 110, k: 1 }, auto: true, engaged: false, hover: -1, drag: null, pan: null, ro: null };
window.VP_GRAPH = graphSim; // 확인용 (테스트 · 실제 앱 점검에서 시뮬레이션 상태를 본다)
const reduceMotion = () => !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
// 문자열마다 정해진 0~1 값 (새 노드가 처음 나타나는 자리. 같은 노트면 늘 같은 자리에서 나온다)
function hashUnit(s, salt) {
  let h = 2166136261 ^ salt;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return ((h >>> 0) % 10007) / 10007;
}
const graphKey = (G) => (G && G.nodes.length ? `${G.nodes.length}.${G.edges.length}.${Math.floor(hashUnit(G.nodes.map((n) => n.path).join('\n'), 7) * 1e9)}` : '');
const shortName = (s) => (s.length > 18 ? s.slice(0, 17) + '…' : s);
// 칸 너비에 맞춘 지도 높이 (넓으면 조금 더 높게)
const graphHeight = (w) => Math.round(Math.max(GRAPH_H_MIN, Math.min(GRAPH_H_MAX, w * 0.6)));

// 홈을 그린 뒤 그래프를 붙인다 (paintView → bindView)
function mountGraph(root) {
  const S = graphSim;
  const wrap = $('.mini-graph-wrap', root);
  const G = D.home && D.home.graph;
  if (S.ro) S.ro.disconnect();
  if (!wrap || !G || !G.nodes.length) {
    stopGraph();
    S.svg = null;
    return;
  }
  const key = wrap.dataset.graph;
  const fresh = key !== S.key;
  // 가운데 노트가 바뀌면 다시 맞춤부터 (옮겨 둔 화면은 그 노트에만 맞던 것)
  if (G.center !== S.center) S.auto = true;
  const prev = S.byPath;
  const nodes = G.nodes.map((nd, i) => {
    const old = prev.get(nd.path);
    // 옵시디언처럼 이어진 노트가 많을수록 크게 (제곱근으로 늘어 허브만 너무 커지지 않게)
    const r = nd.hop === 0 ? 7 : Math.min(9, 3.5 + Math.sqrt(nd.deg) * 1.3);
    const lw = [...shortName(nd.name)].reduce((w, c) => w + (c > '\u2e7f' ? 11 : 6.5), 0); // 이름 너비 어림 (11px 글자)
    return { i, path: nd.path, name: nd.name, lw, hop: nd.hop, deg: nd.deg, r, x: old ? old.x : NaN, y: old ? old.y : NaN, vx: old ? old.vx : 0, vy: old ? old.vy : 0, fx: null, fy: null };
  });
  const seen = new Set();
  const links = [];
  for (const [a, b] of G.edges) {
    const k = a < b ? a + '-' + b : b + '-' + a;
    if (a === b || seen.has(k) || !nodes[a] || !nodes[b]) continue;
    seen.add(k);
    links.push({ s: nodes[a], t: nodes[b] });
  }
  const nbr = nodes.map(() => new Set());
  for (const l of links) {
    nbr[l.s.i].add(l.t.i);
    nbr[l.t.i].add(l.s.i);
  }
  // 새 노드는 자리를 이미 가진 이웃 곁에서 (없으면 가운데 둘레에서) 나온다. 그래프 좌표의 가운데는 (0, 0)
  const placed = (n) => !isNaN(n.x);
  for (let pass = 0; pass < 3; pass++)
    for (const n of nodes) {
      if (placed(n)) continue;
      const base = [...nbr[n.i]].map((j) => nodes[j]).find(placed);
      if (!base && pass < 2 && n.hop > 0) continue;
      const a = hashUnit(n.path, 1) * Math.PI * 2;
      const d = n.hop === 0 && !base ? 0 : 20 + hashUnit(n.path, 2) * 30;
      n.x = (base ? base.x : 0) + Math.cos(a) * d;
      n.y = (base ? base.y : 0) + Math.sin(a) * d;
    }
  Object.assign(S, { key, center: G.center, nodes, links, nbr, byPath: new Map(nodes.map((n) => [n.path, n])), hover: -1, drag: null, pan: null, engaged: false });
  if (fresh) S.alpha = prev.size ? 0.6 : 1;
  const svg = wrap.querySelector('svg');
  sizeGraph(svg, wrap.clientWidth);
  buildGraph(svg);
  // 칸 너비가 바뀌면(사이드바를 넓히거나 좁히면) 지도도 따라간다
  if (typeof ResizeObserver === 'function') {
    S.ro = new ResizeObserver(() => {
      if (!svg.isConnected || !wrap.clientWidth || Math.abs(wrap.clientWidth - S.w) < 1) return;
      sizeGraph(svg, wrap.clientWidth);
      if (S.auto) fitView(true);
      applyView();
    });
    S.ro.observe(wrap);
  }
  if (reduceMotion()) {
    for (let i = 0; i < 300 && S.alpha > 0.004; i++) graphTick();
    if (S.auto) fitView(true);
    renderGraph();
    return;
  }
  if (S.auto && fresh && !prev.size) {
    // 처음 열 때는 자리를 어느 정도 잡은 뒤의 모습에 맞춰 놓고 시작한다 (한쪽에서 확 커지며 튀지 않게)
    const save = nodes.map((n) => [n.x, n.y, n.vx, n.vy]);
    const a0 = S.alpha;
    for (let i = 0; i < 120; i++) graphTick();
    fitView(true);
    nodes.forEach((n, i) => ([n.x, n.y, n.vx, n.vy] = save[i]));
    S.alpha = a0;
  }
  renderGraph();
  startGraph();
}

// 그림 크기 = 칸 크기 (픽셀 1:1)
function sizeGraph(svg, width) {
  const S = graphSim;
  const w = Math.max(160, Math.round(width || 300));
  const h = graphHeight(w);
  // 크기가 바뀌어도 보고 있던 가운데는 그대로
  S.view.x += (w - S.w) / 2;
  S.view.y += (h - S.h) / 2;
  S.w = w;
  S.h = h;
  svg.setAttribute('viewBox', `0 0 ${w} ${h}`);
  svg.setAttribute('width', w);
  svg.setAttribute('height', h);
}

// 노드 전체가 보이게 맞출 화면 (이름 자리까지). now 면 바로, 아니면 조금씩 다가간다. 다 왔으면 true
function fitView(now) {
  const S = graphSim;
  if (!S.nodes.length) return true;
  let x0, y0, x1, y1;
  let k = 1;
  // 이름은 확대해도 화면에서 같은 크기라, 배율을 구한 뒤 이름 너비를 넣어 몇 번 다시 맞춘다 (가장자리 이름이 잘리지 않게).
  // 노트가 많으면 이름이 흐려지므로 늘 보이는 가운데 이름만 넣는다
  const names = S.nodes.length <= 12;
  for (let pass = 0; pass < 4; pass++) {
    x0 = y0 = Infinity;
    x1 = y1 = -Infinity;
    for (const n of S.nodes) {
      const half = names || n.hop === 0 ? Math.max(n.r, (n.lw - 28) / 2 / k) : n.r; // 28: 이름은 여백(GRAPH_PAD) 안으로 조금 들어가도 된다
      x0 = Math.min(x0, n.x - half);
      x1 = Math.max(x1, n.x + half);
      y0 = Math.min(y0, n.y - n.r);
      y1 = Math.max(y1, n.y + n.r + 12 / k);
    }
    k = Math.max(0.3, Math.min(1.6, (S.w - GRAPH_PAD * 2) / Math.max(1, x1 - x0), (S.h - GRAPH_PAD * 2) / Math.max(1, y1 - y0)));
  }
  const tx = S.w / 2 - ((x0 + x1) / 2) * k;
  const ty = S.h / 2 - ((y0 + y1) / 2) * k;
  const v = S.view;
  if (now) {
    S.view = { x: tx, y: ty, k };
    return true;
  }
  const e = 0.12;
  v.x += (tx - v.x) * e;
  v.y += (ty - v.y) * e;
  v.k += (k - v.k) * e;
  return Math.abs(tx - v.x) < 0.5 && Math.abs(ty - v.y) < 0.5 && Math.abs(k - v.k) < 0.003;
}

function buildGraph(svg) {
  const S = graphSim;
  const mk = (tag, cls) => {
    const el = document.createElementNS(SVGNS, tag);
    if (cls) el.setAttribute('class', cls);
    return el;
  };
  S.svg = svg;
  svg.innerHTML = '';
  const zoom = mk('g', 'g-zoom');
  const ge = mk('g', 'ge');
  const gn = mk('g', 'gns');
  zoom.append(ge, gn);
  svg.append(zoom);
  S.zoom = zoom;
  for (const l of S.links) {
    l.el = mk('line');
    ge.append(l.el);
  }
  for (const n of S.nodes) {
    const g = mk('g', `gn h${Math.min(2, n.hop)}`);
    // 키보드로는 가운데와 바로 이웃만 차례로 (두 걸음 노드까지 다 넣으면 탭을 수십 번 눌러야 지나간다)
    g.setAttribute('tabindex', n.hop <= 1 ? '0' : '-1');
    g.setAttribute('role', 'button');
    g.setAttribute('aria-label', n.name);
    const title = mk('title');
    title.textContent = n.name;
    const c = mk('circle');
    c.setAttribute('r', n.r);
    const tx = mk('text');
    tx.textContent = shortName(n.name);
    g.append(title, c, tx);
    n.base = n.hop === 0; // 늘 이름을 보이는 노드
    n.el = g;
    n.c = c;
    n.tx = tx;
    gn.append(g);
    g.addEventListener('pointerdown', (e) => {
      if (e.button !== 0) return;
      e.stopPropagation();
      svg.setPointerCapture(e.pointerId);
      S.engaged = true;
      S.drag = { n, x: e.clientX, y: e.clientY, moved: false, tab: e.ctrlKey || e.metaKey };
      n.fx = n.x;
      n.fy = n.y;
      S.alphaTarget = 0.3;
      wakeGraph(0.3);
    });
    g.addEventListener('pointerenter', () => !S.drag && !S.pan && setHover(n.i));
    g.addEventListener('pointerleave', () => !S.drag && setHover(-1));
    g.addEventListener('focus', () => setHover(n.i));
    g.addEventListener('blur', () => setHover(-1));
    g.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        openGraphNote(n, e.ctrlKey || e.metaKey);
      }
    });
  }
  setHover(-1);
  applyView();
  // 화면 좌표 → 그래프 좌표 (확대 · 이동을 거슬러)
  const toGraph = (e) => {
    const p = svg.createSVGPoint();
    p.x = e.clientX;
    p.y = e.clientY;
    return p.matrixTransform(zoom.getScreenCTM().inverse());
  };
  const toView = (e) => {
    const p = svg.createSVGPoint();
    p.x = e.clientX;
    p.y = e.clientY;
    return p.matrixTransform(svg.getScreenCTM().inverse());
  };
  svg.addEventListener('pointerdown', (e) => {
    if (e.button !== 0 || S.drag) return;
    svg.setPointerCapture(e.pointerId);
    S.engaged = true;
    const q = toView(e);
    S.pan = { qx: q.x, qy: q.y, x: S.view.x, y: S.view.y, moved: false };
    svg.classList.add('panning');
  });
  svg.addEventListener('pointermove', (e) => {
    if (S.drag) {
      const d = S.drag;
      if (!d.moved && Math.hypot(e.clientX - d.x, e.clientY - d.y) > 4) d.moved = true;
      if (!d.moved) return;
      const p = toGraph(e);
      d.n.fx = p.x;
      d.n.fy = p.y;
      wakeGraph(0.3);
    } else if (S.pan) {
      const q = toView(e);
      if (!S.pan.moved && Math.hypot(q.x - S.pan.qx, q.y - S.pan.qy) > 3) {
        S.pan.moved = true;
        S.auto = false; // 직접 옮겼으면 맞춤은 그만
      }
      if (!S.pan.moved) return;
      S.view.x = S.pan.x + (q.x - S.pan.qx);
      S.view.y = S.pan.y + (q.y - S.pan.qy);
      applyView();
    }
  });
  const end = () => {
    const d = S.drag;
    S.drag = null;
    S.pan = null;
    svg.classList.remove('panning');
    // 끄는 동안 미뤄 둔 다시 그리기가 있으면 지금 (refreshView)
    if (viewStale) setTimeout(() => viewStale && !typingIn() && D && refreshView(), 0);
    if (!d) return;
    d.n.fx = null;
    d.n.fy = null;
    S.alphaTarget = 0;
    wakeGraph(0.15);
    if (!d.moved) openGraphNote(d.n, d.tab);
    else setHover(-1);
  };
  svg.addEventListener('pointerup', end);
  svg.addEventListener('pointercancel', end);
  // 지도 밖으로 나가면 휠은 다시 홈을 스크롤한다
  svg.addEventListener('pointerleave', () => {
    if (!S.drag && !S.pan) S.engaged = false;
  });
  svg.addEventListener('dblclick', (e) => {
    if (e.target.closest && e.target.closest('.gn')) return;
    S.auto = true;
    if (reduceMotion()) {
      fitView(true);
      applyView();
    } else startGraph();
  });
  // 휠로 확대. 지도를 누르기 전에는 Ctrl(⌘)+휠 · 트랙패드 오므리기만 (그냥 휠은 홈을 스크롤한다)
  svg.addEventListener('wheel', (e) => {
    if (!e.ctrlKey && !e.metaKey && !S.engaged) return;
    e.preventDefault();
    S.auto = false;
    const q = toView(e);
    const k = Math.max(0.3, Math.min(4, S.view.k * Math.exp(-e.deltaY * 0.002)));
    const gx = (q.x - S.view.x) / S.view.k;
    const gy = (q.y - S.view.y) / S.view.k;
    S.view = { k, x: q.x - gx * k, y: q.y - gy * k };
    applyView();
  }, { passive: false });
}

// 화면 이동 · 확대를 그림에 넣는다. 이름 글자는 확대해도 같은 크기(--k), 작게 보이면 흐려진다(--ta)
function applyView() {
  const S = graphSim;
  const v = S.view;
  if (!S.zoom || !S.svg) return;
  S.zoom.setAttribute('transform', `translate(${v.x.toFixed(1)} ${v.y.toFixed(1)}) scale(${v.k.toFixed(3)})`);
  const ta = S.nodes.length <= 12 ? 1 : Math.max(0, Math.min(1, (v.k - 0.6) / 0.3));
  S.svg.style.setProperty('--k', v.k.toFixed(3));
  S.svg.style.setProperty('--ta', ta.toFixed(2));
  // 글자 자리도 확대에 맞춰 (노드 바로 아래, 화면에서 늘 같은 간격)
  for (const n of S.nodes) if (n.tx) n.tx.setAttribute('y', (n.y + n.r + 11 / v.k).toFixed(1));
}

async function openGraphNote(n, newTab = false) {
  const ok = await pet.openNote(n.path, newTab);
  if (!ok) toast(t('home.noteGone'), 'bang');
}

// 마우스를 올린 노드와 그 이웃만 밝게, 나머지는 흐리게. 이름은 늘 보이는 노드 + 밝은 노드
function setHover(i) {
  const S = graphSim;
  S.hover = i;
  const on = i >= 0 ? new Set([i, ...S.nbr[i]]) : null;
  for (const n of S.nodes) {
    if (!n.el) continue;
    n.el.classList.toggle('hl', !!on && on.has(n.i));
    n.el.classList.toggle('dim', !!on && !on.has(n.i));
    n.el.classList.toggle('lbl', n.base || (!!on && on.has(n.i)));
    n.el.classList.toggle('me', n.i === i);
  }
  for (const l of S.links) {
    if (!l.el) continue;
    const hot = !!on && (l.s.i === i || l.t.i === i);
    l.el.classList.toggle('hl', hot);
    l.el.classList.toggle('dim', !!on && !hot);
  }
}

// 한 걸음 (d3-force 와 같은 방식: 전하 · 링크 · 중력, 속도 감쇠 0.4). 벽은 없다
function graphTick() {
  const S = graphSim;
  const N = S.nodes;
  const n = N.length;
  S.alpha += (S.alphaTarget - S.alpha) * 0.0228;
  const a = S.alpha;
  const charge = n > 16 ? -110 : n > 8 ? -150 : -190;
  for (let i = 0; i < n; i++)
    for (let j = i + 1; j < n; j++) {
      const A = N[i];
      const B = N[j];
      let dx = B.x - A.x;
      let dy = B.y - A.y;
      let d2 = dx * dx + dy * dy;
      if (d2 < 0.01) {
        dx = (hashUnit(A.path, 3) - 0.5) * 0.1;
        dy = (hashUnit(B.path, 3) - 0.5) * 0.1;
        d2 = dx * dx + dy * dy + 0.01;
      }
      // 겹치면 바로 떼어 놓는다 (d3 forceCollide 처럼. 이름이 포개져 못 읽는 일이 없게)
      const minD = A.r + B.r + 6;
      if (d2 < minD * minD) {
        const d = Math.sqrt(d2);
        const push = ((minD - d) / d) * 0.25;
        A.vx -= dx * push;
        A.vy -= dy * push;
        B.vx += dx * push;
        B.vy += dy * push;
      }
      if (d2 > 90000) continue; // 아주 먼 노드끼리는 안 민다 (d3 distanceMax 처럼, 떨어진 무리가 끝없이 멀어지지 않게)
      d2 = Math.max(d2, 25);
      const w = (charge * a) / d2;
      A.vx += dx * w;
      A.vy += dy * w;
      B.vx -= dx * w;
      B.vy -= dy * w;
    }
  const dist = n > 16 ? 42 : n > 8 ? 52 : 62;
  for (const l of S.links) {
    const cs = S.nbr[l.s.i].size || 1;
    const ct = S.nbr[l.t.i].size || 1;
    const bias = cs / (cs + ct);
    let x = l.t.x + l.t.vx - l.s.x - l.s.vx;
    let y = l.t.y + l.t.vy - l.s.y - l.s.vy;
    const len = Math.hypot(x, y) || 0.01;
    const k = ((len - dist) / len) * a * (1 / Math.min(cs, ct));
    x *= k;
    y *= k;
    l.t.vx -= x * bias;
    l.t.vy -= y * bias;
    l.s.vx += x * (1 - bias);
    l.s.vy += y * (1 - bias);
  }
  // 가운데(0, 0)로 끌림. 넓은 칸이면 옆으로, 좁은 칸이면 위아래로 조금 더 퍼지게
  const wide = Math.sqrt(S.w / Math.max(1, S.h));
  for (const p of N) {
    const g = S.nbr[p.i].size ? 1 : 2.4; // 외톨이 노트는 더 세게 끌어, 멀리 떨어져 지도 전체가 작아지는 일이 없게
    p.vx += -p.x * (0.05 / wide) * a * g;
    p.vy += -p.y * (0.05 * wide) * a * g;
    if (p.fx != null) {
      p.x = p.fx;
      p.y = p.fy;
      p.vx = 0;
      p.vy = 0;
      continue;
    }
    p.vx *= 0.6;
    p.vy *= 0.6;
    p.x += p.vx;
    p.y += p.vy;
  }
}

function renderGraph() {
  const S = graphSim;
  for (const l of S.links) {
    if (!l.el) continue;
    l.el.setAttribute('x1', l.s.x.toFixed(1));
    l.el.setAttribute('y1', l.s.y.toFixed(1));
    l.el.setAttribute('x2', l.t.x.toFixed(1));
    l.el.setAttribute('y2', l.t.y.toFixed(1));
  }
  for (const n of S.nodes) {
    if (!n.c) continue;
    n.c.setAttribute('cx', n.x.toFixed(1));
    n.c.setAttribute('cy', n.y.toFixed(1));
    n.tx.setAttribute('x', n.x.toFixed(1));
  }
  applyView();
}

function stopGraph() {
  cancelAnimationFrame(graphSim.raf);
  clearTimeout(graphSim.timer);
  graphSim.raf = 0;
  graphSim.timer = 0;
}

function startGraph() {
  const S = graphSim;
  if (S.raf || S.timer) return;
  const step = () => {
    S.raf = 0;
    S.timer = 0;
    if (!S.svg || !S.svg.isConnected) return;
    // 화면에 안 보이면(뒤에 깔린 탭 · 접은 사이드바) 쉬다가 다시 본다
    if (offscreen()) {
      S.timer = setTimeout(step, 500);
      return;
    }
    const live = S.alpha > 0.004 || S.alphaTarget > 0;
    if (live) graphTick();
    // 맞춤 중이면 화면이 그래프를 따라간다 (노드를 끄는 동안에는 화면이 움직이지 않게 멈춘다)
    const settled = !S.auto || S.drag ? true : fitView(false);
    renderGraph();
    if (live || !settled) S.raf = requestAnimationFrame(step);
  };
  S.raf = requestAnimationFrame(step);
}

function wakeGraph(a) {
  graphSim.alpha = Math.max(graphSim.alpha, a);
  startGraph();
}
// 하루 목표 고르기 (홈의 '바꾸기' · '목표 정하기'). 단위 · 미리 정한 양 · 직접 입력 · 끄기
const GOAL_PRESETS = { words: [100, 300, 500, 1000, 1667], chars: [300, 1000, 2000, 5000] };
const GOAL_MAX = { words: 20000, chars: 100000 };
function goalChips(unit, target) {
  return GOAL_PRESETS[unit]
    .map((n) => `<button class="chip ${n === target ? 'on' : ''}" data-goal-n="${n}">${t(unit === 'words' ? 'goal.presetW' : 'goal.presetC', { n: fmt(n) })}${n === 1667 ? `<small>${t('goal.nano')}</small>` : ''}</button>`)
    .join('');
}
function openGoalPicker() {
  const g = D.goal || { unit: 'words', target: 300, on: true };
  let unit = g.unit;
  let target = g.target;
  const el = openModal(
    `<div class="modal-top"><h2>${t('goal.pickTitle')}</h2><button class="btn ghost small" data-close>${t('modal.close')}</button></div>
    <p class="muted" style="margin-top:-4px">${t('goal.pickSub')}</p>
    <div class="goal-pick">
      <div class="seg">${['words', 'chars'].map((u) => `<button class="chip ${u === unit ? 'on' : ''}" data-goal-unit="${u}">${t('goal.unit.' + u)}</button>`).join('')}</div>
      <div class="chips" id="goal-chips">${goalChips(unit, target)}</div>
      <div class="field"><div class="lbl">${t('goal.pickCustom')}</div><input type="number" id="goal-n" min="10" max="${GOAL_MAX[unit]}" value="${target}"></div>
    </div>
    <div class="nav"><button class="btn ghost" data-goal-off>${t('goal.pickOff')}</button><button class="btn primary" data-goal-save>${t('goal.pickSave')}</button></div>`,
    'goal-modal',
  );
  const paint = () => {
    $('#goal-chips', el).innerHTML = goalChips(unit, target);
    $$('[data-goal-unit]', el).forEach((b) => b.classList.toggle('on', b.dataset.goalUnit === unit));
    $('#goal-n', el).value = target;
    $('#goal-n', el).max = GOAL_MAX[unit];
    bindChips();
  };
  const bindChips = () =>
    $$('[data-goal-n]', el).forEach((b) =>
      b.addEventListener('click', () => {
        target = Number(b.dataset.goalN);
        paint();
      }),
    );
  bindChips();
  $$('[data-goal-unit]', el).forEach((b) =>
    b.addEventListener('click', () => {
      if (b.dataset.goalUnit === unit) return;
      unit = b.dataset.goalUnit;
      target = GOAL_PRESETS[unit][1];
      paint();
    }),
  );
  $('#goal-n', el).addEventListener('input', (e) => {
    const n = Math.round(Number(e.target.value));
    if (n > 0) target = Math.min(GOAL_MAX[unit], n);
    $$('[data-goal-n]', el).forEach((b) => b.classList.toggle('on', Number(b.dataset.goalN) === target));
  });
  $('[data-goal-save]', el).addEventListener('click', async () => {
    closeModal();
    await apply(await pet.set({ goal: { on: true, unit, target } }));
    renderView();
    toast(t('toast.saved'), 'check');
  });
  $('[data-goal-off]', el).addEventListener('click', async () => {
    closeModal();
    await apply(await pet.set({ goal: { on: false, unit, target } }));
    renderView();
    toast(t('toast.saved'));
  });
}

// 업적 탭 거르기 (all · todo · done)
let achFilter = 'todo'; // 업적 탭은 아직 못 한 것부터 보여 준다

// 밥과 장난감에서 지금 보는 칩. 코스튬과 별 상점은 꾸미기 탭에 있다 (3.3.0)
const FEED_PAGES = ['meal', 'snack', 'toy', 'lp'];
let shopPage = 'meal';
// 코스튬 칸 (main/shop.js 의 COSTUME_TABS 와 같은 순서). 옷장 인벤토리 탭·상점 코스튬 분류가 쓴다
const COSTUME_TABS = ['set', 'head', 'face', 'neck', 'back', 'hand', 'effect'];
// 꾸미기의 칩. 옷을 입는 자리 일곱에 크리스마스 · 별 상점 · 털색 · 귀와 꼬리 · 저장한 코디
const DRESS_TABS = ['all', ...COSTUME_TABS, 'xmas', 'star', 'fur', 'shape', 'saves'];
const OWN_STEP = 6; // 처음에 보여 줄 가진 옷
const NEW_STEP = 12; // 처음에 보여 줄 새 옷
let dressTab = 'all';
let ownShown = OWN_STEP;
let newShown = NEW_STEP;
let tryKey = null; // 사기 전에 입어 보는 옷
// 그리는 순서 (core/shop.js 의 COSTUME_SLOTS)
const WEAR_ORDER = ['effect', 'back', 'neck', 'face', 'set', 'head', 'hand'];
const wearList = (o) => WEAR_ORDER.map((s) => o[s]).filter((k) => k && k !== 'none').join(',') || 'none';
const shopName = (x) => (x.kind === 'fur' ? t('fur.' + x.fur) : t('item.' + x.key));
// 입어 보는 옷: 별 코스튬 · 별 털색은 star 목록에만 있다
function tryItem() {
  const it = tryKey && [...D.shop.acc, ...(D.shop.star || [])].find((x) => x.key === tryKey);
  if (!it || it.owned) tryKey = null;
  return tryKey ? it : null;
}
function openDress(k) {
  dressTab = k;
  ownShown = OWN_STEP;
  newShown = NEW_STEP;
  setTab('wardrobe');
}
// 새로 열린 것: 화면에 보이고 잠깐 뒤 본 걸로 친다. 이 화면을 떠날 때까지는 NEW 를 그대로 둔다 (보는 동안 사라지지 않게)
const freshHold = new Set();
const freshKeys = () => new Set([...newUnlocks().map((x) => x.key), ...freshHold]);
function markFresh(shown) {
  const now = new Set(newUnlocks().map((x) => x.key));
  const keys = shown.filter((x) => now.has(x.key) && !freshHold.has(x.key)).map((x) => x.key);
  if (!keys.length) return;
  keys.forEach((k) => freshHold.add(k));
  setTimeout(() => markUnlocksSeen(keys), 1500);
}
// 지갑: 가진 코인과, 코인을 버는 법 (i)
const coinRule = () => {
  const w = D.shop.wallet;
  return t('shop.rate', { a: fmt(w.rate.first), cap: fmt(w.rate.cap), b: fmt(w.rate.after), w: fmt(w.welcome) });
};
const walletHtml = () => `<span class="wallet-now ico-row" title="${esc(t('shop.balanceNow'))}">${coins(D.shop.wallet.balance, 13)}<span class="info" tabindex="0" data-tip="${esc(coinRule())}">i</span></span>`;
// 앞 화면으로 돌아가는 단추
const backBtn = (go, name) => `<button class="btn ghost small back" data-go="${go}"><i class="chev" aria-hidden="true"></i>${esc(t('nav.back', { name }))}</button>`;

// 접힌 줄 (기록의 자세한 숫자 · 설정). 닫힌 줄에 지금 값을 한 줄로 적는다. 묶음마다 하나만 펼친다
const accOpen = { set: null, rec: null };
const accRow = (group, id, title, sum, body) => {
  const on = accOpen[group] === id;
  return `<section class="acc-i ${on ? 'open' : ''}" id="acc-${group}-${id}"><h2><button class="acc-b" data-fold-row="${group}:${id}" aria-expanded="${on}"><span class="acc-t"><b>${title}</b><span class="t-sub">${sum}</span></span>${CHEV}</button></h2>${on ? `<div class="acc-p">${body}</div>` : ''}</section>`;
};
const setFold = new Set(); // 설정 안에서 [고르기] 로 펼친 것 (motions · folders)
// 설정의 한 묶음을 펼친 채로 연다
function openSetting(id, fold) {
  accOpen.set = id;
  if (fold) setFold.add(fold);
  setTab('settings');
  const el = (fold && document.getElementById('set-' + (fold === 'folders' ? 'projects' : fold))) || document.getElementById('acc-set-' + id);
  if (el) el.scrollIntoView({ block: 'start' });
}
let achTab = 'soon'; // 기록의 업적: 곧 받을 것(soon) · 받은 것(got)

// 보물 공방 탭 안의 페이지: 공방(코스튬 만들기) · 보물 상자(주운 보물 도감)
let wsPage = 'workshop';
let exPick = null; // 보물 교환소에서 고른 보물
// 공방 코스튬의 이야기: "재료: 병뚜껑 2 · 아무 보물 4 · 10월 9일 제작" (예전 기록은 쓴 재료가 없어서 조합표로)
function wsStory(r) {
  const used = r.used || Object.fromEntries(r.need.map((m) => [m.key, m.n]));
  const parts = Object.entries(used).slice(0, 4).map(([k, n]) => `${t('treasure.' + k)} ${n}`);
  if (!r.used && r.any) parts.push(`${t('workshop.any')} ${r.any}`);
  if (r.used && Object.keys(used).length > 4) parts.push('…');
  const date = new Date(r.madeAt).toLocaleDateString(locale(), { month: 'short', day: 'numeric' });
  return t('workshop.story', { mats: parts.join(' · '), date });
}
// 설정의 '경험치에 넣을 프로젝트' 목록을 처음에 몇 줄만 보여 줄지
const PROJECTS_SHOWN = 6;
let projectsOpen = false;
const subOpen = new Set(); // 하위 폴더를 펼쳐 둔 맨 윗단 폴더 (1.6.0)

// ---------- LP 플레이어 (2.10.0) ----------
// 재생은 호스트가 들고 있다. 여기는 명령을 보내고 D.lp 를 그린다 (홈의 한 칸 'lp' + 파일 추가 창 + LP 꾸미기·설정 창)
// 구성: 한 줄 바(판 · 곡 · 버튼 · 반복 · 진행선) / 끌어서 순서를 바꾸는 LP 선반 / 박스 없는 수록곡 목록(점선 리더 · 끌어서 순서 변경)
const LP_ICONS = {
  play: '<path d="M7 4v16l13-8z"/>',
  pause: '<path d="M6 4h4v16H6zM14 4h4v16h-4z"/>',
  prev: '<path d="M6 5h2v14H6zM20 5v14L9 12z"/>',
  next: '<path d="M16 5h2v14h-2zM4 5v14l11-7z"/>',
};
const lpIcon = (k) => `<svg class="lp-i" viewBox="0 0 24 24" aria-hidden="true">${LP_ICONS[k]}</svg>`;
const LP_REP_SVG = '<svg class="lp-s" viewBox="0 0 24 24" aria-hidden="true"><path d="M17 2l4 4-4 4M3 11V9a3 3 0 013-3h15M7 22l-4-4 4-4M21 13v2a3 3 0 01-3 3H3"/></svg>';
const LP_PLUS = '<svg class="lp-plus" viewBox="0 0 12 12" fill="currentColor" aria-hidden="true"><path d="M5 1.5h2v3.5h3.5v2H7v3.5H5V7H1.5V5H5z"/></svg>';
const LP_BASE_COLOR = { key: 'lpc_black', hex: '#1c1c22' };
const LP_BASE_PATTERN = { key: 'lpp_plain', pat: 'plain' };
const LP_REPEATS = ['off', 'all', 'one'];
const lpAlbumName = (a) => (a.name === '' ? t('lp.singles') : a.name);
const lpTime = (s) => {
  const x = Math.max(0, Math.floor(s || 0));
  return `${Math.floor(x / 60)}:${String(x % 60).padStart(2, '0')}`;
};
const lpDur = (s) => (s > 0 ? lpTime(s) : '--:--');
// 앨범 총 길이: 곡 길이를 다 알 때만 (모르는 곡이 있으면 0)
const lpTotal = (a) => (a.tracks.length && a.tracks.every((x) => x.dur > 0) ? a.tracks.reduce((n, x) => n + x.dur, 0) : 0);
const lpInfo = (a) => t('lp.tracks', { n: a.tracks.length }) + (lpTotal(a) ? ` · ${lpTime(lpTotal(a))}` : '');
const lpCanvas = (hex, pat, label, cls = 'lp-art') => `<canvas class="${cls}" data-lp-hex="${esc(hex)}" data-lp-pat="${esc(pat)}" data-lp-label="${esc(label || '')}"></canvas>`;

// 판 그림을 찍는다 (canvas[data-lp-hex])
function drawLpArt(root) {
  if (!window.LpArt) return;
  for (const c of $$('canvas[data-lp-hex]', root)) window.LpArt.draw(c, { hex: c.dataset.lpHex, pat: c.dataset.lpPat, label: c.dataset.lpLabel || undefined });
}

let lpDragLock = false; // 끄는 동안은 홈을 다시 그리지 않는다
let lpSuppressClick = false;
document.addEventListener(
  'click',
  (e) => {
    if (lpSuppressClick) {
      e.stopPropagation();
      e.preventDefault();
    }
  },
  true,
);

function lpPanel() {
  const L = D.lp;
  if (!L || !L.owned) return '';
  const now = L.now;
  const playAlb = now ? L.albums.find((a) => a.key === now.album) : null;
  const view = L.albums.find((a) => a.key === L.view) || L.albums[0] || null;
  const cur = playAlb || view;
  const tr = playAlb ? playAlb.tracks[now.idx] : null;
  const st = cur ? cur.style : L.style;
  const playing = !!(now && now.playing);
  const nextRep = LP_REPEATS[(LP_REPEATS.indexOf(L.repeat) + 1) % 3];
  const repTip = `${t('lp.rep.' + L.repeat)} (${t('lp.repTip', { next: t('lp.rep.' + nextRep) })})`;
  const dis = now ? '' : 'disabled';
  const sub = playAlb ? `${esc(lpAlbumName(playAlb))} · ${now.idx + 1}/${playAlb.tracks.length}${L.next ? ` · ${t('lp.nextLp')} <b>${esc(L.next)}</b>` : ''}` : '';
  const bar = `<div class="lp-bar ${playing ? 'playing' : ''}">
      <div class="lp-disc ${playing ? 'spin' : ''}">${lpCanvas(st.hex, st.pat, cur ? cur.label : '#f2c14e')}</div>
      <div class="lp-mid"><div class="lp-song" title="${esc(tr ? tr.title : '')}">${esc(tr ? tr.title : t('lp.idle'))}</div><div class="lp-album">${sub}</div></div>
      <div class="lp-ctl">
        <button class="lp-ic" data-lp-ctl="prev" title="${esc(t('lp.prev'))}" aria-label="${esc(t('lp.prev'))}" ${dis}>${lpIcon('prev')}</button>
        <button class="lp-ic main" data-lp-ctl="toggle" title="${esc(t(playing ? 'lp.pause' : 'lp.play'))}" aria-label="${esc(t(playing ? 'lp.pause' : 'lp.play'))}" ${dis}>${lpIcon(playing ? 'pause' : 'play')}</button>
        <button class="lp-ic" data-lp-ctl="next" title="${esc(t('lp.next'))}" aria-label="${esc(t('lp.next'))}" ${dis}>${lpIcon('next')}</button>
        <button class="lp-ic rep ${L.repeat !== 'off' ? 'on' : ''}" data-lp-rep="${nextRep}" title="${esc(repTip)}" aria-label="${esc(repTip)}">${LP_REP_SVG}${L.repeat === 'one' ? '<sub>1</sub>' : ''}</button>
      </div>
      <div class="lp-prog"><div class="lp-line ${now ? '' : 'off'}" id="lp-bar" role="slider" aria-label="${esc(tr ? tr.title : t('lp.title'))}"><i></i></div><div class="lp-tm"><span id="lp-pos">0:00</span><span id="lp-dur"></span></div></div>
    </div>`;
  const shelf = L.albums.length
    ? `<div class="lp-shelf" data-lp-sort="shelf">${L.albums
        .map((a) => `<button class="lp-d ${now && now.album === a.key ? 'cur' : ''}" data-lp-album="${esc(a.key)}" title="${esc(`${lpAlbumName(a)} · ${lpInfo(a)}`)}" aria-label="${esc(lpAlbumName(a))}">${lpCanvas(a.style.hex, a.style.pat, a.label)}</button>`)
        .join('')}</div>`
    : `<div class="lp-empty"><b>${t('lp.emptyTitle')}</b><p class="muted">${t('lp.emptyHint', { folder: esc(L.folder) })}</p></div>`;
  const list = view
    ? `<div class="lp-lw"><div class="lp-lhead"><b>${esc(lpAlbumName(view))}</b><span>${lpInfo(view)}</span></div>
        <ul class="lp-tl ${playing ? 'playing' : ''}" data-lp-sort="tracks" data-lp-key="${esc(view.key)}">${view.tracks
          .map((x, i) => {
            const on = !!(now && now.album === view.key && now.idx === i);
            return `<li data-lp-track="${i}" data-lp-file="${esc(x.file)}" class="${on ? 'on' : ''}"><span class="g" title="${esc(t('lp.handle'))}">⋮⋮</span><span class="n">${on && playing ? '<span class="lp-bars"><i></i><i></i><i></i></span>' : i + 1}</span><span class="t">${esc(x.title)}</span><span class="ld"></span><span class="m">${lpDur(x.dur)}</span></li>`;
          })
          .join('')}</ul></div>`
    : '';
  const acts = `<button class="btn head-act" data-act="lpAdd">${LP_PLUS}${t('lp.add')}</button><button class="btn head-act" data-act="lpStyle">${icon('gear', 12)}${t('lp.style')}</button>`;
  return homeSec('lp', t('lp.title'), acts, `${bar}${L.error ? `<p class="lp-err">${t('lp.err')}</p>` : ''}${shelf}${L.albums.length ? `<p class="muted small lp-hint">${t('lp.dragHint')}</p>` : ''}${list}<p class="muted small lp-foot">${t('lp.saveTo', { path: esc(L.folder) })}</p>`);
}

async function lpDone(r) {
  if (r && r.payload) await apply(r.payload);
  refreshView();
}

// 끄는 동안 다른 항목이 한 칸씩 밀려나며 자리를 내주고, 놓으면 제자리로 미끄러져 들어간다 (가로 선반 · 세로 목록 · 여러 줄 모두)
function lpSortable(box, itemSel, onDone) {
  box.addEventListener('pointerdown', (e) => {
    if (e.button !== 0) return;
    const el = e.target.closest(itemSel);
    if (!el || !box.contains(el)) return;
    const items = [...box.querySelectorAll(itemSel)];
    const centers = items.map((i) => {
      const r = i.getBoundingClientRect();
      return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
    });
    const from = items.indexOf(el);
    let to = from;
    let started = false;
    const sx = e.clientX;
    const sy = e.clientY;
    const move = (ev) => {
      const dx = ev.clientX - sx;
      const dy = ev.clientY - sy;
      if (!started) {
        if (Math.hypot(dx, dy) < 6) return;
        started = true;
        lpDragLock = true;
        el.classList.add('lp-lift');
        for (const i of items) if (i !== el) i.classList.add('lp-slide');
        document.body.classList.add('lp-grabbing');
      }
      el.style.transform = `translate(${dx}px,${dy}px) scale(1.05)`;
      const cx = centers[from].x + dx;
      const cy = centers[from].y + dy;
      let best = 0;
      let bd = 1e9;
      centers.forEach((c, i) => {
        const d = Math.hypot(c.x - cx, c.y - cy);
        if (d < bd) {
          bd = d;
          best = i;
        }
      });
      if (best !== to) {
        to = best;
        items.forEach((it, j) => {
          if (it === el) return;
          let tg = j;
          if (from < to && j > from && j <= to) tg = j - 1;
          else if (from > to && j >= to && j < from) tg = j + 1;
          it.style.transform = tg === j ? '' : `translate(${centers[tg].x - centers[j].x}px,${centers[tg].y - centers[j].y}px)`;
        });
      }
    };
    const up = () => {
      document.removeEventListener('pointermove', move);
      document.removeEventListener('pointerup', up);
      if (!started) return;
      lpSuppressClick = true;
      setTimeout(() => (lpSuppressClick = false), 0);
      el.classList.remove('lp-lift');
      el.classList.add('lp-settle');
      el.style.transform = `translate(${centers[to].x - centers[from].x}px,${centers[to].y - centers[from].y}px)`;
      setTimeout(async () => {
        document.body.classList.remove('lp-grabbing');
        lpDragLock = false;
        if (to !== from) await onDone(from, to, items);
        else refreshView();
      }, 180);
    };
    document.addEventListener('pointermove', move);
    document.addEventListener('pointerup', up);
  });
}

function bindLp(view) {
  for (const b of $$('[data-lp-album]', view)) b.addEventListener('click', async () => lpDone(await pet.lpPlay(b.dataset.lpAlbum, 0)));
  for (const b of $$('[data-lp-track]', view)) {
    b.addEventListener('click', async () => {
      const key = b.parentElement.dataset.lpKey;
      lpDone(await pet.lpPlay(key, Number(b.dataset.lpTrack)));
    });
  }
  const FN = { toggle: () => pet.lpToggle(), prev: () => pet.lpPrev(), next: () => pet.lpNext() };
  for (const b of $$('[data-lp-ctl]', view)) b.addEventListener('click', async () => lpDone(await FN[b.dataset.lpCtl]()));
  for (const b of $$('[data-lp-rep]', view)) b.addEventListener('click', async () => lpDone(await pet.lpRepeat(b.dataset.lpRep)));
  const bar = $('#lp-bar', view);
  if (bar) {
    bar.addEventListener('click', async (e) => {
      const n = D.lp && D.lp.now;
      if (!n || !n.dur) return;
      const r = bar.getBoundingClientRect();
      lpDone(await pet.lpSeek(Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)) * n.dur));
    });
  }
  // 선반(LP 순서) · 수록곡(곡 순서)을 끌어서 바꾼다
  const shelf = $('[data-lp-sort="shelf"]', view);
  if (shelf) {
    lpSortable(shelf, '.lp-d', async (from, to, items) => {
      const keys = items.map((i) => i.dataset.lpAlbum);
      const [m] = keys.splice(from, 1);
      keys.splice(to, 0, m);
      lpDone(await pet.lpReorderAlbums(keys));
    });
  }
  const tl = $('[data-lp-sort="tracks"]', view);
  if (tl) {
    lpSortable(tl, 'li', async (from, to, items) => {
      const files = items.map((i) => i.dataset.lpFile);
      const [m] = files.splice(from, 1);
      files.splice(to, 0, m);
      lpDone(await pet.lpReorderTracks(tl.dataset.lpKey, files));
    });
  }
  // 상점에서 산 색 · 무늬 적용 (기본 꾸미기에)
  for (const b of $$('[data-lp-apply]', view)) {
    b.addEventListener('click', async () => {
      const it = (D.shop.lp || []).find((x) => x.key === b.dataset.lpApply);
      if (!it) return;
      await apply(await pet.set(it.lpKind === 'color' ? { lpColor: it.key } : { lpPattern: it.key }));
      renderView();
    });
  }
  lpTick();
}

// 진행선 · 시간. 호스트가 알려 준 위치 + 지난 시간으로 어림한다 (다시 그리지 않고 글자와 선만 고친다)
function lpTick() {
  const n = D && D.lp && D.lp.now;
  const pos = n ? Math.min(n.dur || 1e9, n.pos + (n.playing ? (Date.now() - n.at) / 1000 : 0)) : 0;
  const w = (n && n.dur ? Math.min(100, (pos / n.dur) * 100) : 0).toFixed(1) + '%';
  for (const el of $$('[data-lp-pos]')) el.style.width = w;
  const bar = $('#lp-bar');
  if (!bar) return;
  bar.firstElementChild.style.width = w;
  $('#lp-pos').textContent = lpTime(pos);
  $('#lp-dur').textContent = n && n.dur ? lpTime(n.dur) : '';
}
setInterval(lpTick, 500);

// 음악 파일 추가 창: 고른 파일은 window.__lpPick 에 두고 호스트가 읽어 간다 (브리지가 파일 내용을 못 넘긴다)
function openLpAdd() {
  const L = D.lp;
  const albums = L.albums.filter((a) => a.name !== '');
  const curAlb = (L.albums.find((a) => a.key === L.view) || {}).key || '';
  let picked = [];
  const el = openModal(
    `<div class="modal-top"><h2>${t('lp.addTitle')}</h2><button class="btn ghost small" data-close>${t('modal.close')}</button></div>
    <p class="muted" style="margin-top:-4px">${t('lp.addSub')}</p>
    <div class="lp-add">
      <div class="field"><div class="lbl">${t('lp.albumExisting')}</div>
        <select id="lp-album"><option value="">${t('lp.albumNew')}</option>${albums.map((a) => `<option value="${esc(a.name)}" ${a.key === curAlb ? 'selected' : ''}>${esc(a.name)}</option>`).join('')}</select></div>
      <div class="field" id="lp-new"><div class="lbl">${t('lp.albumName')}</div><input type="text" id="lp-name" maxlength="60" placeholder="${esc(t('lp.albumPh'))}"></div>
      <div class="lp-drop" id="lp-drop">
        <button class="btn" id="lp-pick" type="button">${t('lp.pick')}</button>
        <p class="muted small">${t('lp.drop')}</p>
        <p class="muted small">${t('lp.formats')}</p>
        <p class="lp-picked" id="lp-picked"></p>
        <input type="file" id="lp-file" accept="audio/*,.mp3,.m4a,.wav,.ogg,.flac,.webm,.3gp" multiple hidden>
      </div>
      <p class="muted small" id="lp-where"></p>
      <p class="lp-msg" id="lp-msg" hidden></p>
    </div>
    <div class="nav"><button class="btn ghost" data-close>${t('modal.close')}</button><button class="btn primary" id="lp-go">${t('lp.go')}</button></div>`,
    'lp-modal',
  );
  const sel = $('#lp-album', el);
  const name = $('#lp-name', el);
  const msg = $('#lp-msg', el);
  const say = (text) => {
    msg.textContent = text || '';
    msg.hidden = !text;
  };
  const albumNow = () => (sel.value || name.value || '').trim();
  const paint = () => {
    $('#lp-new', el).hidden = !!sel.value;
    $('#lp-picked', el).textContent = picked.length ? t('lp.picked', { n: picked.length }) : '';
    $('#lp-where', el).textContent = t('lp.saveTo', { path: `${L.folder}/${albumNow() || '…'}` });
  };
  const take = (files) => {
    picked = Array.from(files || []);
    say('');
    paint();
  };
  $('#lp-pick', el).addEventListener('click', () => $('#lp-file', el).click());
  $('#lp-file', el).addEventListener('change', (e) => take(e.target.files));
  const drop = $('#lp-drop', el);
  drop.addEventListener('dragover', (e) => {
    e.preventDefault();
    drop.classList.add('over');
  });
  drop.addEventListener('dragleave', () => drop.classList.remove('over'));
  drop.addEventListener('drop', (e) => {
    e.preventDefault();
    drop.classList.remove('over');
    take(e.dataTransfer && e.dataTransfer.files);
  });
  sel.addEventListener('change', paint);
  name.addEventListener('input', paint);
  $('#lp-go', el).addEventListener('click', async (e) => {
    const go = e.currentTarget;
    if (!albumNow()) return say(t('lp.failName'));
    if (!picked.length) return say(t('lp.failNone'));
    go.disabled = true;
    say(t('lp.working'));
    window.__lpPick = picked;
    let r = null;
    try {
      r = await pet.lpAdd(albumNow());
    } catch {
      r = null;
    }
    go.disabled = false;
    if (r && r.payload) await apply(r.payload);
    if (r && r.ok) {
      closeModal();
      refreshView();
      toast(t('lp.added', { n: r.added, album: r.album }) + (r.skipped ? ` · ${t('lp.skipped', { n: r.skipped })}` : ''), 'gift');
    } else say(r && r.reason === 'name' ? t('lp.failName') : r && r.reason === 'none' ? t('lp.failNone') : t('lp.fail'));
  });
  paint();
  setTimeout(() => (sel.value ? sel : name).focus(), 0);
}

// LP 꾸미기·설정 창: 지금 LP 에만 입히거나(«이 LP»), 따로 정하지 않은 LP 가 따르는 «기본»을 바꾼다. 음량 · 폴더 · 집중과 같이 틀기도 여기
let lpStyleTarget = 'this';
function openLpStyle() {
  const el = openModal('', 'lp-modal');
  const paint = () => {
    const L = D.lp;
    const cur = L.albums.find((a) => a.key === L.view) || L.albums[0] || null;
    const target = cur && lpStyleTarget === 'this' ? 'this' : 'default';
    const own = !!(cur && cur.style.own);
    const st = target === 'this' ? cur.style : L.style;
    const editable = target === 'default' || own;
    const colors = [{ ...LP_BASE_COLOR, owned: true }, ...(D.shop.lp || []).filter((x) => x.lpKind === 'color')];
    const pats = [{ ...LP_BASE_PATTERN, owned: true }, ...(D.shop.lp || []).filter((x) => x.lpKind === 'pattern')];
    const sw = (it) =>
      `<button class="lp-sw ${it.key === st.color ? 'on' : ''} ${it.owned ? '' : 'locked'}" data-lp-pick-color="${it.key}" style="--sw:${it.hex}" title="${esc(t('item.' + it.key) + (it.owned ? '' : ' · ' + t('lp.locked')))}" aria-label="${esc(t('item.' + it.key))}"></button>`;
    const pt = (it) =>
      `<button class="lp-pt ${it.key === st.pattern ? 'on' : ''} ${it.owned ? '' : 'locked'}" data-lp-pick-pat="${it.key}" title="${esc(t('item.' + it.key) + (it.owned ? '' : ' · ' + t('lp.locked')))}" aria-label="${esc(t('item.' + it.key))}">${lpCanvas(st.hex, it.pat, cur ? cur.label : '#f2c14e', 'lp-art')}</button>`;
    el.querySelector('.modal-box').innerHTML = `<div class="modal-top"><h2>${t('lp.styleTitle')}</h2><button class="btn ghost small" data-close>${t('modal.close')}</button></div>
      <div class="lp-style">
        ${cur ? `<div class="lp-seg"><button class="${target === 'this' ? 'on' : ''}" data-lp-target="this">${esc(t('lp.tabThis', { name: lpAlbumName(cur) }))}</button><button class="${target === 'default' ? 'on' : ''}" data-lp-target="default">${t('lp.tabDefault')}</button></div>` : ''}
        ${target === 'this' ? `<label class="lp-check"><input type="checkbox" id="lp-follow" ${own ? '' : 'checked'}> <span>${t('lp.followDefault')}</span></label>` : `<p class="muted small" style="margin:0 0 6px">${t('lp.defaultHint')}</p>`}
        <div class="lp-style-prev">${lpCanvas(st.hex, st.pat, cur ? cur.label : '#f2c14e', 'lp-art big')}</div>
        <div class="${editable ? '' : 'lp-dim'}">
          <div class="field"><div class="lbl">${t('lp.color')}</div><div class="lp-sws">${colors.map(sw).join('')}</div></div>
          <div class="field"><div class="lbl">${t('lp.pattern')}</div><div class="lp-pts">${pats.map(pt).join('')}</div></div>
        </div>
        <div class="field"><button class="btn small" data-lp-shop>${t('lp.moreShop')}</button></div>
        <div class="field"><div class="lbl">${t('lp.volume')}</div><input type="range" min="0" max="100" value="${Math.round((L.vol || 0) * 100)}" id="lp-vol" aria-label="${esc(t('lp.volume'))}"></div>
        <div class="field"><div class="lbl">${t('lp.folder')}</div><input type="text" id="lp-folder" value="${esc(L.folder)}" maxlength="120"><p class="muted small">${t('lp.folderDesc')}</p></div>
        <div class="field"><label class="lp-check"><input type="checkbox" id="lp-fa" ${L.focusAuto ? 'checked' : ''}> <span>${t('lp.focusAuto')}</span></label><p class="muted small">${t('lp.focusAutoDesc')}</p></div>
      </div>
      <div class="nav"><span></span><button class="btn primary" data-close>${t('wn.ok')}</button></div>`;
    $$('[data-close]', el).forEach((b) => b.addEventListener('click', closeModal));
    drawLpArt(el);
    const save = async (patch) => {
      if (target === 'this') await apply((await pet.lpStyle(cur.key, patch)).payload);
      else await apply(await pet.set(patch.color ? { lpColor: patch.color } : { lpPattern: patch.pattern }));
      paint();
      refreshView();
    };
    for (const b of $$('[data-lp-target]', el)) {
      b.addEventListener('click', () => {
        lpStyleTarget = b.dataset.lpTarget;
        paint();
      });
    }
    const follow = $('#lp-follow', el);
    if (follow) {
      follow.addEventListener('change', async () => {
        // 따로 정하기 시작할 때는 지금 보이는 모양을 그대로 출발점으로
        const r = follow.checked ? await pet.lpStyle(cur.key, null) : await pet.lpStyle(cur.key, { color: cur.style.color, pattern: cur.style.pattern });
        await apply(r.payload);
        paint();
        refreshView();
      });
    }
    for (const b of $$('[data-lp-pick-color]', el)) {
      b.addEventListener('click', () => (b.classList.contains('locked') ? toast(t('lp.locked'), 'bang') : editable && save({ color: b.dataset.lpPickColor })));
    }
    for (const b of $$('[data-lp-pick-pat]', el)) {
      b.addEventListener('click', () => (b.classList.contains('locked') ? toast(t('lp.locked'), 'bang') : editable && save({ pattern: b.dataset.lpPickPat })));
    }
    $('[data-lp-shop]', el).addEventListener('click', () => {
      closeModal();
      shopPage = 'lp';
      setTab('shop');
    });
    const vol = $('#lp-vol', el);
    let last = 0;
    vol.addEventListener('input', () => {
      const at = Date.now();
      if (at - last < 100) return;
      last = at;
      pet.lpVolume(Number(vol.value) / 100);
    });
    vol.addEventListener('change', () => pet.lpVolume(Number(vol.value) / 100));
    $('#lp-folder', el).addEventListener('change', async (e) => {
      await apply(await pet.set({ lpFolder: e.target.value }));
      paint();
      refreshView();
    });
    $('#lp-fa', el).addEventListener('change', async (e) => {
      await apply(await pet.set({ lpFocusAuto: e.target.checked }));
    });
  };
  paint();
}

const TABS = {
  // 2.0.0 홈: 옵시디언을 쓰는 데 도움이 되는 것들. 2.0.1: 칸 순서 · 보이기는 '홈 꾸미기'에서 (homeLayout)
  home() {
    // [옵시디언] Claude Code 연결 안내 대신: 펫을 꺼 뒀으면 다시 켜는 줄
    const hook = D.petShown === false
      ? `<div class="banner">${icon('paw', 22)}<p><b>${t('obs.petOffTitle')}</b><br><span class="muted">${t('obs.petOffDesc')}</span></p><button class="btn primary" data-act="petOn">${t('obs.petOn')}</button></div>`
      : '';
    // 방해 금지: 켠 사람이 어디서 끄는지 찾지 않게. 집중하는 동안의 조용함은 집중 타일이 말한다
    const calm = D.quiet && !(D.focus && D.focus.on)
      ? `<p class="calm">${icon('bellOff', 14)}<span>${t('calm.on', { name: esc(D.settings.petName) })}</span><button class="btn small" data-act="quiet">${t('calm.off')}</button></p>`
      : '';
    const grid = homeGrid();
    return `<div class="home" ${sheet ? 'inert' : ''}>
      ${hook}${calm}
      ${supportAskRow()}
      ${grid ? `<div class="tiles">${grid}</div>` : `<p class="muted center">${t('home.allHidden')}</p>`}
      <div class="home-foot"><button class="btn ghost small" data-act="homeLayout">${icon('gear', 12)}${t('home.customize')}</button></div>
    </div>${sheetHtml()}`;
  },
  // 퀘스트는 탭이 아니라 홈의 타일이다. 이 글은 퀘스트 시트에 들어간다
  __questsBody() {
    const q = D.game.quests;
    const left = q.filter((x) => !x.done).length;
    // 새 퀘스트는 받은 지 3시간이 지나야 받는다. 그 전이라도 하루 한 번은 못 끝낸 것만 바꿀 수 있다 (qi.free)
    const qi = D.game.questInfo || { canRefresh: false, nextAt: 0 };
    const timeOk = qi.canRefresh && !qi.free;
    const card = (x) => {
      // 처음 해 보는 사람을 위한 '어떻게' 한 줄 (core/skills.js 의 기술 이름표). 외톨이 노트 퀘스트는 그 노트들을 바로 열 수 있게
      const howKey = x.skill ? 'skill.' + x.skill + '.how' : '';
      const how = !x.done && howKey && t(howKey) !== howKey ? `<p class="q-how">${icon('bulb', 14)}<span>${esc(t(howKey))}</span></p>` : '';
      const orphans = x.type === 'orphans' && !x.done && D.home && D.home.orphans && D.home.orphans.list.length
        ? `<div class="quest-notes">${D.home.orphans.list.map((o) => `<button class="chip" data-open-note="${esc(o.path)}">${esc(o.name)}</button>`).join('')}</div>`
        : '';
      return `<li class="${x.done ? 'done' : ''}" data-qid="${esc(x.id)}"><p class="q-top"><span class="tq-l">${t('ach.tier.' + x.tier)}</span><b>${esc(x.text)}</b><span class="tq-n">${x.done ? icon('check', 13) : `${fmt(x.value)}/${fmt(x.target)}`}</span></p>
        ${x.done ? '' : barHtml((x.value / x.target) * 100, 'thin')}<p class="t-sub">${t(x.done ? 'quest.got' : 'quest.xp', { xp: x.xp })}</p>${how}${orphans}</li>`;
    };
    const swap = timeOk
      ? `<section class="sh-box"><h3>${t('quest.newT')}</h3><p class="t-sub">${t('quest.newD')}</p><button class="btn" data-act="questRefresh">${t('quest.get')}</button></section>`
      : qi.free && left
        ? `<section class="sh-box"><h3>${t('quest.swapT')}</h3><p class="t-sub">${t('quest.swapD')}</p><button class="btn" data-act="questRefresh">${t('quest.swap', { n: left })}</button></section>`
        : q.length ? `<p class="t-sub">${questWait()}</p>` : '';
    return homeSec('quests', t('tray.quests'), '', `
      ${q.length ? `<ul class="qcards">${q.map(card).join('')}</ul>
      <p class="q-all ${left ? '' : 'good'}">${icon(left ? 'gift' : 'sparkle', 15)}<span>${t(left ? 'quests.allClearTodo' : 'quests.allClearDone', { xp: D.game.allClearXp })}</span></p>` : `<p class="t-sub">${t('home.reading')}</p>`}
      ${swap}`);
  },

  // 업적 전부 (기록 탭의 '업적 모두 보기' 나 업적 말풍선으로 온다)
  achievements() {
    const list = D.game.achievements;
    const got = list.filter((a) => a.unlockedAt).length;
    const cats = D.game.achCats || [...new Set(list.map((a) => a.cat))];
    const TIER_ORDER = { easy: 0, normal: 1, hard: 2, legend: 3 };
    const show = (a) => (achFilter === 'done' ? !!a.unlockedAt : achFilter === 'todo' ? !a.unlockedAt : true);
    const card = (a) => {
      const p = a.progress;
      const bar = !a.unlockedAt && p ? `<div class="bar"><i style="width:${Math.min(100, (p[0] / Math.max(1, p[1])) * 100)}%"></i></div><div class="muted prog">${compact(p[0])} / ${compact(p[1])}</div>` : '';
      const when = a.unlockedAt ? `<div class="when">${icon('check', 11)}${new Date(a.unlockedAt).toLocaleDateString(locale())}</div>` : '';
      return `<div class="panel badge ${a.unlockedAt ? '' : 'locked'} tier-${a.tier}">
        <span class="tier">${t('ach.tier.' + a.tier)}</span>
        <div class="ic">${icon(a.icon, 30)}</div>
        <div class="nm">${esc(a.name)}</div>
        <div class="ds">${esc(a.desc)}</div>
        ${achTip(a.id)}
        <div class="reward" title="${t('ach.reward')}">${achReward(a.reward, a.noCoins)}</div>
        <div class="xpb">+${fmt(a.xp)} XP</div>${bar}${when}
      </div>`;
    };
    const groups = cats
      .map((cat) => {
        const all = list.filter((a) => a.cat === cat);
        const items = all.filter(show).sort((x, y) => TIER_ORDER[x.tier] - TIER_ORDER[y.tier] || (!!y.unlockedAt - !!x.unlockedAt));
        if (!items.length) return '';
        const done = all.filter((a) => a.unlockedAt).length;
        return `<h3 class="ach-cat" id="ach-${cat}">${t('ach.cat.' + cat)}<span class="muted">${done} / ${all.length}</span></h3>
        <div class="badges">${items.map(card).join('')}</div>`;
      })
      .join('');
    const chip = (k) => `<button class="chip ${achFilter === k ? 'on' : ''}" data-ach-filter="${k}">${t('ach.filter' + k[0].toUpperCase() + k.slice(1))}</button>`;
    // 업적이 150개가 넘어서 아주 길다. 묶음으로 바로 가는 목록을 거르기 줄 오른쪽에 붙인다 (스크롤해도 따라 붙는다)
    const jumpOpts = cats
      .filter((cat) => list.some((a) => a.cat === cat && show(a)))
      .map((cat) => {
        const all = list.filter((a) => a.cat === cat);
        return `<option value="${cat}">${esc(t('ach.cat.' + cat))} (${all.filter((a) => a.unlockedAt).length}/${all.length})</option>`;
      })
      .join('');
    return `${backBtn('stats', t('tab.record'))}
      <h2>${t('ach.title', { got, total: list.length })}</h2>
      <div class="bar gold" style="margin-bottom:10px"><i style="width:${(got / list.length) * 100}%"></i></div>
      <nav class="shop-jump ach-filter">${chip('all')}${chip('todo')}${chip('done')}
        <select class="jump-select" id="ach-jump" aria-label="${esc(t('ach.jump'))}"><option value="">${t('ach.jump')}</option>${jumpOpts}</select></nav>
      ${groups}`;
  },

  // 친구와 공방: 두 곳으로 들어가는 문. 설정에서 둘 다 끄면 이 칸이 숨는다 (isTab)
  more() {
    const F = D.friends;
    const W = D.workshop;
    const T5 = D.treasures;
    const door = (go, ic, title, text, btn) => `<section class="box door">${icon(ic, 32)}<div><h2>${title}</h2><p class="t-sub">${text}</p></div><button class="btn" data-go="${go}">${btn}</button></section>`;
    const met = F ? F.list.filter((f) => f.visits).length : 0;
    return `<div class="page">
      ${frOn() && F ? door('friends', 'paw', t('set.friendsOn'), `${F.now ? t('more.now', { name: esc(t('fr.' + F.now.id + '.name')) }) + ' ' : ''}${t('more.met', { n: met, of: F.list.length })}`, t('more.friends')) : ''}
      ${wsOn() && W && T5 ? door('workshop', 'gem', t('tab.workshop'), t('more.workshop', { k: T5.kinds, kt: T5.total, m: W.made, mt: W.total }), t('more.toWorkshop')) : ''}
      <p>${goBtn('data-set-open="extra"', t('more.switch'))}</p></div>`;
  },

  // 동네 친구들: 놀러 오는 동네 친구 도감
  friends() {
    return backBtn('more', t('seg.more')) + guestBox();
  },

  // 보물 공방: 주운 보물을 재료로 공방 코스튬을 만든다 (core/workshop.js). 2.0.0 부터 상점에서도 파는 옷이라
  // 상점에서 산 것은 '가짐'으로 보이고 따로 만들지 않는다.
  // 보물 상자(주운 보물 도감)는 위쪽 '보물 상자' 버튼을 눌러야 보인다
  workshop() {
    const W = D.workshop;
    const T5 = D.treasures;
    const page = W && wsPage !== 'box' ? 'workshop' : 'box';
    const chips = [
      ['workshop', W ? `${W.made} / ${W.total}` : ''],
      ['box', T5 ? `${T5.kinds} / ${T5.total}` : ''],
    ]
      .map(([k, n]) => `<button class="chip ${k === page ? 'on' : ''}" data-ws-page="${k}">${t(k === 'box' ? 'treasure.title' : 'workshop.title')}<small>${n}</small></button>`)
      .join('');
    const nav = `${backBtn('more', t('seg.more'))}<nav class="shop-jump ws-pages">${chips}</nav>`;
    if (page === 'box') return `${nav}${treasureBox()}`;
    const tr = (k) => esc(t('treasure.' + k));
    const card = (r) => {
      const mats = r.need
        .map((m) => `<li class="${m.have >= m.n ? 'ok' : ''}">${icon(m.key, 16)}<span class="nm">${tr(m.key)}</span><b>${Math.min(m.have, m.n)}/${m.n}</b></li>`)
        .join('');
      const any = r.any
        ? `<li class="${r.anyHave >= r.any ? 'ok' : ''}" title="${esc(t('workshop.anyHint'))}">${icon('gift', 16)}<span class="nm">${t('workshop.any')}</span><b>${Math.min(r.anyHave, r.any)}/${r.any}</b></li>`
        : '';
      const on = r.slot && (D.settings.outfit || {})[r.slot] === r.key;
      // 가진 건 입기, 선물해서 없으면 다시 만들기 (상점에서 산 건 '가짐')
      const foot = r.owned
        ? `<span class="own">${icon('check', 11)}${t(r.made ? 'workshop.made' : 'shop.owned')}</span><button class="btn buy ${on ? '' : 'primary'}" data-ws-wear="${r.key}" data-slot="${r.slot}">${t(on ? 'shop.takeOff' : 'shop.wear')}</button>`
        : `<button class="btn buy ${r.ready ? 'primary' : ''}" data-craft="${r.key}" ${r.ready ? '' : 'disabled'}>${t(r.ready ? (r.made ? 'workshop.remake' : 'workshop.make') : 'workshop.collecting')}</button>`;
      // 모자란 재료를 교환소에서 바꿔 채울 수 있으면 버튼 하나 더
      const fill = r.fillable ? `<button class="btn ghost buy ws-fill" data-ws-fill="${r.key}">${icon('sparkle', 11)}${t('workshop.fill')}</button>` : '';
      // 만든 건 '주워 온 잡동사니로 만든 것'이라는 이야기: 쓴 재료 · 만든 날
      const story = r.made && r.madeAt ? `<div class="ws-story">${esc(wsStory(r))}</div>` : '';
      // 카드는 늘 네 줄 (그림 · 이름 · 재료 · 버튼). 같은 줄 카드끼리 줄 높이를 맞춘다 (house.css .ws-grid)
      return `<div class="panel item ws-card ${r.owned ? 'on' : ''} ${r.ready && !r.owned ? 'ready' : ''}">
        ${r.slot ? `<span class="wtag">${t('cslot.' + r.slot)}</span>` : ''}
        <div class="pv"><span class="acc-view"><canvas class="pixel" data-stage="${D.growth ? D.growth.stageKey : 'cat'}" data-acc="${r.key}"></canvas></span></div>
        <div class="nm">${esc(t('item.' + r.key))}</div>
        ${story}
        <ul class="ws-mats">${mats}${any}</ul>
        <div class="hint">${foot}${fill}</div>
      </div>`;
    };
    const tier = (k) => {
      const list = W.recipes.filter((r) => r.tier === k);
      return `<h2>${t('workshop.tier.' + k)} <span class="muted">${list.filter((r) => r.made).length} / ${list.length}</span></h2>
        <p class="muted" style="margin-top:-4px">${t('workshop.tierSub.' + k)}</p>
        <div class="wardrobe ws-grid">${list.map(card).join('')}</div>`;
    };
    // 보물 교환소: 받을 보물을 고르면 내는 것이 보이고, 바꾸기
    const ex = W.exchange || [];
    const exOpt = (rar) => ex.filter((x) => x.rarity === rar)
      .map((x) => `<option value="${x.key}" ${x.key === exPick ? 'selected' : ''} ${x.ok ? '' : 'data-no="1"'}>${tr(x.key)} (${t('workshop.exHave', { n: x.have })})${x.ok ? '' : ' · ' + t('workshop.exShort')}</option>`)
      .join('');
    const cur = ex.find((x) => x.key === exPick) || ex.find((x) => x.ok) || ex[0];
    const exchange = cur
      ? `<h2>${t('workshop.exTitle')}</h2>
      <p class="muted" style="margin-top:-4px">${t('workshop.exSub')}</p>
      <div class="panel ws-exchange">
        <select id="ex-pick"><optgroup label="${esc(t('rarity.common'))}">${exOpt('common')}</optgroup><optgroup label="${esc(t('rarity.rare'))}">${exOpt('rare')}</optgroup></select>
        <span class="muted small ex-cost">${t('workshop.exCost.' + cur.rarity)}</span>
        <button class="btn primary" data-act="exchange" ${cur.ok ? '' : 'disabled'}>${t('workshop.exDo')}</button>
      </div>`
      : '';
    return `${nav}<h2>${t('workshop.title')} <span class="muted">${W.made} / ${W.total}</span></h2>
      <p class="muted" style="margin-top:-4px">${t('workshop.sub')}</p>
      ${exchange}
      ${tier('easy')}${tier('normal')}${tier('hard')}`;
  },

  // 꾸미기: 입은 모습 · 고르는 칩 · 가진 옷 · 새 옷이 한 화면에. 새 옷은 누르면 사기 전에 먼저 입어 본다
  wardrobe() {
    const outfit = D.settings.outfit || {};
    const items = D.game.items;
    const nameOf = (k) => t('item.' + k);
    const it = tryItem();
    const wallet = D.shop.wallet;
    const stars = wallet.stars || { balance: 0, maxed: false };

    // ---- 미리보기 ----
    let look = D.settings.accessory || 'none';
    if (it && it.kind !== 'fur') {
      const w = { ...outfit };
      const set = w.set && [...D.shop.acc, ...(D.shop.star || [])].find((x) => x.key === w.set);
      if (it.slot === 'set') for (const c of it.covers || []) delete w[c];
      else if (set && (set.covers || []).includes(it.slot)) delete w.set;
      w[it.slot] = it.key;
      look = wearList(w);
    }
    const worn = COSTUME_TABS.filter((s) => outfit[s]);
    let side;
    if (it) {
      const why = it.stars
        ? !stars.maxed && !D.shop.dev ? t('dress.starLater', { n: it.stars }) : it.blocker === 'stars' ? t('dress.starShort', { n: it.stars - stars.balance }) : ''
        : it.locked ? t('dress.lock', { n: it.level, lv: D.growth ? D.growth.level : 1 }) : it.blocker === 'coins' ? t('dress.short', { n: fmt(it.price - wallet.balance) }) : '';
      const price = D.shop.dev ? t('dress.free') : it.stars ? t('dress.buyStar', { n: it.stars }) : t('dress.buy', { n: fmt(it.price) });
      side = `<h2>${t('dress.trying')}</h2><p class="try-n">${esc(shopName(it))}</p>
        ${why ? `<p class="t-sub">${why}</p>` : `<button class="btn primary" data-buy="${it.key}" data-buy-wear="1">${price}</button>`}
        ${setMoBtn(it.key)}<button class="btn ghost small" data-try="">${t('dress.stop')}</button>`;
    } else
      side = `<h2>${t('dress.now')}</h2>${worn.length
        ? `<ul class="worn">${worn.map((s) => `<li><span>${esc(nameOf(outfit[s]))}</span><button class="btn small" data-unwear="${s}" aria-label="${esc(t('dress.offName', { name: nameOf(outfit[s]) }))}">${t('shop.takeOff')}</button></li>`).join('')}</ul>${outfit.set ? setMoBtn(outfit.set) : ''}${worn.length > 1 ? `<button class="btn ghost small" data-act="undress">${t('ward.undress')}</button>` : ''}`
        : `<p class="t-sub">${t('dress.nothing')}</p>`}`;
    const cat = it
      ? `<canvas class="pixel try-cat" data-stage="${stageNow()}" data-acc="${esc(look)}" data-mood="active" ${it.kind === 'fur' ? `data-furkey="${it.fur}"` : ''}></canvas>`
      : catSlot('big');
    const preview = `<section class="box preview ${it ? 'trying' : ''}"><div class="pv-cat">${cat}</div><div class="pv-side">${side}</div></section>`;

    // ---- 고르는 칩 ----
    const label = { all: 'ward.all', xmas: 'shop.xmas', star: 'shop.star', fur: 'ward.fur', shape: 'dress.shape', saves: 'dress.saves' };
    const tabs = DRESS_TABS.filter((k) => k !== 'star' || (D.shop.star || []).length);
    const cur = tabs.includes(dressTab) ? dressTab : 'all';
    const chips = `<div class="chips" role="group" aria-label="${esc(t('dress.what'))}">${tabs.map((k) => `<button class="chip ${k === cur ? 'on' : ''}" data-dress-tab="${k}" aria-pressed="${k === cur}">${t(label[k] || 'cslot.' + k)}</button>`).join('')}</div>`;

    // ---- 옷 목록 ----
    const art = (x) => `<span class="it-art"><canvas class="pixel" data-stage="${stageNow()}" data-acc="${x.kind === 'fur' ? 'none' : x.key}" ${x.kind === 'fur' ? `data-furkey="${x.fur}"` : ''}></canvas></span>`;
    let body;
    if (cur === 'fur') body = `<section class="box"><div class="t-h"><h2>${t('ward.fur')}</h2></div><p class="t-sub">${t('dress.furSub')}</p><div class="fur-grid">${furCells()}</div></section>`;
    else if (cur === 'shape')
      body = `<section class="box"><div class="t-h"><h2>${t('ward.ears')}</h2></div><div class="fur-grid">${earCells(D.settings.ears || 'perk')}</div></section>
        <section class="box"><div class="t-h"><h2>${t('ward.tail')}</h2></div><div class="fur-grid">${tailCells()}</div></section>`;
    else if (cur === 'saves') {
      const row = (o, i) => `<li>${o ? art({ key: wearList(o) }) : '<span class="it-art blank" aria-hidden="true"></span>'}<span class="f-t"><b>${t('ward.save', { n: i + 1 })}</b><span class="t-sub">${o ? t('ward.saveCount', { n: Object.keys(o).length }) : t('dress.empty')}</span></span>
          <span class="f-b">${o ? `<button class="btn small" data-outfit-load="${i}">${t('ward.load')}</button>` : ''}<button class="btn ghost small" data-outfit-save="${i}">${t('dress.saveNow')}</button>${o ? `<button class="btn ghost small" data-outfit-del="${i}">${t('todo.del')}</button>` : ''}</span></li>`;
      body = `<section class="box"><div class="t-h"><h2>${t('dress.saves')}</h2></div><p class="t-sub">${t('dress.savesSub')}</p><ul class="rows">${(D.settings.outfitSaves || [null, null, null]).map(row).join('')}</ul></section>`;
    } else {
      const starKeys = new Set((D.shop.star || []).map((x) => x.key));
      const inTab = (x) => (cur === 'all' ? true : cur === 'xmas' ? XMAS_KEYS.includes(x.key) : cur === 'star' ? starKeys.has(x.key) : x.slot === cur);
      const isOn = (x) => outfit[x.slot] === x.key;
      const own = items.filter((x) => x.unlocked && x.key !== 'none' && inTab(x)).sort((a, b) => isOn(b) - isOn(a));
      const fresh = freshKeys();
      const rank = (x) => (fresh.has(x.key) ? 0 : x.locked ? 2 : 1);
      const shop = cur === 'star'
        ? D.shop.star.filter((x) => !x.owned)
        : D.shop.acc.filter((x) => x.key !== 'none' && !x.owned && inTab(x)).sort((a, b) => rank(a) - rank(b) || (a.locked ? a.level - b.level : 0) || a.price - b.price);
      const ownShow = own.slice(0, own.length - ownShown < 3 ? own.length : ownShown); // 한두 벌 남으면 '더 보기' 없이 다 보여 준다
      const newShow = shop.slice(0, newShown);
      const ownCell = (x) => `<li><button class="it ${isOn(x) ? 'on' : ''}" data-item="${x.key}" aria-pressed="${isOn(x)}">${art(x)}<b>${esc(x.name)}</b><span class="it-s">${isOn(x) ? t('dress.on') : !seenItems.has(x.key) ? '<span class="new">NEW</span>' : x.workshop ? t('workshop.stamp') : ''}</span></button></li>`;
      const newCell = (x) => {
        const name = shopName(x);
        const lock = x.stars ? !stars.maxed && !D.shop.dev : x.locked;
        const cost = D.shop.dev ? t('shop.free') : x.stars ? `${icon('star', 13)}${x.stars}` : lock ? `${icon('lock', 11)}Lv.${x.level}` : `${icon('coin', 13)}${fmt(x.price)}`;
        const say = x.stars ? t('dress.starN', { n: x.stars }) : lock ? t('ward.furLocked', { n: x.level }) : t('dress.coinN', { n: fmt(x.price) });
        const on = tryKey === x.key;
        return `<li><button class="it ${on ? 'on' : ''} ${lock ? 'shut' : ''}" data-try="${x.key}" aria-pressed="${on}" aria-label="${esc(t('dress.tryName', { name }))}, ${esc(say)}">${art(x)}<b>${esc(name)}</b><span class="it-s">${cost}${fresh.has(x.key) ? '<span class="new">NEW</span>' : ''}</span></button></li>`;
      };
      markFresh(newShow, fresh);
      if (own.some((x) => !seenItems.has(x.key))) setTimeout(markItemsSeen, 1500);
      const moreRow = (left, act) => (left > 0 ? `<button class="btn small more" data-act="${act}">${t('dress.more', { n: fmt(left) })}</button>` : '');
      const starHead = cur === 'star'
        ? `<div class="panel star-wallet ico-row">${icon('star', 22)}<b class="pix">${fmt(stars.balance)}</b><span class="muted small">${stars.maxed ? t('dress.starHave', { next: fmt(D.growth ? D.growth.starNext : 0) }) : t('dress.starRoad', { lv: D.growth ? D.growth.level : 1 })}</span></div>${supportRow()}`
        : '';
      body = `${starHead}
        <section class="box"><div class="t-h"><h2>${t('dress.own')}${own.length ? sayTxt(t('ward.saveCount', { n: own.length })) : ''}</h2></div>
          ${own.length ? `<p class="t-sub">${t('dress.ownSub')}</p><ul class="items">${ownShow.map(ownCell).join('')}</ul>${moreRow(own.length - ownShow.length, 'ownMore')}` : `<p class="t-sub">${t('dress.ownNone')}</p>`}</section>
        <section class="box"><div class="t-h"><h2>${t('dress.new')}${shop.length ? sayTxt(t('ward.saveCount', { n: shop.length })) : ''}</h2>${cur === 'star' ? '' : walletHtml()}</div>
          ${shop.length ? `<p class="t-sub">${t('dress.newSub')}</p><ul class="items">${newShow.map(newCell).join('')}</ul>${moreRow(shop.length - newShown, 'newMore')}` : `<p class="t-sub">${t('dress.newNone')}</p>`}</section>
        ${costumeIdeaRow()}`;
    }
    return `<div class="page dress">${preview}<div class="closet-list">${chips}${body}</div></div>`;
  },

  // 밥과 장난감: 가지고 있는 것(주기 · 꺼내기 · 적용)과 사 오기
  shop() {
    const page = FEED_PAGES.includes(shopPage) ? shopPage : 'meal';
    const chips = `<div class="chips" role="group" aria-label="${esc(t('seg.shop'))}">${FEED_PAGES.map((k) => `<button class="chip ${k === page ? 'on' : ''}" data-shop-page="${k}" aria-pressed="${k === page}">${t(k === 'lp' ? 'feed.lp' : 'shop.' + k)}</button>`).join('')}</div>`;
    const food = page === 'meal' || page === 'snack';
    const LISTS = {
      toy: [...D.shop.toy, ...(D.shop.lp || []).filter((x) => x.lpKind === 'player')],
      lp: (D.shop.lp || []).filter((x) => x.lpKind !== 'player'),
    };
    const all = food ? D.shop.food.filter((x) => x.group === page) : LISTS[page];
    const have = all.filter((x) => (food ? x.stock > 0 : x.owned));
    const rank = (x) => (x.locked ? x.level || 0 : -1);
    const buy = all.filter((x) => food || !x.owned).sort((a, b) => rank(a) - rank(b) || a.price - b.price);
    const fresh = freshKeys();
    markFresh(buy, fresh);
    const st = D.lp ? D.lp.style : { hex: '#d97757', pat: null };
    const art = (x) => (food ? foodArt(x.key, 32) : `<span class="art">${x.lpKind && x.lpKind !== 'player' ? lpCanvas(x.lpKind === 'color' ? x.hex : st.hex, x.lpKind === 'pattern' ? x.pat : st.pat, '#f2c14e') : icon(x.key, 32)}</span>`);
    const what = (x) => (x.lpKind ? `<span class="t-sub">${t('lp.desc.' + x.lpKind)}</span>` : '');
    const toy = (x) => !food && !x.lpKind;
    const row = (x, sub, btns) => `<li ${toy(x) ? `data-toy-card="${x.key}"` : ''}>${art(x)}<span class="f-t"><b>${esc(t('item.' + x.key))}</b>${sub}</span><span class="f-b">${btns}</span></li>`;
    const guide = (x) => (toy(x) ? `<button class="btn ghost small" data-toy-demo="${x.key}">${t('shop.guide')}</button>` : '');
    const haveRow = (x) => {
      const name = t('item.' + x.key);
      if (food) return row(x, `<span class="t-sub">${t('feed.stock', { n: x.stock, f: x.fill })}</span>${foodFx(x.key)}`, `<button class="btn small" data-give="${x.key}" aria-label="${esc(t('feed.giveName', { name }))}">${t('shop.give')}</button>`);
      if (toy(x)) return row(x, toyTags(x), `<button class="btn small" data-play="${x.key}" aria-label="${esc(name)} ${esc(t('inv.play'))}">${t('inv.play')}</button>${guide(x)}`);
      if (x.lpKind === 'player') return row(x, what(x), goBtn('data-act="openLp"', t('feed.toLp')));
      const on = x.lpKind === 'color' ? st.color === x.key : st.pattern === x.key;
      return row(x, what(x), `<button class="btn small" data-lp-apply="${x.key}" ${on ? 'disabled' : ''}>${t(on ? 'shop.lpOn' : 'shop.lpApply')}</button>`);
    };
    const buyRow = (x) => {
      const why = x.blocker === 'player' ? t('shop.needPlayer') : x.locked ? t('shop.needLevel', { n: x.level }) : x.blocker === 'coins' ? t('shop.needCoins') : '';
      const price = D.shop.dev ? t('shop.free') : `${icon('coin', 13)}${fmt(x.price)}`;
      const sub = food ? `<span class="t-sub">${t('feed.gain', { f: x.fill })}</span>${foodFx(x.key)}` : toy(x) ? toyTags(x, true) : what(x);
      return row(x, `${fresh.has(x.key) ? '<span class="new">NEW</span>' : ''}${sub}${why ? `<span class="t-sub why">${why}</span>` : ''}`, `<button class="btn small price" data-buy="${x.key}" ${why ? 'disabled' : ''} aria-label="${esc(t('feed.buyName', { name: t('item.' + x.key), n: fmt(x.price) }))}">${price} ${t('shop.buy')}</button>${guide(x)}`);
    };
    const g = gaugeNow();
    const feed = food
      ? `<section class="box feedbox">${catSlot()}<div><p class="meta-row"><span>${t('gauge.food')}</span><b>${g}%</b></p>${barHtml(g, 'food')}<p class="t-sub">${t(g >= 90 ? 'feed.w4' : g >= 50 ? 'feed.w3' : g >= 25 ? 'feed.w2' : 'feed.w1')} ${t('feed.note')}</p></div></section>`
      : '';
    return `<div class="page">${feed}${chips}<div class="two-col">
      <section class="box"><div class="t-h"><h2>${t('feed.have')}${have.length ? sayTxt(t('feed.kinds', { n: have.length })) : ''}</h2></div>${have.length ? `<ul class="rows">${have.map(haveRow).join('')}</ul>` : `<p class="t-sub">${t('feed.none')}</p>`}</section>
      <section class="box"><div class="t-h"><h2>${t('feed.buy')}</h2>${walletHtml()}</div>${buy.length ? `<ul class="rows">${buy.map(buyRow).join('')}</ul>` : `<p class="t-sub">${t('feed.allBought')}</p>`}</section></div></div>`;
  },

  // 기록: 최근 14일 → 지금까지 → 업적 → 자세한 숫자 (접힌 줄)
  stats() {
    const g = D.growth;
    const S = D.stats;
    const goal = D.goal || { on: false, unit: 'chars', target: 0, hits: [] };
    const key = goal.unit === 'words' ? 'w' : 'c';
    const days = (D.daily || []).map((d, i, a) => ({ day: d.day, n: i === a.length - 1 && D.goal ? goal.value : d[key] || 0 }));
    const sum = days.reduce((n, d) => n + d.n, 0);
    const best = days.reduce((m, d) => (!m || d.n > m.n ? d : m), null);
    const max = Math.max(goal.on ? goal.target : 0, best ? best.n : 0, 1);
    const dateOf = (d) => new Date(d.day + 'T12:00').toLocaleDateString(locale(), { month: 'short', day: 'numeric' });
    const hit = (d) => goal.on && goal.hits.includes(d.day); // 홈의 '최근 7일' 과 같은 기록
    const facts = (rows) => `<dl class="facts">${rows.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>`;
    const recent = `<section class="box"><div class="t-h"><h2>${t('rec.recent')}</h2>${sum ? sayTxt(t('rec.sum', { n: goalAmount(sum) })) : ''}</div>
      ${sum ? `<figure class="chart14" role="img" aria-label="${esc(t('rec.chart', { d: dateOf(best), n: goalAmount(best.n) }))}"><div class="days">${days.map((d) => `<i class="${hit(d) ? 'on' : ''}" style="height:${(d.n / max) * 100}%" title="${esc(`${dateOf(d)}, ${goalAmount(d.n)}`)}"></i>`).join('')}${goal.on ? `<em style="bottom:${(goal.target / max) * 100}%"></em>` : ''}</div>
        <p class="axis"><span>${esc(dateOf(days[0]))}</span>${goal.on ? `<span class="ax-key"><em></em>${t('rec.line', { n: goalAmount(goal.target) })}</span>` : ''}<span>${t('dash.today')}</span></p></figure>
        ${facts([...(goal.on ? [[t('rec.hit'), t('rec.days', { n: days.filter(hit).length })]] : []), [t('rec.avg'), goalAmount(Math.round(sum / days.length))], [t('rec.best'), `${esc(dateOf(best))}, ${goalAmount(best.n)}`]])}`
        : `<p class="t-sub">${t('rec.none')}</p>`}</section>`;

    const V = D.vault;
    const tot = (D.focus && D.focus.total) || {};
    const nums = [[t('dash.tokens'), t('rec.chars', { n: fmt(V.written) })], [t('rec.links'), t('rec.count', { n: fmt(V.links) })], [t('rec.notes'), t('rec.count', { n: fmt(V.newNotes) })], [t('rec.focus'), t('rec.times', { n: fmt(tot.sessions || 0) })], [t('rec.tasks'), t('rec.count', { n: fmt(D.all.k || 0) })], [t('top.streakTitle'), t('rec.days', { n: fmt(D.game.streak.current) })]];
    const total = `<section class="box"><div class="t-h"><h2>${t('dash.all')}</h2><button class="btn small" data-act="card">${t('card.title')}</button></div>
      <dl class="nums">${nums.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>
      ${D.all.c ? `<p class="t-sub">${esc(bookLine || (bookLine = bookCompare(D.all.c)))}</p>` : ''}</section>`;

    // 업적: 곧 받을 것 · 받은 것 다섯 개씩
    const list = D.game.achievements;
    const got = list.filter((a) => a.unlockedAt);
    const showGot = achTab === 'got';
    const five = showGot ? [...got].sort((a, b) => b.unlockedAt - a.unlockedAt).slice(0, 5) : list.filter((a) => !a.unlockedAt && a.progress).sort((a, b) => progressOf(b) - progressOf(a)).slice(0, 5);
    const achRow = (a) => `<li class="${showGot ? '' : 'todo-b'}">${icon(a.icon, 26)}<span class="f-t"><b>${esc(a.name)}</b><span class="t-sub">${esc(a.desc)}</span>${showGot
      ? `<span class="t-sub">${new Date(a.unlockedAt).toLocaleDateString(locale(), { year: 'numeric', month: 'short', day: 'numeric' })}</span>`
      : `<span class="b-bar">${barHtml(progressOf(a) * 100, 'thin')}<span class="t-sub">${compact(a.progress[0])}/${compact(a.progress[1])}</span></span><span class="b-rw">${achReward(a.reward, a.noCoins)}</span>`}</span></li>`;
    const ach = `<section class="box wideall"><div class="t-h"><h2>${t('tab.achievements')}${sayTxt(t('rec.achN', { n: got.length, of: list.length }))}</h2>${goBtn('data-go="achievements"', t('rec.achAll'))}</div>
      <div class="tf-seg" role="group" aria-label="${esc(t('tab.achievements'))}">${[['soon', 'rec.soon'], ['got', 'rec.got']].map(([k, l]) => `<button data-ach-tab="${k}" aria-pressed="${(k === 'got') === showGot}">${t(l)}</button>`).join('')}</div>
      ${five.length ? `<ul class="rows badges5">${five.map(achRow).join('')}</ul>` : `<p class="t-sub">${t(showGot ? 'rec.gotNone' : 'rec.soonNone')}</p>`}</section>`;

    // ---- 자세한 숫자: 닫힌 줄에 답 하나, 펼치면 전부 ----
    const wd = (i) => t('weekday.' + i);
    const dash = S.dash;
    const table = (rows) => `<table class="table">${rows.map(([k, v]) => `<tr><td>${k}</td><td>${v}</td></tr>`).join('')}</table>`;
    const dashBody = `<table class="table dash3"><tr><th></th><th>${t('dash.tokens')}${info('chars')}</th><th>${t('dash.coins')}</th></tr>${['today', 'month', 'all'].map((k) => `<tr><td>${t('dash.' + k)}</td><td>${fmt(dash[k].o)}</td><td>${fmt(dash[k].coins)}</td></tr>`).join('')}</table><p class="t-sub">${coinRule()}</p>`;
    const vaultBody = table([[t('vc.notes') + info('vaultNotes'), fmt(V.notes)], [t('vc.vaultChars') + info('vaultChars'), fmt(V.vaultChars)], [t('vc.vaultLinks'), fmt(V.vaultLinks)], [t('cc.days'), t('rec.days', { n: fmt(V.activeDays) })], [t('cc.peak'), hourName(V.peakHour)], [t('vc.folder'), esc(V.favFolder || '-')]]);

    const heat = S.heat;
    const heatBody = heat.max
      ? `<p class="t-sub">${t('stats.heatmapSub')}</p><div class="heat">${heat.grid.map((row, w) => `<div class="lab">${wd(w)}</div>` + row.map((n, h) => `<div class="cell" style="--a:${(n ? 0.15 + (n / heat.max) * 0.85 : 0).toFixed(2)}" title="${t('stats.heatCell', { day: wd(w), hour: h, n })}"></div>`).join('')).join('')}</div>
        <div class="heathours"><span></span>${Array.from({ length: 24 }, (_, h) => `<span>${h % 6 === 0 ? h : ''}</span>`).join('')}</div>`
      : `<p class="t-sub">${t('stats.heatEmpty')}</p>`;

    // 고양이의 가계부: 식비 · 품위 유지비 · 유흥비 (· 기타). 항목마다 LEDGER_SHOWN 줄, 전부는 팝업에서
    const L = S.ledger;
    const CAT_ICON = { food: 'ricebowl', dignity: 'ribbon', fun: 'paw', etc: 'gift' };
    // '?' = 구매 목록이 잘려 어디 썼는지 모르는 예전 코인 (core/stats.js 의 untracked)
    const itemName = (x) => (x.key === '?' ? t('ledger.untracked') : x.kind === 'motion' ? t('motion.' + x.key) : x.kind ? t('item.' + x.key) : t('ledger.gone', { key: x.key })); // 2.0.0 전에 산 모션도 가계부에는 남는다
    const ledgerLi = (x) => `<li><span class="ledger-nm">${esc(itemName(x))}</span>${x.count > 1 ? `<span class="ledger-x">×${x.count}</span>` : ''}<span class="ledger-dots"></span><span class="ledger-amt">${fmt(x.total)}</span></li>`;
    const ledgerCats = (every) => L.cats.map((c) => `<div class="ledger-cat">
          <div class="ledger-head">${icon(PixelArt.has(CAT_ICON[c.cat]) ? CAT_ICON[c.cat] : 'gift', 18)}<b>${t('ledger.' + c.cat)}</b><span class="muted">${t('ledger.' + c.cat + 'Sub')}</span><span class="ledger-sum">${fmt(c.total)}</span></div>
          <ul>${(every ? c.items : c.items.slice(0, LEDGER_SHOWN)).map(ledgerLi).join('')}${!every && c.items.length > LEDGER_SHOWN ? `<li class="ledger-more">${t('ledger.more', { n: c.items.length - LEDGER_SHOWN })}</li>` : ''}</ul>
        </div>`).join('');
    const ledgerTotal = `<div class="ledger-total"><b>${t('ledger.total')}</b><span class="muted">${t('ledger.count', { n: L.count })}</span><span class="ledger-sum">${fmt(L.total)}</span></div>`;
    ledgerFull = L.count ? `<div class="panel ledger">${ledgerCats(true)}${ledgerTotal}</div>` : '';
    const ledgerBody = L.count ? `<div class="ledger">${ledgerCats(false)}${ledgerTotal}</div>${L.cats.some((c) => c.items.length > LEDGER_SHOWN) ? `<button class="btn small" data-act="ledgerMore">${t('rec.ledgerAll')}</button>` : ''}` : `<p class="t-sub">${t('ledger.empty')}</p>`;

    const xpBody = `${table([[t('stats.usageXp'), fmt(g ? g.usageXp : 0)], [t('stats.bonusXp'), fmt(g ? g.bonusXp : 0)], [`<b>${t('stats.total')}</b>`, `<b>${fmt(g ? g.xp : 0)}</b>`]])}
      <p class="t-sub">${t('stats.formula', { c: D.formula.CHARS_PER_XP, l: D.formula.XP_PER_LINK, n: D.formula.XP_PER_NOTE, s: D.formula.XP_PER_SESSION })}</p>
      <h3>${t('home.recentXp')}</h3>${D.game.recentBonus.length ? `<ul class="feed">${D.game.recentBonus.map((b) => `<li><span>${esc(why(b))}</span><span class="xp-plus">+${fmt(b.xp)} XP</span></li>`).join('')}</ul>` : `<p class="t-sub">${t('home.recentXpEmpty')}</p>`}`;
    const more = `<div class="acc wideall">${[
      ['dash', t('rec.dash'), t('rec.dashSum', { n: fmt(dash.month.o), c: fmt(dash.month.coins) }), dashBody],
      ['vault', t('rec.vault'), t('rec.vaultSum', { n: fmt(V.notes), l: fmt(V.vaultLinks) }), vaultBody],
      ['heat', t('rec.heat'), heat.max ? t('rec.heatSum', { h: hourName(V.peakHour) }) : t('stats.heatEmpty'), heatBody],
      ['ledger', t('rec.ledger'), t('rec.ledgerSum', { n: fmt(L.total) }), ledgerBody],
      ['xp', t('rec.xp'), g ? (g.levelCeil > g.xp ? t('rec.xpSum', { lv: g.level, xp: fmt(g.levelCeil - g.xp) }) : `Lv.${g.level}`) : t('home.reading'), xpBody],
    ].map((x) => accRow('rec', ...x)).join('')}</div>`;
    const comfort = `<button class="box insight wideall" data-act="comfort" title="${esc(t('stats.comfortHint'))}"><canvas class="pixel" data-stage="${stageNow()}" data-acc="${esc(D.settings.accessory || 'none')}" data-mood="active"></canvas><span class="insight-txt">${esc(insightLine || (insightLine = T.line('comfort')))}</span></button>`;
    return `<div class="page rec">${recent}${total}${ach}${more}${comfort}</div>`;
  },

  // 설정: 닫힌 줄에 지금 값, 펼치면 그 묶음의 모든 것
  settings() {
    const s = D.settings;
    const sw = (key, on, off) => `<label class="switch"><input type="checkbox" data-key="${key}" ${on ? 'checked' : ''} ${off ? 'disabled' : ''}><span></span></label>`;
    const field = (label, ctl, sub = '', cls = '') => `<div class="field ${cls}"><div class="lbl">${label}${sub ? `<small>${sub}</small>` : ''}</div>${ctl}</div>`;
    const btn = (act, label, name, cls = '') => `<button class="btn small ${cls}" data-act="${act}" aria-label="${esc(name)} ${esc(label)}">${label}</button>`;
    const num = (key, min, max) => `<div class="inline"><input type="number" min="${min}" max="${max}" step="5" data-key="${key}" value="${s[key]}">${t('set.minutes')}</div>`;

    // 글자를 셀 폴더 (볼트 맨 윗단 폴더. 하위 폴더는 펼쳐서 따로 뺄 수 있다, 1.6.0). 위 폴더가 빠져 있으면 아래는 손댈 수 없게 둔다
    const ex = new Set(s.excludedProjects || []);
    const subsOf = (p) => (D.subfolders && D.subfolders[p.id]) || [];
    const subRows = (p) => {
      const off = [p.excluded];
      return subsOf(p).map((f) => {
        const parentOff = off[f.depth];
        off[f.depth + 1] = parentOff || ex.has(f.id);
        return `<label class="sub" style="padding-left:${14 + f.depth * 14}px"><input type="checkbox" data-project="${esc(f.id)}" ${ex.has(f.id) ? '' : 'checked'} ${parentOff ? 'disabled' : ''}><span>${esc(f.name)}</span></label>`;
      }).join('');
    };
    const subToggle = (p) => {
      const n = subsOf(p).length;
      if (!n) return '';
      const open = subOpen.has(p.id);
      return `<button class="btn ghost sub-toggle" data-act="subfolders" data-id="${esc(p.id)}">${open ? t('set.subLess') : t('set.subMore', { n: fmt(n) })}</button>` + (open ? subRows(p) : '');
    };
    const projRow = (p) => `<label><input type="checkbox" data-project="${esc(p.id)}" ${p.excluded ? '' : 'checked'}><span>${esc(p.root ? t('set.rootFolder') : p.label || t('set.goneFolder'))}</span><small>${t('set.projectItem', { n: fmt(p.chars), date: p.last ? new Date(p.last).toLocaleDateString(locale()) : '-' })}</small></label>` + subToggle(p);
    const more = D.projects.length - PROJECTS_SHOWN;
    const projects = D.projects.length
      ? (projectsOpen ? D.projects : D.projects.slice(0, PROJECTS_SHOWN)).map(projRow).join('') + (more > 0 ? `<button class="btn ghost more" data-act="projectsMore">${projectsOpen ? t('set.projectsLess') : t('set.projectsMore', { n: more })}</button>` : '')
      : `<p class="muted">${t('set.noProjects')}</p>`;
    const foldBtn = (id, name) => {
      const label = t(setFold.has(id) ? 'set3.fold' : 'set3.pick');
      return `<button class="btn small" data-set-fold="${id}" aria-expanded="${setFold.has(id)}" aria-label="${esc(name)} ${esc(label)}">${label}</button>`;
    };

    const goal = D.goal || { on: true, unit: 'words', target: 300 };
    const focusMin = (D.focus && D.focus.min) || 25;
    const step = scaleStep(s.scale);
    const bub = !s.bubblesEnabled;
    const themeNow = themeOf(s.theme);
    const LANG = { ko: '한국어', en: 'English', zh: '中文', ru: 'Русский' };

    const body = {
      cat: () => field(t('set.name'), `<input type="text" data-key="petName" value="${esc(s.petName)}" maxlength="12">`)
        + field(t('set.size'), `<div class="inline"><input type="range" list="scale-ticks" min="1" max="5" step="1" data-key="scale" value="${step}"><b id="scale-v">${t('set.sizeStep', { n: step })}</b></div><datalist id="scale-ticks"><option value="1"></option><option value="2"></option><option value="3"></option><option value="4"></option><option value="5"></option></datalist>`)
        + field(t('set3.show'), sw('showPet', s.showPet !== false), t('set3.showSub'))
        + field(t('set3.autoFeed'), sw('autoFeed', !!s.autoFeed), t('set3.autoFeedSub'))
        + field(t('set.motions'), foldBtn('motions', t('set.motions')), t('set3.motionsSub'))
        + (setFold.has('motions') ? `<div class="fold" id="set-motions">${field(t('set.setMotions'), sw('setMotionsOn', s.setMotionsOn !== false), t('set.setMotionsSub'))}<div class="mgroups">${motionGroups()}</div></div>` : '')
        + ('lowPower' in s ? field(t('set.lowPower'), sw('lowPower', s.lowPower), t('set.lowPowerSub')) : '')
        + field(t('set3.place'), btn('position', t('set3.placeBtn'), t('set3.place'))),
      goal: () => field(t('set3.goalOn'), `<label class="switch"><input type="checkbox" data-goal-on ${goal.on ? 'checked' : ''}><span></span></label>`, t('set3.goalOnSub', { coins: 100 }))
        + (goal.on ? field(t('goal.setUnit'), `<select data-goal-unit-sel><option value="words" ${goal.unit === 'words' ? 'selected' : ''}>${t('goal.unit.words')}</option><option value="chars" ${goal.unit === 'chars' ? 'selected' : ''}>${t('goal.unit.chars')}</option></select>`, t('set3.unitSub'), 'kid')
          + field(t('goal.setTarget'), `<div class="inline"><input type="number" min="10" max="${GOAL_MAX[goal.unit]}" step="10" data-goal-target value="${goal.target}">${t('goal.unit.' + goal.unit)}</div>`, '', 'kid') : '')
        + field(t('focus.setLen'), `<select data-key="focusMin">${[15, 25, 50].map((m) => `<option value="${m}" ${m === focusMin ? 'selected' : ''}>${t('focus.menuLen', { m })}</option>`).join('')}</select>`)
        + field(t('focus.cycle'), sw('focusCycle', s.focusCycle === true), t('focus.cycleDesc'))
        + field(t('set3.folders'), foldBtn('folders', t('set3.folders')), t('set3.foldersSub'))
        + (setFold.has('folders') ? `<div class="fold" id="set-projects"><p class="t-sub">${t('set3.foldersHow')}</p><div class="projects">${projects}</div></div>` : ''),
      talk: () => field(t('set.bubbles'), sw('bubblesEnabled', s.bubblesEnabled), t('set.bubblesSub'))
        + field(t('set.chatter'), sw('chatter', s.chatter, bub), t('set3.chatterSub'), `kid ${bub ? 'off' : ''}`)
        + field(t('set3.tips'), sw('aiTips', s.aiTips !== false, bub), t('set3.tipsSub'), `kid ${bub ? 'off' : ''}`)
        + field(t('set3.sound'), sw('soundEnabled', s.soundEnabled), t('set3.soundSub')),
      life: () => field(t('set.lunch'), `<div class="inline"><input type="time" data-key="lunchTime" value="${esc(s.lunchTime)}">${sw('lunchEnabled', s.lunchEnabled)}</div>`)
        + field(t('set.dinner'), `<div class="inline"><input type="time" data-key="dinnerTime" value="${esc(s.dinnerTime)}">${sw('dinnerEnabled', s.dinnerEnabled)}</div>`)
        + field(t('set.rest'), num('restAfterMin', 15, 600), t('set.restSub'))
        + field(t('set.sleepy'), num('sleepyAfterMin', 5, 600), t('set.sleepySub'))
        + field(t('set.sleep'), num('sleepAfterMin', 10, 1440), t('set.sleepySub'))
        + field(t('set.bedtime'), `<input type="time" data-key="bedtime" value="${esc(s.bedtime)}">`, t('set3.bedSub'))
        + field(t('set.lateNight'), sw('lateNightEnabled', s.lateNightEnabled), t('set.lateNightSub'), 'kid'),
      extra: () => field(t('set.friendsOn'), sw('friendsOn', s.friendsOn !== false), t('set3.friendsSub'))
        + field(t('set.workshopOn'), sw('workshopOn', s.workshopOn !== false), t('set3.workshopSub'))
        + field(t('home.customize'), btn('homeLayout', t('set3.pick'), t('home.customize')), t('set3.homeSub'))
        + field(t('set3.theme'), `<div class="theme-picks">${THEMES.map((k) => `<button class="theme-pick ${themeNow === k ? 'on' : ''}" data-theme-pick="${k}" aria-pressed="${themeNow === k}">${k === 'auto' ? `<i class="sw sw-auto"></i>` : `<i class="sw" style="background:${THEME_SWATCH[k][0]}"><b style="background:${THEME_SWATCH[k][1]}"></b></i>`}${t('theme.' + k)}</button>`).join('')}</div>`, t('set3.themeSub'), 'theme-field')
        + field(t('set.language'), `<select data-key="language">${Object.entries(LANG).map(([k, l]) => `<option value="${k}" ${s.language === k ? 'selected' : ''}>${l}</option>`).join('')}</select>`),
      help: () => field(t('set3.welcome'), btn('welcome', t('set3.again'), t('set3.welcome')))
        + field(t('set3.news'), btn('whatsNew', t('set3.see'), t('set3.news')))
        + field(t('obs.feedback'), btn('feedback', t('obs.feedbackBtn'), t('obs.feedback')), t('obs.feedbackDesc'))
        + (s.devMode ? field(t('dev.events'), `<div class="actions">${['fetch', 'bird', 'guest', 'rare'].filter((k) => (k === 'guest' ? frOn() : wsOn())).map((k) => `<button class="btn small" data-dev-event="${k}">${t('dev.ev.' + k)}</button>`).join('')}</div>`, t('dev.eventsSub')) : '')
        + field(t('set.resetLbl'), btn('resetAsk', t('set.resetBtn'), t('set.resetLbl'), 'danger'), t('set.resetSub'))
        + `<div id="reset-box" hidden><p class="t-sub">${t('set.resetType', { phrase: esc(t('set.resetPhrase')) })}</p><input type="text" id="reset-input" autocomplete="off" spellcheck="false" placeholder="${esc(t('set.resetPhrase'))}"></div>
          <p class="t-sub">${t('set.disclaimer')}</p>`,
    };
    const at = (on, time) => (on ? time : t('sum.off'));
    const sum = {
      cat: t(s.showPet === false ? 'sum.catOff' : 'sum.cat', { name: s.petName, n: step }),
      goal: t(goal.on ? 'sum.goal' : 'sum.goalOff', { n: goalAmount(goal.target), m: focusMin }),
      talk: `${t(s.bubblesEnabled ? 'sum.bubOn' : 'sum.bubOff')}, ${t(s.soundEnabled ? 'sum.sndOn' : 'sum.sndOff')}`,
      life: t('sum.life', { l: at(s.lunchEnabled, s.lunchTime), d: at(s.dinnerEnabled, s.dinnerTime), b: s.bedtime }),
      extra: t('sum.extra', { t: t('theme.' + themeNow), l: LANG[s.language] || LANG.ko }),
      help: t('sum.help'),
    };
    return `<div class="page"><div class="acc">${Object.keys(body).map((k) => accRow('set', k, t('set3.g.' + k), esc(sum[k]), accOpen.set === k ? body[k]() : '')).join('')}</div></div>`;
  },
};

// 업적 보상 한 줄: 밥·간식은 "이름 ×개수", 악세사리·모션은 도트 아이콘과 이름
// noCoins = 예전 기록으로 소급 달성해서 코인 보상을 건너뛴 업적
function achReward(r, noCoins) {
  if (!r) return '';
  if (r.food) return Object.entries(r.food).map(([k, n]) => `${icon(k, 14)}<span>${esc(t('item.' + k))} ×${n}</span>`).join(' ');
  if (r.coins && noCoins) return `${icon('coin', 14)}<span><s>${t('ach.coinsN', { n: fmt(r.coins) })}</s></span><small>${t('ach.coinsRetro')}</small>`;
  if (r.coins) return `${icon('coin', 14)}<span>${t('ach.coinsN', { n: fmt(r.coins) })}</span>`;
  const isMotion = D.shop.motion.some((m) => m.key === r.item);
  return `${icon(isMotion ? 'sparkle' : PixelArt.has(r.item) ? r.item : 'ribbon', 14)}<span>${esc(t((isMotion ? 'motion.' : 'item.') + r.item))}</span><small>${t(isMotion ? 'shop.motion' : 'shop.acc')}</small>`;
}

function progressOf(a) {
  return a.progress ? Math.min(1, a.progress[0] / Math.max(1, a.progress[1])) : 0;
}

function renderView() {
  paintView(tabHtml());
}

// 지금 화면에 그려 둔 탭과 그 글. 데이터가 와도 이 탭이 보여 주는 게 그대로면 다시 그리지 않는다
let viewHtml = null;
let viewTab = null;
let viewStale = false; // 입력하는 중이라 미뤄 둔 다시 그리기가 있다

// 나란한 두 칸(집중 · 고양이)의 다섯 줄을 서로 맞춘다: 줄마다 더 높은 쪽의 높이를 둘 다 쓴다
function alignPairs(view) {
  for (const pair of $$('.pair', view)) {
    pair.style.removeProperty('--rows');
    const tiles = [...pair.children].map((el) => [...el.children].map((row) => row.getBoundingClientRect().height));
    const rows = tiles[0].map((_, i) => Math.max(...tiles.map((hs) => hs[i] || 0)));
    if (rows.some((h) => h > 0)) pair.style.setProperty('--rows', rows.map((h) => `${h}px`).join(' '));
  }
}
// 칸 너비가 바뀌면 글이 다른 데서 접히므로 다시 잰다 (숨어 있다가 보일 때도)
let pairWidth = 0;
if (typeof ResizeObserver === 'function')
  new ResizeObserver(() => {
    const view = $('#view');
    if (view.clientWidth === pairWidth) return;
    pairWidth = view.clientWidth;
    alignPairs(view);
  }).observe($('#view'));

function paintView(html) {
  const view = $('#view');
  // 같은 화면을 다시 그릴 때: 스크롤 자리와 누르고 있던 단추를 기억해 둔다 (체크 · 재생 뒤에도 키보드로 이어서)
  const keep = viewTab === tab ? { y: view.scrollTop, sy: sheet && sheet === sheetPainted ? ($('.sheet-b', view) || {}).scrollTop : 0, f: focusKey(view) } : null;
  heroHome.prepend(hero.canvas); // 고양이 그림은 하나뿐이라 지우기 전에 머리로 돌려놓는다
  view.innerHTML = html;
  const slot = $('#cat-slot', view);
  if (slot) slot.appendChild(hero.canvas);
  view.dataset.tab = tab;
  alignPairs(view);
  document.body.dataset.group = groupOf(tab);
  sheetPainted = tab === 'home' ? sheet : null;
  $('.top').inert = !!sheetPainted;
  viewHtml = html;
  viewTab = tab;
  viewStale = false;
  // 팝업·미리보기·첫 화면처럼 #view 밖에서 아직 붙어 있는 그림은 계속 움직이게 둔다 (방금 지운 탭 그림만 뺀다)
  minis = [...$$('canvas[data-stage]', view).map(mini), ...minis.filter((m) => m.canvas.isConnected && !view.contains(m.canvas))];
  bindView(view);
  bindLp(view);
  drawLpArt(view);
  labelFields(view);
  mountGraph(view);
  celebrate(view);
  supportAskSeen(view);
  if (keep) {
    view.scrollTop = keep.y;
    const sb = $('.sheet-b', view);
    if (sb && keep.sy) sb.scrollTop = keep.sy;
    const el = keep.f && document.activeElement === document.body && $(keep.f, view);
    if (el) el.focus({ preventScroll: true });
  }
}
// 지금 포커스가 있는 단추를 다시 찾을 이름 (data-* 하나로)
function focusKey(view) {
  const a = document.activeElement;
  if (!a || !view.contains(a)) return null;
  const at = [...a.attributes].filter((x) => x.name.startsWith('data-')).map((x) => `[${x.name}="${CSS.escape(x.value)}"]`).join('');
  return at ? (a.closest('.sheet') ? '.sheet ' : a.closest('.home') ? '.home ' : '') + at : null;
}

// 2.9.0: 홈에서 무언가 막 끝났으면 그 칸이 한 번 반짝인다 (오늘 목표를 채움 · 집중을 마침 · 퀘스트를 깸).
// 고양이를 보고 있지 않아도 알 수 있게. 홈을 그릴 때마다 지난번과 비교하고, 다른 탭에 있다가 돌아와도 한 번은 보인다
let celeLast = null;
function celebrate(view) {
  if (tab !== 'home' || !D) return;
  const now = {
    goal: !!(D.goal && D.goal.on && D.goal.done),
    focusAt: (D.focus && D.focus.total && D.focus.total.lastAt) || 0,
    quests: new Set((D.game.quests || []).filter((q) => q.done).map((q) => q.id)),
  };
  const prev = celeLast;
  celeLast = now;
  if (!prev) return; // 처음 그릴 때는 비교할 게 없다
  const flash = (el) => {
    if (!el) return;
    el.classList.remove('celebrate');
    void el.offsetWidth; // 애니메이션을 처음부터
    el.classList.add('celebrate');
    el.addEventListener('animationend', () => el.classList.remove('celebrate'), { once: true });
  };
  if (now.goal && !prev.goal) flash($('.t-goal', view));
  if (now.focusAt > prev.focusAt) flash($('.t-focus', view));
  for (const id of now.quests) if (!prev.quests.has(id)) flash($(`#hs-quests [data-qid="${CSS.escape(id)}"]`, view) || $('.t-quests', view));
}

const typingIn = (root) => {
  const a = document.activeElement;
  return !!a && ['INPUT', 'SELECT', 'TEXTAREA'].includes(a.tagName) && (!root || root.contains(a));
};

// 새 데이터가 왔을 때: 지금 탭의 글이 바뀌었을 때만 다시 그린다 (깜빡임·움직이던 그림·떠 있던 설명을 지키려고)
function refreshView() {
  if (!isTab(tab)) return;
  const html = tabHtml();
  if (html === viewHtml && viewTab === tab) {
    viewStale = false;
    return;
  }
  // 무언가 입력하는 중이면 끝날 때(포커스가 빠질 때)까지 미룬다. 노트 지도에서 노드 · 화면을 끄는 중에도 놓을 때까지 (2.9.0)
  if (typingIn() || graphSim.drag || graphSim.pan || lpDragLock) {
    viewStale = true;
    return;
  }
  const y = $('#view').scrollTop;
  paintView(html);
  $('#view').scrollTop = y;
}
$('#view').addEventListener('focusout', () => {
  setTimeout(() => viewStale && !typingIn() && D && refreshView(), 0);
});

// 설정 줄(.field)의 이름표를 그 줄의 입력칸·스위치·슬라이더 이름으로 이어 준다 (화면 읽기 프로그램용)
let fieldSeq = 0;
function labelFields(root) {
  for (const f of $$('.field', root)) {
    const lbl = $('.lbl', f);
    if (!lbl) continue;
    if (!lbl.id) lbl.id = 'fl-' + ++fieldSeq;
    for (const el of $$('input, select', f)) if (!el.hasAttribute('aria-label') && !el.hasAttribute('aria-labelledby')) el.setAttribute('aria-labelledby', lbl.id);
  }
}

// 끈 기능의 탭 (2.2.0): 친구 · 공방은 설정에서 끄면 숨는다
const tabHidden = (t) => (t === 'friends' && !frOn()) || (t === 'workshop' && !wsOn()) || (t === 'more' && !frOn() && !wsOn());
// 탭이 아닌 속 함수 (__ 로 시작) 와 숨은 탭은 탭으로 치지 않는다
const isTab = (t) => typeof TABS[t] === 'function' && !t.startsWith('__') && !tabHidden(t);

function setTab(t) {
  // '새로 생긴 것' 말풍선 링크: 홈을 열고 창을 띄운다
  if (t === 'whatsnew') {
    setTab('home');
    return noticeDue() ? showNotice() : showWhatsNew();
  }
  // 퀘스트는 홈의 시트다 (트레이 메뉴·말풍선 링크가 'quests' 로 부른다)
  sheet = t === 'quests' ? t : null;
  if (sheet) t = 'home';
  if (GROUPS[t]) t = [groupLast[t], ...GROUPS[t]].find((k) => k && isTab(k));
  if (!isTab(t)) t = 'home';
  if (t !== tab) {
    // 화면을 옮기면 잠깐 들고 있던 것을 내려놓는다: 방금 체크한 할 일 · NEW 표시 · 입어 보던 옷
    todoKept.clear();
    freshHold.clear();
    tryKey = null;
  }
  tab = t;
  if (SUBTABS[groupOf(t)] && !SUB_OF[t]) groupLast[groupOf(t)] = t;
  insightLine = null;
  bookLine = null;
  try {
    history.replaceState(null, '', '#' + t);
  } catch {
    // [옵시디언] iframe(about:blank)에서는 주소를 못 바꿀 수 있다
  }
  renderTop();
  renderView();
  $('#view').scrollTop = 0;
  if (sheet) {
    window.focus(); // 말풍선 · 메뉴에서 왔으면 키보드(Esc)가 아직 하우스 밖에 있다
    $('.sheet').focus({ preventScroll: true });
  }
}

// ---------- 동작 ----------

async function apply(p) {
  if (p && p.error) toast(p.error, 'bang');
  if (p) D = p;
  renderTop();
}

// 설정 숫자 칸 값 고르기. 못 쓰는 값이면 null (칸은 저장된 값으로 되돌린다)
// 졸림은 잠보다 늦을 수 없다: 졸림을 잠보다 길게 치면 잠 시간으로, 잠을 졸림보다 짧게 치면 졸림 시간으로 맞춘다
function checkNumber(el, key) {
  const raw = String(el.value).trim();
  const n = Number(raw);
  if (!raw || !isFinite(n)) {
    el.value = D.settings[key];
    return null;
  }
  const min = el.min !== '' ? Number(el.min) : -Infinity;
  const max = el.max !== '' ? Number(el.max) : Infinity;
  let v = Math.round(Math.max(min, Math.min(max, n)));
  if (key === 'sleepyAfterMin' && isFinite(D.settings.sleepAfterMin)) v = Math.min(v, D.settings.sleepAfterMin);
  if (key === 'sleepAfterMin' && isFinite(D.settings.sleepyAfterMin)) v = Math.max(v, D.settings.sleepyAfterMin);
  el.value = v;
  return v === D.settings[key] ? null : v;
}

function bindView(view) {
  $$('[data-act]', view).forEach((b) => b.addEventListener('click', () => act(b.dataset.act, b)));
  $$('[data-sub]', view).forEach((b) => b.addEventListener('click', () => { setTab(b.dataset.sub); const n = $(`[data-sub="${b.dataset.sub}"]`); if (n) n.focus({ preventScroll: true }); }));
  // 누르는 카드(동네 친구)는 키보드로도 고르고 Enter·Space 로 누른다
  $$('[data-fr-card]', view).forEach((el) => {
    el.tabIndex = 0;
    el.setAttribute('role', 'button');
    el.addEventListener('keydown', (e) => {
      if ((e.key === 'Enter' || e.key === ' ') && e.target === el) {
        e.preventDefault();
        el.click();
      }
    });
  });

  const keepScroll = () => {
    const y = $('#view').scrollTop;
    renderView();
    $('#view').scrollTop = y;
  };
  // 누르면 그 칸에 입고, 이미 입은 걸 누르면 벗는다
  $$('[data-item]', view).forEach((el) =>
    el.addEventListener('click', async () => {
      const it = D.game.items.find((x) => x.key === el.dataset.item);
      if (!it || !it.slot) return;
      tryKey = null;
      const wearing = (D.settings.outfit || {})[it.slot] === it.key;
      await apply(await pet.set({ outfit: { [it.slot]: wearing ? null : it.key } }));
      if (!wearing) hero.play((D.motion.lists.wear || [])[0] || 'happy');
      toast(wearing ? t('ward.tookOff', { name: it.name }) : t('ward.worn', { name: it.name }), wearing ? 'check' : it.key);
      keepScroll();
    }),
  );
  // 꾸미기의 칩과 입어 보기
  $$('[data-dress-tab]', view).forEach((el) =>
    el.addEventListener('click', () => {
      dressTab = el.dataset.dressTab;
      ownShown = OWN_STEP;
      newShown = NEW_STEP;
      tryKey = null;
      keepScroll();
    }),
  );
  $$('[data-try]', view).forEach((el) =>
    el.addEventListener('click', () => {
      tryKey = el.dataset.try && el.dataset.try !== tryKey ? el.dataset.try : null;
      keepScroll();
    }),
  );
  // 털색 · 귀 · 꼬리
  for (const [attr, key] of [['furPick', 'fur'], ['earPick', 'ears'], ['tailPick', 'tail']]) {
    $$(`[data-${key === 'ears' ? 'ear' : key}-pick]`, view).forEach((el) =>
      el.addEventListener('click', async () => {
        await apply(await pet.set({ [key]: el.dataset[attr] }));
        toast(t('toast.saved'));
        keepScroll();
      }),
    );
  }
  // 접힌 줄 펼치기. 위의 줄이 접히면서 누른 줄이 화면 밖으로 밀려나지 않게 제자리에 붙잡는다
  $$('[data-fold-row]', view).forEach((el) =>
    el.addEventListener('click', () => {
      const [group, id] = el.dataset.foldRow.split(':');
      const y = el.getBoundingClientRect().top;
      accOpen[group] = accOpen[group] === id ? null : id;
      renderView();
      const now = $(`[data-fold-row="${group}:${id}"]`);
      if (now) $('#view').scrollTop += now.getBoundingClientRect().top - y;
    }),
  );
  $$('[data-set-fold]', view).forEach((el) =>
    el.addEventListener('click', () => {
      const k = el.dataset.setFold;
      if (setFold.has(k)) setFold.delete(k);
      else setFold.add(k);
      keepScroll();
    }),
  );
  $$('[data-set-open]', view).forEach((el) => el.addEventListener('click', () => openSetting(el.dataset.setOpen)));
  $$('[data-ach-tab]', view).forEach((el) =>
    el.addEventListener('click', () => {
      achTab = el.dataset.achTab;
      keepScroll();
    }),
  );
  // 보물 공방 ↔ 보물 상자. 서로 길이가 달라서 맨 위부터 보여 준다
  $$('[data-ws-page]', view).forEach((el) =>
    el.addEventListener('click', () => {
      wsPage = el.dataset.wsPage;
      renderView();
      $('#view').scrollTop = 0;
    }),
  );
  // 인벤토리 장난감 꺼내기. 이미 놀고 있으면 main 쪽 startPlay 가 놀이를 끝낸다
  $$('[data-play]', view).forEach((el) =>
    el.addEventListener('click', async () => {
      const key = el.dataset.play;
      const r = await pet.play(key);
      if (r && r.on) toast(t('inv.played', { name: t('item.' + key) }), key);
      else if (r && r.stopped) toast(t('inv.stopped'), 'check');
      else toast(t('inv.noPlay'), 'paw');
    }),
  );
  $$('[data-unwear]', view).forEach((el) =>
    el.addEventListener('click', async () => {
      await apply(await pet.set({ outfit: { [el.dataset.unwear]: null } }));
      keepScroll();
    }),
  );
  $$('[data-outfit-save]', view).forEach((el) =>
    el.addEventListener('click', async () => {
      const i = Number(el.dataset.outfitSave);
      const saves = [...(D.settings.outfitSaves || [null, null, null])];
      saves[i] = { ...(D.settings.outfit || {}) };
      await apply(await pet.set({ outfitSaves: saves }));
      toast(t('ward.saved', { n: i + 1 }), 'check');
      keepScroll();
    }),
  );
  // 저장한 코디 지우기 (그 칸이 다시 비어 있음이 된다)
  $$('[data-outfit-del]', view).forEach((el) =>
    el.addEventListener('click', async () => {
      const i = Number(el.dataset.outfitDel);
      const saves = [...(D.settings.outfitSaves || [null, null, null])];
      if (!saves[i]) return;
      saves[i] = null;
      await apply(await pet.set({ outfitSaves: saves }));
      toast(t('ward.deleted', { n: i + 1 }), 'check');
      keepScroll();
    }),
  );
  $$('[data-outfit-load]', view).forEach((el) =>
    el.addEventListener('click', async () => {
      const o = (D.settings.outfitSaves || [])[Number(el.dataset.outfitLoad)];
      if (!o) return;
      // 저장한 코디로 통째로 갈아입는다 (그사이 못 입게 된 건 빠진다)
      await apply(await pet.set({ outfit: o, replace: true }));
      hero.play((D.motion.lists.wear || [])[0] || 'happy');
      toast(t('ward.loaded', { n: Number(el.dataset.outfitLoad) + 1 }), 'sparkle');
      keepScroll();
    }),
  );
  // 동네 친구 카드: 누르면 TMI 펼치기, 부르기 버튼
  $$('[data-fr-card]', view).forEach((el) =>
    el.addEventListener('click', (e) => {
      if (e.target.closest('button')) return;
      friendOpen = friendOpen === el.dataset.frCard ? null : el.dataset.frCard;
      keepScroll();
    }),
  );
  $$('[data-fr-gift]', view).forEach((el) => el.addEventListener('click', () => openFriendGift(el.dataset.frGift)));
  $$('[data-fr-call]', view).forEach((el) =>
    el.addEventListener('click', async () => {
      const r = await pet.friendCall(el.dataset.frCall);
      if (r && r.data) await apply(r.data);
      if (r && r.result && !r.result.error) toast(t('fr.called', { name: t('fr.' + el.dataset.frCall + '.name') }), 'paw');
      renderView();
    }),
  );
  // 세트 카드의 '전용 모션' 버튼 (옷장 카드를 눌러 입는 것과 겹치지 않게 막는다)
  $$('[data-setmo]', view).forEach((el) =>
    el.addEventListener('click', (e) => {
      e.stopPropagation();
      openSetMotions(el.dataset.setmo);
    }),
  );
  $$('[data-toy-demo]', view).forEach((el) => el.addEventListener('click', () => openToyDemo(el.dataset.toyDemo)));
  $$('[data-theme-pick]', view).forEach((el) =>
    el.addEventListener('click', async () => {
      D.settings.theme = el.dataset.themePick;
      applyTheme();
      await apply(await pet.set({ theme: el.dataset.themePick }));
      refreshView(); // 고른 테마 단추를 바로 칠한다
    }),
  );
  $$('input[data-key]', view).forEach((el) => {
    const key = el.dataset.key;
    const ev = el.type === 'range' || el.type === 'text' ? 'input' : 'change';
    el.addEventListener(ev, async () => {
      if (key === 'scale') $('#scale-v').textContent = t('set.sizeStep', { n: el.value });
      if (key === '__login') return apply(await pet.setLogin(el.checked));
      if (key === '__mute') {
        await apply(await pet.set({ soundEnabled: !el.checked }));
        return toast(t(el.checked ? 'toast.muted' : 'toast.unmuted'), el.checked ? 'bellOff' : 'bell');
      }
      let value = el.type === 'checkbox' ? el.checked : el.type === 'number' || el.type === 'range' ? Number(el.value) : el.value;
      if (key === 'petName' && !String(value).trim()) return;
      // 숫자 칸: 비웠거나 숫자가 아니면 원래 값으로 되돌리고, 칸의 최소·최대 안으로 맞춘다
      if (el.type === 'number') {
        value = checkNumber(el, key);
        if (value == null) return;
      }
      // 시각 칸: 'HH:MM' 이 아니면(지웠거나 덜 쳤으면) 원래 값으로
      if (el.type === 'time' && !/^([01]\d|2[0-3]):[0-5]\d$/.test(value)) {
        el.value = D.settings[key] || '';
        return;
      }
      // 슬라이더는 끄는 동안 계속 바뀌니까 조금 모았다가 보낸다 (창 크기까지 따라 바뀐다)
      const wait = el.type === 'text' ? 400 : el.type === 'range' ? 150 : 0;
      clearTimeout(el._t);
      el._t = setTimeout(async () => {
        await apply(await pet.set({ [key]: value }));
        if (el.type !== 'text' && el.type !== 'range') toast(t('toast.saved'));
      }, wait);
    });
  });

  $$('[data-buy]', view).forEach((el) =>
    el.addEventListener('click', async () => {
      const key = el.dataset.buy;
      const it = [...D.shop.acc, ...D.shop.food, ...D.shop.toy, ...(D.shop.star || [])].find((x) => x.key === key);
      const r = await pet.buy(key);
      if (r.payload) await apply(r.payload);
      if (r.ok) {
        hero.play('happy');
        const name = it && it.kind === 'fur' ? t('fur.' + it.fur) : t('item.' + key);
        // 입어 보다가 산 것은 그대로 입고 있는다
        if (el.dataset.buyWear && it) {
          tryKey = null;
          await apply(await pet.set(it.kind === 'fur' ? { fur: it.fur } : { outfit: { [it.slot]: it.key } }));
        }
        toast(t('toast.bought', { name }), it && it.stars ? 'star' : key);
      } else if (r.reason === 'level') toast(t('toast.needLevel', { n: it.level }), 'lock');
      else if (r.reason === 'coins') toast(t('toast.needCoins'), 'coin');
      else if (r.reason === 'stars') toast(t('toast.needStars'), 'star');
      renderView();
    }),
  );

  // 업적 거르기
  $$('[data-ach-filter]', view).forEach((el) =>
    el.addEventListener('click', () => {
      achFilter = el.dataset.achFilter;
      renderView();
    }),
  );
  // 업적 묶음으로 바로 가기. 고르고 나면 다시 '묶음으로 가기' 로 돌려 둔다
  const achJump = $('#ach-jump', view);
  if (achJump)
    achJump.addEventListener('change', () => {
      const el = document.getElementById('ach-' + achJump.value);
      if (el) el.scrollIntoView({ block: 'start' });
      achJump.value = '';
    });
  // 설정의 모션 그림은 눌러도 크게 보인다 (우클릭과 같다)
  $$('.mthumb[data-motion-key]', view).forEach((el) =>
    el.addEventListener('click', (e) => {
      e.stopPropagation();
      showMotionPeek(el, e);
    }),
  );

  // 상점 페이지 바꾸기
  $$('[data-shop-page]', view).forEach((el) =>
    el.addEventListener('click', () => {
      shopPage = el.dataset.shopPage;
      keepScroll();
    }),
  );
  $$('[data-shop-go]', view).forEach((el) =>
    el.addEventListener('click', () => {
      shopPage = el.dataset.shopGo;
      setTab('shop');
    }),
  );

  // 모션 묶음을 펼치고 접은 걸 기억한다
  $$('details[data-mgroup]', view).forEach((el) =>
    el.addEventListener('toggle', () => (el.open ? mgroupOpen.add(el.dataset.mgroup) : mgroupOpen.delete(el.dataset.mgroup))),
  );
  // 보물 교환소
  const exSel = $('#ex-pick', view);
  if (exSel)
    exSel.addEventListener('change', () => {
      exPick = exSel.value;
      renderView();
    });
  $$('[data-ws-fill]', view).forEach((el) =>
    el.addEventListener('click', async () => {
      const r = await pet.fillRecipe(el.dataset.wsFill);
      if (r.payload) await apply(r.payload);
      toast(r.ok ? t('workshop.filled', { what: Object.entries(r.got).map(([k, n]) => `${t('treasure.' + k)} ${n}`).join(', ') }) : t('workshop.exShort'), 'gem');
      renderView();
    }),
  );
  $$('[data-give]', view).forEach((el) =>
    el.addEventListener('click', async () => {
      const key = el.dataset.give;
      const r = await pet.useFood(key);
      if (r.payload) await apply(r.payload);
      if (r.ok) toast(t('toast.served', { name: t('item.' + key) }), key);
      renderView();
    }),
  );

  // 보물 공방: 만들기 · 만든 것 입고 벗기
  $$('[data-craft]', view).forEach((el) =>
    el.addEventListener('click', async () => {
      const key = el.dataset.craft;
      el.disabled = true;
      const r = await pet.craft(key);
      if (r.payload) await apply(r.payload);
      if (r.ok) toast(t('workshop.crafted', { name: t('item.' + key) }), key);
      else toast(t('workshop.short'), 'gift');
      keepScroll();
    }),
  );
  $$('[data-ws-wear]', view).forEach((el) =>
    el.addEventListener('click', async () => {
      const key = el.dataset.wsWear;
      const slot = el.dataset.slot;
      const wearing = (D.settings.outfit || {})[slot] === key;
      const name = t('item.' + key);
      await apply(await pet.set({ outfit: { [slot]: wearing ? null : key } }));
      toast(wearing ? t('ward.tookOff', { name }) : t('ward.worn', { name }), wearing ? 'check' : key);
      keepScroll();
    }),
  );

  // 개발자 모드: 깜짝 이벤트 · 친구 바로 일으키기 (배포 전에 지운다)
  $$('[data-dev-event]', view).forEach((el) =>
    el.addEventListener('click', async () => {
      const r = await pet.devEvent(el.dataset.devEvent);
      toast(r ? t('dev.eventSent', { type: el.dataset.devEvent }) : t('dev.eventNo'), 'sparkle');
    }),
  );

  // 줄다리기 난이도 (고양이 힘 하·중·상)
  $$('[data-tug-lv]', view).forEach((el) =>
    el.addEventListener('click', async () => {
      await apply(await pet.set({ tugLevel: el.dataset.tugLv }));
      renderView();
    }),
  );

  // 장난감 카드를 우클릭하면 고양이가 갖고 노는 모습이 뜬다
  $$('[data-toy-card]', view).forEach((el) =>
    el.addEventListener('contextmenu', (e) => {
      e.preventDefault();
      showToyPeek(el.dataset.toyCard, e);
    }),
  );

  // 우클릭하면 그 모션을 크게 해 보이는 작은 창이 뜬다
  $$('[data-motion-key]', view).forEach((el) =>
    el.addEventListener('contextmenu', (e) => {
      e.preventDefault();
      showMotionPeek(el, e);
    }),
  );

  // 상황마다 모션 켜고 끄기 (2.0.0)
  $$('[data-moff]', view).forEach((el) =>
    el.addEventListener('change', async () => {
      const k = el.dataset.moff;
      const off = new Set((D.motion && D.motion.off) || []);
      if (el.checked) off.delete(k);
      else off.add(k);
      await apply(await pet.set({ motionsOff: [...off] }));
      toast(t(el.checked ? 'toast.motionOn' : 'toast.motionOff', { slot: t('slot.' + k) }), el.checked ? 'sparkle' : 'check');
      const y = $('#view').scrollTop;
      renderView();
      $('#view').scrollTop = y;
    }),
  );  $$('[data-medit]', view).forEach((el) => el.addEventListener('click', () => openMotionEditor(el.dataset.medit)));

  // ---------- 홈 (2.0.0) ----------
  $$('[data-sheet]', view).forEach((el) => el.addEventListener('click', () => openSheet(el.dataset.sheet)));
  $$('[data-sheet-close]', view).forEach((el) => el.addEventListener('click', closeSheet));
  $$('[data-go]', view).forEach((el) => el.addEventListener('click', () => setTab(el.dataset.go)));
  // 집중 길이 고르기 (설정의 집중 시간 길이와 같은 값)
  $$('[data-focus-min]', view).forEach((el) =>
    el.addEventListener('click', async () => {
      await apply(await pet.set({ focusMin: Number(el.dataset.focusMin) }));
      renderView();
    }),
  );
  // 최근 7일 시트에서 하루 목표 바꾸기
  $$('[data-goal-pick]', view).forEach((el) =>
    el.addEventListener('click', async () => {
      await apply(await pet.set({ goal: { on: true, unit: D.goal.unit, target: Number(el.dataset.goalPick) } }));
      renderView();
      toast(t('toast.saved'), 'check');
    }),
  );
  // 이미 있는 노트 열기 (외톨이 노트). 없는 노트면 아무것도 안 만든다
  $$('[data-open-note]', view).forEach((el) => {
    const go = async () => {
      const ok = await pet.openNote(el.dataset.openNote);
      if (!ok) toast(t('home.noteGone'), 'bang');
    };
    el.addEventListener('click', go);
    el.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        go();
      }
    });
  });
  // 할 일 (플러그인 안 목록)
  const todoRun = async (p, keepFocus = false) => {
    const r = await p;
    if (r && r.payload) await apply(r.payload);
    if (r && !r.ok && r.reason === 'full') toast(t('todo.full'), 'bang');
    const y = $('#view').scrollTop;
    renderView();
    $('#view').scrollTop = y;
    if (keepFocus) {
      const inp = $('#todo-new');
      if (inp) inp.focus();
    }
    return r;
  };
  const addForm = $('form.todo-add', view); // 시트가 열려 있으면 시트의 것 (타일 것은 빈 자리만 남는다)
  if (addForm)
    addForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const inp = $('#todo-new', addForm);
      const text = inp.value.trim();
      if (!text) return;
      inp.value = '';
      // 새로 적은 일은 맨 위로 (세 줄만 보이는 타일에서도 바로 보이게)
      const add = async () => {
        const r = await pet.todoAdd(text);
        const open = r && r.ok && r.payload ? r.payload.todos.open : [];
        return open.length > 1 ? pet.todoMove(open[open.length - 1].id, 0) : r;
      };
      todoRun(add(), true);
    });
  $$('[data-todo-toggle]', view).forEach((el) =>
    el.addEventListener('change', async () => {
      const id = el.dataset.todoToggle;
      const at = el.closest('.tile') ? todoShown().findIndex((x) => x.id === id) : -1;
      if (el.checked && at >= 0) todoKept.set(id, at);
      else todoKept.delete(id);
      const r = await todoRun(pet.todoToggle(id));
      if (r && r.ok && el.checked) hero.play((D.motion.lists.done || [])[0] || 'happy');
    }),
  );
  $$('[data-todo-del]', view).forEach((el) => el.addEventListener('click', () => todoRun(pet.todoRemove(el.dataset.todoDel))));
  // 할 일 순서: 손잡이를 끌어다 놓기, 손잡이에서 ↑↓ 키 (2.0.1)
  const openUl = $('#todo-open', view);
  if (openUl) {
    $$('[data-todo-row]', openUl).forEach((li) => {
      const grip = $('.todo-grip', li);
      // 손잡이를 잡았을 때만 끌린다 (글 고르기 · 체크와 안 부딪히게)
      grip.addEventListener('pointerdown', () => (li.draggable = true));
      li.addEventListener('dragend', () => (li.draggable = false));
      li.addEventListener('pointerup', () => (li.draggable = false));
    });
    dragList(openUl, '[data-todo-row]', (from, to) => {
      const id = $$('[data-todo-row]', openUl)[from].dataset.todoRow;
      todoRun(pet.todoMove(id, to));
    });
    $$('[data-todo-grip]', openUl).forEach((g) =>
      g.addEventListener('keydown', async (e) => {
        const i = Number(g.dataset.i);
        const to = e.key === 'ArrowUp' ? i - 1 : e.key === 'ArrowDown' ? i + 1 : -1;
        if (to < 0 || to >= $$('[data-todo-row]', openUl).length) return;
        e.preventDefault();
        const id = g.dataset.todoGrip;
        await todoRun(pet.todoMove(id, to));
        const n = $(`[data-todo-grip="${id}"]`);
        if (n) n.focus();
      }),
    );
  }
  // 글을 두 번 누르면 고친다. Enter 저장 · Esc 그만
  $$('[data-todo-text]', view).forEach((el) =>
    el.addEventListener('dblclick', () => {
      todoEditing = el.dataset.todoText;
      renderView();
      const inp = $('[data-todo-edit]');
      if (inp) {
        inp.focus();
        inp.select();
      }
    }),
  );
  $$('[data-todo-edit]', view).forEach((el) => {
    let done = false;
    const finish = (save) => {
      if (done) return;
      done = true;
      const id = todoEditing;
      todoEditing = null;
      if (save && el.value.trim()) todoRun(pet.todoEdit(id, el.value));
      else renderView();
    };
    el.addEventListener('keydown', (e) => {
      if (e.isComposing) return;
      if (e.key === 'Enter') finish(true);
      else if (e.key === 'Escape') {
        e.stopPropagation();
        finish(false);
      }
    });
    el.addEventListener('blur', () => finish(true));
  });

  $$('select[data-key]', view).forEach((el) =>
    el.addEventListener('change', async () => {
      await apply(await pet.set({ [el.dataset.key]: el.value }));
      renderView();
      toast(t('toast.saved'));
    }),
  );


  // [옵시디언 1.5.0] 하루 목표 (켜기 · 단위 · 양). 다른 칸은 그대로 두고 바꾼 것만 보낸다
  const goalNow = () => ({ ...(D.goal ? { on: D.goal.on, unit: D.goal.unit, target: D.goal.target } : {}) });
  $$('[data-goal-on]', view).forEach((el) =>
    el.addEventListener('change', async () => {
      await apply(await pet.set({ goal: { ...goalNow(), on: el.checked } }));
      renderView();
      toast(t('toast.saved'));
    }),
  );
  $$('[data-goal-unit-sel]', view).forEach((el) =>
    el.addEventListener('change', async () => {
      await apply(await pet.set({ goal: { ...goalNow(), unit: el.value, target: GOAL_PRESETS[el.value][1] } }));
      renderView();
      toast(t('toast.saved'));
    }),
  );
  $$('[data-goal-target]', view).forEach((el) =>
    el.addEventListener('change', async () => {
      const n = Math.round(Number(el.value));
      if (!(n > 0)) {
        el.value = D.goal ? D.goal.target : '';
        return;
      }
      await apply(await pet.set({ goal: { ...goalNow(), target: n } }));
      el.value = D.goal ? D.goal.target : n;
      toast(t('toast.saved'));
    }),
  );

  $$('input[data-project]', view).forEach((el) =>
    el.addEventListener('change', async () => {
      // 화면에 없는 폴더(접어 둔 프로젝트·하위 폴더)와 손댈 수 없는 칸은 지금 설정을 그대로 둔다
      const shown = $$('input[data-project]', view).filter((x) => !x.disabled);
      const ids = new Set(shown.map((x) => x.dataset.project));
      const excluded = [...(D.settings.excludedProjects || []).filter((id) => !ids.has(id)), ...shown.filter((x) => !x.checked).map((x) => x.dataset.project)];
      await apply(await pet.set({ excludedProjects: excluded }));
      toast(t('toast.applied'));
    }),
  );
}

async function act(name, el) {
  if (name === 'subfolders') {
    const id = el && el.dataset.id;
    if (subOpen.has(id)) subOpen.delete(id);
    else subOpen.add(id);
    const y = $('#view').scrollTop;
    renderView();
    $('#view').scrollTop = y;
    return;
  }
  if (name === 'projectsMore') {
    projectsOpen = !projectsOpen;
    const y = $('#view').scrollTop;
    renderView();
    $('#view').scrollTop = y;
    return;
  }
  switch (name) {
    case 'poke':
      pet.poke();
      hero.play('happy');
      break;
    case 'exchange': {
      const sel = $('#ex-pick');
      const key = sel ? sel.value : exPick;
      if (!key) break;
      exPick = key;
      const r = await pet.exchange(key);
      if (r.payload) await apply(r.payload);
      toast(r.ok ? t('workshop.exDone', { name: t('treasure.' + key) }) : t('workshop.exShort'), key);
      renderView();
      break;
    }
    case 'toWorkshop':
      wsPage = 'workshop';
      setTab('workshop');
      break;
    case 'feed': {
      const r = await pet.feed();
      if (r && r.payload) await apply(r.payload);
      if (!r || !r.ok) {
        toast(t('toast.noMeal'), 'ricebowl');
        shopPage = 'meal';
        setTab('shop');
        break;
      }
      hero.play('nibble');
      toast(t('toast.served', { name: t('item.' + r.key) }), r.key);
      renderView();
      break;
    }
    case 'wave':
      pet.preview(name);
      hero.play(name);
      break;
    case 'stretch':
      // 설정에서 고른 '쉬자고 할 때' 모션으로
      pet.preview('slot:rest');
      hero.play((D.motion && (D.motion.lists.rest || [])[0]) || 'stretch');
      break;
    // [옵시디언 1.5.0] 집중 시간 · 하루 목표
    case 'focusStart':
      await apply(await pet.focusStart((D.focus && D.focus.min) || 25));
      renderView();
      break;
    case 'focusStop':
      await apply(await pet.focusStop());
      renderView();
      break;
    // 2.0.0: 쉬는 시간 · 집중 길이 고르기
    case 'breakStart':
      await apply(await pet.breakStart(Number(el && el.dataset.min) || 5));
      renderView();
      break;
    case 'breakStop':
      await apply(await pet.breakStop());
      renderView();
      break;
    case 'graph':
    case 'localGraph': {
      const ok = await pet.openGraph(name === 'localGraph');
      if (!ok) toast(t(name === 'localGraph' ? 'home.graphNeedNote' : 'home.graphOff'), 'bang');
      break;
    }
    case 'todoClear':
      await apply((await pet.todoClear()).payload);
      renderView();
      break;
    case 'homeLayout':
      openHomeLayout();
      break;
    case 'lpAdd':
      openLpAdd();
      break;
    case 'lpStyle':
      openLpStyle();
      break;
    case 'openLp':
      setTab('home');
      openSheet('lp');
      break;
    case 'ownMore':
      ownShown += 24;
      renderView();
      break;
    case 'newMore':
      newShown += 24;
      renderView();
      break;
    case 'goalEdit':
      openGoalPicker();
      break;
    case 'quiet':
      await apply(await pet.setQuiet(D.quiet ? 0 : 60));
      renderView();
      toast(D.quiet ? t('toast.quietOn') : t('toast.quietOff'), D.quiet ? 'bellOff' : 'bell');
      break;
    case 'petOn':
      // [옵시디언] 꺼 둔 펫 다시 켜기
      await apply(await pet.set({ showPet: true }));
      renderView();
      break;
    case 'position':
      await pet.resetPosition();
      toast(t('toast.posReset'), 'pin');
      break;
    case 'hooks':
      await apply(await pet.installHooks());
      if (D.hooks.installed) {
        hero.play('levelup');
        toast(t('toast.hooked'), 'plug');
      }
      renderView();
      break;
    case 'unhooks':
      if (!confirm(t('confirm.unhooks'))) return;
      await apply(await pet.uninstallHooks());
      renderView();
      toast(t('toast.unhooked'), 'plug');
      break;
    case 'reveal':
      pet.revealHooks();
      break;
    case 'card':
      openCard();
      break;
    case 'undress': {
      await apply(await pet.set({ outfit: {}, replace: true }));
      toast(t('ward.removed'), 'check');
      const y = $('#view').scrollTop;
      renderView();
      $('#view').scrollTop = y;
      break;
    }
    case 'ledgerMore':
      openModal(`<div class="modal-top"><h2>${t('ledger.title')}</h2><button class="btn ghost small" data-close>${t('modal.close')}</button></div>${ledgerFull}`, 'modal-ledger');
      break;
    case 'questRefresh': {
      const wasFree = !!(D.game.questInfo && D.game.questInfo.free);
      const r = await pet.refreshQuests();
      await apply(r.payload);
      renderView();
      if (r.ok) toast(t(wasFree ? 'toast.questsSwapped' : 'toast.questsNew'), 'scroll');
      break;
    }
    case 'comfort':
      insightLine = null;
      renderView();
      break;
    case 'resetAsk': {
      const box = $('#reset-box');
      box.hidden = false;
      const inp = $('#reset-input');
      inp.value = '';
      inp.focus();
      box.scrollIntoView({ block: 'center' });
      // 문장을 그대로 치고 엔터를 눌러야 지운다 (끝의 마침표·앞뒤 빈칸은 봐준다)
      inp.onkeydown = async (e) => {
        if (e.key !== 'Enter' || e.isComposing) return;
        const norm = (x) => x.trim().replace(/[.。]$/, '').toLowerCase();
        if (norm(inp.value) !== norm(t('set.resetPhrase'))) {
          toast(t('toast.resetWrong'), 'bang');
          return;
        }
        inp.disabled = true;
        toast(t('toast.resetting'), 'sparkle');
        await pet.resetAll();
      };
      break;
    }
    case 'dev':
      await apply(await pet.set({ devMode: !D.settings.devMode }));
      renderView();
      toast(t(D.settings.devMode ? 'toast.devOn' : 'toast.devOff'), D.settings.devMode ? 'coin' : 'lock');
      break;
    case 'welcome':
      showWelcome();
      break;
    case 'feedback': // [옵시디언]
      pet.feedback();
      break;
    case 'support': // [옵시디언] 3.0
      openSupport();
      break;
    case 'supportAskGo':
    case 'supportAskX':
      askOff = true;
      renderView();
      if (name === 'supportAskGo') openSupport();
      break;
    case 'costumeIdea': // [옵시디언] 2.7.0
      pet.costumeIdea();
      break;
    case 'whatsNew':
      showWhatsNew();
      break;
  }
}

// ---------- 첫 실행 안내 ----------

let wStep = 0;
const wChoice = { name: null };

function showWelcome() {
  wStep = 0;
  wChoice.name = D.settings.petName;
  renderWelcome();
}

function renderWelcome() {
  const el = $('#welcome');
  el.hidden = false;
  const g = D.growth;
  const steps = [
    () => `
      <canvas class="pixel" data-stage="cat" data-mood="idle"></canvas>
      <h2>${t('w.title1')}</h2>
      <p>${t('w.body1')}</p>
      <div class="privacy">${icon('lock', 18)}<p><b>${t('w.privacyTitle')}</b><br>${t('w.privacy')}</p></div>
      <ul style="padding-left:18px">
        <li>${t('w.b1a')}</li>
        <li>${t('w.b1b')}</li>
        <li>${t('w.b1c')}</li>
        <li>${t('w.b1d')}</li>
      </ul>`,
    () => `
      <h2>${t('w.title2')}</h2>
      <div class="field"><div class="lbl">${t('set.name')}</div><input type="text" id="w-name" value="${esc(wChoice.name)}" maxlength="12"></div>
      <div class="lbl" style="margin-top:8px">${t('ward.ears')}<small class="muted"> · ${t('w.earsNote')}</small></div>
      <div class="fur-grid w-ears">${earCells(D.settings.ears || 'perk')}</div>
      <p>${t('w.fresh')}</p>
      <p class="muted" style="font-size:12px">${D.loading ? t('w.loading') : t('w.past', { lv: fmt(D.pastLevel || 1) })}</p>`,
    // [옵시디언 1.5.0] 어떻게 자라는지 + 하루 목표 고르기
    () => {
      const unit = wChoice.goal ? wChoice.goal.unit : (D.goal && D.goal.unit) || 'words';
      const cur = wChoice.goal ? wChoice.goal : D.goal || { on: true, unit, target: GOAL_PRESETS[unit][1] };
      const chip = (n) => `<button class="chip ${cur.on && cur.target === n ? 'on' : ''}" data-w-goal="${n}">${t(unit === 'words' ? 'goal.presetW' : 'goal.presetC', { n: fmt(n) })}</button>`;
      return `
      <h2>${t('w.goalTitle')}</h2>
      <p>${t('w.goalBody')}</p>
      <div class="chips w-goal">${GOAL_PRESETS[unit].slice(0, 4).map(chip).join('')}<button class="chip ${cur.on ? '' : 'on'}" data-w-goal="0">${t('w.goalOff')}</button></div>
      <ul style="padding-left:18px">
        <li>${t('w.b3a')}</li>
        <li>${t('w.b3c')}</li>
      </ul>
      <p class="muted" style="font-size:12px">${t('w.goalNote')}</p>`;
    },
    () => `
      <canvas class="pixel" data-stage="${g ? g.stageKey : 'cat'}" data-mood="active" data-acc="${esc(D.settings.accessory)}"></canvas>
      <h2>${t('w.title4')}</h2>
      <ul style="padding-left:18px">
        <li>${t('w.b4a')}</li>
        <li>${t(document.documentElement.classList.contains('kc-mobile') ? 'obs.touchHow' : 'w.b4b')}</li>
        <li>${t('w.b4c')}</li>
        ${window.KC_OBSIDIAN ? `<li>${t('w.b4focus')}</li>` : ''}
      </ul>
      <p class="muted" style="font-size:12px">${t('w.trayNote')}</p>`,
  ];
  const dots = steps.map((_, i) => `<i class="${i <= wStep ? 'on' : ''}"></i>`).join('');
  el.innerHTML = `<div class="panel"><div class="steps">${dots}</div>${steps[wStep]()}
    <div class="nav">
      ${wStep > 0 ? `<button class="btn ghost" id="w-back">${t('w.back')}</button>` : '<span></span>'}
      <button class="btn primary" id="w-next">${wStep === steps.length - 1 ? t('w.start') : t('w.next')}</button>
    </div></div>`;

  minis = minis.filter((m) => document.body.contains(m.canvas));
  minis.push(...$$('canvas[data-stage]', el).map(mini));
  labelFields(el);

  const save = () => {
    const n = $('#w-name');
    if (n) wChoice.name = n.value.trim() || wChoice.name;
  };
  const back = $('#w-back');
  if (back) back.onclick = () => { save(); wStep--; renderWelcome(); };
  const hk = $('#w-hooks');
  if (hk) hk.onclick = async () => { await apply(await pet.installHooks()); renderWelcome(); };
  const lg = $('#w-login');
  if (lg) lg.onchange = async () => apply(await pet.setLogin(lg.checked));
  // 하루 목표 고르기 (1.5.0): 누르면 바로 저장한다 (0 = 목표 없이)
  $$('[data-w-goal]', el).forEach((b) =>
    b.addEventListener('click', async () => {
      const n = Number(b.dataset.wGoal);
      const unit = (D.goal && D.goal.unit) || 'words';
      wChoice.goal = { on: n > 0, unit, target: n > 0 ? n : (D.goal && D.goal.target) || GOAL_PRESETS[unit][1] };
      await apply(await pet.set({ goal: wChoice.goal }));
      $$('[data-w-goal]', el).forEach((x) => x.classList.toggle('on', x === b));
    }),
  );
  // 귀 고르기: 누르는 즉시 바탕화면 고양이도 바뀐다
  $$('[data-ear-pick]', el).forEach((b) =>
    b.addEventListener('click', async () => {
      save();
      await apply(await pet.set({ ears: b.dataset.earPick }));
      $$('[data-ear-pick]', el).forEach((x) => x.classList.toggle('on', x === b));
    }),
  );
  $('#w-next').onclick = async () => {
    save();
    if (wStep === 2) await apply(await pet.set({ petName: wChoice.name }));
    if (wStep < steps.length - 1) {
      wStep++;
      renderWelcome();
      return;
    }
    await apply(await pet.onboarded());
    el.hidden = true;
    renderView();
  };
}

// ---------- 새로 생긴 것 (업데이트 뒤 처음 열 때 한 번) ----------
// 기존 사용자가 눈치채기 어려운 새 기능을 한 장으로. 줄마다 그 기능이 있는 곳으로 가는 단추가 붙는다.
// 버전이 바뀌면 이 목록과 i18n 'wn.<id>.t/.d' 를 새로 쓴다 (호스트가 state.whatsNew 에 버전을 넣는다).
// [옵시디언] 글은 i18n-obsidian.js 에서 Vault Pet 1.3.0 기준으로 덮는다 (기록 옮기기 대신 연속 출석 선물)
const WHATS_NEW = [
  ['star', 'star', 'shop'],
  ['ears', 'heart', 'ears'],
  ['card', 'sparkle', 'card'],
  ['theme', 'gear', 'settings'],
  ['bubble', 'chat', 'home'],
  ['art', 'gift', 'shop'],
  ['streak', 'fire', 'home'],
];
// [옵시디언 1.5.0] 하루 목표 · 집중 시간 · 끝낸 할 일 · 단어 · 새 업적
const WHATS_NEW_OBS = [
  ['home2', 'home', 'home'],
  ['todo2', 'check', 'home'],
  ['map2', 'map', 'home'],
  ['quest2', 'scroll', 'home'],
  ['motion2', 'sparkle', 'motions'],
  ['toys2', 'yarn', 'shop'],
  ['back22', 'paw', 'friends'], // 2.2.0: 동네 친구 · 보물 공방이 돌아왔다 (2.0.0 의 '정리한 것' 줄 자리)
];
// [옵시디언 2.11.0] 버전별 목록(i18n-news.js 의 I18N.NEWS)에서 최근 세 버전을 버전 제목 아래 묶어 보여 준다.
// 업데이트를 안 한 사이 릴리스가 여러 번 있었을 수 있어서 지금 버전 하나만 보여 주지 않는다
const WN_SHOW = 3;
function whatsNewGroups() {
  const log = (window.I18N && window.I18N.NEWS) || [];
  return log.slice(0, WN_SHOW);
}
function showWhatsNew() {
  const v = D.version || '';
  const row = ([id, ic, go]) => `<li class="wn-row">${icon(ic, 18)}<div><b>${t('wn.' + id + '.t')}</b><div class="muted">${t('wn.' + id + '.d')}</div></div>
      ${go ? `<button class="btn ghost small" data-wn-go="${go}">${t('wn.go')}</button>` : '<span></span>'}</li>`;
  const groups = window.KC_OBSIDIAN ? whatsNewGroups().map((g) => ({ ...g, rows: g.rows.filter((r) => r[2] !== 'support' || (D.support && !D.support.at)) })) : [];
  const rows = groups.length
    ? groups.map((g, i) => `<li class="wn-ver">${esc(g.v)}${i === 0 && g.v === v ? ` <small>${t('wn.now')}</small>` : ''}</li>${g.rows.map(row).join('')}`).join('')
    : (window.KC_OBSIDIAN ? WHATS_NEW_OBS : WHATS_NEW).map(row).join('');
  const el = openModal(
    `<div class="modal-top"><h2>${groups.length ? t('wn.titleRecent') : t('wn.title', { v: esc(v) })}</h2><button class="btn ghost small" data-close>${t('modal.close')}</button></div>
    <p class="muted" style="margin-top:-4px">${t('wn.sub')}</p>
    <ul class="wn-list">${rows}</ul>
    <div class="center"><button class="btn primary" data-close>${t('wn.ok')}</button></div>`,
    'wn-modal',
    // 창을 닫으면 (닫기 · 좋아요 · Esc · 바깥) 별 안내 창을 따로 띄운다. '가 보기'로 다른 화면에 간 때는 덮지 않고 다음에 하우스를 열 때로 미룬다
    () => {
      if (!going && starDue()) setTimeout(showStarAsk, 0);
    },
  );
  let going = false;
  $$('[data-wn-go]', el).forEach((b) =>
    b.addEventListener('click', () => {
      const go = b.dataset.wnGo;
      going = true;
      closeModal();
      if (go === 'ears') {
        openDress('shape');
      } else if (go === 'goal') {
        setTab('home');
        openGoalPicker();
      } else if (go === 'tail') {
        openDress('shape');
      } else if (go === 'card') openCard();
      else if (go === 'xmas') openXmasShop();
      else if (go === 'support') openStarSupport();
      else if (go === 'motions') openSetting('cat', 'motions');
      else if (go === 'dress') openDress('all');
      else setTab(go);
    }),
  );
  if (D.whatsNew) pet.whatsNewSeen().then((d) => d && (D = d));
}

// ---------- 업데이트 안내 두 쪽 (3.0) ----------
// 업데이트한 뒤 처음 하우스를 열 때 한 번. 1쪽 = 후원하면 별 코스튬 모두(이미 후원했으면 건너뜀), 2쪽 = 크리스마스 코스튬과 GitHub 별 부탁.
// 별 부탁은 어떤 보상과도 묶지 않는다. 2쪽을 봤으면 따로 뜨는 별 안내 창(showStarAsk)은 다시 띄우지 않는다. 지난 목록은 설정의 '새로 생긴 것'에 그대로 있다
const XMAS_PICS = [['snowmanset', 'white'], ['snowglobe', 'cheese'], ['treeglasses', 'black'], ['uglysweater', 'calico'], ['giftsack', 'peach'], ['fireplace', 'cream'], ['candycane', 'gray'], ['charitybell', 'socks'], ['moonsleigh', 'blue']];
const XMAS_KEYS = XMAS_PICS.map(([k]) => k);
const STAR_PICS = [['xcelestialemperor', 'white'], ['xphoenixking', 'ginger'], ['xfrostmonarch', 'silver'], ['xnebuladragoon', 'black']];
function openXmasShop() {
  openDress('xmas');
}
function openStarSupport() {
  openDress('star');
  openSupport();
}
// 바로 뒤의 고침 릴리스(3.0.1 …)로 건너뛴 사람도 보게, 최근 세 버전에 안 본 안내가 있으면 띄운다
const noticeId = () => (whatsNewGroups().find((g) => g.notice) || {}).notice;
const noticeDue = () => !!(window.KC_OBSIDIAN && D.whatsNew && noticeId() && window.KC_STORE.get('noticeSeen') !== noticeId());
function showNotice() {
  const S = D.support && !D.support.at ? D.support : null;
  if (S) askOff = true; // 안내 창이 후원을 이미 말했다
  const pages = S ? ['star', 'xmas'] : ['xmas'];
  const pic = ([k, f]) => `<canvas class="pixel" data-stage="cat" data-acc="${k}" data-furkey="${f}" data-ears="perk" data-tail="long"></canvas>`;
  const cats = `<div class="upd-cats" aria-hidden="true">${STAR_PICS.map(pic).join('')}</div>`;
  const body = {
    star: () => `<h2 tabindex="-1">${t('upd.starT')}</h2>
      <div class="upd-cmp">
        <div class="upd-old">${cats}<span class="k">${t('upd.before')}</span><b>${t('upd.beforeD')}</b></div>
        <div class="upd-new">${cats}<span class="k">${t('upd.now')}</span><b>${t('upd.nowD', { usd: S.usd, n: S.count })}</b><span>${t('upd.nowC', { c: fmt(S.coins) })}</span></div>
      </div>
      <p class="muted">${t('upd.still')}</p>
      <button class="upd-btn main" data-upd="support">${t('sup.title')}</button>`,
    xmas: () => `<h2 tabindex="-1">${t('upd.xmasT', { n: XMAS_PICS.length })}</h2>
      <ul class="upd-grid">${XMAS_PICS.map((x) => `<li><span class="upd-pic ${x[0]}">${pic(x)}</span>${t('upd.x.' + x[0])}</li>`).join('')}</ul>
      <button class="upd-btn" data-upd="shop">${t('upd.shop')}</button>
      <div class="upd-star"><p><b>${t('upd.starQ')}</b><span class="muted">${t('upd.star')}</span></p>
      <button class="upd-btn git" data-upd="git">${icon('star', 16)}${t('upd.git')}</button></div>`,
  };
  let at = 0;
  let leaving = false;
  const el = openModal('', 'upd-modal', () => {
    if (!leaving && starDue()) setTimeout(showStarAsk, 0);
  });
  const box = $('.modal-box', el);
  box.setAttribute('role', 'dialog');
  box.setAttribute('aria-modal', 'true');
  const draw = () => {
    const last = at === pages.length - 1;
    box.innerHTML = `<div class="upd-body">${body[pages[at]]()}</div>
      <div class="upd-foot"><span class="muted">${pages.length > 1 ? `${at + 1} / ${pages.length}` : ''}</span>${at ? `<button class="upd-btn" data-upd="prev">${t('upd.prev')}</button>` : ''}<button class="upd-btn" data-upd="close">${t('modal.close')}</button>${last ? '' : `<button class="upd-btn" data-upd="next">${t('upd.next')}</button>`}</div>`;
    box.setAttribute('aria-label', $('h2', box).textContent);
    box.scrollTop = 0;
    minis = minis.filter((m) => document.body.contains(m.canvas));
    minis.push(...$$('canvas[data-stage]', box).map(mini));
    $('h2', box).focus({ preventScroll: true });
    if (pages[at] === 'xmas' && starDue()) {
      starShown = true;
      pet.starShown().then((d) => d && (D = d));
    }
  };
  box.addEventListener('click', (e) => {
    const b = e.target.closest('[data-upd]');
    if (!b) return;
    const go = b.dataset.upd;
    if (go === 'next' || go === 'prev') {
      at += go === 'next' ? 1 : -1;
      draw();
    } else if (go === 'git') pet.star();
    else {
      leaving = go !== 'close';
      closeModal();
      if (go === 'shop') openXmasShop();
      else if (go === 'support') openStarSupport();
    }
  });
  draw();
  window.KC_STORE.set('noticeSeen', noticeId());
  if (D.whatsNew) pet.whatsNewSeen().then((d) => d && (D = d));
}

// ---------- 코스튬 제안하기 (2.7.0, 이슈 #20) ----------
// 꾸미기 맨 아래와 별 안내 창에 둔다. 누르면 양식이 채워진 GitHub 새 이슈가 브라우저로 열린다 (그 전에는 아무 통신 없음)
function costumeIdeaRow() {
  if (!window.KC_OBSIDIAN) return '';
  return `<div class="cos-idea"><span>${icon('sparkle', 13)}${t('obs.costumeIdea')}</span><button class="btn ghost small" data-act="costumeIdea">${t('obs.costumeIdeaBtn')}</button></div>`;
}

// ---------- 후원하고 별 코스튬 모두 열기 (3.0, core/support.js) ----------
// 별 상점 위에만 둔다. 공개 전이면 D.support 가 없어서 아무것도 안 보인다. 후원 페이지는 누를 때만 브라우저로 열린다
function supportRow() {
  const S = window.KC_OBSIDIAN && D.support;
  if (!S) return '';
  if (S.at)
    return `<div class="panel sup-row done">${icon('heart', 20)}<div class="sup-tx"><b>${t('sup.thanks')}</b><span class="muted small">${t('sup.since', { date: new Date(S.at).toLocaleDateString(locale()) })}</span></div></div>`;
  return `<div class="panel sup-row">${icon('heart', 20)}<div class="sup-tx"><b>${t('sup.rowT')}</b><span class="muted small">${t('sup.rowD', { usd: S.usd, n: S.count, c: fmt(S.coins) })}</span></div><button class="btn primary" data-act="support">${t('sup.btn')}</button></div>`;
}
function openSupport() {
  const S = D.support;
  if (!S || S.at) return;
  const head = `<div class="modal-top"><h2>${t('sup.title')}</h2><button class="btn ghost small" data-close>${t('modal.close')}</button></div>`;
  const el = openModal(
    `${head}
    <ul class="sup-get"><li>${icon('star', 18)}<span>${t('sup.get1', { n: S.count })}</span></li><li>${icon('coin', 18)}<span>${t('sup.get2', { c: fmt(S.coins) })}</span></li></ul>
    <h3>${t('sup.step1', { usd: S.usd })}</h3>
    <div class="sup-places">${S.places.map((p) => `<button class="btn primary" data-sup-place="${p.key}">${esc(p.name)}</button>`).join('')}</div>
    <p class="muted small">${t('sup.step1D')}</p>
    <h3><label for="sup-code">${t('sup.step2')}</label></h3>
    <form class="sup-form"><input type="text" id="sup-code" maxlength="60" placeholder="VPET-XXXX-XXXX-XXXX-XXXX" autocomplete="off" spellcheck="false" aria-describedby="sup-err"><button class="btn" type="submit">${t('sup.open')}</button></form>
    <p id="sup-err" class="sup-err" role="alert"></p>
    <p class="muted small">${t('sup.note')}</p>`,
    'sup-modal',
  );
  $$('[data-sup-place]', el).forEach((b) => b.addEventListener('click', () => pet.supportOpen(b.dataset.supPlace)));
  const input = $('#sup-code', el);
  const err = $('#sup-err', el);
  input.addEventListener('input', () => (err.textContent = ''));
  let busy = false;
  $('.sup-form', el).addEventListener('submit', async (e) => {
    e.preventDefault();
    if (busy) return;
    busy = true;
    const r = await pet.supportRedeem(input.value);
    busy = false;
    if (r && r.payload) await apply(r.payload);
    if (!r || !r.ok) {
      err.textContent = t('sup.err.' + ((r && r.reason) || 'wrong'));
      input.focus();
      return;
    }
    renderView();
    hero.play('happy');
    const box = openModal(
      `${head}<div class="star-ask">${icon('heart', 40)}<p><b>${t('sup.thanks')}</b></p><p>${t('sup.done', { n: S.count, c: fmt(r.coins) })}</p></div>
      <div class="center"><button class="btn primary" data-close>${t('sup.look')}</button></div>`,
      'sup-modal',
    );
    $('.center [data-close]', box).focus();
  });
}

// 기분 좋은 순간(목표 7일 연속 · 10레벨마다)에 홈 맨 위에 딱 한 번 뜨는 한 줄 (host.js supportMoment).
// 화면에 보인 순간 '띄웠다'고 적는다. 그 뒤로는 이번에 연 집에서만 남아 있고, 닫거나 다시 열면 사라진다
let ask = null; // 이번에 연 집에서 보여 주는 줄
let askOff = false;
function supportAskRow() {
  const S = window.KC_OBSIDIAN && D.support;
  if (!S || S.at || askOff || noticeDue()) return '';
  if (S.ask) ask = S.ask;
  if (!ask) return '';
  return `<div class="banner sup-ask">${icon('heart', 18)}<p><b>${t('sup.ask.' + ask.why, { n: ask.n })}</b> ${t('sup.ask.d')}</p><button class="btn small" data-act="supportAskGo">${t('sup.btn')}</button><button class="btn ghost small" data-act="supportAskX" aria-label="${esc(t('modal.close'))}">×</button></div>`;
}
function supportAskSeen(view) {
  if (!ask || !D.support || !D.support.ask || !$('.sup-ask', view) || !window.innerWidth || !window.innerHeight) return;
  D.support.ask = null;
  pet.supportAsked().then((d) => d && (D = d));
}

// ---------- 별·후원 안내 (업데이트한 기존 사용자에게 새 버전마다 한 번) ----------
// '새로 생긴 것' 창을 닫으면 따로 뜬다. 보상과 묶지 않는다 (누르든 안 누르든 게임에는 아무 차이가 없다)
let starShown = false;
function starDue() {
  return !!(window.KC_OBSIDIAN && D && D.starAsk && !starShown);
}
function showStarAsk() {
  if (!starDue() || !$('#modal').hidden) return;
  starShown = true;
  const { star, coffee } = D.starAsk;
  const el = openModal(
    `<div class="modal-top"><h2>${t('obs.star.t')}</h2><button class="btn ghost small" data-close>${t('modal.close')}</button></div>
    <div class="star-ask">${icon(star ? 'star' : 'heart', 36)}<p>${t(star ? 'obs.star.d' : 'obs.star.thanks')}</p></div>
    <div class="center star-ask-btns">${star ? `<button class="btn primary" data-star-go>${t('obs.star.btn')}</button>` : ''}${coffee ? `<button class="btn${star ? '' : ' primary'}" data-star-coffee>${icon('heart', 14)}${t('obs.star.coffee')}</button>` : ''}</div>
    ${costumeIdeaRow()}`,
    'star-modal',
  );
  const on = (sel, fn) => {
    const b = $(sel, el);
    if (b) b.addEventListener('click', () => (fn(), closeModal()));
  };
  on('[data-star-go]', () => pet.star());
  on('[data-star-coffee]', () => pet.supportOpen('bmc'));
  // 창 안의 data-act 단추는 화면(view) 단추처럼 자동으로 묶이지 않는다. 코스튬 제안하기는 여기서 따로 잇는다
  const idea = $('[data-act="costumeIdea"]', el);
  if (idea) idea.addEventListener('click', () => pet.costumeIdea());
  pet.starShown().then((d) => d && (D = d));
}

// ---------- 시작 ----------

$('#dev').addEventListener('click', () => act('dev'));
$$('#tabs button').forEach((b) => {
  b.insertAdjacentHTML('afterbegin', icon(b.dataset.icon, 18));
  b.addEventListener('click', () => setTab(b.dataset.tab));
});
// 탭 줄은 Tab 키로 한 번만 들어가고, 안에서는 화살표·Home·End 로 옮긴다
$('#tabs').addEventListener('keydown', (e) => {
  const list = $$('#tabs button').filter((b) => !b.hidden);
  const i = list.indexOf(document.activeElement);
  if (i < 0) return;
  const to = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: list.length - 1 }[e.key];
  if (to == null) return;
  e.preventDefault();
  const b = list[(to + list.length) % list.length];
  setTab(b.dataset.tab);
  b.focus();
});

pet.onData((d) => {
  D = d;
  renderTop();
  // 머리 부분만 늘 고치고, 탭은 보여 주는 내용이 바뀌었을 때만 다시 그린다 (입력 중이면 미룬다)
  refreshView();
});
pet.onMood((m) => {
  if (!D) return;
  D.mood = m;
  renderTop();
});
// [옵시디언] 탭이 열리자마자 탭 이름이 먼저 올 수 있다. 데이터를 받기 전이면 적어 두기만 한다
pet.onTab((t) => (D ? setTab(t) : (tab = t)));
// 호스트가 보내는 알림 (별 · 출석 선물 · 리캡 카드)
if (pet.onToast) pet.onToast((x) => x && toast(x.text, x.icon));

(async () => {
  D = await pet.get();
  if (tab === 'welcome') tab = 'home';
  setTab(tab);
  if (D.firstRun) showWelcome();
  else if (noticeDue()) showNotice();
  else if (D.whatsNew) showWhatsNew();
  else if (starDue()) showStarAsk(); // '새로 생긴 것'에서 '가 보기'로 넘어가 미뤄 둔 별 안내
  animate();
})();
