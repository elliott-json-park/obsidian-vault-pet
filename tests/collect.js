'use strict';
/*
 * Vault Pet Plus 고양이 모으기 검사 (품종 · 고양이마다 따로 자라기 · 만남 · 길들이기).   node tests/collect.js
 */
const path = require('path');
const assert = require('assert');

const src = path.join(__dirname, '..', 'src');
const C = require(path.join(src, 'core/collection'));
const { BREEDS, breedOf } = require(path.join(src, 'core/breeds'));
const growth = require(path.join(src, 'core/growth'));

const tests = [];
const test = (name, fn) => tests.push({ name, fn });

/* ── 품종 ── */

test('clampLook · clampLooks: 변종을 좁히면 저장된 생김새를 그 안으로 (조형 꼬리 품종은 긴 꼬리, 별밤은 blue 없음), 별 털색 · 처음 고양이는 그대로, 바뀐 게 없으면 같은 객체', () => {
  const { clampLook } = require(path.join(src, 'core/breeds'));
  const bob = { fur: 'blue', ears: 'small', tail: 'bob', name: 'x' };
  assert.deepStrictEqual(clampLook(breedOf('tide'), bob), { ...bob, tail: 'long' });
  assert.deepStrictEqual(clampLook(breedOf('star'), { fur: 'blue', ears: 'small', tail: 'long' }), { fur: 'black', ears: 'small', tail: 'long' });
  const aurora = { fur: 'aurora', ears: 'round', tail: 'long' };
  assert.strictEqual(clampLook(breedOf('star'), aurora), aurora, '별 털색은 품종과 상관없다');
  assert.strictEqual(clampLook(breedOf('cheese'), bob), bob, '처음 고양이는 제한 없음');
  const dango = { fur: 'choco', ears: 'fold', tail: 'bob' };
  assert.strictEqual(clampLook(breedOf('dango'), dango), dango, '평범한 꼬리 품종은 짧은 꼬리 그대로');
  let s = C.setCat(C.adopt(C.seed({}, 0), 'tide', { raw: 0, chars: 0, now: 1 }), 'tide', { look: bob });
  s = { ...s, stray: { breed: 'star', at: 0, until: 1, look: { fur: 'blue', ears: 'round', tail: 'bob' } } };
  const out = C.clampLooks(s);
  assert.strictEqual(out.cats.tide.look.tail, 'long');
  assert.deepStrictEqual(out.stray.look, { fur: 'black', ears: 'round', tail: 'long' });
  assert.strictEqual(C.clampLooks(out), out, '바뀐 게 없으면 같은 상태');
});

test('breeds: 15 품종, 처음 고양이는 core/growth.js 의 STAGES 와 같은 진화 조건, 품종마다 단계 열쇠가 겹치지 않는다', () => {
  assert.strictEqual(BREEDS.length, 15);
  const cheese = breedOf('cheese');
  assert.deepStrictEqual(cheese.stages.map((s) => s.key), ['cat', 'cat2', 'cat3']);
  assert.deepStrictEqual(cheese.stages.slice(1).map((s) => s.need), growth.STAGES.slice(1).map((s) => s.need));
  const keys = BREEDS.flatMap((b) => b.stages.map((s) => s.key));
  assert.strictEqual(new Set(keys).size, keys.length);
  for (const b of BREEDS) {
    assert.strictEqual(b.stages.length, 3, b.key);
    assert.ok(b.stages[1].need.level < b.stages[2].need.level, b.key);
    // 진화 조건마다 레벨 + 그 품종의 습관이 적어도 하나
    assert.ok(Object.keys(b.stages[1].need).length >= 2, b.key);
  }
  assert.ok(BREEDS.filter((b) => b.rarity === 'rare').length >= 1);
});

test('variants: 품종의 자연 변종은 기본 털색 · 귀를 품고 다 실제 키, 처음 고양이는 제한 없음, 길고양이는 그 안에서 생긴다', () => {
  const { variantsOf, rollLook } = require(path.join(src, 'core/breeds'));
  const { FURS, EAR_SHAPES, TAIL_SHAPES } = require(path.join(src, 'core/growth'));
  const furKeys = FURS.filter((f) => !f.stars).map((f) => f.key);
  assert.strictEqual(variantsOf(breedOf('cheese')), null);
  for (const b of BREEDS.filter((x) => x.rarity !== 'start')) {
    const v = variantsOf(b);
    assert.strictEqual(v.fur[0], b.fur, b.key);
    assert.strictEqual(v.ears[0], b.ears, b.key);
    for (const f of v.fur) assert.ok(furKeys.includes(f), `${b.key} fur ${f}`);
    for (const e of v.ears) assert.ok(EAR_SHAPES.includes(e), `${b.key} ears ${e}`);
    for (const t of v.tail) assert.ok(TAIL_SHAPES.includes(t), `${b.key} tail ${t}`);
    assert.ok(v.fur.length >= 2 && v.ears.length >= 2, `${b.key} 변종이 둘 이상`);
  }
  assert.deepStrictEqual(rollLook(breedOf('cheese')), { fur: 'cheese', ears: 'perk', tail: 'long' });
  const d = rollLook(breedOf('dango'), () => 0.99);
  assert.deepStrictEqual(d, { fur: 'cream', ears: 'mismatch', tail: 'bob' });
  let s = { ...C.seed({}, 0), tickets: [{ why: 'luck', due: 1 }] };
  s = C.startStray(s, 'dango', 1, 1000, () => 0);
  assert.deepStrictEqual(s.stray.look, { fur: 'choco', ears: 'fold', tail: 'long' });
});

test('breeds: 단계마다 네 언어 이름 · 그림 · 전용 모션이 있고, 진화 조건의 습관은 habitsOf 가 세는 것이다', () => {
  const fs = require('fs');
  const I18N = require(path.join(src, 'kit/i18n'));
  globalThis.I18N = I18N;
  for (const f of ['i18n-obsidian', 'i18n-goals', 'i18n-v2', 'i18n-plus']) require(path.join(src, 'kit', f));
  const art = fs.readFileSync(path.join(src, 'kit/breeds.js'), 'utf8');
  const registered = art.slice(art.indexOf('Object.assign(S.STAGE'));
  // 같은 이름의 function 선언이 둘이면 뒤엣것이 앞엣것을 조용히 덮는다 (호이스팅)
  const fnNames = [...art.matchAll(/^\s*function (\w+)\(/gm)].map((m) => m[1]);
  assert.deepStrictEqual(fnNames.filter((x, i) => fnNames.indexOf(x) !== i), [], '그림 파일의 function 이름이 겹친다');
  const motions = fs.readFileSync(path.join(src, 'kit/motions.js'), 'utf8');
  const { STAGE_MOTIONS } = require(path.join(src, 'core/breeds'));
  const habits = Object.keys(C.habitsOf(C.seed({}, 0), 'cheese', { chars: 0, links: 0 }));
  for (const b of BREEDS) {
    for (const lang of Object.keys(I18N.UI)) {
      assert.ok(I18N.UI[lang]['breed.' + b.key], `${lang} breed.${b.key}`);
      for (const st of b.stages) assert.ok(I18N.UI[lang]['stage.' + st.key], `${lang} stage.${st.key}`);
      for (const st of b.stages) for (const k of Object.keys(st.need).filter((k) => k !== 'level')) assert.ok(I18N.UI[lang]['need.' + k], `${lang} need.${k}`);
    }
    for (const st of b.stages) {
      assert.ok(new RegExp(`\\b${st.key}\\b`).test(registered), `art ${st.key}`);
      for (const k of Object.keys(st.need).filter((k) => k !== 'level')) assert.ok(habits.includes(k), `${st.key} need.${k} is counted`);
    }
    for (const st of b.stages.slice(1)) {
      const list = STAGE_MOTIONS[st.key] || [];
      assert.ok(list.length, `motions ${st.key}`);
      for (const m of list) assert.ok(new RegExp(`^    ${m}: \\{`, 'm').test(motions), `motion ${m}`);
    }
  }
});

/* ── 처음 상태 ── */

test('seed: 지금 고양이(치즈)가 첫 고양이, 경험치는 그대로, 맞힌 문제도 이어받는다', () => {
  const s = C.seed({ correct: 20 });
  assert.strictEqual(s.active, 'cheese');
  assert.deepStrictEqual(Object.keys(s.cats), ['cheese']);
  assert.strictEqual(C.xpAdjust(s), 0, '치즈는 지금까지 쓴 걸 그대로 다 가진다');
  assert.strictEqual(s.cats.cheese.correct, 20);
  assert.ok(s.seen.cheese != null);
});

/* ── 고양이마다 따로 자란다 ── */

test('switchTo: 데려온 고양이만 경험치를 받고, 쉬는 고양이는 그 자리에 멈춘다', () => {
  let s = C.seed({ correct: 0 });
  s = C.adopt(s, 'puff', { raw: 1000, chars: 8000, now: 1 });
  assert.strictEqual(s.active, 'cheese', '데려오기만 하고 아직 안 바꿨다');
  s = C.switchTo(s, 'puff', { raw: 1000, chars: 8000 });
  assert.strictEqual(s.active, 'puff');
  // 새 고양이는 0 부터
  assert.strictEqual(1000 + C.xpAdjust(s), 0);
  // 더 써서 raw 1300 이 되면 새 고양이만 300
  assert.strictEqual(1300 + C.xpAdjust(s), 300);
  assert.strictEqual(C.catXp(s, 'cheese', 1300), 1000, '치즈는 바꾸기 전 1000 에 멈춘다');
  // 다시 치즈로: 치즈는 1000 에서 이어 간다
  s = C.switchTo(s, 'cheese', { raw: 1300, chars: 9000 });
  assert.strictEqual(1500 + C.xpAdjust(s), 1200);
  assert.strictEqual(C.catXp(s, 'puff', 1500), 300);
});

test('habitsOf: 글자 · 맞힌 문제 · 밤 · 날은 고양이마다, 링크는 볼트 전체', () => {
  let s = C.seed({ correct: 5 });
  s = C.adopt(s, 'puff', { raw: 0, chars: 100, now: 1 });
  s = C.switchTo(s, 'puff', { raw: 0, chars: 100 });
  s = C.addCorrect(s);
  s = C.recordActivity(s, 300, 23);
  s = C.recordActivity(s, 300, 23);
  s = C.recordActivity(s, 301, 14);
  s = C.recordActivity(s, 302, 7);
  s = C.recordActivity(s, 302, 8);
  s = C.addFocus(s);
  const h = C.habitsOf(s, 'puff', { chars: 600, links: 9 });
  assert.deepStrictEqual(h, { chars: 500, correct: 1, links: 9, nights: 1, days: 3, dawns: 1, focus: 1 });
  assert.strictEqual(C.habitsOf(s, 'cheese', { chars: 600, links: 9 }).correct, 5);
  assert.strictEqual(C.habitsOf(s, 'cheese', { chars: 600, links: 9 }).focus, 0, '집중은 데려온 고양이만');
});

test('habitsOf: 노트에 쓴 링크도 데려온 고양이의 이은 카드(correct)로 센다', () => {
  let s = C.seed({ correct: 2 });
  delete s.cats.cheese.linked; // 옛 저장
  s = C.addLinks(s, 3);
  s = C.addLinks(s, 0);
  assert.strictEqual(C.habitsOf(s, 'cheese', { chars: 0, links: 0 }).correct, 5);
  s = C.adopt(s, 'puff', { raw: 0, chars: 0, now: 1 });
  s = C.switchTo(s, 'puff', { raw: 0, chars: 0 });
  s = C.addLinks(s, 4);
  assert.strictEqual(C.habitsOf(s, 'puff', { chars: 0, links: 0 }).correct, 4);
  assert.strictEqual(C.habitsOf(s, 'cheese', { chars: 0, links: 0 }).correct, 5, '쉬는 고양이는 안 는다');
  // 두 기기 합치기: 다른 습관처럼 큰 쪽
  assert.strictEqual(C.mergeCatHabits({ linked: 7 }, { linked: 9 }).linked, 9);
});

test('habitsOf · recordActivity: 옛 저장(dawns · focus 없음)도 0 에서 센다', () => {
  let s = C.seed({ correct: 0 });
  delete s.cats.cheese.dawns;
  delete s.cats.cheese.focus;
  assert.deepStrictEqual(C.habitsOf(s, 'cheese', { chars: 0, links: 0 }), { chars: 0, correct: 0, links: 0, nights: 0, days: 0, dawns: 0, focus: 0 });
  s = C.recordActivity(s, 10, 6);
  s = C.addFocus(s);
  const h = C.habitsOf(s, 'cheese', { chars: 0, links: 0 });
  assert.strictEqual(h.dawns, 1);
  assert.strictEqual(C.peakOf(s), 0);
  // 그 시간이 아니면 없던 날 목록을 새로 쓰지 않는다
  let t = C.seed({ correct: 0 });
  delete t.cats.cheese.dawns;
  delete t.cats.cheese.peak;
  t = C.recordActivity(t, 10, 14);
  assert.ok(!('dawns' in t.cats.cheese));
  assert.strictEqual(C.peakOf(t), 0);
  assert.strictEqual(h.focus, 1);
});

test('checkTriggers: 아침에 쓴 날 · 집중 세션 수로도 만남 표가 생긴다', () => {
  const none = { chars: 0, correct: 0, links: 0, tidy: 0, streak: 0, night: false, weekend: false, notesToday: 0, bigNotes: 0, allClear: false, dawn: false, focusTotal: 0 };
  const quiet = C.checkTriggers(C.seed({}, 0), none, 10, () => 0);
  assert.deepStrictEqual(quiet.fired, []);
  const r = C.checkTriggers(C.seed({}, 0), { ...none, dawn: true, focusTotal: 3 }, 10, () => 0);
  assert.deepStrictEqual(r.fired.sort(), ['dawn', 'focus3']);
  assert.strictEqual(r.state.tickets.length, 2);
});

test('growth: 품종마다 단계 · 조건이 다르고, 조건은 레벨 + 그 품종의 습관', () => {
  const stages = breedOf('puff').stages;
  const usage = { totals: () => ({ c: 0 }) };
  const need = stages[1].need;
  const xpAt = (lv) => 25 * (lv - 1) ** 2;
  const g1 = growth.computeGrowth(0, usage, () => xpAt(need.level), { chars: need.chars - 1 }, { stages });
  assert.strictEqual(g1.stageKey, stages[0].key);
  assert.strictEqual(g1.nextNeed.chars, need.chars);
  assert.strictEqual(g1.have.chars, need.chars - 1);
  const g2 = growth.computeGrowth(0, usage, () => xpAt(need.level), { chars: need.chars }, { stages });
  assert.strictEqual(g2.stageKey, stages[1].key);
  // adjust 로 다른 고양이의 경험치를 만든다
  const g3 = growth.computeGrowth(0, usage, () => 5000, {}, { stages, adjust: -5000 });
  assert.strictEqual(g3.xp, 0);
  assert.strictEqual(g3.level, 1);
});

/* ── 만남 ── */

test('triggers: 조건을 넘으면 한 번만 표가 생기고, 표는 며칠 안에 만날 날이 정해진다', () => {
  let s = C.seed({ correct: 0 });
  const quiet = { chars: 0, correct: 0, links: 0, tidy: 0, streak: 0, night: false, weekend: false, notesToday: 0, bigNotes: 0, allClear: false };
  let r = C.checkTriggers(s, quiet, 100, () => 0.1);
  assert.strictEqual(r.state.tickets.length, 0);
  r = C.checkTriggers(s, { ...quiet, chars: 1e9, correct: 1e9 }, 100, () => 0.1);
  assert.ok(r.state.tickets.length >= 2);
  for (const t of r.state.tickets) assert.ok(t.due >= 100 && t.due <= 103, JSON.stringify(t));
  const again = C.checkTriggers(r.state, { ...quiet, chars: 1e9, correct: 1e9 }, 101, () => 0.5);
  assert.strictEqual(again.state.tickets.length, r.state.tickets.length, '같은 조건으로 또 생기지 않는다');
});

test('rollDaily: 하루 한 번만 굴리고, 아주 드물게 표가 생긴다', () => {
  const s = C.seed({ correct: 0 });
  const miss = C.rollDaily(s, 50, () => 0.99);
  assert.strictEqual(miss.tickets.length, 0);
  assert.strictEqual(miss.rolled, 50);
  const hit = C.rollDaily(s, 50, () => 0);
  assert.strictEqual(hit.tickets.length, 1);
  assert.strictEqual(C.rollDaily(hit, 50, () => 0).tickets.length, 1, '같은 날은 다시 안 굴린다');
});

test('pickBreed: 이미 데려온 품종은 안 나오고, 귀한 품종은 몇 마리 모은 뒤에야, 다 모으면 null', () => {
  let s = C.seed({ correct: 0 });
  for (let i = 0; i < 50; i++) {
    const k = C.pickBreed(s, Math.random);
    assert.ok(k && k !== 'cheese');
    assert.notStrictEqual(breedOf(k).rarity, 'rare', '처음엔 귀한 품종이 안 나온다');
  }
  for (const b of BREEDS) s = C.adopt(s, b.key, { raw: 0, chars: 0, now: 1 });
  assert.strictEqual(C.pickBreed(s, Math.random), null);
});

test('pickBreed: 만남 표를 만든 조건을 좋아하는 품종(meet)이 더 자주 나온다', () => {
  const s = { ...C.seed({}, 0), tickets: [{ why: 'tidy8', due: 5 }] };
  let gear = 0, plain = 0;
  for (let i = 0; i < 600; i++) {
    if (C.pickBreed(s, Math.random, 5) === 'gear') gear++;
    if (C.pickBreed(s, Math.random) === 'gear') plain++;
  }
  assert.ok(gear > plain * 2, `gear ${gear} vs ${plain}`);
  for (const b of BREEDS) for (const id of b.meet || []) assert.ok(/^[a-zA-Z0-9]+$/.test(id), id);
});

test('stray: 표가 있는 날에만 나타나고, 표 하나를 쓰고, 처음 본 품종을 기록, 15분 뒤 떠난다', () => {
  let s = C.seed({ correct: 0 });
  s = { ...s, tickets: [{ due: 10, why: 'x' }] };
  assert.strictEqual(C.ticketDue(s, 9), false);
  assert.strictEqual(C.ticketDue(s, 10), true);
  s = C.startStray(s, 'owl', 10, 1000);
  assert.strictEqual(s.tickets.length, 0);
  assert.strictEqual(s.stray.breed, 'owl');
  assert.ok(s.seen.owl === 1000);
  assert.strictEqual(C.strayHere(s, 1000 + 14 * 60_000), true);
  assert.strictEqual(C.strayHere(s, 1000 + 16 * 60_000), false);
  assert.strictEqual(C.endStray(s).stray, null);
});

/* ── 길들이기 ── */

test('tameChance: 맞힐수록 · 좋은 걸 줄수록 올라가고, 귀한 품종은 더 어렵고, 늘 5%~90%', () => {
  const p = (correct, price, rarity = 'common') => C.tameChance({ correct, price, rarity });
  assert.ok(p(1, 15) > p(0, 15));
  assert.ok(p(3, 15) > p(2, 15));
  assert.ok(p(1, 300) > p(1, 15));
  assert.ok(p(2, 60, 'rare') < p(2, 60, 'common'));
  for (const c of [0, 1, 2, 3]) for (const pr of [0, 5, 60, 2000]) for (const r of ['common', 'rare']) {
    const x = p(c, pr, r);
    assert.ok(x >= 0.05 && x <= 0.9, `${c} ${pr} ${r} ${x}`);
  }
});

test('adopt: 데려온 고양이는 지금 경험치를 출발점으로, 0 레벨부터', () => {
  let s = C.seed({ correct: 0 });
  s = C.adopt(s, 'owl', { raw: 777, chars: 50, now: 5 });
  assert.strictEqual(s.cats.owl.base, 777);
  assert.strictEqual(C.catXp(s, 'owl', 900), 0, '쉬는 동안은 안 자란다');
  assert.strictEqual(s.cats.owl.correct, 0);
  assert.ok(C.caught(s).includes('owl'));
});

test('switchTo · adopt: 프로토타입 이름(constructor)은 고양이가 아니다', () => {
  let s = C.seed({ correct: 0 });
  assert.strictEqual(C.switchTo(s, 'constructor', { raw: 0, chars: 0 }), s);
  assert.strictEqual(C.switchTo(s, 'toString', { raw: 0, chars: 0 }), s);
  assert.strictEqual(C.adopt(s, '__proto__', { raw: 0, chars: 0, now: 1 }), s);
});

test('switchTo: 경험치가 줄어도(폴더 빼기) 쉬는 고양이 경험치 · 글자는 0 아래로 안 간다', () => {
  let s = C.seed({ correct: 0 });
  s = C.adopt(s, 'puff', { raw: 500, chars: 500, now: 1 });
  s = C.switchTo(s, 'puff', { raw: 500, chars: 500 });
  s = C.switchTo(s, 'cheese', { raw: 100, chars: 100 });
  assert.strictEqual(s.cats.puff.frozen, 0);
  assert.strictEqual(s.cats.puff.cFrozen, 0);
});

test('triggers: 조건을 넘어도 만남은 확률 (운이 나쁘면 표가 안 생긴다), 조건은 그래도 한 번만', () => {
  const s = C.seed({ correct: 0 });
  const m = { chars: 1e9, correct: 0, links: 0, tidy: 0, streak: 0, night: false, weekend: false, notesToday: 0, bigNotes: 0, allClear: false };
  const r = C.checkTriggers(s, m, 5, () => 0.99);
  assert.ok(r.fired.length > 0);
  assert.strictEqual(r.state.tickets.length, 0);
  assert.strictEqual(C.checkTriggers(r.state, m, 6, () => 0).fired.length, 0);
});

test('triggers: 긴 노트는 설치 뒤에 새로 생긴 것만, 퀘스트 다 깨기도 조건', () => {
  const s = C.seed({ correct: 0 });
  const m = { chars: 0, correct: 0, links: 0, tidy: 0, streak: 0, night: false, weekend: false, notesToday: 0, bigNotes: 4, allClear: false };
  const first = C.checkTriggers(s, m, 1, () => 0);
  assert.ok(!first.fired.includes('bigNote'), '처음 본 긴 노트 수는 기준으로만');
  const more = C.checkTriggers(first.state, { ...m, bigNotes: 5 }, 2, () => 0);
  assert.ok(more.fired.includes('bigNote'));
  assert.ok(C.checkTriggers(s, { ...m, allClear: true }, 1, () => 0).fired.includes('allClear'));
});

test('peak: 진화 바닥은 고양이마다 (다른 고양이 단계가 옮아가지 않는다)', () => {
  let s = C.seed({ correct: 0 });
  s = C.notePeak(s, 2);
  s = C.adopt(s, 'puff', { raw: 0, chars: 0, now: 1 });
  s = C.switchTo(s, 'puff', { raw: 0, chars: 0 });
  assert.strictEqual(C.peakOf(s), 0);
  s = C.switchTo(s, 'cheese', { raw: 0, chars: 0 });
  assert.strictEqual(C.peakOf(s), 2);
  assert.strictEqual(C.notePeak(s, 1).cats.cheese.peak, 2, '내려가지 않는다');
});

/* ── 바탕화면의 길고양이 (plugin/collect.js) ── */

// 펫 판에 보낸 것만 기록하는 가짜 플러그인
function fakeCollector(herd) {
  const { Collector } = require(path.join(src, 'plugin/collect'));
  const data = { herd };
  const sent = [];
  const plugin = { state: { get: (k) => data[k], set: (o) => Object.assign(data, o) }, settings: { get: () => undefined, set: () => {} }, host: { send: (ch, p) => sent.push([ch, p]) } };
  return { col: new Collector(plugin), sent, data };
}

test('dismissStray: 펫 판을 새로 만든 직후(shown 없음)에도 길고양이를 내보낸다', () => {
  const { col, sent, data } = fakeCollector({ ...C.seed({}, 0), stray: { breed: 'twin', at: 1, until: Date.now() + 60_000 } });
  col.petReloaded();
  col.runAway();
  assert.strictEqual(data.herd.stray, null);
  assert.deepStrictEqual(sent, [['pet:friend-leave', { id: 'stray' }]]);
});

test('strayTick: 다른 곳에서 길고양이가 지워졌으면 펫 판에서도 내보낸다', () => {
  const { col, sent, data } = fakeCollector({ ...C.seed({}, 0), stray: { breed: 'twin', at: 1, until: Date.now() + 60_000 } });
  col.shown = 1;
  data.herd = { ...data.herd, stray: null };
  col.strayTick(Date.now(), 0);
  assert.deepStrictEqual(sent, [['pet:friend-leave', { id: 'stray' }]]);
  assert.strictEqual(col.shown, null);
});

(async () => {
  let pass = 0;
  for (const t of tests) {
    try {
      await t.fn();
      pass++;
      console.log('✓', t.name);
    } catch (e) {
      console.log('✗', t.name, '\n   ', e.message);
    }
  }
  console.log(`\n${pass} / ${tests.length} passed`);
  if (pass !== tests.length) process.exitCode = 1;
})();
