// 글자 지갑과 상점. (킷커밋 데스크톱판의 토큰 지갑 자리)
//
// 옵시디언에 **새로 쓴 글자**가 그대로 돈이 된다. 많이 쓸수록 많이 번다.
// 이름은 renderer 쪽 i18n.js 의 'item.<key>' / 'motion.<key>' / 'shop.<kind>' 에 있다.

// 코인 셈: 하루(로컬 날짜)마다 계단식으로 센다.
//  그날 쓴 글자 앞 5,000자까지는 5자 = 1코인 (하루 최대 1,000코인), 그 뒤로는 25자 = 1코인
const { FURS } = require('./growth');
const LP = require('./lp');
const DAILY_FIRST_TOKENS = 5_000; // 하루에 높은 비율로 쳐 주는 글자 수
const FIRST_TOKENS_PER_COIN = 5; // 그 안에서는 5자 = 1코인
const AFTER_TOKENS_PER_COIN = 25; // 그 뒤로는 25자 = 1코인
// 처음 만났을 때 쥐여 주는 용돈
const WELCOME_COINS = 1_000;
const TASK_COINS = 5; // 끝낸 할 일 하나에 (1.5.0)

// 하루 쓴 글자 → 그날 번 코인
function coinsForDay(tokens) {
  const t = Math.max(0, tokens || 0);
  const first = Math.min(t, DAILY_FIRST_TOKENS);
  return Math.floor(first / FIRST_TOKENS_PER_COIN) + Math.floor((t - first) / AFTER_TOKENS_PER_COIN);
}

// sinceMs 이후 쓴 글자로 번 코인. usage 의 시간 버킷을 날짜별로 묶어 하루씩 계단을 적용한다.
// 시작 시각이 걸친 날은 그 시각이 속한 시간 버킷부터만 센다 (usage.eachBucket 과 같은 기준. 기록이 시간 단위라 이게 가장 촘촘하다)
// 끝낸 할 일 하나 = 5코인 (1.5.0). 글자 계단과 따로 더한다
function coinsSince(usage, sinceMs = 0) {
  const days = {};
  let tasks = 0;
  for (const [key, b] of usage.eachBucket(sinceMs)) {
    days[key.slice(0, 10)] = (days[key.slice(0, 10)] || 0) + (b.c || 0);
    tasks += (b.t && b.t.done) || 0;
  }
  return Object.values(days).reduce((a, t) => a + coinsForDay(t), 0) + tasks * TASK_COINS;
}

// 아이콘은 따로 없다. key 와 같은 이름의 도트가 renderer/pixelart.js 에 있다.
// 악세사리 그림은 renderer/accessories.js, 모션은 renderer/motions.js 에 있다.

// 코스튬 — 한 번 사면 계속 쓴다. level 이 있으면 그 레벨도 찍어야 살 수 있다.
// 레벨 잠금 (2026-09-24 리뉴얼, 최대 Lv80): 코스튬·장난감·모션을 가격 순으로 Lv1~80 에 고르게 펴고, 해금 시점으로 묶었다.
//  해금 시점 = Lv1 · 5 · 10 … 30 (5레벨마다) · 33 … 48 (3레벨마다) · 50 … 80 (2레벨마다). 보물 공방 제작품은 잠그지 않는다
// slot = 입는 칸. 칸마다 하나씩, 여러 칸을 겹쳐 입는다 (COSTUME_SLOTS).
// 세트(set)는 여러 부위를 한 번에 덮는다: covers 에 적힌 칸을 대신 차지한다 (람보 = 머리+목, 우주 헬멧 = 머리+얼굴+목)
// 세트 가격 (2026-10-04): 레벨이 높을수록 비싸게 맞췄다 (Lv15 닌자 1,600 > Lv25 김대리 1,400 같은 역전). 내리기만 했다
//  닌자 1600→1100 · 스파이더 1800→1200 · 꿀벌 1300→1250 · 월요일 1700→1300 · 김대리 1400→1300 · 사신 3100→2000 · 로보 4100→3500 · 마법소녀 5300→4100
const ACCESSORIES = [
  { key: 'none', price: 0 },
  { key: 'sprout', price: 100, slot: 'head' },
  // Vault Pet(0.x) 때부터 함께한 사용자에게만 주는 기념 코스튬. 상점에서는 안 판다 (가진 사람만 옷장·상점에 보인다)
  { key: 'vpEggshell', price: 500, slot: 'head', exclusive: true },
  { key: 'mustache', price: 200, slot: 'face' },
  { key: 'mask', price: 250, level: 5, slot: 'face' },
  { key: 'bellcollar', price: 350, level: 10, slot: 'neck' },
  { key: 'bunny', price: 350, level: 15, slot: 'head' },
  { key: 'glasses', price: 200, slot: 'face' },
  { key: 'mikan', price: 350, level: 15, slot: 'head' },
  { key: 'toast', price: 400, level: 20, slot: 'head' },
  { key: 'bandana', price: 400, level: 15, slot: 'head' },
  { key: 'nerd', price: 250, level: 5, slot: 'face' },
  { key: 'eyepatch', price: 450, level: 20, slot: 'face' },
  { key: 'headphones', price: 300, level: 10, slot: 'head' },
  { key: 'bee', price: 500, level: 25, slot: 'head' },
  { key: 'flowercrown', price: 500, level: 25, slot: 'head' },
  { key: 'nightcap', price: 550, level: 30, slot: 'head' },
  { key: 'beanie', price: 500, level: 25, slot: 'head' },
  { key: 'tube', price: 800, level: 42, slot: 'neck' },
  { key: 'straw', price: 850, level: 42, slot: 'head' },
  { key: 'party', price: 900, level: 45, slot: 'head' },
  { key: 'frog', price: 550, level: 30, slot: 'head' },
  { key: 'scarf', price: 550, level: 30, slot: 'neck' },
  { key: 'tophat', price: 1000, level: 48, slot: 'head' },
  { key: 'chef', price: 1050, level: 48, slot: 'head' },
  { key: 'propeller', price: 650, level: 33, slot: 'head' },
  { key: 'antlers', price: 1200, level: 50, slot: 'head' },
  { key: 'santa', price: 1300, level: 54, slot: 'head' },
  { key: 'wizard', price: 800, level: 42, slot: 'head' },
  { key: 'halo', price: 850, level: 42, slot: 'head' },
  { key: 'wings', price: 1300, level: 54, slot: 'back' },
  { key: 'crown', price: 1500, level: 56, slot: 'head' },
  // 2차 (2026-09-22): 무기·B급·귀여움, 그리고 비싸고 화려한 고급
  { key: 'socks', price: 250, level: 5, slot: 'head' },
  { key: 'bananahat', price: 250, slot: 'head' },
  { key: 'plunger', price: 300, level: 10, slot: 'head' },
  { key: 'boxhelm', price: 300, level: 5, slot: 'head' },
  { key: 'clover', price: 350, level: 15, slot: 'head' },
  { key: 'sheetmask', price: 350, level: 15, slot: 'face' },
  { key: 'snorkel', price: 400, level: 20, slot: 'face' },
  { key: 'watergun', price: 550, level: 30, slot: 'hand' },
  { key: 'police', price: 800, level: 39, slot: 'head' },
  { key: 'pistol', price: 950, level: 48, slot: 'hand' },
  { key: 'lightsaber', price: 1450, level: 56, slot: 'hand' },
  { key: 'dragonhorns', price: 2700, level: 68, slot: 'head' },
  { key: 'spacehelm', price: 1500, level: 45, slot: 'head' }, // 2026-09-25 세트 → 머리 아이템 '금붕어 어항 돔'
  { key: 'goldaura', price: 4200, level: 76, slot: 'effect' },
  { key: 'phoenix', price: 4500, level: 78, slot: 'back' },
  { key: 'spotlight', price: 4800, level: 78, slot: 'effect' },

  // --- 3차 (2026-09-22 확정): 칸마다 B급 감성, 비싼 건 화려하게 ---
  { key: 'spidercat', price: 1200, level: 18, slot: 'set', covers: ['head', 'face', 'neck', 'hand'] },
  { key: 'ironcat', price: 2300, level: 35, slot: 'set', covers: ['head', 'face', 'neck', 'hand'] },
  { key: 'aliencat', price: 2400, level: 38, slot: 'set', covers: ['head', 'face', 'neck'] },
  { key: 'beesuit', price: 1250, level: 20, slot: 'set', covers: ['head', 'neck', 'back', 'hand'] },
  { key: 'ninjaset', price: 1100, level: 15, slot: 'set', covers: ['head', 'face', 'neck', 'hand', 'back'] },
  { key: 'magicalgirl', price: 4100, level: 48, slot: 'set', covers: ['head', 'neck', 'hand', 'back'] },
  { key: 'gungye', price: 1600, level: 60, slot: 'face' },
  { key: 'rudolph', price: 400, level: 15, slot: 'face' },
  { key: 'pinocchio', price: 450, level: 20, slot: 'face' },
  { key: 'vampeyes', price: 1200, level: 52, slot: 'face' },
  { key: 'vampfang', price: 300, level: 10, slot: 'face' },
  { key: 'pignose', price: 250, level: 5, slot: 'face' },
  { key: 'bearhood', price: 700, level: 33, slot: 'head' },
  { key: 'melonhelm', price: 500, level: 25, slot: 'head' },
  { key: 'arrowhit', price: 350, level: 10, slot: 'head' },
  { key: 'sheeptowel', price: 400, level: 20, slot: 'head' },
  { key: 'combatcap', price: 450, level: 20, slot: 'head' },
  { key: 'clownhat', price: 500, level: 25, slot: 'head' },
  { key: 'softcone', price: 300, level: 10, slot: 'head' },
  { key: 'potnoodle', price: 450, level: 25, slot: 'head' },
  { key: 'unicorn', price: 2900, level: 70, slot: 'head' },
  { key: 'santasuit', price: 900, level: 45, slot: 'neck' },
  { key: 'tuxedo', price: 700, level: 39, slot: 'neck' },
  // --- 5차 (2026-09-23 확정) ---
  { key: 'fedora', price: 700, level: 36, slot: 'head' },
  { key: 'deerstalker', price: 700, level: 33, slot: 'head' },
  { key: 'realdevilhorns', price: 1900, level: 64, slot: 'head' },
  { key: 'blackbeanie', price: 400, level: 15, slot: 'head' },
  { key: 'hiphopbeanie', price: 500, level: 25, slot: 'head' },
  { key: 'newsboy', price: 600, level: 30, slot: 'head' },
  { key: 'knighthelm', price: 1500, level: 58, slot: 'head' },
  { key: 'chefuniform', price: 800, level: 39, slot: 'neck' },
  { key: 'trenchcoat', price: 1200, level: 52, slot: 'neck' },
  { key: 'boxsuit', price: 300, level: 10, slot: 'neck' },
  { key: 'hanbokman', price: 1500, level: 58, slot: 'neck' },
  { key: 'hanbokwoman', price: 1500, level: 58, slot: 'neck' },
  { key: 'knightarmor', price: 1550, level: 58, slot: 'neck' },
  { key: 'bluephoenix', price: 4500, level: 78, slot: 'back' },
  { key: 'bigangel', price: 2500, level: 66, slot: 'back' },
  { key: 'redelectric', price: 1400, level: 56, slot: 'back' },
  { key: 'blackbass', price: 1200, level: 50, slot: 'back' },
  { key: 'gundamwings', price: 4100, level: 76, slot: 'back' },
  { key: 'spiderlegs', price: 3300, level: 72, slot: 'back' },
  { key: 'swallowtail', price: 2100, level: 64, slot: 'back' },
  { key: 'katanaback', price: 1100, level: 48, slot: 'back' },
  { key: 'knightsword', price: 1600, level: 60, slot: 'back' },
  { key: 'lifeburden', price: 900, level: 45, slot: 'back' },
  { key: 'k2rifle', price: 1200, level: 50, slot: 'hand' },
  { key: 'thorhammer', price: 3600, level: 74, slot: 'hand' },
  { key: 'elfbow', price: 2700, level: 68, slot: 'hand' },
  { key: 'plungerhand', price: 300, level: 10, slot: 'hand' },
  { key: 'supersoaker', price: 1700, level: 62, slot: 'hand' },
  // --- 4차 (2026-09-22 확정) ---
  // 해적 선장·미라는 2026-09-25 에 세트에서 부위 아이템으로 나눴다 (세트 키는 머리 아이템이 됐다)
  { key: 'piratecap', price: 600, level: 40, slot: 'head' },
  { key: 'piratecoat', price: 700, level: 40, slot: 'neck' },
  { key: 'piratehook', price: 500, level: 40, slot: 'hand' },
  { key: 'mummycat', price: 500, level: 35, slot: 'head' },
  { key: 'mummywrap', price: 600, level: 35, slot: 'neck' },
  { key: 'reaper', price: 2000, level: 30, slot: 'set', covers: ['head', 'face', 'neck', 'hand'] },
  { key: 'robocat', price: 3500, level: 43, slot: 'set', covers: ['head', 'face', 'neck', 'hand'] },
  { key: 'snotdrip', price: 250, level: 5, slot: 'face' },
  { key: 'hanbok', price: 1500, level: 58, slot: 'neck' },
  { key: 'tutu', price: 900, level: 45, slot: 'neck' },
  { key: 'raincoat', price: 600, level: 30, slot: 'neck' },
  { key: 'dobok', price: 700, level: 36, slot: 'neck' },
  { key: 'campingpack', price: 900, level: 42, slot: 'back' },
  { key: 'guitar', price: 1100, level: 48, slot: 'back' },
  { key: 'quiver', price: 800, level: 42, slot: 'back' },
  { key: 'balloons', price: 700, level: 33, slot: 'back' },
  { key: 'umbrella', price: 600, level: 33, slot: 'hand' },
  { key: 'bearsuit', price: 700, level: 33, slot: 'neck' },
  { key: 'archmage', price: 2500, level: 66, slot: 'neck' },
  { key: 'pierrot', price: 700, level: 36, slot: 'neck' },
  { key: 'reservist', price: 500, level: 25, slot: 'neck' },
  { key: 'prisoner', price: 400, level: 15, slot: 'neck' },
  { key: 'discosuit', price: 3600, level: 72, slot: 'neck' },
  { key: 'devilwings', price: 1800, level: 62, slot: 'back' },
  { key: 'aureole', price: 2400, level: 66, slot: 'back' },
  { key: 'ghostpal', price: 800, level: 39, slot: 'back' },
  { key: 'flywings', price: 350, level: 15, slot: 'back' },
  { key: 'butterfly', price: 2100, level: 64, slot: 'back' },
  { key: 'jetpack', price: 3000, level: 70, slot: 'back' },
  { key: 'herocape', price: 800, level: 39, slot: 'back' },
  { key: 'trident', price: 1700, level: 62, slot: 'hand' },
  { key: 'dualpistol', price: 1400, level: 56, slot: 'hand' },
  { key: 'excalibur', price: 3900, level: 74, slot: 'hand' },
  { key: 'fryingpan', price: 400, level: 15, slot: 'hand' },
  { key: 'whip', price: 500, level: 30, slot: 'hand' },
  { key: 'starwand', price: 1550, level: 58, slot: 'hand' },
  { key: 'bunnymitt', price: 350, level: 15, slot: 'hand' },
  { key: 'bearmitt', price: 350, level: 10, slot: 'hand' },
  { key: 'greenonion', price: 200, slot: 'hand' },
  { key: 'shuriken', price: 600, level: 30, slot: 'hand' },
  { key: 'sojubottle', price: 400, level: 20, slot: 'hand' },
  { key: 'brokensoju', price: 450, level: 20, slot: 'hand' },
  { key: 'handgrenade', price: 700, level: 36, slot: 'hand' },
  { key: 'cigesse', price: 450, level: 20, slot: 'hand' },
  { key: 'cigmarlboro', price: 450, level: 20, slot: 'hand' },
  { key: 'cigdevil', price: 500, level: 25, slot: 'hand' },
  { key: 'saiyan', price: 5100, level: 78, slot: 'effect' },
  { key: 'tipsy', price: 500, level: 30, slot: 'effect' },
  { key: 'stinky', price: 300, level: 10, slot: 'effect' },
  { key: 'snowfall', price: 600, level: 30, slot: 'effect' },
  { key: 'raincloud', price: 500, level: 25, slot: 'effect' },
  { key: 'sakura', price: 800, level: 42, slot: 'effect' },
  { key: 'moneyrain', price: 4650, level: 78, slot: 'effect' },
  { key: 'mosquito', price: 200, slot: 'effect' },
  { key: 'fireworks', price: 3300, level: 72, slot: 'effect' },
  { key: 'soapbubble', price: 400, level: 20, slot: 'effect' },
  // 6차 (2026-09-24): 세트·머리·얼굴·몸·등·손·효과 새 코스튬. 그림은 renderer/accessories-*6.js
  { key: 'humming', price: 400, level: 15, slot: 'effect' },
  { key: 'matrixrain', price: 3000, level: 70, slot: 'effect' },
  { key: 'loadspin', price: 500, level: 25, slot: 'effect' },
  { key: 'autumnleaf', price: 800, level: 39, slot: 'effect' },
  { key: 'flytrio', price: 250, level: 5, slot: 'effect' },
  { key: 'afterimage', price: 4200, level: 76, slot: 'effect' },
  { key: 'glitchfx', price: 2600, level: 68, slot: 'effect' },
  { key: 'frostbreath', price: 500, level: 25, slot: 'effect' },
  { key: 'dizzystars', price: 350, level: 15, slot: 'effect' },
  { key: 'thinkbubble', price: 1200, level: 52, slot: 'effect' },
  { key: 'flyswatter', price: 250, level: 5, slot: 'hand' },
  { key: 'karaokemic', price: 650, level: 33, slot: 'hand' },
  { key: 'hotteokturner', price: 450, level: 20, slot: 'hand' },
  { key: 'cupbokki', price: 350, level: 15, slot: 'hand' },
  { key: 'megaphone', price: 700, level: 36, slot: 'hand' },
  { key: 'taegeukfan', price: 900, level: 45, slot: 'hand' },
  { key: 'magnifier', price: 850, level: 42, slot: 'hand' },
  { key: 'cottoncandy', price: 550, level: 30, slot: 'hand' },
  { key: 'yoyohand', price: 400, level: 20, slot: 'hand' },
  { key: 'ventiamericano', price: 950, level: 48, slot: 'hand' },
  { key: 'ppyonghammer', price: 500, level: 25, slot: 'hand' },
  { key: 'wiltbouquet', price: 1100, level: 50, slot: 'hand' },
  { key: 'kitchenknife', price: 1300, level: 54, slot: 'hand' },
  { key: 'torchhand', price: 1600, level: 60, slot: 'hand' },
  { key: 'sniperrifle', price: 2400, level: 66, slot: 'hand' },
  { key: 'bananahand', price: 200, slot: 'hand' },
  { key: 'carrothand', price: 250, level: 5, slot: 'hand' },
  { key: 'birdnest', price: 600, level: 30, slot: 'head' },
  { key: 'glovecomb', price: 250, level: 5, slot: 'head' },
  { key: 'shrimpband', price: 450, level: 25, slot: 'head' },
  { key: 'mushcap', price: 550, level: 30, slot: 'head' },
  { key: 'gradcap', price: 800, level: 39, slot: 'head' },
  { key: 'monkeyhood', price: 700, level: 36, slot: 'head' },
  { key: 'grannyspecs', price: 300, level: 10, slot: 'face' },
  { key: 'cucumbereyes', price: 250, level: 5, slot: 'face' },
  { key: 'caterbrows', price: 300, level: 10, slot: 'face' },
  { key: 'foggyglasses', price: 350, level: 15, slot: 'face' },
  { key: 'masquerade', price: 800, level: 39, slot: 'face' },
  { key: 'overtimer', price: 1300, level: 25, slot: 'set', covers: ['head', 'face', 'neck', 'hand'] },
  { key: 'seonbi', price: 2100, level: 33, slot: 'set', covers: ['head', 'neck', 'hand'] }, // 10-10: 합죽선을 들어서 손 칸도 덮는다
  { key: 'dinosuit', price: 1300, level: 28, slot: 'set', covers: ['head', 'neck', 'back'] },
  // 크리스마스트리는 2026-09-25 에 모자(머리)와 옷(몸)으로 나눴다
  { key: 'xmasstar', price: 600, level: 45, slot: 'head' },
  { key: 'xmastree', price: 900, level: 45, slot: 'neck' },
  { key: 'mondaydev', price: 1300, level: 23, slot: 'set', covers: ['head', 'face', 'neck', 'back'] },
  { key: 'octopushat', price: 1200, level: 15, slot: 'set', covers: ['head', 'neck', 'back'] }, // 2.7.0 꿈틀 문어 모자 (이슈 #20)
  { key: 'schoolwear', price: 800, level: 42, slot: 'neck' },
  { key: 'aloha', price: 700, level: 33, slot: 'neck' },
  { key: 'baseballuni', price: 800, level: 39, slot: 'neck' },
  { key: 'snailhouse', price: 1200, level: 52, slot: 'back' },
  { key: 'shieldkite', price: 1000, level: 48, slot: 'back' },
  { key: 'surfboard', price: 1200, level: 52, slot: 'back' },
  { key: 'ninetails', price: 3600, level: 74, slot: 'back' },
  { key: 'monkeytail', price: 700, level: 36, slot: 'back' },
  // 보물 공방 코스튬 (2026-09-24). 2.0.0 부터 상점에서도 판다. 2.2.0 에 공방이 돌아와서 보물로 만들 수도 있다 (core/workshop.js 의 RECIPES).
  // workshop: true = 공방에서 만들 수 있다 · 단짝 고양이 친구에게 선물할 수 있다 (core/friends.js). 그림은 kit/accessories-workshop-*.js
  { key: 'capcrown', price: 450, level: 12, slot: 'head', workshop: true },
  { key: 'rubberslingshot', price: 450, level: 12, slot: 'hand', workshop: true },
  { key: 'receiptcape', price: 450, level: 12, slot: 'back', workshop: true },
  { key: 'bubblearmor', price: 450, level: 12, slot: 'neck', workshop: true },
  { key: 'dustscarf', price: 450, level: 12, slot: 'neck', workshop: true },
  { key: 'strawglasses', price: 450, level: 12, slot: 'face', workshop: true },
  { key: 'leafwreath', price: 450, level: 12, slot: 'head', workshop: true },
  { key: 'buttonnecklace', price: 450, level: 12, slot: 'neck', workshop: true },
  { key: 'toothpickrapier', price: 450, level: 12, slot: 'hand', workshop: true },
  { key: 'pigeonhat', price: 450, level: 12, slot: 'head', workshop: true },
  { key: 'candysparkle', price: 450, level: 12, slot: 'effect', workshop: true },
  { key: 'socksock', price: 900, level: 30, slot: 'hand', workshop: true },
  { key: 'esckeycap', price: 900, level: 30, slot: 'neck', workshop: true },
  { key: 'legohelm', price: 900, level: 30, slot: 'head', workshop: true },
  { key: 'coinmedal', price: 900, level: 30, slot: 'neck', workshop: true },
  { key: 'crayondoodle', price: 900, level: 30, slot: 'effect', workshop: true },
  { key: 'ddakjicape', price: 900, level: 30, slot: 'back', workshop: true },
  { key: 'staticshock', price: 900, level: 30, slot: 'effect', workshop: true },
  { key: 'cicadasuit', price: 900, level: 30, slot: 'set', covers: ['head', 'neck'], workshop: true },
  { key: 'acorncheeks', price: 900, level: 30, slot: 'face', workshop: true },
  { key: 'legendcapcrown', price: 1600, level: 50, slot: 'head', workshop: true },
  { key: 'lotteryfan', price: 1600, level: 50, slot: 'hand', workshop: true },
  { key: 'usbantenna', price: 1600, level: 50, slot: 'head', workshop: true },
  { key: 'gatekeeper', price: 1600, level: 50, slot: 'set', covers: ['head', 'neck', 'back'], workshop: true },
  // --- 7차 (2026-09-24 확정): 세트 6 · 얼굴 22 · 몸 11 · 손 6 · 효과 14. 그림은 renderer/accessories-7.js ---
  { key: 'nyangwarts', price: 2800, level: 40, slot: 'set', covers: ['head', 'neck', 'hand'] },
  { key: 'cyberhacker', price: 3800, level: 45, slot: 'set', covers: ['head', 'face', 'neck'] },
  { key: 'holyknight', price: 5600, level: 57, slot: 'set', covers: ['head', 'face', 'neck', 'hand', 'back'] },
  { key: 'sunwukong', price: 5800, level: 60, slot: 'set', covers: ['head', 'neck', 'hand', 'back'] },
  { key: 'mudang', price: 4200, level: 50, slot: 'set', covers: ['head', 'neck', 'hand'] },
  { key: 'exorcist', price: 5400, level: 53, slot: 'set', covers: ['neck', 'back'] },
  { key: 'shuttershades', price: 450, level: 25, slot: 'face' },
  { key: 'weldgoggles', price: 500, level: 30, slot: 'face' },
  { key: 'skigoggles', price: 700, level: 36, slot: 'face' },
  { key: 'aviators', price: 600, level: 30, slot: 'face' },
  { key: 'hahoe', price: 1200, level: 50, slot: 'face' },
  { key: 'gaksital', price: 1200, level: 50, slot: 'face' },
  { key: 'foxmask', price: 900, level: 45, slot: 'face' },
  { key: 'luchamask', price: 1600, level: 60, slot: 'face' },
  { key: 'gasmask', price: 700, level: 36, slot: 'face' },
  { key: 'robbermask', price: 350, level: 15, slot: 'face' },
  { key: 'phantommask', price: 1100, level: 48, slot: 'face' },
  { key: 'dokkaebimask', price: 1500, level: 56, slot: 'face' },
  { key: 'stareyes', price: 400, level: 20, slot: 'face' },
  { key: 'lasereyes', price: 1800, level: 62, slot: 'face' },
  { key: 'cybereye', price: 1400, level: 56, slot: 'face' },
  { key: 'claudeeyes', price: 1000, level: 48, slot: 'face' },
  { key: 'bubblegum', price: 350, level: 10, slot: 'face' },
  { key: 'buckteeth', price: 250, level: 5, slot: 'face' },
  { key: 'nosebleed', price: 200, slot: 'face' },
  { key: 'sagebeard', price: 900, level: 45, slot: 'face' },
  { key: 'camopaint', price: 300, level: 10, slot: 'face' },
  { key: 'goggletan', price: 300, level: 10, slot: 'face' },
  { key: 'idcardshirt', price: 500, level: 25, slot: 'neck' },
  { key: 'turtleneck', price: 600, level: 33, slot: 'neck' },
  { key: 'princessdress', price: 1300, level: 54, slot: 'neck' },
  { key: 'sequindress', price: 2200, level: 64, slot: 'neck' },
  { key: 'sailor', price: 800, level: 42, slot: 'neck' },
  { key: 'baristaapron', price: 700, level: 33, slot: 'neck' },
  { key: 'goldcuirass', price: 3400, level: 72, slot: 'neck' },
  { key: 'blackknight', price: 3000, level: 70, slot: 'neck' },
  { key: 'vampcape', price: 2400, level: 66, slot: 'neck' },
  { key: 'dragonscale', price: 2800, level: 68, slot: 'neck' },
  { key: 'melonsuit', price: 450, level: 20, slot: 'neck' },
  { key: 'tanghulu', price: 300, level: 10, slot: 'hand' },
  { key: 'seoyebut', price: 600, level: 30, slot: 'hand' },
  { key: 'goldsword', price: 3800, level: 74, slot: 'hand' },
  { key: 'chorong', price: 900, level: 45, slot: 'hand' },
  { key: 'witchbroom', price: 1600, level: 60, slot: 'hand' },
  { key: 'spellbook', price: 2600, level: 68, slot: 'hand' },
  { key: 'rainbowarc', price: 900, level: 45, slot: 'effect' },
  { key: 'thunderstorm', price: 1200, level: 52, slot: 'effect' },
  { key: 'fireflies', price: 700, level: 36, slot: 'effect' },
  { key: 'aurora', price: 2600, level: 68, slot: 'effect' },
  { key: 'meteorshower', price: 2200, level: 64, slot: 'effect' },
  { key: 'windblown', price: 400, level: 20, slot: 'effect' },
  { key: 'livehearts', price: 1000, level: 48, slot: 'effect' },
  { key: 'fireaura', price: 3600, level: 72, slot: 'effect' },
  { key: 'iceaura', price: 3600, level: 74, slot: 'effect' },
  { key: 'thunderaura', price: 3800, level: 74, slot: 'effect' },
  { key: 'darkaura', price: 3600, level: 72, slot: 'effect' },
  { key: 'magiccircle', price: 3000, level: 70, slot: 'effect' },
  { key: 'heavenbeam', price: 4400, level: 78, slot: 'effect' },
  { key: 'dragonaura', price: 5200, level: 80, slot: 'effect' },
  // ---- 크리스마스 9벌 (2026-12-22). 그림은 kit/accessories-xmas.js ----
  { key: 'snowmanset', price: 1300, level: 23, slot: 'set', covers: ['head', 'face', 'neck'] },
  { key: 'snowglobe', price: 700, level: 33, slot: 'head' },
  { key: 'treeglasses', price: 450, level: 20, slot: 'face' },
  { key: 'uglysweater', price: 600, level: 30, slot: 'neck' },
  { key: 'giftsack', price: 700, level: 33, slot: 'back' },
  { key: 'fireplace', price: 1200, level: 50, slot: 'back' },
  { key: 'candycane', price: 500, level: 25, slot: 'hand' },
  { key: 'charitybell', price: 600, level: 30, slot: 'hand' },
  { key: 'moonsleigh', price: 900, level: 45, slot: 'effect' },
  // ---- 2차 시안에서 고른 10벌 (2026-12-29). 그림은 kit/accessories-10.js ----
  { key: 'cupnoodle', price: 1300, level: 23, slot: 'set', covers: ['head', 'neck'] },
  { key: 'vendingcat', price: 1700, level: 28, slot: 'set', covers: ['head', 'face', 'neck'] },
  { key: 'astrocat', price: 2400, level: 38, slot: 'set', covers: ['head', 'face', 'neck'] },
  { key: 'birthdaycake', price: 800, level: 39, slot: 'head' },
  { key: 'hamsterwheel', price: 900, level: 45, slot: 'head' },
  { key: 'dimsum', price: 700, level: 33, slot: 'head' },
  { key: 'blanketroll', price: 700, level: 33, slot: 'neck' },
  { key: 'ducklings', price: 1100, level: 48, slot: 'back' },
  { key: 'goldfishbag', price: 600, level: 30, slot: 'hand' },
  { key: 'happypainter', price: 1500, level: 58, slot: 'hand' },
  // ---- 별 상점 끝판왕 코스튬 (8차, 2026-10-09). 코인 값 없이 별(stars)로만 산다. 레벨 잠금 대신 Lv80 뒤 별이 있어야 한다 ----
  // 별 값: 얼굴 1~2 · 몸 2 · 머리 2~3 · 손 3 · 등 3~4 · 효과 4 · 세트 5~6 (사용자 결정). 세트는 효과 칸만 남기고 다 덮는다. 그림은 renderer/accessories-star.js
  { key: 'xcelestialemperor', price: 0, stars: 6, slot: 'set', covers: ['head', 'face', 'neck', 'hand', 'back'] },
  { key: 'xnebuladragoon', price: 0, stars: 5, slot: 'set', covers: ['head', 'face', 'neck', 'hand', 'back'] },
  { key: 'xsunguardian', price: 0, stars: 6, slot: 'set', covers: ['head', 'face', 'neck', 'hand', 'back'] },
  { key: 'xphoenixking', price: 0, stars: 5, slot: 'set', covers: ['head', 'face', 'neck', 'hand', 'back'] },
  { key: 'xfrostmonarch', price: 0, stars: 6, slot: 'set', covers: ['head', 'face', 'neck', 'hand', 'back'] },
  { key: 'xabyssking', price: 0, stars: 5, slot: 'set', covers: ['head', 'face', 'neck', 'hand', 'back'] },
  { key: 'xthunderlord', price: 0, stars: 6, slot: 'set', covers: ['head', 'face', 'neck', 'hand', 'back'] },
  { key: 'xforestking', price: 0, stars: 5, slot: 'set', covers: ['head', 'face', 'neck', 'hand', 'back'] },
  { key: 'xcelestialcrown', price: 0, stars: 3, slot: 'head' },
  { key: 'xnebulahorns', price: 0, stars: 2, slot: 'head' },
  { key: 'xstarhalo', price: 0, stars: 3, slot: 'head' },
  { key: 'xdragonhelm', price: 0, stars: 2, slot: 'head' },
  { key: 'xdivinelaurel', price: 0, stars: 3, slot: 'head' },
  { key: 'xstargoggles', price: 0, stars: 2, slot: 'face' },
  { key: 'xstarsigil', price: 0, stars: 1, slot: 'face' },
  { key: 'xholovisor', price: 0, stars: 2, slot: 'face' },
  { key: 'xdivinemask', price: 0, stars: 1, slot: 'face' },
  { key: 'xcosmicmonocle', price: 0, stars: 2, slot: 'face' },
  { key: 'xphoenixcrest', price: 0, stars: 2, slot: 'head' },
  { key: 'xvoidcrown', price: 0, stars: 3, slot: 'head' },
  { key: 'xfrostcrown', price: 0, stars: 2, slot: 'head' },
  { key: 'xsoulflare', price: 0, stars: 1, slot: 'face' },
  { key: 'xprismcheeks', price: 0, stars: 2, slot: 'face' },
  { key: 'xcometwhiskers', price: 0, stars: 1, slot: 'face' },
  { key: 'xplatpauldron', price: 0, stars: 2, slot: 'neck' },
  { key: 'xnebulastole', price: 0, stars: 2, slot: 'neck' },
  { key: 'xdivinependant', price: 0, stars: 2, slot: 'neck' },
  { key: 'xobsidiandrake', price: 0, stars: 2, slot: 'neck' },
  { key: 'xastralcollar', price: 0, stars: 2, slot: 'neck' },
  { key: 'xseraphwings', price: 0, stars: 4, slot: 'back' },
  { key: 'xvoidwings', price: 0, stars: 3, slot: 'back' },
  { key: 'xnebulacloak', price: 0, stars: 4, slot: 'back' },
  { key: 'xcelestialrings', price: 0, stars: 3, slot: 'back' },
  { key: 'xstarthrone', price: 0, stars: 4, slot: 'back' },
  { key: 'xfrostmantle', price: 0, stars: 2, slot: 'neck' },
  { key: 'xchronoplate', price: 0, stars: 2, slot: 'neck' },
  { key: 'xstormmantle', price: 0, stars: 2, slot: 'neck' },
  { key: 'xworldtree', price: 0, stars: 3, slot: 'back' },
  { key: 'xabyssveil', price: 0, stars: 4, slot: 'back' },
  { key: 'xeclipse', price: 0, stars: 3, slot: 'back' },
  { key: 'xastralblade', price: 0, stars: 3, slot: 'hand' },
  { key: 'xgalaxystaff', price: 0, stars: 3, slot: 'hand' },
  { key: 'xheavenspear', price: 0, stars: 3, slot: 'hand' },
  { key: 'xchronoglass', price: 0, stars: 3, slot: 'hand' },
  { key: 'xplanetorb', price: 0, stars: 3, slot: 'hand' },
  { key: 'xnebulaaura', price: 0, stars: 4, slot: 'effect' },
  { key: 'xsolarsystem', price: 0, stars: 4, slot: 'effect' },
  { key: 'xdivinepillar', price: 0, stars: 4, slot: 'effect' },
  { key: 'xblackhole', price: 0, stars: 4, slot: 'effect' },
  { key: 'xstarcrownfall', price: 0, stars: 4, slot: 'effect' },
  { key: 'xmoonscythe', price: 0, stars: 3, slot: 'hand' },
  { key: 'xcelestiallyre', price: 0, stars: 3, slot: 'hand' },
  { key: 'xphoenixplume', price: 0, stars: 3, slot: 'hand' },
  { key: 'xdimensionrift', price: 0, stars: 4, slot: 'effect' },
  { key: 'xcrystalsanctum', price: 0, stars: 4, slot: 'effect' },
  { key: 'xspiritkoi', price: 0, stars: 4, slot: 'effect' },
];

// 코스튬 칸. 이 순서대로 겹쳐 그린다 (뒤에 있는 것부터: 효과 → 등 → 목 → 얼굴 → 세트 → 머리 → 손)
const COSTUME_SLOTS = ['effect', 'back', 'neck', 'face', 'set', 'head', 'hand'];
// 화면에 보여 주는 칸 순서 (옷장·상점 분류)
const COSTUME_TABS = ['set', 'head', 'face', 'neck', 'back', 'hand', 'effect'];

// 입고 있는 것 { 칸: 키 } 을 그리는 순서대로 늘어놓은 키 목록
function outfitList(outfit) {
  return COSTUME_SLOTS.map((s) => (outfit || {})[s]).filter((k) => k && k !== 'none');
}

// 예전에 팔다가 상점에서 뺀 악세사리. 산 사람에게는 코인을 돌려준다 (main.js 의 migrateShop)
const RETIRED_ACCESSORIES = [
  // 8차 (2026-09-24): 6차 코스튬 중 28종 · 보물 공방 1종을 뺐다 (공방 것은 공짜라 돌려줄 코인 없음)
  { key: 'scubatank', price: 1100 },
  { key: 'hikepack', price: 1300 },
  { key: 'almostclover', price: 0 },
  { key: 'churubib', price: 350 },
  { key: 'turtleshell', price: 900 },
  { key: 'backscratcher', price: 500 },
  { key: 'bottari', price: 800 },
  { key: 'surveycorps', price: 3600 },
  { key: 'earpencil', price: 150 },
  { key: 'donuthalo', price: 700 },
  { key: 'hardhat', price: 500 },
  { key: 'tpcrown', price: 200 },
  { key: 'xbandaid', price: 150 },
  { key: 'goldmonocle', price: 900 },
  { key: 'braces', price: 400 },
  { key: 'darkcircles', price: 250 },
  { key: 'mouthrose', price: 600 },
  { key: 'econe', price: 300 },
  { key: 'grannyapron', price: 600 },
  { key: 'lifevest', price: 700 },
  { key: 'pajamas', price: 600 },
  { key: 'neckpillow', price: 450 },
  { key: 'blueteam', price: 400 },
  { key: 'churubag', price: 900 },
  { key: 'dragontattoo', price: 1600 },
  { key: 'podaegi', price: 1500 },
  { key: 'teddyhand', price: 800 },
  { key: 'sandbucket', price: 600 },
  { key: 'bugcrawl', price: 600 },
  // 7차 (2026-09-23): 공주 리본 · 딸기 모자 · 둔갑술 나뭇잎 · 악마 뿔 머리띠 · 쿠나이
  { key: 'ribbon', price: 250 },
  { key: 'berryhat', price: 450 },
  { key: 'tanukileaf', price: 200 },
  { key: 'devilband', price: 300 },
  { key: 'kunai', price: 800 },
  { key: 'flower', price: 550 },
  { key: 'cap', price: 750 },
  { key: 'shades', price: 950 },
  { key: 'horns', price: 1400 },
  { key: 'bowtie', price: 300 }, // 2026-09-22 턱시도로 바뀜
  { key: 'rambo', price: 1200 }, // 2026-09-23 삭제
  { key: 'burgerset', price: 1100 }, // 2026-09-23 삭제
  { key: 'deliverycat', price: 1000 }, // 2026-09-23 삭제
  { key: 'heartshades', price: 550 }, // 2026-09-23 삭제
];

// 먹이 하나가 채우는 배부름. 비쌀수록 많이 찬다: 밥 20 + 가격 × 0.5, 간식 3 + 가격 × 0.3.
// fill 을 적어 둔 건 그 값 그대로 (다이어트 공기 = 0)
const fillOf = (it) => (typeof it.fill === 'number' ? it.fill : Math.round(it.group === 'meal' ? 20 + it.price * 0.5 : 3 + it.price * 0.3));

// 먹이 — 먹이면 없어진다. 밥(meal)은 배고픔을 다 채우고, 간식(snack)은 배는 거의 안 차는 대신 기분이 확 좋아진다.
// 공짜 밥은 없다. 전부 코인으로 사서 준다
const FOODS = [
  { key: 'milk', group: 'meal', price: 15 },
  { key: 'pouch', group: 'meal', price: 25 },
  { key: 'tuna', group: 'meal', price: 30 },
  { key: 'chicken', group: 'meal', price: 35 },
  { key: 'fishgrill', group: 'meal', price: 40 },
  { key: 'omurice', group: 'meal', price: 50 },
  { key: 'salmon', group: 'meal', price: 60 },
  { key: 'tempura', group: 'meal', price: 65 },
  { key: 'ramen', group: 'meal', price: 70 },
  { key: 'sushi', group: 'meal', price: 75 },
  { key: 'bento', group: 'meal', price: 90 },
  // 3차 (2026-09-22): 기운 음식이었다 (2026-10-10 기운이 없어져 지금은 그냥 밥)
  { key: 'tonkotsu', group: 'meal', price: 85 },
  { key: 'truffleJjajang', group: 'meal', price: 95 },
  { key: 'emberChicken', group: 'meal', price: 80 },
  { key: 'grandmaKimchi', group: 'meal', price: 60 },
  { key: 'churu', group: 'snack', price: 15 },
  { key: 'anchovy', group: 'snack', price: 15 },
  // 2차 (2026-09-22): 고양이 세계에만 있는 수상한 간식. fill = 배부름이 얼마나 차나 (없으면 간식 기본값)
  { key: 'creamtaiyaki', group: 'snack', price: 35 },
  { key: 'roachchip', group: 'snack', price: 20 },
  { key: 'nipteabag', group: 'snack', price: 45 },
  { key: 'cricket', group: 'snack', price: 30 },
  { key: 'mosquitojelly', group: 'snack', price: 25 },
  { key: 'flysoda', group: 'snack', price: 25 },
  { key: 'frogtea', group: 'snack', price: 40 },
  { key: 'wormgummy', group: 'snack', price: 20 },
  { key: 'hairfloss', group: 'snack', price: 15 },
  { key: 'churubar', group: 'snack', price: 40 },
  { key: 'tunalatte', group: 'snack', price: 35 },
  { key: 'vinylchip', group: 'snack', price: 20 },
  { key: 'foilcandy', group: 'snack', price: 25 },
  { key: 'bonemacaron', group: 'snack', price: 50 },
  { key: 'churuchamp', group: 'snack', price: 75 },
  // 3차 (2026-09-22)
  { key: 'cookieMilk', group: 'snack', price: 40 },
  { key: 'dubaiSmelt', group: 'snack', price: 55 },
  { key: 'pumpkinLatte', group: 'snack', price: 45 },
  { key: 'dietair', group: 'snack', price: 5, fill: 0 },
  { key: 'goldmackerel', group: 'snack', price: 150 },
  // 4차 (2026-09-26): 프리미엄 — 코스튬 대신 먹는 데 코인을 쓰는 사람을 위한 비싼 밥·간식. 레벨 잠금 없음.
  // 상점 카드에서 움직인다 (renderer/pixelart.js FOOD_ANIM). 먹었을 때 특별한 일은 main.js 의 premiumEaten
  { key: 'samgyetang', group: 'meal', price: 450, fill: 70, premium: true },
  { key: 'otoroOmakase', group: 'meal', price: 600, fill: 100, premium: true }, // 배부름 4시간 고정
  { key: 'roomService', group: 'meal', price: 700, fill: 80, premium: true }, // 오늘의 메뉴가 매번 다르다
  { key: 'firstClassMeal', group: 'meal', price: 800, fill: 80, premium: true },
  { key: 'sushiTrain', group: 'meal', price: 800, fill: 100, premium: true },
  { key: 'hanwooSteak', group: 'meal', price: 850, fill: 70, premium: true },
  { key: 'spaceFood', group: 'meal', price: 750, fill: 70, premium: true }, // 2026-09-27 950 → 750 (한우·기내식보다 내용이 적어서)
  { key: 'royalTable', group: 'meal', price: 1500, fill: 100, premium: true }, // 배부름 8시간 고정
  { key: 'dragonKingFeast', group: 'meal', price: 2000, fill: 100, premium: true }, // 배부름 24시간 고정
  { key: 'fortuneCookie', group: 'snack', price: 200, fill: 12, premium: true }, // 운세 한마디 + 가끔 보물·코인
  { key: 'mysteryBox', group: 'snack', price: 250, fill: 12, premium: true }, // 열면 간식 하나가 창고로
  { key: 'cloudMallow', group: 'snack', price: 400, fill: 12, premium: true }, // 먹고 잠깐 뒤 깜짝 이벤트 (2026-10-10, 예전엔 기운 +50)
  { key: 'tunaCone', group: 'snack', price: 450, fill: 40, premium: true }, // 5단이라 든든
  { key: 'macaronTower', group: 'snack', price: 500, fill: 50, premium: true }, // 10단
  { key: 'afternoonTea', group: 'snack', price: 650, fill: 20, premium: true }, // 배부름 2시간 고정
  { key: 'dragonCandy', group: 'snack', price: 700, fill: 12, premium: true }, // 배부름 6시간 고정 = 그동안 든든 (2026-10-10, 예전엔 기운 가득)
  { key: 'goldMouseChoco', group: 'snack', price: 800, fill: 20, premium: true }, // 보물 1개 확정 (흔함·드묾)
];
// 상점·창고·우클릭 메뉴 모두 싼 것부터 (같은 값이면 적어 둔 순서). '밥 주기' 버튼도 그래서 싼 밥부터 꺼낸다
FOODS.sort((a, b) => a.price - b.price);

// 상점에서 뺀 간식 (2026-09-21 개편: 츄르·멸치·아이스크림만 남겼다). 창고에 남은 건 산 값만큼 코인으로 돌려준다
// 2026-09-22 에 뺀 간식도 같은 식으로 (아이스크림·생쥐 앞다리·도마뱀 떡볶이·테이프 캔디·쥐돌이 크림빵)
// 2.0.0: 초대장 쿠키(친구를 부르던 간식)는 동네 친구를 없애면서 뺐다
const RETIRED_FOODS = {'inviteCookie': 500, 'icecream': 100, 'mouseleg': 30, 'lizardtteok': 45, 'tapecandy': 20, 'goldfishjelly': 50, 'fishcookie': 40, 'strawberry': 45, 'cheese': 50, 'jerky': 60, 'yogurt': 65, 'taiyaki': 70, 'dango': 75, 'watermelon': 80, 'pudding': 90, 'croissant': 95, 'macaron': 100, 'catjelly': 110, 'catnip': 120, 'donut': 130, 'cake': 180};

// 이름이 바뀐 옛 간식. 창고에 남은 건 새 이름으로 옮긴다
const RENAMED_FOODS = { cookie: 'fishcookie', fish: 'fishgrill', shrimp: 'tempura' };

// 장난감 — 한 번 사면 계속 쓴다. 우클릭으로 꺼내서 논다
// 장난감마다 고양이가 노는 방식은 renderer/pet.js 의 TOY_DEFS 에 있다
const TOYS = [
  { key: 'ball', price: 250 },
  { key: 'yarn', price: 300 },
  { key: 'wand', price: 400, level: 10 },
  { key: 'catnip', price: 500, level: 20 },
  { key: 'box', price: 800, level: 25 },
  { key: 'scratcher', price: 850, level: 30 },
  { key: 'windup', price: 900, level: 36 },
  { key: 'laser', price: 950, level: 42 },
  { key: 'bubbles', price: 1050, level: 48 },
  // 2차 (2026-09-22): 동작은 renderer/toyplay*.js 가 갖는다
  { key: 'grenade', price: 1200, level: 52 },
  { key: 'squirtgun', price: 900, level: 33 },
  { key: 'balloon', price: 500, level: 15 },
  { key: 'cup', price: 350, level: 5 },
  { key: 'bananapeel', price: 300 },
  { key: 'catwheel', price: 2000, level: 66 },
  { key: 'vacuum', price: 1100, level: 50 },
  { key: 'boxtower', price: 950, level: 39 },
  { key: 'magichat', price: 1300, level: 58 },
  { key: 'slotmachine', price: 2500, level: 70 },
  { key: 'snowball', price: 450, level: 15 },
  { key: 'rccar', price: 1200, level: 56 },
  { key: 'ufotoy', price: 2200, level: 68 },
  { key: 'ballshooter', price: 1350, level: 60 },
  { key: 'jumprope', price: 550, level: 20 },
  { key: 'catlaptop', price: 1500, level: 62 },
  // 3차 (2026-09-24): 사람과 같이 하는 놀이. 동작은 renderer/toyplay4.js
  { key: 'rps', price: 400, level: 10 },
  { key: 'tugrope', price: 700, level: 25 },
  { key: 'whackcat', price: 850, level: 30 },
  { key: 'domino', price: 950, level: 39 },
  { key: 'trampoline', price: 1100, level: 48 },
  // 4차 (2026-10-17): 지켜보는 것 둘 + 같이 하는 놀이 넷. 동작은 kit/toyplay5.js
  { key: 'sunbeam', price: 200, level: 3 },
  { key: 'quilt', price: 550, level: 12 },
  { key: 'fishbowl', price: 700, level: 22 },
  { key: 'shellgame', price: 900, level: 34 },
  { key: 'volley', price: 1250, level: 54 },
  { key: 'simon', price: 1600, level: 64 },
];

// 상점에서 뺀 장난감 (2026-09-22: 종이봉투·방울공·요요). 산 사람에게는 코인을 돌려준다 (migrate)
const RETIRED_TOYS = [
  // 7차 (2026-09-23): 쥐돌이 · 깃털 · 뿅망치 · 드론 · 휴지 롤 · 방울 달린 막대 새
  { key: 'mouse', price: 350 },
  { key: 'feather', price: 500 },
  { key: 'squeakhammer', price: 550 },
  { key: 'drone', price: 1450 },
  { key: 'tissue', price: 400 },
  { key: 'birdwand', price: 500 },
  { key: 'bag', price: 400 },
  { key: 'jingle', price: 550 },
  { key: 'yoyo', price: 400 },
];

// 슬롯머신 한 판 값과 릴 그림 수 (마지막 그림은 해골 = 꽝)
const SLOT_PRICE = 15; // 2026-09-24: 10 → 15
const SLOT_SYMBOLS = 5;

// 모션 자리(상황). 상황마다 기본(공짜) 모션이 있고, 산 모션은 어느 상황에든 끼울 수 있다.
//  free  : 처음부터 쓸 수 있는 모션. 맨 앞이 기본값이고, 이 자리의 권장 모션이기도 하다
//  multi : 여러 개를 골라 두면 고른 순서대로 차례차례 번갈아 한다 (2026-09-23 부터 모든 자리가 multi)
// 순서가 곧 설정 화면 순서다.
// type·curl·wait·happy·levelup·wave 는 motions.js 가 아니라 sprite.js 의 기본 자세라서 원래 자리에서만 쓴다 (BASIC_POSES)
const MOTION_SLOTS = [
  { key: 'work', free: ['type'], multi: true }, // Claude 가 일하는 동안
  { key: 'workLong', free: ['type'], multi: true }, // 30분 넘게 쉬지 않고 이어서 일할 때 (main.js 의 WORK_TIERS)
  { key: 'workHour', free: ['type'], multi: true }, // 1시간 넘게 이어서 일할 때
  { key: 'waiting', free: ['wait'], multi: true }, // Claude 가 권한·확인을 기다릴 때. wait = 느낌표 띄우고 손 흔드는 원래 자세
  { key: 'done', free: ['happy', 'hooray'], multi: true }, // Claude 가 답을 끝냈을 때
  { key: 'levelup', free: ['levelup', 'fireup'], multi: true }, // 레벨 업·업적
  { key: 'wear', free: ['happy', 'blowkiss'], multi: true }, // 꾸미기 아이템을 장착했을 때
  { key: 'sleep', free: ['curl', 'nodoff'], multi: true }, // 졸리거나 잠들었을 때 (둘 다 이 모션)
  { key: 'poke', free: ['happy', 'blowkiss'], multi: true }, // 쓰다듬었을 때
  { key: 'rest', free: ['stretch'], multi: true }, // 오래 일해서 쉬자고 할 때
  { key: 'hungry', free: ['fishthink'], multi: true }, // 배고파서 조를 때 (오래 굶겨도 이 모션. 대사만 더 처절해진다)
  { key: 'idle', free: ['loaf', 'bath', 'zoomies', 'box', 'coffee'], multi: true }, // 심심할 때 가끔
];
const BASIC_POSES = new Set(['type', 'curl', 'wait', 'happy', 'levelup', 'wave']);
// 공짜 모션 중 기본 자세가 아닌 것 (어느 자리에든 끼울 수 있다)
const FREE_MOTIONS = new Set(MOTION_SLOTS.flatMap((x) => x.free).filter((k) => !BASIC_POSES.has(k)));

// 세트 전용 모션: 그 세트를 입고 있으면 '심심할 때'에 저절로 섞여 나온다. 상점·설정에는 안 나온다 (renderer/motions.js 6차)
const SET_MOTIONS = {
  'spidercat': [
    'spider',
    'webhang'
  ],
  'ninjaset': [
    'ninja',
    'bunshin',
    'leafwarp'
  ],
  'ironcat': [
    'ironflight',
    'repulsor'
  ],
  'aliencat': [
    'ufoflyby',
    'ufowarp',
    'telekinesis'
  ],
  'beesuit': [
    'honeypot',
    'waggle'
  ],
  'magicalgirl': [
    'heartbeam',
    'starcall'
  ],
  'reaper': [
    'namebook',
    'kpopdance'
  ],
  'robocat': [
    'recharge',
    'rocketpunch',
    'reboot'
  ],
  'overtimer': [
    'nightcall',
    'fighting'
  ],
  'seonbi': [
    'examboard',
    'calligraphy',
    'dozebook'
  ],
  'dinosuit': [
    'shortarms',
    'eggpop'
  ],
  'mondaydev': [
    'deployfire',
    'icedrip'
  ],
  // 9차 (2026-09-25): 7차 새 세트
  'nyangwarts': [
    'broomloop',
    'invischloak'
  ],
  'cyberhacker': [
    'hacktype',
    'glitch'
  ],
  'holyknight': [
    'shieldblock',
    'holywings'
  ],
  'sunwukong': [
    'dustdisguise',
    'ruyistaff',
    'cloudloop'
  ],
  'mudang': [
    'bellshake',
    'fandance',
    'churugod'
  ],
  'exorcist': [
    'holywater',
    'demonturn'
  ]
};

// 예전에 팔다가 뺀 모션. 산 사람에게는 코인을 돌려준다 (스파이더냥·닌자 변신은 세트 전용으로 옮겼다)
const RETIRED_MOTIONS = [
  { key: 'giant', price: 650 }, // 2026-09-24: 커지면 캔버스 밖으로 나간 부분이 잘려서 뺐다
  { key: 'lietype', price: 1050 },
  { key: 'zoneout', price: 500 },
  { key: 'keyboardnap', price: 900 },
  { key: 'magic', price: 900 },
  { key: 'gamer', price: 800 },
  { key: 'shy', price: 550 },
  { key: 'refill', price: 900 },
  { key: 'hourglass', price: 550 },
  { key: 'rain', price: 550 },
  { key: 'flex', price: 950 },
  { key: 'sleeptalk', price: 800 },
  { key: 'headbonk', price: 800 },
  { key: 'eyemask', price: 800 },
  { key: 'snoring', price: 800 },
  { key: 'tailheart', price: 800 },
  { key: 'champagne', price: 800 },
  { key: 'phonetime', price: 800 },
  { key: 'cry', price: 550 },
  { key: 'spider', price: 1300 },
  { key: 'ninja', price: 900 },
  // 2.0.0: 옵시디언에서 하는 일과 상관없거나 어색한 모션 (술 · 담배 · 주식 · 개발 도구 · 과격한 것 · 맥락 없는 것)
  { key: 'sojuchug', price: 900 },
  { key: 'stockdown', price: 800 },
  { key: 'stockup', price: 1000 },
  { key: 'callbell', price: 550 },
  { key: 'enterwait', price: 650 },
  { key: 'cicheck', price: 600 },
  { key: 'deployrocket', price: 1050 },
  { key: 'giantfist', price: 1100 },
  { key: 'laptoptoss', price: 1050 },
  { key: 'drums', price: 1050 },
  { key: 'piano', price: 1050 },
  { key: 'electricjam', price: 1100 },
  { key: 'ropeskip', price: 800 },
  { key: 'fart', price: 350 },
  { key: 'soul', price: 1150 },
  { key: 'karaoke', price: 450 },
  { key: 'gum', price: 400 },
  { key: 'ghost', price: 350 },
  { key: 'rocket', price: 1200 },
  { key: 'explode', price: 1100 },
  { key: 'smoke', price: 850 },
  { key: 'soju', price: 850 },
  { key: 'ufo', price: 1200 },
  { key: 'skullsmoke', price: 950 },
  { key: 'lightning', price: 900 },
  { key: 'monitors', price: 750 },
  { key: 'grumpy', price: 400 },
  { key: 'soulcode', price: 1150 },
  { key: 'ivcoffee', price: 1150 },
  { key: 'pray', price: 450 },
  { key: 'bigbutton', price: 550 },
  { key: 'airpunch', price: 550 },
];

// 모션 (2.0.0): 돈 주고 사는 물건이 아니다. 처음부터 모두 열려 있고, 상점에는 안 나온다. 하우스 설정에서 상황마다 고르고 끈다.
// rec = 권장 자리. 권장일 뿐이고 어느 자리에든 끼울 수 있다
const MOTIONS = [
  { key: 'ramenslurp', rec: ['idle', 'hungry'] },
  { key: 'darkmode', rec: ['idle'] },
  { key: 'staticfur', rec: ['poke'] },
  { key: 'bowlcarry', rec: ['hungry'] },
  { key: 'donebell', rec: ['done'] },
  { key: 'trophy', rec: ['done', 'levelup'] },
  { key: 'smokereveal', rec: ['wear'] },
  { key: 'curtainreveal', rec: ['wear'] },
  { key: 'sneeze', rec: ['idle'] },
  { key: 'hiccup', rec: ['idle'] },
  { key: 'codefrenzy', rec: ['work', 'workLong', 'workHour'] },
  { key: 'snot', rec: ['sleep'] },
  { key: 'workout', rec: ['rest', 'idle'] },
  { key: 'cafe', rec: ['rest', 'idle'] },
  { key: 'dealwithit', rec: ['done', 'levelup', 'wear'] },
  { key: 'bubbleplay', rec: ['idle'] }, // 2026-10-04 'bubbles' → 'bubbleplay' (장난감 비눗방울과 키가 겹쳤다. migrateKeys)
  { key: 'codeflame', rec: ['work', 'workLong', 'workHour'] },
  { key: 'papers', rec: ['workLong', 'workHour'] },
  { key: 'aura', rec: ['workHour'] },
  { key: 'tapfoot', rec: ['waiting'] },
  { key: 'blanket', rec: ['sleep'] },
  { key: 'startle', rec: ['poke'] },
  { key: 'melt', rec: ['poke'] },
  { key: 'popper', rec: ['done', 'levelup'] },
  { key: 'coronation', rec: ['levelup', 'wear'] },
  { key: 'levelbanner', rec: ['levelup'] },
  { key: 'hammock', rec: ['rest', 'sleep'] },
  { key: 'fooddream', rec: ['hungry'] },
  { key: 'sipcode', rec: ['work'] },
  { key: 'headbang', rec: ['work', 'workLong'] },
  { key: 'eureka', rec: ['work'] },
  { key: 'smokingkeys', rec: ['workLong', 'workHour'] },
  { key: 'overheat', rec: ['workHour'] },
  { key: 'raisehand', rec: ['waiting'] },
  { key: 'fishdream', rec: ['sleep'] },
  { key: 'slowblink', rec: ['poke'] },
  { key: 'shinyfur', rec: ['poke', 'wear'] },
  { key: 'donebanner', rec: ['done'] },
  { key: 'glowup', rec: ['levelup', 'wear'] },
  { key: 'fireworksbg', rec: ['levelup', 'done'] },
  { key: 'teatime', rec: ['rest'] },
  { key: 'foodsign', rec: ['hungry'] },
  { key: 'paperplane', rec: ['idle'] },
  { key: 'knitting', rec: ['idle', 'rest'] },
];

// 모션의 권장 자리들. '일할 때' · '30분 넘게' · '1시간 넘게' 는 서로 호환이라 셋 중 하나에 맞으면 셋 다 권장
const WORK_SLOTS = ['work', 'workLong', 'workHour'];
const slotsOf = (m) => (m.rec.some((s) => WORK_SLOTS.includes(s)) ? [...new Set([...m.rec, ...WORK_SLOTS])] : m.rec);

// 별 상점 (8차): Lv80 뒤 쌓이는 별로만 사는 한정품. 코인 상점에는 안 나온다.
//  코스튬은 ACCESSORIES 에 stars(별 값)를 붙여 둔다 (옷장 · 입히기는 다른 코스튬과 같다).
//  털색은 growth.js 의 FURS 에 stars 가 붙은 것. 상점 키는 'fur_<털색 키>' 이고 옷장(items)에 그 키로 남는다
//  별 물건은 코인 업적('모든 코스튬' 등)의 목표 · 개수에 안 들어간다 (별이 없는 사람에게 업적이 막히지 않게)
const STAR_FURS = FURS.filter((f) => f.stars).map((f) => ({ key: 'fur_' + f.key, fur: f.key, stars: f.stars, price: 0 }));
const isStar = (it) => !!(it && it.stars);
const furItemKey = (fur) => 'fur_' + fur;

const ALL = [
  ...STAR_FURS.map((x) => ({ ...x, kind: 'fur' })),
  ...ACCESSORIES.map((x) => ({ ...x, kind: 'acc' })),
  ...FOODS.map((x) => ({ ...x, kind: 'food' })),
  ...TOYS.map((x) => ({ ...x, kind: 'toy' })),
  ...MOTIONS.map((x) => ({ ...x, kind: 'motion' })),
  ...LP.LP_ITEMS.map((x) => ({ ...x, kind: 'lp' })), // 2.10.0: LP 플레이어 · LP 색 · LP 무늬
];
const find = (key, kind) => ALL.find((x) => x.key === key && (!kind || x.kind === kind));
const slotOf = (key) => MOTION_SLOTS.find((s) => s.key === key) || null;

// 키 겹침 검사. 옷장(items)은 종류 없이 키만 적어 두므로 코스튬·장난감·모션 키가 겹치면 하나를 사면 둘 다 가진 셈이 된다
// (2026-10-04 장난감 비눗방울 · 모션 비눗방울 놀이가 'bubbles' 로 겹쳤다). 상점에서 뺀 물건 키도 지금 키와 겹치면 안 된다
// (migrate 가 그 키를 옷장에서 지운다). 먹이는 창고(pantry)가 따로라 먹이끼리만 본다
function duplicateKeys() {
  const seen = new Map();
  const dupes = [];
  const add = (key, where) => {
    if (seen.has(key)) dupes.push(`${key} (${seen.get(key)} · ${where})`);
    else seen.set(key, where);
  };
  for (const x of ALL) if (x.kind !== 'food') add(x.key, x.kind);
  for (const x of [...RETIRED_ACCESSORIES, ...RETIRED_TOYS, ...RETIRED_MOTIONS]) add(x.key, 'retired');
  const foods = new Set();
  for (const x of FOODS) {
    if (foods.has(x.key)) dupes.push(`${x.key} (food · food)`);
    foods.add(x.key);
  }
  return dupes;
}
{
  const dupes = duplicateKeys();
  if (dupes.length) throw new Error('shop: 키가 겹친다 — ' + dupes.join(', '));
}

// 키가 바뀐 모션. 옛 키 → 새 키 (설정의 모션 목록과 옷장을 옮긴다. Shop.migrateKeys)
const RENAMED_MOTIONS = { bubbles: 'bubbleplay' };

// 평생 구매 기록 (2026-10-04). purchases 는 최근 300개만 남기는 표시용이라, 업적·가계부·코인 흐름은 이걸 쓴다
//  count : 상점에서 산 횟수 (슬롯머신은 빼고) · spins : 슬롯머신 판 수 · spent : 쓴 코인 (슬롯머신 포함)
//  kinds : 종류별 { n, spent } (acc·food·toy·motion·slot) · keys : 물건별 { n, spent, last } (가계부)
//  days  : 날짜별 쓴 코인 (코인 흐름 도표. 최근 60일만) · untracked : 기록이 잘려서 어디 썼는지 모르는 코인
const STATS_DAYS = 60;
const blankStats = () => ({ v: 1, count: 0, spins: 0, spent: 0, kinds: {}, keys: {}, days: {}, untracked: 0 });
const dayKey = (at) => {
  const d = new Date(at);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};
// 기록 하나를 더한다 (stats 를 고쳐서 돌려준다)
function addStat(stats, key, kind, price, at) {
  if (kind === 'slot') stats.spins++;
  else stats.count++;
  stats.spent += price;
  const k = (stats.kinds[kind || 'etc'] ||= { n: 0, spent: 0 });
  k.n++;
  k.spent += price;
  const it = (stats.keys[key] ||= { n: 0, spent: 0, last: 0 });
  it.n++;
  it.spent += price;
  it.last = Math.max(it.last, at);
  const day = dayKey(at);
  stats.days[day] = (stats.days[day] || 0) + price;
  const keep = Object.keys(stats.days).sort().slice(-STATS_DAYS);
  if (keep.length < Object.keys(stats.days).length) stats.days = Object.fromEntries(keep.map((d) => [d, stats.days[d]]));
  return stats;
}
// 옛 구매 기록의 종류. 지금 상점에 없으면 상점에서 뺀 목록에서 찾는다
const kindOfKey = (key) => {
  if (key === 'slot') return 'slot';
  const it = find(key);
  if (it) return it.kind;
  if (RETIRED_MOTIONS.some((r) => r.key === key)) return 'motion';
  if (RETIRED_TOYS.some((r) => r.key === key)) return 'toy';
  if (RETIRED_ACCESSORIES.some((r) => r.key === key)) return 'acc';
  if (key in RETIRED_FOODS || key in RENAMED_FOODS) return 'food';
  if (key in RENAMED_MOTIONS) return 'motion';
  return null;
};

class Shop {
  // state 는 JsonFile, usage 는 UsageTracker, getSettings/getGrowth 는 함수
  constructor(state, usage, getSettings, getGrowth) {
    this.state = state;
    this.usage = usage;
    this.getSettings = getSettings;
    this.getGrowth = getGrowth;
  }

  // 개발자 모드: 상점 물건이 전부 풀리고 먹이는 공짜. 진짜 옷장·지갑은 건드리지 않아서 끄면 원래대로 돌아간다
  // (배포 전에 지운다)
  dev() {
    return !!this.getSettings().devMode;
  }

  // 코인을 세기 시작하는 시각 = 처음 만난 시각. 그 뒤로 일한 만큼만 코인이 된다.
  // (예전 기록까지 소급해서 쳐 주면 처음부터 다 살 수 있어서 모으는 재미가 없다)
  since() {
    return this.state.get('startedAt') || 0;
  }

  wallet() {
    const tokens = this.usage.totals(this.since()).c;
    // 토큰 코인은 하루씩 계단식으로 센다 (coinsForDay). 업적 보상으로 받은 코인(이미 가진 걸 또 받았을 때)도 번 코인에 넣는다
    // 폴더를 빼기 전에 그 폴더로 번 코인(walletKept)도 번 코인이다 (2.4.0)
    const earned = this.writtenCoins() + WELCOME_COINS + (this.state.get('walletBonus') || 0) + (this.state.get('walletKept') || 0) + (this.state.get('supportCoins') || 0);
    const spent = this.state.get('walletSpent') || 0;
    return {
      earned,
      spent,
      balance: Math.max(0, earned - spent),
      welcome: WELCOME_COINS,
      rate: { first: FIRST_TOKENS_PER_COIN, cap: DAILY_FIRST_TOKENS, after: AFTER_TOKENS_PER_COIN }, // 계단식 비율 (상점·대시보드 안내문)
      tokens,
      since: this.since(), // 처음 만난 시각. 상점에서 "언제부터 세는지" 를 보여 준다
      stars: this.starWallet(),
    };
  }

  // 지금 세는 폴더에서 쓴 글 · 끝낸 할 일로 번 코인
  writtenCoins() {
    return coinsSince(this.usage, this.since());
  }

  // 폴더를 빼거나 다시 넣어서 writtenCoins 가 delta 만큼 줄었다 (2.4.0, 이슈 #14).
  // 이미 번 코인은 그대로 둔다: 뺄 때 줄어든 만큼 walletKept 에 남기고, 다시 넣어 돌아오면 그만큼 거둔다.
  // (예전에는 폴더를 빼면 그 폴더로 번 코인이 소급해서 사라져, 쓴 코인보다 번 코인이 적어지면 지갑이 0 에 묶였다)
  keepCoins(delta) {
    if (!delta) return;
    this.state.set({ walletKept: Math.max(0, (this.state.get('walletKept') || 0) + delta) });
  }

  // 후원 감사 선물 (core/support.js 가 코드를 확인한 뒤): 별 코스튬을 모두 옷장에 넣고 코인을 준다. 평생 한 번.
  // 별 털색은 넣지 않는다 (별로만 산다). 별로 직접 연 것은 starLog 에 남아 있어 '직접 모음' 으로 보인다
  openSupport(coins, at = Date.now()) {
    if (this.state.get('supporterAt')) return null;
    const items = this.state.get('items') || [];
    const add = ACCESSORIES.filter((x) => isStar(x) && !items.includes(x.key)).map((x) => x.key);
    this.state.set({ items: [...items, ...add], supporterAt: at, supportCoins: coins });
    return { coins, opened: add.length };
  }

  // 별 지갑: 딴 별(경험치에서 바로 나온다) − 별 상점에서 쓴 별
  starWallet() {
    const g = this.getGrowth();
    const total = g ? g.stars || 0 : 0;
    const spent = this.state.get('starsSpent') || 0;
    return { total, spent, balance: Math.max(0, total - spent), maxed: !!(g && g.maxed) };
  }

  owned(key) {
    if (this.dev() && find(key) && find(key).kind !== 'food') return true;
    return (this.state.get('items') || []).includes(key);
  }

  // 먹이는 몇 개 남았나
  stock(key) {
    return (this.state.get('pantry') || {})[key] || 0;
  }

  // 못 사는 이유. 살 수 있으면 null
  blocker(key) {
    const it = find(key);
    if (!it) return 'missing';
    if (it.kind === 'motion') return 'motion'; // 모션은 사는 물건이 아니다 (2.0.0: 처음부터 다 열려 있다)
    if (it.kind !== 'food' && this.owned(key)) return 'owned';
    if (it.exclusive) return 'exclusive'; // 기념 코스튬은 받기만 한다
    // LP 색 · 무늬는 플레이어가 있어야 산다 (개발자 모드는 다 풀려 있다)
    if (it.kind === 'lp' && it.key !== LP.PLAYER_KEY && !this.dev() && !this.owned(LP.PLAYER_KEY)) return 'player';
    if (this.dev()) return null;
    if (isStar(it)) return this.starWallet().balance < it.stars ? 'stars' : null;
    if (it.level) {
      const g = this.getGrowth();
      if (!g || g.level < it.level) return 'level';
    }
    if (this.wallet().balance < it.price) return 'coins';
    return null;
  }

  // 산다. { ok, reason, item } 을 돌려준다
  buy(key) {
    const it = find(key);
    const reason = this.blocker(key);
    if (reason) return { ok: false, reason, item: it || null };

    if (this.dev()) {
      // 개발자 모드에서는 돈을 안 받고 기록도 안 남긴다 (먹이만 창고에 넣는다. 나머지는 이미 다 풀려 있다)
      this.state.set({ pantry: { ...(this.state.get('pantry') || {}), [key]: this.stock(key) + 1 } });
      return { ok: true, item: it };
    }
    if (isStar(it)) {
      // 별로 산다: 코인 장부(purchases · purchaseStats)에는 안 적고 별 장부(starLog)에 따로
      this.state.set({
        starsSpent: (this.state.get('starsSpent') || 0) + it.stars,
        starLog: [...(this.state.get('starLog') || []), { at: Date.now(), key, stars: it.stars }].slice(-200),
        items: [...(this.state.get('items') || []), key],
      });
      return { ok: true, item: it };
    }
    this.state.set({ walletSpent: (this.state.get('walletSpent') || 0) + it.price });
    this.record(key, it.kind, it.price);
    if (it.kind === 'food') {
      const pantry = { ...(this.state.get('pantry') || {}) };
      pantry[key] = (pantry[key] || 0) + 1;
      this.state.set({ pantry });
    } else {
      this.state.set({ items: [...(this.state.get('items') || []), key] });
    }
    return { ok: true, item: it };
  }

  // 슬롯머신 한 판. 코인 SLOT_PRICE(15)개를 넣고 릴 셋을 돌린다. 해골이 아닌 같은 그림 셋이면 간식 두 개
  spin() {
    if (this.wallet().balance < SLOT_PRICE) return { ok: false, reason: 'coins' };
    this.state.set({ walletSpent: (this.state.get('walletSpent') || 0) + SLOT_PRICE });
    this.record('slot', 'slot', SLOT_PRICE);
    const pick = () => Math.floor(Math.random() * SLOT_SYMBOLS);
    const win = Math.random() < 1 / 6;
    let reels;
    if (win) {
      const s = Math.floor(Math.random() * (SLOT_SYMBOLS - 1));
      reels = [s, s, s];
    } else {
      do reels = [pick(), pick(), pick()];
      while (reels[0] === reels[1] && reels[1] === reels[2] && reels[0] !== SLOT_SYMBOLS - 1);
    }
    const snacks = FOODS.filter((x) => x.group === 'snack' && x.fill !== 0 && !x.premium); // 15코인 슬롯에서 프리미엄은 안 나온다
    const prize = win ? [0, 1].map(() => snacks[Math.floor(Math.random() * snacks.length)].key) : [];
    return { ok: true, reels, win, prize };
  }

  // 먹이 하나를 꺼낸다
  useFood(key) {
    const it = find(key, 'food');
    if (!it || this.stock(key) < 1) return null;
    const pantry = { ...(this.state.get('pantry') || {}) };
    pantry[key] = pantry[key] - 1;
    if (!pantry[key]) delete pantry[key];
    this.state.set({ pantry });
    return it;
  }

  // 이 자리에 이 모션을 끼울 수 있나. 2.0.0 부터 모션은 모두 열려 있어서 어느 자리에든 된다
  // (기본 자세 type·curl 등은 원래 자리에서만)
  canUseMotion(slot, key) {
    const s = slotOf(slot);
    if (!s) return false;
    if (s.free.includes(key)) return true;
    if (BASIC_POSES.has(key)) return false;
    return FREE_MOTIONS.has(key) || !!find(key, 'motion');
  }

  // 업적 보상 넣어 주기. { food: { 키: 개수 } } 는 창고에, { item: 키 } 는 옷장에.
  // 이미 가진 걸 또 받으면 그 값만큼 코인으로 돌려준다. 무엇을 줬는지 돌려준다
  give(reward) {
    if (!reward) return null;
    // 코인 보상 (7차 업적): 지갑에 바로 더한다
    if (reward.coins) {
      this.state.set({ walletBonus: (this.state.get('walletBonus') || 0) + reward.coins });
      return { coins: reward.coins, kind: 'coins' };
    }
    if (reward.food) {
      const pantry = { ...(this.state.get('pantry') || {}) };
      for (const [k, n] of Object.entries(reward.food)) if (find(k, 'food')) pantry[k] = (pantry[k] || 0) + n;
      this.state.set({ pantry });
      return { food: reward.food };
    }
    // kind 를 적어 두면 그 종류에서만 찾는다 ({ item: 키, kind: 'motion' })
    const it = reward.item && find(reward.item, reward.kind);
    if (!it) return null;
    const items = this.state.get('items') || [];
    if (items.includes(it.key)) {
      this.state.set({ walletBonus: (this.state.get('walletBonus') || 0) + it.price });
      return { item: it.key, kind: it.kind, coins: it.price };
    }
    this.state.set({ items: [...items, it.key] });
    return { item: it.key, kind: it.kind };
  }

  // 구매 하나를 적는다: 최근 300개 목록(표시용)과 평생 기록(purchaseStats) 둘 다
  record(key, kind, price, at = Date.now()) {
    const log = [...(this.state.get('purchases') || []), { at, key, price }];
    const stats = addStat(this.lifetime(), key, kind, price, at);
    this.state.set({ purchases: log.slice(-300), purchaseStats: stats });
  }

  // 평생 구매 기록. 아직 없으면 지금 남은 목록으로 만든다 (migrateStats 가 먼저 만들어 둔다)
  lifetime() {
    const s = this.state.get('purchaseStats');
    return s && s.v === 1 ? structuredClone(s) : this.buildStats();
  }

  // 남은 구매 목록 + walletSpent 로 평생 기록을 새로 만든다.
  // 목록이 300개로 잘렸으면 목록에 없는 쓴 코인은 untracked 로 (어디 썼는지는 모르지만 총액은 맞게)
  buildStats() {
    const log = this.state.get('purchases') || [];
    const stats = blankStats();
    for (const p of log) addStat(stats, p.key, kindOfKey(p.key), p.price || 0, p.at || 0);
    if (log.length >= 300) {
      const gap = (this.state.get('walletSpent') || 0) - stats.spent;
      if (gap > 0) {
        stats.untracked = gap;
        stats.spent += gap;
      }
    }
    return stats;
  }

  // 평생 기록이 없으면 한 번 만들어 둔다 (main 이 시작할 때 migrate 와 같이 부른다)
  migrateStats() {
    const s = this.state.get('purchaseStats');
    if (s && s.v === 1) return false;
    this.state.set({ purchaseStats: this.buildStats() });
    return true;
  }

  // 키가 바뀐 물건을 옮긴다 (2026-10-04 모션 'bubbles' → 'bubbleplay').
  //  옷장: 고치기 전에는 옷장의 'bubbles' 하나로 장난감과 모션을 둘 다 가진 셈이었다(owned 가 키만 봐서).
  //        그래서 'bubbles' 가 있으면 장난감은 그대로 두고 모션 'bubbleplay' 도 넣어 준다 (가진 걸 잃지 않게). 한 번만
  //  설정: 모션 자리(motions)·심심할 때(idleMotions) 목록의 옛 키는 언제나 모션이었으니 새 키로 바꾼다
  // settings 는 JsonFile (get/set). 무엇을 바꿨는지 돌려준다
  migrateKeys(settings) {
    const out = { items: [], settings: false };
    if (!this.state.get('keyFix1004')) {
      const items = this.state.get('items') || [];
      const add = Object.entries(RENAMED_MOTIONS).filter(([from, to]) => items.includes(from) && !items.includes(to)).map(([, to]) => to);
      this.state.set({ items: add.length ? [...items, ...add] : items, keyFix1004: true });
      out.items = add;
    }
    if (settings) {
      const ren = (k) => RENAMED_MOTIONS[k] || k;
      const fixList = (v) => (Array.isArray(v) ? [...new Set(v.map(ren))] : typeof v === 'string' ? ren(v) : v);
      const motions = settings.get('motions') || {};
      const nextMotions = Object.fromEntries(Object.entries(motions).map(([slot, v]) => [slot, fixList(v)]));
      const idle = settings.get('idleMotions');
      const nextIdle = fixList(idle);
      if (JSON.stringify(nextMotions) !== JSON.stringify(motions) || JSON.stringify(nextIdle) !== JSON.stringify(idle)) {
        settings.set({ motions: nextMotions, idleMotions: nextIdle });
        out.settings = true;
      }
    }
    return out;
  }

  // 장부 고치기 (2026-10-09): 키가 바뀌기 전에 산 모션(옛 'bubbles', 350코인)이 장부에서 장난감 비눗방울로 보였다.
  // 옛 키로 적힌 구매 중 값이 그 모션 값과 같은 건 새 모션 키로 옮긴다 (장난감 값으로 산 건 그대로). 한 번만
  migrateLedgerKeys() {
    if (this.state.get('keyFix1009')) return false;
    const motionKey = (key, price) => {
      const to = RENAMED_MOTIONS[key];
      const m = to && find(to, 'motion');
      return m && price === m.price ? to : key;
    };
    const purchases = (this.state.get('purchases') || []).map((p) => ({ ...p, key: motionKey(p.key, p.price) }));
    const stats = this.state.get('purchaseStats');
    if (stats && stats.v === 1 && stats.keys) {
      for (const from of Object.keys(RENAMED_MOTIONS)) {
        const x = stats.keys[from];
        if (!x || !x.n || motionKey(from, x.spent / x.n) === from) continue;
        stats.keys[RENAMED_MOTIONS[from]] = x;
        delete stats.keys[from];
        const toy = stats.kinds.toy;
        if (toy) {
          toy.n -= x.n;
          toy.spent -= x.spent;
        }
        const mo = (stats.kinds.motion ||= { n: 0, spent: 0 });
        mo.n += x.n;
        mo.spent += x.spent;
      }
    }
    this.state.set({ purchases, ...(stats ? { purchaseStats: stats } : {}), keyFix1009: true });
    return true;
  }

  // 업적이 쓰는 갖고 있는 개수 { acc, motion, toy }. 키로 종류를 찾는다 (키가 안 겹치니 하나로 정해진다)
  ownedCounts() {
    const kinds = { acc: 0, motion: 0, toy: 0 };
    for (const k of new Set(this.state.get('items') || [])) {
      const it = find(k);
      if (it && it.kind in kinds && k !== 'none' && !isStar(it)) kinds[it.kind]++;
    }
    return kinds;
  }

  // 예전 버전에서 넘어온 창고·옷장을 지금 목록에 맞춘다. 돌려준 코인 액수를 알려 준다
  migrate() {
    let refund = 0;
    const pantry = { ...(this.state.get('pantry') || {}) };
    let moved = false;
    for (const [from, to] of Object.entries(RENAMED_FOODS)) {
      if (!pantry[from]) continue;
      pantry[to] = (pantry[to] || 0) + pantry[from];
      delete pantry[from];
      moved = true;
    }
    for (const k of Object.keys(pantry)) {
      if (find(k, 'food')) continue;
      refund += (RETIRED_FOODS[k] || 0) * (pantry[k] || 0);
      delete pantry[k];
      moved = true;
    }
    if (moved) this.state.set({ pantry });

    // 1.2.3: 장난감 비눗방울과 모션 비눗방울 놀이가 'bubbles' 키 하나를 같이 써서, 장난감을 사면 모션도 가진 걸로 보였다.
    // 모션 키를 'bubbleplay' 로 나눴다. 그동안 모션까지 가진 걸로 보였던 사람은 모션도 그대로 갖게 한다 (한 번만)
    if (!this.state.get('bubbleSplit')) {
      const had = this.state.get('items') || [];
      if (had.includes('bubbles') && !had.includes('bubbleplay')) this.state.set({ items: [...had, 'bubbleplay'] });
      this.state.set({ bubbleSplit: true });
    }

    const items = this.state.get('items') || [];
    const gone = [...RETIRED_ACCESSORIES, ...RETIRED_TOYS, ...RETIRED_MOTIONS].filter((r) => items.includes(r.key));
    if (gone.length) {
      // 2.0.0: 돌려준 물건은 retiredPaid 에 적는다. 다른 기기(옛 버전)의 옷장이 합쳐지며 그 키가 되살아나도 두 번 돌려주지 않는다
      const paid = this.state.get('retiredPaid') || [];
      refund += gone.filter((r) => !paid.includes(r.key)).reduce((a, r) => a + r.price, 0);
      this.state.set({ items: items.filter((k) => !gone.some((r) => r.key === k)), retiredPaid: [...new Set([...paid, ...gone.map((r) => r.key)])] });
    }
    if (refund) {
      // 쓴 코인보다 돌려줄 게 많으면 남는 건 보너스로 (잃는 코인이 없게)
      const spent = this.state.get('walletSpent') || 0;
      this.state.set({ walletSpent: Math.max(0, spent - refund), walletBonus: (this.state.get('walletBonus') || 0) + Math.max(0, refund - spent) });
    }
    return { refund, retired: gone.map((r) => r.key) };
  }

  // 화면에 뿌릴 목록
  summary() {
    const g = this.getGrowth();
    const level = g ? g.level : 1;
    const byStar = new Set(this.state.get('supporterAt') ? (this.state.get('starLog') || []).map((x) => x.key) : []);
    const row = (it) => ({
      key: it.key,
      kind: it.kind,
      price: it.price,
      level: it.level || null,
      group: it.group || undefined,
      slot: it.slot || undefined,
      covers: it.covers || undefined,
      fill: it.kind === 'food' ? fillOf(it) : undefined,
      premium: it.premium || undefined,
      slots: it.kind === 'motion' ? slotsOf(it) : undefined,
      owned: it.kind === 'food' ? undefined : this.owned(it.key),
      stock: it.kind === 'food' ? this.stock(it.key) : undefined,
      locked: !!(it.level && level < it.level) && !this.dev(),
      blocker: this.blocker(it.key),
      stars: it.stars || undefined,
      byStar: byStar.has(it.key) || undefined, // 후원자인데 별로 직접 연 것
      fur: it.fur || undefined,
      lpKind: it.lpKind || undefined,
      hex: it.hex || undefined,
      pat: it.pat || undefined,
    });
    return {
      wallet: this.wallet(),
      dev: this.dev(),
      acc: ACCESSORIES.filter((x) => !isStar(x) && (!x.exclusive || this.owned(x.key))).map((x) => row({ ...x, kind: 'acc' })),
      // 별 상점: 털색 먼저, 그다음 코스튬. 별 값 순
      star: [...STAR_FURS.map((x) => row({ ...x, kind: 'fur' })), ...ACCESSORIES.filter(isStar).map((x) => row({ ...x, kind: 'acc' }))].sort((a, b) => a.stars - b.stars),
      food: FOODS.map((x) => row({ ...x, kind: 'food' })),
      toy: TOYS.map((x) => row({ ...x, kind: 'toy' })),
      lp: LP.LP_ITEMS.map((x) => row({ ...x, kind: 'lp' })), // 2.10.0 (플레이어 · 색 · 무늬 순)
      motion: MOTIONS.map((x) => row({ ...x, kind: 'motion' })), // 상점에는 안 나온다. 설정의 모션 고르기가 이름 · 권장 자리를 쓴다
      slots: MOTION_SLOTS,
      setMotions: SET_MOTIONS, // 세트 카드의 '전용 모션' 버튼이 쓴다
    };
  }
}

module.exports = { STAR_FURS, isStar, furItemKey, PREMIUM_FOODS: FOODS.filter((x) => x.premium).map((x) => x.key), SET_MOTIONS, RENAMED_MOTIONS, duplicateKeys, kindOfKey, blankStats, addStat, COSTUME_SLOTS, COSTUME_TABS, outfitList, fillOf, Shop, ACCESSORIES, FOODS, TOYS, MOTIONS, MOTION_SLOTS, BASIC_POSES, FREE_MOTIONS, find, slotOf, slotsOf, coinsForDay, coinsSince, WELCOME_COINS, TASK_COINS, SLOT_PRICE };
