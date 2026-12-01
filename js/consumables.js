import { RARITIES } from './data.js';

// --- 1. Tiered Consumable Items Registry ---
// Categories: 'hp' (체력 포션), 'mp' (마나 포션), 'buff' (일시적 능력치 포션), 'box' (선물상자)
export const CONSUMABLE_ITEMS = {
  // === 체력 포션 (등급별 회복량 차등) ===
  hp_common:    { id: 'hp_common',    category: 'hp', rarityId: 'common',    name: '하급 체력 포션',   shortName: 'HP하급', icon: '🧪', healHp: 260,  cd: 3.0, desc: '즉시 체력을 260 회복합니다.' },
  hp_rare:      { id: 'hp_rare',      category: 'hp', rarityId: 'rare',      name: '중급 체력 포션',   shortName: 'HP중급', icon: '🧪', healHp: 580,  cd: 3.0, desc: '즉시 체력을 580 회복합니다.' },
  hp_epic:      { id: 'hp_epic',      category: 'hp', rarityId: 'epic',      name: '상급 체력 포션',   shortName: 'HP상급', icon: '⚗️', healHp: 1150, cd: 3.0, desc: '즉시 체력을 1,150 회복합니다.' },
  hp_legendary: { id: 'hp_legendary', category: 'hp', rarityId: 'legendary', name: '최상급 생명 비약', shortName: 'HP비약', icon: '❤️‍🔥', healHp: 2400, cd: 3.0, desc: '즉시 체력을 2,400 회복합니다.' },

  // === 마나 포션 (등급별 회복량 차등) ===
  mp_common:    { id: 'mp_common',    category: 'mp', rarityId: 'common',    name: '하급 마나 포션',   shortName: 'MP하급', icon: '💧', healMp: 45,   cd: 3.0, desc: '즉시 마나(MP)를 45 회복합니다.' },
  mp_rare:      { id: 'mp_rare',      category: 'mp', rarityId: 'rare',      name: '중급 마나 포션',   shortName: 'MP중급', icon: '💧', healMp: 95,   cd: 3.0, desc: '즉시 마나(MP)를 95 회복합니다.' },
  mp_epic:      { id: 'mp_epic',      category: 'mp', rarityId: 'epic',      name: '상급 마나 포션',   shortName: 'MP상급', icon: '🔷', healMp: 175,  cd: 3.0, desc: '즉시 마나(MP)를 175 회복합니다.' },
  mp_legendary: { id: 'mp_legendary', category: 'mp', rarityId: 'legendary', name: '최상급 마력 비약', shortName: 'MP비약', icon: '💠', healMp: 320,  cd: 3.0, desc: '즉시 마나(MP)를 320 회복합니다.' },

  // === 일시적 능력치 증가 포션 (60초 지속, 등급별 증가량 차등: 일반 +8 / 희귀 +16 / 영웅 +28 / 전설 +45) ===
  // 힘 (STR)
  buff_str_common:    { id: 'buff_str_common',    category: 'buff', rarityId: 'common',    name: '하급 힘의 포션',   shortName: '힘+8',  icon: '💪', stat: 'str', amount: 8,  duration: 60, cd: 4.0, desc: '60초 동안 힘(STR) +8 증가 (물공 +8%, HP +8)' },
  buff_str_rare:      { id: 'buff_str_rare',      category: 'buff', rarityId: 'rare',      name: '중급 힘의 포션',   shortName: '힘+16', icon: '💪', stat: 'str', amount: 16, duration: 60, cd: 4.0, desc: '60초 동안 힘(STR) +16 증가' },
  buff_str_epic:      { id: 'buff_str_epic',      category: 'buff', rarityId: 'epic',      name: '상급 힘의 비약',   shortName: '힘+28', icon: '🔥', stat: 'str', amount: 28, duration: 60, cd: 4.0, desc: '60초 동안 힘(STR) +28 증가' },
  buff_str_legendary: { id: 'buff_str_legendary', category: 'buff', rarityId: 'legendary', name: '거인의 힘 비약',   shortName: '힘+45', icon: '🌋', stat: 'str', amount: 45, duration: 60, cd: 4.0, desc: '60초 동안 힘(STR) +45 증가' },

  // 활력 (VIT)
  buff_vit_common:    { id: 'buff_vit_common',    category: 'buff', rarityId: 'common',    name: '하급 활력 포션',   shortName: '활+8',  icon: '🛡️', stat: 'vit', amount: 8,  duration: 60, cd: 4.0, desc: '60초 동안 활력(VIT) +8 증가 (HP +16)' },
  buff_vit_rare:      { id: 'buff_vit_rare',      category: 'buff', rarityId: 'rare',      name: '중급 활력 포션',   shortName: '활+16', icon: '🛡️', stat: 'vit', amount: 16, duration: 60, cd: 4.0, desc: '60초 동안 활력(VIT) +16 증가' },
  buff_vit_epic:      { id: 'buff_vit_epic',      category: 'buff', rarityId: 'epic',      name: '상급 활력 비약',   shortName: '활+28', icon: '🔰', stat: 'vit', amount: 28, duration: 60, cd: 4.0, desc: '60초 동안 활력(VIT) +28 증가' },
  buff_vit_legendary: { id: 'buff_vit_legendary', category: 'buff', rarityId: 'legendary', name: '불멸의 활력 비약', shortName: '활+45', icon: '👑', stat: 'vit', amount: 45, duration: 60, cd: 4.0, desc: '60초 동안 활력(VIT) +45 증가' },

  // 민첩 (AGI)
  buff_agi_common:    { id: 'buff_agi_common',    category: 'buff', rarityId: 'common',    name: '하급 민첩 포션',   shortName: '민+8',  icon: '🍃', stat: 'agi', amount: 8,  duration: 60, cd: 4.0, desc: '60초 동안 민첩(AGI) +8 증가' },
  buff_agi_rare:      { id: 'buff_agi_rare',      category: 'buff', rarityId: 'rare',      name: '중급 민첩 포션',   shortName: '민+16', icon: '🍃', stat: 'agi', amount: 16, duration: 60, cd: 4.0, desc: '60초 동안 민첩(AGI) +16 증가' },
  buff_agi_epic:      { id: 'buff_agi_epic',      category: 'buff', rarityId: 'epic',      name: '질풍 민첩 비약',   shortName: '민+28', icon: '💨', stat: 'agi', amount: 28, duration: 60, cd: 4.0, desc: '60초 동안 민첩(AGI) +28 증가' },
  buff_agi_legendary: { id: 'buff_agi_legendary', category: 'buff', rarityId: 'legendary', name: '신속의 비약',     shortName: '민+45', icon: '⚡', stat: 'agi', amount: 45, duration: 60, cd: 4.0, desc: '60초 동안 민첩(AGI) +45 증가' },

  // 재주 (DEX)
  buff_dex_common:    { id: 'buff_dex_common',    category: 'buff', rarityId: 'common',    name: '하급 재주 포션',   shortName: '재+8',  icon: '🎯', stat: 'dex', amount: 8,  duration: 60, cd: 4.0, desc: '60초 동안 재주(DEX) +8 증가 (공속 +8%)' },
  buff_dex_rare:      { id: 'buff_dex_rare',      category: 'buff', rarityId: 'rare',      name: '중급 재주 포션',   shortName: '재+16', icon: '🎯', stat: 'dex', amount: 16, duration: 60, cd: 4.0, desc: '60초 동안 재주(DEX) +16 증가' },
  buff_dex_epic:      { id: 'buff_dex_epic',      category: 'buff', rarityId: 'epic',      name: '명사수 재주 비약', shortName: '재+28', icon: '🏹', stat: 'dex', amount: 28, duration: 60, cd: 4.0, desc: '60초 동안 재주(DEX) +28 증가' },

  // 수완 (RES)
  buff_res_common:    { id: 'buff_res_common',    category: 'buff', rarityId: 'common',    name: '하급 수완 포션',   shortName: '수+8',  icon: '⏱️', stat: 'res', amount: 8,  duration: 60, cd: 4.0, desc: '60초 동안 수완(RES) +8 증가 (쿨감 +8%)' },
  buff_res_rare:      { id: 'buff_res_rare',      category: 'buff', rarityId: 'rare',      name: '중급 수완 포션',   shortName: '수+16', icon: '⏱️', stat: 'res', amount: 16, duration: 60, cd: 4.0, desc: '60초 동안 수완(RES) +16 증가' },
  buff_res_epic:      { id: 'buff_res_epic',      category: 'buff', rarityId: 'epic',      name: '현자의 수완 비약', shortName: '수+28', icon: '⌛', stat: 'res', amount: 28, duration: 60, cd: 4.0, desc: '60초 동안 수완(RES) +28 증가' },

  // 의지 (WIL)
  buff_wil_common:    { id: 'buff_wil_common',    category: 'buff', rarityId: 'common',    name: '하급 의지 포션',   shortName: '의+8',  icon: '🔮', stat: 'wil', amount: 8,  duration: 60, cd: 4.0, desc: '60초 동안 의지(WIL) +8 증가 (마공 +8%)' },
  buff_wil_rare:      { id: 'buff_wil_rare',      category: 'buff', rarityId: 'rare',      name: '중급 의지 포션',   shortName: '의+16', icon: '🔮', stat: 'wil', amount: 16, duration: 60, cd: 4.0, desc: '60초 동안 의지(WIL) +16 증가' },
  buff_wil_epic:      { id: 'buff_wil_epic',      category: 'buff', rarityId: 'epic',      name: '상급 의지 비약',   shortName: '의+28', icon: '✨', stat: 'wil', amount: 28, duration: 60, cd: 4.0, desc: '60초 동안 의지(WIL) +28 증가' },
  buff_wil_legendary: { id: 'buff_wil_legendary', category: 'buff', rarityId: 'legendary', name: '대현자의 의지 비약', shortName: '의+45', icon: '🌟', stat: 'wil', amount: 45, duration: 60, cd: 4.0, desc: '60초 동안 의지(WIL) +45 증가' },

  // === 선물상자 (2단계 인벤토리 소모품 탭에서 개봉 가능) ===
  box_supply: {
    id: 'box_supply', category: 'box', rarityId: 'common', name: '모험가 보급 상자', shortName: '보급상자', icon: '🎁',
    desc: '개봉 시 콜, 강화석, 각종 포션과 확률적으로 희귀 등급까지 장비를 획득합니다.'
  },
  box_hero: {
    id: 'box_hero', category: 'box', rarityId: 'epic', name: '영웅의 선물상자', shortName: '영웅상자', icon: '🎁',
    desc: '개봉 시 희귀~전설 등급 장비 1개 확정 + 상급 포션과 강화석을 획득합니다.'
  },
  box_legend: {
    id: 'box_legend', category: 'box', rarityId: 'legendary', name: '아인크라드 보물상자', shortName: '전설상자', icon: '👑',
    desc: '개봉 시 영웅~유일한 등급 장비 1개 확정 + 최상급 비약과 대량의 콜을 획득합니다.'
  },

  // === 부스터 포션 (인벤토리 [소모품] 탭에서 즉시 사용 가능!) ===
  pot_exp: {
    id: 'pot_exp', category: 'booster', boosterType: 'exp', battles: 3, rarityId: 'rare',
    name: '경험치 포션 (3판)', shortName: 'EXP포션', icon: '✨',
    desc: '인벤토리에서 즉시 사용 가능! 다음 던전·보스 클리어 3회 동안 획득 경험치(EXP)가 +30% 증가합니다.'
  },
  pot_luck: {
    id: 'pot_luck', category: 'booster', boosterType: 'luck', battles: 3, rarityId: 'epic',
    name: '행운 포션 (3판)', shortName: '행운포션', icon: '🍀',
    desc: '인벤토리에서 즉시 사용 가능! 다음 던전·보스 3회 동안 장비 및 전용 재료 드랍 확률이 1.5배 상승합니다.'
  }
};

export const STAT_KR_LABELS = {
  str: '힘', vit: '활력', agi: '민첩', dex: '재주', res: '수완', wil: '의지'
};

// --- 2. Starter Consumables & Quickslots ---
export function createStarterConsumables(jobId = 'warrior') {
  const mainBuff = jobId === 'mage' ? 'buff_wil_common' : jobId === 'ranger' || jobId === 'assassin' ? 'buff_agi_common' : 'buff_str_common';
  return {
    consumables: {
      hp_common: 6,
      mp_common: 6,
      [mainBuff]: 3,
      buff_vit_common: 2,
      box_supply: 2
    },
    quickSlots: ['hp_common', 'mp_common', mainBuff]
  };
}

export function ensureConsumablesSave(charObj) {
  if (!charObj) return;
  if (!charObj.consumables || typeof charObj.consumables !== 'object') {
    const starter = createStarterConsumables(charObj.jobId);
    charObj.consumables = starter.consumables;
    charObj.quickSlots = starter.quickSlots;
  }
  if (!Array.isArray(charObj.quickSlots) || charObj.quickSlots.length !== 3) {
    const starter = createStarterConsumables(charObj.jobId);
    charObj.quickSlots = starter.quickSlots;
  }
}

export function addConsumable(save, itemId, qty = 1) {
  if (!save || !CONSUMABLE_ITEMS[itemId] || qty <= 0) return;
  if (!save.consumables) save.consumables = {};
  save.consumables[itemId] = (save.consumables[itemId] || 0) + qty;
}

export function getConsumableCount(save, itemId) {
  if (!save || !save.consumables || !itemId) return 0;
  return save.consumables[itemId] || 0;
}

// --- 3. Skill MP Cost Formula ---
export function getSkillMpCost(skill) {
  if (!skill) return 0;
  if (typeof skill.mpCost === 'number') return skill.mpCost;
  // Base MP cost derived smoothly from cooldown & power (16 ~ 44 MP)
  const base = Math.round(10 + (skill.cd || 4) * 3.4);
  return Math.max(14, Math.min(48, base));
}

// --- 4. Active Buff Helpers ---
// activeBuffs: { [statKey]: { amount, remaining, name, icon } }
export function getActiveBuffStatBonuses(activeBuffs) {
  const bonuses = { str: 0, vit: 0, agi: 0, dex: 0, res: 0, wil: 0 };
  if (!activeBuffs) return bonuses;
  Object.entries(activeBuffs).forEach(([statKey, b]) => {
    if (b && b.remaining > 0 && bonuses[statKey] !== undefined) {
      bonuses[statKey] += b.amount || 0;
    }
  });
  return bonuses;
}

export function tickActiveBuffs(activeBuffs, dt) {
  let expiredAny = false;
  if (!activeBuffs) return false;
  Object.keys(activeBuffs).forEach((statKey) => {
    const b = activeBuffs[statKey];
    if (!b) return;
    b.remaining -= dt;
    if (b.remaining <= 0) {
      delete activeBuffs[statKey];
      expiredAny = true;
    }
  });
  return expiredAny;
}

// --- 5. Use Consumable (HP / MP / Buff) ---
export function useConsumableItem(save, player, itemId, { onStatChange, spawnText, showToast, persistSave }) {
  const def = CONSUMABLE_ITEMS[itemId];
  if (!def) return false;
  if (def.category === 'box') {
    showToast('🎁 선물상자는 인벤토리 [소모품] 탭에서 개봉할 수 있습니다!');
    return false;
  }
  if (def.category === 'booster') {
    const qtyB = getConsumableCount(save, itemId);
    if (qtyB <= 0) {
      showToast(`❌ [${def.name}] 보유 수량이 부족합니다.`);
      return false;
    }
    if (!save.boosters || typeof save.boosters !== 'object') {
      save.boosters = { expBattles: 0, luckBattles: 0 };
    }
    save.consumables[itemId] -= 1;
    if (def.boosterType === 'exp') {
      save.boosters.expBattles = (save.boosters.expBattles || 0) + (def.battles || 3);
      showToast(`✨ ${def.name} 사용! (EXP +30% · 남은 ${save.boosters.expBattles}판)`);
    } else if (def.boosterType === 'luck') {
      save.boosters.luckBattles = (save.boosters.luckBattles || 0) + (def.battles || 3);
      showToast(`🍀 ${def.name} 사용! (드랍률 1.5배 · 남은 ${save.boosters.luckBattles}판)`);
    }
    if (onStatChange) onStatChange();
    persistSave();
    return true;
  }
  const qty = getConsumableCount(save, itemId);
  if (qty <= 0) {
    showToast(`❌ [${def.name}] 보유 수량이 부족합니다.`);
    return false;
  }
  if (player.downed) {
    showToast('💀 전투 불능 상태에서는 포션을 사용할 수 없습니다.');
    return false;
  }

  if (def.category === 'hp') {
    if (player.hp >= player.maxHp) {
      showToast('💚 이미 체력이 가득 차 있습니다.');
      return false;
    }
    const before = player.hp;
    player.hp = Math.min(player.maxHp, player.hp + def.healHp);
    const healed = player.hp - before;
    save.consumables[itemId] -= 1;
    player.potionCd = def.cd || 3.0;
    spawnText(`+${healed} HP`, player.x, player.z, '#4ade80');
    showToast(`🧪 ${def.name} 사용! (HP +${healed})`);
    persistSave();
    return true;
  }

  if (def.category === 'mp') {
    if (player.mp >= player.maxMp) {
      showToast('💧 이미 마나(MP)가 가득 차 있습니다.');
      return false;
    }
    const before = player.mp;
    player.mp = Math.min(player.maxMp, player.mp + def.healMp);
    const recovered = Math.round(player.mp - before);
    save.consumables[itemId] -= 1;
    player.potionCd = def.cd || 3.0;
    spawnText(`+${recovered} MP`, player.x, player.z, '#38bdf8');
    showToast(`💧 ${def.name} 사용! (MP +${recovered})`);
    persistSave();
    return true;
  }

  if (def.category === 'buff') {
    if (!player.activeBuffs) player.activeBuffs = {};
    player.activeBuffs[def.stat] = {
      amount: def.amount,
      remaining: def.duration,
      name: def.name,
      icon: def.icon
    };
    save.consumables[itemId] -= 1;
    player.potionCd = def.cd || 3.0;
    if (onStatChange) onStatChange();
    const sName = STAT_KR_LABELS[def.stat] || def.stat;
    spawnText(`${sName} +${def.amount}!`, player.x, player.z, '#c084fc');
    showToast(`✨ ${def.name} 발동! (${def.duration}초간 ${sName} +${def.amount})`);
    persistSave();
    return true;
  }

  return false;
}

// --- 6. Monster / Boss Consumable Drop Rollers ---
export function rollConsumableDrop(floorNum, sourceType = 'mob') {
  const tier = floorNum >= 5 ? 'legendary' : floorNum >= 4 ? 'epic' : floorNum >= 2 ? 'rare' : 'common';
  const buffStats = ['str', 'vit', 'agi', 'dex', 'res', 'wil'];
  const pickBuffId = (t) => {
    const st = buffStats[Math.floor(Math.random() * buffStats.length)];
    const candidate = `buff_${st}_${t}`;
    if (CONSUMABLE_ITEMS[candidate]) return candidate;
    return `buff_${st}_epic`;
  };

  if (sourceType === 'mob') {
    // 14% chance for a potion drop on mob kill
    if (Math.random() >= 0.14) return null;
    const r = Math.random();
    if (r < 0.48) return { itemId: `hp_${tier === 'legendary' ? 'epic' : tier}`, qty: 1 };
    if (r < 0.88) return { itemId: `mp_${tier === 'legendary' ? 'epic' : tier}`, qty: 1 };
    return { itemId: pickBuffId(floorNum >= 3 ? 'rare' : 'common'), qty: 1 };
  }

  if (sourceType === 'midboss') {
    const out = [
      { itemId: `hp_${tier}`, qty: 1 },
      { itemId: `mp_${tier}`, qty: 1 }
    ];
    if (Math.random() < 0.45) out.push({ itemId: pickBuffId(tier === 'legendary' ? 'epic' : tier), qty: 1 });
    if (Math.random() < 0.35) out.push({ itemId: floorNum >= 4 ? 'box_hero' : 'box_supply', qty: 1 });
    return out;
  }

  // Floor Boss
  const out = [
    { itemId: `hp_${tier}`, qty: 2 },
    { itemId: `mp_${tier}`, qty: 2 },
    { itemId: pickBuffId(tier), qty: 1 }
  ];
  if (Math.random() < 0.55) {
    out.push({ itemId: floorNum >= 5 ? 'box_legend' : floorNum >= 3 ? 'box_hero' : 'box_supply', qty: 1 });
  }
  return out;
}

// --- 7. Gift Box Opener (Used in Step 2 Inventory Consumables Tab) ---
export function openGiftBoxItem(boxId, save, generateLootFn) {
  const def = CONSUMABLE_ITEMS[boxId];
  if (!def || def.category !== 'box') return null;
  if (getConsumableCount(save, boxId) <= 0) return null;

  save.consumables[boxId] -= 1;
  const floorNum = Math.max(1, save.unlockedFloor || 1);
  const rewards = { col: 0, stone: 0, consumables: [], gear: [] };

  if (boxId === 'box_supply') {
    rewards.col = 180 + floorNum * 60;
    rewards.stone = 2 + Math.floor(floorNum / 2);
    rewards.consumables.push({ itemId: floorNum >= 3 ? 'hp_rare' : 'hp_common', qty: 2 });
    rewards.consumables.push({ itemId: floorNum >= 3 ? 'mp_rare' : 'mp_common', qty: 2 });
    if (Math.random() < 0.5 && generateLootFn) {
      rewards.gear.push(generateLootFn({ floorNum, jobId: save.jobId, forcedRarity: Math.random() < 0.35 ? 'rare' : 'common' }));
    }
  } else if (boxId === 'box_hero') {
    rewards.col = 420 + floorNum * 100;
    rewards.stone = 4;
    rewards.consumables.push({ itemId: 'hp_epic', qty: 2 }, { itemId: 'mp_epic', qty: 2 });
    if (generateLootFn) {
      const r = Math.random();
      const rar = r < 0.15 ? 'legendary' : r < 0.55 ? 'epic' : 'rare';
      rewards.gear.push(generateLootFn({ floorNum, jobId: save.jobId, forcedRarity: rar }));
    }
  } else if (boxId === 'box_legend') {
    rewards.col = 850 + floorNum * 150;
    rewards.stone = 8;
    rewards.consumables.push({ itemId: 'hp_legendary', qty: 2 }, { itemId: 'mp_legendary', qty: 2 });
    if (generateLootFn) {
      const r = Math.random();
      const rar = r < 0.12 ? 'unique' : r < 0.55 ? 'legendary' : 'epic';
      rewards.gear.push(generateLootFn({ floorNum, jobId: save.jobId, forcedRarity: rar }));
    }
  }

  save.col += rewards.col;
  save.stone += rewards.stone;
  rewards.consumables.forEach((c) => addConsumable(save, c.itemId, c.qty));
  rewards.gear.forEach((g) => save.bag.unshift(g));
  return rewards;
}
