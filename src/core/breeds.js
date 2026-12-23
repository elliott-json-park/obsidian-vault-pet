'use strict';
// [Plus] 고양이 품종 (모으기). 그림은 kit/breeds.js, 이름은 i18n-plus 'breed.<key>' · 'stage.<key>'.
// 품종마다 생김새(몸 도트 · 꼬리 · 무늬)와 진화 단계 · 조건이 다르다. 조건은 레벨 + 그 품종이 좋아하는 습관.
//  chars 글자 수 · correct 복습에서 맞힌 문제 · links 볼트 링크 수 · nights 밤(22~2시)에 쓴 날 · days 글을 쓴 날
//  dawns 아침(5~9시)에 쓴 날 · focus 끝낸 집중 세션
// 고양이마다 따로 센다 (links 만 볼트 전체). 사용자에게 몇 품종인지는 보여 주지 않는다
// vary (2026-12-05) = 그 품종의 자연 변종: 옷장에서 고를 수 있는 털색 · 귀 (· 꼬리). 첫 것이 기본. 없으면 fur · ears 하나뿐, 꼬리는 둘 다
// 2026-12-23: 진화 조건을 낮췄다 (두 달 써도 3단계가 하나도 없었다). 레벨 12→10 · 15→12 · 30→25 · 35→30, chars 2단계 ×0.4 · 3단계 ×0.3, 나머지 습관 ×0.5
// tail: ['long'] (2026-12-19) = 꼬리가 품종의 생김새인 것(물고기 · 잎 · 별 끝 · 깃털 …). 짧은 꼬리(bob)는 꼬리 그림의 끝 두 줄만 남겨서 그 꼬리를 뭉개 버린다

const { TAIL_SHAPES, FURS } = require('./growth');

const BREEDS = [
  // 처음 고양이. 진화 조건은 core/growth.js 의 STAGES 와 같다
  {
    key: 'cheese', rarity: 'start', fur: 'cheese', ears: 'perk',
    stages: [
      { key: 'cat', need: { level: 1 } },
      { key: 'cat2', need: { level: 12, links: 5, correct: 10 } },
      { key: 'cat3', need: { level: 30, links: 15, correct: 50 } },
    ],
  },
  // 경단: 동글동글 짧은 다리, 솜뭉치 꼬리. 글을 많이 쓰면 자란다
  {
    key: 'puff', rarity: 'common', fur: 'white', ears: 'round',
    vary: { fur: ['white', 'cream', 'silver'], ears: ['round', 'small'], tail: ['long'] },
    stages: [
      { key: 'puff', need: { level: 1 } },
      { key: 'puff2', need: { level: 10, chars: 12_000 } },
      { key: 'puff3', need: { level: 25, chars: 45_000 } },
    ],
  },
  // 책벌레: 둥근 안경 무늬, 접힌 귀. 복습을 맞히면 자란다
  {
    key: 'scholar', rarity: 'common', fur: 'gray', ears: 'fold',
    vary: { fur: ['gray', 'silver', 'blue'], ears: ['fold', 'small'], tail: ['long'] }, // 붓 꼬리는 짧게 못 자른다 (2026-12-22)
    stages: [
      { key: 'scholar', need: { level: 1 } },
      { key: 'scholar2', need: { level: 10, correct: 15 } },
      { key: 'scholar3', need: { level: 25, correct: 75 } },
    ],
  },
  // 거미줄: 등에 실 무늬, 긴 꼬리. 링크를 이으면 자란다
  {
    key: 'weaver', rarity: 'common', fur: 'black', ears: 'pointy',
    vary: { fur: ['black', 'blue', 'gray'], ears: ['pointy', 'lynx'] },
    stages: [
      { key: 'weaver', need: { level: 1 } },
      { key: 'weaver2', need: { level: 10, links: 8 } },
      { key: 'weaver3', need: { level: 25, links: 25 } },
    ],
  },
  // 올빼미: 큰 눈, 귀 끝 털, 이마 초승달. 밤에 쓰면 자란다
  {
    key: 'owl', rarity: 'common', fur: 'choco', ears: 'lynx',
    vary: { fur: ['choco', 'ginger', 'gray'], ears: ['lynx', 'pointy'] },
    stages: [
      { key: 'owl', need: { level: 1 } },
      { key: 'owl2', need: { level: 10, nights: 3 } },
      { key: 'owl3', need: { level: 25, nights: 10 } },
    ],
  },
  // 달리기: 긴 다리, 뭉툭한 짧은 꼬리, 번개 줄무늬. 매일 쓰면 자란다
  {
    key: 'dash', rarity: 'common', fur: 'ginger', ears: 'outtilt',
    vary: { fur: ['ginger', 'cheese', 'socks'], ears: ['outtilt', 'perk'], tail: ['long'] }, // 번개 꼬리는 짧게 못 자른다 (2026-12-22)
    stages: [
      { key: 'dash', need: { level: 1 } },
      { key: 'dash2', need: { level: 10, days: 4 } },
      { key: 'dash3', need: { level: 25, days: 15 } },
    ],
  },
  // 별밤 (귀함): 몸에 별가루, 반짝이는 꼬리 끝. 쓰고 맞히면 자란다.
  // 털색은 검정이 기본(별가루가 어두운 털 위에서 보인다). blue 는 물방울(tide: silver · blue · white)과 똑같아 보여서 뺐다. galaxy 는 반짝이는 효과 털이라 변종으로만 (2026-12-19)
  {
    key: 'star', rarity: 'rare', fur: 'black', ears: 'small',
    vary: { fur: ['black', 'lilac', 'galaxy'], ears: ['small', 'round'], tail: ['long'] },
    stages: [
      { key: 'star', need: { level: 1 } },
      { key: 'star2', need: { level: 12, chars: 20_000, correct: 25 } },
      { key: 'star3', need: { level: 30, chars: 60_000, correct: 100 } },
    ],
  },
  // 두 꼬리 (귀함): 꼬리가 둘, 여우 귀, 도깨비불. 링크와 밤
  {
    key: 'twin', rarity: 'rare', fur: 'calico', ears: 'fox',
    vary: { fur: ['calico', 'ginger', 'white'], ears: ['fox', 'pointy'], tail: ['long'] },
    stages: [
      { key: 'twin', need: { level: 1 } },
      { key: 'twin2', need: { level: 12, links: 10, nights: 5 } },
      { key: 'twin3', need: { level: 30, links: 30, nights: 15 } },
    ],
  },
  // ── 2026-11 새 품종 넷. meet = 이 조건으로 생긴 만남 표일 때 더 잘 나온다 (core/collection.js pickBreed) ──
  // 새싹: 머리에 떡잎, 잎 꼬리. 꾸준히 매일 쓰면 자란다
  {
    key: 'sprout', rarity: 'common', fur: 'mint', ears: 'round', meet: ['streak3', 'streak7', 'streak14', 'weekend'],
    vary: { fur: ['mint', 'cream', 'white'], ears: ['round', 'small'], tail: ['long'] },
    stages: [
      { key: 'sprout', need: { level: 1 } },
      { key: 'sprout2', need: { level: 10, days: 5 } },
      { key: 'sprout3', need: { level: 25, days: 20 } },
    ],
  },
  // 물방울: 이마 물방울, 물고기 꼬리. 긴 글을 많이 쓰면 자란다
  {
    key: 'tide', rarity: 'common', fur: 'silver', ears: 'small', meet: ['chars40k', 'chars60k', 'chars100k', 'bigNote'],
    vary: { fur: ['silver', 'blue', 'white'], ears: ['small', 'round'], tail: ['long'] },
    stages: [
      { key: 'tide', need: { level: 1 } },
      { key: 'tide2', need: { level: 10, chars: 16_000 } },
      { key: 'tide3', need: { level: 25, chars: 54_000 } },
    ],
  },
  // 톱니: 안테나와 볼트. 링크를 정리하고 복습을 맞히면 자란다
  {
    key: 'gear', rarity: 'common', fur: 'cream', ears: 'tnr', meet: ['tidy3', 'tidy8', 'tidy15', 'allClear'],
    vary: { fur: ['cream', 'silver', 'gray'], ears: ['tnr', 'darktip'], tail: ['long'] },
    stages: [
      { key: 'gear', need: { level: 1 } },
      { key: 'gear2', need: { level: 10, links: 6, correct: 13 } },
      { key: 'gear3', need: { level: 25, links: 20, correct: 60 } },
    ],
  },
  // 아기용 (귀함): 작은 뿔, 화살촉 꼬리. 오래 꾸준히 많이 써야 자란다
  {
    key: 'dragon', rarity: 'rare', fur: 'lilac', ears: 'intilt', meet: ['streak21', 'chars250k', 'correct120', 'links60', 'notes5'],
    vary: { fur: ['lilac', 'blue', 'peach'], ears: ['intilt', 'pointy'], tail: ['long'] },
    stages: [
      { key: 'dragon', need: { level: 1 } },
      { key: 'dragon2', need: { level: 12, chars: 24_000, days: 7 } },
      { key: 'dragon3', need: { level: 30, chars: 75_000, days: 23 } },
    ],
  },
  // ── 2026-11-25 둘 더 ──
  // 종달새: 이마의 작은 해, 깃털 꼬리. 아침에 쓰면 자란다 (올빼미의 반대)
  {
    key: 'lark', rarity: 'common', fur: 'peach', ears: 'whitetip', meet: ['dawn', 'streak3', 'notes3'],
    vary: { fur: ['peach', 'cheese', 'cream'], ears: ['whitetip', 'perk'], tail: ['long'] },
    stages: [
      { key: 'lark', need: { level: 1 } },
      { key: 'lark2', need: { level: 10, dawns: 3 } },
      { key: 'lark3', need: { level: 25, dawns: 10 } },
    ],
  },
  // 모래시계 (귀함): 이마의 모래시계, 잘록한 허리, 추 꼬리. 집중 세션을 끝내고 글을 쓰면 자란다
  {
    key: 'hourglass', rarity: 'rare', fur: 'gold', ears: 'small', meet: ['focus3', 'focus10', 'allClear'],
    vary: { fur: ['gold', 'ginger', 'cheese'], ears: ['small', 'fold'], tail: ['long'] },
    stages: [
      { key: 'hourglass', need: { level: 1 } },
      { key: 'hourglass2', need: { level: 12, focus: 4, chars: 16_000 } },
      { key: 'hourglass3', need: { level: 30, focus: 15, chars: 48_000 } },
    ],
  },
  // ── 2026-12-05 하나 더 ──
  // 경단: 접힌 귀, 동글동글 통통한 줄무늬 몸, 볼록한 볼. 가만히 앉아 있듯 집중 세션을 끝내면 자란다 (삿갓은 코스튬이 됐다: core/shop.js 'kasa')
  {
    key: 'dango', rarity: 'common', fur: 'choco', ears: 'fold', meet: ['focus3', 'focus10', 'focus20', 'weekend'],
    vary: { fur: ['choco', 'gray', 'cream'], ears: ['fold', 'mismatch'] },
    stages: [
      { key: 'dango', need: { level: 1 } },
      { key: 'dango2', need: { level: 10, focus: 3 } },
      { key: 'dango3', need: { level: 25, focus: 10 } },
    ],
  },
];

// 단계 전용 모션 (kit/motions.js 의 이름). 2단계부터, 심심할 때 세트 전용 모션처럼 저절로 섞여 나온다 (plugin/host.js idlePool).
// 첫 것은 진화 직후 한 번 보여 준다. 상점 · 설정에는 안 나온다
const STAGE_MOTIONS = {
  cat2: ['dozebook', 'slowblink'], cat3: ['aura', 'glowup', 'coronation'],
  puff2: ['bubbleplay'], puff3: ['cloudloop', 'bubbleplay'],
  scholar2: ['calligraphy', 'dozebook'], scholar3: ['examboard', 'calligraphy', 'dozebook'],
  weaver2: ['webhang'], weaver3: ['spider', 'webhang'],
  owl2: ['slowblink'], owl3: ['starcall', 'slowblink'],
  dash2: ['airpunch'], dash3: ['rocket', 'zoomies'],
  star2: ['starcall'], star3: ['holywings', 'starcall'],
  twin2: ['soul'], twin3: ['ghost', 'soul'],
  sprout2: ['teatime'], sprout3: ['fandance', 'teatime'],
  tide2: ['bath'], tide3: ['bubbleplay', 'bath'],
  gear2: ['recharge'], gear3: ['rocketpunch', 'reboot', 'recharge'],
  dragon2: ['fireup'], dragon3: ['rocket', 'fireup', 'aura'],
  lark2: ['stretch'], lark3: ['glowup', 'hooray', 'stretch'],
  hourglass2: ['tapfoot'], hourglass3: ['coffee', 'aura', 'tapfoot'],
  dango2: ['teatime', 'ramenslurp'], dango3: ['pray', 'teatime', 'aura'],
};

const START_BREED = 'cheese';
const breedOf = (key) => BREEDS.find((b) => b.key === key) || null;
// 단계 열쇠 → 품종 (그림 · 이름 찾기)
const breedOfStage = (stageKey) => BREEDS.find((b) => b.stages.some((s) => s.key === stageKey)) || null;

// 품종의 자연 변종 (2026-12-05): 옷장은 이 안에서만 고르고, 길고양이도 이 안에서 무작위로 생긴다.
// 처음 고양이(집고양이)는 null = 상류 그대로 다 열려 있다. 별 털색(aurora 등)은 품종과 상관없이 입는다 (plugin/host.js)
const variantsOf = (b) => (!b || b.rarity === 'start' ? null : { fur: (b.vary && b.vary.fur) || [b.fur], ears: (b.vary && b.vary.ears) || [b.ears], tail: (b.vary && b.vary.tail) || TAIL_SHAPES });
// 길고양이 한 마리의 생김새를 변종 안에서 뽑는다
function rollLook(b, rand = Math.random) {
  const v = variantsOf(b);
  if (!v) return { fur: b.fur, ears: b.ears, tail: 'long' };
  const pick = (l) => l[Math.floor(rand() * l.length)];
  return { fur: pick(v.fur), ears: pick(v.ears), tail: pick(v.tail) };
}

// 저장된 생김새를 지금 변종 안으로 (변종을 좁혔을 때: 길고양이 때 받은 짧은 꼬리 · 뺀 털색). 별 털색(aurora 등)은 품종과 상관없이 둔다.
// 처음 고양이는 제한이 없다. 바뀐 게 없으면 같은 객체를 돌려준다
function clampLook(b, look) {
  const v = variantsOf(b);
  if (!v || !look) return look;
  const starFur = FURS.some((f) => f.key === look.fur && f.stars);
  const next = { ...look, fur: starFur || v.fur.includes(look.fur) ? look.fur : v.fur[0], ears: v.ears.includes(look.ears) ? look.ears : v.ears[0], tail: v.tail.includes(look.tail) ? look.tail : v.tail[0] };
  return ['fur', 'ears', 'tail'].every((k) => next[k] === look[k]) ? look : next;
}

module.exports = { BREEDS, START_BREED, STAGE_MOTIONS, breedOf, breedOfStage, variantsOf, rollLook, clampLook };
