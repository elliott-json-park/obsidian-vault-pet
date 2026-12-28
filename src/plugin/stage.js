// 펫 무대. 킷커밋 데스크톱판의 '화면 전체를 덮는 투명한 펫 창' 자리.
// 옵시디언 작업 영역(.workspace) 위에 투명한 iframe 을 한 장 덮는다. 바닥은 작업 영역 맨 아래(상태 표시줄 바로 위)다.
//
// 클릭 통과: 데스크톱판은 setIgnoreMouseEvents(true, { forward: true }) 로 클릭은 뒤 창에 넘기고 마우스 움직임만 받았다.
// 여기서는 iframe 을 pointer-events: none 으로 두고, 옵시디언 쪽에서 받은 mousemove 를 iframe 안으로 흘려 넣는다.
// 고양이·말풍선·장난감 위에 올라가면 펫 창이 hover(true) 를 보내고, 그때만 iframe 이 마우스를 받는다.
const { KitFrame } = require('./frame');
const { TouchBridge, listenTouch } = require('./touch');
const { isMobile, isPhone } = require('./mobile');

// 고양이가 걸을 가로 폭이 이보다 좁아지면 (사이드바를 아주 넓힌 때) 예전처럼 작업 영역 전체를 쓴다
const MIN_LANE = 240;

class PetStage {
  constructor(plugin, host) {
    this.plugin = plugin;
    this.host = host;
    this.el = null;
    this.frame = null;
    this.hidden = false;
    this.interactive = false;
    this.mouse = null; // 마지막 마우스 자리 (옵시디언 창 좌표)
    this.safeBottom = 0; // 모바일: 홈 표시줄 높이
    this.dragInset = 0; // 무대 윗변을 내릴 만큼 (맨 위 탭 바 높이, measureDragInset)
    this.cleanup = [];
    this.mobile = isMobile();
    this.touch = this.mobile ? new TouchBridge(this) : null; // 손가락 → 마우스 (plugin/touch.js)
  }

  mount() {
    if (this.el) return;
    const doc = document;
    const el = doc.body.createDiv({ cls: 'kitcommit-stage' });
    this.el = el;
    this.fit();
    const frame = new KitFrame(this.host, 'pet');
    frame.mount(el, { fontCss: this.plugin.fontCss(), dark: this.plugin.isDark() });
    this.frame = frame;
    this.setInteractive(false);
    this.host.attachPet(frame);

    const on = (target, type, fn, opts) => {
      target.addEventListener(type, fn, opts);
      this.cleanup.push(() => target.removeEventListener(type, fn, opts));
    };
    if (this.mobile) this.mountMobile(on);
    // 옵시디언 위에서 움직인 마우스를 펫 창으로 흘려 넣는다 (펫 창이 마우스를 안 받는 동안만)
    on(doc, 'mousemove', (e) => this.forward(e), { capture: true, passive: true });
    on(doc.documentElement, 'mouseleave', () => this.leave(), { passive: true });
    on(window, 'blur', () => this.leave());
    // 펫 창이 직접 받는 마우스 (고양이 위). 우클릭 메뉴를 띄울 자리를 기억한다
    const fw = frame.win;
    const own = (e) => {
      const r = this.rect();
      this.mouse = { x: r.left + e.clientX, y: r.top + e.clientY };
    };
    fw.addEventListener('mousemove', own, { passive: true });
    fw.addEventListener('mousedown', own, { passive: true });
    fw.addEventListener('contextmenu', own, { capture: true });
    // 데스크톱판 펫 창은 포커스를 안 가져갔다(focusable: false). 고양이를 눌러도 쓰던 노트에서 커서가 빠지지 않게 되돌려 준다
    fw.addEventListener('mousedown', () => {
      if (this.mobile) return; // 터치는 옮겨 넣은 사건이라 포커스를 안 가져간다. 되돌려 주면 닫은 키보드가 다시 올라온다
      const a = doc.activeElement;
      this.prevFocus = a && a !== doc.body && a !== frame.iframe ? a : null;
    }, { capture: true });
    fw.addEventListener('mouseup', () => {
      const prev = this.prevFocus;
      this.prevFocus = null;
      // 친구 카드의 글자 칸처럼 펫 창 안에서 글을 쓰는 곳이면 그대로 둔다
      const inner = fw.document.activeElement;
      if (inner && ['INPUT', 'TEXTAREA', 'SELECT'].includes(inner.tagName)) return;
      if (prev && prev.isConnected) setTimeout(() => prev.focus({ preventScroll: true }), 0);
    }, { capture: true });
    // 크기: 작업 영역이 바뀔 때마다 맞춘다 (사이드바 열고 닫기·창 크기)
    const ws = doc.querySelector('.workspace');
    if (ws && window.ResizeObserver) {
      const ro = new ResizeObserver(() => this.fit());
      ro.observe(ws);
      // 사이드바 폭을 끌어 바꾸면 작업 영역은 그대로이고 가운데 편집 영역만 바뀐다 (이슈 #22)
      const root = doc.querySelector('.workspace-split.mod-root');
      if (root) ro.observe(root);
      // 오른쪽 아래 알약은 플러그인들이 상태 표시줄 항목을 붙이면서 나중에 넓어진다. 넓어지면 고양이 길도 다시 줄인다
      const sb = doc.querySelector('.status-bar');
      if (sb) ro.observe(sb);
      this.cleanup.push(() => ro.disconnect());
    }
    on(window, 'resize', () => this.fit());
    // 탭 바가 생기거나 사라지면 무대 윗변도 다시 잡는다 (작업 영역 크기는 그대로라 위 관찰자로는 모른다)
    const wsp = this.plugin.app && this.plugin.app.workspace;
    if (wsp && wsp.on) {
      const ref = wsp.on('layout-change', () => this.fit());
      this.cleanup.push(() => wsp.offref(ref));
    }
  }

  // 모바일: 터치를 받고, 키보드 · 아래쪽 막대가 여닫힐 때 바닥을 다시 맞춘다
  mountMobile(on) {
    this.cleanup.push(listenTouch(window, () => this.touch));
    const timers = new Set();
    // 키보드는 사건 뒤에 한참 움직인다. 바로 한 번, 자리 잡은 뒤에 두 번 더 맞춘다
    const soon = () => {
      this.fit();
      for (const ms of [150, 500]) {
        const id = window.setTimeout(() => {
          timers.delete(id);
          this.fit();
        }, ms);
        timers.add(id);
      }
    };
    if (window.visualViewport) on(window.visualViewport, 'resize', soon);
    on(document, 'focusin', soon);
    on(document, 'focusout', soon);
    // 막대가 스크롤로 숨는 것처럼 아무 사건도 없는 변화는 1초마다 본다
    const watch = window.setInterval(() => !this.hidden && !document.hidden && this.fit(), 1000);
    this.cleanup.push(() => {
      window.clearInterval(watch);
      for (const id of timers) window.clearTimeout(id);
      this.touch.reset();
    });
  }

  unmount() {
    for (const f of this.cleanup) f();
    this.cleanup = [];
    this.host.detachPet();
    if (this.frame) this.frame.destroy();
    this.frame = null;
    if (this.el) this.el.remove();
    this.el = null;
  }

  // 작업 영역에 맞춘다. 바닥은 상태 표시줄 바로 위 (데스크톱판의 '작업표시줄 바로 위')
  // 윗변은 맨 위 탭 바 아래. 제목 표시줄을 숨긴 창에서는 탭 바 빈 곳이 창을 끄는 자리(app-region: drag)인데,
  // 무대가 그 위를 덮으면 pointer-events: none 이어도 창 옮기기·더블클릭 최대화가 막힌다 (이슈 #2)
  rect() {
    if (this.mobile) return this.mobileRect();
    const ws = document.querySelector('.workspace');
    if (ws) {
      const r = ws.getBoundingClientRect();
      if (r.width > 50 && r.height > 50) {
        const sb = document.querySelector('.status-bar');
        const sr = sb && sb.offsetParent ? sb.getBoundingClientRect() : null;
        // 상태 표시줄이 작업 영역 폭을 거의 다 덮을 때만 그 위가 바닥이다. 요즘 옵시디언은 작업 영역이 창 맨 아래까지 오고
        // 상태 표시줄은 오른쪽 아래에 떠 있는 작은 알약이라, 그 윗변을 바닥으로 삼으면 화면 전체에서 고양이가 뜬다 (이슈 #6)
        const spans = sr && sr.width >= r.width * 0.6;
        const bottom = spans && sr.height && sr.top < r.bottom && sr.top > r.top + r.height / 2 ? sr.top : r.bottom;
        const top = Math.min(r.top + this.dragInset, bottom - 50);
        // 가로는 가운데 편집 영역(루트 분할)만. 양옆 사이드바와 리본 아래쪽 버튼(볼트 바꾸기·도움말·설정) 위를 걷지 않게 한다.
        // 오른쪽 아래에 떠 있는 상태 표시줄 알약도 비켜 선다. 고양이를 누르려다 그 버튼을 잘못 누르지 않게 (이슈 #22)
        let left = r.left;
        let right = r.right;
        const root = document.querySelector('.workspace-split.mod-root');
        const rr = root && root.getBoundingClientRect ? root.getBoundingClientRect() : null;
        if (rr && rr.width >= MIN_LANE) {
          left = Math.max(left, rr.left);
          right = Math.min(right, rr.right);
        }
        if (!spans && sr && sr.width && sr.height && sr.bottom > bottom - 80 && sr.left > left + MIN_LANE && sr.left < right) right = sr.left - 4;
        return { left, top, width: right - left, height: bottom - top, right, bottom };
      }
    }
    const sb = document.querySelector('.status-bar');
    const h = window.innerHeight - (sb ? sb.getBoundingClientRect().height : 0);
    return { left: 0, top: 0, width: window.innerWidth, height: h, right: window.innerWidth, bottom: h };
  }

  // 모바일: 바닥은 키보드 · 편집 도구 막대 · 아래쪽 내비게이션 막대 중 가장 위에 있는 것의 바로 위다
  mobileRect() {
    const ws = document.querySelector('.workspace');
    const r = ws ? ws.getBoundingClientRect() : null;
    const box = r && r.width > 50 && r.height > 50 ? r : { left: 0, top: 0, right: window.innerWidth, bottom: window.innerHeight };
    const vv = window.visualViewport;
    let bottom = Math.min(box.bottom, vv ? vv.offsetTop + vv.height : Infinity);
    let bar = false;
    for (const el of document.querySelectorAll('.mobile-toolbar, .mobile-navbar')) {
      const b = el.getBoundingClientRect();
      if (!b.width || !b.height || b.top < box.top + 80 || b.top > window.innerHeight - 8) continue;
      bar = true;
      bottom = Math.min(bottom, b.top);
    }
    if (!bar) bottom = Math.min(bottom, window.innerHeight - this.safeBottom);
    let { left, right } = box;
    // 태블릿은 고정한 사이드바 위를 걷지 않는다. 폰의 사이드바는 화면을 덮는 서랍이라 상관없다
    const root = isPhone() ? null : document.querySelector('.workspace-split.mod-root');
    const rr = root ? root.getBoundingClientRect() : null;
    if (rr && rr.width >= MIN_LANE) {
      left = Math.max(left, rr.left);
      right = Math.min(right, rr.right);
    }
    const top = Math.max(box.top, Math.min(box.top + this.dragInset, bottom - 120));
    return { left, top, width: right - left, height: Math.max(0, bottom - top), right, bottom };
  }

  // 모바일: 맨 위 탭 줄 · 노트 머리줄의 높이 (카드 · 말풍선이 버튼을 덮지 않게)와 홈 표시줄 자리
  measureMobile() {
    const n = parseFloat(getComputedStyle(document.body).getPropertyValue('--safe-area-inset-bottom'));
    this.safeBottom = Number.isFinite(n) ? n : 0;
    const ws = document.querySelector('.workspace');
    if (!ws) return 0;
    const top = ws.getBoundingClientRect().top;
    let inset = 0;
    for (const el of ws.querySelectorAll('.mod-root .workspace-tab-header-container, .mod-root .view-header')) {
      const b = el.getBoundingClientRect();
      if (b.width && b.height && b.top <= top + 120) inset = Math.max(inset, b.bottom - top);
    }
    return inset;
  }

  // 작업 영역 윗변에 붙은 창 끄는 자리(탭 바)의 높이. 스타일을 읽어야 해서 마우스가 움직일 때마다가 아니라 fit() 때만 잰다
  measureDragInset() {
    const ws = document.querySelector('.workspace');
    if (!ws) return 0;
    const top = ws.getBoundingClientRect().top;
    let inset = 0;
    for (const el of ws.querySelectorAll('.workspace-tab-header-container')) {
      const r = el.getBoundingClientRect();
      if (!r.width || !r.height || r.top > top + 4) continue;
      if (getComputedStyle(el).webkitAppRegion !== 'drag') continue;
      inset = Math.max(inset, r.bottom - top);
    }
    return inset;
  }

  fit() {
    if (!this.el) return;
    this.dragInset = this.mobile ? this.measureMobile() : this.measureDragInset();
    const r = this.rect();
    Object.assign(this.el.style, { left: `${Math.round(r.left)}px`, top: `${Math.round(r.top)}px`, width: `${Math.round(r.width)}px`, height: `${Math.round(r.height)}px` });
  }

  forward(e) {
    // 모바일의 mousemove 는 톡 누른 뒤 브라우저가 흉내 내는 것이다. 고양이는 터치 다리로만 움직인다
    if (this.mobile) return;
    if (!this.frame || !this.frame.win || this.hidden) return;
    const r = this.rect();
    this.mouse = { x: e.clientX, y: e.clientY };
    // 펫 창이 직접 받고 있으면 흘려 넣지 않는다 (같은 움직임이 두 번 들어간다)
    if (this.interactive && e.target && e.target.ownerDocument === this.frame.win.document) return;
    const inside = e.clientX >= r.left && e.clientX < r.right && e.clientY >= r.top && e.clientY < r.bottom;
    if (!inside) return this.leave();
    this.outside = false;
    const W = this.frame.win;
    try {
      const ev = new W.MouseEvent('mousemove', {
        clientX: e.clientX - r.left,
        clientY: e.clientY - r.top,
        screenX: e.screenX,
        screenY: e.screenY,
        buttons: e.buttons,
        bubbles: true,
        cancelable: true,
      });
      W.document.dispatchEvent(ev);
    } catch {
      // 펫 창이 막 닫히는 중
    }
  }

  // 마우스가 무대를 벗어났다 (펫 창의 window 'mouseleave')
  // 펫 창이 마우스를 받고 있을 때(고양이 위)는 옵시디언 쪽 mouseleave 가 '펫 창으로 들어갔다'는 뜻이라 흘려 넣지 않는다.
  // 그때는 펫 창이 자기 mouseleave 를 직접 받는다
  leave() {
    if (this.interactive || this.outside || !this.frame || !this.frame.win) return;
    this.outside = true;
    try {
      this.frame.win.dispatchEvent(new this.frame.win.MouseEvent('mouseleave'));
    } catch {
      // 무시
    }
  }

  setInteractive(v) {
    // 모바일은 늘 통과: 펫 창이 직접 받으면 고양이를 누른 뒤 다음 탭이 사라진다
    this.interactive = !!v && !this.mobile;
    if (this.frame && this.frame.iframe) this.frame.iframe.style.pointerEvents = this.interactive ? 'auto' : 'none';
  }

  setHidden(v) {
    this.hidden = !!v;
    if (this.el) this.el.style.display = v ? 'none' : '';
    if (v) this.setInteractive(false);
  }

  visible() {
    return !!this.el && !this.hidden;
  }

  lastMouse() {
    return this.mouse || { x: window.innerWidth - 160, y: window.innerHeight - 160 };
  }
}

module.exports = { PetStage };
