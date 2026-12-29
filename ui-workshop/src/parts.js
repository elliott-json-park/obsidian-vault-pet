// 시안을 그리고 누르는 일을 받는 틀. 시안 하나 = VPW.draft({...}) 한 번.
// 시안 화면은 shadow DOM 안에 그려서 시안끼리 CSS 가 섞이지 않는다. 폭에 맞추는 것은 @container 로 한다.
(function (W) {
  const D = W.VPD;
  const drafts = [];
  const live = new Set();
  const SIZES = { side: [340, 860], wide: [960, 700], phone: [390, 780] };

  const VPW = {
    drafts,
    SIZES,
    draft(def) {
      def.css = def.css || '';
      drafts.push(def);
      return def;
    },
    lastCss(css) {
      if (drafts.length) drafts[drafts.length - 1].css += '\n' + css;
    },
    get: (id) => drafts.find((d) => d.id === id),
    mount,
    instances: live,
  };

  const icon = (name, px = 16) => {
    try {
      return W.PixelArt.svg(name, px).replace('<svg', '<svg focusable="false"');
    } catch (e) {
      return '';
    }
  };

  // ---------- 노트 지도 ----------
  // 열린 노트 + 두 칸 안의 이웃. 위치는 미리 힘 계산을 돌려 두고, 그릴 때 캔버스 크기에 맞춘다
  const layoutCache = {};
  function graphLayout(center) {
    if (layoutCache[center]) return layoutCache[center];
    const ids = new Set([center]);
    const one = D.neighbors(center);
    one.forEach((i) => ids.add(i));
    one.forEach((i) => D.neighbors(i).forEach((j) => ids.add(j)));
    const list = [...ids];
    let seed = 7 + center * 13;
    const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    const P = list.map((id) => ({ id, x: id === center ? 0 : rnd() * 2 - 1, y: id === center ? 0 : rnd() * 2 - 1, vx: 0, vy: 0, deg: D.neighbors(id).length, hop: id === center ? 0 : one.includes(id) ? 1 : 2 }));
    const E = D.LINKS.filter(([a, b]) => ids.has(a) && ids.has(b)).map(([a, b]) => [list.indexOf(a), list.indexOf(b)]);
    for (let it = 0; it < 400; it++) {
      for (let i = 0; i < P.length; i++)
        for (let j = i + 1; j < P.length; j++) {
          const dx = P[i].x - P[j].x, dy = P[i].y - P[j].y;
          const d2 = Math.max(0.01, dx * dx + dy * dy);
          const f = 0.012 / d2;
          P[i].vx += dx * f; P[i].vy += dy * f; P[j].vx -= dx * f; P[j].vy -= dy * f;
        }
      for (const [a, b] of E) {
        const dx = P[b].x - P[a].x, dy = P[b].y - P[a].y;
        const d = Math.sqrt(dx * dx + dy * dy) || 0.01;
        const f = (d - 0.42) * 0.04;
        P[a].vx += (dx / d) * f; P[a].vy += (dy / d) * f; P[b].vx -= (dx / d) * f; P[b].vy -= (dy / d) * f;
      }
      for (const p of P) {
        p.vx -= p.x * 0.01; p.vy -= p.y * 0.01;
        if (p.id === center) { p.x = 0; p.y = 0; p.vx = p.vy = 0; continue; }
        p.x += p.vx; p.y += p.vy; p.vx *= 0.6; p.vy *= 0.6;
      }
    }
    // -1~1 로 맞춘다
    const mx = Math.max(...P.map((p) => Math.abs(p.x)), 0.1), my = Math.max(...P.map((p) => Math.abs(p.y)), 0.1);
    P.forEach((p) => { p.x /= mx; p.y /= my; });
    return (layoutCache[center] = { P, E });
  }
  function drawGraph(c, inst) {
    const s = inst.s;
    const g = c.getContext('2d');
    const dpr = W.devicePixelRatio || 1;
    const w = c.clientWidth, h = c.clientHeight;
    if (!w || !h) return;
    if (c.width !== Math.round(w * dpr)) c.width = Math.round(w * dpr);
    if (c.height !== Math.round(h * dpr)) c.height = Math.round(h * dpr);
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.clearRect(0, 0, w, h);
    if (s.note == null) return;
    const cs = getComputedStyle(c);
    const col = (k, d) => cs.getPropertyValue(k).trim() || d;
    const { P, E } = graphLayout(s.note);
    const padX = 28, padY = 22;
    const pos = P.map((p) => [padX + ((p.x + 1) / 2) * (w - padX * 2), padY + ((p.y + 1) / 2) * (h - padY * 2 - 14)]);
    c._hit = P.map((p, i) => ({ id: p.id, x: pos[i][0], y: pos[i][1] }));
    g.lineWidth = 1;
    g.strokeStyle = col('--map-line', '#c9bfb3');
    for (const [a, b] of E) {
      g.beginPath();
      g.moveTo(pos[a][0], pos[a][1]);
      g.lineTo(pos[b][0], pos[b][1]);
      g.stroke();
    }
    const font = cs.fontFamily || 'sans-serif';
    const placed = [];
    const order = P.map((p, i) => i).sort((a, b) => P[a].hop - P[b].hop || P[b].deg - P[a].deg);
    const show = new Set();
    for (const i of order) {
      const p = P[i];
      if (!(p.hop <= 1 || w > 520)) continue;
      g.font = `${p.hop === 0 ? 700 : 400} 12px ${font}`;
      const tw = g.measureText(D.NOTES[p.id]).width;
      const box = [pos[i][0] - tw / 2 - 3, pos[i][1] + 6, pos[i][0] + tw / 2 + 3, pos[i][1] + 22];
      if (placed.some((q) => box[0] < q[2] && box[2] > q[0] && box[1] < q[3] && box[3] > q[1])) continue;
      placed.push(box);
      show.add(i);
    }
    P.forEach((p, i) => {
      const r = p.hop === 0 ? 6 : Math.min(5, 2.5 + p.deg * 0.4);
      g.beginPath();
      g.arc(pos[i][0], pos[i][1], r, 0, Math.PI * 2);
      g.fillStyle = p.hop === 0 ? col('--map-cur', '#d0603a') : col('--map-node', '#8a7a6a');
      g.fill();
      if (show.has(i)) {
        g.font = `${p.hop === 0 ? 700 : 400} 12px ${font}`;
        g.fillStyle = col('--map-text', '#4a3c30');
        g.textAlign = 'center';
        g.fillText(D.NOTES[p.id], pos[i][0], pos[i][1] + r + 13);
      }
    });
  }

  // ---------- 한 시안 띄우기 ----------
  function mount(host, id, opts = {}) {
    const def = VPW.get(id);
    const shadow = host.shadowRoot || host.attachShadow({ mode: 'open' });
    const inst = {
      def,
      host,
      shadow,
      o: { dev: 'side', theme: 'light', scenario: 'using', screen: 'home', thumb: false, ...opts },
      s: null,
      ui: {},
      cats: new Map(),
      alive: true,
    };
    const sty = document.createElement('style');
    shadow.innerHTML = '';
    sty.textContent = W.VPW_BASE_CSS + '\n' + def.css;
    shadow.appendChild(sty);
    const rootEl = document.createElement('div');
    rootEl.className = 'vp-root';
    shadow.appendChild(rootEl);
    const view = document.createElement('div');
    view.className = 'vp-view';
    rootEl.appendChild(view);
    const toastEl = document.createElement('div');
    toastEl.className = 'vp-toast';
    toastEl.setAttribute('role', 'status');
    toastEl.setAttribute('aria-live', 'polite');
    rootEl.appendChild(toastEl);
    inst.rootEl = rootEl;
    inst.view = view;
    inst.toastEl = toastEl;

    const api = {
      D,
      esc: D.esc,
      fmt: D.fmt,
      icon,
      get s() { return inst.s; },
      get ui() { return inst.ui; },
      get dev() { return inst.o.dev; },
      get theme() { return inst.o.theme; },
      get wide() { return inst.o.dev === 'wide'; },
      get phone() { return inst.o.dev === 'phone'; },
      set(obj) { Object.assign(inst.ui, obj); render(); },
      act: (name, p) => doAct(name, p || {}),
      toast,
      render: () => render(),
      // 고양이 캔버스. id 가 같으면 다시 그려도 같은 캔버스를 이어 쓴다(움직임이 끊기지 않게)
      cat({ id = 'hero', px = 96, acc, fur, mood, cls = '', still = false, label } = {}) {
        const a = acc != null ? ` data-acc="${D.esc(acc)}"` : '';
        const f = fur ? ` data-fur="${D.esc(fur)}"` : '';
        const m = mood ? ` data-mood="${D.esc(mood)}"` : '';
        return `<canvas class="vp-cat ${cls}" data-cat="${D.esc(id)}"${a}${f}${m}${still ? ' data-still="1"' : ''} width="48" height="48" style="width:${px}px;height:${px}px" ${label ? `role="img" aria-label="${D.esc(label)}"` : 'aria-hidden="true"'}></canvas>`;
      },
      graph({ id = 'map', h = 180, cls = '' } = {}) {
        const s = inst.s;
        const label = s.note == null ? '열린 노트가 없어요' : `'${D.NOTES[s.note]}' 주변 노트 지도. 노트 ${graphLayout(s.note).P.length}개`;
        return `<canvas class="vp-graph ${cls}" data-graph="${id}" style="height:${h}px" role="img" aria-label="${D.esc(label)}"></canvas>`;
      },
      // 설정 한 칸의 입력 (SETTINGS 의 정의 하나). 모양은 시안 CSS 가 정한다: .ctl-sw .ctl-sel .ctl-num .ctl-time .ctl-text .ctl-range
      control(def, idp = 'f') {
        const s = inst.s;
        const v = s.settings[def.key];
        const id = `${idp}-${def.key}`;
        const lab = `aria-label="${D.esc(def.label)}"`;
        if (def.type === 'switch') return `<label class="ctl-sw"><input type="checkbox" role="switch" id="${id}" data-setting="${def.key}" ${v ? 'checked' : ''} ${lab}><span class="ctl-sw-t" aria-hidden="true"></span></label>`;
        if (def.type === 'select') return `<select class="ctl-sel" id="${id}" data-setting="${def.key}" ${lab}>${def.options.map(([k, l]) => `<option value="${k}" ${String(v) === k ? 'selected' : ''}>${D.esc(l)}</option>`).join('')}</select>`;
        if (def.type === 'number') return `<input class="ctl-num tnum" type="number" id="${id}" data-setting="${def.key}" value="${D.esc(v)}" min="${def.min}" max="${def.max}" step="${def.step || 1}" ${lab}>`;
        if (def.type === 'time') return `<input class="ctl-time tnum" type="time" id="${id}" data-setting="${def.key}" value="${D.esc(v)}" ${lab}>`;
        if (def.type === 'range') return `<span class="ctl-range"><input type="range" id="${id}" data-setting="${def.key}" value="${D.esc(v)}" min="${def.min}" max="${def.max}" step="1" ${lab}><b class="tnum">${D.esc(v)}단계</b></span>`;
        return `<input class="ctl-text" type="text" id="${id}" data-setting="${def.key}" value="${D.esc(v)}" maxlength="12" ${lab}>`;
      },
      // LP 판 그림 (src/kit/lp.js) 과 LP 단추 그림 (house.js 의 LP_ICONS)
      lp: ({ hex = '#1c1c22', pat = 'plain', label = '#f2c14e', cls = '' } = {}) => `<canvas class="vp-lp ${cls}" data-lp-hex="${hex}" data-lp-pat="${pat}" data-lp-label="${label}" aria-hidden="true"></canvas>`,
      lpIcon: (k, px = 18) => `<svg class="vp-lpi" width="${px}" height="${px}" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false">${W.VPW_DATA.lpIcons[k] || ''}</svg>`,
      left: (end) => `<span data-left="${end}">${D.leftText(end)}</span>`,
      span: (a, b) => `data-span="${a}|${b}" style="width:${D.spanPct(a, b)}%"`,
    };
    inst.api = api;

    function toast(msg) {
      if (!msg) return;
      toastEl.textContent = msg;
      toastEl.classList.add('on');
      clearTimeout(inst.toastT);
      inst.toastT = setTimeout(() => toastEl.classList.remove('on'), 2600);
    }

    function doAct(name, p) {
      const f = D.ACTS[name];
      if (!f) return toast('이 버튼은 아직 이어지지 않았어요: ' + name);
      const res = f(inst.s, p) || {};
      if (def.onResult) def.onResult(name, res, api, p);
      else if (res.go === 'shop' && def.screens && def.screens.shop) Object.assign(inst.ui, def.screens.shop);
      render();
      if (res.msg) toast(res.msg);
      return res;
    }

    function applyUi(spec) {
      spec.split(';').forEach((pair) => {
        if (!pair) return;
        const at = pair.indexOf('=');
        const k = pair.slice(0, at).trim();
        let v = pair.slice(at + 1).trim();
        if (v === '!') v = !inst.ui[k];
        else if (v === '') v = null;
        inst.ui[k] = v;
      });
    }

    // ---------- 누르기 ----------
    rootEl.addEventListener('click', (e) => {
      const el = e.target.closest('[data-act],[data-ui]');
      if (!el || !rootEl.contains(el) || el.tagName === 'FORM') return;
      if (el.matches('input[type=checkbox],input[type=radio],select,input[type=range]')) return;
      if (el.disabled || el.getAttribute('aria-disabled') === 'true') return;
      if (el.tagName === 'A') e.preventDefault();
      if (el.dataset.ui) applyUi(el.dataset.ui);
      if (el.dataset.act) doAct(el.dataset.act, { ...el.dataset });
      else render();
    });
    rootEl.addEventListener('submit', (e) => {
      const f = e.target.closest('form[data-act]');
      if (!f) return;
      e.preventDefault();
      const fd = Object.fromEntries(new FormData(f));
      const res = doAct(f.dataset.act, { ...f.dataset, ...fd });
      if (res && res.clear) {
        const inp = view.querySelector(`form[data-act="${f.dataset.act}"] input[name]`) || f.querySelector('input[name]');
        if (inp) { inp.value = ''; inp.focus(); }
      }
    });
    rootEl.addEventListener('change', (e) => {
      const el = e.target;
      if (el.matches('[data-setting]')) doAct('setting', { key: el.dataset.setting, value: el.type === 'checkbox' ? el.checked : el.value });
      else if (el.matches('input[data-act],select[data-act]')) doAct(el.dataset.act, { ...el.dataset, value: el.type === 'checkbox' ? el.checked : el.value });
      else if (el.matches('input[data-ui],select[data-ui]')) { applyUi(el.dataset.ui); render(); }
      else if (el.matches('[data-ui-input]')) { inst.ui[el.dataset.uiInput] = el.value; render(); }
    });
    rootEl.addEventListener('input', (e) => {
      const el = e.target;
      if (el.matches('[data-ui-live]')) { inst.ui[el.dataset.uiLive] = el.value; render(); }
    });
    rootEl.addEventListener('keydown', (e) => {
      if (def.keys && def.keys(e, api)) return;
      if (e.key === 'Escape') {
        for (const k of ['modal', 'pop', 'sheet', 'drawer', 'card', 'detail']) {
          if (inst.ui[k]) { inst.ui[k] = null; render(); e.stopPropagation(); return; }
        }
      }
    });
    // 지도 누르기: 가까운 점의 노트를 연다
    rootEl.addEventListener('pointerup', (e) => {
      const c = e.target.closest && e.target.closest('canvas[data-graph]');
      if (!c || !c._hit) return;
      const r = c.getBoundingClientRect();
      const x = e.clientX - r.left, y = e.clientY - r.top;
      let best = null, bd = 18 * 18;
      for (const h of c._hit) {
        const d = (h.x - x) ** 2 + (h.y - y) ** 2;
        if (d < bd) { bd = d; best = h; }
      }
      if (best) doAct('openNote', { note: best.id });
    });
    // 고양이 누르기 (data-cat 캔버스를 감싼 단추가 없을 때)
    rootEl.addEventListener('pointerdown', (e) => {
      const c = e.target.closest && e.target.closest('canvas[data-cat]');
      if (c && !c.closest('[data-act],[data-ui]') && !c.dataset.still) {
        const p = inst.cats.get(c.dataset.cat);
        if (p) p.r.play('happy');
      }
    });

    // ---------- 그리기 ----------
    function focusKey(el) {
      if (!el || el === document.body) return null;
      if (el.id) return '#' + el.id;
      const ds = el.dataset || {};
      if (ds.k) return `[data-k="${ds.k}"]`;
      for (const a of ['act', 'ui', 'setting', 'sub']) if (ds[a]) return `[data-${a}="${CSS.escape(ds[a])}"]${ds.id ? `[data-id="${ds.id}"]` : ''}${ds.key ? `[data-key="${CSS.escape(ds.key)}"]` : ''}${ds.min ? `[data-min="${ds.min}"]` : ''}`;
      if (el.name) return `[name="${el.name}"]`;
      return null;
    }
    function render() {
      if (!inst.alive) return;
      const s = inst.s;
      const active = shadow.activeElement;
      const fk = focusKey(active);
      const sel = active && active.selectionStart != null ? [active.selectionStart, active.selectionEnd, active.value] : null;
      const scrolls = {};
      view.querySelectorAll('[data-scroll]').forEach((el) => (scrolls[el.dataset.scroll] = el.scrollTop));
      const viewScroll = view.scrollTop;
      const app = inst.o.screen === 'card' ? cardScene() : def.render(api);
      view.innerHTML = app;
      const appEl = view.firstElementChild;
      if (appEl) {
        appEl.dataset.theme = inst.o.theme;
        appEl.dataset.dev = inst.o.dev;
      }
      view.dataset.theme = inst.o.theme;
      view.dataset.dev = inst.o.dev;
      view.querySelectorAll('[data-scroll]').forEach((el) => {
        if (scrolls[el.dataset.scroll] != null) el.scrollTop = scrolls[el.dataset.scroll];
      });
      view.scrollTop = viewScroll;
      // 고양이
      const seen = new Set();
      view.querySelectorAll('canvas[data-cat]').forEach((c) => {
        const id = c.dataset.cat;
        const sig = [c.dataset.acc, c.dataset.fur, c.dataset.mood, c.dataset.still].join('|');
        seen.add(id);
        const old = inst.cats.get(id);
        if (old && old.sig === sig && old.canvas !== c) {
          old.canvas.className = c.className;
          old.canvas.style.cssText = c.style.cssText;
          for (const a of ['role', 'aria-label', 'aria-hidden']) {
            if (c.hasAttribute(a)) old.canvas.setAttribute(a, c.getAttribute(a));
            else old.canvas.removeAttribute(a);
          }
          c.replaceWith(old.canvas);
          dress(old.r, old.canvas);
          if (old.still) old.r.frame();
          return;
        }
        const r = new W.PetSprite.PetRenderer(c);
        dress(r, c);
        r.frame();
        inst.cats.set(id, { canvas: c, r, sig, still: !!c.dataset.still });
      });
      for (const k of [...inst.cats.keys()]) if (!seen.has(k)) inst.cats.delete(k);
      // 고양이에게 보낼 동작 (밥 먹기, 기뻐하기)
      if (s.fx.length) {
        const fx = s.fx.splice(0);
        for (const { r, still } of inst.cats.values()) if (!still) fx.forEach((a) => r.play(a));
      }
      // LP 판
      if (W.LpArt) view.querySelectorAll('canvas[data-lp-hex]').forEach((c) => W.LpArt.draw(c, { hex: c.dataset.lpHex, pat: c.dataset.lpPat, label: c.dataset.lpLabel }));
      // 지도
      view.querySelectorAll('canvas[data-graph]').forEach((c) => drawGraph(c, inst));
      // 초점 되살리기
      if (fk && !inst.o.thumb) {
        let el = null;
        try { el = view.querySelector(fk); } catch (e) { el = null; }
        if (el && el !== shadow.activeElement) {
          el.focus({ preventScroll: true });
          if (sel && el.value === sel[2] && el.setSelectionRange) try { el.setSelectionRange(sel[0], sel[1]); } catch (e) {}
        }
      }
      if (def.after) def.after(view, api);
    }
    function dress(r, c) {
      const s = inst.s;
      r.setStage('cat');
      r.setAccessory(c.dataset.acc != null ? c.dataset.acc : D.accString(s));
      r.setFur(c.dataset.fur || s.pet.fur);
      r.setEars(s.pet.ears);
      r.setTail(s.pet.tail);
      r.setMood(c.dataset.mood || s.pet.mood);
    }

    // 작은 카드 보기: 옵시디언 노트 화면을 흉내 내고, 바닥 고양이를 누르면 시안의 카드가 뜬다
    function cardScene() {
      const s = inst.s;
      const open = !!inst.ui.card;
      const phone = inst.o.dev === 'phone';
      const lines = ['쿠키 굽기, 긴 산책 한 번, 25일에는 노트북 덮기.', '', '쉬기 전에 할 일', '☐ 마지막 청구서 보내기', '☐ 올해 돌아보기 마무리', '☐ 선물 포장하기', '', '올해 잘된 것', '매일 조금씩 쓴 게 일요일에 몰아 쓴 것보다 나았다.'];
      return `<div class="vp-scene ${phone ? 'phone' : ''}">
        <div class="vp-note" aria-hidden="true"><div class="vp-note-bar"><span>노트</span><span>/</span><b>연말 계획</b></div>
          <h1>연말 계획</h1>${lines.map((l) => (l ? `<p class="${/^(쉬기|올해 잘)/.test(l) ? 'h' : ''}">${D.esc(l)}</p>` : '<p>&nbsp;</p>')).join('')}</div>
        <div class="vp-floor">
          <button class="vp-floorcat" data-ui="card=!" aria-expanded="${open}" aria-label="${D.esc(s.pet.name)} 작은 카드 ${open ? '닫기' : '열기'}">${api.cat({ id: 'floor', px: phone ? 72 : 64 })}</button>
          ${open ? `<div class="vp-cardwrap" role="dialog" aria-label="${D.esc(s.pet.name)} 작은 카드">${def.card(api)}</div>` : `<p class="vp-hint">바닥의 고양이를 눌러 보세요</p>`}
        </div>
        ${phone ? '<div class="vp-mtool" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></div>' : '<div class="vp-status" aria-hidden="true"><span>링크 1개</span><span>83단어</span><span>' + D.esc(s.pet.name) + ' Lv.' + s.pet.lv + '</span></div>'}
      </div>`;
    }

    inst.set = (o) => {
      const prev = inst.o;
      inst.o = { ...inst.o, ...o };
      if (!inst.s || o.scenario && o.scenario !== prev.scenario || o.reset) {
        inst.s = D.createState(inst.o.scenario);
        inst.ui = {};
        if (def.init) def.init(api);
        if (def.screens && def.screens[inst.o.screen]) Object.assign(inst.ui, def.screens[inst.o.screen]);
      } else if (o.screen && o.screen !== prev.screen && def.screens && def.screens[o.screen]) {
        inst.ui = {};
        Object.assign(inst.ui, def.screens[o.screen]);
      } else if (o.screen === 'card' && prev.screen !== 'card') inst.ui.card = false;
      const [w, h] = SIZES[inst.o.dev] || SIZES.side;
      rootEl.style.width = w + 'px';
      rootEl.style.height = (inst.o.h || h) + 'px';
      render();
    };
    inst.destroy = () => {
      inst.alive = false;
      live.delete(inst);
      shadow.innerHTML = '';
    };
    inst.render = render;
    inst.act = doAct;
    live.add(inst);
    inst.set({});
    return inst;
  }

  // ---------- 1초마다 / 움직임 ----------
  setInterval(() => {
    for (const inst of live) {
      if (!inst.alive || !inst.s) continue;
      const ch = D.tick(inst.s);
      if (ch) {
        inst.render();
        if (ch.msg) inst.api.toast(ch.msg);
        continue;
      }
      inst.view.querySelectorAll('[data-left]').forEach((el) => (el.textContent = D.leftText(Number(el.dataset.left))));
      inst.view.querySelectorAll('[data-span]').forEach((el) => {
        const [a, b] = el.dataset.span.split('|').map(Number);
        el.style.width = D.spanPct(a, b) + '%';
      });
      inst.view.querySelectorAll('[data-ring]').forEach((el) => {
        const [a, b] = el.dataset.ring.split('|').map(Number);
        el.style.setProperty('--p', D.spanPct(a, b) / 100);
      });
      if (inst.s.lp) inst.view.querySelectorAll('[data-lp-pos]').forEach((el) => (el.style.width = inst.s.lp.pos * 100 + '%'));
    }
  }, 1000);
  function loop() {
    if (!document.hidden && !D.reduceMotion()) {
      for (const inst of live) {
        if (!inst.alive || inst.o.thumb && inst.o.frozen) continue;
        for (const c of inst.cats.values()) if (!c.still && c.canvas.isConnected) c.r.frame();
      }
    }
    setTimeout(loop, 70);
  }
  loop();
  // 창 크기가 바뀌면 지도를 다시 그린다
  W.addEventListener('resize', () => {
    for (const inst of live) inst.view.querySelectorAll('canvas[data-graph]').forEach((c) => drawGraph(c, inst));
  });

  W.VPW = VPW;
})(window);
