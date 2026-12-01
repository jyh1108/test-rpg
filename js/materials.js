// === FLOOR-EXCLUSIVE CRAFTING MATERIALS (Mid-Boss & Floor Boss Drops) ===
export const CRAFT_MATERIALS = {
  mat_f1: {
    id: 'mat_f1',
    floor: 1,
    minLv: 1,
    maxLv: 5,
    rarityId: 'common',
    icon: '🦴',
    name: '코볼트 정수',
    shortName: '코볼트 정수',
    sourceDesc: '1-1 중간보스 · 1층 보스 처치 시 드랍'
  },
  mat_f2: {
    id: 'mat_f2',
    floor: 2,
    minLv: 6,
    maxLv: 10,
    rarityId: 'rare',
    icon: '⚙️',
    name: '타우로스 철괴',
    shortName: '타우로스 철괴',
    sourceDesc: '2-1 중간보스 · 2층 보스 처치 시 드랍'
  },
  mat_f3: {
    id: 'mat_f3',
    floor: 3,
    minLv: 11,
    maxLv: 15,
    rarityId: 'rare',
    icon: '🧪',
    name: '맹독 숲의 핵',
    shortName: '맹독의 핵',
    sourceDesc: '3-1 중간보스 · 3층 보스 처치 시 드랍'
  },
  mat_f4: {
    id: 'mat_f4',
    floor: 4,
    minLv: 16,
    maxLv: 20,
    rarityId: 'epic',
    icon: '🔥',
    name: '세라프 불꽃 결정',
    shortName: '불꽃 결정',
    sourceDesc: '4-1 중간보스 · 4층 보스 처치 시 드랍'
  },
  mat_f5: {
    id: 'mat_f5',
    floor: 5,
    minLv: 21,
    maxLv: 25,
    rarityId: 'legendary',
    icon: '❄️',
    name: '빙결 군주의 파편',
    shortName: '빙결 파편',
    sourceDesc: '5-1 중간보스 · 5층 보스 처치 시 드랍'
  }
};

export const CRAFT_MATERIAL_ORDER = ['mat_f1', 'mat_f2', 'mat_f3', 'mat_f4', 'mat_f5'];

// Lowered Equipment Crafting Rarity Rates (Shabby ~ Legendary, Unique/Relic excluded)
export const CRAFT_RARITY_RATES = {
  shabby: 28.0,
  common: 44.0,
  rare: 20.0,
  epic: 6.5,
  legendary: 1.5,
  unique: 0.0,
  relic: 0.0
};

export function getMaterialForFloor(floorNum) {
  return CRAFT_MATERIALS[`mat_f${floorNum}`] || CRAFT_MATERIALS.mat_f1;
}

export function ensureMaterialsSave(charObj) {
  if (!charObj) return;
  if (!charObj.materials || typeof charObj.materials !== 'object') {
    charObj.materials = {};
  }
}

export function getMaterialCount(save, matId) {
  if (!save || !save.materials || !matId) return 0;
  return save.materials[matId] || 0;
}

export function addMaterial(save, matId, qty = 1) {
  if (!save || !CRAFT_MATERIALS[matId] || qty <= 0) return;
  ensureMaterialsSave(save);
  save.materials[matId] = (save.materials[matId] || 0) + qty;
}

export function consumeMaterial(save, matId, qty = 1) {
  if (!save || !CRAFT_MATERIALS[matId] || qty <= 0) return false;
  ensureMaterialsSave(save);
  const cur = save.materials[matId] || 0;
  if (cur < qty) return false;
  save.materials[matId] = cur - qty;
  return true;
}

// Crafting Recipes per Floor
export function getCraftRecipesForFloor(floorNum) {
  const mat = getMaterialForFloor(floorNum);
  const fl = mat.floor;
  return [
    {
      id: 'random_all',
      title: `🎲 ${fl}층 구간 랜덤 장비 제작`,
      desc: `Lv.${mat.minLv}~${mat.maxLv} ${fl}층 세트 장비(무기·방어구·목걸이·반지 전체 중 랜덤)를 제작합니다.`,
      matId: mat.id,
      matQty: 3,
      colCost: 180 + fl * 90,
      forcedSlot: null,
      btnClass: 'orange'
    },
    {
      id: 'random_weapon',
      title: `⚔️ ${fl}층 구간 전용 무기 제작`,
      desc: `Lv.${mat.minLv}~${mat.maxLv} 현재 직업이 장착 가능한 ${fl}층 세트 무기를 랜덤 제작합니다.`,
      matId: mat.id,
      matQty: 4,
      colCost: 250 + fl * 110,
      forcedSlot: 'weapon',
      btnClass: 'cyan'
    },
    {
      id: 'random_armor',
      title: `🛡️ ${fl}층 구간 방어구/악세 제작`,
      desc: `Lv.${mat.minLv}~${mat.maxLv} 머리·몸통·다리·신발·망토·목걸이·반지 중 랜덤 제작합니다.`,
      matId: mat.id,
      matQty: 3,
      colCost: 200 + fl * 95,
      forcedSlot: 'armor_acc',
      btnClass: 'cyan'
    }
  ];
}

// Boss & Mid-Boss Material Drop Roller (Wired in Step 2-2 main.js)
export function rollMaterialDrop(floorNum, sourceType = 'midboss') {
  const mat = getMaterialForFloor(floorNum);
  if (!mat) return null;

  if (sourceType === 'midboss') {
    // 65% chance to drop 1~2 floor materials
    if (Math.random() >= 0.65) return null;
    const qty = Math.random() < 0.30 ? 2 : 1;
    return { matId: mat.id, qty };
  }

  if (sourceType === 'boss') {
    // Guaranteed 2~3 floor materials on floor boss clear
    const qty = Math.random() < 0.45 ? 3 : 2;
    return { matId: mat.id, qty };
  }

  return null;
}
