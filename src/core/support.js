'use strict';
/*
 * 후원 보상 (3.0). 3달러 이상 한 번 후원하면 후원자 코드를 받고, 그 코드를 넣으면 별 코스튬이 모두 열리고 코인을 한 번 받는다.
 *
 * - 여기에는 코드의 지문(SHA-256)만 둔다. 코드 원문은 공개 저장소에 올리지 않는다.
 * - 확인은 이 컴퓨터 안에서만 한다. 후원 페이지는 단추를 누를 때만 브라우저로 연다 (그 밖의 통신 없음).
 * - 코드는 모두 같아서 퍼질 수 있다. 새 코드로 바꾸려면 HASHES 를 고쳐 릴리스한다. 이미 넣은 사람은 그대로 후원자다.
 * - 받는 것은 볼트마다 평생 한 번. 코인은 지갑에 더하지 않고 supportCoins 칸으로 두어, 두 기기에서 같이 넣어도 두 번 받지 않는다 (sync.js).
 */

// 후원 칸을 보일지 (3.0.0 에서 켬. README 의 Supporting Vault Pet 과 짝이다). 끄면 이미 후원한 사람에게만 감사 줄이 보인다
const SUPPORT_LIVE = true;

const SUPPORT_USD = 3;
const SUPPORT_COINS = 5000;
const HASHES = ['4e8687b0d5ac009fb137d0f53adb3b1c020da20c8d6f2e32c43f296dc7be9212'];

// 후원할 수 있는 곳. GitHub Sponsors 는 승인되면 ready 를 켠다 (승인 전에는 페이지가 없다)
const PLACES = [
  { key: 'github', name: 'GitHub Sponsors', url: 'https://github.com/sponsors/elliott-json-park', ready: false },
  { key: 'bmc', name: 'Buy Me a Coffee', url: 'https://buymeacoffee.com/elliottpark', ready: true },
];

// 집의 홈 맨 위에서 딱 한 번 후원을 권하는 순간: 목표를 이어서 채운 날이 이만큼일 때, 레벨이 10 단위를 넘을 때
const ASK_STREAK = 7;
const ASK_LEVEL_STEP = 10;

// 소문자 · 빈칸 · 줄표가 섞여도 같은 코드로 본다
const cleanCode = (s) => String(s || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 64);

async function hashOf(text) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

async function codeOk(input, hashes = HASHES) {
  const code = cleanCode(input);
  return !!code && hashes.includes(await hashOf(code));
}

module.exports = { ASK_STREAK, ASK_LEVEL_STEP, SUPPORT_LIVE, SUPPORT_USD, SUPPORT_COINS, HASHES, PLACES, cleanCode, hashOf, codeOk };
