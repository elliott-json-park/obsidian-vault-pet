// 휴대폰 · 태블릿 옵시디언 (3.1.0 베타). 데스크톱은 이 파일의 어떤 길로도 들어가지 않는다.
const obsidian = require('obsidian');

const isMobile = () => !!(obsidian.Platform && obsidian.Platform.isMobile);
const isPhone = () => !!(obsidian.Platform && obsidian.Platform.isPhone);

// 커서를 따라다니거나 화면 아무 데나 눌러 쓰는 장난감. 손가락에는 '올려 둔 커서'가 없고, 노는 동안 화면 전체의 터치를 가져가야 해서
// 휴대폰에서는 꺼내지 않는다. (kit/pet.js 의 CURSOR_MODES · toyplay*.js 의 cursor: true 와 짝. tests/run.js 가 맞는지 본다)
const CURSOR_TOYS = new Set([
  'wand', 'bubbles', 'laser', 'squirtgun', 'balloon', 'yoyo', 'vacuum', 'snowball', 'rccar', 'ufotoy', 'jumprope', 'catlaptop', 'whackcat', 'tugrope', 'trampoline', 'volley',
]);

// 이 기기에만 두는 설정. data.json 은 동기화되므로, 폰에서 고양이를 숨기거나 저전력을 켠 것이 PC 로 넘어가지 않게 폰 값은 기기 저장소에 따로 둔다
const LOCAL_KEY = 'vault-pet-mobile';
const LOCAL_DEFAULTS = { position: null, showPet: true, houseInSidebar: false, lowPower: true };
const pick = (o) => Object.fromEntries(Object.keys(LOCAL_DEFAULTS).filter((k) => o && k in o).map((k) => [k, o[k]]));

function loadLocal(app) {
  try {
    const v = app.loadLocalStorage(LOCAL_KEY);
    return { ...LOCAL_DEFAULTS, ...pick(typeof v === 'string' ? JSON.parse(v) : v) };
  } catch {
    return { ...LOCAL_DEFAULTS };
  }
}

function saveLocal(app, settings) {
  try {
    app.saveLocalStorage(LOCAL_KEY, JSON.stringify(pick(settings)));
  } catch {
    // 못 남기면 다음에 기본값으로 켜진다
  }
}

module.exports = { isMobile, isPhone, CURSOR_TOYS, LOCAL_DEFAULTS, pick, loadLocal, saveLocal };
