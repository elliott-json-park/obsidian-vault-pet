// 보는 페이지: 목록 → 크게 보기 → 비교 · 폭 · 테마 · 상태 · 피드백 · 결과 복사
(function (W) {
  const $ = (s, el = document) => el.querySelector(s);
  const esc = W.VPD.esc;
  const VPW = W.VPW;

  // 지금 화면에서 찾은 불편한 점. 코드(src/kit/house.js · house.css · pet.js)와 docs 이미지에서 확인한 것만
  const PAIN = [
    ['P1', '글자가 작아요', 'house.css 에 9~12px 글자 크기가 170곳 넘게 있어요. 퀘스트 진행 숫자, 설명 글, 작은 단추가 11~12px 이에요.'],
    ['P2', '누르는 자리가 작아요', '작은 단추(.btn.small)는 위아래 3px 여백에 11px 글자라 높이가 24px 안팎이고, 집중 시간 고르기와 종 단추는 28px 이에요.'],
    ['P3', '상점까지 두 번', '상점은 고양이 탭 안의 작은 탭이에요. 사고 나서 다른 옷과 맞춰 입으려면 옷장 작은 탭으로 다시 가야 해요.'],
    ['P4', '숨은 동작', '홈 타일의 빈 곳을 누르면 자세히 보기(시트)가 열리지만, 그걸 알려 주는 표시가 없어요.'],
    ['P5', '마우스를 올려야 보이는 정보', '오늘 집중 횟수(집중 타일), 배부름 숫자(고양이 타일 막대), 연속 일수 설명은 title 로만 보여요.'],
    ['P6', '퀘스트가 하나만 보여요', '퀘스트 타일은 안 끝난 것 하나만 보여 주고, 나머지와 힌트는 시트를 열어야 봐요.'],
    ['P7', '사이드바에서 길어요', '타일 7개를 다 보려면 스크롤해야 해요. docs/home.png 에서도 노트 지도가 화면 아래에서 잘려 있어요.'],
    ['P8', '설정이 한 줄로 길어요', '설정은 섹션 7개, 항목 30개 넘게 한 화면에 이어지고, 맨 위 칩으로만 옮겨 다녀요.'],
    ['P9', '작은 카드에 할 일이 없어요', '바닥 고양이 카드는 목표, 집중, 밥만 보여 줘요. 할 일을 체크하려면 하우스를 열어야 해요.'],
    ['P10', '레벨과 경험치가 숨어 있어요', '홈 고양이 타일에는 Lv 만 있고, 경험치 막대는 고양이 시트를 열어야 보여요.'],
    ['P11', '기록이 길어요', '배지 174개가 큰 카드 그리드로 이어져 스크롤이 길어요(docs 이미지 기준, 예전 탭 구조 때 찍은 그림).'],
  ];
  // 추천 2개 (만든 뒤 10개를 나란히 보고 고른다)
  const RECO = W.VPW_RECO || { ids: [], why: {} };

  const SCREENS = [['home', '홈'], ['cat', '고양이'], ['records', '기록'], ['settings', '설정'], ['card', '작은 카드']];
  const DEVS = [['side', '사이드바 340'], ['wide', '넓은 탭 960'], ['phone', '휴대폰 390']];
  const THEMES = [['light', '밝게'], ['dark', '어둡게']];
  const STATES = Object.entries(W.VPD.SCENARIOS);
  const PARTS = ['내비게이션', '홈 배치', '버튼', '색', '옷장과 상점', '기록', '설정', '작은 카드'];
  const VERDICT = { like: '좋아요', part: '부분만 좋아요', no: '제외' };

  // ---------- 저장 (막혀 있어도 돌아가게) ----------
  const KEY = 'vault-pet-ui-workshop-v1';
  let mem = {};
  const store = {
    load() {
      try {
        const v = W.localStorage.getItem(KEY);
        if (v) mem = JSON.parse(v) || {};
      } catch (e) {
        store.blocked = true;
      }
      return mem;
    },
    save() {
      try {
        W.localStorage.setItem(KEY, JSON.stringify(mem));
        store.blocked = false;
      } catch (e) {
        store.blocked = true;
      }
    },
    blocked: false,
  };
  store.load();
  mem.fb = mem.fb || {};
  const fbOf = (id) => (mem.fb[id] = mem.fb[id] || { verdict: null, parts: [], memo: '' });

  // ---------- 주소 ----------
  function readHash() {
    const h = location.hash.replace(/^#\/?/, '');
    const [id, q] = h.split('?');
    const p = new URLSearchParams(q || '');
    return { id: id || null, w: p.get('w') || 'side', t: p.get('t') || 'light', s: p.get('s') || 'using', v: p.get('v') || 'home', c: p.get('c') || '', info: p.get('info') !== '0' };
  }
  let R = readHash();
  function go(o, replace) {
    R = { ...R, ...o };
    const q = new URLSearchParams({ w: R.w, t: R.t, s: R.s, v: R.v });
    if (R.c) q.set('c', R.c);
    if (!R.info) q.set('info', '0');
    const h = R.id ? `#/${R.id}?${q}` : '#/';
    if (replace) history.replaceState(null, '', h);
    else history.pushState(null, '', h);
    paint();
  }
  W.addEventListener('popstate', () => { R = readHash(); paint(); });
  W.addEventListener('hashchange', () => { R = readHash(); paint(); });

  // ---------- 그리기 ----------
  const app = $('#app');
  const mounted = new Set();
  function unmountAll() {
    for (const m of mounted) m.destroy();
    mounted.clear();
  }

  function paint() {
    unmountAll();
    if (R.id && (VPW.get(R.id) || R.id === 'now')) paintDetail();
    else paintList();
  }

  function tagsOf(id) {
    const f = mem.fb[id];
    const out = [];
    if (RECO.ids.includes(id)) out.push('<span class="rv-tag reco">추천</span>');
    if (f && f.verdict) out.push(`<span class="rv-tag ${f.verdict}">${VERDICT[f.verdict]}</span>`);
    return out.join('');
  }

  function paintList() {
    document.title = 'Vault Pet 화면 시안 10개';
    const ds = VPW.drafts;
    app.innerHTML = `
      <header class="rv-head">
        <div><h1>Vault Pet 화면 시안 ${ds.length}개</h1>
          <p>미리보기를 누르면 크게 열려요. 크게 연 화면에서 직접 눌러 보고, 폭, 테마, 상태를 바꾸고, 두 시안을 나란히 볼 수 있어요. 고른 것과 메모는 이 브라우저에 남아요.</p></div>
        <div class="rv-tools"><button class="rv-btn primary" data-copy>결과 복사</button></div>
      </header>
      <p class="rv-note">화면 속 이름, 숫자, 노트, 할 일은 모두 예시예요. 실제 기록이 아니에요.${store.blocked ? ' 이 브라우저는 저장이 막혀 있어서, 새로 고치면 고른 것이 사라져요. 결과 복사로 먼저 옮겨 두세요.' : ''}</p>
      ${RECO.ids.length ? `<section class="rv-reco"><div class="rv-reco-in"><h2>추천 2개</h2><ul>${RECO.ids.map((id) => { const d = VPW.get(id); return `<li><b>시안 ${d.no} ${esc(d.name)}</b>: ${esc(RECO.why[id] || '')}</li>`; }).join('')}</ul></div></section>` : ''}
      <main class="rv-grid" aria-label="시안 목록">
        <button class="rv-card" data-open="now"><div class="rv-thumb"><div class="rv-crop" role="img" aria-label="지금 하우스 홈 화면 (docs/home.png 의 오른쪽)" style="background-image:url(${W.VPW_HOME_PNG})"></div></div>
          <div class="rv-card-b"><span class="rv-no">비교용</span><b>지금 화면</b><span>docs/home.png 의 하우스 부분. 3.2.0 의 홈 타일</span></div></button>
        ${ds.map((d) => `<button class="rv-card" data-open="${d.id}" aria-label="시안 ${d.no} ${esc(d.name)} 크게 보기">
          <div class="rv-thumb"><div class="rv-frame" data-thumb="${d.id}"></div></div>
          <div class="rv-card-b"><span class="rv-no">시안 ${d.no}</span><b>${esc(d.name)}</b><span>${esc(d.line)}</span><div class="rv-tags">${tagsOf(d.id)}</div></div></button>`).join('')}
      </main>
      <section class="rv-reco" style="margin-bottom:48px"><div class="rv-reco-in"><h2>지금 화면에서 찾은 불편한 점</h2>
        <p class="line" style="color:var(--muted)">시안마다 이 가운데 무엇을 푸는지 적어 두었어요.</p>
        <ul>${PAIN.map(([k, t, d]) => `<li><b>${k} ${esc(t)}</b>: ${esc(d)}</li>`).join('')}</ul></div></section>`;
    app.querySelectorAll('[data-thumb]').forEach((el) => {
      const host = document.createElement('div');
      host.setAttribute('inert', '');
      el.appendChild(host);
      mounted.add(VPW.mount(host, el.dataset.thumb, { dev: 'side', theme: 'light', scenario: 'using', screen: 'home', thumb: true, h: 600 }));
    });
    app.querySelectorAll('[data-open]').forEach((b) => b.addEventListener('click', () => go({ id: b.dataset.open })));
    bindCopy();
  }

  function seg(name, list, cur) {
    return `<div class="rv-seg" role="group" aria-label="${name}">${list.map(([k, l]) => `<button data-set="${name}:${k}" aria-pressed="${k === cur}">${l}</button>`).join('')}</div>`;
  }

  function paintDetail() {
    const ds = VPW.drafts;
    const isNow = R.id === 'now';
    const d = isNow ? null : VPW.get(R.id);
    const i = isNow ? -1 : ds.indexOf(d);
    const prev = isNow ? ds[ds.length - 1] : ds[(i - 1 + ds.length) % ds.length];
    const next = isNow ? ds[0] : ds[(i + 1) % ds.length];
    document.title = isNow ? '지금 화면' : `시안 ${d.no} ${d.name}`;
    const opts = ['<option value="">비교 안 함</option>', `<option value="now" ${R.c === 'now' ? 'selected' : ''}>지금 화면</option>`, ...ds.filter((x) => x !== d).map((x) => `<option value="${x.id}" ${R.c === x.id ? 'selected' : ''}>시안 ${x.no} ${esc(x.name)}</option>`)].join('');
    app.innerHTML = `<div class="rv-detail">
      <div class="rv-bar">
        <div class="grp"><button class="rv-btn" data-home>← 목록</button><button class="rv-btn" data-go="${prev.id}" aria-label="이전 시안">이전</button><button class="rv-btn" data-go="${next.id}" aria-label="다음 시안">다음</button></div>
        <span class="ttl">${isNow ? '지금 화면' : `시안 ${d.no} ${esc(d.name)}`}</span>
        ${isNow ? '' : `<div class="grp"><span class="rv-lbl">화면</span>${seg('v', SCREENS, R.v)}</div>
        <div class="grp"><span class="rv-lbl">폭</span>${seg('w', DEVS, R.w)}</div>
        <div class="grp"><span class="rv-lbl">테마</span>${seg('t', THEMES, R.t)}</div>
        <div class="grp"><span class="rv-lbl">상태</span>${seg('s', STATES, R.s)}</div>
        <div class="grp"><label class="rv-lbl" for="rv-cmp">비교</label><select class="rv-sel" id="rv-cmp">${opts}</select></div>
        <div class="grp"><button class="rv-btn" data-reset>처음 상태로</button><button class="rv-btn" data-info aria-pressed="${R.info}">설명과 피드백</button></div>`}
        <div class="grp" style="margin-left:auto"><button class="rv-btn primary" data-copy>결과 복사</button></div>
      </div>
      <div class="rv-body ${R.info && !isNow ? '' : 'noinfo'}">
        <div class="rv-stage" id="rv-stage">${isNow ? `<div class="rv-cur"><img src="${W.VPW_HOME_PNG}" alt="지금 하우스 홈 화면"></div>` : colHtml(d.id, '') + (R.c ? colHtml(R.c, 'c') : '')}</div>
        ${R.info && !isNow ? infoHtml(d) : ''}
      </div></div>`;
    if (!isNow) {
      mountCol(d.id, '');
      if (R.c) mountCol(R.c, 'c');
      fitStage();
    }
    app.querySelectorAll('[data-set]').forEach((b) =>
      b.addEventListener('click', () => {
        const [k, v] = b.dataset.set.split(':');
        go({ [k]: v }, true);
      }),
    );
    app.querySelectorAll('[data-go]').forEach((b) => b.addEventListener('click', () => go({ id: b.dataset.go })));
    const h = $('[data-home]', app);
    if (h) h.addEventListener('click', () => go({ id: null }));
    const cmp = $('#rv-cmp', app);
    if (cmp) cmp.addEventListener('change', () => go({ c: cmp.value }, true));
    const rs = $('[data-reset]', app);
    if (rs) rs.addEventListener('click', () => { for (const m of mounted) m.set({ reset: true }); });
    const inf = $('[data-info]', app);
    if (inf) inf.addEventListener('click', () => go({ info: !R.info }, true));
    bindInfo(d);
    bindCopy();
  }
  function colHtml(id, k) {
    if (id === 'now') return `<div class="rv-col"><span class="rv-col-h">지금 화면</span><div class="rv-crop" role="img" aria-label="지금 하우스 홈 화면 (docs/home.png 의 오른쪽)" style="width:${Math.min(600, VPW.SIZES[R.w][0])}px;background-image:url(${W.VPW_HOME_PNG})"></div></div>`;
    const d = VPW.get(id);
    return `<div class="rv-col"><span class="rv-col-h">시안 ${d.no} ${esc(d.name)}</span><div class="rv-scaler" data-scaler="${k}"><div class="rv-frame" data-mount="${k}" data-id="${id}"></div></div></div>`;
  }
  function mountCol(id, k) {
    if (id === 'now') return;
    const el = app.querySelector(`[data-mount="${k}"]`);
    if (!el) return;
    mounted.add(VPW.mount(el, id, { dev: R.w, theme: R.t, scenario: R.s, screen: R.v }));
  }
  // 넓은 탭 둘을 나란히 놓으면 화면을 넘으니 줄여서 보여 준다 (누르기는 그대로 된다)
  function fitStage() {
    const st = $('#rv-stage');
    if (!st) return;
    const [w, h] = VPW.SIZES[R.w];
    const n = st.querySelectorAll('.rv-col').length;
    const avail = st.clientWidth - 40 - (n - 1) * 20;
    const k = Math.min(1, avail / (w * n));
    st.querySelectorAll('[data-scaler]').forEach((el) => {
      el.style.transform = k < 1 ? `scale(${k})` : '';
      el.style.width = w * k + 'px';
      el.style.height = h * k + 'px';
    });
  }
  W.addEventListener('resize', () => { if (R.id) fitStage(); });

  function infoHtml(d) {
    const f = fbOf(d.id);
    const pains = (d.solves || []).map((k) => PAIN.find((p) => p[0] === k)).filter(Boolean);
    return `<aside class="rv-info" aria-label="설명과 피드백">
      <div><h2>시안 ${d.no} ${esc(d.name)}</h2><p class="line">${esc(d.line)}</p></div>
      ${RECO.ids.includes(d.id) ? `<div class="rv-box"><h3>추천 이유</h3><p>${esc(RECO.why[d.id] || '')}</p></div>` : ''}
      <div><h3>핵심 생각</h3><p>${esc(d.idea || '')}</p></div>
      <div><h3>지금보다 편해지는 점</h3><ul>${(d.pros || []).map((x) => `<li>${esc(x)}</li>`).join('')}</ul></div>
      <div><h3>아쉬운 점</h3><ul>${(d.cons || []).map((x) => `<li>${esc(x)}</li>`).join('')}</ul></div>
      ${pains.length ? `<div><h3>푸는 불편</h3><ul>${pains.map((p) => `<li>${p[0]} ${esc(p[1])}</li>`).join('')}</ul></div>` : ''}
      <div><h3>기능이 간 곳</h3><ul>${(d.where || []).map((x) => `<li>${esc(x)}</li>`).join('')}</ul></div>
      ${d.news && d.news.length ? `<div><h3>새 기능</h3><ul>${d.news.map((x) => `<li>${esc(x)}</li>`).join('')}</ul></div>` : ''}
      ${d.taste ? `<div><h3>지난 취향과 다른 점</h3><p>${esc(d.taste)}</p></div>` : ''}
      <div><h3>색과 분위기</h3><p>${esc(d.mood || '')}</p></div>
      <hr style="border:0;border-top:1px solid var(--line);margin:0">
      <div><h3 id="rv-v-h">이 시안은</h3><div class="rv-verdict" role="group" aria-labelledby="rv-v-h">${Object.entries(VERDICT).map(([k, l]) => `<button class="${k}" data-verdict="${k}" aria-pressed="${f.verdict === k}">${l}</button>`).join('')}</div></div>
      <div><h3 id="rv-p-h">마음에 드는 부분</h3><div class="rv-parts" role="group" aria-labelledby="rv-p-h">${PARTS.map((p) => `<label><input type="checkbox" data-part="${p}" ${f.parts.includes(p) ? 'checked' : ''}>${p}</label>`).join('')}</div></div>
      <div><label for="rv-memo"><h3>메모</h3></label><textarea class="rv-memo" id="rv-memo" placeholder="고칠 점, 다른 시안과 섞고 싶은 점">${esc(f.memo)}</textarea>
      <p class="rv-saved" id="rv-saved">${store.blocked ? '이 브라우저는 저장이 막혀 있어요. 결과 복사로 옮겨 두세요.' : '고른 것은 바로 저장돼요.'}</p></div>
    </aside>`;
  }
  function bindInfo(d) {
    if (!d) return;
    const f = fbOf(d.id);
    app.querySelectorAll('[data-verdict]').forEach((b) =>
      b.addEventListener('click', () => {
        f.verdict = f.verdict === b.dataset.verdict ? null : b.dataset.verdict;
        store.save();
        app.querySelectorAll('[data-verdict]').forEach((x) => x.setAttribute('aria-pressed', String(f.verdict === x.dataset.verdict)));
      }),
    );
    app.querySelectorAll('[data-part]').forEach((c) =>
      c.addEventListener('change', () => {
        f.parts = PARTS.filter((p) => app.querySelector(`[data-part="${p}"]`).checked);
        store.save();
      }),
    );
    const m = $('#rv-memo', app);
    if (m) m.addEventListener('input', () => { f.memo = m.value; store.save(); });
  }

  // ---------- 결과 복사 ----------
  function resultText() {
    const ds = VPW.drafts;
    const today = new Date();
    const lines = [`Vault Pet 화면 시안 피드백 (${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')})`, '시안 파일: ui-workshop/review.html (브랜치 ui-workshop)', ''];
    const picked = ds.filter((d) => { const f = mem.fb[d.id]; return f && (f.verdict || f.parts.length || f.memo.trim()); });
    if (!picked.length) lines.push('아직 고른 시안이 없어요.');
    for (const v of ['like', 'part', null, 'no']) {
      for (const d of picked) {
        const f = mem.fb[d.id];
        if (f.verdict !== v) continue;
        lines.push(`[시안 ${d.no} ${d.name}] ${v ? VERDICT[v] : '판단 안 함'}`);
        if (f.parts.length) lines.push(`  마음에 드는 부분: ${f.parts.join(', ')}`);
        if (f.memo.trim()) lines.push(`  메모: ${f.memo.trim().replace(/\n+/g, ' / ')}`);
        lines.push('');
      }
    }
    const none = ds.filter((d) => !picked.includes(d)).map((d) => `시안 ${d.no}`);
    if (none.length && picked.length) lines.push(`아무것도 고르지 않은 시안: ${none.join(', ')}`);
    lines.push('', '이 피드백으로 시안을 고치거나, 고른 시안을 플러그인에 넣을 계획을 세워 줘.');
    return lines.join('\n');
  }
  function bindCopy() {
    app.querySelectorAll('[data-copy]').forEach((b) =>
      b.addEventListener('click', async () => {
        const text = resultText();
        let ok = false;
        try {
          if (navigator.clipboard && W.isSecureContext !== false) {
            await navigator.clipboard.writeText(text);
            ok = true;
          }
        } catch (e) { ok = false; }
        if (!ok) {
          try {
            const ta = document.createElement('textarea');
            ta.value = text;
            ta.style.position = 'fixed';
            ta.style.opacity = '0';
            document.body.appendChild(ta);
            ta.select();
            ok = document.execCommand && document.execCommand('copy');
            ta.remove();
          } catch (e) { ok = false; }
        }
        showCopy(text, ok);
      }),
    );
  }
  function showCopy(text, ok) {
    const box = $('#copybox');
    $('#copybox-t').value = text;
    $('#copybox-msg').textContent = ok ? '복사했어요. Claude Code 에 그대로 붙여 넣으면 돼요. 아래는 복사한 글이에요.' : '복사가 막혀 있어요. 아래 글을 모두 골라 복사해 주세요.';
    box.hidden = false;
    $('#copybox-x').focus();
  }
  $('#copybox-x').addEventListener('click', () => ($('#copybox').hidden = true));
  $('#copybox-sel').addEventListener('click', () => { const t = $('#copybox-t'); t.focus(); t.select(); });
  $('#copybox').addEventListener('keydown', (e) => { if (e.key === 'Escape') $('#copybox').hidden = true; });

  // 키보드: 크게 보기에서 [ ] 로 이전 · 다음 (입력 중에는 안 한다)
  document.addEventListener('keydown', (e) => {
    if (!R.id || e.target.closest('input,textarea,select,[contenteditable]') || e.composedPath().some((n) => n.host)) return;
    const ds = VPW.drafts;
    const i = ds.findIndex((d) => d.id === R.id);
    if (e.key === ']' && i >= 0) go({ id: ds[(i + 1) % ds.length].id });
    if (e.key === '[' && i >= 0) go({ id: ds[(i - 1 + ds.length) % ds.length].id });
  });

  W.VPW_REVIEW = { resultText, PAIN };
  paint();
})(window);
