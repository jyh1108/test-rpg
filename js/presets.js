import { JOB_CLASSES, EQUIP_SLOTS } from './data.js';
import { PET_CATALOG } from './pets.js';
import { getElementDef } from './elements.js';

export const PRESET_COUNT = 3;

// --- 1. Item Lock & Tradeable Foundation (Ready for future Auction House) ---
export function ensureItemTradeAndLock(item, isStarter = false) {
  if (!item) return;
  if (typeof item.locked !== 'boolean') item.locked = false;
  if (typeof item.tradeable !== 'boolean') {
    item.tradeable = !isStarter;
  }
}

export function toggleItemLock(item) {
  if (!item) return false;
  item.locked = !item.locked;
  return item.locked;
}

// --- 2. Unified Combat Power (CP) Formula ---
// Combines Primary/Secondary ATK, HP, DEF, MP, DPS multipliers (ASPD/Crit/CDR/MSPD),
// Active Elemental Power + Resonance, and Equipped Skill Levels.
export function calcCombatPower(stats, save) {
  if (!stats) return 0;
  const mainAtk = Math.max(stats.patk || 0, stats.matk || 0);
  const subAtk = Math.min(stats.patk || 0, stats.matk || 0);

  const offenseRaw = mainAtk * 8.5 + subAtk * 2.0;
  const dpsMult =
    1 +
    (stats.atkSpeedPct || 0) * 0.65 +
    (stats.crit || 0) * 0.85 +
    (stats.cdr || 0) * 0.45 +
    (stats.moveSpeedPct || 0) * 0.15;

  const offenseScore = offenseRaw * dpsMult;
  const defenseScore = (stats.maxHp || 0) * 0.65 + (stats.def || 0) * 14 + (stats.maxMp || 0) * 0.8;

  const activeElem = stats.weaponElement || 'none';
  const elemPower = (stats.elementPowers && stats.elementPowers[activeElem]) || 0;
  const elemScore = elemPower * 9 + (stats.resonanceElem ? 160 : 0);

  const sk1Lv = stats.sk1?.level || 1;
  const sk2Lv = stats.sk2?.level || 1;
  const skillScore = Math.max(0, sk1Lv + sk2Lv - 2) * 50;

  const levelScore = ((save && save.level) || 1) * 20;

  return Math.max(100, Math.round(offenseScore + defenseScore + elemScore + skillScore + levelScore));
}

// --- 3. 3-Slot Equipment + Pet + Skill Preset Manager ---
export function ensurePresetsSave(charObj) {
  if (!charObj) return;
  if (!Array.isArray(charObj.presets) || charObj.presets.length !== PRESET_COUNT) {
    const existing = Array.isArray(charObj.presets) ? charObj.presets : [];
    charObj.presets = Array.from({ length: PRESET_COUNT }, (_, i) => existing[i] || null);
  }
  if (typeof charObj.activePresetIdx !== 'number' || charObj.activePresetIdx < 0 || charObj.activePresetIdx >= PRESET_COUNT) {
    charObj.activePresetIdx = 0;
  }
}

export function saveCurrentToPreset(save, idx, stats) {
  ensurePresetsSave(save);
  if (idx < 0 || idx >= PRESET_COUNT) return null;

  const slotUids = {};
  EQUIP_SLOTS.forEach((s) => {
    slotUids[s.id] = save.equipped?.[s.id]?.uid || null;
  });

  const wep = save.equipped?.weapon || null;
  const wepElem = wep?.element || 'none';
  const petObj = save.equippedPetId ? PET_CATALOG[save.equippedPetId] : null;

  // Deep copy weaponSkillLoadout
  const skillCopy = {};
  Object.entries(save.weaponSkillLoadout || {}).forEach(([k, arr]) => {
    if (Array.isArray(arr)) skillCopy[k] = [...arr];
  });

  const preset = {
    name: `프리셋 ${idx + 1}`,
    slotUids,
    petId: save.equippedPetId || null,
    weaponSkillLoadout: skillCopy,
    wepElem,
    petIcon: petObj ? petObj.icon : '',
    cp: stats?.combatPower || 0,
    savedAt: Date.now()
  };

  save.presets[idx] = preset;
  save.activePresetIdx = idx;
  return preset;
}

export function applyPresetToSave(save, idx, charLevel = 1) {
  ensurePresetsSave(save);
  const preset = save.presets[idx];
  if (!preset) return { ok: false, reason: 'empty' };

  const job = JOB_CLASSES[save.jobId] || JOB_CLASSES.warrior;
  let equippedCount = 0;
  let missingCount = 0;
  let levelBlocked = 0;

  const findAndRemoveItem = (uid) => {
    if (!uid) return null;
    // Check currently equipped slots
    for (const s of EQUIP_SLOTS) {
      if (save.equipped[s.id] && save.equipped[s.id].uid === uid) {
        return { item: save.equipped[s.id], from: 'equipped', slotId: s.id };
      }
    }
    // Check bag
    const bagIdx = save.bag.findIndex((it) => it && it.uid === uid);
    if (bagIdx !== -1) {
      const [item] = save.bag.splice(bagIdx, 1);
      return { item, from: 'bag' };
    }
    // Check storage
    const storIdx = (save.storage || []).findIndex((it) => it && it.uid === uid);
    if (storIdx !== -1) {
      const [item] = save.storage.splice(storIdx, 1);
      return { item, from: 'storage' };
    }
    return null;
  };

  EQUIP_SLOTS.forEach((s) => {
    const targetUid = preset.slotUids?.[s.id] || null;
    const curItem = save.equipped[s.id] || null;

    // Already equipped in this exact slot
    if (targetUid && curItem && curItem.uid === targetUid) {
      equippedCount++;
      return;
    }

    // Target slot is empty in preset (unequip non-weapon)
    if (!targetUid) {
      if (curItem && s.id !== 'weapon') {
        save.bag.unshift(curItem);
        save.equipped[s.id] = null;
      }
      return;
    }

    const found = findAndRemoveItem(targetUid);
    if (!found) {
      missingCount++;
      return;
    }

    const item = found.item;
    const reqLv = item.itemLevel || 1;
    const validJobWep = item.slot !== 'weapon' || job.allowedWeapons.includes(item.weaponTypeId);
    if (reqLv > charLevel || !validJobWep) {
      levelBlocked++;
      if (found.from === 'bag') save.bag.unshift(item);
      else if (found.from === 'storage') save.storage.unshift(item);
      return;
    }

    if (curItem) {
      save.bag.unshift(curItem);
    }
    if (found.from === 'equipped' && found.slotId && found.slotId !== s.id) {
      save.equipped[found.slotId] = null;
    }
    save.equipped[s.id] = item;
    equippedCount++;
  });

  // Restore pet if still owned
  if (preset.petId && save.pets && save.pets[preset.petId] && PET_CATALOG[preset.petId]) {
    save.equippedPetId = preset.petId;
  } else if (!preset.petId) {
    save.equippedPetId = null;
  }

  // Restore weapon skill loadout snapshot
  if (preset.weaponSkillLoadout && typeof preset.weaponSkillLoadout === 'object') {
    if (!save.weaponSkillLoadout) save.weaponSkillLoadout = {};
    Object.entries(preset.weaponSkillLoadout).forEach(([k, arr]) => {
      if (Array.isArray(arr) && arr.length === 2) {
        save.weaponSkillLoadout[k] = [...arr];
      }
    });
  }

  save.activePresetIdx = idx;
  return {
    ok: true,
    equippedCount,
    missingCount,
    levelBlocked,
    elemDef: getElementDef(save.equipped?.weapon?.element || 'none')
  };
}
