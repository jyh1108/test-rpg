// === V12 ELEMENTAL ATTRIBUTE & AFFINITY ENGINE ===
export const ELEMENTS = {
  none:      { id: 'none',      name: '무속성', shortName: '무', icon: '⚪', color: '#cbd5e1', weakTo: null,        strongAgainst: null },
  fire:      { id: 'fire',      name: '화속성', shortName: '화', icon: '🔥', color: '#f87171', weakTo: 'water',     strongAgainst: 'wind' },
  water:     { id: 'water',     name: '수속성', shortName: '수', icon: '💧', color: '#60a5fa', weakTo: 'lightning', strongAgainst: 'fire' },
  wind:      { id: 'wind',      name: '풍속성', shortName: '풍', icon: '🍃', color: '#4ade80', weakTo: 'fire',      strongAgainst: 'lightning' },
  lightning: { id: 'lightning', name: '뇌속성', shortName: '뇌', icon: '⚡', color: '#facc15', weakTo: 'wind',      strongAgainst: 'water' },
  light:     { id: 'light',     name: '빛속성', shortName: '빛', icon: '✨', color: '#fef08a', weakTo: 'dark',      strongAgainst: 'dark' },
  dark:      { id: 'dark',      name: '암속성', shortName: '암', icon: '🌑', color: '#c084fc', weakTo: 'light',     strongAgainst: 'light' }
};

export const ELEMENT_ORDER = ['none', 'fire', 'water', 'wind', 'lightning', 'light', 'dark'];

export function getElementDef(elemId) {
  return ELEMENTS[elemId] || ELEMENTS.none;
}

export function renderElementBadge(_elemId, _compact = false) {
  // v21.19: Element badges disabled across HUD, equipment, and pets
  return '';
}

// --- 1. Floor Boss & Dungeon Elements (Mix of Non-Elemental & Elemental Bosses) ---
const FLOOR_BOSS_ELEMENTS = {
  1: 'none',      // 1F 일팡 더 코볼트 로드: 무속성 (속성 없는 보스)
  2: 'lightning', // 2F 아스테리우스 더 타우로스 킹: 뇌속성 (약점: 풍)
  3: 'wind',      // 3F 네리우스 이블 트렌트 히드라: 풍속성 (약점: 화)
  4: 'fire',      // 4F 위스코그 홍련의 세라프: 화속성 (약점: 수)
  5: 'water'      // 5F 푸스쿨루스 빙결 군주: 수속성 (약점: 뇌)
};

const DUNGEON_MIDBOSS_ELEMENTS = {
  1: 'none',      // 1-1 중간보스: 무속성
  2: 'none',      // 2-1 중간보스: 무속성
  3: 'wind',      // 3-1 중간보스: 풍속성
  4: 'fire',      // 4-1 중간보스: 화속성
  5: 'water'      // 5-1 중간보스: 수속성
};

const DUNGEON_MOB_ELEMENTS = {
  1: 'none',
  2: 'none',
  3: 'none',
  4: 'fire',
  5: 'water'
};

export function getFloorBossElement(floorNum) {
  return FLOOR_BOSS_ELEMENTS[floorNum] || 'none';
}

export function getDungeonMobElement(floorNum, isMidBoss = false) {
  return isMidBoss
    ? (DUNGEON_MIDBOSS_ELEMENTS[floorNum] || 'none')
    : (DUNGEON_MOB_ELEMENTS[floorNum] || 'none');
}

// --- 2. Weapon Element Roller & Migration ---
function pickWeighted(weights) {
  const entries = Object.entries(weights);
  const total = entries.reduce((sum, [, w]) => sum + w, 0);
  let r = Math.random() * total;
  for (const [key, w] of entries) {
    r -= w;
    if (r <= 0) return key;
  }
  return 'none';
}

export function rollWeaponElement(weaponTypeId, floorNum = 1, isStarter = false) {
  if (isStarter) {
    if (weaponTypeId === 'fire_staff') return 'fire';
    if (weaponTypeId === 'grimoire') return 'light';
    if (weaponTypeId === 'shadow_kunai') return 'dark';
    return 'none';
  }

  // Base balanced weights (Non-elemental + 4 Elements + Light/Dark)
  const w = {
    none: floorNum <= 1 ? 34 : 20,
    fire: 13,
    water: 13,
    wind: 13,
    lightning: 13,
    light: 7,
    dark: 7
  };

  // Natural weapon archetype flavor bias
  if (weaponTypeId === 'fire_staff') w.fire += 24;
  else if (weaponTypeId === 'grimoire') { w.light += 14; w.water += 10; }
  else if (weaponTypeId === 'shadow_kunai') w.dark += 22;
  else if (weaponTypeId === 'longbow' || weaponTypeId === 'crossbow') w.wind += 12;
  else if (weaponTypeId === 'twin_daggers' || weaponTypeId === 'dual_blade') w.lightning += 10;

  // Floor theme bias
  if (floorNum === 2) w.lightning += 10;
  else if (floorNum === 3) w.wind += 12;
  else if (floorNum === 4) w.fire += 16;
  else if (floorNum === 5) w.water += 16;

  return pickWeighted(w);
}

export function ensureWeaponElement(item) {
  if (!item || item.slot !== 'weapon') return;
  if (!item.element || !ELEMENTS[item.element]) {
    item.element = rollWeaponElement(item.weaponTypeId, item.floor || 1, item.itemLevel === 1 && item.rarityId === 'common');
  }
}

// --- 3. Pairwise Elemental Multiplier ---
export function getPairElementMult(atkElemId, defElemId) {
  const atk = getElementDef(atkElemId);
  const def = getElementDef(defElemId);
  if (atk.id === 'none' || def.id === 'none') {
    return { mult: 1.0, relation: 'neutral' };
  }
  // Light <-> Dark mutual weakness
  if ((atk.id === 'light' && def.id === 'dark') || (atk.id === 'dark' && def.id === 'light')) {
    return { mult: 1.25, relation: 'advantage' };
  }
  // 4-Element Cycle: Fire > Wind > Lightning > Water > Fire
  if (atk.strongAgainst === def.id) {
    return { mult: 1.30, relation: 'advantage' };
  }
  if (atk.weakTo === def.id) {
    return { mult: 0.80, relation: 'disadvantage' };
  }
  return { mult: 1.0, relation: 'neutral' };
}

// --- 3.5 Per-Element Power Stat Calculation (Displayed in Current Stats & Applied in Combat) ---
const WEP_RARITY_ELEM_BONUS = {
  shabby: 0, common: 2, rare: 5, epic: 10, legendary: 16, unique: 24, relic: 35
};
const PET_RARITY_ELEM_BONUS = {
  common: 2, rare: 6, epic: 12, legendary: 20, unique: 32
};

export function calcPlayerElementPowers(wepItem, petObj, petDupLv = 0) {
  const powers = {
    none: 0, fire: 0, water: 0, wind: 0, lightning: 0, light: 0, dark: 0
  };
  let wepElem = 'none';
  let petElem = 'none';

  if (wepItem && wepItem.slot === 'weapon') {
    wepElem = ELEMENTS[wepItem.element] ? wepItem.element : 'none';
    const rarAdd = WEP_RARITY_ELEM_BONUS[wepItem.rarityId] || 0;
    const wepPower = 10 + (wepItem.itemLevel || 1) + (wepItem.plus || 0) * 3 + rarAdd;
    powers[wepElem] += wepPower;
  }

  if (petObj) {
    petElem = ELEMENTS[petObj.element] ? petObj.element : 'none';
    const petRarAdd = PET_RARITY_ELEM_BONUS[petObj.rarityId] || 0;
    const petPower = 8 + petRarAdd + (petDupLv || 0) * 4;
    powers[petElem] += petPower;
  }

  // v21.19: Element power & resonance disabled
  Object.keys(powers).forEach((k) => { powers[k] = 0; });
  return { powers, resonanceElem: null };
}

// --- 4. Full Player Attack Elemental Calculation (Weapon + Pet Synergy + Element Power) ---
export function calcElementalCombatResult(_weaponElemId, _petElemId, _targetElemId, _elementPowers = null) {
  // v21.19: Element & resonance modifiers neutralized (pure 100% combat damage)
  const noneDef = getElementDef('none');
  return {
    mult: 1.0,
    relation: 'neutral',
    resonance: false,
    petAssist: false,
    powerBonusPct: 0,
    atkColor: '#ffffff',
    weaponElem: noneDef,
    petElem: noneDef,
    targetElem: noneDef
  };
}

// --- 5. Incoming Damage Elemental Calculation (Enemy Attack -> Player Defense) ---
export function calcIncomingElementMult(_enemyElemId, _playerWepElemId, _playerPetElemId) {
  return { mult: 1.0, relation: 'neutral' };
}

export function getElementHintText(_elemId) {
  return '';
}

export function getBossWeaknessHint(_targetElemId) {
  return '';
}
