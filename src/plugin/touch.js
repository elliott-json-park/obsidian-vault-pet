// 손가락 · 펜을 펫 창의 마우스 사건으로 옮긴다 (모바일 옵시디언만, 3.1.0 베타).
// 고양이 조작은 전부 mousedown · mousemove · mouseup · dblclick · contextmenu 로 되어 있는데, 모바일 웹뷰는 끌기를 스크롤로 가져가서 마우스 사건을 안 보낸다.
// 고양이 · 카드 · 말풍선 · 바닥 물건 위에서 시작한 터치만 가로채고, 그 밖의 터치(노트 스크롤 · 글쓰기)는 그대로 지나간다.
// 이 방식은 AglavraOwl 의 vault-pet-mobile 포크(MIT)를 참고했다.

const SLOP = 10; // 이 안에서 움직이면 아직 '톡' (손 떨림)
const LONG_MS = 500; // 길게 누르기 = 우클릭 메뉴
const DBL_MS = 320; // 두 번 톡 = 하우스
const DBL_PX = 40;
// 고양이 위에 겹쳐 뜨는 옵시디언 화면. 여기서 시작한 터치는 고양이 것이 아니다
const ABOVE = '.workspace-drawer, .workspace-drawer-backdrop, .modal-container, .menu, .suggestion-container, .popover, .notice-container, .mobile-toolbar, .mobile-navbar';

class TouchBridge {
  constructor(stage) {
    this.stage = stage;
    this.tp = null; // 누르고 있는 손가락
    this.lastTap = null;
  }

  petWin() {
    const st = this.stage;
    return st.frame && st.frame.win && !st.hidden ? st.frame.win : null;
  }

  // 터치 자리를 펫 창 좌표로
  local(t, frameEl) {
    const off = frameEl ? frameEl.getBoundingClientRect() : { left: 0, top: 0 };
    const r = this.stage.rect();
    const cx = t.clientX + off.left;
    const cy = t.clientY + off.top;
    return { cx, cy, x: cx - r.left, y: cy - r.top, inside: cx >= r.left && cx < r.right && cy >= r.top && cy < r.bottom };
  }

  swallow(e) {
    if (e.cancelable) e.preventDefault();
    e.stopImmediatePropagation();
  }

  fire(type, target, buttons, button = 0) {
    const W = this.petWin();
    const tp = this.tp;
    if (!W || !tp) return;
    try {
      target.dispatchEvent(new W.MouseEvent(type, { bubbles: true, cancelable: true, view: W, clientX: tp.x, clientY: tp.y, screenX: tp.x, screenY: tp.y, button, buttons }));
    } catch {
      // 펫 창이 막 닫히는 중
    }
  }

  start(e, frameEl) {
    // 손가락이 하나뿐인데 누르고 있는 것이 남아 있으면 떼는 사건을 놓친 것이다 (키보드 · 메뉴 · 화면 전환)
    if (this.tp && e.touches.length === 1) this.reset();
    if (this.tp || e.touches.length !== 1) return;
    const W = this.petWin();
    if (!W || !W.__kcHit) return;
    const t = e.changedTouches[0];
    const p = this.local(t, frameEl);
    const el = e.target;
    const hit = p.inside && !(el && el.closest && el.closest(ABOVE)) ? W.__kcHit(p.x, p.y) : null;
    if (!hit) {
      this.stage.leave(); // 딴 데를 만지면 카드를 닫는다
      return;
    }
    this.swallow(e);
    this.stage.outside = false;
    this.stage.mouse = { x: p.cx, y: p.cy };
    // 손가락은 굵다. 살짝 빗나갔으면 고양이 위의 가장 가까운 자리로 당겨서 누른다
    const doc = W.document;
    const over = doc.elementFromPoint(hit.x, hit.y);
    const target = over && over !== doc.body && over !== doc.documentElement && over.id !== 'field' ? over : doc.getElementById('pet');
    this.tp = { id: t.identifier, frameEl, x0: p.cx, y0: p.cy, dx: hit.x - p.x, dy: hit.y - p.y, x: hit.x, y: hit.y, moved: false, long: false, target };
    this.tp.timer = window.setTimeout(() => this.longPress(), LONG_MS);
    this.fire('mousemove', doc, 0);
    this.fire('mousedown', target, 1);
  }

  // 누르고 있던 손가락의 사건인가
  mine(e) {
    return this.tp ? [...e.changedTouches].find((t) => t.identifier === this.tp.id) : null;
  }

  move(e) {
    const t = this.mine(e);
    if (!t) return;
    this.swallow(e);
    const tp = this.tp;
    if (tp.long) return;
    const p = this.local(t, tp.frameEl);
    if (!tp.moved && Math.hypot(p.cx - tp.x0, p.cy - tp.y0) < SLOP) return;
    tp.moved = true;
    window.clearTimeout(tp.timer);
    tp.x = p.x + tp.dx;
    tp.y = p.y + tp.dy;
    const W = this.petWin();
    if (W) this.fire('mousemove', W.document, 1);
  }

  end(e, cancelled) {
    if (!this.mine(e)) return;
    this.swallow(e);
    const tp = this.tp;
    this.release(cancelled);
    if (cancelled || tp.moved || tp.long) {
      this.lastTap = null;
      return;
    }
    const W = this.petWin();
    if (!W) return;
    this.tp = tp;
    this.fire('click', tp.target, 0);
    const now = Date.now();
    const prev = this.lastTap;
    const twice = prev && now - prev.t <= DBL_MS && Math.hypot(prev.x - tp.x, prev.y - tp.y) <= DBL_PX;
    if (twice) this.fire('dblclick', tp.target, 0);
    this.lastTap = twice ? null : { t: now, x: tp.x, y: tp.y };
    this.tp = null;
    if (/^(INPUT|TEXTAREA|SELECT)$/.test(tp.target.tagName) && tp.target.focus) tp.target.focus();
  }

  // 손을 뗀다. 메뉴를 띄웠거나 끊긴 터치는 쓰다듬기로 치지 않게 오른쪽 버튼으로 뗀다 (끌던 것은 왼쪽 버튼으로 떼야 놓인다)
  release(cancelled) {
    const tp = this.tp;
    if (!tp) return;
    window.clearTimeout(tp.timer);
    const W = this.petWin();
    if (W) {
      const quiet = !tp.moved && (cancelled || tp.long);
      this.fire('mouseup', W.document, 0, quiet ? 2 : 0);
      if (quiet) this.fire('mousemove', W.document, 0); // 누름 상태를 비운다
    }
    this.tp = null;
  }

  longPress() {
    const tp = this.tp;
    if (!tp || tp.moved) return;
    tp.long = true;
    this.fire('contextmenu', tp.target, 0, 2);
  }

  reset() {
    this.release(true);
    this.lastTap = null;
  }
}

// win 에서 시작한 터치를 듣는다. get() = 지금 무대의 다리 (고양이를 껐다 켜면 새것이 된다). frameEl = 그 창을 담은 iframe (하우스 탭).
// 돌려주는 함수를 부르면 뗀다
function listenTouch(win, get, frameEl) {
  const opts = { capture: true, passive: false };
  const via = (fn) => (e) => {
    const b = get();
    if (b) fn(b, e);
  };
  const on = {
    touchstart: via((b, e) => b.start(e, frameEl)),
    touchmove: via((b, e) => b.move(e)),
    touchend: via((b, e) => b.end(e, false)),
    touchcancel: via((b, e) => b.end(e, true)),
  };
  for (const k of Object.keys(on)) win.addEventListener(k, on[k], opts);
  return () => {
    for (const k of Object.keys(on)) win.removeEventListener(k, on[k], opts);
  };
}

module.exports = { TouchBridge, listenTouch, SLOP, LONG_MS, DBL_MS, ABOVE };
