import * as THREE from 'three';
import {
  JOB_CLASSES,
  STAT_POINTS_PER_LEVEL,
  SKILL_POINTS_PER_LEVEL,
  getExpRequired,
  getScaledSkill,
  checkSkillUnlock,
  RARITIES,
  RARITY_ORDER,
  MOB_DROP_CHANCE,
  MOB_DROP_RATES,
  MIDBOSS_DROP_CHANCE,
  MIDBOSS_DROP_RATES,
  DROP_RATES_BY_TIER,
  getDropRateTierForFloor,
  EQUIP_SLOTS,
  SLOT_BASE_STATS,
  SLOT_ITEM_SUFFIX,
  SKILLS,
  WEAPON_TYPES,
  GEAR_SETS,
  DUNGEONS,
  FLOORS,
  PATCH_NOTES
} from './data.js';
import {
  installWeaponSystem,
  ACTIVE_WEAPON_ORDER,
  REGULAR_WEAPON_IDS,
  ensureWeaponSystemSave,
  getDroppableWeaponPool,
  getAllVisibleSkillIds,
  checkWeaponSkillUnlock,
  scaleWeaponSkill,
  getWeaponLoadoutIds,
  createWeaponHeroMesh,
  getWeaponIconTier,
  getWeaponIconPath,
  getItemIconPath,
  getWeaponTierName
} from './weaponSystem.js';
import {
  initWeaponIconRenderer,
  preloadWeaponIconImages,
  refreshWeaponIcons,
  getInvAvatarCanvas,
  consumeInvAvatarDragDelta,
  setInvAvatarWeaponLabel,
  getHpPotionIconPath
} from './weaponIcons.js';
installWeaponSystem();
// v21.46: Sanitize any pet magic/wil bonuses into physical stats & keep ALL UI modals 100% magic/wil/staff/axe-free!
if (typeof PET_CATALOG === 'object' && PET_CATALOG) {
  Object.values(PET_CATALOG).forEach((pet) => {
    if (!pet) return;
    if (pet.stats && pet.stats.wil) {
      pet.stats.str = (pet.stats.str || 0) + pet.stats.wil;
      delete pet.stats.wil;
    }
    if (pet.matkPct) {
      if (!pet.patkPct) pet.patkPct = pet.matkPct;
      delete pet.matkPct;
    }
    if (typeof pet.desc === 'string') {
      pet.desc = pet.desc.replace(/마법공격력/g, '공격력').replace(/마공/g, '공격력').replace(/의지/g, '힘');
    }
  });
}
import { createHeroMesh, createMobMesh, createBossMesh, createTotemMesh } from './models.js';
import {
  preloadGlbAssets,
  ensureGlbKeysLoaded,
  isGlbReady,
  isGlbEnabled,
  setGlbEnabled,
  setGlbShadowMode,
  createAnimatedGlbModel,
  createCombatVfxManager
} from './glbModels.js';
import {
  hasModelPortraitSpec,
  getFloorBossPortraitKey,
  getDungeonMobPortraitKey,
  bakePortraitsForGlbKey,
  resolvePortraitSrc,
  refreshAllPortraitElements
} from './portraitBaker.js';
import { createFloor1Arena } from './floor1.js';
import { createFloor2Arena } from './floor2.js';
import { createFloor3Arena } from './floor3.js';
import { createFloor4Arena } from './floor4.js';
import { createFloor5Arena } from './floor5.js';
import { createFloor6Arena } from './floor6.js';
import { createFloor7Arena } from './floor7.js';
import { createFloor8Arena } from './floor8.js';
import { createFloor9Arena } from './floor9.js';
import { createFloor10Arena } from './floor10.js';
import { createDuelArena } from './duelArena.js';
import { initInventoryUI, openInventoryModal } from './inventory.js';
import { initSkillsUI, openSkillsModal } from './skills.js';
import { initForgeUI, openForgeModal } from './forge.js';
import { initQuestsUI, openQuestModal, ensureQuestsSave, updateQuestHudWidgets } from './quests.js';
import { initShopUI, openShopModal, ensureShopSave, syncDailyShop, updateShopHudWidget } from './shop.js';
import { ensurePetsSave, getEquippedPetBonuses, PET_CATALOG } from './pets.js';
import {
  ELEMENTS,
  getElementDef,
  renderElementBadge,
  getFloorBossElement,
  getDungeonMobElement,
  rollWeaponElement,
  ensureWeaponElement,
  calcPlayerElementPowers,
  calcElementalCombatResult,
  calcIncomingElementMult,
  getBossWeaknessHint
} from './elements.js';
import {
  calcCombatPower,
  ensurePresetsSave,
  ensureItemTradeAndLock
} from './presets.js';
import {
  initFirebaseCloud,
  getCloudStatus,
  saveCloudAccountNow,
  scheduleCloudAccountSave,
  fetchCpLeaderboard
} from './cloud.js';
import {
  initGuildUI,
  openGuildModal,
  ensureGuildSave,
  getGuildPassiveBonuses,
  recordGuildActivity,
  updateGuildHudWidget,
  syncMyGuildSnapshot
} from './guild.js';
import { createTownWorld } from './town.js';
import {
  initPartyBoardUI,
  openPartyBoardModal,
  ensurePartySave,
  syncMyOnlineParty,
  detachOnlinePartyOnLogout,
  getActiveOnlineParty,
  getPartyRoleInfo,
  isOnlineMultiParty,
  isOnlineHost,
  isOnlineClient,
  getMyPartySpawnSlot,
  getNetSyncStatus,
  launchPartyFromTowerGate,
  leaveOnlinePartyQuick,
  hasPartyBoardAlert,
  broadcastOnlineAction,
  syncOnlinePartyFrame,
  broadcastOnlineWorld,
  sendOnlineHitEvent,
  broadcastOnlineTelegraph,
  broadcastOnlineOutcome,
  onReturnTownPartyReset
} from './party.js';
import {
  initDuelUI,
  ensureDuelSave,
  openDuelModal,
  escrowMyDuelWager,
  settleDuelWagerOutcome,
  formatWagerShort,
  resetDuelNetCombatCounters,
  recordMyDuelAction,
  queueMyDuelHitToOpponent,
  syncDuelFramePacket,
  leaveOnlineDuelRoom,
  cleanupFinishedOnlineDuelRoom
} from './duel.js';
import {
  CONSUMABLE_ITEMS,
  STAT_KR_LABELS,
  createStarterConsumables,
  ensureConsumablesSave,
  addConsumable,
  getConsumableCount,
  getSkillMpCost,
  getActiveBuffStatBonuses,
  tickActiveBuffs,
  useConsumableItem,
  rollConsumableDrop
} from './consumables.js';
import {
  CRAFT_MATERIALS,
  ensureMaterialsSave,
  addMaterial,
  rollMaterialDrop
} from './materials.js';

function uid(prefix = 'it') {
  return prefix + '_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 7);
}

function formatStatBadges(obj) {
  if (!obj) return '';
  const labels = { str: '힘', vit: '활력', agi: '민첩', dex: '재주', res: '수완' };
  return Object.entries(obj).filter(([, v]) => v > 0).map(([k, v]) => `${labels[k]}+${v}`).join(' · ');
}

function rollRarityFromRates(rates) {
  const r = Math.random() * 100;
  let acc = 0;
  for (const key of RARITY_ORDER) {
    acc += rates[key] || 0;
    if (r < acc) return key;
  }
  return 'common';
}

function rollRarity(floorNum) {
  const tierKey = getDropRateTierForFloor(Math.min(5, Math.max(1, Number(floorNum) || 1)));
  const entry = DROP_RATES_BY_TIER[tierKey] || Object.values(DROP_RATES_BY_TIER)[0];
  return rollRarityFromRates(entry.rates);
}

// === v21.68 FLOOR 1~7 BOSS-THEMED CRAFT MATERIALS, ELEMENTS & SAFE DROP WRAPPERS ===
if (CRAFT_MATERIALS && typeof CRAFT_MATERIALS === 'object') {
  const f5Base = CRAFT_MATERIALS.mat_f5 || {};
  const floorMatPatchMap = {
    mat_f1: {
      floor: 1,
      name: '폭군 보어의 상아',
      shortName: '보어 상아',
      icon: '🐗',
      desc: '1층 성난 들멧돼지와 자이언트 보어에게서 얻는 날카로운 야수의 상아'
    },
    mat_f2: {
      floor: 2,
      name: '암살자의 그림자 독침',
      shortName: '그림자 독침',
      icon: '🗡️',
      desc: '2층 고블린 약탈단과 그림자 고블린 암살자의 독이 서린 단검 파편'
    },
    mat_f3: {
      floor: 3,
      name: '마그마 비전 보주',
      shortName: '비전 보주',
      icon: '🔮',
      desc: '3층 마그마 고블린과 고블린 대마법사의 지팡이에서 추출한 용암 마력 보주'
    },
    mat_f4: {
      floor: 4,
      name: '오크 군주의 강철 파편',
      shortName: '강철 파편',
      icon: '🪓',
      desc: '4층 오크 전사단과 철퇴 오크 군주의 무쇠 철퇴에서 떨어져 나온 강철 조각'
    },
    mat_f5: {
      floor: 5,
      name: '잿빛 트롤의 심장석',
      shortName: '트롤 심장',
      icon: '🪨',
      desc: '5층 구울 군락과 잿빛 거인 트롤의 가슴에 박혀 있던 단단한 잿빛 암석 핵'
    }
  };
  Object.entries(floorMatPatchMap).forEach(([matId, patch]) => {
    if (CRAFT_MATERIALS[matId]) {
      Object.assign(CRAFT_MATERIALS[matId], patch);
    } else {
      CRAFT_MATERIALS[matId] = { id: matId, rarityId: 'rare', ...patch };
    }
  });
  CRAFT_MATERIALS.mat_f6 = {
    ...f5Base,
    id: 'mat_f6',
    floor: 6,
    name: '세계수의 수액 핵',
    shortName: '세계수 핵',
    icon: '🌿',
    rarityId: 'legendary',
    minLv: 19,
    maxLv: 25,
    ...(typeof f5Base.colCost === 'number' ? { colCost: Math.round(f5Base.colCost * 1.35) } : {}),
    ...(typeof f5Base.costCol === 'number' ? { costCol: Math.round(f5Base.costCol * 1.35) } : {}),
    desc: '6층 고대 나무 골렘과 고대 뿌리 거신에게서 얻는 고대 숲의 결정핵'
  };
  CRAFT_MATERIALS.mat_f7 = {
    ...f5Base,
    id: 'mat_f7',
    floor: 7,
    name: '심연 유골의 골수 핵',
    shortName: '유골 핵',
    icon: '💀',
    rarityId: 'legendary',
    minLv: 24,
    maxLv: 30,
    ...(typeof f5Base.colCost === 'number' ? { colCost: Math.round(f5Base.colCost * 1.75) } : {}),
    ...(typeof f5Base.costCol === 'number' ? { costCol: Math.round(f5Base.costCol * 1.75) } : {}),
    desc: '7층 마그마 골렘과 백골 심연 거신에게서 얻는 불타는 유골 결정핵'
  };
  CRAFT_MATERIALS.mat_f8 = {
    ...f5Base,
    id: 'mat_f8',
    floor: 8,
    name: '만개한 고목의 꽃핵',
    shortName: '고목 꽃핵',
    icon: '🌸',
    rarityId: 'legendary',
    minLv: 29,
    maxLv: 35,
    ...(typeof f5Base.colCost === 'number' ? { colCost: Math.round(f5Base.colCost * 2.15) } : {}),
    ...(typeof f5Base.costCol === 'number' ? { costCol: Math.round(f5Base.costCol * 2.15) } : {}),
    desc: '8층 늪이끼 골렘과 만개의 수호자 꽃 나무골렘에게서 얻는 생명의 꽃 결정핵'
  };
  CRAFT_MATERIALS.mat_f9 = {
    ...f5Base,
    id: 'mat_f9',
    floor: 9,
    name: '저주받은 유령선의 나침반',
    shortName: '유령 나침반',
    icon: '⚓',
    rarityId: 'legendary',
    minLv: 34,
    maxLv: 40,
    ...(typeof f5Base.colCost === 'number' ? { colCost: Math.round(f5Base.colCost * 2.55) } : {}),
    ...(typeof f5Base.costCol === 'number' ? { costCol: Math.round(f5Base.costCol * 2.55) } : {}),
    desc: '9층 심해 문어 교단과 저주받은 유령 선장에게서 얻는 유령 해적단의 항해 나침반'
  };
  CRAFT_MATERIALS.mat_f10 = {
    ...f5Base,
    id: 'mat_f10',
    floor: 10,
    name: '불멸 군주의 해골 왕관',
    shortName: '해골 왕관',
    icon: '☠️',
    rarityId: 'legendary',
    minLv: 39,
    maxLv: 45,
    ...(typeof f5Base.colCost === 'number' ? { colCost: Math.round(f5Base.colCost * 3.0) } : {}),
    ...(typeof f5Base.costCol === 'number' ? { costCol: Math.round(f5Base.costCol * 3.0) } : {}),
    desc: '10층 고대 지하 납골당의 스켈레톤 군단과 불멸의 스켈레톤 군주에게서 얻는 암흑 해골 왕관'
  };
}
function ensureExtendedMaterials(c) {
  if (!c) return;
  if (!c.materials || typeof c.materials !== 'object') c.materials = {};
  for (let fl = 1; fl <= 10; fl++) {
    const k = `mat_f${fl}`;
    if (typeof c.materials[k] !== 'number' || Number.isNaN(c.materials[k])) c.materials[k] = 0;
  }
}
function rollSafeMaterialDrop(floorNum, source = 'midboss') {
  if (floorNum >= 6) {
    const fl = Math.min(10, Math.max(6, Number(floorNum) || 6));
    const qty = source === 'boss' ? (2 + Math.floor(Math.random() * 2)) : (1 + (Math.random() < 0.45 ? 1 : 0));
    return { matId: `mat_f${fl}`, qty };
  }
  return rollMaterialDrop(floorNum, source);
}
function rollSafeConsumableDrop(floorNum, source = 'mob') {
  return rollConsumableDrop(Math.min(5, Math.max(1, Number(floorNum) || 1)), source);
}
function getSafeFloorBossElement(floorNum) {
  if (floorNum === 6) {
    if (ELEMENTS?.wind) return 'wind';
    if (ELEMENTS?.earth) return 'earth';
    if (ELEMENTS?.poison) return 'poison';
    return 'none';
  }
  if (floorNum === 7) {
    if (ELEMENTS?.fire) return 'fire';
    if (ELEMENTS?.earth) return 'earth';
    return 'none';
  }
  if (floorNum === 8) {
    if (ELEMENTS?.poison) return 'poison';
    if (ELEMENTS?.wind) return 'wind';
    return 'none';
  }
  if (floorNum === 9) {
    if (ELEMENTS?.water) return 'water';
    if (ELEMENTS?.ice) return 'ice';
    return 'none';
  }
  if (floorNum === 10) {
    if (ELEMENTS?.dark) return 'dark';
    if (ELEMENTS?.poison) return 'poison';
    return 'none';
  }
  return getFloorBossElement(floorNum);
}
function getSafeDungeonMobElement(floorNum, isMidBoss = false) {
  if (floorNum === 6) {
    if (ELEMENTS?.wind) return 'wind';
    if (ELEMENTS?.earth) return 'earth';
    if (ELEMENTS?.poison) return 'poison';
    return 'none';
  }
  if (floorNum === 7) {
    if (ELEMENTS?.fire) return 'fire';
    return 'none';
  }
  if (floorNum === 8) {
    if (ELEMENTS?.poison) return 'poison';
    if (ELEMENTS?.earth) return 'earth';
    return 'none';
  }
  if (floorNum === 9) {
    if (ELEMENTS?.water) return 'water';
    if (ELEMENTS?.ice) return 'ice';
    return 'none';
  }
  if (floorNum === 10) {
    if (ELEMENTS?.dark) return 'dark';
    if (ELEMENTS?.poison) return 'poison';
    return 'none';
  }
  return getDungeonMobElement(floorNum, isMidBoss);
}

const ITEM_BALANCE_VER = 213;
const ITEM_SUBSTAT_VER = 2156;
const STAT_PTS_PER_LV = 2;
const MP_SYSTEM_ENABLED = false;
if (!MP_SYSTEM_ENABLED && typeof document !== 'undefined' && document.body) {
  document.body.classList.add('no-mp-mode');
}
function isMpConsumableId(id) {
  return typeof id === 'string' && id.startsWith('mp_');
}
function isTempBuffConsumableId(id) {
  if (typeof id !== 'string') return false;
  if (id.startsWith('buff_')) return true;
  const def = CONSUMABLE_ITEMS?.[id];
  if (!def) return false;
  return def.type === 'buff' || def.category === 'buff' || Boolean(def.buffStat || def.statKey || (def.duration && def.stat));
}
function isRemovedConsumableId(id) {
  return (!MP_SYSTEM_ENABLED && isMpConsumableId(id)) || isTempBuffConsumableId(id);
}
// v21.50.1: Keep CONSUMABLE_ITEMS keys intact so shop.js / consumables.js NEVER crash with undefined lookup!
// Track removed MP/buff potion IDs & names so they are filtered from drops, quickslots, inventory, and hidden cleanly in Shop UI.
const REMOVED_CONSUMABLE_IDS = new Set();
const REMOVED_CONSUMABLE_NAMES = new Set();
if (CONSUMABLE_ITEMS && typeof CONSUMABLE_ITEMS === 'object') {
  Object.entries(CONSUMABLE_ITEMS).forEach(([cid, def]) => {
    if (isRemovedConsumableId(cid)) {
      REMOVED_CONSUMABLE_IDS.add(cid);
      if (def?.name) REMOVED_CONSUMABLE_NAMES.add(def.name);
      if (def?.shortName) REMOVED_CONSUMABLE_NAMES.add(def.shortName);
    }
  });
}
function purgeRemovedConsumablesFromSave(charObj) {
  if (!charObj) return;
  if (charObj.consumables && typeof charObj.consumables === 'object') {
    Object.keys(charObj.consumables).forEach((cid) => {
      if (isRemovedConsumableId(cid)) delete charObj.consumables[cid];
    });
  }
}

// === v21.64 FLOOR-SPECIFIC DUNGEON GIFT BOXES (1~2 Floor Equipment) & BOSS FIRST-CLEAR ONLY ===
const BASE_GIFT_BOX_ENTRY = Object.entries(CONSUMABLE_ITEMS || {}).find(
  ([cid, d]) => d && !isRemovedConsumableId(cid) && (d.type === 'box' || d.category === 'box' || /선물|상자/.test(d.name || d.shortName || '') || cid.includes('box') || cid.includes('gift'))
);
const BASE_GIFT_BOX_ID = BASE_GIFT_BOX_ENTRY ? BASE_GIFT_BOX_ENTRY[0] : null;
const BASE_GIFT_BOX_PROTO = BASE_GIFT_BOX_ENTRY ? BASE_GIFT_BOX_ENTRY[1] : { type: 'box', category: 'box', icon: '🎁', rarityId: 'epic' };

function isGiftBoxConsumableId(id) {
  if (!id || typeof id !== 'string') return false;
  if (id.startsWith('gift_box_f')) return true;
  if (BASE_GIFT_BOX_ID && id === BASE_GIFT_BOX_ID) return true;
  const def = CONSUMABLE_ITEMS?.[id];
  if (!def) return false;
  return def.type === 'box' || def.category === 'box' || /선물|상자/.test(def.name || def.shortName || '') || id.includes('box') || id.includes('gift');
}

function getFloorDungeonGiftBoxId(floorNum) {
  const fl = Math.max(1, Math.min(10, Number(floorNum) || 1));
  return `gift_box_f${fl}`;
}

if (CONSUMABLE_ITEMS && typeof CONSUMABLE_ITEMS === 'object') {
  const floorBoxRarities = { 1: 'rare', 2: 'rare', 3: 'epic', 4: 'epic', 5: 'legendary', 6: 'legendary', 7: 'legendary', 8: 'legendary', 9: 'legendary', 10: 'legendary' };
  for (let fl = 1; fl <= 10; fl++) {
    const id = `gift_box_f${fl}`;
    const def = {
      ...BASE_GIFT_BOX_PROTO,
      id,
      name: `${fl}층 장비 선물상자`,
      shortName: `${fl}층상자`,
      icon: '🎁',
      rarityId: floorBoxRarities[fl] || 'epic',
      floorNum: fl,
      isFloorGearBox: true,
      desc: `개봉 시 ${fl}층 구간 장비 1~2개를 무작위로 획득합니다.`
    };
    delete def.price;
    delete def.buyPrice;
    delete def.shopPrice;
    delete def.colPrice;
    delete def.rubyPrice;
    CONSUMABLE_ITEMS[id] = def;
  }
}

function rollFloorGearBoxRewards(charObj, fl, openCount = 1) {
  const opened = [];
  let storageCnt = 0;
  const safeCnt = Math.max(1, Number(openCount) || 1);
  for (let c = 0; c < safeCnt; c++) {
    const dropCount = Math.random() < 0.5 ? 1 : 2;
    for (let i = 0; i < dropCount; i++) {
      const it = generateLootItem({ floorNum: fl, jobId: charObj.jobId });
      opened.push(it);
      if (addGearToBagOrStorage(charObj, it) === 'storage') storageCnt++;
    }
  }
  return { opened, storageCnt };
}

function showFloorGearBoxResultPopup(def, openCount, opened, storageCnt) {
  document.getElementById('sao-floor-box-result')?.remove();
  const invModal = document.getElementById('modal-inventory') || document.body;
  const overlay = document.createElement('div');
  overlay.id = 'sao-floor-box-result';
  overlay.className = 'inv-confirm-overlay';
  const rowsHtml = opened.map((it) => {
    const rar = RARITIES[it.rarityId] || RARITIES.common;
    const imgPath = getItemIconPath(it);
    const icoHtml = imgPath
      ? `<img src="${imgPath}" alt="" style="width:32px;height:32px;object-fit:contain;flex-shrink:0;border-radius:6px;background:rgba(15,23,42,0.75);padding:2px;" />`
      : `<span style="font-size:20px">⚔️</span>`;
    return `<div style="display:flex;align-items:center;gap:8px;padding:6px 8px;border-radius:8px;background:rgba(15,23,42,0.72);border:1px solid ${rar.color || '#64748b'};margin-bottom:5px;text-align:left">
      ${icoHtml}
      <div style="min-width:0;flex:1">
        <div style="font-size:12px;font-weight:800;color:${rar.color || '#f8fafc'}">[${rar.name}] ${it.name}</div>
        <div style="font-size:10.5px;color:#cbd5e1">Lv.${it.itemLevel || 1} · ${it.slot === 'weapon' ? `공격력 ${it.patk}` : `HP +${it.hp} / 방어 +${it.def}`}</div>
      </div>
    </div>`;
  }).join('');
  const storageNote = storageCnt > 0 ? `<div style="font-size:11px;color:#fbbf24;margin-top:4px">📦 가방 가득 참 → ${storageCnt}개 창고 보관</div>` : '';
  overlay.innerHTML = `
    <div class="inv-confirm-card" style="max-width:340px;width:90%">
      <div class="inv-confirm-title">🎁 ${def.name} x${openCount} 개봉!</div>
      <div class="inv-confirm-body" style="max-height:240px;overflow-y:auto;padding-top:6px">
        ${rowsHtml}
        ${storageNote}
      </div>
      <div class="inv-confirm-actions">
        <button type="button" class="inv-confirm-btn ok" id="sao-floor-box-ok" style="width:100%">확인 (가방에 자동 보관됨)</button>
      </div>
    </div>
  `;
  invModal.appendChild(overlay);
  const closeOverlay = () => overlay.remove();
  overlay.addEventListener('click', (ev) => { if (ev.target === overlay) closeOverlay(); });
  overlay.querySelector('#sao-floor-box-ok')?.addEventListener('click', closeOverlay);
}

function openFloorGearGiftBox(charObj, itemId, openCount = 1, { showModal = true } = {}) {
  const def = CONSUMABLE_ITEMS?.[itemId];
  if (!charObj || !def || !def.isFloorGearBox) return false;
  const curQty = charObj.consumables?.[itemId] || 0;
  if (curQty <= 0) {
    showToast('보유 중인 선물상자가 없습니다.');
    return false;
  }
  const actualOpen = Math.max(1, Math.min(curQty, Number(openCount) || 1));
  charObj.consumables[itemId] = curQty - actualOpen;
  if (charObj.consumables[itemId] <= 0) delete charObj.consumables[itemId];

  const fl = Math.max(1, Math.min(10, Number(def.floorNum) || 1));
  const { opened, storageCnt } = rollFloorGearBoxRewards(charObj, fl, actualOpen);
  persistSave();
  updateHud();
  const namesTxt = opened.slice(0, 3).map((it) => `[${RARITIES[it.rarityId]?.name || '일반'} Lv.${it.itemLevel}] ${it.name}`).join(', ')
    + (opened.length > 3 ? ` 외 ${opened.length - 3}개` : '');
  const storageSuffix = storageCnt > 0 ? ` (창고 보관 ${storageCnt}개)` : '';
  showToast(`🎁 [${def.name} x${actualOpen}] 개봉! ${fl}층 장비 ${opened.length}개 획득: ${namesTxt}${storageSuffix}`);
  if (showModal) {
    showFloorGearBoxResultPopup(def, actualOpen, opened, storageCnt);
  }
  return true;
}

function compactTwoQuickSlots(slots, charObj = null) {
  // v21.47: Single-slot HP potion quickslot ([slot0, null, null]) — buffs & 2nd/3rd slots removed!
  const arr = Array.isArray(slots) ? slots : [null, null, null];
  const valid = arr.filter((id) => id && !isRemovedConsumableId(id) && Boolean(CONSUMABLE_ITEMS?.[id]));
  let s0 = valid[0] || null;
  if (!s0 && charObj?.consumables) {
    const ownedHp = Object.entries(charObj.consumables).find(([cid, qty]) => qty > 0 && !isRemovedConsumableId(cid) && CONSUMABLE_ITEMS?.[cid]);
    if (ownedHp) s0 = ownedHp[0];
  }
  return [s0, null, null];
}

function generateLootItem({ floorNum, jobId = 'warrior', forcedSlot = null, forcedWeaponType = null, forcedRarity = null, customRates = null, forcedSetId = null, forcedLevel = null, forcedElement = null, isStarter = false }) {
  const floorData = FLOORS.find((f) => f.floor === floorNum) || FLOORS[0];
  const job = JOB_CLASSES[jobId] || JOB_CLASSES.warrior;
  const rarityId = forcedRarity || (customRates ? rollRarityFromRates(customRates) : rollRarity(floorNum));
  const rarity = RARITIES[rarityId];

  const minLv = floorData.minLv || 1;
  const maxLv = floorData.maxLv || 5;
  const itemLevel = forcedLevel !== null ? forcedLevel : (minLv + Math.floor(Math.random() * (maxLv - minLv + 1)));
  const lvScale = 1 + (itemLevel - 1) * 0.13;

  const slotPool = ['weapon', 'head', 'chest', 'legs', 'boots', 'cloak', 'necklace', 'accessory'];
  const slot = forcedSlot || slotPool[Math.floor(Math.random() * slotPool.length)];
  const setId =
    forcedSetId ||
    (floorData.dropSets && floorData.dropSets.length > 0
      ? floorData.dropSets[Math.floor(Math.random() * floorData.dropSets.length)]
      : 'f1_kobold');
  const setObj = GEAR_SETS[setId];

  const stats = {};
  const allStatKeys = ['str', 'vit', 'agi', 'dex', 'res'];
  const pickStat = (preferredList) => {
    if (preferredList && preferredList.length > 0 && Math.random() < 0.72) {
      return preferredList[Math.floor(Math.random() * preferredList.length)];
    }
    return allStatKeys[Math.floor(Math.random() * allStatKeys.length)];
  };

  if (slot === 'weapon') {
    const wepPool = getDroppableWeaponPool(save);
    const wTypeId = forcedWeaponType || wepPool[Math.floor(Math.random() * wepPool.length)];
    const wt = WEAPON_TYPES[wTypeId];

    const patk = Math.round(wt.basePatk * lvScale * rarity.mult * (0.94 + Math.random() * 0.12));
    const matk = 0;
    const def = Math.round((wt.defBonus || 0) * lvScale * rarity.mult);

    const numSubs = Math.max(1, rarity.subStats);
    for (let i = 0; i < numSubs; i++) {
      const k = pickStat(wt.mainStats);
      stats[k] = (stats[k] || 0) + Math.max(1, Math.round((0.40 + itemLevel * 0.14) * rarity.mult));
    }

    const element = forcedElement || rollWeaponElement(wTypeId, floorNum, isStarter);
    const tierWeaponName = getWeaponTierName(wTypeId, itemLevel, isStarter);
    return {
      uid: uid('wp'), slot: 'weapon', weaponTypeId: wTypeId, element, rarityId, floor: floorNum, itemLevel, setId,
      isStarter: Boolean(isStarter),
      _balVer: ITEM_BALANCE_VER,
      _subStatVer: ITEM_SUBSTAT_VER,
      iconTier: getWeaponIconTier({ slot: 'weapon', weaponTypeId: wTypeId, itemLevel, isStarter, tradeable: !isStarter }),
      name: tierWeaponName, patk, matk, hp: 0, def, stats, plus: 0, pity: 0,
      locked: false, tradeable: !isStarter
    };
  } else {
    const base = SLOT_BASE_STATS[slot] || SLOT_BASE_STATS.chest;
    const hp = Math.round(base.hp * lvScale * rarity.mult * (0.94 + Math.random() * 0.12));
    const def = Math.round(base.def * lvScale * rarity.mult * (0.94 + Math.random() * 0.12));

    const numSubs = Math.max(1, rarity.subStats);
    for (let i = 0; i < numSubs; i++) {
      const k = pickStat(setObj.statBias);
      stats[k] = (stats[k] || 0) + Math.max(1, Math.round((0.35 + itemLevel * 0.12) * rarity.mult));
    }

    return {
      uid: uid('gr'), slot, rarityId, floor: floorNum, itemLevel, setId,
      isStarter: Boolean(isStarter),
      _balVer: ITEM_BALANCE_VER,
      _subStatVer: ITEM_SUBSTAT_VER,
      name: `${setObj.name} ${SLOT_ITEM_SUFFIX[slot] || '장비'}`, patk: 0, matk: 0, hp, def, stats, plus: 0, pity: 0,
      locked: false, tradeable: !isStarter
    };
  }
}

function getEffectiveItemValues(item) {
  if (!item) return { patk: 0, matk: 0, hp: 0, def: 0, atkSpeed: 0, aspdBonusPct: 0, critPct: 0 };
  if (item.slot === 'weapon') {
    const wt = WEAPON_TYPES[item.weaponTypeId] || WEAPON_TYPES.sword_shield;
    const plus = Math.max(0, Number(item.plus || 0));
    const enhanceMult = 1 + plus * 0.10;
    const flatAdd = plus * 4;
    const baseAps = 1 / Math.max(0.25, wt.atkCd || 0.8);
    const aspdBonusPct = plus * 0.025; // +2.5% attack speed per enhancement level
    const atkSpeed = Number((baseAps * (1 + aspdBonusPct)).toFixed(2));
    const critPct = Number((((wt.critBonus || 0) + plus * 0.015) * 100).toFixed(1)); // +1.5% crit chance per enhancement level
    return {
      patk: Math.round((item.patk || 0) * enhanceMult + flatAdd),
      matk: 0,
      hp: 0,
      def: Math.round((item.def || 0) * enhanceMult),
      atkSpeed,
      aspdBonusPct,
      critPct
    };
  }
  const enhanceMult = 1 + (item.plus || 0) * 0.09;
  return {
    patk: 0, matk: 0,
    hp: Math.round((item.hp || 0) * enhanceMult + (item.plus || 0) * 8),
    def: Math.round((item.def || 0) * enhanceMult + (item.plus || 0) * 1),
    atkSpeed: 0, aspdBonusPct: 0, critPct: 0
  };
}

// --- Multi-Character Account Save Store ---
const ACCOUNT_KEY = 'aincrad_raid_account_v5';

function createCharacterData(name, jobId = 'adventurer', gender = 'male') {
  const job = JOB_CLASSES.adventurer || JOB_CLASSES.warrior;
  const starterWeapon = generateLootItem({
    floorNum: 1, jobId: 'adventurer', forcedSlot: 'weapon', forcedLevel: 1, isStarter: true,
    forcedWeaponType: 'sword_shield', forcedRarity: 'common', forcedSetId: job.starterSet
  });
  const starterChest = generateLootItem({ floorNum: 1, jobId: 'adventurer', forcedSlot: 'chest', forcedLevel: 1, forcedRarity: 'shabby', forcedSetId: job.starterSet, isStarter: true });
  const starterLegs = generateLootItem({ floorNum: 1, jobId: 'adventurer', forcedSlot: 'legs', forcedLevel: 1, forcedRarity: 'shabby', forcedSetId: job.starterSet, isStarter: true });

  const bag = [
    generateLootItem({
      floorNum: 1, jobId: 'adventurer', forcedSlot: 'weapon', forcedLevel: 1, isStarter: true,
      forcedWeaponType: 'one_hand_sword', forcedRarity: 'shabby', forcedSetId: job.starterSet
    }),
    generateLootItem({ floorNum: 1, jobId: 'adventurer', forcedSlot: 'head', forcedLevel: 1, forcedRarity: 'common', forcedSetId: job.starterSet }),
    generateLootItem({ floorNum: 1, jobId: 'adventurer', forcedSlot: 'boots', forcedLevel: 1, forcedRarity: 'common', forcedSetId: job.starterSet }),
    generateLootItem({ floorNum: 1, jobId: 'adventurer', forcedSlot: 'accessory', forcedLevel: 2, forcedRarity: 'rare', forcedSetId: job.starterSet })
  ];

  const starterCons = createStarterConsumables('warrior');
  purgeRemovedConsumablesFromSave(starterCons);
  starterCons.quickSlots = compactTwoQuickSlots(starterCons.quickSlots, starterCons);

  return {
    id: uid('char'),
    name: name.trim() || `모험가${Math.floor(10 + Math.random() * 89)}`,
    gender: gender === 'female' ? 'female' : 'male',
    jobId: 'adventurer', level: 1, exp: 0, unlockedFloor: 1,
    unlockedHiddenWeapons: [],
    weaponPresets: [null, null, null],
    activeWeaponPresetIdx: 0,
    clearedDungeons: [],
    clearedBossGiftFloors: [],
    clearedFloors: [],
    bossKills: 0,
    mobKills: 0,
    col: 600, stone: 8, aiSquad: true,
    statPoints: STAT_PTS_PER_LV,
    skillPoints: SKILL_POINTS_PER_LEVEL,
    allocStats: { str: 0, vit: 0, agi: 0, dex: 0, res: 0 },
    skillLevels: {},
    equipped: {
      weapon: starterWeapon, head: null, chest: starterChest, legs: starterLegs,
      boots: null, cloak: null, necklace: null, accessory: null
    },
    bag, storage: [],
    consumables: starterCons.consumables,
    quickSlots: starterCons.quickSlots,
    materials: {},
    claimedQuests: [],
    bagCapacity: 60,
    storageCapacity: 60,
    enhanceScrolls: 0,
    boosters: { expBattles: 0, luckBattles: 0 },
    merchantDeals: [],
    merchantFresh: false,
    ruby: 100,
    pets: {},
    equippedPetId: null,
    petPity: 0,
    presets: [null, null, null],
    activePresetIdx: 0,
    lastCp: 0,
    guildId: null,
    guildName: '',
    guildLevel: 0,
    guildCoins: 0,
    partyId: null,
    pendingPartyIds: [],
    weaponSkillLoadout: {}
  };
}

const MAX_BAG_CAPACITY = 70;
const SLOT_SORT_ORDER = ['weapon', 'head', 'chest', 'legs', 'boots', 'cloak', 'necklace', 'accessory'];

function enforceBagCapacityToStorage(charObj, { notify = false } = {}) {
  if (!charObj || !Array.isArray(charObj.bag)) return 0;
  if (!Array.isArray(charObj.storage)) charObj.storage = [];
  if (charObj.bag.length <= MAX_BAG_CAPACITY) return 0;
  const overflow = charObj.bag.splice(MAX_BAG_CAPACITY);
  charObj.storage.unshift(...overflow);
  if ((charObj.storageCapacity || 60) < charObj.storage.length) {
    charObj.storageCapacity = Math.max(charObj.storageCapacity || 60, charObj.storage.length);
  }
  if (notify && overflow.length > 0 && typeof showToast === 'function') {
    showToast(`📦 가방 최대(${MAX_BAG_CAPACITY}칸) 초과! 장비 ${overflow.length}개가 창고로 자동 보관되었습니다.`);
  }
  return overflow.length;
}

function addGearToBagOrStorage(charObj, item) {
  if (!charObj || !item) return 'bag';
  if (!Array.isArray(charObj.bag)) charObj.bag = [];
  if (!Array.isArray(charObj.storage)) charObj.storage = [];
  if (charObj.bag.length >= MAX_BAG_CAPACITY) {
    charObj.storage.unshift(item);
    if ((charObj.storageCapacity || 60) < charObj.storage.length) {
      charObj.storageCapacity = Math.max(charObj.storageCapacity || 60, charObj.storage.length);
    }
    return 'storage';
  }
  charObj.bag.unshift(item);
  return 'bag';
}

function sortGearListByRarity(list) {
  if (!Array.isArray(list) || list.length <= 1) return;
  list.sort((a, b) => {
    const multA = RARITIES[a?.rarityId]?.mult || 0;
    const multB = RARITIES[b?.rarityId]?.mult || 0;
    if (multB !== multA) return multB - multA;
    const idxA = RARITY_ORDER.indexOf(a?.rarityId);
    const idxB = RARITY_ORDER.indexOf(b?.rarityId);
    if (idxB !== idxA) return idxB - idxA;
    const lvDiff = (b?.itemLevel || 1) - (a?.itemLevel || 1);
    if (lvDiff !== 0) return lvDiff;
    const plusDiff = (b?.plus || 0) - (a?.plus || 0);
    if (plusDiff !== 0) return plusDiff;
    const slotA = SLOT_SORT_ORDER.indexOf(a?.slot);
    const slotB = SLOT_SORT_ORDER.indexOf(b?.slot);
    if (slotA !== slotB) return (slotA === -1 ? 99 : slotA) - (slotB === -1 ? 99 : slotB);
    return ((b?.patk || 0) + (b?.hp || 0) + (b?.def || 0)) - ((a?.patk || 0) + (a?.hp || 0) + (a?.def || 0));
  });
}

function ensureItemLevel(it) {
  if (!it) return;
  if (!it.itemLevel) it.itemLevel = Math.max(1, ((it.floor || 1) - 1) * 5 + 1);
  ensureWeaponElement(it);
  ensureItemTradeAndLock(it, false);
  if ((it._balVer || 0) < ITEM_BALANCE_VER) {
    if (it.slot === 'weapon') {
      it.patk = Math.max(8, Math.round((it.patk || 0) * 0.80));
      it.matk = 0;
      it.def = Math.round((it.def || 0) * 0.50);
    } else {
      it.hp = Math.max(10, Math.round((it.hp || 0) * 0.52));
      it.def = Math.max(1, Math.round((it.def || 0) * 0.50));
    }
    it._balVer = ITEM_BALANCE_VER;
  }
  // v21.56: Drastically lower existing gear flat sub-stats (~25% of previous scale, min +1)
  if ((it._subStatVer || 0) < ITEM_SUBSTAT_VER) {
    if (it.stats && typeof it.stats === 'object') {
      Object.keys(it.stats).forEach((k) => {
        const v = Number(it.stats[k] || 0);
        if (v > 0) it.stats[k] = Math.max(1, Math.round(v * 0.25));
      });
    }
    it._subStatVer = ITEM_SUBSTAT_VER;
  }
}

function hydrateCharacter(c) {
  if (!c) return;
  if (!Array.isArray(c.bag)) c.bag = [];
  if (!Array.isArray(c.storage)) c.storage = [];
  if (c.equipped && c.equipped.head === undefined) c.equipped.head = null;
  if (c.exp === undefined) {
    c.level = Math.max(1, c.level || 1);
    c.exp = 0;
    c.allocStats = { str: 0, vit: 0, agi: 0, dex: 0, res: 0 };
    c.statPoints = c.level * STAT_PTS_PER_LV;
  }
  if (c.skillPoints === undefined) c.skillPoints = Math.max(1, c.level || 1) * SKILL_POINTS_PER_LEVEL;
  if (!c.skillLevels) c.skillLevels = {};
  if (!Array.isArray(c.clearedFloors)) {
    c.clearedFloors = [];
    for (let fl = 1; fl < (c.unlockedFloor || 1); fl++) c.clearedFloors.push(fl);
  }
  if (!Array.isArray(c.clearedDungeons)) {
    c.clearedDungeons = [];
    c.clearedFloors.forEach((fl) => c.clearedDungeons.push(`${fl}-1`));
  }
  if (!Array.isArray(c.clearedBossGiftFloors)) {
    c.clearedBossGiftFloors = [];
  }
  if (c.bossKills === undefined) c.bossKills = c.clearedFloors.length;
  if (c.mobKills === undefined) c.mobKills = 0;
  try { ensureConsumablesSave(c); } catch (e) { console.error(e); }
  try { purgeRemovedConsumablesFromSave(c); } catch (e) { console.error(e); }
  try { c.quickSlots = compactTwoQuickSlots(c.quickSlots, c); } catch (e) { console.error(e); }
  try { ensureMaterialsSave(c); ensureExtendedMaterials(c); } catch (e) { console.error(e); }
  try { ensureQuestsSave(c); } catch (e) { console.error(e); }
  try { ensureShopSave(c); } catch (e) { console.error(e); }
  try { ensurePetsSave(c); } catch (e) { console.error(e); }
  try { ensurePresetsSave(c); } catch (e) { console.error(e); }
  try { ensureGuildSave(c); } catch (e) { console.error(e); }
  try { ensurePartySave(c); } catch (e) { console.error(e); }
  try { ensureWeaponSystemSave(c); } catch (e) { console.error(e); }
  Object.values(c.equipped || {}).forEach(ensureItemLevel);
  (c.bag || []).forEach(ensureItemLevel);
  (c.storage || []).forEach(ensureItemLevel);
  enforceBagCapacityToStorage(c, { notify: false });
  (c.merchantDeals || []).forEach((d) => { if (d && d.item) ensureItemLevel(d.item); });
  // v21.56: One-time stat point budget rebalance (3pt/lv -> 2pt/lv)
  if (!c._statRebalV2156) {
    const lvNow = Math.max(1, Number(c.level || 1));
    const newBudget = lvNow * STAT_PTS_PER_LV;
    const alloc = c.allocStats || {};
    const curSpent = ['str', 'vit', 'agi', 'dex', 'res'].reduce((s, k) => s + Math.max(0, Number(alloc[k] || 0)), 0);
    const curTotal = curSpent + Math.max(0, Number(c.statPoints || 0));
    if (curTotal > newBudget) {
      c.allocStats = { str: 0, vit: 0, agi: 0, dex: 0, res: 0 };
      c.statPoints = newBudget;
    }
    c._statRebalV2156 = true;
  }
}

function loadAccount() {
  try {
    const raw = localStorage.getItem(ACCOUNT_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && Array.isArray(parsed.characters)) {
        parsed.characters.forEach((ch) => {
          try { hydrateCharacter(ch); } catch (err) { console.error('hydrateCharacter err:', err); }
        });
        return parsed;
      }
    }
  } catch (err) {
    console.error('loadAccount err:', err);
  }
  return { characters: [], lastCharId: null };
}

let account = loadAccount();
let save = null;

const ACCOUNT_BACKUP_KEY = 'aincrad_raid_account_v5_safety_backup';

function scoreAccountProgress(acc) {
  if (!acc || !Array.isArray(acc.characters)) return 0;
  return acc.characters.reduce((sum, c) => {
    if (!c) return sum;
    return sum + (c.level || 1) * 1000 + (c.unlockedFloor || 1) * 500 + (c.col || 0) * 0.01 + (c.ruby || 0) * 2 + (c.bag?.length || 0) * 5;
  }, 0);
}

function persistAccount() {
  try {
    // Keep highest-progress snapshot in a dedicated safety backup key before overwriting
    const prevRaw = localStorage.getItem(ACCOUNT_KEY);
    if (prevRaw) {
      const prevAcc = JSON.parse(prevRaw);
      const bkRaw = localStorage.getItem(ACCOUNT_BACKUP_KEY);
      const bkAcc = bkRaw ? JSON.parse(bkRaw) : null;
      if (scoreAccountProgress(prevAcc) >= scoreAccountProgress(bkAcc)) {
        localStorage.setItem(ACCOUNT_BACKUP_KEY, prevRaw);
      }
    }
    localStorage.setItem(ACCOUNT_KEY, JSON.stringify(account));
  } catch {}
  scheduleCloudAccountSave(account);
}
function persistSave() {
  if (save && Array.isArray(save.bag) && save.bag.length > MAX_BAG_CAPACITY) {
    enforceBagCapacityToStorage(save, { notify: true });
  }
  persistAccount();
}

function grantExp(amount) {
  save.exp = (save.exp || 0) + amount;
  const startLv = save.level || 1;
  let gainedLevels = 0;
  while (save.exp >= getExpRequired(save.level)) {
    save.exp -= getExpRequired(save.level);
    save.level += 1;
    save.statPoints += STAT_PTS_PER_LV;
    save.skillPoints = (save.skillPoints || 0) + SKILL_POINTS_PER_LEVEL;
    gainedLevels += 1;
  }
  return {
    startLv, endLv: save.level, gainedLevels,
    gainedPts: gainedLevels * STAT_PTS_PER_LV,
    gainedSp: gainedLevels * SKILL_POINTS_PER_LEVEL
  };
}

function getEquippedWeaponSkills() {
  if (!save) return [scaleWeaponSkill(SKILLS.shield_bash, 1), null];
  const eqWep = save.equipped.weapon;
  const wTypeId = eqWep ? eqWep.weaponTypeId : 'sword_shield';
  const ids = getWeaponLoadoutIds(save, wTypeId);
  return ids.map((sid) => (sid && SKILLS[sid] ? scaleWeaponSkill(SKILLS[sid], (save.skillLevels && save.skillLevels[sid]) || 1) : null));
}

function getActiveSetSummary() {
  if (!save) return [];
  const counts = {};
  Object.values(save.equipped).forEach((item) => {
    if (item && item.setId && GEAR_SETS[item.setId]) counts[item.setId] = (counts[item.setId] || 0) + 1;
  });
  return Object.entries(counts)
    .sort((a, b) => b[1] - a[1])
    .map(([setId, count]) => ({ set: GEAR_SETS[setId], count }));
}

function getPlayerStats() {
  const job = JOB_CLASSES[save.jobId] || JOB_CLASSES.warrior;
  const eqWep = save.equipped.weapon;
  const wt = WEAPON_TYPES[eqWep?.weaponTypeId] || WEAPON_TYPES[job.starterWeapon];
  const rar = RARITIES[eqWep?.rarityId] || RARITIES.common;
  const buffBonus = getActiveBuffStatBonuses(state.player.activeBuffs);

  const totalStats = {
    str: (job.baseStats.str || 0) + (save.allocStats.str || 0) + buffBonus.str,
    vit: (job.baseStats.vit || 0) + (save.allocStats.vit || 0) + buffBonus.vit,
    agi: (job.baseStats.agi || 0) + (save.allocStats.agi || 0) + buffBonus.agi,
    dex: (job.baseStats.dex || 0) + (save.allocStats.dex || 0) + buffBonus.dex,
    res: (job.baseStats.res || 0) + (save.allocStats.res || 0) + buffBonus.res
  };

  const addStatObj = (obj) => {
    if (!obj) return;
    Object.entries(obj).forEach(([k, v]) => { if (totalStats[k] !== undefined) totalStats[k] += v; });
  };

  let rawPatk = 16, rawMatk = 8, gearHp = 0, gearDef = 0;

  Object.values(save.equipped).forEach((item) => {
    if (!item) return;
    const eff = getEffectiveItemValues(item);
    if (item.slot === 'weapon') { rawPatk = eff.patk; rawMatk = eff.matk; gearDef += eff.def; }
    else { gearHp += eff.hp; gearDef += eff.def; }
    addStatObj(item.stats);
  });

  let setPatkPct = 0, setMatkPct = 0, setHpFlat = 0, setDefFlat = 0;
  let setAspdPct = 0, setMspdPct = 0, setCdrPct = 0, setCritFlat = 0;

  const activeSets = getActiveSetSummary();
  activeSets.forEach(({ set, count }) => {
    set.bonuses.forEach((b) => {
      if (count >= b.req) {
        addStatObj(b.stats);
        setPatkPct += b.patkPct || 0; setMatkPct += b.matkPct || 0;
        setHpFlat += b.hpFlat || 0; setDefFlat += b.defFlat || 0;
        setAspdPct += b.aspdPct || 0; setMspdPct += b.mspdPct || 0;
        setCdrPct += b.cdrPct || 0; setCritFlat += b.critFlat || 0;
      }
    });
  });

  // Apply Equipped Pet Passive Bonuses
  const petB = getEquippedPetBonuses(save);
  addStatObj(petB.stats);
  setPatkPct += petB.patkPct || 0;
  setMatkPct += petB.matkPct || 0;
  setHpFlat += petB.hpFlat || 0;
  setDefFlat += petB.defFlat || 0;
  setAspdPct += petB.aspdPct || 0;
  setMspdPct += petB.mspdPct || 0;
  setCdrPct += petB.cdrPct || 0;
  setCritFlat += petB.critFlat || 0;

  // Apply Guild Level Passive Bonuses
  const guildB = getGuildPassiveBonuses(save);
  setPatkPct += guildB.patkPct || 0;
  setMatkPct += guildB.matkPct || 0;
  setHpFlat += guildB.hpFlat || 0;
  setDefFlat += guildB.defFlat || 0;

  // v21.56: Halved per-point stat scaling across all 5 attributes (STR/VIT/AGI/DEX/RES)
  const patk = Math.round(rawPatk * (1 + totalStats.str * 0.00425 + setPatkPct));
  const matk = 0;
  const maxHp = Math.round(220 + gearHp + totalStats.str * 1.0 + totalStats.vit * 2.5 + setHpFlat * 0.55);
  const maxMp = MP_SYSTEM_ENABLED
    ? Math.round(100 + (save.level || 1) * 12 + totalStats.wil * 1 + totalStats.res * 1 + (petB.mpFlat || 0))
    : 0;
  const mpRegen = MP_SYSTEM_ENABLED
    ? (5.5 + totalStats.res * 0.075 + totalStats.wil * 0.04)
    : 0;
  const def = Math.round(gearDef + setDefFlat * 0.55);

  const moveSpeedPct = Math.min(0.45, totalStats.agi * 0.0025 + setMspdPct);
  const moveSpeed = 3.75 * (1 + moveSpeedPct);
  const wepEnhanceAspd = Math.max(0, Number(eqWep?.plus || 0)) * 0.025;
  const atkSpeedPct = Math.min(0.85, totalStats.agi * 0.0015 + totalStats.dex * 0.003 + wepEnhanceAspd + setAspdPct);
  const effectiveAtkCd = Math.max(0.26, wt.atkCd / (1 + atkSpeedPct));
  const cdr = Math.min(0.70, totalStats.res * 0.005 + setCdrPct);
  const crit = Math.min(0.90, 0.08 + (wt.critBonus || 0) + Math.max(0, Number(eqWep?.plus || 0)) * 0.015 + setCritFlat);
  const [sk1, sk2] = getEquippedWeaponSkills();

  const weaponElement = eqWep?.element || 'none';
  const petElement = petB.pet?.element || 'none';
  const { powers: elementPowers, resonanceElem } = calcPlayerElementPowers(eqWep, petB.pet, petB.dupLv);
  const result = {
    job, totalStats, activeSets,
    patk, matk, maxHp, maxMp, mpRegen, def, crit,
    moveSpeed, moveSpeedPct, atkSpeedPct, effectiveAtkCd, cdr,
    weaponElement, petElement, elementPowers, resonanceElem,
    wepType: wt, wepItem: eqWep, wepGlow: rar.glow, sk1, sk2
  };
  result.combatPower = calcCombatPower(result, save);
  save.lastCp = result.combatPower;
  return result;
}

// --- Three.js Scene ---
const container = document.getElementById('game-container');
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x090f1d);
scene.fog = new THREE.FogExp2(0x090f1d, 0.022);

const camera = new THREE.PerspectiveCamera(48, window.innerWidth / window.innerHeight, 0.45, 360);
camera.position.set(0, 4.5, 6.5);

const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.12;
container.appendChild(renderer.domElement);

scene.add(new THREE.HemisphereLight(0xe0f2fe, 0x1e293b, 1.2));
const dirLight = new THREE.DirectionalLight(0xffffff, 1.35);
dirLight.position.set(16, 28, 16);
dirLight.castShadow = true;
dirLight.shadow.mapSize.width = 1024;
dirLight.shadow.mapSize.height = 1024;
dirLight.shadow.camera.near = 4;
dirLight.shadow.camera.far = 96;
dirLight.shadow.camera.left = -44;
dirLight.shadow.camera.right = 44;
dirLight.shadow.camera.top = 44;
dirLight.shadow.camera.bottom = -44;
dirLight.shadow.bias = -0.0008;
scene.add(dirLight);

// === V18.2 GRAPHICS & THERMAL OPTIMIZATION MANAGER ===
const GFX_STORAGE_KEY = 'aincrad_gfx_preset_v18';
const IS_MOBILE_DEVICE =
  (typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(pointer: coarse)').matches) ||
  /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent || '') ||
  window.innerWidth <= 820;

const GFX_PRESETS = {
  low:  { id: 'low',  label: '절전 (30fps · 발열 최소)',   fps: 30, maxDpr: 1.0,  shadows: false, townLights: false, blur: false },
  med:  { id: 'med',  label: '보통 (45fps · 모바일 추천)', fps: 45, maxDpr: 1.25, shadows: false, townLights: false, blur: false },
  high: { id: 'high', label: '최고 (60fps · 실시간 그림자)', fps: 60, maxDpr: 1.75, shadows: true,  townLights: true,  blur: true }
};

function loadInitialGfxPreset() {
  try {
    const saved = localStorage.getItem(GFX_STORAGE_KEY);
    if (saved && GFX_PRESETS[saved]) return saved;
  } catch {}
  return IS_MOBILE_DEVICE ? 'med' : 'high';
}

const perfConfig = {
  presetId: loadInitialGfxPreset(),
  targetFps: 45,
  minFrameMs: 1000 / 45,
  shadows: false
};

function applyGraphicsPreset(presetId, notify = false) {
  const p = GFX_PRESETS[presetId] || GFX_PRESETS.med;
  perfConfig.presetId = p.id;
  perfConfig.targetFps = p.fps;
  perfConfig.minFrameMs = 1000 / p.fps;
  perfConfig.shadows = p.shadows;

  try { localStorage.setItem(GFX_STORAGE_KEY, p.id); } catch {}

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, p.maxDpr));
  renderer.shadowMap.enabled = p.shadows;
  renderer.shadowMap.needsUpdate = true;
  dirLight.castShadow = p.shadows;
  setGlbShadowMode(p.shadows);

  if (typeof document !== 'undefined' && document.body) {
    document.body.classList.toggle('perf-no-blur', !p.blur);
  }

  // Sync shadow flags & blob shadows across already-spawned meshes
  scene.traverse((obj) => {
    if (obj.name === '__blobShadow') {
      obj.visible = !p.shadows;
    } else if (obj.isMesh && obj.userData && obj.userData._canCastShadow) {
      obj.castShadow = p.shadows;
    }
  });
  if (state?.player?.mesh) {
    state.player.mesh.traverse((ch) => {
      if (ch.name === '__blobShadow') ch.visible = !p.shadows;
      else if (ch.isMesh) ch.castShadow = p.shadows;
    });
  }

  if (typeof townWorld !== 'undefined' && townWorld.setDetailMode) {
    townWorld.setDetailMode(p.townLights);
  }

  // Update preset UI buttons if present
  document.querySelectorAll('[data-gfx]').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.gfx === p.id);
  });
  const descEl = document.getElementById('gfx-preset-desc');
  if (descEl) descEl.textContent = p.label;

  if (notify && typeof showToast === 'function') {
    showToast(`🔋 그래픽 설정 적용: ${p.label}`);
  }
}

// 360° Free Orbit Camera state for Town Plaza
const townCam = {
  yaw: 0,           // 0 = looking North toward 100-Floor Aincrad Tower
  pitch: 0.20,      // scenic framing for Gate Entrance, Tower, & Sky Islands
  distance: 14.2,   // wide scenic distance
  dragging: false,
  touchId: null,
  lastX: 0,
  lastY: 0,
  pinchDist: 0
};

let _userUsedTouchRecently = false;

function getViewportModeInfo() {
  const w = window.innerWidth || 390;
  const h = window.innerHeight || 844;
  const isLandscape = w > h;
  const coarsePointer = Boolean(
    (window.matchMedia && window.matchMedia('(pointer: coarse)').matches) ||
    /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent || '')
  );
  const isMobileLandscape = isLandscape && (h <= 560 || (coarsePointer && w < 1024));
  const isPc = isLandscape && !isMobileLandscape && w >= 820 && (!coarsePointer || !_userUsedTouchRecently);
  return {
    w, h,
    aspect: w / Math.max(1, h),
    isPortrait: !isLandscape,
    isLandscape,
    isMobileLandscape,
    isPc,
    coarsePointer
  };
}

function syncViewportLayoutMode() {
  const info = getViewportModeInfo();
  if (typeof document !== 'undefined' && document.body) {
    const b = document.body;
    b.classList.toggle('sao-vp-portrait', info.isPortrait);
    b.classList.toggle('sao-vp-wide', info.isLandscape);
    b.classList.toggle('sao-vp-mobile-landscape', info.isMobileLandscape);
    b.classList.toggle('sao-vp-pc', info.isPc);
    b.classList.toggle('sao-input-touch', info.coarsePointer || _userUsedTouchRecently);
    b.classList.toggle('sao-input-pc', info.isPc && !_userUsedTouchRecently);
  }
  return info;
}

function applyTownCameraFov(isTown) {
  const vp = getViewportModeInfo();
  let targetFov = 48;
  if (isTown) {
    targetFov = vp.isPortrait ? 74 : (vp.isMobileLandscape ? 58 : 54);
  } else if (state?.mode === 'char_select' || state?.mode === 'char_create') {
    targetFov = vp.isPortrait ? 48 : (vp.isMobileLandscape ? 42 : 40);
  } else {
    // Combat (Dungeon / Boss / Duel): balanced wide visibility on PC & mobile landscape
    targetFov = vp.isPortrait ? 48 : (vp.isMobileLandscape ? 44 : 43);
  }
  if (camera.fov !== targetFov) {
    camera.fov = targetFov;
    camera.updateProjectionMatrix();
  }
}

function resetTownCamera() {
  const vp = getViewportModeInfo();
  townCam.yaw = 0;
  townCam.pitch = vp.isPortrait ? 0.20 : 0.24;
  townCam.distance = vp.isPortrait ? 15.2 : (vp.isMobileLandscape ? 12.8 : 13.2);
}

const arenaGroup = new THREE.Group();
scene.add(arenaGroup);

const floorMesh = new THREE.Mesh(
  new THREE.CircleGeometry(18, 48),
  new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.8 })
);
floorMesh.rotation.x = -Math.PI / 2;
arenaGroup.add(floorMesh);

const gridHelper = new THREE.GridHelper(32, 16, 0x38bdf8, 0x1e293b);
gridHelper.position.y = 0.02;
arenaGroup.add(gridHelper);

const _beforeTownChildren = new Set(scene.children);
const townWorld = createTownWorld(scene);
const _townRootObjs = scene.children.filter((c) => !_beforeTownChildren.has(c));
// v21.74.1: Pure invisible Z-fighting stabilization on original fountain floor rings (zero added props)
(() => {
  const box = new THREE.Box3();
  const sz = new THREE.Vector3();
  const ctr = new THREE.Vector3();
  const flats = [];
  _townRootObjs.forEach((obj) => {
    if (!obj) return;
    obj.updateMatrixWorld(true);
    obj.traverse((ch) => {
      if (!ch || !ch.isMesh || !ch.geometry) return;
      const gt = ch.geometry.type || '';
      const isFlat = gt === 'RingGeometry' || gt === 'CircleGeometry' || gt === 'PlaneGeometry';
      box.setFromObject(ch); box.getSize(sz); box.getCenter(ctr);
      const hd = Math.hypot(ctr.x, ctr.z);
      if (isFlat && sz.y < 0.22 && ctr.y < 1.15 && hd < 11.5 && Math.max(sz.x, sz.z) < 28) {
        flats.push({ mesh: ch, gt, y: ctr.y, r: Math.max(sz.x, sz.z) * 0.5 });
      }
    });
  });
  flats.sort((a, b) => (a.y - b.y) || (b.r - a.r));
  flats.forEach((it, idx) => {
    const m = it.mesh;
    const isRing = it.gt === 'RingGeometry' || Boolean(m.material?.transparent);
    m.position.y += isRing ? (0.014 + idx * 0.005) : (idx * 0.003);
    const mats = Array.isArray(m.material) ? m.material : (m.material ? [m.material] : []);
    mats.forEach((mat) => {
      if (!mat) return;
      mat.polygonOffset = true;
      mat.polygonOffsetFactor = -(idx + 2);
      mat.polygonOffsetUnits = -(idx + 2);
      if (isRing) mat.depthWrite = false;
      mat.needsUpdate = true;
    });
    if (isRing) m.renderOrder = 3 + idx;
  });
})();
const floor1Arena = createFloor1Arena(scene);
const floor2Arena = createFloor2Arena(scene);
const floor3Arena = createFloor3Arena(scene);
const floor4Arena = createFloor4Arena(scene);
const floor5Arena = createFloor5Arena(scene);
const floor6Arena = createFloor6Arena(scene);
const floor7Arena = createFloor7Arena(scene);
const floor8Arena = createFloor8Arena(scene);
const floor9Arena = createFloor9Arena(scene);
const floor10Arena = createFloor10Arena(scene);
const duelArena = createDuelArena(scene);
const combatVfx = createCombatVfxManager(scene);

// Smart Hero Builder: Uses Kirito (male) / Yuuki (female) GLB for all weapon types
function resolveActiveBladeWeaponId(rawId, seedName = '') {
  if (rawId && ACTIVE_WEAPON_ORDER.includes(rawId) && WEAPON_TYPES[rawId]) {
    return rawId;
  }
  const s = String(seedName || '').trim();
  if (s) {
    let h = 0;
    for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
    return ACTIVE_WEAPON_ORDER[h % ACTIVE_WEAPON_ORDER.length];
  }
  if (rawId === 'staff' || rawId === 'grimoire') return 'one_hand_sword';
  if (rawId === 'axe_mace' || rawId === 'battle_axe' || rawId === 'two_hand_axe') return 'greatsword';
  if (rawId === 'twin_daggers' || rawId === 'throwing_knife') return 'dagger';
  if (rawId === 'dual_swords' || rawId === 'dual_wield' || rawId === 'dual_blade') return 'dual_blades';
  return 'one_hand_sword';
}

function buildHeroMesh(weaponTypeId, glowColor = 0x38bdf8, isAlly = false, gender = 'male', ringColor = null) {
  weaponTypeId = resolveActiveBladeWeaponId(weaponTypeId);
  if (isGlbEnabled()) {
    const isFemale = gender === 'female';
    const heroKey = isFemale ? 'yuuki' : 'kirito';
    const hero = createAnimatedGlbModel(heroKey, {
      scale: isFemale ? 0.90 : 0.92,
      weaponTypeId,
      isAlly,
      glowColor,
      ringColor
    });
    if (hero) return hero;
    if (isFemale) {
      const fallbackMale = createAnimatedGlbModel('kirito', {
        scale: 0.92,
        weaponTypeId,
        isAlly,
        glowColor,
        ringColor
      });
      if (fallbackMale) return fallbackMale;
    }
    if (weaponTypeId === 'sword_shield') {
      const glb = createAnimatedGlbModel('warrior_sword_shield', {
        scale: 1.05,
        isAlly,
        glowColor,
        ringColor
      });
      if (glb) return glb;
    }
  }
  if (ACTIVE_WEAPON_ORDER.includes(weaponTypeId) && weaponTypeId !== 'sword_shield') {
    return createWeaponHeroMesh(weaponTypeId, glowColor, isAlly, perfConfig.shadows);
  }
  const mesh = createHeroMesh(weaponTypeId, glowColor, isAlly);
  mesh.traverse((ch) => { if (ch.isMesh) { ch.userData._canCastShadow = true; ch.castShadow = perfConfig.shadows; ch.receiveShadow = false; } });
  return mesh;
}


// === v21.4: LIVE 3D EQUIPPED-WEAPON AVATAR PREVIEW INSIDE INVENTORY CENTER ===
const invAvatarScene = new THREE.Scene();
invAvatarScene.background = new THREE.Color(0x130e24);

const invAvatarCamera = new THREE.PerspectiveCamera(34, 1, 0.1, 30);
invAvatarCamera.position.set(0, 1.24, 3.65);
invAvatarCamera.lookAt(0, 0.94, 0);

invAvatarScene.add(new THREE.HemisphereLight(0xf0f9ff, 0x3b2a66, 1.38));
const invKeyLight = new THREE.DirectionalLight(0xffffff, 1.45);
invKeyLight.position.set(2.4, 4.2, 3.8);
invAvatarScene.add(invKeyLight);
const invRimLight = new THREE.DirectionalLight(0x8b5cf6, 0.82);
invRimLight.position.set(-2.5, 2.4, -2.5);
invAvatarScene.add(invRimLight);

// Subtle glowing SAO magic pedestal ring under avatar feet
const invPedestalOuter = new THREE.Mesh(
  new THREE.RingGeometry(0.56, 0.70, 32),
  new THREE.MeshBasicMaterial({ color: 0xa855f7, transparent: true, opacity: 0.65, side: THREE.DoubleSide })
);
invPedestalOuter.rotation.x = -Math.PI / 2;
invPedestalOuter.position.y = 0.02;
invAvatarScene.add(invPedestalOuter);

const invPedestalInner = new THREE.Mesh(
  new THREE.CircleGeometry(0.56, 28),
  new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.14, side: THREE.DoubleSide })
);
invPedestalInner.rotation.x = -Math.PI / 2;
invPedestalInner.position.y = 0.015;
invAvatarScene.add(invPedestalInner);

const invAvatarState = {
  mesh: null,
  key: '',
  rotY: 0.28
};

function ensureInvAvatarMesh() {
  if (!save) return;
  const stats = getPlayerStats();
  const wTypeId = stats.wepType?.id || 'sword_shield';
  const glow = stats.wepGlow || 0x38bdf8;
  const gender = save.gender === 'female' ? 'female' : 'male';
  const glbFlag = isGlbEnabled() ? 1 : 0;
  const nextKey = `${gender}|${wTypeId}|${glow}|${glbFlag}`;

  setInvAvatarWeaponLabel(`${stats.wepType?.icon || '⚔️'} ${stats.wepType?.shortName || '무기'}`);

  if (invAvatarState.key === nextKey && invAvatarState.mesh) return;
  if (invAvatarState.mesh) {
    invAvatarScene.remove(invAvatarState.mesh);
    invAvatarState.mesh = null;
  }
  invAvatarState.key = nextKey;
  const hero = buildHeroMesh(wTypeId, glow, false, gender);
  hero.position.set(0, 0, 0);
  hero.traverse((obj) => {
    if (obj.name === '__blobShadow') obj.visible = false;
  });
  invAvatarScene.add(hero);
  invAvatarState.mesh = hero;
  invAvatarState.rotY = 0.28;
}

function renderInvAvatarPreview(dt) {
  const canvasEl = getInvAvatarCanvas();
  if (!canvasEl || !save) return;

  const cw = canvasEl.clientWidth || 150;
  const ch = canvasEl.clientHeight || 158;
  if (cw < 20 || ch < 20) return;

  ensureInvAvatarMesh();
  if (!invAvatarState.mesh) return;

  const drag = consumeInvAvatarDragDelta();
  if (drag.deltaX !== 0) {
    invAvatarState.rotY += drag.deltaX * 0.014;
  } else if (!drag.dragging) {
    invAvatarState.rotY += dt * 0.42;
  }
  invAvatarState.mesh.rotation.y = invAvatarState.rotY;

  const aCtrl = invAvatarState.mesh.userData?.animCtrl;
  if (aCtrl) {
    aCtrl.downed = false;
    aCtrl.setLocomotion('idle', 1.0);
    aCtrl.update(dt);
  }
  invPedestalOuter.rotation.z += dt * 0.55;

  const dpr = Math.min(renderer.getPixelRatio() || 1, 1.5);
  const pw = Math.min(window.innerWidth, Math.max(96, Math.round(cw)));
  const ph = Math.min(window.innerHeight, Math.max(96, Math.round(ch)));
  const targetW = Math.round(pw * dpr);
  const targetH = Math.round(ph * dpr);
  if (canvasEl.width !== targetW || canvasEl.height !== targetH) {
    canvasEl.width = targetW;
    canvasEl.height = targetH;
  }

  invAvatarCamera.aspect = pw / ph;
  invAvatarCamera.updateProjectionMatrix();

  const prevShadow = renderer.shadowMap.enabled;
  renderer.shadowMap.enabled = false;
  renderer.setScissorTest(true);
  renderer.setViewport(0, 0, pw, ph);
  renderer.setScissor(0, 0, pw, ph);
  renderer.render(invAvatarScene, invAvatarCamera);

  const ctx2d = canvasEl.getContext('2d');
  if (ctx2d) {
    const actualDpr = renderer.getPixelRatio() || 1;
    const sw = Math.min(renderer.domElement.width, Math.round(pw * actualDpr));
    const sh = Math.min(renderer.domElement.height, Math.round(ph * actualDpr));
    const sy = Math.max(0, renderer.domElement.height - sh);
    ctx2d.clearRect(0, 0, canvasEl.width, canvasEl.height);
    ctx2d.drawImage(renderer.domElement, 0, sy, sw, sh, 0, 0, canvasEl.width, canvasEl.height);
  }

  renderer.setScissorTest(false);
  renderer.setViewport(0, 0, window.innerWidth, window.innerHeight);
  renderer.shadowMap.enabled = prevShadow;
}

// Smart Mob Builder: 1F Wild Boar, 2F Dual Goblin, 3F Magma Goblin, 4F Orc Warrior / Orc Archer
function buildMobMesh(floorNum, isMidBoss = false, mobKind = null) {
  if (floorNum === 1) {
    const glb = createAnimatedGlbModel('pig_base', {
      scale: isMidBoss ? 1.68 : 1.18,
      isMidBoss
    });
    if (glb) return glb;
  } else if (floorNum === 2) {
    const glb = createAnimatedGlbModel('goblin_dual', {
      scale: isMidBoss ? 1.52 : 1.08,
      isMidBoss
    });
    if (glb) return glb;
  } else if (floorNum === 3) {
    const glb = createAnimatedGlbModel('magma_goblin', {
      scale: isMidBoss ? 1.56 : 1.12,
      isMidBoss
    });
    if (glb) return glb;
  } else if (floorNum === 4) {
    const orcKey = mobKind === 'orc_archer' ? 'orc_archer' : 'orc_warrior';
    const glb = createAnimatedGlbModel(orcKey, {
      scale: orcKey === 'orc_archer' ? (isMidBoss ? 1.18 : 0.92) : (isMidBoss ? 1.20 : 0.94),
      isMidBoss
    });
    if (glb) return glb;
  } else if (floorNum === 5) {
    const glb = createAnimatedGlbModel('ghoul', {
      scale: isMidBoss ? 1.56 : 1.15,
      isMidBoss
    });
    if (glb) return glb;
  } else if (floorNum === 6) {
    const glb = createAnimatedGlbModel('tree_golem', {
      scale: isMidBoss ? 1.16 : 0.84,
      isMidBoss
    });
    if (glb) return glb;
  } else if (floorNum === 7) {
    const glb = createAnimatedGlbModel('magma_golem', {
      scale: isMidBoss ? 1.18 : 0.86,
      isMidBoss
    });
    if (glb) return glb;
  } else if (floorNum === 8) {
    const glb = createAnimatedGlbModel('bog_golem', {
      scale: isMidBoss ? 0.96 : 0.72,
      isMidBoss
    });
    if (glb) return glb;
  } else if (floorNum === 9) {
    const glb = createAnimatedGlbModel('sea_occultist', {
      scale: isMidBoss ? 1.28 : 0.98,
      isMidBoss
    });
    if (glb) return glb;
  } else if (floorNum === 10) {
    const glb = createAnimatedGlbModel('skeleton_warrior', {
      scale: isMidBoss ? 1.32 : 1.02,
      isMidBoss
    });
    if (glb) return glb;
  }
  const mesh = createMobMesh(floorNum, isMidBoss);
  mesh.traverse((ch) => { if (ch.isMesh) { ch.userData._canCastShadow = true; ch.castShadow = perfConfig.shadows; ch.receiveShadow = false; } });
  return mesh;
}

// Smart Boss Builder: Floor 1 -> forest_pig.glb, Floor 2 -> goblin_assassin.glb
function buildBossMesh(floorNum) {
  if (floorNum === 1) {
    const glb = createAnimatedGlbModel('forest_pig', {
      scale: 0.088,
      isBoss: true
    });
    if (glb) return glb;
  } else if (floorNum === 2) {
    const glb = createAnimatedGlbModel('goblin_assassin', {
      scale: 1.85,
      isBoss: true
    });
    if (glb) return glb;
  } else if (floorNum === 3) {
    const glb = createAnimatedGlbModel('goblin_mage', {
      scale: 1.72,
      isBoss: true
    });
    if (glb) return glb;
  } else if (floorNum === 4) {
    const glb = createAnimatedGlbModel('orc_berserker', {
      scale: 1.48,
      isBoss: true
    });
    if (glb) return glb;
  } else if (floorNum === 5) {
    const glb = createAnimatedGlbModel('ashen_troll', {
      scale: 1.32,
      isBoss: true
    });
    if (glb) return glb;
  } else if (floorNum === 6) {
    const glb = createAnimatedGlbModel('boss_tree_golem', {
      scale: 1.08,
      isBoss: true
    });
    if (glb) return glb;
  } else if (floorNum === 7) {
    const glb = createAnimatedGlbModel('bone_golem_boss', {
      scale: 1.34,
      isBoss: true
    });
    if (glb) return glb;
  } else if (floorNum === 8) {
    const glb = createAnimatedGlbModel('flower_tree_golem_boss', {
      scale: 1.88,
      isBoss: true
    });
    if (glb) return glb;
  } else if (floorNum === 9) {
    const glb = createAnimatedGlbModel('undead_pirate_boss', {
      scale: 1.88,
      isBoss: true
    });
    if (glb) return glb;
  } else if (floorNum === 10) {
    const glb = createAnimatedGlbModel('skeleton_king_boss', {
      scale: 1.62,
      isBoss: true
    });
    if (glb) return glb;
  }
  const mesh = createBossMesh(floorNum);
  mesh.traverse((ch) => { if (ch.isMesh) { ch.userData._canCastShadow = true; ch.castShadow = perfConfig.shadows; ch.receiveShadow = false; } });
  return mesh;
}

function setDuelArenaVisual() {
  floor1Arena.setVisible(false);
  floor2Arena.setVisible(false);
  floor3Arena.setVisible(false);
  floor4Arena.setVisible(false);
  floor5Arena.setVisible(false);
  floor6Arena.setVisible(false);
  floor7Arena.setVisible(false);
  floor8Arena.setVisible(false);
  floor9Arena.setVisible(false);
  floor10Arena.setVisible(false);
  duelArena.setVisible(false);
  arenaGroup.visible = false;
  duelArena.setVisible(true);
  combatVfx.setBrightArenaMode(true);
  scene.background.setHex(0x7cc4fa);
  scene.fog.color.setHex(0xcbe8ff);
  scene.fog.density = 0.0052;
  dirLight.color.setHex(0xf4f9ff);
  dirLight.intensity = 1.55;
}

function setCombatArenaVisual(floorNum, isBoss = false, dungeonId = null) {
  duelArena.setVisible(false);
  combatVfx.setBrightArenaMode(false);
  const useFloor1Field = floorNum === 1;
  const useFloor2Field = floorNum === 2;
  const useFloor3Field = floorNum === 3;
  const useFloor4Field = floorNum === 4;
  const useFloor5Field = floorNum === 5;
  const useFloor6Field = floorNum === 6;
  const useFloor7Field = floorNum === 7;
  const useFloor8Field = floorNum === 8;
  const useFloor9Field = floorNum === 9;
  const useFloor10Field = floorNum === 10;
  floor1Arena.setVisible(useFloor1Field);
  const f2Variant = isBoss ? 'boss' : '2-2';
  floor2Arena.setVisible(useFloor2Field, f2Variant);
  floor3Arena.setVisible(useFloor3Field, isBoss ? 'boss' : 'dungeon');
  floor4Arena.setVisible(useFloor4Field, isBoss ? 'boss' : 'dungeon');
  floor5Arena.setVisible(useFloor5Field, isBoss ? 'boss' : 'dungeon');
  floor6Arena.setVisible(useFloor6Field, isBoss ? 'boss' : 'dungeon');
  floor7Arena.setVisible(useFloor7Field, isBoss ? 'boss' : 'dungeon');
  floor8Arena.setVisible(useFloor8Field, isBoss ? 'boss' : 'dungeon');
  floor9Arena.setVisible(useFloor9Field, isBoss ? 'boss' : 'dungeon');
  floor10Arena.setVisible(useFloor10Field, isBoss ? 'boss' : 'dungeon');
  arenaGroup.visible = !useFloor1Field && !useFloor2Field && !useFloor3Field && !useFloor4Field && !useFloor5Field && !useFloor6Field && !useFloor7Field && !useFloor8Field && !useFloor9Field && !useFloor10Field;
  if (useFloor1Field) {
    scene.background.setHex(isBoss ? 0x628ec2 : 0x7cb9eb);
    scene.fog.color.setHex(isBoss ? 0x89aecf : 0xb3daf5);
    scene.fog.density = 0.0085;
    dirLight.color.setHex(isBoss ? 0xffe4c4 : 0xfff5dc);
    dirLight.intensity = 1.55;
  } else if (useFloor2Field) {
    if (isBoss) {
      scene.background.setHex(0x3a1418);
      scene.fog.color.setHex(0x4c1b1d);
      scene.fog.density = 0.0115;
      dirLight.color.setHex(0xffb48a);
      dirLight.intensity = 1.48;
    } else {
      scene.background.setHex(0x7c3624);
      scene.fog.color.setHex(0x9a4a30);
      scene.fog.density = 0.0092;
      dirLight.color.setHex(0xffdfb8);
      dirLight.intensity = 1.55;
    }
  } else if (useFloor3Field) {
    if (isBoss) {
      // Floor 3 Boss: Modest Twilight Mossy Rune-Stone Courtyard (clear moonlit visibility)
      scene.background.setHex(0x232233);
      scene.fog.color.setHex(0x2f2d42);
      scene.fog.density = 0.0092;
      dirLight.color.setHex(0xe8e4f8);
      dirLight.intensity = 1.54;
    } else {
      // 3-1 Dungeon: Steady Volcanic Magma Terrain (warm ember sky, clear basalt visibility)
      scene.background.setHex(0x36140d);
      scene.fog.color.setHex(0x4d1d12);
      scene.fog.density = 0.0096;
      dirLight.color.setHex(0xffc294);
      dirLight.intensity = 1.58;
    }
  } else if (useFloor4Field) {
    if (isBoss) {
      // Floor 4 Boss: Iron Mace Warlord's Fighting Pit (dusk iron-amber torchlight)
      scene.background.setHex(0x2b1d18);
      scene.fog.color.setHex(0x3c2720);
      scene.fog.density = 0.0094;
      dirLight.color.setHex(0xffcfa6);
      dirLight.intensity = 1.56;
    } else {
      // 4-1 Dungeon: Orc Badlands Outpost (warm late-afternoon ochre wasteland)
      scene.background.setHex(0x6d4a30);
      scene.fog.color.setHex(0x8a6142);
      scene.fog.density = 0.0086;
      dirLight.color.setHex(0xffe6c2);
      dirLight.intensity = 1.60;
    }
  } else if (useFloor5Field) {
    if (isBoss) {
      // Floor 5 Boss: Ashen Troll's Sealed Ruin Altar (crisp misty teal-indigo moonlight)
      scene.background.setHex(0x1b2430);
      scene.fog.color.setHex(0x263442);
      scene.fog.density = 0.0092;
      dirLight.color.setHex(0xd6f4f0);
      dirLight.intensity = 1.62;
    } else {
      // 5-1 Dungeon: Ashen Mist Graveyard (moonlit slate mist, high readability)
      scene.background.setHex(0x27323d);
      scene.fog.color.setHex(0x364452);
      scene.fog.density = 0.0088;
      dirLight.color.setHex(0xe2f3ff);
      dirLight.intensity = 1.62;
    }
  } else if (useFloor6Field) {
    if (isBoss) {
      // Floor 6 Boss: Heart of the World Tree Sanctuary (luminous emerald-gold canopy twilight)
      scene.background.setHex(0x182e23);
      scene.fog.color.setHex(0x224030);
      scene.fog.density = 0.0088;
      dirLight.color.setHex(0xe8ffd8);
      dirLight.intensity = 1.64;
    } else {
      // 6-1 Dungeon: Ancient World Tree Forest (warm sunlit emerald canopy clearing)
      scene.background.setHex(0x2c4f35);
      scene.fog.color.setHex(0x3b6845);
      scene.fog.density = 0.0084;
      dirLight.color.setHex(0xf4ffd8);
      dirLight.intensity = 1.66;
    }
  } else if (useFloor7Field) {
    if (isBoss) {
      // Floor 7 Boss: Bone-Mud Abyssal Basin (amber-ash twilight, crisp bone visibility)
      scene.background.setHex(0x251f1d);
      scene.fog.color.setHex(0x362d2a);
      scene.fog.density = 0.0088;
      dirLight.color.setHex(0xf8eee0);
      dirLight.intensity = 1.64;
    } else {
      // 7-1 Dungeon: Lava Furnace Rift (smoldering volcanic amber glow)
      scene.background.setHex(0x331c17);
      scene.fog.color.setHex(0x4a261c);
      scene.fog.density = 0.0086;
      dirLight.color.setHex(0xffdfc2);
      dirLight.intensity = 1.68;
    }
  } else if (useFloor8Field) {
    if (isBoss) {
      // Floor 8 Boss: Blooming Ancient Greenhouse Sanctuary (sunlit rose-emerald garden glow)
      scene.background.setHex(0x2d3f35);
      scene.fog.color.setHex(0x3f574a);
      scene.fog.density = 0.0076;
      dirLight.color.setHex(0xfff1f5);
      dirLight.intensity = 1.72;
    } else {
      // 8-1 Dungeon: Ancient Bog Moss Marsh (misty emerald-teal bog light)
      scene.background.setHex(0x1b322b);
      scene.fog.color.setHex(0x27473d);
      scene.fog.density = 0.0086;
      dirLight.color.setHex(0xd8fff2);
      dirLight.intensity = 1.66;
    }
  } else if (useFloor9Field) {
    if (isBoss) {
      // Floor 9 Boss: Cursed Ghost Galleon Deck (moonlit stormy sea & ghostly cyan-gold glow)
      scene.background.setHex(0x10222f);
      scene.fog.color.setHex(0x183446);
      scene.fog.density = 0.0080;
      dirLight.color.setHex(0xd8f5ff);
      dirLight.intensity = 1.70;
    } else {
      // 9-1 Dungeon: Sunken Ghost Ship Pier (deep abyssal sea mist)
      scene.background.setHex(0x122630);
      scene.fog.color.setHex(0x1c3a47);
      scene.fog.density = 0.0086;
      dirLight.color.setHex(0xcffafe);
      dirLight.intensity = 1.66;
    }
  } else if (useFloor10Field) {
    if (isBoss) {
      // Floor 10 Boss: Throne Hall of the Immortal Skeleton Lord (regal necromantic violet-gold hall)
      scene.background.setHex(0x160f24);
      scene.fog.color.setHex(0x231738);
      scene.fog.density = 0.0078;
      dirLight.color.setHex(0xe9d5ff);
      dirLight.intensity = 1.72;
    } else {
      // 10-1 Dungeon: Ancient Underground Crypt (cool slate & ghostly lavender haze)
      scene.background.setHex(0x171422);
      scene.fog.color.setHex(0x252036);
      scene.fog.density = 0.0085;
      dirLight.color.setHex(0xddd6fe);
      dirLight.intensity = 1.66;
    }
  } else {
    scene.background.setHex(0x090f1d);
    scene.fog.color.setHex(0x090f1d);
    scene.fog.density = 0.022;
    dirLight.color.setHex(0xffffff);
    dirLight.intensity = 1.3;
  }
}
let activeTownStation = null;
const _townProjVec = new THREE.Vector3();
const _townWorldVec = new THREE.Vector3();
const townLabelElements = new Map();

function initTownStationLabels() {
  const layer = document.getElementById('town-labels-layer');
  if (!layer) return;
  layer.innerHTML = '';
  townLabelElements.clear();

  townWorld.stations.forEach((st) => {
    if (st.hasBuiltInSign) return;
    const tag = document.createElement('div');
    tag.className = 'town-npc-tag';
    tag.dataset.stationId = st.id;
    tag.dataset.theme = st.theme || 'shop';
    tag.style.display = 'none';

    tag.innerHTML = `
      <div class="town-npc-emblem">
        <span>${st.icon}</span>
        <span class="town-npc-dot hidden" data-tag-dot="${st.id}">!</span>
      </div>
      <div class="town-npc-name">${st.label}</div>
    `;

    tag.addEventListener('click', (e) => {
      e.stopPropagation();
      if (state.mode === 'town' && !isAnyModalOpen()) {
        interactWithTownStation(st);
      }
    });

    layer.appendChild(tag);
    townLabelElements.set(st.id, tag);
  });
}

function interactWithTownStation(st) {
  if (!st) return;
  resetMovementInput();
  if (st.comingSoon) {
    if (st.id === 'arena') {
      showToast('🚧 PvP 결투장은 현재 준비중입니다! (추후 업데이트 예정)');
    } else if (st.id === 'market') {
      showToast('🚧 유저 거래소는 현재 준비중입니다! (추후 업데이트 예정)');
    } else {
      showToast(`🚧 ${st.label} 콘텐츠는 현재 준비중입니다!`);
    }
    return;
  }
  openTownMenuAction(st.id);
}

function updateTownProximityAndLabels(modalOpen) {
  const interactBtn = document.getElementById('btn-town-interact');
  const layer = document.getElementById('town-labels-layer');

  if (state.mode !== 'town' || modalOpen) {
    activeTownStation = null;
    if (interactBtn) interactBtn.classList.add('hidden');
    if (layer) layer.style.display = 'none';
    return;
  }

  if (layer) layer.style.display = 'block';
  const nearest = townWorld.getNearestStation(state.player);
  const prevId = activeTownStation ? activeTownStation.id : null;
  activeTownStation = nearest;

  // Update Bottom-Right Proximity Action Button
  if (interactBtn) {
    if (nearest) {
      if (prevId !== nearest.id || interactBtn.classList.contains('hidden')) {
        interactBtn.dataset.theme = nearest.theme || 'shop';
        const ic = document.getElementById('ti-icon');
        const tt = document.getElementById('ti-title');
        const sub = document.getElementById('ti-sub');
        if (ic) ic.textContent = nearest.icon;
        if (tt) tt.textContent = nearest.label;
        if (sub) sub.textContent = nearest.actionText;
        interactBtn.classList.remove('hidden');
      }
    } else {
      interactBtn.classList.add('hidden');
    }
  }

  // Project 3D world anchor points onto 2D screen for each NPC / Building label
  const w = window.innerWidth;
  const h = window.innerHeight;
  const hasQuestAlert = !document.getElementById('quest-dock-badge')?.classList.contains('hidden');
  const hasGuildAlert = !document.getElementById('guild-alert-badge')?.classList.contains('hidden');
  const hasShopAlert = !document.getElementById('shop-fresh-badge')?.classList.contains('hidden');
  const hasSkillAlert = Boolean(save && ((save.statPoints || 0) > 0 || (save.skillPoints || 0) > 0));
  const hasPartyAlert = hasPartyBoardAlert(save);

  townWorld.stations.forEach((st) => {
    const tag = townLabelElements.get(st.id);
    if (!tag) return;

    _townWorldVec.set(st.labelX, st.labelY, st.labelZ);
    _townProjVec.copy(_townWorldVec).project(camera);

    const inFront = _townProjVec.z > -1 && _townProjVec.z < 1;
    const inBounds = Math.abs(_townProjVec.x) <= 1.12 && Math.abs(_townProjVec.y) <= 1.12;
    if (!inFront || !inBounds) {
      tag.style.display = 'none';
      return;
    }

    const sx = (_townProjVec.x * 0.5 + 0.5) * w;
    const sy = (-_townProjVec.y * 0.5 + 0.5) * h;
    const camDist = camera.position.distanceTo(_townWorldVec);
    const isNear = Boolean(nearest && nearest.id === st.id);
    const scale = isNear
      ? 1.04
      : Math.max(0.72, Math.min(1.0, 17.5 / Math.max(9.0, camDist)));

    tag.style.display = 'flex';
    tag.style.transform = `translate3d(${sx.toFixed(1)}px, ${sy.toFixed(1)}px, 0) translate(-50%, -100%) scale(${scale.toFixed(3)})`;
    tag.style.opacity = isNear ? '1' : String(Math.max(0.58, Math.min(0.96, 26 / Math.max(10, camDist))).toFixed(2));
    tag.classList.toggle('active', isNear);

    const dot = tag.querySelector(`[data-tag-dot="${st.id}"]`);
    if (dot) {
      const showDot =
        (st.id === 'quest' && hasQuestAlert) ||
        (st.id === 'guild' && hasGuildAlert) ||
        (st.id === 'shop' && hasShopAlert) ||
        (st.id === 'skills' && hasSkillAlert) ||
        (st.id === 'partyboard' && hasPartyAlert);
      dot.classList.toggle('hidden', !showDot);
    }
  });
}

initTownStationLabels();

let attackHoldActive = false;
let guardHoldActive = false;

function resetMovementInput() {
  joy.active = false;
  joy.touchId = null;
  joy.dx = 0;
  joy.dz = 0;
  attackHoldActive = false;
  guardHoldActive = false;
  const atkBtn = document.getElementById('btn-attack');
  if (atkBtn) atkBtn.classList.remove('holding');
  const guardBtn = document.getElementById('btn-guard');
  if (guardBtn) guardBtn.classList.remove('guarding');
  if (joyStick) joyStick.style.transform = 'translate(0px, 0px)';
  Object.keys(keys).forEach((k) => { keys[k] = false; });
  if (state?.player) {
    state.player.dashTimer = 0;
    state.player.faceLockTimer = 0;
    state.player.swingTimer = 0;
    state.player.skillLockTimer = 0;
    state.player.guardTimer = 0;
    state.player.guardElapsed = 0;
    state.player.parryWindowTimer = 0;
    const gCtrlRst = state.player.mesh?.userData?.animCtrl;
    if (gCtrlRst && typeof gCtrlRst.cancelGuard === 'function') gCtrlRst.cancelGuard();
    state.pendingSkillEvents = [];
  }
}

function isAnyModalOpen() {
  return Array.from(document.querySelectorAll('.modal')).some((m) => !m.classList.contains('hidden'));
}

function setTownEnvironment(isTown) {
  townWorld.setVisible(isTown);
  floor1Arena.setVisible(false);
  floor2Arena.setVisible(false);
  floor3Arena.setVisible(false);
  floor4Arena.setVisible(false);
  floor5Arena.setVisible(false);
  floor6Arena.setVisible(false);
  floor7Arena.setVisible(false);
  floor8Arena.setVisible(false);
  floor9Arena.setVisible(false);
  floor10Arena.setVisible(false);
  duelArena.setVisible(false);
  combatVfx.setBrightArenaMode(false);
  arenaGroup.visible = !isTown;
  const uiLayer = document.getElementById('ui-layer');
  const combatCtrl = document.getElementById('combat-controls');
  const qDrawer = document.getElementById('quick-drawer');
  const labelsLayer = document.getElementById('town-labels-layer');
  const interactBtn = document.getElementById('btn-town-interact');
  applyTownCameraFov(isTown);

  if (isTown) {
    scene.background.setHex(0x6bbcf5);
    scene.fog.color.setHex(0xd6edff);
    scene.fog.density = 0.0022;
    dirLight.color.setHex(0xfff5dc);
    dirLight.intensity = 1.6;
    if (uiLayer) uiLayer.classList.add('town-3d-active');
    if (combatCtrl) {
      combatCtrl.classList.remove('hidden');
      combatCtrl.classList.add('town-move-only');
    }
    cancelPlayerGuard(0);
    const guardBtnTown = document.getElementById('btn-guard');
    if (guardBtnTown) {
      guardBtnTown.classList.add('hidden');
      guardBtnTown.style.display = 'none';
    }
    if (qDrawer) qDrawer.classList.remove('hidden');
    if (labelsLayer) labelsLayer.style.display = 'block';
  } else {
    scene.background.setHex(0x090f1d);
    scene.fog.color.setHex(0x090f1d);
    scene.fog.density = 0.022;
    dirLight.color.setHex(0xffffff);
    dirLight.intensity = 1.3;
    townCam.dragging = false;
    townCam.touchId = null;
    activeTownStation = null;
    if (uiLayer) uiLayer.classList.remove('town-3d-active');
    if (combatCtrl) combatCtrl.classList.remove('town-move-only');
    const guardBtnCombat = document.getElementById('btn-guard');
    if (guardBtnCombat) {
      guardBtnCombat.classList.remove('hidden');
      guardBtnCombat.style.display = '';
    }
    if (qDrawer) {
      qDrawer.classList.add('hidden');
      qDrawer.classList.remove('open');
      if (typeof setQuickToggleArrowState === 'function') setQuickToggleArrowState(false);
    }
    if (labelsLayer) labelsLayer.style.display = 'none';
    if (interactBtn) interactBtn.classList.add('hidden');
  }
}

// --- Runtime State ---
const state = {
  mode: 'char_select',
  combatType: 'boss',
  selectedCharId: account.lastCharId || (account.characters[0]?.id || null),
  createJobId: 'warrior',
  previewMesh: null,
  currentFloor: 1,
  currentDungeon: null,
  dungeonWave: 0,
  dungeonWaveDelay: 0,
  combatEngaged: true,
  enemyWakeTimer: 0,
  dungeonLoot: [],
  dungeonConsumables: [],
  dungeonMaterials: [],
  dungeonExp: 0,
  dungeonCol: 0,
  mobs: [],
  pendingSkillEvents: [],
  patchTab: 'notes',
  saoMenuTab: 'profile',
  pendingAiEntry: null,
  roomCode: Math.random().toString(36).substring(2, 6).toUpperCase(),
  player: {
    x: 0, z: 4, rotY: Math.PI,
    hp: 1000, maxHp: 1000,
    mp: 120, maxMp: 120,
    shield: 0, shieldTimer: 0, downed: false,
    invulnTimer: 0, dodgeCd: 0, guardCd: 0, guardTimer: 0, guardElapsed: 0, parryWindowTimer: 0, sk1Cd: 0, sk2Cd: 0, atkCd: 0, potionCd: 0,
    dashTimer: 0, dashDuration: 0.24, dashDist: 2.35, dashDirX: 0, dashDirZ: 0, dashSparkDone: false,
    faceLockTimer: 0,
    activeBuffs: {},
    swingTimer: 0, reviveProgress: 0, mesh: null
  },
  allies: [],
  remotePeers: {},
  boss: null,
  totems: [],
  telegraphs: [],
  projectiles: [],
  f8SafeZones: [],
  f8PollenZones: [],
  f8PetalOrbits: [],
  f9Maelstroms: [],
  f9AnchorDrops: [],
  f10BoneCages: [],
  f10ClockBlades: [],
  duel: null,
  hitstopTimer: 0,
  shakeTimer: 0,
  victoryPending: null,
  victoryDelay: 0
};

// Initialize Dedicated Modules (Inventory, Skills, Forge)
initWeaponIconRenderer(() => save);
initInventoryUI({
  getSave: () => save,
  getPlayerStats,
  getEffectiveItemValues,
  generateLootItem,
  useConsumableNow: (itemId) => {
    if (CONSUMABLE_ITEMS?.[itemId]?.isFloorGearBox) {
      return openFloorGearGiftBox(save, itemId);
    }
    return useConsumableItem(save, state.player, itemId, {
      onStatChange: () => { syncPlayerMaxHp(); updateHud(); },
      spawnText: spawnFloatingText,
      showToast,
      persistSave
    });
  },
  persistSave,
  rebuildPlayerMesh,
  syncPlayerMaxHp,
  updateHud,
  showToast,
  closeAllModals,
  formatStatBadges,
  openForgeForItem: (itemUid) => {
    closeAllModals();
    window.dispatchEvent(new Event('sao-forge-reset-dismantle'));
    openForgeModal(itemUid);
  },
  openShopForPets: () => {
    closeAllModals();
    safeOpenShopModal('pets');
  }
});

initSkillsUI({
  getSave: () => save,
  getPlayerStats,
  persistSave,
  rebuildPlayerMesh,
  syncPlayerMaxHp,
  updateHud,
  showToast,
  closeAllModals,
  openInventoryStats: () => openInventoryModal('stats')
});

initForgeUI({
  getSave: () => save,
  getEffectiveItemValues,
  generateLootItem,
  persistSave,
  syncPlayerMaxHp,
  updateHud,
  showToast,
  closeAllModals
});

initQuestsUI({
  getSave: () => save,
  persistSave,
  updateHud,
  showToast,
  closeAllModals,
  openTowerModal: () => {
    renderTowerModal();
    document.getElementById('modal-tower').classList.remove('hidden');
  }
});

initShopUI({
  getSave: () => save,
  getEffectiveItemValues,
  generateLootItem,
  syncPlayerMaxHp,
  persistSave,
  updateHud,
  showToast,
  closeAllModals,
  openInventoryForPets: () => {
    closeAllModals();
    openInventoryModal('pets');
  }
});

initGuildUI({
  getSave: () => save,
  persistSave,
  syncPlayerMaxHp,
  updateHud,
  showToast,
  closeAllModals
});

const _peerProjVec = new THREE.Vector3();

function lerpAngle(cur, target, t) {
  let diff = ((target - cur + Math.PI * 3) % (Math.PI * 2)) - Math.PI;
  return cur + diff * t;
}

function removeRemotePeer(key) {
  const p = state.remotePeers[key];
  if (!p) return;
  if (p.mesh) scene.remove(p.mesh);
  if (p.labelEl) p.labelEl.remove();
  delete state.remotePeers[key];
}

function clearAllRemotePeers() {
  Object.keys(state.remotePeers).forEach(removeRemotePeer);
}

const _mobProjVec = new THREE.Vector3();

const _bossSideProjVec = new THREE.Vector3();

function removeMobHpBar(mob) {
  if (!mob) return;
  if (mob.hpBarEl) { mob.hpBarEl.remove(); mob.hpBarEl = null; }
  if (mob.saoSideEl) { mob.saoSideEl.remove(); mob.saoSideEl = null; }
}

function removeBossWorldHud(bossObj) {
  if (!bossObj) return;
  if (bossObj.overheadEl) { bossObj.overheadEl.remove(); bossObj.overheadEl = null; }
  if (bossObj.saoSideEl) { bossObj.saoSideEl.remove(); bossObj.saoSideEl = null; }
}

function clearAllMobHpBars() {
  state.mobs.forEach(removeMobHpBar);
  removeBossWorldHud(state.boss);
  const layer = document.getElementById('floating-layer');
  if (layer) {
    layer.querySelectorAll('.mob-hp-bar, .sao-boss-overhead, .sao-boss-sidebars').forEach((el) => el.remove());
  }
}

function createSaoBossWorldWidgets(name, barCount, isMidBoss) {
  const layer = document.getElementById('floating-layer');
  if (!layer) return null;

  const overheadEl = document.createElement('div');
  overheadEl.className = 'sao-boss-overhead';
  overheadEl.style.display = 'none';
  overheadEl.innerHTML = `
    <div class="sao-boss-cursor"></div>
    <div class="sao-boss-world-name">${name}</div>
  `;
  layer.appendChild(overheadEl);

  const sideEl = document.createElement('div');
  sideEl.className = `sao-boss-sidebars${isMidBoss ? ' midboss' : ''}`;
  sideEl.style.display = 'none';
  let barsHtml = '';
  for (let b = 0; b < barCount; b++) {
    barsHtml += `<div class="sao-side-bar-track b-idx-${b}"><div class="sao-side-bar-fill"></div></div>`;
  }
  sideEl.innerHTML = barsHtml;
  layer.appendChild(sideEl);

  return {
    overheadEl,
    sideEl,
    tracks: Array.from(sideEl.querySelectorAll('.sao-side-bar-track')),
    fills: Array.from(sideEl.querySelectorAll('.sao-side-bar-fill'))
  };
}

function syncSaoSideBars(widgets, hp, maxHp, barCount) {
  if (!widgets) return;
  const safeMax = Math.max(1, maxHp);
  const safeHp = Math.max(0, hp);
  const ratio = safeHp / safeMax;
  const barSize = safeMax / barCount;

  // Color shifts as overall boss HP drops (Classic SAO green -> yellow -> orange -> red)
  let toneCls = '';
  if (ratio <= 0.25) toneCls = 'tone-red';
  else if (ratio <= 0.50) toneCls = 'tone-orange';
  else if (ratio <= 0.72) toneCls = 'tone-yellow';

  // Top bar (index 0) drains first, bottom bar (index barCount-1) drains last
  for (let i = 0; i < barCount; i++) {
    const barFloorHp = (barCount - 1 - i) * barSize;
    const inBarRatio = Math.max(0, Math.min(1, (safeHp - barFloorHp) / barSize));
    const pct = Math.round(inBarRatio * 100);
    const track = widgets.tracks[i];
    const fill = widgets.fills[i];
    if (track) track.classList.toggle('depleted', pct <= 0);
    if (fill) {
      fill.style.width = `${pct}%`;
      fill.className = `sao-side-bar-fill ${toneCls}`.trim();
    }
  }
}

function ensureMobHpBar(mob) {
  if (mob.isMidBoss) {
    if (mob.hpBarEl && mob.saoSideEl) return mob.hpBarEl;
    const widgets = createSaoBossWorldWidgets(mob.name || '중간보스', 2, true);
    if (!widgets) return null;
    mob.hpBarEl = widgets.overheadEl;
    mob.saoSideEl = widgets.sideEl;
    mob.saoWidgets = widgets;
    mob.hpVisible = false;
    mob.lastHpVal = -1;
    return mob.hpBarEl;
  }
  if (mob.hpBarEl) return mob.hpBarEl;
  const layer = document.getElementById('floating-layer');
  if (!layer) return null;
  const el = document.createElement('div');
  el.className = 'mob-hp-bar';
  el.style.display = 'none';
  el.innerHTML = `<div class="mob-hp-track"><div class="mob-hp-fill" style="width:100%"></div></div>`;
  layer.appendChild(el);
  mob.hpBarEl = el;
  mob.hpFillEl = el.querySelector('.mob-hp-fill');
  mob.hpVisible = false;
  mob.lastHpPct = 100;
  return el;
}

function updateBossWorldHud(bossObj, w, h, modalOpen) {
  if (!bossObj || bossObj.hp <= 0) {
    removeBossWorldHud(bossObj);
    return;
  }
  if (!bossObj.overheadEl || !bossObj.saoSideEl) {
    const widgets = createSaoBossWorldWidgets(bossObj.data?.name || 'BOSS', 4, false);
    if (!widgets) return;
    bossObj.overheadEl = widgets.overheadEl;
    bossObj.saoSideEl = widgets.sideEl;
    bossObj.saoWidgets = widgets;
    bossObj.hudVisible = false;
    bossObj.lastHpVal = -1;
  }

  if (modalOpen || (bossObj.stealthTimer || 0) > 0 || bossObj.isStealthed) {
    if (bossObj.hudVisible) {
      bossObj.overheadEl.style.display = 'none';
      bossObj.saoSideEl.style.display = 'none';
      bossObj.hudVisible = false;
    }
    return;
  }

  const gKey = bossObj.mesh?.userData?.glbKey;
  const hudY = gKey === 'boss_tree_golem' ? 4.15 : (gKey === 'skeleton_king_boss' ? 4.05 : (gKey === 'flower_tree_golem_boss' ? 3.95 : (gKey === 'undead_pirate_boss' ? 3.95 : (gKey === 'bone_golem_boss' ? 3.65 : (gKey === 'ashen_troll' ? 3.45 : (gKey === 'forest_pig' ? 3.55 : (gKey === 'goblin_assassin' ? 2.75 : 3.15)))))));
  _mobProjVec.set(bossObj.x, hudY, bossObj.z).project(camera);
  _bossSideProjVec.set(bossObj.x, hudY + 0.10, bossObj.z).project(camera);

  if (_mobProjVec.z > -1 && _mobProjVec.z < 1) {
    const hx = ((_mobProjVec.x * 0.5 + 0.5) * w) | 0;
    const hy = ((-_mobProjVec.y * 0.5 + 0.5) * h) | 0;
    const sxRaw = ((_bossSideProjVec.x * 0.5 + 0.5) * w) | 0;
    const sy = ((-_bossSideProjVec.y * 0.5 + 0.5) * h) | 0;
    // Place semi-transparent stacked SAO bars up above the boss's head (upper-right), never covering boss body or telegraphs
    const sx = Math.min(w - 78, sxRaw + 34);

    if (!bossObj.hudVisible) {
      bossObj.overheadEl.style.display = 'flex';
      bossObj.saoSideEl.style.display = 'flex';
      bossObj.hudVisible = true;
    }
    bossObj.overheadEl.style.transform = `translate3d(${hx}px, ${hy}px, 0) translate(-50%, -100%)`;
    bossObj.saoSideEl.style.transform = `translate3d(${sx}px, ${Math.max(92, sy - 6)}px, 0) translate(0, -100%)`;

    if (bossObj.lastHpVal !== bossObj.hp) {
      bossObj.lastHpVal = bossObj.hp;
      syncSaoSideBars(bossObj.saoWidgets, bossObj.hp, bossObj.maxHp, 4);
    }
  } else if (bossObj.hudVisible) {
    bossObj.overheadEl.style.display = 'none';
    bossObj.saoSideEl.style.display = 'none';
    bossObj.hudVisible = false;
  }
}

function updateMobHpBarsFrame() {
  if (state.mode !== 'combat') return;
  const w = window.innerWidth;
  const h = window.innerHeight;
  const modalOpen = isAnyModalOpen();

  // Floor Boss SAO World-Space Overhead + Stacked Slanted Side Bars
  if (state.combatType === 'boss' && state.boss) {
    updateBossWorldHud(state.boss, w, h, modalOpen);
    // Render overhead HP bars on Floor 8 Flowers, Floor 9 Powder Kegs & Floor 10 Soul Crystals (state.totems)
    for (let ti = 0; ti < state.totems.length; ti++) {
      const t = state.totems[ti];
      if (!t || (!t.isF8Flower && !t.isF9Keg && !t.isF10Phylactery) || t.hp <= 0) continue;
      if (!t.hpBarEl) {
        const layer = document.getElementById('floating-layer');
        if (layer) {
          const el = document.createElement('div');
          el.className = 'mob-hp-bar';
          el.style.display = 'none';
          const barGrad = t.isF10Phylactery
            ? 'linear-gradient(90deg,#7e22ce,#c084fc,#fde047)'
            : (t.isF9Keg ? 'linear-gradient(90deg,#ea580c,#f97316,#fde047)' : 'linear-gradient(90deg,#ec4899,#f472b6,#fde047)');
          el.innerHTML = `<div class="mob-hp-track"><div class="mob-hp-fill" style="width:100%;background:${barGrad}"></div></div>`;
          layer.appendChild(el);
          t.hpBarEl = el;
          t.hpFillEl = el.querySelector('.mob-hp-fill');
          t.hpVisible = false;
        }
      }
      if (t.hpBarEl) {
        if (modalOpen) {
          if (t.hpVisible) { t.hpBarEl.style.display = 'none'; t.hpVisible = false; }
        } else {
          _mobProjVec.set(t.x, 2.35, t.z).project(camera);
          if (_mobProjVec.z > -1 && _mobProjVec.z < 1) {
            const sx = ((_mobProjVec.x * 0.5 + 0.5) * w) | 0;
            const sy = ((-_mobProjVec.y * 0.5 + 0.5) * h) | 0;
            if (!t.hpVisible) { t.hpBarEl.style.display = 'flex'; t.hpVisible = true; }
            t.hpBarEl.style.transform = `translate3d(${sx}px, ${sy}px, 0) translate(-50%, -100%)`;
            const pct = Math.max(0, Math.min(100, Math.round((t.hp / Math.max(1, t.maxHp)) * 100)));
            if (t.hpFillEl) t.hpFillEl.style.width = `${pct}%`;
          } else if (t.hpVisible) {
            t.hpBarEl.style.display = 'none'; t.hpVisible = false;
          }
        }
      }
    }
  }

  if (state.combatType !== 'dungeon' && state.combatType !== 'boss') return;

  for (let i = 0; i < state.mobs.length; i++) {
    const m = state.mobs[i];
    if (!m || m.hp <= 0) {
      if (m) removeMobHpBar(m);
      continue;
    }
    const el = ensureMobHpBar(m);
    if (!el) continue;
    if (modalOpen) {
      if (m.hpVisible) {
        el.style.display = 'none';
        if (m.saoSideEl) m.saoSideEl.style.display = 'none';
        m.hpVisible = false;
      }
      continue;
    }

    const headY = m.isMidBoss ? 2.55 : 1.85;
    _mobProjVec.set(m.x, headY, m.z).project(camera);
    if (_mobProjVec.z > -1 && _mobProjVec.z < 1) {
      const sx = ((_mobProjVec.x * 0.5 + 0.5) * w) | 0;
      const sy = ((-_mobProjVec.y * 0.5 + 0.5) * h) | 0;
      if (!m.hpVisible) {
        el.style.display = 'flex';
        if (m.saoSideEl) m.saoSideEl.style.display = 'flex';
        m.hpVisible = true;
      }
      el.style.transform = `translate3d(${sx}px, ${sy}px, 0) translate(-50%, -100%)`;

      if (m.isMidBoss && m.saoSideEl && m.saoWidgets) {
        _bossSideProjVec.set(m.x, 2.65, m.z).project(camera);
        const sideXRaw = ((_bossSideProjVec.x * 0.5 + 0.5) * w) | 0;
        const sideY = ((-_bossSideProjVec.y * 0.5 + 0.5) * h) | 0;
        const sideX = Math.min(w - 70, sideXRaw + 28);
        m.saoSideEl.style.transform = `translate3d(${sideX}px, ${Math.max(92, sideY - 4)}px, 0) translate(0, -100%)`;
        if (m.lastHpVal !== m.hp) {
          m.lastHpVal = m.hp;
          syncSaoSideBars(m.saoWidgets, m.hp, m.maxHp, 2);
        }
      } else {
        const pct = Math.max(0, Math.min(100, Math.round((m.hp / Math.max(1, m.maxHp)) * 100)));
        if (m.hpFillEl && pct !== m.lastHpPct) {
          m.lastHpPct = pct;
          m.hpFillEl.style.width = `${pct}%`;
        }
      }
    } else if (m.hpVisible) {
      el.style.display = 'none';
      if (m.saoSideEl) m.saoSideEl.style.display = 'none';
      m.hpVisible = false;
    }
  }
}

function ensurePeerLabel(peer, isHostPeer) {
  if (peer.labelEl) return peer.labelEl;
  const layer = document.getElementById('floating-layer');
  if (!layer) return null;
  const el = document.createElement('div');
  el.className = 'peer-nameplate';
  el.style.display = 'none';
  el.innerHTML = `
    <span class="peer-np-name ${isHostPeer ? 'host' : ''}">${isHostPeer ? '👑 ' : ''}${peer.name}</span>
    <div class="peer-np-hp-track"><div class="peer-np-hp-fill" style="width:100%"></div></div>
  `;
  layer.appendChild(el);
  peer.labelEl = el;
  return el;
}

function updateRemotePeersFrame(dt) {
  const nowMs = Date.now();
  const w = window.innerWidth;
  const h = window.innerHeight;
  const modalOpen = isAnyModalOpen();

  Object.entries(state.remotePeers).forEach(([key, peer]) => {
    if (!peer || !peer.mesh) return;

    // Remove peers who left our current mode (town <-> combat) or timed out
    if ((peer.mode && peer.mode !== state.mode) || (peer.lastSeen && nowMs - peer.lastSeen > 7000)) {
      removeRemotePeer(key);
      return;
    }

    // Velocity dead-reckoning (predict smooth path between packets, dampened after 0.35s)
    const sincePkt = (nowMs - (peer.lastSeen || nowMs)) / 1000;
    const damp = sincePkt < 0.35 ? 1.0 : Math.max(0, 1 - (sincePkt - 0.35) * 3.5);
    if (typeof peer.vx === 'number' && typeof peer.vz === 'number') {
      peer.tx += peer.vx * dt * damp;
      peer.tz += peer.vz * dt * damp;
    }

    const prevX = peer.x, prevZ = peer.z;
    const alpha = Math.min(1, dt * 16);
    peer.x += (peer.tx - peer.x) * alpha;
    peer.z += (peer.tz - peer.z) * alpha;
    peer.rotY = lerpAngle(peer.rotY || 0, peer.tRotY ?? peer.rotY ?? 0, Math.min(1, dt * 16));

    const speedNow = Math.hypot(peer.x - prevX, peer.z - prevZ) / Math.max(0.001, dt);
    const velSpeed = Math.hypot(peer.vx || 0, peer.vz || 0) * damp;
    const moveSpd = Math.max(speedNow, velSpeed);

    peer.mesh.position.set(peer.x, 0, peer.z);
    peer.mesh.rotation.y = peer.rotY;

    const rCtrl = peer.mesh.userData?.animCtrl;
    if (rCtrl) {
      peer.mesh.rotation.z = 0;
      rCtrl.downed = Boolean(peer.downed);
      if (moveSpd > 3.2 && !peer.downed) rCtrl.setLocomotion('run', 1.12);
      else if (moveSpd > 0.45 && !peer.downed) rCtrl.setLocomotion('walk', 1.2);
      else rCtrl.setLocomotion('idle', 1.0);
      rCtrl.update(dt);
    } else {
      peer.mesh.rotation.z = peer.downed ? Math.PI / 2 : 0;
    }

    // Update 3D-projected nameplate + HP bar
    const el = peer.labelEl;
    if (el) {
      if (modalOpen) {
        el.style.display = 'none';
      } else {
        _peerProjVec.set(peer.x, 2.25, peer.z).project(camera);
        if (_peerProjVec.z > -1 && _peerProjVec.z < 1) {
          const sx = (_peerProjVec.x * 0.5 + 0.5) * w;
          const sy = (-_peerProjVec.y * 0.5 + 0.5) * h;
          el.style.display = 'flex';
          el.style.transform = `translate3d(${sx.toFixed(1)}px, ${sy.toFixed(1)}px, 0) translate(-50%, -100%)`;
          const hpTrack = el.querySelector('.peer-np-hp-track');
          if (hpTrack) hpTrack.style.display = state.mode === 'combat' ? 'block' : 'none';
          const fill = el.querySelector('.peer-np-hp-fill');
          if (fill) {
            const pct = Math.max(0, Math.min(100, ((peer.hp || 0) / Math.max(1, peer.maxHp || 1)) * 100));
            fill.style.width = `${pct}%`;
            fill.classList.toggle('low', pct < 35);
          }
        } else {
          el.style.display = 'none';
        }
      }
    }
  });
}

function buildHostWorldSnapshot() {
  if (state.combatType === 'dungeon') {
    return {
      ct: 'dungeon',
      w: state.dungeonWave || 1,
      mobs: state.mobs.map((m) => ({
        id: m.id,
        x: Number(m.x.toFixed(2)),
        z: Number(m.z.toFixed(2)),
        r: Number((m.rotY || 0).toFixed(2)),
        hp: Math.round(m.hp),
        mhp: Math.round(m.maxHp),
        mb: Boolean(m.isMidBoss),
        kind: m.mobKind || '',
        el: m.element || 'none',
        st: Math.round(m.stagger || 0),
        stT: Number((m.staggeredTimer || 0).toFixed(2)),
        aSeq: m.atkSeq || 0,
        aVar: m.atkVar || 0
      }))
    };
  }
  if (state.boss) {
    const b = state.boss;
    return {
      ct: 'boss',
      boss: {
        x: Number(b.x.toFixed(2)),
        z: Number(b.z.toFixed(2)),
        r: Number((b.rotY || 0).toFixed(2)),
        hp: Math.round(b.hp),
        mhp: Math.round(b.maxHp),
        st: Math.round(b.stagger || 0),
        stT: Number((b.staggeredTimer || 0).toFixed(2)),
        p2: Boolean(b.phase2),
        cs: Boolean(b.castingSpecial),
        stlh: Boolean((b.stealthTimer || 0) > 0),
        sh: Math.round(b.shield || 0),
        msh: Math.round(b.maxShield || 0)
      },
      mobs: state.mobs.map((m) => ({
        id: m.id, name: m.name, x: Number(m.x.toFixed(2)), z: Number(m.z.toFixed(2)),
        r: Number((m.rotY || 0).toFixed(2)), hp: Math.round(m.hp), mhp: Math.round(m.maxHp),
        mb: Boolean(m.isMidBoss), kind: m.mobKind || '', el: m.element || 'none',
        st: Math.round(m.stagger || 0), stT: Number((m.staggeredTimer || 0).toFixed(2)),
        aSeq: m.atkSeq || 0, aVar: m.atkVar || 0
      }))
    };
  }
  return null;
}

function applyClientWorldSnapshot(ws) {
  if (!ws || state.mode !== 'combat' || !isOnlineClient(save)) return;

  if (ws.ct === 'dungeon' && state.combatType === 'dungeon' && state.currentDungeon) {
    const dg = state.currentDungeon;
    if (ws.w && ws.w > (state.dungeonWave || 1)) {
      state.dungeonWave = ws.w;
      if (ws.w >= dg.waves.length) {
        setMechanicBanner(`⚠️ WAVE ${ws.w}/${dg.waves.length} — 중간보스 [${dg.midBossName}] 출현!`);
        showToast(`⚠️ 중간보스 [${dg.midBossName}] 출현!`);
      } else {
        setMechanicBanner('');
        showToast(`⚔️ WAVE ${ws.w}/${dg.waves.length} 시작!`);
      }
    }

    const remoteMobs = Array.isArray(ws.mobs) ? ws.mobs : [];
    const seenIds = new Set();

    remoteMobs.forEach((rm) => {
      if (!rm || !rm.id) return;
      seenIds.add(rm.id);
      let m = state.mobs.find((x) => x.id === rm.id);
      if (!m) {
        const mesh = buildMobMesh(dg.floor, Boolean(rm.mb), rm.kind || null);
        mesh.position.set(rm.x, 0, rm.z);
        scene.add(mesh);
        m = {
          id: rm.id,
          name: rm.mb ? dg.midBossName : dg.mobName,
          isMidBoss: Boolean(rm.mb),
          mobKind: rm.kind || null,
          element: rm.el || getSafeDungeonMobElement(dg.floor, Boolean(rm.mb)),
          x: rm.x, z: rm.z, tx: rm.x, tz: rm.z,
          rotY: rm.r || 0, tRotY: rm.r || 0,
          hp: rm.hp, maxHp: rm.mhp || (rm.mb ? dg.midBossHp : dg.mobHp),
          atk: rm.mb ? dg.midBossAtk : dg.mobAtk,
          speed: rm.mb ? 3.25 : 3.55,
          range: rm.mb ? 2.8 : 2.15,
          stagger: rm.st || 0, staggeredTimer: rm.stT || 0,
          lastAtkSeq: rm.aSeq || 0,
          pendingHits: [],
          mesh
        };
        state.mobs.push(m);
      } else {
        if (rm.hp < m.hp && m.mesh?.userData?.animCtrl) {
          m.mesh.userData.animCtrl.triggerHit();
        }
        m.tx = rm.x;
        m.tz = rm.z;
        m.tRotY = rm.r || 0;
        m.hp = rm.hp;
        m.maxHp = rm.mhp || m.maxHp;
        m.stagger = rm.st || 0;
        m.staggeredTimer = rm.stT || 0;

        if ((rm.aSeq || 0) > (m.lastAtkSeq || 0)) {
          m.lastAtkSeq = rm.aSeq;
          const mCtrl = m.mesh?.userData?.animCtrl;
          if (mCtrl) mCtrl.triggerAttack(rm.aVar || 0);
          const hitR = m.isMidBoss ? 3.55 : 2.65;
          if (rm.aVar === 2) {
            m.pendingHits.push({ delay: 0.13, mult: 0.58, radius: hitR });
            m.pendingHits.push({ delay: 0.29, mult: 0.58, radius: hitR });
          } else {
            m.pendingHits.push({ delay: 0.16, mult: rm.aVar === 3 ? 1.1 : 1.0, radius: hitR + (rm.aVar >= 3 ? 0.25 : 0) });
          }
        }
      }
    });

    for (let i = state.mobs.length - 1; i >= 0; i--) {
      const lm = state.mobs[i];
      if (!seenIds.has(lm.id)) {
        removeMobHpBar(lm);
        state.mobs.splice(i, 1);
        combatVfx.addDyingMesh(lm.mesh, { isMidBoss: Boolean(lm.isMidBoss), x: lm.x, z: lm.z });
        grantPersonalMobKillReward(lm);
      }
    }
  } else if (ws.ct === 'boss' && state.combatType === 'boss' && state.boss && ws.boss) {
    const rb = ws.boss;
    const b = state.boss;
    b.tx = rb.x;
    b.tz = rb.z;
    b.tRotY = rb.r || 0;
    b.hp = Math.max(0, rb.hp);
    b.maxHp = rb.mhp || b.maxHp;
    b.stagger = rb.st || 0;
    b.staggeredTimer = rb.stT || 0;
    if (rb.p2 && !b.phase2) {
      b.phase2 = true;
      state.shakeTimer = 0.35;
      if (b.data?.floor === 1) {
        setMechanicBanner('🐗 [광폭 2페이즈] 자이언트 보어가 광폭 돌진 박치기를 개방합니다!');
        showToast('🐗 보스 2페이즈! 광폭 돌진 박치기 개방!');
      } else if (b.data?.floor === 2) {
        setMechanicBanner('🗡️ [2페이즈 각성] 고블린 암살자가 은신 기습을 개방하고 공격 속도가 빨라집니다!');
        showToast('🗡️ 보스 2페이즈! 은신 기습 개방 & 공속 증가!');
      } else {
        setMechanicBanner('❄️ [2페이즈 각성] 빙결 폭풍 패턴 개방!');
        showToast('❄️ 보스 2페이즈 각성!');
      }
    }
    b.castingSpecial = Boolean(rb.cs);
    b.isStealthed = Boolean(rb.stlh);
    if (b.mesh) b.mesh.visible = !b.isStealthed;
    const prevSh = b.shield || 0;
    b.shield = Math.max(0, rb.sh || 0);
    b.maxShield = Math.max(0, rb.msh || 0);
    if (b.shield > 0) {
      if (!b.shieldMesh) {
        if (b.data?.floor === 7) attachBossShieldDome(b, 2.55, 0xe2e8f0, 0xfbbf24, 0xfde68a);
        else attachBossShieldDome(b, 2.75);
      }
      if (b.shieldMesh) {
        b.shieldMesh.position.set(b.x, 0, b.z);
        b.shieldMesh.rotation.y += 0.04;
      }
    } else if (prevSh > 0 || b.shieldMesh) {
      removeBossShieldDome(b);
    }

    if (Array.isArray(ws.mobs)) {
      const seenBossMobIds = new Set();
      ws.mobs.forEach((rm) => {
        if (!rm || !rm.id) return;
        seenBossMobIds.add(rm.id);
        let m = state.mobs.find((x) => x.id === rm.id);
        if (!m) {
          const mesh = buildMobMesh(b.data?.floor || 4, Boolean(rm.mb), rm.kind || null);
          mesh.position.set(rm.x, 0, rm.z);
          scene.add(mesh);
          m = {
            id: rm.id, name: rm.name || '소환 몬스터', isMidBoss: Boolean(rm.mb), isBossSummon: true,
            mobKind: rm.kind || null, element: rm.el || 'none',
            x: rm.x, z: rm.z, tx: rm.x, tz: rm.z, rotY: rm.r || 0, tRotY: rm.r || 0,
            hp: rm.hp, maxHp: rm.mhp || 2000, atk: 150, speed: 3.3, range: rm.kind === 'orc_archer' ? 8.2 : 2.85,
            stagger: rm.st || 0, staggeredTimer: rm.stT || 0, lastAtkSeq: rm.aSeq || 0, pendingHits: [], mesh
          };
          state.mobs.push(m);
        } else {
          if (rm.hp < m.hp && m.mesh?.userData?.animCtrl) m.mesh.userData.animCtrl.triggerHit();
          m.tx = rm.x; m.tz = rm.z; m.tRotY = rm.r || 0;
          m.hp = Math.max(0, rm.hp); m.maxHp = rm.mhp || m.maxHp;
          m.stagger = rm.st || 0; m.staggeredTimer = rm.stT || 0;
        }
      });
      for (let i = state.mobs.length - 1; i >= 0; i--) {
        if (!seenBossMobIds.has(state.mobs[i].id)) {
          removeMobHpBar(state.mobs[i]);
          if (state.mobs[i].mesh) scene.remove(state.mobs[i].mesh);
          state.mobs.splice(i, 1);
        }
      }
    }
  }
}


// === v21.74 PARTY MEMBER FLOOR PROGRESS SYNC & PREREQUISITE FLOOR GATE ===
const peerFloorProgressMap = {};
let _lastFloorProgBroadcastMs = 0;

function encodeMyFloorProgress(c) {
  if (!c) return 1;
  const unlocked = Math.max(1, Math.min(100, Number(c.unlockedFloor || 1)));
  let dgMask = 0;
  let flMask = 0;
  const cDgs = Array.isArray(c.clearedDungeons) ? c.clearedDungeons : [];
  const cFls = Array.isArray(c.clearedFloors) ? c.clearedFloors : [];
  for (let fl = 1; fl <= 10; fl++) {
    if (cDgs.includes(`${fl}-1`)) dgMask |= (1 << (fl - 1));
    if (cFls.includes(fl)) flMask |= (1 << (fl - 1));
  }
  return unlocked + (dgMask * 1024) + (flMask * 1048576);
}

function decodeFloorProgress(val) {
  const n = Number(val);
  if (!Number.isFinite(n) || n <= 0) return null;
  const unlockedFloor = Math.max(1, Math.min(100, n % 1024));
  const dgMask = Math.floor(n / 1024) % 1024;
  const flMask = Math.floor(n / 1048576) % 1024;
  return { unlockedFloor, dgMask, flMask };
}

function broadcastMyFloorProgressToParty(forceFlush = false) {
  if (!save) return;
  const pr = getPartyRoleInfo(save);
  if (!pr || !pr.inParty) return;
  const now = Date.now();
  if (!forceFlush && now - _lastFloorProgBroadcastMs < 2200) return;
  _lastFloorProgBroadcastMs = now;
  const encoded = encodeMyFloorProgress(save);
  try {
    broadcastOnlineAction('floor_prog', encoded);
  } catch {}
  try {
    sendOnlineHitEvent({
      target: 'floor_prog',
      charId: save.id,
      name: save.name,
      unlockedFloor: Math.max(1, Number(save.unlockedFloor || 1)),
      clearedFloors: Array.isArray(save.clearedFloors) ? save.clearedFloors.slice(0, 12) : [],
      clearedDungeons: Array.isArray(save.clearedDungeons) ? save.clearedDungeons.slice(0, 12) : []
    });
  } catch {}
  if (forceFlush && state.mode === 'town') {
    try { syncOnlinePartyFrame(save, state.player, 'town', 0, 0, true); } catch {}
  }
}

function getOtherPartyMembersList(pr) {
  const map = new Map();
  const myId = save ? String(save.id || '') : '';
  const room = pr?.party || getActiveOnlineParty?.() || null;
  const rawMembers = room?.members;
  const arr = Array.isArray(rawMembers)
    ? rawMembers
    : (rawMembers && typeof rawMembers === 'object' ? Object.values(rawMembers) : []);

  arr.forEach((m) => {
    if (!m || typeof m !== 'object') return;
    const cid = String(m.charId || m.id || '');
    if (!cid || cid === myId) return;
    map.set(cid, {
      charId: cid,
      name: m.name || m.nm || m.charName || '파티원',
      unlockedFloor: typeof m.unlockedFloor === 'number' ? m.unlockedFloor : (typeof m.maxFloor === 'number' ? m.maxFloor : null),
      clearedFloors: Array.isArray(m.clearedFloors) ? m.clearedFloors : null
    });
  });

  Object.values(state.remotePeers || {}).forEach((p) => {
    if (!p || !p.charId) return;
    const cid = String(p.charId);
    if (cid === myId) return;
    if (!map.has(cid)) {
      map.set(cid, {
        charId: cid,
        name: p.name || '파티원',
        unlockedFloor: null,
        clearedFloors: null
      });
    } else if (!map.get(cid).name && p.name) {
      map.get(cid).name = p.name;
    }
  });

  return Array.from(map.values());
}

function showPartyFloorBlockedAlert(targetFloor, prevFloor, blockedMembers = []) {
  const namesTxt = blockedMembers.map((m) => m.name).join(', ');
  showToast(`🚫 파티원(${namesTxt})이 전층(${prevFloor}층)을 클리어하지 못해 ${targetFloor}층에 입장할 수 없습니다!`);

  document.getElementById('sao-party-floor-alert')?.remove();
  const overlay = document.createElement('div');
  overlay.id = 'sao-party-floor-alert';
  overlay.style.cssText = 'position:fixed;inset:0;z-index:10050;background:rgba(4,9,20,0.78);display:flex;align-items:center;justify-content:center;padding:18px;box-sizing:border-box;';

  const rowsHtml = blockedMembers.map((m) => {
    const curLabel = typeof m.unlockedFloor === 'number' ? `현재 ${m.unlockedFloor}층 해금` : '전층 미클리어';
    return `
      <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;padding:9px 12px;border-radius:10px;background:rgba(244,63,94,0.12);border:1px solid rgba(244,63,94,0.38);">
        <span style="font-weight:800;color:#fecdd3;font-size:13.5px;">👤 ${m.name}</span>
        <span style="font-weight:700;color:#fda4af;font-size:12px;">${curLabel} (${prevFloor}층 미클리어)</span>
      </div>
    `;
  }).join('');

  overlay.innerHTML = `
    <div style="width:min(92vw,390px);background:linear-gradient(160deg,rgba(24,20,38,0.98),rgba(12,16,30,0.98));border:1.5px solid rgba(244,63,94,0.72);border-radius:16px;padding:18px 16px;box-shadow:0 16px 40px rgba(0,0,0,0.65);box-sizing:border-box;color:#f8fafc;">
      <div style="display:flex;align-items:center;gap:8px;margin-bottom:10px;">
        <span style="font-size:20px;">🚫</span>
        <strong style="font-size:16px;font-weight:900;color:#fda4af;">파티 던전 입장 불가</strong>
      </div>
      <p style="margin:0 0 12px 0;font-size:13.5px;line-height:1.5;color:#e2e8f0;">
        파티원이 <strong style="color:#fde047;">전층(${prevFloor}층)</strong>을 클리어하지 못해
        <strong style="color:#7dd3fc;">${targetFloor}층</strong>에 입장할 수 없습니다.
      </p>
      <div style="display:flex;flex-direction:column;gap:7px;margin-bottom:14px;">
        ${rowsHtml}
      </div>
      <div style="font-size:11.5px;color:#94a3b8;margin-bottom:14px;line-height:1.45;">
        ※ 모든 파티원이 ${prevFloor}층 보스를 클리어하여 ${targetFloor}층을 해금해야 함께 입장할 수 있습니다.
      </div>
      <button type="button" id="sao-pfa-ok" style="width:100%;padding:11px;border:none;border-radius:10px;background:linear-gradient(135deg,#e11d48,#be123c);color:#fff;font-size:14px;font-weight:900;cursor:pointer;">확인</button>
    </div>
  `;

  const closeOverlay = () => overlay.remove();
  overlay.addEventListener('click', (ev) => {
    if (ev.target === overlay) closeOverlay();
  });
  overlay.querySelector('#sao-pfa-ok')?.addEventListener('click', closeOverlay);
  document.body.appendChild(overlay);
}

function checkPartyMembersFloorAccess(targetFloor) {
  const fl = Math.max(1, Number(targetFloor) || 1);
  if (fl <= 1) return { ok: true, blocked: [] };
  const pr = getPartyRoleInfo(save);
  if (!pr || !pr.isHost || !pr.isMulti) return { ok: true, blocked: [] };

  const prevFloor = fl - 1;
  const members = getOtherPartyMembersList(pr);
  const blocked = [];
  let missingAny = false;

  members.forEach((m) => {
    const synced = peerFloorProgressMap[m.charId];
    let unlocked = null;
    let clearedPrev = false;

    if (synced) {
      unlocked = synced.unlockedFloor;
      clearedPrev = (synced.unlockedFloor >= fl) || ((synced.flMask & (1 << (prevFloor - 1))) !== 0);
    } else if (typeof m.unlockedFloor === 'number') {
      unlocked = m.unlockedFloor;
      clearedPrev = (m.unlockedFloor >= fl) || (Array.isArray(m.clearedFloors) && m.clearedFloors.includes(prevFloor));
    } else {
      missingAny = true;
      return;
    }

    if (!clearedPrev) {
      blocked.push({ charId: m.charId, name: m.name, unlockedFloor: unlocked });
    }
  });

  if (missingAny) {
    try { broadcastOnlineAction('floor_prog_req', fl); } catch {}
  }

  if (blocked.length > 0) {
    showPartyFloorBlockedAlert(fl, prevFloor, blocked);
    return { ok: false, blocked };
  }
  return { ok: true, blocked: [] };
}

initPartyBoardUI({
  getSave: () => save,
  getMode: () => state.mode,
  persistSave,
  updateHud,
  showToast,
  closeAllModals,
  onPartyChanged: () => {
    const pr = getPartyRoleInfo(save);
    if (!pr.inParty) {
      clearAllRemotePeers();
      Object.keys(peerFloorProgressMap).forEach((k) => delete peerFloorProgressMap[k]);
    } else {
      broadcastMyFloorProgressToParty(true);
      if (pr.isHost && pr.isMulti) {
        try { broadcastOnlineAction('floor_prog_req', 1); } catch {}
      }
    }
    if (!document.getElementById('modal-tower')?.classList.contains('hidden')) {
      renderTowerModal();
    }
  },
  onLaunchPartyCombat: (room) => {
    if (!room || !save) return;
    const reqFl = Math.max(1, Number(room.floor) || 1);
    const prNow = getPartyRoleInfo(save);
    if (prNow?.isMemberOnly && reqFl >= 2) {
      const myUnlocked = Math.max(1, Number(save.unlockedFloor || 1));
      const myCleared = Array.isArray(save.clearedFloors) ? save.clearedFloors : [];
      if (myUnlocked < reqFl && !myCleared.includes(reqFl - 1)) {
        broadcastMyFloorProgressToParty(true);
        showPartyFloorBlockedAlert(reqFl, reqFl - 1, [{ charId: save.id, name: save.name || '나', unlockedFloor: myUnlocked }]);
        return;
      }
    }
    closeAllModals();
    const label = room.contentType === 'boss'
      ? `${room.floor || 1}층 보스`
      : `${room.dungeonId || `${room.floor || 1}-1`} 던전`;
    showToast(`⚔️ [${room.title}] ${label} 파티 던전 입장!`);
    if (room.contentType === 'boss') {
      startFloorCombat(Number(room.floor) || 1, { fromPartyLaunch: true });
    } else {
      startDungeonCombat(room.dungeonId || `${room.floor || 1}-1`, { fromPartyLaunch: true });
    }
  },
  onPeerState: (remote, room) => {
    if (!remote || !save || remote.id === save.id) return;
    if (remote.aT === 'floor_prog' && remote.aV) {
      const dec = decodeFloorProgress(remote.aV);
      if (dec) {
        peerFloorProgressMap[String(remote.id)] = {
          charId: String(remote.id),
          name: remote.nm || '파티원',
          ...dec,
          ts: Date.now()
        };
      }
    } else if (remote.aT === 'floor_prog_req') {
      const reqSeq = Number(remote.aSeq || 0);
      if (reqSeq > (state._lastFloorProgReqSeq || 0)) {
        state._lastFloorProgReqSeq = reqSeq;
        broadcastMyFloorProgressToParty(true);
      }
    }
    if (state.mode !== 'combat' && state.mode !== 'town') return;
    if (remote.m && remote.m !== state.mode) {
      removeRemotePeer(`online_${remote.id}`);
      return;
    }

    const key = `online_${remote.id}`;
    let peer = state.remotePeers[key];
    const remoteGender = remote.g === 'female' ? 'female' : 'male';
    if (!peer || peer.weaponTypeId !== (remote.wep || 'sword_shield') || peer.gender !== remoteGender) {
      if (peer) removeRemotePeer(key);
      const mesh = buildHeroMesh(remote.wep || 'sword_shield', 0x38bdf8, true, remoteGender);
      mesh.position.set(remote.x || 0, 0, remote.z || 8);
      scene.add(mesh);
      peer = {
        charId: remote.id,
        name: remote.nm || '파티원',
        gender: remoteGender,
        weaponTypeId: remote.wep || 'sword_shield',
        mode: remote.m || state.mode,
        x: remote.x || 0,
        z: remote.z || 8,
        tx: remote.x || 0,
        tz: remote.z || 8,
        vx: remote.vx || 0,
        vz: remote.vz || 0,
        rotY: remote.r || Math.PI,
        tRotY: remote.r || Math.PI,
        hp: remote.hp || 1000,
        maxHp: remote.mhp || 1000,
        shield: remote.sh || 0,
        shieldTimer: 0,
        downed: Boolean(remote.dn),
        lastActSeq: remote.aSeq || 0,
        lastSeen: Date.now(),
        mesh,
        labelEl: null
      };
      ensurePeerLabel(peer, room && room.hostCharId === remote.id);
      state.remotePeers[key] = peer;
    }

    peer.mode = remote.m || state.mode;
    peer.tx = remote.x;
    peer.tz = remote.z;
    peer.vx = remote.vx || 0;
    peer.vz = remote.vz || 0;
    peer.tRotY = remote.r ?? peer.tRotY;
    peer.hp = remote.hp;
    peer.maxHp = remote.mhp || peer.maxHp;
    if (typeof remote.sh === 'number') peer.shield = remote.sh;
    peer.downed = Boolean(remote.dn);
    peer.lastSeen = Date.now();

    if ((remote.aSeq || 0) > (peer.lastActSeq || 0)) {
      peer.lastActSeq = remote.aSeq;
      const nowTs = Date.now();
      if (remote.aT === 'guard') {
        peer.lastGuardPressTs = nowTs;
        peer.parryWindowUntil = nowTs + 680;
      } else if (remote.aT === 'parry') {
        peer.lastParrySuccessTs = nowTs;
        peer.parryWindowUntil = nowTs + 680;
      }
      const rCtrl = peer.mesh?.userData?.animCtrl;
      if (rCtrl) {
        if (remote.aT === 'attack') rCtrl.triggerAttack(remote.aV || 0);
        else if (remote.aT === 'skill1') rCtrl.triggerSkill(1);
        else if (remote.aT === 'skill2') rCtrl.triggerSkill(2);
        else if (remote.aT === 'dodge') rCtrl.triggerDodge();
        else if (remote.aT === 'guard' && typeof rCtrl.triggerGuard === 'function') rCtrl.triggerGuard(1.0);
      }
    }
  },
  onWorldSnapshot: (ws) => {
    applyClientWorldSnapshot(ws);
  },
  onRemoteHitEvent: (hit) => {
    if (!hit) return;
    if (hit.target === 'floor_prog' && hit.charId && String(hit.charId) !== String(save?.id || '')) {
      let flMask = 0;
      let dgMask = 0;
      if (Array.isArray(hit.clearedFloors)) {
        hit.clearedFloors.forEach((fl) => { if (fl >= 1 && fl <= 10) flMask |= (1 << (fl - 1)); });
      }
      if (Array.isArray(hit.clearedDungeons)) {
        hit.clearedDungeons.forEach((dgId) => {
          const m = String(dgId).match(/^(\d+)-1$/);
          if (m) { const fl = Number(m[1]); if (fl >= 1 && fl <= 10) dgMask |= (1 << (fl - 1)); }
        });
      }
      peerFloorProgressMap[String(hit.charId)] = {
        charId: String(hit.charId),
        name: hit.name || '파티원',
        unlockedFloor: Math.max(1, Number(hit.unlockedFloor || 1)),
        dgMask,
        flMask,
        ts: Date.now()
      };
      return;
    }
    if (state.mode !== 'combat' || !isOnlineHost(save)) return;
    if (hit.target === 'parry_check' && hit.checkId) {
      const rec = activeParryCheckMap[hit.checkId];
      if (rec && hit.charId) rec.parriedIds.add(String(hit.charId));
      const pKey = `online_${hit.charId}`;
      if (state.remotePeers[pKey]) state.remotePeers[pKey].lastParrySuccessTs = Date.now();
      return;
    }
    if (hit.target === 'mob' && (state.combatType === 'dungeon' || state.combatType === 'boss')) {
      const m = state.mobs.find((x) => x.id === hit.mobId);
      if (m && m.hp > 0) {
        damageMob(m, hit.dmg, Boolean(hit.crit), hit.stagger || 0, hit.dmgType || 'phys', null, true);
        broadcastOnlineWorld(buildHostWorldSnapshot(), true);
      }
    } else if (hit.target === 'boss' && state.combatType === 'boss' && state.boss && state.boss.hp > 0) {
      applyBossDamage(hit.dmg, Boolean(hit.crit), true, hit.stagger || 0, hit.dmgType || 'phys', null);
      spawnFloatingText(`👥 ${hit.dmg}`, state.boss.x + (Math.random() - 0.5) * 1.4, state.boss.z, '#38bdf8');
      broadcastOnlineWorld(buildHostWorldSnapshot(), true);
    }
  },
  onRemoteTelegraph: (tg) => {
    if (!tg || state.mode !== 'combat' || !isOnlineClient(save)) return;
    if (tg.banner) setMechanicBanner(tg.banner);
    if (tg.toast) showToast(tg.toast);
    createTelegraph({
      type: tg.type,
      x: tg.x,
      z: tg.z,
      radius: tg.radius,
      width: tg.width || 3.2,
      angle: tg.angle || 0,
      duration: tg.duration || 1.3,
      color: tg.color || 0xef4444,
      onResolve: () => {
        if (tg.banner) setMechanicBanner('');
        if (!state.boss || state.player.downed) return;
        const dist = Math.hypot(state.player.x - tg.x, state.player.z - tg.z);
        const isParryCheckCircle = Boolean(tg.parryCheck || tg.unblockable === false);
        const isUnblockable = isParryCheckCircle ? false : Boolean(tg.unblockable || tg.type === 'circle' || tg.type === 'share');
        if (tg.type === 'share') {
          const aliveCount = 1 + Object.values(state.remotePeers).filter((p) => !p.downed).length;
          const splitDmg = Math.round((state.boss.data.atk * (tg.dmgMult || 2.4)) / Math.max(1, aliveCount));
          damagePlayer(splitDmg, state.boss.element || 'none', state.boss, { unblockable: true });
        } else if (tg.type === 'cone') {
          if (isPointInCone(state.player.x, state.player.z, tg.x, tg.z, tg.radius, tg.angle || 0)) {
            damagePlayer(Math.round(state.boss.data.atk * (tg.dmgMult || 1.0)), state.boss.element || 'none', state.boss, { unblockable: Boolean(tg.unblockable) });
          }
        } else if (tg.type === 'line') {
          if (isPointInLine(state.player.x, state.player.z, tg.x, tg.z, tg.radius, tg.width || 3.2, tg.angle || 0)) {
            damagePlayer(Math.round(state.boss.data.atk * (tg.dmgMult || 1.35)), state.boss.element || 'none', state.boss, { unblockable: Boolean(tg.unblockable) });
          }
        } else if (dist <= tg.radius) {
          const hitOpts = { unblockable: isUnblockable };
          if (tg.parryCheck && tg.parryCheckId) {
            hitOpts.onParry = () => {
              sendOnlineHitEvent({ target: 'parry_check', checkId: tg.parryCheckId, charId: save.id, name: save.name });
              broadcastOnlineAction('parry', 0);
            };
          }
          const res = damagePlayer(Math.round(state.boss.data.atk * (tg.dmgMult || 1.0)), state.boss.element || 'none', state.boss, hitOpts);
          if (res === 'parry' && tg.parryCheck && tg.parryCheckId && !hitOpts._sent) {
            hitOpts._sent = true;
            sendOnlineHitEvent({ target: 'parry_check', checkId: tg.parryCheckId, charId: save.id, name: save.name });
            broadcastOnlineAction('parry', 0);
          }
        }
      }
    });
  },
  onRemoteOutcome: (out) => {
    if (!out || state.mode !== 'combat' || !isOnlineClient(save)) return;
    if (out.type === 'dungeon_victory' && state.combatType === 'dungeon') {
      if (!state.victoryPending) {
        clearAllTelegraphs();
        state.victoryPending = 'dungeon';
        state.victoryDelay = 1.80;
      }
    } else if (out.type === 'boss_victory' && state.combatType === 'boss') {
      if (!state.victoryPending) {
        if (state.boss && state.boss.mesh) {
          removeBossWorldHud(state.boss);
          combatVfx.addDyingMesh(state.boss.mesh, { isBoss: true, x: state.boss.x, z: state.boss.z });
          state.boss.mesh = null;
          state.boss.hp = 0;
          state.shakeTimer = 0.35;
        }
        clearAllTelegraphs();
        state.victoryPending = 'boss';
        state.victoryDelay = 2.35;
      }
    }
  }
});

initDuelUI({
  getSave: () => save,
  getPlayerStats,
  getEffectiveItemValues,
  generateLootItem,
  persistSave,
  showToast,
  isInDuelCombat: () => state.mode === 'combat' && state.combatType === 'duel' && Boolean(state.duel) && !state.duel.settled,
  onLaunchDuelMatch: (cfg) => startDuelCombat(cfg),
  onDuelPeerState: (remote) => handleDuelRemotePeerState(remote),
  onDuelIncomingHit: (hit) => handleDuelIncomingHit(hit),
  onDuelOpponentLeft: () => handleDuelOpponentForfeit()
});

// === CHARACTER SELECT & CREATION ===
function setPreviewMesh(weaponTypeId, glowColor = 0x38bdf8, gender = 'male') {
  const cleanGender = gender === 'female' ? 'female' : 'male';
  if (state.previewMesh) scene.remove(state.previewMesh);
  if (state.player.mesh) { scene.remove(state.player.mesh); state.player.mesh = null; }
  state.previewMesh = buildHeroMesh(weaponTypeId, glowColor, false, cleanGender);
  state.previewMesh.userData.previewWep = weaponTypeId;
  state.previewMesh.userData.previewGlow = glowColor;
  state.previewMesh.userData.previewGender = cleanGender;
  state.previewMesh.position.set(0, 0, 0);
  scene.add(state.previewMesh);
}

function openCharacterScreen(forceCreate = false) {
  detachOnlinePartyOnLogout();
  leaveOnlineDuelRoom(false);
  clearCombatEntities();
  closeAllModals();
  resetMovementInput();
  setTownEnvironment(false);
  document.getElementById('ui-layer').classList.add('hidden');
  document.getElementById('char-screen').classList.remove('hidden');
  if (typeof syncViewportLayoutMode === 'function') syncViewportLayoutMode();
  applyTownCameraFov(false);
  floorMesh.material.color.setHex(0x131d33);
  gridHelper.material.color.setHex(0x38bdf8);
  if (forceCreate || account.characters.length === 0) showCharCreateView();
  else showCharSelectView();
}

function showCharSelectView() {
  state.mode = 'char_select';
  const screenEl = document.getElementById('char-screen');
  if (screenEl) screenEl.classList.remove('is-create-mode');
  const titleEl = document.getElementById('char-screen-title');
  if (titleEl) titleEl.textContent = 'AINCRAD RAID';
  const subEl = document.getElementById('char-screen-subtitle');
  if (subEl) {
    subEl.textContent = `캐릭터 선택 (${account.characters.length} / 3 슬롯)`;
    subEl.classList.remove('hidden');
  }
  document.getElementById('char-select-view').classList.remove('hidden');
  document.getElementById('char-create-view').classList.add('hidden');

  if (!account.characters.some((c) => c.id === state.selectedCharId)) {
    state.selectedCharId = account.characters[0]?.id || null;
  }

  const listEl = document.getElementById('char-slots-list');
  let html = account.characters
    .map((c) => {
      const wep = c.equipped?.weapon;
      const wt = WEAPON_TYPES[wep?.weaponTypeId || 'sword_shield'] || WEAPON_TYPES.sword_shield;
      const isSel = c.id === state.selectedCharId;
      return `
        <div class="char-slot-card ${isSel ? 'selected' : ''}" data-cid="${c.id}">
          <div class="char-slot-info">
            <h4>
              <span>${wt.icon} ${c.name}</span>
              <span class="gender-badge ${c.gender === 'female' ? 'female' : 'male'}">${c.gender === 'female' ? '♀ 여' : '♂ 남'}</span>
              <span class="class-badge">Lv.${c.level || 1} ${wt.shortName}</span>
            </h4>
            <p>${c.lastCp ? `⚔️ 전투력 ${c.lastCp.toLocaleString()} | ` : ''}최고 도달: ${c.unlockedFloor}F | 무기: ${wep ? wep.name : wt.name}</p>
          </div>
          <button class="char-del-btn" data-delid="${c.id}">삭제</button>
        </div>`;
    })
    .join('');

  if (account.characters.length < 3) {
    html += `<div class="char-slot-card empty" id="btn-slot-add">＋ 새 캐릭터 생성하기 (${account.characters.length}/3)</div>`;
  }
  listEl.innerHTML = html;

  listEl.querySelectorAll('.char-slot-card[data-cid]').forEach((card) => {
    card.addEventListener('click', (e) => {
      if (e.target.closest('.char-del-btn')) return;
      state.selectedCharId = card.dataset.cid;
      showCharSelectView();
    });
  });

  listEl.querySelectorAll('.char-del-btn').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const target = account.characters.find((c) => c.id === btn.dataset.delid);
      if (!target) return;
      if (confirm(`[${target.name}] 캐릭터를 삭제할까요? (복구 불가)`)) {
        account.characters = account.characters.filter((c) => c.id !== target.id);
        persistAccount();
        if (account.characters.length === 0) showCharCreateView();
        else showCharSelectView();
      }
    });
  });

  const addBtn = document.getElementById('btn-slot-add');
  if (addBtn) addBtn.addEventListener('click', showCharCreateView);

  const selectedChar = account.characters.find((c) => c.id === state.selectedCharId);
  document.getElementById('btn-enter-world').disabled = !selectedChar;
  if (selectedChar) {
    const wep = selectedChar.equipped?.weapon;
    const rar = RARITIES[wep?.rarityId] || RARITIES.common;
    setPreviewMesh(wep?.weaponTypeId || JOB_CLASSES[selectedChar.jobId].starterWeapon, rar.glow, selectedChar.gender || 'male');
  }
}

function setCreateNameError(msg) {
  const errEl = document.getElementById('create-name-error');
  if (!errEl) return;
  if (!msg) {
    errEl.textContent = '';
    errEl.classList.add('hidden');
  } else {
    errEl.textContent = msg;
    errEl.classList.remove('hidden');
  }
}

function showCharCreateView() {
  state.mode = 'char_create';
  state.createGender = 'male';
  const screenEl = document.getElementById('char-screen');
  if (screenEl) screenEl.classList.add('is-create-mode');
  const titleEl = document.getElementById('char-screen-title');
  if (titleEl) titleEl.textContent = '캐릭터 생성';
  const subEl = document.getElementById('char-screen-subtitle');
  if (subEl) {
    subEl.textContent = '';
    subEl.classList.add('hidden');
  }
  document.getElementById('char-select-view').classList.add('hidden');
  document.getElementById('char-create-view').classList.remove('hidden');
  const topBarEl = document.getElementById('create-top-bar');
  const hasChars = account.characters.length > 0;
  document.getElementById('btn-back-select').classList.toggle('hidden', !hasChars);
  if (topBarEl) topBarEl.classList.toggle('hidden', !hasChars);
  const inputEl = document.getElementById('input-char-name');
  if (inputEl) inputEl.value = '';
  setCreateNameError('');
  renderCreateClassUI();
}

function renderCreateClassUI() {
  const selGender = state.createGender === 'female' ? 'female' : 'male';
  const grid = document.getElementById('create-class-grid');
  if (grid) {
    grid.style.display = 'grid';
    grid.className = 'gender-select-grid';
    grid.innerHTML = `
      <button type="button" class="gender-card male ${selGender === 'male' ? 'selected' : ''}" data-gender="male">
        <span class="gender-ico">♂</span>
        <div class="gender-txt"><strong>남자</strong></div>
      </button>
      <button type="button" class="gender-card female ${selGender === 'female' ? 'selected' : ''}" data-gender="female">
        <span class="gender-ico">♀</span>
        <div class="gender-txt"><strong>여자</strong></div>
      </button>`;
    grid.querySelectorAll('.gender-card').forEach((btn) => {
      btn.addEventListener('click', () => {
        const nextG = btn.dataset.gender === 'female' ? 'female' : 'male';
        if (state.createGender === nextG) return;
        state.createGender = nextG;
        renderCreateClassUI();
      });
    });
  }
  setPreviewMesh('sword_shield', selGender === 'female' ? 0xc084fc : 0x38bdf8, selGender);
}

// Korean IME-safe nickname sanitizer (max 6 chars, Korean/English/digits only — no special chars or spaces!)
const charNameInputEl = document.getElementById('input-char-name');
if (charNameInputEl) {
  let isComposingName = false;
  const cleanNameInput = () => {
    const prev = charNameInputEl.value;
    const filtered = prev.replace(/[^가-힣ㄱ-ㅎㅏ-ㅣa-zA-Z0-9]/g, '').slice(0, 6);
    if (filtered !== prev) {
      charNameInputEl.value = filtered;
      setCreateNameError('특수문자·공백 없이 한글·영문·숫자 6자 이내로 입력해 주세요.');
    } else {
      setCreateNameError('');
    }
  };
  charNameInputEl.addEventListener('compositionstart', () => { isComposingName = true; });
  charNameInputEl.addEventListener('compositionend', () => {
    isComposingName = false;
    cleanNameInput();
  });
  charNameInputEl.addEventListener('input', () => {
    if (!isComposingName) cleanNameInput();
  });
  charNameInputEl.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !isComposingName) {
      document.getElementById('btn-confirm-create')?.click();
    }
  });
}

document.getElementById('btn-back-select').addEventListener('click', showCharSelectView);
document.getElementById('btn-enter-world').addEventListener('click', () => {
  const chosen = account.characters.find((c) => c.id === state.selectedCharId);
  if (chosen) loginCharacter(chosen);
});
document.getElementById('btn-confirm-create').addEventListener('click', () => {
  if (account.characters.length >= 3) return setCreateNameError('캐릭터 슬롯(최대 3개)이 가득 찼습니다.');
  const inputEl = document.getElementById('input-char-name');
  const rawName = (inputEl?.value || '').trim();
  if (!rawName) {
    setCreateNameError('닉네임을 입력해 주세요. (1~6자, 특수문자 제외)');
    inputEl?.focus();
    return;
  }
  if (rawName.length > 6) {
    setCreateNameError('닉네임은 6글자 이내로 입력해 주세요.');
    inputEl?.focus();
    return;
  }
  if (!/^[가-힣a-zA-Z0-9]{1,6}$/.test(rawName)) {
    setCreateNameError('특수문자·공백·초성 없이 한글·영문·숫자만 입력해 주세요.');
    inputEl?.focus();
    return;
  }
  setCreateNameError('');
  const newChar = createCharacterData(rawName, 'adventurer', state.createGender || 'male');
  account.characters.push(newChar);
  account.lastCharId = newChar.id;
  persistAccount();
  if (inputEl) inputEl.value = '';
  loginCharacter(newChar);
});

function loginCharacter(charObj) {
  save = charObj;
  if (!save.gender) save.gender = 'male';
  ensureConsumablesSave(save);
  ensureMaterialsSave(save);
  ensureExtendedMaterials(save);
  ensureQuestsSave(save);
  ensureShopSave(save);
  ensurePetsSave(save);
  ensurePresetsSave(save);
  ensureGuildSave(save);
  ensurePartySave(save);
  ensureDuelSave(save);
  ensureWeaponSystemSave(save);
  syncDailyShop(save, generateLootItem, true);
  account.lastCharId = charObj.id;
  state.selectedCharId = charObj.id;
  state.player.activeBuffs = {};
  let grantedTestRuby = false;
  if (!save.v181TestRubyGranted) {
    save.ruby = (save.ruby || 0) + 1000;
    save.v181TestRubyGranted = true;
    grantedTestRuby = true;
  }
  persistAccount();
  if (state.previewMesh) { scene.remove(state.previewMesh); state.previewMesh = null; }
  document.getElementById('char-screen').classList.add('hidden');
  document.getElementById('ui-layer').classList.remove('hidden');
  enterTown();
  syncMyGuildSnapshot(save).then(() => { syncPlayerMaxHp(); updateHud(); });
  syncMyOnlineParty(save).then(() => updateHud());
  showToast(grantedTestRuby
    ? `🎁 테스트 지원 ♦️ 루비 +1,000 지급! (보유: ${(save.ruby || 0).toLocaleString()} 루비)`
    : `⚔️ [Lv.${save.level} ${JOB_CLASSES[save.jobId].name}] ${save.name} 접속!`);
}

// --- BroadcastChannel Realtime Sync ---
const channel = new BroadcastChannel('aincrad_raid_sync');
channel.onmessage = (ev) => {
  const msg = ev.data;
  if (!save || !msg || msg.room !== state.roomCode || msg.sender === save.name) return;
  if (msg.type === 'state') {
    let peer = state.remotePeers[msg.sender];
    const bcGender = msg.gender === 'female' ? 'female' : 'male';
    if (!peer) {
      const mesh = buildHeroMesh(msg.weaponTypeId || 'sword_shield', 0x38bdf8, true, bcGender);
      scene.add(mesh);
      peer = { name: msg.sender, gender: bcGender, weaponTypeId: msg.weaponTypeId, mesh };
      state.remotePeers[msg.sender] = peer;
      showToast(`⚔️ ${msg.sender} 님이 파티에 합류했습니다!`);
    }
    peer.x = msg.x; peer.z = msg.z; peer.rotY = msg.rotY;
    peer.hp = msg.hp; peer.maxHp = msg.maxHp; peer.downed = msg.downed;
    peer.mesh.position.set(peer.x, 0, peer.z);
    peer.mesh.rotation.y = peer.rotY;
    peer.mesh.rotation.z = peer.downed ? Math.PI / 2 : 0;
  } else if (msg.type === 'boss_dmg' && state.boss && state.mode === 'combat') {
    applyBossDamage(msg.amount, false, true);
  } else if (msg.type === 'ping') {
    showToast(`📣 [${msg.sender}] ${msg.text}`);
  }
};

function rebuildPlayerMesh() {
  if (!save) return;
  if (state.player.mesh) scene.remove(state.player.mesh);
  const stats = getPlayerStats();
  state.player.mesh = buildHeroMesh(stats.wepType.id, stats.wepGlow, false, save.gender || 'male');
  state.player.mesh.position.set(state.player.x, 0, state.player.z);
  scene.add(state.player.mesh);
}

function syncPlayerMaxHp() {
  if (!save) return;
  const stats = getPlayerStats();
  const prevMaxHp = state.player.maxHp || stats.maxHp;
  const prevMaxMp = state.player.maxMp || stats.maxMp;
  state.player.maxHp = stats.maxHp;
  state.player.maxMp = stats.maxMp;
  if (state.mode === 'town') {
    state.player.hp = stats.maxHp;
    state.player.mp = stats.maxMp;
  } else {
    if (stats.maxHp > prevMaxHp) state.player.hp += (stats.maxHp - prevMaxHp);
    if (stats.maxMp > prevMaxMp) state.player.mp += (stats.maxMp - prevMaxMp);
    state.player.hp = Math.min(state.player.hp, stats.maxHp);
    state.player.mp = Math.min(state.player.mp, stats.maxMp);
  }
}

// === v21.66 FLOOR 6 PLAYER ROOT-SNARE CAGE VFX & BOSS EMERALD SHIELD DOME ===
let playerRootVfxMesh = null;
function ensurePlayerRootVfxMesh() {
  if (playerRootVfxMesh) return playerRootVfxMesh;
  const grp = new THREE.Group();
  const vineMat = new THREE.MeshBasicMaterial({ color: 0x22c55e, transparent: true, opacity: 0.88, side: THREE.DoubleSide });
  const glowMat = new THREE.MeshBasicMaterial({ color: 0x86efac, transparent: true, opacity: 0.42, side: THREE.DoubleSide });
  const r1 = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.065, 6, 18), vineMat);
  r1.rotation.x = Math.PI / 2;
  r1.position.y = 0.24;
  const r2 = new THREE.Mesh(new THREE.TorusGeometry(0.54, 0.055, 6, 18), glowMat);
  r2.rotation.x = Math.PI / 2 + 0.28;
  r2.position.y = 0.52;
  grp.add(r1, r2);
  const spikeGeo = new THREE.ConeGeometry(0.11, 0.92, 5);
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const sp = new THREE.Mesh(spikeGeo, i % 2 === 0 ? vineMat : glowMat);
    sp.position.set(Math.cos(a) * 0.56, 0.42, Math.sin(a) * 0.56);
    sp.rotation.z = Math.cos(a) * 0.34;
    sp.rotation.x = -Math.sin(a) * 0.34;
    grp.add(sp);
  }
  grp.visible = false;
  scene.add(grp);
  playerRootVfxMesh = grp;
  return grp;
}

function applyPlayerRootSnare(duration = 2.0, label = '🌿 뿌리 속박!') {
  if (state.player.downed || state.player.invulnTimer > 0) return;
  const dur = Math.max(0.6, Number(duration) || 2.0);
  state.player.rootTimer = Math.max(state.player.rootTimer || 0, dur);
  ensurePlayerRootVfxMesh();
  combatVfx.spawnSkillWave({ x: state.player.x, z: state.player.z, color: 0x22c55e, maxRadius: 1.55, duration: 0.30 });
  combatVfx.spawnHitSparks({ x: state.player.x, y: 0.55, z: state.player.z, color: 0x86efac, count: 10 });
  spawnFloatingText(`${label} (${dur.toFixed(1)}s)`, state.player.x, state.player.z, '#4ade80');
}

function applyPlayerMudSlow(duration = 2.4, label = '🦴 진흙 늪 둔화!') {
  if (state.player.downed || state.player.invulnTimer > 0) return;
  const dur = Math.max(0.8, Number(duration) || 2.4);
  state.player.mudSlowTimer = Math.max(state.player.mudSlowTimer || 0, dur);
  combatVfx.spawnSkillWave({ x: state.player.x, z: state.player.z, color: 0x78716c, maxRadius: 1.45, duration: 0.30 });
  combatVfx.spawnHitSparks({ x: state.player.x, y: 0.45, z: state.player.z, color: 0xd6d3d1, count: 10 });
  spawnFloatingText(`${label} (${dur.toFixed(1)}s)`, state.player.x, state.player.z, '#d6d3d1');
}

function clearPlayerRootSnare() {
  if (state.player) {
    state.player.rootTimer = 0;
    state.player.mudSlowTimer = 0;
  }
  if (playerRootVfxMesh) playerRootVfxMesh.visible = false;
}

// === v21.69 FLOOR 8 PLAYER PARALYSIS VFX & BLOOMING BOSS MECHANIC HELPERS ===
let playerParalyzeVfxMesh = null;
function ensurePlayerParalyzeVfxMesh() {
  if (playerParalyzeVfxMesh) return playerParalyzeVfxMesh;
  const grp = new THREE.Group();
  const ringMat = new THREE.MeshBasicMaterial({ color: 0xfacc15, transparent: true, opacity: 0.90, side: THREE.DoubleSide });
  const sporeMat = new THREE.MeshBasicMaterial({ color: 0xa3e635, transparent: true, opacity: 0.78 });
  const r1 = new THREE.Mesh(new THREE.TorusGeometry(0.68, 0.055, 6, 18), ringMat);
  r1.rotation.x = Math.PI / 2;
  r1.position.y = 1.05;
  const r2 = new THREE.Mesh(new THREE.TorusGeometry(0.56, 0.045, 6, 18), sporeMat);
  r2.rotation.x = Math.PI / 2 + 0.35;
  r2.position.y = 1.42;
  grp.add(r1, r2);
  const orbGeo = new THREE.OctahedronGeometry(0.11, 0);
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const o = new THREE.Mesh(orbGeo, i % 2 === 0 ? ringMat : sporeMat);
    o.position.set(Math.cos(a) * 0.68, 0.85 + (i % 3) * 0.32, Math.sin(a) * 0.68);
    grp.add(o);
  }
  grp.visible = false;
  scene.add(grp);
  playerParalyzeVfxMesh = grp;
  return grp;
}

function applyPlayerParalyze(duration = 3.0, label = '🌼 꽃가루 마비!') {
  if (state.player.downed || state.player.invulnTimer > 0) return false;
  if ((state.player.paralyzeTimer || 0) > 0 || (state.player.paralyzeImmunityTimer || 0) > 0) return false;
  const dur = Math.max(0.8, Number(duration) || 3.0);
  state.player.paralyzeTimer = dur;
  state.player.swingTimer = 0;
  state.player.skillLockTimer = 0;
  state.player.dashTimer = 0;
  state.pendingSkillEvents = [];
  cancelPlayerGuard(0);
  ensurePlayerParalyzeVfxMesh();
  combatVfx.spawnSkillWave({ x: state.player.x, z: state.player.z, color: 0xfacc15, maxRadius: 1.7, duration: 0.34 });
  combatVfx.spawnHitSparks({ x: state.player.x, y: 1.1, z: state.player.z, color: 0xfde047, count: 12 });
  spawnFloatingText(`${label} (${dur.toFixed(1)}s)`, state.player.x, state.player.z, '#fde047');
  showToast(`🌼 꽃가루에 닿아 ${dur.toFixed(0)}초간 마비되었습니다!`);
  return true;
}

function disposeGroupMeshes(grp) {
  if (!grp) return;
  scene.remove(grp);
  grp.traverse((obj) => {
    if (obj.geometry) obj.geometry.dispose();
    if (obj.material) {
      if (Array.isArray(obj.material)) obj.material.forEach((m) => m.dispose());
      else obj.material.dispose();
    }
  });
}

function removeTotemAndCleanup(t) {
  if (!t) return;
  if (t.hpBarEl) { t.hpBarEl.remove(); t.hpBarEl = null; }
  if (t.tetherMesh) { disposeGroupMeshes(t.tetherMesh); t.tetherMesh = null; }
  if (t.mesh) {
    if (t.isF8Flower || t.isF9Keg || t.isF10Phylactery) disposeGroupMeshes(t.mesh);
    else scene.remove(t.mesh);
    t.mesh = null;
  }
}

function clearFloor8BossEffects() {
  if (state.player) {
    state.player.paralyzeTimer = 0;
    state.player.paralyzeImmunityTimer = 0;
  }
  if (playerParalyzeVfxMesh) playerParalyzeVfxMesh.visible = false;
  if (Array.isArray(state.f8SafeZones)) {
    state.f8SafeZones.forEach((sz) => {
      if (sz.flowers) sz.flowers.forEach((fl) => disposeGroupMeshes(fl.mesh));
      if (sz.arenaWarnMesh) disposeGroupMeshes(sz.arenaWarnMesh);
    });
    state.f8SafeZones = [];
  }
  if (Array.isArray(state.f8PollenZones)) {
    state.f8PollenZones.forEach((pz) => disposeGroupMeshes(pz.mesh));
    state.f8PollenZones = [];
  }
  if (Array.isArray(state.f8PetalOrbits)) {
    state.f8PetalOrbits.forEach((po) => disposeGroupMeshes(po.mesh));
    state.f8PetalOrbits = [];
  }
}

function createF8SafeFlowerMesh(radius = 2.55) {
  const grp = new THREE.Group();
  const petalMat = new THREE.MeshBasicMaterial({ color: 0xf472b6, transparent: true, opacity: 0.44, side: THREE.DoubleSide, depthWrite: false });
  const borderMat = new THREE.MeshBasicMaterial({ color: 0xfde047, transparent: true, opacity: 0.90, side: THREE.DoubleSide, depthWrite: false });
  const centerMat = new THREE.MeshBasicMaterial({ color: 0xfef08a, transparent: true, opacity: 0.68, side: THREE.DoubleSide, depthWrite: false });

  // 5 distinct glowing blossom petals arranged in a flower silhouette on the floor
  for (let p = 0; p < 5; p++) {
    const a = (p / 5) * Math.PI * 2;
    const petal = new THREE.Mesh(new THREE.CircleGeometry(radius * 0.56, 16), petalMat);
    petal.rotation.x = -Math.PI / 2;
    petal.scale.set(0.84, 1.18, 1);
    petal.position.set(Math.cos(a) * radius * 0.46, 0.065, Math.sin(a) * radius * 0.46);
    petal.rotation.z = -a;
    grp.add(petal);
  }
  const core = new THREE.Mesh(new THREE.CircleGeometry(radius * 0.42, 20), centerMat);
  core.rotation.x = -Math.PI / 2;
  core.position.y = 0.075;
  grp.add(core);

  const outerRing = new THREE.Mesh(new THREE.RingGeometry(radius - 0.16, radius, 32), borderMat);
  outerRing.rotation.x = -Math.PI / 2;
  outerRing.position.y = 0.082;
  grp.add(outerRing);

  // Shrinking countdown ring showing exact detonation moment
  const cdRingMat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.88, side: THREE.DoubleSide, depthWrite: false });
  const cdRing = new THREE.Mesh(new THREE.RingGeometry(radius - 0.14, radius, 32), cdRingMat);
  cdRing.rotation.x = -Math.PI / 2;
  cdRing.position.y = 0.09;
  grp.add(cdRing);

  // Rising soft golden beacon pillar so players spot safe flowers immediately across the arena
  const beaconMat = new THREE.MeshBasicMaterial({ color: 0xf9a8d4, transparent: true, opacity: 0.20, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending });
  const beacon = new THREE.Mesh(new THREE.CylinderGeometry(radius * 0.42, radius * 0.65, 3.4, 14, 1, true), beaconMat);
  beacon.position.y = 1.72;
  grp.add(beacon);

  grp.userData = { cdRing, petalMat, borderMat, beaconMat };
  return grp;
}

function createF8PollenCloudMesh(radius = 2.05) {
  const grp = new THREE.Group();
  const baseMat = new THREE.MeshBasicMaterial({ color: 0xeab308, transparent: true, opacity: 0.34, side: THREE.DoubleSide, depthWrite: false });
  const ringMat = new THREE.MeshBasicMaterial({ color: 0xfde047, transparent: true, opacity: 0.84, side: THREE.DoubleSide, depthWrite: false });
  const disc = new THREE.Mesh(new THREE.CircleGeometry(radius, 24), baseMat);
  disc.rotation.x = -Math.PI / 2;
  disc.position.y = 0.06;
  const ring = new THREE.Mesh(new THREE.RingGeometry(radius - 0.12, radius, 24), ringMat);
  ring.rotation.x = -Math.PI / 2;
  ring.position.y = 0.072;
  grp.add(disc, ring);

  // Floating yellow-lime pollen puffs inside the hazard cloud
  const puffMat = new THREE.MeshBasicMaterial({ color: 0xd9f99d, transparent: true, opacity: 0.62, depthWrite: false });
  const puffGeo = new THREE.SphereGeometry(0.24, 7, 6);
  const puffs = [];
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const rr = radius * (0.28 + (i % 2) * 0.36);
    const puff = new THREE.Mesh(puffGeo, puffMat);
    puff.position.set(Math.cos(a) * rr, 0.45 + (i % 3) * 0.25, Math.sin(a) * rr);
    grp.add(puff);
    puffs.push({ mesh: puff, baseY: puff.position.y, phase: i * 1.1 });
  }
  grp.userData = { puffs, baseMat, ringMat };
  return grp;
}

function createF8HealingFlowerMesh() {
  const grp = new THREE.Group();
  const stemMat = new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.78 });
  const petalMat = new THREE.MeshStandardMaterial({ color: 0xf43f5e, emissive: 0xec4899, emissiveIntensity: 0.55, roughness: 0.42 });
  const coreMat = new THREE.MeshBasicMaterial({ color: 0xfef08a });

  const baseRing = new THREE.Mesh(
    new THREE.RingGeometry(0.75, 1.02, 24),
    new THREE.MeshBasicMaterial({ color: 0xf472b6, transparent: true, opacity: 0.85, side: THREE.DoubleSide, depthWrite: false })
  );
  baseRing.rotation.x = -Math.PI / 2;
  baseRing.position.y = 0.07;
  grp.add(baseRing);

  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.26, 1.35, 7), stemMat);
  stem.position.y = 0.68;
  grp.add(stem);

  const budGrp = new THREE.Group();
  budGrp.position.y = 1.48;
  const core = new THREE.Mesh(new THREE.OctahedronGeometry(0.42, 1), coreMat);
  budGrp.add(core);
  for (let k = 0; k < 5; k++) {
    const a = (k / 5) * Math.PI * 2;
    const pet = new THREE.Mesh(new THREE.SphereGeometry(0.42, 8, 6), petalMat);
    pet.scale.set(0.75, 1.35, 0.40);
    pet.position.set(Math.cos(a) * 0.54, 0.08, Math.sin(a) * 0.54);
    pet.rotation.y = -a;
    pet.rotation.z = -0.45;
    budGrp.add(pet);
  }
  grp.add(budGrp);
  grp.userData = { budGrp };
  return grp;
}

function createF8TetherBeam(x1, z1, x2, z2) {
  const dx = x2 - x1, dz = z2 - z1;
  const len = Math.max(0.2, Math.hypot(dx, dz));
  const geo = new THREE.CylinderGeometry(0.08, 0.08, len, 6);
  geo.rotateX(Math.PI / 2);
  const mat = new THREE.MeshBasicMaterial({ color: 0x4ade80, transparent: true, opacity: 0.62, blending: THREE.AdditiveBlending, depthWrite: false });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.set((x1 + x2) * 0.5, 1.35, (z1 + z2) * 0.5);
  mesh.rotation.y = Math.atan2(dx, dz);
  return mesh;
}

function triggerFloor8ThornReflect() {
  if (!state.boss || state.combatType !== 'boss' || state.boss.hp <= 0) return;
  const b = state.boss;
  b.f8ReflectTimer = 8.0;
  b.f8ReflectMax = 8.0;
  b.castingSpecial = false;
  if (b.mesh?.userData?.animCtrl) b.mesh.userData.animCtrl.triggerAttack(2);
  attachBossShieldDome(b, 2.72, 0x9333ea, 0xf43f5e, 0xe879f9);
  combatVfx.spawnSkillWave({ x: b.x, z: b.z, color: 0xa855f7, maxRadius: 6.5, duration: 0.54 });
  combatVfx.spawnHitSparks({ x: b.x, y: 2.0, z: b.z, color: 0xf43f5e, count: 22 });
  state.shakeTimer = Math.max(state.shakeTimer || 0, 0.26);
  spawnFloatingText('🌹 가시덩굴 갑주! (8초 무효+30% 반사)', b.x, b.z, '#f472b6');
  showToast('🌹 HP 1줄 감소! 꽃 나무골렘이 8초간 가시덩굴로 휘감았습니다 — 공격 시 피해 무효 + 30% 반사!');
}

function triggerFloor8PollenScatter() {
  if (!state.boss || state.combatType !== 'boss' || state.boss.hp <= 0) return;
  const b = state.boss;
  // Clear previous pollen zones before scattering 8 fresh orbiting clouds
  state.f8PollenZones.forEach((pz) => disposeGroupMeshes(pz.mesh));
  state.f8PollenZones = [];

  if (b.mesh?.userData?.animCtrl) b.mesh.userData.animCtrl.triggerAttack(1);
  combatVfx.spawnSkillWave({ x: b.x, z: b.z, color: 0xfacc15, maxRadius: 8.5, duration: 0.56 });
  state.shakeTimer = Math.max(state.shakeTimer || 0, 0.24);

  const count = 8;
  const baseAng = Math.random() * Math.PI * 2;
  for (let i = 0; i < count; i++) {
    const ang = baseAng + (i / count) * Math.PI * 2;
    const orbitR = (i % 2 === 0) ? 5.2 : 9.4;
    const px = b.x + Math.cos(ang) * orbitR;
    const pz = b.z + Math.sin(ang) * orbitR;
    const pt = { x: px, z: pz };
    clampArenaPos(pt);
    const radius = 2.05;
    const mesh = createF8PollenCloudMesh(radius);
    mesh.position.set(pt.x, 0, pt.z);
    scene.add(mesh);
    state.f8PollenZones.push({
      x: pt.x, z: pt.z,
      cx: b.x * 0.45, cz: b.z * 0.45,
      orbitR,
      angle: ang,
      orbitSpd: (i % 2 === 0 ? 0.24 : -0.18),
      radius,
      armTimer: 0.50,
      timer: 24.5,
      mesh
    });
  }
  spawnFloatingText('🌼 마비 꽃가루 8개 산포! (0.5초 후 활성)', b.x, b.z, '#fde047');
  showToast('🌼 HP 2줄 감소 (2페이즈)! 주위에 8개의 마비 꽃가루가 퍼집니다 — 0.5초 후 활성화, 밟으면 3초간 마비! (씨앗 도넛 폭발로 소각 가능)');
}

function triggerFloor8HealingFlowers() {
  if (!state.boss || state.combatType !== 'boss' || state.boss.hp <= 0) return;
  const b = state.boss;
  // Remove any leftover F8 flowers first
  for (let ti = state.totems.length - 1; ti >= 0; ti--) {
    if (state.totems[ti]?.isF8Flower) {
      removeTotemAndCleanup(state.totems[ti]);
      state.totems.splice(ti, 1);
    }
  }

  const isPartyMode = isOnlineMultiParty(save);
  const flowerCount = isPartyMode ? 5 : 3;
  const flowerHp = Math.max(1200, Math.round(b.maxHp * (isPartyMode ? 0.052 : 0.042)));
  const ringR = 8.8;
  const baseAng = Math.random() * Math.PI * 2;

  if (b.mesh?.userData?.animCtrl) b.mesh.userData.animCtrl.triggerAttack(1);
  combatVfx.spawnSkillWave({ x: b.x, z: b.z, color: 0xf43f5e, maxRadius: 9.5, duration: 0.56 });
  state.shakeTimer = Math.max(state.shakeTimer || 0, 0.28);

  for (let i = 0; i < flowerCount; i++) {
    const a = baseAng + (i / flowerCount) * Math.PI * 2;
    const pt = { x: Math.cos(a) * ringR, z: Math.sin(a) * ringR };
    clampArenaPos(pt);
    const mesh = createF8HealingFlowerMesh();
    mesh.position.set(pt.x, 0, pt.z);
    scene.add(mesh);
    const tetherMesh = createF8TetherBeam(pt.x, pt.z, b.x, b.z);
    scene.add(tetherMesh);
    state.totems.push({
      id: `f8_flower_${Date.now()}_${i}`,
      isF8Flower: true,
      x: pt.x, z: pt.z,
      hp: flowerHp, maxHp: flowerHp,
      mesh, tetherMesh,
      hpBarEl: null, hpFillEl: null, hpVisible: false
    });
    combatVfx.spawnSkillWave({ x: pt.x, z: pt.z, color: 0xf472b6, maxRadius: 2.4, duration: 0.40 });
  }

  b.f8FlowerTimer = 12.0;
  b.f8FlowerActive = true;
  spawnFloatingText(`🌺 생명의 꽃 ${flowerCount}개 소환! (12초)`, b.x, b.z, '#f472b6');
  showToast(`🌺 HP 3줄 감소! 생명의 꽃 ${flowerCount}개(${isPartyMode ? '파티 5개' : '솔로 3개'}) 출현! 12초 내 파괴하지 못하면 남은 꽃 1개당 보스 HP 20% 회복!`);
}

function triggerFloor8SafeFlowerJudgment() {
  if (!state.boss || state.combatType !== 'boss' || state.boss.hp <= 0) return;
  const b = state.boss;
  const bCtrl = b.mesh?.userData?.animCtrl;
  const flowerCount = b.phase2 ? 3 : 5;
  const castDur = b.phase2 ? 3.35 : 3.85;
  const safeR = 2.65;

  b.castingSpecial = true;
  b.swingTimer = castDur + 0.55;
  if (bCtrl) bCtrl.triggerWindup(castDur);

  const flowers = [];
  const baseAng = Math.random() * Math.PI * 2;
  const placeR = 8.4;
  for (let i = 0; i < flowerCount; i++) {
    const a = baseAng + (i / flowerCount) * Math.PI * 2;
    const pt = { x: Math.cos(a) * placeR, z: Math.sin(a) * placeR };
    clampArenaPos(pt);
    const mesh = createF8SafeFlowerMesh(safeR);
    mesh.position.set(pt.x, 0, pt.z);
    scene.add(mesh);
    flowers.push({ x: pt.x, z: pt.z, radius: safeR, mesh });
  }

  // Subtle crimson arena-wide warning ring around perimeter
  const warnGrp = new THREE.Group();
  const warnMat = new THREE.MeshBasicMaterial({ color: 0xe11d48, transparent: true, opacity: 0.14, side: THREE.DoubleSide, depthWrite: false });
  const warnDisc = new THREE.Mesh(new THREE.CircleGeometry(17.8, 42), warnMat);
  warnDisc.rotation.x = -Math.PI / 2;
  warnDisc.position.y = 0.04;
  warnGrp.add(warnDisc);
  scene.add(warnGrp);

  state.f8SafeZones.push({
    timer: castDur,
    maxDuration: castDur,
    flowers,
    arenaWarnMesh: warnGrp,
    warnMat
  });

  combatVfx.spawnSkillWave({ x: b.x, z: b.z, color: 0xf472b6, maxRadius: 7.0, duration: 0.50 });
  spawnFloatingText(`🌸 만개의 심판! 꽃 발판(${flowerCount}개) 위로!`, b.x, b.z, '#f9a8d4');
  showToast(`🌸 [만개의 심판] 원형 꽃 모양 안전지대 ${flowerCount}개 생성! ${castDur.toFixed(1)}초 내 꽃 위에 올라서지 않으면 최대 HP 70% 피해!`);
}

function triggerFloor8SeedDonut(targetRef) {
  if (!state.boss || state.combatType !== 'boss' || state.boss.hp <= 0) return;
  const b = state.boss;
  const bCtrl = b.mesh?.userData?.animCtrl;
  const cx = targetRef.x;
  const cz = targetRef.z;
  const innerSafeR = 2.25;
  const outerHitR = 5.85;
  const castDur = b.phase2 ? 1.35 : 1.60;

  b.swingTimer = castDur + 0.45;
  if (bCtrl) bCtrl.triggerWindup(castDur);

  // Visual Donut Telegraph (Outer danger ring + Inner bright green SAFE circle!)
  const grp = new THREE.Group();
  const outerMat = new THREE.MeshBasicMaterial({ color: 0xf43f5e, transparent: true, opacity: 0.30, side: THREE.DoubleSide, depthWrite: false });
  const outerRing = new THREE.Mesh(new THREE.RingGeometry(innerSafeR, outerHitR, 36), outerMat);
  outerRing.rotation.x = -Math.PI / 2;
  outerRing.position.y = 0.06;
  const innerMat = new THREE.MeshBasicMaterial({ color: 0x4ade80, transparent: true, opacity: 0.24, side: THREE.DoubleSide, depthWrite: false });
  const innerDisc = new THREE.Mesh(new THREE.CircleGeometry(innerSafeR, 28), innerMat);
  innerDisc.rotation.x = -Math.PI / 2;
  innerDisc.position.y = 0.068;
  const fillMat = new THREE.MeshBasicMaterial({ color: 0xfb7185, transparent: true, opacity: 0.44, side: THREE.DoubleSide, depthWrite: false });
  const fillRing = new THREE.Mesh(new THREE.RingGeometry(innerSafeR, outerHitR, 36), fillMat);
  fillRing.rotation.x = -Math.PI / 2;
  fillRing.position.y = 0.072;
  fillRing.scale.set(0.38, 0.38, 1);
  grp.add(outerRing, innerDisc, fillRing);
  grp.position.set(cx, 0, cz);
  scene.add(grp);

  spawnFloatingText('🌰 씨앗 도넛 폭탄! (안쪽 안전)', cx, cz, '#86efac');

  state.telegraphs.push({
    type: 'f8_donut',
    x: cx, z: cz,
    radius: outerHitR,
    innerSafeR,
    timer: castDur,
    maxDuration: castDur,
    mesh: grp,
    fillMesh: fillRing,
    fillMat,
    onResolve: () => {
      if (!state.boss || state.boss.hp <= 0 || state.boss.staggeredTimer > 0) return;
      const cb = state.boss;
      if (cb.mesh?.userData?.animCtrl) cb.mesh.userData.animCtrl.triggerAttack(2);
      state.shakeTimer = 0.24;
      combatVfx.spawnSkillWave({ x: cx, z: cz, color: 0xf43f5e, maxRadius: outerHitR, duration: 0.42 });
      combatVfx.spawnSkillWave({ x: cx, z: cz, color: 0x4ade80, maxRadius: innerSafeR, duration: 0.32 });

      // Synergy: Burn away any paralysis pollen zones overlapping the outer donut blast!
      let burnedCount = 0;
      for (let pi = state.f8PollenZones.length - 1; pi >= 0; pi--) {
        const pz = state.f8PollenZones[pi];
        const pd = Math.hypot(pz.x - cx, pz.z - cz);
        if (pd <= outerHitR + pz.radius * 0.6) {
          combatVfx.spawnHitSparks({ x: pz.x, y: 0.8, z: pz.z, color: 0xf97316, count: 10 });
          spawnFloatingText('🔥 꽃가루 소각!', pz.x, pz.z, '#fb923c');
          disposeGroupMeshes(pz.mesh);
          state.f8PollenZones.splice(pi, 1);
          burnedCount++;
        }
      }
      if (burnedCount > 0) {
        showToast(`🔥 씨앗 도넛 폭발로 마비 꽃가루 ${burnedCount}개를 태워 제거했습니다!`);
      }

      const dPl = Math.hypot(state.player.x - cx, state.player.z - cz);
      if (!state.player.downed && dPl > innerSafeR && dPl <= outerHitR) {
        damagePlayer(Math.round(cb.data.atk * 1.24), cb.element || 'none', cb, { unblockable: true });
      }
      state.allies.forEach((a) => {
        const dA = Math.hypot(a.x - cx, a.z - cz);
        if (!a.downed && dA > innerSafeR && dA <= outerHitR) {
          const rawAlly = Math.round(cb.data.atk * 0.78);
          const dmgA = Math.max(10, rawAlly - a.shield);
          a.shield = Math.max(0, a.shield - rawAlly);
          a.hp = Math.max(0, a.hp - dmgA);
          if (a.hp <= 0) a.downed = true;
        }
      });
    }
  });
}


// === v21.71 FLOOR 9 BOSS: CURSED GHOST PIRATE CAPTAIN MECHANIC HELPERS ===
function clearFloor9BossEffects() {
  if (Array.isArray(state.f9Maelstroms)) {
    state.f9Maelstroms.forEach((ms) => disposeGroupMeshes(ms.mesh));
    state.f9Maelstroms = [];
  }
  if (Array.isArray(state.f9AnchorDrops)) {
    state.f9AnchorDrops.forEach((an) => disposeGroupMeshes(an.mesh));
    state.f9AnchorDrops = [];
  }
}

function createF9PowderKegMesh() {
  const grp = new THREE.Group();
  const barrelMat = new THREE.MeshStandardMaterial({ color: 0x7c2d12, roughness: 0.78, metalness: 0.12 });
  const hoopMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.45, metalness: 0.72 });
  const glowMat = new THREE.MeshBasicMaterial({ color: 0xf97316 });
  const sparkMat = new THREE.MeshBasicMaterial({ color: 0xfde047 });

  const warnRing = new THREE.Mesh(
    new THREE.RingGeometry(0.88, 1.15, 24),
    new THREE.MeshBasicMaterial({ color: 0xf97316, transparent: true, opacity: 0.85, side: THREE.DoubleSide, depthWrite: false })
  );
  warnRing.rotation.x = -Math.PI / 2;
  warnRing.position.y = 0.07;
  grp.add(warnRing);

  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.58, 0.54, 1.25, 10), barrelMat);
  body.position.y = 0.65;
  const hoop1 = new THREE.Mesh(new THREE.TorusGeometry(0.59, 0.055, 6, 14), hoopMat);
  hoop1.rotation.x = Math.PI / 2;
  hoop1.position.y = 0.35;
  const hoop2 = new THREE.Mesh(new THREE.TorusGeometry(0.59, 0.055, 6, 14), hoopMat);
  hoop2.rotation.x = Math.PI / 2;
  hoop2.position.y = 0.96;

  // Burning cursed fuse spark on top
  const fuseOrb = new THREE.Mesh(new THREE.OctahedronGeometry(0.28, 1), sparkMat);
  fuseOrb.position.y = 1.48;
  const fuseHalo = new THREE.Mesh(
    new THREE.SphereGeometry(0.54, 8, 8),
    new THREE.MeshBasicMaterial({ color: 0xf97316, transparent: true, opacity: 0.38, blending: THREE.AdditiveBlending, depthWrite: false })
  );
  fuseHalo.position.y = 1.48;

  // Blast-radius hint ring (5.8m boss stagger/damage synergy ring!)
  const synergyRing = new THREE.Mesh(
    new THREE.RingGeometry(5.55, 5.80, 32),
    new THREE.MeshBasicMaterial({ color: 0xfbbf24, transparent: true, opacity: 0.22, side: THREE.DoubleSide, depthWrite: false })
  );
  synergyRing.rotation.x = -Math.PI / 2;
  synergyRing.position.y = 0.055;

  grp.add(body, hoop1, hoop2, fuseOrb, fuseHalo, synergyRing);
  grp.userData = { fuseOrb, fuseHalo, warnRing };
  return grp;
}

function createF9MaelstromMesh(outerR = 7.4, coreR = 4.6) {
  const grp = new THREE.Group();
  const outerMat = new THREE.MeshBasicMaterial({ color: 0x06b6d4, transparent: true, opacity: 0.22, side: THREE.DoubleSide, depthWrite: false });
  const outerDisc = new THREE.Mesh(new THREE.CircleGeometry(outerR, 36), outerMat);
  outerDisc.rotation.x = -Math.PI / 2;
  outerDisc.position.y = 0.055;

  const coreMat = new THREE.MeshBasicMaterial({ color: 0x0ea5e9, transparent: true, opacity: 0.38, side: THREE.DoubleSide, depthWrite: false });
  const coreDisc = new THREE.Mesh(new THREE.CircleGeometry(coreR, 32), coreMat);
  coreDisc.rotation.x = -Math.PI / 2;
  coreDisc.position.y = 0.068;

  const swirlGrp = new THREE.Group();
  swirlGrp.position.y = 0.085;
  const arcMat = new THREE.MeshBasicMaterial({ color: 0x67e8f9, transparent: true, opacity: 0.80, side: THREE.DoubleSide, depthWrite: false });
  for (let i = 0; i < 4; i++) {
    const ring = new THREE.Mesh(new THREE.RingGeometry(1.1 + i * 1.45, 1.38 + i * 1.45, 24, 1, i * 1.4, Math.PI * 1.25), arcMat);
    ring.rotation.x = -Math.PI / 2;
    swirlGrp.add(ring);
  }
  const cdRingMat = new THREE.MeshBasicMaterial({ color: 0xf43f5e, transparent: true, opacity: 0.85, side: THREE.DoubleSide, depthWrite: false });
  const cdRing = new THREE.Mesh(new THREE.RingGeometry(coreR - 0.16, coreR, 32), cdRingMat);
  cdRing.rotation.x = -Math.PI / 2;
  cdRing.position.y = 0.095;

  grp.add(outerDisc, coreDisc, swirlGrp, cdRing);
  grp.userData = { swirlGrp, cdRing, coreMat };
  return grp;
}

function createF9PhantomAnchorMesh() {
  const grp = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({
    color: 0x164e63,
    emissive: 0x22d3ee,
    emissiveIntensity: 0.72,
    roughness: 0.35,
    metalness: 0.80,
    transparent: true,
    opacity: 0.90
  });
  const shank = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.28, 3.6, 8), mat);
  shank.position.y = 1.8;
  const stock = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.32, 0.32), mat);
  stock.position.y = 3.1;
  const crown = new THREE.Mesh(new THREE.TorusGeometry(1.15, 0.22, 8, 16, Math.PI), mat);
  crown.rotation.z = Math.PI;
  crown.position.y = 1.25;
  const ringTop = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.10, 6, 12), mat);
  ringTop.position.y = 3.75;
  grp.add(shank, stock, crown, ringTop);
  return grp;
}

function triggerFloor9BroadsideBarrage() {
  if (!state.boss || state.combatType !== 'boss' || state.boss.hp <= 0) return;
  const b = state.boss;
  const bCtrl = b.mesh?.userData?.animCtrl;
  const castDur = b.phase2 ? 1.38 : 1.62;
  const laneW = 3.1;
  const laneLen = 34.0;

  b.castingSpecial = true;
  b.swingTimer = castDur + 0.65;
  if (bCtrl) bCtrl.triggerWindup(castDur);

  // Alternate horizontal (East-West) and vertical (North-South) ghost ship broadside lanes with clear safe corridors!
  const horizontal = Math.random() < 0.55;
  const laneCoords = b.phase2
    ? [-11.4, -5.7, 0.0, 5.7, 11.4]
    : [-9.2, -3.1, 3.1, 9.2];
  // Remove 1 random lane so there is always a wide safe corridor + narrow gaps between lanes
  const skipIdx = Math.floor(Math.random() * laneCoords.length);
  const activeLanes = laneCoords.filter((_, i) => i !== skipIdx);

  activeLanes.forEach((coord, lIdx) => {
    const sx = horizontal ? -17.0 : coord;
    const sz = horizontal ? coord : -17.0;
    const ang = horizontal ? Math.PI / 2 : 0;
    const dur = Number((castDur + lIdx * 0.14).toFixed(2));
    if (isOnlineHost(save)) {
      broadcastOnlineTelegraph({
        type: 'line', x: sx, z: sz, radius: laneLen, width: laneW, angle: ang,
        duration: dur, color: 0xef4444, dmgMult: 1.32, unblockable: true
      });
    }
    createTelegraph({
      type: 'line', x: sx, z: sz, radius: laneLen, width: laneW, angle: ang,
      duration: dur, color: 0xef4444,
      onResolve: () => {
        if (lIdx === activeLanes.length - 1 && state.boss) state.boss.castingSpecial = false;
        if (!state.boss || state.boss.hp <= 0 || state.boss.staggeredTimer > 0) return;
        const cb = state.boss;
        if (lIdx === 0) {
          if (cb.mesh?.userData?.animCtrl) cb.mesh.userData.animCtrl.triggerAttack(1);
          state.shakeTimer = 0.34;
        }
        const fx = Math.sin(ang), fz = Math.cos(ang);
        for (let stepD = 3.0; stepD <= 31.0; stepD += 5.6) {
          const ex = sx + fx * stepD;
          const ez = sz + fz * stepD;
          combatVfx.spawnSkillWave({ x: ex, z: ez, color: 0x22d3ee, maxRadius: 2.35, duration: 0.36 });
          combatVfx.spawnHitSparks({ x: ex, y: 1.0, z: ez, color: 0xf97316, count: 8 });
        }
        const hitOnLane = (px, pz) => {
          const rx = px - sx, rz = pz - sz;
          const along = rx * fx + rz * fz;
          const perp = Math.abs(rx * fz - rz * fx);
          return along >= -0.5 && along <= laneLen + 0.5 && perp <= laneW * 0.52;
        };
        if (!state.player.downed && hitOnLane(state.player.x, state.player.z)) {
          damagePlayer(Math.round(cb.data.atk * 1.32), cb.element || 'none', cb, { unblockable: true });
        }
        state.allies.forEach((a) => {
          if (!a.downed && hitOnLane(a.x, a.z)) {
            const rawAlly = Math.round(cb.data.atk * 0.80);
            const dmgA = Math.max(10, rawAlly - a.shield);
            a.shield = Math.max(0, a.shield - rawAlly);
            a.hp = Math.max(0, a.hp - dmgA);
            if (a.hp <= 0) a.downed = true;
          }
        });
      }
    });
  });

  combatVfx.spawnSkillWave({ x: b.x, z: b.z, color: 0x22d3ee, maxRadius: 6.8, duration: 0.48 });
  spawnFloatingText('☠️ 유령함대 현측 일제 포격!', b.x, b.z, '#67e8f9');
  showToast('☠️ [현측 일제 포격] 갑판을 가로지르는 유령 대포 레인을 피해 빈 안전 통로로 이동하세요!');
}

function triggerFloor9AbyssalMaelstrom() {
  if (!state.boss || state.combatType !== 'boss' || state.boss.hp <= 0) return;
  const b = state.boss;
  const bCtrl = b.mesh?.userData?.animCtrl;
  const cx = (b.x + state.player.x) * 0.5;
  const cz = (b.z + state.player.z) * 0.5;
  const pt = { x: cx, z: cz };
  clampArenaPos(pt);
  const outerR = 8.4;
  const coreR = 4.6;
  const dur = 3.2;

  b.swingTimer = 0.85;
  if (bCtrl) bCtrl.triggerAttack(2);
  const mesh = createF9MaelstromMesh(outerR, coreR);
  mesh.position.set(pt.x, 0, pt.z);
  scene.add(mesh);

  state.f9Maelstroms.push({
    x: pt.x, z: pt.z,
    outerR, coreR,
    timer: dur,
    maxDuration: dur,
    pullStrength: b.phase2 ? 2.55 : 2.15,
    mesh
  });

  combatVfx.spawnSkillWave({ x: pt.x, z: pt.z, color: 0x06b6d4, maxRadius: outerR, duration: 0.46 });
  spawnFloatingText('🌀 심연의 소용돌이! (바깥으로 탈출!)', pt.x, pt.z, '#22d3ee');
  showToast('🌀 [심연의 소용돌이] 중심으로 강하게 끌려들어갑니다! 3.2초 뒤 중앙 폭발 전에 바깥으로 탈출하세요!');
}

function triggerFloor9PowderKegs(kegCount = 3) {
  if (!state.boss || state.combatType !== 'boss' || state.boss.hp <= 0) return;
  const b = state.boss;
  // Clean previous F9 kegs first
  for (let ti = state.totems.length - 1; ti >= 0; ti--) {
    if (state.totems[ti]?.isF9Keg) {
      removeTotemAndCleanup(state.totems[ti]);
      state.totems.splice(ti, 1);
    }
  }

  const kegHp = Math.max(1100, Math.round(b.maxHp * 0.036));
  const baseAng = Math.random() * Math.PI * 2;
  if (b.mesh?.userData?.animCtrl) b.mesh.userData.animCtrl.triggerAttack(1);
  combatVfx.spawnSkillWave({ x: b.x, z: b.z, color: 0xf97316, maxRadius: 8.0, duration: 0.50 });
  state.shakeTimer = Math.max(state.shakeTimer || 0, 0.24);

  for (let i = 0; i < kegCount; i++) {
    const a = baseAng + (i / kegCount) * Math.PI * 2;
    const distR = i === 0 ? 4.4 : 7.6;
    const pt = { x: b.x + Math.cos(a) * distR, z: b.z + Math.sin(a) * distR };
    clampArenaPos(pt);
    const mesh = createF9PowderKegMesh();
    mesh.position.set(pt.x, 0, pt.z);
    scene.add(mesh);
    state.totems.push({
      id: `f9_keg_${Date.now()}_${i}`,
      isF9Keg: true,
      x: pt.x, z: pt.z,
      hp: kegHp, maxHp: kegHp,
      mesh,
      hpBarEl: null, hpFillEl: null, hpVisible: false
    });
    combatVfx.spawnHitSparks({ x: pt.x, y: 1.0, z: pt.z, color: 0xf97316, count: 12 });
  }

  b.f9KegTimer = 10.0;
  b.f9KegActive = true;
  spawnFloatingText(`💣 저주 화약통 ${kegCount}개 투하! (10초)`, b.x, b.z, '#fb923c');
  showToast(`💣 저주받은 화약통 ${kegCount}개 투하! 10초 내 파괴 시 보스 근처(5.8m)면 4% 폭발피해+2초 경직, 방치 시 대폭발!`);
}

function spawnFloor9BossCrew() {
  if (!state.boss || state.combatType !== 'boss') return;
  const dg9 = DUNGEONS['9-1'] || { mobHp: 5800, mobAtk: 310 };
  const b = state.boss;
  for (let i = 0; i < 2; i++) {
    const offAng = i === 0 ? -1.15 : 1.15;
    const spawnAng = Math.atan2(state.player.x - b.x, state.player.z - b.z) + offAng;
    const pt = {
      x: b.x + Math.sin(spawnAng) * 4.5,
      z: b.z + Math.cos(spawnAng) * 4.5
    };
    clampArenaPos(pt);
    const cMesh = buildMobMesh(9, false, 'sea_occultist');
    cMesh.position.set(pt.x, 0, pt.z);
    scene.add(cMesh);
    const cHp = Math.round(dg9.mobHp * 0.92);
    const cAtk = Math.round(dg9.mobAtk * 0.92);
    state.mobs.push({
      id: `f9_boss_crew_${i}_${Date.now()}`,
      name: '심해 문어 선원',
      isMidBoss: false,
      isBossSummon: true,
      mobKind: 'sea_occultist',
      element: getSafeDungeonMobElement(9, false),
      x: pt.x, z: pt.z, rotY: 0,
      hp: cHp, maxHp: cHp,
      atk: cAtk,
      speed: 3.35,
      range: 5.8,
      atkTimer: 1.05 + i * 0.35,
      stagger: 0, staggeredTimer: 0, pendingHits: [], lungeTimer: 0,
      mesh: cMesh
    });
    combatVfx.spawnSkillWave({ x: pt.x, z: pt.z, color: 0x22d3ee, maxRadius: 2.8, duration: 0.42 });
    combatVfx.spawnHitSparks({ x: pt.x, y: 1.1, z: pt.z, color: 0x67e8f9, count: 14 });
  }
  state.shakeTimer = Math.max(state.shakeTimer || 0, 0.24);
  spawnFloatingText('🐙 심해 문어 선원 2마리 소집!', b.x, b.z, '#67e8f9');
  showToast('🐙 HP 2줄 감소 (2페이즈)! 유령 선장이 [심해 문어 선원 2마리]를 갑판으로 소집했습니다!');
  if (isOnlineHost(save)) broadcastOnlineWorld(buildHostWorldSnapshot(), true);
}

function triggerFloor9PhantomAnchorJudgment({ isHp25Burst = false } = {}) {
  if (!state.boss || state.combatType !== 'boss' || state.boss.hp <= 0) return;
  const b = state.boss;
  if (b.f9AnchorActive) {
    if (isHp25Burst) triggerFloor9PowderKegs(2);
    return;
  }
  b.f9AnchorActive = true;
  const runId = (b.f9AnchorRunId || 0) + 1;
  b.f9AnchorRunId = runId;
  b.swingTimer = Math.max(b.swingTimer || 0, 0.85);
  if (b.mesh?.userData?.animCtrl) b.mesh.userData.animCtrl.triggerAttack(1);
  spawnFloatingText('⚓ 유령선의 닻 심판! (3연속 낙하)', b.x, b.z, '#38bdf8');
  showToast(isHp25Burst
    ? '⚓ HP 3줄 감소! [유령선의 닻 심판] 3연속 추적 낙하 + 최후의 화약통 2개 투하!'
    : '⚓ [유령선의 닻 심판] 거대한 유령 닻이 3회 연속 추적 낙하합니다 — 계속 이동해 회피하세요!');

  const dropR = 3.45;
  const spawnOneAnchor = (seqIdx) => {
    if (!state.boss || state.boss.hp <= 0 || state.combatType !== 'boss' || state.boss.data?.floor !== 9 || state.boss.f9AnchorRunId !== runId) return;
    const pt = { x: state.player.x, z: state.player.z };
    clampArenaPos(pt);
    const castDur = 1.08;
    const aMesh = createF9PhantomAnchorMesh();
    aMesh.position.set(pt.x, 9.5, pt.z);
    scene.add(aMesh);
    state.f9AnchorDrops.push({ x: pt.x, z: pt.z, timer: castDur, maxDuration: castDur, mesh: aMesh });

    if (isOnlineHost(save)) {
      broadcastOnlineTelegraph({
        type: 'circle', x: pt.x, z: pt.z, radius: dropR,
        duration: castDur, color: 0xef4444, dmgMult: 1.38, unblockable: true
      });
    }
    createTelegraph({
      type: 'circle', x: pt.x, z: pt.z, radius: dropR,
      duration: castDur, color: 0xef4444,
      onResolve: () => {
        if (!state.boss || state.boss.hp <= 0 || state.boss.staggeredTimer > 0) return;
        const cb = state.boss;
        state.shakeTimer = 0.34;
        combatVfx.spawnSkillWave({ x: pt.x, z: pt.z, color: 0x22d3ee, maxRadius: dropR + 0.6, duration: 0.44 });
        combatVfx.spawnHitSparks({ x: pt.x, y: 1.1, z: pt.z, color: 0x67e8f9, count: 18 });
        if (!state.player.downed && Math.hypot(state.player.x - pt.x, state.player.z - pt.z) <= dropR) {
          damagePlayer(Math.round(cb.data.atk * 1.38), cb.element || 'none', cb, { unblockable: true });
        }
        state.allies.forEach((a) => {
          if (!a.downed && Math.hypot(a.x - pt.x, a.z - pt.z) <= dropR) {
            const rawAlly = Math.round(cb.data.atk * 0.84);
            const dmgA = Math.max(10, rawAlly - a.shield);
            a.shield = Math.max(0, a.shield - rawAlly);
            a.hp = Math.max(0, a.hp - dmgA);
            if (a.hp <= 0) a.downed = true;
          }
        });
      }
    });
  };

  spawnOneAnchor(0);
  setTimeout(() => spawnOneAnchor(1), 1150);
  setTimeout(() => {
    spawnOneAnchor(2);
    if (state.boss && state.boss.f9AnchorRunId === runId) {
      state.boss.f9AnchorActive = false;
    }
    if (isHp25Burst && state.boss && state.boss.hp > 0 && state.combatType === 'boss' && state.boss.f9AnchorRunId === runId) {
      triggerFloor9PowderKegs(2);
    }
  }, 2300);
}


// === v21.72 FLOOR 10 BOSS: IMMORTAL SKELETON LORD MECHANIC HELPERS ===
function clearFloor10BossEffects() {
  if (Array.isArray(state.f10BoneCages)) {
    state.f10BoneCages.forEach((cg) => disposeGroupMeshes(cg.mesh));
    state.f10BoneCages = [];
  }
  if (Array.isArray(state.f10ClockBlades)) {
    state.f10ClockBlades.forEach((cb) => disposeGroupMeshes(cb.mesh));
    state.f10ClockBlades = [];
  }
}

function shatterFloor10ClockBlades(showMsg = true) {
  if (!Array.isArray(state.f10ClockBlades) || state.f10ClockBlades.length === 0) return;
  state.f10ClockBlades.forEach((cb) => {
    combatVfx.spawnSkillWave({ x: cb.x, z: cb.z, color: 0xfde047, maxRadius: 7.2, duration: 0.44 });
    combatVfx.spawnHitSparks({ x: cb.x, y: 1.4, z: cb.z, color: 0xe879f9, count: 22 });
    disposeGroupMeshes(cb.mesh);
  });
  state.f10ClockBlades = [];
  if (state.boss) {
    state.boss.castingSpecial = false;
  }
  if (showMsg && state.boss) {
    spawnFloatingText('💥 사신의 회전 대검 파쇄!', state.boss.x, state.boss.z, '#fde047');
  }
}

function createF10ClockBladesMesh(bladeCount = 2, bladeLen = 16.5, spinDir = 1) {
  const grp = new THREE.Group();

  // Floor Clockwork Dial (outer arcane rim + inner orbit guide ring)
  const outerDial = new THREE.Mesh(
    new THREE.RingGeometry(bladeLen - 0.35, bladeLen, 48),
    new THREE.MeshBasicMaterial({ color: 0xa855f7, transparent: true, opacity: 0.36, side: THREE.DoubleSide, depthWrite: false })
  );
  outerDial.rotation.x = -Math.PI / 2;
  outerDial.position.y = 0.055;

  const innerDial = new THREE.Mesh(
    new THREE.RingGeometry(4.8, 5.12, 36),
    new THREE.MeshBasicMaterial({ color: 0xfbbf24, transparent: true, opacity: 0.48, side: THREE.DoubleSide, depthWrite: false })
  );
  innerDial.rotation.x = -Math.PI / 2;
  innerDial.position.y = 0.068;

  // Directional spin chevron markers around inner dial so player immediately sees clockwise / counter-clockwise
  const arrowGrp = new THREE.Group();
  arrowGrp.position.y = 0.082;
  const arrowMat = new THREE.MeshBasicMaterial({ color: 0xfde047, transparent: true, opacity: 0.85, side: THREE.DoubleSide, depthWrite: false });
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const chev = new THREE.Mesh(new THREE.ConeGeometry(0.38, 0.92, 3), arrowMat);
    chev.position.set(Math.sin(a) * 5.6, 0, Math.cos(a) * 5.6);
    // Point tangent in spin direction
    chev.rotation.x = Math.PI / 2;
    chev.rotation.z = -a - (spinDir > 0 ? Math.PI / 2 : -Math.PI / 2);
    arrowGrp.add(chev);
  }

  // Rotating Spectral Greatswords Container
  const rotorGrp = new THREE.Group();
  const bladeMats = [];
  const stripMats = [];
  const auraMats = [];
  for (let k = 0; k < bladeCount; k++) {
    const bAng = (k / bladeCount) * Math.PI * 2;
    const arm = new THREE.Group();
    arm.rotation.y = bAng;

    // Floor danger lane strip directly under the blade
    const stripMat = new THREE.MeshBasicMaterial({
      color: 0xf59e0b,
      transparent: true,
      opacity: 0.36,
      side: THREE.DoubleSide,
      depthWrite: false
    });
    const strip = new THREE.Mesh(new THREE.PlaneGeometry(1.62, bladeLen - 0.8), stripMat);
    strip.rotation.x = -Math.PI / 2;
    strip.position.set(0, 0.088, 0.8 + (bladeLen - 0.8) * 0.5);
    stripMats.push(stripMat);

    // Golden Crossguard Hilt near the boss
    const guard = new THREE.Mesh(
      new THREE.BoxGeometry(1.65, 0.28, 0.36),
      new THREE.MeshBasicMaterial({ color: 0xfbbf24, transparent: true, opacity: 0.88 })
    );
    guard.position.set(0, 1.18, 1.35);

    // Colossal 3D Spectral Greatsword Beam Core
    const coreMat = new THREE.MeshBasicMaterial({
      color: 0xe879f9,
      transparent: true,
      opacity: 0.32
    });
    const bladeMesh = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.22, bladeLen - 1.4), coreMat);
    bladeMesh.position.set(0, 1.18, 1.4 + (bladeLen - 1.4) * 0.5);
    bladeMats.push(coreMat);

    // Outer Additive Spectral Energy Aura
    const auraMat = new THREE.MeshBasicMaterial({
      color: 0xa855f7,
      transparent: true,
      opacity: 0.18,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    const auraMesh = new THREE.Mesh(new THREE.BoxGeometry(1.22, 0.44, bladeLen - 1.2), auraMat);
    auraMesh.position.set(0, 1.18, 1.3 + (bladeLen - 1.2) * 0.5);
    auraMats.push(auraMat);

    // Glowing blade tip point
    const tip = new THREE.Mesh(new THREE.ConeGeometry(0.54, 1.35, 4), coreMat);
    tip.rotation.x = Math.PI / 2;
    tip.position.set(0, 1.18, bladeLen + 0.35);

    arm.add(strip, guard, bladeMesh, auraMesh, tip);
    rotorGrp.add(arm);
  }

  grp.add(outerDial, innerDial, arrowGrp, rotorGrp);
  grp.userData = { rotorGrp, arrowGrp, arrowMat, bladeMats, stripMats, auraMats };
  return grp;
}

function spawnFloor10CrossOverlayWave(bx, bz, isDiagonal = false, castDur = 1.30) {
  if (!state.boss || state.combatType !== 'boss' || state.boss.hp <= 0 || state.boss.staggeredTimer > 0) return;
  const laneW = 2.95;
  const laneLen = 34.0;
  const angles = isDiagonal
    ? [Math.PI / 4, Math.PI * 3 / 4]
    : [0, Math.PI / 2];
  const waveCol = isDiagonal ? 0xf43f5e : 0xc084fc;

  angles.forEach((ang, aIdx) => {
    const fx = Math.sin(ang), fz = Math.cos(ang);
    const sx = bx - fx * (laneLen * 0.5);
    const sz = bz - fz * (laneLen * 0.5);
    if (isOnlineHost(save)) {
      broadcastOnlineTelegraph({
        type: 'line', x: sx, z: sz, radius: laneLen, width: laneW, angle: ang,
        duration: castDur, color: 0xef4444, dmgMult: 1.28, unblockable: true
      });
    }
    createTelegraph({
      type: 'line', x: sx, z: sz, radius: laneLen, width: laneW, angle: ang,
      duration: castDur, color: 0xef4444,
      onResolve: () => {
        if (!state.boss || state.boss.hp <= 0 || state.boss.staggeredTimer > 0) return;
        const cb = state.boss;
        if (aIdx === 0) state.shakeTimer = Math.max(state.shakeTimer || 0, 0.24);
        for (let stepD = 2.5; stepD <= laneLen - 2.0; stepD += 5.4) {
          const ex = sx + fx * stepD;
          const ez = sz + fz * stepD;
          combatVfx.spawnSkillWave({ x: ex, z: ez, color: waveCol, maxRadius: 2.15, duration: 0.32 });
          combatVfx.spawnHitSparks({ x: ex, y: 1.0, z: ez, color: 0xe879f9, count: 6 });
        }
        const hitOnBlade = (px, pz) => {
          const rx = px - sx, rz = pz - sz;
          const along = rx * fx + rz * fz;
          const perp = Math.abs(rx * fz - rz * fx);
          return along >= -0.5 && along <= laneLen + 0.5 && perp <= laneW * 0.52;
        };
        if (!state.player.downed && hitOnBlade(state.player.x, state.player.z)) {
          damagePlayer(Math.round(cb.data.atk * 1.28), cb.element || 'none', cb, { unblockable: true });
        }
        state.allies.forEach((a) => {
          if (!a.downed && hitOnBlade(a.x, a.z)) {
            const rawAlly = Math.round(cb.data.atk * 0.76);
            const dmgA = Math.max(10, rawAlly - a.shield);
            a.shield = Math.max(0, a.shield - rawAlly);
            a.hp = Math.max(0, a.hp - dmgA);
            if (a.hp <= 0) a.downed = true;
          }
        });
      }
    });
  });
}

function triggerFloor10ClockworkBlades() {
  if (!state.boss || state.combatType !== 'boss' || state.boss.hp <= 0) return;
  if (state.f10ClockBlades.length > 0) return;
  const b = state.boss;
  const bCtrl = b.mesh?.userData?.animCtrl;
  const isP2 = Boolean(b.phase2);
  const bladeCount = isP2 ? 3 : 2;
  const bladeLen = 16.5;
  const warnDur = 1.15;
  const spinDur = isP2 ? 6.8 : 4.6;
  const spinDir = Math.random() < 0.5 ? 1 : -1;
  // Offset initial blade angle away from player so player never gets insta-hit at start!
  const pAng = Math.atan2(state.player.x - b.x, state.player.z - b.z);
  const startAngle = pAng + Math.PI / bladeCount;

  const pt = { x: b.x, z: b.z };
  clampArenaPos(pt);
  b.castingSpecial = true;
  b.swingTimer = warnDur + spinDur + (isP2 ? 1.5 : 0.7);
  if (bCtrl) bCtrl.triggerWindup(warnDur);

  const mesh = createF10ClockBladesMesh(bladeCount, bladeLen, spinDir);
  mesh.position.set(pt.x, 0, pt.z);
  mesh.userData.rotorGrp.rotation.y = startAngle;
  scene.add(mesh);

  state.f10ClockBlades.push({
    x: pt.x, z: pt.z,
    isP2,
    bladeCount,
    bladeLen,
    baseAngle: startAngle,
    spinDir,
    angSpeed: isP2 ? 1.18 : 1.05,
    warnTimer: warnDur,
    dirCueTimer: 1.0,
    activeTimer: spinDur,
    elapsed: 0,
    pauseTimer: 0,
    willReverse: isP2,
    reversed: false,
    crossStage: 0,
    playerHitCd: 0,
    allyHitCds: {},
    sparkAccum: 0,
    mesh
  });

  combatVfx.spawnSkillWave({ x: pt.x, z: pt.z, color: 0xa855f7, maxRadius: 7.5, duration: 0.48 });
  const dirLabel = spinDir > 0 ? '시계(↻)' : '반시계(↺)';
  spawnFloatingText(isP2 ? `⏳ 사신의 회전 대검 3자루! (${dirLabel} · +/× 연계)` : `⏳ 사신의 회전 대검! (${dirLabel})`, pt.x, pt.z, '#f0abfc');
  showToast(isP2
    ? `⏳ [사신의 회전 대검 — 2페이즈] ${dirLabel} 고속 회전 중 [+ / ×] 검기 연계 & 중간 [역회전]! 검날과 바닥 검기를 동시에 회피하세요!`
    : `⏳ [사신의 회전 대검] 1초 방향 예고(${dirLabel}) 후 거대한 유령 대검 2자루가 고속 회전합니다!`);
}

function createF10SoulCrystalMesh() {
  const grp = new THREE.Group();
  const baseMat = new THREE.MeshStandardMaterial({ color: 0x272038, roughness: 0.65, metalness: 0.30 });
  const crystalMat = new THREE.MeshStandardMaterial({
    color: 0xa855f7,
    emissive: 0x9333ea,
    emissiveIntensity: 0.85,
    roughness: 0.22,
    metalness: 0.55
  });

  const warnRing = new THREE.Mesh(
    new THREE.RingGeometry(0.95, 1.25, 24),
    new THREE.MeshBasicMaterial({ color: 0xc084fc, transparent: true, opacity: 0.85, side: THREE.DoubleSide, depthWrite: false })
  );
  warnRing.rotation.x = -Math.PI / 2;
  warnRing.position.y = 0.07;

  const pedestal = new THREE.Mesh(new THREE.CylinderGeometry(0.58, 0.76, 0.42, 6), baseMat);
  pedestal.position.y = 0.21;

  const crystal = new THREE.Mesh(new THREE.OctahedronGeometry(0.62, 0), crystalMat);
  crystal.scale.set(0.82, 1.68, 0.82);
  crystal.position.y = 1.48;

  const orbitRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.82, 0.055, 6, 18),
    new THREE.MeshBasicMaterial({ color: 0xfde047 })
  );
  orbitRing.position.y = 1.48;
  orbitRing.rotation.x = Math.PI / 3;

  const halo = new THREE.Mesh(
    new THREE.SphereGeometry(1.05, 8, 8),
    new THREE.MeshBasicMaterial({ color: 0xa855f7, transparent: true, opacity: 0.28, blending: THREE.AdditiveBlending, depthWrite: false })
  );
  halo.position.y = 1.48;

  grp.add(warnRing, pedestal, crystal, orbitRing, halo);
  grp.userData = { crystal, orbitRing, warnRing };
  return grp;
}

function createF10BoneCageMesh(radius = 6.2, safeInside = true) {
  const grp = new THREE.Group();
  const boneMat = new THREE.MeshStandardMaterial({ color: 0xe7e5e4, roughness: 0.65, metalness: 0.12 });
  const dangerMat = new THREE.MeshBasicMaterial({ color: 0xef4444, transparent: true, opacity: 0.30, side: THREE.DoubleSide, depthWrite: false });
  const safeMat = new THREE.MeshBasicMaterial({ color: 0x34d399, transparent: true, opacity: 0.24, side: THREE.DoubleSide, depthWrite: false });

  // Visual inner & outer danger/safe cue rings
  const innerDisc = new THREE.Mesh(new THREE.CircleGeometry(radius, 36), safeInside ? safeMat : dangerMat);
  innerDisc.rotation.x = -Math.PI / 2;
  innerDisc.position.y = 0.06;

  const outerRing = new THREE.Mesh(new THREE.RingGeometry(radius, 17.5, 40), safeInside ? dangerMat : safeMat);
  outerRing.rotation.x = -Math.PI / 2;
  outerRing.position.y = 0.055;

  const borderRing = new THREE.Mesh(
    new THREE.RingGeometry(radius - 0.18, radius + 0.18, 36),
    new THREE.MeshBasicMaterial({ color: safeInside ? 0x4ade80 : 0xf43f5e, transparent: true, opacity: 0.92, side: THREE.DoubleSide, depthWrite: false })
  );
  borderRing.rotation.x = -Math.PI / 2;
  borderRing.position.y = 0.085;

  const fillRing = new THREE.Mesh(
    new THREE.RingGeometry(radius - 0.12, radius + 0.04, 36),
    new THREE.MeshBasicMaterial({ color: 0xfde047, transparent: true, opacity: 0.85, side: THREE.DoubleSide, depthWrite: false })
  );
  fillRing.rotation.x = -Math.PI / 2;
  fillRing.position.y = 0.095;

  // 14 rising 3D Bone Spikes forming the Skeleton Lord's Bone Cage perimeter
  const spikesGrp = new THREE.Group();
  for (let i = 0; i < 14; i++) {
    const a = (i / 14) * Math.PI * 2;
    const sp = new THREE.Mesh(new THREE.ConeGeometry(0.26, 2.35, 5), boneMat);
    sp.position.set(Math.cos(a) * radius, 1.12, Math.sin(a) * radius);
    sp.rotation.z = Math.cos(a) * (safeInside ? 0.16 : -0.16);
    sp.rotation.x = Math.sin(a) * (safeInside ? -0.16 : 0.16);
    spikesGrp.add(sp);
  }

  grp.add(innerDisc, outerRing, borderRing, fillRing, spikesGrp);
  grp.userData = { fillRing, spikesGrp, dangerMat };
  return grp;
}

function triggerFloor10ReaperCross() {
  if (!state.boss || state.combatType !== 'boss' || state.boss.hp <= 0) return;
  const b = state.boss;
  const bCtrl = b.mesh?.userData?.animCtrl;
  const waveCount = b.phase2 ? 3 : 2;
  const baseCast = b.phase2 ? 1.18 : 1.36;
  const laneW = 3.15;
  const laneLen = 34.0;
  const bx = b.x, bz = b.z;
  const runId = (b.f10CrossRunId || 0) + 1;
  b.f10CrossRunId = runId;

  b.castingSpecial = true;
  b.swingTimer = baseCast + 0.65;
  if (bCtrl) bCtrl.triggerWindup(baseCast);

  const fireWave = (waveIdx) => {
    if (!state.boss || state.boss.hp <= 0 || state.combatType !== 'boss' || state.boss.data?.floor !== 10 || state.boss.f10CrossRunId !== runId) return;
    const isDiagonal = (waveIdx % 2) === 1;
    const angles = isDiagonal
      ? [Math.PI / 4, Math.PI * 3 / 4]
      : [0, Math.PI / 2];
    const castDur = waveIdx === 0 ? baseCast : (b.phase2 ? 0.96 : 1.08);
    const waveCol = isDiagonal ? 0xf43f5e : 0xc084fc;

    angles.forEach((ang, aIdx) => {
      const fx = Math.sin(ang), fz = Math.cos(ang);
      const sx = bx - fx * (laneLen * 0.5);
      const sz = bz - fz * (laneLen * 0.5);
      if (isOnlineHost(save)) {
        broadcastOnlineTelegraph({
          type: 'line', x: sx, z: sz, radius: laneLen, width: laneW, angle: ang,
          duration: castDur, color: 0xef4444, dmgMult: 1.34, unblockable: true
        });
      }
      createTelegraph({
        type: 'line', x: sx, z: sz, radius: laneLen, width: laneW, angle: ang,
        duration: castDur, color: 0xef4444,
        onResolve: () => {
          if (waveIdx === waveCount - 1 && aIdx === angles.length - 1 && state.boss) state.boss.castingSpecial = false;
          if (!state.boss || state.boss.hp <= 0 || state.boss.staggeredTimer > 0) return;
          const cb = state.boss;
          if (aIdx === 0) {
            if (cb.mesh?.userData?.animCtrl) cb.mesh.userData.animCtrl.triggerAttack(isDiagonal ? 2 : 1);
            state.shakeTimer = 0.30;
          }
          for (let stepD = 2.5; stepD <= laneLen - 2.0; stepD += 5.2) {
            const ex = sx + fx * stepD;
            const ez = sz + fz * stepD;
            combatVfx.spawnSkillWave({ x: ex, z: ez, color: waveCol, maxRadius: 2.3, duration: 0.34 });
            combatVfx.spawnHitSparks({ x: ex, y: 1.0, z: ez, color: 0xe879f9, count: 7 });
          }
          const hitOnBlade = (px, pz) => {
            const rx = px - sx, rz = pz - sz;
            const along = rx * fx + rz * fz;
            const perp = Math.abs(rx * fz - rz * fx);
            return along >= -0.5 && along <= laneLen + 0.5 && perp <= laneW * 0.52;
          };
          if (!state.player.downed && hitOnBlade(state.player.x, state.player.z)) {
            damagePlayer(Math.round(cb.data.atk * 1.34), cb.element || 'none', cb, { unblockable: true });
          }
          state.allies.forEach((a) => {
            if (!a.downed && hitOnBlade(a.x, a.z)) {
              const rawAlly = Math.round(cb.data.atk * 0.80);
              const dmgA = Math.max(10, rawAlly - a.shield);
              a.shield = Math.max(0, a.shield - rawAlly);
              a.hp = Math.max(0, a.hp - dmgA);
              if (a.hp <= 0) a.downed = true;
            }
          });
        }
      });
    });
  };

  fireWave(0);
  setTimeout(() => fireWave(1), Math.round(baseCast * 1000) + 120);
  if (waveCount >= 3) {
    setTimeout(() => fireWave(2), Math.round(baseCast * 1000) + 1120);
  }

  combatVfx.spawnSkillWave({ x: bx, z: bz, color: 0xa855f7, maxRadius: 6.5, duration: 0.48 });
  spawnFloatingText(waveCount >= 3 ? '💀 사신의 십자→X→십자 검기!' : '💀 사신의 십자→X자 검기!', bx, bz, '#e879f9');
  showToast(waveCount >= 3
    ? '💀 [사신의 검기 난무] 십자(+) → X자(×) → 십자(+) 3연속 교대 검기! 빈 각도로 스텝 회피하세요!'
    : '💀 [사신의 십자 검기] 십자(+) 직후 X자(×) 검기가 교대 발사됩니다! 빈 각도로 이동해 회피하세요!');
}

function triggerFloor10BoneCageSweep() {
  if (!state.boss || state.combatType !== 'boss' || state.boss.hp <= 0) return;
  const b = state.boss;
  const bCtrl = b.mesh?.userData?.animCtrl;
  const safeInside = Math.random() < 0.52;
  const radius = 6.2;
  const dur = b.phase2 ? 1.52 : 1.78;
  const pt = { x: b.x, z: b.z };
  clampArenaPos(pt);

  b.swingTimer = dur + 0.55;
  if (bCtrl) bCtrl.triggerWindup(dur);

  const mesh = createF10BoneCageMesh(radius, safeInside);
  mesh.position.set(pt.x, 0, pt.z);
  scene.add(mesh);

  state.f10BoneCages.push({
    x: pt.x, z: pt.z,
    radius,
    safeInside,
    timer: dur,
    maxDuration: dur,
    mesh
  });

  combatVfx.spawnSkillWave({ x: pt.x, z: pt.z, color: safeInside ? 0x4ade80 : 0xf43f5e, maxRadius: radius, duration: 0.42 });
  spawnFloatingText(safeInside ? '⛓️ 뼈 감옥: 안쪽 안전!' : '⛓️ 뼈 감옥: 바깥 안전!', pt.x, pt.z, safeInside ? '#4ade80' : '#fb7185');
  showToast(safeInside
    ? '⛓️ [뼈 감옥 링 — 외곽 멸살] 초록빛 뼈 원 안쪽(보스 근처)이 안전지대입니다! 안으로 모이세요!'
    : '⛓️ [뼈 감옥 링 — 내부 처형] 원 안쪽에서 뼈 창이 솟아오릅니다! 뼈 원 바깥으로 탈출하세요!');
}

function triggerFloor10SoulCrystals(crystalCount = 2, hasTimer = false) {
  if (!state.boss || state.combatType !== 'boss' || state.boss.hp <= 0) return;
  const b = state.boss;
  for (let ti = state.totems.length - 1; ti >= 0; ti--) {
    if (state.totems[ti]?.isF10Phylactery) {
      removeTotemAndCleanup(state.totems[ti]);
      state.totems.splice(ti, 1);
    }
  }

  const cHp = Math.max(1500, Math.round(b.maxHp * (hasTimer ? 0.036 : 0.042)));
  const baseAng = Math.random() * Math.PI * 2;
  if (b.mesh?.userData?.animCtrl) b.mesh.userData.animCtrl.triggerAttack(1);
  combatVfx.spawnSkillWave({ x: b.x, z: b.z, color: 0xa855f7, maxRadius: 8.5, duration: 0.52 });
  state.shakeTimer = Math.max(state.shakeTimer || 0, 0.26);

  for (let i = 0; i < crystalCount; i++) {
    const a = baseAng + (i / crystalCount) * Math.PI * 2;
    const distR = 8.4;
    const pt = { x: b.x + Math.cos(a) * distR, z: b.z + Math.sin(a) * distR };
    clampArenaPos(pt);
    const mesh = createF10SoulCrystalMesh();
    mesh.position.set(pt.x, 0, pt.z);
    scene.add(mesh);
    state.totems.push({
      id: `f10_crystal_${Date.now()}_${i}`,
      isF10Phylactery: true,
      isAwakenWave: hasTimer,
      x: pt.x, z: pt.z,
      hp: cHp, maxHp: cHp,
      mesh,
      hpBarEl: null, hpFillEl: null, hpVisible: false
    });
    combatVfx.spawnHitSparks({ x: pt.x, y: 1.3, z: pt.z, color: 0xc084fc, count: 14 });
  }

  b.f10CrystalActive = true;
  b.f10CrystalHasTimer = Boolean(hasTimer);
  b.f10CrystalTimer = hasTimer ? 14.0 : 0;

  if (hasTimer) {
    spawnFloatingText(`🔮 불멸 영혼석 ${crystalCount}개 각성! (14초)`, b.x, b.z, '#e879f9');
    showToast(`🔮 HP 3줄 감소 [불멸 각성]! 14초 내 영혼석 ${crystalCount}개 전부 파괴 시 회복 저지+3초 대경직, 실패 시 개당 12% 회복!`);
  } else {
    spawnFloatingText(`🔮 망령 영혼석 ${crystalCount}개 소환! (피해 -55%)`, b.x, b.z, '#c084fc');
    showToast(`🔮 HP 1줄 감소! [망령 영혼석 ${crystalCount}개]가 보스의 피해를 55% 감소시킵니다! 영혼석을 파괴해 결계를 해제하세요!`);
  }
}

function spawnFloor10SkeletonLegion(count = 7, { isAwaken = false } = {}) {
  if (!state.boss || state.combatType !== 'boss') return;
  const dg10 = DUNGEONS['10-1'] || { mobHp: 8000, mobAtk: 380 };
  const b = state.boss;
  const baseAng = Math.atan2(state.player.x - b.x, state.player.z - b.z) + 0.38;
  for (let i = 0; i < count; i++) {
    const spawnAng = baseAng + (i / Math.max(1, count)) * Math.PI * 2;
    const ringDist = (i % 2 === 0) ? 4.8 : 6.5;
    const pt = {
      x: b.x + Math.sin(spawnAng) * ringDist,
      z: b.z + Math.cos(spawnAng) * ringDist
    };
    clampArenaPos(pt);
    const sMesh = buildMobMesh(10, false, 'skeleton_warrior');
    sMesh.position.set(pt.x, 0, pt.z);
    scene.add(sMesh);
    // Balanced horde HP/ATK so a 7-skeleton legion feels epic and clearable
    const sHp = Math.round(dg10.mobHp * 0.68);
    const sAtk = Math.round(dg10.mobAtk * 0.80);
    state.mobs.push({
      id: `f10_boss_skel_${i}_${Date.now()}`,
      name: '고대 스켈레톤 전사',
      isMidBoss: false,
      isBossSummon: true,
      mobKind: 'skeleton_warrior',
      element: getSafeDungeonMobElement(10, false),
      x: pt.x, z: pt.z, rotY: 0,
      hp: sHp, maxHp: sHp,
      atk: sAtk,
      speed: 3.65,
      range: 2.75,
      atkTimer: 0.90 + (i % 4) * 0.30,
      stagger: 0, staggeredTimer: 0, pendingHits: [], lungeTimer: 0,
      mesh: sMesh
    });
    combatVfx.spawnSkillWave({ x: pt.x, z: pt.z, color: 0xa855f7, maxRadius: 2.6, duration: 0.40 });
    combatVfx.spawnHitSparks({ x: pt.x, y: 1.1, z: pt.z, color: 0xd8b4fe, count: 10 });
  }
  state.shakeTimer = Math.max(state.shakeTimer || 0, 0.28);
  spawnFloatingText(`⚔️ 고대 스켈레톤 군단 ${count}마리 소집!`, b.x, b.z, '#d8b4fe');
  if (!isAwaken) {
    showToast(`⚔️ HP 2줄 감소 (2페이즈)! 불멸의 군주가 [고대 스켈레톤 전사 ${count}마리]를 소집하고 [망령 단두대·역회전 대검]을 해방합니다!`);
  } else {
    showToast(`🔮 HP 3줄 감소 [불멸 각성]! 14초 내 영혼석 3개 파괴 + [고대 스켈레톤 군단 ${count}마리] 총공격!`);
  }
  if (isOnlineHost(save)) broadcastOnlineWorld(buildHostWorldSnapshot(), true);
}

function triggerFloor10PhantomGuillotine() {
  if (!state.boss || state.combatType !== 'boss' || state.boss.hp <= 0) return;
  const b = state.boss;
  if (b.f10GuillotineActive) return;
  b.f10GuillotineActive = true;
  const runId = (b.f10GuillotineRunId || 0) + 1;
  b.f10GuillotineRunId = runId;
  b.swingTimer = Math.max(b.swingTimer || 0, 0.85);
  if (b.mesh?.userData?.animCtrl) b.mesh.userData.animCtrl.triggerAttack(2);
  spawnFloatingText('⚔️ 망령 단두대 3연속 추적 검기!', b.x, b.z, '#f0abfc');
  showToast('⚔️ [망령 단두대 검기] 플레이어 방향으로 3연속 고속 암흑 검기가 날아옵니다 — 좌우로 계속 이동해 회피하세요!');

  const laneW = 2.85;
  const laneLen = 22.0;
  const fireOne = (seqIdx) => {
    if (!state.boss || state.boss.hp <= 0 || state.combatType !== 'boss' || state.boss.data?.floor !== 10 || state.boss.f10GuillotineRunId !== runId) return;
    const cb = state.boss;
    const aimAng = Math.atan2(state.player.x - cb.x, state.player.z - cb.z);
    cb.rotY = aimAng;
    cb.mesh.rotation.y = aimAng;
    const sx = cb.x, sz = cb.z;
    const fx = Math.sin(aimAng), fz = Math.cos(aimAng);
    const castDur = 0.92;
    if (isOnlineHost(save)) {
      broadcastOnlineTelegraph({
        type: 'line', x: sx, z: sz, radius: laneLen, width: laneW, angle: aimAng,
        duration: castDur, color: 0xef4444, dmgMult: 1.36, unblockable: true
      });
    }
    createTelegraph({
      type: 'line', x: sx, z: sz, radius: laneLen, width: laneW, angle: aimAng,
      duration: castDur, color: 0xef4444,
      onResolve: () => {
        if (!state.boss || state.boss.hp <= 0 || state.boss.staggeredTimer > 0) return;
        const bNow = state.boss;
        if (bNow.mesh?.userData?.animCtrl) bNow.mesh.userData.animCtrl.triggerAttack(0);
        state.shakeTimer = 0.28;
        for (let stepD = 2.4; stepD <= laneLen - 1.5; stepD += 4.2) {
          const ex = sx + fx * stepD;
          const ez = sz + fz * stepD;
          combatVfx.spawnSkillWave({ x: ex, z: ez, color: 0xc084fc, maxRadius: 2.1, duration: 0.34 });
          combatVfx.spawnHitSparks({ x: ex, y: 1.05, z: ez, color: 0xfde047, count: 8 });
        }
        const hitOnLine = (px, pz) => {
          const rx = px - sx, rz = pz - sz;
          const along = rx * fx + rz * fz;
          const perp = Math.abs(rx * fz - rz * fx);
          return along >= -0.4 && along <= laneLen + 0.4 && perp <= laneW * 0.52;
        };
        if (!state.player.downed && hitOnLine(state.player.x, state.player.z)) {
          damagePlayer(Math.round(bNow.data.atk * 1.36), bNow.element || 'none', bNow, { unblockable: true });
        }
        state.allies.forEach((a) => {
          if (!a.downed && hitOnLine(a.x, a.z)) {
            const rawAlly = Math.round(bNow.data.atk * 0.82);
            const dmgA = Math.max(10, rawAlly - a.shield);
            a.shield = Math.max(0, a.shield - rawAlly);
            a.hp = Math.max(0, a.hp - dmgA);
            if (a.hp <= 0) a.downed = true;
          }
        });
      }
    });
  };

  fireOne(0);
  setTimeout(() => fireOne(1), 1040);
  setTimeout(() => {
    fireOne(2);
    if (state.boss && state.boss.f10GuillotineRunId === runId) {
      state.boss.f10GuillotineActive = false;
    }
  }, 2080);
}

function triggerFloor8PetalOrbit() {
  if (!state.boss || state.combatType !== 'boss' || state.boss.hp <= 0) return;
  const b = state.boss;
  if (b.mesh?.userData?.animCtrl) b.mesh.userData.animCtrl.triggerAttack(1);
  combatVfx.spawnSkillWave({ x: b.x, z: b.z, color: 0xf472b6, maxRadius: 7.2, duration: 0.48 });

  // Clear previous orbits if any
  state.f8PetalOrbits.forEach((po) => disposeGroupMeshes(po.mesh));
  state.f8PetalOrbits = [];

  const innerCount = 3;
  const outerCount = b.phase2 ? 5 : 4;
  const dur = 4.6;
  const makeBlade = (radius, ang, dir, colorHex) => {
    const grp = new THREE.Group();
    const bladeMat = new THREE.MeshBasicMaterial({ color: colorHex, side: THREE.DoubleSide });
    const glowMat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.65, side: THREE.DoubleSide });
    const pet = new THREE.Mesh(new THREE.OctahedronGeometry(0.68, 0), bladeMat);
    pet.scale.set(0.45, 0.25, 1.85);
    pet.position.y = 0.95;
    const ring = new THREE.Mesh(new THREE.RingGeometry(0.62, 0.84, 14), glowMat);
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.12;
    grp.add(pet, ring);
    const bx = b.x + Math.cos(ang) * radius;
    const bz = b.z + Math.sin(ang) * radius;
    grp.position.set(bx, 0, bz);
    scene.add(grp);
    state.f8PetalOrbits.push({
      radius,
      angle: ang,
      speed: dir * (b.phase2 ? 1.55 : 1.25),
      hitCd: 0,
      timer: dur,
      mesh: grp,
      x: bx, z: bz
    });
  };
  for (let i = 0; i < innerCount; i++) makeBlade(3.5, (i / innerCount) * Math.PI * 2, 1, 0xf472b6);
  for (let i = 0; i < outerCount; i++) makeBlade(6.7, (i / outerCount) * Math.PI * 2 + 0.4, -1, 0xfbbf24);

  spawnFloatingText('🌀 이중 역회전 꽃잎 궤도!', b.x, b.z, '#f9a8d4');
  showToast('🌀 [이중 역회전 꽃잎 궤도] 안쪽·바깥쪽 꽃잎 칼날이 반대로 회전합니다 — 틈새로 회피하세요!');
}

function attachBossShieldDome(bossObj, radius = 2.65, domeColor = 0x22c55e, wireColor = 0x86efac, ringColor = 0x4ade80) {
  if (!bossObj) return;
  removeBossShieldDome(bossObj);
  const grp = new THREE.Group();
  const domeMat = new THREE.MeshBasicMaterial({
    color: domeColor,
    transparent: true,
    opacity: 0.22,
    side: THREE.DoubleSide,
    depthWrite: false
  });
  const wireMat = new THREE.MeshBasicMaterial({
    color: wireColor,
    transparent: true,
    opacity: 0.48,
    wireframe: true,
    depthWrite: false
  });
  const dome = new THREE.Mesh(new THREE.SphereGeometry(radius, 18, 12), domeMat);
  dome.position.y = radius * 0.72;
  const wire = new THREE.Mesh(new THREE.IcosahedronGeometry(radius * 1.03, 1), wireMat);
  wire.position.y = radius * 0.72;
  const ring = new THREE.Mesh(
    new THREE.RingGeometry(radius * 0.90, radius * 1.08, 32),
    new THREE.MeshBasicMaterial({ color: ringColor, transparent: true, opacity: 0.74, side: THREE.DoubleSide, depthWrite: false })
  );
  ring.rotation.x = -Math.PI / 2;
  ring.position.y = 0.08;
  grp.add(dome, wire, ring);
  grp.position.set(bossObj.x, 0, bossObj.z);
  scene.add(grp);
  bossObj.shieldMesh = grp;
}

function removeBossShieldDome(bossObj) {
  if (!bossObj || !bossObj.shieldMesh) return;
  scene.remove(bossObj.shieldMesh);
  bossObj.shieldMesh = null;
}

function clearCombatEntities() {
  state.allies.forEach((a) => scene.remove(a.mesh)); state.allies = [];
  clearAllRemotePeers();
  if (state.boss) { removeBossShieldDome(state.boss); if (state.boss.mesh) scene.remove(state.boss.mesh); state.boss = null; }
  clearPlayerRootSnare();
  clearFloor8BossEffects();
  clearFloor9BossEffects();
  clearFloor10BossEffects();
  clearAllMobHpBars();
  state.mobs.forEach((m) => scene.remove(m.mesh)); state.mobs = [];
  state.totems.forEach((t) => removeTotemAndCleanup(t)); state.totems = [];
  clearAllTelegraphs();
  state.projectiles.forEach((p) => { scene.remove(p.mesh); if (p.mat) p.mat.dispose(); if (p.haloMat) p.haloMat.dispose(); }); state.projectiles = [];
  state.pendingSkillEvents = [];
  if (state.duel?.opp?.mesh) {
    scene.remove(state.duel.opp.mesh);
  }
  state.duel = null;
  const duelHudEl = document.getElementById('duel-hud');
  if (duelHudEl) duelHudEl.classList.add('hidden');
  const duelCdEl = document.getElementById('duel-countdown-overlay');
  if (duelCdEl) duelCdEl.classList.add('hidden');
  const qsBarEl = document.getElementById('quickslot-bar');
  if (qsBarEl) qsBarEl.classList.remove('duel-locked');
  state.currentDungeon = null;
  state.dungeonWave = 0;
  state.dungeonWaveDelay = 0;
  state.combatEngaged = true;
  state.enemyWakeTimer = 0;
  state.victoryPending = null;
  state.victoryDelay = 0;
  duelArena.setVisible(false);
  floor1Arena.setVisible(false);
  floor2Arena.setVisible(false);
  floor3Arena.setVisible(false);
  floor4Arena.setVisible(false);
  floor5Arena.setVisible(false);
  floor6Arena.setVisible(false);
  floor7Arena.setVisible(false);
  floor8Arena.setVisible(false);
  floor9Arena.setVisible(false);
  floor10Arena.setVisible(false);
  combatVfx.setBrightArenaMode(false);
  combatVfx.clear();
  const lowHpVigClear = document.getElementById('low-hp-vignette');
  if (lowHpVigClear) {
    lowHpVigClear.style.opacity = '0';
    lowHpVigClear.classList.remove('critical');
  }
}

function buildDistinctAiAllyMesh(preferredKeys, usedModelKeys, weaponTypeId) {
  if (isGlbEnabled()) {
    const scaleByKey = {
      yuuki: 0.90,
      kirito: 0.92,
      villager_klein: 1.02,
      villager_knight: 1.04,
      villager_rogue: 1.02,
      warrior_sword_shield: 1.04
    };
    for (const modelKey of preferredKeys) {
      if (usedModelKeys.has(modelKey)) continue;
      const glb = createAnimatedGlbModel(modelKey, {
        scale: scaleByKey[modelKey] || 1.02,
        weaponTypeId,
        isAlly: true,
        glowColor: 0x22c55e
      });
      if (glb) {
        usedModelKeys.add(modelKey);
        return glb;
      }
    }
  }
  return createWeaponHeroMesh(weaponTypeId, 0x22c55e, true, perfConfig.shadows);
}

// === v21.57 CUSTOMIZABLE AI ALLY ROSTER (Fresh Names + 6 Active Blade Weapons Only, Zero Staff!) ===
const AI_ALLY_NAME_POOL = [
  '카이토', '레나', '시온', '하린', '진우', '세라',
  '리안', '유나', '테오', '미라', '카엔', '노아',
  '소라', '레이나', '아리아', '유진'
];
const AI_ALLY_SLOT_CONFIGS = [
  { x: -2.5, z: 7.5, modelPrefs: ['villager_klein', 'villager_knight', 'warrior_sword_shield', 'villager_rogue', 'kirito', 'yuuki'] },
  { x:  2.5, z: 7.5, modelPrefs: ['yuuki', 'villager_rogue', 'villager_knight', 'villager_klein', 'warrior_sword_shield', 'kirito'] },
  { x:  0.0, z: 9.8, modelPrefs: ['villager_rogue', 'villager_knight', 'warrior_sword_shield', 'villager_klein', 'yuuki', 'kirito'] }
];

function getAiSquadRoster(charObj = save) {
  const defaults = [
    { name: '카이토', weaponTypeId: 'sword_shield' },
    { name: '레나', weaponTypeId: 'rapier' },
    { name: '시온', weaponTypeId: 'dagger' }
  ];
  if (!charObj) return defaults;
  if (!Array.isArray(charObj.aiSquadRoster) || charObj.aiSquadRoster.length !== 3) {
    charObj.aiSquadRoster = defaults.map((d) => ({ ...d }));
  }
  charObj.aiSquadRoster = charObj.aiSquadRoster.map((m, idx) => {
    const cleanWep = resolveActiveBladeWeaponId(m?.weaponTypeId, m?.name || defaults[idx].name);
    const rawName = String(m?.name || '').trim();
    const isOldLegacy = !rawName || /^(KLEIN|ASUNA|SILICA)/i.test(rawName);
    return {
      name: isOldLegacy ? defaults[idx].name : rawName,
      weaponTypeId: cleanWep
    };
  });
  return charObj.aiSquadRoster;
}

function randomizeAiSquadWeapons(charObj = save, alsoShuffleNames = false) {
  const roster = getAiSquadRoster(charObj);
  const prevSig = roster.map((r) => r.weaponTypeId).join(',');
  let pickedWeps = [];
  for (let tries = 0; tries < 6; tries++) {
    const pool = [...ACTIVE_WEAPON_ORDER];
    for (let i = pool.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [pool[i], pool[j]] = [pool[j], pool[i]];
    }
    pickedWeps = pool.slice(0, 3);
    if (pickedWeps.join(',') !== prevSig) break;
  }
  let pickedNames = roster.map((r) => r.name);
  if (alsoShuffleNames) {
    const nPool = [...AI_ALLY_NAME_POOL];
    for (let i = nPool.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [nPool[i], nPool[j]] = [nPool[j], nPool[i]];
    }
    pickedNames = nPool.slice(0, 3);
  }
  const next = [0, 1, 2].map((i) => ({
    name: pickedNames[i],
    weaponTypeId: pickedWeps[i]
  }));
  if (charObj) {
    charObj.aiSquadRoster = next;
    persistSave();
  }
  return next;
}

function spawnAiSquad(stats) {
  if (!save.aiSquad || isOnlineMultiParty(save)) return;
  const refAtk = Math.max(stats.patk, stats.matk);
  const playerModelKey = state.player.mesh?.userData?.glbKey || (save?.gender === 'female' ? 'yuuki' : 'kirito');
  const usedModelKeys = new Set([playerModelKey]);
  const roster = getAiSquadRoster(save);

  roster.forEach((member, idx) => {
    const slotCfg = AI_ALLY_SLOT_CONFIGS[idx] || AI_ALLY_SLOT_CONFIGS[0];
    const wid = resolveActiveBladeWeaponId(member.weaponTypeId, member.name);
    const wt = WEAPON_TYPES[wid] || WEAPON_TYPES.one_hand_sword;
    const mesh = buildDistinctAiAllyMesh(slotCfg.modelPrefs, usedModelKeys, wid);
    mesh.position.set(slotCfg.x, 0, slotCfg.z);
    scene.add(mesh);
    state.allies.push({
      name: `${member.name}_${wt.shortName}`,
      weaponTypeId: wid,
      wep: wt,
      isSupport: idx === 2,
      x: slotCfg.x, z: slotCfg.z,
      hp: Math.round(stats.maxHp * (wid === 'sword_shield' ? 1.25 : 0.92)),
      maxHp: Math.round(stats.maxHp * (wid === 'sword_shield' ? 1.25 : 0.92)),
      shield: 0, shieldTimer: 0, atk: Math.round(refAtk * 0.45),
      downed: false, atkTimer: Math.random(), skCd: 2.2 + Math.random() * 2.4, lastBotSkillId: null, pendingBotEvents: [], supportTimer: 4.5, mesh
    });
  });
}

// === v21.58 FLOOR 3 3D PORTRAIT BAKER (magma_goblin & goblin_mage) ===
const custom3dPortraitCache = {};
const CUSTOM_3D_PORTRAIT_SPECS = {
  floor3_boss: { glbKey: 'goblin_mage', bgHex: 0x1a0e33, rimCol: 0xc084fc, camY: 1.32, camZ: 1.65, lookY: 1.12, rotY: 0.24 },
  floor3_mob: { glbKey: 'magma_goblin', bgHex: 0x2b1008, rimCol: 0xf97316, camY: 1.16, camZ: 1.55, lookY: 0.96, rotY: 0.28 },
  floor3_midboss: { glbKey: 'magma_goblin', bgHex: 0x381208, rimCol: 0xfbbf24, camY: 1.16, camZ: 1.48, lookY: 0.98, rotY: -0.25, isMidBoss: true },
  floor4_boss: { glbKey: 'orc_berserker', bgHex: 0x2c1712, rimCol: 0xf97316, camY: 1.66, camZ: 2.05, lookY: 1.52, rotY: 0.22 },
  floor4_mob: { glbKey: 'orc_warrior', bgHex: 0x2e2116, rimCol: 0xd97706, camY: 1.62, camZ: 2.02, lookY: 1.50, rotY: 0.26 },
  floor4_midboss: { glbKey: 'orc_archer', bgHex: 0x24261c, rimCol: 0xfbbf24, camY: 1.62, camZ: 2.02, lookY: 1.50, rotY: -0.24, isMidBoss: true },
  floor5_boss: { glbKey: 'ashen_troll', bgHex: 0x16222c, rimCol: 0x2dd4bf, camY: 2.15, camZ: 2.65, lookY: 2.02, rotY: 0.22 },
  floor5_mob: { glbKey: 'ghoul', bgHex: 0x1e252e, rimCol: 0x5eead4, camY: 1.02, camZ: 1.72, lookY: 0.78, rotY: 0.34 },
  floor5_midboss: { glbKey: 'ghoul', bgHex: 0x2a1a24, rimCol: 0xf43f5e, camY: 1.04, camZ: 1.68, lookY: 0.80, rotY: -0.32, isMidBoss: true },
  floor6_boss: { glbKey: 'boss_tree_golem', bgHex: 0x13261b, rimCol: 0x4ade80, camY: 3.10, camZ: 3.85, lookY: 2.95, rotY: 0.22 },
  floor6_mob: { glbKey: 'tree_golem', bgHex: 0x1a2e20, rimCol: 0x86efac, camY: 2.08, camZ: 2.55, lookY: 1.92, rotY: 0.26 },
  floor6_midboss: { glbKey: 'tree_golem', bgHex: 0x20351c, rimCol: 0xfacc15, camY: 2.10, camZ: 2.48, lookY: 1.94, rotY: -0.24, isMidBoss: true },
  floor7_boss: { glbKey: 'bone_golem_boss', bgHex: 0x1c1716, rimCol: 0xf97316, camY: 2.02, camZ: 2.65, lookY: 1.88, rotY: 0.24 },
  floor7_mob: { glbKey: 'magma_golem', bgHex: 0x2b140d, rimCol: 0xfb923c, camY: 1.88, camZ: 2.38, lookY: 1.74, rotY: 0.26 },
  floor7_midboss: { glbKey: 'magma_golem', bgHex: 0x3b120b, rimCol: 0xfde047, camY: 1.90, camZ: 2.32, lookY: 1.76, rotY: -0.24, isMidBoss: true },
  floor8_boss: { glbKey: 'flower_tree_golem_boss', bgHex: 0x261a2e, rimCol: 0xf472b6, camY: 1.64, camZ: 2.05, lookY: 1.54, rotY: 0.24 },
  floor8_mob: { glbKey: 'bog_golem', bgHex: 0x162b24, rimCol: 0x2dd4bf, camY: 2.48, camZ: 3.10, lookY: 2.32, rotY: 0.26 },
  floor8_midboss: { glbKey: 'bog_golem', bgHex: 0x1c3528, rimCol: 0xfde047, camY: 2.50, camZ: 3.02, lookY: 2.34, rotY: -0.24, isMidBoss: true },
  floor9_boss: { glbKey: 'undead_pirate_boss', bgHex: 0x0c1e2e, rimCol: 0x22d3ee, camY: 1.72, camZ: 2.08, lookY: 1.62, rotY: 0.24 },
  floor9_mob: { glbKey: 'sea_occultist', bgHex: 0x0f2532, rimCol: 0x38bdf8, camY: 1.68, camZ: 2.08, lookY: 1.58, rotY: 0.24 },
  floor9_midboss: { glbKey: 'sea_occultist', bgHex: 0x132b3a, rimCol: 0xfde047, camY: 1.70, camZ: 2.02, lookY: 1.60, rotY: -0.24, isMidBoss: true },
  floor10_boss: { glbKey: 'skeleton_king_boss', bgHex: 0x1a102a, rimCol: 0xa855f7, camY: 2.05, camZ: 2.38, lookY: 1.94, rotY: 0.24 },
  floor10_mob: { glbKey: 'skeleton_warrior', bgHex: 0x181526, rimCol: 0xc084fc, camY: 1.54, camZ: 1.92, lookY: 1.44, rotY: 0.24 },
  floor10_midboss: { glbKey: 'skeleton_warrior', bgHex: 0x221633, rimCol: 0xfde047, camY: 1.56, camZ: 1.88, lookY: 1.46, rotY: -0.24, isMidBoss: true }
};

function bakeCustom3dPortrait(pKey) {
  const spec = CUSTOM_3D_PORTRAIT_SPECS[pKey];
  if (!spec || !renderer) return null;
  if (custom3dPortraitCache[pKey]) return custom3dPortraitCache[pKey];
  const model = createAnimatedGlbModel(spec.glbKey, { scale: 1.0, isMidBoss: Boolean(spec.isMidBoss) });
  if (!model) return null;
  try {
    const pScene = new THREE.Scene();
    pScene.background = new THREE.Color(spec.bgHex);
    pScene.add(new THREE.HemisphereLight(0xfff5eb, 0x1e1b2e, 1.35));
    const kLight = new THREE.DirectionalLight(0xffffff, 1.6);
    kLight.position.set(1.8, 2.8, 2.5);
    pScene.add(kLight);
    const rLight = new THREE.DirectionalLight(spec.rimCol, 1.4);
    rLight.position.set(-2.0, 1.6, -1.8);
    pScene.add(rLight);
    model.rotation.y = spec.rotY;
    pScene.add(model);
    if (model.userData?.animCtrl) model.userData.animCtrl.update(0.05);

    const pCam = new THREE.PerspectiveCamera(34, 1, 0.1, 20);
    pCam.position.set(0, spec.camY, spec.camZ);
    pCam.lookAt(0, spec.lookY, 0);

    const size = 144;
    const rt = new THREE.WebGLRenderTarget(size, size, { minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter });
    const prevTarget = renderer.getRenderTarget();
    const prevShadow = renderer.shadowMap.enabled;
    renderer.shadowMap.enabled = false;
    renderer.setRenderTarget(rt);
    renderer.render(pScene, pCam);
    const pixels = new Uint8Array(size * size * 4);
    renderer.readRenderTargetPixels(rt, 0, 0, size, size, pixels);
    renderer.setRenderTarget(prevTarget);
    renderer.shadowMap.enabled = prevShadow;
    rt.dispose();

    const cv = document.createElement('canvas');
    cv.width = size;
    cv.height = size;
    const ctx = cv.getContext('2d');
    const imgData = ctx.createImageData(size, size);
    // Flip Y from WebGL bottom-up pixels to Canvas top-down
    for (let y = 0; y < size; y++) {
      const srcRow = (size - 1 - y) * size * 4;
      const dstRow = y * size * 4;
      imgData.data.set(pixels.subarray(srcRow, srcRow + size * 4), dstRow);
    }
    ctx.putImageData(imgData, 0, 0);
    const dataUrl = cv.toDataURL('image/png');
    custom3dPortraitCache[pKey] = dataUrl;
    return dataUrl;
  } catch (err) {
    console.warn('[Floor3 Portrait Bake]', err);
    return null;
  }
}

function getEffectiveBossPortraitKey(floorNum) {
  if (floorNum === 3) return 'floor3_boss';
  if (floorNum === 4) return 'floor4_boss';
  if (floorNum === 5) return 'floor5_boss';
  if (floorNum === 6) return 'floor6_boss';
  if (floorNum === 7) return 'floor7_boss';
  if (floorNum === 8) return 'floor8_boss';
  if (floorNum === 9) return 'floor9_boss';
  if (floorNum === 10) return 'floor10_boss';
  return getFloorBossPortraitKey(floorNum);
}

function getEffectiveMobPortraitKey(floorNum, isMidBoss) {
  if (floorNum === 3) return isMidBoss ? 'floor3_midboss' : 'floor3_mob';
  if (floorNum === 4) return isMidBoss ? 'floor4_midboss' : 'floor4_mob';
  if (floorNum === 5) return isMidBoss ? 'floor5_midboss' : 'floor5_mob';
  if (floorNum === 6) return isMidBoss ? 'floor6_midboss' : 'floor6_mob';
  if (floorNum === 7) return isMidBoss ? 'floor7_midboss' : 'floor7_mob';
  if (floorNum === 8) return isMidBoss ? 'floor8_midboss' : 'floor8_mob';
  if (floorNum === 9) return isMidBoss ? 'floor9_midboss' : 'floor9_mob';
  if (floorNum === 10) return isMidBoss ? 'floor10_midboss' : 'floor10_mob';
  return getDungeonMobPortraitKey(floorNum, isMidBoss);
}

function hasAny3dPortraitSpec(pKey) {
  return Boolean(pKey && (CUSTOM_3D_PORTRAIT_SPECS[pKey] || hasModelPortraitSpec(pKey)));
}

function resolveAnyPortraitSrc(pKey, fallbackUrl) {
  if (pKey && CUSTOM_3D_PORTRAIT_SPECS[pKey]) {
    return bakeCustom3dPortrait(pKey) || fallbackUrl;
  }
  return resolvePortraitSrc(renderer, pKey, fallbackUrl);
}

function refreshCustom3dPortraitElements() {
  Object.keys(CUSTOM_3D_PORTRAIT_SPECS).forEach((pKey) => {
    const src = bakeCustom3dPortrait(pKey);
    if (!src) return;
    document.querySelectorAll(`img[data-portrait-key="${pKey}"]`).forEach((img) => {
      if (img.src !== src) img.src = src;
    });
  });
}

function setPortraitImg(el, portraitKey, fallbackUrl) {
  if (!el) return false;
  const has3d = hasAny3dPortraitSpec(portraitKey);
  if (has3d) {
    el.dataset.portraitKey = portraitKey;
    const resolved = resolveAnyPortraitSrc(portraitKey, fallbackUrl);
    if (resolved && el.src !== resolved) el.src = resolved;
  } else {
    delete el.dataset.portraitKey;
    if (fallbackUrl && el.src !== fallbackUrl) el.src = fallbackUrl;
  }
  return has3d;
}

const _saoLoadedImgUrls = new Set();
const _saoFailedImgUrls = new Set();
const _saoImgInFlight = new Map();

function preloadSingleImageAsset(url, { retries = 1 } = {}) {
  if (!url) return Promise.resolve(false);
  if (_saoLoadedImgUrls.has(url)) return Promise.resolve(true);
  if (_saoImgInFlight.has(url)) return _saoImgInFlight.get(url);

  const p = new Promise((resolve) => {
    let attempt = 0;
    const tryLoad = () => {
      const img = new Image();
      img.decoding = 'async';
      img.onload = () => {
        _saoLoadedImgUrls.add(url);
        _saoFailedImgUrls.delete(url);
        _saoImgInFlight.delete(url);
        if (typeof img.decode === 'function') {
          img.decode().catch(() => {}).finally(() => resolve(true));
        } else {
          resolve(true);
        }
      };
      img.onerror = () => {
        if (attempt < retries) {
          attempt++;
          setTimeout(tryLoad, 220);
        } else {
          _saoFailedImgUrls.add(url);
          _saoImgInFlight.delete(url);
          resolve(false);
        }
      };
      img.src = attempt === 0 ? url : `${url}${url.includes('?') ? '&' : '?'}r=${attempt}`;
    };
    tryLoad();
  });
  _saoImgInFlight.set(url, p);
  return p;
}

function setActionBtnImg(spanId, imgSrc, fallbackText = '', isWeapon = false) {
  const el = document.getElementById(spanId);
  if (!el) return;
  const btn = el.closest('.act-btn');
  const artCls = isWeapon ? 'has-wep-art' : 'has-skill-art';
  if (imgSrc && !_saoFailedImgUrls.has(imgSrc)) {
    const existingImg = el.querySelector('img');
    const needsCreate = (el.dataset.iconSrc !== imgSrc) || !existingImg;
    if (needsCreate) {
      el.dataset.iconSrc = imgSrc;
      el.innerHTML = '';
      const img = document.createElement('img');
      img.className = isWeapon ? 'act-wep-img' : 'act-skill-img';
      img.alt = '';
      img.draggable = false;
      img.dataset.retry = '0';
      img.onload = () => {
        _saoLoadedImgUrls.add(imgSrc);
        _saoFailedImgUrls.delete(imgSrc);
        if (btn) btn.classList.add(artCls);
      };
      img.onerror = () => {
        if (img.dataset.retry === '0') {
          img.dataset.retry = '1';
          img.src = `${imgSrc}${imgSrc.includes('?') ? '&' : '?'}r=1`;
          return;
        }
        _saoFailedImgUrls.add(imgSrc);
        delete el.dataset.iconSrc;
        el.textContent = fallbackText || (isWeapon ? '⚔️' : '⚡');
        if (btn) btn.classList.remove('has-skill-art', 'has-wep-art');
      };
      img.src = imgSrc;
      el.appendChild(img);
    }
    if (btn) btn.classList.add(artCls);
  } else {
    delete el.dataset.iconSrc;
    el.textContent = fallbackText || (isWeapon ? '⚔️' : '⚡');
    if (btn) btn.classList.remove('has-skill-art', 'has-wep-art');
  }
}

function syncCombatActionButtonIcons(stats) {
  if (!stats) return;
  const wepSrc = (stats.wepItem ? getWeaponIconPath(stats.wepItem) : null)
    || `./assets/weapons/icons/${stats.wepType.id}_t0.png`;
  setActionBtnImg('atk-icon', wepSrc, stats.wepType.atkIcon, true);
  setActionBtnImg('sk1-icon', stats.sk1?.id ? `./assets/skills/${stats.sk1.id}.png` : null, stats.sk1?.icon || '⚡', false);
  const sk2Btn = document.getElementById('btn-skill2');
  const sk2Lbl = document.getElementById('sk2-label');
  const sk2Mp = document.getElementById('sk2-mp');
  if (stats.sk2?.id) {
    setActionBtnImg('sk2-icon', `./assets/skills/${stats.sk2.id}.png`, stats.sk2.icon || '🌀', false);
    if (sk2Btn) sk2Btn.classList.remove('empty-skill-slot');
    if (sk2Lbl) sk2Lbl.textContent = stats.sk2.name.slice(0, 4).trim();
    if (sk2Mp) sk2Mp.textContent = getSkillMpCost(stats.sk2);
  } else {
    setActionBtnImg('sk2-icon', null, '🔒', false);
    if (sk2Btn) sk2Btn.classList.add('empty-skill-slot');
    if (sk2Lbl) sk2Lbl.textContent = '미장착';
    if (sk2Mp) sk2Mp.textContent = '-';
  }
  setActionBtnImg('dodge-icon', './assets/skills/dodge.png', '💨', false);

  const sk1Lbl = document.getElementById('sk1-label');
  if (sk1Lbl && stats.sk1) sk1Lbl.textContent = stats.sk1.name.slice(0, 4).trim();
  const sk1Mp = document.getElementById('sk1-mp');
  if (sk1Mp && stats.sk1) sk1Mp.textContent = getSkillMpCost(stats.sk1);
}

function setupCommonCombatHud(stats, floorData, portraitKey = null) {
  resetMovementInput();
  setTownEnvironment(false);
  document.getElementById('town-dock').classList.add('hidden');
  document.getElementById('combat-controls').classList.remove('hidden');
  document.getElementById('boss-hud').classList.remove('hidden');
  setPortraitImg(
    document.getElementById('boss-hud-icon'),
    portraitKey || getEffectiveBossPortraitKey(floorData.floor),
    floorData.portrait
  );
  document.getElementById('boss-mechanic-banner').classList.add('hidden');
  document.getElementById('toast-banner')?.classList.add('hidden');

  syncCombatActionButtonIcons(stats);
  ensureGuardButtonUI();
  requestAnimationFrame(layoutGuardButton);
}

function enterTown() {
  state.mode = 'town';
  clearCombatEntities();
  resetMovementInput();
  const stats = getPlayerStats();
  state.player.x = 0; state.player.z = 8.6; state.player.rotY = Math.PI;
  resetTownCamera();
  state.player.hp = stats.maxHp; state.player.maxHp = stats.maxHp;
  state.player.mp = stats.maxMp; state.player.maxMp = stats.maxMp;
  state.player.shield = 0; state.player.shieldTimer = 0; state.player.downed = false; state.player.potionCd = 0;
  rebuildPlayerMesh();

  setTownEnvironment(true);
  onReturnTownPartyReset(save);
  document.getElementById('boss-hud').classList.add('hidden');
  if (syncDailyShop(save, generateLootItem, true)) persistSave();
  document.getElementById('hud-floor-tag').textContent = `TOWN // ${save.unlockedFloor}F`;
  preloadWeaponIconImages();
  updateHud();
}


// ==========================================
// 1:1 PVP DUEL ARENA ENGINE (v20.7 + v21.53 AI DIFFICULTY 하/중/상)
// ==========================================
const DUEL_AI_DIFFICULTIES = {
  easy: {
    id: 'easy', label: '하', badge: '초급',
    desc: '가드 미사용 · 낮은 회피 · 느린 스킬 템포',
    moveSpeed: 3.15, atkCdMult: 1.45, dmgMult: 0.80,
    skillChance: 0.34, skCdMin: 6.2, skCdRand: 2.2,
    dodgeChance: 0.06, idleDodge: 0.008, dashCd: 6.5,
    guardChance: 0.0, parryChance: 0.0, guardDur: 0.0, guardCd: 9.9,
    flankGuard: false
  },
  normal: {
    id: 'normal', label: '중', badge: '숙련',
    desc: '상황별 회피·가드 · 균형 잡힌 스킬 활용',
    moveSpeed: 3.65, atkCdMult: 1.15, dmgMult: 1.00,
    skillChance: 0.62, skCdMin: 3.9, skCdRand: 1.6,
    dodgeChance: 0.24, idleDodge: 0.024, dashCd: 4.0,
    guardChance: 0.30, parryChance: 0.12, guardDur: 0.85, guardCd: 3.8,
    flankGuard: false
  },
  hard: {
    id: 'hard', label: '상', badge: '최강',
    desc: '반응형 회피·패링 반격 · 측후방 우회 · 고빈도 스킬 연격',
    moveSpeed: 4.18, atkCdMult: 0.92, dmgMult: 1.15,
    skillChance: 0.84, skCdMin: 2.4, skCdRand: 1.1,
    dodgeChance: 0.42, idleDodge: 0.045, dashCd: 2.3,
    guardChance: 0.50, parryChance: 0.28, guardDur: 0.78, guardCd: 2.4,
    flankGuard: true
  }
};

function getDuelAiDifficultyId() {
  const id = save?.duelAiDifficulty;
  return DUEL_AI_DIFFICULTIES[id] ? id : 'normal';
}

function getDuelAiDiffConfig() {
  const id = state.duel?.aiDiffId || getDuelAiDifficultyId();
  return DUEL_AI_DIFFICULTIES[id] || DUEL_AI_DIFFICULTIES.normal;
}

function isPointInFrontOfEntity(ent, px, pz, minDot = 0.45) {
  if (!ent) return false;
  const fx = Math.sin(ent.rotY || 0);
  const fz = Math.cos(ent.rotY || 0);
  const dx = px - ent.x;
  const dz = pz - ent.z;
  const dist = Math.hypot(dx, dz);
  if (dist < 0.18) return true;
  return ((dx * fx + dz * fz) / dist) >= minDot;
}

function cancelDuelAiGuard(opp) {
  if (!opp) return;
  opp.guardTimer = 0;
  opp.parryWindowTimer = 0;
  const oCtrl = opp.mesh?.userData?.animCtrl;
  if (oCtrl && typeof oCtrl.cancelGuard === 'function') oCtrl.cancelGuard();
}

function notifyDuelAiPlayerAttack(isSkill = false) {
  if (state.combatType !== 'duel' || !state.duel || !state.duel.isAi || state.duel.phase !== 'fight' || state.duel.settled) return;
  const opp = state.duel.opp;
  if (!opp || opp.hp <= 0 || (opp.parryStunTimer || 0) > 0) return;
  if ((opp.dashTimer || 0) > 0 || (opp.guardTimer || 0) > 0 || (opp.swingTimer || 0) > 0.12) return;

  const dx = state.player.x - opp.x;
  const dz = state.player.z - opp.z;
  const dist = Math.hypot(dx, dz);
  if (dist > (isSkill ? 6.2 : 3.8)) return;

  const diff = getDuelAiDiffConfig();
  const dodgeRoll = diff.dodgeChance * (isSkill ? 1.25 : 0.85);
  const guardRoll = diff.guardChance * (isSkill ? 1.15 : 0.90);

  if ((opp.dashCd || 0) <= 0 && Math.random() < dodgeRoll) {
    opp.dashCd = diff.dashCd;
    opp.dashTimer = 0.25;
    opp.invulnTimer = 0.36;
    opp.swingTimer = 0;
    const invD = dist > 0.01 ? 1 / dist : 1;
    const sDir = Math.random() < 0.5 ? 1 : -1;
    const fwdBias = diff.id === 'hard' ? 0.22 : -0.32;
    const rx = (-dz * invD) * sDir + (dx * invD) * fwdBias;
    const rz = ( dx * invD) * sDir + (dz * invD) * fwdBias;
    const rl = Math.hypot(rx, rz) || 1;
    opp.dashDirX = rx / rl;
    opp.dashDirZ = rz / rl;
    const oCtrl = opp.mesh?.userData?.animCtrl;
    if (oCtrl) oCtrl.triggerDodge(0.32);
    combatVfx.spawnSkillWave({ x: opp.x, z: opp.z, color: 0x34d399, maxRadius: 1.15, duration: 0.22 });
    return;
  }

  if ((opp.guardCd || 0) <= 0 && diff.guardDur > 0 && Math.random() < guardRoll) {
    opp.rotY = Math.atan2(dx, dz);
    if (opp.mesh) opp.mesh.rotation.y = opp.rotY;
    opp.guardTimer = diff.guardDur;
    opp.parryWindowTimer = 0.28;
    opp.guardCd = diff.guardCd;
    opp.swingTimer = 0;
    const oCtrl = opp.mesh?.userData?.animCtrl;
    if (oCtrl && typeof oCtrl.triggerGuard === 'function') oCtrl.triggerGuard(diff.guardDur);
  }
}

function startDuelCombat(cfg) {
  if (!save || !cfg) return;

  const escrowRes = escrowMyDuelWager(save, cfg.myWager);
  if (!escrowRes.ok) {
    showToast(`⚠️ 결투 입장 불가: ${escrowRes.reason}`);
    if (!cfg.isAi) leaveOnlineDuelRoom(false);
    return;
  }
  persistSave();

  closeAllModals();
  clearCombatEntities();
  resetDuelNetCombatCounters();

  state.mode = 'combat';
  state.combatType = 'duel';

  const stats = getPlayerStats();
  const isHost = Boolean(cfg.isHost);
  const myStartX = isHost ? -6.2 : 6.2;
  const myStartRot = isHost ? Math.PI / 2 : -Math.PI / 2;
  const oppStartX = isHost ? 6.2 : -6.2;
  const oppStartRot = isHost ? -Math.PI / 2 : Math.PI / 2;

  state.player.x = myStartX;
  state.player.z = 0;
  state.player.rotY = myStartRot;
  state.player.hp = stats.maxHp;
  state.player.maxHp = stats.maxHp;
  state.player.mp = stats.maxMp;
  state.player.maxMp = stats.maxMp;
  state.player.shield = 0;
  state.player.shieldTimer = 0;
  state.player.downed = false;
  state.player.invulnTimer = 0;
  state.player.dodgeCd = 0;
  state.player.guardCd = 0;
  state.player.guardTimer = 0;
  state.player.guardElapsed = 0;
  state.player.parryWindowTimer = 0;
  state.player.sk1Cd = 0;
  state.player.sk2Cd = 0;
  state.player.atkCd = 0;
  state.player.potionCd = 0;
  state.player.dashTimer = 0;
  state.player.faceLockTimer = 0;
  rebuildPlayerMesh();

  const oppInfo = cfg.opponent || {};
  const oppWepId = resolveActiveBladeWeaponId(oppInfo.weaponTypeId, oppInfo.name);
  const oppGender = oppInfo.gender === 'female' ? 'female' : 'male';
  // Keep authentic weapon colors (e.g. Dual Blades dark+cyan) while keeping red enemy ground ring!
  const oppMesh = buildHeroMesh(oppWepId, 0x38bdf8, true, oppGender, 0xf43f5e);
  oppMesh.position.set(oppStartX, 0, 0);
  oppMesh.rotation.y = oppStartRot;
  scene.add(oppMesh);

  const aiDiffId = getDuelAiDifficultyId();
  const aiDiffCfg = DUEL_AI_DIFFICULTIES[aiDiffId] || DUEL_AI_DIFFICULTIES.normal;

  state.duel = {
    isAi: Boolean(cfg.isAi),
    aiDiffId,
    aiDiffCfg,
    roomId: cfg.roomId || null,
    matchId: cfg.matchId || `dm_${Date.now()}`,
    isHost,
    phase: 'countdown', // 'countdown' | 'fight' | 'ended'
    countdownTimer: 3.35,
    lastCountdownStage: '',
    timeLeft: 60.0,
    settled: false,
    myEscrow: escrowRes.escrowed,
    oppWager: cfg.oppWager || { type: 'col', col: 0, item: null },
    opp: {
      charId: oppInfo.charId || 'opp',
      name: oppInfo.name || '상대방',
      gender: oppGender,
      level: oppInfo.level || 1,
      cp: oppInfo.cp || 100,
      weaponTypeId: oppWepId,
      wep: WEAPON_TYPES[oppWepId] || WEAPON_TYPES.sword_shield,
      x: oppStartX,
      z: 0,
      tx: oppStartX,
      tz: 0,
      vx: 0,
      vz: 0,
      rotY: oppStartRot,
      tRotY: oppStartRot,
      hp: oppInfo.maxHp || stats.maxHp,
      maxHp: oppInfo.maxHp || stats.maxHp,
      patk: oppInfo.patk || Math.round(Math.max(stats.patk, stats.matk) * 0.9),
      def: oppInfo.def || Math.round(stats.def * 0.9),
      shield: 0,
      invulnTimer: 0,
      lastActSeq: 0,
      atkCd: 0.85,
      skCd: aiDiffId === 'easy' ? 4.8 : (aiDiffId === 'hard' ? 1.8 : 2.8),
      guardCd: 1.4,
      guardTimer: 0,
      parryWindowTimer: 0,
      lastBotSkillId: null,
      pendingBotEvents: [],
      swingTimer: 0,
      dashCd: aiDiffCfg.dashCd * 0.6,
      dashTimer: 0,
      dashDirX: 0,
      dashDirZ: 0,
      strafeDir: Math.random() < 0.5 ? 1 : -1,
      strafeTimer: 1.5,
      mesh: oppMesh
    }
  };

  setupCommonCombatHud(stats, FLOORS[0]);
  setDuelArenaVisual();
  document.getElementById('boss-hud').classList.add('hidden');
  document.getElementById('duel-hud').classList.remove('hidden');
  document.getElementById('hud-floor-tag').textContent = '⚔️ 1:1 DUEL ARENA';
  document.getElementById('quickslot-bar')?.classList.add('duel-locked');

  document.getElementById('duel-me-name').textContent = save.name;
  document.getElementById('duel-opp-name').textContent = state.duel.opp.name;
  document.getElementById('duel-me-wager-tag').textContent = `내기: ${formatWagerShort(state.duel.myEscrow)}`;
  document.getElementById('duel-opp-wager-tag').textContent = `내기: ${formatWagerShort(state.duel.oppWager)}`;

  const cdWrap = document.getElementById('duel-countdown-overlay');
  if (cdWrap) cdWrap.classList.remove('hidden');
  updateDuelHudDisplay();

  if (!state.duel.isAi) {
    syncDuelFramePacket(save, state.player, 0, 0, {}, true);
  }
}

function updateDuelHudDisplay() {
  if (!state.duel) return;
  const meHp = Math.max(0, Math.round(state.player.hp));
  const meMax = Math.max(1, Math.round(state.player.maxHp));
  const oppHp = Math.max(0, Math.round(state.duel.opp.hp));
  const oppMax = Math.max(1, Math.round(state.duel.opp.maxHp));

  const meFill = document.getElementById('duel-me-hp-fill');
  const oppFill = document.getElementById('duel-opp-hp-fill');
  if (meFill) meFill.style.width = `${(meHp / meMax) * 100}%`;
  if (oppFill) oppFill.style.width = `${(oppHp / oppMax) * 100}%`;

  const meTxt = document.getElementById('duel-me-hp-txt');
  const oppNameEl = document.getElementById('duel-opp-name');
  if (oppNameEl && state.duel.isAi) {
    const dCfg = getDuelAiDiffConfig();
    const wantTxt = `${state.duel.opp.name} [AI ${dCfg.label}]`;
    if (oppNameEl.textContent !== wantTxt) oppNameEl.textContent = wantTxt;
  }
  const oppTxt = document.getElementById('duel-opp-hp-txt');
  if (meTxt) meTxt.textContent = `${meHp.toLocaleString()} / ${meMax.toLocaleString()}`;
  if (oppTxt) oppTxt.textContent = `${oppHp.toLocaleString()} / ${oppMax.toLocaleString()}`;

  const sec = Math.max(0, Math.ceil(state.duel.timeLeft));
  const timerEl = document.getElementById('duel-timer-val');
  if (timerEl) timerEl.textContent = sec;
  const timerBox = timerEl?.parentElement;
  if (timerBox) timerBox.classList.toggle('urgent', state.duel.phase === 'fight' && sec <= 10);
}

function handleDuelRemotePeerState(remote) {
  if (!state.duel || state.duel.isAi || state.duel.settled) return;
  const opp = state.duel.opp;
  opp.tx = typeof remote.x === 'number' ? remote.x : opp.tx;
  opp.tz = typeof remote.z === 'number' ? remote.z : opp.tz;
  opp.vx = remote.vx || 0;
  opp.vz = remote.vz || 0;
  opp.tRotY = typeof remote.r === 'number' ? remote.r : opp.tRotY;
  opp.hp = typeof remote.hp === 'number' ? Math.max(0, remote.hp) : opp.hp;
  opp.maxHp = remote.mhp || opp.maxHp;
  opp.shield = remote.sh || 0;
  opp.invulnTimer = remote.inv ? 0.12 : 0;

  if ((remote.aSeq || 0) > (opp.lastActSeq || 0)) {
    opp.lastActSeq = remote.aSeq;
    const oCtrl = opp.mesh?.userData?.animCtrl;
    if (oCtrl) {
      if (remote.aT === 'attack') oCtrl.triggerAttack(remote.aV || 0, opp.wep?.atkCd || 0.72);
      else if (remote.aT === 'skill1') oCtrl.triggerSkill(1);
      else if (remote.aT === 'skill2') oCtrl.triggerSkill(2);
      else if (remote.aT === 'dodge') oCtrl.triggerDodge(0.32);
    }
  }

  if (state.duel.phase === 'fight' && opp.hp <= 0) {
    finishDuelMatch('win', '💥 KO 승리! 상대방의 HP를 0으로 만들었습니다!');
  }
}

function handleDuelIncomingHit(hit) {
  if (!state.duel || state.duel.phase !== 'fight' || state.duel.settled) return;
  if (state.player.invulnTimer > 0) {
    spawnFloatingText('DODGED!', state.player.x, state.player.z, '#34d399');
    return;
  }
  if ((state.player.guardTimer || 0) > 0 && isAttackBlockedFromFront(state.duel?.opp)) {
    if ((state.player.parryWindowTimer || 0) > 0) {
      state.player.invulnTimer = 0.16;
      cancelPlayerGuard(0.4);
      state.hitstopTimer = 0.06;
      state.shakeTimer = 0.12;
      combatVfx.spawnHitSparks({ x: state.player.x, y: 1.12, z: state.player.z, color: 0xfde047, count: 14 });
      spawnFloatingText('⚡ PARRY!', state.player.x, state.player.z, '#fde047');
      applyParryStunToEnemy(state.duel.opp);
      return;
    }
    hit = { ...hit, dmg: Math.max(1, Math.round(hit.dmg * 0.25)), crit: false };
    combatVfx.spawnHitSparks({ x: state.player.x, y: 1.08, z: state.player.z, color: 0x7dd3fc, count: 8 });
    spawnFloatingText('🛡️ GUARD!', state.player.x, state.player.z, '#7dd3fc');
  }
  const stats = getPlayerStats();
  const inc = calcIncomingElementMult(hit.elem || 'none', stats.weaponElement, stats.petElement);
  let actual = Math.max(12, Math.round((hit.dmg * inc.mult) - stats.def * 0.32));
  state.shakeTimer = hit.crit ? 0.16 : 0.10;

  if (state.player.shield > 0) {
    const abs = Math.min(state.player.shield, actual);
    state.player.shield -= abs;
    actual -= abs;
    spawnFloatingText(`보호막 -${abs}`, state.player.x, state.player.z, '#38bdf8');
  }
  if (actual > 0) {
    state.player.hp = Math.max(0, state.player.hp - actual);
    if (state.player.mesh?.userData?.animCtrl) state.player.mesh.userData.animCtrl.triggerHit();
    combatVfx.spawnHitSparks({ x: state.player.x, y: 1.05, z: state.player.z, color: 0xf87171, count: 7 });
    spawnFloatingText(`${hit.crit ? '💥' : ''}-${actual}`, state.player.x, state.player.z, hit.crit ? '#fbbf24' : '#f87171');
  }

  if (!state.duel.isAi) {
    syncDuelFramePacket(save, state.player, 0, 0, {}, true);
  }
  if (state.player.hp <= 0) {
    finishDuelMatch('lose', '💀 KO 패배... 상대방에게 쓰러졌습니다.');
  }
}

function handleDuelOpponentForfeit() {
  if (!state.duel || state.duel.settled) return;
  finishDuelMatch('win', '🏳️ 상대방이 결투를 기권하거나 이탈하여 부전승했습니다!');
}

function performDuelAttack(skillObj, stats, wt, range, scale, isMovingNow, aimX, aimZ) {
  if (!state.duel || state.duel.phase !== 'fight' || state.duel.settled) return;
  const opp = state.duel.opp;

  if (skillObj?.blinkToBoss) {
    state.player.x += aimX * 2.3;
    state.player.z += aimZ * 2.3;
    clampArenaPos(state.player);
    state.player.invulnTimer = 0.32;
    showToast(`👤 ${skillObj.name}! 전방 급습!`);
  }

  const isCrit = Math.random() < stats.crit;
  const rawScaled = stats.patk * (scale.phys || 0) + stats.matk * (scale.mag || 0);
  const pvpDmg = Math.max(18, Math.round(rawScaled * (isCrit ? 1.55 : 1.0) * 0.42));

  const applyPvpHitToOpp = () => {
    if (!state.duel || state.duel.phase !== 'fight' || state.duel.settled) return;
    if (MP_SYSTEM_ENABLED && !skillObj) state.player.mp = Math.min(state.player.maxMp, state.player.mp + 5);

    if (state.duel.isAi) {
      if (opp.invulnTimer > 0) {
        spawnFloatingText('DODGED!', opp.x, opp.z, '#34d399');
        return;
      }
      const finalDmg = Math.max(14, Math.round(pvpDmg - (opp.def || 0) * 0.32));
      opp.hp = Math.max(0, opp.hp - finalDmg);
      if (opp.mesh?.userData?.animCtrl) opp.mesh.userData.animCtrl.triggerHit();
      combatVfx.spawnHitSparks({ x: opp.x, y: 1.05, z: opp.z, color: isCrit ? 0xfbbf24 : 0x38bdf8, count: isCrit ? 10 : 6 });
      spawnFloatingText(`${isCrit ? '💥' : ''}${finalDmg}`, opp.x, opp.z, isCrit ? '#fbbf24' : '#38bdf8');
      if (skillObj) state.shakeTimer = 0.10;
      if (opp.hp <= 0) {
        finishDuelMatch('win', '💥 KO 승리! 상대방의 HP를 0으로 만들었습니다!');
      }
    } else {
      queueMyDuelHitToOpponent({
        dmg: pvpDmg,
        crit: isCrit,
        elem: stats.weaponElement || 'none',
        skillName: skillObj?.name || ''
      });
      syncDuelFramePacket(save, state.player, 0, 0, {}, true);
      combatVfx.spawnHitSparks({ x: opp.x, y: 1.05, z: opp.z, color: isCrit ? 0xfbbf24 : 0x38bdf8, count: 6 });
      spawnFloatingText(`${isCrit ? '💥' : ''}${pvpDmg}`, opp.x, opp.z, isCrit ? '#fbbf24' : '#38bdf8');
    }
  };

  if (wt.isRanged) {
    spawnDirectionalProjectile(
      state.player.x + aimX * 0.42,
      state.player.z + aimZ * 0.42,
      aimX,
      aimZ,
      range,
      skillObj?.projColor || wt.projColor || 0xc084fc,
      0.85,
      () => applyPvpHitToOpp()
    );
    return;
  }

  const minDot = getMeleeAimMinDot(wt.id, Boolean(skillObj));
  if (isTargetInAimCone(opp.x, opp.z, aimX, aimZ, range, minDot, 0.38)) {
    applyPvpHitToOpp();
  }
}

// === v21.52 AI BOT & AI ALLY REAL SAO WEAPON SKILL ENGINE ===
function tickBotSkillEvents(actor, dt) {
  if (!actor || !Array.isArray(actor.pendingBotEvents) || actor.pendingBotEvents.length === 0) return;
  for (let i = actor.pendingBotEvents.length - 1; i >= 0; i--) {
    const ev = actor.pendingBotEvents[i];
    ev.delay -= dt;
    if (ev.delay <= 0) {
      actor.pendingBotEvents.splice(i, 1);
      try { if (ev.fn) ev.fn(); } catch (err) { console.error('[BotSkillErr]', err); }
    }
  }
}

function castBotWeaponSkill(actor, targetX, targetZ, { isDuelOpp = false, onHit = null } = {}) {
  if (!actor || !actor.wep) return false;
  const pool = (actor.wep.skillPool || []).filter((sid) => {
    if (!SKILLS[sid]) return false;
    if (isDuelOpp && (sid === 'howl' || sid === 'guardian_sanctuary')) return false;
    return true;
  });
  if (pool.length === 0) return false;

  const choices = pool.length > 1 ? pool.filter((sid) => sid !== actor.lastBotSkillId) : pool;
  const sid = choices[Math.floor(Math.random() * choices.length)];
  const skillObj = SKILLS[sid];
  if (!skillObj) return false;
  actor.lastBotSkillId = sid;

  const dx = targetX - actor.x;
  const dz = targetZ - actor.z;
  const rotY = Math.atan2(dx, dz);
  const aimX = Math.sin(rotY);
  const aimZ = Math.cos(rotY);
  const rightX = Math.cos(rotY);
  const rightZ = -Math.sin(rotY);
  actor.rotY = rotY;
  if (actor.mesh) actor.mesh.rotation.y = rotY;

  const ctrl = actor.mesh?.userData?.animCtrl;
  const slotIdx = pool.indexOf(sid) % 2 === 0 ? 1 : 2;
  if (ctrl) {
    ctrl.setLocomotion('idle', 1.0);
    ctrl.triggerSkill(slotIdx, sid);
  }
  // v21.61: Respect full skill animation duration (up to 2.45s for Starburst Stream / The Eclipse!) so VFX & swings never cut off early
  const animDur = Math.max(0.58, Math.min(2.45, ctrl?.actionDuration || 0.72));
  actor.swingTimer = animDur;
  if (!Array.isArray(actor.pendingBotEvents)) actor.pendingBotEvents = [];
  actor.pendingBotEvents.length = 0;

  // High-contrast vivid palette: crisp on bright Duel Arena floor as well as dark raid arenas
  const wepId = actor.weaponTypeId || actor.wep.id;
  const priCol = isDuelOpp
    ? (wepId === 'rapier' ? 0xdb2777
      : wepId === 'dagger' ? 0xe11d48
      : wepId === 'greatsword' ? 0xea580c
      : wepId === 'dual_blades' ? (sid === 'the_eclipse' ? 0xd97706 : 0x0284c7)
      : 0xe11d48)
    : (wepId === 'sword_shield' ? 0xfbbf24
      : wepId === 'rapier' ? 0xf472b6
      : wepId === 'dagger' ? 0x22c55e
      : wepId === 'dual_blades' ? (sid === 'the_eclipse' ? 0xf59e0b : 0x38bdf8)
      : 0x38bdf8);
  const secCol = isDuelOpp
    ? (wepId === 'dual_blades' ? (sid === 'the_eclipse' ? 0x7c3aed : 0x7c3aed) : 0xd97706)
    : (wepId === 'dual_blades' ? (sid === 'the_eclipse' ? 0xa855f7 : 0x67e8f9) : 0x67e8f9);

  spawnFloatingText(`⚡ ${skillObj.name}!`, actor.x, actor.z, isDuelOpp ? '#fb7185' : '#fde047');

  const hitCb = (ratio, critFlag = false, extraRange = 0.8) => {
    if (onHit) onHit(ratio, critFlag, extraRange);
  };

  // Categorized SAO Skill VFX + Full-Duration Motion-Synced Multi-Hit Timing
  if (sid === 'shield_bash' || sid === 'aegis_counter' || sid === 'guardian_sanctuary' || sid === 'howl') {
    const isBig = sid === 'aegis_counter' || sid === 'guardian_sanctuary';
    actor.pendingBotEvents.push(
      {
        delay: 0.16,
        fn: () => {
          combatVfx.spawnShieldBurst({ x: actor.x, z: actor.z, rotY, color: priCol, coreColor: 0xffffff, radius: isBig ? 2.2 : 1.8, travelDist: 2.2, duration: 0.42 });
          if (sid === 'guardian_sanctuary') {
            combatVfx.spawnSacredDome({ x: actor.x, z: actor.z, radius: 3.4, color: 0xfbbf24, ringColor: 0x38bdf8, opacity: 0.40, duration: 0.85 });
          }
          hitCb(isBig ? 0.45 : 1.0, false, 1.1);
        }
      }
    );
    if (sid === 'aegis_counter') {
      actor.pendingBotEvents.push({
        delay: Math.max(0.48, animDur * 0.56),
        fn: () => {
          const ax = actor.x, az = actor.z;
          combatVfx.spawnSaoSwordTrail({
            startX: ax + aimX * 0.4, startZ: az + aimZ * 0.4, y: 1.12,
            endX: ax + aimX * 4.6, endZ: az + aimZ * 4.6,
            glowColor: 0xf59e0b, coreColor: 0xffffff, width: 0.82, ringCount: 6, ringRadius: 0.96, duration: 0.72, drawDuration: 0.12, flashScale: 2.8
          });
          combatVfx.spawnSkillWave({ x: ax + aimX * 2.1, z: az + aimZ * 2.1, color: priCol, maxRadius: 3.4, duration: 0.38 });
          hitCb(0.55, true, 1.3);
        }
      });
    }
  } else if (sid === 'quadruple_pain' || sid === 'luminous_sting' || sid === 'rapid_bite' || sid === 'star_splash') {
    const hits = sid === 'luminous_sting' ? 7 : (sid === 'star_splash' ? 8 : (sid === 'rapid_bite' ? 5 : 4));
    const startOff = sid === 'luminous_sting' ? 0.26 : 0.12;
    const endOff = Math.max(startOff + 0.36, animDur - 0.18);
    const stepT = (endOff - startOff) / Math.max(1, hits - 1);
    for (let k = 0; k < hits; k++) {
      const isLast = k === hits - 1;
      const side = (k % 2 === 0 ? -0.34 : 0.34) * (isLast ? 0 : 1);
      actor.pendingBotEvents.push({
        delay: startOff + k * stepT,
        fn: () => {
          const ax = actor.x, az = actor.z;
          combatVfx.spawnSaoSwordTrail({
            startX: ax + aimX * 0.3 + rightX * (side * 0.5), startZ: az + aimZ * 0.3 + rightZ * (side * 0.5), startY: 1.05 + (k % 2) * 0.22,
            endX: ax + aimX * (isLast ? 4.7 : 3.7) + rightX * side, endZ: az + aimZ * (isLast ? 4.7 : 3.7) + rightZ * side, endY: 1.12,
            glowColor: k % 2 === 0 ? priCol : secCol, coreColor: 0xffffff,
            width: isLast ? 0.72 : 0.42, ringCount: isLast ? 5 : 3, ringRadius: isLast ? 0.88 : 0.58,
            duration: isLast ? 0.64 : 0.40, drawDuration: 0.08, flashScale: isLast ? 2.6 : 1.7
          });
          if (isLast && (sid === 'star_splash' || sid === 'luminous_sting')) {
            combatVfx.spawnSkillWave({ x: ax + aimX * 2.2, z: az + aimZ * 2.2, color: priCol, maxRadius: 3.8, duration: 0.42 });
          }
          hitCb(isLast ? 0.34 : (0.66 / Math.max(1, hits - 1)), isLast, 1.35);
        }
      });
    }
  } else if (sid === 'cyclone_blade' || sid === 'crimson_dance' || sid === 'double_circular') {
    const spins = sid === 'double_circular' ? 2 : 4;
    const startOff = 0.14;
    const endOff = Math.max(startOff + 0.30, animDur - 0.18);
    const stepT = (endOff - startOff) / Math.max(1, spins - 1);
    for (let k = 0; k < spins; k++) {
      const isLast = k === spins - 1;
      actor.pendingBotEvents.push({
        delay: startOff + k * stepT,
        fn: () => {
          const ax = actor.x, az = actor.z;
          combatVfx.spawnSlashArc({
            x: ax + aimX * 0.65, z: az + aimZ * 0.65, y: 1.02 + (k % 2) * 0.18,
            rotY: rotY + k * 1.8, color: k % 2 === 0 ? priCol : secCol, secondaryColor: k % 2 === 0 ? secCol : priCol,
            radius: sid === 'double_circular' ? 2.6 : (isLast ? 3.5 : 3.0),
            tilt: k % 2 === 0 ? 0.24 : -0.24, spinArc: 4.0, duration: 0.38, doubleCross: true
          });
          combatVfx.spawnSkillWave({ x: ax + aimX * 0.65, z: az + aimZ * 0.65, color: priCol, maxRadius: isLast ? 3.6 : 2.9, duration: 0.34 });
          hitCb(1.0 / spins, isLast, 1.4);
        }
      });
    }
  } else if (sid === 'starburst_stream' || sid === 'the_eclipse' || sid === 'nova_ascension' || sid === 'horizontal_square' || sid === 'phantom_rush' || sid === 'phantom_assassinate') {
    // Full-duration continuous combo strokes across the entire animation (no dead gap in the middle/end!)
    const strokes = sid === 'the_eclipse' ? 11
      : sid === 'starburst_stream' ? 10
      : sid === 'nova_ascension' ? 8
      : 5;
    const startOff = 0.14;
    const endOff = Math.max(startOff + 0.45, animDur - 0.22);
    const stepT = (endOff - startOff) / Math.max(1, strokes - 1);
    for (let k = 0; k < strokes; k++) {
      const isLast = k === strokes - 1;
      actor.pendingBotEvents.push({
        delay: startOff + k * stepT,
        fn: () => {
          const cx = actor.x + aimX * 2.05, cz = actor.z + aimZ * 2.05;
          const s = isLast ? 2.5 : (1.75 + (k % 3) * 0.18);
          const flip = k % 2 === 0 ? 1 : -1;
          const isHoriz = !isLast && (k % 3 === 2);
          const sy = isLast ? 2.85 : (isHoriz ? 1.18 : (k % 2 === 0 ? 0.42 : 2.35));
          const ey = isLast ? 0.25 : (isHoriz ? 1.18 : (k % 2 === 0 ? 2.35 : 0.42));
          const colA = k % 2 === 0 ? priCol : secCol;
          const colB = k % 2 === 0 ? secCol : priCol;
          combatVfx.spawnSaoSwordTrail({
            startX: cx - rightX * s * flip, startZ: cz - rightZ * s * flip, startY: sy,
            endX: cx + rightX * s * flip, endZ: cz + rightZ * s * flip, endY: ey,
            glowColor: colA, coreColor: 0xffffff,
            width: isLast ? 0.96 : 0.60, ringCount: isLast ? 6 : 3, ringRadius: isLast ? 1.05 : 0.72,
            duration: isLast ? 0.85 : 0.46, drawDuration: 0.09, expandFromCenter: isLast, flashScale: isLast ? 3.1 : 2.0
          });
          // Every 3rd strike and finisher also fires a crisp 3D slash arc for unmistakable mid-combo impact!
          if (isLast || k % 3 === 1) {
            combatVfx.spawnSlashArc({
              x: cx, z: cz, rotY: rotY + (isLast ? 0 : flip * 0.35),
              color: colA, secondaryColor: colB,
              radius: isLast ? 3.4 : 2.55,
              tilt: isLast ? 0.18 : flip * 0.28,
              duration: isLast ? 0.42 : 0.28,
              doubleCross: isLast || wepId === 'dual_blades'
            });
          }
          if (isLast) {
            combatVfx.spawnSaoSwordTrail({
              startX: cx + rightX * s, startZ: cz + rightZ * s, startY: 2.85,
              endX: cx - rightX * s, endZ: cz - rightZ * s, endY: 0.25,
              glowColor: colB, coreColor: 0xffffff,
              width: 0.92, ringCount: 5, ringRadius: 1.0,
              duration: 0.82, drawDuration: 0.09, expandFromCenter: true, flashScale: 2.8
            });
            combatVfx.spawnSkillWave({ x: cx, z: cz, color: priCol, maxRadius: 4.2, duration: 0.44 });
          }
          hitCb(isLast ? 0.30 : (0.70 / Math.max(1, strokes - 1)), isLast, 1.5);
        }
      });
    }
  } else {
    // Heavy / Crisp 1~2 Hit Sword Skills (vertical_arc, vorpal_strike, sunlight_slant, sonic_leap, linear, flashing_penetrator, avalanche_cleave, cascade, earth_shatter, crimson_execution, end_revolver, shadow_stitch, venom_fang)
    const isTwoHit = ['vertical_arc', 'cascade', 'crimson_execution', 'end_revolver', 'venom_fang', 'vorpal_strike'].includes(sid);
    actor.pendingBotEvents.push({
      delay: 0.20,
      fn: () => {
        const ax = actor.x, az = actor.z;
        const tx = ax + aimX * 2.35, tz = az + aimZ * 2.35;
        if (sid === 'sonic_leap' || sid === 'linear' || sid === 'flashing_penetrator' || sid === 'shadow_stitch') {
          combatVfx.spawnSaoSwordTrail({
            startX: ax - aimX * 0.3, startZ: az - aimZ * 0.3, y: 1.08,
            endX: ax + aimX * 4.4, endZ: az + aimZ * 4.4,
            glowColor: priCol, coreColor: 0xffffff, width: 0.68, ringCount: 6, ringRadius: 0.88, duration: 0.54, drawDuration: 0.11, flashScale: 2.5
          });
        } else {
          combatVfx.spawnSaoSwordTrail({
            startX: tx - rightX * 1.4, startZ: tz - rightZ * 1.4, startY: 2.95,
            endX: tx + rightX * 1.4, endZ: tz + rightZ * 1.4, endY: 0.24,
            glowColor: priCol, coreColor: 0xffffff, width: 0.90, ringCount: 5, ringRadius: 0.98, duration: 0.68, drawDuration: 0.13, flashScale: 2.8
          });
        }
        combatVfx.spawnSkillWave({ x: tx, z: tz, color: priCol, maxRadius: 3.4, duration: 0.38 });
        hitCb(isTwoHit ? 0.42 : 1.0, !isTwoHit, 1.3);
      }
    });
    if (isTwoHit) {
      actor.pendingBotEvents.push({
        delay: Math.max(0.50, animDur * 0.58),
        fn: () => {
          const tx = actor.x + aimX * 2.35, tz = actor.z + aimZ * 2.35;
          combatVfx.spawnSaoSwordTrail({
            startX: tx + rightX * 1.6, startZ: tz + rightZ * 1.6, startY: 3.2,
            endX: tx - rightX * 1.6, endZ: tz - rightZ * 1.6, endY: 0.22,
            glowColor: secCol, coreColor: 0xffffff, width: 0.96, ringCount: 6, ringRadius: 1.06, duration: 0.78, drawDuration: 0.13, flashScale: 3.1
          });
          combatVfx.spawnSkillWave({ x: tx, z: tz, color: secCol, maxRadius: 4.0, duration: 0.42 });
          hitCb(0.58, true, 1.4);
        }
      });
    }
  }
  return true;
}

function updateDuelCombatFrame(dt, cvx, cvz) {
  const d = state.duel;
  if (!d || d.settled) return;
  const opp = d.opp;

  if (d.phase === 'countdown') {
    d.countdownTimer -= dt;
    const cdNumEl = document.getElementById('duel-countdown-num');
    const cdSubEl = document.getElementById('duel-countdown-sub');
    let stage = '3';
    if (d.countdownTimer > 2.35) stage = '3';
    else if (d.countdownTimer > 1.35) stage = '2';
    else if (d.countdownTimer > 0.35) stage = '1';
    else stage = 'FIGHT!';

    if (stage !== d.lastCountdownStage) {
      d.lastCountdownStage = stage;
      if (cdNumEl) {
        cdNumEl.textContent = stage;
        cdNumEl.classList.toggle('fight', stage === 'FIGHT!');
        cdNumEl.style.animation = 'none';
        void cdNumEl.offsetWidth;
        cdNumEl.style.animation = '';
      }
      if (cdSubEl) {
        cdSubEl.textContent = stage === 'FIGHT!'
          ? '⚔️ 60초 결투 개시! (포션 사용 불가)'
          : `⚔️ ${opp.name}님과의 1:1 결투 준비...`;
      }
    }

    if (opp.mesh) {
      opp.mesh.position.set(opp.x, 0, opp.z);
      opp.mesh.rotation.y = opp.rotY;
      const oCtrl = opp.mesh.userData?.animCtrl;
      if (oCtrl) {
        oCtrl.setLocomotion('idle', 1.0);
        oCtrl.update(dt);
      }
    }

    if (d.countdownTimer <= 0) {
      d.phase = 'fight';
      document.getElementById('duel-countdown-overlay')?.classList.add('hidden');
    }
    if (!d.isAi) syncDuelFramePacket(save, state.player, 0, 0, {}, false);
    updateDuelHudDisplay();
    return;
  }

  if (d.phase === 'fight') {
    d.timeLeft = Math.max(0, d.timeLeft - dt);

    if (d.isAi) {
      const aiDiff = getDuelAiDiffConfig();
      opp.invulnTimer = Math.max(0, opp.invulnTimer - dt);
      opp.atkCd = Math.max(0, opp.atkCd - dt);
      opp.skCd = Math.max(0, opp.skCd - dt);
      opp.dashCd = Math.max(0, opp.dashCd - dt);
      opp.guardCd = Math.max(0, (opp.guardCd || 0) - dt);
      opp.parryWindowTimer = Math.max(0, (opp.parryWindowTimer || 0) - dt);
      opp.swingTimer = Math.max(0, (opp.swingTimer || 0) - dt);
      if ((opp.guardTimer || 0) > 0) {
        opp.guardTimer = Math.max(0, opp.guardTimer - dt);
        if (opp.guardTimer <= 0) cancelDuelAiGuard(opp);
      }
      if ((opp.parryStunTimer || 0) > 0) {
        opp.parryStunTimer = Math.max(0, opp.parryStunTimer - dt);
        cancelDuelAiGuard(opp);
        if (Array.isArray(opp.pendingBotEvents)) opp.pendingBotEvents.length = 0;
        const oCtrlStun = opp.mesh?.userData?.animCtrl;
        if (oCtrlStun) {
          oCtrlStun.setLocomotion('idle', 0.3);
          oCtrlStun.update(dt);
        }
        updateDuelHudDisplay();
        return;
      }
      tickBotSkillEvents(opp, dt);
      opp.strafeTimer -= dt;
      if (opp.strafeTimer <= 0) {
        opp.strafeDir = -opp.strafeDir;
        opp.strafeTimer = aiDiff.id === 'hard' ? (0.75 + Math.random() * 0.85) : (1.2 + Math.random() * 1.4);
      }

      const dx = state.player.x - opp.x;
      const dz = state.player.z - opp.z;
      const dist = Math.hypot(dx, dz) || 0.001;
      const oCtrl = opp.mesh?.userData?.animCtrl;
      const aiMoveSpeed = aiDiff.moveSpeed;
      let oMoving = false;
      const aiSwinging = opp.swingTimer > 0 || (oCtrl && (oCtrl.actionType === 'attack' || oCtrl.actionType === 'skill1' || oCtrl.actionType === 'skill2') && oCtrl.actionTimer > 0);

      if ((opp.guardTimer || 0) > 0) {
        oMoving = false;
        opp.rotY = Math.atan2(dx, dz);
      } else if (opp.dashTimer > 0) {
        const sDt = Math.min(dt, opp.dashTimer);
        opp.x += opp.dashDirX * 9.8 * sDt;
        opp.z += opp.dashDirZ * 9.8 * sDt;
        clampArenaPos(opp);
        opp.dashTimer = Math.max(0, opp.dashTimer - dt);
        oMoving = true;
      } else if (aiSwinging) {
        oMoving = false;
      } else {
        const reach = (opp.wep?.range || 1.75) + 0.42;
        const playerHoldingGuard = (state.player.guardTimer || 0) > 0 && isAttackBlockedFromFront(opp);
        if (aiDiff.flankGuard && playerHoldingGuard && dist < 3.4 && opp.dashCd <= 0) {
          opp.dashCd = aiDiff.dashCd;
          opp.dashTimer = 0.24;
          opp.invulnTimer = 0.34;
          const fxF = (-dz / dist) * opp.strafeDir + (dx / dist) * 0.48;
          const fzF = ( dx / dist) * opp.strafeDir + (dz / dist) * 0.48;
          const fl = Math.hypot(fxF, fzF) || 1;
          opp.dashDirX = fxF / fl;
          opp.dashDirZ = fzF / fl;
          if (oCtrl) oCtrl.triggerDodge(0.30);
          combatVfx.spawnSkillWave({ x: opp.x, z: opp.z, color: 0xf43f5e, maxRadius: 1.1, duration: 0.20 });
          oMoving = true;
        } else if (opp.skCd <= 0 && opp.atkCd <= 0 && dist <= reach + 1.2 && Math.random() < aiDiff.skillChance) {
          oMoving = false;
          const wepCd = opp.wep?.atkCd || 0.75;
          opp.atkCd = Math.max(0.72, wepCd * aiDiff.atkCdMult * 1.15);
          opp.skCd = aiDiff.skCdMin + Math.random() * aiDiff.skCdRand;
          const skillBaseDmg = Math.max(24, Math.round(opp.patk * 1.55 * 0.42 * aiDiff.dmgMult));
          const castOk = castBotWeaponSkill(opp, state.player.x, state.player.z, {
            isDuelOpp: true,
            onHit: (ratio, isCritFlag, extraRange) => {
              if (!state.duel || state.duel.phase !== 'fight' || state.duel.settled) return;
              if (Math.hypot(state.player.x - opp.x, state.player.z - opp.z) <= reach + (extraRange || 1.2)) {
                const hitDmg = Math.max(7, Math.round(skillBaseDmg * ratio));
                handleDuelIncomingHit({ dmg: hitDmg, crit: Boolean(isCritFlag && Math.random() < (aiDiff.id === 'hard' ? 0.42 : 0.25)), elem: 'none' });
              }
            }
          });
          if (castOk && opp.swingTimer > 0) {
            opp.atkCd = Math.max(opp.atkCd, opp.swingTimer + 0.22);
          }
        } else if (dist <= reach && opp.atkCd <= 0) {
          oMoving = false;
          opp.rotY = Math.atan2(dx, dz);
          const wepCd = opp.wep?.atkCd || 0.75;
          opp.atkCd = Math.max(0.58, wepCd * aiDiff.atkCdMult);
          opp.swingTimer = Math.max(0.34, Math.min(0.64, wepCd * 0.70));
          if (oCtrl) {
            oCtrl.setLocomotion('idle', 1.0);
            oCtrl.triggerAttack(null, wepCd);
          }
          const rawAiDmg = Math.max(16, Math.round(opp.patk * 0.42 * aiDiff.dmgMult));
          handleDuelIncomingHit({ dmg: rawAiDmg, crit: false, elem: 'none' });
        } else {
          const desiredDist = Math.max(1.15, (opp.wep?.range || 1.75) * 0.86);
          let mvX = 0, mvZ = 0;
          if (aiDiff.flankGuard && playerHoldingGuard && dist < 3.6) {
            mvX = (-dz / dist) * opp.strafeDir * 1.05 + (dx / dist) * 0.35;
            mvZ = ( dx / dist) * opp.strafeDir * 1.05 + (dz / dist) * 0.35;
          } else if (dist > desiredDist + 0.35) {
            mvX = dx / dist;
            mvZ = dz / dist;
          } else {
            mvX = (-dz / dist) * opp.strafeDir * 0.72;
            mvZ = ( dx / dist) * opp.strafeDir * 0.72;
          }
          const mLen = Math.hypot(mvX, mvZ);
          if (mLen > 0.1) {
            opp.x += (mvX / mLen) * aiMoveSpeed * dt;
            opp.z += (mvZ / mLen) * aiMoveSpeed * dt;
            clampArenaPos(opp);
            oMoving = true;
          }
          opp.rotY = Math.atan2(dx, dz);

          if (opp.dashCd <= 0 && dist < 3.1 && Math.random() < aiDiff.idleDodge) {
            opp.dashCd = aiDiff.dashCd;
            opp.dashTimer = 0.24;
            opp.invulnTimer = 0.35;
            opp.swingTimer = 0;
            opp.dashDirX = (-dz / dist) * opp.strafeDir;
            opp.dashDirZ = ( dx / dist) * opp.strafeDir;
            if (oCtrl) oCtrl.triggerDodge(0.32);
          }
        }
      }

      if (opp.mesh) {
        opp.mesh.position.set(opp.x, 0, opp.z);
        opp.mesh.rotation.y = opp.rotY;
        if (oCtrl) {
          oCtrl.setLocomotion(oMoving ? 'run' : 'idle', 0.94);
          oCtrl.update(dt);
        }
      }
    } else {
      const prevX = opp.x, prevZ = opp.z;
      const alpha = Math.min(1, dt * 16);
      opp.x += (opp.tx - opp.x) * alpha;
      opp.z += (opp.tz - opp.z) * alpha;
      opp.rotY = lerpAngle(opp.rotY, opp.tRotY, Math.min(1, dt * 18));
      const spd = Math.hypot(opp.x - prevX, opp.z - prevZ) / Math.max(0.001, dt);
      if (opp.mesh) {
        opp.mesh.position.set(opp.x, 0, opp.z);
        opp.mesh.rotation.y = opp.rotY;
        const oCtrl = opp.mesh.userData?.animCtrl;
        if (oCtrl) {
          if (spd > 2.2) oCtrl.setLocomotion('run', 0.94);
          else if (spd > 0.35) oCtrl.setLocomotion('walk', 1.0);
          else oCtrl.setLocomotion('idle', 1.0);
          oCtrl.update(dt);
        }
      }
      syncDuelFramePacket(save, state.player, cvx, cvz, {}, false);
    }

    if (d.timeLeft <= 0 && !d.settled) {
      const myHp = Math.max(0, Math.round(state.player.hp));
      const oppHp = Math.max(0, Math.round(opp.hp));
      if (myHp > oppHp) {
        finishDuelMatch('win', `⏱️ 60초 종료! 잔여 HP 우세로 승리했습니다! (${myHp.toLocaleString()} vs ${oppHp.toLocaleString()})`);
      } else if (myHp < oppHp) {
        finishDuelMatch('lose', `⏱️ 60초 종료... 잔여 HP 열세로 패배했습니다. (${myHp.toLocaleString()} vs ${oppHp.toLocaleString()})`);
      } else {
        finishDuelMatch('draw', `🤝 60초 종료! 잔여 HP 동일 (${myHp.toLocaleString()}) — 무승부로 내기가 반환됩니다.`);
      }
    }
  }

  updateDuelHudDisplay();
}

function finishDuelMatch(outcome, reasonText) {
  const d = state.duel;
  if (!d || d.settled) return;
  d.settled = true;
  d.phase = 'ended';

  const myHpFinal = Math.max(0, Math.round(state.player.hp));
  const oppHpFinal = Math.max(0, Math.round(d.opp.hp));
  const oppName = d.opp.name || '상대방';
  const wasOnline = !d.isAi;
  const { gainedLines, lostLines } = settleDuelWagerOutcome(save, outcome, d.myEscrow, d.oppWager);
  persistSave();

  if (wasOnline) {
    cleanupFinishedOnlineDuelRoom();
  }

  clearCombatEntities();
  state.mode = 'town';

  const titleEl = document.getElementById('result-title');
  const descEl = document.getElementById('result-desc');
  const rewEl = document.getElementById('result-rewards');
  const lootEl = document.getElementById('result-loot-list');

  if (titleEl) {
    titleEl.textContent = outcome === 'win' ? '🏆 DUEL VICTORY!' : outcome === 'draw' ? '🤝 DUEL DRAW' : '💀 DUEL DEFEAT';
  }
  if (descEl) descEl.textContent = reasonText;
  if (rewEl) {
    rewEl.innerHTML = `
      <div>⚔️ 최종 HP: <strong>${save.name} ${myHpFinal.toLocaleString()}</strong> vs <strong>${oppName} ${oppHpFinal.toLocaleString()}</strong></div>
      <div>🏅 누적 전적: ${save.duelWins || 0}승 ${save.duelLosses || 0}패 ${save.duelDraws || 0}무</div>
      ${gainedLines.map((ln) => `<div style="color:#4ade80;font-weight:800">${ln}</div>`).join('')}
      ${lostLines.map((ln) => `<div style="color:#f87171;font-weight:800">${ln}</div>`).join('')}
    `;
  }
  if (lootEl) lootEl.innerHTML = '';

  document.getElementById('modal-result').classList.remove('hidden');
  updateHud();
}

// === START X-1 DUNGEON COMBAT ===
function startDungeonCombat(dungeonId, opts = {}) {
  const dg = DUNGEONS[dungeonId];
  if (!dg) return;

  if (!opts.fromPartyLaunch) {
    const pr = getPartyRoleInfo(save);
    if (pr.isMemberOnly) {
      showToast(`🔒 파티장(${pr.hostName})만 던전에 입장할 수 있습니다. (파티 탈퇴 후 가능)`);
      return;
    }
    if (pr.isHost && pr.isMulti) {
      if (!checkPartyMembersFloorAccess(dg.floor).ok) return;
      launchPartyFromTowerGate({ floor: dg.floor, contentType: 'dungeon', dungeonId: dg.id });
      return;
    }
    if (!opts.aiDecided) {
      openSoloAiConfirmModal({
        kind: 'dungeon',
        dungeonId: dg.id,
        floor: dg.floor,
        title: `${dg.id} 던전 · ${dg.name}`,
        subtitle: `혼자 던전에 입장합니다. AI 동료와 함께 출격할까요?`,
        usePartyHostLaunch: Boolean(pr.isHost && !pr.isMulti)
      });
      return;
    }
    if (pr.isHost && !pr.isMulti) {
      launchPartyFromTowerGate({ floor: dg.floor, contentType: 'dungeon', dungeonId: dg.id });
      return;
    }
  }
  if (!opts.assetsReady && typeof ensureFloorCombatAssetsReady === 'function' && hasMissingCombatAssets(dg.floor)) {
    ensureFloorCombatAssetsReady(dg.floor, `${dg.id} 던전`).then(() => {
      startDungeonCombat(dungeonId, { ...opts, assetsReady: true });
    });
    return;
  }
  const floorData = FLOORS.find((f) => f.floor === dg.floor) || FLOORS[0];

  closeAllModals();
  clearCombatEntities();
  state.mode = 'combat';
  state.combatType = 'dungeon';
  state.currentFloor = dg.floor;
  state.currentDungeon = dg;
  state.dungeonWave = 1;
  state.dungeonWaveDelay = 0;
  state.combatEngaged = false;
  state.enemyWakeTimer = 0;
  state.dungeonLoot = [];
  state.dungeonConsumables = [];
  state.dungeonMaterials = [];
  state.dungeonExp = 0;
  state.dungeonCol = 0;

  const stats = getPlayerStats();
  const spSlot = isOnlineMultiParty(save) ? getMyPartySpawnSlot(save) : { x: 0, z: 8 };
  state.player.x = spSlot.x; state.player.z = spSlot.z; state.player.rotY = Math.PI;
  state.player.hp = stats.maxHp; state.player.maxHp = stats.maxHp;
  state.player.mp = stats.maxMp; state.player.maxMp = stats.maxMp;
  state.player.shield = 0; state.player.shieldTimer = 0; state.player.downed = false;
  state.player.dodgeCd = 0; state.player.guardCd = 0; state.player.guardTimer = 0; state.player.guardElapsed = 0; state.player.parryWindowTimer = 0; state.player.sk1Cd = 0; state.player.sk2Cd = 0; state.player.potionCd = 0;
  rebuildPlayerMesh();

  floorMesh.material.color.setHex(floorData.floorColor);
  gridHelper.material.color.setHex(floorData.gridColor);
  spawnAiSquad(stats);

  setupCommonCombatHud(stats, floorData, getEffectiveMobPortraitKey(dg.floor, false));
  setCombatArenaVisual(dg.floor, false, dg.id);
  document.getElementById('hud-floor-tag').textContent = `DUNGEON // ${dg.id}`;
  if (!isOnlineClient(save)) {
    spawnDungeonWave(1);
    if (isOnlineHost(save)) broadcastOnlineWorld(buildHostWorldSnapshot(), true);
  } else {
    setMechanicBanner(`⚔️ ${dg.name} — 파티장 동기화 중...`);
  }
  syncOnlinePartyFrame(save, state.player, 'combat', 0, 0, true);
  updateHud();
}

function spawnDungeonWave(waveNum) {
  const dg = state.currentDungeon;
  if (!dg) return;
  state.dungeonWave = waveNum;
  const waveDef = dg.waves[waveNum - 1];

  if (waveDef === 'midboss') {
    if (dg.floor === 4) {
      // === v21.60 FLOOR 4-1 WAVE 3: DUO MID-BOSS (오크 한손검 대장 + 오크 아처 대장) ===
      const duoSpecs = [
        {
          id: `w${waveNum}_mb_warrior`,
          name: '오크 한손검 대장',
          mobKind: 'orc_warrior',
          x: -2.9, z: -4.8,
          hp: Math.round(dg.midBossHp * 0.76),
          atk: Math.round(dg.midBossAtk * 0.96),
          speed: 3.45, range: 2.85, atkTimer: 0.95
        },
        {
          id: `w${waveNum}_mb_archer`,
          name: '오크 아처 대장',
          mobKind: 'orc_archer',
          x: 2.9, z: -6.4,
          hp: Math.round(dg.midBossHp * 0.64),
          atk: Math.round(dg.midBossAtk * 0.90),
          speed: 3.20, range: 8.2, atkTimer: 1.30
        }
      ];
      duoSpecs.forEach((sp) => {
        const mbMesh = buildMobMesh(dg.floor, true, sp.mobKind);
        mbMesh.position.set(sp.x, 0, sp.z);
        scene.add(mbMesh);
        state.mobs.push({
          id: sp.id, name: sp.name, isMidBoss: true, mobKind: sp.mobKind,
          element: getDungeonMobElement(dg.floor, true),
          x: sp.x, z: sp.z, rotY: 0,
          hp: sp.hp, maxHp: sp.hp,
          atk: sp.atk, speed: sp.speed, range: sp.range,
          atkTimer: sp.atkTimer, stagger: 0, staggeredTimer: 0, pendingHits: [], lungeTimer: 0,
          mesh: mbMesh
        });
      });
      setMechanicBanner(`⚠️ WAVE 3/3 — 2인 중간보스 [오크 한손검 대장 & 오크 아처 대장] 출현!`);
      showToast(`⚠️ 2인 중간보스 [오크 한손검 대장 & 오크 아처 대장] 출현!`);
      return;
    }

    const mbMesh = buildMobMesh(dg.floor, true);
    mbMesh.position.set(0, 0, -5);
    scene.add(mbMesh);
    state.mobs.push({
      id: `w${waveNum}_mb`, name: dg.midBossName, isMidBoss: true, mobKind: dg.floor === 5 ? 'ghoul' : (dg.floor === 6 ? 'tree_golem' : (dg.floor === 7 ? 'magma_golem' : (dg.floor === 8 ? 'bog_golem' : (dg.floor === 9 ? 'sea_occultist' : (dg.floor === 10 ? 'skeleton_warrior' : null))))), element: getSafeDungeonMobElement(dg.floor, true),
      x: 0, z: -5, rotY: 0,
      hp: dg.midBossHp, maxHp: dg.midBossHp,
      atk: dg.midBossAtk, speed: 3.25, range: 2.8,
      atkTimer: 1.15, stagger: 0, staggeredTimer: 0, pendingHits: [], lungeTimer: 0,
      mesh: mbMesh
    });

    [-4.5, 4.5].forEach((mx, eIdx) => {
      const mMesh = buildMobMesh(dg.floor, false);
      mMesh.position.set(mx, 0, -4.5);
      scene.add(mMesh);
      state.mobs.push({
        id: `w${waveNum}_e${eIdx}`, name: dg.mobName, isMidBoss: false, mobKind: dg.floor === 5 ? 'ghoul' : (dg.floor === 6 ? 'tree_golem' : (dg.floor === 7 ? 'magma_golem' : (dg.floor === 8 ? 'bog_golem' : (dg.floor === 9 ? 'sea_occultist' : (dg.floor === 10 ? 'skeleton_warrior' : null))))), element: getSafeDungeonMobElement(dg.floor, false),
        x: mx, z: -4.5, rotY: 0,
        hp: dg.mobHp, maxHp: dg.mobHp,
        atk: dg.mobAtk, speed: 3.55, range: 2.15,
        atkTimer: 0.65 + Math.random() * 0.65, stagger: 0, staggeredTimer: 0, pendingHits: [], lungeTimer: 0,
        mesh: mMesh
      });
    });

    setMechanicBanner(`⚠️ WAVE 3/3 — 중간보스 [${dg.midBossName}] 출현!`);
    showToast(`⚠️ 중간보스 [${dg.midBossName}] 출현!`);
  } else {
    const count = Number(waveDef) || 4;
    if (dg.floor === 4) {
      // === v21.60 FLOOR 4-1 MIXED WAVES: 오크 한손검 전사(전열) + 오크 아처(후열 원거리) ===
      const archerCount = Math.max(2, Math.floor(count / 2));
      const warriorCount = Math.max(2, count - archerCount);
      const roster = [];
      for (let wi = 0; wi < warriorCount; wi++) roster.push('orc_warrior');
      for (let ai = 0; ai < archerCount; ai++) roster.push('orc_archer');

      let wIdx = 0, aIdx = 0;
      roster.forEach((kind, i) => {
        const isArch = kind === 'orc_archer';
        let mx, mz;
        if (isArch) {
          const t = archerCount === 1 ? 0 : (aIdx / (archerCount - 1)) * 2 - 1;
          mx = t * 4.4;
          mz = -7.4 - (aIdx % 2) * 1.1;
          aIdx++;
        } else {
          const t = warriorCount === 1 ? 0 : (wIdx / (warriorCount - 1)) * 2 - 1;
          mx = t * 3.8;
          mz = -4.2 - (wIdx % 2) * 0.9;
          wIdx++;
        }
        const mMesh = buildMobMesh(dg.floor, false, kind);
        mMesh.position.set(mx, 0, mz);
        scene.add(mMesh);
        state.mobs.push({
          id: `w${waveNum}_m${i}`,
          name: isArch ? '오크 아처' : '오크 한손검 전사',
          isMidBoss: false,
          mobKind: kind,
          element: getDungeonMobElement(dg.floor, false),
          x: mx, z: mz, rotY: 0,
          hp: Math.round(dg.mobHp * (isArch ? 0.86 : 1.08)),
          maxHp: Math.round(dg.mobHp * (isArch ? 0.86 : 1.08)),
          atk: Math.round(dg.mobAtk * (isArch ? 0.90 : 1.02)),
          speed: isArch ? 3.25 : (3.55 + Math.random() * 0.35),
          range: isArch ? 7.6 : 2.35,
          atkTimer: isArch ? (1.1 + Math.random() * 0.65) : (0.65 + Math.random() * 0.65),
          stagger: 0, staggeredTimer: 0, pendingHits: [], lungeTimer: 0,
          mesh: mMesh
        });
      });
      setMechanicBanner('');
      showToast(`⚔️ WAVE ${waveNum}/${dg.waves.length} — 오크 한손검 · 오크 아처 출현!`);
      return;
    }

    for (let i = 0; i < count; i++) {
      const ang = -Math.PI * 0.72 + (i / Math.max(1, count - 1)) * (Math.PI * 0.44);
      const dist = 5.5 + (i % 2) * 2.2;
      const mx = Math.cos(ang) * dist;
      const mz = -3.5 + Math.sin(ang) * 2.5;
      const mMesh = buildMobMesh(dg.floor, false);
      mMesh.position.set(mx, 0, mz);
      scene.add(mMesh);
      state.mobs.push({
        id: `w${waveNum}_m${i}`, name: dg.mobName, isMidBoss: false, mobKind: dg.floor === 5 ? 'ghoul' : (dg.floor === 6 ? 'tree_golem' : (dg.floor === 7 ? 'magma_golem' : (dg.floor === 8 ? 'bog_golem' : (dg.floor === 9 ? 'sea_occultist' : (dg.floor === 10 ? 'skeleton_warrior' : null))))), element: getSafeDungeonMobElement(dg.floor, false),
        x: mx, z: mz, rotY: 0,
        hp: dg.mobHp, maxHp: dg.mobHp,
        atk: dg.mobAtk, speed: 3.45 + Math.random() * 0.45, range: 2.15,
        atkTimer: 0.65 + Math.random() * 0.7, stagger: 0, staggeredTimer: 0, pendingHits: [], lungeTimer: 0,
        mesh: mMesh
      });
    }
    setMechanicBanner('');
    showToast(`⚔️ WAVE ${waveNum}/${dg.waves.length} 시작!`);
  }
}

// === START FLOOR BOSS COMBAT ===
function startFloorCombat(floorNum, opts = {}) {
  const floorData = FLOORS.find((f) => f.floor === floorNum);
  if (!floorData || floorData.lockedFuture) return;

  if (!opts.fromPartyLaunch) {
    const pr = getPartyRoleInfo(save);
    if (pr.isMemberOnly) {
      showToast(`🔒 파티장(${pr.hostName})만 보스 레이드에 입장할 수 있습니다. (파티 탈퇴 후 가능)`);
      return;
    }
    if (pr.isHost && pr.isMulti) {
      if (!checkPartyMembersFloorAccess(floorNum).ok) return;
      launchPartyFromTowerGate({ floor: floorNum, contentType: 'boss', dungeonId: floorData.dungeonId || `${floorNum}-1` });
      return;
    }
    if (!opts.aiDecided) {
      openSoloAiConfirmModal({
        kind: 'boss',
        floor: floorNum,
        dungeonId: floorData.dungeonId || `${floorNum}-1`,
        title: `${floorNum}F BOSS · ${floorData.name}`,
        subtitle: `혼자 보스 레이드에 도전합니다. AI 동료와 함께 출격할까요?`,
        usePartyHostLaunch: Boolean(pr.isHost && !pr.isMulti)
      });
      return;
    }
    if (pr.isHost && !pr.isMulti) {
      launchPartyFromTowerGate({ floor: floorNum, contentType: 'boss', dungeonId: floorData.dungeonId || `${floorNum}-1` });
      return;
    }
  }

  if (!opts.assetsReady && typeof ensureFloorCombatAssetsReady === 'function' && hasMissingCombatAssets(floorNum)) {
    ensureFloorCombatAssetsReady(floorNum, `${floorNum}층 보스`).then(() => {
      startFloorCombat(floorNum, { ...opts, assetsReady: true });
    });
    return;
  }

  closeAllModals();
  clearCombatEntities();
  state.mode = 'combat';
  state.combatType = 'boss';
  state.currentFloor = floorNum;
  state.combatEngaged = false;
  state.enemyWakeTimer = 0;

  const stats = getPlayerStats();
  const spSlot = isOnlineMultiParty(save) ? getMyPartySpawnSlot(save) : { x: 0, z: 8 };
  state.player.x = spSlot.x; state.player.z = spSlot.z; state.player.rotY = Math.PI;
  state.player.hp = stats.maxHp; state.player.maxHp = stats.maxHp;
  state.player.mp = stats.maxMp; state.player.maxMp = stats.maxMp;
  state.player.shield = 0; state.player.shieldTimer = 0; state.player.downed = false;
  state.player.dodgeCd = 0; state.player.guardCd = 0; state.player.guardTimer = 0; state.player.guardElapsed = 0; state.player.parryWindowTimer = 0; state.player.sk1Cd = 0; state.player.sk2Cd = 0; state.player.potionCd = 0;
  rebuildPlayerMesh();

  floorMesh.material.color.setHex(floorData.floorColor);
  gridHelper.material.color.setHex(floorData.gridColor);
  spawnAiSquad(stats);

  const bossMesh = buildBossMesh(floorNum);
  bossMesh.position.set(0, 0, -5);
  scene.add(bossMesh);

  state.boss = {
    data: floorData, element: getSafeFloorBossElement(floorNum), x: 0, z: -5, rotY: 0,
    hp: floorData.maxHp, maxHp: floorData.maxHp,
    stagger: 0, staggeredTimer: 0, phase2: false, castingSpecial: false, actionTimer: 1.8,
    lockedAimAng: null, summonedArcherCaptain: false, summonedWarriorCaptain: false,
    summonedTrollGhouls: false, summonedGhoulCaptain: false, regenTimer: 0, regenTickAccum: 0,
    f6Bless50Done: false, f6Bless25Done: false, shield: 0, maxShield: 0, shieldTimer: 0, healTimer: 0, healTickAccum: 0, shieldMesh: null, f6BlessCooldown: 0,
    f7Armor50Done: false, f7Armor25Done: false, boneFrenzyTimer: 0, f7ArmorCooldown: 0,
    f8Thorn75Done: false, f8Pollen50Done: false, f8Flower25Done: false,
    f8ReflectTimer: 0, f8ReflectMax: 8.0, f8SafeCooldown: 6.5, f8PollenCooldown: 0,
    f8FlowerTimer: 0, f8FlowerActive: false, f8LastSkill: '',
    f9Keg75Done: false, f9Crew50Done: false, f9Anchor25Done: false,
    f9KegTimer: 0, f9KegActive: false, f9BroadsideCd: 5.5, f9MaelstromCd: 9.0, f9AnchorCd: 0, f9AnchorActive: false, f9AnchorRunId: 0, f9LastSkill: '',
    f10Crystal75Done: false, f10Legion50Done: false, f10Awaken25Done: false,
    f10CrystalTimer: 0, f10CrystalActive: false, f10CrystalHasTimer: false,
    f10CrossCd: 5.5, f10CageCd: 9.5, f10ClockCd: 11.5, f10GuillotineCd: 0, f10GuillotineActive: false, f10GuillotineRunId: 0, f10CrossRunId: 0, f10LastSkill: '',
    mesh: bossMesh
  };

  if (floorData.mechanicType === 'totems') spawnPoisonTotems();

  const cutin = document.getElementById('boss-cutin');
  setPortraitImg(document.getElementById('cutin-img'), getEffectiveBossPortraitKey(floorNum), floorData.portrait);
  document.getElementById('cutin-floor').textContent = `FLOOR ${String(floorNum).padStart(2, '0')} // ${floorData.theme}`;
  document.getElementById('cutin-name').textContent = floorData.name;
  const cutinGimmickEl = document.getElementById('cutin-gimmick');
  if (cutinGimmickEl) {
    cutinGimmickEl.classList.add('sao-cutin-boss-stamp');
    cutinGimmickEl.textContent = 'BOSS';
  }
  cutin.classList.remove('hidden');
  setTimeout(() => cutin.classList.add('hidden'), 2400);

  setupCommonCombatHud(stats, floorData, getEffectiveBossPortraitKey(floorNum));
  setCombatArenaVisual(floorNum, true);
  document.getElementById('boss-hud-floor').textContent = `${floorNum}F BOSS`;
  document.getElementById('boss-hud-name').textContent = floorData.name;
  document.getElementById('hud-floor-tag').textContent = `BATTLE // ${floorNum}F`;
  if (isOnlineHost(save)) broadcastOnlineWorld(buildHostWorldSnapshot(), true);
  syncOnlinePartyFrame(save, state.player, 'combat', 0, 0, true);
  updateHud();
}

function spawnPoisonTotems() {
  state.totems.forEach((t) => scene.remove(t.mesh)); state.totems = [];
  [{ x: -8.5, z: -2 }, { x: 8.5, z: -2 }].forEach((c, idx) => {
    const mesh = createTotemMesh();
    mesh.position.set(c.x, 0, c.z);
    scene.add(mesh);
    state.totems.push({ id: idx, x: c.x, z: c.z, hp: 450, maxHp: 450, mesh });
  });
  setMechanicBanner('🟣 외곽 맹독 토템 2개 활성화! 토템 파괴 전까지 보스 방어막 적용!');
}

function setMechanicBanner(_text) {
  // v21.19: Yellow/orange mechanic alert banner disabled for clean combat visibility
  const el = document.getElementById('boss-mechanic-banner');
  if (el) el.classList.add('hidden');
}

function isPointInCone(px, pz, bx, bz, radius, angle, halfArc = Math.PI / 4 + 0.08) {
  const dx = px - bx, dz = pz - bz;
  const d = Math.hypot(dx, dz);
  if (d > radius) return false;
  if (d <= 0.9) return true;
  const dot = (dx / d) * Math.sin(angle) + (dz / d) * Math.cos(angle);
  return dot >= Math.cos(halfArc);
}

function isPointInLine(px, pz, bx, bz, length, width, angle) {
  const dx = px - bx, dz = pz - bz;
  const fx = Math.sin(angle), fz = Math.cos(angle);
  const along = dx * fx + dz * fz;
  if (along < -0.6 || along > length + 0.6) return false;
  const perp = Math.abs(dx * fz - dz * fx);
  return perp <= (width * 0.5) + 0.35;
}

function disposeTelegraph(tg) {
  if (!tg || !tg.mesh) return;
  scene.remove(tg.mesh);
  tg.mesh.traverse((obj) => {
    if (obj.geometry) obj.geometry.dispose();
    if (obj.material) {
      if (Array.isArray(obj.material)) obj.material.forEach((m) => m.dispose());
      else obj.material.dispose();
    }
  });
}

function clearAllTelegraphs() {
  state.telegraphs.forEach(disposeTelegraph);
  state.telegraphs = [];
}

function createTelegraph({ type, x, z, radius, width = 3.2, angle = 0, duration, color, onResolve }) {
  const group = new THREE.Group();
  const safeDur = Math.max(0.05, duration || 1.0);
  const borderW = Math.min(0.22, Math.max(0.11, radius * 0.032));

  // Brighter highlight tint for crisp outer border & expanding leading edge
  const edgeColor = new THREE.Color(color).lerp(new THREE.Color(0xffffff), 0.38);

  const baseMat = new THREE.MeshBasicMaterial({
    color,
    transparent: true,
    opacity: 0.16,
    side: THREE.DoubleSide,
    depthWrite: false
  });
  const fillMat = new THREE.MeshBasicMaterial({
    color,
    transparent: true,
    opacity: 0.44,
    side: THREE.DoubleSide,
    depthWrite: false
  });
  const borderMat = new THREE.MeshBasicMaterial({
    color: edgeColor,
    transparent: true,
    opacity: 0.88,
    side: THREE.DoubleSide,
    depthWrite: false
  });
  const leadMat = new THREE.MeshBasicMaterial({
    color: 0xffffff,
    transparent: true,
    opacity: 0.78,
    side: THREE.DoubleSide,
    depthWrite: false
  });

  let fillMesh = null;
  let leadMesh = null;

  if (type === 'circle' || type === 'share') {
    const segs = 36;
    const baseMesh = new THREE.Mesh(new THREE.CircleGeometry(radius, segs), baseMat);
    baseMesh.renderOrder = 1;
    group.add(baseMesh);

    fillMesh = new THREE.Mesh(new THREE.CircleGeometry(radius, segs), fillMat);
    fillMesh.position.z = 0.008;
    fillMesh.scale.set(0.02, 0.02, 1);
    fillMesh.renderOrder = 2;
    group.add(fillMesh);

    const outerRing = new THREE.Mesh(
      new THREE.RingGeometry(Math.max(0.08, radius - borderW), radius, segs),
      borderMat
    );
    outerRing.position.z = 0.016;
    outerRing.renderOrder = 3;
    group.add(outerRing);

    leadMesh = new THREE.Mesh(
      new THREE.RingGeometry(Math.max(0.04, radius - borderW * 0.78), radius, segs),
      leadMat
    );
    leadMesh.position.z = 0.022;
    leadMesh.scale.set(0.02, 0.02, 1);
    leadMesh.renderOrder = 4;
    group.add(leadMesh);

    if (type === 'share') {
      // Extra inner guide ring for stack/share readability
      const innerGuide = new THREE.Mesh(
        new THREE.RingGeometry(radius * 0.44, radius * 0.50, 28),
        borderMat
      );
      innerGuide.position.z = 0.018;
      innerGuide.renderOrder = 3;
      group.add(innerGuide);
    }
  } else if (type === 'line') {
    const baseGeo = new THREE.PlaneGeometry(width, radius);
    baseGeo.translate(0, radius * 0.5, 0);
    const baseMesh = new THREE.Mesh(baseGeo, baseMat);
    baseMesh.renderOrder = 1;
    group.add(baseMesh);

    const fillGeo = new THREE.PlaneGeometry(width, radius);
    fillGeo.translate(0, radius * 0.5, 0);
    fillMesh = new THREE.Mesh(fillGeo, fillMat);
    fillMesh.position.z = 0.008;
    fillMesh.scale.set(1, 0.02, 1);
    fillMesh.renderOrder = 2;
    group.add(fillMesh);

    // Fixed rectangular outer border (left, right, back, front)
    const sideW = Math.min(0.16, borderW);
    [-width * 0.5 + sideW * 0.5, width * 0.5 - sideW * 0.5].forEach((sx) => {
      const sideBar = new THREE.Mesh(new THREE.PlaneGeometry(sideW, radius), borderMat);
      sideBar.position.set(sx, radius * 0.5, 0.016);
      sideBar.renderOrder = 3;
      group.add(sideBar);
    });
    [sideW * 0.5, radius - sideW * 0.5].forEach((sy) => {
      const capBar = new THREE.Mesh(new THREE.PlaneGeometry(width, sideW), borderMat);
      capBar.position.set(0, sy, 0.016);
      capBar.renderOrder = 3;
      group.add(capBar);
    });

    // Moving front bar showing exact charge fill progress along the lane
    leadMesh = new THREE.Mesh(new THREE.PlaneGeometry(width, sideW * 1.25), leadMat);
    leadMesh.position.set(0, sideW * 0.65, 0.022);
    leadMesh.renderOrder = 4;
    group.add(leadMesh);
  } else {
    // Front Cone (-45° ~ +45° around local +X)
    const segs = 28;
    const baseMesh = new THREE.Mesh(new THREE.CircleGeometry(radius, segs, -Math.PI / 4, Math.PI / 2), baseMat);
    baseMesh.renderOrder = 1;
    group.add(baseMesh);

    fillMesh = new THREE.Mesh(new THREE.CircleGeometry(radius, segs, -Math.PI / 4, Math.PI / 2), fillMat);
    fillMesh.position.z = 0.008;
    fillMesh.scale.set(0.02, 0.02, 1);
    fillMesh.renderOrder = 2;
    group.add(fillMesh);

    // Fixed outer arc + left/right straight edges
    const outerArc = new THREE.Mesh(
      new THREE.RingGeometry(Math.max(0.08, radius - borderW), radius, segs, 1, -Math.PI / 4, Math.PI / 2),
      borderMat
    );
    outerArc.position.z = 0.016;
    outerArc.renderOrder = 3;
    group.add(outerArc);

    const edgeW = Math.min(0.14, borderW * 0.9);
    [-Math.PI / 4, Math.PI / 4].forEach((aEdge) => {
      const sideGeo = new THREE.PlaneGeometry(radius, edgeW);
      sideGeo.translate(radius * 0.5, 0, 0);
      const sideMesh = new THREE.Mesh(sideGeo, borderMat);
      sideMesh.rotation.z = aEdge;
      sideMesh.position.z = 0.016;
      sideMesh.renderOrder = 3;
      group.add(sideMesh);
    });

    leadMesh = new THREE.Mesh(
      new THREE.RingGeometry(Math.max(0.04, radius - borderW * 0.78), radius, segs, 1, -Math.PI / 4, Math.PI / 2),
      leadMat
    );
    leadMesh.position.z = 0.022;
    leadMesh.scale.set(0.02, 0.02, 1);
    leadMesh.renderOrder = 4;
    group.add(leadMesh);
  }

  group.rotation.x = -Math.PI / 2;
  // Euler 'XYZ' with Rx(-PI/2): local +X -> (cos(rz),0,-sin(rz)), local +Y -> (-sin(rz),0,-cos(rz))
  // Match boss forward (sin(angle), 0, cos(angle)):
  if (type === 'cone') group.rotation.z = angle - Math.PI / 2;
  else if (type === 'line') group.rotation.z = angle + Math.PI;
  group.position.set(x, 0.055, z);
  scene.add(group);

  state.telegraphs.push({
    type, x, z, radius, width, angle,
    timer: safeDur, maxDuration: safeDur,
    mesh: group, fillMesh, leadMesh, fillMat, borderMat, leadMat,
    onResolve
  });
}

const _sharedProjGeo = new THREE.SphereGeometry(0.22, 6, 6);
function spawnProjectile(sx, sz, tx, tz, color, onHit) {
  const mat = new THREE.MeshBasicMaterial({ color });
  const mesh = new THREE.Mesh(_sharedProjGeo, mat);
  mesh.position.set(sx, 1.1, sz);
  scene.add(mesh);
  state.projectiles.push({ x: sx, z: sz, tx, tz, speed: 24, mesh, mat, onHit });
}

function spawnDirectionalProjectile(sx, sz, dirX, dirZ, maxDist, color, hitRadius, onHitTarget) {
  const mat = new THREE.MeshBasicMaterial({ color });
  const mesh = new THREE.Mesh(_sharedProjGeo, mat);
  mesh.position.set(sx, 1.1, sz);
  scene.add(mesh);
  state.projectiles.push({
    directional: true,
    x: sx,
    z: sz,
    dx: dirX,
    dz: dirZ,
    traveled: 0,
    maxDist: Math.max(2.5, maxDist),
    hitRadius: hitRadius || 1.1,
    speed: 23,
    mesh,
    mat,
    onHitTarget
  });
}

// === v21.59 BOSS DODGEABLE / GUARDABLE RANGED MAGIC ORB ===
const _bossOrbCoreGeo = new THREE.SphereGeometry(0.32, 10, 8);
const _bossOrbHaloGeo = new THREE.SphereGeometry(0.50, 10, 8);
const _arrowShaftGeo = new THREE.CylinderGeometry(0.045, 0.045, 1.05, 6);
_arrowShaftGeo.rotateX(Math.PI / 2);
const _arrowHeadGeo = new THREE.ConeGeometry(0.11, 0.28, 5);
_arrowHeadGeo.rotateX(Math.PI / 2);
const _boulderGeo = new THREE.DodecahedronGeometry(0.46, 0);
const _boulderHaloGeo = new THREE.IcosahedronGeometry(0.62, 0);
const _thornSeedGeo = new THREE.OctahedronGeometry(0.38, 0);
const _thornHaloGeo = new THREE.RingGeometry(0.44, 0.58, 12);
const _boneShardGeo = new THREE.CylinderGeometry(0.14, 0.22, 0.92, 6);
function spawnBossProjectile(sx, sz, dirX, dirZ, opts = {}) {
  const {
    color = 0xc084fc,
    haloColor = 0x4ade80,
    shape = 'orb',
    speed = 11.8,
    maxDist = 20,
    hitRadius = 0.95,
    dmg = 80,
    sourceBoss = null
  } = opts;
  const grp = new THREE.Group();
  let coreMat, haloMat;
  if (shape === 'arrow') {
    coreMat = new THREE.MeshBasicMaterial({ color: color || 0xfde68a });
    haloMat = new THREE.MeshBasicMaterial({ color: haloColor || 0xf97316, transparent: true, opacity: 0.90 });
    const shaft = new THREE.Mesh(_arrowShaftGeo, coreMat);
    const tip = new THREE.Mesh(_arrowHeadGeo, haloMat);
    tip.position.z = 0.56;
    grp.add(shaft, tip);
    grp.rotation.y = Math.atan2(dirX, dirZ);
  } else if (shape === 'boulder') {
    coreMat = new THREE.MeshStandardMaterial({ color: color || 0x525c68, roughness: 0.92, metalness: 0.10 });
    haloMat = new THREE.MeshBasicMaterial({ color: haloColor || 0x2dd4bf, transparent: true, opacity: 0.34, wireframe: true });
    const rock = new THREE.Mesh(_boulderGeo, coreMat);
    const aura = new THREE.Mesh(_boulderHaloGeo, haloMat);
    grp.add(rock, aura);
  } else if (shape === 'thorn_seed') {
    coreMat = new THREE.MeshBasicMaterial({ color: color || 0x4ade80 });
    haloMat = new THREE.MeshBasicMaterial({ color: haloColor || 0xfde047, transparent: true, opacity: 0.85, side: THREE.DoubleSide });
    const core = new THREE.Mesh(_thornSeedGeo, coreMat);
    const ring = new THREE.Mesh(_thornHaloGeo, haloMat);
    ring.rotation.x = Math.PI / 2;
    grp.add(core, ring);
  } else if (shape === 'bone_shard') {
    coreMat = new THREE.MeshStandardMaterial({ color: color || 0xe7e5e4, roughness: 0.65, metalness: 0.10 });
    haloMat = new THREE.MeshBasicMaterial({ color: haloColor || 0xf97316, transparent: true, opacity: 0.55, wireframe: true });
    const shard = new THREE.Mesh(_boneShardGeo, coreMat);
    shard.rotation.z = Math.PI / 2;
    const aura = new THREE.Mesh(_thornSeedGeo, haloMat);
    grp.add(shard, aura);
  } else if (shape === 'cannonball') {
    coreMat = new THREE.MeshStandardMaterial({ color: color || 0x1e293b, roughness: 0.42, metalness: 0.80 });
    haloMat = new THREE.MeshBasicMaterial({ color: haloColor || 0x22d3ee, transparent: true, opacity: 0.46, wireframe: true });
    const ball = new THREE.Mesh(_boulderGeo, coreMat);
    ball.scale.setScalar(0.76);
    const aura = new THREE.Mesh(_boulderHaloGeo, haloMat);
    aura.scale.setScalar(0.82);
    grp.add(ball, aura);
  } else if (shape === 'ink_orb') {
    coreMat = new THREE.MeshBasicMaterial({ color: color || 0x312e81 });
    haloMat = new THREE.MeshBasicMaterial({ color: haloColor || 0x22d3ee, transparent: true, opacity: 0.52 });
    const core = new THREE.Mesh(_bossOrbCoreGeo, coreMat);
    const halo = new THREE.Mesh(_bossOrbHaloGeo, haloMat);
    grp.add(core, halo);
  } else if (shape === 'bone_spear') {
    coreMat = new THREE.MeshStandardMaterial({ color: color || 0xf5f5f4, roughness: 0.52, metalness: 0.16 });
    haloMat = new THREE.MeshBasicMaterial({ color: haloColor || 0xa855f7, transparent: true, opacity: 0.78 });
    const shaft = new THREE.Mesh(_arrowShaftGeo, coreMat);
    shaft.scale.set(1.75, 1.75, 1.45);
    const tip = new THREE.Mesh(_arrowHeadGeo, haloMat);
    tip.scale.set(1.65, 1.65, 1.45);
    tip.position.z = 0.76;
    grp.add(shaft, tip);
    grp.rotation.y = Math.atan2(dirX, dirZ);
  } else {
    coreMat = new THREE.MeshBasicMaterial({ color });
    haloMat = new THREE.MeshBasicMaterial({ color: haloColor, transparent: true, opacity: 0.42 });
    const core = new THREE.Mesh(_bossOrbCoreGeo, coreMat);
    const halo = new THREE.Mesh(_bossOrbHaloGeo, haloMat);
    grp.add(core, halo);
  }
  grp.position.set(sx, 1.25, sz);
  scene.add(grp);
  state.projectiles.push({
    enemyProjectile: true,
    shape,
    x: sx,
    z: sz,
    dx: dirX,
    dz: dirZ,
    traveled: 0,
    maxDist: Math.max(4, maxDist),
    hitRadius,
    speed,
    dmg,
    color,
    sourceBoss,
    mesh: grp,
    mat: coreMat,
    haloMat
  });
}

function getMeleeAimMinDot(weaponTypeId, isSkill) {
  if (isSkill) {
    if (weaponTypeId === 'rapier') return 0.60;
    if (weaponTypeId === 'greatsword') return 0.28;
    return 0.42;
  }
  if (weaponTypeId === 'rapier') return 0.72; // Long narrow linear thrust (~88°)
  if (weaponTypeId === 'dagger') return 0.62; // Short tight stab (~103°)
  if (weaponTypeId === 'greatsword') return 0.32; // Broad sweeping two-handed cleave (~142°)
  return 0.50; // Standard frontal slash (~120°) for sword/shield, 1h sword, dual blades
}

function isTargetInAimCone(tx, tz, aimX, aimZ, maxRange, minDot, targetRadius = 0.38) {
  const dx = tx - state.player.x;
  const dz = tz - state.player.z;
  const dist = Math.hypot(dx, dz);
  if (dist > maxRange + targetRadius) return false;
  if (dist < 0.001) return true;
  const forwardProj = dx * aimX + dz * aimZ;
  if (forwardProj < -0.05) return false;
  if (dist <= 0.52 && forwardProj >= 0) return true;
  const dot = forwardProj / dist;
  return dot >= minDot;
}

function grantPartyHeal(ratio) {
  const healAmt = Math.round(state.player.maxHp * ratio);
  state.player.hp = Math.min(state.player.maxHp, state.player.hp + healAmt);
  spawnFloatingText(`+${healAmt}`, state.player.x, state.player.z, '#4ade80');
  state.allies.forEach((a) => { if (!a.downed) a.hp = Math.min(a.maxHp, a.hp + Math.round(a.maxHp * ratio)); });
}

function grantPartyShield(ratio, duration = 0) {
  const shAmt = Math.round(state.player.maxHp * ratio);
  state.player.shield = Math.min(Math.round(state.player.maxHp * 0.65), Math.round((state.player.shield || 0) + shAmt));
  if (duration > 0) {
    state.player.shieldTimer = Math.max(state.player.shieldTimer || 0, duration);
  }
  spawnFloatingText(duration > 0 ? `SHIELD +${shAmt} (${duration}s)` : `SHIELD +${shAmt}`, state.player.x, state.player.z, '#38bdf8');
  state.allies.forEach((a) => {
    if (a.downed) return;
    const allySh = Math.round(a.maxHp * ratio);
    a.shield = Math.min(Math.round(a.maxHp * 0.65), Math.round((a.shield || 0) + allySh));
    if (duration > 0) {
      a.shieldTimer = Math.max(a.shieldTimer || 0, duration);
    }
    combatVfx.spawnHitSparks({ x: a.x, y: 1.15, z: a.z, color: 0x38bdf8, count: 5 });
  });
  Object.values(state.remotePeers).forEach((p) => {
    if (!p || p.downed || p.mode !== 'combat') return;
    const pMax = Math.max(1, p.maxHp || 1000);
    const pSh = Math.round(pMax * ratio);
    p.shield = Math.min(Math.round(pMax * 0.65), Math.round((p.shield || 0) + pSh));
    if (duration > 0) {
      p.shieldTimer = Math.max(p.shieldTimer || 0, duration);
    }
  });
}

function mergeConsumableSummary(list) {
  const map = {};
  list.forEach((c) => { map[c.itemId] = (map[c.itemId] || 0) + c.qty; });
  return Object.entries(map).map(([itemId, qty]) => {
    const d = CONSUMABLE_ITEMS[itemId];
    return `${d.icon} ${d.name} x${qty}`;
  });
}

function buildClearLootIconsHtml({ gearList = [], materials = [], consumables = [] }) {
  const tiles = [];

  // 1) Equipment drops (weapons, armor, accessories) -> 2D PNG icon + rarity border + Lv badge
  (gearList || []).forEach((item) => {
    if (!item) return;
    const rar = RARITIES[item.rarityId] || RARITIES.common;
    const slotMeta = EQUIP_SLOTS.find((s) => s.id === item.slot) || { icon: '🎒' };
    const imgPath = getItemIconPath(item);
    const inner = imgPath
      ? `<img class="result-loot-img" src="${imgPath}" alt="" />`
      : `<span class="result-loot-emoji">${slotMeta.icon}</span>`;
    let elemBadge = '';
    // v21.19: No element badge on loot tiles
    const tip = `[${rar.name} Lv.${item.itemLevel || 1}] ${item.name}`;
    tiles.push(
      `<button type="button" class="result-loot-slot rarity-${item.rarityId || 'common'}" data-loottip="${tip.replaceAll('"', '&quot;')}">${elemBadge}${inner}<span class="result-loot-badge">Lv.${item.itemLevel || 1}</span></button>`
    );
  });

  // 2) Dedicated floor crafting materials -> icon + xN qty badge
  const matMap = {};
  (materials || []).forEach((m) => {
    if (m && m.matId) matMap[m.matId] = (matMap[m.matId] || 0) + (m.qty || 1);
  });
  Object.entries(matMap).forEach(([matId, qty]) => {
    const md = CRAFT_MATERIALS[matId];
    const icon = md?.icon || '⚒️';
    const name = md?.name || matId;
    const tip = `${icon} ${name} x${qty}`;
    tiles.push(
      `<button type="button" class="result-loot-slot rarity-rare" data-loottip="${tip.replaceAll('"', '&quot;')}"><span class="result-loot-emoji">${icon}</span><span class="result-loot-badge qty">x${qty}</span></button>`
    );
  });

  // 3) Consumables (HP potions use 2D WebP bottle icon, others use emoji) + xN qty badge
  const consMap = {};
  (consumables || []).forEach((c) => {
    if (c && c.itemId) consMap[c.itemId] = (consMap[c.itemId] || 0) + (c.qty || 1);
  });
  Object.entries(consMap).forEach(([itemId, qty]) => {
    const d = CONSUMABLE_ITEMS[itemId];
    if (!d) return;
    const potImg = getHpPotionIconPath(itemId);
    const inner = potImg
      ? `<img class="result-loot-img" src="${potImg}" alt="" />`
      : `<span class="result-loot-emoji">${d.icon || '🧪'}</span>`;
    const tip = `${d.name} x${qty}`;
    tiles.push(
      `<button type="button" class="result-loot-slot rarity-${d.rarityId || 'common'}" data-loottip="${tip.replaceAll('"', '&quot;')}">${inner}<span class="result-loot-badge qty">x${qty}</span></button>`
    );
  });

  if (tiles.length === 0) {
    return '<div style="text-align:center;color:#94a3b8;font-size:11.5px;padding:8px 0">획득한 아이템 없음</div>';
  }
  return `<div class="result-loot-grid">${tiles.join('')}</div>`;
}

function mergeMaterialSummary(list) {
  const map = {};
  list.forEach((m) => { map[m.matId] = (map[m.matId] || 0) + m.qty; });
  return Object.entries(map).map(([matId, qty]) => {
    const d = CRAFT_MATERIALS[matId];
    return d ? `${d.icon} ${d.name} x${qty}` : `${matId} x${qty}`;
  });
}

function grantPersonalMobKillReward(mob) {
  const dg = state.currentDungeon;
  if (!dg || !mob) return;
  save.mobKills = (save.mobKills || 0) + 1;
  recordGuildActivity(save, 'mob', 1);

  const luckMult = (save.boosters?.luckBattles || 0) > 0 ? 1.5 : 1.0;

  if (mob.isMidBoss) {
    if (Math.random() < Math.min(0.95, MIDBOSS_DROP_CHANCE * luckMult)) {
      const d1 = generateLootItem({ floorNum: dg.floor, jobId: save.jobId, customRates: MIDBOSS_DROP_RATES });
      state.dungeonLoot.push(d1);
      const dest1 = addGearToBagOrStorage(save, d1);
      showToast(dest1 === 'storage'
        ? `📦 가방 가득 참(70/70) → 창고 보관: [${RARITIES[d1.rarityId].name} Lv.${d1.itemLevel}] ${d1.name}`
        : `🎁 중간보스 드랍: [${RARITIES[d1.rarityId].name} Lv.${d1.itemLevel}] ${d1.name}!`);
    } else {
      showToast('💨 중간보스 처치! (장비 미드랍)');
    }

    const mDrop = rollSafeMaterialDrop(dg.floor, 'midboss');
    if (mDrop) {
      addMaterial(save, mDrop.matId, mDrop.qty);
      state.dungeonMaterials.push(mDrop);
      const md = CRAFT_MATERIALS[mDrop.matId];
      if (md) {
        spawnFloatingText(`${md.icon} +${mDrop.qty}`, mob.x, mob.z, '#fde047');
        showToast(`⚒️ 전용 재료 획득: ${md.icon} ${md.name} x${mDrop.qty}`);
      }
    }

    const cDrops = (rollSafeConsumableDrop(dg.floor, 'midboss') || [])
      .filter((c) => c?.itemId && !isRemovedConsumableId(c.itemId) && !isGiftBoxConsumableId(c.itemId));
    cDrops.forEach((c) => { addConsumable(save, c.itemId, c.qty); state.dungeonConsumables.push(c); });
    state.dungeonExp += Math.round(dg.mobExp * 3.5);
    state.dungeonCol += Math.round(dg.mobCol * 3);
  } else {
    state.dungeonExp += dg.mobExp;
    state.dungeonCol += dg.mobCol;
    if (Math.random() < Math.min(0.5, MOB_DROP_CHANCE * luckMult)) {
      const drop = generateLootItem({ floorNum: dg.floor, jobId: save.jobId, customRates: MOB_DROP_RATES });
      state.dungeonLoot.push(drop);
      const destMob = addGearToBagOrStorage(save, drop);
      const r = RARITIES[drop.rarityId];
      spawnFloatingText(destMob === 'storage' ? `+${r.name} (창고)` : `+${r.name} 드랍!`, mob.x, mob.z, '#38bdf8');
      showToast(destMob === 'storage'
        ? `📦 가방 가득 참(70/70) → 창고 보관: [${r.name} Lv.${drop.itemLevel}] ${drop.name}`
        : `✨ 잡몹 드랍: [${r.name} Lv.${drop.itemLevel}] ${drop.name}!`);
    }
    const cDropRaw = rollSafeConsumableDrop(dg.floor, 'mob');
    if (cDropRaw && cDropRaw.itemId && !isRemovedConsumableId(cDropRaw.itemId) && !isGiftBoxConsumableId(cDropRaw.itemId)) {
      addConsumable(save, cDropRaw.itemId, cDropRaw.qty);
      state.dungeonConsumables.push(cDropRaw);
    }
  }
}

function damageMob(mob, dmg, isCrit = false, staggerGain = 0, dmgType = 'phys', elemInfo = null, fromRemote = false) {
  if (!mob || mob.hp <= 0) return;
  let finalDmg = dmg;
  if (elemInfo && elemInfo.mult !== 1.0) finalDmg = Math.max(1, Math.round(finalDmg * elemInfo.mult));
  if (mob.isMidBoss && mob.staggeredTimer > 0) finalDmg = Math.round(finalDmg * 1.45);

  if (mob.mesh?.userData?.animCtrl) mob.mesh.userData.animCtrl.triggerHit();
  combatVfx.spawnHitSparks({
    x: mob.x,
    y: mob.isMidBoss ? 1.4 : 0.95,
    z: mob.z,
    color: fromRemote ? 0x38bdf8 : (isCrit ? 0xfbbf24 : (dmgType === 'mag' ? 0xc084fc : 0xfef08a)),
    count: isCrit ? 10 : 6
  });

  if (fromRemote) {
    spawnFloatingText(`👥 ${finalDmg}`, mob.x + (Math.random() - 0.5) * 0.7, mob.z, '#38bdf8');
  } else {
    let prefix = isCrit ? 'CRIT ' : '';
    let color = isCrit ? '#fbbf24' : dmgType === 'mag' ? '#c084fc' : '#ffffff';
    if (elemInfo) {
      if (elemInfo.relation === 'advantage') { prefix = '▲약점 ' + prefix; color = elemInfo.atkColor || '#4ade80'; }
      else if (elemInfo.relation === 'assist') { prefix = '🐾약점 ' + prefix; color = '#5eead4'; }
      else if (elemInfo.relation === 'disadvantage') { prefix = '▼저항 '; color = '#94a3b8'; }
      else if (elemInfo.resonance) { prefix = '✨공명 ' + prefix; }
    }
    spawnFloatingText(`${prefix}${finalDmg}${isCrit ? '!' : ''}`, mob.x + (Math.random() - 0.5) * 0.6, mob.z, color);
  }

  if (!fromRemote && isOnlineClient(save)) {
    mob.hp = Math.max(1, mob.hp - finalDmg);
    sendOnlineHitEvent({
      target: 'mob',
      mobId: mob.id,
      dmg: finalDmg,
      crit: isCrit,
      stagger: staggerGain,
      dmgType
    });
    return;
  }

  mob.hp = Math.max(0, mob.hp - finalDmg);

  if (mob.isMidBoss && mob.staggeredTimer <= 0 && staggerGain > 0) {
    const extraPeers = Object.values(state.remotePeers).filter((p) => p && !p.downed && p.mode === 'combat').length;
    const midMaxStagger = 220 + extraPeers * 55;
    mob.stagger = Math.min(100, mob.stagger + (staggerGain / midMaxStagger) * 100);
    if (mob.stagger >= 100) {
      mob.stagger = 0; mob.staggeredTimer = 3.5;
      showToast('💥 중간보스 무력화(STAGGER BREAK)!');
    }
  }

  if (mob.hp <= 0) {
    removeMobHpBar(mob);
    combatVfx.addDyingMesh(mob.mesh, { isMidBoss: Boolean(mob.isMidBoss), x: mob.x, z: mob.z });
    if (mob.isMidBoss) state.shakeTimer = 0.25;
    const idx = state.mobs.indexOf(mob);
    if (idx !== -1) state.mobs.splice(idx, 1);

    if (mob.isBossSummon || state.combatType !== 'dungeon') {
      showToast(`💥 소환된 [${mob.name}] 격파!`);
      return;
    }

    grantPersonalMobKillReward(mob);

    const dg = state.currentDungeon;
    if (!dg) return;
    if (state.mobs.length === 0) {
      if (state.dungeonWave < dg.waves.length) {
        state.dungeonWaveDelay = 1.65;
        showToast(`✅ WAVE ${state.dungeonWave} 클리어! 다음 웨이브 접근 중...`);
      } else if (!state.victoryPending) {
        clearAllTelegraphs();
        setMechanicBanner('');
        if (isOnlineHost(save)) broadcastOnlineOutcome('dungeon_victory');
        state.victoryPending = 'dungeon';
        state.victoryDelay = 1.80;
      }
    }
  }
}

function handleDungeonVictory() {
  const dg = state.currentDungeon;
  if (!dg) return;
  const statsBefore = getPlayerStats();
  const jobSkillIds = getAllVisibleSkillIds(save);
  const unlockedBefore = new Set(
    jobSkillIds.filter((sid) => checkWeaponSkillUnlock(SKILLS[sid], save, statsBefore.totalStats).unlocked)
  );

  const expBoostActive = (save.boosters?.expBattles || 0) > 0;
  const luckBoostActive = (save.boosters?.luckBattles || 0) > 0;
  const baseExp = state.dungeonExp + dg.clearExp;
  const totalExp = expBoostActive ? Math.round(baseExp * 1.3) : baseExp;
  const totalCol = state.dungeonCol + dg.clearCol;
  const totalStone = dg.clearStone;
  const lootSnapshot = [...state.dungeonLoot];
  const consSummary = mergeConsumableSummary(state.dungeonConsumables);
  const matSummary = mergeMaterialSummary(state.dungeonMaterials);

  clearCombatEntities();
  state.mode = 'town';

  const totalRuby = 2 + dg.floor;
  save.col += totalCol;
  save.stone += totalStone;
  save.ruby = (save.ruby || 0) + totalRuby;
  if (!Array.isArray(save.clearedDungeons)) save.clearedDungeons = [];
  const firstClear = !save.clearedDungeons.includes(dg.id);
  if (firstClear) save.clearedDungeons.push(dg.id);
  recordGuildActivity(save, 'dungeon', 1);

  if (expBoostActive) save.boosters.expBattles = Math.max(0, save.boosters.expBattles - 1);
  if (luckBoostActive) save.boosters.luckBattles = Math.max(0, save.boosters.luckBattles - 1);

  const lvRes = grantExp(totalExp);
  const statsAfter = getPlayerStats();
  const newlyUnlocked = jobSkillIds.filter(
    (sid) => !unlockedBefore.has(sid) && checkWeaponSkillUnlock(SKILLS[sid], save, statsAfter.totalStats).unlocked
  );
  persistSave();

  const dngMatsSnapshot = [...state.dungeonMaterials];
  const dngConsSnapshot = [...state.dungeonConsumables];
  const bossUnlockHtml = firstClear
    ? `<div style="margin-top:8px;color:#fb7185;font-size:11.5px;font-weight:900">🔓 [${dg.floor}층 보스 레이드] 출격 개방!</div>`
    : '';
  const lvUpHtml = lvRes.gainedLevels > 0
    ? `<div class="result-lvup-banner">🎉 LEVEL UP! Lv.${lvRes.startLv} → Lv.${lvRes.endLv} (특성 +${lvRes.gainedPts}pt · 스킬 +${lvRes.gainedSp} SP)</div>`
    : '';
  const unlockHtml = newlyUnlocked.length > 0
    ? `<div style="margin-top:6px;color:#c084fc;font-size:11.5px;font-weight:900">⚡ 신규 스킬 해금: ${newlyUnlocked.map((sid) => SKILLS[sid].name).join(', ')}!</div>`
    : '';

  document.getElementById('result-title').textContent = `DUNGEON ${dg.id} CLEAR!`;
  document.getElementById('result-desc').textContent = `${dg.name} 정복 완료!`;
  document.getElementById('result-rewards').innerHTML = `
    ${lvUpHtml}
    <div class="result-currency-row">
      <span class="result-curr-chip">💰 콜 <strong>+${totalCol.toLocaleString()}</strong></span>
      <span class="result-curr-chip">💎 강화석 <strong>+${totalStone}</strong></span>
      <span class="result-curr-chip">♦️ 루비 <strong>+${totalRuby}</strong></span>
      <span class="result-curr-chip">✨ EXP <strong>+${totalExp}</strong></span>
    </div>
    ${bossUnlockHtml}
    ${unlockHtml}
  `;

  document.getElementById('result-loot-list').innerHTML = buildClearLootIconsHtml({
    gearList: lootSnapshot,
    materials: dngMatsSnapshot,
    consumables: dngConsSnapshot
  });

  document.getElementById('modal-result').classList.remove('hidden');
  updateHud();
}

function engageCombatOnPlayerAction() {
  if (state.mode !== 'combat' || state.combatType === 'duel') return;
  if (!state.combatEngaged) {
    state.combatEngaged = true;
    state.enemyWakeTimer = 1.0;
  }
}

function performAttack(skillObj = null) {
  if (state.mode !== 'combat' || state.player.downed) return;
  if (state.combatType === 'duel' && state.duel?.phase !== 'fight') return;
  engageCombatOnPlayerAction();
  const stats = getPlayerStats();
  const wt = stats.wepType;
  const range = (skillObj?.id === 'sonic_leap' || skillObj?.id === 'flashing_penetrator' || skillObj?.id === 'phantom_rush')
    ? 4.5
    : (skillObj?.id === 'luminous_sting' ? 4.85 : (skillObj?.id === 'star_splash' ? 4.65 : (skillObj?.id === 'nova_ascension' ? 4.45 : (skillObj?.id === 'quadruple_pain' ? 4.25 : (skillObj?.id === 'vorpal_strike' ? 3.95 : (skillObj?.id === 'sunlight_slant' ? 3.45 : (skillObj?.range || wt.range)))))));
  const staggerGain = skillObj ? skillObj.stagger : 10;
  const scale = skillObj ? skillObj.scale : wt.scale;
  const dmgType = skillObj ? skillObj.dmgType : wt.dmgType;

  // Manual directional aim: orient to joystick/WASD if held, otherwise keep exact facing direction, then plant feet & swing in place
  const moveIn = getCurrentMoveInputVec();
  const isMovingNow = moveIn.len > 0.12;
  if (isMovingNow) {
    state.player.rotY = Math.atan2(moveIn.mx / moveIn.len, moveIn.mz / moveIn.len);
  }
  if (state.player.mesh) {
    state.player.mesh.rotation.y = state.player.rotY;
  }
  const aimX = Math.sin(state.player.rotY);
  const aimZ = Math.cos(state.player.rotY);
  state.player.faceLockTimer = 0;

  // Stop in place during the swing so facing & animation align 100%
  state.player.swingTimer = skillObj ? 0.46 : Math.max(0.24, Math.min(0.46, stats.effectiveAtkCd * 0.58));
  if (skillObj) {
    state.player.skillLockTimer = Math.max(state.player.skillLockTimer || 0, state.player.swingTimer);
  }
  const pCtrl = state.player.mesh?.userData?.animCtrl;
  const isSk2 = Boolean(skillObj && stats.sk2 && skillObj.id === stats.sk2.id);
  if (pCtrl) {
    pCtrl.setLocomotion('idle', 1.0);
    if (skillObj) pCtrl.triggerSkill(isSk2 ? 2 : 1, skillObj.id);
    else pCtrl.triggerAttack(null, stats.effectiveAtkCd);
  }
  if (state.combatType === 'duel') {
    recordMyDuelAction(skillObj ? (isSk2 ? 'skill2' : 'skill1') : 'attack', pCtrl ? pCtrl.comboIndex : 0);
    notifyDuelAiPlayerAttack(Boolean(skillObj));
  } else {
    broadcastOnlineAction(skillObj ? (isSk2 ? 'skill2' : 'skill1') : 'attack', pCtrl ? pCtrl.comboIndex : 0);
  }

  if (skillObj?.healParty) { grantPartyHeal(skillObj.healParty); }
  if (skillObj?.shieldParty) { grantPartyShield(skillObj.shieldParty, skillObj.shieldDuration || 0); }

  const onBasicAttackMpGain = () => {
    if (MP_SYSTEM_ENABLED && !skillObj) state.player.mp = Math.min(state.player.maxMp, state.player.mp + 4);
  };

  // === v21.51 DUEL MODE FULL SAO SKILL VFX & SEQUENCED MULTI-HIT SUPPORT ===
  const applyDuelStrike = ({
    ratio = 1.0,
    shake = 0.10,
    hitRange = range,
    minDot = 0.12,
    centerX = null,
    centerZ = null,
    circleRadius = 0,
    critBonus = 0,
    knockbackDist = 0
  } = {}) => {
    if (state.combatType !== 'duel' || !state.duel || state.duel.phase !== 'fight' || state.duel.settled) return false;
    const opp = state.duel.opp;
    if (!opp || opp.hp <= 0) return false;
    const hitOk = circleRadius > 0
      ? Math.hypot(opp.x - (centerX !== null ? centerX : state.player.x), opp.z - (centerZ !== null ? centerZ : state.player.z)) <= circleRadius + 0.55
      : isTargetInAimCone(opp.x, opp.z, aimX, aimZ, Math.max(hitRange, 2.2), minDot, 0.52);
    if (!hitOk) return false;

    const isCritHit = Math.random() < Math.min(0.96, stats.crit + critBonus);
    const rawScaled = (stats.patk * (scale.phys || 0) + stats.matk * (scale.mag || 0)) * ratio;
    const minHit = ratio >= 0.8 ? 18 : 4;
    const pvpDmg = Math.max(minHit, Math.round(rawScaled * (isCritHit ? 1.55 : 1.0) * 0.42));

    if (state.duel.isAi) {
      if (opp.invulnTimer > 0) {
        spawnFloatingText('DODGED!', opp.x, opp.z, '#34d399');
        return false;
      }
      const aiDiffHit = getDuelAiDiffConfig();
      if ((opp.guardTimer || 0) > 0 && isPointInFrontOfEntity(opp, state.player.x, state.player.z, 0.45)) {
        if ((opp.parryWindowTimer || 0) > 0 && Math.random() < aiDiffHit.parryChance) {
          cancelDuelAiGuard(opp);
          opp.invulnTimer = 0.16;
          opp.atkCd = Math.min(opp.atkCd || 0.2, 0.18);
          state.player.parryStunTimer = 0.30;
          state.player.swingTimer = 0;
          state.player.skillLockTimer = 0;
          state.pendingSkillEvents = [];
          cancelPlayerGuard(0);
          state.hitstopTimer = 0.05;
          state.shakeTimer = 0.12;
          if (state.player.mesh?.userData?.animCtrl) state.player.mesh.userData.animCtrl.triggerHit();
          combatVfx.spawnHitSparks({ x: opp.x, y: 1.12, z: opp.z, color: 0xfde047, count: 14 });
          spawnFloatingText('⚡ AI PARRY!', opp.x, opp.z, '#fde047');
          spawnFloatingText('⚡ 경직!', state.player.x, state.player.z, '#f87171');
          return false;
        }
        const guardedAiDmg = Math.max(1, Math.round((pvpDmg - (opp.def || 0) * 0.32 * Math.min(1, ratio)) * 0.25));
        opp.hp = Math.max(0, opp.hp - guardedAiDmg);
        combatVfx.spawnHitSparks({ x: opp.x, y: 1.08, z: opp.z, color: 0x7dd3fc, count: 8 });
        spawnFloatingText(`🛡️ GUARD -${guardedAiDmg}`, opp.x, opp.z, '#7dd3fc');
        if (opp.hp <= 0) {
          finishDuelMatch('win', '💥 KO 승리! 상대방의 HP를 0으로 만들었습니다!');
        }
        return true;
      }
      const finalDmg = Math.max(minHit, Math.round(pvpDmg - (opp.def || 0) * 0.32 * Math.min(1, ratio)));
      opp.hp = Math.max(0, opp.hp - finalDmg);
      if (knockbackDist > 0) {
        const kdx = opp.x - state.player.x, kdz = opp.z - state.player.z;
        const kd = Math.hypot(kdx, kdz) || 1;
        opp.x += (kdx / kd) * knockbackDist;
        opp.z += (kdz / kd) * knockbackDist;
        clampArenaPos(opp);
        spawnFloatingText('💨 넉백!', opp.x, opp.z, '#7dd3fc');
      }
      if (opp.mesh?.userData?.animCtrl) opp.mesh.userData.animCtrl.triggerHit();
      combatVfx.spawnHitSparks({ x: opp.x, y: 1.05, z: opp.z, color: isCritHit ? 0xfbbf24 : 0x38bdf8, count: isCritHit ? 10 : 6 });
      spawnFloatingText(`${isCritHit ? '💥' : ''}${finalDmg}`, opp.x, opp.z, isCritHit ? '#fbbf24' : '#38bdf8');
      if (shake > 0) state.shakeTimer = Math.max(state.shakeTimer || 0, shake);
      if (opp.hp <= 0) {
        finishDuelMatch('win', '💥 KO 승리! 상대방의 HP를 0으로 만들었습니다!');
      }
    } else {
      queueMyDuelHitToOpponent({
        dmg: pvpDmg,
        crit: isCritHit,
        elem: stats.weaponElement || 'none',
        skillName: skillObj?.name || ''
      });
      syncDuelFramePacket(save, state.player, 0, 0, {}, true);
      combatVfx.spawnHitSparks({ x: opp.x, y: 1.05, z: opp.z, color: isCritHit ? 0xfbbf24 : 0x38bdf8, count: 6 });
      spawnFloatingText(`${isCritHit ? '💥' : ''}${pvpDmg}`, opp.x, opp.z, isCritHit ? '#fbbf24' : '#38bdf8');
    }
    return true;
  };

  // === v21.26 DISTINCT PER-SKILL IMPACT VFX & MOTION FOR ALL WEAPON SKILLS ===
  const px0 = state.player.x;
  const pz0 = state.player.z;
  const rotY = state.player.rotY;
  const rightX = Math.cos(rotY);
  const rightZ = -Math.sin(rotY);
  const sid = skillObj?.id || null;

  const startSkillLunge = (lungeDist, lungeDur = 0.19, invuln = 0.34) => {
    state.player.dashTimer = lungeDur;
    state.player.dashDuration = lungeDur;
    state.player.dashDist = lungeDist;
    state.player.dashDirX = aimX;
    state.player.dashDirZ = aimZ;
    state.player.dashSparkDone = false;
    state.player.invulnTimer = invuln;
  };

  // Reusable multi-hit AoE / Cone strike helper for v21.42 SAO sequenced skills
  const dealSkillAreaStrike = ({
    ratio = 1.0,
    shake = 0.12,
    hitRange = 3.8,
    minDot = 0.10,
    centerX = null,
    centerZ = null,
    circleRadius = 0,
    critBonus = 0
  } = {}) => {
    if (state.mode !== 'combat' || state.player.downed) return;
    const isCritHit = Math.random() < Math.min(0.96, stats.crit + critBonus);
    const rawHit = (stats.patk * (scale.phys || 0) + stats.matk * (scale.mag || 0)) * ratio;
    const strikeDmg = Math.max(1, Math.round(rawHit * (isCritHit ? 1.7 : 1.0)));
    const strikeStagger = Math.max(1, Math.round(staggerGain * ratio));
    state.shakeTimer = Math.max(state.shakeTimer || 0, shake);

    const checkHit = (tx, tz, extraRad) => {
      if (circleRadius > 0) {
        const cxUse = centerX !== null ? centerX : state.player.x;
        const czUse = centerZ !== null ? centerZ : state.player.z;
        return Math.hypot(tx - cxUse, tz - czUse) <= circleRadius + extraRad;
      }
      return isTargetInAimCone(tx, tz, aimX, aimZ, hitRange, minDot, extraRad);
    };

    if (state.combatType === 'dungeon') {
      const hitMobs = state.mobs.filter((m) => m && m.hp > 0 && checkHit(m.x, m.z, m.isMidBoss ? 0.84 : 0.56));
      hitMobs.forEach((m) =>
        damageMob(m, strikeDmg, isCritHit, strikeStagger, dmgType, calcElementalCombatResult(stats.weaponElement, stats.petElement, m.element || 'none', stats.elementPowers))
      );
    } else if (state.combatType === 'boss' && state.boss) {
      for (let ti = state.totems.length - 1; ti >= 0; ti--) {
        const t = state.totems[ti];
        if (checkHit(t.x, t.z, 0.65)) {
          t.hp -= strikeDmg;
          spawnFloatingText(`-${strikeDmg}`, t.x, t.z, '#e879f9');
          if (t.hp <= 0) { onTotemDestroyedAt(ti); }
        }
      }
      if (state.mobs.length > 0) {
        state.mobs.filter((m) => m && m.hp > 0 && checkHit(m.x, m.z, m.isMidBoss ? 0.84 : 0.56)).forEach((m) =>
          damageMob(m, strikeDmg, isCritHit, strikeStagger, dmgType, calcElementalCombatResult(stats.weaponElement, stats.petElement, m.element || 'none', stats.elementPowers))
        );
      }
      if (state.boss && state.boss.hp > 0 && !((state.boss.stealthTimer || 0) > 0 || state.boss.isStealthed) && checkHit(state.boss.x, state.boss.z, 1.38)) {
        const elemInfo = calcElementalCombatResult(stats.weaponElement, stats.petElement, state.boss.element || 'none', stats.elementPowers);
        let finalDmg = Math.max(1, Math.round(strikeDmg * elemInfo.mult));
        if (state.totems.some((t) => !t.isF8Flower && !t.isF9Keg && !t.isF10Phylactery)) finalDmg = Math.round(finalDmg * 0.25);
        if (state.boss.staggeredTimer > 0) finalDmg = Math.round(finalDmg * 1.45);
        applyBossDamage(finalDmg, isCritHit, false, strikeStagger, dmgType, elemInfo);
        channel.postMessage({ room: state.roomCode, sender: save.name, type: 'boss_dmg', amount: finalDmg });
      }
    } else if (state.combatType === 'duel') {
      applyDuelStrike({ ratio, shake, hitRange, minDot, centerX, centerZ, circleRadius, critBonus });
    }
  };

  if (sid === 'shield_bash') {
    // 검방패 1번 [실드 배시 (Shield Bash)] v21.44:
    // 왼손 방패 응축 -> 전방 강타 돌진 + 대형 푸른 방패 충격파 벽 + 가벼운 넉백 & 막대한 무력화(52)!
    state.player.swingTimer = 0.68;
    state.player.skillLockTimer = 0.72;
    state.pendingSkillEvents.push(
      {
        delay: 0.04,
        fn: () => {
          combatVfx.spawnHitSparks({ x: px0 + rightX * 0.42, y: 1.08, z: pz0 + rightZ * 0.42, color: 0x7dd3fc, count: 7 });
        }
      },
      {
        delay: 0.17,
        fn: () => {
          startSkillLunge(1.35, 0.16, 0.32);
          const sx = state.player.x, sz = state.player.z;
          combatVfx.spawnShieldBurst({ x: sx, z: sz, rotY, color: 0x38bdf8, coreColor: 0xffffff, radius: 2.15, travelDist: 2.55, duration: 0.42 });
          combatVfx.spawnSkillWave({ x: sx + aimX * 1.65, z: sz + aimZ * 1.65, color: 0x38bdf8, maxRadius: 3.3, duration: 0.36 });
          combatVfx.spawnHitSparks({ x: sx + aimX * 1.85, y: 1.05, z: sz + aimZ * 1.85, color: 0xe0f2fe, count: 14 });
          // Slight knockback on regular / boss-summoned mobs in front of shield ram
          if (state.combatType === 'dungeon' || (state.combatType === 'boss' && state.mobs.length > 0)) {
            state.mobs.forEach((m) => {
              if (!m || m.hp <= 0) return;
              if (isTargetInAimCone(m.x, m.z, aimX, aimZ, 3.3, 0.20, m.isMidBoss ? 0.75 : 0.48)) {
                const pushD = m.isMidBoss ? 1.15 : 1.75;
                m.kbDuration = 0.24; m.kbTimer = 0.24;
                m.kbVx = aimX * (pushD / 0.24); m.kbVz = aimZ * (pushD / 0.24);
                m.kbArcY = m.isMidBoss ? 0.25 : 0.55;
                m.swingTimer = 0;
              }
            });
          }
          dealSkillAreaStrike({ ratio: 1.0, shake: 0.20, hitRange: 3.5, minDot: 0.18 });
        }
      }
    );
    return;
  } else if (sid === 'howl') {
    // 검방패 2번 [하울 (Howl)] v21.36:
    // 방패를 높이 들고 기합을 내지르며 주변 몬스터와 보스의 헤이트를 대폭 높여 자신에게 어그로 고정!
    state.player.swingTimer = 0.86;
    state.player.skillLockTimer = 0.88;
    const tauntDur = Number(skillObj?.tauntDuration || 8.0);
    const tauntRad = Number(skillObj?.tauntRadius || 9.5);

    const applyHowlTauntAndPulse = () => {
      if (state.mode !== 'combat' || state.player.downed) return;
      const isCritHit = Math.random() < stats.crit;
      const rawHit = stats.patk * (scale.phys || 0) + stats.matk * (scale.mag || 0);
      const shoutDmg = Math.max(1, Math.round(rawHit * (isCritHit ? 1.7 : 1.0)));
      state.shakeTimer = Math.max(state.shakeTimer || 0, 0.20);
      spawnFloatingText('📣 하울! 어그로 집중', state.player.x, state.player.z, '#fb923c');

      if (state.combatType === 'dungeon') {
        let tauntedCount = 0;
        state.mobs.forEach((m) => {
          if (!m || m.hp <= 0) return;
          const d = Math.hypot(m.x - state.player.x, m.z - state.player.z);
          if (d <= tauntRad) {
            m.aggroTargetId = 'player';
            m.aggroTimer = Math.max(m.aggroTimer || 0, tauntDur);
            tauntedCount++;
            combatVfx.spawnHitSparks({ x: m.x, y: 1.25, z: m.z, color: 0xf97316, count: 7 });
            spawnFloatingText('💢 도발!', m.x, m.z, '#f97316');
            damageMob(
              m,
              shoutDmg,
              isCritHit,
              staggerGain,
              dmgType,
              calcElementalCombatResult(stats.weaponElement, stats.petElement, m.element || 'none', stats.elementPowers)
            );
          }
        });
        if (tauntedCount === 0) {
          // Even if mobs are slightly farther than 9.5m, pull the whole active wave onto tank!
          state.mobs.forEach((m) => {
            if (!m || m.hp <= 0) return;
            m.aggroTargetId = 'player';
            m.aggroTimer = Math.max(m.aggroTimer || 0, tauntDur);
            spawnFloatingText('💢 도발!', m.x, m.z, '#f97316');
          });
        }
      } else if (state.combatType === 'boss' && state.boss && state.boss.hp > 0) {
        const b = state.boss;
        state.mobs.forEach((m) => {
          if (!m || m.hp <= 0) return;
          m.aggroTargetId = 'player';
          m.aggroTimer = Math.max(m.aggroTimer || 0, tauntDur);
          if (Math.hypot(m.x - state.player.x, m.z - state.player.z) <= tauntRad) {
            damageMob(m, shoutDmg, isCritHit, staggerGain, dmgType, calcElementalCombatResult(stats.weaponElement, stats.petElement, m.element || 'none', stats.elementPowers));
          }
        });
        b.aggroTargetId = 'player';
        b.aggroTimer = Math.max(b.aggroTimer || 0, tauntDur);
        b.tauntLockTimer = Math.max(b.tauntLockTimer || 0, tauntDur);
        combatVfx.spawnHitSparks({ x: b.x, y: 1.65, z: b.z, color: 0xf97316, count: 12 });
        spawnFloatingText(`💢 도발! 어그로 (${tauntDur.toFixed(0)}s)`, b.x, b.z, '#fb923c');

        const dBoss = Math.hypot(b.x - state.player.x, b.z - state.player.z);
        if (dBoss <= tauntRad && !((b.stealthTimer || 0) > 0 || b.isStealthed)) {
          const elemInfo = calcElementalCombatResult(stats.weaponElement, stats.petElement, b.element || 'none', stats.elementPowers);
          let finalDmg = Math.max(1, Math.round(shoutDmg * elemInfo.mult));
          if (state.totems.some((t) => !t.isF8Flower && !t.isF9Keg && !t.isF10Phylactery)) finalDmg = Math.round(finalDmg * 0.25);
          if (b.staggeredTimer > 0) finalDmg = Math.round(finalDmg * 1.45);
          applyBossDamage(finalDmg, isCritHit, false, staggerGain, dmgType, elemInfo);
          channel.postMessage({ room: state.roomCode, sender: save.name, type: 'boss_dmg', amount: finalDmg });
        }
      } else if (state.combatType === 'duel') {
        applyDuelStrike({ ratio: 1.0, shake: 0.16, centerX: state.player.x, centerZ: state.player.z, circleRadius: tauntRad });
      }
    };

    state.pendingSkillEvents.push(
      // Beat 0 (0.05s): 왼손 방패 주변 기합 응축 스파크
      {
        delay: 0.05,
        fn: () => {
          combatVfx.spawnHitSparks({
            x: px0 + rightX * 0.45,
            y: 1.15,
            z: pz0 + rightZ * 0.45,
            color: 0xfb923c,
            count: 7
          });
        }
      },
      // Beat 1 (0.24s): 방패 치켜들며 기합 폭발! (3중 화염 음파 + 방패 파동 + 상승 투기 기둥 + 어그로 고정)
      {
        delay: 0.24,
        fn: () => {
          combatVfx.spawnShieldBurst({
            x: state.player.x, z: state.player.z, rotY,
            color: 0xf97316, coreColor: 0xfef08a,
            radius: 2.15, travelDist: 1.6, duration: 0.42
          });
          combatVfx.spawnSacredDome({
            x: state.player.x, z: state.player.z,
            radius: 3.3, color: 0xf97316, ringColor: 0xef4444,
            opacity: 0.36, duration: 0.62
          });
          combatVfx.spawnSaoSwordTrail({
            startX: state.player.x, startZ: state.player.z, startY: 0.12,
            endX: state.player.x, endZ: state.player.z, endY: 4.45,
            glowColor: 0xf97316, coreColor: 0xfef08a,
            width: 0.92, ringCount: 6, ringRadius: 1.38,
            duration: 0.72, drawDuration: 0.16, flashScale: 2.8
          });
          combatVfx.spawnSkillWave({ x: state.player.x, z: state.player.z, color: 0xf97316, maxRadius: 6.4, duration: 0.52 });
          combatVfx.spawnSkillWave({ x: state.player.x, z: state.player.z, color: 0xef4444, maxRadius: 4.6, duration: 0.40 });
          combatVfx.spawnSkillWave({ x: state.player.x, z: state.player.z, color: 0xfef08a, maxRadius: 2.9, duration: 0.28 });
          applyHowlTauntAndPulse();
        }
      },
      // Beat 2 (0.42s): 2차 공명 포효 파동 (넓은 어그로 범위 시각화)
      {
        delay: 0.42,
        fn: () => {
          combatVfx.spawnSkillWave({ x: state.player.x, z: state.player.z, color: 0xfb923c, maxRadius: 7.4, duration: 0.54 });
          combatVfx.spawnHitSparks({ x: state.player.x, y: 1.55, z: state.player.z, color: 0xfde047, count: 9 });
        }
      }
    );
    return;
  } else if (sid === 'sunlight_slant') {
    // 검방패 2번 [선라이트 슬랜트 (Sunlight Slant)] v21.35:
    // 노란 검광 응축(0.04s) -> 몸을 살짝 돌려 우상단 -> 좌하단 강타 사선 베기(0.23s) -> 황금 충격파 & 묵직한 일격 적중(0.31s)
    state.player.swingTimer = 0.76;
    state.player.skillLockTimer = 0.80;
    const cx = px0 + aimX * 2.30;
    const cz = pz0 + aimZ * 2.30;
    const minDotSl = 0.14;
    const hitRangeSl = Math.max(range, 3.45);

    // (-rightX, -rightZ) = Character RIGHT (우), (+rightX, +rightZ) = Character LEFT (좌)
    const slTopR = { x: cx + aimX * 0.78 - rightX * 2.10, z: cz + aimZ * 0.78 - rightZ * 2.10, y: 2.85 };
    const slBotL = { x: cx - aimX * 0.58 + rightX * 2.10, z: cz - aimZ * 0.58 + rightZ * 2.10, y: 0.22 };

    const dealSunlightSlantHit = () => {
      if (state.mode !== 'combat' || state.player.downed) return;
      const isCritHit = Math.random() < stats.crit;
      const rawHit = stats.patk * (scale.phys || 0) + stats.matk * (scale.mag || 0);
      const strikeDmg = Math.max(1, Math.round(rawHit * (isCritHit ? 1.7 : 1.0)));
      state.shakeTimer = Math.max(state.shakeTimer || 0, 0.22);

      if (state.combatType === 'dungeon') {
        const hitMobs = state.mobs.filter((m) => {
          if (!m || m.hp <= 0) return false;
          const mobRadius = m.isMidBoss ? 0.80 : 0.50;
          return isTargetInAimCone(m.x, m.z, aimX, aimZ, hitRangeSl, minDotSl, mobRadius);
        });
        hitMobs.forEach((m) =>
          damageMob(m, strikeDmg, isCritHit, staggerGain, dmgType, calcElementalCombatResult(stats.weaponElement, stats.petElement, m.element || 'none', stats.elementPowers))
        );
      } else if (state.combatType === 'boss' && state.boss) {
        for (let ti = state.totems.length - 1; ti >= 0; ti--) {
          const t = state.totems[ti];
          if (isTargetInAimCone(t.x, t.z, aimX, aimZ, hitRangeSl, minDotSl, 0.62)) {
            t.hp -= strikeDmg;
            spawnFloatingText(`-${strikeDmg}`, t.x, t.z, '#e879f9');
            if (t.hp <= 0) {
              onTotemDestroyedAt(ti);
            }
          }
        }
        if (state.mobs.length > 0) {
          state.mobs.filter((m) => m && m.hp > 0 && isTargetInAimCone(m.x, m.z, aimX, aimZ, hitRangeSl, minDotSl, 0.80)).forEach((m) =>
            damageMob(m, strikeDmg, isCritHit, staggerGain, dmgType, calcElementalCombatResult(stats.weaponElement, stats.petElement, m.element || 'none', stats.elementPowers))
          );
        }
        if (state.boss && state.boss.hp > 0 && !((state.boss.stealthTimer || 0) > 0 || state.boss.isStealthed) && isTargetInAimCone(state.boss.x, state.boss.z, aimX, aimZ, hitRangeSl, minDotSl, 1.24)) {
          const elemInfo = calcElementalCombatResult(stats.weaponElement, stats.petElement, state.boss.element || 'none', stats.elementPowers);
          let finalDmg = Math.max(1, Math.round(strikeDmg * elemInfo.mult));
          if (state.totems.some((t) => !t.isF8Flower && !t.isF9Keg && !t.isF10Phylactery)) finalDmg = Math.round(finalDmg * 0.25);
          if (state.boss.staggeredTimer > 0) finalDmg = Math.round(finalDmg * 1.45);
          applyBossDamage(finalDmg, isCritHit, false, staggerGain, dmgType, elemInfo);
          channel.postMessage({ room: state.roomCode, sender: save.name, type: 'boss_dmg', amount: finalDmg });
        }
      } else if (state.combatType === 'duel') {
        applyDuelStrike({ ratio: 1.0, shake: 0.18, hitRange: hitRangeSl, minDot: minDotSl });
      }
    };

    state.pendingSkillEvents.push(
      // Beat 0 (0.04s): 노란 검광 응축 스파크 (오른쪽 위 준비 자세)
      {
        delay: 0.04,
        fn: () => {
          combatVfx.spawnHitSparks({
            x: px0 - rightX * 0.65,
            y: 1.85,
            z: pz0 - rightZ * 0.65,
            color: 0xfef08a,
            count: 7
          });
        }
      },
      // Beat 1 (0.23s): 우상단 -> 좌하단 강렬한 노란 사선 참격 광선 + 얇은 잔상!
      {
        delay: 0.23,
        fn: () => {
          combatVfx.spawnHitSparks({ x: px0 + aimX * 0.55, y: 0.25, z: pz0 + aimZ * 0.55, color: 0xfacc15, count: 6 });
          combatVfx.spawnSaoSwordTrail({
            startX: slTopR.x, startZ: slTopR.z, startY: slTopR.y,
            endX: slBotL.x, endZ: slBotL.z, endY: slBotL.y,
            glowColor: 0xfacc15, coreColor: 0xffffff,
            width: 1.04, ringCount: 6, ringRadius: 1.12,
            duration: 0.96, drawDuration: 0.16, flashScale: 3.3
          });
          combatVfx.spawnSaoSwordTrail({
            startX: slTopR.x + aimX * 0.65 - rightX * 0.85, startZ: slTopR.z + aimZ * 0.65 - rightZ * 0.85, startY: 3.30,
            endX: slBotL.x - aimX * 0.55 + rightX * 0.85, endZ: slBotL.z - aimZ * 0.55 + rightZ * 0.85, endY: 0.16,
            glowColor: 0xfef08a, coreColor: 0xffffff,
            width: 0.36, ringCount: 0, ringRadius: 0.5,
            duration: 1.32, drawDuration: 0.19, flashScale: 0
          });
          combatVfx.spawnSlashArc({
            x: cx, z: cz, rotY, color: 0xfacc15,
            radius: 3.15, tilt: 0.58, duration: 0.34
          });
        }
      },
      // Beat 2 (0.31s): 황금 충격파 & 단타 강격 적중!
      {
        delay: 0.31,
        fn: () => {
          combatVfx.spawnSkillWave({ x: cx, z: cz, color: 0xfacc15, maxRadius: 4.1, duration: 0.44 });
          combatVfx.spawnSkillWave({ x: cx, z: cz, color: 0xfef9c3, maxRadius: 2.6, duration: 0.30 });
          combatVfx.spawnHitSparks({ x: cx, y: 1.05, z: cz, color: 0xfef08a, count: 14 });
          dealSunlightSlantHit();
        }
      }
    );
    return;
  } else if (sid === 'guardian_sanctuary') {
    // 검방 4번 [수호의 성역 (Guardian Sanctuary)] v21.37:
    // 파티 전원 7초 보호막(15초 쿨) + 황금·시안 성역 돔 전개 + 주변 몬스터·보스를 성역 범위(4.0m) 밖으로 강하게 날려버림!
    state.player.swingTimer = 0.78;
    state.player.skillLockTimer = 0.80;
    const sancRad = Number(skillObj?.sanctuaryRadius || 4.0);

    const triggerSanctuaryBlast = () => {
      if (state.mode !== 'combat' || state.player.downed) return;
      const sx = state.player.x;
      const sz = state.player.z;
      const isCritHit = Math.random() < stats.crit;
      const rawHit = stats.patk * (scale.phys || 0) + stats.matk * (scale.mag || 0);
      const blastDmg = Math.max(1, Math.round(rawHit * (isCritHit ? 1.7 : 1.0)));
      state.shakeTimer = Math.max(state.shakeTimer || 0, 0.22);

      // Radiant Sanctuary Dome + Expanding Golden/Cyan Knockback Shockwaves
      combatVfx.spawnSacredDome({ x: sx, z: sz, radius: sancRad, color: 0xfbbf24, ringColor: 0x38bdf8, opacity: 0.48, duration: 1.05 });
      combatVfx.spawnSkillWave({ x: sx, z: sz, color: 0x38bdf8, maxRadius: sancRad + 0.85, duration: 0.50 });
      combatVfx.spawnSkillWave({ x: sx, z: sz, color: 0xfde047, maxRadius: sancRad + 0.25, duration: 0.36 });
      combatVfx.spawnHitSparks({ x: sx, y: 1.15, z: sz, color: 0x7dd3fc, count: 14 });

      if (state.combatType === 'dungeon') {
        state.mobs.forEach((m) => {
          if (!m || m.hp <= 0) return;
          const dx = m.x - sx;
          const dz = m.z - sz;
          const dist = Math.hypot(dx, dz);
          if (dist <= sancRad + 0.65) {
            const nx = dist > 0.08 ? dx / dist : Math.sin(Math.random() * Math.PI * 2);
            const nz = dist > 0.08 ? dz / dist : Math.cos(Math.random() * Math.PI * 2);
            const targetDist = sancRad + (m.isMidBoss ? 1.25 : 1.75);
            const pushDist = Math.max(2.35, targetDist - dist);
            const kbDur = m.isMidBoss ? 0.30 : 0.36;

            m.kbDuration = kbDur;
            m.kbTimer = kbDur;
            m.kbVx = nx * (pushDist / kbDur);
            m.kbVz = nz * (pushDist / kbDur);
            m.kbArcY = m.isMidBoss ? 0.55 : 1.05;
            m.swingTimer = 0;
            m.chargeTimer = 0;
            if (Array.isArray(m.pendingHits)) m.pendingHits.length = 0;
            if (m.mesh?.userData?.animCtrl) m.mesh.userData.animCtrl.triggerHit();

            combatVfx.spawnHitSparks({ x: m.x, y: 1.05, z: m.z, color: 0xfde047, count: 8 });
            spawnFloatingText('💨 넉백!', m.x, m.z, '#7dd3fc');
            damageMob(
              m,
              blastDmg,
              isCritHit,
              staggerGain,
              dmgType,
              calcElementalCombatResult(stats.weaponElement, stats.petElement, m.element || 'none', stats.elementPowers)
            );
          }
        });
      } else if (state.combatType === 'boss' && state.boss) {
        for (let ti = state.totems.length - 1; ti >= 0; ti--) {
          const t = state.totems[ti];
          if (Math.hypot(t.x - sx, t.z - sz) <= sancRad + 0.6) {
            t.hp -= blastDmg;
            spawnFloatingText(`-${blastDmg}`, t.x, t.z, '#e879f9');
            if (t.hp <= 0) {
              onTotemDestroyedAt(ti);
            }
          }
        }
        const b = state.boss;
        if (b && b.hp > 0 && !((b.stealthTimer || 0) > 0 || b.isStealthed)) {
          const dx = b.x - sx;
          const dz = b.z - sz;
          const dist = Math.hypot(dx, dz);
          if (dist <= sancRad + 0.85) {
            // Knock Floor Boss cleanly outside the Sanctuary edge as well (unless casting a major room pattern)
            if (!b.castingSpecial) {
              const nx = dist > 0.08 ? dx / dist : aimX;
              const nz = dist > 0.08 ? dz / dist : aimZ;
              const targetDist = sancRad + 0.85;
              const pushDist = Math.max(1.85, targetDist - dist);
              const kbDur = 0.28;
              b.kbDuration = kbDur;
              b.kbTimer = kbDur;
              b.kbVx = nx * (pushDist / kbDur);
              b.kbVz = nz * (pushDist / kbDur);
              b.kbArcY = 0.28;
              b.swingTimer = 0;
              b.chargeTimer = 0;
              if (Array.isArray(b.pendingStabs)) b.pendingStabs.length = 0;
              spawnFloatingText('💨 넉백!', b.x, b.z, '#7dd3fc');
            }
            const elemInfo = calcElementalCombatResult(stats.weaponElement, stats.petElement, b.element || 'none', stats.elementPowers);
            let finalDmg = Math.max(1, Math.round(blastDmg * elemInfo.mult));
            if (state.totems.some((t) => !t.isF8Flower && !t.isF9Keg && !t.isF10Phylactery)) finalDmg = Math.round(finalDmg * 0.25);
            if (b.staggeredTimer > 0) finalDmg = Math.round(finalDmg * 1.45);
            applyBossDamage(finalDmg, isCritHit, false, staggerGain, dmgType, elemInfo);
            channel.postMessage({ room: state.roomCode, sender: save.name, type: 'boss_dmg', amount: finalDmg });
          }
        }
      } else if (state.combatType === 'duel') {
        applyDuelStrike({ ratio: 1.0, shake: 0.22, centerX: sx, centerZ: sz, circleRadius: sancRad, knockbackDist: 2.2 });
      }
    };

    state.pendingSkillEvents.push(
      {
        delay: 0.04,
        fn: () => {
          combatVfx.spawnHitSparks({ x: px0 + rightX * 0.45, y: 1.05, z: pz0 + rightZ * 0.45, color: 0xfde047, count: 7 });
        }
      },
      {
        delay: 0.20,
        fn: triggerSanctuaryBlast
      }
    );
    return;
  } else if (sid === 'vertical_arc') {
    // 한손검 2번 [버티컬 아크]: 오른쪽 상단 사선 내려베기(1획) -> 꼭짓점 전환 -> 올려베기(2획) V자 완성!
    state.player.swingTimer = 0.80;
    state.player.skillLockTimer = 0.82;
    // Note: in Three.js Y-up, (rightX, rightZ) = (cos(rotY), -sin(rotY)) is character's LEFT; (-rightX, -rightZ) is character's RIGHT!
    // Tilt the V slightly forward at the top tips (dist 2.38) vs closer bottom vertex (dist 1.78) so the V reads HUGE from the 53° top-down camera!
    const topDist = 2.38;
    const vtxDist = 1.78;
    const halfSpan = 1.28;
    const topR_x = px0 + aimX * topDist - rightX * halfSpan;
    const topR_z = pz0 + aimZ * topDist - rightZ * halfSpan;
    const vtx_x  = px0 + aimX * vtxDist;
    const vtx_z  = pz0 + aimZ * vtxDist;
    const topL_x = px0 + aimX * topDist + rightX * halfSpan;
    const topL_z = pz0 + aimZ * topDist + rightZ * halfSpan;
    const minDotVa = getMeleeAimMinDot(wt.id, true);
    const hitRangeVa = Math.max(range, 2.45);

    const dealVerticalArcStrike = (ratio, shakeAmt) => {
      if (state.mode !== 'combat' || state.player.downed) return;
      const isCritHit = Math.random() < stats.crit;
      const rawHit = (stats.patk * (scale.phys || 0) + stats.matk * (scale.mag || 0)) * ratio;
      const strikeDmg = Math.max(1, Math.round(rawHit * (isCritHit ? 1.7 : 1.0)));
      const strikeStagger = Math.max(1, Math.round(staggerGain * ratio));
      state.shakeTimer = Math.max(state.shakeTimer || 0, shakeAmt);

      if (state.combatType === 'dungeon') {
        const hitMobs = state.mobs.filter((m) => {
          if (!m || m.hp <= 0) return false;
          const mobRadius = m.isMidBoss ? 0.72 : 0.44;
          return isTargetInAimCone(m.x, m.z, aimX, aimZ, hitRangeVa, minDotVa, mobRadius);
        });
        hitMobs.forEach((m) =>
          damageMob(m, strikeDmg, isCritHit, strikeStagger, dmgType, calcElementalCombatResult(stats.weaponElement, stats.petElement, m.element || 'none', stats.elementPowers))
        );
      } else if (state.combatType === 'boss' && state.boss) {
        for (let ti = state.totems.length - 1; ti >= 0; ti--) {
          const t = state.totems[ti];
          if (isTargetInAimCone(t.x, t.z, aimX, aimZ, hitRangeVa, minDotVa, 0.55)) {
            t.hp -= strikeDmg;
            spawnFloatingText(`-${strikeDmg}`, t.x, t.z, '#e879f9');
            if (t.hp <= 0) {
              onTotemDestroyedAt(ti);
            }
          }
        }
        if (state.mobs.length > 0) {
          state.mobs.filter((m) => m && m.hp > 0 && isTargetInAimCone(m.x, m.z, aimX, aimZ, hitRangeVa, minDotVa, 0.72)).forEach((m) =>
            damageMob(m, strikeDmg, isCritHit, strikeStagger, dmgType, calcElementalCombatResult(stats.weaponElement, stats.petElement, m.element || 'none', stats.elementPowers))
          );
        }
        if (state.boss && state.boss.hp > 0 && !((state.boss.stealthTimer || 0) > 0 || state.boss.isStealthed) && isTargetInAimCone(state.boss.x, state.boss.z, aimX, aimZ, hitRangeVa, minDotVa, 1.12)) {
          const elemInfo = calcElementalCombatResult(stats.weaponElement, stats.petElement, state.boss.element || 'none', stats.elementPowers);
          let finalDmg = Math.max(1, Math.round(strikeDmg * elemInfo.mult));
          if (state.totems.some((t) => !t.isF8Flower && !t.isF9Keg && !t.isF10Phylactery)) finalDmg = Math.round(finalDmg * 0.25);
          if (state.boss.staggeredTimer > 0) finalDmg = Math.round(finalDmg * 1.45);
          applyBossDamage(finalDmg, isCritHit, false, strikeStagger, dmgType, elemInfo);
          channel.postMessage({ room: state.roomCode, sender: save.name, type: 'boss_dmg', amount: finalDmg });
        }
      } else if (state.combatType === 'duel') {
        applyDuelStrike({ ratio, shake: shakeAmt, hitRange: hitRangeVa, minDot: minDotVa });
      }
    };

    // Strict 2-Beat Sync with 0.94s Vertical Arc Motion:
    // t=0.14s: Stroke 1 (High-Right -> Low-Center) draws over 0.20s -> glows ALONE until t=0.48s!
    // t=0.24s: 1st hit lands at vertex (45%)
    // t=0.48s: Stroke 2 (Low-Center -> High-Left) draws UP over 0.20s, visually forging the V!
    // t=0.58s: 2nd hit finish lands (55%) + cyan burst wave!
    state.pendingSkillEvents.push(
      {
        delay: 0.14,
        fn: () => {
          combatVfx.spawnSaoSwordTrail({
            startX: topR_x, startZ: topR_z, startY: 2.55,
            endX: vtx_x, endZ: vtx_z, endY: 0.25,
            glowColor: 0x38bdf8, coreColor: 0xffffff,
            width: 0.62, ringCount: 4, ringRadius: 0.72,
            duration: 0.96, drawDuration: 0.20, flashScale: 2.2
          });
        }
      },
      {
        delay: 0.24,
        fn: () => {
          combatVfx.spawnHitSparks({ x: vtx_x, y: 0.45, z: vtx_z, color: 0x7dd3fc, count: 9 });
          dealVerticalArcStrike(0.45, 0.12);
        }
      },
      {
        delay: 0.48,
        fn: () => {
          combatVfx.spawnSaoSwordTrail({
            startX: vtx_x, startZ: vtx_z, startY: 0.25,
            endX: topL_x, endZ: topL_z, endY: 2.65,
            glowColor: 0x7dd3fc, coreColor: 0xffffff,
            width: 0.68, ringCount: 5, ringRadius: 0.82,
            duration: 0.64, drawDuration: 0.20, flashScale: 2.9
          });
        }
      },
      {
        delay: 0.58,
        fn: () => {
          combatVfx.spawnSkillWave({ x: vtx_x, z: vtx_z, color: 0x38bdf8, maxRadius: 2.9, duration: 0.36 });
          combatVfx.spawnHitSparks({ x: topL_x, y: 1.75, z: topL_z, color: 0xe0f2fe, count: 12 });
          dealVerticalArcStrike(0.55, 0.18);
        }
      }
    );
    return;
  } else if (sid === 'aegis_counter') {
    // 검방패 5번 [이지스 카운터 (Aegis Counter)] v21.44:
    // ① 황금 방패 이지스 돔 & 충격파 벽(1타·25%) -> ② 황금 사선 반격 올려베기(2타·30%) -> ③ 5.4m 백금·황금 관통 반격 빔 & 잔상(3타·45%)!
    state.player.swingTimer = 1.08;
    state.player.skillLockTimer = 1.12;
    const cx = px0 + aimX * 2.35, cz = pz0 + aimZ * 2.35;
    state.pendingSkillEvents.push(
      // Act 1 (0.12s): Golden Aegis Shield Dome + Shockwave Wall (1st Hit 25%)
      {
        delay: 0.12,
        fn: () => {
          combatVfx.spawnSacredDome({ x: px0, z: pz0, radius: 2.9, color: 0xfbbf24, ringColor: 0xfef08a, opacity: 0.44, duration: 0.68 });
          combatVfx.spawnShieldBurst({ x: px0, z: pz0, rotY, color: 0xfbbf24, coreColor: 0xffffff, radius: 2.25, travelDist: 2.4, duration: 0.42 });
          combatVfx.spawnHitSparks({ x: px0 + aimX * 1.6, y: 1.1, z: pz0 + aimZ * 1.6, color: 0xfde047, count: 10 });
          dealSkillAreaStrike({ ratio: 0.25, shake: 0.15, hitRange: 3.6, minDot: 0.10 });
        }
      },
      // Act 2 (0.42s): Golden Counter Diagonal Upward Slash (2nd Hit 30%)
      {
        delay: 0.42,
        fn: () => {
          combatVfx.spawnSaoSwordTrail({
            startX: cx - aimX * 0.5 - rightX * 1.65, startZ: cz - aimZ * 0.5 - rightZ * 1.65, startY: 0.30,
            endX: cx + aimX * 0.6 + rightX * 1.65, endZ: cz + aimZ * 0.6 + rightZ * 1.65, endY: 2.55,
            glowColor: 0xfbbf24, coreColor: 0xffffff, width: 0.80, ringCount: 5, ringRadius: 0.92,
            duration: 0.78, drawDuration: 0.14, flashScale: 2.7
          });
          dealSkillAreaStrike({ ratio: 0.30, shake: 0.16, hitRange: 4.1, minDot: 0.12 });
        }
      },
      // Act 3 (0.68s): Platinum-Gold Counter Lance Pierce Finisher (3rd Hit 45% + 15% Crit!)
      {
        delay: 0.68,
        fn: () => {
          combatVfx.spawnSaoSwordTrail({
            startX: px0 + aimX * 0.65, startZ: pz0 + aimZ * 0.65, y: 1.14,
            endX: px0 + aimX * 5.65, endZ: pz0 + aimZ * 5.65,
            glowColor: 0xfde047, coreColor: 0xffffff, width: 1.08, ringCount: 8, ringRadius: 1.24,
            duration: 1.05, drawDuration: 0.14, flashScale: 3.6
          });
          combatVfx.spawnSaoSwordTrail({
            startX: px0 + aimX * 0.5, startZ: pz0 + aimZ * 0.5, y: 1.20,
            endX: px0 + aimX * 6.45, endZ: pz0 + aimZ * 6.45,
            glowColor: 0xfbbf24, coreColor: 0xffffff, width: 0.36, ringCount: 0, ringRadius: 0.5,
            duration: 1.35, drawDuration: 0.18, flashScale: 0
          });
        }
      },
      {
        delay: 0.76,
        fn: () => {
          combatVfx.spawnSkillWave({ x: cx + aimX * 0.8, z: cz + aimZ * 0.8, color: 0xfbbf24, maxRadius: 4.7, duration: 0.48 });
          combatVfx.spawnSkillWave({ x: cx + aimX * 0.8, z: cz + aimZ * 0.8, color: 0xffffff, maxRadius: 3.1, duration: 0.34 });
          combatVfx.spawnHitSparks({ x: cx + aimX * 0.8, y: 1.15, z: cz + aimZ * 0.8, color: 0xfef08a, count: 16 });
          dealSkillAreaStrike({ ratio: 0.45, shake: 0.26, hitRange: 5.5, minDot: 0.25, critBonus: 0.15 });
        }
      }
    );
    return;
  } else if (sid === 'sonic_leap') {
    // 한손검 1번: High-speed SAO Sonic Leap cyan ribbon + 7 spiraling wind rings!
    const lungeDist = 3.25;
    startSkillLunge(lungeDist, 0.20, 0.36);
    state.player.swingTimer = 0.44;
    state.player.skillLockTimer = 0.46;
    state.shakeTimer = 0.13;
    combatVfx.spawnSaoSwordTrail({
      startX: px0 - aimX * 0.55 + rightX * 0.28, startZ: pz0 - aimZ * 0.55 + rightZ * 0.28,
      endX: px0 + aimX * (lungeDist + 1.15) + rightX * 0.14, endZ: pz0 + aimZ * (lungeDist + 1.15) + rightZ * 0.14,
      y: 1.06, glowColor: 0x38bdf8, coreColor: 0xffffff, width: 0.62, ringCount: 7, ringRadius: 0.92, duration: 0.46
    });
    combatVfx.spawnSlashArc({ x: px0 + aimX * (lungeDist * 0.72), z: pz0 + aimZ * (lungeDist * 0.72), rotY, color: 0x7dd3fc, radius: 2.35, tilt: 0.18, duration: 0.28 });
    combatVfx.spawnSkillWave({ x: px0, z: pz0, color: 0x38bdf8, maxRadius: 2.1, duration: 0.26 });
  } else if (sid === 'horizontal_square') {
    // 한손검 3번 [호리존탈 스퀘어] v21.32:
    // 대형 4연격 전진 돌진·복귀 모션 + 거대 마름모(◇) 1획씩 순차 드로잉 -> 4타 직후 4방향 동시 폭발 & 길게 뻗는 # 잔상!
    state.player.swingTimer = 1.12;
    state.player.skillLockTimer = 1.16;
    const cx = px0 + aimX * 2.85;
    const cz = pz0 + aimZ * 2.85;
    const rFwd = 1.90;
    const rSide = 2.15;

    // 4 Square Vertices (Character Right -> Far-Center -> Character Left -> Near-Center)
    const vR = { x: cx - rightX * rSide, z: cz - rightZ * rSide, y: 1.24 };
    const vT = { x: cx + aimX * rFwd,    z: cz + aimZ * rFwd,    y: 2.28 };
    const vL = { x: cx + rightX * rSide, z: cz + rightZ * rSide, y: 1.24 };
    const vB = { x: cx - aimX * rFwd,    z: cz - aimZ * rFwd,    y: 0.42 };

    // Helper: extend a 3D line segment beyond both endpoints so the 4 edges form the iconic SAO '#' extended square!
    const extendEdge = (pa, pb, pad) => {
      const dx = pb.x - pa.x, dy = pb.y - pa.y, dz = pb.z - pa.z;
      const L = Math.max(0.01, Math.hypot(dx, dy, dz));
      const ux = dx / L, uy = dy / L, uz = dz / L;
      return {
        sx: pa.x - ux * pad, sy: Math.max(0.18, pa.y - uy * pad), sz: pa.z - uz * pad,
        ex: pb.x + ux * pad, ey: Math.max(0.18, pb.y + uy * pad), ez: pb.z + uz * pad
      };
    };

    const minDotHs = 0.05; // Huge frontal square AoE matching the visual scale
    const hitRangeHs = Math.max(range, 4.45);

    const dealHorizontalSquareStrike = (ratio, shakeAmt) => {
      if (state.mode !== 'combat' || state.player.downed) return;
      const isCritHit = Math.random() < stats.crit;
      const rawHit = (stats.patk * (scale.phys || 0) + stats.matk * (scale.mag || 0)) * ratio;
      const strikeDmg = Math.max(1, Math.round(rawHit * (isCritHit ? 1.7 : 1.0)));
      const strikeStagger = Math.max(1, Math.round(staggerGain * ratio));
      state.shakeTimer = Math.max(state.shakeTimer || 0, shakeAmt);

      if (state.combatType === 'dungeon') {
        const hitMobs = state.mobs.filter((m) => {
          if (!m || m.hp <= 0) return false;
          const mobRadius = m.isMidBoss ? 0.85 : 0.55;
          return isTargetInAimCone(m.x, m.z, aimX, aimZ, hitRangeHs, minDotHs, mobRadius);
        });
        hitMobs.forEach((m) =>
          damageMob(m, strikeDmg, isCritHit, strikeStagger, dmgType, calcElementalCombatResult(stats.weaponElement, stats.petElement, m.element || 'none', stats.elementPowers))
        );
      } else if (state.combatType === 'boss' && state.boss) {
        for (let ti = state.totems.length - 1; ti >= 0; ti--) {
          const t = state.totems[ti];
          if (isTargetInAimCone(t.x, t.z, aimX, aimZ, hitRangeHs, minDotHs, 0.65)) {
            t.hp -= strikeDmg;
            spawnFloatingText(`-${strikeDmg}`, t.x, t.z, '#e879f9');
            if (t.hp <= 0) {
              onTotemDestroyedAt(ti);
            }
          }
        }
        if (state.mobs.length > 0) {
          state.mobs.filter((m) => m && m.hp > 0 && isTargetInAimCone(m.x, m.z, aimX, aimZ, hitRangeHs, minDotHs, 0.85)).forEach((m) =>
            damageMob(m, strikeDmg, isCritHit, strikeStagger, dmgType, calcElementalCombatResult(stats.weaponElement, stats.petElement, m.element || 'none', stats.elementPowers))
          );
        }
        if (state.boss && state.boss.hp > 0 && !((state.boss.stealthTimer || 0) > 0 || state.boss.isStealthed) && isTargetInAimCone(state.boss.x, state.boss.z, aimX, aimZ, hitRangeHs, minDotHs, 1.35)) {
          const elemInfo = calcElementalCombatResult(stats.weaponElement, stats.petElement, state.boss.element || 'none', stats.elementPowers);
          let finalDmg = Math.max(1, Math.round(strikeDmg * elemInfo.mult));
          if (state.totems.some((t) => !t.isF8Flower && !t.isF9Keg && !t.isF10Phylactery)) finalDmg = Math.round(finalDmg * 0.25);
          if (state.boss.staggeredTimer > 0) finalDmg = Math.round(finalDmg * 1.45);
          applyBossDamage(finalDmg, isCritHit, false, strikeStagger, dmgType, elemInfo);
          channel.postMessage({ room: state.roomCode, sender: save.name, type: 'boss_dmg', amount: finalDmg });
        }
      } else if (state.combatType === 'duel') {
        applyDuelStrike({ ratio, shake: shakeAmt, hitRange: hitRangeHs, minDot: minDotHs });
      }
    };

    // Stage 1: 4 Huge Progressive Strokes synced to the 1.18s wide-dart motion!
    const strokes = [
      { delay: 0.10, hitDelay: 0.19, a: vR, b: vT, dur: 1.08, draw: 0.17, col: 0x38bdf8, w: 0.78, ratio: 0.18, shake: 0.10 },
      { delay: 0.34, hitDelay: 0.43, a: vT, b: vL, dur: 0.86, draw: 0.17, col: 0x67e8f9, w: 0.78, ratio: 0.18, shake: 0.10 },
      { delay: 0.58, hitDelay: 0.67, a: vL, b: vB, dur: 0.64, draw: 0.17, col: 0x38bdf8, w: 0.82, ratio: 0.20, shake: 0.12 },
      { delay: 0.82, hitDelay: 0.91, a: vB, b: vR, dur: 0.44, draw: 0.17, col: 0x7dd3fc, w: 0.90, ratio: 0.22, shake: 0.16 }
    ];

    strokes.forEach((st) => {
      const seg = extendEdge(st.a, st.b, 0.45);
      state.pendingSkillEvents.push(
        {
          delay: st.delay,
          fn: () => {
            combatVfx.spawnHitSparks({
              x: px0 + aimX * 0.6,
              y: 0.25,
              z: pz0 + aimZ * 0.6,
              color: 0x67e8f9,
              count: 6
            });
            combatVfx.spawnSaoSwordTrail({
              startX: seg.sx, startZ: seg.sz, startY: seg.sy,
              endX: seg.ex, endZ: seg.ez, endY: seg.ey,
              glowColor: st.col, coreColor: 0xffffff,
              width: st.w, ringCount: 4, ringRadius: 0.92,
              duration: st.dur, drawDuration: st.draw, flashScale: 2.6
            });
          }
        },
        {
          delay: st.hitDelay,
          fn: () => {
            combatVfx.spawnHitSparks({
              x: (st.a.x + st.b.x) * 0.5,
              y: (st.a.y + st.b.y) * 0.5,
              z: (st.a.z + st.b.z) * 0.5,
              color: 0x7dd3fc,
              count: 8
            });
            dealHorizontalSquareStrike(st.ratio, st.shake);
          }
        }
      );
    });

    // Stage 2 (t = 1.00s): 4-WAY SIMULTANEOUS DETONATION & LONG LINGERING '#' AFTERIMAGE TRAILS!
    state.pendingSkillEvents.push({
      delay: 1.00,
      fn: () => {
        const edges = [
          [vR, vT, 0x38bdf8],
          [vT, vL, 0x7dd3fc],
          [vL, vB, 0x38bdf8],
          [vB, vR, 0x67e8f9]
        ];
        edges.forEach(([ea, eb, col]) => {
          // 1) Blazing thick 4-way detonation beams stretching far past all 4 corners (~8.4m long!)
          const burst = extendEdge(ea, eb, 2.55);
          combatVfx.spawnSaoSwordTrail({
            startX: burst.sx, startZ: burst.sz, startY: burst.sy,
            endX: burst.ex, endZ: burst.ez, endY: burst.ey,
            glowColor: col, coreColor: 0xffffff,
            width: 1.08, ringCount: 6, ringRadius: 1.18,
            duration: 1.28, drawDuration: 0.16, expandFromCenter: true, flashScale: 3.4
          });
          // 2) Long razor-sharp electric cyan afterimage streak lingering even longer across the arena!
          const after = extendEdge(ea, eb, 3.25);
          combatVfx.spawnSaoSwordTrail({
            startX: after.sx, startZ: after.sz, startY: after.sy + 0.18,
            endX: after.ex, endZ: after.ez, endY: after.ey + 0.18,
            glowColor: 0x0ea5e9, coreColor: 0xe0f2fe,
            width: 0.36, ringCount: 0, ringRadius: 0.5,
            duration: 1.65, drawDuration: 0.22, expandFromCenter: true, flashScale: 0
          });
        });

        // Corner spark eruptions + massive twin shockwaves at the center of the detonated square
        [vR, vT, vL, vB].forEach((vt) => {
          combatVfx.spawnHitSparks({ x: vt.x, y: vt.y, z: vt.z, color: 0xe0f2fe, count: 8 });
        });
        combatVfx.spawnSkillWave({ x: cx, z: cz, color: 0x38bdf8, maxRadius: 5.4, duration: 0.56 });
        combatVfx.spawnSkillWave({ x: cx, z: cz, color: 0xe0f2fe, maxRadius: 3.9, duration: 0.40 });
        dealHorizontalSquareStrike(0.22, 0.26);
      }
    });
    return;
  } else if (sid === 'vorpal_strike') {
    // 한손검 4번 [샤프 네일 (Sharp Nail)] v21.33:
    // 붉은 검광 3연격: ① 우하단→좌상단 낮게 베어올리기 → ② 좌→우 수평 후려치기 → ③ 우상단→좌하단 날카롭게 베어내리기!
    state.player.swingTimer = 0.98;
    state.player.skillLockTimer = 1.02;
    const cx = px0 + aimX * 2.45;
    const cz = pz0 + aimZ * 2.45;
    const minDotSn = 0.10;
    const hitRangeSn = Math.max(range, 3.95);

    const dealSharpNailStrike = (ratio, shakeAmt) => {
      if (state.mode !== 'combat' || state.player.downed) return;
      const isCritHit = Math.random() < stats.crit;
      const rawHit = (stats.patk * (scale.phys || 0) + stats.matk * (scale.mag || 0)) * ratio;
      const strikeDmg = Math.max(1, Math.round(rawHit * (isCritHit ? 1.7 : 1.0)));
      const strikeStagger = Math.max(1, Math.round(staggerGain * ratio));
      state.shakeTimer = Math.max(state.shakeTimer || 0, shakeAmt);

      if (state.combatType === 'dungeon') {
        const hitMobs = state.mobs.filter((m) => {
          if (!m || m.hp <= 0) return false;
          const mobRadius = m.isMidBoss ? 0.82 : 0.52;
          return isTargetInAimCone(m.x, m.z, aimX, aimZ, hitRangeSn, minDotSn, mobRadius);
        });
        hitMobs.forEach((m) =>
          damageMob(m, strikeDmg, isCritHit, strikeStagger, dmgType, calcElementalCombatResult(stats.weaponElement, stats.petElement, m.element || 'none', stats.elementPowers))
        );
      } else if (state.combatType === 'boss' && state.boss) {
        for (let ti = state.totems.length - 1; ti >= 0; ti--) {
          const t = state.totems[ti];
          if (isTargetInAimCone(t.x, t.z, aimX, aimZ, hitRangeSn, minDotSn, 0.62)) {
            t.hp -= strikeDmg;
            spawnFloatingText(`-${strikeDmg}`, t.x, t.z, '#e879f9');
            if (t.hp <= 0) {
              onTotemDestroyedAt(ti);
            }
          }
        }
        if (state.mobs.length > 0) {
          state.mobs.filter((m) => m && m.hp > 0 && isTargetInAimCone(m.x, m.z, aimX, aimZ, hitRangeSn, minDotSn, 0.82)).forEach((m) =>
            damageMob(m, strikeDmg, isCritHit, strikeStagger, dmgType, calcElementalCombatResult(stats.weaponElement, stats.petElement, m.element || 'none', stats.elementPowers))
          );
        }
        if (state.boss && state.boss.hp > 0 && !((state.boss.stealthTimer || 0) > 0 || state.boss.isStealthed) && isTargetInAimCone(state.boss.x, state.boss.z, aimX, aimZ, hitRangeSn, minDotSn, 1.28)) {
          const elemInfo = calcElementalCombatResult(stats.weaponElement, stats.petElement, state.boss.element || 'none', stats.elementPowers);
          let finalDmg = Math.max(1, Math.round(strikeDmg * elemInfo.mult));
          if (state.totems.some((t) => !t.isF8Flower && !t.isF9Keg && !t.isF10Phylactery)) finalDmg = Math.round(finalDmg * 0.25);
          if (state.boss.staggeredTimer > 0) finalDmg = Math.round(finalDmg * 1.45);
          applyBossDamage(finalDmg, isCritHit, false, strikeStagger, dmgType, elemInfo);
          channel.postMessage({ room: state.roomCode, sender: save.name, type: 'boss_dmg', amount: finalDmg });
        }
      } else if (state.combatType === 'duel') {
        applyDuelStrike({ ratio, shake: shakeAmt, hitRange: hitRangeSn, minDot: minDotSn });
      }
    };

    // Remember: (-rightX, -rightZ) = Character's RIGHT (우), (+rightX, +rightZ) = Character's LEFT (좌)
    // Stroke 1: 우하단(Right-Low) -> 좌상단(Left-High) 낮게 베어올리기
    const s1A = { x: cx - aimX * 0.65 - rightX * 1.85, z: cz - aimZ * 0.65 - rightZ * 1.85, y: 0.26 };
    const s1B = { x: cx + aimX * 0.75 + rightX * 1.75, z: cz + aimZ * 0.75 + rightZ * 1.75, y: 2.25 };
    // Stroke 2: 좌(Left) -> 우(Right) 수평 후려치기
    const s2A = { x: cx + aimX * 0.15 + rightX * 2.25, z: cz + aimZ * 0.15 + rightZ * 2.25, y: 1.32 };
    const s2B = { x: cx + aimX * 0.25 - rightX * 2.25, z: cz + aimZ * 0.25 - rightZ * 2.25, y: 1.44 };
    // Stroke 3: 우상단(Right-High) -> 좌하단(Left-Low) 날카롭게 베어내리기 (길고 굵은 피니시!)
    const s3A = { x: cx + aimX * 0.95 - rightX * 2.15, z: cz + aimZ * 0.95 - rightZ * 2.15, y: 2.85 };
    const s3B = { x: cx - aimX * 0.65 + rightX * 2.15, z: cz - aimZ * 0.65 + rightZ * 2.15, y: 0.20 };

    state.pendingSkillEvents.push(
      // --- 1격 (t=0.12s): 우하단 -> 좌상단 낮게 베어올리기 ---
      {
        delay: 0.12,
        fn: () => {
          combatVfx.spawnHitSparks({ x: px0 + aimX * 0.5, y: 0.24, z: pz0 + aimZ * 0.5, color: 0xf87171, count: 6 });
          combatVfx.spawnSaoSwordTrail({
            startX: s1A.x, startZ: s1A.z, startY: s1A.y,
            endX: s1B.x, endZ: s1B.z, endY: s1B.y,
            glowColor: 0xef4444, coreColor: 0xffffff,
            width: 0.76, ringCount: 5, ringRadius: 0.88,
            duration: 0.96, drawDuration: 0.18, flashScale: 2.4
          });
        }
      },
      {
        delay: 0.21,
        fn: () => {
          combatVfx.spawnHitSparks({ x: cx, y: 1.15, z: cz, color: 0xfca5a5, count: 9 });
          dealSharpNailStrike(0.26, 0.12);
        }
      },
      // --- 2격 (t=0.40s): 좌 -> 우 수평 강타 후려치기 ---
      {
        delay: 0.40,
        fn: () => {
          combatVfx.spawnHitSparks({ x: px0 + aimX * 0.6, y: 0.28, z: pz0 + aimZ * 0.6, color: 0xf43f5e, count: 6 });
          combatVfx.spawnSaoSwordTrail({
            startX: s2A.x, startZ: s2A.z, startY: s2A.y,
            endX: s2B.x, endZ: s2B.z, endY: s2B.y,
            glowColor: 0xf43f5e, coreColor: 0xffffff,
            width: 0.84, ringCount: 5, ringRadius: 0.94,
            duration: 0.78, drawDuration: 0.16, flashScale: 2.6
          });
          combatVfx.spawnSlashArc({
            x: cx, z: cz, rotY, color: 0xef4444,
            radius: 2.95, tilt: 0.04, duration: 0.30
          });
        }
      },
      {
        delay: 0.48,
        fn: () => {
          combatVfx.spawnHitSparks({ x: cx, y: 1.35, z: cz, color: 0xfda4af, count: 10 });
          dealSharpNailStrike(0.28, 0.14);
        }
      },
      // --- 3격 (t=0.68s): 우상단 -> 좌하단 날카롭게 베어내리기 (피니시!) ---
      {
        delay: 0.68,
        fn: () => {
          combatVfx.spawnHitSparks({ x: px0 + aimX * 0.8, y: 0.3, z: pz0 + aimZ * 0.8, color: 0xff1e42, count: 8 });
          // Main thick razor crimson cleave
          combatVfx.spawnSaoSwordTrail({
            startX: s3A.x, startZ: s3A.z, startY: s3A.y,
            endX: s3B.x, endZ: s3B.z, endY: s3B.y,
            glowColor: 0xdc2626, coreColor: 0xffffff,
            width: 1.06, ringCount: 7, ringRadius: 1.15,
            duration: 0.96, drawDuration: 0.16, flashScale: 3.4
          });
          // Long lingering razor-thin crimson afterimage streak slicing past the target!
          combatVfx.spawnSaoSwordTrail({
            startX: s3A.x + aimX * 0.75 - rightX * 0.95, startZ: s3A.z + aimZ * 0.75 - rightZ * 0.95, startY: 3.35,
            endX: s3B.x - aimX * 0.65 + rightX * 0.95, endZ: s3B.z - aimZ * 0.65 + rightZ * 0.95, endY: 0.16,
            glowColor: 0xf43f5e, coreColor: 0xffe4e6,
            width: 0.38, ringCount: 0, ringRadius: 0.5,
            duration: 1.35, drawDuration: 0.19, flashScale: 0
          });
        }
      },
      {
        delay: 0.77,
        fn: () => {
          combatVfx.spawnSkillWave({ x: cx, z: cz, color: 0xef4444, maxRadius: 4.5, duration: 0.48 });
          combatVfx.spawnSkillWave({ x: cx, z: cz, color: 0xfda4af, maxRadius: 3.0, duration: 0.34 });
          combatVfx.spawnHitSparks({ x: cx, y: 0.9, z: cz, color: 0xfef2f2, count: 14 });
          dealSharpNailStrike(0.46, 0.24);
        }
      }
    );
    return;
  } else if (sid === 'nova_ascension') {
    // 한손검 5번 [노바 어센션 (Nova Ascension)] v21.34:
    // SAO 원작 10연격 오의: 1~4타 고속 교차 4연격 -> 5~8타 가속 난무 4연격 -> 9타 도약 올려베기 -> 10타 고속 몸 회전 피니시 & 성광 폭발!
    state.player.swingTimer = 1.82;
    state.player.skillLockTimer = 1.86;
    const minDotNa = 0.05;
    const hitRangeNa = Math.max(range, 4.45);

    const dealNovaStrike = (ratio, shakeAmt, isFinisher = false) => {
      if (state.mode !== 'combat' || state.player.downed) return;
      const isCritHit = Math.random() < (isFinisher ? Math.min(0.95, stats.crit + 0.15) : stats.crit);
      const rawHit = (stats.patk * (scale.phys || 0) + stats.matk * (scale.mag || 0)) * ratio;
      const strikeDmg = Math.max(1, Math.round(rawHit * (isCritHit ? 1.7 : 1.0)));
      const strikeStagger = Math.max(1, Math.round(staggerGain * ratio));
      state.shakeTimer = Math.max(state.shakeTimer || 0, shakeAmt);

      if (state.combatType === 'dungeon') {
        const hitMobs = state.mobs.filter((m) => {
          if (!m || m.hp <= 0) return false;
          const mobRadius = m.isMidBoss ? 0.85 : 0.56;
          return isFinisher
            ? Math.hypot(m.x - (px0 + aimX * 2.8), m.z - (pz0 + aimZ * 2.8)) <= 4.35
            : isTargetInAimCone(m.x, m.z, aimX, aimZ, hitRangeNa, minDotNa, mobRadius);
        });
        hitMobs.forEach((m) =>
          damageMob(m, strikeDmg, isCritHit, strikeStagger, dmgType, calcElementalCombatResult(stats.weaponElement, stats.petElement, m.element || 'none', stats.elementPowers))
        );
      } else if (state.combatType === 'boss' && state.boss) {
        for (let ti = state.totems.length - 1; ti >= 0; ti--) {
          const t = state.totems[ti];
          if (isTargetInAimCone(t.x, t.z, aimX, aimZ, hitRangeNa, minDotNa, 0.68)) {
            t.hp -= strikeDmg;
            spawnFloatingText(`-${strikeDmg}`, t.x, t.z, '#e879f9');
            if (t.hp <= 0) {
              onTotemDestroyedAt(ti);
            }
          }
        }
        if (state.mobs.length > 0) {
          state.mobs.filter((m) => m && m.hp > 0 && isTargetInAimCone(m.x, m.z, aimX, aimZ, hitRangeNa, minDotNa, 0.85)).forEach((m) =>
            damageMob(m, strikeDmg, isCritHit, strikeStagger, dmgType, calcElementalCombatResult(stats.weaponElement, stats.petElement, m.element || 'none', stats.elementPowers))
          );
        }
        if (state.boss && state.boss.hp > 0 && !((state.boss.stealthTimer || 0) > 0 || state.boss.isStealthed) && isTargetInAimCone(state.boss.x, state.boss.z, aimX, aimZ, hitRangeNa, minDotNa, 1.40)) {
          const elemInfo = calcElementalCombatResult(stats.weaponElement, stats.petElement, state.boss.element || 'none', stats.elementPowers);
          let finalDmg = Math.max(1, Math.round(strikeDmg * elemInfo.mult));
          if (state.totems.some((t) => !t.isF8Flower && !t.isF9Keg && !t.isF10Phylactery)) finalDmg = Math.round(finalDmg * 0.25);
          if (state.boss.staggeredTimer > 0) finalDmg = Math.round(finalDmg * 1.45);
          applyBossDamage(finalDmg, isCritHit, false, strikeStagger, dmgType, elemInfo);
          channel.postMessage({ room: state.roomCode, sender: save.name, type: 'boss_dmg', amount: finalDmg });
        }
      } else if (state.combatType === 'duel') {
        applyDuelStrike({ ratio, shake: shakeAmt, hitRange: hitRangeNa, minDot: minDotNa, critBonus: isFinisher ? 0.15 : 0 });
      }
    };

    const pt = (fwd, side, y) => ({
      x: px0 + aimX * fwd + rightX * side,
      z: pz0 + aimZ * fwd + rightZ * side,
      y
    });

    const flurry = [
      // Act 1 (Hits 1~4: 0.14s spacing)
      { t: 0.09, hit: 0.14, a: pt(1.4, -1.55, 0.35), b: pt(2.2,  1.50, 2.25), col: 0xfbbf24, w: 0.56, draw: 0.11, dur: 0.48, ratio: 0.07, shake: 0.06 },
      { t: 0.23, hit: 0.28, a: pt(1.6,  1.55, 2.25), b: pt(2.4, -1.50, 0.38), col: 0x38bdf8, w: 0.56, draw: 0.11, dur: 0.48, ratio: 0.07, shake: 0.06 },
      { t: 0.37, hit: 0.42, a: pt(2.1, -1.95, 1.28), b: pt(2.3,  1.95, 1.32), col: 0xfde047, w: 0.60, draw: 0.11, dur: 0.48, ratio: 0.07, shake: 0.07 },
      { t: 0.51, hit: 0.56, a: pt(2.3,  1.95, 1.42), b: pt(2.5, -1.95, 1.38), col: 0x67e8f9, w: 0.60, draw: 0.11, dur: 0.48, ratio: 0.07, shake: 0.07 },
      // Act 2 (Hits 5~8: 0.12s accelerating cross-flurry!)
      { t: 0.65, hit: 0.70, a: pt(2.1, -1.85, 0.40), b: pt(2.8,  1.75, 2.45), col: 0xfbbf24, w: 0.64, draw: 0.10, dur: 0.52, ratio: 0.08, shake: 0.08 },
      { t: 0.77, hit: 0.82, a: pt(2.2,  1.85, 0.42), b: pt(2.9, -1.75, 2.45), col: 0x38bdf8, w: 0.64, draw: 0.10, dur: 0.52, ratio: 0.08, shake: 0.08 },
      { t: 0.89, hit: 0.94, a: pt(2.3, -1.95, 2.55), b: pt(3.0,  1.85, 0.36), col: 0xfde047, w: 0.68, draw: 0.10, dur: 0.56, ratio: 0.08, shake: 0.09 },
      { t: 1.01, hit: 1.06, a: pt(2.4,  1.95, 2.55), b: pt(3.1, -1.85, 0.36), col: 0x7dd3fc, w: 0.68, draw: 0.10, dur: 0.56, ratio: 0.08, shake: 0.09 }
    ];

    flurry.forEach((f, idx) => {
      state.pendingSkillEvents.push(
        {
          delay: f.t,
          fn: () => {
            combatVfx.spawnSaoSwordTrail({
              startX: f.a.x, startZ: f.a.z, startY: f.a.y,
              endX: f.b.x, endZ: f.b.z, endY: f.b.y,
              glowColor: f.col, coreColor: 0xffffff,
              width: f.w, ringCount: 3, ringRadius: 0.68,
              duration: f.dur, drawDuration: f.draw, flashScale: 2.0
            });
            if (idx === 2 || idx === 6) {
              combatVfx.spawnHitSparks({ x: px0 + aimX * (1.2 + idx * 0.2), y: 0.25, z: pz0 + aimZ * (1.2 + idx * 0.2), color: f.col, count: 5 });
            }
          }
        },
        {
          delay: f.hit,
          fn: () => {
            combatVfx.spawnHitSparks({
              x: (f.a.x + f.b.x) * 0.5, y: (f.a.y + f.b.y) * 0.5, z: (f.a.z + f.b.z) * 0.5,
              color: f.col, count: 6
            });
            dealNovaStrike(f.ratio, f.shake, false);
          }
        }
      );
    });

    // Hit 9 (t=1.13s): Soaring Upward Ascension Slash
    const fCx = px0 + aimX * 2.85;
    const fCz = pz0 + aimZ * 2.85;
    state.pendingSkillEvents.push(
      {
        delay: 1.13,
        fn: () => {
          const p9a = pt(2.45, -0.35, 0.22);
          const p9b = pt(3.05,  0.35, 3.85);
          combatVfx.spawnSaoSwordTrail({
            startX: p9a.x, startZ: p9a.z, startY: p9a.y,
            endX: p9b.x, endZ: p9b.z, endY: p9b.y,
            glowColor: 0xfde047, coreColor: 0xffffff,
            width: 0.92, ringCount: 6, ringRadius: 1.05,
            duration: 0.78, drawDuration: 0.16, flashScale: 3.1
          });
          combatVfx.spawnSkillWave({ x: fCx, z: fCz, color: 0x38bdf8, maxRadius: 3.2, duration: 0.34 });
        }
      },
      {
        delay: 1.22,
        fn: () => {
          combatVfx.spawnHitSparks({ x: fCx, y: 1.85, z: fCz, color: 0xfef08a, count: 10 });
          dealNovaStrike(0.12, 0.15, false);
        }
      },
      // Hit 10 FINISHER (t=1.38s): High-Speed 540° Body Spin Slash + Colossal Nova Starburst Explosion!
      {
        delay: 1.38,
        fn: () => {
          combatVfx.spawnSlashArc({ x: fCx, z: fCz, rotY, color: 0xfbbf24, radius: 3.9, tilt: 0.10, duration: 0.44, doubleCross: true });
          combatVfx.spawnSlashArc({ x: fCx, z: fCz, rotY: rotY + Math.PI, color: 0x38bdf8, radius: 3.9, tilt: -0.10, duration: 0.44, doubleCross: true });
          combatVfx.spawnSaoSwordTrail({
            startX: fCx, startZ: fCz, startY: 0.15,
            endX: fCx, endZ: fCz, endY: 5.6,
            glowColor: 0xfbbf24, coreColor: 0xffffff,
            width: 1.15, ringCount: 7, ringRadius: 1.45,
            duration: 1.15, drawDuration: 0.16, flashScale: 3.6
          });
        }
      },
      {
        delay: 1.48,
        fn: () => {
          const rayLen = 4.15;
          for (let k = 0; k < 3; k++) {
            const ang = rotY + (k * Math.PI) / 3;
            const dx = Math.sin(ang) * rayLen;
            const dz = Math.cos(ang) * rayLen;
            const yOff = 1.15 + (k === 1 ? 0.35 : 0);
            combatVfx.spawnSaoSwordTrail({
              startX: fCx - dx, startZ: fCz - dz, startY: yOff - 0.35,
              endX: fCx + dx, endZ: fCz + dz, endY: yOff + 0.35,
              glowColor: k % 2 === 0 ? 0xfbbf24 : 0x38bdf8, coreColor: 0xffffff,
              width: 0.96, ringCount: 4, ringRadius: 0.95,
              duration: 1.12, drawDuration: 0.14, expandFromCenter: true, flashScale: 3.0
            });
          }
          combatVfx.spawnSkillWave({ x: fCx, z: fCz, color: 0xfbbf24, maxRadius: 5.8, duration: 0.56 });
          combatVfx.spawnSkillWave({ x: fCx, z: fCz, color: 0x38bdf8, maxRadius: 4.5, duration: 0.44 });
          combatVfx.spawnSkillWave({ x: fCx, z: fCz, color: 0xffffff, maxRadius: 3.2, duration: 0.30 });
          combatVfx.spawnHitSparks({ x: fCx, y: 1.45, z: fCz, color: 0xfef08a, count: 16 });
          dealNovaStrike(0.28, 0.28, true);
        }
      }
    );
    return;
  } else if (sid === 'linear') {
    // 레이피어 1번: Blinding rose-pink razor thrust streak
    state.player.swingTimer = 0.42;
    state.player.skillLockTimer = 0.44;
    combatVfx.spawnSaoSwordTrail({
      startX: px0 + rightX * 0.18, startZ: pz0 + rightZ * 0.18,
      endX: px0 + aimX * 4.0, endZ: pz0 + aimZ * 4.0,
      y: 1.08, glowColor: 0xf472b6, coreColor: 0xffffff, width: 0.36, ringCount: 5, ringRadius: 0.62, duration: 0.36
    });
    state.shakeTimer = 0.10;
  } else if (sid === 'quadruple_pain') {
    // 레이피어 2번 [쿼드러플 페인 (Quadruple Pain)] v21.39:
    // 초고속 섬광 찌르기 모션(spear_thrust) 4회 연속 재생(0.12s × 4 = 0.48s)에 맞춰 4연속 광선 & 4연타 판정!
    state.player.swingTimer = 0.48;
    state.player.skillLockTimer = 0.50;
    const minDotQp = 0.38;
    const hitRangeQp = Math.max(range, 4.25);

    const dealQuadruplePainStrike = (ratio, shakeAmt, isFinisher = false) => {
      if (state.mode !== 'combat' || state.player.downed) return;
      const isCritHit = Math.random() < (isFinisher ? Math.min(0.95, stats.crit + 0.12) : stats.crit);
      const rawHit = (stats.patk * (scale.phys || 0) + stats.matk * (scale.mag || 0)) * ratio;
      const strikeDmg = Math.max(1, Math.round(rawHit * (isCritHit ? 1.7 : 1.0)));
      const strikeStagger = Math.max(1, Math.round(staggerGain * ratio));
      state.shakeTimer = Math.max(state.shakeTimer || 0, shakeAmt);

      if (state.combatType === 'dungeon') {
        const hitMobs = state.mobs.filter((m) => {
          if (!m || m.hp <= 0) return false;
          const mobRadius = m.isMidBoss ? 0.80 : 0.52;
          return isTargetInAimCone(m.x, m.z, aimX, aimZ, hitRangeQp, minDotQp, mobRadius);
        });
        hitMobs.forEach((m) =>
          damageMob(m, strikeDmg, isCritHit, strikeStagger, dmgType, calcElementalCombatResult(stats.weaponElement, stats.petElement, m.element || 'none', stats.elementPowers))
        );
      } else if (state.combatType === 'boss' && state.boss) {
        for (let ti = state.totems.length - 1; ti >= 0; ti--) {
          const t = state.totems[ti];
          if (isTargetInAimCone(t.x, t.z, aimX, aimZ, hitRangeQp, minDotQp, 0.60)) {
            t.hp -= strikeDmg;
            spawnFloatingText(`-${strikeDmg}`, t.x, t.z, '#e879f9');
            if (t.hp <= 0) {
              onTotemDestroyedAt(ti);
            }
          }
        }
        if (state.mobs.length > 0) {
          state.mobs.filter((m) => m && m.hp > 0 && isTargetInAimCone(m.x, m.z, aimX, aimZ, hitRangeQp, minDotQp, 0.80)).forEach((m) =>
            damageMob(m, strikeDmg, isCritHit, strikeStagger, dmgType, calcElementalCombatResult(stats.weaponElement, stats.petElement, m.element || 'none', stats.elementPowers))
          );
        }
        if (state.boss && state.boss.hp > 0 && !((state.boss.stealthTimer || 0) > 0 || state.boss.isStealthed) && isTargetInAimCone(state.boss.x, state.boss.z, aimX, aimZ, hitRangeQp, minDotQp, 1.25)) {
          const elemInfo = calcElementalCombatResult(stats.weaponElement, stats.petElement, state.boss.element || 'none', stats.elementPowers);
          let finalDmg = Math.max(1, Math.round(strikeDmg * elemInfo.mult));
          if (state.totems.some((t) => !t.isF8Flower && !t.isF9Keg && !t.isF10Phylactery)) finalDmg = Math.round(finalDmg * 0.25);
          if (state.boss.staggeredTimer > 0) finalDmg = Math.round(finalDmg * 1.45);
          applyBossDamage(finalDmg, isCritHit, false, strikeStagger, dmgType, elemInfo);
          channel.postMessage({ room: state.roomCode, sender: save.name, type: 'boss_dmg', amount: finalDmg });
        }
      } else if (state.combatType === 'duel') {
        applyDuelStrike({ ratio, shake: shakeAmt, hitRange: hitRangeQp, minDot: minDotQp, critBonus: isFinisher ? 0.12 : 0 });
      }
    };

    // 4 consecutive flash thrusts strictly synced to each 0.12s Spear_Thrust cycle (0.48s total)!
    // (-rightX, -rightZ) = Character RIGHT, (+rightX, +rightZ) = Character LEFT
    const thrusts = [
      { delay: 0.03, hitDelay: 0.06, startFwd: 0.35, endFwd: 4.15, side0: -0.22, side1: -0.44, y0: 1.24, y1: 1.42, col: 0xf472b6, w: 0.44, rings: 4, rRad: 0.62, dur: 0.56, draw: 0.065, ratio: 0.20, shake: 0.08, isLast: false },
      { delay: 0.15, hitDelay: 0.18, startFwd: 0.55, endFwd: 4.30, side0:  0.22, side1:  0.44, y0: 1.24, y1: 1.42, col: 0xe879f9, w: 0.46, rings: 4, rRad: 0.66, dur: 0.48, draw: 0.065, ratio: 0.22, shake: 0.09, isLast: false },
      { delay: 0.27, hitDelay: 0.30, startFwd: 0.78, endFwd: 4.50, side0: -0.18, side1: -0.34, y0: 0.92, y1: 0.86, col: 0xf472b6, w: 0.50, rings: 5, rRad: 0.72, dur: 0.42, draw: 0.065, ratio: 0.24, shake: 0.11, isLast: false },
      { delay: 0.39, hitDelay: 0.43, startFwd: 0.95, endFwd: 5.20, side0:  0.00, side1:  0.00, y0: 1.12, y1: 1.16, col: 0xe879f9, w: 0.78, rings: 7, rRad: 1.02, dur: 0.58, draw: 0.080, ratio: 0.34, shake: 0.20, isLast: true }
    ];

    thrusts.forEach((th) => {
      const sx = px0 + aimX * th.startFwd + rightX * th.side0;
      const sz = pz0 + aimZ * th.startFwd + rightZ * th.side0;
      const ex = px0 + aimX * th.endFwd + rightX * th.side1;
      const ez = pz0 + aimZ * th.endFwd + rightZ * th.side1;
      const midX = px0 + aimX * (th.endFwd * 0.62) + rightX * th.side1 * 0.6;
      const midZ = pz0 + aimZ * (th.endFwd * 0.62) + rightZ * th.side1 * 0.6;

      state.pendingSkillEvents.push(
        {
          delay: th.delay,
          fn: () => {
            combatVfx.spawnSaoSwordTrail({
              startX: sx, startZ: sz, startY: th.y0,
              endX: ex, endZ: ez, endY: th.y1,
              glowColor: th.col, coreColor: 0xffffff,
              width: th.w, ringCount: th.rings, ringRadius: th.rRad,
              duration: th.dur, drawDuration: th.draw, flashScale: th.isLast ? 3.2 : 2.1
            });
            if (th.isLast) {
              // Long lingering razor-pink piercing afterimage streak on the 4th thrust!
              combatVfx.spawnSaoSwordTrail({
                startX: sx, startZ: sz, startY: th.y0 + 0.06,
                endX: px0 + aimX * 5.85, endZ: pz0 + aimZ * 5.85, endY: th.y1 + 0.06,
                glowColor: 0xf472b6, coreColor: 0xfdf2f8,
                width: 0.30, ringCount: 0, ringRadius: 0.45,
                duration: 0.96, drawDuration: 0.15, flashScale: 0
              });
            }
          }
        },
        {
          delay: th.hitDelay,
          fn: () => {
            combatVfx.spawnHitSparks({
              x: midX, y: th.y1, z: midZ,
              color: th.isLast ? 0xf5d0fe : 0xf9a8d4,
              count: th.isLast ? 14 : 7
            });
            if (th.isLast) {
              combatVfx.spawnSkillWave({ x: midX, z: midZ, color: 0xe879f9, maxRadius: 3.5, duration: 0.40 });
              combatVfx.spawnSkillWave({ x: midX, z: midZ, color: 0xf472b6, maxRadius: 2.3, duration: 0.28 });
            }
            dealQuadruplePainStrike(th.ratio, th.shake, th.isLast);
          }
        }
      );
    });
    return;
  } else if (sid === 'flashing_penetrator') {
    // 레이피어 3번: High-speed sonic comet dash thrust + 8 sonic boom rings!
    state.player.swingTimer = 0.48;
    state.player.skillLockTimer = 0.50;
    startSkillLunge(3.1, 0.18, 0.36);
    combatVfx.spawnSaoSwordTrail({
      startX: px0 - aimX * 0.5, startZ: pz0 - aimZ * 0.5,
      endX: px0 + aimX * 4.8, endZ: pz0 + aimZ * 4.8,
      y: 1.08, glowColor: 0xf472b6, coreColor: 0xffffff, width: 0.68, ringCount: 8, ringRadius: 1.08, duration: 0.48
    });
    state.shakeTimer = 0.16;
  } else if (sid === 'luminous_sting') {
    // 레이피어 4번 [루미너스 스팅 (Luminous Sting)] v21.41:
    // ① 0.00..0.34s: 살짝 뒤로 빠지며 기 모으기(응축 링 + 스파크) -> ② 0.36..1.26s: 0.10초 간격 초고속 10연격 순수 찌르기 난무!
    state.player.swingTimer = 1.48;
    state.player.skillLockTimer = 1.52;
    const minDotLs = 0.32;
    const hitRangeLs = Math.max(range, 4.85);

    const dealLuminousStingStrike = (ratio, shakeAmt, isFinisher = false) => {
      if (state.mode !== 'combat' || state.player.downed) return;
      const isCritHit = Math.random() < (isFinisher ? Math.min(0.95, stats.crit + 0.15) : stats.crit);
      const rawHit = (stats.patk * (scale.phys || 0) + stats.matk * (scale.mag || 0)) * ratio;
      const strikeDmg = Math.max(1, Math.round(rawHit * (isCritHit ? 1.7 : 1.0)));
      const strikeStagger = Math.max(1, Math.round(staggerGain * ratio));
      state.shakeTimer = Math.max(state.shakeTimer || 0, shakeAmt);

      if (state.combatType === 'dungeon') {
        const hitMobs = state.mobs.filter((m) => {
          if (!m || m.hp <= 0) return false;
          const mobRadius = m.isMidBoss ? 0.84 : 0.56;
          return isTargetInAimCone(m.x, m.z, aimX, aimZ, hitRangeLs, minDotLs, mobRadius);
        });
        hitMobs.forEach((m) =>
          damageMob(m, strikeDmg, isCritHit, strikeStagger, dmgType, calcElementalCombatResult(stats.weaponElement, stats.petElement, m.element || 'none', stats.elementPowers))
        );
      } else if (state.combatType === 'boss' && state.boss) {
        for (let ti = state.totems.length - 1; ti >= 0; ti--) {
          const t = state.totems[ti];
          if (isTargetInAimCone(t.x, t.z, aimX, aimZ, hitRangeLs, minDotLs, 0.65)) {
            t.hp -= strikeDmg;
            spawnFloatingText(`-${strikeDmg}`, t.x, t.z, '#e879f9');
            if (t.hp <= 0) {
              onTotemDestroyedAt(ti);
            }
          }
        }
        if (state.mobs.length > 0) {
          state.mobs.filter((m) => m && m.hp > 0 && isTargetInAimCone(m.x, m.z, aimX, aimZ, hitRangeLs, minDotLs, 0.84)).forEach((m) =>
            damageMob(m, strikeDmg, isCritHit, strikeStagger, dmgType, calcElementalCombatResult(stats.weaponElement, stats.petElement, m.element || 'none', stats.elementPowers))
          );
        }
        if (state.boss && state.boss.hp > 0 && !((state.boss.stealthTimer || 0) > 0 || state.boss.isStealthed) && isTargetInAimCone(state.boss.x, state.boss.z, aimX, aimZ, hitRangeLs, minDotLs, 1.35)) {
          const elemInfo = calcElementalCombatResult(stats.weaponElement, stats.petElement, state.boss.element || 'none', stats.elementPowers);
          let finalDmg = Math.max(1, Math.round(strikeDmg * elemInfo.mult));
          if (state.totems.some((t) => !t.isF8Flower && !t.isF9Keg && !t.isF10Phylactery)) finalDmg = Math.round(finalDmg * 0.25);
          if (state.boss.staggeredTimer > 0) finalDmg = Math.round(finalDmg * 1.45);
          applyBossDamage(finalDmg, isCritHit, false, strikeStagger, dmgType, elemInfo);
          channel.postMessage({ room: state.roomCode, sender: save.name, type: 'boss_dmg', amount: finalDmg });
        }
      } else if (state.combatType === 'duel') {
        applyDuelStrike({ ratio, shake: shakeAmt, hitRange: hitRangeLs, minDot: minDotLs, critBonus: isFinisher ? 0.15 : 0 });
      }
    };

    // === ACT 1 (0.04s & 0.18s): Backstep Energy Gathering VFX ===
    const chargeX = px0 - aimX * 0.58;
    const chargeZ = pz0 - aimZ * 0.58;
    state.pendingSkillEvents.push(
      {
        delay: 0.04,
        fn: () => {
          combatVfx.spawnSkillWave({ x: chargeX, z: chargeZ, color: 0xf472b6, maxRadius: 2.1, duration: 0.30 });
          combatVfx.spawnHitSparks({ x: chargeX - rightX * 0.35, y: 1.05, z: chargeZ - rightZ * 0.35, color: 0xf9a8d4, count: 8 });
        }
      },
      {
        delay: 0.18,
        fn: () => {
          combatVfx.spawnSkillWave({ x: chargeX, z: chargeZ, color: 0xe879f9, maxRadius: 1.45, duration: 0.20 });
          combatVfx.spawnHitSparks({ x: chargeX - rightX * 0.25, y: 1.12, z: chargeZ - rightZ * 0.25, color: 0xffffff, count: 10 });
        }
      }
    );

    // === ACT 2 (0.36s ~ 1.26s): 10 Blistering Pure Piercing Thrusts (0.10s cadence × 10!) ===
    const tenThrusts = [
      // (side0, side1, y0, y1, endFwd, col, w, rings, rRad, ratio, shake)
      [-0.24, -0.56, 1.32, 1.56, 4.45, 0xf472b6, 0.38, 3, 0.56, 0.075, 0.06],
      [ 0.24,  0.56, 1.32, 1.56, 4.55, 0xe879f9, 0.38, 3, 0.56, 0.075, 0.06],
      [-0.30, -0.72, 1.02, 1.08, 4.65, 0xfda4af, 0.40, 3, 0.60, 0.075, 0.07],
      [ 0.30,  0.72, 1.02, 1.08, 4.75, 0xf472b6, 0.40, 3, 0.60, 0.075, 0.07],
      [-0.18, -0.38, 0.84, 0.72, 4.85, 0xe879f9, 0.42, 4, 0.64, 0.075, 0.07],
      [ 0.18,  0.38, 0.84, 0.72, 4.95, 0xfde047, 0.42, 4, 0.64, 0.075, 0.08],
      [-0.26, -0.60, 1.46, 1.72, 5.05, 0xf472b6, 0.46, 4, 0.68, 0.075, 0.08],
      [ 0.26,  0.60, 1.46, 1.72, 5.15, 0xe879f9, 0.46, 4, 0.68, 0.075, 0.09],
      [-0.14, -0.26, 1.18, 1.24, 5.30, 0xfda4af, 0.52, 5, 0.76, 0.075, 0.10],
      [ 0.00,  0.00, 1.14, 1.20, 6.40, 0xe879f9, 0.92, 8, 1.22, 0.325, 0.24]  // 10th Finisher!
    ];

    tenThrusts.forEach((cfg, idx) => {
      const [s0, s1, y0, y1, endFwd, col, w, rings, rRad, ratio, shake] = cfg;
      const isLast = idx === 9;
      const delay = 0.36 + idx * 0.10;
      const hitDelay = delay + (isLast ? 0.045 : 0.032);
      const startFwd = 0.25 + idx * 0.11;
      const sx = px0 + aimX * startFwd + rightX * s0;
      const sz = pz0 + aimZ * startFwd + rightZ * s0;
      const ex = px0 + aimX * endFwd + rightX * s1;
      const ez = pz0 + aimZ * endFwd + rightZ * s1;
      const midX = px0 + aimX * (endFwd * 0.58) + rightX * (s1 * 0.55);
      const midZ = pz0 + aimZ * (endFwd * 0.58) + rightZ * (s1 * 0.55);

      state.pendingSkillEvents.push(
        {
          delay,
          fn: () => {
            combatVfx.spawnSaoSwordTrail({
              startX: sx, startZ: sz, startY: y0,
              endX: ex, endZ: ez, endY: y1,
              glowColor: col, coreColor: 0xffffff,
              width: w, ringCount: rings, ringRadius: rRad,
              duration: isLast ? 0.96 : 0.46,
              drawDuration: isLast ? 0.09 : 0.055,
              flashScale: isLast ? 3.5 : 1.9
            });
            if (isLast) {
              // Long lingering razor-pink piercing afterimage needle on 10th thrust!
              combatVfx.spawnSaoSwordTrail({
                startX: sx - aimX * 0.35, startZ: sz - aimZ * 0.35, startY: y0 + 0.06,
                endX: px0 + aimX * 7.20, endZ: pz0 + aimZ * 7.20, endY: y1 + 0.08,
                glowColor: 0xf472b6, coreColor: 0xffffff,
                width: 0.32, ringCount: 0, ringRadius: 0.5,
                duration: 1.25, drawDuration: 0.12, flashScale: 0
              });
            }
          }
        },
        {
          delay: hitDelay,
          fn: () => {
            combatVfx.spawnHitSparks({
              x: midX, y: y1, z: midZ,
              color: isLast ? 0xfef08a : col,
              count: isLast ? 16 : 6
            });
            if (isLast) {
              combatVfx.spawnSkillWave({ x: midX, z: midZ, color: 0xe879f9, maxRadius: 4.3, duration: 0.46 });
              combatVfx.spawnSkillWave({ x: midX, z: midZ, color: 0xf472b6, maxRadius: 2.9, duration: 0.32 });
            }
            dealLuminousStingStrike(ratio, shake, isLast);
          }
        }
      );
    });
    return;
  } else if (sid === 'star_splash') {
    // 레이피어 4번 [스타 스플래시 (Star Splash)] v21.40:
    // ① 초고속 쿼드러플 4연속 찌르기(0.00..0.44s) -> ② 좌우로 파고들며 거대 5각 별(★) 5획 순차 그리기(0.44..1.14s) -> ③ 중심 관통 "파악~!" 8방향 성광 폭발 & 잔상(1.20s)!
    state.player.swingTimer = 1.56;
    state.player.skillLockTimer = 1.60;
    const cx = px0 + aimX * 2.75;
    const cz = pz0 + aimZ * 2.75;
    const minDotSs = 0.06;
    const hitRangeSs = Math.max(range, 4.65);

    const dealStarSplashStrike = (ratio, shakeAmt, isFinisher = false) => {
      if (state.mode !== 'combat' || state.player.downed) return;
      const isCritHit = Math.random() < (isFinisher ? Math.min(0.95, stats.crit + 0.15) : stats.crit);
      const rawHit = (stats.patk * (scale.phys || 0) + stats.matk * (scale.mag || 0)) * ratio;
      const strikeDmg = Math.max(1, Math.round(rawHit * (isCritHit ? 1.7 : 1.0)));
      const strikeStagger = Math.max(1, Math.round(staggerGain * ratio));
      state.shakeTimer = Math.max(state.shakeTimer || 0, shakeAmt);

      if (state.combatType === 'dungeon') {
        const hitMobs = state.mobs.filter((m) => {
          if (!m || m.hp <= 0) return false;
          const mobRadius = m.isMidBoss ? 0.85 : 0.56;
          return isFinisher
            ? Math.hypot(m.x - cx, m.z - cz) <= 4.55
            : isTargetInAimCone(m.x, m.z, aimX, aimZ, hitRangeSs, minDotSs, mobRadius);
        });
        hitMobs.forEach((m) =>
          damageMob(m, strikeDmg, isCritHit, strikeStagger, dmgType, calcElementalCombatResult(stats.weaponElement, stats.petElement, m.element || 'none', stats.elementPowers))
        );
      } else if (state.combatType === 'boss' && state.boss) {
        for (let ti = state.totems.length - 1; ti >= 0; ti--) {
          const t = state.totems[ti];
          if (isTargetInAimCone(t.x, t.z, aimX, aimZ, hitRangeSs, minDotSs, 0.68)) {
            t.hp -= strikeDmg;
            spawnFloatingText(`-${strikeDmg}`, t.x, t.z, '#e879f9');
            if (t.hp <= 0) {
              onTotemDestroyedAt(ti);
            }
          }
        }
        if (state.mobs.length > 0) {
          state.mobs.filter((m) => m && m.hp > 0 && isTargetInAimCone(m.x, m.z, aimX, aimZ, hitRangeSs, minDotSs, 0.85)).forEach((m) =>
            damageMob(m, strikeDmg, isCritHit, strikeStagger, dmgType, calcElementalCombatResult(stats.weaponElement, stats.petElement, m.element || 'none', stats.elementPowers))
          );
        }
        if (state.boss && state.boss.hp > 0 && !((state.boss.stealthTimer || 0) > 0 || state.boss.isStealthed) && isTargetInAimCone(state.boss.x, state.boss.z, aimX, aimZ, hitRangeSs, minDotSs, 1.42)) {
          const elemInfo = calcElementalCombatResult(stats.weaponElement, stats.petElement, state.boss.element || 'none', stats.elementPowers);
          let finalDmg = Math.max(1, Math.round(strikeDmg * elemInfo.mult));
          if (state.totems.some((t) => !t.isF8Flower && !t.isF9Keg && !t.isF10Phylactery)) finalDmg = Math.round(finalDmg * 0.25);
          if (state.boss.staggeredTimer > 0) finalDmg = Math.round(finalDmg * 1.45);
          applyBossDamage(finalDmg, isCritHit, false, strikeStagger, dmgType, elemInfo);
          channel.postMessage({ room: state.roomCode, sender: save.name, type: 'boss_dmg', amount: finalDmg });
        }
      } else if (state.combatType === 'duel') {
        applyDuelStrike({
          ratio, shake: shakeAmt, hitRange: hitRangeSs, minDot: minDotSs,
          centerX: cx, centerZ: cz, circleRadius: isFinisher ? 4.4 : 0, critBonus: isFinisher ? 0.15 : 0
        });
      }
    };

    // === ACT 1 (0.00..0.44s): Quadruple-Pain Style 4-Hit Blazing Rapier Thrust Opening ===
    const openThrusts = [
      { delay: 0.03, hitDelay: 0.06, sFwd: 0.35, eFwd: 4.15, s0: -0.22, s1: -0.42, y0: 1.24, y1: 1.42, col: 0xf472b6 },
      { delay: 0.14, hitDelay: 0.17, sFwd: 0.55, eFwd: 4.30, s0:  0.22, s1:  0.42, y0: 1.24, y1: 1.42, col: 0xfda4af },
      { delay: 0.25, hitDelay: 0.28, sFwd: 0.78, eFwd: 4.45, s0: -0.18, s1: -0.34, y0: 0.94, y1: 0.88, col: 0xe879f9 },
      { delay: 0.36, hitDelay: 0.39, sFwd: 0.95, eFwd: 4.65, s0:  0.00, s1:  0.00, y0: 1.12, y1: 1.18, col: 0xf472b6 }
    ];
    openThrusts.forEach((th) => {
      const sx = px0 + aimX * th.sFwd + rightX * th.s0;
      const sz = pz0 + aimZ * th.sFwd + rightZ * th.s0;
      const ex = px0 + aimX * th.eFwd + rightX * th.s1;
      const ez = pz0 + aimZ * th.eFwd + rightZ * th.s1;
      state.pendingSkillEvents.push(
        {
          delay: th.delay,
          fn: () => {
            combatVfx.spawnSaoSwordTrail({
              startX: sx, startZ: sz, startY: th.y0,
              endX: ex, endZ: ez, endY: th.y1,
              glowColor: th.col, coreColor: 0xffffff,
              width: 0.44, ringCount: 4, ringRadius: 0.64,
              duration: 0.46, drawDuration: 0.065, flashScale: 2.0
            });
          }
        },
        {
          delay: th.hitDelay,
          fn: () => {
            combatVfx.spawnHitSparks({ x: (sx + ex) * 0.55, y: th.y1, z: (sz + ez) * 0.55, color: th.col, count: 6 });
            dealStarSplashStrike(0.07, 0.07, false);
          }
        }
      );
    });

    // === ACT 2 (0.44..1.14s): 5-Stroke Giant Glowing 5-Pointed Star (★) Drawn Stroke-by-Stroke! ===
    // 5 pentagram vertices tilted cleanly toward the 53° combat camera so ★ reads HUGE & unmistakable!
    const rSide = 2.15;
    const rFwd = 1.65;
    const yMid = 1.32;
    const rY = 0.96;
    const starVerts = [0, 1, 2, 3, 4].map((k) => {
      const a = (k * Math.PI * 2) / 5;
      const u = Math.sin(a); // + = Left, - = Right
      const v = Math.cos(a); // + = Far/Up, - = Near/Down
      return {
        x: cx + rightX * (u * rSide) + aimX * (v * rFwd),
        z: cz + rightZ * (u * rSide) + aimZ * (v * rFwd),
        y: Math.max(0.30, yMid + v * rY)
      };
    });
    const extendStarEdge = (pa, pb, pad) => {
      const dx = pb.x - pa.x, dy = pb.y - pa.y, dz = pb.z - pa.z;
      const L = Math.max(0.01, Math.hypot(dx, dy, dz));
      const ux = dx / L, uy = dy / L, uz = dz / L;
      return {
        sx: pa.x - ux * pad, sy: Math.max(0.20, pa.y - uy * pad), sz: pa.z - uz * pad,
        ex: pb.x + ux * pad, ey: Math.max(0.20, pb.y + uy * pad), ez: pb.z + uz * pad
      };
    };

    // Continuous classic 5-stroke ★ sequence: V2->V0, V0->V3, V3->V1, V1->V4, V4->V2!
    const starStrokes = [
      { delay: 0.46, hitDelay: 0.52, a: starVerts[2], b: starVerts[0], dur: 1.06, col: 0xfda4af },
      { delay: 0.60, hitDelay: 0.66, a: starVerts[0], b: starVerts[3], dur: 0.92, col: 0xf472b6 },
      { delay: 0.74, hitDelay: 0.80, a: starVerts[3], b: starVerts[1], dur: 0.78, col: 0xfde047 },
      { delay: 0.88, hitDelay: 0.94, a: starVerts[1], b: starVerts[4], dur: 0.64, col: 0xf472b6 },
      { delay: 1.02, hitDelay: 1.08, a: starVerts[4], b: starVerts[2], dur: 0.52, col: 0xe879f9 }
    ];
    starStrokes.forEach((st) => {
      const seg = extendStarEdge(st.a, st.b, 0.34);
      state.pendingSkillEvents.push(
        {
          delay: st.delay,
          fn: () => {
            combatVfx.spawnSaoSwordTrail({
              startX: seg.sx, startZ: seg.sz, startY: seg.sy,
              endX: seg.ex, endZ: seg.ez, endY: seg.ey,
              glowColor: st.col, coreColor: 0xffffff,
              width: 0.66, ringCount: 3, ringRadius: 0.78,
              duration: st.dur, drawDuration: 0.11, flashScale: 2.3
            });
          }
        },
        {
          delay: st.hitDelay,
          fn: () => {
            combatVfx.spawnHitSparks({
              x: (st.a.x + st.b.x) * 0.5,
              y: (st.a.y + st.b.y) * 0.5,
              z: (st.a.z + st.b.z) * 0.5,
              color: st.col,
              count: 8
            });
            dealStarSplashStrike(0.09, 0.10, false);
          }
        }
      );
    });

    // === ACT 3 (1.18s): CLIMAX "파악~!" STAR SPLASH DETONATION! ===
    state.pendingSkillEvents.push(
      {
        delay: 1.18,
        fn: () => {
          // 1) Blazing central piercing beam straight through the heart of the glowing ★!
          combatVfx.spawnSaoSwordTrail({
            startX: px0 + aimX * 0.4, startZ: pz0 + aimZ * 0.4, startY: 1.18,
            endX: px0 + aimX * 6.2, endZ: pz0 + aimZ * 6.2, endY: 1.32,
            glowColor: 0xf472b6, coreColor: 0xffffff,
            width: 0.96, ringCount: 7, ringRadius: 1.25,
            duration: 0.95, drawDuration: 0.12, flashScale: 3.6
          });
        }
      },
      {
        delay: 1.24,
        fn: () => {
          // 2) "파악~!" 8-way radial Star Splash light lances bursting outward from the star center!
          const rayLen = 4.25;
          const rayCols = [0xf472b6, 0xfda4af, 0xfde047, 0xe879f9];
          for (let k = 0; k < 4; k++) {
            const ang = rotY + (k * Math.PI) / 4;
            const dx = Math.sin(ang) * rayLen;
            const dz = Math.cos(ang) * rayLen;
            const yTilt = (k % 2 === 0 ? 0.42 : -0.32);
            // Thick explosive starburst ray
            combatVfx.spawnSaoSwordTrail({
              startX: cx - dx, startZ: cz - dz, startY: 1.22 - yTilt,
              endX: cx + dx, endZ: cz + dz, endY: 1.22 + yTilt,
              glowColor: rayCols[k], coreColor: 0xffffff,
              width: 0.88, ringCount: 3, ringRadius: 0.86,
              duration: 1.12, drawDuration: 0.13, expandFromCenter: true, flashScale: 2.9
            });
            // Long razor-thin lingering starlight afterimage streak!
            combatVfx.spawnSaoSwordTrail({
              startX: cx - dx * 1.24, startZ: cz - dz * 1.24, startY: 1.36 - yTilt * 0.8,
              endX: cx + dx * 1.24, endZ: cz + dz * 1.24, endY: 1.36 + yTilt * 0.8,
              glowColor: k % 2 === 0 ? 0xf9a8d4 : 0xfef08a, coreColor: 0xffffff,
              width: 0.30, ringCount: 0, ringRadius: 0.45,
              duration: 1.48, drawDuration: 0.18, expandFromCenter: true, flashScale: 0
            });
          }
          // 3) All 5 star tips erupt in sparks + giant triple Star Splash shockwave rings!
          starVerts.forEach((vt) => {
            combatVfx.spawnHitSparks({ x: vt.x, y: vt.y, z: vt.z, color: 0xfef08a, count: 7 });
          });
          combatVfx.spawnSkillWave({ x: cx, z: cz, color: 0xf472b6, maxRadius: 5.6, duration: 0.56 });
          combatVfx.spawnSkillWave({ x: cx, z: cz, color: 0xfda4af, maxRadius: 4.2, duration: 0.44 });
          combatVfx.spawnSkillWave({ x: cx, z: cz, color: 0xffffff, maxRadius: 2.8, duration: 0.30 });
          dealStarSplashStrike(0.27, 0.28, true);
        }
      }
    );
    return;
  } else if (sid === 'shadow_stitch') {
    // 단검 1번 [그림자 습격]: 웅크린 그림자 급습 + 보라 이중 관통 잔상 (2연타)
    state.player.swingTimer = 0.56;
    state.player.skillLockTimer = 0.58;
    startSkillLunge(2.95, 0.18, 0.42);
    const ex = px0 + aimX * 4.1, ez = pz0 + aimZ * 4.1;
    combatVfx.spawnSkillWave({ x: px0, z: pz0, color: 0x7e22ce, maxRadius: 2.4, duration: 0.30 });
    state.pendingSkillEvents.push(
      {
        delay: 0.12,
        fn: () => {
          combatVfx.spawnSaoSwordTrail({
            startX: px0 - aimX * 0.4 + rightX * 0.24, startZ: pz0 - aimZ * 0.4 + rightZ * 0.24, y: 1.02,
            endX: ex + rightX * 0.16, endZ: ez + rightZ * 0.16,
            glowColor: 0xa855f7, coreColor: 0xffffff, width: 0.56, ringCount: 5, ringRadius: 0.82, duration: 0.48, drawDuration: 0.11, flashScale: 2.3
          });
          dealSkillAreaStrike({ ratio: 0.35, shake: 0.10, hitRange: 4.1, minDot: 0.22 });
        }
      },
      {
        delay: 0.24,
        fn: () => {
          const cx = px0 + aimX * 2.8, cz = pz0 + aimZ * 2.8;
          combatVfx.spawnSaoSwordTrail({
            startX: cx - rightX * 1.5, startZ: cz - rightZ * 1.5, startY: 1.55,
            endX: cx + rightX * 1.5, endZ: cz + rightZ * 1.5, endY: 0.55,
            glowColor: 0xc084fc, coreColor: 0xffffff, width: 0.62, ringCount: 4, ringRadius: 0.72, duration: 0.48, drawDuration: 0.10, flashScale: 2.6
          });
          combatVfx.spawnHitSparks({ x: cx, y: 1.05, z: cz, color: 0xd8b4fe, count: 10 });
          dealSkillAreaStrike({ ratio: 0.65, shake: 0.16, hitRange: 4.2, minDot: 0.18, critBonus: 0.10 });
        }
      }
    );
    return;
  } else if (sid === 'venom_fang') {
    // 단검 2번 [맹독 송곳니]: 네온 에메랄드 3연격 독아 참격
    state.player.swingTimer = 0.70;
    state.player.skillLockTimer = 0.74;
    const cx = px0 + aimX * 2.05, cz = pz0 + aimZ * 2.05;
    const vf = [
      { t: 0.09, hit: 0.15, a: [cx + rightX * 1.55, cz + rightZ * 1.55, 1.55], b: [cx - rightX * 1.55, cz - rightZ * 1.55, 0.75], col: 0x22c55e, w: 0.52, r: 0.28, sh: 0.09 },
      { t: 0.30, hit: 0.36, a: [cx - rightX * 1.55, cz - rightZ * 1.55, 1.55], b: [cx + rightX * 1.55, cz + rightZ * 1.55, 0.75], col: 0x4ade80, w: 0.56, r: 0.28, sh: 0.10 },
      { t: 0.50, hit: 0.56, a: [cx - aimX * 0.4, cz - aimZ * 0.4, 0.25], b: [cx + aimX * 0.8, cz + aimZ * 0.8, 2.55], col: 0x10b981, w: 0.72, r: 0.44, sh: 0.17 }
    ];
    vf.forEach((f, idx) => {
      state.pendingSkillEvents.push(
        {
          delay: f.t,
          fn: () => {
            combatVfx.spawnSaoSwordTrail({
              startX: f.a[0], startZ: f.a[1], startY: f.a[2],
              endX: f.b[0], endZ: f.b[1], endY: f.b[2],
              glowColor: f.col, coreColor: 0xecfdf5, width: f.w, ringCount: idx === 2 ? 5 : 3, ringRadius: idx === 2 ? 0.88 : 0.62,
              duration: idx === 2 ? 0.68 : 0.50, drawDuration: 0.11, flashScale: idx === 2 ? 2.8 : 2.0
            });
          }
        },
        {
          delay: f.hit,
          fn: () => {
            combatVfx.spawnHitSparks({ x: cx, y: 1.05, z: cz, color: 0x4ade80, count: idx === 2 ? 12 : 7 });
            if (idx === 2) combatVfx.spawnSkillWave({ x: cx, z: cz, color: 0x22c55e, maxRadius: 3.1, duration: 0.36 });
            dealSkillAreaStrike({ ratio: f.r, shake: f.sh, hitRange: 3.35, minDot: 0.15, critBonus: 0.12 });
          }
        }
      );
    });
    return;
  } else if (sid === 'rapid_bite') {
    // 단검 3번 [래피드 바이트] NEW!: 단검 찌르기 6회 초고속 연속 난무!
    state.player.swingTimer = 0.70;
    state.player.skillLockTimer = 0.72;
    const bites = [
      [-0.36, 1.25, 0xa855f7, 0.36, 0.11, 0.06],
      [ 0.36, 1.28, 0xf43f5e, 0.36, 0.11, 0.06],
      [-0.44, 0.92, 0xc084fc, 0.40, 0.11, 0.07],
      [ 0.44, 0.96, 0xfb7185, 0.40, 0.11, 0.07],
      [-0.22, 1.44, 0xa855f7, 0.44, 0.11, 0.08],
      [ 0.00, 1.12, 0xf43f5e, 0.78, 0.45, 0.20]
    ];
    bites.forEach(([side, y, col, w, r, sh], idx) => {
      const isLast = idx === 5;
      const delay = 0.04 + idx * 0.11;
      const sx = px0 + aimX * (0.25 + idx * 0.16) + rightX * (side * 0.5);
      const sz = pz0 + aimZ * (0.25 + idx * 0.16) + rightZ * (side * 0.5);
      const ex = px0 + aimX * (isLast ? 4.35 : 3.35) + rightX * side;
      const ez = pz0 + aimZ * (isLast ? 4.35 : 3.35) + rightZ * side;
      state.pendingSkillEvents.push(
        {
          delay,
          fn: () => {
            combatVfx.spawnSaoSwordTrail({
              startX: sx, startZ: sz, startY: y, endX: ex, endZ: ez, endY: y + 0.06,
              glowColor: col, coreColor: 0xffffff, width: w, ringCount: isLast ? 6 : 3, ringRadius: isLast ? 0.96 : 0.56,
              duration: isLast ? 0.72 : 0.42, drawDuration: isLast ? 0.09 : 0.06, flashScale: isLast ? 3.1 : 1.9
            });
          }
        },
        {
          delay: delay + 0.04,
          fn: () => {
            const mx = (sx + ex) * 0.58, mz = (sz + ez) * 0.58;
            combatVfx.spawnHitSparks({ x: mx, y, z: mz, color: col, count: isLast ? 14 : 6 });
            if (isLast) combatVfx.spawnSkillWave({ x: mx, z: mz, color: 0xf43f5e, maxRadius: 3.4, duration: 0.38 });
            dealSkillAreaStrike({ ratio: r, shake: sh, hitRange: 3.85, minDot: 0.22, critBonus: isLast ? 0.18 : 0.08 });
          }
        }
      );
    });
    return;
  } else if (sid === 'crimson_dance') {
    // 단검 4번 [혈영 난무] v21.45: 날카로운 3D 진홍·보라 초승달 칼날 회오리 + 접선 고속 검광 섬광 (4연타 광역)
    state.player.swingTimer = 1.00;
    state.player.skillLockTimer = 1.04;
    [0.12, 0.34, 0.56, 0.78].forEach((delay, idx) => {
      const isLast = idx === 3;
      const cx = px0 + aimX * (0.65 + idx * 0.35), cz = pz0 + aimZ * (0.65 + idx * 0.35);
      state.pendingSkillEvents.push({
        delay,
        fn: () => {
          const priCol = idx % 2 === 0 ? 0xe11d48 : 0xa855f7;
          const secCol = idx % 2 === 0 ? 0xa855f7 : 0xf43f5e;
          combatVfx.spawnSlashArc({
            x: cx, z: cz, y: 0.96 + (idx % 2) * 0.22,
            rotY: rotY + idx * 1.75,
            color: priCol, secondaryColor: secCol,
            radius: isLast ? 3.55 : 2.95,
            tilt: (idx % 2 === 0 ? 0.28 : -0.28),
            spinArc: isLast ? 4.4 : 3.8,
            duration: isLast ? 0.44 : 0.36,
            doubleCross: true
          });
          // Sharp tangential razor wind-slashes whipping off the spin perimeter!
          const tanCount = isLast ? 3 : 2;
          for (let k = 0; k < tanCount; k++) {
            const a = rotY + idx * 1.3 + (k * Math.PI * 2) / tanCount;
            const rTan = isLast ? 2.15 : 1.75;
            const pxT = cx + Math.cos(a) * rTan, pzT = cz + Math.sin(a) * rTan;
            const txV = -Math.sin(a) * 1.65, tzV = Math.cos(a) * 1.65;
            combatVfx.spawnSaoSwordTrail({
              startX: pxT - txV, startZ: pzT - tzV, startY: 0.85 + k * 0.28,
              endX: pxT + txV, endZ: pzT + tzV, endY: 1.25 - k * 0.16,
              glowColor: k % 2 === 0 ? priCol : secCol, coreColor: 0xffffff,
              width: isLast ? 0.42 : 0.30, ringCount: 1, ringRadius: 0.45,
              duration: 0.42, drawDuration: 0.08, flashScale: isLast ? 2.0 : 0
            });
          }
          combatVfx.spawnSkillWave({ x: cx, z: cz, color: priCol, maxRadius: isLast ? 4.1 : 3.0, duration: 0.36 });
          combatVfx.spawnHitSparks({ x: cx, y: 1.05, z: cz, color: isLast ? 0xfda4af : 0xd8b4fe, count: isLast ? 14 : 8 });
          dealSkillAreaStrike({ ratio: isLast ? 0.40 : 0.20, shake: isLast ? 0.20 : 0.10, centerX: cx, centerZ: cz, circleRadius: isLast ? 3.8 : 3.2, critBonus: 0.12 });
        }
      });
    });
    return;
  } else if (sid === 'phantom_assassinate') {
    // 단검 5번 [팬텀 암살]: 뒤로 숨어 순간 급습 -> 1획(\) + 2획(/) 거대 X자 각인 -> 붉은 보라 X 폭발!
    state.player.swingTimer = 1.10;
    state.player.skillLockTimer = 1.14;
    const cx = px0 + aimX * 2.55, cz = pz0 + aimZ * 2.55, s = 2.15;
    state.pendingSkillEvents.push(
      {
        delay: 0.05,
        fn: () => {
          combatVfx.spawnSkillWave({ x: px0 - aimX * 0.5, z: pz0 - aimZ * 0.5, color: 0x7e22ce, maxRadius: 2.2, duration: 0.26 });
        }
      },
      {
        delay: 0.22,
        fn: () => {
          combatVfx.spawnSaoSwordTrail({
            startX: cx - rightX * s, startZ: cz - rightZ * s, startY: 2.55,
            endX: cx + rightX * s, endZ: cz + rightZ * s, endY: 0.28,
            glowColor: 0xe11d48, coreColor: 0xffffff, width: 0.76, ringCount: 5, ringRadius: 0.85,
            duration: 1.10, drawDuration: 0.14, flashScale: 2.6
          });
          dealSkillAreaStrike({ ratio: 0.25, shake: 0.13, hitRange: 4.35, minDot: 0.12, critBonus: 0.15 });
        }
      },
      {
        delay: 0.56,
        fn: () => {
          combatVfx.spawnSaoSwordTrail({
            startX: cx + rightX * s, startZ: cz + rightZ * s, startY: 2.55,
            endX: cx - rightX * s, endZ: cz - rightZ * s, endY: 0.28,
            glowColor: 0xa855f7, coreColor: 0xffffff, width: 0.80, ringCount: 5, ringRadius: 0.88,
            duration: 0.90, drawDuration: 0.14, flashScale: 2.8
          });
          dealSkillAreaStrike({ ratio: 0.25, shake: 0.15, hitRange: 4.35, minDot: 0.12, critBonus: 0.15 });
        }
      },
      {
        delay: 0.86,
        fn: () => {
          const exS = s * 1.55;
          combatVfx.spawnSaoSwordTrail({
            startX: cx - rightX * exS, startZ: cz - rightZ * exS, startY: 2.95,
            endX: cx + rightX * exS, endZ: cz + rightZ * exS, endY: 0.22,
            glowColor: 0xe11d48, coreColor: 0xffffff, width: 1.05, ringCount: 5, ringRadius: 1.10,
            duration: 1.25, drawDuration: 0.14, expandFromCenter: true, flashScale: 3.4
          });
          combatVfx.spawnSaoSwordTrail({
            startX: cx + rightX * exS, startZ: cz + rightZ * exS, startY: 2.95,
            endX: cx - rightX * exS, endZ: cz - rightZ * exS, endY: 0.22,
            glowColor: 0xa855f7, coreColor: 0xffffff, width: 1.05, ringCount: 5, ringRadius: 1.10,
            duration: 1.25, drawDuration: 0.14, expandFromCenter: true, flashScale: 3.4
          });
          combatVfx.spawnSkillWave({ x: cx, z: cz, color: 0xe11d48, maxRadius: 4.8, duration: 0.50 });
          combatVfx.spawnSkillWave({ x: cx, z: cz, color: 0xa855f7, maxRadius: 3.5, duration: 0.36 });
          combatVfx.spawnHitSparks({ x: cx, y: 1.25, z: cz, color: 0xfda4af, count: 16 });
          dealSkillAreaStrike({ ratio: 0.50, shake: 0.26, centerX: cx, centerZ: cz, circleRadius: 3.8, critBonus: 0.25 });
        }
      }
    );
    return;
  } else if (sid === 'avalanche_cleave') {
    // 대검 1번 [애벌랜치 클리브]: 높이 치켜든 대검 빙결 수직 강타!
    state.player.swingTimer = 0.82;
    state.player.skillLockTimer = 0.86;
    const tx = px0 + aimX * 2.55, tz = pz0 + aimZ * 2.55;
    state.pendingSkillEvents.push(
      {
        delay: 0.06,
        fn: () => { combatVfx.spawnHitSparks({ x: px0, y: 2.35, z: pz0, color: 0xbae6fd, count: 8 }); }
      },
      {
        delay: 0.28,
        fn: () => {
          combatVfx.spawnSaoSwordTrail({
            startX: px0 + aimX * 0.45, startZ: pz0 + aimZ * 0.45, startY: 3.85,
            endX: tx + aimX * 0.75, endZ: tz + aimZ * 0.75, endY: 0.20,
            glowColor: 0x38bdf8, coreColor: 0xffffff, width: 1.14, ringCount: 6, ringRadius: 1.22,
            duration: 0.96, drawDuration: 0.15, flashScale: 3.4
          });
          combatVfx.spawnSaoSwordTrail({
            startX: px0 + aimX * 0.6, startZ: pz0 + aimZ * 0.6, y: 0.22,
            endX: px0 + aimX * 4.5, endZ: pz0 + aimZ * 4.5,
            glowColor: 0x7dd3fc, coreColor: 0xffffff, width: 0.42, ringCount: 0, ringRadius: 0.5,
            duration: 1.15, drawDuration: 0.16, flashScale: 0
          });
        }
      },
      {
        delay: 0.36,
        fn: () => {
          combatVfx.spawnSkillWave({ x: tx, z: tz, color: 0x38bdf8, maxRadius: 4.5, duration: 0.46 });
          combatVfx.spawnSkillWave({ x: tx, z: tz, color: 0xe0f2fe, maxRadius: 2.9, duration: 0.32 });
          combatVfx.spawnHitSparks({ x: tx, y: 0.55, z: tz, color: 0xbae6fd, count: 16 });
          dealSkillAreaStrike({ ratio: 1.0, shake: 0.24, hitRange: 4.15, minDot: 0.12 });
        }
      }
    );
    return;
  } else if (sid === 'cyclone_blade') {
    // 대검 2번 [사이클론 블레이드] v21.45: 날카로운 빙청·백광 3D 대검 칼날 회오리 + 접선 섬광 궤적 (4연타 광역)
    state.player.swingTimer = 1.08;
    state.player.skillLockTimer = 1.12;
    [0.16, 0.38, 0.60, 0.82].forEach((delay, idx) => {
      const isLast = idx === 3;
      const cx = px0 + aimX * (0.45 + idx * 0.28), cz = pz0 + aimZ * (0.45 + idx * 0.28);
      state.pendingSkillEvents.push({
        delay,
        fn: () => {
          const priCol = idx % 2 === 0 ? 0x38bdf8 : 0x0ea5e9;
          const secCol = 0x67e8f9;
          combatVfx.spawnSlashArc({
            x: cx, z: cz, y: 1.04 + (idx % 2) * 0.20,
            rotY: rotY + idx * 1.65,
            color: priCol, secondaryColor: secCol,
            radius: isLast ? 4.15 : 3.55,
            tilt: idx % 2 === 0 ? 0.18 : -0.18,
            spinArc: isLast ? 4.3 : 3.7,
            duration: isLast ? 0.46 : 0.38,
            doubleCross: true
          });
          for (let k = 0; k < 2; k++) {
            const a = rotY + idx * 1.4 + k * Math.PI;
            const rTan = isLast ? 2.65 : 2.25;
            const pxT = cx + Math.cos(a) * rTan, pzT = cz + Math.sin(a) * rTan;
            const txV = -Math.sin(a) * 1.95, tzV = Math.cos(a) * 1.95;
            combatVfx.spawnSaoSwordTrail({
              startX: pxT - txV, startZ: pzT - tzV, startY: 0.95 + k * 0.35,
              endX: pxT + txV, endZ: pzT + tzV, endY: 1.25 - k * 0.20,
              glowColor: k === 0 ? 0x38bdf8 : 0x67e8f9, coreColor: 0xffffff,
              width: isLast ? 0.46 : 0.34, ringCount: 1, ringRadius: 0.52,
              duration: 0.44, drawDuration: 0.08, flashScale: isLast ? 2.2 : 0
            });
          }
          combatVfx.spawnSkillWave({ x: cx, z: cz, color: 0x38bdf8, maxRadius: isLast ? 4.7 : 3.6, duration: 0.40 });
          combatVfx.spawnHitSparks({ x: cx, y: 1.1, z: cz, color: 0xe0f2fe, count: isLast ? 14 : 7 });
          dealSkillAreaStrike({ ratio: isLast ? 0.34 : 0.22, shake: isLast ? 0.20 : 0.11, centerX: cx, centerZ: cz, circleRadius: isLast ? 4.3 : 3.6 });
        }
      });
    });
    return;
  } else if (sid === 'cascade') {
    // 대검 3번 [캐스케이드] NEW!: 1격 청광 올려베기(도약) -> 2격 황금 대지 강타 2연격!
    state.player.swingTimer = 1.04;
    state.player.skillLockTimer = 1.08;
    const cx = px0 + aimX * 2.55, cz = pz0 + aimZ * 2.55;
    state.pendingSkillEvents.push(
      {
        delay: 0.16,
        fn: () => {
          combatVfx.spawnSaoSwordTrail({
            startX: cx - aimX * 0.7 - rightX * 1.1, startZ: cz - aimZ * 0.7 - rightZ * 1.1, startY: 0.25,
            endX: cx + aimX * 0.6 + rightX * 0.7, endZ: cz + aimZ * 0.6 + rightZ * 0.7, endY: 3.45,
            glowColor: 0x38bdf8, coreColor: 0xffffff, width: 0.88, ringCount: 5, ringRadius: 1.02,
            duration: 0.78, drawDuration: 0.16, flashScale: 2.8
          });
        }
      },
      {
        delay: 0.26,
        fn: () => {
          combatVfx.spawnHitSparks({ x: cx, y: 1.65, z: cz, color: 0x7dd3fc, count: 10 });
          dealSkillAreaStrike({ ratio: 0.38, shake: 0.15, hitRange: 4.1, minDot: 0.12 });
        }
      },
      {
        delay: 0.54,
        fn: () => {
          combatVfx.spawnSaoSwordTrail({
            startX: cx - aimX * 0.4, startZ: cz - aimZ * 0.4, startY: 4.15,
            endX: cx + aimX * 0.9, endZ: cz + aimZ * 0.9, endY: 0.18,
            glowColor: 0xfbbf24, coreColor: 0xffffff, width: 1.18, ringCount: 7, ringRadius: 1.30,
            duration: 1.02, drawDuration: 0.15, flashScale: 3.6
          });
          combatVfx.spawnSaoSwordTrail({
            startX: px0 + aimX * 0.8, startZ: pz0 + aimZ * 0.8, y: 0.24,
            endX: px0 + aimX * 5.2, endZ: pz0 + aimZ * 5.2,
            glowColor: 0xf97316, coreColor: 0xfef08a, width: 0.52, ringCount: 3, ringRadius: 0.65,
            duration: 1.25, drawDuration: 0.18, flashScale: 0
          });
        }
      },
      {
        delay: 0.64,
        fn: () => {
          combatVfx.spawnSkillWave({ x: cx + aimX * 0.4, z: cz + aimZ * 0.4, color: 0xfbbf24, maxRadius: 4.9, duration: 0.48 });
          combatVfx.spawnSkillWave({ x: cx + aimX * 0.4, z: cz + aimZ * 0.4, color: 0xf97316, maxRadius: 3.4, duration: 0.36 });
          combatVfx.spawnHitSparks({ x: cx, y: 0.65, z: cz, color: 0xfef08a, count: 16 });
          dealSkillAreaStrike({ ratio: 0.62, shake: 0.26, hitRange: 4.5, minDot: 0.10, critBonus: 0.12 });
        }
      }
    );
    return;
  } else if (sid === 'earth_shatter') {
    // 대검 4번 [대지 가르기]: 높이 도약해 대검을 지면에 내리꽂으며 5갈래 용암 균열 폭파! (2연타)
    state.player.swingTimer = 1.00;
    state.player.skillLockTimer = 1.04;
    const tx = px0 + aimX * 2.1, tz = pz0 + aimZ * 2.1;
    state.pendingSkillEvents.push(
      {
        delay: 0.36,
        fn: () => {
          combatVfx.spawnSaoSwordTrail({
            startX: tx, startZ: tz, startY: 4.2, endX: tx, endZ: tz, endY: 0.16,
            glowColor: 0xf97316, coreColor: 0xfef08a, width: 1.06, ringCount: 6, ringRadius: 1.20,
            duration: 0.85, drawDuration: 0.14, flashScale: 3.3
          });
          combatVfx.spawnSkillWave({ x: tx, z: tz, color: 0xf97316, maxRadius: 4.6, duration: 0.46 });
          dealSkillAreaStrike({ ratio: 0.40, shake: 0.22, centerX: tx, centerZ: tz, circleRadius: 3.5 });
        }
      },
      {
        delay: 0.50,
        fn: () => {
          [-0.64, -0.32, 0, 0.32, 0.64].forEach((da, idx) => {
            const a = rotY + da;
            const len = idx === 2 ? 5.6 : (Math.abs(da) < 0.4 ? 5.1 : 4.6);
            combatVfx.spawnSaoSwordTrail({
              startX: tx + Math.sin(a) * 0.35, startZ: tz + Math.cos(a) * 0.35, y: 0.24,
              endX: tx + Math.sin(a) * len, endZ: tz + Math.cos(a) * len,
              glowColor: idx % 2 === 0 ? 0xf97316 : 0xef4444, coreColor: 0xfef08a,
              width: idx === 2 ? 0.84 : 0.62, ringCount: 4, ringRadius: 0.78,
              duration: 1.25, drawDuration: 0.18, flashScale: 2.5
            });
          });
          combatVfx.spawnSkillWave({ x: tx + aimX * 1.4, z: tz + aimZ * 1.4, color: 0xfacc15, maxRadius: 5.2, duration: 0.52 });
          combatVfx.spawnHitSparks({ x: tx + aimX * 1.6, y: 0.6, z: tz + aimZ * 1.6, color: 0xfb923c, count: 18 });
          dealSkillAreaStrike({ ratio: 0.60, shake: 0.26, hitRange: 5.6, minDot: 0.25 });
        }
      }
    );
    return;
  } else if (sid === 'crimson_execution') {
    // 대검 5번 [크림슨 처형]: 1격 초대형 화염 수평 휩쓸기 -> 2격 공중 도약 홍련 단두 참격 & 장거리 잔상!
    state.player.swingTimer = 1.22;
    state.player.skillLockTimer = 1.26;
    const cx = px0 + aimX * 2.65, cz = pz0 + aimZ * 2.65;
    state.pendingSkillEvents.push(
      {
        delay: 0.05,
        fn: () => { combatVfx.spawnHitSparks({ x: px0 - rightX * 0.6, y: 1.15, z: pz0 - rightZ * 0.6, color: 0xf97316, count: 9 }); }
      },
      {
        delay: 0.22,
        fn: () => {
          combatVfx.spawnSaoSwordTrail({
            startX: cx - rightX * 2.75, startZ: cz - rightZ * 2.75, y: 1.28,
            endX: cx + rightX * 2.75, endZ: cz + rightZ * 2.75,
            glowColor: 0xef4444, coreColor: 0xfef08a, width: 0.96, ringCount: 6, ringRadius: 1.08,
            duration: 0.82, drawDuration: 0.16, flashScale: 3.0
          });
          combatVfx.spawnSlashArc({ x: cx, z: cz, rotY, color: 0xf97316, radius: 3.8, tilt: 0.06, duration: 0.36 });
        }
      },
      {
        delay: 0.32,
        fn: () => { dealSkillAreaStrike({ ratio: 0.32, shake: 0.16, hitRange: 4.4, minDot: 0.08 }); }
      },
      {
        delay: 0.80,
        fn: () => {
          combatVfx.spawnSaoSwordTrail({
            startX: cx + aimX * 0.9 - rightX * 2.2, startZ: cz + aimZ * 0.9 - rightZ * 2.2, startY: 4.15,
            endX: cx - aimX * 0.5 + rightX * 2.2, endZ: cz - aimZ * 0.5 + rightZ * 2.2, endY: 0.20,
            glowColor: 0xdc2626, coreColor: 0xffffff, width: 1.32, ringCount: 8, ringRadius: 1.42,
            duration: 1.20, drawDuration: 0.16, flashScale: 3.8
          });
          combatVfx.spawnSaoSwordTrail({
            startX: cx - aimX * 1.4 - rightX * 2.8, startZ: cz - aimZ * 1.4 - rightZ * 2.8, startY: 3.4,
            endX: cx + aimX * 2.8 + rightX * 2.8, endZ: cz + aimZ * 2.8 + rightZ * 2.8, endY: 0.18,
            glowColor: 0xf97316, coreColor: 0xfef08a, width: 0.44, ringCount: 0, ringRadius: 0.5,
            duration: 1.48, drawDuration: 0.20, expandFromCenter: true, flashScale: 0
          });
        }
      },
      {
        delay: 0.90,
        fn: () => {
          combatVfx.spawnSkillWave({ x: cx, z: cz, color: 0xef4444, maxRadius: 5.5, duration: 0.54 });
          combatVfx.spawnSkillWave({ x: cx, z: cz, color: 0xf97316, maxRadius: 4.0, duration: 0.40 });
          combatVfx.spawnSkillWave({ x: cx, z: cz, color: 0xfef08a, maxRadius: 2.6, duration: 0.28 });
          combatVfx.spawnHitSparks({ x: cx, y: 1.1, z: cz, color: 0xfb923c, count: 18 });
          dealSkillAreaStrike({ ratio: 0.68, shake: 0.30, centerX: cx, centerZ: cz, circleRadius: 4.4, critBonus: 0.15 });
        }
      }
    );
    return;
  } else if (sid === 'double_circular') {
    // 이도류 1번 [더블 서큘러] v21.46: 초반 스킬에 맞게 컴팩트한 근접 범위로 조정된 쌍검 2연속 초승달 회전 베기!
    state.player.swingTimer = 0.70;
    state.player.skillLockTimer = 0.74;
    const cx1 = px0 + aimX * 1.05, cz1 = pz0 + aimZ * 1.05;
    const cx2 = px0 + aimX * 1.55, cz2 = pz0 + aimZ * 1.55;
    state.pendingSkillEvents.push(
      {
        delay: 0.13,
        fn: () => {
          combatVfx.spawnSlashArc({ x: cx1, z: cz1, y: 1.02, rotY, color: 0x38bdf8, secondaryColor: 0x818cf8, radius: 2.30, tilt: 0.26, spinArc: 3.9, duration: 0.34, doubleCross: true });
          combatVfx.spawnSkillWave({ x: cx1, z: cz1, color: 0x67e8f9, maxRadius: 2.55, duration: 0.32 });
          dealSkillAreaStrike({ ratio: 0.45, shake: 0.10, centerX: cx1, centerZ: cz1, circleRadius: 2.45 });
        }
      },
      {
        delay: 0.38,
        fn: () => {
          combatVfx.spawnSlashArc({ x: cx2, z: cz2, y: 0.98, rotY: rotY + Math.PI, color: 0x38bdf8, secondaryColor: 0xa855f7, radius: 2.65, tilt: -0.26, spinArc: 4.2, duration: 0.38, doubleCross: true });
          for (let k = 0; k < 2; k++) {
            const a = rotY + 0.55 + k * Math.PI;
            const pxT = cx2 + Math.cos(a) * 1.62, pzT = cz2 + Math.sin(a) * 1.62;
            const txV = -Math.sin(a) * 1.35, tzV = Math.cos(a) * 1.35;
            combatVfx.spawnSaoSwordTrail({
              startX: pxT - txV, startZ: pzT - tzV, startY: 0.92 + k * 0.28,
              endX: pxT + txV, endZ: pzT + tzV, endY: 1.28 - k * 0.18,
              glowColor: k === 0 ? 0x38bdf8 : 0xa855f7, coreColor: 0xffffff,
              width: 0.32, ringCount: 1, ringRadius: 0.42,
              duration: 0.38, drawDuration: 0.07, flashScale: 1.8
            });
          }
          combatVfx.spawnSkillWave({ x: cx2, z: cz2, color: 0x38bdf8, maxRadius: 3.05, duration: 0.36 });
          combatVfx.spawnHitSparks({ x: cx2, y: 1.12, z: cz2, color: 0xe0f2fe, count: 10 });
          dealSkillAreaStrike({ ratio: 0.55, shake: 0.14, centerX: cx2, centerZ: cz2, circleRadius: 2.80, critBonus: 0.08 });
        }
      }
    );
    return;
  } else if (sid === 'end_revolver') {
    // 이도류 2번 [엔드 리볼버] NEW!: 쌍검 교차 2연격 -> 공중 360° 회전 내려찍기 피니시!
    state.player.swingTimer = 0.92;
    state.player.skillLockTimer = 0.96;
    const cx = px0 + aimX * 2.35, cz = pz0 + aimZ * 2.35;
    state.pendingSkillEvents.push(
      {
        delay: 0.10,
        fn: () => {
          combatVfx.spawnSaoSwordTrail({
            startX: cx - rightX * 1.8, startZ: cz - rightZ * 1.8, startY: 0.40,
            endX: cx + rightX * 1.8, endZ: cz + rightZ * 1.8, endY: 2.35,
            glowColor: 0x60a5fa, coreColor: 0xffffff, width: 0.66, ringCount: 4, ringRadius: 0.80,
            duration: 0.66, drawDuration: 0.12, flashScale: 2.3
          });
          dealSkillAreaStrike({ ratio: 0.26, shake: 0.11, hitRange: 3.9, minDot: 0.12 });
        }
      },
      {
        delay: 0.34,
        fn: () => {
          combatVfx.spawnSaoSwordTrail({
            startX: cx + rightX * 1.8, startZ: cz + rightZ * 1.8, startY: 0.40,
            endX: cx - rightX * 1.8, endZ: cz - rightZ * 1.8, endY: 2.35,
            glowColor: 0xa855f7, coreColor: 0xffffff, width: 0.68, ringCount: 4, ringRadius: 0.82,
            duration: 0.66, drawDuration: 0.12, flashScale: 2.4
          });
          dealSkillAreaStrike({ ratio: 0.26, shake: 0.12, hitRange: 4.0, minDot: 0.12 });
        }
      },
      {
        delay: 0.62,
        fn: () => {
          combatVfx.spawnSaoSwordTrail({
            startX: cx - rightX * 0.42, startZ: cz - rightZ * 0.42, startY: 3.95,
            endX: cx - rightX * 0.42 + aimX * 0.85, endZ: cz - rightZ * 0.42 + aimZ * 0.85, endY: 0.18,
            glowColor: 0x38bdf8, coreColor: 0xffffff, width: 0.92, ringCount: 6, ringRadius: 1.05,
            duration: 0.92, drawDuration: 0.14, flashScale: 3.2
          });
          combatVfx.spawnSaoSwordTrail({
            startX: cx + rightX * 0.42, startZ: cz + rightZ * 0.42, startY: 3.95,
            endX: cx + rightX * 0.42 + aimX * 0.85, endZ: cz + rightZ * 0.42 + aimZ * 0.85, endY: 0.18,
            glowColor: 0xa855f7, coreColor: 0xffffff, width: 0.92, ringCount: 6, ringRadius: 1.05,
            duration: 0.92, drawDuration: 0.14, flashScale: 3.2
          });
        }
      },
      {
        delay: 0.72,
        fn: () => {
          combatVfx.spawnSkillWave({ x: cx + aimX * 0.4, z: cz + aimZ * 0.4, color: 0x38bdf8, maxRadius: 4.6, duration: 0.46 });
          combatVfx.spawnSkillWave({ x: cx + aimX * 0.4, z: cz + aimZ * 0.4, color: 0xa855f7, maxRadius: 3.2, duration: 0.34 });
          combatVfx.spawnHitSparks({ x: cx, y: 0.9, z: cz, color: 0xe0f2fe, count: 16 });
          dealSkillAreaStrike({ ratio: 0.48, shake: 0.24, centerX: cx, centerZ: cz, circleRadius: 4.0, critBonus: 0.15 });
        }
      }
    );
    return;
  } else if (sid === 'phantom_rush') {
    // 이도류 3번 [팬텀 러시 (Phantom Rush)] v21.46 전면 리뉴얼 — "그림자 일섬 → 배후 역회전 절단 → 지연 잔상 3연쇄 폭파"!
    state.player.swingTimer = 1.02;
    state.player.skillLockTimer = 1.06;
    const midX = px0 + aimX * 2.15, midZ = pz0 + aimZ * 2.15;
    const farX = px0 + aimX * 3.45, farZ = pz0 + aimZ * 3.45;
    state.pendingSkillEvents.push(
      {
        delay: 0.04,
        fn: () => {
          combatVfx.spawnSkillWave({ x: px0 - aimX * 0.45, z: pz0 - aimZ * 0.45, color: 0x7c3aed, maxRadius: 2.0, duration: 0.24 });
          combatVfx.spawnHitSparks({ x: px0 - aimX * 0.45, y: 0.95, z: pz0 - aimZ * 0.45, color: 0xc084fc, count: 8 });
        }
      },
      {
        delay: 0.17,
        fn: () => {
          combatVfx.spawnSaoSwordTrail({
            startX: px0 - aimX * 0.45, startZ: pz0 - aimZ * 0.45, y: 1.04,
            endX: px0 + aimX * 4.85, endZ: pz0 + aimZ * 4.85,
            glowColor: 0x7c3aed, coreColor: 0xffffff,
            width: 0.78, ringCount: 7, ringRadius: 0.98,
            duration: 0.72, drawDuration: 0.12, flashScale: 2.9
          });
          combatVfx.spawnSaoSwordTrail({
            startX: px0 - aimX * 0.45, startZ: pz0 - aimZ * 0.45, y: 1.10,
            endX: px0 + aimX * 5.35, endZ: pz0 + aimZ * 5.35,
            glowColor: 0x38bdf8, coreColor: 0xe0f2fe,
            width: 0.28, ringCount: 0, ringRadius: 0.45,
            duration: 0.96, drawDuration: 0.14, flashScale: 0
          });
          combatVfx.spawnHitSparks({ x: midX, y: 1.08, z: midZ, color: 0x67e8f9, count: 10 });
          dealSkillAreaStrike({ ratio: 0.22, shake: 0.12, hitRange: 4.85, minDot: 0.25 });
        }
      },
      {
        delay: 0.38,
        fn: () => {
          combatVfx.spawnSlashArc({
            x: farX - aimX * 0.7, z: farZ - aimZ * 0.7, y: 1.08,
            rotY: rotY + Math.PI,
            color: 0xa855f7, secondaryColor: 0x38bdf8,
            radius: 3.15, tilt: 0.32, spinArc: 4.2,
            duration: 0.38, doubleCross: true
          });
          combatVfx.spawnHitSparks({ x: midX, y: 1.20, z: midZ, color: 0xd8b4fe, count: 10 });
          dealSkillAreaStrike({ ratio: 0.26, shake: 0.14, centerX: midX, centerZ: midZ, circleRadius: 3.3 });
        }
      },
      {
        delay: 0.64,
        fn: () => {
          const exS = 3.15;
          combatVfx.spawnSaoSwordTrail({
            startX: midX - rightX * exS, startZ: midZ - rightZ * exS, startY: 2.75,
            endX: midX + rightX * exS, endZ: midZ + rightZ * exS, endY: 0.26,
            glowColor: 0xa855f7, coreColor: 0xffffff,
            width: 0.96, ringCount: 5, ringRadius: 1.05,
            duration: 1.15, drawDuration: 0.12, expandFromCenter: true, flashScale: 3.3
          });
          combatVfx.spawnSaoSwordTrail({
            startX: midX + rightX * exS, startZ: midZ + rightZ * exS, startY: 2.75,
            endX: midX - rightX * exS, endZ: midZ - rightZ * exS, endY: 0.26,
            glowColor: 0x38bdf8, coreColor: 0xffffff,
            width: 0.96, ringCount: 5, ringRadius: 1.05,
            duration: 1.15, drawDuration: 0.12, expandFromCenter: true, flashScale: 3.3
          });
          combatVfx.spawnSaoSwordTrail({
            startX: midX - rightX * (exS * 1.25), startZ: midZ - rightZ * (exS * 1.25), y: 1.28,
            endX: midX + rightX * (exS * 1.25), endZ: midZ + rightZ * (exS * 1.25),
            glowColor: 0xc084fc, coreColor: 0xffffff,
            width: 0.44, ringCount: 0, ringRadius: 0.5,
            duration: 1.42, drawDuration: 0.15, expandFromCenter: true, flashScale: 0
          });
          combatVfx.spawnSkillWave({ x: midX, z: midZ, color: 0xa855f7, maxRadius: 4.8, duration: 0.48 });
          combatVfx.spawnSkillWave({ x: midX, z: midZ, color: 0x38bdf8, maxRadius: 3.4, duration: 0.34 });
          combatVfx.spawnHitSparks({ x: midX, y: 1.35, z: midZ, color: 0xe0f2fe, count: 18 });
          dealSkillAreaStrike({ ratio: 0.52, shake: 0.26, centerX: midX, centerZ: midZ, circleRadius: 3.9, critBonus: 0.18 });
        }
      }
    );
    return;
  } else if (sid === 'starburst_stream') {
    // 이도류 4번 [스타버스트 스트림 (Starburst Stream)] v21.42: 전설의 SAO 16연격!
    state.player.swingTimer = 2.12;
    state.player.skillLockTimer = 2.16;
    const ptD = (fwd, side, y) => ({ x: px0 + aimX * fwd + rightX * side, z: pz0 + aimZ * fwd + rightZ * side, y });
    const fCx = px0 + aimX * 2.85, fCz = pz0 + aimZ * 2.85;

    const cols15 = [0x38bdf8, 0x60a5fa, 0xe0f2fe, 0x818cf8];
    for (let k = 0; k < 15; k++) {
      const delay = 0.09 + k * 0.103;
      const fwd = 1.65 + Math.min(1.35, k * 0.10);
      const isAerial = k >= 12;
      const col = cols15[k % 4];
      const pat = k % 4;
      let a, b;
      if (pat === 0) { a = ptD(fwd - 0.3, -1.9, isAerial ? 0.8 : 0.35); b = ptD(fwd + 0.5, 1.85, isAerial ? 3.2 : 2.35); }
      else if (pat === 1) { a = ptD(fwd - 0.3, 1.9, isAerial ? 0.8 : 0.35); b = ptD(fwd + 0.5, -1.85, isAerial ? 3.2 : 2.35); }
      else if (pat === 2) { a = ptD(fwd, -2.15, isAerial ? 2.1 : 1.28); b = ptD(fwd + 0.2, 2.15, isAerial ? 2.2 : 1.32); }
      else { a = ptD(fwd - 0.2, -1.85, isAerial ? 3.3 : 2.45); b = ptD(fwd + 0.5, 1.85, isAerial ? 0.7 : 0.35); }

      state.pendingSkillEvents.push(
        {
          delay,
          fn: () => {
            combatVfx.spawnSaoSwordTrail({
              startX: a.x, startZ: a.z, startY: a.y, endX: b.x, endZ: b.z, endY: b.y,
              glowColor: col, coreColor: 0xffffff, width: isAerial ? 0.78 : 0.58,
              ringCount: isAerial ? 4 : 2, ringRadius: isAerial ? 0.90 : 0.64,
              duration: 0.48, drawDuration: 0.075, flashScale: isAerial ? 2.6 : 1.9
            });
          }
        },
        {
          delay: delay + 0.04,
          fn: () => {
            combatVfx.spawnHitSparks({ x: (a.x + b.x) * 0.5, y: (a.y + b.y) * 0.5, z: (a.z + b.z) * 0.5, color: col, count: 5 });
            dealSkillAreaStrike({ ratio: 0.048, shake: isAerial ? 0.11 : 0.06, hitRange: 4.5, minDot: 0.05 });
          }
        }
      );
    }

    state.pendingSkillEvents.push(
      {
        delay: 1.68,
        fn: () => {
          combatVfx.spawnSlashArc({ x: fCx, z: fCz, rotY, color: 0x38bdf8, radius: 4.2, tilt: 0.14, duration: 0.46, doubleCross: true });
          combatVfx.spawnSlashArc({ x: fCx, z: fCz, rotY: rotY + Math.PI, color: 0xe0f2fe, radius: 4.2, tilt: -0.14, duration: 0.46, doubleCross: true });
          const exS = 3.6;
          combatVfx.spawnSaoSwordTrail({
            startX: fCx - rightX * exS, startZ: fCz - rightZ * exS, startY: 3.15,
            endX: fCx + rightX * exS, endZ: fCz + rightZ * exS, endY: 0.20,
            glowColor: 0x38bdf8, coreColor: 0xffffff, width: 1.18, ringCount: 6, ringRadius: 1.25,
            duration: 1.28, drawDuration: 0.14, expandFromCenter: true, flashScale: 3.6
          });
          combatVfx.spawnSaoSwordTrail({
            startX: fCx + rightX * exS, startZ: fCz + rightZ * exS, startY: 3.15,
            endX: fCx - rightX * exS, endZ: fCz - rightZ * exS, endY: 0.20,
            glowColor: 0x60a5fa, coreColor: 0xffffff, width: 1.18, ringCount: 6, ringRadius: 1.25,
            duration: 1.28, drawDuration: 0.14, expandFromCenter: true, flashScale: 3.6
          });
        }
      },
      {
        delay: 1.78,
        fn: () => {
          for (let k = 0; k < 3; k++) {
            const ang = rotY + (k * Math.PI) / 3;
            const dx = Math.sin(ang) * 4.4, dz = Math.cos(ang) * 4.4;
            combatVfx.spawnSaoSwordTrail({
              startX: fCx - dx, startZ: fCz - dz, y: 1.25, endX: fCx + dx, endZ: fCz + dz,
              glowColor: k % 2 === 0 ? 0x38bdf8 : 0x818cf8, coreColor: 0xffffff, width: 0.78, ringCount: 3, ringRadius: 0.85,
              duration: 1.20, drawDuration: 0.14, expandFromCenter: true, flashScale: 2.8
            });
          }
          combatVfx.spawnSkillWave({ x: fCx, z: fCz, color: 0x38bdf8, maxRadius: 6.2, duration: 0.58 });
          combatVfx.spawnSkillWave({ x: fCx, z: fCz, color: 0x60a5fa, maxRadius: 4.8, duration: 0.44 });
          combatVfx.spawnSkillWave({ x: fCx, z: fCz, color: 0xffffff, maxRadius: 3.3, duration: 0.30 });
          combatVfx.spawnHitSparks({ x: fCx, y: 1.45, z: fCz, color: 0xe0f2fe, count: 20 });
          dealSkillAreaStrike({ ratio: 0.28, shake: 0.30, centerX: fCx, centerZ: fCz, circleRadius: 4.8, critBonus: 0.20 });
        }
      }
    );
    return;
  } else if (sid === 'the_eclipse') {
    // 이도류 5번 [디 이클립스 (The Eclipse)] v21.42: 이도류 최상위 27연격 오의!
    state.player.swingTimer = 2.24;
    state.player.skillLockTimer = 2.28;
    const fCx = px0 + aimX * 2.95, fCz = pz0 + aimZ * 2.95;

    state.pendingSkillEvents.push({
      delay: 0.06,
      fn: () => {
        combatVfx.spawnSacredDome({ x: fCx, z: fCz, radius: 3.6, color: 0x7c3aed, ringColor: 0xf59e0b, opacity: 0.42, duration: 1.75 });
        combatVfx.spawnSkillWave({ x: px0, z: pz0, color: 0xa855f7, maxRadius: 3.4, duration: 0.42 });
      }
    });

    for (let k = 0; k < 14; k++) {
      const isAerial = k >= 12;
      const delay = isAerial ? (1.44 + (k - 12) * 0.12) : (0.22 + k * 0.095);
      const ang = rotY + k * 0.62;
      const rad = isAerial ? 2.5 : 2.15;
      const dx = Math.sin(ang) * rad, dz = Math.cos(ang) * rad;
      const yA = isAerial ? 3.45 : (k % 2 === 0 ? 0.38 : 2.38);
      const yB = isAerial ? 0.55 : (k % 2 === 0 ? 2.38 : 0.38);
      const col = k % 3 === 0 ? 0xf59e0b : (k % 3 === 1 ? 0xa855f7 : 0xfde047);

      state.pendingSkillEvents.push(
        {
          delay,
          fn: () => {
            combatVfx.spawnSaoSwordTrail({
              startX: fCx - dx, startZ: fCz - dz, startY: yA, endX: fCx + dx, endZ: fCz + dz, endY: yB,
              glowColor: col, coreColor: 0xffffff, width: isAerial ? 0.92 : 0.62,
              ringCount: isAerial ? 5 : 2, ringRadius: isAerial ? 1.05 : 0.68,
              duration: 0.52, drawDuration: 0.07, flashScale: isAerial ? 3.0 : 2.0
            });
          }
        },
        {
          delay: delay + 0.035,
          fn: () => {
            combatVfx.spawnHitSparks({ x: fCx, y: (yA + yB) * 0.5, z: fCz, color: col, count: 6 });
            dealSkillAreaStrike({ ratio: isAerial ? 0.065 : 0.048, shake: isAerial ? 0.14 : 0.07, centerX: fCx, centerZ: fCz, circleRadius: 4.4 });
          }
        }
      );
    }

    state.pendingSkillEvents.push(
      {
        delay: 1.76,
        fn: () => {
          combatVfx.spawnSlashArc({ x: fCx, z: fCz, rotY, color: 0xf59e0b, radius: 4.5, tilt: 0.12, duration: 0.48, doubleCross: true });
          combatVfx.spawnSlashArc({ x: fCx, z: fCz, rotY: rotY + Math.PI, color: 0xa855f7, radius: 4.5, tilt: -0.12, duration: 0.48, doubleCross: true });
          combatVfx.spawnSaoSwordTrail({
            startX: fCx, startZ: fCz, startY: 0.15, endX: fCx, endZ: fCz, endY: 6.4,
            glowColor: 0xf59e0b, coreColor: 0xffffff, width: 1.30, ringCount: 8, ringRadius: 1.55,
            duration: 1.35, drawDuration: 0.15, flashScale: 4.0
          });
        }
      },
      {
        delay: 1.86,
        fn: () => {
          const exS = 4.45;
          for (let k = 0; k < 4; k++) {
            const ang = rotY + (k * Math.PI) / 4;
            const dx = Math.sin(ang) * exS, dz = Math.cos(ang) * exS;
            const yT = k % 2 === 0 ? 1.35 : 0.45;
            combatVfx.spawnSaoSwordTrail({
              startX: fCx - dx, startZ: fCz - dz, startY: 1.35 + (k < 2 ? yT : -yT * 0.5),
              endX: fCx + dx, endZ: fCz + dz, endY: 1.35 - (k < 2 ? yT : -yT * 0.5),
              glowColor: k % 2 === 0 ? 0xf59e0b : 0xa855f7, coreColor: 0xffffff,
              width: k < 2 ? 1.18 : 0.80, ringCount: 4, ringRadius: 1.02,
              duration: 1.38, drawDuration: 0.14, expandFromCenter: true, flashScale: 3.4
            });
          }
          combatVfx.spawnSkillWave({ x: fCx, z: fCz, color: 0xf59e0b, maxRadius: 6.6, duration: 0.62 });
          combatVfx.spawnSkillWave({ x: fCx, z: fCz, color: 0xa855f7, maxRadius: 5.2, duration: 0.48 });
          combatVfx.spawnSkillWave({ x: fCx, z: fCz, color: 0xffffff, maxRadius: 3.6, duration: 0.32 });
          combatVfx.spawnHitSparks({ x: fCx, y: 1.5, z: fCz, color: 0xfde047, count: 22 });
          dealSkillAreaStrike({ ratio: 0.294, shake: 0.34, centerX: fCx, centerZ: fCz, circleRadius: 5.2, critBonus: 0.25 });
        }
      }
    );
    return;
  } else if (skillObj?.blinkToBoss) {
    startSkillLunge(2.5, 0.18, 0.38);
  }

  if (state.combatType === 'duel') {
    const minDotDuel = getMeleeAimMinDot(wt.id, Boolean(skillObj));
    applyDuelStrike({ ratio: 1.0, shake: skillObj ? 0.12 : 0.06, hitRange: range, minDot: minDotDuel });
    return;
  }

  const isCrit = Math.random() < stats.crit;
  const rawScaled = stats.patk * (scale.phys || 0) + stats.matk * (scale.mag || 0);
  const dmg = Math.max(1, Math.round(rawScaled * (isCrit ? 1.7 : 1.0)));

  if (state.combatType === 'dungeon') {
    if (wt.isRanged) {
      const splashRadius = skillObj ? 2.4 : 0;
      spawnDirectionalProjectile(
        state.player.x + aimX * 0.42,
        state.player.z + aimZ * 0.42,
        aimX,
        aimZ,
        range,
        skillObj?.projColor || wt.projColor || 0x38bdf8,
        0.90,
        (hitMob) => {
          if (!hitMob || hitMob.hp <= 0) return;
          onBasicAttackMpGain();
          const targets = splashRadius > 0
            ? state.mobs.filter((m) => m.hp > 0 && Math.hypot(m.x - hitMob.x, m.z - hitMob.z) <= splashRadius)
            : [hitMob];
          if (!targets.includes(hitMob) && hitMob.hp > 0) targets.push(hitMob);
          targets.forEach((m) => damageMob(m, dmg, isCrit, staggerGain, dmgType, calcElementalCombatResult(stats.weaponElement, stats.petElement, m.element || 'none', stats.elementPowers)));
          if (skillObj) state.shakeTimer = 0.12;
        }
      );
      return;
    }

    // Melee dungeon attack: stand in place and hit enemies strictly within weapon reach & facing cone
    const minDot = getMeleeAimMinDot(wt.id, Boolean(skillObj));
    const hitTargets = state.mobs.filter((m) => {
      if (!m || m.hp <= 0) return false;
      const mobRadius = m.isMidBoss ? 0.68 : 0.38;
      return isTargetInAimCone(m.x, m.z, aimX, aimZ, range, minDot, mobRadius);
    });

    if (hitTargets.length > 0) {
      onBasicAttackMpGain();
      hitTargets.forEach((m) => damageMob(m, dmg, isCrit, staggerGain, dmgType, calcElementalCombatResult(stats.weaponElement, stats.petElement, m.element || 'none', stats.elementPowers)));
      if (skillObj) state.shakeTimer = 0.12;
    }
    return;
  }

  // Floor Boss combat (manual directional aiming)
  if (!state.boss) return;

  const applyHitToBossEntity = (targetEntity, isTotem) => {
    onBasicAttackMpGain();
    if (!isTotem && targetEntity && targetEntity !== state.boss && state.mobs.includes(targetEntity)) {
      damageMob(targetEntity, dmg, isCrit, staggerGain, dmgType, calcElementalCombatResult(stats.weaponElement, stats.petElement, targetEntity.element || 'none', stats.elementPowers));
      if (skillObj) state.shakeTimer = 0.12;
      return;
    }
    if (isTotem) {
      const idx = state.totems.indexOf(targetEntity);
      if (idx !== -1) {
        targetEntity.hp -= dmg;
        combatVfx.spawnHitSparks({ x: targetEntity.x, y: 1.2, z: targetEntity.z, color: targetEntity.isF8Flower ? 0xf472b6 : 0xe879f9, count: 8 });
        spawnFloatingText(`-${dmg}`, targetEntity.x, targetEntity.z, targetEntity.isF8Flower ? '#f9a8d4' : '#e879f9');
        if (targetEntity.hp <= 0) {
          onTotemDestroyedAt(idx);
        }
      }
    } else if (state.boss) {
      const elemInfo = calcElementalCombatResult(stats.weaponElement, stats.petElement, state.boss.element || 'none', stats.elementPowers);
      let finalDmg = Math.max(1, Math.round(dmg * elemInfo.mult));
      if (state.totems.some((t) => !t.isF8Flower && !t.isF9Keg && !t.isF10Phylactery)) finalDmg = Math.round(finalDmg * 0.25);
      if (state.boss.staggeredTimer > 0) finalDmg = Math.round(finalDmg * 1.45);
      applyBossDamage(finalDmg, isCrit, false, staggerGain, dmgType, elemInfo);
      if (skillObj) state.shakeTimer = 0.14;
      channel.postMessage({ room: state.roomCode, sender: save.name, type: 'boss_dmg', amount: finalDmg });
    }
  };

  if (wt.isRanged) {
    spawnDirectionalProjectile(
      state.player.x + aimX * 0.42,
      state.player.z + aimZ * 0.42,
      aimX,
      aimZ,
      range,
      skillObj?.projColor || wt.projColor || 0x38bdf8,
      0.95,
      (hitTarget, isTotem) => applyHitToBossEntity(hitTarget, isTotem)
    );
    return;
  }

  const minDot = getMeleeAimMinDot(wt.id, Boolean(skillObj));

  for (let ti = state.totems.length - 1; ti >= 0; ti--) {
    const t = state.totems[ti];
    if (isTargetInAimCone(t.x, t.z, aimX, aimZ, range, minDot, 0.52)) {
      applyHitToBossEntity(t, true);
    }
  }
  if (state.mobs.length > 0) {
    state.mobs.filter((m) => m && m.hp > 0 && isTargetInAimCone(m.x, m.z, aimX, aimZ, range, minDot, m.isMidBoss ? 0.68 : 0.42)).forEach((m) => {
      applyHitToBossEntity(m, false);
    });
  }
  if (state.boss && state.boss.hp > 0 && !((state.boss.stealthTimer || 0) > 0 || state.boss.isStealthed) && isTargetInAimCone(state.boss.x, state.boss.z, aimX, aimZ, range, minDot, 1.05)) {
    applyHitToBossEntity(state.boss, false);
  }
}

// === v21.67 ALL-IN-ZONE PARRY CHECK (영역 안 전원 패링 시 패턴 차단!) ===
const activeParryCheckMap = {};
function evaluateAllInZoneParry(checkId, bossObj, zoneX, zoneZ, zoneRadius, dmgMult, onAllParried, onFailed) {
  const hostInZone = !state.player.downed && Math.hypot(state.player.x - zoneX, state.player.z - zoneZ) <= zoneRadius;
  let hostParried = false;
  if (hostInZone) {
    const res = damagePlayer(Math.max(12, Math.round(bossObj.data.atk * dmgMult)), bossObj.element || 'none', bossObj, {
      unblockable: false,
      onParry: () => { hostParried = true; }
    });
    if (res === 'parry') hostParried = true;
  }

  // Snapshot alive online party members currently inside the golden circle zone
  const inZonePeers = Object.values(state.remotePeers || {}).filter(
    (p) => p && !p.downed && p.mode === 'combat' && Math.hypot((p.x ?? 999) - zoneX, (p.z ?? 999) - zoneZ) <= zoneRadius + 0.45
  );

  const finalize = () => {
    const rec = activeParryCheckMap[checkId];
    delete activeParryCheckMap[checkId];
    if (!state.boss || state.boss !== bossObj || state.boss.hp <= 0) return;

    const nowTs = Date.now();
    let totalInZone = hostInZone ? 1 : 0;
    let parriedCount = (hostInZone && hostParried) ? 1 : 0;
    const missedNames = [];
    if (hostInZone && !hostParried) missedNames.push(save?.name || '나');

    inZonePeers.forEach((peer) => {
      totalInZone++;
      const cid = String(peer.charId || '');
      const confirmedByEvent = Boolean(rec && cid && rec.parriedIds.has(cid));
      const confirmedByRecentParry = (nowTs - (peer.lastParrySuccessTs || 0)) <= 950;
      const confirmedByGuardWindow = nowTs <= (peer.parryWindowUntil || 0) + 280;
      if (confirmedByEvent || confirmedByRecentParry || confirmedByGuardWindow) {
        parriedCount++;
      } else {
        missedNames.push(peer.name || '파티원');
      }
    });

    if (totalInZone > 0 && parriedCount === totalInZone) {
      onAllParried({ totalInZone, parriedCount });
    } else {
      onFailed({ totalInZone, parriedCount, missedNames });
    }
  };

  if (inZonePeers.length > 0) {
    // Allow 220ms network grace window for remote clients' parry_check packets to reach the Host
    setTimeout(finalize, 220);
  } else {
    finalize();
  }
}

function triggerFloor7BoneArmorRoar(isFinal = false) {
  if (!state.boss || state.combatType !== 'boss' || state.boss.hp <= 0) return;
  const b = state.boss;
  const bCtrl = b.mesh?.userData?.animCtrl;
  const aimAng = Math.atan2(state.player.x - b.x, state.player.z - b.z);
  const castDur = 1.25;
  const roarR = 12.5;
  const checkId = `pc7_${Date.now()}_${Math.floor(Math.random() * 1000)}`;
  activeParryCheckMap[checkId] = { parriedIds: new Set() };

  b.rotY = aimAng;
  if (b.mesh) b.mesh.rotation.y = aimAng;
  b.lockedAimAng = aimAng;
  b.castingSpecial = true;
  b.swingTimer = castDur + 0.65;
  if (bCtrl) bCtrl.triggerWindup(castDur);

  const castToast = isFinal
    ? '💀 [백골 갑주 & 심연 광폭] 시전! 황금 영역 안 전원 패링에 성공해야 차단됩니다!'
    : '💀 [백골 갑주 & 심연의 포효] 준비! 황금 영역 안 사람들이 전부 패링해야 차단됩니다!';

  combatVfx.spawnSkillWave({ x: b.x, z: b.z, color: 0xfbbf24, maxRadius: 5.0, duration: 0.48 });
  spawnFloatingText('🛡️ 영역 안 전원 패링!', b.x, b.z, '#fde047');
  showToast(castToast);

  if (isOnlineHost(save)) {
    broadcastOnlineTelegraph({
      type: 'circle', x: b.x, z: b.z, radius: roarR,
      duration: castDur, color: 0xfbbf24, dmgMult: 0.46,
      unblockable: false, parryCheck: true, parryCheckId: checkId,
      toast: castToast
    });
  }

  createTelegraph({
    type: 'circle', x: b.x, z: b.z, radius: roarR,
    duration: castDur, color: 0xfbbf24,
    onResolve: () => {
      if (!state.boss || state.boss.hp <= 0) { delete activeParryCheckMap[checkId]; return; }
      const cb = state.boss;
      cb.castingSpecial = false;
      if (cb.staggeredTimer > 0 || (cb.parryStunTimer || 0) > 0) {
        delete activeParryCheckMap[checkId];
        spawnFloatingText('⚡ 백골 갑주 차단!', cb.x, cb.z, '#fde047');
        showToast('⚡ 경직으로 백골 심연 거신의 백골 갑주를 저지했습니다!');
        return;
      }

      if (cb.mesh?.userData?.animCtrl) cb.mesh.userData.animCtrl.triggerAttack(2);
      state.shakeTimer = 0.28;
      combatVfx.spawnSkillWave({ x: cb.x, z: cb.z, color: 0xe2e8f0, maxRadius: 8.2, duration: 0.44 });

      evaluateAllInZoneParry(
        checkId, cb, cb.x, cb.z, roarR, 0.46,
        ({ totalInZone, parriedCount }) => {
          cb.parryStunTimer = Math.max(cb.parryStunTimer || 0, 1.25);
          cb.shield = 0;
          cb.maxShield = 0;
          cb.shieldTimer = 0;
          cb.boneFrenzyTimer = 0;
          removeBossShieldDome(cb);
          cb.stagger = Math.min(99, (cb.stagger || 0) + 20);
          combatVfx.spawnHitSparks({ x: cb.x, y: 2.0, z: cb.z, color: 0xfde047, count: 22 });
          spawnFloatingText(`⚡ 전원 패링 차단! (${parriedCount}/${totalInZone})`, cb.x, cb.z, '#fde047');
          showToast(totalInZone > 1
            ? `⚡ 영역 안 전원 패링 성공(${parriedCount}/${totalInZone}명)! [백골 갑주 & 심연 광폭]을 차단했습니다!`
            : '⚡ 퍼펙트 패링 성공! [백골 갑주 & 심연 광폭]을 완전히 차단했습니다!');
          if (isOnlineHost(save)) broadcastOnlineWorld(buildHostWorldSnapshot(), true);
        },
        ({ totalInZone, parriedCount }) => {
          const shieldPct = isFinal ? 0.17 : 0.14;
          const shAmt = Math.max(1200, Math.round(cb.maxHp * shieldPct));
          cb.shield = shAmt;
          cb.maxShield = shAmt;
          cb.shieldTimer = 10.0;
          cb.boneFrenzyTimer = 8.5;
          attachBossShieldDome(cb, 2.55, 0xe2e8f0, 0xfbbf24, 0xfde68a);
          combatVfx.spawnSkillWave({ x: cb.x, z: cb.z, color: 0xf97316, maxRadius: 6.2, duration: 0.52 });
          spawnFloatingText(`💀 백골 갑주 +${shAmt.toLocaleString()}`, cb.x, cb.z, '#fde68a');
          const failNote = totalInZone === 0
            ? '영역 안에 패링한 인원이 없어'
            : `전원 패링 실패(${parriedCount}/${totalInZone}명 성공)로`;
          showToast(`💀 ${failNote} 백골 심연 거신이 백골 갑주(${shAmt.toLocaleString()}) & 8초 심연 광폭을 발동합니다!`);
          if (isOnlineHost(save)) broadcastOnlineWorld(buildHostWorldSnapshot(), true);
        }
      );
    }
  });
}

function triggerFloor6SanctuaryBlessing(isFinal = false) {
  if (!state.boss || state.combatType !== 'boss' || state.boss.hp <= 0) return;
  const b = state.boss;
  const bCtrl = b.mesh?.userData?.animCtrl;
  const aimAng = Math.atan2(state.player.x - b.x, state.player.z - b.z);
  const castDur = 1.25;
  const roarR = 12.5;
  const checkId = `pc6_${Date.now()}_${Math.floor(Math.random() * 1000)}`;
  activeParryCheckMap[checkId] = { parriedIds: new Set() };

  b.rotY = aimAng;
  if (b.mesh) b.mesh.rotation.y = aimAng;
  b.lockedAimAng = aimAng;
  b.castingSpecial = true;
  b.swingTimer = castDur + 0.65;
  if (bCtrl) bCtrl.triggerWindup(castDur);

  const castToast = isFinal
    ? '🛡️ [세계수의 수호막 & 치유] 시전! 황금 영역 안 전원 패링에 성공해야 차단됩니다!'
    : '🛡️ [세계수의 수호막 & 치유] 준비! 황금 영역 안 사람들이 전부 패링해야 차단됩니다!';

  combatVfx.spawnSkillWave({ x: b.x, z: b.z, color: 0xfbbf24, maxRadius: 5.0, duration: 0.48 });
  spawnFloatingText('🛡️ 영역 안 전원 패링!', b.x, b.z, '#fde047');
  showToast(castToast);

  if (isOnlineHost(save)) {
    broadcastOnlineTelegraph({
      type: 'circle', x: b.x, z: b.z, radius: roarR,
      duration: castDur, color: 0xfbbf24, dmgMult: 0.42,
      unblockable: false, parryCheck: true, parryCheckId: checkId,
      toast: castToast
    });
  }

  createTelegraph({
    type: 'circle', x: b.x, z: b.z, radius: roarR,
    duration: castDur, color: 0xfbbf24,
    onResolve: () => {
      if (!state.boss || state.boss.hp <= 0) { delete activeParryCheckMap[checkId]; return; }
      const cb = state.boss;
      cb.castingSpecial = false;
      if (cb.staggeredTimer > 0 || (cb.parryStunTimer || 0) > 0) {
        delete activeParryCheckMap[checkId];
        spawnFloatingText('⚡ 치유 수호막 차단!', cb.x, cb.z, '#fde047');
        showToast('⚡ 경직으로 고대 뿌리 거신의 수호막과 치유를 저지했습니다!');
        return;
      }

      if (cb.mesh?.userData?.animCtrl) cb.mesh.userData.animCtrl.triggerAttack(2);
      state.shakeTimer = 0.26;
      combatVfx.spawnSkillWave({ x: cb.x, z: cb.z, color: 0x4ade80, maxRadius: 8.2, duration: 0.44 });

      evaluateAllInZoneParry(
        checkId, cb, cb.x, cb.z, roarR, 0.42,
        ({ totalInZone, parriedCount }) => {
          cb.parryStunTimer = Math.max(cb.parryStunTimer || 0, 1.25);
          cb.shield = 0;
          cb.maxShield = 0;
          cb.shieldTimer = 0;
          cb.healTimer = 0;
          removeBossShieldDome(cb);
          cb.stagger = Math.min(99, (cb.stagger || 0) + 20);
          combatVfx.spawnHitSparks({ x: cb.x, y: 2.1, z: cb.z, color: 0xfde047, count: 22 });
          spawnFloatingText(`⚡ 전원 패링 차단! (${parriedCount}/${totalInZone})`, cb.x, cb.z, '#fde047');
          showToast(totalInZone > 1
            ? `⚡ 영역 안 전원 패링 성공(${parriedCount}/${totalInZone}명)! [세계수의 수호막 & 치유]를 완전히 차단했습니다!`
            : '⚡ 퍼펙트 패링 성공! [세계수의 수호막 & 치유]를 완전히 차단했습니다!');
          if (isOnlineHost(save)) broadcastOnlineWorld(buildHostWorldSnapshot(), true);
        },
        ({ totalInZone, parriedCount }) => {
          const shieldPct = isFinal ? 0.15 : 0.12;
          const shAmt = Math.max(800, Math.round(cb.maxHp * shieldPct));
          cb.shield = shAmt;
          cb.maxShield = shAmt;
          cb.shieldTimer = 10.0;
          cb.healTimer = 10.0;
          cb.healTickAccum = 0;
          attachBossShieldDome(cb, 2.75);
          combatVfx.spawnSkillWave({ x: cb.x, z: cb.z, color: 0x22c55e, maxRadius: 6.0, duration: 0.52 });
          spawnFloatingText(`🛡️ 세계수 수호막 +${shAmt.toLocaleString()}`, cb.x, cb.z, '#4ade80');
          const failNote = totalInZone === 0
            ? '영역 안에 패링한 인원이 없어'
            : `전원 패링 실패(${parriedCount}/${totalInZone}명 성공)로`;
          showToast(`🛡️ ${failNote} 고대 뿌리 거신이 수호막(${shAmt.toLocaleString()}) & 치유를 발동합니다!`);
          if (isOnlineHost(save)) broadcastOnlineWorld(buildHostWorldSnapshot(), true);
        }
      );
    }
  });
}

function triggerFloor5SummonRoar(isCaptain = false) {
  if (!state.boss || state.combatType !== 'boss' || state.boss.hp <= 0) return;
  const b = state.boss;
  const bCtrl = b.mesh?.userData?.animCtrl;
  const aimAng = Math.atan2(state.player.x - b.x, state.player.z - b.z);
  const castDur = 1.25;
  const roarR = 12.5;
  const checkId = `pc5_${Date.now()}_${Math.floor(Math.random() * 1000)}`;
  activeParryCheckMap[checkId] = { parriedIds: new Set() };

  b.rotY = aimAng;
  if (b.mesh) b.mesh.rotation.y = aimAng;
  b.lockedAimAng = aimAng;
  b.castingSpecial = true;
  b.swingTimer = castDur + 0.65;
  if (bCtrl) bCtrl.triggerWindup(castDur);

  const castToast = isCaptain
    ? '🛡️ 트롤이 [구울 대장] 소환을 외칩니다! 황금 영역 안 전원 패링에 성공해야 차단됩니다!'
    : '🛡️ 트롤이 2페이즈 구울 소환 포효를 준비합니다! 황금 영역 안 사람들이 전부 패링해야 차단됩니다!';

  combatVfx.spawnSkillWave({ x: b.x, z: b.z, color: 0xfbbf24, maxRadius: 4.5, duration: 0.48 });
  spawnFloatingText('🛡️ 영역 안 전원 패링!', b.x, b.z, '#fde047');
  showToast(castToast);

  if (isOnlineHost(save)) {
    broadcastOnlineTelegraph({
      type: 'circle', x: b.x, z: b.z, radius: roarR,
      duration: castDur, color: 0xfbbf24, dmgMult: 0.45,
      unblockable: false, parryCheck: true, parryCheckId: checkId,
      toast: castToast
    });
  }

  createTelegraph({
    type: 'circle', x: b.x, z: b.z, radius: roarR,
    duration: castDur, color: 0xfbbf24,
    onResolve: () => {
      if (!state.boss || state.boss.hp <= 0) { delete activeParryCheckMap[checkId]; return; }
      const cb = state.boss;
      cb.castingSpecial = false;
      if (cb.staggeredTimer > 0 || (cb.parryStunTimer || 0) > 0) {
        delete activeParryCheckMap[checkId];
        cb.regenTimer = 0;
        spawnFloatingText('⚡ 소환 차단!', cb.x, cb.z, '#fde047');
        showToast('⚡ 경직으로 트롤의 구울 소환을 저지했습니다!');
        return;
      }

      if (cb.mesh?.userData?.animCtrl) cb.mesh.userData.animCtrl.triggerAttack(2);
      state.shakeTimer = 0.26;
      combatVfx.spawnSkillWave({ x: cb.x, z: cb.z, color: 0xfbbf24, maxRadius: 7.5, duration: 0.42 });

      evaluateAllInZoneParry(
        checkId, cb, cb.x, cb.z, roarR, 0.45,
        ({ totalInZone, parriedCount }) => {
          cb.parryStunTimer = Math.max(cb.parryStunTimer || 0, 1.20);
          cb.regenTimer = 0;
          cb.stagger = Math.min(99, (cb.stagger || 0) + 18);
          combatVfx.spawnHitSparks({ x: cb.x, y: 1.8, z: cb.z, color: 0xfde047, count: 20 });
          spawnFloatingText(`⚡ 전원 패링 차단! (${parriedCount}/${totalInZone})`, cb.x, cb.z, '#fde047');
          showToast(totalInZone > 1
            ? `⚡ 영역 안 전원 패링 성공(${parriedCount}/${totalInZone}명)! 구울 소환을 완전히 차단했습니다!`
            : (isCaptain
              ? '⚡ 퍼펙트 패링 성공! [폭식하는 구울 대장] 소환을 차단했습니다!'
              : '⚡ 퍼펙트 패링 성공! 구울 2마리 소환과 재생 포효를 차단했습니다!'));
          if (isOnlineHost(save)) broadcastOnlineWorld(buildHostWorldSnapshot(), true);
        },
        ({ totalInZone, parriedCount }) => {
          if (!isCaptain) {
            cb.regenTimer = 5.0;
            cb.regenTickAccum = 0;
            combatVfx.spawnSkillWave({ x: cb.x, z: cb.z, color: 0x34d399, maxRadius: 5.5, duration: 0.52 });
          }
          if (totalInZone > 1) {
            showToast(`⚠️ 전원 패링 실패 (${parriedCount}/${totalInZone}명 성공) — 구울 소환 발동!`);
          }
          spawnFloor5BossGhoul(isCaptain);
        }
      );
    }
  });
}

function spawnFloor5BossGhoul(isCaptain = false) {
  if (!state.boss || state.combatType !== 'boss') return;
  const dg5 = DUNGEONS['5-1'] || { mobHp: 1200, mobAtk: 140, midBossHp: 3200, midBossAtk: 210 };
  const b = state.boss;
  const count = isCaptain ? 1 : 2;
  for (let i = 0; i < count; i++) {
    const offAng = isCaptain ? 0.65 : (i === 0 ? -1.05 : 1.05);
    const spawnAng = Math.atan2(state.player.x - b.x, state.player.z - b.z) + offAng;
    const pt = {
      x: b.x + Math.sin(spawnAng) * (isCaptain ? 3.8 : 4.2),
      z: b.z + Math.cos(spawnAng) * (isCaptain ? 3.8 : 4.2)
    };
    clampArenaPos(pt);
    const gMesh = buildMobMesh(5, isCaptain, 'ghoul');
    gMesh.position.set(pt.x, 0, pt.z);
    scene.add(gMesh);
    const gHp = isCaptain ? dg5.midBossHp : dg5.mobHp;
    const gAtk = isCaptain ? dg5.midBossAtk : dg5.mobAtk;
    state.mobs.push({
      id: `f5_boss_ghoul_${isCaptain ? 'cap' : i}_${Date.now()}`,
      name: isCaptain ? '폭식하는 구울 대장' : '굶주린 구울',
      isMidBoss: isCaptain,
      isBossSummon: true,
      mobKind: 'ghoul',
      element: getDungeonMobElement(5, isCaptain),
      x: pt.x, z: pt.z, rotY: 0,
      hp: gHp, maxHp: gHp,
      atk: gAtk,
      speed: isCaptain ? 3.85 : 4.10,
      range: isCaptain ? 2.85 : 2.25,
      atkTimer: 0.95 + i * 0.35,
      stagger: 0, staggeredTimer: 0, pendingHits: [], lungeTimer: 0,
      mesh: gMesh
    });
    combatVfx.spawnSkillWave({ x: pt.x, z: pt.z, color: isCaptain ? 0xf43f5e : 0x2dd4bf, maxRadius: isCaptain ? 3.4 : 2.5, duration: 0.42 });
    combatVfx.spawnHitSparks({ x: pt.x, y: 1.1, z: pt.z, color: 0x5eead4, count: 14 });
  }
  state.shakeTimer = Math.max(state.shakeTimer || 0, 0.22);
  showToast(isCaptain
    ? '💀 보스 HP 3줄 감소! [폭식하는 구울 대장] 소환!'
    : '🧟 보스 2페이즈 각성! 재생 포효 & [굶주린 구울 2마리] 소환!');
  if (isOnlineHost(save)) broadcastOnlineWorld(buildHostWorldSnapshot(), true);
}

function spawnFloor4BossCaptain(kind) {
  if (!state.boss || state.combatType !== 'boss') return;
  const dg4 = DUNGEONS['4-1'] || { midBossHp: 2600, midBossAtk: 175 };
  const isArcher = kind === 'orc_archer';
  const b = state.boss;
  const spawnAng = Math.atan2(state.player.x - b.x, state.player.z - b.z) + (isArcher ? 0.95 : -0.95);
  const pt = {
    x: b.x + Math.sin(spawnAng) * (isArcher ? 4.4 : 3.2),
    z: b.z + Math.cos(spawnAng) * (isArcher ? 4.4 : 3.2)
  };
  clampArenaPos(pt);
  const capMesh = buildMobMesh(4, true, kind);
  capMesh.position.set(pt.x, 0, pt.z);
  scene.add(capMesh);
  const capHp = dg4.midBossHp;
  const capAtk = Math.round(dg4.midBossAtk * (isArcher ? 0.90 : 0.96));
  const capName = isArcher ? '오크 아처 대장' : '오크 한손검 대장';
  state.mobs.push({
    id: `f4_boss_${kind}_${Date.now()}`,
    name: capName,
    isMidBoss: true,
    isBossSummon: true,
    mobKind: kind,
    element: getDungeonMobElement(4, true),
    x: pt.x, z: pt.z, rotY: 0,
    hp: capHp, maxHp: capHp,
    atk: capAtk,
    speed: isArcher ? 3.25 : 3.50,
    range: isArcher ? 8.2 : 2.85,
    atkTimer: isArcher ? 1.25 : 0.95,
    stagger: 0, staggeredTimer: 0, pendingHits: [], lungeTimer: 0,
    mesh: capMesh
  });
  combatVfx.spawnSkillWave({ x: pt.x, z: pt.z, color: isArcher ? 0xfbbf24 : 0xef4444, maxRadius: 3.4, duration: 0.44 });
  combatVfx.spawnHitSparks({ x: pt.x, y: 1.3, z: pt.z, color: 0xfde047, count: 16 });
  state.shakeTimer = Math.max(state.shakeTimer || 0, 0.22);
  showToast(isArcher ? '🏹 보스 HP 1줄 감소! [오크 아처 대장] 소환!' : '⚔️ 보스 HP 3줄 감소! [오크 한손검 대장] 소환!');
  if (isOnlineHost(save)) broadcastOnlineWorld(buildHostWorldSnapshot(), true);
}

function onTotemDestroyedAt(idx) {
  if (idx < 0 || idx >= state.totems.length) return;
  const t = state.totems[idx];
  const wasF8 = Boolean(t?.isF8Flower);
  const wasF9 = Boolean(t?.isF9Keg);
  const wasF10 = Boolean(t?.isF10Phylactery);
  const wasF10Awaken = Boolean(t?.isAwakenWave);
  const tx = t?.x || 0, tz = t?.z || 0;
  removeTotemAndCleanup(t);
  state.totems.splice(idx, 1);
  combatVfx.spawnPolygonShatter({ x: tx, y: 1.0, z: tz, radius: 0.55, height: 1.3, solidCount: 28, glowCount: 18, sizeMult: 0.92, flashScale: 2.8, waveRadius: 2.2 });
  if (wasF10) {
    combatVfx.spawnSkillWave({ x: tx, z: tz, color: 0xc084fc, maxRadius: 4.5, duration: 0.42 });
    combatVfx.spawnHitSparks({ x: tx, y: 1.4, z: tz, color: 0xfde047, count: 20 });
    state.shakeTimer = Math.max(state.shakeTimer || 0, 0.24);
    const remCrystals = state.totems.filter((x) => x && x.isF10Phylactery).length;
    if (state.boss && state.boss.hp > 0) {
      if (remCrystals === 0) {
        state.boss.f10CrystalActive = false;
        state.boss.f10CrystalTimer = 0;
        state.boss.f10CrystalHasTimer = false;
        const stagDur = wasF10Awaken ? 3.0 : 1.5;
        state.boss.staggeredTimer = Math.max(state.boss.staggeredTimer || 0, stagDur);
        combatVfx.spawnSkillWave({ x: state.boss.x, z: state.boss.z, color: 0xfde047, maxRadius: 6.5, duration: 0.48 });
        spawnFloatingText(wasF10Awaken ? '💥 불멸핵 붕괴! (3초 경직)' : '🔮 영혼 결계 해제! (1.5초 경직)', state.boss.x, state.boss.z, '#fde047');
        showToast(wasF10Awaken
          ? '💥 모든 불멸 영혼석을 파괴해 회복을 저지했습니다! 보스가 3초간 대경직에 빠집니다!'
          : '🔮 모든 망령 영혼석 파괴 완료! 피해 감소 결계가 해제되고 보스가 1.5초간 경직됩니다!');
      } else {
        state.boss.staggeredTimer = Math.max(state.boss.staggeredTimer || 0, 1.5);
        spawnFloatingText(`🔮 영혼석 파괴! (남은 ${remCrystals}개)`, state.boss.x, state.boss.z, '#e879f9');
        showToast(`🔮 망령 영혼석 파괴! 보스가 1.5초간 경직됩니다 (남은 영혼석: ${remCrystals}개)`);
      }
    }
  } else if (wasF9) {
    combatVfx.spawnSkillWave({ x: tx, z: tz, color: 0xf97316, maxRadius: 5.8, duration: 0.44 });
    combatVfx.spawnHitSparks({ x: tx, y: 1.2, z: tz, color: 0xfde047, count: 22 });
    state.shakeTimer = Math.max(state.shakeTimer || 0, 0.24);
    const remKegs = state.totems.filter((x) => x && x.isF9Keg).length;
    if (remKegs === 0 && state.boss) {
      state.boss.f9KegActive = false;
      state.boss.f9KegTimer = 0;
    }
    if (state.boss && state.boss.hp > 0 && Math.hypot(state.boss.x - tx, state.boss.z - tz) <= 5.85) {
      const blastDmg = Math.max(600, Math.round(state.boss.maxHp * 0.04));
      state.boss.staggeredTimer = Math.max(state.boss.staggeredTimer || 0, 2.0);
      applyBossDamage(blastDmg, true, false, 0, 'phys');
      spawnFloatingText(`💥 화약통 역폭발! -${blastDmg.toLocaleString()} (2초 경직)`, state.boss.x, state.boss.z, '#fde047');
      showToast(`💥 화약통을 선장 근처에서 폭파시켜 보스에게 ${blastDmg.toLocaleString()} 피해 + 2초 경직!`);
    } else {
      spawnFloatingText(`💣 화약통 해체! (남은 ${remKegs}개)`, tx, tz, '#fb923c');
      showToast(`💣 저주 화약통 안전 해체! (남은 화약통: ${remKegs}개)`);
    }
  } else if (wasF8) {
    const remFlowers = state.totems.filter((x) => x && x.isF8Flower).length;
    if (remFlowers === 0 && state.boss && state.boss.f8FlowerActive) {
      state.boss.f8FlowerActive = false;
      state.boss.f8FlowerTimer = 0;
      state.boss.staggeredTimer = Math.max(state.boss.staggeredTimer || 0, 3.5);
      state.shakeTimer = Math.max(state.shakeTimer || 0, 0.28);
      combatVfx.spawnSkillWave({ x: state.boss.x, z: state.boss.z, color: 0xfde047, maxRadius: 6.2, duration: 0.48 });
      spawnFloatingText('🌸 생명의 꽃 전원 파괴! 탈진!', state.boss.x, state.boss.z, '#fde047');
      showToast('🌸 제한시간 내 모든 생명의 꽃을 파괴했습니다! 꽃 나무골렘이 3.5초간 탈진합니다!');
    } else {
      spawnFloatingText(`🌺 꽃 파괴! (남은 ${remFlowers}개)`, tx, tz, '#f472b6');
      showToast(`🌺 생명의 꽃 파괴! (남은 꽃: ${remFlowers}개)`);
    }
  } else {
    showToast('💥 맹독 토템 파괴!');
    if (state.totems.length === 0) { setMechanicBanner(''); showToast('🔥 보스의 독 방어막 해제!'); }
  }
}

function applyBossDamage(dmg, isCrit = false, fromRemote = false, staggerGain = 0, dmgType = 'phys', elemInfo = null) {
  if (!state.boss || state.boss.hp <= 0) return;
  if (!fromRemote && ((state.boss.stealthTimer || 0) > 0 || state.boss.isStealthed)) return;

  // v21.69 Floor 8 Boss: 8-second Thorn Vine Armor (100% Damage Immunity + 30% Reflected Damage back to attacker!)
  if (state.boss.data?.floor === 8 && (state.boss.f8ReflectTimer || 0) > 0) {
    if (!fromRemote) {
      const reflDmg = Math.max(15, Math.round(dmg * 0.30));
      combatVfx.spawnHitSparks({ x: state.boss.x, y: 1.7, z: state.boss.z, color: 0xf43f5e, count: 10 });
      spawnFloatingText('🌹 피해 무효! (30% 반사)', state.boss.x, state.boss.z, '#f472b6');
      if (!state.player.downed) {
        state.player.hp = Math.max(0, state.player.hp - reflDmg);
        state.shakeTimer = Math.max(state.shakeTimer || 0, 0.14);
        combatVfx.spawnHitSparks({ x: state.player.x, y: 1.15, z: state.player.z, color: 0xe879f9, count: 10 });
        spawnFloatingText(`🌹 가시 반사 -${reflDmg}`, state.player.x, state.player.z, '#f43f5e');
        if (state.player.hp <= 0) {
          state.player.downed = true;
          cancelPlayerGuard(0);
          showToast('💀 가시덩굴 반사 대미지로 전투 불능이 되었습니다!');
          setTimeout(() => {
            if (state.mode === 'combat' && state.player.downed && !state.victoryPending) handleDefeat();
          }, 750);
        }
      }
    }
    return;
  }

  // v21.72 Floor 10 Boss: Alive Soul Crystals grant 55% Damage Reduction until shattered
  if (state.boss.data?.floor === 10 && !state.boss._bypassF10CrystalDR && state.totems.some((t) => t && t.isF10Phylactery && t.hp > 0)) {
    dmg = Math.max(1, Math.round(dmg * 0.45));
  }

  if (!fromRemote) {
    combatVfx.spawnHitSparks({
      x: state.boss.x,
      y: 1.5,
      z: state.boss.z,
      color: isCrit ? 0xfbbf24 : (dmgType === 'mag' ? 0xc084fc : 0xfef08a),
      count: isCrit ? 10 : 5
    });
    let prefix = isCrit ? 'CRIT ' : '';
    let color = isCrit ? '#fbbf24' : dmgType === 'mag' ? '#c084fc' : '#ffffff';
    if (elemInfo) {
      if (elemInfo.relation === 'advantage') { prefix = '▲약점 ' + prefix; color = elemInfo.atkColor || '#4ade80'; }
      else if (elemInfo.relation === 'assist') { prefix = '🐾약점 ' + prefix; color = '#5eead4'; }
      else if (elemInfo.relation === 'disadvantage') { prefix = '▼저항 '; color = '#94a3b8'; }
      else if (elemInfo.resonance) { prefix = '✨공명 ' + prefix; }
    }
    spawnFloatingText(`${prefix}${dmg}${isCrit ? '!' : ''}`, state.boss.x + (Math.random() - 0.5), state.boss.z, color);

    if (isOnlineClient(save)) {
      state.boss.hp = Math.max(1, state.boss.hp - dmg);
      sendOnlineHitEvent({ target: 'boss', dmg, crit: isCrit, stagger: staggerGain, dmgType });
      return;
    }
  }

  let hpDmgToApply = dmg;
  if ((state.boss.shield || 0) > 0) {
    const shAbsorbed = Math.min(state.boss.shield, hpDmgToApply);
    state.boss.shield = Math.max(0, state.boss.shield - shAbsorbed);
    hpDmgToApply -= shAbsorbed;
    if (!fromRemote) {
      combatVfx.spawnHitSparks({ x: state.boss.x, y: 1.85, z: state.boss.z, color: 0x4ade80, count: 7 });
      spawnFloatingText(`🛡️ 보호막 -${shAbsorbed}`, state.boss.x + (Math.random() - 0.5) * 0.8, state.boss.z, '#4ade80');
    }
    if (state.boss.shield <= 0) {
      const isBoneShield = state.boss.data?.floor === 7;
      state.boss.shield = 0;
      state.boss.maxShield = 0;
      state.boss.shieldTimer = 0;
      state.boss.healTimer = 0;
      state.boss.boneFrenzyTimer = 0;
      removeBossShieldDome(state.boss);
      state.boss.staggeredTimer = Math.max(state.boss.staggeredTimer || 0, 2.0);
      state.shakeTimer = Math.max(state.shakeTimer || 0, 0.28);
      combatVfx.spawnSkillWave({ x: state.boss.x, z: state.boss.z, color: isBoneShield ? 0xfde68a : 0x86efac, maxRadius: 5.2, duration: 0.44 });
      combatVfx.spawnHitSparks({ x: state.boss.x, y: 2.0, z: state.boss.z, color: 0xfde047, count: 20 });
      spawnFloatingText(isBoneShield ? '💥 백골 갑주 파쇄! (광폭 해제)' : '💥 수호막 파괴! (치유 중단)', state.boss.x, state.boss.z, '#fde047');
      showToast(isBoneShield
        ? '💥 백골 갑주를 파쇄했습니다! 심연 광폭이 해제되고 보스가 2초간 경직됩니다!'
        : '💥 세계수의 수호막을 파괴했습니다! 치유가 중단되고 보스가 2초간 경직됩니다!');
    }
  }
  if (hpDmgToApply > 0) {
    state.boss.hp = Math.max(0, state.boss.hp - hpDmgToApply);
  }
  if (state.boss.mesh?.userData?.animCtrl) state.boss.mesh.userData.animCtrl.triggerHit();
  if (state.boss.staggeredTimer <= 0 && staggerGain > 0) {
    const extraPeers = Object.values(state.remotePeers).filter((p) => p && !p.downed && p.mode === 'combat').length;
    const bossMaxStagger = 280 + extraPeers * 70; // v21.18: 2.8x stagger resistance (+party scaling)
    state.boss.stagger = Math.min(100, state.boss.stagger + (staggerGain / bossMaxStagger) * 100);
    if (state.boss.stagger >= 100) {
      state.boss.stagger = 0; state.boss.staggeredTimer = 4.0; state.boss.castingSpecial = false; state.boss.regenTimer = 0; state.boss.shield = 0; state.boss.maxShield = 0; state.boss.shieldTimer = 0; state.boss.healTimer = 0; state.boss.boneFrenzyTimer = 0; removeBossShieldDome(state.boss);
      setMechanicBanner('⚡ 무력화(BREAK) 성공! 4초간 피해량 145%!');
      showToast('💥 보스 무력화(STAGGER BREAK)!');
    }
  }
  // v21.69 Floor 8 Boss: 1 bar lost (<=75%) -> 8s Thorn Vine Immunity + 30% Reflect!
  if (state.boss.data.floor === 8 && state.boss.hp > 0 && !state.boss.f8Thorn75Done && state.boss.hp <= state.boss.maxHp * 0.75) {
    state.boss.f8Thorn75Done = true;
    triggerFloor8ThornReflect();
  }
  // v21.71 Floor 9 Boss: 1 bar lost (<=75%) -> Drop 3 Cursed Powder Kegs (10s fuse)!
  if (state.boss.data.floor === 9 && state.boss.hp > 0 && !state.boss.f9Keg75Done && state.boss.hp <= state.boss.maxHp * 0.75) {
    state.boss.f9Keg75Done = true;
    triggerFloor9PowderKegs(3);
  }
  // v21.72 Floor 10 Boss: 1 bar lost (<=75%) -> Summon 2 Soul Crystals (55% DR until shattered)!
  if (state.boss.data.floor === 10 && state.boss.hp > 0 && !state.boss.f10Crystal75Done && state.boss.hp <= state.boss.maxHp * 0.75) {
    state.boss.f10Crystal75Done = true;
    triggerFloor10SoulCrystals(2, false);
  }
  // v21.62 Floor 4 Boss Summons: 1 bar lost (<=75%) -> Orc Archer Captain, 3 bars lost (<=25%) -> Orc Warrior Captain!
  if (state.boss.data.floor === 4 && state.boss.hp > 0) {
    if (!state.boss.summonedArcherCaptain && state.boss.hp <= state.boss.maxHp * 0.75) {
      state.boss.summonedArcherCaptain = true;
      spawnFloor4BossCaptain('orc_archer');
    }
    if (!state.boss.summonedWarriorCaptain && state.boss.hp <= state.boss.maxHp * 0.25) {
      state.boss.summonedWarriorCaptain = true;
      spawnFloor4BossCaptain('orc_warrior');
    }
  }
  if (!state.boss.phase2 && state.boss.hp <= state.boss.maxHp * 0.5) {
    if (state.boss.data.mechanicType === 'emperor_phase2') {
      state.boss.phase2 = true; state.shakeTimer = 0.35;
      setMechanicBanner('❄️ [2페이즈 각성] 빙결 폭풍 패턴 개방!');
      showToast('❄️ 보스 2페이즈 각성!');
    } else if (state.boss.data.floor === 1) {
      state.boss.phase2 = true;
      state.boss.forceNextCharge = true;
      state.boss.actionTimer = Math.min(state.boss.actionTimer || 1.2, 0.9);
      state.shakeTimer = 0.35;
      setMechanicBanner('🐗 [광폭 2페이즈] 자이언트 보어가 광폭 돌진 박치기를 개방합니다!');
      showToast('🐗 보스 체력 50% 이하! 광폭 돌진 박치기 개방!');
    } else if (state.boss.data.floor === 2) {
      state.boss.phase2 = true;
      state.boss.forceNextStealth = true;
      state.boss.actionTimer = Math.min(state.boss.actionTimer || 1.0, 0.65);
      state.shakeTimer = 0.32;
      setMechanicBanner('🗡️ [2페이즈 각성] 고블린 암살자가 은신 기습을 개방하고 공격 속도가 증가합니다!');
      showToast('🗡️ HP 2줄 이하! 2초 은신 기습 개방 & 공격 속도 증가!');
    } else if (state.boss.data.floor === 3) {
      state.boss.phase2 = true;
      state.shakeTimer = 0.32;
      showToast('🔮 HP 50% 이하! 고블린 대마법사 2페이즈 각성!');
    } else if (state.boss.data.floor === 4) {
      state.boss.phase2 = true;
      state.shakeTimer = 0.34;
      showToast('💥 HP 50% 이하! 철퇴 오크 군주 2페이즈 각성 — 연쇄 여진 개방!');
    } else if (state.boss.data.floor === 5) {
      state.boss.phase2 = true;
      state.shakeTimer = 0.36;
      if (!state.boss.summonedTrollGhouls) {
        state.boss.summonedTrollGhouls = true;
        triggerFloor5SummonRoar(false);
      }
    } else if (state.boss.data.floor === 6) {
      state.boss.phase2 = true;
      state.shakeTimer = 0.38;
      if (!state.boss.f6Bless50Done) {
        state.boss.f6Bless50Done = true;
        state.boss.f6BlessCooldown = 18.0;
        triggerFloor6SanctuaryBlessing(false);
      }
    } else if (state.boss.data.floor === 7) {
      state.boss.phase2 = true;
      state.shakeTimer = 0.38;
      if (!state.boss.f7Armor50Done) {
        state.boss.f7Armor50Done = true;
        state.boss.f7ArmorCooldown = 19.0;
        triggerFloor7BoneArmorRoar(false);
      }
    } else if (state.boss.data.floor === 8) {
      state.boss.phase2 = true;
      state.shakeTimer = 0.38;
      if (!state.boss.f8Pollen50Done) {
        state.boss.f8Pollen50Done = true;
        state.boss.f8PollenCooldown = 26.0;
        triggerFloor8PollenScatter();
      }
    } else if (state.boss.data.floor === 9) {
      state.boss.phase2 = true;
      state.shakeTimer = 0.38;
      state.boss.f9AnchorCd = 4.5 + Math.random() * 3.5;
      if (!state.boss.f9Crew50Done) {
        state.boss.f9Crew50Done = true;
        spawnFloor9BossCrew();
      }
    } else if (state.boss.data.floor === 10) {
      state.boss.phase2 = true;
      state.shakeTimer = 0.42;
      state.boss.f10GuillotineCd = 4.5 + Math.random() * 3.0;
      if (!state.boss.f10Legion50Done) {
        state.boss.f10Legion50Done = true;
        spawnFloor10SkeletonLegion(7, { isAwaken: false });
      }
    }
  }
  if (state.boss.data.floor === 5 && state.boss.hp > 0 && !state.boss.summonedGhoulCaptain && state.boss.hp <= state.boss.maxHp * 0.25) {
    state.boss.summonedGhoulCaptain = true;
    triggerFloor5SummonRoar(true);
  }
  if (state.boss.data.floor === 6 && state.boss.hp > 0 && !state.boss.f6Bless25Done && state.boss.hp <= state.boss.maxHp * 0.25) {
    state.boss.f6Bless25Done = true;
    state.boss.f6BlessCooldown = 18.0;
    triggerFloor6SanctuaryBlessing(true);
  }
  if (state.boss.data.floor === 7 && state.boss.hp > 0 && !state.boss.f7Armor25Done && state.boss.hp <= state.boss.maxHp * 0.25) {
    state.boss.f7Armor25Done = true;
    state.boss.f7ArmorCooldown = 19.0;
    triggerFloor7BoneArmorRoar(true);
  }
  if (state.boss.data.floor === 8 && state.boss.hp > 0 && !state.boss.f8Flower25Done && state.boss.hp <= state.boss.maxHp * 0.25) {
    state.boss.f8Flower25Done = true;
    triggerFloor8HealingFlowers();
  }
  if (state.boss.data.floor === 9 && state.boss.hp > 0 && !state.boss.f9Anchor25Done && state.boss.hp <= state.boss.maxHp * 0.25) {
    state.boss.f9Anchor25Done = true;
    state.boss.f9AnchorCd = 11.5 + Math.random() * 4.0;
    triggerFloor9PhantomAnchorJudgment({ isHp25Burst: true });
  }
  if (state.boss.data.floor === 10 && state.boss.hp > 0 && !state.boss.f10Awaken25Done && state.boss.hp <= state.boss.maxHp * 0.25) {
    state.boss.f10Awaken25Done = true;
    triggerFloor10SoulCrystals(3, true);
    spawnFloor10SkeletonLegion(7, { isAwaken: true });
  }
  if (state.boss.hp <= 0 && !state.victoryPending) {
    removeBossShieldDome(state.boss);
    removeBossWorldHud(state.boss);
    clearFloor8BossEffects();
    clearFloor9BossEffects();
    clearFloor10BossEffects();
    clearAllTelegraphs();
    state.totems.forEach((t) => removeTotemAndCleanup(t)); state.totems = [];
    state.mobs.forEach((m) => {
      removeMobHpBar(m);
      if (m.mesh) combatVfx.addDyingMesh(m.mesh, { isMidBoss: Boolean(m.isMidBoss), x: m.x, z: m.z });
    });
    state.mobs = [];
    setMechanicBanner('');
    if (state.boss.mesh) {
      combatVfx.addDyingMesh(state.boss.mesh, { isBoss: true, x: state.boss.x, z: state.boss.z });
      state.boss.mesh = null;
    }
    state.shakeTimer = 0.38;
    if (isOnlineHost(save)) broadcastOnlineOutcome('boss_victory');
    state.victoryPending = 'boss';
    state.victoryDelay = 2.35;
  }
}

function applyParryStunToEnemy(attacker = null) {
  let targetEnemy = attacker;
  if (!targetEnemy) {
    if (state.combatType === 'boss' && state.boss && state.boss.hp > 0) {
      targetEnemy = state.boss;
    } else if (state.combatType === 'dungeon' && Array.isArray(state.mobs) && state.mobs.length > 0) {
      let bestD = Infinity;
      state.mobs.forEach((m) => {
        if (!m || m.hp <= 0) return;
        const d = Math.hypot(m.x - state.player.x, m.z - state.player.z);
        if (d < bestD) { bestD = d; targetEnemy = m; }
      });
    } else if (state.combatType === 'duel' && state.duel?.opp) {
      targetEnemy = state.duel.opp;
    }
  }
  if (!targetEnemy) return;
  // Exact 0.3s Parry Stagger/Stun!
  targetEnemy.parryStunTimer = Math.max(targetEnemy.parryStunTimer || 0, 0.30);
  targetEnemy.chargeTimer = 0;
  targetEnemy.swingTimer = 0;
  if (Array.isArray(targetEnemy.pendingHits)) targetEnemy.pendingHits.length = 0;
  if (Array.isArray(targetEnemy.pendingStabs)) targetEnemy.pendingStabs.length = 0;
  if (Array.isArray(targetEnemy.pendingBotEvents)) targetEnemy.pendingBotEvents.length = 0;
  const eCtrl = targetEnemy.mesh?.userData?.animCtrl;
  if (eCtrl) eCtrl.triggerHit();
  if (typeof targetEnemy.x === 'number' && typeof targetEnemy.z === 'number') {
    combatVfx.spawnHitSparks({ x: targetEnemy.x, y: 1.15, z: targetEnemy.z, color: 0xfde047, count: 12 });
    spawnFloatingText('⚡ 경직!', targetEnemy.x, targetEnemy.z, '#38bdf8');
  }
}

function isAttackBlockedFromFront(attackerOrPos = null) {
  // v21.51 Directional Front-Only Guard: blocks attacks from front 120° arc (dot >= 0.50); side & rear hits deal full normal damage!
  const fx = Math.sin(state.player.rotY || 0);
  const fz = Math.cos(state.player.rotY || 0);
  let sx = null;
  let sz = null;
  if (attackerOrPos && typeof attackerOrPos.x === 'number' && typeof attackerOrPos.z === 'number') {
    sx = attackerOrPos.x;
    sz = attackerOrPos.z;
  } else if (state.combatType === 'duel' && state.duel?.opp) {
    sx = state.duel.opp.x;
    sz = state.duel.opp.z;
  } else if (state.combatType === 'boss' && state.boss) {
    sx = state.boss.x;
    sz = state.boss.z;
  }
  if (sx === null || sz === null) return true;
  const dx = sx - state.player.x;
  const dz = sz - state.player.z;
  const dist = Math.hypot(dx, dz);
  if (dist < 0.18) return true;
  const dot = (dx * fx + dz * fz) / dist;
  return dot >= 0.50;
}

function damagePlayer(rawDmg, attackerElem = 'none', attacker = null, opts = {}) {
  if (state.player.downed || state.player.invulnTimer > 0) return;
  const unblockable = Boolean(opts && opts.unblockable);
  const wasGuarding = (state.player.guardTimer || 0) > 0;

  // v21.47 + v21.51 + v21.60 Universal Hold-to-Guard & Perfect Parry
  // (FRONT ONLY — side/back hits AND unblockable ranged/ground AoE telegraphs bypass guard!)
  if (!unblockable && wasGuarding && isAttackBlockedFromFront(attacker)) {
    if ((state.player.parryWindowTimer || 0) > 0) {
      // PERFECT PARRY: 0 damage + enemy 0.3s stagger + brief hitstop + short 0.4s guard CD!
      state.player.invulnTimer = 0.16;
      cancelPlayerGuard(0.4);
      state.hitstopTimer = 0.06;
      state.shakeTimer = 0.12;
      combatVfx.spawnHitSparks({ x: state.player.x, y: 1.12, z: state.player.z, color: 0xfde047, count: 14 });
      spawnFloatingText('⚡ PARRY!', state.player.x, state.player.z, '#fde047');
      applyParryStunToEnemy(attacker);
      if (opts && typeof opts.onParry === 'function') opts.onParry();
      return 'parry';
    }
    // Standard Guard Block: 75% damage reduction, metallic spark, no hit flinch!
    const statsG = getPlayerStats();
    const incG = calcIncomingElementMult(attackerElem, statsG.weaponElement, statsG.petElement);
    let guardedDmg = Math.max(1, Math.round(((rawDmg * incG.mult) - statsG.def * 0.55) * 0.25));
    state.shakeTimer = 0.07;
    combatVfx.spawnHitSparks({ x: state.player.x, y: 1.08, z: state.player.z, color: 0x7dd3fc, count: 8 });
    if (state.player.shield > 0) {
      const absorbed = Math.min(state.player.shield, guardedDmg);
      state.player.shield = Math.max(0, state.player.shield - absorbed);
      if (state.player.shield <= 0) state.player.shieldTimer = 0;
      guardedDmg -= absorbed;
    }
    if (guardedDmg > 0) {
      state.player.hp = Math.max(0, state.player.hp - guardedDmg);
      spawnFloatingText(`🛡️ GUARD -${guardedDmg}`, state.player.x, state.player.z, '#7dd3fc');
    } else {
      spawnFloatingText('🛡️ GUARD!', state.player.x, state.player.z, '#7dd3fc');
    }
    if (state.player.hp <= 0) {
      state.player.downed = true;
      cancelPlayerGuard(0);
      setTimeout(() => {
        if (state.mode === 'combat' && state.player.downed && !state.victoryPending) handleDefeat();
      }, 750);
    }
    return;
  }

  const stats = getPlayerStats();
  const inc = calcIncomingElementMult(attackerElem, stats.weaponElement, stats.petElement);
  let actual = Math.max(12, Math.round((rawDmg * inc.mult) - stats.def * 0.55));
  state.shakeTimer = 0.14;
  if (state.player.shield > 0) {
    const absorbed = Math.min(state.player.shield, actual);
    state.player.shield = Math.max(0, state.player.shield - absorbed);
    if (state.player.shield <= 0) state.player.shieldTimer = 0;
    actual -= absorbed;
    spawnFloatingText(`보호막 -${absorbed}`, state.player.x, state.player.z, '#38bdf8');
  }
  if (unblockable && wasGuarding) {
    cancelPlayerGuard(0.45);
  }
  if (actual > 0) {
    state.player.hp = Math.max(0, state.player.hp - actual);
    if (state.player.mesh?.userData?.animCtrl) state.player.mesh.userData.animCtrl.triggerHit();
    combatVfx.spawnHitSparks({ x: state.player.x, y: 1.05, z: state.player.z, color: (unblockable && wasGuarding) ? 0xf97316 : 0xf87171, count: (unblockable && wasGuarding) ? 10 : 6 });
    spawnFloatingText((unblockable && wasGuarding) ? `💥 가드 불가 -${actual}` : `-${actual}`, state.player.x, state.player.z, (unblockable && wasGuarding) ? '#fb923c' : '#f87171');
  }
  if (state.player.hp <= 0) {
    state.player.downed = true;
    const hasLiveRemotePeer = isOnlineMultiParty(save) && Object.values(state.remotePeers).some((p) => p && !p.downed && p.mode === 'combat');
    if (hasLiveRemotePeer) {
      showToast('💀 전투 불능!');
    } else {
      showToast('💀 전투 불능! 쓰러졌습니다...');
      setTimeout(() => {
        if (state.mode === 'combat' && state.player.downed && !state.victoryPending) {
          handleDefeat();
        }
      }, 750);
    }
  }
}

function handleVictory() {
  const f = state.boss.data;
  const statsBefore = getPlayerStats();
  const jobSkillIds = getAllVisibleSkillIds(save);
  const unlockedBefore = new Set(
    jobSkillIds.filter((sid) => checkWeaponSkillUnlock(SKILLS[sid], save, statsBefore.totalStats).unlocked)
  );

  clearCombatEntities();
  state.mode = 'town';

  const rewardRuby = 5 + f.floor * 2;
  save.col += f.rewardCol;
  save.stone += f.rewardStone;
  save.ruby = (save.ruby || 0) + rewardRuby;
  save.bossKills = (save.bossKills || 0) + 1;
  recordGuildActivity(save, 'boss', 1);
  if (!Array.isArray(save.clearedFloors)) save.clearedFloors = [];
  if (!save.clearedFloors.includes(f.floor)) save.clearedFloors.push(f.floor);

  const expBoostActive = (save.boosters?.expBattles || 0) > 0;
  const luckBoostActive = (save.boosters?.luckBattles || 0) > 0;
  const baseBossExp = f.rewardExp || 115;
  const expGain = expBoostActive ? Math.round(baseBossExp * 1.3) : baseBossExp;
  if (expBoostActive) save.boosters.expBattles = Math.max(0, save.boosters.expBattles - 1);
  if (luckBoostActive) save.boosters.luckBattles = Math.max(0, save.boosters.luckBattles - 1);
  const lvRes = grantExp(expGain);

  if (f.floor >= save.unlockedFloor && f.floor < 10) save.unlockedFloor = f.floor + 1;
  broadcastMyFloorProgressToParty(true);

  const statsAfter = getPlayerStats();
  const newlyUnlocked = jobSkillIds.filter(
    (sid) => !unlockedBefore.has(sid) && checkWeaponSkillUnlock(SKILLS[sid], save, statsAfter.totalStats).unlocked
  );

  const gearSlots = ['head', 'chest', 'legs', 'boots', 'cloak', 'necklace', 'accessory'];
  const drops = [
    generateLootItem({ floorNum: f.floor, jobId: save.jobId, forcedSlot: 'weapon' }),
    generateLootItem({ floorNum: f.floor, jobId: save.jobId, forcedSlot: gearSlots[Math.floor(Math.random() * gearSlots.length)] }),
    generateLootItem({ floorNum: f.floor, jobId: save.jobId, forcedSlot: gearSlots[Math.floor(Math.random() * gearSlots.length)] })
  ];
  if (Math.random() < (luckBoostActive ? 0.375 : 0.25)) drops.push(generateLootItem({ floorNum: f.floor, jobId: save.jobId }));
  let bossOverflowCnt = 0;
  drops.forEach((item) => {
    if (addGearToBagOrStorage(save, item) === 'storage') bossOverflowCnt++;
  });
  if (bossOverflowCnt > 0) {
    showToast(`📦 가방 최대(${MAX_BAG_CAPACITY}칸) 초과! 보스 보상 장비 ${bossOverflowCnt}개가 창고로 자동 보관되었습니다.`);
  }

  // Floor Boss Exclusive Crafting Material Drop (Guaranteed 2~3)
  const matDrops = [];
  const mDrop = rollSafeMaterialDrop(f.floor, 'boss');
  if (mDrop) {
    addMaterial(save, mDrop.matId, mDrop.qty);
    matDrops.push(mDrop);
  }
  const matSummary = mergeMaterialSummary(matDrops);

  if (!Array.isArray(save.clearedBossGiftFloors)) save.clearedBossGiftFloors = [];
  const isFirstBossGiftClear = !save.clearedBossGiftFloors.includes(f.floor);
  const rawBossCons = (rollSafeConsumableDrop(f.floor, 'boss') || []).filter((c) => c?.itemId && !isRemovedConsumableId(c.itemId));
  const consDrops = rawBossCons.filter((c) => !isGiftBoxConsumableId(c.itemId));
  let firstBossGiftHtml = '';
  if (isFirstBossGiftClear) {
    save.clearedBossGiftFloors.push(f.floor);
    const giftId = getFloorDungeonGiftBoxId(f.floor);
    consDrops.push({ itemId: giftId, qty: 1 });
    firstBossGiftHtml = `<div style="margin-top:6px;color:#fde047;font-size:11.5px;font-weight:900">🎁 ${f.floor}층 보스 최초 토벌 [${f.floor}층 장비 선물상자] 지급! (이후 중복 지급 불가)</div>`;
  }
  consDrops.forEach((c) => addConsumable(save, c.itemId, c.qty));
  const consSummary = mergeConsumableSummary(consDrops);

  persistSave();

  const lvUpHtml = lvRes.gainedLevels > 0
    ? `<div class="result-lvup-banner">🎉 LEVEL UP! Lv.${lvRes.startLv} → Lv.${lvRes.endLv} (특성 +${lvRes.gainedPts}pt · 스킬 +${lvRes.gainedSp} SP)</div>`
    : '';
  const unlockHtml = newlyUnlocked.length > 0
    ? `<div style="margin-top:6px;color:#c084fc;font-size:11.5px;font-weight:900">⚡ 신규 스킬 해금: ${newlyUnlocked.map((sid) => SKILLS[sid].name).join(', ')}!</div>`
    : '';

  document.getElementById('result-title').textContent = `FLOOR ${String(f.floor).padStart(2, '0')} CLEAR!`;
  document.getElementById('result-desc').textContent = f.floor < 10 ? `${f.name} 토벌 완료! (다음 ${f.floor + 1}-1 던전 개방)` : `${f.name} 토벌 완료! (10층 불멸의 스켈레톤 군주 정복!)`;
  document.getElementById('result-rewards').innerHTML = `
    ${lvUpHtml}
    <div class="result-currency-row">
      <span class="result-curr-chip">💰 콜 <strong>+${f.rewardCol.toLocaleString()}</strong></span>
      <span class="result-curr-chip">💎 강화석 <strong>+${f.rewardStone}</strong></span>
      <span class="result-curr-chip">♦️ 루비 <strong>+${rewardRuby}</strong></span>
      <span class="result-curr-chip">✨ EXP <strong>+${expGain}</strong></span>
    </div>
    ${firstBossGiftHtml}
    ${unlockHtml}
  `;
  document.getElementById('result-loot-list').innerHTML = buildClearLootIconsHtml({
    gearList: drops,
    materials: matDrops,
    consumables: consDrops
  });

  document.getElementById('modal-result').classList.remove('hidden');
  updateHud();
}

function handleDefeat() {
  clearCombatEntities(); state.mode = 'town';
  document.getElementById('result-title').textContent = 'PARTY WIPED';
  document.getElementById('result-desc').textContent = '파티가 전멸했습니다. 대장간에서 전용 재료로 장비를 제작·강화하고 재도전하세요.';
  document.getElementById('result-rewards').innerHTML = '<div>💡 팁: 중간보스와 층 보스에게 얻은 전용 재료로 대장간에서 구간 장비를 제작할 수 있습니다!</div>';
  document.getElementById('result-loot-list').innerHTML = '';
  document.getElementById('modal-result').classList.remove('hidden');
}

function updateMobs(dt) {
  if (isOnlineClient(save)) {
    state.mobs.forEach((m) => {
      const mCtrl = m.mesh?.userData?.animCtrl;
      if (Array.isArray(m.pendingHits)) {
        for (let hi = m.pendingHits.length - 1; hi >= 0; hi--) {
          const ph = m.pendingHits[hi];
          ph.delay -= dt;
          if (ph.delay <= 0) {
            m.pendingHits.splice(hi, 1);
            if (m.hp > 0 && (m.staggeredTimer || 0) <= 0 && !state.player.downed) {
              const hitR = ph.radius || (m.isMidBoss ? 3.55 : 2.65);
              if (Math.hypot(state.player.x - m.x, state.player.z - m.z) <= hitR) {
                damagePlayer(Math.max(1, Math.round(m.atk * (ph.mult || 1.0))), m.element || 'none', m);
              }
            }
          }
        }
      }
      const prevX = m.x, prevZ = m.z;
      if (typeof m.tx === 'number' && typeof m.tz === 'number') {
        const err = Math.hypot(m.tx - m.x, m.tz - m.z);
        if (err < 0.05) {
          m.x = m.tx;
          m.z = m.tz;
        } else {
          const a = Math.min(1, dt * 14);
          m.x += (m.tx - m.x) * a;
          m.z += (m.tz - m.z) * a;
        }
        m.rotY = lerpAngle(m.rotY || 0, m.tRotY ?? m.rotY ?? 0, Math.min(1, dt * 14));
      }
      m.mesh.position.set(m.x, 0, m.z);
      m.mesh.rotation.y = m.rotY;
      const spd = Math.hypot(m.x - prevX, m.z - prevZ) / Math.max(0.001, dt);
      if (mCtrl) {
        mCtrl.staggered = (m.staggeredTimer || 0) > 0;
        const attackingNow = mCtrl.actionType === 'attack' && mCtrl.actionTimer > 0;
        mCtrl.setLocomotion(spd > 0.72 && !attackingNow && !mCtrl.staggered ? 'run' : 'idle', spd > 0.72 ? 1.2 : 1.0);
        mCtrl.update(dt);
      }
    });
    return;
  }

  if (state.combatType === 'dungeon' && state.dungeonWaveDelay > 0) {
    state.dungeonWaveDelay -= dt;
    if (state.dungeonWaveDelay <= 0 && state.currentDungeon) {
      spawnDungeonWave(state.dungeonWave + 1);
      if (isOnlineHost(save)) broadcastOnlineWorld(buildHostWorldSnapshot(), true);
    }
    return;
  }

  if (state.combatType === 'boss' && state.mobs.length === 0) return;

  // v21.62 Entry Grace Delay: Hold mobs still in idle until player moves/acts + 1.0s!
  if (!state.combatEngaged || (state.enemyWakeTimer || 0) > 0) {
    state.mobs.forEach((m) => {
      const mCtrl = m.mesh?.userData?.animCtrl;
      if (mCtrl) {
        mCtrl.setLocomotion('idle', 1.0);
        mCtrl.update(dt);
      }
    });
    return;
  }

  const candidates = [];
  if (!state.player.downed) candidates.push({ id: 'player', isPlayer: true, ref: state.player });
  state.allies.forEach((a, idx) => { if (!a.downed) candidates.push({ id: `ally_${idx}`, isPlayer: false, ref: a }); });
  Object.entries(state.remotePeers).forEach(([k, p]) => {
    if (p && !p.downed && p.mode === 'combat') candidates.push({ id: `remote_${k}`, isPlayer: false, isRemote: true, ref: p });
  });
  if (candidates.length === 0) return handleDefeat();

  state.mobs.forEach((m) => {
    const mCtrl = m.mesh?.userData?.animCtrl;
    // v21.47 Perfect Parry 0.3s Stagger/Stun!
    if ((m.parryStunTimer || 0) > 0) {
      m.parryStunTimer = Math.max(0, m.parryStunTimer - dt);
      if (Array.isArray(m.pendingHits)) m.pendingHits.length = 0;
      m.chargeTimer = 0;
      if (mCtrl) {
        mCtrl.setLocomotion('idle', 0.3);
        mCtrl.update(dt);
      } else if (m.mesh) {
        m.mesh.rotation.z = m.parryStunTimer > 0 ? Math.sin(performance.now() * 0.06) * 0.16 : 0;
      }
      return;
    }
    // v21.37 Smooth Flying Knockback Physics (blasts mobs cleanly outside Sanctuary dome!)
    if ((m.kbTimer || 0) > 0) {
      m.kbTimer = Math.max(0, m.kbTimer - dt);
      const kbDur = Math.max(0.01, m.kbDuration || 0.34);
      const kbP = 1 - m.kbTimer / kbDur;
      const easeSpd = Math.max(0.18, 1.55 * (1 - kbP * 0.80));
      m.x += (m.kbVx || 0) * easeSpd * dt;
      m.z += (m.kbVz || 0) * easeSpd * dt;
      clampArenaPos(m);
      const kbY = Math.sin(kbP * Math.PI) * (m.kbArcY || 0.95);
      if (m.mesh) m.mesh.position.set(m.x, kbY, m.z);
      if (mCtrl) {
        mCtrl.setLocomotion('idle', 0.6);
        mCtrl.update(dt);
      }
      if (m.kbTimer <= 0 && m.mesh) {
        m.mesh.position.y = 0;
        combatVfx.spawnHitSparks({ x: m.x, y: 0.25, z: m.z, color: 0xbae6fd, count: 4 });
      }
      return;
    }
    if (m.staggeredTimer > 0) {
      m.staggeredTimer -= dt;
      if (Array.isArray(m.pendingHits)) m.pendingHits.length = 0;
      m.chargeTimer = 0;
      if (mCtrl) {
        mCtrl.staggered = true;
        mCtrl.setLocomotion('idle', 0.6);
        mCtrl.update(dt);
      } else {
        m.mesh.rotation.z = Math.sin(performance.now() * 0.03) * 0.14;
        if (m.staggeredTimer <= 0) m.mesh.rotation.z = 0;
      }
      return;
    } else if (mCtrl) {
      mCtrl.staggered = false;
    }

    m.aggroTimer = Math.max(0, (m.aggroTimer || 0) - dt);
    let target = candidates.find((c) => c.id === m.aggroTargetId) || null;
    if (!target || m.aggroTimer <= 0) {
      let bestC = candidates[0], bestScore = Infinity;
      candidates.forEach((c) => {
        const d = Math.hypot(c.ref.x - m.x, c.ref.z - m.z);
        const tankBias = c.ref.weaponTypeId === 'sword_shield' ? 0.78 : 1.0;
        const score = d * tankBias * (0.88 + Math.random() * 0.24);
        if (score < bestScore) { bestScore = score; bestC = c; }
      });
      target = bestC;
      m.aggroTargetId = target.id;
      m.aggroTimer = 3.5 + Math.random() * 2.0;
    }

    if (!Array.isArray(m.pendingHits)) m.pendingHits = [];
    const isPigMob = mCtrl?.key === 'pig_base';
    const isOrcArcher = m.mobKind === 'orc_archer' || mCtrl?.key === 'orc_archer';
    const isGhoulMob = m.mobKind === 'ghoul' || mCtrl?.key === 'ghoul';
    const isTreeGolemMob = m.mobKind === 'tree_golem' || mCtrl?.key === 'tree_golem';
    const isMagmaGolemMob = m.mobKind === 'magma_golem' || mCtrl?.key === 'magma_golem';
    const isBogGolemMob = m.mobKind === 'bog_golem' || mCtrl?.key === 'bog_golem';
    const isSeaOccultistMob = m.mobKind === 'sea_occultist' || mCtrl?.key === 'sea_occultist';
    const isSkeletonWarriorMob = m.mobKind === 'skeleton_warrior' || mCtrl?.key === 'skeleton_warrior';
    m.swingTimer = Math.max(0, (m.swingTimer || 0) - dt);
    const mobSwingingNow = m.swingTimer > 0 || (m.chargeTimer || 0) > 0 || m.pendingHits.length > 0 || (mCtrl && mCtrl.actionType === 'attack' && mCtrl.actionTimer > 0);

    const dx = target.ref.x - m.x, dz = target.ref.z - m.z;
    const dist = Math.hypot(dx, dz);
    let mobMoving = false;
    let pigRushingNow = false;

    // v21.63: Floor 5 Ghoul agile pounce-leap lunge physics
    if (isGhoulMob && (m.chargeTimer || 0) > 0) {
      m.chargeTimer = Math.max(0, m.chargeTimer - dt);
      const elapsed = (m.chargeDuration || 0.58) - m.chargeTimer;
      if (elapsed >= 0.14 && elapsed <= 0.46) {
        const leapSpd = m.isMidBoss ? 10.6 : 9.4;
        m.x += (m.chargeDirX || 0) * leapSpd * dt;
        m.z += (m.chargeDirZ || 1) * leapSpd * dt;
        clampArenaPos(m);
        const hitR = m.isMidBoss ? 2.45 : 1.75;
        if (!m.chargeHitPlayer && !state.player.downed && Math.hypot(state.player.x - m.x, state.player.z - m.z) <= hitR) {
          m.chargeHitPlayer = true;
          combatVfx.spawnHitSparks({ x: state.player.x, y: 1.05, z: state.player.z, color: 0x2dd4bf, count: 8 });
          damagePlayer(Math.max(1, Math.round(m.atk * (m.isMidBoss ? 1.22 : 1.08))), m.element || 'none', m);
        }
        if (!m.chargeHitAllies) m.chargeHitAllies = new Set();
        state.allies.forEach((a, aIdx) => {
          if (!a.downed && !m.chargeHitAllies.has(aIdx) && Math.hypot(a.x - m.x, a.z - m.z) <= hitR) {
            m.chargeHitAllies.add(aIdx);
            const rawAlly = Math.round(m.atk * (m.isMidBoss ? 0.76 : 0.68));
            const dmg = Math.max(5, rawAlly - a.shield);
            a.shield = Math.max(0, a.shield - rawAlly);
            a.hp = Math.max(0, a.hp - dmg);
            if (a.hp <= 0) a.downed = true;
          }
        });
      }
    } else if (isPigMob && (m.chargeTimer || 0) > 0) {
      m.chargeTimer = Math.max(0, m.chargeTimer - dt);
      const elapsed = (m.chargeDuration || 0.62) - m.chargeTimer;
      // 0.00~0.24s: brief crouch telegraph, 0.24~0.56s: fast forward rush!
      if (elapsed >= 0.24 && elapsed <= 0.56) {
        pigRushingNow = true;
        const rushSpd = m.isMidBoss ? 9.8 : 8.9;
        m.x += (m.chargeDirX || 0) * rushSpd * dt;
        m.z += (m.chargeDirZ || 1) * rushSpd * dt;
        clampArenaPos(m);

        // Single impact check along the rush trajectory
        const hitR = m.isMidBoss ? 2.25 : 1.65;
        if (!m.chargeHitPlayer && !state.player.downed && Math.hypot(state.player.x - m.x, state.player.z - m.z) <= hitR) {
          m.chargeHitPlayer = true;
          damagePlayer(Math.max(1, Math.round(m.atk * (m.isMidBoss ? 1.15 : 1.05))), m.element || 'none', m);
        }
        if (!m.chargeHitAllies) m.chargeHitAllies = new Set();
        state.allies.forEach((a, aIdx) => {
          if (!a.downed && !m.chargeHitAllies.has(aIdx) && Math.hypot(a.x - m.x, a.z - m.z) <= hitR) {
            m.chargeHitAllies.add(aIdx);
            const rawAlly = Math.round(m.atk * (m.isMidBoss ? 0.72 : 0.65));
            const dmg = Math.max(5, rawAlly - a.shield);
            a.shield = Math.max(0, a.shield - rawAlly);
            a.hp = Math.max(0, a.hp - dmg);
            if (a.hp <= 0) a.downed = true;
          }
        });
      }
    } else if (!mobSwingingNow) {
      // Smooth turn toward target + deadband hysteresis to eliminate 0.1mm micro-shuffling!
      m.rotY = lerpAngle(m.rotY || 0, Math.atan2(dx, dz), Math.min(1, dt * 12));
      m.mesh.rotation.y = m.rotY;
      const desiredStop = isPigMob ? (m.isMidBoss ? 3.15 : 2.7) : m.range;
      const stopGoal = Math.max(1.25, desiredStop - 0.14);
      const resumeChaseDist = desiredStop + 0.85;

      if (m.isChasing) {
        if (dist <= stopGoal) {
          m.isChasing = false;
        }
      } else if (dist > resumeChaseDist) {
        m.isChasing = true;
      }

      if (m.isChasing && dist > stopGoal) {
        const moveSpd = isPigMob ? m.speed * 0.88 : m.speed;
        const step = Math.min(moveSpd * dt, dist - stopGoal);
        m.x += (dx / dist) * step;
        m.z += (dz / dist) * step;
        mobMoving = true;
        if (dist - step <= stopGoal + 0.02) {
          m.isChasing = false;
        }
      }

      // Soft separation: only separate when chasing or genuinely overlapping (never fight the stop boundary!)
      const minSep = m.isChasing ? 1.45 : 1.05;
      state.mobs.forEach((other) => {
        if (other === m) return;
        const ox = m.x - other.x, oz = m.z - other.z;
        const od = Math.hypot(ox, oz);
        if (od > 0.01 && od < minSep) {
          const pushSpd = m.isChasing ? 1.55 : 0.95;
          const pushStep = Math.min(pushSpd * dt, (minSep - od) * 0.5);
          m.x += (ox / od) * pushStep;
          m.z += (oz / od) * pushStep;
        }
      });
      clampArenaPos(m);
    }
    m.mesh.position.set(m.x, 0, m.z);
    m.mesh.rotation.y = m.rotY;

    for (let hi = m.pendingHits.length - 1; hi >= 0; hi--) {
      const ph = m.pendingHits[hi];
      ph.delay -= dt;
      if (ph.delay <= 0) {
        m.pendingHits.splice(hi, 1);
        if (m.hp <= 0 || m.staggeredTimer > 0) continue;
        if (ph.fireBoneSpear) {
          const baseAng = typeof ph.aimAng === 'number' ? ph.aimAng : m.rotY;
          const spreads = Array.isArray(ph.spreads) ? ph.spreads : [0];
          spreads.forEach((off) => {
            const ang = baseAng + off;
            const fx = Math.sin(ang), fz = Math.cos(ang);
            spawnBossProjectile(m.x + fx * 0.95, m.z + fz * 0.95, fx, fz, {
              shape: 'bone_spear',
              color: 0xf5f5f4,
              haloColor: m.isMidBoss ? 0xe879f9 : 0xa855f7,
              speed: m.isMidBoss ? 13.8 : 12.2,
              maxDist: 18.0,
              hitRadius: 0.92,
              dmg: Math.max(1, Math.round(m.atk * (ph.mult || 0.94))),
              sourceBoss: m
            });
          });
          combatVfx.spawnHitSparks({ x: m.x + Math.sin(baseAng) * 0.95, y: 1.35, z: m.z + Math.cos(baseAng) * 0.95, color: 0xc084fc, count: 7 });
          continue;
        }
        if (ph.fireInkOrb) {
          const baseAng = typeof ph.aimAng === 'number' ? ph.aimAng : m.rotY;
          const spreads = Array.isArray(ph.spreads) ? ph.spreads : [0];
          spreads.forEach((off) => {
            const ang = baseAng + off;
            const fx = Math.sin(ang), fz = Math.cos(ang);
            spawnBossProjectile(m.x + fx * 0.95, m.z + fz * 0.95, fx, fz, {
              shape: 'ink_orb',
              color: 0x1e1b4b,
              haloColor: m.isMidBoss ? 0x22d3ee : 0x38bdf8,
              speed: m.isMidBoss ? 12.8 : 11.2,
              maxDist: 17.5,
              hitRadius: 0.92,
              dmg: Math.max(1, Math.round(m.atk * (ph.mult || 0.92))),
              sourceBoss: m
            });
          });
          combatVfx.spawnHitSparks({ x: m.x + Math.sin(baseAng) * 0.9, y: 1.35, z: m.z + Math.cos(baseAng) * 0.9, color: 0x22d3ee, count: 6 });
          continue;
        }
        if (ph.fireArrow) {
          const baseAng = typeof ph.aimAng === 'number' ? ph.aimAng : m.rotY;
          const spreads = Array.isArray(ph.spreads) ? ph.spreads : [0];
          spreads.forEach((off) => {
            const ang = baseAng + off;
            const fx = Math.sin(ang), fz = Math.cos(ang);
            const sx = m.x + fx * 0.95, sz = m.z + fz * 0.95;
            spawnBossProjectile(sx, sz, fx, fz, {
              shape: 'arrow',
              color: 0xfde68a,
              haloColor: m.isMidBoss ? 0xef4444 : 0xf97316,
              speed: m.isMidBoss ? 14.2 : 12.6,
              maxDist: 18.5,
              hitRadius: 0.85,
              dmg: Math.max(1, Math.round(m.atk * (ph.mult || 0.90))),
              sourceBoss: m
            });
          });
          combatVfx.spawnHitSparks({ x: m.x + Math.sin(baseAng) * 0.9, y: 1.35, z: m.z + Math.cos(baseAng) * 0.9, color: 0xfbbf24, count: 5 });
          continue;
        }
        const hitR = ph.radius || (m.isMidBoss ? 3.55 : 2.65);
        const strikeAtk = Math.max(1, Math.round(m.atk * (ph.mult || 1.0)));
        if (ph.golemSlamVfx) {
          combatVfx.spawnSkillWave({ x: m.x, z: m.z, color: 0x4ade80, maxRadius: hitR, duration: 0.34 });
          combatVfx.spawnHitSparks({ x: m.x, y: 0.7, z: m.z, color: 0x86efac, count: 10 });
          state.shakeTimer = Math.max(state.shakeTimer || 0, 0.12);
          if (m.isMidBoss && !state.player.downed && Math.hypot(state.player.x - m.x, state.player.z - m.z) <= hitR) {
            applyPlayerRootSnare(1.2, '🌿 이끼 뿌리 속박!');
          }
        }
        if (ph.magmaSlamVfx) {
          combatVfx.spawnSkillWave({ x: m.x, z: m.z, color: 0xf97316, maxRadius: hitR, duration: 0.36 });
          combatVfx.spawnHitSparks({ x: m.x, y: 0.8, z: m.z, color: 0xfde047, count: 14 });
          state.shakeTimer = Math.max(state.shakeTimer || 0, 0.16);
        }
        if (ph.skelSlamVfx) {
          combatVfx.spawnSkillWave({ x: m.x, z: m.z, color: 0xa855f7, maxRadius: hitR, duration: 0.36 });
          combatVfx.spawnHitSparks({ x: m.x, y: 0.9, z: m.z, color: 0xe879f9, count: 14 });
          state.shakeTimer = Math.max(state.shakeTimer || 0, 0.16);
        }
        if (ph.seaSlamVfx) {
          combatVfx.spawnSkillWave({ x: m.x, z: m.z, color: 0x22d3ee, maxRadius: hitR, duration: 0.36 });
          combatVfx.spawnHitSparks({ x: m.x, y: 0.85, z: m.z, color: 0x67e8f9, count: 14 });
          state.shakeTimer = Math.max(state.shakeTimer || 0, 0.16);
          if (m.isMidBoss && !state.player.downed && Math.hypot(state.player.x - m.x, state.player.z - m.z) <= hitR) {
            applyPlayerMudSlow(1.6, '🐙 심해 먹물 둔화!');
          }
        }
        if (ph.bogSlamVfx) {
          combatVfx.spawnSkillWave({ x: m.x, z: m.z, color: 0x2dd4bf, maxRadius: hitR, duration: 0.36 });
          combatVfx.spawnHitSparks({ x: m.x, y: 0.8, z: m.z, color: 0x99f6e4, count: 14 });
          state.shakeTimer = Math.max(state.shakeTimer || 0, 0.16);
          if (m.isMidBoss && !state.player.downed && Math.hypot(state.player.x - m.x, state.player.z - m.z) <= hitR) {
            applyPlayerMudSlow(1.8, '🌿 늪이끼 둔화!');
          }
        }
        if (!state.player.downed && Math.hypot(state.player.x - m.x, state.player.z - m.z) <= hitR) {
          damagePlayer(strikeAtk, m.element || 'none', m);
        }
        state.allies.forEach((a) => {
          if (!a.downed && Math.hypot(a.x - m.x, a.z - m.z) <= hitR) {
            const rawAlly = Math.round(strikeAtk * (m.isMidBoss ? 0.7 : 0.65));
            const dmg = Math.max(5, rawAlly - a.shield);
            a.shield = Math.max(0, a.shield - rawAlly);
            a.hp = Math.max(0, a.hp - dmg);
            if (a.hp <= 0) a.downed = true;
          }
        });
      }
    }

    // Subtle procedural lunge for non-GLB (3~5F) mobs
    if (!mCtrl && m.lungeTimer > 0) {
      m.lungeTimer = Math.max(0, m.lungeTimer - dt);
      const lp = Math.sin((m.lungeTimer / 0.24) * Math.PI);
      m.mesh.position.y = lp * 0.22;
      m.mesh.rotation.x = lp * 0.28;
    } else if (!mCtrl) {
      m.mesh.rotation.x = 0;
    }

    m.atkTimer -= dt;
    const isMidSwing = m.swingTimer > 0 || (m.chargeTimer || 0) > 0 || m.pendingHits.length > 0 || (mCtrl && mCtrl.actionType === 'attack' && mCtrl.actionTimer > 0);
    const triggerDist = isPigMob ? (m.isMidBoss ? 5.2 : 4.5) : (isGhoulMob ? (m.isMidBoss ? 5.4 : 4.6) : (m.range + 0.95));
    if (m.atkTimer <= 0 && !isMidSwing && dist <= triggerDist) {
      mobMoving = false;
      m.rotY = Math.atan2(dx, dz);
      m.mesh.rotation.y = m.rotY;

      if (isPigMob) {
        // Wild Boar: slow attack cadence (2.65~3.20s, midboss 2.45s), single fast rush-charge!
        m.atkTimer = m.isMidBoss ? 2.45 : (2.65 + Math.random() * 0.55);
        const atkInfo = mCtrl.triggerAttack(0);
        const cDur = atkInfo?.duration || 0.62;
        m.swingTimer = cDur;
        m.chargeDuration = cDur;
        m.chargeTimer = cDur;
        const nDist = Math.max(0.001, dist);
        m.chargeDirX = dx / nDist;
        m.chargeDirZ = dz / nDist;
        m.chargeHitPlayer = false;
        m.chargeHitAllies = new Set();
        m.atkSeq = (m.atkSeq || 0) + 1;
        m.atkVar = 0;
      } else if (isGhoulMob) {
        const doPounce = dist > 2.85 || ((m.pounceCount || 0) % 2 === 1);
        m.pounceCount = (m.pounceCount || 0) + 1;
        if (doPounce) {
          m.atkTimer = m.isMidBoss ? 1.95 : (2.15 + Math.random() * 0.45);
          const atkInfo = mCtrl ? mCtrl.triggerAttack(1) : null;
          const cDur = atkInfo?.duration || 0.58;
          m.swingTimer = cDur;
          m.chargeDuration = cDur;
          m.chargeTimer = cDur;
          const nDist = Math.max(0.001, dist);
          m.chargeDirX = dx / nDist;
          m.chargeDirZ = dz / nDist;
          m.chargeHitPlayer = false;
          m.chargeHitAllies = new Set();
          m.atkSeq = (m.atkSeq || 0) + 1;
          m.atkVar = 1;
        } else {
          m.atkTimer = m.isMidBoss ? 1.45 : (1.30 + Math.random() * 0.35);
          const atkInfo = mCtrl ? mCtrl.triggerAttack(0) : null;
          m.swingTimer = atkInfo ? Math.max(0.42, atkInfo.duration) : 0.42;
          m.atkSeq = (m.atkSeq || 0) + 1;
          m.atkVar = 0;
          const hitR = m.isMidBoss ? 3.35 : 2.55;
          m.pendingHits.push({ delay: 0.16, mult: 0.62, radius: hitR });
          m.pendingHits.push({ delay: 0.31, mult: 0.62, radius: hitR });
        }
      } else if (isSkeletonWarriorMob) {
        // Floor 10 Skeleton Warrior: aggressive bone-blade cleave; Midboss casts 3-way Bone Spear Wave & Cursed Overhead Slam
        m.skelAtkCount = (m.skelAtkCount || 0) + 1;
        const doSpearVolley = m.isMidBoss && (m.skelAtkCount % 3 === 0);
        const aimAng = Math.atan2(dx, dz);
        if (doSpearVolley) {
          m.atkTimer = 2.05;
          const atkInfo = mCtrl ? mCtrl.triggerAttack(1) : null;
          m.swingTimer = atkInfo ? Math.max(0.50, atkInfo.duration) : 0.58;
          m.atkSeq = (m.atkSeq || 0) + 1;
          m.atkVar = 1;
          m.pendingHits.push({
            delay: 0.30,
            fireBoneSpear: true,
            aimAng,
            spreads: [-0.28, 0, 0.28],
            mult: 0.84
          });
        } else {
          const heavy = m.isMidBoss && (m.skelAtkCount % 2 === 0);
          m.atkTimer = m.isMidBoss ? (heavy ? 1.85 : 1.55) : (1.50 + Math.random() * 0.28);
          const atkInfo = mCtrl ? mCtrl.triggerAttack(heavy ? 1 : 0) : null;
          m.swingTimer = atkInfo ? Math.max(0.42, atkInfo.duration) : 0.46;
          m.atkSeq = (m.atkSeq || 0) + 1;
          m.atkVar = heavy ? 1 : 0;
          const hitR = m.isMidBoss ? (heavy ? 3.95 : 3.15) : 2.75;
          m.pendingHits.push({
            delay: heavy ? 0.30 : 0.22,
            mult: heavy ? 1.24 : (m.isMidBoss ? 1.06 : 1.0),
            radius: hitR,
            skelSlamVfx: heavy
          });
        }
      } else if (isSeaOccultistMob) {
        // Floor 9 Sea Occultist: close range -> tentacle lash/abyssal wave slam; mid range -> ink orb / 3-way volley!
        m.seaAtkCount = (m.seaAtkCount || 0) + 1;
        const doInkCast = dist > 3.1 || (m.seaAtkCount % 2 === 0);
        const aimAng = Math.atan2(dx, dz);
        if (doInkCast) {
          const isVolley = m.isMidBoss && ((m.seaAtkCount || 0) % 2 === 0);
          m.atkTimer = m.isMidBoss ? (isVolley ? 2.25 : 1.85) : (1.95 + Math.random() * 0.40);
          const atkInfo = mCtrl ? mCtrl.triggerAttack(1) : null;
          m.swingTimer = atkInfo ? Math.max(0.48, atkInfo.duration) : 0.56;
          m.atkSeq = (m.atkSeq || 0) + 1;
          m.atkVar = 1;
          m.pendingHits.push({
            delay: 0.30,
            fireInkOrb: true,
            aimAng,
            spreads: isVolley ? [-0.26, 0, 0.26] : [0],
            mult: isVolley ? 0.78 : (m.isMidBoss ? 1.04 : 0.90)
          });
        } else {
          m.atkTimer = m.isMidBoss ? 1.80 : (1.65 + Math.random() * 0.30);
          const atkInfo = mCtrl ? mCtrl.triggerAttack(0) : null;
          m.swingTimer = atkInfo ? Math.max(0.44, atkInfo.duration) : 0.48;
          m.atkSeq = (m.atkSeq || 0) + 1;
          m.atkVar = 0;
          const hitR = m.isMidBoss ? 3.85 : 2.80;
          m.pendingHits.push({
            delay: 0.24,
            mult: m.isMidBoss ? 1.18 : 1.0,
            radius: hitR,
            seaSlamVfx: m.isMidBoss
          });
        }
      } else if (isBogGolemMob) {
        // Floor 8 Ancient Bog Golem: Heavy Bog Sweep (0) & Marsh Quake Slam (1, slows on Mid-Boss!)
        m.bogSwingCount = (m.bogSwingCount || 0) + 1;
        const doSlam = m.isMidBoss ? (m.bogSwingCount % 2 === 0) : (m.bogSwingCount % 3 === 0);
        m.atkTimer = m.isMidBoss ? (doSlam ? 2.15 : 1.72) : (doSlam ? 2.05 : 1.65 + Math.random() * 0.28);
        const atkInfo = mCtrl ? mCtrl.triggerAttack(doSlam ? 1 : 0) : null;
        m.swingTimer = atkInfo ? Math.max(0.50, atkInfo.duration) : 0.58;
        m.atkSeq = (m.atkSeq || 0) + 1;
        m.atkVar = doSlam ? 1 : 0;
        const hitR = doSlam ? (m.isMidBoss ? 4.55 : 3.40) : (m.isMidBoss ? 3.60 : 2.78);
        m.pendingHits.push({
          delay: doSlam ? 0.33 : 0.23,
          mult: doSlam ? (m.isMidBoss ? 1.26 : 1.16) : 1.02,
          radius: hitR,
          bogSlamVfx: doSlam
        });
      } else if (isMagmaGolemMob) {
        // Floor 7 Furnace Magma Golem: Molten Fist Hook (0) & Furnace Eruption Slam (1, fiery shockwave!)
        m.magmaSwingCount = (m.magmaSwingCount || 0) + 1;
        const doSlam = m.isMidBoss ? (m.magmaSwingCount % 2 === 0) : (m.magmaSwingCount % 3 === 0);
        m.atkTimer = m.isMidBoss ? (doSlam ? 2.10 : 1.70) : (doSlam ? 2.00 : 1.62 + Math.random() * 0.28);
        const atkInfo = mCtrl ? mCtrl.triggerAttack(doSlam ? 1 : 0) : null;
        m.swingTimer = atkInfo ? Math.max(0.50, atkInfo.duration) : 0.58;
        m.atkSeq = (m.atkSeq || 0) + 1;
        m.atkVar = doSlam ? 1 : 0;
        const hitR = doSlam ? (m.isMidBoss ? 4.45 : 3.35) : (m.isMidBoss ? 3.55 : 2.72);
        m.pendingHits.push({
          delay: doSlam ? 0.32 : 0.22,
          mult: doSlam ? (m.isMidBoss ? 1.28 : 1.18) : 1.02,
          radius: hitR,
          magmaSlamVfx: doSlam
        });
      } else if (isTreeGolemMob) {
        // Floor 6 Ancient Tree Golem: alternates Heavy Timber Sweep (0) & Overhead Root Slam (1, seismic shockwave for Mid-Boss!)
        m.golemSwingCount = (m.golemSwingCount || 0) + 1;
        const doSlam = m.isMidBoss ? (m.golemSwingCount % 2 === 0) : (m.golemSwingCount % 3 === 0);
        m.atkTimer = m.isMidBoss ? (doSlam ? 2.15 : 1.75) : (doSlam ? 2.05 : 1.65 + Math.random() * 0.30);
        const atkInfo = mCtrl ? mCtrl.triggerAttack(doSlam ? 1 : 0) : null;
        m.swingTimer = atkInfo ? Math.max(0.48, atkInfo.duration) : 0.56;
        m.atkSeq = (m.atkSeq || 0) + 1;
        m.atkVar = doSlam ? 1 : 0;
        const hitR = doSlam ? (m.isMidBoss ? 4.35 : 3.25) : (m.isMidBoss ? 3.50 : 2.70);
        m.pendingHits.push({
          delay: doSlam ? 0.32 : 0.22,
          mult: doSlam ? (m.isMidBoss ? 1.24 : 1.15) : 1.0,
          radius: hitR,
          golemSlamVfx: doSlam
        });
      } else if (isOrcArcher) {
        // Floor 4 Orc Archer: Bow-draw -> single arrow (or 3-arrow fan volley for Orc Archer Captain!)
        const isVolley = m.isMidBoss && ((m.shotCount || 0) % 2 === 1);
        m.shotCount = (m.shotCount || 0) + 1;
        m.atkTimer = m.isMidBoss ? (isVolley ? 2.35 : 1.85) : (1.90 + Math.random() * 0.45);
        const atkInfo = mCtrl ? mCtrl.triggerAttack(isVolley ? 1 : 0) : null;
        m.swingTimer = atkInfo ? atkInfo.duration : 0.52;
        m.atkSeq = (m.atkSeq || 0) + 1;
        m.atkVar = isVolley ? 1 : 0;
        const aimAng = Math.atan2(dx, dz);
        m.pendingHits.push({
          delay: isVolley ? 0.34 : 0.27,
          fireArrow: true,
          aimAng,
          spreads: isVolley ? [-0.24, 0, 0.24] : [0],
          mult: isVolley ? 0.72 : (m.isMidBoss ? 1.02 : 0.88)
        });
      } else {
        // Floor 2 Dual Goblins & 3~5F mobs
        m.atkTimer = m.isMidBoss ? 1.75 : (1.35 + Math.random() * 0.30);
        const atkInfo = mCtrl ? mCtrl.triggerAttack() : null;
        m.swingTimer = atkInfo ? Math.max(0.36, atkInfo.duration) : 0.36;
        if (!mCtrl) m.lungeTimer = 0.24;
        m.atkSeq = (m.atkSeq || 0) + 1;
        m.atkVar = atkInfo ? atkInfo.variant : 0;

        const hitR = m.isMidBoss ? 3.55 : 2.65;
        if (atkInfo && atkInfo.variant === 2) {
          m.pendingHits.push({ delay: 0.13, mult: 0.58, radius: hitR });
          m.pendingHits.push({ delay: 0.29, mult: 0.58, radius: hitR });
        } else if (atkInfo && atkInfo.variant === 3) {
          m.pendingHits.push({ delay: 0.20, mult: 1.1, radius: hitR + 0.25 });
        } else if (atkInfo && atkInfo.variant === 4) {
          m.pendingHits.push({ delay: 0.18, mult: 1.0, radius: hitR + 0.35 });
        } else {
          m.pendingHits.push({ delay: 0.15, mult: 1.0, radius: hitR });
        }
      }
    }

    if (mCtrl) {
      const attackingNow = mCtrl.actionType === 'attack' && mCtrl.actionTimer > 0;
      if (isPigMob) {
        if (pigRushingNow) {
          mCtrl.setLocomotion('run', 2.25);
        } else if (mobMoving && !attackingNow) {
          mCtrl.setLocomotion('walk', 1.35);
        } else {
          mCtrl.setLocomotion('idle', 1.0);
        }
      } else {
        mCtrl.setLocomotion(mobMoving && !attackingNow ? 'run' : 'idle', mobMoving ? 1.25 : 1.0);
      }
      mCtrl.update(dt);
    }
  });

  if (isOnlineHost(save) && state.combatType === 'dungeon') {
    broadcastOnlineWorld(buildHostWorldSnapshot(), false);
  }
}

function updateBoss(dt) {
  const b = state.boss;
  if (!b || b.hp <= 0) return;

  const bCtrl = b.mesh?.userData?.animCtrl;

  if (isOnlineClient(save)) {
    const prevX = b.x, prevZ = b.z;
    if (typeof b.tx === 'number' && typeof b.tz === 'number') {
      const err = Math.hypot(b.tx - b.x, b.tz - b.z);
      if (err < 0.05) {
        b.x = b.tx;
        b.z = b.tz;
      } else {
        const a = Math.min(1, dt * 14);
        b.x += (b.tx - b.x) * a;
        b.z += (b.tz - b.z) * a;
      }
      b.rotY = lerpAngle(b.rotY || 0, b.tRotY ?? b.rotY ?? 0, Math.min(1, dt * 14));
    }
    b.mesh.position.set(b.x, 0, b.z);
    b.mesh.rotation.y = b.rotY;
    if (bCtrl) {
      const spd = Math.hypot(b.x - prevX, b.z - prevZ) / Math.max(0.001, dt);
      bCtrl.staggered = (b.staggeredTimer || 0) > 0;
      bCtrl.setLocomotion(spd > 0.7 ? 'run' : 'idle', spd > 0.7 ? 1.35 : 0.45);
      bCtrl.update(dt);
    } else {
      b.mesh.rotation.z = b.staggeredTimer > 0 ? Math.sin(performance.now() * 0.03) * 0.14 : 0;
    }
    return;
  }

  // v21.62 Entry Grace Delay: Hold Floor Boss still in idle until player moves/acts + 1.0s!
  if (!state.combatEngaged || (state.enemyWakeTimer || 0) > 0) {
    if (bCtrl) {
      bCtrl.setLocomotion('idle', 0.48);
      bCtrl.update(dt);
    }
    if (isOnlineHost(save)) broadcastOnlineWorld(buildHostWorldSnapshot(), false);
    return;
  }

  if ((b.parryStunTimer || 0) > 0) {
    b.parryStunTimer = Math.max(0, b.parryStunTimer - dt);
    b.chargeTimer = 0;
    if (Array.isArray(b.pendingStabs)) b.pendingStabs.length = 0;
    if (bCtrl) {
      bCtrl.setLocomotion('idle', 0.3);
      bCtrl.update(dt);
    } else if (b.mesh) {
      b.mesh.rotation.z = b.parryStunTimer > 0 ? Math.sin(performance.now() * 0.06) * 0.14 : 0;
    }
    if (isOnlineHost(save)) broadcastOnlineWorld(buildHostWorldSnapshot(), false);
    return;
  }

  if ((b.kbTimer || 0) > 0) {
    b.kbTimer = Math.max(0, b.kbTimer - dt);
    const kbDur = Math.max(0.01, b.kbDuration || 0.28);
    const kbP = 1 - b.kbTimer / kbDur;
    const easeSpd = Math.max(0.20, 1.50 * (1 - kbP * 0.78));
    b.x += (b.kbVx || 0) * easeSpd * dt;
    b.z += (b.kbVz || 0) * easeSpd * dt;
    clampArenaPos(b);
    const kbY = Math.sin(kbP * Math.PI) * (b.kbArcY || 0.28);
    if (b.mesh) b.mesh.position.set(b.x, kbY, b.z);
    if (bCtrl) {
      bCtrl.setLocomotion('idle', 0.6);
      bCtrl.update(dt);
    }
    if (b.kbTimer <= 0 && b.mesh) b.mesh.position.y = 0;
    if (isOnlineHost(save)) broadcastOnlineWorld(buildHostWorldSnapshot(), false);
    return;
  }

  if (b.staggeredTimer > 0) {
    if (Array.isArray(state.f10ClockBlades) && state.f10ClockBlades.length > 0) shatterFloor10ClockBlades(true);
    b.chargeTimer = 0;
    b.stealthLeapTimer = 0;
    b.stealthTimer = 0;
    b.isStealthed = false;
    b.pendingStabs = [];
    if (b.mesh) b.mesh.visible = true;
    b.staggeredTimer -= dt;
    if (bCtrl) {
      bCtrl.staggered = true;
      bCtrl.setLocomotion('idle', 0.35);
      bCtrl.update(dt);
    } else {
      b.mesh.rotation.z = Math.sin(performance.now() * 0.03) * 0.14;
    }
    if (b.staggeredTimer <= 0) {
      if (bCtrl) bCtrl.staggered = false;
      b.mesh.rotation.z = 0;
      if (state.totems.length === 0) setMechanicBanner('');
    }
    if (isOnlineHost(save)) broadcastOnlineWorld(buildHostWorldSnapshot(), false);
    return;
  } else if (bCtrl) {
    bCtrl.staggered = false;
  }

  const candidates = [];
  if (!state.player.downed) {
    candidates.push({
      id: 'player',
      name: save?.name || '플레이어',
      isPlayer: true,
      weaponTypeId: save?.equipped?.weapon?.weaponTypeId || 'sword_shield',
      ref: state.player
    });
  }
  state.allies.forEach((a, idx) => {
    if (!a.downed) {
      candidates.push({
        id: `ally_${idx}`,
        name: a.name || `파티원 ${idx + 1}`,
        isPlayer: false,
        weaponTypeId: a.weaponTypeId,
        ref: a
      });
    }
  });
  Object.entries(state.remotePeers).forEach(([k, p]) => {
    if (p && !p.downed && p.mode === 'combat') {
      candidates.push({
        id: `remote_${k}`,
        name: p.name || '파티원',
        isPlayer: false,
        isRemote: true,
        weaponTypeId: p.weaponTypeId,
        ref: p
      });
    }
  });
  if (candidates.length === 0) return handleDefeat();

  // v21.18 + v21.36: Sticky Rotating Party Aggro + Tank Taunt Lock (Howl!)
  const bossBusyNow = b.castingSpecial || (b.swingTimer || 0) > 0 || (b.chargeTimer || 0) > 0 || (b.stealthLeapTimer || 0) > 0 || (b.stealthTimer || 0) > 0 || (Array.isArray(b.pendingStabs) && b.pendingStabs.length > 0);
  if ((b.tauntLockTimer || 0) > 0) {
    b.tauntLockTimer = Math.max(0, b.tauntLockTimer - dt);
    if (!state.player.downed) {
      b.aggroTargetId = 'player';
      b.aggroTimer = Math.max(b.aggroTimer || 0, b.tauntLockTimer);
    } else {
      b.tauntLockTimer = 0;
    }
  }
  if (!bossBusyNow) {
    b.aggroTimer = Math.max(0, (b.aggroTimer || 0) - dt);
  }
  let target = candidates.find((c) => c.id === b.aggroTargetId) || null;
  if (!target || (!bossBusyNow && b.aggroTimer <= 0)) {
    const prevId = b.aggroTargetId;
    if (candidates.length === 1) {
      target = candidates[0];
    } else {
      // Weighted rotation: Tanks hold higher weight, previous target reduced so aggro naturally shifts every 6~8.5s
      const weights = candidates.map((c) => {
        let w = c.weaponTypeId === 'sword_shield' ? 1.85 : 1.0;
        if (prevId && c.id === prevId) w *= 0.30;
        return w;
      });
      const totalW = weights.reduce((s, v) => s + v, 0);
      let roll = Math.random() * totalW;
      target = candidates[candidates.length - 1];
      for (let ci = 0; ci < candidates.length; ci++) {
        roll -= weights[ci];
        if (roll <= 0) { target = candidates[ci]; break; }
      }
    }
    const switched = Boolean(prevId && prevId !== target.id && candidates.length > 1);
    b.aggroTargetId = target.id;
    b.aggroTimer = 6.0 + Math.random() * 2.5;
    if (switched) {
      const shortName = (target.name || '').split('_')[0];
      spawnFloatingText(`🎯 어그로: ${shortName}`, b.x, b.z, '#fbbf24');
    }
  }

  const isFloor2Assassin = b.data.floor === 2;
  const isFloor3Mage = b.data.floor === 3;
  const isFloor4Orc = b.data.floor === 4;
  const isFloor5Troll = b.data.floor === 5;
  const isFloor6Colossus = b.data.floor === 6;
  const isFloor7BoneColossus = b.data.floor === 7;
  const isFloor8FlowerGolem = b.data.floor === 8;
  const isFloor9PirateCaptain = b.data.floor === 9;
  const isFloor10SkeletonKing = b.data.floor === 10;

  // === v21.72 FLOOR 10 BOSS: IMMORTAL SKELETON LORD TICKERS (Soul Crystal Pulse & 14s Awakening Timer, Bone Cage Inside/Outside Sweep) ===
  if (isFloor10SkeletonKing && b.hp > 0) {
    if ((b.f10CrossCd || 0) > 0) b.f10CrossCd = Math.max(0, b.f10CrossCd - dt);
    if ((b.f10CageCd || 0) > 0) b.f10CageCd = Math.max(0, b.f10CageCd - dt);
    if ((b.f10ClockCd || 0) > 0) b.f10ClockCd = Math.max(0, b.f10ClockCd - dt);
    if ((b.f10GuillotineCd || 0) > 0) b.f10GuillotineCd = Math.max(0, b.f10GuillotineCd - dt);

    // 1) Soul Crystals visual pulse & 14s Immortal Awakening countdown
    const aliveCrystals = state.totems.filter((t) => t && t.isF10Phylactery && t.hp > 0);
    if (aliveCrystals.length > 0) {
      b.f10CrystalActive = true;
      aliveCrystals.forEach((cr, idx) => {
        if (cr.mesh?.userData?.crystal) {
          cr.mesh.userData.crystal.rotation.y += dt * 1.9;
          cr.mesh.userData.crystal.position.y = 1.48 + Math.sin(performance.now() * 0.004 + idx) * 0.14;
        }
        if (cr.mesh?.userData?.orbitRing) {
          cr.mesh.userData.orbitRing.rotation.z += dt * 2.8;
        }
      });
      if (b.f10CrystalHasTimer) {
        b.f10CrystalTimer = Math.max(0, (b.f10CrystalTimer || 0) - dt);
        if (b.f10CrystalTimer <= 0) {
          b.f10CrystalActive = false;
          b.f10CrystalHasTimer = false;
          const survCount = aliveCrystals.length;
          const healAmt = Math.round(b.maxHp * 0.12 * survCount);
          b.hp = Math.min(b.maxHp, b.hp + healAmt);
          for (let ti = state.totems.length - 1; ti >= 0; ti--) {
            const cr = state.totems[ti];
            if (!cr?.isF10Phylactery) continue;
            combatVfx.spawnSkillWave({ x: cr.x, z: cr.z, color: 0xa855f7, maxRadius: 4.5, duration: 0.45 });
            removeTotemAndCleanup(cr);
            state.totems.splice(ti, 1);
          }
          combatVfx.spawnSkillWave({ x: b.x, z: b.z, color: 0x4ade80, maxRadius: 7.5, duration: 0.52 });
          spawnFloatingText(`🔮 불멸 영혼 흡수! +${healAmt.toLocaleString()} HP`, b.x, b.z, '#c084fc');
          showToast(`🔮 제한시간 초과! 남은 영혼석 ${survCount}개를 흡수해 보스가 HP +${healAmt.toLocaleString()} 회복했습니다!`);
        }
      }
    } else if (b.f10CrystalActive) {
      b.f10CrystalActive = false;
      b.f10CrystalTimer = 0;
      b.f10CrystalHasTimer = false;
    }

    // 2) Bone Cage Ring (Inside-Safe / Outside-Safe Execution)
    for (let ci = state.f10BoneCages.length - 1; ci >= 0; ci--) {
      const cg = state.f10BoneCages[ci];
      cg.timer -= dt;
      const pProg = Math.max(0, Math.min(1, 1 - cg.timer / Math.max(0.01, cg.maxDuration)));
      if (cg.mesh?.userData?.fillRing) {
        const sc = cg.safeInside ? Math.max(0.15, 1.0 - pProg * 0.85) : Math.max(0.12, pProg);
        cg.mesh.userData.fillRing.scale.set(sc, sc, 1);
      }
      if (cg.mesh?.userData?.spikesGrp) {
        const rise = Math.min(1, pProg * 1.45);
        cg.mesh.userData.spikesGrp.scale.y = 0.25 + rise * 0.85;
      }
      if (cg.timer <= 0) {
        const cx = cg.x, cz = cg.z, rad = cg.radius, sIn = cg.safeInside;
        disposeGroupMeshes(cg.mesh);
        state.f10BoneCages.splice(ci, 1);
        if (b.hp > 0 && b.staggeredTimer <= 0) {
          if (bCtrl) bCtrl.triggerAttack(1);
          state.shakeTimer = 0.34;
          combatVfx.spawnSkillWave({ x: cx, z: cz, color: sIn ? 0xef4444 : 0xa855f7, maxRadius: sIn ? 15.0 : rad + 0.6, duration: 0.46 });
          combatVfx.spawnHitSparks({ x: cx, y: 1.3, z: cz, color: 0xe879f9, count: 22 });
          const isHit = (px, pz) => {
            const d = Math.hypot(px - cx, pz - cz);
            return sIn ? (d > rad + 0.15) : (d <= rad);
          };
          if (!state.player.downed && isHit(state.player.x, state.player.z)) {
            damagePlayer(Math.round(b.data.atk * 1.44), b.element || 'none', b, { unblockable: true });
            spawnFloatingText(sIn ? '💀 외곽 뼈창 멸살!' : '💀 내부 뼈감옥 처형!', state.player.x, state.player.z, '#f43f5e');
          }
          state.allies.forEach((a) => {
            if (!a.downed && isHit(a.x, a.z)) {
              const rawAlly = Math.round(b.data.atk * 0.86);
              const dmgA = Math.max(10, rawAlly - a.shield);
              a.shield = Math.max(0, a.shield - rawAlly);
              a.hp = Math.max(0, a.hp - dmgA);
              if (a.hp <= 0) a.downed = true;
            }
          });
        }
      }
    }

    // 3) Reaper's Clockwork Spectral Blades (2-blade Phase 1 / 3-blade + mid-spin Reversal Phase 2!)
    for (let bi = state.f10ClockBlades.length - 1; bi >= 0; bi--) {
      const cb = state.f10ClockBlades[bi];
      const ud = cb.mesh?.userData;
      cb.playerHitCd = Math.max(0, (cb.playerHitCd || 0) - dt);
      Object.keys(cb.allyHitCds).forEach((k) => {
        cb.allyHitCds[k] = Math.max(0, cb.allyHitCds[k] - dt);
      });

      // Show rotation direction chevrons ONLY for ~1.0s beforehand, then hide cleanly!
      if (ud && ud.arrowGrp) {
        if ((cb.dirCueTimer || 0) > 0) {
          cb.dirCueTimer = Math.max(0, cb.dirCueTimer - dt);
          ud.arrowGrp.visible = true;
          ud.arrowGrp.rotation.y += cb.spinDir * dt * 1.35;
          if (ud.arrowMat) {
            ud.arrowMat.opacity = Math.min(1, cb.dirCueTimer / 0.25) * 0.88;
          }
          if (cb.dirCueTimer <= 0) {
            ud.arrowGrp.visible = false;
          }
        } else {
          ud.arrowGrp.visible = false;
        }
      }

      if (cb.warnTimer > 0) {
        cb.warnTimer -= dt;
        const pulse = 0.25 + Math.abs(Math.sin(performance.now() * 0.014)) * 0.35;
        if (ud) {
          ud.stripMats.forEach((m) => { m.opacity = pulse; });
          ud.bladeMats.forEach((m) => { m.opacity = 0.24 + pulse * 0.35; });
        }
        if (cb.warnTimer <= 0) {
          if (bCtrl) bCtrl.triggerAttack(2);
          state.shakeTimer = Math.max(state.shakeTimer || 0, 0.28);
          combatVfx.spawnSkillWave({ x: cb.x, z: cb.z, color: 0xe879f9, maxRadius: 8.5, duration: 0.44 });
          if (ud) {
            ud.arrowGrp.visible = false;
            ud.stripMats.forEach((m) => { m.color.setHex(0xef4444); m.opacity = 0.42; });
            ud.bladeMats.forEach((m) => { m.color.setHex(0xf43f5e); m.opacity = 0.92; });
            ud.auraMats.forEach((m) => { m.color.setHex(0xa855f7); m.opacity = 0.46; });
          }
        }
        continue;
      }

      // Phase 2 halfway dramatic 1.0s direction-cue pause + reversal!
      if (cb.willReverse && !cb.reversed && cb.elapsed >= 3.20) {
        cb.reversed = true;
        cb.pauseTimer = 1.00;
        cb.dirCueTimer = 1.00;
        cb.spinDir *= -1;
        state.shakeTimer = Math.max(state.shakeTimer || 0, 0.24);
        combatVfx.spawnSkillWave({ x: cb.x, z: cb.z, color: 0xfde047, maxRadius: 7.5, duration: 0.42 });
        spawnFloatingText('⚡ 사신의 대검 역회전!', cb.x, cb.z, '#fde047');
        showToast('⚡ [역회전!] 사신의 회전 대검이 1초 후 반대 방향으로 급선회합니다!');
        if (ud) {
          ud.bladeMats.forEach((m) => { m.color.setHex(0xfde047); });
          ud.arrowGrp.scale.x *= -1;
          ud.arrowGrp.visible = true;
          if (ud.arrowMat) ud.arrowMat.opacity = 0.88;
        }
      }

      if (cb.pauseTimer > 0) {
        cb.pauseTimer -= dt;
        if (cb.pauseTimer <= 0 && ud) {
          ud.arrowGrp.visible = false;
          ud.bladeMats.forEach((m) => { m.color.setHex(0xf43f5e); });
          if (bCtrl) bCtrl.triggerAttack(2);
        }
        continue;
      }

      cb.elapsed += dt;
      cb.activeTimer -= dt;
      cb.baseAngle += cb.spinDir * cb.angSpeed * dt;
      if (ud) {
        ud.rotorGrp.rotation.y = cb.baseAngle;
      }

      // Phase 2: Weave + (Cross) and × (Diagonal X) Reaper Cross waves DURING the extended spin!
      if (cb.isP2) {
        if (cb.crossStage === 0 && cb.elapsed >= 0.55) {
          cb.crossStage = 1;
          spawnFloor10CrossOverlayWave(cb.x, cb.z, false, 1.30);
          spawnFloatingText('➕ 십자 검기 전개!', cb.x, cb.z, '#c084fc');
        } else if (cb.crossStage === 1 && cb.elapsed >= 2.00) {
          cb.crossStage = 2;
          spawnFloor10CrossOverlayWave(cb.x, cb.z, true, 1.30);
          spawnFloatingText('✖️ X자 검기 전개!', cb.x, cb.z, '#f43f5e');
        } else if (cb.crossStage === 2 && cb.reversed && cb.elapsed >= 3.85) {
          cb.crossStage = 3;
          spawnFloor10CrossOverlayWave(cb.x, cb.z, false, 1.30);
          spawnFloatingText('➕ 역회전 십자 검기!', cb.x, cb.z, '#c084fc');
        } else if (cb.crossStage === 3 && cb.reversed && cb.elapsed >= 5.25) {
          cb.crossStage = 4;
          spawnFloor10CrossOverlayWave(cb.x, cb.z, true, 1.30);
          spawnFloatingText('✖️ 역회전 X자 검기!', cb.x, cb.z, '#f43f5e');
        }
      }
      b.rotY = cb.baseAngle;
      if (b.mesh) b.mesh.rotation.y = cb.baseAngle;

      // Ambient sweeping floor sparks along blade tips
      cb.sparkAccum += dt;
      if (cb.sparkAccum >= 0.14) {
        cb.sparkAccum = 0;
        for (let k = 0; k < cb.bladeCount; k++) {
          const ang = cb.baseAngle + (k / cb.bladeCount) * Math.PI * 2;
          const rSp = 5.5 + Math.random() * 8.5;
          combatVfx.spawnHitSparks({
            x: cb.x + Math.sin(ang) * rSp,
            y: 0.75,
            z: cb.z + Math.cos(ang) * rSp,
            color: 0xe879f9,
            count: 3
          });
        }
      }

      // Active blade ray collision check
      const checkHitBlade = (px, pz) => {
        const rx = px - cb.x;
        const rz = pz - cb.z;
        for (let k = 0; k < cb.bladeCount; k++) {
          const ang = cb.baseAngle + (k / cb.bladeCount) * Math.PI * 2;
          const fx = Math.sin(ang), fz = Math.cos(ang);
          const along = rx * fx + rz * fz;
          const perp = Math.abs(rx * fz - rz * fx);
          if (along >= 0.85 && along <= cb.bladeLen && perp <= 0.92) return true;
        }
        return false;
      };

      if (!state.player.downed && cb.playerHitCd <= 0 && state.player.dashTimer <= 0 && state.player.invulnTimer <= 0 && checkHitBlade(state.player.x, state.player.z)) {
        cb.playerHitCd = 0.62;
        damagePlayer(Math.round(b.data.atk * 1.18), b.element || 'none', b, { unblockable: true });
        spawnFloatingText('⚔️ 사신의 회전 대검!', state.player.x, state.player.z, '#f43f5e');
      }
      state.allies.forEach((a, idx) => {
        if (!a.downed && (cb.allyHitCds[idx] || 0) <= 0 && checkHitBlade(a.x, a.z)) {
          cb.allyHitCds[idx] = 0.70;
          const rawAlly = Math.round(b.data.atk * 0.72);
          const dmgA = Math.max(10, rawAlly - a.shield);
          a.shield = Math.max(0, a.shield - rawAlly);
          a.hp = Math.max(0, a.hp - dmgA);
          if (a.hp <= 0) a.downed = true;
        }
      });

      if (cb.activeTimer <= 0) {
        disposeGroupMeshes(cb.mesh);
        state.f10ClockBlades.splice(bi, 1);
        b.castingSpecial = false;
        b.swingTimer = 0.45;
      }
    }
  }

  const triggerSkeletonKingMove = (moveKind) => {
    const tdx = target.ref.x - b.x;
    const tdz = target.ref.z - b.z;
    const aimAng = Math.atan2(tdx, tdz);
    const spdMult = b.phase2 ? 0.86 : 1.0;
    b.rotY = aimAng;
    b.mesh.rotation.y = aimAng;
    b.lockedAimAng = aimAng;

    if (moveKind === 'skill_reaper_cross') {
      triggerFloor10ReaperCross();
    } else if (moveKind === 'skill_bone_cage') {
      triggerFloor10BoneCageSweep();
    } else if (moveKind === 'skill_clock_blades') {
      triggerFloor10ClockworkBlades();
    } else if (moveKind === 'skill_guillotine') {
      triggerFloor10PhantomGuillotine();
    } else if (moveKind === 'skill_bone_spears') {
      const castDur = Number((0.74 * spdMult).toFixed(2));
      b.swingTimer = castDur + 0.62;
      if (bCtrl) bCtrl.triggerWindup(castDur);
      createTelegraph({
        type: 'cone', x: b.x, z: b.z, radius: 6.8, angle: aimAng,
        duration: castDur, color: 0xc084fc,
        onResolve: () => {
          if (!state.boss || state.boss.hp <= 0 || state.boss.staggeredTimer > 0) return;
          const cb = state.boss;
          cb.rotY = aimAng;
          cb.mesh.rotation.y = aimAng;
          cb.lockedAimAng = aimAng;
          cb.swingTimer = Math.max(cb.swingTimer || 0, 0.60);
          if (cb.mesh?.userData?.animCtrl) cb.mesh.userData.animCtrl.triggerAttack(1);
          state.shakeTimer = 0.22;
          const spreads = cb.phase2
            ? [-0.46, -0.23, 0, 0.23, 0.46]
            : [-0.28, 0, 0.28];
          spreads.forEach((off) => {
            const ang = aimAng + off;
            const fx = Math.sin(ang), fz = Math.cos(ang);
            spawnBossProjectile(cb.x + fx * 1.4, cb.z + fz * 1.4, fx, fz, {
              shape: 'bone_spear',
              color: 0xf5f5f4,
              haloColor: 0xa855f7,
              speed: cb.phase2 ? 14.4 : 12.8,
              maxDist: 22.0,
              hitRadius: 1.02,
              dmg: Math.round(cb.data.atk * 1.12),
              sourceBoss: cb
            });
          });
          combatVfx.spawnHitSparks({ x: cb.x + Math.sin(aimAng) * 1.5, y: 1.8, z: cb.z + Math.cos(aimAng) * 1.5, color: 0xe879f9, count: 16 });
        }
      });
    } else {
      // Sovereign Greatsword Double Cleave (Guardable / Parryable)
      const slashR = 5.45;
      const windup = Number((0.68 * spdMult).toFixed(2));
      b.swingTimer = windup + 0.62;
      b.lockedAimAng = aimAng;
      if (bCtrl) bCtrl.triggerWindup(windup);
      if (isOnlineHost(save)) {
        broadcastOnlineTelegraph({
          type: 'cone', x: b.x, z: b.z, radius: slashR, angle: aimAng,
          duration: windup, color: 0xa855f7, dmgMult: 1.08
        });
      }
      createTelegraph({
        type: 'cone', x: b.x, z: b.z, radius: slashR, angle: aimAng,
        duration: windup, color: 0xa855f7,
        onResolve: () => {
          if (!state.boss || state.boss.hp <= 0 || state.boss.staggeredTimer > 0) return;
          const cb = state.boss;
          cb.rotY = aimAng;
          cb.mesh.rotation.y = aimAng;
          cb.lockedAimAng = aimAng;
          cb.swingTimer = Math.max(cb.swingTimer || 0, 0.62);
          if (cb.mesh?.userData?.animCtrl) cb.mesh.userData.animCtrl.triggerAttack(0);
          combatVfx.spawnSlashArc({
            x: cb.x, z: cb.z, rotY: aimAng, color: 0xa855f7, secondaryColor: 0xfde047,
            radius: 4.15, spinArc: 1.78, tilt: 0.16, duration: 0.34, doubleCross: true
          });
          if (!state.player.downed && isPointInCone(state.player.x, state.player.z, cb.x, cb.z, slashR, aimAng)) {
            damagePlayer(Math.round(cb.data.atk * 1.08), cb.element || 'none', cb);
          }
          state.allies.forEach((a) => {
            if (!a.downed && isPointInCone(a.x, a.z, cb.x, cb.z, slashR, aimAng)) {
              const rawAlly = Math.round(cb.data.atk * 0.76);
              const dmgA = Math.max(8, rawAlly - a.shield);
              a.shield = Math.max(0, a.shield - rawAlly);
              a.hp = Math.max(0, a.hp - dmgA);
              if (a.hp <= 0) a.downed = true;
            }
          });
        }
      });
    }
  };

  // === v21.71 FLOOR 9 BOSS: CURSED GHOST PIRATE CAPTAIN TICKERS (Powder Keg Fuse, Abyssal Maelstrom Pull, Phantom Anchor Fall) ===
  if (isFloor9PirateCaptain && b.hp > 0) {
    if ((b.f9BroadsideCd || 0) > 0) b.f9BroadsideCd = Math.max(0, b.f9BroadsideCd - dt);
    if ((b.f9MaelstromCd || 0) > 0) b.f9MaelstromCd = Math.max(0, b.f9MaelstromCd - dt);
    if ((b.f9AnchorCd || 0) > 0) b.f9AnchorCd = Math.max(0, b.f9AnchorCd - dt);

    // 1) 10s Cursed Powder Kegs Fuse Countdown
    if (b.f9KegActive) {
      b.f9KegTimer = Math.max(0, (b.f9KegTimer || 0) - dt);
      const aliveKegs = state.totems.filter((t) => t && t.isF9Keg && t.hp > 0);
      const urgency = b.f9KegTimer <= 3.0 ? 0.028 : 0.012;
      aliveKegs.forEach((kg) => {
        if (kg.mesh?.userData?.fuseOrb) {
          kg.mesh.userData.fuseOrb.rotation.y += dt * 4.5;
          const s = 0.85 + Math.sin(performance.now() * urgency) * 0.28;
          kg.mesh.userData.fuseOrb.scale.setScalar(s);
        }
        if (kg.mesh?.userData?.warnRing) {
          kg.mesh.userData.warnRing.material.opacity = 0.45 + Math.abs(Math.sin(performance.now() * urgency)) * 0.50;
        }
      });
      if (aliveKegs.length === 0) {
        b.f9KegActive = false;
        b.f9KegTimer = 0;
      } else if (b.f9KegTimer <= 0) {
        b.f9KegActive = false;
        let hitPlayer = false;
        for (let ti = state.totems.length - 1; ti >= 0; ti--) {
          const kg = state.totems[ti];
          if (!kg?.isF9Keg) continue;
          const kx = kg.x, kz = kg.z;
          combatVfx.spawnSkillWave({ x: kx, z: kz, color: 0xef4444, maxRadius: 8.5, duration: 0.52 });
          combatVfx.spawnHitSparks({ x: kx, y: 1.4, z: kz, color: 0xf97316, count: 24 });
          if (!hitPlayer && !state.player.downed && Math.hypot(state.player.x - kx, state.player.z - kz) <= 8.5) {
            hitPlayer = true;
            damagePlayer(Math.round(state.player.maxHp * 0.38), b.element || 'none', b, { unblockable: true });
          }
          state.allies.forEach((a) => {
            if (!a.downed && Math.hypot(a.x - kx, a.z - kz) <= 8.5) {
              a.hp = Math.max(0, a.hp - Math.round(a.maxHp * 0.28));
              if (a.hp <= 0) a.downed = true;
            }
          });
          removeTotemAndCleanup(kg);
          state.totems.splice(ti, 1);
        }
        state.shakeTimer = 0.40;
        showToast('💥 도화선 종료! 남은 저주 화약통이 대폭발했습니다!');
      }
    }

    // 2) Abyssal Maelstrom Pull + Final Core Explosion
    for (let mi = state.f9Maelstroms.length - 1; mi >= 0; mi--) {
      const ms = state.f9Maelstroms[mi];
      ms.timer -= dt;
      const pProg = Math.max(0, Math.min(1, 1 - ms.timer / Math.max(0.01, ms.maxDuration)));
      if (ms.mesh?.userData?.swirlGrp) {
        ms.mesh.userData.swirlGrp.rotation.y += dt * (2.6 + pProg * 2.8);
      }
      if (ms.mesh?.userData?.cdRing) {
        const sc = Math.max(0.08, 1 - pProg);
        ms.mesh.userData.cdRing.scale.set(sc, sc, 1);
      }
      // Pull player smoothly toward vortex center while inside outerR (unless dashing/invulnerable!)
      if (!state.player.downed && state.player.dashTimer <= 0 && state.player.invulnTimer <= 0) {
        const vx = ms.x - state.player.x;
        const vz = ms.z - state.player.z;
        const vd = Math.hypot(vx, vz);
        if (vd > 0.35 && vd <= ms.outerR) {
          const pullStep = ms.pullStrength * (0.65 + 0.35 * (1 - vd / ms.outerR)) * dt;
          state.player.x += (vx / vd) * pullStep;
          state.player.z += (vz / vd) * pullStep;
          clampArenaPos(state.player);
        }
      }
      if (ms.timer <= 0) {
        const mx = ms.x, mz = ms.z, cr = ms.coreR;
        disposeGroupMeshes(ms.mesh);
        state.f9Maelstroms.splice(mi, 1);
        state.shakeTimer = 0.30;
        combatVfx.spawnSkillWave({ x: mx, z: mz, color: 0x06b6d4, maxRadius: cr + 0.8, duration: 0.44 });
        combatVfx.spawnHitSparks({ x: mx, y: 1.2, z: mz, color: 0x67e8f9, count: 20 });
        if (!state.player.downed && Math.hypot(state.player.x - mx, state.player.z - mz) <= cr) {
          damagePlayer(Math.round(b.data.atk * 1.42), b.element || 'none', b, { unblockable: true });
          spawnFloatingText('🌊 소용돌이 심연 폭발!', state.player.x, state.player.z, '#38bdf8');
        }
        state.allies.forEach((a) => {
          if (!a.downed && Math.hypot(a.x - mx, a.z - mz) <= cr) {
            const rawAlly = Math.round(b.data.atk * 0.85);
            const dmgA = Math.max(10, rawAlly - a.shield);
            a.shield = Math.max(0, a.shield - rawAlly);
            a.hp = Math.max(0, a.hp - dmgA);
            if (a.hp <= 0) a.downed = true;
          }
        });
      }
    }

    // 3) Falling Phantom Anchor 3D Visual Animation
    for (let ai = state.f9AnchorDrops.length - 1; ai >= 0; ai--) {
      const an = state.f9AnchorDrops[ai];
      an.timer -= dt;
      const pProg = Math.max(0, Math.min(1, 1 - an.timer / Math.max(0.01, an.maxDuration)));
      if (an.mesh) {
        const easeFall = pProg < 0.72 ? (9.5 - pProg * 2.2) : Math.max(0.05, 7.9 * (1 - (pProg - 0.72) / 0.28));
        an.mesh.position.set(an.x, easeFall, an.z);
        an.mesh.rotation.y += dt * 1.8;
      }
      if (an.timer <= -0.35) {
        disposeGroupMeshes(an.mesh);
        state.f9AnchorDrops.splice(ai, 1);
      }
    }
  }

  const triggerPirateCaptainMove = (moveKind) => {
    const tdx = target.ref.x - b.x;
    const tdz = target.ref.z - b.z;
    const aimAng = Math.atan2(tdx, tdz);
    const spdMult = b.phase2 ? 0.86 : 1.0;
    b.rotY = aimAng;
    b.mesh.rotation.y = aimAng;
    b.lockedAimAng = aimAng;

    if (moveKind === 'skill_broadside') {
      triggerFloor9BroadsideBarrage();
    } else if (moveKind === 'skill_maelstrom') {
      triggerFloor9AbyssalMaelstrom();
    } else if (moveKind === 'skill_anchor_judgment') {
      triggerFloor9PhantomAnchorJudgment({ isHp25Burst: false });
    } else if (moveKind === 'skill_cannon_volley') {
      const castDur = Number((0.76 * spdMult).toFixed(2));
      b.swingTimer = castDur + 0.65;
      if (bCtrl) bCtrl.triggerWindup(castDur);
      createTelegraph({
        type: 'cone', x: b.x, z: b.z, radius: 6.8, angle: aimAng,
        duration: castDur, color: 0x22d3ee,
        onResolve: () => {
          if (!state.boss || state.boss.hp <= 0 || state.boss.staggeredTimer > 0) return;
          const cb = state.boss;
          cb.rotY = aimAng;
          cb.mesh.rotation.y = aimAng;
          cb.lockedAimAng = aimAng;
          cb.swingTimer = Math.max(cb.swingTimer || 0, 0.62);
          if (cb.mesh?.userData?.animCtrl) cb.mesh.userData.animCtrl.triggerAttack(1);
          state.shakeTimer = 0.22;
          const spreads = cb.phase2
            ? [-0.46, -0.23, 0, 0.23, 0.46]
            : [-0.28, 0, 0.28];
          spreads.forEach((off) => {
            const ang = aimAng + off;
            const fx = Math.sin(ang), fz = Math.cos(ang);
            spawnBossProjectile(cb.x + fx * 1.4, cb.z + fz * 1.4, fx, fz, {
              shape: 'cannonball',
              color: 0x1e293b,
              haloColor: 0x22d3ee,
              speed: cb.phase2 ? 13.6 : 12.0,
              maxDist: 21.0,
              hitRadius: 1.05,
              dmg: Math.round(cb.data.atk * 1.12),
              sourceBoss: cb
            });
          });
          combatVfx.spawnHitSparks({ x: cb.x + Math.sin(aimAng) * 1.5, y: 1.8, z: cb.z + Math.cos(aimAng) * 1.5, color: 0x67e8f9, count: 16 });
        }
      });
    } else {
      // Cursed Cutlass Double-Slash (Guardable / Parryable)
      const slashR = 5.3;
      const windup = Number((0.70 * spdMult).toFixed(2));
      b.swingTimer = windup + 0.62;
      b.lockedAimAng = aimAng;
      if (bCtrl) bCtrl.triggerWindup(windup);
      if (isOnlineHost(save)) {
        broadcastOnlineTelegraph({
          type: 'cone', x: b.x, z: b.z, radius: slashR, angle: aimAng,
          duration: windup, color: 0x38bdf8, dmgMult: 1.06
        });
      }
      createTelegraph({
        type: 'cone', x: b.x, z: b.z, radius: slashR, angle: aimAng,
        duration: windup, color: 0x38bdf8,
        onResolve: () => {
          if (!state.boss || state.boss.hp <= 0 || state.boss.staggeredTimer > 0) return;
          const cb = state.boss;
          cb.rotY = aimAng;
          cb.mesh.rotation.y = aimAng;
          cb.lockedAimAng = aimAng;
          cb.swingTimer = Math.max(cb.swingTimer || 0, 0.62);
          if (cb.mesh?.userData?.animCtrl) cb.mesh.userData.animCtrl.triggerAttack(0);
          combatVfx.spawnSlashArc({
            x: cb.x, z: cb.z, rotY: aimAng, color: 0x22d3ee, secondaryColor: 0xfbbf24,
            radius: 4.0, spinArc: 1.72, tilt: 0.16, duration: 0.34, doubleCross: true
          });
          if (!state.player.downed && isPointInCone(state.player.x, state.player.z, cb.x, cb.z, slashR, aimAng)) {
            damagePlayer(Math.round(cb.data.atk * 1.06), cb.element || 'none', cb);
          }
          state.allies.forEach((a) => {
            if (!a.downed && isPointInCone(a.x, a.z, cb.x, cb.z, slashR, aimAng)) {
              const rawAlly = Math.round(cb.data.atk * 0.74);
              const dmgA = Math.max(8, rawAlly - a.shield);
              a.shield = Math.max(0, a.shield - rawAlly);
              a.hp = Math.max(0, a.hp - dmgA);
              if (a.hp <= 0) a.downed = true;
            }
          });
        }
      });
    }
  };

  // === v21.69 FLOOR 8 BOSS: BLOOMING FLOWER TREE GOLEM TICKERS (Thorn Reflect, Safe Flowers, Pollen Clouds, Petal Orbits, 12s Healing Flowers) ===
  if (isFloor8FlowerGolem && b.hp > 0) {
    if ((b.f8SafeCooldown || 0) > 0) b.f8SafeCooldown = Math.max(0, b.f8SafeCooldown - dt);
    if ((b.f8PollenCooldown || 0) > 0) b.f8PollenCooldown = Math.max(0, b.f8PollenCooldown - dt);

    // 1) 8s Thorn Vine Reflect Dome tick
    if ((b.f8ReflectTimer || 0) > 0) {
      b.f8ReflectTimer = Math.max(0, b.f8ReflectTimer - dt);
      if (b.shieldMesh) {
        b.shieldMesh.position.set(b.x, 0, b.z);
        b.shieldMesh.rotation.y += dt * 1.45;
      }
      if (b.f8ReflectTimer <= 0) {
        removeBossShieldDome(b);
        combatVfx.spawnSkillWave({ x: b.x, z: b.z, color: 0xe879f9, maxRadius: 4.5, duration: 0.36 });
        spawnFloatingText('🌹 가시덩굴 해제!', b.x, b.z, '#f9a8d4');
        showToast('🌹 꽃 나무골렘의 가시덩굴 갑주가 해제되었습니다! 지금 공격하세요!');
      }
    }

    // 2) 12s Healing Flowers (Solo 3 / Party 5) countdown & tether animation
    if (b.f8FlowerActive) {
      b.f8FlowerTimer = Math.max(0, (b.f8FlowerTimer || 0) - dt);
      const aliveFlowers = state.totems.filter((t) => t && t.isF8Flower && t.hp > 0);
      aliveFlowers.forEach((fl) => {
        if (fl.mesh?.userData?.budGrp) {
          fl.mesh.userData.budGrp.rotation.y += dt * 1.6;
        }
        if (fl.tetherMesh) {
          const dxT = b.x - fl.x, dzT = b.z - fl.z;
          const lenT = Math.max(0.2, Math.hypot(dxT, dzT));
          fl.tetherMesh.position.set((fl.x + b.x) * 0.5, 1.35, (fl.z + b.z) * 0.5);
          fl.tetherMesh.rotation.y = Math.atan2(dxT, dzT);
        }
      });
      if (aliveFlowers.length === 0) {
        b.f8FlowerActive = false;
        b.f8FlowerTimer = 0;
      } else if (b.f8FlowerTimer <= 0) {
        const remCount = aliveFlowers.length;
        const healAmt = Math.round(b.maxHp * 0.20 * remCount);
        b.hp = Math.min(b.maxHp, b.hp + healAmt);
        b.f8FlowerActive = false;
        for (let ti = state.totems.length - 1; ti >= 0; ti--) {
          if (state.totems[ti]?.isF8Flower) {
            combatVfx.spawnSkillWave({ x: state.totems[ti].x, z: state.totems[ti].z, color: 0x4ade80, maxRadius: 3.2, duration: 0.44 });
            removeTotemAndCleanup(state.totems[ti]);
            state.totems.splice(ti, 1);
          }
        }
        combatVfx.spawnSkillWave({ x: b.x, z: b.z, color: 0x4ade80, maxRadius: 7.5, duration: 0.54 });
        combatVfx.spawnHitSparks({ x: b.x, y: 2.2, z: b.z, color: 0x86efac, count: 24 });
        spawnFloatingText(`🌺 생명의 회복 +${healAmt.toLocaleString()} (${remCount * 20}%)`, b.x, b.z, '#4ade80');
        showToast(`🌺 생명의 꽃 ${remCount}개 파괴 실패! 보스 HP가 ${remCount * 20}% (+${healAmt.toLocaleString()}) 회복되었습니다!`);
      }
    }

    // 3) Safe Flower Judgment Zones (5 flowers P1 / 3 flowers P2 -> 70% max HP damage if outside!)
    for (let si = state.f8SafeZones.length - 1; si >= 0; si--) {
      const sz = state.f8SafeZones[si];
      sz.timer -= dt;
      const pProg = Math.max(0, Math.min(1, 1 - sz.timer / Math.max(0.01, sz.maxDuration)));
      const shrink = Math.max(0.08, 1 - pProg);
      sz.flowers.forEach((fl) => {
        if (fl.mesh?.userData?.cdRing) {
          fl.mesh.userData.cdRing.scale.set(shrink, shrink, 1);
        }
        if (fl.mesh?.userData?.petalMat) {
          fl.mesh.userData.petalMat.opacity = 0.36 + Math.sin(performance.now() * 0.01) * 0.12 + pProg * 0.16;
        }
      });
      if (sz.warnMat) sz.warnMat.opacity = 0.08 + pProg * 0.24;

      if (sz.timer <= 0) {
        const flowersSnap = sz.flowers;
        flowersSnap.forEach((fl) => disposeGroupMeshes(fl.mesh));
        if (sz.arenaWarnMesh) disposeGroupMeshes(sz.arenaWarnMesh);
        state.f8SafeZones.splice(si, 1);
        b.castingSpecial = false;
        if (b.hp > 0 && b.staggeredTimer <= 0) {
          if (bCtrl) bCtrl.triggerAttack(1);
          state.shakeTimer = 0.36;
          combatVfx.spawnSkillWave({ x: 0, z: 0, color: 0xf43f5e, maxRadius: 17.5, duration: 0.56 });
          flowersSnap.forEach((fl) => {
            combatVfx.spawnSkillWave({ x: fl.x, z: fl.z, color: 0x4ade80, maxRadius: fl.radius, duration: 0.40 });
          });
          if (!state.player.downed) {
            const onFlower = flowersSnap.some((fl) => Math.hypot(state.player.x - fl.x, state.player.z - fl.z) <= fl.radius + 0.22);
            if (onFlower) {
              combatVfx.spawnHitSparks({ x: state.player.x, y: 1.2, z: state.player.z, color: 0x86efac, count: 14 });
              spawnFloatingText('🌸 꽃 안전지대 회피!', state.player.x, state.player.z, '#4ade80');
            } else {
              const pct70Dmg = Math.max(1, Math.round(state.player.maxHp * 0.70));
              state.player.hp = Math.max(0, state.player.hp - pct70Dmg);
              if (state.player.mesh?.userData?.animCtrl) state.player.mesh.userData.animCtrl.triggerHit();
              combatVfx.spawnHitSparks({ x: state.player.x, y: 1.1, z: state.player.z, color: 0xf43f5e, count: 18 });
              spawnFloatingText(`🌺 만개의 심판 -${pct70Dmg} (HP 70%)`, state.player.x, state.player.z, '#fb7185');
              showToast(`🌺 꽃 안전지대 이탈! 최대 HP 70%(-${pct70Dmg.toLocaleString()}) 피해를 입었습니다!`);
              if (state.player.hp <= 0) {
                state.player.downed = true;
                cancelPlayerGuard(0);
                setTimeout(() => {
                  if (state.mode === 'combat' && state.player.downed && !state.victoryPending) handleDefeat();
                }, 750);
              }
            }
          }
          state.allies.forEach((a) => {
            if (a.downed) return;
            const onFlA = flowersSnap.some((fl) => Math.hypot(a.x - fl.x, a.z - fl.z) <= fl.radius + 0.5);
            if (!onFlA) {
              const dmgA = Math.round(a.maxHp * 0.55);
              a.hp = Math.max(0, a.hp - dmgA);
              if (a.hp <= 0) a.downed = true;
            }
          });
        }
      }
    }

    // 4) 8 Orbiting Paralysis Pollen Zones (3s Paralyze on contact)
    for (let pi = state.f8PollenZones.length - 1; pi >= 0; pi--) {
      const pz = state.f8PollenZones[pi];
      pz.timer -= dt;
      pz.angle += pz.orbitSpd * dt;
      const nx = pz.cx + Math.cos(pz.angle) * pz.orbitR;
      const nz = pz.cz + Math.sin(pz.angle) * pz.orbitR;
      const clamped = { x: nx, z: nz };
      clampArenaPos(clamped);
      pz.x = clamped.x;
      pz.z = clamped.z;
      if (pz.mesh) {
        pz.mesh.position.set(pz.x, 0, pz.z);
        const puffs = pz.mesh.userData?.puffs;
        if (puffs) {
          const tNow = performance.now() * 0.004;
          for (let k = 0; k < puffs.length; k++) {
            puffs[k].mesh.position.y = puffs[k].baseY + Math.sin(tNow + puffs[k].phase) * 0.16;
          }
        }
      }
      if ((pz.armTimer || 0) > 0) {
        pz.armTimer = Math.max(0, pz.armTimer - dt);
        if (pz.mesh?.userData?.baseMat) pz.mesh.userData.baseMat.opacity = 0.14;
        if (pz.mesh?.userData?.ringMat) pz.mesh.userData.ringMat.opacity = 0.45 + Math.sin(performance.now() * 0.035) * 0.30;
      } else {
        if (pz.mesh?.userData?.baseMat) pz.mesh.userData.baseMat.opacity = 0.34;
        if (pz.mesh?.userData?.ringMat) pz.mesh.userData.ringMat.opacity = 0.84;
        if (!state.player.downed && Math.hypot(state.player.x - pz.x, state.player.z - pz.z) <= pz.radius) {
          applyPlayerParalyze(3.0, '🌼 꽃가루 마비!');
        }
      }
      if (pz.timer <= 0) {
        disposeGroupMeshes(pz.mesh);
        state.f8PollenZones.splice(pi, 1);
      }
    }

    // 5) Counter-Rotating Double Petal Blade Orbits
    for (let oi = state.f8PetalOrbits.length - 1; oi >= 0; oi--) {
      const po = state.f8PetalOrbits[oi];
      po.timer -= dt;
      po.hitCd = Math.max(0, po.hitCd - dt);
      po.angle += po.speed * dt;
      po.x = b.x + Math.cos(po.angle) * po.radius;
      po.z = b.z + Math.sin(po.angle) * po.radius;
      if (po.mesh) {
        po.mesh.position.set(po.x, 0, po.z);
        po.mesh.rotation.y = -po.angle;
      }
      if (po.hitCd <= 0 && !state.player.downed && Math.hypot(state.player.x - po.x, state.player.z - po.z) <= 1.25) {
        po.hitCd = 0.72;
        damagePlayer(Math.round(b.data.atk * 0.88), b.element || 'none', b, { unblockable: false });
      }
      if (po.timer <= 0) {
        disposeGroupMeshes(po.mesh);
        state.f8PetalOrbits.splice(oi, 1);
      }
    }
  }

  const triggerFlowerGolemMove = (moveKind) => {
    const tdx = target.ref.x - b.x;
    const tdz = target.ref.z - b.z;
    const aimAng = Math.atan2(tdx, tdz);
    const spdMult = b.phase2 ? 0.88 : 1.0;
    b.rotY = aimAng;
    b.mesh.rotation.y = aimAng;
    b.lockedAimAng = aimAng;

    if (moveKind === 'skill_safe_flowers') {
      triggerFloor8SafeFlowerJudgment();
    } else if (moveKind === 'skill_seed_donut') {
      triggerFloor8SeedDonut(target.ref);
    } else if (moveKind === 'skill_petal_orbit') {
      triggerFloor8PetalOrbit();
    } else if (moveKind === 'skill_pollen_refresh') {
      triggerFloor8PollenScatter();
    } else {
      // Graceful Vine Whip Sweep (Guardable / Parryable)
      const whipR = 5.4;
      const windup = Number((0.72 * spdMult).toFixed(2));
      b.swingTimer = windup + 0.62;
      b.lockedAimAng = aimAng;
      if (bCtrl) bCtrl.triggerWindup(windup);
      if (isOnlineHost(save)) {
        broadcastOnlineTelegraph({
          type: 'cone', x: b.x, z: b.z, radius: whipR, angle: aimAng,
          duration: windup, color: 0xf472b6, dmgMult: 1.02
        });
      }
      createTelegraph({
        type: 'cone', x: b.x, z: b.z, radius: whipR, angle: aimAng,
        duration: windup, color: 0xf472b6,
        onResolve: () => {
          if (!state.boss || state.boss.hp <= 0 || state.boss.staggeredTimer > 0) return;
          const cb = state.boss;
          cb.rotY = aimAng;
          cb.mesh.rotation.y = aimAng;
          cb.lockedAimAng = aimAng;
          cb.swingTimer = Math.max(cb.swingTimer || 0, 0.62);
          if (cb.mesh?.userData?.animCtrl) cb.mesh.userData.animCtrl.triggerAttack(0);
          combatVfx.spawnSlashArc({
            x: cb.x, z: cb.z, rotY: aimAng, color: 0xf472b6, secondaryColor: 0x4ade80,
            radius: 4.1, spinArc: 1.65, tilt: 0.16, duration: 0.34, doubleCross: true
          });
          if (!state.player.downed && isPointInCone(state.player.x, state.player.z, cb.x, cb.z, whipR, aimAng)) {
            damagePlayer(Math.round(cb.data.atk * 1.02), cb.element || 'none', cb);
          }
          state.allies.forEach((a) => {
            if (!a.downed && isPointInCone(a.x, a.z, cb.x, cb.z, whipR, aimAng)) {
              const rawAlly = Math.round(cb.data.atk * 0.72);
              const dmgA = Math.max(8, rawAlly - a.shield);
              a.shield = Math.max(0, a.shield - rawAlly);
              a.hp = Math.max(0, a.hp - dmgA);
              if (a.hp <= 0) a.downed = true;
            }
          });
        }
      });
    }
  };

  if (isFloor7BoneColossus && b.hp > 0) {
    if ((b.f7ArmorCooldown || 0) > 0) b.f7ArmorCooldown = Math.max(0, b.f7ArmorCooldown - dt);
    if ((b.boneFrenzyTimer || 0) > 0) b.boneFrenzyTimer = Math.max(0, b.boneFrenzyTimer - dt);
    if ((b.shieldTimer || 0) > 0 && (b.shield || 0) > 0) {
      b.shieldTimer = Math.max(0, b.shieldTimer - dt);
      if (b.shieldMesh) {
        b.shieldMesh.position.set(b.x, 0, b.z);
        b.shieldMesh.rotation.y -= dt * 1.15;
      }
      if (b.shieldTimer <= 0) {
        b.shield = 0;
        b.maxShield = 0;
        removeBossShieldDome(b);
      }
    } else if (b.shieldMesh) {
      removeBossShieldDome(b);
    }
  }

  // === v21.68 FLOOR 7 BOSS: BONE-MUD ABYSSAL COLOSSUS (No Summons — Bone Spike+Mud Slow, Bone Shard Volley, Cross Bone-Crush Line, Bone Armor+Frenzy, Guardable Cleave) ===
  const triggerBoneColossusMove = (moveKind) => {
    const tdx = target.ref.x - b.x;
    const tdz = target.ref.z - b.z;
    const aimAng = Math.atan2(tdx, tdz);
    const frenzyActive = (b.boneFrenzyTimer || 0) > 0;
    const spdMult = (b.phase2 ? 0.86 : 1.0) * (frenzyActive ? 0.88 : 1.0);
    const atkMult = frenzyActive ? 1.22 : 1.0;
    b.rotY = aimAng;
    b.mesh.rotation.y = aimAng;
    b.lockedAimAng = aimAng;

    if (moveKind === 'skill_bone_spikes') {
      const castBase = Number((1.04 * spdMult).toFixed(2));
      const spikeR = b.phase2 ? 2.90 : 3.10;
      b.swingTimer = castBase + 0.82;
      if (bCtrl) bCtrl.triggerWindup(castBase);
      const baseA = Math.random() * Math.PI * 2;
      const specs = b.phase2
        ? [
            { r: 0.35, ang: 0, delay: 0.0 },
            { r: 4.4, ang: baseA, delay: 0.14 },
            { r: 4.4, ang: baseA + 2.09, delay: 0.14 },
            { r: 4.4, ang: baseA + 4.18, delay: 0.14 },
            { r: 7.6, ang: baseA + 1.05, delay: 0.28 },
            { r: 7.6, ang: baseA + 4.19, delay: 0.28 }
          ]
        : [
            { r: 0.4, ang: 0, delay: 0.0 },
            { r: 4.3, ang: baseA, delay: 0.16 },
            { r: 4.3, ang: baseA + 2.09, delay: 0.16 },
            { r: 4.3, ang: baseA + 4.18, delay: 0.16 }
          ];
      specs.forEach((sp, idx) => {
        const pt = {
          x: target.ref.x + Math.cos(sp.ang) * sp.r,
          z: target.ref.z + Math.sin(sp.ang) * sp.r
        };
        clampArenaPos(pt);
        const dur = Number((castBase + sp.delay).toFixed(2));
        if (isOnlineHost(save)) {
          broadcastOnlineTelegraph({
            type: 'circle', x: pt.x, z: pt.z, radius: spikeR,
            duration: dur, color: 0xef4444, dmgMult: Number((1.28 * atkMult).toFixed(2)), unblockable: true
          });
        }
        createTelegraph({
          type: 'circle', x: pt.x, z: pt.z, radius: spikeR,
          duration: dur, color: 0xef4444,
          onResolve: () => {
            if (!state.boss || state.boss.hp <= 0 || state.boss.staggeredTimer > 0) return;
            const cb = state.boss;
            if (idx === 0) {
              if (cb.mesh?.userData?.animCtrl) cb.mesh.userData.animCtrl.triggerAttack(1);
              state.shakeTimer = 0.30;
            }
            combatVfx.spawnSkillWave({ x: pt.x, z: pt.z, color: 0xe7e5e4, maxRadius: spikeR, duration: 0.40 });
            combatVfx.spawnHitSparks({ x: pt.x, y: 1.1, z: pt.z, color: 0xf97316, count: 16 });
            if (!state.player.downed && Math.hypot(state.player.x - pt.x, state.player.z - pt.z) <= spikeR) {
              damagePlayer(Math.round(cb.data.atk * 1.28 * atkMult), cb.element || 'none', cb, { unblockable: true });
              applyPlayerMudSlow(2.4, '🦴 진흙 늪 둔화!');
            }
            state.allies.forEach((a) => {
              if (!a.downed && Math.hypot(a.x - pt.x, a.z - pt.z) <= spikeR) {
                const rawAlly = Math.round(cb.data.atk * 0.80 * atkMult);
                const dmgA = Math.max(10, rawAlly - a.shield);
                a.shield = Math.max(0, a.shield - rawAlly);
                a.hp = Math.max(0, a.hp - dmgA);
                if (a.hp <= 0) a.downed = true;
              }
            });
          }
        });
      });
    } else if (moveKind === 'skill_bone_volley') {
      const castDur = Number((0.76 * spdMult).toFixed(2));
      b.swingTimer = castDur + 0.68;
      if (bCtrl) bCtrl.triggerWindup(castDur);
      createTelegraph({
        type: 'cone', x: b.x, z: b.z, radius: 6.4, angle: aimAng,
        duration: castDur, color: 0xf97316,
        onResolve: () => {
          if (!state.boss || state.boss.hp <= 0 || state.boss.staggeredTimer > 0) return;
          const cb = state.boss;
          cb.rotY = aimAng;
          cb.mesh.rotation.y = aimAng;
          cb.lockedAimAng = aimAng;
          cb.swingTimer = Math.max(cb.swingTimer || 0, 0.68);
          if (cb.mesh?.userData?.animCtrl) cb.mesh.userData.animCtrl.triggerAttack(2);
          state.shakeTimer = 0.22;
          const spreads = cb.phase2
            ? [-0.52, -0.31, -0.10, 0.10, 0.31, 0.52]
            : [-0.36, -0.12, 0.12, 0.36];
          spreads.forEach((off) => {
            const ang = aimAng + off;
            const fx = Math.sin(ang), fz = Math.cos(ang);
            spawnBossProjectile(cb.x + fx * 1.45, cb.z + fz * 1.45, fx, fz, {
              shape: 'bone_shard',
              color: 0xe7e5e4,
              haloColor: 0xf97316,
              speed: cb.phase2 ? 13.4 : 11.8,
              maxDist: 20.5,
              hitRadius: 1.05,
              dmg: Math.round(cb.data.atk * 1.10 * atkMult),
              sourceBoss: cb
            });
          });
          combatVfx.spawnHitSparks({ x: cb.x + Math.sin(aimAng) * 1.5, y: 1.85, z: cb.z + Math.cos(aimAng) * 1.5, color: 0xfde68a, count: 16 });
        }
      });
    } else if (moveKind === 'skill_bone_crush_line') {
      const lineLen = 14.0;
      const lineW = 3.2;
      const castDur = Number((1.12 * spdMult).toFixed(2));
      b.swingTimer = castDur + 0.74;
      if (bCtrl) bCtrl.triggerWindup(castDur);
      const lineAngles = b.phase2 ? [aimAng - 0.34, aimAng + 0.34] : [aimAng];
      lineAngles.forEach((ang, lIdx) => {
        if (isOnlineHost(save)) {
          broadcastOnlineTelegraph({
            type: 'line', x: b.x, z: b.z, radius: lineLen, width: lineW, angle: ang,
            duration: castDur, color: 0xef4444, dmgMult: Number((1.38 * atkMult).toFixed(2)), unblockable: true
          });
        }
        createTelegraph({
          type: 'line', x: b.x, z: b.z, radius: lineLen, width: lineW, angle: ang,
          duration: castDur, color: 0xef4444,
          onResolve: () => {
            if (!state.boss || state.boss.hp <= 0 || state.boss.staggeredTimer > 0) return;
            const cb = state.boss;
            if (lIdx === 0) {
              cb.rotY = aimAng;
              cb.mesh.rotation.y = aimAng;
              cb.lockedAimAng = aimAng;
              cb.swingTimer = Math.max(cb.swingTimer || 0, 0.74);
              if (cb.mesh?.userData?.animCtrl) cb.mesh.userData.animCtrl.triggerAttack(1);
              state.shakeTimer = 0.34;
            }
            const fx = Math.sin(ang), fz = Math.cos(ang);
            [2.8, 6.2, 9.6, 13.0].forEach((stepD, idx) => {
              const sx = cb.x + fx * stepD;
              const sz = cb.z + fz * stepD;
              combatVfx.spawnSkillWave({ x: sx, z: sz, color: idx % 2 === 0 ? 0xf97316 : 0xe7e5e4, maxRadius: 2.35, duration: 0.38 });
              combatVfx.spawnHitSparks({ x: sx, y: 1.0, z: sz, color: 0xfde68a, count: 10 });
            });
            const hitOnLine = (px, pz) => {
              const rx = px - cb.x, rz = pz - cb.z;
              const along = rx * fx + rz * fz;
              const perp = Math.abs(rx * fz - rz * fx);
              return along >= -0.4 && along <= lineLen + 0.5 && perp <= lineW * 0.54;
            };
            if (!state.player.downed && hitOnLine(state.player.x, state.player.z)) {
              damagePlayer(Math.round(cb.data.atk * 1.38 * atkMult), cb.element || 'none', cb, { unblockable: true });
            }
            state.allies.forEach((a) => {
              if (!a.downed && hitOnLine(a.x, a.z)) {
                const rawAlly = Math.round(cb.data.atk * 0.88 * atkMult);
                const dmgA = Math.max(10, rawAlly - a.shield);
                a.shield = Math.max(0, a.shield - rawAlly);
                a.hp = Math.max(0, a.hp - dmgA);
                if (a.hp <= 0) a.downed = true;
              }
            });
          }
        });
      });
    } else {
      const swipeR = 5.4;
      const windup = Number((0.76 * spdMult).toFixed(2));
      b.swingTimer = windup + 0.66;
      b.lockedAimAng = aimAng;
      if (bCtrl) bCtrl.triggerWindup(windup);
      if (isOnlineHost(save)) {
        broadcastOnlineTelegraph({
          type: 'cone', x: b.x, z: b.z, radius: swipeR, angle: aimAng,
          duration: windup, color: 0xf59e0b, dmgMult: Number((1.04 * atkMult).toFixed(2))
        });
      }
      createTelegraph({
        type: 'cone', x: b.x, z: b.z, radius: swipeR, angle: aimAng,
        duration: windup, color: 0xf59e0b,
        onResolve: () => {
          if (!state.boss || state.boss.hp <= 0 || state.boss.staggeredTimer > 0) return;
          const cb = state.boss;
          cb.rotY = aimAng;
          cb.mesh.rotation.y = aimAng;
          cb.lockedAimAng = aimAng;
          cb.swingTimer = Math.max(cb.swingTimer || 0, 0.66);
          if (cb.mesh?.userData?.animCtrl) cb.mesh.userData.animCtrl.triggerAttack(0);
          combatVfx.spawnSlashArc({
            x: cb.x, z: cb.z, rotY: aimAng, color: 0xfde68a,
            radius: 3.9, spinArc: 1.55, tilt: 0.16, duration: 0.32
          });
          if (!state.player.downed && isPointInCone(state.player.x, state.player.z, cb.x, cb.z, swipeR, aimAng)) {
            damagePlayer(Math.round(cb.data.atk * 1.04 * atkMult), cb.element || 'none', cb);
          }
          state.allies.forEach((a) => {
            if (!a.downed && isPointInCone(a.x, a.z, cb.x, cb.z, swipeR, aimAng)) {
              const rawAlly = Math.round(cb.data.atk * 0.74 * atkMult);
              const dmgA = Math.max(8, rawAlly - a.shield);
              a.shield = Math.max(0, a.shield - rawAlly);
              a.hp = Math.max(0, a.hp - dmgA);
              if (a.hp <= 0) a.downed = true;
            }
          });
        }
      });
    }
  };

  // v21.66 Floor 6 World Tree Shield Dome + Healing Aura Tick (stops immediately when shield breaks or expires!)
  if (isFloor6Colossus && b.hp > 0) {
    if ((b.f6BlessCooldown || 0) > 0) b.f6BlessCooldown = Math.max(0, b.f6BlessCooldown - dt);
    if ((b.shieldTimer || 0) > 0 && (b.shield || 0) > 0) {
      b.shieldTimer = Math.max(0, b.shieldTimer - dt);
      if (b.shieldMesh) {
        b.shieldMesh.position.set(b.x, 0, b.z);
        b.shieldMesh.rotation.y += dt * 0.9;
      }
      if ((b.healTimer || 0) > 0 && b.staggeredTimer <= 0) {
        b.healTimer = Math.max(0, b.healTimer - dt);
        b.healTickAccum = (b.healTickAccum || 0) + dt;
        if (b.healTickAccum >= 1.0) {
          b.healTickAccum -= 1.0;
          const healAmt = Math.max(25, Math.round(b.maxHp * 0.015));
          b.hp = Math.min(b.maxHp, b.hp + healAmt);
          combatVfx.spawnSkillWave({ x: b.x, z: b.z, color: 0x34d399, maxRadius: 3.3, duration: 0.36 });
          spawnFloatingText(`💚 세계수 치유 +${healAmt}`, b.x, b.z, '#4ade80');
        }
      }
      if (b.shieldTimer <= 0) {
        b.shield = 0;
        b.maxShield = 0;
        b.healTimer = 0;
        removeBossShieldDome(b);
      }
    } else if (b.shieldMesh) {
      removeBossShieldDome(b);
    }
  }

  // === v21.66 FLOOR 6 BOSS: ANCIENT ROOT COLOSSUS (AoE Root Snare, World Tree Root Lance+Snare, Thorn Seed Volley, Shield+Heal, Guardable Sweep) ===
  const triggerRootColossusMove = (moveKind) => {
    const tdx = target.ref.x - b.x;
    const tdz = target.ref.z - b.z;
    const aimAng = Math.atan2(tdx, tdz);
    const spdMult = b.phase2 ? 0.85 : 1.0;
    b.rotY = aimAng;
    b.mesh.rotation.y = aimAng;
    b.lockedAimAng = aimAng;

    if (moveKind === 'skill_root_eruption') {
      // Skill 1: 대지 뿌리 속박 (4 thorny green root-snare circles in P1, 6 in P2 — UNBLOCKABLE + 2.2s ROOT SNARE!)
      const castBase = Number((1.05 * spdMult).toFixed(2));
      const rootR = b.phase2 ? 2.95 : 3.15;
      b.swingTimer = castBase + 0.85;
      if (bCtrl) bCtrl.triggerWindup(castBase);
      const baseA = Math.random() * Math.PI * 2;
      const specs = b.phase2
        ? [
            { r: 0.35, ang: 0, delay: 0.0 },
            { r: 4.5, ang: baseA, delay: 0.14 },
            { r: 4.5, ang: baseA + 2.09, delay: 0.14 },
            { r: 4.5, ang: baseA + 4.18, delay: 0.14 },
            { r: 7.8, ang: baseA + 1.05, delay: 0.30 },
            { r: 7.8, ang: baseA + 4.19, delay: 0.30 }
          ]
        : [
            { r: 0.4, ang: 0, delay: 0.0 },
            { r: 4.4, ang: baseA, delay: 0.16 },
            { r: 4.4, ang: baseA + 2.09, delay: 0.16 },
            { r: 4.4, ang: baseA + 4.18, delay: 0.16 }
          ];
      specs.forEach((sp, idx) => {
        const pt = {
          x: target.ref.x + Math.cos(sp.ang) * sp.r,
          z: target.ref.z + Math.sin(sp.ang) * sp.r
        };
        clampArenaPos(pt);
        const dur = Number((castBase + sp.delay).toFixed(2));
        if (isOnlineHost(save)) {
          broadcastOnlineTelegraph({
            type: 'circle', x: pt.x, z: pt.z, radius: rootR,
            duration: dur, color: 0x22c55e, dmgMult: 1.24, unblockable: true
          });
        }
        createTelegraph({
          type: 'circle', x: pt.x, z: pt.z, radius: rootR,
          duration: dur, color: 0x22c55e,
          onResolve: () => {
            if (!state.boss || state.boss.hp <= 0 || state.boss.staggeredTimer > 0) return;
            const cb = state.boss;
            if (idx === 0) {
              if (cb.mesh?.userData?.animCtrl) cb.mesh.userData.animCtrl.triggerAttack(1);
              state.shakeTimer = 0.30;
            }
            combatVfx.spawnSkillWave({ x: pt.x, z: pt.z, color: 0x22c55e, maxRadius: rootR, duration: 0.42 });
            combatVfx.spawnHitSparks({ x: pt.x, y: 1.1, z: pt.z, color: 0x86efac, count: 16 });
            if (!state.player.downed && Math.hypot(state.player.x - pt.x, state.player.z - pt.z) <= rootR) {
              damagePlayer(Math.round(cb.data.atk * 1.24), cb.element || 'none', cb, { unblockable: true });
              applyPlayerRootSnare(2.2, '🌿 대지 뿌리 속박!');
            }
            state.allies.forEach((a) => {
              if (!a.downed && Math.hypot(a.x - pt.x, a.z - pt.z) <= rootR) {
                const rawAlly = Math.round(cb.data.atk * 0.80);
                const dmgA = Math.max(10, rawAlly - a.shield);
                a.shield = Math.max(0, a.shield - rawAlly);
                a.hp = Math.max(0, a.hp - dmgA);
                if (a.hp <= 0) a.downed = true;
              }
            });
          }
        });
      });
    } else if (moveKind === 'skill_thorn_volley') {
      // Skill 2: 가시 씨앗 난사 (4 emerald thorn seeds in P1, 6 in P2 — Dodgeable / Guardable!)
      const castDur = Number((0.78 * spdMult).toFixed(2));
      b.swingTimer = castDur + 0.70;
      if (bCtrl) bCtrl.triggerWindup(castDur);
      createTelegraph({
        type: 'cone', x: b.x, z: b.z, radius: 6.4, angle: aimAng,
        duration: castDur, color: 0x22c55e,
        onResolve: () => {
          if (!state.boss || state.boss.hp <= 0 || state.boss.staggeredTimer > 0) return;
          const cb = state.boss;
          cb.rotY = aimAng;
          cb.mesh.rotation.y = aimAng;
          cb.lockedAimAng = aimAng;
          cb.swingTimer = Math.max(cb.swingTimer || 0, 0.70);
          if (cb.mesh?.userData?.animCtrl) cb.mesh.userData.animCtrl.triggerAttack(2);
          state.shakeTimer = 0.22;
          const spreads = cb.phase2
            ? [-0.52, -0.31, -0.10, 0.10, 0.31, 0.52]
            : [-0.36, -0.12, 0.12, 0.36];
          spreads.forEach((off) => {
            const ang = aimAng + off;
            const fx = Math.sin(ang), fz = Math.cos(ang);
            spawnBossProjectile(cb.x + fx * 1.45, cb.z + fz * 1.45, fx, fz, {
              shape: 'thorn_seed',
              color: 0x4ade80,
              haloColor: 0xfde047,
              speed: cb.phase2 ? 13.0 : 11.6,
              maxDist: 20.0,
              hitRadius: 1.05,
              dmg: Math.round(cb.data.atk * 1.08),
              sourceBoss: cb
            });
          });
          combatVfx.spawnHitSparks({ x: cb.x + Math.sin(aimAng) * 1.5, y: 1.9, z: cb.z + Math.cos(aimAng) * 1.5, color: 0x4ade80, count: 16 });
        }
      });
    } else if (moveKind === 'skill_root_lance') {
      // Skill 3: 세계수의 뿌리 창 (P1: 1 long root line + 2 flanking blasts; P2: 3-way trident root lines — UNBLOCKABLE!)
      const lineLen = 13.8;
      const lineW = 3.2;
      const castDur = Number((1.16 * spdMult).toFixed(2));
      b.swingTimer = castDur + 0.76;
      if (bCtrl) bCtrl.triggerWindup(castDur);
      const lineAngles = b.phase2 ? [aimAng - 0.44, aimAng, aimAng + 0.44] : [aimAng];
      lineAngles.forEach((ang, lIdx) => {
        if (isOnlineHost(save)) {
          broadcastOnlineTelegraph({
            type: 'line', x: b.x, z: b.z, radius: lineLen, width: lineW, angle: ang,
            duration: castDur, color: 0xef4444, dmgMult: 1.36, unblockable: true
          });
        }
        createTelegraph({
          type: 'line', x: b.x, z: b.z, radius: lineLen, width: lineW, angle: ang,
          duration: castDur, color: 0xef4444,
          onResolve: () => {
            if (!state.boss || state.boss.hp <= 0 || state.boss.staggeredTimer > 0) return;
            const cb = state.boss;
            if (lIdx === 0) {
              cb.rotY = aimAng;
              cb.mesh.rotation.y = aimAng;
              cb.lockedAimAng = aimAng;
              cb.swingTimer = Math.max(cb.swingTimer || 0, 0.76);
              if (cb.mesh?.userData?.animCtrl) cb.mesh.userData.animCtrl.triggerAttack(1);
              state.shakeTimer = 0.32;
            }
            const fx = Math.sin(ang), fz = Math.cos(ang);
            [2.8, 6.2, 9.6, 12.8].forEach((stepD, idx) => {
              const sx = cb.x + fx * stepD;
              const sz = cb.z + fz * stepD;
              combatVfx.spawnSkillWave({ x: sx, z: sz, color: idx % 2 === 0 ? 0x22c55e : 0xfacc15, maxRadius: 2.30, duration: 0.38 });
              combatVfx.spawnHitSparks({ x: sx, y: 1.0, z: sz, color: 0x86efac, count: 10 });
            });
            const hitOnLine = (px, pz) => {
              const rx = px - cb.x, rz = pz - cb.z;
              const along = rx * fx + rz * fz;
              const perp = Math.abs(rx * fz - rz * fx);
              return along >= -0.4 && along <= lineLen + 0.5 && perp <= lineW * 0.54;
            };
            if (!state.player.downed && hitOnLine(state.player.x, state.player.z)) {
              damagePlayer(Math.round(cb.data.atk * 1.36), cb.element || 'none', cb, { unblockable: true });
              applyPlayerRootSnare(1.5, '🌿 뿌리 창 속박!');
            }
            state.allies.forEach((a) => {
              if (!a.downed && hitOnLine(a.x, a.z)) {
                const rawAlly = Math.round(cb.data.atk * 0.86);
                const dmgA = Math.max(10, rawAlly - a.shield);
                a.shield = Math.max(0, a.shield - rawAlly);
                a.hp = Math.max(0, a.hp - dmgA);
                if (a.hp <= 0) a.downed = true;
              }
            });
          }
        });
      });
    } else {
      // Melee Basic Attack: 거목 가로 후려치기 (Front 90° Cone — GUARDABLE & PARRYABLE!)
      const swipeR = 5.4;
      const windup = Number((0.78 * spdMult).toFixed(2));
      b.swingTimer = windup + 0.68;
      b.lockedAimAng = aimAng;
      if (bCtrl) bCtrl.triggerWindup(windup);
      if (isOnlineHost(save)) {
        broadcastOnlineTelegraph({
          type: 'cone', x: b.x, z: b.z, radius: swipeR, angle: aimAng,
          duration: windup, color: 0xf59e0b, dmgMult: 1.0
        });
      }
      createTelegraph({
        type: 'cone', x: b.x, z: b.z, radius: swipeR, angle: aimAng,
        duration: windup, color: 0xf59e0b,
        onResolve: () => {
          if (!state.boss || state.boss.hp <= 0 || state.boss.staggeredTimer > 0) return;
          const cb = state.boss;
          cb.rotY = aimAng;
          cb.mesh.rotation.y = aimAng;
          cb.lockedAimAng = aimAng;
          cb.swingTimer = Math.max(cb.swingTimer || 0, 0.68);
          if (cb.mesh?.userData?.animCtrl) cb.mesh.userData.animCtrl.triggerAttack(0);
          combatVfx.spawnSlashArc({
            x: cb.x, z: cb.z, rotY: aimAng, color: 0x4ade80,
            radius: 3.9, spinArc: 1.55, tilt: 0.16, duration: 0.32
          });
          if (!state.player.downed && isPointInCone(state.player.x, state.player.z, cb.x, cb.z, swipeR, aimAng)) {
            damagePlayer(Math.round(cb.data.atk * 1.0), cb.element || 'none', cb);
          }
          state.allies.forEach((a) => {
            if (!a.downed && isPointInCone(a.x, a.z, cb.x, cb.z, swipeR, aimAng)) {
              const rawAlly = Math.round(cb.data.atk * 0.72);
              const dmgA = Math.max(8, rawAlly - a.shield);
              a.shield = Math.max(0, a.shield - rawAlly);
              a.hp = Math.max(0, a.hp - dmgA);
              if (a.hp <= 0) a.downed = true;
            }
          });
        }
      });
    }
  };

  // v21.63 Floor 5 Ashen Troll Regeneration Aura (5s slow heal after 50% roar, interrupted by Stagger Break!)
  if (isFloor5Troll && (b.regenTimer || 0) > 0 && b.hp > 0 && b.staggeredTimer <= 0) {
    b.regenTimer = Math.max(0, b.regenTimer - dt);
    b.regenTickAccum = (b.regenTickAccum || 0) + dt;
    if (b.regenTickAccum >= 1.0) {
      b.regenTickAccum -= 1.0;
      const healAmt = Math.max(15, Math.round(b.maxHp * 0.012));
      b.hp = Math.min(b.maxHp, b.hp + healAmt);
      combatVfx.spawnSkillWave({ x: b.x, z: b.z, color: 0x34d399, maxRadius: 2.9, duration: 0.34 });
      spawnFloatingText(`💚 재생 +${healAmt}`, b.x, b.z, '#4ade80');
    }
  }

  // === v21.63 FLOOR 5 BOSS: ASHEN TROLL (Double Ground Slam, Ash Boulder Barrage, Roar Quake, Guardable Arm Swipe) ===
  const triggerAshenTrollMove = (moveKind) => {
    const tdx = target.ref.x - b.x;
    const tdz = target.ref.z - b.z;
    const aimAng = Math.atan2(tdx, tdz);
    const spdMult = b.phase2 ? 0.85 : 1.0;
    b.rotY = aimAng;
    b.mesh.rotation.y = aimAng;
    b.lockedAimAng = aimAng;

    if (moveKind === 'skill_double_slam') {
      const innerR = 4.8;
      const outerR = 7.4;
      const cast1 = Number((1.12 * spdMult).toFixed(2));
      const cast2 = Number((0.78 * spdMult).toFixed(2));
      b.swingTimer = cast1 + cast2 + 0.74;
      if (bCtrl) bCtrl.triggerWindup(cast1);
      if (isOnlineHost(save)) {
        broadcastOnlineTelegraph({
          type: 'circle', x: b.x, z: b.z, radius: innerR,
          duration: cast1, color: 0xef4444, dmgMult: 1.25, unblockable: true
        });
      }
      createTelegraph({
        type: 'circle', x: b.x, z: b.z, radius: innerR,
        duration: cast1, color: 0xef4444,
        onResolve: () => {
          if (!state.boss || state.boss.hp <= 0 || state.boss.staggeredTimer > 0) return;
          const cb = state.boss;
          if (cb.mesh?.userData?.animCtrl) cb.mesh.userData.animCtrl.triggerAttack(1);
          state.shakeTimer = 0.28;
          combatVfx.spawnSkillWave({ x: cb.x, z: cb.z, color: 0x14b8a6, maxRadius: innerR, duration: 0.38 });
          combatVfx.spawnHitSparks({ x: cb.x, y: 0.9, z: cb.z, color: 0x5eead4, count: 16 });
          if (!state.player.downed && Math.hypot(state.player.x - cb.x, state.player.z - cb.z) <= innerR) {
            damagePlayer(Math.round(cb.data.atk * 1.25), cb.element || 'none', cb, { unblockable: true });
          }
          state.allies.forEach((a) => {
            if (!a.downed && Math.hypot(a.x - cb.x, a.z - cb.z) <= innerR) {
              const rawAlly = Math.round(cb.data.atk * 0.82);
              const dmgA = Math.max(10, rawAlly - a.shield);
              a.shield = Math.max(0, a.shield - rawAlly);
              a.hp = Math.max(0, a.hp - dmgA);
              if (a.hp <= 0) a.downed = true;
            }
          });
          if (isOnlineHost(save)) {
            broadcastOnlineTelegraph({
              type: 'circle', x: cb.x, z: cb.z, radius: outerR,
              duration: cast2, color: 0xdc2626, dmgMult: 1.32, unblockable: true
            });
          }
          createTelegraph({
            type: 'circle', x: cb.x, z: cb.z, radius: outerR,
            duration: cast2, color: 0xdc2626,
            onResolve: () => {
              if (!state.boss || state.boss.hp <= 0 || state.boss.staggeredTimer > 0) return;
              const cb2 = state.boss;
              if (cb2.mesh?.userData?.animCtrl) cb2.mesh.userData.animCtrl.triggerAttack(1);
              state.shakeTimer = 0.32;
              combatVfx.spawnSkillWave({ x: cb2.x, z: cb2.z, color: 0xef4444, maxRadius: outerR, duration: 0.44 });
              combatVfx.spawnHitSparks({ x: cb2.x, y: 1.0, z: cb2.z, color: 0xf97316, count: 18 });
              if (!state.player.downed && Math.hypot(state.player.x - cb2.x, state.player.z - cb2.z) <= outerR) {
                damagePlayer(Math.round(cb2.data.atk * 1.32), cb2.element || 'none', cb2, { unblockable: true });
              }
              state.allies.forEach((a) => {
                if (!a.downed && Math.hypot(a.x - cb2.x, a.z - cb2.z) <= outerR) {
                  const rawAlly = Math.round(cb2.data.atk * 0.85);
                  const dmgA = Math.max(10, rawAlly - a.shield);
                  a.shield = Math.max(0, a.shield - rawAlly);
                  a.hp = Math.max(0, a.hp - dmgA);
                  if (a.hp <= 0) a.downed = true;
                }
              });
            }
          });
        }
      });
    } else if (moveKind === 'skill_boulder_barrage') {
      const castDur = Number((0.76 * spdMult).toFixed(2));
      b.swingTimer = castDur + 0.68;
      if (bCtrl) bCtrl.triggerWindup(castDur);
      createTelegraph({
        type: 'cone', x: b.x, z: b.z, radius: 6.2, angle: aimAng,
        duration: castDur, color: 0x14b8a6,
        onResolve: () => {
          if (!state.boss || state.boss.hp <= 0 || state.boss.staggeredTimer > 0) return;
          const cb = state.boss;
          cb.rotY = aimAng;
          cb.mesh.rotation.y = aimAng;
          cb.lockedAimAng = aimAng;
          cb.swingTimer = Math.max(cb.swingTimer || 0, 0.68);
          if (cb.mesh?.userData?.animCtrl) cb.mesh.userData.animCtrl.triggerAttack(2);
          state.shakeTimer = 0.22;
          const spreads = cb.phase2 ? [-0.44, -0.22, 0, 0.22, 0.44] : [-0.28, 0, 0.28];
          spreads.forEach((off) => {
            const ang = aimAng + off;
            const fx = Math.sin(ang), fz = Math.cos(ang);
            spawnBossProjectile(cb.x + fx * 1.35, cb.z + fz * 1.35, fx, fz, {
              shape: 'boulder',
              color: 0x64748b,
              haloColor: 0x2dd4bf,
              speed: cb.phase2 ? 12.6 : 11.2,
              maxDist: 19.5,
              hitRadius: 1.08,
              dmg: Math.round(cb.data.atk * 1.08),
              sourceBoss: cb
            });
          });
          combatVfx.spawnHitSparks({ x: cb.x + Math.sin(aimAng) * 1.4, y: 1.6, z: cb.z + Math.cos(aimAng) * 1.4, color: 0x5eead4, count: 14 });
        }
      });
    } else if (moveKind === 'skill_roar_quake') {
      const lineLen = 13.0;
      const lineW = 3.4;
      const blastR = 2.95;
      const castDur = Number((1.16 * spdMult).toFixed(2));
      b.swingTimer = castDur + 0.74;
      if (bCtrl) bCtrl.triggerWindup(castDur);
      if (isOnlineHost(save)) {
        broadcastOnlineTelegraph({
          type: 'line', x: b.x, z: b.z, radius: lineLen, width: lineW, angle: aimAng,
          duration: castDur, color: 0xef4444, dmgMult: 1.38, unblockable: true
        });
      }
      createTelegraph({
        type: 'line', x: b.x, z: b.z, radius: lineLen, width: lineW, angle: aimAng,
        duration: castDur, color: 0xef4444,
        onResolve: () => {
          if (!state.boss || state.boss.hp <= 0 || state.boss.staggeredTimer > 0) return;
          const cb = state.boss;
          cb.rotY = aimAng;
          cb.mesh.rotation.y = aimAng;
          cb.lockedAimAng = aimAng;
          cb.swingTimer = Math.max(cb.swingTimer || 0, 0.74);
          if (cb.mesh?.userData?.animCtrl) cb.mesh.userData.animCtrl.triggerAttack(2);
          state.shakeTimer = 0.30;
          const fx = Math.sin(aimAng), fz = Math.cos(aimAng);
          [2.5, 5.6, 8.8, 12.0].forEach((stepD, idx) => {
            const sx = cb.x + fx * stepD;
            const sz = cb.z + fz * stepD;
            combatVfx.spawnSkillWave({ x: sx, z: sz, color: idx % 2 === 0 ? 0x14b8a6 : 0xef4444, maxRadius: 2.35, duration: 0.38 });
            combatVfx.spawnHitSparks({ x: sx, y: 0.9, z: sz, color: 0x5eead4, count: 10 });
          });
          const hitOnLine = (px, pz) => {
            const rx = px - cb.x, rz = pz - cb.z;
            const along = rx * fx + rz * fz;
            const perp = Math.abs(rx * fz - rz * fx);
            return along >= -0.4 && along <= lineLen + 0.5 && perp <= lineW * 0.54;
          };
          if (!state.player.downed && hitOnLine(state.player.x, state.player.z)) {
            damagePlayer(Math.round(cb.data.atk * 1.38), cb.element || 'none', cb, { unblockable: true });
          }
          state.allies.forEach((a) => {
            if (!a.downed && hitOnLine(a.x, a.z)) {
              const rawAlly = Math.round(cb.data.atk * 0.88);
              const dmgA = Math.max(10, rawAlly - a.shield);
              a.shield = Math.max(0, a.shield - rawAlly);
              a.hp = Math.max(0, a.hp - dmgA);
              if (a.hp <= 0) a.downed = true;
            }
          });
        }
      });
      // v21.64: Phase 1 -> 2 falling boulders, Phase 2 -> 7 falling boulders (+4 extra locations across inner/mid/outer rings!)
      const baseA = Math.random() * Math.PI * 2;
      const boulderSpecs = b.phase2
        ? [
            { r: 2.0, ang: baseA, delayAdd: 0.14 },
            { r: 4.9, ang: baseA + 0.35, delayAdd: 0.16 },
            { r: 4.9, ang: baseA + 2.44, delayAdd: 0.16 },
            { r: 4.9, ang: baseA + 4.53, delayAdd: 0.16 },
            { r: 8.4, ang: baseA + 1.40, delayAdd: 0.30 },
            { r: 8.4, ang: baseA + 3.49, delayAdd: 0.30 },
            { r: 8.4, ang: baseA + 5.58, delayAdd: 0.30 }
          ]
        : [
            { r: 1.8, ang: baseA, delayAdd: 0.16 },
            { r: 4.6, ang: baseA + Math.PI, delayAdd: 0.16 }
          ];
      const rockR = b.phase2 ? 2.75 : blastR;
      boulderSpecs.forEach((sp) => {
        const pt = {
          x: target.ref.x + Math.cos(sp.ang) * sp.r,
          z: target.ref.z + Math.sin(sp.ang) * sp.r
        };
        clampArenaPos(pt);
        const rockDur = Number((castDur + sp.delayAdd).toFixed(2));
        if (isOnlineHost(save)) {
          broadcastOnlineTelegraph({
            type: 'circle', x: pt.x, z: pt.z, radius: rockR,
            duration: rockDur, color: 0xdc2626, dmgMult: 1.22, unblockable: true
          });
        }
        createTelegraph({
          type: 'circle', x: pt.x, z: pt.z, radius: rockR,
          duration: rockDur, color: 0xdc2626,
          onResolve: () => {
            if (!state.boss || state.boss.hp <= 0 || state.boss.staggeredTimer > 0) return;
            combatVfx.spawnSkillWave({ x: pt.x, z: pt.z, color: 0xef4444, maxRadius: rockR, duration: 0.36 });
            combatVfx.spawnHitSparks({ x: pt.x, y: 0.9, z: pt.z, color: 0x2dd4bf, count: 12 });
            if (!state.player.downed && Math.hypot(state.player.x - pt.x, state.player.z - pt.z) <= rockR) {
              damagePlayer(Math.round(b.data.atk * 1.22), b.element || 'none', b, { unblockable: true });
            }
            state.allies.forEach((a) => {
              if (!a.downed && Math.hypot(a.x - pt.x, a.z - pt.z) <= rockR) {
                const rawAlly = Math.round(b.data.atk * 0.78);
                const dmgA = Math.max(10, rawAlly - a.shield);
                a.shield = Math.max(0, a.shield - rawAlly);
                a.hp = Math.max(0, a.hp - dmgA);
                if (a.hp <= 0) a.downed = true;
              }
            });
          }
        });
      });
    } else {
      const swipeR = 5.0;
      const windup = Number((0.76 * spdMult).toFixed(2));
      b.swingTimer = windup + 0.66;
      b.lockedAimAng = aimAng;
      if (bCtrl) bCtrl.triggerWindup(windup);
      if (isOnlineHost(save)) {
        broadcastOnlineTelegraph({
          type: 'cone', x: b.x, z: b.z, radius: swipeR, angle: aimAng,
          duration: windup, color: 0xf59e0b, dmgMult: 1.0
        });
      }
      createTelegraph({
        type: 'cone', x: b.x, z: b.z, radius: swipeR, angle: aimAng,
        duration: windup, color: 0xf59e0b,
        onResolve: () => {
          if (!state.boss || state.boss.hp <= 0 || state.boss.staggeredTimer > 0) return;
          const cb = state.boss;
          cb.rotY = aimAng;
          cb.mesh.rotation.y = aimAng;
          cb.lockedAimAng = aimAng;
          cb.swingTimer = Math.max(cb.swingTimer || 0, 0.66);
          if (cb.mesh?.userData?.animCtrl) cb.mesh.userData.animCtrl.triggerAttack(0);
          combatVfx.spawnSlashArc({
            x: cb.x, z: cb.z, rotY: aimAng, color: 0x2dd4bf,
            radius: 3.6, spinArc: 1.50, tilt: 0.16, duration: 0.30
          });
          if (!state.player.downed && isPointInCone(state.player.x, state.player.z, cb.x, cb.z, swipeR, aimAng)) {
            damagePlayer(Math.round(cb.data.atk * 1.0), cb.element || 'none', cb);
          }
          state.allies.forEach((a) => {
            if (!a.downed && isPointInCone(a.x, a.z, cb.x, cb.z, swipeR, aimAng)) {
              const rawAlly = Math.round(cb.data.atk * 0.72);
              const dmgA = Math.max(8, rawAlly - a.shield);
              a.shield = Math.max(0, a.shield - rawAlly);
              a.hp = Math.max(0, a.hp - dmgA);
              if (a.hp <= 0) a.downed = true;
            }
          });
        }
      });
    }
  };

  // === v21.60 FLOOR 4 BOSS: IRON MACE ORC WARLORD (3 Unblockable AoE Skills + Guardable Melee Mace Cleave) ===
  const triggerOrcWarlordMove = (moveKind) => {
    const tdx = target.ref.x - b.x;
    const tdz = target.ref.z - b.z;
    const aimAng = Math.atan2(tdx, tdz);
    const spdMult = b.phase2 ? 0.86 : 1.0;
    b.rotY = aimAng;
    b.mesh.rotation.y = aimAng;
    b.lockedAimAng = aimAng;

    if (moveKind === 'skill_slam') {
      // Skill 1: 대지 분쇄 강타 (Wide Circular Ground Slam — UNBLOCKABLE!)
      const slamR = 5.1;
      const castDur = Number((1.15 * spdMult).toFixed(2));
      b.swingTimer = castDur + 0.58;
      if (bCtrl) bCtrl.triggerWindup(castDur);
      const bannerTxt = '🔨 철퇴 오크 군주가 [대지 분쇄 강타]를 준비합니다! 원형 장판 밖으로 회피하세요! (가드 불가)';
      setMechanicBanner(bannerTxt);
      if (isOnlineHost(save)) {
        broadcastOnlineTelegraph({
          type: 'circle', x: b.x, z: b.z, radius: slamR,
          duration: castDur, color: 0xef4444, dmgMult: 1.32, unblockable: true, banner: bannerTxt
        });
      }
      createTelegraph({
        type: 'circle', x: b.x, z: b.z, radius: slamR,
        duration: castDur, color: 0xef4444,
        onResolve: () => {
          setMechanicBanner('');
          if (!state.boss || state.boss.hp <= 0 || state.boss.staggeredTimer > 0) return;
          const cb = state.boss;
          if (cb.mesh?.userData?.animCtrl) cb.mesh.userData.animCtrl.triggerAttack(1);
          state.shakeTimer = 0.28;
          combatVfx.spawnSkillWave({ x: cb.x, z: cb.z, color: 0xf97316, maxRadius: slamR, duration: 0.40 });
          combatVfx.spawnHitSparks({ x: cb.x, y: 0.8, z: cb.z, color: 0xfbbf24, count: 16 });
          if (!state.player.downed && Math.hypot(state.player.x - cb.x, state.player.z - cb.z) <= slamR) {
            damagePlayer(Math.round(cb.data.atk * 1.32), cb.element || 'none', cb, { unblockable: true });
          }
          state.allies.forEach((a) => {
            if (!a.downed && Math.hypot(a.x - cb.x, a.z - cb.z) <= slamR) {
              const rawAlly = Math.round(cb.data.atk * 0.85);
              const dmgA = Math.max(10, rawAlly - a.shield);
              a.shield = Math.max(0, a.shield - rawAlly);
              a.hp = Math.max(0, a.hp - dmgA);
              if (a.hp <= 0) a.downed = true;
            }
          });
        }
      });
    } else if (moveKind === 'skill_shockwave') {
      // Skill 2: 균열 충격파 (Long-Range Seismic Line Wave — UNBLOCKABLE!)
      const waveLen = 12.0;
      const waveW = 3.1;
      const castDur = Number((1.05 * spdMult).toFixed(2));
      b.swingTimer = castDur + 0.56;
      if (bCtrl) bCtrl.triggerWindup(castDur);
      const bannerTxt = '🌋 철퇴 오크 군주가 [균열 충격파]를 날립니다! 직선 장판을 벗어나세요! (가드 불가)';
      setMechanicBanner(bannerTxt);
      if (isOnlineHost(save)) {
        broadcastOnlineTelegraph({
          type: 'line', x: b.x, z: b.z, radius: waveLen, width: waveW, angle: aimAng,
          duration: castDur, color: 0xf97316, dmgMult: 1.38, unblockable: true, banner: bannerTxt
        });
      }
      createTelegraph({
        type: 'line', x: b.x, z: b.z, radius: waveLen, width: waveW, angle: aimAng,
        duration: castDur, color: 0xf97316,
        onResolve: () => {
          setMechanicBanner('');
          if (!state.boss || state.boss.hp <= 0 || state.boss.staggeredTimer > 0) return;
          const cb = state.boss;
          cb.rotY = aimAng;
          cb.mesh.rotation.y = aimAng;
          cb.lockedAimAng = aimAng;
          cb.swingTimer = Math.max(cb.swingTimer || 0, 0.72);
          if (cb.mesh?.userData?.animCtrl) cb.mesh.userData.animCtrl.triggerAttack(2);
          state.shakeTimer = 0.26;
          const fx = Math.sin(aimAng), fz = Math.cos(aimAng);
          [2.4, 5.4, 8.4, 11.2].forEach((stepD, idx) => {
            const sx = cb.x + fx * stepD;
            const sz = cb.z + fz * stepD;
            combatVfx.spawnSkillWave({ x: sx, z: sz, color: idx % 2 === 0 ? 0xf97316 : 0xef4444, maxRadius: 2.25, duration: 0.36 });
            combatVfx.spawnHitSparks({ x: sx, y: 0.85, z: sz, color: 0xfde047, count: 10 });
          });
          const hitOnLine = (px, pz) => {
            const rx = px - cb.x, rz = pz - cb.z;
            const along = rx * fx + rz * fz;
            const perp = Math.abs(rx * fz - rz * fx);
            return along >= -0.4 && along <= waveLen + 0.5 && perp <= waveW * 0.54;
          };
          if (!state.player.downed && hitOnLine(state.player.x, state.player.z)) {
            damagePlayer(Math.round(cb.data.atk * 1.38), cb.element || 'none', cb, { unblockable: true });
          }
          state.allies.forEach((a) => {
            if (!a.downed && hitOnLine(a.x, a.z)) {
              const rawAlly = Math.round(cb.data.atk * 0.88);
              const dmgA = Math.max(10, rawAlly - a.shield);
              a.shield = Math.max(0, a.shield - rawAlly);
              a.hp = Math.max(0, a.hp - dmgA);
              if (a.hp <= 0) a.downed = true;
            }
          });
        }
      });
    } else if (moveKind === 'skill_aftershock') {
      // Phase 2 Special: 분노의 연쇄 여진 (3 Ground Eruption Circles around target — UNBLOCKABLE!)
      const blastR = 2.95;
      const castDur = Number((1.12 * spdMult).toFixed(2));
      b.swingTimer = castDur + 0.56;
      if (bCtrl) bCtrl.triggerWindup(castDur);
      const bannerTxt = '💥 [2페이즈] 철퇴 오크 군주의 [분노의 연쇄 여진]! 지진 장판을 피하세요! (가드 불가)';
      setMechanicBanner(bannerTxt);

      const zones = [{ x: target.ref.x, z: target.ref.z }];
      const baseA = Math.random() * Math.PI * 2;
      for (let zi = 1; zi < 3; zi++) {
        const a = baseA + zi * 2.1 + (Math.random() - 0.5) * 0.4;
        const pt = { x: target.ref.x + Math.cos(a) * 4.2, z: target.ref.z + Math.sin(a) * 4.2 };
        clampArenaPos(pt);
        zones.push(pt);
      }
      zones.forEach((zPt, zIdx) => {
        if (isOnlineHost(save)) {
          broadcastOnlineTelegraph({
            type: 'circle', x: zPt.x, z: zPt.z, radius: blastR,
            duration: castDur, color: 0xdc2626, dmgMult: 1.22, unblockable: true,
            banner: zIdx === 0 ? bannerTxt : undefined
          });
        }
        createTelegraph({
          type: 'circle', x: zPt.x, z: zPt.z, radius: blastR,
          duration: castDur, color: 0xdc2626,
          onResolve: () => {
            if (!state.boss || state.boss.hp <= 0 || state.boss.staggeredTimer > 0) {
              if (zIdx === 0) setMechanicBanner('');
              return;
            }
            if (zIdx === 0) {
              setMechanicBanner('');
              if (state.boss.mesh?.userData?.animCtrl) state.boss.mesh.userData.animCtrl.triggerAttack(1);
              state.shakeTimer = 0.25;
            }
            combatVfx.spawnSkillWave({ x: zPt.x, z: zPt.z, color: 0xef4444, maxRadius: blastR, duration: 0.36 });
            combatVfx.spawnHitSparks({ x: zPt.x, y: 0.9, z: zPt.z, color: 0xf97316, count: 12 });
            if (!state.player.downed && Math.hypot(state.player.x - zPt.x, state.player.z - zPt.z) <= blastR) {
              damagePlayer(Math.round(b.data.atk * 1.22), b.element || 'none', b, { unblockable: true });
            }
            state.allies.forEach((a) => {
              if (!a.downed && Math.hypot(a.x - zPt.x, a.z - zPt.z) <= blastR) {
                const rawAlly = Math.round(b.data.atk * 0.80);
                const dmgA = Math.max(10, rawAlly - a.shield);
                a.shield = Math.max(0, a.shield - rawAlly);
                a.hp = Math.max(0, a.hp - dmgA);
                if (a.hp <= 0) a.downed = true;
              }
            });
          }
        });
      });
    } else {
      // Melee Basic Attack: 철퇴 가로 휘두르기 (Front Cone — GUARDABLE & PARRYABLE!)
      const cleaveR = 4.6;
      const windup = Number((0.72 * spdMult).toFixed(2));
      b.swingTimer = windup + 0.64;
      b.lockedAimAng = aimAng;
      if (bCtrl) bCtrl.triggerWindup(windup);
      if (isOnlineHost(save)) {
        broadcastOnlineTelegraph({
          type: 'cone', x: b.x, z: b.z, radius: cleaveR, angle: aimAng,
          duration: windup, color: 0xf59e0b, dmgMult: 1.0
        });
      }
      createTelegraph({
        type: 'cone', x: b.x, z: b.z, radius: cleaveR, angle: aimAng,
        duration: windup, color: 0xf59e0b,
        onResolve: () => {
          if (!state.boss || state.boss.hp <= 0 || state.boss.staggeredTimer > 0) return;
          const cb = state.boss;
          cb.rotY = aimAng;
          cb.mesh.rotation.y = aimAng;
          cb.lockedAimAng = aimAng;
          cb.swingTimer = Math.max(cb.swingTimer || 0, 0.64);
          if (cb.mesh?.userData?.animCtrl) cb.mesh.userData.animCtrl.triggerAttack(0);
          combatVfx.spawnSlashArc({
            x: cb.x, z: cb.z, rotY: aimAng, color: 0xf97316,
            radius: 3.2, spinArc: 1.50, tilt: 0.16, duration: 0.28
          });
          if (!state.player.downed && isPointInCone(state.player.x, state.player.z, cb.x, cb.z, cleaveR, aimAng)) {
            damagePlayer(Math.round(cb.data.atk * 1.0), cb.element || 'none', cb);
          }
          state.allies.forEach((a) => {
            if (!a.downed && isPointInCone(a.x, a.z, cb.x, cb.z, cleaveR, aimAng)) {
              const rawAlly = Math.round(cb.data.atk * 0.72);
              const dmgA = Math.max(10, rawAlly - a.shield);
              a.shield = Math.max(0, a.shield - rawAlly);
              a.hp = Math.max(0, a.hp - dmgA);
              if (a.hp <= 0) a.downed = true;
            }
          });
        }
      });
    }
  };

  // === FLOOR 3 BOSS: GOBLIN ARCHMAGE (2 Ranged AoE Magic Skills + Random Periodic Ranged Orb & Melee Staff Swing) ===
  const triggerGoblinMageMove = (moveKind) => {
    const tdx = target.ref.x - b.x;
    const tdz = target.ref.z - b.z;
    const aimAng = Math.atan2(tdx, tdz);
    const spdMult = b.phase2 ? 0.85 : 1.0;
    b.rotY = aimAng;
    b.mesh.rotation.y = aimAng;
    b.lockedAimAng = aimAng;

    if (moveKind === 'skill_meteor') {
      // Ranged Magic Skill 1: 비전 화염구 낙하 (3~4 simultaneous circular AoE blasts around target!)
      const blastCount = b.phase2 ? 4 : 3;
      const blastR = 2.85;
      const castDur = Number((1.18 * spdMult).toFixed(2));
      b.swingTimer = castDur + 0.50;
      if (bCtrl) bCtrl.triggerWindup(castDur);
      const bannerTxt = '🔮 고블린 대마법사가 [비전 운석 폭격]을 시전합니다! 원형 마법진을 피하세요!';
      setMechanicBanner(bannerTxt);

      const zones = [{ x: target.ref.x, z: target.ref.z }];
      const baseA = Math.random() * Math.PI * 2;
      for (let zi = 1; zi < blastCount; zi++) {
        const a = baseA + (zi / (blastCount - 1)) * Math.PI * 1.45 + (Math.random() - 0.5) * 0.4;
        const rad = 3.8 + Math.random() * 2.4;
        const pt = { x: target.ref.x + Math.cos(a) * rad, z: target.ref.z + Math.sin(a) * rad };
        clampArenaPos(pt);
        zones.push(pt);
      }

      zones.forEach((zPt, zIdx) => {
        if (isOnlineHost(save)) {
          broadcastOnlineTelegraph({
            type: 'circle', x: zPt.x, z: zPt.z, radius: blastR,
            duration: castDur, color: 0xa855f7, dmgMult: 1.18, unblockable: true,
            banner: zIdx === 0 ? bannerTxt : undefined
          });
        }
        createTelegraph({
          type: 'circle', x: zPt.x, z: zPt.z, radius: blastR,
          duration: castDur, color: 0xa855f7,
          onResolve: () => {
            if (!state.boss || state.boss.hp <= 0 || state.boss.staggeredTimer > 0) {
              if (zIdx === 0) setMechanicBanner('');
              return;
            }
            if (zIdx === 0) {
              setMechanicBanner('');
              if (state.boss.mesh?.userData?.animCtrl) state.boss.mesh.userData.animCtrl.triggerAttack(0);
              state.shakeTimer = 0.22;
            }
            combatVfx.spawnSkillWave({ x: zPt.x, z: zPt.z, color: 0xc084fc, maxRadius: blastR, duration: 0.36 });
            combatVfx.spawnHitSparks({ x: zPt.x, y: 1.1, z: zPt.z, color: 0xe879f9, count: 14 });
            if (!state.player.downed && Math.hypot(state.player.x - zPt.x, state.player.z - zPt.z) <= blastR) {
              damagePlayer(Math.round(b.data.atk * 1.18), 'none', b, { unblockable: true });
            }
            state.allies.forEach((a) => {
              if (!a.downed && Math.hypot(a.x - zPt.x, a.z - zPt.z) <= blastR) {
                const rawAlly = Math.round(b.data.atk * 0.78);
                const dmgA = Math.max(10, rawAlly - a.shield);
                a.shield = Math.max(0, a.shield - rawAlly);
                a.hp = Math.max(0, a.hp - dmgA);
                if (a.hp <= 0) a.downed = true;
              }
            });
          }
        });
      });
    } else if (moveKind === 'skill_beam') {
      // Ranged Magic Skill 2: 저주 마력 광선 (Long-range penetrating line beam AoE!)
      const beamLen = 11.8;
      const beamW = 2.9;
      const castDur = Number((1.05 * spdMult).toFixed(2));
      b.swingTimer = castDur + 0.52;
      if (bCtrl) bCtrl.triggerWindup(castDur);
      const bannerTxt = '💚 고블린 대마법사가 [저주 마력 광선]을 조준합니다! 직선 경로를 벗어나세요!';
      setMechanicBanner(bannerTxt);
      if (isOnlineHost(save)) {
        broadcastOnlineTelegraph({
          type: 'line', x: b.x, z: b.z, radius: beamLen, width: beamW, angle: aimAng,
          duration: castDur, color: 0x34d399, dmgMult: 1.35, unblockable: true, banner: bannerTxt
        });
      }
      createTelegraph({
        type: 'line', x: b.x, z: b.z, radius: beamLen, width: beamW, angle: aimAng,
        duration: castDur, color: 0x34d399,
        onResolve: () => {
          setMechanicBanner('');
          if (!state.boss || state.boss.hp <= 0 || state.boss.staggeredTimer > 0) return;
          const cb = state.boss;
          if (cb.mesh?.userData?.animCtrl) cb.mesh.userData.animCtrl.triggerAttack(1);
          state.shakeTimer = 0.24;
          const fx = Math.sin(aimAng), fz = Math.cos(aimAng);
          // Multi-burst emerald & violet beam wave along the entire line!
          [2.4, 5.4, 8.4, 11.0].forEach((stepD, idx) => {
            const bx = cb.x + fx * stepD;
            const bz = cb.z + fz * stepD;
            combatVfx.spawnSkillWave({ x: bx, z: bz, color: idx % 2 === 0 ? 0x34d399 : 0xc084fc, maxRadius: 2.15, duration: 0.34 });
            combatVfx.spawnHitSparks({ x: bx, y: 1.25, z: bz, color: 0x6ee7b7, count: 9 });
          });
          const hitOnLine = (px, pz) => {
            const rx = px - cb.x, rz = pz - cb.z;
            const along = rx * fx + rz * fz;
            const perp = Math.abs(rx * fz - rz * fx);
            return along >= -0.4 && along <= beamLen + 0.5 && perp <= beamW * 0.54;
          };
          if (!state.player.downed && hitOnLine(state.player.x, state.player.z)) {
            damagePlayer(Math.round(cb.data.atk * 1.35), 'none', cb, { unblockable: true });
          }
          state.allies.forEach((a) => {
            if (!a.downed && hitOnLine(a.x, a.z)) {
              const rawAlly = Math.round(cb.data.atk * 0.88);
              const dmgA = Math.max(10, rawAlly - a.shield);
              a.shield = Math.max(0, a.shield - rawAlly);
              a.hp = Math.max(0, a.hp - dmgA);
              if (a.hp <= 0) a.downed = true;
            }
          });
        }
      });
    } else if (moveKind === 'basic_orb') {
      // Periodic Ranged Basic Attack: Fires 1 glowing magic orb toward target!
      b.swingTimer = 0.62;
      if (bCtrl) bCtrl.triggerAttack(1);
      const fx = Math.sin(aimAng), fz = Math.cos(aimAng);
      const sx = b.x + fx * 1.15;
      const sz = b.z + fz * 1.15;
      combatVfx.spawnHitSparks({ x: sx, y: 1.3, z: sz, color: 0xc084fc, count: 8 });
      spawnBossProjectile(sx, sz, fx, fz, {
        color: 0xd8b4fe,
        haloColor: 0x34d399,
        speed: b.phase2 ? 13.0 : 11.4,
        maxDist: 21,
        hitRadius: 0.96,
        dmg: Math.round(b.data.atk * 0.78),
        sourceBoss: b
      });
    } else {
      // Periodic Melee Basic Attack: Quick Close-Range Staff Swipe!
      const swipeR = 3.9;
      const windup = 0.58;
      b.swingTimer = windup + 0.42;
      if (bCtrl) bCtrl.triggerWindup(windup);
      if (isOnlineHost(save)) {
        broadcastOnlineTelegraph({
          type: 'cone', x: b.x, z: b.z, radius: swipeR, angle: aimAng,
          duration: windup, color: 0xf472b6, dmgMult: 0.86
        });
      }
      createTelegraph({
        type: 'cone', x: b.x, z: b.z, radius: swipeR, angle: aimAng,
        duration: windup, color: 0xf472b6,
        onResolve: () => {
          if (!state.boss || state.boss.hp <= 0 || state.boss.staggeredTimer > 0) return;
          const cb = state.boss;
          cb.rotY = aimAng;
          cb.mesh.rotation.y = aimAng;
          cb.lockedAimAng = aimAng;
          cb.swingTimer = Math.max(cb.swingTimer || 0, 0.60);
          if (cb.mesh?.userData?.animCtrl) cb.mesh.userData.animCtrl.triggerAttack(0);
          combatVfx.spawnSlashArc({
            x: cb.x, z: cb.z, rotY: aimAng, color: 0xc084fc,
            radius: 2.35, spinArc: 1.50, tilt: 0.16, duration: 0.24
          });
          const checkCone = (px, pz) => {
            const pd = Math.hypot(px - cb.x, pz - cb.z);
            if (pd > swipeR) return false;
            const pa = Math.atan2(px - cb.x, pz - cb.z);
            const diff = Math.abs(Math.atan2(Math.sin(pa - aimAng), Math.cos(pa - aimAng)));
            return diff < 0.72 || pd < 1.35;
          };
          if (!state.player.downed && checkCone(state.player.x, state.player.z)) {
            damagePlayer(Math.round(cb.data.atk * 0.86), 'none', cb);
          }
          state.allies.forEach((a) => {
            if (!a.downed && checkCone(a.x, a.z)) {
              const rawAlly = Math.round(cb.data.atk * 0.65);
              const dmgA = Math.max(8, rawAlly - a.shield);
              a.shield = Math.max(0, a.shield - rawAlly);
              a.hp = Math.max(0, a.hp - dmgA);
              if (a.hp <= 0) a.downed = true;
            }
          });
        }
      });
    }
  };

  // Helper: Launch Floor 2 Goblin Assassin Skill 1 (Lunging Long-Arm Stab Dash) or Skill 2 (3-Hit Rapid Stab)
  const triggerGoblinAssassinSkill = (skillIdx, fromAmbush = false) => {
    const tdx = target.ref.x - b.x;
    const tdz = target.ref.z - b.z;
    const aimAng = Math.atan2(tdx, tdz);
    // Phase 2 slightly boosts attack speed (telegraph gauge fills ~28% faster!)
    const speedMult = b.phase2 ? 0.78 : 1.0;
    b.rotY = aimAng;
    b.mesh.rotation.y = aimAng;

    if (skillIdx === 1) {
      // Skill 1: Long-Arm Fast Lunging Stab Dash (v21.18 buffed damage!)
      const dashLen = 9.6;
      const dashWidth = 2.4;
      const windupSec = Number((0.88 * speedMult).toFixed(2));
      b.swingTimer = windupSec + 0.74;
      if (bCtrl) bCtrl.triggerWindup(windupSec);
      const bannerTxt = fromAmbush
        ? '🗡️ [은신 기습!] 고블린 암살자가 고속 돌진 찌르기를 시전합니다!'
        : '🗡️ 고블린 암살자가 전방으로 빠르게 찌르기 돌진을 준비합니다!';
      setMechanicBanner(bannerTxt);
      if (isOnlineHost(save)) {
        broadcastOnlineTelegraph({
          type: 'line', x: b.x, z: b.z, radius: dashLen, width: dashWidth, angle: aimAng,
          duration: windupSec, color: 0xef4444, dmgMult: 1.48, banner: bannerTxt
        });
      }
      createTelegraph({
        type: 'line', x: b.x, z: b.z, radius: dashLen, width: dashWidth, angle: aimAng,
        duration: windupSec, color: 0xef4444,
        onResolve: () => {
          if (!state.boss || state.boss.hp <= 0 || state.boss.staggeredTimer > 0) {
            setMechanicBanner('');
            return;
          }
          const cb = state.boss;
          cb.rotY = aimAng;
          cb.mesh.rotation.y = aimAng;
          cb.chargeDirX = Math.sin(aimAng);
          cb.chargeDirZ = Math.cos(aimAng);
          cb.chargeType = 'assassin_thrust';
          cb.chargeSpeed = 19.6;
          cb.chargeHitR = 1.95;
          cb.chargeDmgMult = 1.48;
          cb.chargeTimer = 0.46;
          cb.chargeHitPlayer = false;
          cb.chargeHitAllies = new Set();
          if (cb.mesh?.userData?.animCtrl) cb.mesh.userData.animCtrl.triggerAttack(0);
          combatVfx.spawnSkillWave({ x: cb.x, z: cb.z, color: 0xef4444, maxRadius: 2.2, duration: 0.22 });
        }
      });
    } else {
      // Skill 2: Faster 3-Hit Back-and-Forth Stab Flurry (v21.18 buffed damage + faster speed!)
      const stabRadius = 5.0;
      const windupSec = Number((0.86 * speedMult).toFixed(2));
      b.swingTimer = windupSec + 0.64;
      if (bCtrl) bCtrl.triggerWindup(windupSec);
      const bannerTxt = fromAmbush
        ? '🗡️ [은신 기습!] 고블린 암살자가 고속 3연속 찌르기를 시전합니다!'
        : '';
      if (bannerTxt) setMechanicBanner(bannerTxt);
      if (isOnlineHost(save)) {
        broadcastOnlineTelegraph({
          type: 'cone', x: b.x, z: b.z, radius: stabRadius, angle: aimAng,
          duration: windupSec, color: 0xd946ef, dmgMult: 1.95, banner: bannerTxt || undefined
        });
      }
      createTelegraph({
        type: 'cone', x: b.x, z: b.z, radius: stabRadius, angle: aimAng,
        duration: windupSec, color: 0xd946ef,
        onResolve: () => {
          if (!state.boss || state.boss.hp <= 0 || state.boss.staggeredTimer > 0) {
            setMechanicBanner('');
            return;
          }
          const cb = state.boss;
          cb.rotY = aimAng;
          cb.mesh.rotation.y = aimAng;
          if (cb.mesh?.userData?.animCtrl) cb.mesh.userData.animCtrl.triggerAttack(1);
          const fx = Math.sin(aimAng), fz = Math.cos(aimAng);
          // Faster 3-hit back-and-forth thrust cadence synced to 0.52s animation (0.15s interval)
          cb.pendingStabs = [
            { delay: 0.04, ang: aimAng, radius: stabRadius, mult: 0.68, fx, fz },
            { delay: 0.19, ang: aimAng, radius: stabRadius, mult: 0.68, fx, fz },
            { delay: 0.35, ang: aimAng, radius: stabRadius, mult: 0.84, fx, fz, isFinal: true }
          ];
        }
      });
    }
  };

  // Floor 2 Boss Skill 3 Phase A: High Leap into Shadow Smoke -> 2.0s Stealth
  if ((b.stealthLeapTimer || 0) > 0) {
    b.stealthLeapTimer = Math.max(0, b.stealthLeapTimer - dt);
    if (bCtrl) bCtrl.update(dt);
    if (b.stealthLeapTimer <= 0) {
      b.stealthTimer = 2.0;
      b.isStealthed = true;
      if (b.mesh) b.mesh.visible = false;
      combatVfx.spawnSkillWave({ x: b.x, z: b.z, color: 0xa855f7, maxRadius: 3.0, duration: 0.32 });
      combatVfx.spawnHitSparks({ x: b.x, y: 1.4, z: b.z, color: 0xc084fc, count: 14 });
      setMechanicBanner('💨 [은신] 고블린 암살자가 2초간 은신했습니다! 기습에 대비하세요!');
    }
    if (isOnlineHost(save)) broadcastOnlineWorld(buildHostWorldSnapshot(), false);
    return;
  }

  // Floor 2 Boss Skill 3 Phase B: 2.0s Complete Stealth -> Reappear & Instant Skill 1 or Skill 2 Ambush!
  if ((b.stealthTimer || 0) > 0) {
    b.stealthTimer = Math.max(0, b.stealthTimer - dt);
    b.isStealthed = true;
    if (b.mesh) b.mesh.visible = false;
    if (b.stealthTimer <= 0) {
      b.isStealthed = false;
      const ambushSkill = Math.random() < 0.5 ? 1 : 2;
      const flankAng = (target.ref.rotY || 0) + Math.PI + (Math.random() - 0.5) * 1.4;
      const ambushDist = ambushSkill === 1 ? 5.2 : 3.2;
      b.x = target.ref.x + Math.sin(flankAng) * ambushDist;
      b.z = target.ref.z + Math.cos(flankAng) * ambushDist;
      clampArenaPos(b);
      b.rotY = Math.atan2(target.ref.x - b.x, target.ref.z - b.z);
      if (b.mesh) {
        b.mesh.position.set(b.x, 0, b.z);
        b.mesh.rotation.y = b.rotY;
        b.mesh.visible = true;
      }
      combatVfx.spawnSkillWave({ x: b.x, z: b.z, color: 0xd946ef, maxRadius: 2.8, duration: 0.28 });
      combatVfx.spawnHitSparks({ x: b.x, y: 1.2, z: b.z, color: 0xf0abfc, count: 14 });
      showToast('🗡️ 은신 해제! 고블린 암살자의 기습!');
      b.aggroTargetId = target.id;
      b.aggroTimer = Math.max(b.aggroTimer || 0, 5.5);
      b.actionTimer = 2.10;
      triggerGoblinAssassinSkill(ambushSkill, true);
    }
    if (isOnlineHost(save)) broadcastOnlineWorld(buildHostWorldSnapshot(), false);
    return;
  }

  // Process queued 3-hit rapid stabs for Floor 2 Goblin Assassin
  if (Array.isArray(b.pendingStabs) && b.pendingStabs.length > 0) {
    for (let si = b.pendingStabs.length - 1; si >= 0; si--) {
      const st = b.pendingStabs[si];
      st.delay -= dt;
      if (st.delay <= 0) {
        b.pendingStabs.splice(si, 1);
        const sx = b.x + st.fx * 1.65;
        const sz = b.z + st.fz * 1.65;
        combatVfx.spawnHitSparks({ x: sx, y: 1.15, z: sz, color: st.isFinal ? 0xf43f5e : 0xe879f9, count: st.isFinal ? 12 : 7 });
        combatVfx.spawnSkillWave({ x: sx, z: sz, color: st.isFinal ? 0xf43f5e : 0xd946ef, maxRadius: st.isFinal ? 2.4 : 1.7, duration: 0.18 });
        if (isPointInCone(state.player.x, state.player.z, b.x, b.z, st.radius, st.ang)) {
          damagePlayer(Math.round(b.data.atk * st.mult), b.element || 'none', b);
        }
        state.allies.forEach((a) => {
          if (!a.downed && isPointInCone(a.x, a.z, b.x, b.z, st.radius, st.ang)) {
            const rawAlly = Math.round(b.data.atk * st.mult * 0.75);
            const dmg = Math.max(8, rawAlly - a.shield);
            a.shield = Math.max(0, a.shield - rawAlly);
            a.hp = Math.max(0, a.hp - dmg);
            if (a.hp <= 0) a.downed = true;
          }
        });
        if (st.isFinal) setMechanicBanner('');
      }
    }
  }

  b.swingTimer = Math.max(0, (b.swingTimer || 0) - dt);
  const dx = target.ref.x - b.x, dz = target.ref.z - b.z, dist = Math.hypot(dx, dz);
  let bossRushingNow = false;

  // Dash / Rush-Charge physics (shared by Floor 1 Boar Headbutt & Floor 2 Goblin Assassin Stab Dash!)
  if ((b.chargeTimer || 0) > 0) {
    b.chargeTimer = Math.max(0, b.chargeTimer - dt);
    bossRushingNow = true;
    const isAssassinThrust = b.chargeType === 'assassin_thrust';
    const rushSpd = b.chargeSpeed || 14.2;
    b.x += (b.chargeDirX || 0) * rushSpd * dt;
    b.z += (b.chargeDirZ || 1) * rushSpd * dt;
    clampArenaPos(b);
    b.mesh.position.set(b.x, 0, b.z);
    b.mesh.rotation.y = b.rotY;

    const hitR = b.chargeHitR || 2.45;
    const hitMult = b.chargeDmgMult || 1.35;
    if (!b.chargeHitPlayer && !state.player.downed && Math.hypot(state.player.x - b.x, state.player.z - b.z) <= hitR) {
      b.chargeHitPlayer = true;
      state.shakeTimer = 0.28;
      combatVfx.spawnSkillWave({ x: b.x, z: b.z, color: isAssassinThrust ? 0xef4444 : 0xf97316, maxRadius: isAssassinThrust ? 2.6 : 3.4, duration: 0.28 });
      if (isAssassinThrust) combatVfx.spawnHitSparks({ x: b.x, y: 1.2, z: b.z, color: 0xf43f5e, count: 14 });
      damagePlayer(Math.round(b.data.atk * hitMult), b.element || 'none', b);
    }
    if (!b.chargeHitAllies) b.chargeHitAllies = new Set();
    state.allies.forEach((a, aIdx) => {
      if (!a.downed && !b.chargeHitAllies.has(aIdx) && Math.hypot(a.x - b.x, a.z - b.z) <= hitR) {
        b.chargeHitAllies.add(aIdx);
        const rawAlly = Math.round(b.data.atk * (isAssassinThrust ? 0.85 : 0.9));
        const dmg = Math.max(10, rawAlly - a.shield);
        a.shield = Math.max(0, a.shield - rawAlly);
        a.hp = Math.max(0, a.hp - dmg);
        if (a.hp <= 0) a.downed = true;
      }
    });
    if (b.chargeTimer <= 0) {
      combatVfx.spawnSkillWave({ x: b.x, z: b.z, color: isAssassinThrust ? 0xd946ef : 0xef4444, maxRadius: isAssassinThrust ? 2.2 : 3.0, duration: 0.24 });
      setMechanicBanner('');
    }
  }

  const bossAnimBusy = Boolean(bCtrl && (bCtrl.actionType === 'attack' || bCtrl.actionType === 'windup') && bCtrl.actionTimer > 0);
  const hasDirTelegraph = state.telegraphs.some((tg) => tg.type === 'cone' || tg.type === 'line');
  const bossAttackingNow = b.castingSpecial || b.swingTimer > 0 || bossRushingNow || bossAnimBusy || hasDirTelegraph || (Array.isArray(b.pendingStabs) && b.pendingStabs.length > 0);

  let bossMoving = false;
  if (!bossAttackingNow) {
    b.lockedAimAng = null;
    b.rotY = lerpAngle(b.rotY || 0, Math.atan2(dx, dz), Math.min(1, dt * 10));
    b.mesh.rotation.y = b.rotY;
    const stopDist = isFloor2Assassin ? 2.95 : (isFloor3Mage ? 5.2 : (isFloor4Orc ? 3.55 : (isFloor5Troll ? 3.95 : (isFloor6Colossus ? 4.35 : (isFloor7BoneColossus ? 4.15 : (isFloor8FlowerGolem ? 4.25 : (isFloor9PirateCaptain ? 4.15 : (isFloor10SkeletonKing ? 4.25 : 3.2))))))));
    const stopGoal = stopDist - 0.15;
    const resumeDist = stopDist + 1.05;

    if (b.isChasing) {
      if (dist <= stopGoal) b.isChasing = false;
    } else if (dist > resumeDist) {
      b.isChasing = true;
    }

    if (b.isChasing && dist > stopGoal) {
      const spd = isFloor2Assassin ? (b.phase2 ? 4.4 : 3.5) : (isFloor3Mage ? (b.phase2 ? 3.3 : 2.7) : (b.phase2 ? 3.5 : 2.6));
      const step = Math.min(spd * dt, dist - stopGoal);
      b.x += (dx / dist) * step;
      b.z += (dz / dist) * step;
      clampArenaPos(b);
      b.mesh.position.set(b.x, 0, b.z);
      bossMoving = true;
      if (dist - step <= stopGoal + 0.02) b.isChasing = false;
    }
  } else {
    b.isChasing = false;
    if (typeof b.lockedAimAng === 'number' && !bossRushingNow) {
      b.rotY = b.lockedAimAng;
      b.mesh.rotation.y = b.rotY;
    }
  }

  b.actionTimer -= dt;
  if (b.actionTimer <= 0 && !bossAttackingNow) {
    const mech = b.data.mechanicType;
    const isFloor1Boar = b.data.floor === 1;
    b.actionTimer = isFloor2Assassin
      ? (b.phase2 ? 2.15 : 2.85)
      : isFloor3Mage
        ? (b.phase2 ? 2.05 : 2.55)
        : isFloor4Orc
          ? (b.phase2 ? 2.15 : 2.75)
          : isFloor5Troll
            ? (b.phase2 ? 2.10 : 2.70)
            : isFloor6Colossus
              ? (b.phase2 ? 2.08 : 2.68)
              : isFloor7BoneColossus
                ? ((b.boneFrenzyTimer || 0) > 0 ? 1.82 : (b.phase2 ? 2.05 : 2.62))
                : isFloor8FlowerGolem
                  ? (b.phase2 ? 2.35 : 2.85)
                  : isFloor9PirateCaptain
                    ? (b.phase2 ? 2.15 : 2.65)
                    : isFloor10SkeletonKing
                      ? (b.phase2 ? 2.10 : 2.60)
                      : (b.phase2 ? 2.65 : 3.4);

    if (isFloor10SkeletonKing) {
      // === FLOOR 10 BOSS: IMMORTAL SKELETON LORD ROTATION (Phase 2 includes random recurring Phantom Guillotine!) ===
      const readySpecials = [];
      if ((b.f10CrossCd || 0) <= 0) readySpecials.push('skill_reaper_cross');
      if ((b.f10CageCd || 0) <= 0 && state.f10BoneCages.length === 0) readySpecials.push('skill_bone_cage');
      if ((b.f10ClockCd || 0) <= 0 && state.f10ClockBlades.length === 0 && !b.f10GuillotineActive) readySpecials.push('skill_clock_blades');
      if (b.phase2 && (b.f10GuillotineCd || 0) <= 0 && !b.f10GuillotineActive && state.f10ClockBlades.length === 0) readySpecials.push('skill_guillotine');
      if (readySpecials.length > 0 && Math.random() < (b.phase2 ? 0.80 : 0.74)) {
        const pool = readySpecials.length > 1
          ? readySpecials.filter((sk) => sk !== b.f10LastSkill)
          : readySpecials;
        const picked = pool[Math.floor(Math.random() * pool.length)];
        if (picked === 'skill_reaper_cross') b.f10CrossCd = (b.phase2 ? 12.0 : 14.5) + Math.random() * 3.0;
        else if (picked === 'skill_bone_cage') b.f10CageCd = (b.phase2 ? 12.5 : 15.0) + Math.random() * 3.0;
        else if (picked === 'skill_clock_blades') b.f10ClockCd = (b.phase2 ? 14.5 : 17.5) + Math.random() * 3.5;
        else if (picked === 'skill_guillotine') b.f10GuillotineCd = 11.5 + Math.random() * 4.0;
        b.f10LastSkill = picked;
        triggerSkeletonKingMove(picked);
      } else {
        b.f10SkillCd = Math.max(0, (b.f10SkillCd || 0) - 1);
        if ((dist > 6.2 || b.f10SkillCd <= 0) && b.f10LastSkill !== 'skill_bone_spears' && Math.random() < 0.58) {
          b.f10LastSkill = 'skill_bone_spears';
          b.f10SkillCd = 1;
          triggerSkeletonKingMove('skill_bone_spears');
        } else {
          b.f10LastSkill = 'basic_cleave';
          triggerSkeletonKingMove('basic_cleave');
        }
      }
    } else if (isFloor9PirateCaptain) {
      // === FLOOR 9 BOSS: CURSED GHOST PIRATE CAPTAIN ROTATION (Phase 2 includes random recurring Phantom Anchor Judgment!) ===
      const readySpecials = [];
      if ((b.f9BroadsideCd || 0) <= 0) readySpecials.push('skill_broadside');
      if ((b.f9MaelstromCd || 0) <= 0 && state.f9Maelstroms.length === 0) readySpecials.push('skill_maelstrom');
      if (b.phase2 && (b.f9AnchorCd || 0) <= 0 && !b.f9AnchorActive && state.f9AnchorDrops.length === 0) {
        readySpecials.push('skill_anchor_judgment');
      }
      if (readySpecials.length > 0 && Math.random() < (b.phase2 ? 0.78 : 0.72)) {
        const pool = readySpecials.length > 1
          ? readySpecials.filter((sk) => sk !== b.f9LastSkill)
          : readySpecials;
        const picked = pool[Math.floor(Math.random() * pool.length)];
        if (picked === 'skill_broadside') b.f9BroadsideCd = (b.phase2 ? 11.5 : 14.5) + Math.random() * 3.0;
        else if (picked === 'skill_maelstrom') b.f9MaelstromCd = (b.phase2 ? 12.0 : 15.5) + Math.random() * 3.0;
        else if (picked === 'skill_anchor_judgment') b.f9AnchorCd = 11.0 + Math.random() * 4.5;
        b.f9LastSkill = picked;
        triggerPirateCaptainMove(picked);
      } else {
        b.f9SkillCd = Math.max(0, (b.f9SkillCd || 0) - 1);
        if ((dist > 6.0 || b.f9SkillCd <= 0) && b.f9LastSkill !== 'skill_cannon_volley' && Math.random() < 0.62) {
          b.f9LastSkill = 'skill_cannon_volley';
          b.f9SkillCd = 1;
          triggerPirateCaptainMove('skill_cannon_volley');
        } else {
          b.f9LastSkill = 'basic_cutlass';
          triggerPirateCaptainMove('basic_cutlass');
        }
      }
    } else if (isFloor8FlowerGolem) {
      // === FLOOR 8 BOSS: BLOOMING FLOWER TREE GOLEM (Distinct Gimmick-Driven Rotation!) ===
      const safeActive = state.f8SafeZones.length > 0;
      if (!safeActive && (b.f8SafeCooldown || 0) <= 0 && !b.f8FlowerActive) {
        b.f8SafeCooldown = b.phase2 ? 15.5 : 18.0;
        b.f8LastSkill = 'skill_safe_flowers';
        triggerFlowerGolemMove('skill_safe_flowers');
      } else if (b.phase2 && state.f8PollenZones.length === 0 && (b.f8PollenCooldown || 0) <= 0 && Math.random() < 0.45) {
        b.f8PollenCooldown = 26.0;
        b.f8LastSkill = 'skill_pollen_refresh';
        triggerFlowerGolemMove('skill_pollen_refresh');
      } else {
        b.f8SkillCd = Math.max(0, (b.f8SkillCd || 0) - 1);
        if (b.f8SkillCd <= 0 && Math.random() < 0.72) {
          let nextSkill;
          if (state.f8PetalOrbits.length === 0 && b.f8LastSkill !== 'skill_petal_orbit' && Math.random() < 0.48) {
            nextSkill = 'skill_petal_orbit';
          } else if (b.f8LastSkill !== 'skill_seed_donut') {
            nextSkill = 'skill_seed_donut';
          } else {
            nextSkill = state.f8PetalOrbits.length === 0 ? 'skill_petal_orbit' : 'basic_vine_whip';
          }
          b.f8LastSkill = nextSkill;
          b.f8SkillCd = 1;
          triggerFlowerGolemMove(nextSkill);
        } else {
          triggerFlowerGolemMove('basic_vine_whip');
        }
      }
    } else if (isFloor7BoneColossus) {
      // === FLOOR 7 BOSS: BONE-MUD ABYSSAL COLOSSUS (No Summons!) ===
      if (b.phase2 && (b.shield || 0) <= 0 && (b.f7ArmorCooldown || 0) <= 0 && b.hp < b.maxHp * 0.72 && Math.random() < 0.30) {
        b.f7ArmorCooldown = 20.0;
        triggerFloor7BoneArmorRoar(b.hp <= b.maxHp * 0.30);
      } else {
        b.boneSkillCd = Math.max(0, (b.boneSkillCd || 0) - 1);
        if (b.boneSkillCd <= 0 && Math.random() < 0.65) {
          let nextSkill;
          if (dist > 6.4 || (b.lastBoneSkill === 'skill_bone_spikes' && Math.random() < 0.60)) {
            nextSkill = Math.random() < 0.55 ? 'skill_bone_volley' : 'skill_bone_crush_line';
          } else if (b.lastBoneSkill === 'skill_bone_crush_line') {
            nextSkill = 'skill_bone_spikes';
          } else {
            const r = Math.random();
            nextSkill = r < 0.40 ? 'skill_bone_spikes' : (r < 0.72 ? 'skill_bone_volley' : 'skill_bone_crush_line');
          }
          b.lastBoneSkill = nextSkill;
          b.boneSkillCd = 1;
          triggerBoneColossusMove(nextSkill);
        } else {
          triggerBoneColossusMove('basic_cleave');
        }
      }
    } else if (isFloor6Colossus) {
      // === FLOOR 6 BOSS: ANCIENT ROOT COLOSSUS (No Summons — Root Snare + Shield/Heal!) ===
      if (b.phase2 && (b.shield || 0) <= 0 && (b.f6BlessCooldown || 0) <= 0 && b.hp < b.maxHp * 0.72 && Math.random() < 0.32) {
        b.f6BlessCooldown = 20.0;
        triggerFloor6SanctuaryBlessing(b.hp <= b.maxHp * 0.30);
      } else {
      b.colossusSkillCd = Math.max(0, (b.colossusSkillCd || 0) - 1);
      if (b.colossusSkillCd <= 0 && Math.random() < 0.65) {
        let nextSkill;
        if (dist > 6.4 || (b.lastColossusSkill === 'skill_root_eruption' && Math.random() < 0.60)) {
          nextSkill = Math.random() < 0.55 ? 'skill_thorn_volley' : 'skill_root_lance';
        } else if (b.lastColossusSkill === 'skill_root_lance') {
          nextSkill = 'skill_root_eruption';
        } else {
          const r = Math.random();
          nextSkill = r < 0.40 ? 'skill_root_eruption' : (r < 0.72 ? 'skill_thorn_volley' : 'skill_root_lance');
        }
        b.lastColossusSkill = nextSkill;
        b.colossusSkillCd = 1;
        triggerRootColossusMove(nextSkill);
      } else {
        triggerRootColossusMove('basic_swipe');
      }
      }
    } else if (isFloor5Troll) {
      // === FLOOR 5 BOSS: ASHEN TROLL ===
      b.trollSkillCd = Math.max(0, (b.trollSkillCd || 0) - 1);
      if (b.trollSkillCd <= 0 && Math.random() < 0.60) {
        let nextSkill;
        if (dist > 6.2 || (b.lastTrollSkill === 'skill_double_slam' && Math.random() < 0.62)) {
          nextSkill = Math.random() < 0.55 ? 'skill_boulder_barrage' : 'skill_roar_quake';
        } else if (b.lastTrollSkill === 'skill_roar_quake') {
          nextSkill = 'skill_double_slam';
        } else {
          const r = Math.random();
          nextSkill = r < 0.42 ? 'skill_double_slam' : (r < 0.72 ? 'skill_boulder_barrage' : 'skill_roar_quake');
        }
        b.lastTrollSkill = nextSkill;
        b.trollSkillCd = 1;
        triggerAshenTrollMove(nextSkill);
      } else {
        triggerAshenTrollMove('basic_swipe');
      }
    } else if (isFloor4Orc) {
      // === FLOOR 4 BOSS: IRON MACE ORC WARLORD ===
      b.orcSkillCd = Math.max(0, (b.orcSkillCd || 0) - 1);
      if (b.orcSkillCd <= 0 && Math.random() < 0.56) {
        let nextSkill;
        if (b.phase2 && Math.random() < 0.36 && b.lastOrcSkill !== 'skill_aftershock') {
          nextSkill = 'skill_aftershock';
        } else if (dist > 5.0 || (b.lastOrcSkill === 'skill_slam' && Math.random() < 0.72)) {
          nextSkill = 'skill_shockwave';
        } else {
          nextSkill = 'skill_slam';
        }
        b.lastOrcSkill = nextSkill;
        b.orcSkillCd = 1;
        triggerOrcWarlordMove(nextSkill);
      } else {
        triggerOrcWarlordMove('basic_cleave');
      }
    } else if (isFloor3Mage) {
      // === FLOOR 3 BOSS: GOBLIN ARCHMAGE ===
      // Periodically weaves 2 Ranged AoE Magic Skills + random Ranged Single Orb & Melee Staff Swipe!
      b.mageSkillCd = Math.max(0, (b.mageSkillCd || 0) - 1);
      const canCastSkill = b.mageSkillCd <= 0 && Math.random() < 0.48;
      if (canCastSkill) {
        // Alternate / random between the 2 Ranged AoE Magic Skills
        const nextSkill = b.lastMageSkill === 'skill_meteor'
          ? (Math.random() < 0.72 ? 'skill_beam' : 'skill_meteor')
          : (Math.random() < 0.5 ? 'skill_meteor' : 'skill_beam');
        b.lastMageSkill = nextSkill;
        b.mageSkillCd = 1; // Guarantee at least 1 basic attack (orb or staff swipe) in between skills!
        triggerGoblinMageMove(nextSkill);
      } else {
        // Basic attack: randomly pick between Ranged Magic Orb OR Close-Range Staff Swipe!
        if (dist <= 4.35) {
          triggerGoblinMageMove(Math.random() < 0.52 ? 'basic_staff' : 'basic_orb');
        } else {
          triggerGoblinMageMove(Math.random() < 0.74 ? 'basic_orb' : 'basic_staff');
        }
      }
    } else if (isFloor2Assassin) {
      // === FLOOR 2 BOSS: GOBLIN ASSASSIN (Skills 1, 2 + Phase 2 Skill 3 Stealth Ambush) ===
      if (b.phase2 && (b.forceNextStealth || Math.random() < 0.38)) {
        b.forceNextStealth = false;
        b.stealthLeapTimer = 0.36;
        b.swingTimer = 0.40;
        b.rotY = Math.atan2(dx, dz);
        b.mesh.rotation.y = b.rotY;
        if (bCtrl) bCtrl.triggerStealthLeap(0.36);
        combatVfx.spawnSkillWave({ x: b.x, z: b.z, color: 0xc084fc, maxRadius: 2.6, duration: 0.28 });
        setMechanicBanner('💨 고블린 암살자가 도약하며 그림자 속으로 몸을 숨깁니다!');
      } else if (dist > 4.6 || Math.random() < 0.50) {
        // Skill 1: Fast Lunging Stab Dash
        triggerGoblinAssassinSkill(1, false);
      } else {
        // Skill 2: Rapid 3-Hit Back-and-Forth Stab Flurry
        triggerGoblinAssassinSkill(2, false);
      }
    } else if (isFloor1Boar && b.phase2 && (b.forceNextCharge || Math.random() < 0.46)) {
      // Pattern A (Floor 1 Boss Phase 2 — HP <= 50%, 2 bars lost): Furious Rush Headbutt Charge!
      b.forceNextCharge = false;
      const chargeAng = Math.atan2(dx, dz);
      const chargeLen = 10.6;
      const chargeWidth = 3.2;
      const windupSec = 0.95;
      b.rotY = chargeAng;
      b.mesh.rotation.y = b.rotY;
      b.swingTimer = windupSec + 1.15;
      if (bCtrl) bCtrl.triggerWindup(windupSec);
      setMechanicBanner('🐗 돌진 경보! 자이언트 보어가 전방으로 맹렬히 돌진 박치기를 준비합니다!');
      if (isOnlineHost(save)) {
        broadcastOnlineTelegraph({
          type: 'line', x: b.x, z: b.z, radius: chargeLen, width: chargeWidth, angle: chargeAng,
          duration: windupSec, color: 0xf97316, dmgMult: 1.35,
          banner: '🐗 돌진 경보! 보스의 직선 돌진 경로를 벗어나세요!'
        });
      }
      createTelegraph({
        type: 'line', x: b.x, z: b.z, radius: chargeLen, width: chargeWidth, angle: chargeAng,
        duration: windupSec, color: 0xf97316,
        onResolve: () => {
          if (!state.boss || state.boss.hp <= 0 || state.boss.staggeredTimer > 0) {
            setMechanicBanner('');
            return;
          }
          const cb = state.boss;
          cb.rotY = chargeAng;
          cb.mesh.rotation.y = chargeAng;
          cb.chargeDirX = Math.sin(chargeAng);
          cb.chargeDirZ = Math.cos(chargeAng);
          cb.chargeType = 'boar_headbutt';
          cb.chargeSpeed = 14.2;
          cb.chargeHitR = 2.45;
          cb.chargeDmgMult = 1.35;
          cb.chargeTimer = 0.72;
          cb.chargeHitPlayer = false;
          cb.chargeHitAllies = new Set();
          if (cb.mesh?.userData?.animCtrl) cb.mesh.userData.animCtrl.triggerAttack(2);
          combatVfx.spawnSkillWave({ x: cb.x, z: cb.z, color: 0xf97316, maxRadius: 2.6, duration: 0.25 });
        }
      });
    } else if (isFloor1Boar && Math.random() < 0.34) {
      // Pattern B (Floor 1 Boss): Earth Stomp Slam (circular fill-gauge telegraph)
      const slamRadius = 4.6;
      const slamDur = 1.25;
      b.swingTimer = slamDur + 0.45;
      if (bCtrl) bCtrl.triggerWindup(slamDur);
      if (isOnlineHost(save)) {
        broadcastOnlineTelegraph({ type: 'circle', x: b.x, z: b.z, radius: slamRadius, duration: slamDur, color: 0xf97316, dmgMult: 1.15 });
      }
      createTelegraph({
        type: 'circle', x: b.x, z: b.z, radius: slamRadius, duration: slamDur, color: 0xf97316,
        onResolve: () => {
          if (!state.boss || state.boss.hp <= 0 || state.boss.staggeredTimer > 0) return;
          if (state.boss.mesh?.userData?.animCtrl) state.boss.mesh.userData.animCtrl.triggerAttack(1);
          state.shakeTimer = 0.24;
          combatVfx.spawnSkillWave({ x: b.x, z: b.z, color: 0xf59e0b, maxRadius: slamRadius, duration: 0.36 });
          if (Math.hypot(state.player.x - b.x, state.player.z - b.z) <= slamRadius) {
            damagePlayer(Math.round(b.data.atk * 1.15), b.element || 'none', b, { unblockable: true });
          }
          state.allies.forEach((a) => {
            if (!a.downed && Math.hypot(a.x - b.x, a.z - b.z) <= slamRadius) {
              const rawAlly = Math.round(b.data.atk * 0.8);
              const dmg = Math.max(10, rawAlly - a.shield);
              a.shield = Math.max(0, a.shield - rawAlly);
              a.hp = Math.max(0, a.hp - dmg);
              if (a.hp <= 0) a.downed = true;
            }
          });
        }
      });
    } else if (mech === 'stagger_check' && !b.castingSpecial && Math.random() < 0.38) {
      b.castingSpecial = true;
      if (bCtrl) bCtrl.triggerWindup(3.4);
      setMechanicBanner('⚠️ 보스 광폭화 시전 중! 무력화 스킬로 차단하세요!');
      if (isOnlineHost(save)) {
        broadcastOnlineTelegraph({ type: 'circle', x: b.x, z: b.z, radius: 8.5, duration: 3.4, color: 0xf59e0b, dmgMult: 1.6, banner: '⚠️ 보스 광폭화 시전 중! 무력화 스킬로 차단하세요!' });
      }
      createTelegraph({
        type: 'circle', x: b.x, z: b.z, radius: 8.5, duration: 3.4, color: 0xf59e0b,
        onResolve: () => {
          if (b.castingSpecial && b.staggeredTimer <= 0) {
            b.castingSpecial = false; setMechanicBanner('');
            if (state.boss?.mesh?.userData?.animCtrl) state.boss.mesh.userData.animCtrl.triggerAttack(1);
            combatVfx.spawnSkillWave({ x: b.x, z: b.z, color: 0xf59e0b, maxRadius: 8.5, duration: 0.42 });
            if (Math.hypot(state.player.x - b.x, state.player.z - b.z) <= 8.5) {
              damagePlayer(b.data.atk * 1.6, b.element || 'none', b, { unblockable: true });
            }
            state.allies.forEach((a) => { if (!a.downed && Math.hypot(a.x - b.x, a.z - b.z) <= 8.5) a.hp = Math.max(0, a.hp - b.data.atk * 1.1); });
          }
        }
      });
    } else if (mech === 'totems' && state.totems.length === 0 && Math.random() < 0.35) {
      b.swingTimer = 0.75;
      spawnPoisonTotems();
    } else if ((mech === 'share_stack' || (mech === 'emperor_phase2' && b.phase2)) && Math.random() < 0.5) {
      const shareDur = b.phase2 ? 2.25 : 2.6;
      b.swingTimer = 0.9;
      setMechanicBanner('🟠 쉐어(집결) 표식! 파티원들과 주황 원 안에 함께 뭉치세요!');
      if (isOnlineHost(save)) {
        broadcastOnlineTelegraph({ type: 'share', x: state.player.x, z: state.player.z, radius: 3.3, duration: shareDur, color: 0xf97316, dmgMult: 2.4, banner: '🟠 쉐어(집결) 표식! 파티원들과 주황 원 안에 함께 뭉치세요!' });
      }
      createTelegraph({
        type: 'share', x: state.player.x, z: state.player.z, radius: 3.3, duration: shareDur, color: 0xf97316,
        onResolve: () => {
          setMechanicBanner('');
          let insideCount = 1;
          state.allies.forEach((a) => { if (!a.downed) insideCount++; });
          const splitDmg = Math.round((b.data.atk * 2.4) / insideCount);
          damagePlayer(splitDmg, b.element || 'none', b, { unblockable: true });
          showToast(`🟠 쉐어 피해 분산 완료! (${insideCount}인 분담: ${splitDmg})`);
        }
      });
    } else {
      // Pattern C: Front Cone Attack (all bosses 1F~5F share fixed-border speed-synced fill gauge!)
      const coneAng = Math.atan2(dx, dz);
      const coneRadius = 5.5;
      const coneDur = b.phase2 ? 1.12 : 1.35;
      b.rotY = coneAng;
      b.mesh.rotation.y = b.rotY;
      b.lockedAimAng = coneAng;
      b.swingTimer = coneDur + 0.62;
      if (isOnlineHost(save)) {
        broadcastOnlineTelegraph({ type: 'cone', x: b.x, z: b.z, radius: coneRadius, angle: coneAng, duration: coneDur, color: 0xef4444, dmgMult: 1.0 });
      }
      if (bCtrl) bCtrl.triggerWindup(coneDur * 0.85);
      createTelegraph({
        type: 'cone', x: b.x, z: b.z, radius: coneRadius, angle: coneAng, duration: coneDur, color: 0xef4444,
        onResolve: () => {
          if (!state.boss || state.boss.hp <= 0 || state.boss.staggeredTimer > 0) return;
          state.boss.rotY = coneAng;
          state.boss.mesh.rotation.y = coneAng;
          state.boss.lockedAimAng = coneAng;
          state.boss.swingTimer = Math.max(state.boss.swingTimer || 0, 0.62);
          if (state.boss.mesh?.userData?.animCtrl) {
            state.boss.mesh.userData.animCtrl.triggerAttack(0);
          }
          if (isPointInCone(state.player.x, state.player.z, b.x, b.z, coneRadius, coneAng)) {
            damagePlayer(b.data.atk, b.element || 'none', b);
          }
          state.allies.forEach((a) => {
            if (!a.downed && isPointInCone(a.x, a.z, b.x, b.z, coneRadius, coneAng)) {
              const dmg = Math.max(10, Math.round(b.data.atk * 0.7) - a.shield);
              a.shield = Math.max(0, a.shield - Math.round(b.data.atk * 0.7));
              a.hp = Math.max(0, a.hp - dmg);
              if (a.hp <= 0) a.downed = true;
            }
          });
        }
      });
    }
  }
  if (bCtrl) {
    if (bossRushingNow) {
      bCtrl.setLocomotion('run', 2.35);
    } else {
      bCtrl.setLocomotion(bossMoving ? 'run' : 'idle', bossMoving ? 1.35 : 0.48);
    }
    bCtrl.update(dt);
  }
  if (isOnlineHost(save)) {
    broadcastOnlineWorld(buildHostWorldSnapshot(), false);
  }
}

function updateAllies(dt) {
  if (state.mode !== 'combat') return;
  if (state.combatType === 'boss' && !state.boss) return;

  state.allies.forEach((a) => {
    if (!state.combatEngaged) {
      const aCtrlHold = a.mesh?.userData?.animCtrl;
      if (aCtrlHold) { aCtrlHold.setLocomotion('idle', 1.0); aCtrlHold.update(dt); }
      return;
    }
    if ((a.shieldTimer || 0) > 0) {
      a.shieldTimer = Math.max(0, a.shieldTimer - dt);
      if (a.shieldTimer <= 0) a.shield = 0;
    }
    const aCtrl = a.mesh?.userData?.animCtrl;
    if (a.downed) {
      if (aCtrl) { aCtrl.downed = true; aCtrl.update(dt); }
      else a.mesh.rotation.z = Math.PI / 2;
      return;
    }
    if (aCtrl) aCtrl.downed = false;
    else a.mesh.rotation.z = 0;
    if (a.isSupport) {
      a.supportTimer -= dt;
      if (a.supportTimer <= 0) {
        a.supportTimer = 8.5;
        if (state.player.hp < state.player.maxHp * 0.65) { grantPartyHeal(0.22); }
        else { grantPartyShield(0.25); }
      }
    }
    if (state.player.downed) {
      if (aCtrl) { aCtrl.setLocomotion('idle', 1.0); aCtrl.update(dt); }
      return;
    }

    a.swingTimer = Math.max(0, (a.swingTimer || 0) - dt);
    a.skCd = Math.max(0, (a.skCd || 0) - dt);
    tickBotSkillEvents(a, dt);
    if (a.mesh?.userData?.weaponPivot && !aCtrl) {
      a.mesh.userData.weaponPivot.rotation.x = a.swingTimer > 0 ? Math.sin(a.swingTimer * 24) * 1.15 : 0;
    }

    if (state.combatType === 'dungeon') {
      if (state.mobs.length === 0) return;
      let targetMob = state.mobs[0], bestD = Infinity;
      state.mobs.forEach((m) => {
        const d = Math.hypot(m.x - a.x, m.z - a.z);
        if (d < bestD) { bestD = d; targetMob = m; }
      });
      const dx = targetMob.x - a.x, dz = targetMob.z - a.z, dist = Math.hypot(dx, dz);
      a.atkTimer -= dt;

      let aMoving = false;
      if (a.swingTimer > 0) {
        // Ally stops completely in place while swinging
        aMoving = false;
      } else if (a.atkTimer <= 0 && (a.skCd || 0) <= 0 && dist <= a.wep.range + 1.25) {
        aMoving = false;
        a.atkTimer = Math.max(1.25, a.wep.atkCd * 1.6);
        a.skCd = 5.4 + Math.random() * 2.4;
        castBotWeaponSkill(a, targetMob.x, targetMob.z, {
          isDuelOpp: false,
          onHit: (ratio, isCritFlag, extraRange) => {
            if (state.mode !== 'combat' || state.combatType !== 'dungeon' || a.downed) return;
            const hitR = a.wep.range + (extraRange || 1.2);
            const hitMobs = state.mobs.filter((m) => m && m.hp > 0 && Math.hypot(m.x - a.x, m.z - a.z) <= hitR + 1.2);
            const skDmg = Math.max(1, Math.round(a.atk * 1.75 * ratio));
            const skStag = Math.max(1, Math.round((a.weaponTypeId === 'sword_shield' ? 22 : 12) * ratio));
            hitMobs.forEach((m) => damageMob(m, skDmg, Boolean(isCritFlag), skStag, 'phys'));
          }
        });
      } else if (a.atkTimer <= 0 && dist <= a.wep.range + 0.45) {
        aMoving = false;
        a.mesh.rotation.y = Math.atan2(dx, dz);
        a.atkTimer = Math.max(1.1, a.wep.atkCd * 1.45);
        a.swingTimer = Math.max(0.34, Math.min(0.62, a.wep.atkCd * 0.65));
        if (aCtrl) { aCtrl.setLocomotion('idle', 1.0); aCtrl.triggerAttack(null, a.wep.atkCd); }
        damageMob(targetMob, a.atk, false, a.weaponTypeId === 'sword_shield' ? 14 : 6, a.wep.dmgType);
      } else {
        const stopGoal = Math.max(1.2, a.wep.range - 0.12);
        const resumeDist = a.wep.range + 0.72;
        if (a.isChasing) {
          if (dist <= stopGoal) a.isChasing = false;
        } else if (dist > resumeDist) {
          a.isChasing = true;
        }
        if (a.isChasing && dist > stopGoal) {
          aMoving = true;
          const step = Math.min(4.2 * dt, dist - stopGoal);
          a.x += (dx / dist) * step;
          a.z += (dz / dist) * step;
          if (dist - step <= stopGoal + 0.02) a.isChasing = false;
        }
        a.mesh.rotation.y = Math.atan2(dx, dz);
      }
      a.mesh.position.set(a.x, 0, a.z);
      if (aCtrl) {
        aCtrl.setLocomotion(aMoving ? 'run' : 'idle', aMoving ? 0.94 : 1.0);
        aCtrl.update(dt);
      }
      return;
    }

    if ((state.boss.stealthTimer || 0) > 0 || state.boss.isStealthed) {
      if (aCtrl) { aCtrl.setLocomotion('idle', 1.0); aCtrl.update(dt); }
      return;
    }
    const shareTg = state.telegraphs.find((tg) => tg.type === 'share');
    const f8Safe = state.f8SafeZones.length > 0 ? state.f8SafeZones[0] : null;
    let safeFlowerGoal = null;
    if (f8Safe && f8Safe.flowers.length > 0) {
      let bestSd = Infinity;
      f8Safe.flowers.forEach((fl) => {
        const d = Math.hypot(fl.x - a.x, fl.z - a.z);
        if (d < bestSd) { bestSd = d; safeFlowerGoal = fl; }
      });
    }
    const bossReflectActive = state.boss.data?.floor === 8 && (state.boss.f8ReflectTimer || 0) > 0;
    let goalX = state.boss.x, goalZ = state.boss.z, targetTotem = null;
    if (safeFlowerGoal) { goalX = safeFlowerGoal.x; goalZ = safeFlowerGoal.z; }
    else if (shareTg) { goalX = shareTg.x; goalZ = shareTg.z; }
    else if (state.totems.length > 0) {
      let bestTd = Infinity;
      state.totems.forEach((t) => {
        const d = Math.hypot(t.x - a.x, t.z - a.z);
        if (d < bestTd) { bestTd = d; targetTotem = t; }
      });
      if (targetTotem) { goalX = targetTotem.x; goalZ = targetTotem.z; }
    }

    const dx = goalX - a.x, dz = goalZ - a.z, dist = Math.hypot(dx, dz);
    const desiredRange = (safeFlowerGoal || shareTg) ? 0.75 : (bossReflectActive && !targetTotem ? 5.6 : a.wep.range);
    a.atkTimer -= dt;

    let aMoving = false;
    if (a.swingTimer > 0 && !shareTg && !safeFlowerGoal) {
      aMoving = false;
    } else if (a.atkTimer <= 0 && (a.skCd || 0) <= 0 && dist <= desiredRange + 1.35 && !shareTg && !safeFlowerGoal && !targetTotem && !bossReflectActive) {
      aMoving = false;
      a.atkTimer = Math.max(1.25, a.wep.atkCd * 1.6);
      a.skCd = 5.6 + Math.random() * 2.4;
      castBotWeaponSkill(a, state.boss.x, state.boss.z, {
        isDuelOpp: false,
        onHit: (ratio, isCritFlag) => {
          if (state.mode !== 'combat' || state.combatType !== 'boss' || !state.boss || state.boss.hp <= 0 || a.downed) return;
          if ((state.boss.stealthTimer || 0) > 0 || state.boss.isStealthed) return;
          const skDmg = Math.max(1, Math.round(a.atk * 1.75 * ratio));
          const skStag = Math.max(1, Math.round((a.weaponTypeId === 'sword_shield' ? 24 : 12) * ratio));
          applyBossDamage(skDmg, Boolean(isCritFlag), false, skStag, 'phys');
          if (state.mobs.length > 0) {
            state.mobs.filter((m) => m && m.hp > 0 && Math.hypot(m.x - a.x, m.z - a.z) <= a.wep.range + 2.5).forEach((m) => {
              damageMob(m, skDmg, Boolean(isCritFlag), skStag, 'phys');
            });
          }
        }
      });
    } else if (a.atkTimer <= 0 && dist <= desiredRange + 0.55 && !shareTg && !safeFlowerGoal && (!bossReflectActive || targetTotem)) {
      aMoving = false;
      a.mesh.rotation.y = Math.atan2(dx, dz);
      a.atkTimer = Math.max(1.1, a.wep.atkCd * 1.45);
      a.swingTimer = Math.max(0.34, Math.min(0.62, a.wep.atkCd * 0.65));
      if (aCtrl) { aCtrl.setLocomotion('idle', 1.0); aCtrl.triggerAttack(null, a.wep.atkCd); }
      if (targetTotem) {
        targetTotem.hp -= a.atk;
        if (targetTotem.hp <= 0) {
          const tIdx = state.totems.indexOf(targetTotem);
          if (tIdx !== -1) onTotemDestroyedAt(tIdx);
        }
      } else {
        applyBossDamage(a.atk, false, false, a.weaponTypeId === 'sword_shield' ? 16 : 7, a.wep.dmgType);
      }
    } else {
      const stopGoal = Math.max(0.7, desiredRange - 0.12);
      const resumeDist = desiredRange + (shareTg ? 0.35 : 0.8);
      if (a.isChasing) {
        if (dist <= stopGoal) a.isChasing = false;
      } else if (dist > resumeDist) {
        a.isChasing = true;
      }
      if (a.isChasing && dist > stopGoal) {
        aMoving = true;
        const step = Math.min(4.2 * dt, dist - stopGoal);
        a.x += (dx / dist) * step;
        a.z += (dz / dist) * step;
        if (dist - step <= stopGoal + 0.02) a.isChasing = false;
      }
      a.mesh.rotation.y = Math.atan2(dx, dz);
    }
    a.mesh.position.set(a.x, 0, a.z);
    if (aCtrl) {
      aCtrl.setLocomotion(aMoving ? 'run' : 'idle', aMoving ? 0.94 : 1.0);
      aCtrl.update(dt);
    }
  });
}

// --- Input Controls & Potion Quickslots ---
const joy = { active: false, dx: 0, dz: 0, touchId: null };
const joyZone = document.getElementById('joystick-zone');
const joyStick = document.getElementById('joystick-stick');
const keys = {};

window.addEventListener('keydown', (e) => {
  if (document.activeElement && ['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement.tagName)) return;
  if (e.code === 'Escape') {
    const pfa = document.getElementById('sao-party-floor-alert');
    if (pfa) { pfa.remove(); return; }
    const qd = document.getElementById('quick-drawer');
    if (qd && qd.classList.contains('open')) {
      qd.classList.remove('open');
      if (typeof setQuickToggleArrowState === 'function') setQuickToggleArrowState(false);
      return;
    }
    if (isAnyModalOpen()) {
      closeAllModals();
      return;
    }
  }
  if (state.mode !== 'combat' && state.mode !== 'town') return;
  if (state.mode === 'town' && isAnyModalOpen()) return;
  keys[e.code] = true;
  if (state.mode === 'town') {
    if ((e.code === 'KeyE' || e.code === 'KeyF' || e.code === 'Space') && activeTownStation) {
      e.preventDefault();
      interactWithTownStation(activeTownStation);
    } else if (!e.repeat && !e.ctrlKey && !e.altKey && !e.metaKey) {
      if (e.code === 'KeyM' || e.code === 'Tab') {
        e.preventDefault();
        const qBtn = document.getElementById('btn-quick-toggle');
        if (qBtn) qBtn.click();
      } else if (e.code === 'KeyT') { e.preventDefault(); openTownMenuAction('tower'); }
      else if (e.code === 'KeyI') { e.preventDefault(); openTownMenuAction('inventory'); }
      else if (e.code === 'KeyK') { e.preventDefault(); openTownMenuAction('skills'); }
      else if (e.code === 'KeyB') { e.preventDefault(); openTownMenuAction('forge'); }
      else if (e.code === 'KeyG') { e.preventDefault(); openTownMenuAction('guild'); }
      else if (e.code === 'KeyP') { e.preventDefault(); openTownMenuAction('partyboard'); }
      else if (e.code === 'KeyJ') { e.preventDefault(); openTownMenuAction('quest'); }
      else if (e.code === 'KeyV') { e.preventDefault(); openTownMenuAction('shop'); }
      else if (e.code === 'KeyU') { e.preventDefault(); openTownMenuAction('arena'); }
    }
  } else if (state.mode === 'combat') {
    if (e.code === 'Space') { e.preventDefault(); triggerAttack(); }
    if (e.code === 'ShiftLeft' || e.code === 'ShiftRight') { e.preventDefault(); triggerDodge(); }
    if (e.code === 'KeyQ') triggerSkill1();
    if (e.code === 'KeyE') triggerSkill2();
    if (e.code === 'KeyF' && !e.repeat) { e.preventDefault(); startGuardHold(); }
    if (e.code === 'Digit1') triggerQuickSlot(0);
  }
});
window.addEventListener('keyup', (e) => {
  keys[e.code] = false;
  if (e.code === 'KeyF') releaseGuardHold();
});
window.addEventListener('blur', () => {
  if (guardHoldActive) releaseGuardHold();
});

function handleJoyMove(clientX, clientY) {
  const rect = joyZone.getBoundingClientRect();
  let ox = clientX - (rect.left + rect.width / 2), oy = clientY - (rect.top + rect.height / 2);
  const maxR = Math.max(26, Math.min(38, Math.round(rect.width * 0.34))), dist = Math.hypot(ox, oy);
  if (dist > maxR) { ox = (ox / dist) * maxR; oy = (oy / dist) * maxR; }
  joyStick.style.transform = `translate(${ox}px, ${oy}px)`;
  joy.dx = ox / maxR; joy.dz = oy / maxR;
}

joyZone.addEventListener('touchstart', (e) => {
  e.preventDefault();
  e.stopPropagation();
  const t = e.changedTouches[0];
  if (!t) return;
  joy.active = true;
  joy.touchId = t.identifier;
  handleJoyMove(t.clientX, t.clientY);
}, { passive: false });

joyZone.addEventListener('touchmove', (e) => {
  e.preventDefault();
  e.stopPropagation();
  if (!joy.active) return;
  const t = Array.from(e.touches).find((tt) => tt.identifier === joy.touchId);
  if (t) handleJoyMove(t.clientX, t.clientY);
}, { passive: false });

function endJoyTouch(e) {
  if (joy.touchId === null) return;
  const ended = Array.from(e.changedTouches).some((tt) => tt.identifier === joy.touchId);
  if (ended) {
    joy.active = false;
    joy.touchId = null;
    joy.dx = 0;
    joy.dz = 0;
    joyStick.style.transform = 'translate(0px, 0px)';
  }
}
joyZone.addEventListener('touchend', endJoyTouch);
joyZone.addEventListener('touchcancel', endJoyTouch);

joyZone.addEventListener('mousedown', (e) => { e.preventDefault(); e.stopPropagation(); joy.active = true; handleJoyMove(e.clientX, e.clientY); });
window.addEventListener('mousemove', (e) => {
  if (joy.active) handleJoyMove(e.clientX, e.clientY);
  if (townCam.dragging && state.mode === 'town' && !isAnyModalOpen()) {
    const dx = e.clientX - townCam.lastX;
    const dy = e.clientY - townCam.lastY;
    townCam.lastX = e.clientX;
    townCam.lastY = e.clientY;
    townCam.yaw -= dx * 0.0065;
    townCam.pitch = Math.max(0.05, Math.min(0.86, townCam.pitch + dy * 0.005));
  }
});
window.addEventListener('mouseup', () => {
  if (joy.active) {
    joy.active = false; joy.dx = 0; joy.dz = 0;
    joyStick.style.transform = 'translate(0px, 0px)';
  }
  townCam.dragging = false;
});

// 360° Free Orbit Camera Rotation & Pinch/Wheel Zoom in Town
const gameCanvas = renderer.domElement;

let _pcCanvasAtkHeld = false;
let _pcCanvasGuardHeld = false;

gameCanvas.addEventListener('contextmenu', (e) => {
  if (state.mode === 'combat' || state.mode === 'town') e.preventDefault();
});

gameCanvas.addEventListener('mousedown', (e) => {
  if (isAnyModalOpen() || joy.active) return;
  if (state.mode === 'town') {
    townCam.dragging = true;
    townCam.lastX = e.clientX;
    townCam.lastY = e.clientY;
  } else if (state.mode === 'combat') {
    if (e.button === 0) {
      _pcCanvasAtkHeld = true;
      attackHoldActive = true;
      document.getElementById('btn-attack')?.classList.add('holding');
      triggerAttack();
    } else if (e.button === 2) {
      e.preventDefault();
      _pcCanvasGuardHeld = true;
      startGuardHold();
    }
  }
});

window.addEventListener('mouseup', (e) => {
  if (_pcCanvasAtkHeld && e.button === 0) {
    _pcCanvasAtkHeld = false;
    attackHoldActive = false;
    document.getElementById('btn-attack')?.classList.remove('holding');
  }
  if (_pcCanvasGuardHeld && e.button === 2) {
    _pcCanvasGuardHeld = false;
    releaseGuardHold();
  }
});

window.addEventListener('touchstart', () => {
  if (!_userUsedTouchRecently) {
    _userUsedTouchRecently = true;
    syncViewportLayoutMode();
  }
}, { passive: true, once: false });

gameCanvas.addEventListener('wheel', (e) => {
  if (state.mode !== 'town' || isAnyModalOpen()) return;
  e.preventDefault();
  townCam.distance = Math.max(8.5, Math.min(28.0, townCam.distance + e.deltaY * 0.01));
}, { passive: false });

gameCanvas.addEventListener('touchstart', (e) => {
  if (state.mode !== 'town' || isAnyModalOpen()) return;
  const freeTouches = Array.from(e.touches).filter((t) => t.identifier !== joy.touchId);
  if (freeTouches.length >= 2) {
    townCam.touchId = null;
    townCam.pinchDist = Math.hypot(
      freeTouches[0].clientX - freeTouches[1].clientX,
      freeTouches[0].clientY - freeTouches[1].clientY
    );
    return;
  }
  const t = Array.from(e.changedTouches).find((tt) => tt.identifier !== joy.touchId);
  if (t && townCam.touchId === null) {
    townCam.touchId = t.identifier;
    townCam.lastX = t.clientX;
    townCam.lastY = t.clientY;
  }
}, { passive: true });

gameCanvas.addEventListener('touchmove', (e) => {
  if (state.mode !== 'town' || isAnyModalOpen()) return;
  const freeTouches = Array.from(e.touches).filter((t) => t.identifier !== joy.touchId);
  if (freeTouches.length >= 2) {
    e.preventDefault();
    const d = Math.hypot(
      freeTouches[0].clientX - freeTouches[1].clientX,
      freeTouches[0].clientY - freeTouches[1].clientY
    );
    if (townCam.pinchDist > 0) {
      townCam.distance = Math.max(8.5, Math.min(28.0, townCam.distance - (d - townCam.pinchDist) * 0.035));
    }
    townCam.pinchDist = d;
    return;
  }
  if (townCam.touchId !== null) {
    const t = Array.from(e.touches).find((tt) => tt.identifier === townCam.touchId);
    if (t) {
      e.preventDefault();
      const dx = t.clientX - townCam.lastX;
      const dy = t.clientY - townCam.lastY;
      townCam.lastX = t.clientX;
      townCam.lastY = t.clientY;
      townCam.yaw -= dx * 0.0072;
      townCam.pitch = Math.max(0.05, Math.min(0.86, townCam.pitch + dy * 0.0052));
    }
  }
}, { passive: false });

function endCamTouch(e) {
  if (townCam.touchId !== null) {
    const ended = Array.from(e.changedTouches).some((tt) => tt.identifier === townCam.touchId);
    if (ended) townCam.touchId = null;
  }
  const freeTouches = Array.from(e.touches).filter((t) => t.identifier !== joy.touchId);
  if (freeTouches.length < 2) townCam.pinchDist = 0;
}
gameCanvas.addEventListener('touchend', endCamTouch);
gameCanvas.addEventListener('touchcancel', endCamTouch);

const townInteractBtnEl = document.getElementById('btn-town-interact');
if (townInteractBtnEl) {
  townInteractBtnEl.addEventListener('click', () => {
    if (activeTownStation && state.mode === 'town' && !isAnyModalOpen()) {
      interactWithTownStation(activeTownStation);
    }
  });
}

function cancelPlayerGuard(cdAfter = 0) {
  guardHoldActive = false;
  const wasGuarding = (state.player.guardTimer || 0) > 0 || (state.player.parryWindowTimer || 0) > 0;
  state.player.guardTimer = 0;
  state.player.guardElapsed = 0;
  state.player.parryWindowTimer = 0;
  if (cdAfter > 0 && wasGuarding) {
    state.player.guardCd = Math.max(state.player.guardCd || 0, cdAfter);
  }
  const pCtrl = state.player.mesh?.userData?.animCtrl;
  if (pCtrl && typeof pCtrl.cancelGuard === 'function') pCtrl.cancelGuard();
  document.getElementById('btn-guard')?.classList.remove('guarding');
}

function startGuardHold() {
  if (state.mode !== 'combat' || state.player.downed || state.player.dashTimer > 0 || (state.player.paralyzeTimer || 0) > 0) return;
  if (state.combatType === 'duel' && state.duel?.phase !== 'fight') return;
  if ((state.player.skillLockTimer || 0) > 0) return;
  if ((state.player.guardCd || 0) > 0) return;
  if ((state.player.guardTimer || 0) > 0) {
    guardHoldActive = true;
    return;
  }
  guardHoldActive = true;
  state.player.swingTimer = 0;
  state.player.guardTimer = 2.0;
  state.player.guardElapsed = 0;
  state.player.parryWindowTimer = 0.30;
  const pCtrl = state.player.mesh?.userData?.animCtrl;
  if (pCtrl && typeof pCtrl.triggerGuard === 'function') pCtrl.triggerGuard(2.0);
  document.getElementById('btn-guard')?.classList.add('guarding');
  if (state.combatType !== 'duel') broadcastOnlineAction('guard', 0);
}

function releaseGuardHold() {
  guardHoldActive = false;
  if ((state.player.guardTimer || 0) <= 0) return;
  const el = state.player.guardElapsed || 0;
  if (el >= 0.20) {
    cancelPlayerGuard(1.0);
  } else {
    state.player.guardTimer = Math.min(state.player.guardTimer, Math.max(0.02, 0.20 - el));
  }
}

function bindGuardHoldBtn(el) {
  if (!el) return;
  let lastTouchTs = 0;
  let holdTouchId = null;

  el.addEventListener('touchstart', (e) => {
    e.preventDefault();
    e.stopPropagation();
    lastTouchTs = Date.now();
    const t = e.changedTouches[0];
    if (t) holdTouchId = t.identifier;
    startGuardHold();
  }, { passive: false });

  const endTouch = (e) => {
    if (holdTouchId === null) return;
    const ended = Array.from(e.changedTouches).some((tt) => tt.identifier === holdTouchId);
    if (ended) {
      holdTouchId = null;
      releaseGuardHold();
    }
  };
  el.addEventListener('touchend', endTouch);
  el.addEventListener('touchcancel', endTouch);

  el.addEventListener('mousedown', (e) => {
    if (Date.now() - lastTouchTs < 450) return;
    e.preventDefault();
    e.stopPropagation();
    startGuardHold();
  });
  window.addEventListener('mouseup', () => {
    if (guardHoldActive && holdTouchId === null) {
      releaseGuardHold();
    }
  });
}

function layoutGuardButton() {
  const gBtn = document.getElementById('btn-guard');
  const sk2 = document.getElementById('btn-skill2');
  const dg = document.getElementById('btn-dodge');
  if (!gBtn || !sk2) return;
  const r2 = sk2.getBoundingClientRect();
  if (r2.width < 20) return;
  const vp = getViewportModeInfo();
  const minG = vp.isMobileLandscape ? 42 : 44;
  const maxG = vp.isMobileLandscape ? 48 : (vp.isPc ? 58 : 54);
  const gSize = Math.max(minG, Math.min(maxG, Math.round(r2.width * 0.86)));
  gBtn.style.width = `${gSize}px`;
  gBtn.style.height = `${gSize}px`;

  let targetLeft = r2.left + (r2.width - gSize) * 0.45;
  let targetTop = r2.top - gSize - 10;
  const minTopBound = vp.isMobileLandscape ? 50 : 68;

  // In Mobile Landscape (short screen height), tuck Guard neatly to the LEFT of Skill 2 (above Quickslot) for clean thumb reach!
  if (vp.isMobileLandscape || targetTop < minTopBound) {
    targetLeft = r2.left - gSize - 10;
    targetTop = r2.top + (r2.height - gSize) * 0.5;
  } else {
    if (dg) {
      const rd = dg.getBoundingClientRect();
      if (rd.width > 0 && targetLeft + gSize > rd.left - 8 && targetTop + gSize > rd.top - 4 && targetTop < rd.bottom + 4) {
        targetLeft = rd.left - gSize - 10;
      }
    }
    const qs0 = document.getElementById('qslot-0');
    if (qs0) {
      const rq = qs0.getBoundingClientRect();
      if (rq.width > 0 && targetLeft + gSize > rq.left - 8 && targetTop < rq.bottom + 4 && targetTop + gSize > rq.top - 4) {
        targetLeft = Math.min(targetLeft, rq.left - gSize - 10);
      }
    }
  }

  // Account for offsetParent if #btn-guard is not positioned directly relative to viewport
  let offX = 0, offY = 0;
  const op = gBtn.offsetParent;
  if (op && op !== document.body && op !== document.documentElement) {
    const ro = op.getBoundingClientRect();
    offX = ro.left;
    offY = ro.top;
  }

  const clampedLeft = Math.max(12, Math.min(window.innerWidth - gSize - 12, Math.round(targetLeft))) - Math.round(offX);
  const clampedTop = Math.max(minTopBound, Math.min(window.innerHeight - gSize - 10, Math.round(targetTop))) - Math.round(offY);
  gBtn.style.left = `${clampedLeft}px`;
  gBtn.style.top = `${clampedTop}px`;
  gBtn.style.right = 'auto';
  gBtn.style.bottom = 'auto';
}

function ensureGuardButtonUI() {
  let gBtn = document.getElementById('btn-guard');
  if (gBtn) return gBtn;
  const combatCtrl = document.getElementById('combat-controls');
  if (!combatCtrl) return null;
  gBtn = document.createElement('button');
  gBtn.type = 'button';
  gBtn.id = 'btn-guard';
  gBtn.className = 'act-btn guard has-skill-art';
  gBtn.innerHTML = `<span id="guard-icon"></span><small id="guard-label">가드</small><div id="cd-guard" class="cd-overlay"></div>`;
  combatCtrl.appendChild(gBtn);
  setActionBtnImg('guard-icon', './assets/skills/guard.png', '🛡️', false);
  if (!gBtn.querySelector('kbd.sao-pc-keycap')) {
    gBtn.querySelectorAll('span.sao-pc-keycap').forEach((x) => x.remove());
    const cap = document.createElement('kbd');
    cap.className = 'sao-pc-keycap';
    cap.textContent = 'F';
    gBtn.appendChild(cap);
  }
  bindGuardHoldBtn(gBtn);
  return gBtn;
}
window.addEventListener('resize', () => {
  if (state.mode === 'combat') requestAnimationFrame(layoutGuardButton);
});

function triggerAttack() {
  if (state.mode !== 'combat' || state.player.downed || state.player.dashTimer > 0 || (state.player.parryStunTimer || 0) > 0 || (state.player.paralyzeTimer || 0) > 0) return;
  if ((state.player.skillLockTimer || 0) > 0) return;
  if ((state.player.guardTimer || 0) > 0) return;
  if (state.combatType === 'duel' && state.duel?.phase !== 'fight') return;
  if (state.player.atkCd > 0) return;
  state.player.atkCd = getPlayerStats().effectiveAtkCd;
  performAttack(null);
}

function getCurrentMoveInputVec() {
  let mx = joy.dx, mz = joy.dz;
  if (keys['KeyW'] || keys['ArrowUp']) mz -= 1;
  if (keys['KeyS'] || keys['ArrowDown']) mz += 1;
  if (keys['KeyA'] || keys['ArrowLeft']) mx -= 1;
  if (keys['KeyD'] || keys['ArrowRight']) mx += 1;
  return { mx, mz, len: Math.hypot(mx, mz) };
}

function triggerDodge() {
  if (state.mode !== 'combat' || state.player.dodgeCd > 0 || state.player.downed || state.player.dashTimer > 0 || (state.player.paralyzeTimer || 0) > 0) return;
  if (state.combatType === 'duel' && state.duel?.phase !== 'fight') return;
  const stats = getPlayerStats();
  const { mx, mz, len } = getCurrentMoveInputVec();
  let dirX = Math.sin(state.player.rotY);
  let dirZ = Math.cos(state.player.rotY);
  if (len > 0.08) {
    dirX = mx / len;
    dirZ = mz / len;
    state.player.rotY = Math.atan2(dirX, dirZ);
  }
  state.player.dodgeCd = Math.max(0.6, stats.wepType.dodgeCd * (1 - stats.cdr));
  state.player.invulnTimer = 0.38;
  state.player.dashDuration = 0.24;
  state.player.dashTimer = 0.24;
  state.player.dashDist = 2.35;
  state.player.dashDirX = dirX;
  state.player.dashDirZ = dirZ;
  state.player.dashSparkDone = false;
  if ((state.player.rootTimer || 0) > 0 || (state.player.mudSlowTimer || 0) > 0) {
    const wasRoot = (state.player.rootTimer || 0) > 0;
    clearPlayerRootSnare();
    combatVfx.spawnHitSparks({ x: state.player.x, y: 0.7, z: state.player.z, color: wasRoot ? 0x86efac : 0xe7e5e4, count: 12 });
    spawnFloatingText(wasRoot ? '💨 속박 탈출!' : '💨 둔화 탈출!', state.player.x, state.player.z, wasRoot ? '#86efac' : '#e7e5e4');
  }
  state.player.faceLockTimer = 0;
  cancelPlayerGuard(0.6);
  state.player.swingTimer = 0;
  state.player.skillLockTimer = 0;
  state.pendingSkillEvents = [];
  if (state.player.mesh?.userData?.animCtrl) state.player.mesh.userData.animCtrl.triggerDodge(0.32);
  combatVfx.spawnSkillWave({ x: state.player.x, z: state.player.z, color: 0x34d399, maxRadius: 1.1, duration: 0.22 });
  if (state.combatType === 'duel') recordMyDuelAction('dodge', 0);
  else broadcastOnlineAction('dodge', 0);
}

function triggerSkill1() {
  if (state.player.sk1Cd > 0 || state.player.downed || state.player.dashTimer > 0 || (state.player.parryStunTimer || 0) > 0 || (state.player.paralyzeTimer || 0) > 0) return;
  if ((state.player.skillLockTimer || 0) > 0) return;
  if (state.combatType === 'duel' && state.duel?.phase !== 'fight') return;
  cancelPlayerGuard(0.6);
  const s = getPlayerStats();
  if (!s.sk1) return;
  if (MP_SYSTEM_ENABLED) {
    const mpCost = getSkillMpCost(s.sk1);
    if (state.player.mp < mpCost) {
      showToast(`💧 마나(MP)가 부족합니다! (필요 MP: ${mpCost})`);
      return;
    }
    state.player.mp -= mpCost;
  }
  state.player.sk1Cd = Math.max(0.8, s.sk1.cd * (1 - s.cdr));
  performAttack(s.sk1);
}

function triggerSkill2() {
  if (state.player.sk2Cd > 0 || state.player.downed || state.player.dashTimer > 0 || (state.player.parryStunTimer || 0) > 0 || (state.player.paralyzeTimer || 0) > 0) return;
  if ((state.player.skillLockTimer || 0) > 0) return;
  if (state.combatType === 'duel' && state.duel?.phase !== 'fight') return;
  cancelPlayerGuard(0.6);
  const s = getPlayerStats();
  if (!s.sk2) return;
  if (MP_SYSTEM_ENABLED) {
    const mpCost = getSkillMpCost(s.sk2);
    if (state.player.mp < mpCost) {
      showToast(`💧 마나(MP)가 부족합니다! (필요 MP: ${mpCost})`);
      return;
    }
    state.player.mp -= mpCost;
  }
  state.player.sk2Cd = Math.max(0.8, s.sk2.cd * (1 - s.cdr));
  performAttack(s.sk2);
}

function triggerQuickSlot(idx) {
  if (idx !== 0) return;
  if (!save || state.mode !== 'combat' || state.player.downed) return;
  if (state.combatType === 'duel') {
    showToast('🚫 결투장에서는 포션을 사용할 수 없습니다!');
    return;
  }
  if (state.player.potionCd > 0) return;
  const itemId = save.quickSlots?.[0];
  if (!itemId || isRemovedConsumableId(itemId)) {
    return showToast('비어있는 퀵슬롯입니다. 인벤토리 [소모품] 탭에서 포션을 장착하세요!');
  }
  useConsumableItem(save, state.player, itemId, {
    onStatChange: () => { syncPlayerMaxHp(); updateHud(); },
    spawnText: spawnFloatingText,
    showToast,
    persistSave
  });
}

// Multi-touch safe combat action binding (allows joystick steering + attack/skill/dodge simultaneously on mobile!)
function bindCombatActionBtn(el, onPress, { holdAttack = false } = {}) {
  if (!el) return;
  let lastTouchTs = 0;
  let holdTouchId = null;

  el.addEventListener('touchstart', (e) => {
    e.preventDefault();
    e.stopPropagation();
    lastTouchTs = Date.now();
    const t = e.changedTouches[0];
    if (holdAttack && t) {
      holdTouchId = t.identifier;
      attackHoldActive = true;
      el.classList.add('holding');
    }
    onPress();
  }, { passive: false });

  if (holdAttack) {
    const endHold = (e) => {
      if (holdTouchId === null) return;
      const ended = Array.from(e.changedTouches).some((tt) => tt.identifier === holdTouchId);
      if (ended) {
        holdTouchId = null;
        attackHoldActive = false;
        el.classList.remove('holding');
      }
    };
    el.addEventListener('touchend', endHold);
    el.addEventListener('touchcancel', endHold);

    el.addEventListener('mousedown', (e) => {
      if (Date.now() - lastTouchTs < 450) return;
      e.preventDefault();
      attackHoldActive = true;
      el.classList.add('holding');
      onPress();
    });
    window.addEventListener('mouseup', () => {
      if (attackHoldActive) {
        attackHoldActive = false;
        el.classList.remove('holding');
      }
    });
  } else {
    el.addEventListener('click', () => {
      if (Date.now() - lastTouchTs < 450) return;
      onPress();
    });
  }
}

bindCombatActionBtn(document.getElementById('btn-attack'), triggerAttack, { holdAttack: true });
bindCombatActionBtn(document.getElementById('btn-dodge'), triggerDodge);
bindCombatActionBtn(document.getElementById('btn-skill1'), triggerSkill1);
bindCombatActionBtn(document.getElementById('btn-skill2'), triggerSkill2);
document.querySelectorAll('.qslot-btn').forEach((btn) => {
  bindCombatActionBtn(btn, () => triggerQuickSlot(Number(btn.dataset.qidx)));
});

// v21.21: Revive feature removed

document.querySelectorAll('.ping-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    const text = btn.dataset.ping;
    showToast(`📣 [${save.name}] ${text}`);
    channel.postMessage({ room: state.roomCode, sender: save.name, type: 'ping', text });
  });
});

function clampArenaPos(ent) {
  const r = Math.hypot(ent.x, ent.z);
  if (r > 16.2) { ent.x = (ent.x / r) * 16.2; ent.z = (ent.z / r) * 16.2; }
}

// --- HUD & Floating Text ---
const _floatProjVec = new THREE.Vector3();
let activeFloatTextCount = 0;
function spawnFloatingText(text, wx, wz, color) {
  if (activeFloatTextCount >= 14) return;
  const layer = document.getElementById('floating-layer');
  if (!layer) return;
  _floatProjVec.set(wx, 1.8, wz).project(camera);
  if (_floatProjVec.z < -1 || _floatProjVec.z > 1) return;
  activeFloatTextCount++;
  const el = document.createElement('div');
  el.className = 'dmg-float';
  el.textContent = text;
  el.style.left = `${((_floatProjVec.x * 0.5 + 0.5) * window.innerWidth) | 0}px`;
  el.style.top = `${((-_floatProjVec.y * 0.5 + 0.5) * window.innerHeight) | 0}px`;
  el.style.color = color;
  layer.appendChild(el);
  setTimeout(() => {
    el.remove();
    activeFloatTextCount = Math.max(0, activeFloatTextCount - 1);
  }, 750);
}

let toastTimeout;
function positionToastSafely(el) {
  if (!el) return;
  let safeTop = 76;
  const topBar = document.querySelector('.top-bar');
  if (topBar && !topBar.closest('.hidden')) {
    const r = topBar.getBoundingClientRect();
    if (r.height > 0) safeTop = Math.max(safeTop, r.bottom + 8);
  }
  const bossHud = document.getElementById('boss-hud');
  if (bossHud && !bossHud.classList.contains('hidden')) {
    const r = bossHud.getBoundingClientRect();
    if (r.height > 0) safeTop = Math.max(safeTop, r.bottom + 8);
  }
  const duelHud = document.getElementById('duel-hud');
  if (duelHud && !duelHud.classList.contains('hidden')) {
    const r = duelHud.getBoundingClientRect();
    if (r.height > 0) safeTop = Math.max(safeTop, r.bottom + 8);
  }
  el.style.top = `${Math.min(Math.round(safeTop), Math.round(window.innerHeight * 0.42))}px`;
}

function showToast(msg) {
  const el = document.getElementById('toast-banner');
  if (!el) return;
  // v21.23: Suppress all combat toast popups so gameplay sightline stays 100% clean
  if (state.mode === 'combat') {
    el.classList.add('hidden');
    clearTimeout(toastTimeout);
    return;
  }
  el.textContent = msg;
  el.classList.remove('hidden');
  positionToastSafely(el);
  clearTimeout(toastTimeout);
  toastTimeout = setTimeout(() => el.classList.add('hidden'), 2200);
}

function updateHud() {
  if (!save) return;
  const stats = getPlayerStats();
  document.getElementById('hud-class-badge').textContent = `LV: ${save.level || 1}`;
  document.getElementById('hud-player-name').textContent = save.name;
  const dmgBadge = document.getElementById('hud-dmg-badge');
  dmgBadge.textContent = stats.wepType.dmgType === 'mag' ? '마공' : '물공';
  dmgBadge.className = `dmg-type-badge ${stats.wepType.dmgType}`;

  const elemBadge = document.getElementById('hud-elem-badge');
  if (elemBadge) {
    elemBadge.classList.add('hidden');
  }

  const cpEl = document.getElementById('hud-cp');
  if (cpEl) cpEl.textContent = (stats.combatPower || 0).toLocaleString();
  document.getElementById('hud-patk').textContent = stats.patk;
  document.getElementById('hud-matk').textContent = stats.matk;
  document.getElementById('hud-aspd').textContent = `+${(stats.atkSpeedPct * 100).toFixed(1)}%`;
  document.getElementById('hud-cdr').textContent = `${Math.round(stats.cdr * 100)}%`;
  document.getElementById('hud-col').textContent = save.col.toLocaleString();
  document.getElementById('hud-stone').textContent = save.stone;
  const rubyEl = document.getElementById('hud-ruby');
  if (rubyEl) rubyEl.textContent = (save.ruby || 0).toLocaleString();

  const cloudBadge = document.getElementById('hud-cloud-status');
  if (cloudBadge) {
    const cs = getCloudStatus();
    if (cs.status === 'online') {
      cloudBadge.textContent = '☁️ 동기화됨';
      cloudBadge.className = 'cloud-status-pill online';
    } else if (cs.status === 'offline') {
      cloudBadge.textContent = '☁️ 오프라인';
      cloudBadge.className = 'cloud-status-pill offline';
    } else {
      cloudBadge.textContent = '☁️ 연결중';
      cloudBadge.className = 'cloud-status-pill connecting';
    }
  }

  const hpPct = Math.max(0, (state.player.hp / state.player.maxHp) * 100);
  const shPct = Math.min(100, (state.player.shield / state.player.maxHp) * 100);
  const hpFill = document.getElementById('hud-hp-fill');
  hpFill.style.width = `${hpPct}%`;
  hpFill.classList.toggle('mid', hpPct < 50 && hpPct >= 25);
  hpFill.classList.toggle('low', hpPct < 25);
  const lowHpVig = document.getElementById('low-hp-vignette');
  if (lowHpVig) {
    if (state.mode === 'combat' && hpPct < 50) {
      const danger = Math.max(0, Math.min(1, (50 - hpPct) / 50));
      // Smooth ramp from subtle edge tint at 49% to vivid red frame near 0% (center stays 100% clear)
      const vigAlpha = Number((0.12 + Math.pow(danger, 1.12) * 0.88).toFixed(3));
      lowHpVig.style.opacity = String(vigAlpha);
      lowHpVig.style.setProperty('--low-hp-danger', danger.toFixed(3));
      lowHpVig.classList.toggle('critical', hpPct < 25);
    } else {
      lowHpVig.style.opacity = '0';
      lowHpVig.classList.remove('critical');
    }
  }
  document.getElementById('hud-shield-fill').style.width = `${shPct}%`;
  const shRounded = Math.round(state.player.shield || 0);
  const shSecTxt = shRounded > 0 && (state.player.shieldTimer || 0) > 0
    ? ` (${Math.ceil(state.player.shieldTimer)}s)`
    : '';
  document.getElementById('hud-hp-text').textContent = shRounded > 0
    ? `${Math.round(state.player.hp)}+${shRounded}${shSecTxt} / ${Math.round(state.player.maxHp)}`
    : `${Math.round(state.player.hp)} / ${Math.round(state.player.maxHp)}`;

  if (MP_SYSTEM_ENABLED) {
    const mpPct = Math.max(0, (state.player.mp / Math.max(1, state.player.maxMp)) * 100);
    const mpFill = document.getElementById('hud-mp-fill');
    if (mpFill) {
      mpFill.style.width = `${mpPct}%`;
      mpFill.classList.toggle('low', mpPct < 25);
    }
    const mpTextEl = document.getElementById('hud-mp-text');
    if (mpTextEl) mpTextEl.textContent = `MP ${Math.floor(state.player.mp)} / ${state.player.maxMp}`;
  }

  const buffsRow = document.getElementById('active-buffs-row');
  const buffEntries = Object.entries(state.player.activeBuffs || {}).filter(([, b]) => b && b.remaining > 0);
  const boosterPills = [];
  const eqPet = getEquippedPetBonuses(save);
  if (eqPet.pet) boosterPills.push(`<span class="buff-pill pet-pill">${eqPet.pet.icon} ${eqPet.pet.name}${eqPet.dupLv > 0 ? `+${eqPet.dupLv}` : ''}</span>`);
  if ((save.boosters?.expBattles || 0) > 0) boosterPills.push(`<span class="buff-pill booster">✨ EXP+30% (${save.boosters.expBattles}판)</span>`);
  if ((save.boosters?.luckBattles || 0) > 0) boosterPills.push(`<span class="buff-pill booster">🍀 행운x1.5 (${save.boosters.luckBattles}판)</span>`);
  const nextBuffsHtml =
    boosterPills.join('') +
    buffEntries
      .map(([k, b]) => `<span class="buff-pill">${b.icon} ${STAT_KR_LABELS[k]}+${b.amount} (${Math.ceil(b.remaining)}s)</span>`)
      .join('');
  if (buffsRow._lastHtml !== nextBuffsHtml) {
    buffsRow._lastHtml = nextBuffsHtml;
    buffsRow.innerHTML = nextBuffsHtml;
  }

  const renderSaoPartyRow = (displayName, hpVal, maxHpVal, isDowned = false, shieldVal = 0) => {
    const maxH = Math.max(1, maxHpVal || 1);
    const pct = isDowned ? 0 : Math.max(0, Math.min(100, ((hpVal || 0) / maxH) * 100));
    const shPct = isDowned ? 0 : Math.max(0, Math.min(100, ((shieldVal || 0) / maxH) * 100));
    const hasShield = shPct > 0.5;
    const hpStateCls = isDowned ? 'dead' : (pct < 25 ? 'low' : (pct < 50 ? 'mid' : ''));
    return `<div class="sao-party-row${isDowned ? ' downed' : ''}${hasShield ? ' shielded' : ''}">`
      + `<div class="sao-p-notch" aria-hidden="true"><svg viewBox="0 0 8 20" preserveAspectRatio="none"><path d="M0.5,0.5 L7.5,0.5 L7.5,19.5 L0.5,19.5 L0.5,14.8 L3.2,14.8 C5.2,14.8 5.9,13 5.9,10 C5.9,7 5.2,5.2 3.2,5.2 L0.5,5.2 Z" fill="rgba(164, 170, 178, 0.40)" stroke="rgba(235, 240, 245, 0.42)" stroke-width="0.9"/></svg></div>`
      + `<div class="sao-p-plate">`
      + `<span class="sao-p-name">${displayName}</span>`
      + `<div class="sao-p-hp-shell"><div class="sao-p-hp-inner">`
      + `<div class="sao-p-hp-fill ${hpStateCls}" style="width:${pct.toFixed(1)}%"></div>`
      + (hasShield ? `<div class="sao-p-shield-fill" style="width:${shPct.toFixed(1)}%"></div>` : '')
      + `</div></div>`
      + `</div></div>`;
  };
  const onlineRows = Object.values(state.remotePeers).map((p) =>
    renderSaoPartyRow(p.name || '파티원', p.hp || 0, p.maxHp || 1, Boolean(p.downed), p.shield || 0)
  );
  const aiRows = state.allies.map((a) =>
    renderSaoPartyRow(a.name.split('_')[0], a.hp, a.maxHp, Boolean(a.downed), a.shield || 0)
  );
  let syncBadge = '';
  if (isOnlineMultiParty(save)) {
    const ns = getNetSyncStatus();
    syncBadge = ns.mode === 'p2p'
      ? '<span class="sync-mode-pill p2p">⚡ P2P 직결</span>'
      : '<span class="sync-mode-pill cloud">☁️ 고속 동기화</span>';
  }
  const partyMiniEl = document.getElementById('party-mini-list');
  const nextPartyMiniHtml = [syncBadge, ...onlineRows, ...aiRows].filter(Boolean).join('');
  if (partyMiniEl && partyMiniEl._lastHtml !== nextPartyMiniHtml) {
    partyMiniEl._lastHtml = nextPartyMiniHtml;
    partyMiniEl.innerHTML = nextPartyMiniHtml;
  }

  if (state.mode === 'combat') {
    syncCombatActionButtonIcons(stats);
    if (MP_SYSTEM_ENABLED) {
      const sk1Cost = stats.sk1 ? getSkillMpCost(stats.sk1) : 9999;
      const sk2Cost = stats.sk2 ? getSkillMpCost(stats.sk2) : 9999;
      document.getElementById('btn-skill1').classList.toggle('no-mp', !stats.sk1 || state.player.mp < sk1Cost);
      document.getElementById('btn-skill2').classList.toggle('no-mp', !stats.sk2 || state.player.mp < sk2Cost);
    } else {
      document.getElementById('btn-skill1')?.classList.remove('no-mp');
      document.getElementById('btn-skill2')?.classList.remove('no-mp');
    }

    if (save.quickSlots && (save.quickSlots[1] || save.quickSlots[2] || isRemovedConsumableId(save.quickSlots[0]))) {
      save.quickSlots = compactTwoQuickSlots(save.quickSlots, save);
    }
    for (let i = 0; i < 1; i++) {
      const btn = document.getElementById(`qslot-${i}`);
      if (!btn) continue;
      if (save.quickSlots && isRemovedConsumableId(save.quickSlots[i])) {
        save.quickSlots[i] = null;
      }
      const itemId = save.quickSlots?.[i];
      const def = itemId ? CONSUMABLE_ITEMS[itemId] : null;
      const qty = def ? getConsumableCount(save, itemId) : 0;
      const rarCls = def ? `rarity-${def.rarityId}` : '';
      btn.className = `qslot-btn ${rarCls} ${!def || qty <= 0 ? 'empty' : ''}`;
      const iconEl = document.getElementById(`qslot-icon-${i}`);
      if (iconEl) {
        const potImg = def ? getHpPotionIconPath(itemId) : null;
        if (potImg) {
          if (iconEl.dataset.potSrc !== potImg) {
            iconEl.dataset.potSrc = potImg;
            iconEl.innerHTML = `<img class="qslot-potion-img" src="${potImg}" alt="" />`;
          }
        } else {
          if (iconEl.dataset.potSrc) delete iconEl.dataset.potSrc;
          iconEl.textContent = def ? def.icon : '➕';
        }
      }
      document.getElementById(`qslot-lbl-${i}`).textContent = def ? def.shortName : '비움';
      document.getElementById(`qslot-qty-${i}`).textContent = def ? qty : '';
      const cdEl = document.getElementById(`qslot-cd-${i}`);
      if (state.player.potionCd > 0.05 && def && qty > 0) {
        cdEl.textContent = state.player.potionCd.toFixed(1);
        cdEl.classList.add('active');
      } else {
        cdEl.classList.remove('active');
      }
    }
  }

  const updateEnemyElemHud = (_targetElemId) => {
    const bElemEl = document.getElementById('boss-hud-elem');
    const bAffEl = document.getElementById('boss-hud-affinity');
    if (bElemEl) bElemEl.classList.add('hidden');
    if (bAffEl) bAffEl.classList.add('hidden');
  };

  const bossHudEl = document.getElementById('boss-hud');
  const bossUnderEl = document.getElementById('boss-hp-under');
  const bossFillEl = document.getElementById('boss-hp-fill');
  const bossBarsBadge = document.getElementById('boss-hp-bars-badge');
  const bossPipsEl = document.getElementById('boss-sao-pips');

  if (state.mode === 'combat' && state.combatType === 'dungeon' && state.currentDungeon) {
    const dg = state.currentDungeon;
    const midBoss = state.mobs.find((m) => m.isMidBoss);
    if (bossUnderEl) bossUnderEl.style.width = '0%';
    if (bossBarsBadge) bossBarsBadge.classList.add('hidden');
    if (bossPipsEl) bossPipsEl.classList.add('hidden');

    const bossIconEl = document.getElementById('boss-hud-icon');
    const floorDefForIcon = FLOORS.find((f) => f.floor === dg.floor) || FLOORS[0];
    if (midBoss) {
      if (bossHudEl) {
        bossHudEl.classList.remove('dungeon-wave-mode');
        bossHudEl.classList.remove('has-wave-portrait');
      }
      const mbKey = getEffectiveMobPortraitKey(dg.floor, true);
      setPortraitImg(bossIconEl, mbKey, floorDefForIcon.portrait);
      const pct = Math.max(0, (midBoss.hp / midBoss.maxHp) * 100);
      document.getElementById('boss-hud-floor').textContent = `${dg.floor}F MID`;
      document.getElementById('boss-hud-name').textContent = midBoss.name;
      updateEnemyElemHud('none');
      if (bossFillEl) {
        bossFillEl.style.background = 'linear-gradient(90deg, #a21caf, #ec4899 55%, #f472b6)';
        bossFillEl.style.width = `${pct}%`;
      }
      const hpTxtMid = document.getElementById('boss-hp-text');
      if (hpTxtMid) { hpTxtMid.textContent = ''; hpTxtMid.classList.add('hidden'); }
      document.getElementById('boss-stagger-fill').style.width = `${midBoss.stagger}%`;
      document.getElementById('boss-stagger-text').textContent = `STAGGER ${Math.round(midBoss.stagger)}%`;
    } else {
      const mobKey = getEffectiveMobPortraitKey(dg.floor, false);
      const hasMob3d = setPortraitImg(bossIconEl, mobKey, floorDefForIcon.portrait);
      if (bossHudEl) {
        bossHudEl.classList.add('dungeon-wave-mode');
        bossHudEl.classList.toggle('has-wave-portrait', hasMob3d);
      }
      const totHp = state.mobs.reduce((s, m) => s + m.hp, 0);
      const maxHp = Math.max(1, state.mobs.reduce((s, m) => s + m.maxHp, 0));
      document.getElementById('boss-hud-floor').textContent = `${dg.id} W${state.dungeonWave}/${dg.waves.length}`;
      document.getElementById('boss-hud-name').textContent = dg.name;
      updateEnemyElemHud(getSafeDungeonMobElement(dg.floor, false));
      if (bossFillEl) {
        bossFillEl.style.background = 'linear-gradient(90deg, #e11d48, #fb7185)';
        bossFillEl.style.width = `${(totHp / maxHp) * 100}%`;
      }
      const hpTxtWave = document.getElementById('boss-hp-text');
      if (hpTxtWave) { hpTxtWave.textContent = `남은 적 ${state.mobs.length}마리`; hpTxtWave.classList.remove('hidden'); }
      document.getElementById('boss-stagger-fill').style.width = `${(state.dungeonWave / dg.waves.length) * 100}%`;
      document.getElementById('boss-stagger-text').textContent = `WAVE ${state.dungeonWave} / ${dg.waves.length}`;
    }
  } else if (state.boss) {
    // SAO 4-Layered Boss HP Bar (Floor Bosses ONLY!)
    if (bossHudEl) {
      bossHudEl.classList.remove('dungeon-wave-mode');
      bossHudEl.classList.remove('has-wave-portrait');
    }
    setPortraitImg(
      document.getElementById('boss-hud-icon'),
      getEffectiveBossPortraitKey(state.boss.data.floor),
      state.boss.data.portrait
    );
    // v21.20: Single Total Boss HP Bar (100% -> 0% once = Boss defeated, no ×4 badge or pips)
    const bMax = Math.max(1, state.boss.maxHp);
    const bHp = Math.max(0, state.boss.hp);
    const bPct = Math.max(0, Math.min(100, (bHp / bMax) * 100));

    updateEnemyElemHud('none');
    if (bossUnderEl) {
      bossUnderEl.style.width = '0%';
    }
    const bossHasShield = (state.boss.shield || 0) > 0;
    const isF7Shield = bossHasShield && state.boss.data?.floor === 7;
    const isF8Reflect = state.boss.data?.floor === 8 && (state.boss.f8ReflectTimer || 0) > 0;
    const isF8Flowers = state.boss.data?.floor === 8 && state.boss.f8FlowerActive && (state.boss.f8FlowerTimer || 0) > 0;
    const isF9Kegs = state.boss.data?.floor === 9 && state.boss.f9KegActive && (state.boss.f9KegTimer || 0) > 0;
    const isF10Crystals = state.boss.data?.floor === 10 && state.boss.f10CrystalActive;
    if (bossFillEl) {
      bossFillEl.style.background = isF8Reflect
        ? 'linear-gradient(90deg, #6b21a8, #c026d3 55%, #fb7185)'
        : (bossHasShield
          ? (isF7Shield
            ? 'linear-gradient(90deg, #78716c, #d6d3d1 55%, #fde68a)'
            : 'linear-gradient(90deg, #059669, #22c55e 55%, #86efac)')
          : (bPct <= 25
            ? 'linear-gradient(90deg, #991b1b, #e11d48 52%, #fb7185)'
            : 'linear-gradient(90deg, #9d174d, #db2777 48%, #f43f5e 85%, #fb7185)'));
      bossFillEl.style.width = `${bPct}%`;
    }
    document.getElementById('boss-hud-floor').textContent = `${state.boss.data.floor}F BOSS`;
    const remF8Fl = isF8Flowers ? state.totems.filter((t) => t && t.isF8Flower && t.hp > 0).length : 0;
    const remF9Kg = isF9Kegs ? state.totems.filter((t) => t && t.isF9Keg && t.hp > 0).length : 0;
    const remF10Cr = isF10Crystals ? state.totems.filter((t) => t && t.isF10Phylactery && t.hp > 0).length : 0;
    document.getElementById('boss-hud-name').textContent = isF8Reflect
      ? `${state.boss.data.name} 🌹반사 ${state.boss.f8ReflectTimer.toFixed(1)}s`
      : (isF8Flowers
        ? `${state.boss.data.name} 🌺꽃 ${remF8Fl}개 (${state.boss.f8FlowerTimer.toFixed(1)}s)`
        : (isF9Kegs
          ? `${state.boss.data.name} 💣화약통 ${remF9Kg}개 (${state.boss.f9KegTimer.toFixed(1)}s)`
          : (isF10Crystals && remF10Cr > 0
            ? (state.boss.f10CrystalHasTimer
              ? `${state.boss.data.name} 🔮영혼석 ${remF10Cr}개 (${state.boss.f10CrystalTimer.toFixed(1)}s)`
              : `${state.boss.data.name} 🔮영혼석 ${remF10Cr}개 (피해 -55%)`)
            : (bossHasShield
              ? `${state.boss.data.name} 🛡️${state.boss.shield.toLocaleString()}`
              : state.boss.data.name))));
    if (bossBarsBadge) {
      bossBarsBadge.classList.add('hidden');
    }
    if (bossPipsEl) {
      bossPipsEl.classList.add('hidden');
    }
    const hpTxtBoss = document.getElementById('boss-hp-text');
    if (hpTxtBoss) { hpTxtBoss.textContent = ''; hpTxtBoss.classList.add('hidden'); }
    document.getElementById('boss-stagger-fill').style.width = `${state.boss.stagger}%`;
    document.getElementById('boss-stagger-text').textContent = `STAGGER ${Math.round(state.boss.stagger)}%`;
  }

  updateQuestHudWidgets(save, state.mode === 'town');
  updateShopHudWidget(save, state.mode === 'town');
  updateGuildHudWidget(save, state.mode === 'town');

  if (typeof updatePcKeyHintBar === 'function') updatePcKeyHintBar();
  // Mirror Quest / Guild / Shop alerts to the collapsible < / > Quick Drawer
  const hasQuestAlert = !document.getElementById('quest-dock-badge')?.classList.contains('hidden');
  const hasGuildAlert = !document.getElementById('guild-alert-badge')?.classList.contains('hidden');
  const hasShopAlert = !document.getElementById('shop-fresh-badge')?.classList.contains('hidden');
  const hasPartyAlert = hasPartyBoardAlert(save);
  document.getElementById('qd-badge-quest')?.classList.toggle('hidden', !hasQuestAlert);
  document.getElementById('qd-badge-guild')?.classList.toggle('hidden', !hasGuildAlert);
  document.getElementById('qd-badge-shop')?.classList.toggle('hidden', !hasShopAlert);
  document.getElementById('qd-badge-party')?.classList.toggle('hidden', !hasPartyAlert);
  document.getElementById('quick-drawer-alert')?.classList.toggle('hidden', !(hasQuestAlert || hasGuildAlert || hasShopAlert || hasPartyAlert));

  updateCdOverlay('cd-dodge', state.player.dodgeCd);
  updateCdOverlay('cd-guard', (state.player.guardTimer || 0) > 0 ? 0 : (state.player.guardCd || 0));
  updateCdOverlay('cd-skill1', state.player.sk1Cd);
  updateCdOverlay('cd-skill2', state.player.sk2Cd);
  const isSkLocked = (state.player.skillLockTimer || 0) > 0.02;
  document.getElementById('btn-skill1')?.classList.toggle('skill-locked', isSkLocked);
  document.getElementById('btn-skill2')?.classList.toggle('skill-locked', isSkLocked);
  const guardBtnHud = document.getElementById('btn-guard');
  if (guardBtnHud) {
    const showGuard = state.mode === 'combat';
    guardBtnHud.classList.toggle('hidden', !showGuard);
    guardBtnHud.style.display = showGuard ? '' : 'none';
    guardBtnHud.classList.toggle('guarding', showGuard && (state.player.guardTimer || 0) > 0);
    guardBtnHud.classList.toggle('skill-locked', isSkLocked);
  }
}

function updateCdOverlay(id, val) {
  const el = document.getElementById(id);
  if (!el) return;
  if (val > 0.05) { el.textContent = val.toFixed(1); el.classList.add('active'); }
  else el.classList.remove('active');
}

// --- Modal Navigation ---
function closeAllModals() {
  document.querySelectorAll('.modal').forEach((m) => m.classList.add('hidden'));
  try { window.dispatchEvent(new Event('sao-forge-reset-dismantle')); } catch {}
}
document.querySelectorAll('.close-modal').forEach((btn) => btn.addEventListener('click', closeAllModals));
document.getElementById('result-loot-list')?.addEventListener('click', (e) => {
  const slot = e.target?.closest?.('.result-loot-slot');
  if (slot && slot.dataset.loottip) showToast(slot.dataset.loottip);
});

document.getElementById('btn-return-town').addEventListener('click', () => { closeAllModals(); enterTown(); });

document.querySelectorAll('.sao-dock-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    const target = btn.dataset.modal;
    if (target === 'modal-inventory') { openInventoryModal('bag'); requestAnimationFrame(refreshWeaponIcons); return; }
    if (target === 'modal-skills') { openSkillsModal(); return; }
    if (target === 'modal-forge') { window.dispatchEvent(new Event('sao-forge-reset-dismantle')); openForgeModal(null); requestAnimationFrame(refreshWeaponIcons); return; }
    if (target === 'modal-quest') { openQuestModal(); return; }
    if (target === 'modal-tower') renderTowerModal();
    if (target === 'modal-patch') renderPatchModal();
    document.getElementById(target).classList.remove('hidden');
  });
});

document.getElementById('town-quest-bar').addEventListener('click', () => openQuestModal());
function safeOpenShopModal(tab) {
  try {
    if (save) {
      ensureShopSave(save);
      ensureWeaponSystemSave(save);
    }
    openShopModal(tab);
    requestAnimationFrame(refreshWeaponIcons);
  } catch (err) {
    console.error('openShopModal err:', err);
    showToast('⚠️ 상점을 여는 중 오류가 발생해 자동 복구를 시도했습니다.');
    if (save) {
      save.merchantDeals = [];
      try { syncDailyShop(save, generateLootItem, true); openShopModal(tab); } catch (e2) { console.error(e2); }
    }
  }
}
document.getElementById('btn-open-shop').addEventListener('click', () => safeOpenShopModal());

// Failsafe: Ensure Pet 10-Pull Overlay always starts scrolled to top & supports ESC close
const shopRootEl = document.getElementById('shop-root');
if (shopRootEl && typeof MutationObserver !== 'undefined') {
  const petOverlayObs = new MutationObserver(() => {
    const grid = shopRootEl.querySelector('.pet-res-grid');
    if (grid) grid.scrollTop = 0;
  });
  petOverlayObs.observe(shopRootEl, { childList: true });
}
window.addEventListener('keydown', (e) => {
  if (e.code === 'Escape') {
    const closePet = document.getElementById('pet-res-close-x') || document.getElementById('pet-rate-close');
    if (closePet) closePet.click();
  }
});
document.getElementById('btn-open-guild').addEventListener('click', () => { openGuildModal(); window.dispatchEvent(new Event('sao-guild-open')); });

const quickDrawerEl = document.getElementById('quick-drawer');
const quickToggleBtn = document.getElementById('btn-quick-toggle');
const quickToggleArrow = document.getElementById('quick-toggle-arrow');
function setQuickToggleArrowState(isOpen) {
  const arrowEl = document.getElementById('quick-toggle-arrow');
  if (!arrowEl) return;
  const dir = isOpen ? 'open' : 'closed';
  if (arrowEl.dataset.saoArrowDir === dir && arrowEl.querySelector('svg')) return;
  arrowEl.dataset.saoArrowDir = dir;
  arrowEl.innerHTML = isOpen
    ? '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" aria-hidden="true" style="display:block;pointer-events:none;"><path d="M9 5.5L15.5 12L9 18.5" stroke="currentColor" stroke-width="2.9" stroke-linecap="round" stroke-linejoin="round"/></svg>'
    : '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" aria-hidden="true" style="display:block;pointer-events:none;"><path d="M15 5.5L8.5 12L15 18.5" stroke="currentColor" stroke-width="2.9" stroke-linecap="round" stroke-linejoin="round"/></svg>';
}

// === v21.48 SAO AINCRAD QUICK MENU UI & BESPOKE VECTOR MEDALLION ICONS ===
const SAO_QUICK_MENU_SPEC = {
  tower: {
    label: '층 공략',
    eng: 'AINCRAD',
    theme: 'cyan',
    svg: `<svg viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="sao_tw_g" x1="24" y1="6" x2="24" y2="42" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#f0f9ff"/><stop offset="55%" stop-color="#38bdf8"/><stop offset="100%" stop-color="#0284c7"/>
        </linearGradient>
        <linearGradient id="sao_tw_b" x1="10" y1="10" x2="38" y2="38" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#fef08a"/><stop offset="100%" stop-color="#f59e0b"/>
        </linearGradient>
      </defs>
      <path d="M12 36L35 13M36 36L13 13" stroke="url(#sao_tw_b)" stroke-width="2.2" stroke-linecap="round" opacity="0.88"/>
      <path d="M24 7L35 20L31 24L33 27L24 41L15 27L17 24L13 20L24 7Z" fill="url(#sao_tw_g)" stroke="#e0f2fe" stroke-width="1.3" stroke-linejoin="round"/>
      <path d="M15 20.5H33M17.5 26.5H30.5M20 32.5H28" stroke="#082f49" stroke-width="1.4" stroke-linecap="round" opacity="0.72"/>
      <path d="M24 7V40" stroke="#ffffff" stroke-width="1.1" opacity="0.7"/>
      <circle cx="24" cy="7.5" r="2.2" fill="#fef08a"/>
    </svg>`
  },
  partyboard: {
    label: '파티모집',
    eng: 'PARTY',
    theme: 'sky',
    svg: `<svg viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="sao_pt_g" x1="24" y1="9" x2="24" y2="39" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#ffffff"/><stop offset="55%" stop-color="#7dd3fc"/><stop offset="100%" stop-color="#0284c7"/>
        </linearGradient>
      </defs>
      <ellipse cx="24" cy="36" rx="15" ry="4" stroke="#38bdf8" stroke-width="1.4" stroke-dasharray="3 2.5" opacity="0.85"/>
      <circle cx="13.5" cy="19.5" r="4" fill="#93c5fd" stroke="#e0f2fe" stroke-width="1.1"/>
      <path d="M7.5 32.5C7.5 28 10 25.5 13.5 25.5C15.5 25.5 17.2 26.3 18.2 27.6" stroke="#bae6fd" stroke-width="2" stroke-linecap="round"/>
      <circle cx="34.5" cy="19.5" r="4" fill="#93c5fd" stroke="#e0f2fe" stroke-width="1.1"/>
      <path d="M40.5 32.5C40.5 28 38 25.5 34.5 25.5C32.5 25.5 30.8 26.3 29.8 27.6" stroke="#bae6fd" stroke-width="2" stroke-linecap="round"/>
      <circle cx="24" cy="16.5" r="5.2" fill="url(#sao_pt_g)" stroke="#ffffff" stroke-width="1.3"/>
      <path d="M14.8 34.5C14.8 28.4 18.6 24.4 24 24.4C29.4 24.4 33.2 28.4 33.2 34.5Z" fill="url(#sao_pt_g)" stroke="#ffffff" stroke-width="1.3" stroke-linejoin="round"/>
      <path d="M24 27L26.2 29.6L24 32.2L21.8 29.6Z" fill="#fde047"/>
    </svg>`
  },
  arena: {
    label: '결투장',
    eng: 'DUEL',
    theme: 'crimson',
    svg: `<svg viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="sao_ar_bg" x1="24" y1="8" x2="24" y2="40" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#fb7185" stop-opacity="0.45"/><stop offset="100%" stop-color="#9f1239" stop-opacity="0.72"/>
        </linearGradient>
        <linearGradient id="sao_ar_sw" x1="10" y1="10" x2="38" y2="38" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#ffffff"/><stop offset="55%" stop-color="#fda4af"/><stop offset="100%" stop-color="#e11d48"/>
        </linearGradient>
      </defs>
      <path d="M24 7L39 24L24 41L9 24Z" fill="url(#sao_ar_bg)" stroke="#fb7185" stroke-width="1.4"/>
      <path d="M12 36L34 11L37 11L37 14L15 36Z" fill="url(#sao_ar_sw)" stroke="#fff1f2" stroke-width="0.9"/>
      <path d="M36 36L14 11L11 11L11 14L33 36Z" fill="url(#sao_ar_sw)" stroke="#fff1f2" stroke-width="0.9"/>
      <path d="M10.5 31.5L16.5 37.5M37.5 31.5L31.5 37.5" stroke="#fde047" stroke-width="2.4" stroke-linecap="round"/>
      <path d="M24 19L25.5 22.5L29 24L25.5 25.5L24 29L22.5 25.5L19 24L22.5 22.5Z" fill="#ffffff"/>
    </svg>`
  },
  inventory: {
    label: '인벤토리',
    eng: 'ITEMS',
    theme: 'silver',
    svg: `<svg viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="sao_in_g" x1="24" y1="12" x2="24" y2="40" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#f8fafc"/><stop offset="55%" stop-color="#cbd5e1"/><stop offset="100%" stop-color="#64748b"/>
        </linearGradient>
        <linearGradient id="sao_in_f" x1="24" y1="14" x2="24" y2="28" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#e2e8f0"/><stop offset="100%" stop-color="#94a3b8"/>
        </linearGradient>
      </defs>
      <path d="M18 14V11.5C18 9.6 19.6 8 21.5 8H26.5C28.4 8 30 9.6 30 11.5V14" stroke="#fde047" stroke-width="2.2" stroke-linecap="round"/>
      <rect x="11" y="14" width="26" height="25" rx="5" fill="url(#sao_in_g)" stroke="#ffffff" stroke-width="1.3"/>
      <path d="M11 20C11 16.5 13.5 14 17 14H31C34.5 14 37 16.5 37 20V23.5L24 27L11 23.5V20Z" fill="url(#sao_in_f)" stroke="#f8fafc" stroke-width="1.1"/>
      <rect x="20.5" y="22.5" width="7" height="7" rx="1.6" fill="#fbbf24" stroke="#fef9c3" stroke-width="1.2"/>
      <circle cx="24" cy="26" r="1.4" fill="#78350f"/>
      <path d="M15 33.5H33" stroke="#38bdf8" stroke-width="1.5" stroke-linecap="round" opacity="0.8"/>
    </svg>`
  },
  skills: {
    label: '스킬',
    eng: 'SKILLS',
    theme: 'amber',
    svg: `<svg viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="sao_sk_a" x1="8" y1="36" x2="40" y2="10" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#f59e0b"/><stop offset="55%" stop-color="#fde047"/><stop offset="100%" stop-color="#ffffff"/>
        </linearGradient>
      </defs>
      <path d="M11 33C11 19 22 10 37 11C28 16 22 24 20 35C16.5 35.5 13.5 35 11 33Z" fill="url(#sao_sk_a)" opacity="0.92"/>
      <path d="M14 37L37 11L39 13L18 39Z" fill="#ffffff" stroke="#fbbf24" stroke-width="1"/>
      <path d="M12.5 32.5L19.5 39.5" stroke="#f59e0b" stroke-width="2.6" stroke-linecap="round"/>
      <path d="M35 9L36.6 12.8L40.5 14.4L36.6 16L35 19.8L33.4 16L29.5 14.4L33.4 12.8Z" fill="#ffffff"/>
      <circle cx="15" cy="17" r="1.8" fill="#fef08a"/>
      <circle cx="33" cy="31" r="1.5" fill="#fde047"/>
    </svg>`
  },
  forge: {
    label: '대장간',
    eng: 'FORGE',
    theme: 'orange',
    svg: `<svg viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="sao_fg_a" x1="24" y1="24" x2="24" y2="40" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#e2e8f0"/><stop offset="55%" stop-color="#94a3b8"/><stop offset="100%" stop-color="#475569"/>
        </linearGradient>
        <linearGradient id="sao_fg_h" x1="14" y1="9" x2="34" y2="24" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#fed7aa"/><stop offset="100%" stop-color="#f97316"/>
        </linearGradient>
      </defs>
      <path d="M10 27H37C37 31 33.5 33 30 33.5L32.5 38.5H15.5L18 33.5C13.5 33 10 30.5 10 27Z" fill="url(#sao_fg_a)" stroke="#f8fafc" stroke-width="1.2" stroke-linejoin="round"/>
      <path d="M19 10L29 14L26.5 20L16.5 16Z" fill="url(#sao_fg_h)" stroke="#fff7ed" stroke-width="1.2" stroke-linejoin="round"/>
      <path d="M22.5 18.5L14.5 29" stroke="#fbbf24" stroke-width="2.6" stroke-linecap="round"/>
      <path d="M33 12L34.2 15.2L37.4 16.4L34.2 17.6L33 20.8L31.8 17.6L28.6 16.4L31.8 15.2Z" fill="#fde047"/>
      <circle cx="36" cy="23" r="1.8" fill="#fb923c"/>
      <circle cx="28" cy="23.5" r="1.4" fill="#fef08a"/>
    </svg>`
  },
  shop: {
    label: '상점',
    eng: 'SHOP',
    theme: 'gold',
    svg: `<svg viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="sao_sh_g" x1="12" y1="10" x2="36" y2="38" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#fef9c3"/><stop offset="45%" stop-color="#facc15"/><stop offset="100%" stop-color="#b45309"/>
        </linearGradient>
      </defs>
      <path d="M6 21L13 18.5L12 24L6 24.5Z M42 21L35 18.5L36 24L42 24.5Z" fill="#fde047" opacity="0.88"/>
      <circle cx="24" cy="24" r="13.5" fill="url(#sao_sh_g)" stroke="#fef9c3" stroke-width="1.6"/>
      <circle cx="24" cy="24" r="10.2" stroke="#92400e" stroke-width="1.2" stroke-dasharray="2.5 2"/>
      <path d="M28.5 18.8C27.2 17.4 25.4 16.8 23.4 17C19.6 17.3 17.2 20.4 17.2 24C17.2 27.6 19.6 30.7 23.4 31C25.4 31.2 27.2 30.6 28.5 29.2" stroke="#78350f" stroke-width="3.2" stroke-linecap="round"/>
      <path d="M28.5 18.8C27.2 17.4 25.4 16.8 23.4 17C19.6 17.3 17.2 20.4 17.2 24C17.2 27.6 19.6 30.7 23.4 31C25.4 31.2 27.2 30.6 28.5 29.2" stroke="#ffffff" stroke-width="1.3" stroke-linecap="round"/>
      <path d="M15.5 22.5H25.5M15.5 25.5H25.5" stroke="#fef9c3" stroke-width="1.4" stroke-linecap="round"/>
    </svg>`
  },
  guild: {
    label: '길드',
    eng: 'GUILD',
    theme: 'indigo',
    svg: `<svg viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="sao_gd_g" x1="24" y1="8" x2="24" y2="41" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#c4b5fd"/><stop offset="48%" stop-color="#6366f1"/><stop offset="100%" stop-color="#312e81"/>
        </linearGradient>
      </defs>
      <path d="M24 8L37 13V24.5C37 32.2 31.4 37.8 24 41C16.6 37.8 11 32.2 11 24.5V13L24 8Z" fill="url(#sao_gd_g)" stroke="#e0e7ff" stroke-width="1.5" stroke-linejoin="round"/>
      <path d="M24 12.2L33 15.8V24.2C33 29.7 29.1 33.8 24 36.4C18.9 33.8 15 29.7 15 24.2V15.8L24 12.2Z" stroke="#a5b4fc" stroke-width="1" opacity="0.75"/>
      <path d="M17.5 25.5L19 18.5L22.2 21.8L24 17L25.8 21.8L29 18.5L30.5 25.5H17.5Z" fill="#fde047" stroke="#fef9c3" stroke-width="0.9" stroke-linejoin="round"/>
      <rect x="18" y="27.2" width="12" height="2.4" rx="1.2" fill="#f59e0b"/>
    </svg>`
  },
  quest: {
    label: '퀘스트',
    eng: 'QUEST',
    theme: 'emerald',
    svg: `<svg viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="sao_qs_g" x1="14" y1="9" x2="34" y2="39" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#ffffff"/><stop offset="65%" stop-color="#d1fae5"/><stop offset="100%" stop-color="#6ee7b7"/>
        </linearGradient>
      </defs>
      <rect x="12" y="9" width="24" height="30" rx="3.5" fill="url(#sao_qs_g)" stroke="#a7f3d0" stroke-width="1.4"/>
      <rect x="10" y="8" width="28" height="4.2" rx="2.1" fill="#fbbf24" stroke="#fef9c3" stroke-width="0.9"/>
      <path d="M17 18.5H31M17 23.5H28.5M17 28.5H24.5" stroke="#065f46" stroke-width="2" stroke-linecap="round"/>
      <circle cx="32.5" cy="32.5" r="6.5" fill="#10b981" stroke="#fef08a" stroke-width="1.5"/>
      <path d="M29.6 32.5L31.7 34.6L35.8 30.4" stroke="#ffffff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
    </svg>`
  }
};

function upgradeQuickDrawerToSao() {
  if (!quickDrawerEl || quickDrawerEl.dataset.saoUpgraded === '1') return;
  quickDrawerEl.dataset.saoUpgraded = '1';
  quickDrawerEl.classList.add('sao-qd');

  const btns = Array.from(quickDrawerEl.querySelectorAll('[data-qaction]'));
  if (btns.length > 0) {
    // Find direct child panel container inside #quick-drawer
    let panelRoot = btns[0].parentElement;
    while (panelRoot && panelRoot.parentElement && panelRoot.parentElement !== quickDrawerEl) {
      panelRoot = panelRoot.parentElement;
    }
    if (!panelRoot || panelRoot === quickDrawerEl) {
      panelRoot = document.createElement('div');
      quickDrawerEl.insertBefore(panelRoot, quickDrawerEl.firstChild);
    }
    panelRoot.classList.remove('sao-qd-grid');
    panelRoot.classList.add('sao-qd-panel');

    // Create dedicated Header + dedicated 3x3 Grid child INSIDE panelRoot so header NEVER steals a grid cell!
    let hdr = panelRoot.querySelector(':scope > .sao-qd-header');
    if (!hdr) {
      hdr = document.createElement('div');
      hdr.className = 'sao-qd-header';
      hdr.innerHTML = `<span class="sao-qd-diamond" aria-hidden="true"></span><span class="sao-qd-brand">AINCRAD</span><span class="sao-qd-sub">MENU</span><span class="sao-qd-hline" aria-hidden="true"></span>`;
      panelRoot.insertBefore(hdr, panelRoot.firstChild);
    }
    let gridEl = panelRoot.querySelector(':scope > .sao-qd-grid');
    if (!gridEl) {
      gridEl = document.createElement('div');
      gridEl.className = 'sao-qd-grid';
      panelRoot.appendChild(gridEl);
    }

    // Desired balanced 3x3 tactical order (exactly 3 rows × 3 columns!)
    const order = ['tower', 'partyboard', 'arena', 'inventory', 'skills', 'forge', 'shop', 'guild', 'quest'];
    const orderedBtns = [...btns].sort((a, b) => {
      const ia = order.indexOf(a.dataset.qaction);
      const ib = order.indexOf(b.dataset.qaction);
      return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib);
    });

    orderedBtns.forEach((btn, idx) => {
      const act = btn.dataset.qaction;
      const spec = SAO_QUICK_MENU_SPEC[act];
      if (!spec) return;
      const badgeEl = btn.querySelector('[id^="qd-badge-"]');
      gridEl.appendChild(btn);
      btn.classList.add('sao-qd-tile', `sao-theme-${spec.theme}`);
      btn.style.setProperty('--qd-i', String(idx));
      btn.innerHTML = `
        <span class="sao-qd-medallion" aria-hidden="true">
          <span class="sao-qd-ring"></span>
          <span class="sao-qd-svg">${spec.svg}</span>
        </span>
        <span class="sao-qd-label">${spec.label}</span>
      `;
      if (badgeEl) {
        badgeEl.classList.add('sao-qd-badge');
        btn.appendChild(badgeEl);
      }
    });
  }

  if (quickToggleBtn) {
    quickToggleBtn.classList.add('sao-qd-orb');
    quickToggleBtn.setAttribute('aria-label', '빠른 메뉴 열기/닫기');
  }
  setQuickToggleArrowState(Boolean(quickDrawerEl?.classList.contains('open')));
}

upgradeQuickDrawerToSao();

if (quickToggleBtn && quickDrawerEl) {
  quickToggleBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    const isOpen = quickDrawerEl.classList.toggle('open');
    setQuickToggleArrowState(isOpen);
  });
  // Close SAO Quick Menu smoothly when tapping outside
  document.addEventListener('pointerdown', (e) => {
    if (!quickDrawerEl.classList.contains('open')) return;
    if (quickDrawerEl.contains(e.target)) return;
    quickDrawerEl.classList.remove('open');
    setQuickToggleArrowState(false);
  });
}

function openTownMenuAction(actionId) {
  if (quickDrawerEl) {
    quickDrawerEl.classList.remove('open');
    setQuickToggleArrowState(false);
  }
  if (actionId === 'tower') {
    renderTowerModal();
    document.getElementById('modal-tower').classList.remove('hidden');
    if (save && (save.partyId || (save.pendingPartyIds && save.pendingPartyIds.length > 0))) {
      syncMyOnlineParty(save).then(() => {
        if (!document.getElementById('modal-tower')?.classList.contains('hidden')) renderTowerModal();
      });
    }
  } else if (actionId === 'inventory') {
    openInventoryModal('bag'); requestAnimationFrame(refreshWeaponIcons);
  } else if (actionId === 'skills') {
    openSkillsModal();
  } else if (actionId === 'forge') {
    window.dispatchEvent(new Event('sao-forge-reset-dismantle')); openForgeModal(null); requestAnimationFrame(refreshWeaponIcons);
  } else if (actionId === 'shop') {
    safeOpenShopModal();
  } else if (actionId === 'guild') {
    openGuildModal();
    window.dispatchEvent(new Event('sao-guild-open'));
  } else if (actionId === 'quest') {
    openQuestModal();
  } else if (actionId === 'partyboard') {
    openPartyBoardModal(); window.dispatchEvent(new Event('sao-partyboard-open'));
  } else if (actionId === 'arena') {
    openDuelModal();
  }
}

document.querySelectorAll('[data-qaction]').forEach((btn) => {
  btn.addEventListener('click', () => openTownMenuAction(btn.dataset.qaction));
});

document.getElementById('btn-open-patch').addEventListener('click', () => {
  renderPatchModal(); document.getElementById('modal-patch').classList.remove('hidden');
});

document.getElementById('btn-open-menu').addEventListener('click', () => {
  if (state.mode === 'combat') {
    if (state.combatType === 'duel' && state.duel && !state.duel.settled) {
      if (confirm('결투를 기권하고 마을로 돌아갈까요? (건 내기를 잃습니다!)')) {
        if (!state.duel.isAi) leaveOnlineDuelRoom(true);
        finishDuelMatch('lose', '🏳️ 결투를 기권하여 패배했습니다.');
      }
    } else if (confirm('전투를 중단하고 거점 마을로 귀환할까요?')) {
      enterTown();
    }
  } else {
    renderPartyModal(); document.getElementById('modal-party').classList.remove('hidden');
  }
});

document.getElementById('btn-goto-char-select')?.addEventListener('click', () => openCharacterScreen(false));

// --- PATCH NOTES & FULL DROP RATE TABLE ---
document.querySelectorAll('.patch-tab-btn').forEach((btn) => {
  btn.addEventListener('click', () => { state.patchTab = btn.dataset.ptab; renderPatchModal(); });
});

function renderPatchModal() {
  document.querySelectorAll('.patch-tab-btn').forEach((b) => b.classList.toggle('active', b.dataset.ptab === state.patchTab));
  const notesPane = document.getElementById('patch-notes-pane');
  const ratesPane = document.getElementById('patch-rates-pane');
  notesPane.classList.toggle('hidden', state.patchTab !== 'notes');
  ratesPane.classList.toggle('hidden', state.patchTab !== 'rates');

  const v2_1_77_3Note = {
    version: 'v2.1.77.3 (현재 버전)',
    date: '2026-12-08',
    items: [
      '[가로모드 회전 시 캐릭터 선택창 겹침 버그 수정] 마을·전투 중 휴대폰을 가로로 회전할 때 숨겨져 있던 캐릭터 선택창(#char-screen.hidden)이 화면 위에 강제로 튀어나오던 CSS 우선순위 오류를 수정(:not(.hidden) 가드 및 .hidden 강제 비표시 추가)',
      '[가로모드 캐릭터 선택 화면 다듬기] 캐릭터 삭제 버튼 글자가 세로로 줄바꿈되던 현상(삭/제)을 방지하고, 가로모드에서도 하단 입장 버튼까지 깔끔하게 보이도록 여백 최적화'
    ]
  };
  const v2_1_77_2Note = {
    version: 'v2.1.77.2',
    date: '2026-12-08',
    items: [
      '[가로모드 던전 입장 확인창(#modal-ai-confirm) 스크롤 및 컴팩트 배치 수정] 가로모드에서 [AI 동료와 함께 입장 / 혼자 입장 / 취소] 버튼이 잘려 입장할 수 없던 문제를 내부 터치 스크롤 허용 + 가로모드 컴팩트 레이아웃으로 해결',
      '[PC판 몬스터 총 체력바 상단 중앙 고정 & 스킬 아이콘 키캡 수정] #boss-hud가 우측으로 치우치던 원인을 fixed 상단 중앙 정렬로 바로잡고, 스킬 버튼 아이콘을 가리고 잘리던 거대한 span 키캡을 깔끔한 소형 kbd 상단 배지(SPC/Q/E/SHF/F/1)로 교체',
      '[PC판 빠른 메뉴(< / >) 화살표 정중앙 정렬] 폰트 기준선 편차로 치우치던 텍스트 화살표를 정중앙 벡터 SVG 화살표로 교체해 PC·모바일 모두 완벽한 중앙 정렬 구현',
      '[고레벨 미착용 장비 인벤토리 이미지 깨짐 수정] 캐릭터보다 레벨이 높은 장비(빨간 Lv 표시)의 아이콘 PNG가 좌측 상단 잠금 배지에 들어가고 중앙에 깨진 아이콘이 뜨던 문제를 자동 교정해 정상 장비 이미지와 🔒 잠금 배지가 정확히 표시되도록 수정'
    ]
  };
  const v2_1_77_1Note = {
    version: 'v2.1.77.1',
    date: '2026-12-08',
    items: [
      '[파티 모집 올리기 프리징(멈춤) 완전 수정] 파티 생성 탭 진입 시 옵저버가 옵션 텍스트를 반복 덮어쓰며 무한 루프에 빠지던 치명적 버그를 수정하고, MutationObserver에 자체 변경 비우기(takeRecords)와 과호출 차단 안전장치를 추가',
      '[패치노트 가로 넘침 수정] 패치노트 모달·카드·목록·확률표에 강제 줄바꿈(overflow-wrap: anywhere)과 가로 스크롤 차단을 적용하고 < / > 특수문자를 안전 이스케이프 처리해 긴 텍스트도 화면 밖으로 넘어가지 않도록 수정',
      '[휴대폰 가로모드 UI 배치 전면 교정] 전체 화면 컨트롤 레이어(#combat-controls)에 걸려 있던 scale 변형을 제거해 조이스틱·공격·스킬·가드·포션 버튼이 겹치거나 이탈하던 현상을 수정하고, 가로모드 빠른 메뉴를 5열 컴팩트 배치로 정리',
      '[추가 점검 버그 수정] PC 빠른 메뉴 단축키(M/Tab) 버튼 ID 오타 수정 및 대장간 닫기·재진입 시 [장비 분해] 탭 잔존 상태 자동 초기화'
    ]
  };
  const v2_1_77Note = {
    version: 'v2.1.77',
    date: '2026-12-08',
    items: [
      '[PC 와이드스크린 & 모바일 가로모드 완벽 대응] 화면 비율·기기 입력 방식(모바일 세로 / 모바일 가로 / PC 데스크톱)을 실시간 감지해 3D 카메라 시야각(FOV)·거리와 전체 HUD·모달 레이아웃을 자동 최적화 (기존 모바일 세로 화면은 그대로 유지)',
      '[가로/PC 캐릭터 선택·생성 스플릿 뷰 & 보스 컷인 최적화] 가로모드·PC에서 왼쪽은 3D 캐릭터 쇼케이스, 오른쪽은 선택/생성 패널로 2단 분할 배치하고, 모바일 가로모드의 보스 컷인을 가로형 배너로 변환해 화면 잘림 완전 해소',
      '[PC 전용 마우스·키보드 조작 & 키캡 HUD 신설] PC 환경에서 터치 조이스틱 대신 하단 PC 조작 가이드와 스킬 키캡 배지(Space/Q/E/Shift/F/1)를 표시하고, 전투 중 마우스 좌클릭 공격·우클릭 가드/패링 및 마을 단축키(M 메뉴·T 층공략·I 가방·K 스킬·B 대장간·G 길드·P 파티·J 퀘스트·Esc 닫기) 지원'
    ]
  };
  const v2_1_76_1Note = {
    version: 'v2.1.76.1',
    date: '2026-12-08',
    items: [
      '[보스전 입장 컷인 연출 깔끔화] 보스전 입장 시 보스 이름 하단에 길게 표시되던 패턴 설명 문구를 제거하고, 강렬한 [━━ BOSS ━━] 임팩트 문구로 교체',
      '[인게임 쌍검(이도류) 무기 길이 조정] 캐릭터 손에 장착된 3D 쌍검의 검신과 발광 오라 길이를 약 18% 살짝 줄여 더욱 날렵하고 자연스러운 이도류 비율로 다듬음'
    ]
  };
  const v2_1_76Note = {
    version: 'v2.1.76',
    date: '2026-12-07',
    items: [
      '[SAO "LINK START" 초기 로딩 화면 & 우선순위 프리로더 신설] 게임 최초 실행 시 캐릭터 3D 모델(키리토·유우키·방패검사)과 전체 스킬·무기 아이콘을 최우선으로 사전 로딩해, 초반 몇 초간 네모난 임시 캐릭터가 노출되거나 스킬 아이콘이 비어 보이던 현상을 원천 방지',
      '[던전·보스 입장 리소스 확인 로딩 및 아이콘 자동 복구] 백그라운드 로딩이 덜 끝난 상위 층(1~10층)에 바로 입장할 경우 필요한 3D 모델·아이콘만 즉시 우선 로딩 화면으로 불러온 뒤 입장하며, 스킬·가드·무기 아이콘 로딩 실패 시 자동 재시도 및 안전 아이콘 폴백 적용'
    ]
  };
  const v2_1_75Note = {
    version: 'v2.1.75',
    date: '2026-12-07',
    items: [
      '[파티 모집 생성·대기실 대대적 개선] ① 공략 층 선택을 현재 개방된 1~10층 전체로 확장하고 괄호 속 보스/몬스터 이름 표기 제거 ② 최소 전투력 선택지를 최대 150,000+까지 대폭 확장 ③ 모바일 파티 대기실의 [파티 가입 방식] 세로 쪼개짐·헤더 잘림·화면 크기 넘침 UI 버그 완전 수정 ④ 하단 시작 버튼을 [파티 출격!] → [던전 입장]으로 통일',
      '[장비 분해 기능 대장간 이전 & 창고 통합 분해] 인벤토리의 [분해] 탭을 제거하고 리즈벳의 대장간에 [🔥 장비 분해] 탭을 신설 — 가방뿐 아니라 창고 장비까지 [전체 / 가방 / 창고] 탭으로 한눈에 조회·등급별 빠른 선택·잠금 보호·안전 확인 팝업과 함께 분해 가능'
    ]
  };
  const v2_1_74_1Note = {
    version: 'v2.1.74.1',
    date: '2026-12-07',
    items: [
      '[시작의 마을 배경 원복 & 분수대 깜빡임 수정 유지] 이전 패치에서 추가된 마을 장식(townDecor)을 모두 제거해 깔끔한 원래 시작의 마을 모습으로 완전히 복구하면서, 메뉴 오픈 시 중앙 분수대 원 깜빡임 방지(Z-fighting 보정)만 유지',
      '[퀘스트창 닫기(X) 버튼 복구 & 하단 퀘스트 바 UI 원복 (js/quests.js)] 1~10층 메인 퀘스트(#1~#20)는 그대로 유지하면서, 퀘스트창 상단 헤더(📋 퀘스트 · 진행 N/20 · 빨간 X 닫기 버튼)와 바깥 터치 닫기를 완벽 복구하고, 마을 우측 하단 퀘스트 바의 크기·글자 비율을 원래의 슬림한 UI로 복원'
    ]
  };
  const v2_1_74Note = {
    version: 'v2.1.74',
    date: '2026-12-07',
    items: [
      '[파티 모집 생성 화면 칸 넘침 & 헤더 잘림 수정] 모바일 화면에서 [파티 모집 올리기] 탭의 공략 층/콘텐츠 선택 드롭다운과 입력 박스가 모달 우측 테두리를 벗어나던 레이아웃 넘침을 완전히 수정하고, 상단 제목이 잘리지 않도록 정리',
      '[파티 던전 입장 전층 클리어 조건 검사 & 알람 추가] 파티장이 2층 이상 던전·보스에 입장을 시도할 때 파티원 중 전층(N-1층)을 클리어하지 못한 인원이 있으면 입장을 차단하고 미클리어 파티원 명단과 함께 전용 경고 알람 팝업·토스트를 표시 (마을·파티실 실시간 층 진행도 자동 동기화)'
    ]
  };
  const v2_1_73Note = {
    version: 'v2.1.73',
    date: '2026-12-07',
    items: [
      '[메뉴 오픈 시 중앙 분수대 바닥 링 깜빡임 완전 수정] 카메라 깊이 정밀도(near 0.45)를 4.5배 강화하고, 시작의 마을 중앙 분수대·광장 원형 링들의 Z-fighting을 polygonOffset 및 레이어 분리로 완전히 차단했으며, 모바일 메뉴창(#quick-drawer) 오픈 시 WebGL 깜빡임을 유발하던 backdrop-filter 합성 충돌 제거',
      '[시작의 마을 SAO 스타일 대대적 리뉴얼 (js/townDecor.js)] 중앙 텔레포트 분수대(수면 파문·대리석 황금 아치·회전 홀로그램 룬 링·부유 크리스탈), 결투장(마블 콜로세움 기둥·화염 화로·대형 교차 대검 문장·결투 링), 장비 보관함(왕립 무기고 파빌리온·검 진열대·기사 갑옷 거치대·보물상자), 대장장이(모루·달궈진 검·화로), 길드·파티게시판·상점·스킬·퀘스트·광장 벚꽃 화단 및 가로등까지 SAO 아인크라드 분위기로 업그레이드',
      '[메인 퀘스트 6층~10층 확장 (#11 ~ #20, js/quests.js)] 기존 1~5층(10개)에서 1~10층(총 20개)까지 메인 퀘스트를 확장하고 6~10층 클리어 보상에 Col·강화석·루비를 추가했으며, 기존 1~5층 완료 세이브 자동 연동 및 완료 보상 일괄 수령 버튼 지원'
    ]
  };
  const v2_1_72_3Note = {
    version: 'v2.1.72.3',
    date: '2026-12-07',
    items: [
      '[길드창 탭 전환 크기 고정] 길드 모달에서 홈·출석 / 길드원 / 미션 / 길드상점 / 레이드 탭을 전환할 때 창 높이와 너비가 들쭉날쭉 변하지 않도록 단일 고정 크기(76dvh / 최대 610px)와 내부 스크롤 구조로 고정',
      '[던전(층 공략) 선택창 UI 깔끔 정리] 상단의 긴 안내 설명 문구를 제거하고 헤더 오픈 층 표기를 현재 개방층(1~10층 오픈)으로 자동 동기화했으며, 미개방 상층부 카드를 [🔒 미개봉 (추후 개봉예정)]으로 간결하게 변경'
    ]
  };
  const v2_1_72_2Note = {
    version: 'v2.1.72.2',
    date: '2026-12-07',
    items: [
      '[10층 보스 "사신의 회전 대검" 속도·연출·2페이즈 연계 강화] 유령 대검 회전 속도를 대폭 상향(1페 1.05 / 2페 1.18 rad/s)하고, 회전 방향 화살표는 시전 전 및 역회전 직전 1초 동안만 표시된 뒤 깔끔하게 사라지도록 개선',
      '[10층 보스 2페이즈 회전 휩쓸기 + / × 동시 연계] 2페이즈 회전 휩쓸기 지속시간을 5.2초 → 6.8초로 확장하고, 대검이 회전하는 동안 [+ 십자 검기]와 [× X자 검기]가 교대로 함께 전개되도록 개편',
      '[10층 영혼석 파괴 규칙 조정] 망령/불멸 영혼석 파괴 시 보스에게 들어가던 고정 피해(4%/8%)를 제거하고, 피해 감소 결계 해제·회복 저지·보스 경직(1.5초/3초) 기믹에 집중하도록 밸런스 조정'
    ]
  };
  const v2_1_72_1Note = {
    version: 'v2.1.72.1',
    date: '2026-12-07',
    items: [
      '[10층 보스 스켈레톤 군단 소환 +5마리 대폭 강화] HP 2줄 감소(2페이즈) 및 HP 3줄 감소(불멸 각성) 시 소집되는 [고대 스켈레톤 전사] 수를 기존 2마리 → 7마리로 확장하고 360도 원형 포위 진형 배치 및 군단 전투 밸런스(체력/공격 타이밍 분산) 최적화',
      '[10층 보스 신규 시그니처 패턴: "⏳ 사신의 회전 대검" 추가] 보스 주위로 시계 다이얼과 방향 화살표가 전개된 뒤 거대한 3D 유령 대검(1페이즈 2자루 / 2페이즈 3자루)이 시계·반시계 방향으로 전장을 휩쓸며 회전! 2페이즈에서는 회전 도중 잠시 멈췄다 반대 방향으로 급선회하는 [⚡ 역회전!] 기믹 발동 (대시 통과 및 무력화 시 즉시 대검 파쇄 가능)'
    ]
  };
  const v2_1_72Note = {
    version: 'v2.1.72',
    date: '2026-12-07',
    items: [
      '[10층 전격 개방 — 망자의 고대 지하 납골당 & 불멸의 스켈레톤 군주] 아인크라드 10층(Lv.39~45)을 개방하고, 10-1 던전 [고대 스켈레톤 전사 / 스켈레톤 근위대장](skeleton_warrior.glb)과 10층 보스 [불멸의 스켈레톤 군주](skeleton_king_boss.glb) 3D 모델·전용 3D 초상화·전투 모션 탑재',
      '[10층 전용 3D 필드 2종 신설 (js/floor10.js)] 10-1 던전 [망자의 고대 지하 납골당](고대 석판·납골당 기둥·묘비·보랏빛 영혼 화로·부유 영혼불)과 10층 보스 [불멸의 해골 왕좌 전당](흑요석 육망성 마법진·고딕 첨탑 8기·북쪽 거대 해골 왕좌·교차된 유령 대검·회전 룬 후광) 구축',
      '[10층 보스: 불멸의 스켈레톤 군주 패턴 & 핵심 기믹] ① 상시 [사신의 십자(+)→X자(×) 연속 검기]: 2페이즈 3연속 교대 스텝 회피 ② 상시 [뼈 감옥 링]: 14개의 3D 뼈 창 원형 감옥 전개 후 안쪽 안전/바깥 안전 교대 처형 ③ HP 1줄 감소 [망령 영혼석 2개]: 존재 시 보스 피해 55% 감소, 파괴 시 4% 영혼 파쇄 피해+1.5초 경직 ④ HP 2줄 감소 [고대 스켈레톤 전사 2마리 소집 + 상시 랜덤 2페이즈 망령 단두대 3연속 추적 검기] ⑤ HP 3줄 감소 [불멸 각성 영혼석 3개 + 전사 2마리]: 14초 내 전파괴 시 8% 불멸핵 붕괴+3초 대경직, 실패 시 개당 12% HP 회복',
      '[10층 전용 제작 재료 & 세트 장비 추가] 10층 전용 재료 ☠️ 불멸 군주의 해골 왕관(SAO 벡터 아이콘 포함) · [불멸의 해골 군주] 2/4/6세트 장비 · 10층 최초 보스 토벌 전용 [10층 장비 선물상자] 추가 및 10층 이상 층 표기(FLOOR 10) 포맷 개선'
    ]
  };
  const v2_1_71_1Note = {
    version: 'v2.1.71.1',
    date: '2026-12-07',
    items: [
      '[9층 보스 2페이즈 "유령선의 닻 심판" 상시 랜덤 패턴화] 기존 HP 3줄 감소 시 1회만 발동하던 [유령선의 닻 심판(3연속 추적 낙하)]을 2페이즈(HP 50% 이하) 진입 이후 현측 일제 포격·심연의 소용돌이와 함께 상시 랜덤으로 반복 출현하도록 개편 (HP 3줄 감소 시에는 최후의 화약통 2개 + 닻 심판 유지)'
    ]
  };
  const v2_1_71Note = {
    version: 'v2.1.71',
    date: '2026-12-07',
    items: [
      '[9층 전격 개방 — 침몰한 유령선 부두 & 저주받은 유령 선장] 아인크라드 9층(Lv.34~40)을 개방하고, 9-1 던전 [심해 문어 선원 / 심해 문어 항해사](sea_occultist.glb)와 9층 보스 [저주받은 유령 선장](undead_pirate_boss.glb) 3D 모델·전용 3D 초상화·전투 모션 탑재',
      '[9층 전용 3D 필드 2종 신설 (js/floor9.js)] 9-1 던전 [침몰한 유령선 부두](젖은 나무 부두·심해 수면·부서진 돛대·유령 등불·바다 안개)와 9층 보스 [유령 해적선 최상갑판](황금 나침반 갑판·양현 유령 대포 8문·북쪽 거대 주돛대와 유령 돛·회전 조타륜 제단) 구축',
      '[9층 보스: 저주받은 유령 선장 패턴 & 핵심 4대 기믹] ① 상시 [현측 일제 포격]: 갑판을 가로지르는 대포 레인 3~5줄 순차 사격(안전 통로 회피) ② [심연의 소용돌이]: 3.2초간 플레이어를 중심으로 강제 흡인 후 중앙 폭발 ③ HP 1줄 감소 [저주 화약통 3개]: 10초 내 보스 근처(5.8m)에서 파괴 시 보스에게 4% 폭발 피해+2초 경직 역이용, 방치 시 대폭발 ④ HP 2줄 감소 [심해 문어 선원 2마리 소집] ⑤ HP 3줄 감소 [유령선의 닻 심판]: 거대한 3D 유령 닻 3연속 추적 낙하 + 최후의 화약통 2개 투하 + 가드 가능한 사브르 연참 & 유령 포탄 사격',
      '[9층 전용 제작 재료 & 세트 장비 추가] 9층 전용 재료 ⚓ 저주받은 유령선의 나침반(SAO 벡터 아이콘 포함) · [저주받은 유령 선장] 2/4/6세트 장비 · 9층 최초 보스 토벌 전용 [9층 장비 선물상자] 추가'
    ]
  };
  const v2_1_70Note = {
    version: 'v2.1.70',
    date: '2026-12-07',
    items: [
      '[8층 보스 마비 꽃가루 0.5초 발동 유예 추가] 마비 꽃가루 8개 산포 직후 0.5초간 경고 점멸 유예 시간을 부여해 즉사성 마비를 방지하고 회피할 수 있도록 개선',
      '[+15 최대 강화 무기 대장간 이미지 정상 표시] +15 달성 시 [최대 강화 레벨(+15)입니다] 화면에서 중앙 강화대 2D 무기 이미지와 공격 속도·치명타 표기가 누락되던 버그 수정',
      '[6~8층 장비 세트 보너스 표시 및 효과 정상화] 6층(세계수 수호자)·7층(백골 심연 거신)·8층(만개한 꽃거신) 세트가 [undefined세트]로 깨지던 오류를 수정하고, 2/4/6세트 능력치가 정상 적용되도록 개편',
      '[선물상자 드랍 & 개봉 전면 정비] 층별 X-1 던전의 선물상자 드랍을 완전히 제거해 [층 보스 최초 토벌 시에만] 해당 층 장비 선물상자가 드랍되도록 변경하고, 개봉 시 콜 +0으로 표시되던 버그를 수정해 해당 층 장비 1~2개를 정상 지급·표시',
      '[대장간 강화 & 인벤토리 상세 닫기 스크롤 유지] 대장간에서 강화하거나 인벤토리에서 장비 상세창을 열고 X로 닫을 때 화면이 맨 위로 튀던 문제를 수정해 현재 스크롤 위치를 그대로 유지'
    ]
  };
  const v2_1_69Note = {
    version: 'v2.1.69',
    date: '2026-12-07',
    items: [
      '[8층 전격 개방 — 고대 늪이끼 습지 & 만개의 수호자 꽃 나무골렘] 아인크라드 8층(Lv.29~35)을 개방하고, 8-1 던전 [늪이끼 골렘 / 고대 늪지 거신 골렘](bog_golem.glb)과 8층 보스 [만개의 수호자 꽃 나무골렘](flower_tree_golem_boss.glb) 3D 모델·전용 3D 초상화·전투 모션 탑재',
      '[8층 전용 3D 필드 2종 신설 (js/floor8.js)] 8-1 던전 [고대 늪이끼 습지](이끼 석판·습지 수로·발광 포자 등불)와 8층 보스 [만개한 고대의 온실](꽃문양 석조 정원·대리석 덩굴 기둥·북쪽 거대 꽃나무 아치·흩날리는 벚꽃잎) 구축',
      '[8층 보스 핵심 4대 기믹] ① 상시 [만개의 심판]: 원형 꽃 모양 안전지대 5개(2페이즈 3개) 생성 — 이탈 시 최대 HP 70% 고정 피해 ② HP 1줄 감소 [가시덩굴 갑주]: 8초간 피해 무효 + 공격 시 30% 반사대미지 ③ HP 2줄 감소 [마비 꽃가루 산포]: 주위에 공전하는 8개 꽃가루 생성 — 밟으면 3초간 마비 ④ HP 3줄 감소 [생명의 꽃봉오리]: 솔로 3개 / 파티 5개 소환, 12초 내 미파괴 시 남은 꽃 1개당 보스 HP 20% 회복(전원 파괴 시 3.5초 탈진)',
      '[8층 차별화 패턴 & 전용 보상] 기존 장판 패턴에서 벗어난 [기생 씨앗 도넛 폭탄(안쪽 안전 · 외곽 폭발로 마비 꽃가루 소각 역이용)] & [이중 역회전 꽃잎 궤도] 추가 + 8층 전용 재료 🌸 만개한 고목의 꽃핵 · [만개한 꽃거신] 세트 · 8층 장비 선물상자 추가'
    ]
  };
  const v2_1_68Note = {
    version: 'v2.1.68',
    date: '2026-12-07',
    items: [
      '[7층 전격 개방 — 용암 화로 단층 & 백골 심연 거신 (소환 없음)] 아인크라드 7층(Lv.24~30)을 개방하고, 7-1 던전 [용암 화로 골렘 / 거대 화로 마그마 골렘](magma_golem.glb)과 7층 보스 [백골 심연 거신](bone_golem_boss.glb) 3D 모델·전용 3D 초상화·전투 모션 탑재',
      '[7층 전용 3D 필드 2종 신설 (js/floor7.js)] 7-1 던전 [용암 화로 단층](균열 용암 맥·용광로 석주·불씨)과 7층 보스 [유골 진흙 심연](진흙 늪 광장·거대 갈비뼈/두개골 아치·유골 기둥·도깨비불) 구축',
      '[7층 보스: 백골 심연 거신 패턴 4종 & 전원 패링 차단] ① 유골 가시 폭발(4~6곳 연쇄 원형 · 가드 불가 · 2.4초 진흙 늪 둔화) ② 백골 파편 투척(4~6발 회전 뼈 파편 · 회피/가드 가능) ③ 심연의 뼈 분쇄선(1페이즈 직선 / 2페이즈 교차 2갈래 · 가드 불가) ④ 거골 가로 후려치기(가드/패링 가능) ⑤ HP 50%/25% [백골 갑주 & 심연의 포효](황금 영역 안 전원 패링으로 차단, 실패 시 3D 백골 보호막 + 8초 광폭 강화 발동 · 보호막 파괴 시 해제 및 2초 경직)',
      '[1층~7층 보스 특성별 전용 제작 재료 & 세트 장비 전면 개편] 1F 🐗 폭군 보어의 상아(폭군 멧돼지) · 2F 🗡️ 암살자의 그림자 독침(그림자 암살단) · 3F 🔮 마그마 비전 보주(용암 대마도사) · 4F 🪓 오크 군주의 강철 파편(철퇴 오크 군주) · 5F 🪨 잿빛 트롤의 심장석(잿빛 거인) · 6F 🌿 세계수의 수액 핵(세계수 수호자) · 7F 💀 심연 유골의 골수 핵(백골 심연 거신)으로 전면 개편 + 전용 SAO 벡터 아이콘 및 7층 장비 선물상자 추가'
    ]
  };
  const v2_1_67_1Note = {
    version: 'v2.1.67.1',
    date: '2026-12-07',
    items: [
      '[긴급 핫픽스 — 탑 공략 창 화면 깨짐 수정 & 체험해금 버튼 완전 제거] v2.1.65에서 탑 창 문구를 교체하던 코드가 상위 모달 영역까지 덮어써 [1~6층 체험해금]만 뜨고 닫기·층 목록이 사라지던 오류를 완전 수정하고, 체험해금 버튼(#btn-unlock-demo)을 완전히 제거'
    ]
  };
  const v2_1_67Note = {
    version: 'v2.1.67',
    date: '2026-12-07',
    items: [
      '[패링 차단 기믹 개편 — 황금 영역 안 전원 패링 필수] 6층 보스 [세계수의 수호막 & 치유]와 5층 보스 [구울 소환 포효]의 황금 장판(반경 12.5m) 차단 조건을 기존 1명 패링에서 [황금 영역 안에 있는 생존 파티원 전원 패링 성공]으로 변경 (1명이라도 실패하거나 영역 안에 패링 인원이 없으면 패턴 정상 발동)',
      '[멀티 파티 패링 판정 & 6층 보스 보호막 동기화 강화] 파티원 가드·패링 실시간 신호 동기화 및 클라이언트 황금 장판 패링 판정 지원, 6층 보스 3D 에메랄드 수호막·체력바 보호막 수치 실시간 동기화 적용'
    ]
  };
  const v2_1_66Note = {
    version: 'v2.1.66',
    date: '2026-12-07',
    items: [
      '[6층 보스 소환 제거 → 세계수의 수호막 & 치유 기믹 개편] 고대 뿌리 거신의 잡몹 소환을 삭제하고, HP 50%/25% 및 2페이즈 주기마다 [세계수의 수호막(최대 HP 12~15% 에메랄드 3D 보호막) + 매초 1.5% 생명 치유]를 시전하도록 변경 (황금 장판 퍼펙트 패링으로 발동 차단 가능, 발동 후에는 보호막 파괴 시 치유 즉시 중단 + 보스 2초 경직)',
      '[6층 전용 신규 상태이상: 나무뿌리 범위 속박(Root Snare)] 고대 뿌리 거신의 [대지 뿌리 속박](초록 원형 4~6곳 · 2.2초 속박), [세계수의 뿌리 창](직선/3갈래 · 1.5초 속박), 6-1 중간보스 [거대 이끼 나무 골렘] 내려찍기(1.2초 속박) 피격 시 발밑 3D 덩굴 우리와 함께 이동이 속박됨 (제자리 가드·패링·공격 가능 & 회피 버튼으로 즉시 속박 탈출 가능)'
    ]
  };
  const v2_1_65Note = {
    version: 'v2.1.65',
    date: '2026-12-07',
    items: [
      '[6층 전격 개방 — 고대 세계수의 숲 & 나무 골렘 군단] 아인크라드 6층(Lv.19~25, 2티어 흑요석 장비 드랍 개시)을 개방하고, 6-1 던전 [고대 나무 골렘 / 거대 이끼 나무 골렘](tree_golem.glb)과 6층 보스 [고대 뿌리 거신](boss_tree_golem.glb) 3D 모델·전용 3D 초상화·전투 모션 전면 탑재',
      '[6층 전용 3D 필드 2종 신설 (js/floor6.js)] 6-1 던전 [고대 세계수의 숲](거대 고목·이끼 뿌리 바닥·숲의 결정석·반딧불)과 6층 보스 [세계수의 심장 성역](고대 룬 석조 광장·북쪽 거대 세계수 아치·에메랄드 심장 결정·씨앗 등불) 구축',
      '[6층 보스: 고대 뿌리 거신 패턴 4종 & 패링 차단 소환] ① 대지 뿌리 분출(4~6곳 연쇄 원형, 가드 불가) ② 가시 씨앗 난사(4~6발 회전 씨앗 투척, 회피/가드 가능) ③ 세계수의 뿌리 창(1페이즈 직선 / 2페이즈 3갈래 삼지창 균열, 가드 불가) ④ 거목 가로 후려치기(가드/패링 가능) ⑤ HP 50%/25% 도달 시 [숲의 수호 소환 & 수피 갑옷] 황금 장판 패링 차단 기믹 + 6층 전용 재료(🌿 세계수의 수액 핵)·세트 장비(세계수 수호자)·6층 장비 선물상자 추가'
    ]
  };
  const v2_1_64Note = {
    version: 'v2.1.64',
    date: '2026-12-07',
    items: [
      '[5층 보스 2페이즈 낙석 4곳 추가] 잿빛 거인 트롤 2페이즈 [광폭 대지 포효] 시전 시 떨어지는 낙석 원형 장판을 기존 3곳에서 총 7곳(근·중·외곽 분산 + 시간차 낙하)으로 확장',
      '[5층 보스 구울 소환 패링 차단 기믹 추가] 트롤 HP 50%(구울 2마리) / 25%(구울 대장) 도달 시 황금빛 패링 가능 소환 포효(1.25초)를 시전하며, 장판 타이밍에 맞춰 가드 퍼펙트 패링 시 구울 소환과 재생 포효를 완전히 차단하고 보스를 1.2초 경직시킴',
      '[선물상자 규칙 개편 — 보스 최초 1회 & 던전 층별 장비 1~2개] 층 보스 선물상자는 각 층 최초 토벌 1회만 지급되도록 제한하고, X-1 던전에서 드랍되는 선물상자는 [1~5층 장비 선물상자]로 지급되어 개봉 시 해당 층 구간 장비 1~2개를 획득하도록 변경 (탑 공략 창 상단 안내 문구 및 최초 상자 🎁 표시 반영)'
    ]
  };
  const v2_1_63Note = {
    version: 'v2.1.63',
    date: '2026-12-07',
    items: [
      '[5층 신규 3D 몬스터 & 보스 탑재] 5-1 던전 [굶주린 구울 / 폭식하는 구울 대장](ghoul.glb)과 5층 보스 [잿빛 거인 트롤](ashen_troll.glb) 3D 모델·전용 3D 초상화·전투 모션 전면 적용',
      '[5층 전용 3D 필드 2종 신설 (js/floor5.js)] 5-1 던전 [잿빛 안개 묘지](달빛 묘비·철책·고목·영혼 등불·도깨비불)와 5층 보스 [잿빛 트롤의 봉인 제단](고대 룬 석주·파괴된 아치·청록 화로·재 날림) 구축',
      '[5층 구울 & 잿빛 거인 트롤 고유 패턴 구현] 구울의 도약 덮치기·2연 할퀴기와, 잿빛 거인 트롤의 ① 대지 붕괴 2연타(가드 불가) ② 잿빛 바위 난투(3~5발 부채꼴 투척) ③ 광폭 대지 포효(직선 균열 + 낙석 장판, 가드 불가) ④ 거완 가로 후려치기(가드/패링 가능) ⑤ HP 50% 이하 재생 포효 & 구울 2마리 소환 / HP 25% 이하 구울 대장 소환 기믹 추가'
    ]
  };
  const v2_1_62Note = {
    version: 'v2.1.62',
    date: '2026-12-07',
    items: [
      '[보스 장판 모션 방향 고정 & 휘두르기 정렬 수정] 보스가 부채꼴·직선 장판을 깔고 휘두르는 동안 시선(rotY)을 장판 정중앙에 완전히 고정하여 플레이어가 이동해도 다른 방향을 휘두르지 않도록 수정하고, 철퇴 오크 군주의 가로 휘두르기 포즈 및 슬래시 이펙트 각도를 노란 장판 범위와 정확히 일치시킴',
      '[4층 보스 철퇴 오크 군주 소환 패턴 추가] 보스 HP가 1줄 감소(75% 이하)하면 [오크 아처 대장], 3줄 감소(25% 이하)하면 [오크 한손검 대장]을 4-1 중간보스 동일 체력으로 소환하며, 3층·4층 보스 HP 50% 이하 2페이즈 각성도 함께 활성화',
      '[던전·보스전 입장 시 1초 선행 유예 적용] 던전 및 보스 레이드 입장 직후 몬스터·보스가 즉시 공격하지 않고 대기하다가, 플레이어가 처음 이동·공격·회피를 입력한 시점으로부터 1초 뒤에 전투를 개시하도록 개선'
    ]
  };
  const v2_1_61Note = {
    version: 'v2.1.61',
    date: '2026-12-07',
    items: [
      '[결투장 상대 무기 색상 정상화] 바닥 적군 표시 링(ringColor)과 무기 발광색(glowColor)을 분리하여, 결투장 상대도 발밑은 붉은 링으로 명확히 구분되면서 무기 자체는 고유 색상(이도류 흑검·청검 등) 그대로 표시되도록 수정',
      '[결투장 AI 스킬 이펙트 중간 누락 완전 수정] 스타버스트 스트림(2.16초)·디 이클립스(2.28초)·노바 어센션(1.88초) 등 긴 연타 스킬이 1.65초 제한 및 5타 예약 때문에 후반부 이펙트가 비던 문제를 수정하여, 전체 애니메이션 구간(최대 10~11연타 + X자 피니시 + 실시간 위치 추적)에 걸쳐 끊김 없이 검기 이펙트가 출력되도록 개선',
      '[밝은 결투장 바닥 스킬 이펙트 시인성 보강] 결투장 입장 시 combatVfx.setBrightArenaMode(true)를 적용해 밝은 흰색 바닥에서 검기·슬래시·충격파가 가산 합성(Additive)으로 증발하지 않고 선명한 고대비 색상으로 표시되도록 보정'
    ]
  };
  const v2_1_60Note = {
    version: 'v2.1.60',
    date: '2026-12-07',
    items: [
      '[원거리·바닥 광역 장판기 가드 불가 적용] 원형 폭격·충격파·직선 마력 광선·직선 지진파·쉐어 장판 등 광역 장판기는 정면 가드·패링을 관통하며(가드 중 피격 시 💥 가드 불가 표시 + 가드 해제), 이동·회피로 파훼하도록 전투 택틱을 강화 (근거리 휘두르기 및 단일 마력 구체·화살은 기존처럼 가드·패링 가능)',
      '[4층 신규 3D 오크 군단 3종 탑재] 오크 한손검 전사(orc_warrior.glb)·오크 아처(orc_archer.glb)·4층 보스 철퇴 오크 군주(orc_berserker.glb) 전용 애니메이션·전투 포즈 및 3D 초상화 적용',
      '[4-1 던전: 오크 전사 & 오크 아처 혼합 웨이브 + 2인 중간보스] Wave 1~2에 근접 오크 한손검 전사와 원거리 화살을 쏘는 오크 아처를 혼합 배치하고, Wave 3 중간보스로 [오크 한손검 대장] + [오크 아처 대장(3발 부채꼴 화살 포함)] 2마리가 동시에 출현',
      '[4층 보스: 철퇴 오크 군주 패턴 4종 & 전용 3D 필드 2종 신설 (js/floor4.js)] 4-1 [오크 황무지 야영지]와 4층 보스 [철퇴 군주의 투기장] 3D 필드를 구축하고, 철퇴 오크 군주의 ① 대지 분쇄 강타(원형·가드불가) ② 균열 충격파(직선·가드불가) ③ 철퇴 가로 휘두르기(근접·가드가능) ④ 2페이즈 분노의 연쇄 여진(원형 3연타·가드불가) 패턴 구현'
    ]
  };
  const v2_1_59Note = {
    version: 'v2.1.59',
    date: '2026-12-07',
    items: [
      '[입장 확인창 "무기 랜덤 변경" 버튼 제거] AI 동료 카드 하단의 불필요한 [무기 랜덤 변경] 버튼을 제거하고 깔끔한 1줄 [👤 동료 교체] 버튼만 유지',
      '[3-1 마그마 필드 화면 깜빡임(Z-Fighting) 완전 수정] 바닥 원판(y=0)과 섬 측면 원기둥 상단 면이 겹치며 주황색 줄무늬가 번쩍이던 Z-Fighting 버그를 원기둥 상단 개방(openEnded) 및 높이 분리로 완전 해결하고, 용암 간헐천도 차분하게 안정화',
      '[3층 보스 필드 리디자인 — 차분한 고대 이끼 석조 유적 공터] 화려한 수정·대형 포털 연출은 후반부 층용으로 아껴두고, 3층 고블린 대마법사에 어울리는 적당히 수수하면서도 분위기 있는 이끼 낀 석조 유적·은은한 돌 마법진·에메랄드 화로·석조 아치 제단으로 개편',
      '[3층 보스 고블린 대마법사 전용 전투 패턴 4종 구현] ① 원거리 범위기 [비전 운석 폭격(3~4개 원형 장판)] · ② 원거리 직선기 [저주 마력 광선] 2종의 마법 스킬과, 틈틈이 주기적으로 랜덤 시전하는 ③ [원거리 마력 구체 평타(회피·가드 가능)] · ④ [근거리 지팡이 휘두르기]를 추가'
    ]
  };
  const v2_1_58Note = {
    version: 'v2.1.58',
    date: '2026-12-07',
    items: [
      '[3층 신규 3D 몬스터 & 보스 전면 교체] 3-1 던전 몬스터·중간보스를 [마그마 고블린(magma_goblin.glb)]으로, 3층 보스를 [고블린 대마법사(goblin_mage.glb)]로 교체하고 전용 공격·시전 모션 및 3D 초상화 자동 베이킹을 연동',
      '[3-1 전용 3D 마그마 화산 필드 신설 (js/floor3.js)] 검은 현무암 균열 사이로 흐르는 용암 맥·주변 용암 호수·흑요석 화산 첨탑·분출하는 마그마 간헐천·떠오르는 화산 불씨 파티클로 구성된 3-1 마그마 지형을 제작',
      '[3층 보스 전용 고블린 대마법사 비전 성소 필드 신설 (js/floor3.js)] 3-1 화산 지형과 완전히 차별화된 고블린 마법사 전용 [비전 성소] — 발광하는 육망성 비전 마법진 바닥·회전하는 홀로그램 룬 링·보라/에메랄드 부유 마력 수정이 떠 있는 6개의 고대 오벨리스크 기둥·북쪽 대마법사 제단과 거대 회전 비전 포털·마력 입자 연출 구현 (전용 보스 패턴은 다음 패치 추가 예정)'
    ]
  };
  const v2_1_57Note = {
    version: 'v2.1.57',
    date: '2026-12-07',
    items: [
      '[던전·보스 선택 버튼 슬림 1줄 정리] 층 공략 창의 버튼 안에서 길게 줄바꿈되던 중간보스·출격 안내 문구를 제거해 깔끔하고 얇은 1줄 버튼으로 통일',
      '[파티 모집 버튼을 입장 확인창으로 이동] 층 공략 상단의 큰 멀티 파티 배너를 평소에는 숨기고, 던전·보스 버튼을 눌렀을 때 뜨는 입장 확인창 하단에 컴팩트한 [👥 파티 모집] 버튼을 배치',
      '[AI 동료 이름 리뉴얼 · 지팡이 완전 삭제 · 무기 랜덤 변경 추가] 기존 KLEIN·ASUNA·SILICA(지팡이) 구성을 새 동료(카이토·레나·시온 등)와 6종 도검 전용 편성으로 개편하고, 입장 확인창에 [🎲 무기 랜덤 변경] · [👤 동료 교체] 버튼과 실제 무기 PNG 미리보기를 추가해 전투에도 그대로 반영',
      '[스탯 힘 HP+1 · 활력 HP+2.5 상향 & "포인트당" 문구 제거] 힘의 최대 HP 상승을 +1, 활력의 최대 HP 상승을 +2.5로 조정하고, 모든 스탯 설명에서 "포인트당" 문구를 깔끔하게 제거'
    ]
  };
  const v2_1_56Note = {
    version: 'v2.1.56',
    date: '2026-12-07',
    items: [
      '[장비 상세창 UI 정리 — 공격속도·치명타 내부 배치 & "세트:" 문구 제거] 무기 상세 팝업 바깥쪽에 크게 뜨던 공격 속도·치명타 확률을 내부 스탯 박스 안쪽(공격력 바로 아래)으로 깔끔하게 같은 글씨 크기로 넣고, 불필요한 "세트: ..." 안내 줄을 제거',
      '[장비 부가 능력치(힘·활력·민첩·재주·수완) 대폭 하향] 신규 획득 장비와 기존 보유 장비 전체의 부가 스탯 수치를 기존 대비 약 25% 수준으로 대폭 낮춰 인플레이션을 억제 (예: Lv.15 희귀 장비 +14 → +3~4)',
      '[레벨당 특성 포인트 2pt로 조정 & 능력치 상승폭 절반 하향] 레벨업 시 지급되는 특성 포인트를 3pt → 2pt로 조정(기존 캐릭터 총 포인트 자동 재보정)하고, 5대 특성(힘·활력·민첩·재주·수완)의 포인트당 능력치 상승 효율을 모두 절반으로 하향 및 설명 텍스트 동기화'
    ]
  };
  const v2_1_55Note = {
    version: 'v2.1.55',
    date: '2026-12-07',
    items: [
      '[대장간 무기·방어구·장신구 아이콘 겹침 완전 수정] 강화 중앙 원형 슬롯 및 하단 보유 장비 타일에서 구형 이모지(🗡️·👕·👖·🪖·👢·💍)와 PNG 이미지가 양옆으로 겹쳐 깨지던 문제를 수정해, 오직 깔끔한 장비 PNG 이미지와 정돈된 모서리 배지(착용/+N/Lv.N)만 정중앙에 표시되도록 교정',
      '[2층 2-2 던전 제거] 2층 공략을 깔끔하게 [2-1 던전 (붉은 협곡 고블린 요새)] → [2층 보스] 2단계 구조로 복원 (3D 고블린 협곡·망루·보스 해골 성소 필드는 그대로 유지)',
      '[아인크라드 상향식 탑(맨 아래 1층 → 위로 공략) & 미개방 층 비밀·잠금 처리] 층 공략 창이 맨 아래 1층부터 위로 올라가며 스크롤하도록 역순 배치하고(입장 시 1층/현재 공략층으로 자동 스크롤), 아직 해금되지 않은 상위 층은 보스 이미지·몬스터 이름·지형명을 모두 ??? 비밀 잠금 카드로 가려 스포일러를 차단'
    ]
  };
  const v2_1_54_1Note = {
    version: 'v2.1.54.1',
    date: '2026-12-07',
    items: [
      '[긴급 핫픽스 — 캐릭터 선택 빈 화면 오류 수정] v2.1.54에서 UI 감시 코드(sanitizePureBladeUiRoot)가 파일 상단에서 save·REMOVED_CONSUMABLE_NAMES·DUEL_AI_DIFFICULTIES 선언보다 먼저 실행되며 발생하던 초기화 순서 오류(ReferenceError)를 수정해, 감시 로직을 모든 변수 초기화 이후(파일 하단)로 이동하고 예외 보호(try/catch)를 적용 — 기존 캐릭터 데이터 손실 없이 즉시 정상 로딩됨'
    ]
  };
  const v2_1_54Note = {
    version: 'v2.1.54',
    date: '2026-12-07',
    items: [
      '[대장장이 강화 중앙 무기·장비 이미지 복구] 리즈벳의 대장간 강화 화면 중앙 모루 원형 슬롯에 기본 대체 아이콘만 뜨던 문제를 수정해 선택한 무기·장비의 실제 고화질 PNG(쌍검·대검·레이피어·단검·한손검·검방·방어구)가 선명하게 표시되도록 수정',
      '[마법 공격력 완전 삭제 & 공격력 단일 통일] 대장간·인벤토리·상점·결투장 전 구간에서 띄어쓰기 포함 "마법 공격력" 행을 완전히 제거하고 "물리 공격력 · 물공" 명칭을 모두 "공격력"으로 통일',
      '[무기별 공격 속도 & 치명타 확률 표시 및 강화 연동] 모든 무기의 고유 공격 속도(초당 타수)와 치명타 확률이 대장간 강화창 및 장비 상세창에 표시되며, 무기 강화(+1)마다 공격력뿐 아니라 공격 속도 +2.5% · 치명타 확률 +1.5%가 함께 상승하고 실제 전투 능력치에도 즉시 반영되도록 업그레이드',
      '[결투장 종료 후 마을 잔존 필드 수정] 결투장을 마치고 거점 마을로 돌아왔을 때 천공 결투장 3D 바닥과 기둥이 마을에 겹쳐 남아 있던 문제를 수정해 마을 복귀 시 모든 전투 필드가 깔끔하게 정리되도록 해결'
    ]
  };
  const v2_1_53Note = {
    version: 'v2.1.53',
    date: '2026-12-07',
    items: [
      '[결투장 AI 난이도 하 · 중 · 상 시스템 도입] 결투장 AI 탭에서 [하(초급) · 중(숙련) · 상(최강)] 난이도를 선택할 수 있으며, 난이도에 따라 AI의 반응형 회피·정면 가드(무기/방패 발광)·패링 반격(0.3초 경직)·스킬 활용 빈도·이동 속도·측후방 가드 파훼(상 난이도 전용)가 완전히 달라지도록 구현',
      '[2층 신규 던전 "2-2 고블린 요새" 추가] 2층에 2-1(붉은 협곡 초입) → 2-2(붉은 협곡 심부 · 고블린 요새) → 2층 보스 3단계 공략 루트를 신설하고, 정예 쌍검 고블린과 고블린 암살 부대장(높은 경험치·콜·강화석 보상)을 배치',
      '[2층 전용 고블린 협곡 3D 필드 신설 (js/floor2.js)] 2-1 · 2-2 · 2층 보스 전용으로 붉은 사암 협곡 절벽·고블린 목책 바리케이드·망루·펄럭이는 부족 깃발·흔들리는 횃불·보스 전용 거대 해골 아치 성소·떠오르는 불씨 파티클이 어우러진 3D 고블린 필드를 신규 제작'
    ]
  };
  const v2_1_52Note = {
    version: 'v2.1.52',
    date: '2026-12-07',
    items: [
      '[AI 봇 구형 무기("무기" 표기 · 맨손) 완전 차단] WEAPON_TYPES에서 비활성 구형 무기 키를 전부 정리하고, 결투장 로비·전투·3D 모델 생성 전 구간에 6종 도검 자동 정규화(resolveActiveBladeWeaponId)를 적용해 AI 봇이 더 이상 "무기"로 표기되거나 맨손으로 등장하지 않도록 수정',
      '[결투장 AI & AI 동료 전용 SAO 소드 스킬 발동 구현] 결투장 AI 도전자와 던전·보스 AI 동료(클라인·아스나·시리카)가 자신이 든 무기의 실제 소드 스킬을 3D 전용 모션·무기 발광·SAO 검광 임팩트·스킬명 콜아웃과 함께 사용하도록 업그레이드 (결투 AI 스킬도 가드·패링으로 받아치기 가능)',
      '[시스템 메뉴창(#modal-party) 4개 탭 크기 단일 고정 & 로그아웃 아이콘 수정] 프로필·랭킹·설정·로그아웃 탭을 전환할 때 창 크기가 늘어나거나 줄어들지 않도록 고정 높이(76dvh/최대 580px)와 내부 스크롤 구조로 통일하고, 안드로이드에서 깨져 보이던 로그아웃 전원 기호를 황금 파워 SVG 아이콘으로 교체'
    ]
  };
  const v2_1_51Note = {
    version: 'v2.1.51',
    date: '2026-12-06',
    items: [
      '[상점 창 크기 단일 고정 통합] 상점 내 5개 탭(소모품·성장·특가·펫 뽑기·편의/교환)을 전환할 때마다 창 폭과 높이가 줄어들거나 늘어나던 문제를 해결해 하나의 고정 크기(폭 94vw/최대 480px · 높이 82dvh/최대 660px)와 내부 스크롤 구조로 통일하고, 소모품 탭의 [능력치 버프 포션] 잔여 하위 탭도 정리',
      '[결투장 전 스킬 SAO 임팩트 & 연타 동기화 복구] 결투장에서 조기 분기로 인해 모든 무기 스킬 이펙트가 생략되던 문제를 수정해 던전·보스전과 똑같이 30종 전 스킬의 3D 검광·초승달 회오리·연속 찌르기·충격파·순차 다단 히트가 결투장에서도 100% 출력되도록 개선',
      '[가드·패링 정면 방향 판정 적용] 가드는 캐릭터가 바라보는 정면 부채꼴(전방 120°)에서 들어오는 공격만 방어·패링하도록 변경 — 측면이나 후방에서 피격 시에는 가드가 적용되지 않고 정상 데미지가 그대로 들어옴'
    ]
  };
  const v2_1_50_3Note = {
    version: 'v2.1.50.3',
    date: '2026-12-06',
    items: [
      '[UI 핫픽스 1 — 퀵메뉴 토글 화살표 크기 유지] 퀵메뉴 버튼을 한 번 누른 뒤 화살표가 작은 특수문자(‹ / ›)로 바뀌어 쪼그라들던 문제를 수정해 처음과 동일한 선명한 < / > 크기로 항상 유지되도록 개선',
      '[UI 핫픽스 2 — 던전(층 공략) 닫기 버튼 찌그러짐 수정] 모달 헤더의 닫기 버튼(.close-modal)에 고정 정원 크기(32px × 32px)와 flex-shrink: 0을 적용해 아인크라드 1~100층 선택창 등 모든 모달에서 닫기 버튼이 타원형으로 찌그러지지 않도록 교정',
      '[설정 탭 정리] 설정 탭의 [세이브 백업 복사] · [세이브 불러오기] 버튼을 제거해 화면을 깔끔하게 정리'
    ]
  };
  const v2_1_50_2Note = {
    version: 'v2.1.50.2',
    date: '2026-12-06',
    items: [
      '[검사_17 데이터 원클릭 복구 도구 추가] v2.1.50 초기화 오류로 덮어씌워진 기존 캐릭터를 즉시 복구할 수 있도록 [메뉴(≡) → 설정 → 테스트 지원 도구]에 [🛠️ 검사_17 (Lv.29 · 5층 · 재화/재료/장비) 데이터 복구] 버튼 추가 (COL 51,731 · 강화석 460 · 루비 1,468 · 1~5층 제작 재료 · 포션/선물상자 49개 · 룬 골렘+1 · 6종 무기 및 코볼트 세트 · 특성 87pt/29SP 즉시 복원)',
      '[세이브 자동 안전 백업 & 수동 복사/불러오기 추가] 앞으로 어떤 업데이트에서도 데이터가 덮어씌워지지 않도록 최고 진행도 자동 백업(localStorage 이중 보존)과 [💾 세이브 백업 복사] · [📥 세이브 불러오기] 기능 탑재'
    ]
  };
  const v2_1_50_1Note = {
    version: 'v2.1.50.1',
    date: '2026-12-06',
    items: [
      '[긴급 핫픽스 1 — 세이브 데이터 로드 복구] v2.1.50에서 MAX_BAG_CAPACITY 상수가 loadAccount() 호출보다 아래에 선언되어 발생하던 초기화 순서 오류(TDZ)와 hydrateCharacter 스코프 오류를 수정해 기존 로컬/클라우드 캐릭터 데이터가 즉시 정상 복구되도록 해결',
      '[긴급 핫픽스 2 — 상점 열리지 않음 오류 수정] CONSUMABLE_ITEMS에서 마나·버프 포션 키를 직접 delete하면서 shop.js 렌더링이 멈추던 문제와 상점 거래(merchantDeals) 내 구형 무기(지팡이·둔기) 미이관 문제를 수정해 상점이 정상 개방되고 마나·버프 상품만 UI에서 깔끔하게 숨겨지도록 개선'
    ]
  };
  const v2_1_50Note = {
    version: 'v2.1.50',
    date: '2026-12-06',
    items: [
      '[선택 분해 확인 팝업 추가] 장비 분해 탭에서 다중 선택 후 [선택 분해 (N개)] 버튼을 누르면 "선택한 장비 N개를 정말 분해하시겠습니까?" 확인 팝업이 먼저 뜨도록 안전장치 추가',
      '[등급별 정리 / 창고정리 소형 버튼 추가] 인벤토리 장비·분해·창고 상단 바에 작고 깔끔한 [등급정리] · [창고정리] 버튼을 추가해 터치 한 번으로 유일한→전설→영웅→희귀→고급→일반→초라한(동일 등급 시 레벨·강화 높은 순)으로 즉시 정렬',
      '[인벤토리 "장비" 명칭 단순화 & 70칸 초과 자동 창고 보관] "던전 장비 (무기 · 방어구 · 목걸이 · 반지)" 헤더를 깔끔하게 "장비"로 축약하고, 가방 최대치(70칸)를 초과해 획득한 장비(드랍·제작·상자·기존 초과분 포함)가 자동으로 창고에 보관되도록 구현'
    ]
  };
  const v2_1_49_1Note = {
    version: 'v2.1.49.1',
    date: '2026-12-06',
    items: [
      '[핫픽스 1 — SAO 퀵메뉴 3×3 비율·배경 프레임 수정] 헤더가 첫 번째 칸을 밀어 4줄로 늘어지고 배경 패널이 투명해지던 DOM 중첩 오류를 수정해, 컴팩트한 3×3 정사각 비율(폭 208px)의 반투명 프로스트 글라스 패널 안에 헤더와 9개 메달리온 아이콘이 깔끔하게 정렬되도록 개선',
      '[핫픽스 2 — 기존 포션 PNG 아이콘 원복 & 최상급 포션 깨짐 수정] 인벤토리·상점·퀵슬롯의 기존 HP 포션 PNG(하급·중급·상급)가 초록 플라스크로 바뀌지 않도록 보호하고, 복합 이모지(❤️‍🔥)가 쪼개져 하트+불꽃 2개로 나오던 HP최상급 포션에 전용 루비-골드 크리스탈 엘릭서 병 아이콘을 적용'
    ]
  };
  const v2_1_49Note = {
    version: 'v2.1.49',
    date: '2026-12-06',
    items: [
      '[전 화면 SAO 아인크라드 홀로그램 UI 전면 리뉴얼] 리즈벳의 대장간(장비 제작·강화)을 비롯해 인벤토리·상점·길드·퀘스트·층 공략·파티·결투장·패치노트·결과창·상단 재화 HUD·하단 퀘스트 바까지 옛날 단색 보라/사각 UI를 프로스트 홀로그램 글라스 + 실버 메탈 헤어라인 프레임 + SAO 앰버 골드·시안 포인트 테마로 전면 통일',
      '[28종 전용 SAO 벡터 아이콘 엔진 탑재] 대장간 1F~5F 전용 제작 재료 5종(코볼트 정수·고블린 톱니·맹독 바이알·화염 결정·빙결 빙정)과 제작/강화/랜덤 큐브/무기/방패/콜 코인/강화석/루비/스크롤/보상 상자 등 게임 전체의 투박한 기본 이모지를 고화질 SAO 벡터 SVG 아이콘으로 자동 업그레이드'
    ]
  };
  const v2_1_48Note = {
    version: 'v2.1.48',
    date: '2026-12-06',
    items: [
      '[SAO 아인크라드 스타일 빠른 메뉴 UI & 9종 전용 메달리온 아이콘 전면 리뉴얼] 기존 이모지 기반 4+4+1 빠른 메뉴를 SAO 특유의 프로스트 홀로그램 패널(AINCRAD SYSTEM MENU 헤더·실버 메탈 더블 프레임·우측 연결 포인터)과 균형 잡힌 3×3 그리드로 전면 개편',
      '[9종 고화질 벡터 SAO 아이콘 & 플로팅 오브 토글] 층 공략(아인크라드 첨탑)·파티모집·결투장·인벤토리·스킬·대장간·상점(콜 코인)·길드 문장·퀘스트 스크롤 9종을 이중 원형 메달리온 벡터 아이콘으로 새로 제작하고, 우측 토글 버튼도 열림 시 SAO 앰버 골드로 빛나는 플로팅 오브 탭(바깥 터치 시 자동 닫힘 지원)으로 업그레이드'
    ]
  };
  const v2_1_47_1Note = {
    version: 'v2.1.47.1',
    date: '2026-12-06',
    items: [
      '[핫픽스 1 — 마을 복귀 시 가드 버튼 잔존 & 글자 치우침 수정] 던전·보스전 종료 후 마을(town-move-only)로 복귀할 때 가드 버튼(#btn-guard)이 화면에 남던 문제와 "가드" 라벨이 좌측으로 밀리던 CSS 충돌을 수정',
      '[핫픽스 2 — 무기 스킬 2번 슬롯 장착 버튼 복구] 버프/퀵슬롯 정리 필터가 스킬 창(#modal-skills)의 "2번 슬롯 장착" 버튼까지 숨기던 문제를 수정해 모든 무기의 2번 스킬 장착이 정상 작동하도록 복구',
      '[핫픽스 3 — 인벤토리 Q1 포션 퀵슬롯 이름 잘림 수정] 소모품 탭의 전투 퀵슬롯(Q1) 카드를 1칸 전체 너비로 넓혀 "H..."처럼 잘리던 포션 이름(HP중급 등)이 온전히 표시되도록 개선'
    ]
  };
  const v2_1_47Note = {
    version: 'v2.1.47',
    date: '2026-12-06',
    items: [
      '[일시적 능력치 버프 포션 삭제 & 포션칸 1칸 통합] 힘·활력·민첩 등 모든 일시적 버프 포션을 상점·드랍·인벤토리·퀵슬롯에서 완전히 제거하고, 전투 포션 퀵슬롯을 HP 회복 포션 전용 1칸으로 정리',
      '[전 직업 공용 기본스킬 "가드(홀드 2초) & 패링" 추가] 스킬 버튼보다 살짝 작은 전용 가드 버튼(#btn-guard · PC 단축키 F 홀드)을 항시 자동 장착으로 추가 — 꾹 누르고 있는 동안 최대 2초간 이동 입력을 눌러도 움직이지 않고 제자리에서 검(검방패는 방패, 이도류는 쌍검)에서만 빛을 내뿜으며 방어 자세를 유지(피해 75% 경감, 손을 떼면 즉시 해제)하며, 피격 타이밍에 맞춰 누르면 "⚡ PARRY!"가 발동해 피해를 0으로 막고 공격한 적을 0.3초 경직시킴',
      '[스킬 시전 중 다른 스킬 중첩 사용 차단] 스킬 동작이 진행 중(skillLockTimer)일 때 다른 스킬 버튼이나 가드가 끼어들지 못하도록 완전 차단'
    ]
  };
  const v2_1_46Note = {
    version: 'v2.1.46',
    date: '2026-12-05',
    items: [
      '[지팡이·둔기/도끼·마법(마공)·의지(WIL) 전면 삭제 — 순수 6대 도검 액션 개편] 지팡이·둔기/도끼 무기군과 마공·의지(WIL)·마법 세트 드랍을 게임 전체에서 완전히 제거하고 6종 무기(검방·한손검·레이피어·단검·대검·이도류 3×2 그리드)와 5대 능력치(힘·활력·민첩·재주·수완) 체제로 정리 — 기존 세이브의 의지 투자 포인트는 자동 환불, 지팡이→한손검·둔기→대검으로 손실 없이 자동 이관(AI 시리카도 원작에 맞춰 단검 장착)',
      '[이도류 "더블 서큘러" 초반 범위 조정] 초반 주력기에 맞게 돌진 거리(+1.48m)와 회전 베기 판정·이펙트 반경(2.45m · 2.80m)을 컴팩트하고 깔끔하게 축소',
      '[이도류 "팬텀 러시" 완전 리뉴얼 — 그림자 일섬 & 지연 잔상 폭파] 기존의 지그재그 돌진을 전면 폐기하고 ① 웅크린 그림자 준비 → ② 적을 단숨에 꿰뚫는 보라·시안 관통 섬광 돌진(1타·22%) → ③ 180° 배후 역회전 초승달 교차 절단(2타·26%) → ④ 공중 복귀와 동시에 지나온 궤적에 3중 X+수평 잔상 일섬이 지연 폭파(3타·52%)하는 세련된 암살 오의로 재탄생'
    ]
  };
  const v2_1_45Note = {
    version: 'v2.1.45',
    date: '2026-12-05',
    items: [
      '[모든 회전 참격 & 충격파 이펙트 날카로운 SAO 초승달 칼날로 전면 리뉴얼] 뭉툭한 단색 도넛 조각처럼 보이던 기존 회전 이펙트(spawnSlashArc)를 양끝이 바늘처럼 뾰족하게 가늘어지는 3D 나선 초승달 지오메트리 + 고대비 애니메 속도선 텍스처 + 순백 발광 칼날 코어 + 외곽 잔상 리본의 3중 레이어 구조로 교체하고, 바닥 충격파(spawnSkillWave) 역시 얇고 선명한 네온 림 링으로 세련되게 개선',
      '[회전 스킬 4종(혈영 난무 · 사이클론 블레이드 · 광전사 회전 · 더블 서큘러) 입체 회오리 강화] 각 회전 박자마다 서로 다른 높이·각도로 교차하는 2색 초승달 회오리와 외곽에서 튀어나가는 날카로운 접선 검광 섬광을 추가해 밝은 초원에서도 선명하고 날카로운 타격감 구현'
    ]
  };
  const v2_1_44Note = {
    version: 'v2.1.44',
    date: '2026-12-05',
    items: [
      '[검방패 남은 2종 완성: 실드 배시 · 이지스 카운터] 실드 배시는 왼손 방패만 빛나며 몸을 실어 밀어치는 전용 방패 돌진 모션·충격파 벽·몬스터 밀어내기로 업그레이드했고, 이지스 카운터는 황금 이지스 방어 충격파(6초 보호막) → 사선 반격 올려베기 → 5.6m 백금·황금 관통 반격 빔 3연타 오의로 전면 리뉴얼',
      '[둔기/도끼 4종 전 스킬 SAO 전용 모션 & 임팩트 완성] 스컬 크러셔(수직 파쇄 강타 + 3갈래 파편 여진) · 지진 강타(공중 도약 강타 + 3중 용암 지진파 + 6초 파티 보호막 + 넉백) · 광전사 회전(720° 2회전 화염 폭풍 + 수평 강타 피니시) · 타이탄 브레이커(천둥 도약 → 7.5m 초대형 황금 낙뢰 기둥 + 8방향 뇌전 균열 대폭발) 적용으로 전 무기 8종 SAO 모션 작업 완료'
    ]
  };
  const v2_1_43Note = {
    version: 'v2.1.43',
    date: '2026-12-05',
    items: [
      '[전 무기 스킬 능력치 해금 제한 해제] 모든 8종 무기의 전체 스킬을 능력치 투자 조건 없이 즉시 자유롭게 장착·강화할 수 있도록 해제 (특성 초기화 시에도 스킬이 빠지지 않으며, 추후 스위치 한 줄로 재활성화 가능)',
      '[히든 무기 "이도류" 즉시 활성화] 이도류 무기군과 5종 전용 스킬(더블 서큘러·엔드 리볼버·팬텀 러시·스타버스트 스트림·디 이클립스)을 즉시 개방하고, 드랍·대장간 및 테스트 도구 [무기 8종 체험 지급]에 이도류를 포함해 바로 장착·테스트할 수 있도록 반영'
    ]
  };
  const v2_1_42Note = {
    version: 'v2.1.42',
    date: '2026-12-05',
    items: [
      '[단검 · 대검 · 지팡이 · 이도류 4대 무기 20종 스킬 SAO 전면 리뉴얼 & 신규 스킬 4종 추가] 각 무기마다 SAO 원작 감성의 신규 스킬 1종과 전용 일러스트 아이콘(rapid_bite.png · cascade.png · starlight_rain.png · end_revolver.png)을 추가해 모두 5스킬 체제로 통일',
      '[단검 5종] 그림자 습격(2연타 기습) · 맹독 송곳니(에메랄드 3연격) · NEW 래피드 바이트(6연속 고속 단검 찌르기) · 혈영 난무(720° 2회전 4연타 폭풍) · 팬텀 암살(순차 X 각인 → 붉은·보라 X 대폭발)',
      '[대검 5종] 애벌랜치 클리브(빙결 수직 강타) · 사이클론 블레이드(720° 대검 2회전) · NEW 캐스케이드(청광 올려베기 도약 → 황금 대지 강타 2연격) · 대지 가르기(도약 내리꽂기 → 5갈래 용암 균열) · 크림슨 처형(화염 수평 휩쓸기 → 도약 홍련 단두 참격)',
      '[지팡이 5종] 아케인 볼트(마법진 3연속 자수정 창) · 메테오 버스트(부유 영창 → 대운석 낙하 & 대폭발) · 성스러운 치유(부유 성광 돔 & 빛기둥) · 아케인 보호막(8초 지속 결계 돔 + 고출력 마력파) · NEW 스타라이트 레인(천공 부유 → 6발 성광 유성우 + 7타 중앙 초대형 빛기둥)',
      '[이도류 5종] 더블 서큘러(쌍검 2연속 360° 회전) · NEW 엔드 리볼버(교차 2연격 → 공중 360° 쌍검 내려찍기) · 팬텀 러시(3단 지그재그 번개 돌진) · 스타버스트 스트림(전설의 16연격 쌍검 난무 & 16타 X-스타버스트 폭발) · 디 이클립스(일식 코로나 돔 + 27연격 초광속 난무 + 540° 회전 대폭발)'
    ]
  };
  const v2_1_41Note = {
    version: 'v2.1.41',
    date: '2026-12-05',
    items: [
      '[레이피어 4번째 신규 스킬 추가: 루미너스 스팅 (Luminous Sting)] 스타 스플래시 바로 앞 자리에 전용 일러스트 아이콘(assets/skills/luminous_sting.png)과 함께 10연격 순수 찌르기 스킬 추가 (해금 조건: 민첩 22 · 재주 18 · 레이피어 총 5스킬)',
      '[루미너스 스팅 전용 모션 & 10연타 관통 임팩트] ① 살짝 뒤로 물러나(-0.68m) 낮게 웅크리며 검끝에 핑크·마젠타 기운을 모으는 기 모으기 동작(0.00~0.34s) → ② 내장 찌르기 모션(Spear_Thrust)을 0.104초 간격으로 10회 연속 초고속 재생하며 전방으로 파고들어 10발의 직선 관통 광선(1~9타 각 7.5% → 10타 피니시 6.4m 대형 관통 빔·장거리 잔상·이중 충격파 32.5%)을 퍼붓는 SAO 섬광 연격 구현'
    ]
  };
  const v2_1_40Note = {
    version: 'v2.1.40',
    date: '2026-12-05',
    items: [
      '[레이피어 최상급 오의 "스타 스플래시" 화려한 3막 모션 & 5각 별(★) 폭발 임팩트 구현] ① 초반 쿼드러플 페인 방식의 초고속 4연속 찌르기(Spear_Thrust 4회·0.44s) → ② 좌우·대각선으로 크게 파고들며 허공에 거대한 5각 별(★)을 5획으로 순차 그려내는 와이드 스텝 난무(0.44~1.14s) → ③ 완성된 별의 정중앙을 꿰뚫으며 8방향 성광 폭발("파악~!")·장거리 별빛 잔상·5꼭짓점 스파크·3중 충격파가 한꺼번에 터지는 SAO 오의 연출 적용'
    ]
  };
  const v2_1_39Note = {
    version: 'v2.1.39',
    date: '2026-12-05',
    items: [
      '[레이피어 "쿼드러플 페인" 4연속 찌르기 초고속화 (2배속)] 4회 연속 찌르기 모션(Spear_Thrust)의 배속 상한(maxSpeed 28.0)과 주기 하한을 해제해 전체 시전 시간을 0.96초 → 0.48초(1타당 0.12초)로 2배 빠르게 가속하고, 4연타 광선·타격 타이밍(0.03s → 0.15s → 0.27s → 0.39s)까지 섬광처럼 1:1 재동기화'
    ]
  };
  const v2_1_38Note = {
    version: 'v2.1.38',
    date: '2026-12-05',
    items: [
      '[레이피어 "쿼드러플 페인" 4연속 찌르기 모션 & 순차 임팩트 구현] 내장 찌르기 모션(Spear_Thrust)을 0.24초 템포로 4회 연속 재생(총 0.96초)하면서 매 찌르기마다 전진 펜싱 스텝을 연동하고, 각 찌르기 모션 타이밍에 맞춰 4개의 로즈핑크·마젠타 관통 광선과 4연타 판정(20%→22%→24%→34% 피니시 대형 관통 빔·잔상·이중 충격파)이 한 번씩 순서대로 터지도록 정밀 동기화'
    ]
  };
  const v2_1_37Note = {
    version: 'v2.1.37',
    date: '2026-12-05',
    items: [
      '[검방패 "수호의 성역" 전면 리뉴얼 — 7초 지속 보호막 · 15초 쿨타임 · 성역 밖 광역 넉백] 보호막에 7초 지속시간(만료 시 자동 소멸·HUD 남은 초 표시)을 부여하고 쿨타임을 15초로 조정했으며, 방패 전개 모션과 함께 성역(4.0m) 안의 주변 몬스터와 보스를 실제 물리 넉백(포물선 비산 + 공격 캔슬)으로 성역 범위 밖으로 시원하게 날려버리도록 구현',
      '[파티원 체력바 보호막 시각화] 보호막이 적용되면 내 체력바뿐 아니라 좌측 SAO 파티원(AI·온라인) 체력바에도 푸른 시안 보호막 게이지와 빛나는 외곽선 테두리가 실시간으로 표시되도록 개선'
    ]
  };
  const v2_1_36Note = {
    version: 'v2.1.36',
    date: '2026-12-05',
    items: [
      '[검방패 2번째 신규 스킬 추가: 하울 (Howl)] 방패를 높이 들고 기합을 내질러 주변 모든 몬스터와 보스의 헤이트를 끌어당겨 자신에게 어그로를 고정(8초~12초, 스킬 레벨 비례)시키는 탱커 전용 도발기 추가 (전용 아이콘 assets/skills/howl.png 포함 · 해금 조건: 활력 6 · 수완 4 · 검방패 총 5스킬)',
      '[하울 전용 모션 & 화염 포효 임팩트] 왼손 방패만 주황·붉은 투기로 점화되며 낮게 힘을 모은 뒤 방패를 높이 치켜들고 포효하는 전용 모션과 3중 화염 음파·상승 투기 기둥·방패 파동·보스/몬스터 도발 고정 판정(tauntLockTimer) 구현'
    ]
  };
  const v2_1_35Note = {
    version: 'v2.1.35',
    date: '2026-12-05',
    items: [
      '[검방패 2번째 신규 스킬 추가: 선라이트 슬랜트 (Sunlight Slant)] 한손검&방패 2번 자리에 전용 일러스트 아이콘(assets/skills/sunlight_slant.png)과 함께 신규 사선 참격 스킬 추가(해금 조건: 힘 8 · 활력 5 · 검방패 총 4스킬)',
      '[선라이트 슬랜트 전용 모션 & 노란 검광 임팩트] 방패가 아닌 오른손 검만 눈부신 노란 빛으로 점화되며, 몸을 오른쪽으로 살짝 비틀어 힘을 모은 뒤 전방으로 강하게 몸통을 돌리며 오른쪽 위 → 왼쪽 아래로 내려긋는 묵직한 사선 참격 광선·잔상·황금 이중 충격파 구현'
    ]
  };
  const v2_1_34Note = {
    version: 'v2.1.34',
    date: '2026-12-05',
    items: [
      '[한손검 최상급 오의 "노바 어센션" 10연격 모션 & 회전 피니시 구현] SAO 원작에 맞춰 ① 1~4타 고속 교차 4연격 → ② 5~8타 가속 난무 4연격 → ③ 9타 공중 도약 어센션 올려베기 → ④ 10타 피니시 고속 540° 몸 회전 참격(360° 이중 회전 호 + 황금·시안 6갈래 노바 성광 폭발 + 상승 빛기둥 + 3중 충격파)까지 10연타 전 타격을 모션과 1:1 정밀 동기화'
    ]
  };
  const v2_1_33Note = {
    version: 'v2.1.33',
    date: '2026-12-05',
    items: [
      '[한손검 4번 스킬 개명 및 전면 리뉴얼: 보팔 스트라이크 → 샤프 네일 (3연격)] 붉은 검광을 두른 SAO 원작 3연격 소드 스킬 "샤프 네일"로 개편(기존 강화 레벨·세이브·아이콘 100% 유지)',
      '[샤프 네일 전용 3연격 모션 & 붉은 검광 임팩트] ① 우하단에서 좌상단으로 낮게 베어올리는 제 1격(26%) → ② 좌에서 우로 강하게 후려치는 수평 제 2격(28%) → ③ 우상단에서 좌하단으로 날카롭게 베어내리는 제 3격 피니시(46% + 붉은 전격 잔상·이중 충격파)를 모션과 한 획씩 정밀 동기화'
    ]
  };
  const v2_1_32Note = {
    version: 'v2.1.32',
    date: '2026-12-04',
    items: [
      '[호리존탈 스퀘어 후반 주력기급 대폭 강화 — 대형 모션 & 4방향 동시 폭발 # 잔상] 각 획의 전진 돌진 폭을 +2.85~3.55m·좌우 ±0.95m 스텝으로 2배 이상 키워 역동적인 4연속 왕복 참격 모션을 구현하고, 마름모(◇) 이펙트·타격 범위(4.45m)를 대폭 확대',
      '[4타 직후 4방향 동시 폭발 & 길게 뻗는 잔상] 4타가 끝나는 순간 사각형의 4변이 동시에 양방향으로 길게 뻗어 터지며(약 8.4m # 형태) 푸른 전격 잔상이 1.65초간 여운 있게 남도록 연출하고, 동시 다중 이펙트에서도 끊기지 않도록 VFX 풀 용량을 확장'
    ]
  };
  const v2_1_31Note = {
    version: 'v2.1.31',
    date: '2026-12-04',
    items: [
      '[호리존탈 스퀘어 4연속 전진 돌진·복귀 모션 강화] 4개의 마름모(◇) 획을 그을 때마다 캐릭터 몸이 전방(+1.38~1.65m)으로 빠르게 파고들어 베고 즉시 제자리로 돌아오는 왕복 돌진 스텝(전진 숙임·측면 위빙·발밑 스파크 포함)을 적용해 박진감 있는 SAO 연격 모션으로 업그레이드'
    ]
  };
  const v2130Note = {
    version: 'v2.1.30',
    date: '2026-12-04',
    items: [
      '[한손검 호리존탈 스퀘어 전용 4연격 모션 & 순차 마름모(◇) 임팩트] 오른손 검이 푸른 시안 빛으로 점화되며 ① 우측→상단(1획·22%) → ② 상단→좌측(2획·22%) → ③ 좌측→하단(3획·24%) → ④ 하단→우측 피니시(4획·32% + 충격파) 순서로 4번의 연속 참격 모션에 맞춰 마름모(◇)가 한 획씩 완성되고, 4변이 모두 빛난 뒤 함께 소멸하도록 정밀 구현'
    ]
  };
  const v2129Note = {
    version: 'v2.1.29',
    date: '2026-12-04',
    items: [
      '[버티컬 아크 모션 중복/과다 휘두름 버그 수정] ① 스킬 시전 중 직전 평타 모션 잔상·평타 홀드/연타 끼어들기를 완전 차단(skillLockTimer)하고, ② 매 프레임 본 회전값 누적 및 Idle 가중치 0 버그를 수정해 정확히 "우상단 사선 내려베기(\) → 꼭짓점 유지 → 좌상단 올려치기(/)" 2획만 깔끔하게 동작하도록 교정',
      '[한손검 1번 스킬 명칭 변경] 기존 "소닉 리프"를 SAO 원작 고속 돌진 베기에 맞는 "레이지 스파이크"로 개명 (기존 강화 레벨·세이브·아이콘 100% 유지)'
    ]
  };
  const v2128Note = {
    version: 'v2.1.28',
    date: '2026-12-04',
    items: [
      '[버티컬 아크 → 한손검 이전 (무기별 스킬 개수 가변화)] 버티컬 아크를 검방패에서 한손검의 2번째 스킬(소닉 리프 바로 다음, 해금 조건: 힘 8 · 민첩 5)로 이전해 검방패 3스킬 · 한손검 5스킬 구조로 개편',
      '[버티컬 아크 전용 2연격 모션 & 순차 V 임팩트 정밀 동기화] 기존 클립과 충돌 없도록 전용 3단계 V-슬래시 모션(우측 상단 치켜들기 → 사선 내려베기 → 하단 꼭짓점 전환 → 사선 올려치기)으로 전면 교체하고, 1획 내려베기 광선이 먼저 그려져 유지된 뒤 0.34초 후 올려치기 모션에 맞춰 2획 광선이 꼭짓점에서 위로 뻗으며 V자가 완성되도록 타이밍·각도를 정밀 조정'
    ]
  };
  const v2127Note = {
    version: 'v2.1.27',
    date: '2026-12-04',
    items: [
      '[검방패 버티컬 아크 전용 V자 2연격 모션 & 한 획씩 그려지는 임팩트] 오른손 검만 푸르게 점화되며 ① 1획(우상단 → 중앙 하단 내려베기) 모션에 맞춰 첫 번째 광선 획(\)과 나선 고리가 검끝을 따라 그려지며 1타(45%) 적중 → ② 2획(중앙 하단 꼭짓점 → 좌상단 올려베기) 모션에 맞춰 두 번째 광선 획(/)이 그려져 완전한 V자를 완성하며 2타 피니시(55%)가 터지도록 정밀 구현'
    ]
  };
  const v2126Note = {
    version: 'v2.1.26',
    date: '2026-12-04',
    items: [
      '[스킬창 특성 투자 버튼 제거 & 해금 요구치 상향] 잠긴 스킬 카드의 "📊 특성 투자" 버튼을 제거해 UI를 깔끔하게 정리하고, 2~4번 스킬의 능력치 요구치를 성장 구간에 맞게 대폭 상향(2번 합 16~20 · 3번 합 32~36 · 4번 합 50~56)',
      '[전 무기 8종 · 32개 스킬 개별 전용 임팩트 & 부위별 발광 분리] 오른손 무기 발광과 왼손 방패/보조검 발광을 완전히 분리해 검방 실드 배시·수호의 성역은 왼손 방패만 빛나고 버티컬 아크는 오른손 검만 빛나도록 개선했으며, 모든 32개 스킬마다 방패 충격파 벽·신성 보호 돔·수직 참격·화염/빙결/번개/메테오/성광 X참격 등 서로 다른 전용 이펙트와 모션을 적용'
    ]
  };
  const v2125Note = {
    version: 'v2.1.25',
    date: '2026-12-04',
    items: [
      '[스킬 능력치 해금제 & 2번 슬롯 미장착 시작] 모든 무기의 1번 스킬만 기본 해금되고, 2~4번 스킬은 해당 무기에 맞는 투자 특성 능력치(예: 힘 12 · 민첩 20 등) 달성 시 자동 해금되도록 변경 — 무기 최초 장착 시 2번 슬롯은 비어 있으며, 특성 초기화·감소로 조건 미달 시 스킬이 다시 잠기고 장착 슬롯에서 자동 해제',
      '[한손검 소드 스킬 SAO 원작 임팩트 & 모션 적용] 한손검 스킬 시전 시 검신 발광 오라 점화와 함께, 소닉 리프 고속 슬라이드 돌진 + 푸른 광선 궤적·나선 바람 고리(원작 연출), 호리존탈 스퀘어 4각 마름모 광선, 보팔 스트라이크 심홍 관통 빔, 노바 어센션 성광 교차 참격 추가'
    ]
  };
  const v2124Note = {
    version: 'v2.1.24',
    date: '2026-12-04',
    items: [
      '[전 스킬 32종 + 회피 SAO 풍 일러스트 아이콘 전면 교체] 8종 무기 전체 32개 소드 스킬과 회피(대쉬)에 전용 일러스트 아이콘(assets/skills/*.png)을 적용하고, 스킬창 무기 탭·장착 슬롯·프리셋 및 전투 하단 공격/스킬1/스킬2/회피 버튼까지 모두 고화질 이미지로 리뉴얼',
      '[스킬 강화·장착 시 스크롤 튐(화면 올라감) 수정] 스킬 창에서 아래쪽 스킬을 강화(1 SP)하거나 1·2번 슬롯에 장착할 때 목록이 맨 위로 올라가던 버그를 수정해 현재 스크롤 위치를 그대로 유지'
    ]
  };
  const v2123Note = {
    version: 'v2.1.23',
    date: '2026-12-04',
    items: [
      '[전투 중 상단 토스트 알림 전면 제거] 은신 해제·무력화·2페이즈·웨이브·드랍 등 전투 중 화면 중앙 상단을 가리던 모든 팝업 알림을 비활성화해 쾌적한 전투 시야 확보',
      '[캐릭터 생성창 심플 리뉴얼] 상단에 "캐릭터 생성" 제목만 깔끔하게 표시하고 불필요한 설명·무기 목록·"키리토/유우키 모델" 문구를 제거해 3D 아바타 미리보기와 남자/여자 선택에만 집중하도록 개편',
      '[닉네임 6자 제한 & 특수문자 차단] 캐릭터 닉네임을 최대 6자 이내, 특수문자·공백을 제외한 한글·영문·숫자만 입력 가능하도록 실시간 필터 및 검증 적용'
    ]
  };
  const v2122Note = {
    version: 'v2.1.22',
    date: '2026-12-04',
    items: [
      '[팀 스킬 알림 팝업 제거] 전투 중 파티원(AI 포함)의 치유·보호막 스킬 발동 시 상단에 뜨던 알림창을 꺼서 화면 가림 해소(체력 회복·보호막 효과는 정상 적용)',
      '[저체력(50% 미만) 화면 테두리 붉은 경고 효과] 전투 중 내 HP가 50% 미만으로 떨어지면 0%에 가까워질수록 화면 가장자리가 점점 붉게 물들고, 25% 미만에서는 은은한 심장 박동 효과를 추가(화면 중앙은 완전 투명 유지로 보스 장판 회피 방해 없음)',
      '[보호막 수치 소수점 정리] 좌측 상단 HP 바의 보호막 수치(+7.25 등)를 깔끔한 정수로 표시되도록 수정'
    ]
  };
  const v2121Note = {
    version: 'v2.1.21',
    date: '2026-12-04',
    items: [
      '[상단 보스 체력바 위치 상향 & 시야 확보] 파티원 목록을 상단 바 밖으로 분리해 보스 체력바를 상단 바로 아래로 100px 이상 끌어올려 전투 시야 방해를 제거하고, STAGGER 텍스트 잘림도 함께 수정',
      '[SAO 원작 스타일 플레이어·파티원 통합 체력바 고도화] 반투명 실버그레이 플레이트·좌측 C자 노치·선명한 계단형 녹색 HP 바를 더 정교하게 다듬고, 모든 AI·온라인 파티원 체력바도 동일한 소아온 스타일로 통일',
      '[AI 파티원 3D 모델 전면 적용 & 중복 방지] 네모 도형이던 AI 파티원 3인(KLEIN·ASUNA·SILICA)을 플레이어 캐릭터 모델을 제외한 서로 겹치지 않는 3D 모델(클라인·유우키·도적·철갑 기사)로 교체',
      '[부활 시스템 삭제] 전투 중 부활 버튼과 자동 부활 로직을 제거'
    ]
  };
  const v2120Note = {
    version: 'v2.1.20',
    date: '2026-12-04',
    items: [
      '[상단 보스 총 체력바 단일화] 우측 ×4 배지와 4칸 표시를 제거하고, 상단 큰 보스 체력바가 보스 전체 체력(100% → 0%)을 한 번에 보여주어 다 깎이면 바로 처치되도록 직관화',
      '[좌측 상단 플레이어 SAO 원작 스타일 체력바 리뉴얼] 왼쪽 노치 브래킷 + 닉네임 + 소아온 특유의 우측 계단형 녹색(50% 이하 노랑 · 25% 이하 빨강) HP 바 + 하단 우측 "현재HP / 최대HP | LV: N" 통합 패널로 전면 개편',
      '[몬스터·보스 사거리 경계 미세 떨림(0.1mm) 수정] 사거리 경계에서 추격과 정지를 반복하며 미세하게 꿈틀거리던 현상을 이동 히스테리시스(정지·재추격 구간 분리) 및 부드러운 거리 보정으로 완전 해소'
    ]
  };
  const v2119Note = {
    version: 'v2.1.19',
    date: '2026-12-04',
    items: [
      '[MMO 스타일 보스 체력바 UI 전면 개편] 보스 HUD의 투박한 박스와 체력 숫자·속성·공명·노란색 알림창을 모두 제거하고, 메탈릭 원형 엠블럼 + "2F BOSS 그림자 고블린 암살자" 풀네임 + 선명한 네온 발광 메탈 프레임 체력바 + 슬림 무력화 게이지로 고급스럽게 리뉴얼',
      '[속성 · 공명 시스템 일괄 비활성화] 보스 HUD·장비·인벤토리·대장간·상점·펫·능력치 창·타워 목록·전투 텍스트의 모든 속성 표시와 공명 효과를 깔끔하게 제거'
    ]
  };
  const v2118Note = {
    version: 'v2.1.18',
    date: '2026-12-04',
    items: [
      '[2층 고블린 암살자 화력·공속·체력 상향] 기본 공격력 대폭 상향(90 → 146) 및 돌진 찌르기(1.48배)·3연속 찌르기(0.68×2 + 0.84배) 대미지 강화, 3연 찌르기 시전·연타 속도 약 22% 가속, 2층 보스 체력 약 25% 상향(타 층 보스 체력도 소폭 +12% 보강)',
      '[보스 무력화(그로기) 요구치 2.8배 상향] 너무 자주 무력화되던 문제를 개선해 보스 무력화 요구 수치를 2.8배(100 → 280, 멀티 파티 인원당 +70 추가)로 대폭 늘리고 던전 중간보스도 2.2배로 조정',
      '[파티 어그로 고정 및 주기적 전환 시스템] 매 프레임 어그로가 튀어 보스·몬스터가 와리가리하던 현상을 제거하고, 보스는 6~8.5초(던전 몹 3.5~5.5초) 동안 대상 어그로를 안정적으로 유지한 뒤 다음 파티원으로 자연스럽게 전환되도록 개선'
    ]
  };
  const v2117Note = {
    version: 'v2.1.17',
    date: '2026-12-04',
    items: [
      '[2층 보스 리뉴얼: 그림자 고블린 암살자] 2층 보스를 초경량 최적화한 3D 모델(goblin_assassin.glb, 1.51MB → 311KB / 1 드로우콜)과 전용 3D 초상화로 전면 교체',
      '[고블린 암살자 전용 3종 스킬 & 2페이즈 은신] ① 팔을 길게 뻗어 빠르게 찌르며 돌진(직선 게이지) · ② 팔을 앞뒤로 왕복하는 3연속 찌르기(전방 부채꼴 게이지) · ③ HP 2줄(50%) 이하 시 도약 후 2초간 완전 은신 → 플레이어 측·후방에서 1·2번 스킬 기습 + 2페이즈 공격 속도(게이지 차오름 속도 약 +28%) 증가',
      '[전 층 보스(1F~5F) 범위공격 게이지 통일] 1~5층 모든 보스 패턴(원형·부채꼴·직선 돌진·쉐어)과 멀티 동기화 장판에 고정 테두리 + 속도 연동 게이지 차오름 방식 적용'
    ]
  };
  const v2116Note = {
    version: 'v2.1.16',
    date: '2026-12-04',
    items: [
      '[보스 범위공격 게이지 차오름 표시 개편] 단순히 투명도만 진해지던 기존 장판을 고정 외곽 테두리 + 공격 속도에 맞춰 안쪽에서 바깥 테두리까지 실시간으로 차오르는 게이지 방식(원형·부채꼴·직선 돌진·쉐어 전 패턴)으로 전면 개선해 정확한 회피 타이밍 파악 가능',
      '[장판 선단 발광 & 리소스 정리] 차오르는 끝선에 밝은 선단 표시와 발동 직전(88%~100%) 경고 하이라이트를 추가하고, 장판 종료 시 GPU 지오메트리·머티리얼을 자동 해제하도록 최적화'
    ]
  };
  const v21151Note = {
    version: 'v2.1.15.1',
    date: '2026-12-04',
    items: [
      '[마을 3D 주민 12명 분산 배치] 넓어진 광장의 12개 독립 구역(중앙 분수대 양측 · 북쪽 대로 좌/우 · 길드 앞 · 파티/퀘스트 게시판 · 대장간 · 상점 · 결투장 · 거래소 · 장비 보관함 · 스킬 훈련장)에 철갑 기사 4명 · 도적 4명 · 클라인풍 무사 4명을 겹치지 않게 고루 배치',
      '[12인 경량화 유지] 기존 3종 경량 GLB의 GPU 버퍼·머티리얼을 공유하고, 15Hz 분산 뼈대 업데이트(프레임당 2~3명만 연산)로 모바일 발열·프레임 저하 방지'
    ]
  };
  const v2115Note = {
    version: 'v2.1.15',
    date: '2026-12-04',
    items: [
      '[시작의 마을 광장 대폭 확장(약 2.7배)] 이동 가능 광장을 기존 27×24m에서 46×44m 규모로 넓히고, 외곽 성벽(반경 56m)·바닥 타일·중앙 모자이크·북쪽 대로를 확장해 탁 트인 시야와 쾌적한 이동 동선 확보',
      '[건물·게시판·회랑·가로등 겹침 전면 해소] 붙어 있던 파티 모집 게시판과 퀘스트 게시판을 9m 이상 분리하고, 대장간·상점·길드·결투장·거래소·장비 보관함·스킬 훈련장·돌기둥 회랑·배경 주택가·가로등·깃발의 모든 겹침과 간섭을 제거',
      '[마을 이동속도 & 주민 산책 동선 보정] 넓어진 광장에 맞춰 마을 이동속도를 소폭 상향(6.5 → 7.6)하고, 5명의 3D 마을 주민 순찰 경로도 중앙 분수·북쪽 대로·동서 산책로로 넓게 재배치'
    ]
  };
  const v2114Note = {
    version: 'v2.1.14',
    date: '2026-12-04',
    items: [
      '[마을 주민 3D 리얼 모델 5인 리뉴얼] 기존 도형 마을 주민을 초경량 최적화한 3종 3D 모델(철갑 검방 기사 2인 · 도적 모험가 2인 · 클라인풍 무사 1인) 총 5명으로 교체하고, 광장 순환 산책 및 자연스러운 걷기(Walk)·휴식(Idle) 모션 적용',
      '[초경량 파일·렌더링 최적화] 3종 모델의 10~11개 파츠·스킨을 단일 스킨 메시(1 드로우콜)로 통합하고 불필요 모션(Run·Ride) 제거 및 키프레임·정점 경량화로 총 용량을 80.9% 절감(4.85MB → 925KB) + 마을 진입 시 지연 로딩 · 발밑 경량 그림자 · 20Hz 분산 모션 업데이트 적용'
    ]
  };
  const v21131Note = {
    version: 'v2.1.13.1',
    date: '2026-12-04',
    items: [
      '[층 공략 선택 버튼 정리] 1-1 던전·1층 보스·2-1 던전 등 클릭 버튼 안의 미니 썸네일을 제거해 모든 층 버튼 디자인을 깔끔하게 통일 (층 대표 초상화 · 보스 컷인 · 전투 상단 HUD 3D 초상화는 그대로 유지)'
    ]
  };
  const v2113Note = {
    version: 'v2.1.13',
    date: '2026-12-04',
    items: [
      '[실제 3D 모델 기반 던전·보스 초상화 적용(js/portraitBaker.js)] 구형 코볼트 일러스트 대신, 실제 인게임 3D 모델을 오프스크린 스튜디오에서 자동 촬영한 고화질 초상화를 던전 선택창·보스 등장 컷인·전투 상단 HUD 아이콘 전체에 연동',
      '[1층 보스 & 1-1 · 2-1 던전 이미지 교체] 1층 보스(숲의 폭군 자이언트 보어 · forest_pig.glb), 1-1 던전(성난 들멧돼지 · 폭주한 거대 멧돼지 · pig_base.glb), 2-1 던전(쌍검 고블린 · goblin_dual.glb)에 실제 3D 모델 썸네일 적용 및 로딩 전 기본 이미지(assets/boss1.svg)도 자이언트 보어 전용으로 교체',
      '[확장형 초상화 레지스트리] 2층 보스 및 3~5층은 추후 3D 모델이 추가될 때 한 줄 등록만으로 선택창·컷인·전투 HUD가 자동 교체되도록 설계'
    ]
  };
  const v2112Note = {
    version: 'v2.1.12',
    date: '2026-12-04',
    items: [
      '[SAO 시스템 메뉴 전면 리뉴얼] 기존 파티·메뉴 팝업을 소아온 특유의 좌측 원형 아이콘 레일(👤 프로필 · 🏆 랭킹 · ⚙️ 설정 · 🚪 로그아웃)과 반투명 홀로그램 패널 구조로 개편',
      '[불필요한 구형 메뉴 옵션 정리] 구형 파티 방 코드 입력/생성 UI 및 3D 리얼 모델 토글을 제거하고 3D 모델이 항상 켜진 상태로 고정되도록 변경',
      '[솔로 입장 시 AI 동료 동행 확인창 신설] 메뉴의 AI 동행 체크박스를 없애고, 혼자 던전이나 층 보스에 입장할 때마다 [🤖 AI 동료와 함께 입장 / ⚔️ 혼자서 도전(솔로)]을 바로 선택할 수 있는 SAO 확인창 추가 (2인 이상 멀티 파티 출격 시 자동 생략)'
    ]
  };
  const v21111Note = {
    version: 'v2.1.11.1',
    date: '2026-12-03',
    items: [
      '[SAO 폴리곤 사망 연출 템포 조정] 일반 몬스터(0.55초)·중간보스(0.78초)·층 보스(1.15초)가 처치 직후 잠시 정지해 청백색 빛과 진동이 고조되다가 깨지도록 파쇄 타이밍을 늦추고, 클리어 보상창 및 다음 웨이브 대기 시간도 이에 맞춰 자연스럽게 연장'
    ]
  };
  const v2111Note = {
    version: 'v2.1.11',
    date: '2026-12-03',
    items: [
      '[SAO 폴리곤 파편 사망 이펙트 적용] 일반 몬스터·중간보스·층 보스 처치 시 몸체가 청백색으로 강렬하게 번쩍인 뒤, 수십~백여 개의 푸른·하늘색 삼각형 유리 파편(InstancedMesh 2중 발광 레이어)과 청광 섬광이 사방으로 흩날리며 사라지는 소아온 특유의 사망 연출 구현',
      '[클리어 연출 타이밍 보강] 마지막 몬스터 및 층 보스 처치 시 폴리곤이 멋지게 부서져 흩날리는 연출(1.0~1.25초)을 감상한 뒤 클리어 보상창이 열리도록 개선'
    ]
  };
  const v2110Note = {
    version: 'v2.1.10',
    date: '2026-12-03',
    items: [
      '[보스 부채꼴 공격 범위(장판) 방향 및 판정 버그 수정] 전방 부채꼴 장판이 보스 정면과 어긋나 표시되던 회전각 오류를 수정하고, 부채꼴 바깥(측면·후방)으로 회피 시 정상적으로 피해가 회피되도록 정밀 각도 판정 적용',
      '[1층 보스 신규 공격 패턴 2종 추가] 보스 주변에 강력한 충격파를 터뜨리는 [대지 짓밟기] 패턴을 추가하고, 체력이 2줄(50%) 이하로 떨어지면 2페이즈 각성과 함께 붉은 직선 경로 예고 후 맹렬하게 달려들어 박치기하는 [광폭 돌진 박치기] 패턴 개방'
    ]
  };
  const v2191Note = {
    version: 'v2.1.9.1',
    date: '2026-12-03',
    items: [
      '[1-1 던전 멧돼지 검정색(프렌지 보어) 컬러 리뉴얼] 1층 들멧돼지·거대 멧돼지 3D 모델의 분홍 털을 SAO 프렌지 보어 풍의 짙은 검정/차콜색으로 변경하고, 머리 뼈대에 붉게 빛나는 눈과 휘어진 상아 엄니 3D 파츠를 추가'
    ]
  };
  const v219Note = {
    version: 'v2.1.9',
    date: '2026-12-03',
    items: [
      '[1층 야생 멧돼지 & 숲의 폭군 자이언트 보어 3D 모델 교체] 1층 던전(에메랄드 초원)을 pig_base.glb(성난 들멧돼지 / 중간보스 폭주한 거대 멧돼지)로, 1층 보스를 forest_pig.glb(숲의 폭군 자이언트 보어) 3D 모델로 교체',
      '[멧돼지 단일 빠른 돌진 패턴 적용] 기본 멧돼지 몬스터의 공격 속도를 느리게(2.65~3.2초) 조정하고, 짧은 웅크림 예고 후 전방으로 빠르게 달려드는 단일 돌진 모션 구현',
      '[2층 고블린 약탈단 배치] 기존 1층 쌍검 고블린 3D 모델(goblin_dual.glb)을 2층 던전(붉은 협곡 · 쌍검 고블린 약탈자 / 고블린 정찰대장)으로 이동 배치'
    ]
  };
  const v218Note = {
    version: 'v2.1.8',
    date: '2026-12-03',
    items: [
      '[보스 4중 체력바 빈칸 유지] 소모된 보스 체력바가 흐려져 사라지지 않고 선명한 빈칸 틀로 유지되도록 개선해 남은 체력 비율을 한눈에 파악 가능',
      '[클리어 보상창 슬림 개편] 레벨업했을 때만 축하 배너를 가장 상단에 표시하고, 콜·강화석·루비·EXP 보상은 깔끔한 칩으로 띄워주며, 획득한 장비·재료·포션은 긴 텍스트 대신 등급별 2D 아이콘 그리드로만 깔끔하게 표시 (아이콘 터치 시 이름 확인 가능)'
    ]
  };
  const v2171Note = {
    version: 'v2.1.7.1',
    date: '2026-12-03',
    items: [
      '[HP 포션 이미지 내장(깨짐 완전 방지)] 4종 등급별 HP 포션 이미지를 별도 폴더 없이도 즉시 로드되도록 코드에 경량 내장(WebP)해 깨짐/글자 노출 현상을 원천 해결하고, 인벤토리 소모품 상단 Q1·Q2 바에도 포션 이미지 적용',
      '[3번 포션 칸 & 마나 탭 완전 제거] 전투 화면 3번 퀵슬롯(#qslot-2) 및 인벤토리 [소모품] 탭의 Q3 카드·3번 슬롯 장착 버튼·[마나] 필터 버튼을 CSS/JS 양쪽에서 완전히 숨기고 2칸 정렬로 통일'
    ]
  };
  const v217Note = {
    version: 'v2.1.7',
    date: '2026-12-03',
    items: [
      '[3D 장착 무기 크기 전체 축소] 캐릭터 손에 들리는 8종 3D 무기 및 방패 크기를 전체적으로 약 22% 축소해 캐릭터 체형과 자연스럽게 조화되도록 개선',
      '[등급별 SAO 스타일 HP 포션 4종 2D 이미지 적용(assets/consumables)] 일반(앰플)·희귀(플라스크)·영웅(랜턴)·전설(결정 비약) 투명 PNG 포션 아이콘을 전투 퀵슬롯·인벤토리 소모품·상점 전체에 자동 연동',
      '[전투 포션 퀵슬롯 2칸 슬림화] MP 삭제에 맞춰 전투 퀵슬롯을 3칸에서 2칸(1번 체력 · 2번 버프)으로 축소하고 기존 3번 슬롯 버프 포션을 2번 슬롯으로 자동 이관'
    ]
  };
  const v216Note = {
    version: 'v2.1.6',
    date: '2026-12-03',
    items: [
      '[보스 4중 사선 체력바 상단 이동 & 반투명화] 보스 몸체와 바닥 패턴을 가리지 않도록 4중(중간보스 2중) 사선 체력바를 보스 머리 위쪽으로 올리고, 반투명(66%) 처리해 시야와 패턴 가독성 개선',
      '[MP 시스템 전체 임시 제거] 상단 MP 게이지 · 스킬 MP 소모(쿨타임 전용 전환) · MP 자연/평타 재생 · 능력치 창 MP/MP재생 항목 · MP 포션 드랍/상점/퀵슬롯을 일괄 비활성화 (추후 MP 시스템 재도입 시 바로 복구 가능하도록 정리)'
    ]
  };
  const v215Note = {
    version: 'v2.1.5',
    date: '2026-12-03',
    items: [
      '[전투 알림 토스트 UI 겹침 완전 해결] 스킬·드랍·버프 알림 배너가 상단 보스 체력바를 가리던 문제를 수정해, 항상 상단 HUD·보스 바 바로 아래 빈 공간에 깔끔하게 표시되도록 동적 배치',
      '[상단 보스 체력바 SAO 슬림 스타일 개편] 무거운 붉은 사각 박스를 없애고 반투명 그라데이션 · 1줄 보스명/수치 정렬 · 네온 발광 사선 체력바 & 슬림 스태거 게이지로 시인성 대폭 향상',
      '[보스 캐릭터 옆 SAO 다중 사선 체력바 구현] 층 보스(4중 게이지) 및 중간보스(2중 게이지) 머리 위 붉은 마름모 커서 + 이름과 함께, 보스 우측 옆에 소아온 특유의 사선 계단형 다중 HP바를 실시간 3D 위치 연동으로 추가'
    ]
  };
  const v214Note = {
    version: 'v2.1.4',
    date: '2026-12-03',
    items: [
      '[인벤토리 중앙 3D 장착 아바타 표시] 보라색 별 문양 대신 현재 캐릭터(성별·착용 무기 3D 모델·무기별 대기 자세)가 실시간 3D로 표시되며, 손가락으로 좌우 드래그해 360도 회전 가능 (무기를 갈아끼면 즉시 반영)',
      '[섹션 제목 간결화] 인벤토리·대장간 등의 긴 안내 제목(던전 장비 (무기 · 방어구 · 목걸이 · 반지) 등)을 [🎒 가방], [🔥 분해], [📦 창고], [🧪 소모품], [🐾 펫], [📊 능력치] 등 깔끔한 짧은 제목으로 통일'
    ]
  };
  const v2132Note = {
    version: 'v2.1.3.2',
    date: '2026-12-03',
    items: [
      '[게임 전용 선택 팝업 UI 적용] 모바일 브라우저의 하얀 기본 드롭다운 대신, 일괄 분해 확인창과 통일된 다크 퍼플 SAO 게임 스타일 선택 모달을 인벤토리(등급·부위 필터)·대장간·파티 모집 등 전체 선택창에 적용 (등급별 색상·부위별 아이콘·선택 하이라이트·뒤로가기 닫기 지원)'
    ]
  };
  const v2131Note = {
    version: 'v2.1.3.1',
    date: '2026-12-03',
    items: [
      '[인벤토리 스크롤 고정] 특성 능력치(+/-) 투자나 분해 대상 장비 다중 선택 시마다 화면이 맨 위로 튀어 올라가던 현상을 수정해 현재 스크롤 위치를 그대로 유지',
      '[일괄 분해 확인창 추가] [초라한~일반 일괄분해] 버튼 터치 시 대상 장비 개수와 함께 [정말 분해하시겠습니까?] 확인 팝업이 먼저 뜨도록 안전장치 추가'
    ]
  };
  const v213Note = {
    version: 'v2.1.3',
    date: '2026-12-03',
    items: [
      '[캐릭터·장비 체력 & 방어력 전반 하향] 기본 체력(450 → 220), 방어구·장신구 HP(-48%)·방어력(-50%), 세트·펫·길드 체력/방어 보너스(-45%), 강화당 체력/방어 증가량을 전체적으로 하향하고 기존 보유 장비에도 1회 자동 반영',
      '[공격력 소폭 하향 & 몬스터 체력 상향(전투 호흡 개선)] 전 무기 기본 공격력 -20% · AI 동료 공격력 하향(65% → 45%)과 함께 던전 일반 몬스터 HP +65% · 중간보스 HP +55% · 층 보스 HP +45%를 적용해 전투가 너무 빨리 끝나지 않고 공방의 손맛이 살아나도록 밸런스 조정'
    ]
  };
  const v212Note = {
    version: 'v2.1.2',
    date: '2026-12-03',
    items: [
      '[장비 이미지 10레벨 구간 재정렬] 모든 무기·방어구·장신구의 3단계 이미지를 1번째(Lv.1~10) · 2번째(Lv.11~20) · 3번째(Lv.21~30+) 구간으로 통일',
      '[단검(dagger) 짧은 전용 디자인 교체] 대검과 헷갈리지 않도록 짧고 단단한 단검 3종 아이콘으로 전면 교체하고 크기 비율도 컴팩트하게 조정',
      '[이도류(dual_blades) 검방패 오표시 수정 & 쌍검 아이콘 리뉴얼] 과거 세이브의 이도류 무기가 검방패로 잘못 표시되던 매핑 오류를 자동 복구하고, 새 X자 교차 쌍검 3종 아이콘 적용'
    ]
  };
  const v211Note = {
    version: 'v2.1.1',
    date: '2026-12-03',
    items: [
      '[전 부위 방어구·장신구 21종 2D 전용 아이콘 적용(assets/gear/icons)] 머리·갑옷·하의·신발·망토·목걸이·반지 7부위 × 3단계(기본 가죽 t0 · Lv.1~10 강철/사파이어 t1 · Lv.11~20+ 흑요석/자수정 t2) 투명 배경 PNG 아이콘을 인벤토리·대장간·상점·결투장·보상창 전체에 적용'
    ]
  };
  const v2101Note = {
    version: 'v2.1.0.1',
    date: '2026-12-03',
    items: [
      '[인벤토리 무기 이미지 미표시 버그 수정] js/weaponIcons.js가 참조하던 인벤토리 컨테이너 ID를 실제 ID(#inv-root)로 수정하고, 기존 인벤토리·대장간의 SVG 무기 아이콘과 모든 data-* UID 속성을 자동 감지해 24종 2D PNG 무기 이미지로 즉시 교체하도록 보강'
    ]
  };
  const v210Note = {
    version: 'v2.1.0',
    date: '2026-12-03',
    items: [
      '[전 무기 24종 2D 전용 아이콘 적용(assets/weapons/icons)] 8종 무기 × 3단계(Lv.1 기본장비 t0 · Lv.1~10 이미지1 t1 · Lv.11~20 이미지2 t2) 투명 배경 PNG 아이콘을 인벤토리·대장간·상점·결투장·보상창 전체에 자동 연동',
      '[층별 드랍 레벨 & 5레벨 구간 무기 이름 개편] 1층 Lv.1~3 · 2층 Lv.2~6 · 3층 Lv.5~10 · 4층 Lv.9~15 · 5층 Lv.14~20으로 층별 드랍 레벨을 조정하고, 능력치는 1레벨마다 상승하되 5레벨마다 무기 이름(수련용 → 강철 → 정예 → 미스릴 → 흑요석)이 진화하도록 개편'
    ]
  };
  const v2093Note = {
    version: 'v2.0.9.3',
    date: '2026-12-03',
    items: [
      '[전 무기 공격 범위 전체 축소 & 무기별 리치 차별화] 3D 무기 길이에 비해 과도하게 길던 사거리와 숨은 패딩(+0.55~+1.8m)을 전면 제거하고 8종 무기·32종 스킬의 사거리와 전방 각도를 개성 있게 재조정 (단검 1.35 · 검방 1.60 · 한손검 1.75 · 이도류 1.80 · 둔기 1.95 · 레이피어 2.20 · 대검 2.45 · 지팡이 5.20)'
    ]
  };
  const v2092Note = {
    version: 'v2.0.9.2',
    date: '2026-12-03',
    items: [
      '[전 캐릭터·AI·몬스터·보스 공격 시 제자리 멈춤 통일] 결투장 AI 도전자, 던전 몬스터·중간보스, 층 보스, AI 파티원 모두가 공격 및 스킬 시전 중에는 이동을 완전히 멈추고 제자리에 발을 고정한 채 타격하도록 통일 적용'
    ]
  };
  const v2091Note = {
    version: 'v2.0.9.1',
    date: '2026-12-03',
    items: [
      '[검기(슬래시) 이펙트 제거] 90도 어긋나 보이던 부채꼴 검기 이펙트(spawnSlashArc)를 결투장·던전·보스 전투 전체에서 제거해 화면을 깔끔하게 정리',
      '[정지 공격(제자리 멈춤 타격) 적용] 공격·스킬을 누르면 이동을 즉시 멈추고 그 자리에 발을 고정한 채 전신 모션으로 정확히 타격하며, 회피(대쉬) 입력 시 즉시 캔슬 가능',
      '[전방 판정 각도 정밀 보정] 캐릭터 뒤쪽이나 측면의 적이 잘못 맞던 근접 판정 오류를 수정해 정확히 바라보는 전방 부채꼴 범위만 타격하도록 개선'
    ]
  };
  const v209Note = {
    version: 'v2.0.9',
    date: '2026-12-03',
    items: [
      '[상단 결투장/보스 HUD 겹침 수정] 결투장 상단 대결 바를 고정 좌표에서 상단 상태바 바로 아래 자동 정렬로 변경해 모바일 화면에서도 겹치지 않도록 정리',
      '[전투 전체 수동 방향 조준 개편] 결투장·던전·층 보스 모든 전투에서 자동 적 조준(오토 에임)을 제거 — 이동 중이면 이동 방향, 정지 중이면 현재 바라보는 방향으로 근접 검기 및 지팡이 투사체가 직선 발사되도록 변경'
    ]
  };
  const v208Note = {
    version: 'v2.0.8',
    date: '2026-12-03',
    items: [
      '[천공 결투장 3D 전용 배경 개편(js/duelArena.js)] 구름 바다 위에 떠 있는 원형 대리석 투기장 · 중앙 푸른 발광 검 문양 · 8개 부유 크리스탈 기둥 · 북쪽 천공 성문 포털 & 검 문장 깃발 · 남북 대리석 다리 구현',
      '[조이스틱 상단 핑 버튼 제거] 이동 조이스틱 위를 가리던 [집결! · 토템! · 살려!] 버튼 바를 제거해 조작 시야를 깔끔하게 정리',
      '[결투장 AI 랜덤 닉네임] 기존 소아온 캐릭터명 대신 30종 랜덤 모험가 닉네임 · 랜덤 성별 · 랜덤 무기로 매번 새로운 AI 도전자 등장'
    ]
  };
  const v2072Note = {
    version: 'v2.0.7.2',
    date: '2026-12-03',
    items: [
      '[1-1 고블린 던전 멈춤 버그 완전 수정] v20.6 패치 중 js/glbModels.js에서 누락되었던 뼈대 회전 함수(applyParentDeltaEuler)를 복구 — 고블린이 공격·피격·무력화될 때마다 예외가 발생해 3D 렌더링만 정지하던 원인을 100% 해결',
      '[고블린 머티리얼 & 피격 모션 정리] 고블린 피격 깜빡임 더티 플래그 최적화 및 플레이어 피격 시 이동/공격 모션 끊김 제거'
    ]
  };
  const v2071Note = {
    version: 'v2.0.7.1',
    date: '2026-12-03',
    items: [
      '[결투장 공격 판정 긴급 수정] 결투장에서 플레이어 일반 공격·스킬이 AI 및 상대방에게 정상 적중하고 HP가 즉시 깎이도록 공격 분기 오류 수정',
      '[던전 프레임 뚝뚝 끊김 대폭 최적화] 3D 캐릭터/고블린 중복 스켈레톤 통합(연산 80~89% 절감) · 히트 스파크/검기/파동 이펙트 풀링(GC 스터터 제거) · AI 동료 경량 3D 전환 · 근접 피격 시 화면 멈춤(히트스톱) 제거 · 몬스터 체력바/데미지 텍스트 DOM 캐싱 적용'
    ]
  };
  const v207Note = {
    version: 'v2.0.7',
    date: '2026-12-03',
    items: [
      '[1:1 PvP 결투장 정식 오픈] 마을 서쪽 결투장 및 퀵메뉴 [⚔️ 결투장] 개방 — 온라인 1:1 유저 결투방 & AI 즉시 실전 결투 지원',
      '[장비·콜 내기 & 사기 방지 상호 수락] 가방 장비 1개(잠긴 장비 보호) 또는 콜(COL)을 내기로 걸고 상대가 건 내기를 실시간 확인 후 양쪽 모두 [✅ 수락]해야 입장 (내기 변경 시 양쪽 수락 자동 초기화)',
      '[3·2·1 카운트다운 · 60초 결투 · 포션 불가] 입장 후 3·2·1·FIGHT! 카운트다운으로 동시 개전, 결투 중 포션 사용 불가, 60초 내 KO 또는 잔여 HP가 많은 쪽이 상대 내기를 전리품으로 획득',
      '[대쉬 텍스트 정리] 회피 대쉬 시 화면에 뜨던 DASH 플로팅 문구를 제거해 시야를 깔끔하게 개선'
    ]
  };
  const v206Note = {
    version: 'v2.0.6',
    date: '2026-12-03',
    items: [
      '[던전 이동속도 & 무기별 공격속도 대폭 리밸런싱] 전투 기본 이동속도를 차분하고 조작하기 쉽게 하향(5.6 → 3.75)하고, 8종 무기의 공격 간격을 무게감에 맞게 차별화(단검 0.46s · 이도류 0.52s · 레이피어 0.58s · 한손검 0.72s · 검방 0.86s · 지팡이 1.02s · 둔기 1.18s · 대검 1.35s) 및 3D 휘두르기 모션 속도 연동',
      '[무빙 어택(움직이면서 공격) 구현] 모바일 멀티터치 전용 액션 바인딩(조이스틱 조작 중 공격/스킬/회피 동시 입력 + 공격 버튼 꾹 누르기 연속 공격)과 상체 공격 · 하체 달리기 분리 애니메이션 적용',
      '[회피 순간이동 → 짧은 대쉬 개편] 회피 시 즉시 순간이동하던 방식을 이동 방향(정지 시 바라보는 방향)으로 0.24초 동안 부드럽게 2.35m 치고 나가는 짧은 대쉬 + 잔상 이펙트로 변경'
    ]
  };
  const v205Note = {
    version: 'v2.0.5',
    date: '2026-12-03',
    items: [
      '[캐릭터 생성 남/여 성별 선택 & 여성 3D 모델 추가] 새 모험가 생성 시 ♂ 남성(키리토) · ♀ 여성(유우키, assets/models/yuuki.glb) 중 선택 가능하며 클릭 즉시 3D 미리보기가 전환됩니다',
      '[여성 캐릭터 28종 모션 & 8종 무기 손 부착] 유우키 모델의 불필요한 126종 모션을 경량화(5.94MB → 약 2.8MB)하고 8종 무기 손 부착 · 28종 전투 모션 · AI 동료(아스나·시리카) · 멀티플레이 외형 동기화를 완벽 연동 (기존 생성 캐릭터는 남성 유지)'
    ]
  };
  const v204Note = {
    version: 'v2.0.4',
    date: '2026-12-03',
    items: [
      '[키리토 3D 캐릭터 & 29종 전투 모션 적용] 미사용 모션 123종을 경량화(9.2MB → 2.99MB)한 키리토 모델(assets/models/kirito.glb) 적용 — 무기 8종 손 부착 외형 + 달리기·연격·스킬·회피 구르기·피격·쓰러짐 실모션 연동',
      '[index.html 변경 없이 적용] 별도 모델 전환 스위치 없이 기존 index.html 그대로 키리토 3D 모델과 8종 무기 손 부착을 바로 적용'
    ]
  };
  const v203Note = {
    version: 'v2.0.3',
    date: '2026-12-02',
    items: [
      '[던전 적 개별 머리 위 체력바] 던전 입장 시 모든 일반 몬스터와 중간보스 머리 위에 각자의 실시간 체력바를 표시해 남은 체력을 직관적으로 확인',
      '[상단 상대 정보창 대폭 슬림화] 화면을 크게 가리던 상단 던전/보스 HUD의 크기·여백·글자를 콤팩트하게 줄이고 일반 웨이브 중복 배너를 제거해 전투 시야 확보',
      '[층 보스 SAO 4줄 체력바] 층 보스(중간보스 제외)의 체력을 소아온 스타일 4줄(초록 → 노랑 → 주황 → 빨강) + ×4 표기 및 4칸 게이지로 구현'
    ]
  };
  const v201Note = {
    version: 'v2.0.1',
    date: '2026-12-02',
    items: [
      '[신규 무기군 2종 추가: 레이피어 & 단검] 🤺 레이피어(리니어 · 쿼드러플 페인 · 플래싱 페네트레이터 · 스타 스플래시) 및 🔪 단검(그림자 습격 · 맹독 송곳니 · 혈영 난무 · 팬텀 암살) 추가',
      '[8종 무기 4×2 UI 정렬 & 3D 외형] 스킬 창의 8종 무기(정규 7종 + 🔒 이도류 히든)를 깔끔한 4×2 그리드로 정리하고, 레이피어·단검 전용 3D 외형 및 드랍·제작·프리셋·체험 지급(7종) 연동 완료'
    ]
  };
  const v200Note = {
    version: 'v2.0.0',
    date: '2026-12-02',
    items: [
      '[직업 고정제 삭제 → 자유 무기 시스템 전환] 캐릭터 생성 시 직업 선택을 없애고 모험가로 시작(시작 무기: 🛡️ 한손검&방패)하며, 획득한 무기를 갈아끼면 3D 외형·평타·스킬이 즉시 전환',
      '[6종 무기군 & 24종 소드 스킬] 한손검&방패 · 한손검 · 대검 · 둔기(도끼) · 지팡이 5종 정규 무기 + 🔒 이도류(히든 무기) 구조 완성 (각 무기당 4종 스킬 보유, 원하는 2종 자유 장착 및 SP 강화)',
      '[무기·스킬·특성 통합 프리셋 3슬롯] 스킬 창 [🗂️ 전투 프리셋] 탭에서 무기·방어구·펫·무기 스킬·투자 특성까지 한 번에 저장 및 원터치 교체 지원 + 무료 특성 초기화 제공'
    ]
  };
  const v191Note = {
    version: 'v1.9.1',
    date: '2026-12-02',
    items: [
      '[게이트 입구 아치 매몰 버그 수정] 거대 탑 하단 반경을 슬림화(15.6 → 11.2)하고 아치형 입구·계단·푸른 포탈을 탑 전방(+12.1)으로 완전히 돌출시켜 입구와 내부 포탈이 선명하게 보이도록 수정',
      '[간판 문구 변경 & 하늘 시야 확장] 상단 3D 네온 간판 및 상호작용 이름을 [⚔️ 게이트 입구]로 변경하고, 부유섬·스카이 브릿지·상공 스카이 링이 기본 카메라 시야에 시원하게 담기도록 배치 조정'
    ]
  };
  const v190Note = {
    version: 'v1.9.0',
    date: '2026-12-02',
    items: [
      '[소아온 탑 입구 게이트 전면 리뉴얼] 13단 계단형 거대 아인크라드 탑, 은백색 아치형 포탈 프레임, 네온 시안 광원 기둥·양측 홀로그램 배너, 포탈 내부 신비로운 탑 실루엣, 상단 [⚔️ 소아온 탑 입구] 3D 네온 간판 구현',
      '[하늘 배경 & 부유섬 리뉴얼] 뭉게구름 가득한 선명한 하늘 돔, 거대 탑 상공 회전 스카이 링·구조 첨탑, 지평선 좌·우 부유섬 6곳 및 원경 아치형 스카이 브릿지 배치',
      '[중앙 광장 & 경량 최적화 유지] 네온 시안 분할 링 광장 바닥 및 푸른 빛 대로를 연결하고 추가 광원 없이 발열 최적화(절전/보통/최고) 성능 그대로 유지'
    ]
  };
  const v182Note = {
    version: 'v1.8.2',
    date: '2026-12-02',
    items: [
      '[모바일 발열 대폭 최적화] ☰ 메뉴에 [🔋 절전(30fps) · ⚖️ 보통(45fps·모바일 기본) · ✨ 최고(60fps·실시간 그림자)] 프리셋 추가 — 해상도·프레임 제한, 발밑 경량 그림자(Blob Shadow), 마을 동적 광원 절전, 블러 제거 적용',
      '[HUD & 대기 루프 경량화] 매 프레임 실행되던 HUD 갱신을 초당 5회 + 변경 감지 방식으로 최적화하고, 마을에서 인벤토리·상점 등 창을 열거나 백그라운드로 내리면 3D 렌더링을 절전 정지',
      '[모바일 뒤로가기 종료 확인] 스마트폰 뒤로가기 버튼 입력 시 열린 창을 먼저 닫고, 메인 화면에서는 [🚪 게임을 종료하시겠습니까?] 팝업과 함께 자동 저장 후 안전 종료 지원'
    ]
  };
  const v181Note = {
    version: 'v1.8.1',
    date: '2026-12-02',
    items: [
      '[펫 10회 뽑기 결과창 스크롤 & 닫기 수정] 결과 팝업을 화면 고정(fixed · 82dvh) Flex 구조로 변경해 상단 빨간 [✕] 닫기 버튼과 하단 [확인] 버튼을 항상 고정 노출하고, 중앙 10연뽑 목록만 부드럽게 터치 스크롤되도록 해결',
      '[테스트용 루비 지원] 접속 시 캐릭터당 ♦️ 1,000 루비 자동 지급 및 우측 상단 ☰ 메뉴에 [🎁 테스트 루비 +500 받기] 버튼 추가'
    ]
  };
  const v180Note = {
    version: 'v1.8.0',
    date: '2026-12-02',
    items: [
      '[초고속 실시간 멀티 동기화(js/netSync.js)] WebRTC P2P 직결(20Hz·약 20~40ms)을 기본 통신으로 연결해 지연 시간을 대폭 단축하고, 모바일 통신망 차단 시 무대기 고속 클라우드 동기화로 자동 전환',
      '[파티장 기준 몬스터·보스 위치 완전 동기화] 2인 이상 파티 전투 시 파티장이 던전 몹·층 보스의 위치·체력·웨이브·공격 모션·보스 장판을 통합 관리해 모든 파티원이 동일한 적 위치와 체력을 보며 협동 공략',
      '[속도 예측 보간 · 모션 동기화 · 이름표] 이동 속도(vx, vz) 기반 부드러운 위치 보정, 파티원 공격·스킬·회피 모션 실시간 표시, 파티원 머리 위 닉네임·체력바 및 마을 광장 동행 표시 추가'
    ]
  };
  const v172Note = {
    version: 'v1.7.2',
    date: '2026-12-02',
    items: [
      '[파티 던전 입장 권한 분리] 파티 참가 중에는 파티장만 던전·층 보스에 입장할 수 있도록 잠금 처리하고, 파티원은 층 공략 창 상단의 [🚪 탈퇴] 버튼이나 파티실에서 탈퇴 후 단독 입장 가능',
      '[파티장 층 공략 게이트 동시 출격] 파티장이 마을의 [⚔️ 층 공략 게이트]에서 직접 던전이나 층 보스를 눌러도 대기 중인 파티원 전원에게 즉시 신호를 보내 다 같이 동시 출격하도록 연동'
    ]
  };
  const v171Note = {
    version: 'v1.7.1',
    date: '2026-12-02',
    items: [
      '[전투 히트 범위 표시 제거] 플레이어 일반/스킬 공격·회피 링 및 던전 몬스터 공격 시 뜨던 바닥 히트 범위(빨간/주황 장판)를 제거하고, 층 보스 특수 패턴에서만 장판이 표시되도록 정리',
      '[쌍수 고블린 공격 모션 5종 확대] 오른손 사선 베기 · 왼손 역베기 · 쌍수 2연타 난무 · 도약 X자 찍기 · 360° 회전 베기를 무작위로 구사하며 모션 타점에 맞춰 직접 타격 판정',
      '[고블린 공격속도 상향] 일반 고블린 공격 주기(2.1초 → 1.35~1.65초) 및 중간보스(2.5초 → 1.75초)를 빠르게 조정하고 이동 모션 템포 개선'
    ]
  };
  const v170Note = {
    version: 'v1.7.0',
    date: '2026-12-02',
    items: [
      '[1층 리얼 3D 모델 적용] 검사의 한손검&방패 착용 시 전용 3D 전사 모델(warrior_sword_shield.glb), 1-1 던전 몬스터·중간보스에 쌍도끼 고블린 3D 모델(goblin_dual.glb) 적용',
      '[애니메이션 & 전투 모션 구현] 내장 Idle/Walk/Run 모션 블렌딩 + 3단 검기 콤보·스킬 도약/회전베기·방패 가드·회피·피격 경직·고블린 쌍수 선딜/X자 베기·사망 쓰러짐 모션 및 3D 검기 궤적·타격 스파크 추가',
      '[1층 전용 3D 필드 & 안전 복구 스위치] 1층 던전/보스 전용 초원·고대 유적 전투장 추가 및 ☰ 메뉴에 [✨ 3D 리얼 모델 사용] 원클릭 되돌리기 스위치 제공'
    ]
  };
  const v160Note = {
    version: 'v1.6.0',
    date: '2026-12-02',
    items: [
      '[파티 모집 게시판 오픈] 100층 거대 탑 [층 공략 게이트] 바로 옆에 3D [👥 파티 모집 게시판] 설치 및 층 공략 창·우측 상단 퀵메뉴에 바로가기 추가',
      '[실시간 멀티 파티 모집 & 가입] 층별(1~5층)·던전/보스 선택, 모집 인원(2~4인), 최소 전투력, [⚡ 자동가입 / ✋ 승인가입] 설정 및 파티장 승인/거절·추방 지원',
      '[파티 대기실 & 동시 출격 · 실시간 보스 딜 공유] 파티 채팅, 준비 완료, 파티장 [⚔️ 파티 출격] 시 전원 자동 입장 및 Firebase 실시간 위치·보스 피해량 동기화 구현'
    ]
  };
  const v156Note = {
    version: 'v1.5.6',
    date: '2026-12-02',
    items: [
      '[중앙 푸른 크리스탈 분수 복원] 시작의 마을 전이 광장 한가운데에 물결·회전 크리스탈·4기둥 분수를 복원해 100층 거대 탑과 함께 상징적 랜드마크 구성',
      '[마을 인벤토리 · 스킬 전용 구역 추가] 광장 남측 좌·우에 [🎒 장비 보관함(인벤토리)]과 [⚡ 스킬 훈련장(스킬·특성)] 부스 및 NPC 배치 — 걸어가서 바로 열기 지원 (미사용 스킬/특성 포인트 보유 시 ! 알림 표시)'
    ]
  };
  const v155Note = {
    version: 'v1.5.5',
    date: '2026-12-02',
    items: [
      '[소아온 1층 시작의 마을 리뉴얼] 기존 초록 숲·나무·산악 배경을 전면 제거하고, 부유성 아인크라드 1층 석조 도시·아치형 회랑·외곽 성벽·구름바다·상층부 실루엣으로 교체',
      '[100층 거대 탑 & 층 공략 게이트 이전] 광장 북쪽 대로 끝에 하늘로 솟구치는 아인크라드 100층 거대 탑과 푸른 대형 포탈을 세우고, 탑 입구로 걸어가면 [⚔️ 층 공략 게이트]가 뜨도록 변경',
      '[시작의 마을 중앙 전이 광장] 중앙 구역을 탁 트인 시안 마법진 전이 광장과 4개 크리스탈 오벨리스크로 구성해 입장 즉시 거대 탑이 한눈에 보이도록 시야 각도 개선'
    ]
  };
  const v154Note = {
    version: 'v1.5.4',
    date: '2026-12-02',
    items: [
      '[좌측 상단 HUD 슬림화] 정보칸을 Lv · 체력(HP) · 마나(MP)만 남기도록 축소해 모바일 시야 확보',
      '[상호작용 UI 정리] 3D 이름표 아래 [E 키를 눌러 대화] 및 버튼의 [E / 터치] 표기를 제거하고, 근접 상호작용 버튼과 NPC 아이콘 크기를 아담하게 축소'
    ]
  };
  const v153Note = {
    version: 'v1.5.3',
    date: '2026-12-02',
    items: [
      '[3D 마을 광장 2단계 — NPC 이름표 & 근접 상호작용] 대장장이·상점·층 공략 게이트·길드 관리인·퀘스트 게시판·결투장/거래소(준비중) 머리 위에 3D 좌표 연동 아이콘 이름표와 알림 점 표시',
      '[근접 대화 팝업 & 우측 하단 상호작용 버튼] 건물·NPC 바닥 링 근처로 걸어가면 이름표 아래 [E 키를 눌러 대화] 팝업과 우측 하단 전용 상호작용 버튼이 활성화되어 터치 또는 E/F/Space 키로 즉시 입장',
      '[HUD 정리] 우측 상단 [🎥 정면] 버튼을 제거해 3D 광장 화면을 한층 깔끔하게 개선'
    ]
  };
  const v152Note = {
    version: 'v1.5.2',
    date: '2026-12-02',
    items: [
      '[광각 시야 & 360° 자유 회전 카메라] 대기실 시야각(FOV 66°~74°)과 카메라 거리를 대폭 확장하고, 화면 드래그(모바일 멀티터치·PC 마우스) 및 핀치/휠 줌·카메라 기준 이동·[🎥 정면] 초기화 버튼 구현',
      '[3D 마을 그래픽 대폭 업그레이드] 실시간 그림자(ShadowMap) + ACES 필름 톤매핑, 하늘 돔·흐르는 구름·주변 중세 주택가(360° 배경)·하프팀버 벽돌/기와/나무 텍스처·분수 물결·화덕 불꽃·산책하는 마을 주민·부유 마력 입자 추가'
    ]
  };
  const v151Note = {
    version: 'v1.5.1',
    date: '2026-12-02',
    items: [
      '[3D 시작의 마을 광장 1단계] 코드 기반 석재 광장 · 중앙 푸른 크리스탈 게이트 · 대장간 · 상점 · 길드 본부 · 퀘스트 게시판 · 결투장/거래소 예정지 구축',
      '[대기실 자유 이동] 조이스틱(모바일/마우스) 및 WASD·방향키로 광장을 자유롭게 돌아다니고 건물 충돌 처리 및 3인칭 팔로우 카메라 적용',
      '[우측 상단 < / > 접이식 퀵메뉴] 기존 하단 도크·우측 버튼을 깔끔하게 숨기고 우측 상단 < 버튼으로 7개 메뉴(층 공략·인벤토리·스킬·대장간·상점·길드·퀘스트)를 펼치고 접는 서랍 UI 추가'
    ]
  };
  const v141Note = {
    version: 'v1.4.1',
    date: '2026-12-01',
    items: [
      '[길드 가입 방식 설정] 길드 창설 및 [홈·출석] 설정에서 [⚡ 자동가입 / ✋ 승인가입] 전환 지원 (길드장·부길드장 권한)',
      '[승인가입 신청 및 심사] 승인가입 길드는 [📩 가입신청 / ⏳ 신청 취소]로 동작하며, 길드장·부길드장은 [👥 길드원] 탭 상단에서 신청자의 직업·레벨·전투력을 보고 [✅ 승인 / 거절] 가능',
      '[Firestore 필드 삭제 안정화] 추방·탈퇴·가입신청 승인/거절 시 deleteField() 원자적 삭제 적용 및 승인 완료 시 신청자 접속/길드 오픈 시 자동 합류 알림'
    ]
  };
  const v140Note = {
    version: 'v1.4.0',
    date: '2026-12-01',
    items: [
      '[길드 시스템 오픈] 거점 우측 [🏰 길드] 버튼 추가 — Firebase 서버 연동 기반 길드 창설 · 길드 검색/가입 지원',
      '[4단계 길드 등급 관리] 👑 길드장 · ⭐ 부길드장 · 🎖️ 명예길드원(출석 코인 +10%) · 🛡️ 길드원 체계 및 등급 변경·공지 수정·위임·추방 기능 구현',
      '[출석체크 · 길드 미션 · 길드 상점] 일일 출석 & 누적 출석 보상, 일일 길드 미션 4종, 길드 코인(🪙) 전용 상점 및 길드 레벨 패시브 버프 추가',
      '[길드 전용 레이드] 레이드 탭 선공개 (클릭 시 준비중 안내 · 추후 협동 레이드 업데이트 예정)'
    ]
  };
  const v130Note = {
    version: 'v1.3.0',
    date: '2026-12-01',
    items: [
      '[Firebase 서버 연동] 익명 인증 및 Cloud Firestore 연동으로 캐릭터·장비·펫·재화 클라우드 자동 저장/복구 구현',
      '[실시간 전투력 랭킹보드] 메뉴(☰)에서 전체 플레이어 전투력(CP) 랭킹 조회 및 즉시 클라우드 저장 지원',
      '[멀티 콘텐츠 기반 구축] 추후 결투장·길드·거래소에서 공용으로 활용할 서버 동기화 모듈(js/cloud.js) 연결 완료'
    ]
  };
  const v122Note = {
    version: 'v1.2.2',
    date: '2026-12-01',
    items: [
      '[장비 잠금 & 거래속성 기반] 인벤토리 상세창에서 [🔐 잠금] 토글 추가 — 잠긴 장비는 단건·선택·일괄분해 모두 안전 보호, 추후 거래소용 거래가능/귀속 구분 반영',
      '[종합 전투력(CP)] 공격력·생존·치명/공속/쿨감·속성 강화/공명·스킬 레벨을 합산한 단일 전투력을 상단 HUD · 인벤토리 중앙 · 현재 능력치 · 캐릭터 선택창에 표시',
      '[3슬롯 원터치 프리셋] 인벤토리에 [프리셋 1·2·3 + 💾 저장] 추가 — 층별 보스 속성 맞춤 세팅(장비 8부위 + 펫 + 스킬)을 터치 한 번으로 교체'
    ]
  };
  const v121Note = {
    version: 'v1.2.1',
    date: '2026-12-01',
    items: [
      '[상단 HUD 겹침 수정] 모바일 화면에서 좌측 상태창(TOWN 태그·닉네임·속성)과 우측 재화창(COL/STONE/RUBY)이 겹치던 레이아웃 정리',
      '[소모품 사용 규칙 정비] 대기실 풀피 상태에 맞춰 체력·마나·능력치 포션은 인벤토리 즉시사용 제거(전투 퀵슬롯 장착 전용), 경험치 포션·행운 포션은 인벤토리에서 즉시 사용 가능하도록 분리',
      '[현재 능력치 속성별 수치 표시] 인벤토리 [현재 능력치 🔍] 화면에 7종 속성별 강화 수치(무기+펫+공명 합산 및 속성 피해 보너스 %) 표시 및 전투 대미지 연동'
    ]
  };
  const v12Note = {
    version: 'v1.2.0',
    date: '2026-12-01',
    items: [
      '[7속성 체계 도입] 무속성(⚪) · 화(🔥) · 수(💧) · 풍(🍃) · 뇌(⚡) · 빛(✨) · 암(🌑) 속성을 모든 무기·펫·보스·던전에 적용',
      '[상성 대미지] 4원소 순환(🔥화 > 🍃풍 > ⚡뇌 > 💧수 > 🔥화: 유리 +30% / 불리 -20%) 및 ✨빛↔🌑암 상호 약점(+25%), ⚪무속성은 항상 100%',
      '[무기+펫 속성 시너지] 무기와 펫의 속성이 일치하면 [✨공명 +10%], 펫이 적의 약점 속성이면 [🐾펫 지원 +10~15%] 보너스 발동',
      '[보스 속성 배정] 1F 일팡(⚪무속성) · 2F 타우로스(⚡뇌) · 3F 히드라(🍃풍) · 4F 세라프(🔥화) · 5F 빙결 군주(💧수)'
    ]
  };
  const v111Note = {
    version: 'v1.1.1',
    date: '2026-12-01',
    items: [
      '[인벤토리 펫 탭 이동] 인벤토리 상단/좌측에 [🐾 펫] 탭 추가 — 보유 펫 확인 및 장착/해제를 인벤토리에서 통합 관리 (상점은 펫 소환 전담)',
      '[1일 1회 구매 제한] [오늘의 특가]와 [남는 콜 → 루비 교환]을 하루 1회 한정(매일 00시 자동 초기화)으로 변경',
      '[가방 슬롯 확장 & 겹침 수정] 확장한 가방/창고 용량(60~100칸)이 그리드에 즉시 반영되도록 수정하고, 모바일에서 가방 칸이 세로로 겹치던 레이아웃 버그 완벽 해결'
    ]
  };
  const v11Note = {
    version: 'v1.1.0',
    date: '2026-12-01',
    items: [
      '[루비 재화 & 펫 뽑기 신설] 상점에 [🐾 펫 뽑기] 탭 추가 — 루비 10개당 1회 소환 (10회 연속 뽑기 지원, 30회 전설+ 확정 천장 시스템)',
      '[등급별 펫 15종 & 장착 버프] 일반~유일한 5등급 펫 15종 구현 — 장착 시 능력치 실시간 상승, 중복 획득 시 최대 +5 돌파(+15%/단계)',
      '[루비 수급처] 접속 시 체험용 100루비 지급, 던전·층 보스 클리어 보상 루비 추가 및 상점 [편의·교환] 콜→루비 교환 지원'
    ]
  };
  const v10Note = {
    version: 'v1.0.0',
    date: '2026-12-01',
    items: [
      '[아인크라드 상점 신설] 거점 우측 [🏪 상점] 버튼 추가 — 소모품 · 성장/버프 · 오늘의 특가 · 편의/교환 4개 탭 구성',
      '[성장 부스터 & 강화 주문서] 경험치 부스터(3판 EXP +30%), 행운 부스터(3판 드랍률 1.5배), 대장간 강화 성공률 +10% 보조 주문서 추가',
      '[떠돌이 상인 특가 & 편의 확장] 전투 클리어마다 갱신되는 할인 특가(재료·주문서·선물상자·장비), 가방/창고 최대 100칸 확장, 하위 제작 재료 5:1 상위 변환 지원'
    ]
  };
  const v9Note = {
    version: 'v0.9.0',
    date: '2026-12-01',
    items: [
      '[메인 퀘스트 시스템] 하단 패치노트 버튼을 [📋 퀘스트]로 교체 (패치노트는 우측 상단 📜 버튼 유지)',
      '[순차 공략 퀘스트] 1-1 던전 클리어 → 1층 보스 처치 → 2-1 던전 → ... → 5층 보스 처치까지 이어지는 10단계 메인 퀘스트 및 콜·강화석 보상 추가',
      '[거점 퀘스트 트래커] 마을 하단 퀘스트 바 및 보상 가능 알림(!) 뱃지 표시, 기존 클리어 기록 자동 인정'
    ]
  };
  const v81Note = {
    version: 'v0.8.1',
    date: '2026-12-01',
    items: [
      '[전용 재료 드랍 & 제작 연결] 중간보스(65% 확률 1~2개) 및 층 보스(확정 2~3개) 처치 시 해당 층 전용 제작 재료(1F 코볼트 정수 ~ 5F 빙결 군주의 파편) 드랍',
      '[대장간 제작 개편] 전용 재료로 해당 층 레벨 구간(Lv.1~5 ~ Lv.21~25) 장비를 랜덤 제작 (등급 확률 하향: 초라한 28% / 일반 44% / 희귀 20% / 영웅 6.5% / 전설 1.5%)',
      '[대장간 모바일 UX 개선] 강화 장비 자동 선택 해제, 상단바 줄바꿈 및 하단 그리드 잘림·찌그러짐 현상 완벽 수정'
    ]
  };
  const v8Note = {
    version: 'v0.8.0',
    date: '2026-12-01',
    items: [
      '[대장간 UI 개편] 착용·가방·창고 통합 장비 그리드, 능력치 대비 카드 및 원형 강화 제단 도입'
    ]
  };
  const v7Note = {
    version: 'v0.7.0',
    date: '2026-12-01',
    items: [
      '[MP & 소모품] MP 게이지·스킬 MP 소모, 전투 퀵슬롯 3칸, 인벤토리 [🧪 소모품] 탭, 등급별 체력/마나/능력치 버프 포션 및 선물상자 개봉 추가'
    ]
  };

  notesPane.innerHTML = [v2_1_77_3Note, v2_1_77_2Note, v2_1_77_1Note, v2_1_77Note, v2_1_76_1Note, v2_1_76Note, v2_1_75Note, v2_1_74_1Note, v2_1_74Note, v2_1_73Note, v2_1_72_3Note, v2_1_72_2Note, v2_1_72_1Note, v2_1_72Note, v2_1_71_1Note, v2_1_71Note, v2_1_70Note, v2_1_69Note, v2_1_68Note, v2_1_67_1Note, v2_1_67Note, v2_1_66Note, v2_1_65Note, v2_1_64Note, v2_1_63Note, v2_1_62Note, v2_1_61Note, v2_1_60Note, v2_1_59Note, v2_1_58Note, v2_1_57Note, v2_1_56Note, v2_1_55Note, v2_1_54_1Note, v2_1_54Note, v2_1_53Note, v2_1_52Note, v2_1_51Note, v2_1_50_3Note, v2_1_50_2Note, v2_1_50_1Note, v2_1_50Note, v2_1_49_1Note, v2_1_49Note, v2_1_48Note, v2_1_47_1Note, v2_1_47Note, v2_1_46Note, v2_1_45Note, v2_1_44Note, v2_1_43Note, v2_1_42Note, v2_1_41Note, v2_1_40Note, v2_1_39Note, v2_1_38Note, v2_1_37Note, v2_1_36Note, v2_1_35Note, v2_1_34Note, v2_1_33Note, v2_1_32Note, v2_1_31Note, v2130Note, v2129Note, v2128Note, v2127Note, v2126Note, v2125Note, v2124Note, v2123Note, v2122Note, v2121Note, v2120Note, v2119Note, v2118Note, v2117Note, v2116Note, v21151Note, v2115Note, v2114Note, v21131Note, v2113Note, v2112Note, v21111Note, v2111Note, v2110Note, v2191Note, v219Note, v218Note, v2171Note, v217Note, v216Note, v215Note, v214Note, v2132Note, v2131Note, v213Note, v212Note, v211Note, v2101Note, v210Note, v2093Note, v2092Note, v2091Note, v209Note, v208Note, v2072Note, v2071Note, v207Note, v206Note, v205Note, v204Note, v203Note, v201Note, v200Note, v191Note, v190Note, v182Note, v181Note, v180Note, v172Note, v171Note, v170Note, v160Note, v156Note, v155Note, v154Note, v153Note, v152Note, v151Note, v141Note, v140Note, v130Note, v122Note, v121Note, v12Note, v111Note, v11Note, v10Note, v9Note, v81Note, v8Note, v7Note, ...PATCH_NOTES].map((p) => `
    <div class="patch-card">
      <div class="patch-card-head"><span class="patch-ver">${p.version}</span><span class="patch-date">${p.date}</span></div>
      <ul class="patch-ul">${p.items.map((txt) => `<li>${String(txt).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')}</li>`).join('')}</ul>
    </div>`).join('');

  const rows = RARITY_ORDER.map((rid) => {
    const r = RARITIES[rid];
    return `<tr>
      <td class="text-${rid}" style="font-weight:800">${r.name}</td>
      <td>${MOB_DROP_RATES[rid].toFixed(1)}%</td>
      <td>${MIDBOSS_DROP_RATES[rid].toFixed(1)}%</td>
      <td>${DROP_RATES_BY_TIER.low.rates[rid].toFixed(1)}%</td>
      <td>${DROP_RATES_BY_TIER.high.rates[rid].toFixed(1)}%</td>
    </tr>`;
  }).join('');

  ratesPane.innerHTML = `
    <div class="patch-card">
      <div class="patch-card-head"><span class="patch-ver">몬스터별 장비 · 전용 재료 드랍 확률표</span></div>
      <p style="font-size:10.8px;color:#cbd5e1;line-height:1.45">
        • <strong>던전 잡몹:</strong> 장비 <strong>7%</strong> / 미드랍 <strong>93%</strong> (최대 <span class="text-epic">영웅</span>)<br/>
        • <strong>중간보스:</strong> 장비 <strong>45%</strong> (최대 <span class="text-legendary">전설</span>) · 전용 재료 <strong>65%</strong> (1~2개)<br/>
        • <strong>층 보스:</strong> 장비 3개+25% 추가 (최대 <span class="text-unique">유일한</span>) · 전용 재료 <strong>100%</strong> (2~3개)<br/>
        • <strong>소모품:</strong> 던전 선물상자 개봉 시 해당 층 장비 1~2개 지급 · 층 보스 선물상자는 최초 1회만 지급
      </p>
      <table class="rate-table">
        <thead><tr><th>드랍 시 등급</th><th>잡몹</th><th>중간보스</th><th>1~2F보스</th><th>5F보스</th></tr></thead>
        <tbody>${rows}</tbody>
      </table>
    </div>
`;
}

// --- TOWER MODAL ---
function renderTowerModal() {
  const list = document.getElementById('floor-list');
  const shortcutBox = document.getElementById('tower-party-shortcut');
  const ptStatusEl = document.getElementById('tower-party-status-text');
  const openPartyBtn = document.getElementById('btn-tower-open-party');
  const pr = getPartyRoleInfo(save);

  // Clean up any previously injected quick-leave button
  document.getElementById('btn-tower-quick-leave')?.remove();

  if (ptStatusEl && shortcutBox) {
    if (pr.isMemberOnly) {
      shortcutBox.classList.remove('hidden');
      shortcutBox.style.borderColor = '#f59e0b';
      shortcutBox.style.background = 'linear-gradient(135deg, rgba(180, 83, 9, 0.28), rgba(120, 53, 15, 0.25))';
      ptStatusEl.innerHTML = `<span style="color:#fde68a;font-weight:800">🔒 파티원 대기중 (${pr.party.title} · 파티장: ${pr.hostName})</span><br/>파티장만 던전 입장이 가능합니다. 단독 입장은 파티 탈퇴 후 이용해 주세요.`;
      if (openPartyBtn) {
        openPartyBtn.textContent = '파티실';
        const leaveQuick = document.createElement('button');
        leaveQuick.id = 'btn-tower-quick-leave';
        leaveQuick.className = 'pt-btn danger';
        leaveQuick.textContent = '🚪 탈퇴';
        leaveQuick.style.marginLeft = '4px';
        leaveQuick.addEventListener('click', () => leaveOnlinePartyQuick(save));
        openPartyBtn.insertAdjacentElement('afterend', leaveQuick);
      }
    } else if (pr.isHost) {
      shortcutBox.classList.remove('hidden');
      shortcutBox.style.borderColor = '#38bdf8';
      shortcutBox.style.background = 'linear-gradient(135deg, rgba(14, 165, 233, 0.26), rgba(79, 70, 229, 0.24))';
      ptStatusEl.innerHTML = `<span style="color:#7dd3fc;font-weight:800">👑 파티장 모드 — [${pr.party.title}] (${pr.memberCount}/${pr.maxMembers}명)</span><br/>아래 던전·보스를 누르면 파티원 전원과 함께 즉시 출격합니다!`;
      if (openPartyBtn) openPartyBtn.textContent = '파티실';
    } else {
      shortcutBox.style.borderColor = '';
      shortcutBox.style.background = '';
      shortcutBox.classList.add('hidden');
      if (openPartyBtn) openPartyBtn.textContent = '게시판 열기';
    }
  }

  const clearedDg = Array.isArray(save.clearedDungeons) ? save.clearedDungeons : [];
  const clearedBossGifts = Array.isArray(save.clearedBossGiftFloors) ? save.clearedBossGiftFloors : [];
  const memberLocked = pr.isMemberOnly;
  const maxUnlockedFloor = Math.max(1, Number(save.unlockedFloor || 1));

  // v21.72.3: Dynamically sync open floor range (1~10층 오픈) & remove top dungeon-selection description
  document.getElementById('btn-unlock-demo')?.remove();
  const maxOpenFloor = Math.max(1, ...FLOORS.filter((f) => f && !f.lockedFuture).map((f) => Number(f.floor) || 1));
  const towerModalEl = document.getElementById('modal-tower') || list?.closest('.modal-card, .modal-content, .modal');
  if (towerModalEl) {
    const walker = document.createTreeWalker(towerModalEl, NodeFilter.SHOW_TEXT);
    let tn;
    const descElsToHide = [];
    while ((tn = walker.nextNode())) {
      const val = tn.nodeValue || '';
      if (!val.trim()) continue;
      if (/1~\d+층 오픈/.test(val)) {
        tn.nodeValue = val.replace(/1~\d+층 오픈/g, `1~${maxOpenFloor}층 오픈`);
      } else if (/던전을 클리어하면 해당 층 보스가 해금됩니다|선물상자는 최초 1회만 지급/.test(val)) {
        const pEl = tn.parentElement;
        if (pEl && pEl !== towerModalEl && pEl !== list && !pEl.querySelector('#floor-list, .floor-item-v6, button, .modal-header')) {
          descElsToHide.push(pEl);
        } else {
          tn.nodeValue = '';
        }
      }
    }
    descElsToHide.forEach((el) => { el.style.display = 'none'; });
  }

  // v21.55: Bottom-Up Aincrad Climb Order (Floor 1 at very bottom -> scroll UP to higher floors!)
  // & Secret Redaction for all floors above save.unlockedFloor so monster/boss info stays hidden until unlocked!
  const mysteryPortraitSvg = `<div class="floor-secret-portrait" aria-hidden="true"><svg viewBox="0 0 48 48" fill="none"><path d="M16 21V16C16 11.6 19.6 8 24 8C28.4 8 32 11.6 32 16V21" stroke="#64748b" stroke-width="3" stroke-linecap="round"/><rect x="11" y="20" width="26" height="20" rx="5" fill="rgba(15,23,42,0.92)" stroke="#475569" stroke-width="2"/><text x="24" y="34.5" text-anchor="middle" fill="#94a3b8" font-size="14" font-weight="900">?</text></svg></div>`;

  const ascendingFloors = [...FLOORS].reverse();
  list.innerHTML = ascendingFloors.map((f, idx) => {
    const floorReached = !f.lockedFuture && f.floor <= maxUnlockedFloor;
    const isFrontier = !f.lockedFuture && f.floor === maxUnlockedFloor;
    const dgId = f.dungeonId;
    const dgObj = dgId ? DUNGEONS[dgId] : null;
    const dgCleared = dgId ? clearedDg.includes(dgId) : false;
    const bossOpen = floorReached && dgCleared;
    const fMat = CRAFT_MATERIALS[`mat_f${f.floor}`];
    const climbConnector = idx < ascendingFloors.length - 1
      ? `<div class="floor-climb-connector" aria-hidden="true"><span>▲</span></div>`
      : '';

    // Future unopened floors -> Clean "미개봉 (추후 개봉예정)" card
    if (f.lockedFuture) {
      return `
        <div class="floor-item-v6 floor-secret-locked floor-future-locked">
          <div class="floor-v6-top" style="align-items:center">
            ${mysteryPortraitSvg}
            <div class="floor-meta">
              <h4><span>🔒 미개봉 (추후 개봉예정)</span></h4>
            </div>
          </div>
        </div>${climbConnector}`;
    }

    // Locked floors above current unlockedFloor -> Secret Redacted Card (zero monster/boss spoilers!)
    if (!floorReached) {
      return `
        <div class="floor-item-v6 floor-secret-locked" data-tower-floor="${f.floor}">
          <div class="floor-v6-top">
            ${mysteryPortraitSvg}
            <div class="floor-meta">
              <h4><span>🔒 ${f.floor}층 · ??? (비밀 구역)</span></h4>
              <p>보스: ??? · 출현 몬스터 비공개 (${f.floor - 1}층 보스 처치 시 해금)</p>
            </div>
          </div>
          <div class="floor-v6-actions">
            <button class="floor-stage-btn dungeon secret-locked" disabled>
              <span>🔒 ${dgId} 던전</span>
            </button>
            <button class="floor-stage-btn boss secret-locked" disabled>
              <span>🔒 ${f.floor}층 보스</span>
            </button>
          </div>
        </div>${climbConnector}`;
    }

    const canEnterDg = floorReached && !memberLocked;
    const canEnterBoss = bossOpen && !memberLocked;

    const bossPKey = getEffectiveBossPortraitKey(f.floor);
    const bossHas3d = hasAny3dPortraitSpec(bossPKey);
    const bossSrc = bossHas3d ? resolveAnyPortraitSrc(bossPKey, f.portrait) : f.portrait;
    const frontierBadge = isFrontier ? `<span class="floor-frontier-pill">현재 공략층</span>` : '';

    return `
      <div class="floor-item-v6${isFrontier ? ' floor-current-frontier' : ''}" data-tower-floor="${f.floor}" ${memberLocked ? 'style="opacity:0.82"' : ''}>
        <div class="floor-v6-top">
          <img class="floor-boss-portrait${bossHas3d ? ' is-3d' : ''}" ${bossHas3d ? `data-portrait-key="${bossPKey}"` : ''} src="${bossSrc}" alt="${f.name}" />
          <div class="floor-meta">
            <h4 style="display:flex;align-items:center;gap:5px;flex-wrap:wrap">
              <span>${f.floor}층 · ${f.theme}</span>${frontierBadge}
            </h4>
            <p>보스: ${f.name} (Lv.${f.minLv}~${f.maxLv} · ${fMat ? `${fMat.icon}${fMat.shortName}` : '재료'})</p>
          </div>
        </div>
        <div class="floor-v6-actions">
          <button class="floor-stage-btn dungeon ${dgCleared ? 'cleared' : ''}" data-dungeon="${dgId}" ${canEnterDg ? '' : 'disabled'}>
            <span>${memberLocked ? '🔒 ' : (dgCleared ? '✔ ' : '🗺️ ')}${dgId} 던전</span>
          </button>
          <button class="floor-stage-btn boss" data-floor="${f.floor}" ${canEnterBoss ? '' : 'disabled'}>
            <span>${!canEnterBoss ? '🔒 ' : '💀 '}${f.floor}층 보스${canEnterBoss && !clearedBossGifts.includes(f.floor) ? ' 🎁' : ''}</span>
          </button>
        </div>
      </div>${climbConnector}`;
  }).join('');

  list.querySelectorAll('button[data-dungeon]').forEach((btn) => {
    btn.addEventListener('click', () => startDungeonCombat(btn.dataset.dungeon));
  });
  list.querySelectorAll('button[data-floor]').forEach((btn) => {
    btn.addEventListener('click', () => startFloorCombat(Number(btn.dataset.floor)));
  });

  // Auto-scroll to the bottom (1F) / current frontier floor so player climbs UP from Floor 1!
  const scrollTowerToBottom = () => {
    const scrollers = [list, list?.parentElement, document.querySelector('#modal-tower .modal-body'), document.querySelector('#modal-tower > div')].filter(Boolean);
    const frontierEl = list.querySelector('.floor-current-frontier');
    if (maxUnlockedFloor <= 2) {
      scrollers.forEach((sc) => {
        if (sc.scrollHeight > sc.clientHeight + 4) sc.scrollTop = sc.scrollHeight;
      });
    } else if (frontierEl) {
      frontierEl.scrollIntoView({ block: 'center', behavior: 'instant' });
    } else {
      scrollers.forEach((sc) => {
        if (sc.scrollHeight > sc.clientHeight + 4) sc.scrollTop = sc.scrollHeight;
      });
    }
  };
  requestAnimationFrame(() => {
    scrollTowerToBottom();
    setTimeout(scrollTowerToBottom, 50);
  });
}

const btnTowerParty = document.getElementById('btn-tower-open-party');
if (btnTowerParty) {
  btnTowerParty.addEventListener('click', () => {
    closeAllModals();
    openPartyBoardModal(); window.dispatchEvent(new Event('sao-partyboard-open'));
  });
}

const _unlockDemoBtn = document.getElementById('btn-unlock-demo');
if (_unlockDemoBtn) _unlockDemoBtn.remove();

const SAO_MENU_META = {
  profile:  { kr: '플레이어 프로필', en: 'SYSTEM MENU // PROFILE' },
  ranking:  { kr: '서버 연동 & 전투력 랭킹', en: 'SYSTEM MENU // RANKING' },
  settings: { kr: '그래픽 · 환경 설정', en: 'SYSTEM MENU // OPTIONS' },
  system:   { kr: '시스템 · 캐릭터 변경', en: 'SYSTEM MENU // LOGOUT' }
};

function renderSoloAiSquadPreview(modal) {
  if (!modal) return;
  const preview = modal.querySelector('.sao-ai-squad-preview');
  if (!preview) return;
  const roster = getAiSquadRoster(save);
  preview.innerHTML = roster.map((m) => {
    const wt = WEAPON_TYPES[m.weaponTypeId] || WEAPON_TYPES.one_hand_sword;
    const wepPng = `./assets/weapons/icons/${wt.id}_t1.png`;
    return `
      <div class="sao-ai-chip">
        <span class="sao-ai-wep-wrap"><img class="sao-ai-wep-img" src="${wepPng}" alt="${wt.shortName}" /></span>
        <strong>${m.name}</strong>
        <small>${wt.shortName}</small>
      </div>`;
  }).join('');

  // Inject single compact "👤 동료 교체" button right below the 3 AI cards (무기 랜덤 변경 버튼 제거)
  let toolRow = modal.querySelector('.sao-ai-roster-tools');
  if (!toolRow) {
    toolRow = document.createElement('div');
    toolRow.className = 'sao-ai-roster-tools';
    toolRow.innerHTML = `
      <button type="button" class="sao-ai-tool-btn" id="btn-ai-reroll-names">👤 동료 교체</button>
    `;
    preview.insertAdjacentElement('afterend', toolRow);
    toolRow.querySelector('#btn-ai-reroll-names')?.addEventListener('click', () => {
      randomizeAiSquadWeapons(save, true);
      renderSoloAiSquadPreview(modal);
      showToast('👤 새로운 AI 동료로 교체했습니다!');
    });
  }

  // Inject compact "👥 파티 모집" small button right beside Cancel button!
  const cancelBtn = document.getElementById('btn-ai-confirm-cancel');
  if (cancelBtn && !modal.querySelector('#btn-ai-open-party')) {
    const bottomRow = document.createElement('div');
    bottomRow.className = 'sao-ai-bottom-row';
    const partyBtn = document.createElement('button');
    partyBtn.type = 'button';
    partyBtn.id = 'btn-ai-open-party';
    partyBtn.className = 'sao-ai-party-mini-btn';
    partyBtn.textContent = '👥 파티 모집';
    partyBtn.addEventListener('click', () => {
      closeSoloAiConfirmModal();
      closeAllModals();
      openPartyBoardModal(); window.dispatchEvent(new Event('sao-partyboard-open'));
    });
    cancelBtn.parentElement.insertBefore(bottomRow, cancelBtn);
    bottomRow.appendChild(partyBtn);
    bottomRow.appendChild(cancelBtn);
    cancelBtn.textContent = '취소';
  }
}

function openSoloAiConfirmModal(cfg) {
  state.pendingAiEntry = cfg;
  const modal = document.getElementById('modal-ai-confirm');
  if (!modal) {
    save.aiSquad = true;
    persistSave();
    if (cfg.kind === 'boss') startFloorCombat(cfg.floor, { aiDecided: true });
    else startDungeonCombat(cfg.dungeonId, { aiDecided: true });
    return;
  }
  const titleEl = document.getElementById('sao-ai-stage-title');
  const subEl = document.getElementById('sao-ai-stage-sub');
  if (titleEl) titleEl.textContent = cfg.title || '던전 입장';
  if (subEl) subEl.textContent = cfg.subtitle || '혼자 입장합니다. AI 동료와 함께 출격할까요?';
  renderSoloAiSquadPreview(modal);
  modal.classList.remove('hidden');
}

function closeSoloAiConfirmModal() {
  state.pendingAiEntry = null;
  document.getElementById('modal-ai-confirm')?.classList.add('hidden');
}

function resolveSoloAiConfirm(withAi) {
  const cfg = state.pendingAiEntry;
  closeSoloAiConfirmModal();
  if (!cfg || !save) return;
  save.aiSquad = Boolean(withAi);
  persistSave();
  showToast(withAi ? '🤖 AI 협동 파티원과 함께 출격합니다!' : '⚔️ 단독(솔로) 모드로 출격합니다!');
  if (cfg.kind === 'boss') {
    startFloorCombat(cfg.floor, { aiDecided: true });
  } else {
    startDungeonCombat(cfg.dungeonId, { aiDecided: true });
  }
}

document.getElementById('btn-ai-confirm-yes')?.addEventListener('click', () => resolveSoloAiConfirm(true));
document.getElementById('btn-ai-confirm-no')?.addEventListener('click', () => resolveSoloAiConfirm(false));
document.getElementById('btn-ai-confirm-cancel')?.addEventListener('click', closeSoloAiConfirmModal);
document.getElementById('modal-ai-confirm')?.addEventListener('click', (e) => {
  if (e.target && e.target.id === 'modal-ai-confirm') closeSoloAiConfirmModal();
});

document.getElementById('modal-party')?.addEventListener('click', (e) => {
  if (e.target && e.target.id === 'modal-party') closeAllModals();
});

document.querySelectorAll('.sao-orb-btn[data-saotab]').forEach((btn) => {
  btn.addEventListener('click', () => {
    const nextTab = btn.dataset.saotab || 'profile';
    if (state.saoMenuTab === nextTab) return;
    state.saoMenuTab = nextTab;
    renderPartyModal();
  });
});

function renderPartyModal() {
  if (!save) return;
  const tab = SAO_MENU_META[state.saoMenuTab] ? state.saoMenuTab : 'profile';
  state.saoMenuTab = tab;

  document.querySelectorAll('.sao-orb-btn[data-saotab]').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.saotab === tab);
  });

  const enEl = document.querySelector('#modal-party .sao-menu-en');
  const krEl = document.getElementById('sao-menu-sub');
  if (enEl) enEl.textContent = SAO_MENU_META[tab].en;
  if (krEl) krEl.textContent = SAO_MENU_META[tab].kr;

  const bodyEl = document.getElementById('sao-menu-body');
  if (!bodyEl) return;

  const stats = getPlayerStats();
  const wt = stats.wepType || WEAPON_TYPES.sword_shield;
  const eqWep = save.equipped?.weapon;
  const cs = getCloudStatus();
  const pr = getPartyRoleInfo(save);
  const peers = Object.values(state.remotePeers);

  if (tab === 'profile') {
    const genderLabel = save.gender === 'female' ? '♀ 여성' : '♂ 남성';
    const guildText = save.guildName ? `🏰 ${save.guildName} (Lv.${save.guildLevel || 1})` : '미가입';
    const partyText = pr.inParty
      ? `${pr.isHost ? '👑 파티장' : '👥 파티원'} · ${pr.party.title} (${pr.memberCount}/${pr.maxMembers}명)`
      : '솔로 (입장 시 AI 동행 선택)';
    const onlinePeersHtml = peers.length > 0
      ? `<div class="sao-section-box">
          <div class="sao-sec-head"><span>🌐 접속 중인 파티원</span><small>${peers.length}명</small></div>
          ${peers.map((p) => `<div class="sao-kv-row"><span>${p.name}</span><strong>${WEAPON_TYPES[p.weaponTypeId]?.shortName || '무기'}</strong></div>`).join('')}
        </div>`
      : '';

    bodyEl.innerHTML = `
      <div class="sao-profile-banner">
        <div class="sao-avatar-crest">${wt.icon || '⚔️'}</div>
        <div class="sao-profile-meta">
          <div class="sao-profile-name-row">
            <strong>${save.name}</strong>
            <span class="sao-lv-pill">Lv.${save.level || 1}</span>
            <span class="sao-gender-pill ${save.gender === 'female' ? 'female' : 'male'}">${genderLabel}</span>
          </div>
          <div class="sao-profile-sub">${wt.name} · ${eqWep ? eqWep.name : '기본 무기'}${eqWep?.plus ? ` +${eqWep.plus}` : ''}</div>
          <div class="sao-cp-bar">
            <span>전투력 CP</span>
            <strong>⚔️ ${(stats.combatPower || 0).toLocaleString()}</strong>
          </div>
        </div>
      </div>

      <div class="sao-section-box">
        <div class="sao-kv-row"><span>최고 도달 층</span><strong>${save.unlockedFloor || 1}F 아인크라드</strong></div>
        <div class="sao-kv-row"><span>소속 길드</span><strong>${guildText}</strong></div>
        <div class="sao-kv-row"><span>현재 파티</span><strong>${partyText}</strong></div>
        <div class="sao-kv-row">
          <span>클라우드 동기화</span>
          <strong class="${cs.status === 'online' ? 'sao-txt-ok' : 'sao-txt-warn'}">
            ${cs.status === 'online' ? '☁️ 온라인 연결됨' : '💾 로컬 저장 모드'}
          </strong>
        </div>
      </div>

      ${onlinePeersHtml}

      <div class="sao-quick-list">
        <button type="button" class="sao-list-btn" id="btn-sao-open-partyboard">
          <span class="sao-list-ico">👥</span>
          <span class="sao-list-txt"><strong>멀티 파티 모집 게시판</strong><small>다른 유저와 던전·보스 협동 공략</small></span>
          <span class="sao-list-arr">›</span>
        </button>
        <button type="button" class="sao-list-btn" id="btn-sao-open-patch">
          <span class="sao-list-ico">📜</span>
          <span class="sao-list-txt"><strong>패치노트 &amp; 드랍 확률표</strong><small>최신 업데이트 내역 및 속성 상성표</small></span>
          <span class="sao-list-arr">›</span>
        </button>
        <button type="button" class="sao-list-btn" id="btn-sao-save-quick">
          <span class="sao-list-ico">☁️</span>
          <span class="sao-list-txt"><strong>즉시 클라우드 저장</strong><small>현재 캐릭터 데이터 및 랭킹 동기화</small></span>
          <span class="sao-list-arr">›</span>
        </button>
      </div>
    `;

    document.getElementById('btn-sao-open-partyboard')?.addEventListener('click', () => {
      closeAllModals();
      openPartyBoardModal(); window.dispatchEvent(new Event('sao-partyboard-open'));
    });
    document.getElementById('btn-sao-open-patch')?.addEventListener('click', () => {
      closeAllModals();
      renderPatchModal();
      document.getElementById('modal-patch')?.classList.remove('hidden');
    });
    document.getElementById('btn-sao-save-quick')?.addEventListener('click', async () => {
      try {
        await saveCloudAccountNow(account);
        updateHud();
        showToast('☁️ 클라우드 저장 및 랭킹 등록 완료!');
      } catch {
        showToast('⚠️ 서버 저장 실패 (네트워크 확인)');
      }
    });
    return;
  }

  if (tab === 'ranking') {
    bodyEl.innerHTML = `
      <div class="sao-section-box">
        <div class="sao-sec-head">
          <span>☁️ 서버 연동 (${cs.status === 'online' ? '접속됨' : '로컬 저장'})</span>
          <button type="button" class="sao-mini-btn" id="btn-cloud-save-now">💾 즉시 저장</button>
        </div>
        <div class="cloud-lb-list sao-lb-list" id="cloud-lb-list">
          <div style="color:#94a3b8;font-size:11px;text-align:center;padding:12px">전투력 랭킹 불러오는 중...</div>
        </div>
      </div>
    `;
    document.getElementById('btn-cloud-save-now')?.addEventListener('click', async () => {
      try {
        await saveCloudAccountNow(account);
        updateHud();
        showToast('☁️ 클라우드 저장 및 랭킹 등록 완료!');
        refreshLeaderboardUi();
      } catch {
        showToast('⚠️ 서버 저장 실패 (네트워크 확인)');
      }
    });
    refreshLeaderboardUi();
    return;
  }

  if (tab === 'settings') {
    const curDesc = GFX_PRESETS[perfConfig.presetId]?.label || '보통 (45fps)';
    bodyEl.innerHTML = `
      <div class="sao-section-box">
        <div class="sao-sec-head">
          <span>🔋 그래픽 · 발열 최적화</span>
          <small id="gfx-preset-desc">${curDesc}</small>
        </div>
        <div class="sao-gfx-grid">
          <button type="button" class="sao-gfx-btn ${perfConfig.presetId === 'low' ? 'active' : ''}" data-gfx="low">
            <strong>🔋 절전</strong>
            <small>30fps · 발열최소</small>
          </button>
          <button type="button" class="sao-gfx-btn ${perfConfig.presetId === 'med' ? 'active' : ''}" data-gfx="med">
            <strong>⚖️ 보통</strong>
            <small>45fps · 추천</small>
          </button>
          <button type="button" class="sao-gfx-btn ${perfConfig.presetId === 'high' ? 'active' : ''}" data-gfx="high">
            <strong>✨ 최고</strong>
            <small>60fps · 그림자ON</small>
          </button>
        </div>
      </div>

      <div class="sao-section-box">
        <div class="sao-sec-head">
          <span>✨ 3D 리얼 모델 · AI 동행 안내</span>
          <small>상시 적용</small>
        </div>
        <div class="sao-info-note">
          • 캐릭터·몬스터 <strong>3D 리얼 모델</strong>이 상시 활성화되어 있습니다.<br/>
          • 혼자 던전이나 층 보스에 입장할 때마다 <strong>AI 동료 동행 여부</strong>를 바로 선택할 수 있습니다.
        </div>
      </div>

      <div class="sao-section-box">
        <div class="sao-sec-head">
          <span>🧪 테스트 지원 도구</span>
          <small>보유 ♦️ ${(save.ruby || 0).toLocaleString()}</small>
        </div>
        <div class="sao-test-row">
          <button type="button" class="sao-test-btn ruby" id="btn-test-ruby-500">
            🎁 테스트 루비 +500
          </button>
          <button type="button" class="sao-test-btn wep" id="btn-test-weapons-5">
            ⚔️ 무기 6종 체험 지급 (이도류 포함)
          </button>
        </div>
        <div class="sao-test-row" style="margin-top:6px">
          <button type="button" class="sao-test-btn restore" id="btn-restore-geomsa17" style="grid-column:1 / -1">
            🛠️ 검사_17 (Lv.29 · 5층 · 재화/재료/장비) 데이터 복구
          </button>
        </div>
      </div>
    `;

    bodyEl.querySelectorAll('[data-gfx]').forEach((btn) => {
      btn.addEventListener('click', () => {
        applyGraphicsPreset(btn.dataset.gfx, true);
        bodyEl.querySelectorAll('[data-gfx]').forEach((b) => {
          b.classList.toggle('active', b.dataset.gfx === perfConfig.presetId);
        });
      });
    });

    document.getElementById('btn-test-ruby-500')?.addEventListener('click', () => {
      if (!save) return;
      save.ruby = (save.ruby || 0) + 500;
      persistSave();
      updateHud();
      renderPartyModal();
      showToast(`🎁 테스트 루비 +500 지급 완료! (보유: ♦️ ${save.ruby.toLocaleString()})`);
    });

    document.getElementById('btn-test-weapons-5')?.addEventListener('click', () => {
      if (!save) return;
      const fl = Math.max(1, Math.min(10, save.unlockedFloor || 1));
      ACTIVE_WEAPON_ORDER.forEach((wid) => {
        const it = generateLootItem({ floorNum: fl, forcedSlot: 'weapon', forcedWeaponType: wid, forcedRarity: 'rare' });
        addGearToBagOrStorage(save, it);
      });
      persistSave();
      updateHud();
      showToast('⚔️ 무기 6종(검방·한손검·레이피어·단검·대검·이도류)을 가방에 지급했습니다!');
    });

    document.getElementById('btn-restore-geomsa17')?.addEventListener('click', async () => {
      if (!save) return;
      if (!confirm('현재 캐릭터를 [검사_17 · Lv.29 · 5층 해금 · COL 51,731 · 강화석 460 · 루비 1,468 · 재료/포션/선물상자 49개 · 룬 골렘+1 · 6종 장비] 상태로 복구할까요?')) {
        return;
      }
      // 1) Core character identity, level, progression & currencies (matched from v21.49 screenshots)
      save.name = '검사_17';
      save.level = 29;
      save.exp = 0;
      save.unlockedFloor = 5;
      save.clearedFloors = [1, 2, 3, 4];
      save.clearedDungeons = ['1-1', '2-1', '3-1', '4-1', '5-1'];
      save.bossKills = Math.max(save.bossKills || 0, 12);
      save.mobKills = Math.max(save.mobKills || 0, 120);
      save.col = 51731;
      save.stone = 460;
      save.ruby = 1468;
      save.allocStats = { str: 0, vit: 0, agi: 0, dex: 0, res: 0 };
      save.statPoints = 29 * STAT_PTS_PER_LV;
      save.skillPoints = Math.max(29 * SKILL_POINTS_PER_LEVEL, 26);

      // 2) Floor 1~5 Exclusive Crafting Materials (exact counts from Forge screenshot)
      ensureMaterialsSave(save);
      save.materials.mat_f1 = 140;
      save.materials.mat_f2 = 20;
      save.materials.mat_f3 = 9;
      save.materials.mat_f4 = 3;
      save.materials.mat_f5 = 1;

      // 3) Consumables: HP하급 x138, HP중급 x33 (Q1), HP상급 x10, HP최상급 x1, 선물상자 x49
      ensureConsumablesSave(save);
      save.consumables = {};
      const consEntries = Object.entries(CONSUMABLE_ITEMS || {});
      const findConsId = (pred) => {
        const hit = consEntries.find(([cid, def]) => def && !isRemovedConsumableId(cid) && pred(cid, def));
        return hit ? hit[0] : null;
      };
      const idHpLow  = findConsId((id, d) => /하급/.test(d.name || d.shortName || '') && /hp|체력/i.test(`${id} ${d.name} ${d.shortName}`));
      const idHpMid  = findConsId((id, d) => /중급/.test(d.name || d.shortName || '') && /hp|체력/i.test(`${id} ${d.name} ${d.shortName}`));
      const idHpHigh = findConsId((id, d) => /상급/.test(d.name || d.shortName || '') && !/최상급/.test(d.name || d.shortName || '') && /hp|체력/i.test(`${id} ${d.name} ${d.shortName}`));
      const idHpTop  = findConsId((id, d) => /최상급/.test(d.name || d.shortName || '') && /hp|체력/i.test(`${id} ${d.name} ${d.shortName}`));
      const idGift   = findConsId((id, d) => /선물|상자/.test(d.name || d.shortName || '') || d.type === 'box' || id.includes('box') || id.includes('gift'));

      if (idHpLow)  save.consumables[idHpLow] = 138;
      if (idHpMid)  save.consumables[idHpMid] = 33;
      if (idHpHigh) save.consumables[idHpHigh] = 10;
      if (idHpTop)  save.consumables[idHpTop] = 1;
      if (idGift)   save.consumables[idGift] = 49;
      save.quickSlots = [idHpMid || idHpLow || null, null, null];

      // 4) Pet: 룬 골렘 +1 (auto-probe native pets.js storage format safely)
      ensurePetsSave(save);
      if (PET_CATALOG && typeof PET_CATALOG === 'object') {
        const golemEntry = Object.entries(PET_CATALOG).find(([, p]) => p && /룬\s*골렘|골렘/.test(p.name || ''));
        if (golemEntry) {
          const [pid] = golemEntry;
          try {
            const probeNum = getEquippedPetBonuses({ pets: { [pid]: 2 }, equippedPetId: pid });
            if (probeNum && probeNum.pet && (probeNum.dupLv || 0) >= 1) {
              save.pets[pid] = 2;
            } else {
              save.pets[pid] = { count: 2, dupLv: 1 };
            }
          } catch {
            save.pets[pid] = 2;
          }
          save.equippedPetId = pid;
        }
      }

      // 5) Equipped Gear (Kobold Vanguard 4-Set + +4 Epic Dual Blades) & Bag 6-Weapon Set + Lv.20 Heroic Gear
      const eqDual = generateLootItem({ floorNum: 3, forcedSlot: 'weapon', forcedWeaponType: 'dual_blades', forcedRarity: 'rare', forcedLevel: 10, forcedSetId: 'f1_kobold' });
      eqDual.plus = 4;
      save.equipped = {
        weapon: eqDual,
        head: generateLootItem({ floorNum: 2, forcedSlot: 'head', forcedRarity: 'rare', forcedLevel: 8, forcedSetId: 'f1_kobold' }),
        chest: generateLootItem({ floorNum: 2, forcedSlot: 'chest', forcedRarity: 'epic', forcedLevel: 10, forcedSetId: 'f1_kobold' }),
        legs: generateLootItem({ floorNum: 2, forcedSlot: 'legs', forcedRarity: 'rare', forcedLevel: 7, forcedSetId: 'f1_kobold' }),
        boots: generateLootItem({ floorNum: 2, forcedSlot: 'boots', forcedRarity: 'rare', forcedLevel: 5, forcedSetId: 'f1_kobold' }),
        cloak: generateLootItem({ floorNum: 2, forcedSlot: 'cloak', forcedRarity: 'uncommon', forcedLevel: 5, forcedSetId: 'f1_kobold' }),
        necklace: generateLootItem({ floorNum: 2, forcedSlot: 'necklace', forcedRarity: 'rare', forcedLevel: 8, forcedSetId: 'f1_kobold' }),
        accessory: generateLootItem({ floorNum: 5, forcedSlot: 'accessory', forcedRarity: 'epic', forcedLevel: 20, forcedSetId: 'f1_kobold' })
      };

      const restoredBag = [
        generateLootItem({ floorNum: 5, forcedSlot: 'weapon', forcedWeaponType: 'greatsword', forcedRarity: 'rare', forcedLevel: 18 }),
        generateLootItem({ floorNum: 4, forcedSlot: 'weapon', forcedWeaponType: 'one_hand_sword', forcedRarity: 'epic', forcedLevel: 15 }),
        generateLootItem({ floorNum: 4, forcedSlot: 'weapon', forcedWeaponType: 'sword_shield', forcedRarity: 'rare', forcedLevel: 14 }),
        generateLootItem({ floorNum: 4, forcedSlot: 'weapon', forcedWeaponType: 'rapier', forcedRarity: 'rare', forcedLevel: 14 }),
        generateLootItem({ floorNum: 4, forcedSlot: 'weapon', forcedWeaponType: 'dagger', forcedRarity: 'rare', forcedLevel: 14 }),
        generateLootItem({ floorNum: 5, forcedSlot: 'legs', forcedRarity: 'epic', forcedLevel: 20 }),
        generateLootItem({ floorNum: 5, forcedSlot: 'accessory', forcedRarity: 'epic', forcedLevel: 20 }),
        generateLootItem({ floorNum: 3, forcedSlot: 'legs', forcedRarity: 'legendary', forcedLevel: 6 })
      ];
      save.bag = restoredBag;
      ensureWeaponSystemSave(save);
      hydrateCharacter(save);
      sortGearListByRarity(save.bag);
      syncPlayerMaxHp();
      state.player.hp = state.player.maxHp;
      rebuildPlayerMesh();
      persistSave();
      try { await saveCloudAccountNow(account); } catch {}
      updateHud();
      renderPartyModal();
      showToast('🛠️ 검사_17 (Lv.29 · 5층 · 재화/재료/포션/장비) 데이터 복구 및 클라우드 저장 완료!');
    });

    return;
  }

  // tab === 'system' (Logout / Character Select)
  bodyEl.innerHTML = `
    <div class="sao-logout-hero">
      <div class="sao-logout-ring" aria-hidden="true"><svg viewBox="0 0 32 32" width="28" height="28" fill="none"><path d="M16 6V16" stroke="#fde047" stroke-width="2.8" stroke-linecap="round"/><path d="M10.5 9.5C7.9 11.4 6.5 14.4 6.8 17.8C7.2 22.4 11.2 26 16 26C20.8 26 24.8 22.4 25.2 17.8C25.5 14.4 24.1 11.4 21.5 9.5" stroke="#fbbf24" stroke-width="2.6" stroke-linecap="round"/></svg></div>
      <h4>AINCRAD SYSTEM LOGOUT</h4>
      <p>이동 전 현재 캐릭터 진행 상태와 장비가 자동으로 안전하게 저장됩니다.</p>
    </div>
    <div class="sao-quick-list">
      <button type="button" class="sao-list-btn accent-orange" id="btn-goto-char-select">
        <span class="sao-list-ico">👤</span>
        <span class="sao-list-txt"><strong>캐릭터 선택 / 새 모험가 생성</strong><small>로비 캐릭터 슬롯 화면으로 이동</small></span>
        <span class="sao-list-arr">›</span>
      </button>
      <button type="button" class="sao-list-btn" id="btn-sao-open-exit">
        <span class="sao-list-ico">🚪</span>
        <span class="sao-list-txt"><strong>게임 종료</strong><small>클라우드 저장 후 안전하게 종료</small></span>
        <span class="sao-list-arr">›</span>
      </button>
    </div>
  `;

  document.getElementById('btn-goto-char-select')?.addEventListener('click', () => {
    persistAccount();
    openCharacterScreen(false);
  });
  document.getElementById('btn-sao-open-exit')?.addEventListener('click', () => {
    closeAllModals();
    document.getElementById('modal-exit-confirm')?.classList.remove('hidden');
  });
}

async function refreshLeaderboardUi() {
  const listEl = document.getElementById('cloud-lb-list');
  if (!listEl) return;
  try {
    const rows = await fetchCpLeaderboard(15);
    if (!rows || rows.length === 0) {
      listEl.innerHTML = '<div style="color:#94a3b8;font-size:11px;text-align:center;padding:10px">아직 등록된 랭킹 데이터가 없습니다.</div>';
      return;
    }
    listEl.innerHTML = rows.map((r, idx) => {
      const jb = JOB_CLASSES[r.jobId] || JOB_CLASSES.warrior;
      const isMe = save && r.charId === save.id;
      return `
        <div class="cloud-lb-row ${isMe ? 'me' : ''}">
          <span class="cloud-lb-rank">#${idx + 1}</span>
          <span class="cloud-lb-name">${jb.icon} ${r.name} <small style="color:#94a3b8">Lv.${r.level || 1}</small></span>
          <span class="cloud-lb-cp">⚔️ ${(r.cp || 0).toLocaleString()}</span>
        </div>`;
    }).join('');
  } catch {
    listEl.innerHTML = '<div style="color:#94a3b8;font-size:11px;text-align:center;padding:10px">랭킹을 불러올 수 없습니다.</div>';
  }
}

preloadGlbAssets({
  onLoaded: (loadedKey) => {
    if (!isGlbEnabled()) return;
    if (loadedKey === 'forest_pig' || loadedKey === 'pig_base' || loadedKey === 'goblin_dual') {
      const baked = bakePortraitsForGlbKey(renderer, loadedKey);
      if (baked.length > 0) refreshAllPortraitElements(renderer);
    }
    if (loadedKey === 'magma_goblin' || loadedKey === 'goblin_mage' || loadedKey === 'orc_warrior' || loadedKey === 'orc_archer' || loadedKey === 'orc_berserker' || loadedKey === 'ghoul' || loadedKey === 'ashen_troll' || loadedKey === 'tree_golem' || loadedKey === 'boss_tree_golem' || loadedKey === 'magma_golem' || loadedKey === 'bone_golem_boss' || loadedKey === 'bog_golem' || loadedKey === 'flower_tree_golem_boss' || loadedKey === 'sea_occultist' || loadedKey === 'undead_pirate_boss' || loadedKey === 'skeleton_warrior' || loadedKey === 'skeleton_king_boss') {
      refreshCustom3dPortraitElements();
    }
    if (loadedKey && loadedKey !== 'kirito' && loadedKey !== 'yuuki' && loadedKey !== 'warrior_sword_shield') {
      return;
    }
    if (state.mode === 'char_select' || state.mode === 'char_create') {
      if (state.previewMesh?.userData?.previewWep) {
        setPreviewMesh(
          state.previewMesh.userData.previewWep,
          state.previewMesh.userData.previewGlow,
          state.previewMesh.userData.previewGender || 'male'
        );
      }
    } else if (save) {
      rebuildPlayerMesh();
    }
  }
});

// --- Main Loop (Thermal-Optimized with FPS Cap, Idle Throttle, & Zero-GC Vectors) ---
let lastTime = performance.now(), lastHudTime = 0, syncAccum = 0;
const _camGoalVec = new THREE.Vector3();

function animate(now) {
  requestAnimationFrame(animate);

  // 1) Pause 3D loop completely when tab/app is in background
  if (document.hidden) {
    lastTime = now;
    return;
  }

  // 2) Respect target FPS cap (30 / 45 / 60fps) + drop to ~4fps when browsing a modal in Town
  const invAvatarActive = Boolean(getInvAvatarCanvas());
  const modalOpenTown = state.mode === 'town' && isAnyModalOpen() && !invAvatarActive;
  const frameInterval = modalOpenTown ? 250 : (invAvatarActive ? Math.max(perfConfig.minFrameMs, 33) : perfConfig.minFrameMs);
  const elapsedMs = now - lastTime;
  if (elapsedMs < frameInterval - 1.2) return;

  const dt = Math.min(0.06, elapsedMs / 1000);
  lastTime = now;

  if (state.mode === 'char_select' || state.mode === 'char_create') {
    if (state.previewMesh) {
      state.previewMesh.rotation.y += dt * 0.65;
      if (state.previewMesh.userData?.animCtrl) {
        state.previewMesh.userData.animCtrl.setLocomotion('idle', 1.0);
        state.previewMesh.userData.animCtrl.update(dt);
      }
    }
    const vpC = getViewportModeInfo();
    const splitShiftX = (vpC.isLandscape && vpC.w >= 600) ? (vpC.isPc ? 1.18 : 0.95) : 0;
    if (state.mode === 'char_create') {
      _camGoalVec.set(splitShiftX, vpC.isLandscape ? 1.52 : 1.85, vpC.isLandscape ? 4.35 : 4.45);
      camera.position.lerp(_camGoalVec, 0.12);
      camera.lookAt(splitShiftX, vpC.isLandscape ? 0.92 : 0.72, 0);
    } else {
      _camGoalVec.set(splitShiftX, vpC.isLandscape ? 1.68 : 2.4, vpC.isLandscape ? 4.85 : 5.2);
      camera.position.lerp(_camGoalVec, 0.1);
      camera.lookAt(splitShiftX, vpC.isLandscape ? 0.95 : 0.9, 0);
    }
    renderer.render(scene, camera);
    return;
  }

  if (state.hitstopTimer > 0) { state.hitstopTimer -= dt; renderer.render(scene, camera); return; }

  state.player.dodgeCd = Math.max(0, state.player.dodgeCd - dt);
  if ((state.player.parryStunTimer || 0) > 0) state.player.parryStunTimer = Math.max(0, state.player.parryStunTimer - dt);
  state.player.guardCd = Math.max(0, (state.player.guardCd || 0) - dt);
  if ((state.player.parryWindowTimer || 0) > 0) {
    state.player.parryWindowTimer = Math.max(0, state.player.parryWindowTimer - dt);
  }
  if ((state.player.guardTimer || 0) > 0) {
    state.player.guardElapsed = (state.player.guardElapsed || 0) + dt;
    state.player.guardTimer = Math.max(0, state.player.guardTimer - dt);
    if (state.player.guardTimer <= 0) {
      cancelPlayerGuard(1.0);
    }
  }
  state.player.sk1Cd = Math.max(0, state.player.sk1Cd - dt);
  state.player.sk2Cd = Math.max(0, state.player.sk2Cd - dt);
  state.player.atkCd = Math.max(0, state.player.atkCd - dt);
  state.player.potionCd = Math.max(0, state.player.potionCd - dt);
  state.player.invulnTimer = Math.max(0, state.player.invulnTimer - dt);
  if ((state.player.shieldTimer || 0) > 0) {
    state.player.shieldTimer = Math.max(0, state.player.shieldTimer - dt);
    if (state.player.shieldTimer <= 0) {
      state.player.shield = 0;
    }
  }
  Object.values(state.remotePeers).forEach((p) => {
    if (p && (p.shieldTimer || 0) > 0) {
      p.shieldTimer = Math.max(0, p.shieldTimer - dt);
      if (p.shieldTimer <= 0) p.shield = 0;
    }
  });

  if (tickActiveBuffs(state.player.activeBuffs, dt)) {
    syncPlayerMaxHp();
  }

  if (state.mode === 'town') {
    const modalOpen = isAnyModalOpen();
    let mx = modalOpen ? 0 : joy.dx;
    let mz = modalOpen ? 0 : joy.dz;
    if (!modalOpen) {
      if (keys['KeyW'] || keys['ArrowUp']) mz -= 1;
      if (keys['KeyS'] || keys['ArrowDown']) mz += 1;
      if (keys['KeyA'] || keys['ArrowLeft']) mx -= 1;
      if (keys['KeyD'] || keys['ArrowRight']) mx += 1;
    }

    // Optional keyboard camera rotation (Q / R) in town (E is Interact)
    if (!modalOpen) {
      if (keys['KeyQ']) townCam.yaw += 1.8 * dt;
      if (keys['KeyR']) townCam.yaw -= 1.8 * dt;
    }

    const len = Math.hypot(mx, mz);
    const townSpeed = 7.6;
    let tvx = 0, tvz = 0;
    if (len > 0.05) {
      const ix = mx / Math.max(1, len);
      const iz = mz / Math.max(1, len);
      const cosY = Math.cos(townCam.yaw);
      const sinY = Math.sin(townCam.yaw);
      const wx = cosY * ix + sinY * iz;
      const wz = -sinY * ix + cosY * iz;
      tvx = wx * townSpeed;
      tvz = wz * townSpeed;
      state.player.x += tvx * dt;
      state.player.z += tvz * dt;
      townWorld.clampTownPosition(state.player);
      state.player.rotY = Math.atan2(wx, wz);
    }

    if (state.player.mesh) {
      const pCtrl = state.player.mesh.userData?.animCtrl;
      if (pCtrl) {
        state.player.mesh.position.set(state.player.x, 0, state.player.z);
        state.player.mesh.rotation.y = state.player.rotY;
        state.player.mesh.rotation.z = 0;
        pCtrl.downed = false;
        if (len > 0.62) pCtrl.setLocomotion('run', 1.05);
        else if (len > 0.05) pCtrl.setLocomotion('walk', 1.25);
        else pCtrl.setLocomotion('idle', 1.0);
        pCtrl.update(dt);
      } else {
        const bobY = len > 0.05 ? Math.abs(Math.sin(now * 0.014)) * 0.14 : 0;
        state.player.mesh.position.set(state.player.x, bobY, state.player.z);
        state.player.mesh.rotation.y = state.player.rotY;
        state.player.mesh.rotation.z = 0;
        if (state.player.mesh.userData?.weaponPivot) {
          state.player.mesh.userData.weaponPivot.rotation.x = len > 0.05 ? Math.sin(now * 0.014) * 0.22 : 0;
        }
      }
    }

    townWorld.update(dt, now * 0.001, state.player);

    const horizDist = Math.cos(townCam.pitch) * townCam.distance;
    const camY = Math.max(2.3, 1.6 + Math.sin(townCam.pitch) * townCam.distance);
    _camGoalVec.set(
      state.player.x + Math.sin(townCam.yaw) * horizDist,
      camY,
      state.player.z + Math.cos(townCam.yaw) * horizDist
    );
    camera.position.lerp(_camGoalVec, 0.14);
    const lookAheadX = state.player.x - Math.sin(townCam.yaw) * 2.2;
    const lookAheadZ = state.player.z - Math.cos(townCam.yaw) * 2.2;
    camera.lookAt(lookAheadX, 2.85, lookAheadZ);
    camera.updateMatrixWorld();
    updateTownProximityAndLabels(modalOpen);
    updateRemotePeersFrame(dt);
    broadcastMyFloorProgressToParty(false);
    syncOnlinePartyFrame(save, state.player, 'town', tvx, tvz, false);
  } else if (state.mode === 'combat') {
    const stats = getPlayerStats();

    if (MP_SYSTEM_ENABLED && !state.player.downed && state.player.mp < state.player.maxMp) {
      state.player.mp = Math.min(state.player.maxMp, state.player.mp + stats.mpRegen * dt);
    }

    if (state.player.faceLockTimer > 0) state.player.faceLockTimer = Math.max(0, state.player.faceLockTimer - dt);
    if ((state.player.skillLockTimer || 0) > 0) state.player.skillLockTimer = Math.max(0, state.player.skillLockTimer - dt);

    // Continuous attack while holding Attack button (mobile multi-touch) or Space key (PC) — paused during active skills!
    if ((attackHoldActive || keys['Space']) && !state.player.downed && state.player.dashTimer <= 0 && (state.player.skillLockTimer || 0) <= 0 && state.player.atkCd <= 0) {
      triggerAttack();
    }

    const atkBtnEl = document.getElementById('btn-attack');
    if (atkBtnEl) atkBtnEl.classList.toggle('on-cd', state.player.atkCd > 0.04);

    const duelFrozen = state.combatType === 'duel' && state.duel?.phase !== 'fight';
    let mx = duelFrozen ? 0 : joy.dx;
    let mz = duelFrozen ? 0 : joy.dz;
    if (!duelFrozen) {
      if (keys['KeyW'] || keys['ArrowUp']) mz -= 1;
      if (keys['KeyS'] || keys['ArrowDown']) mz += 1;
      if (keys['KeyA'] || keys['ArrowLeft']) mx -= 1;
      if (keys['KeyD'] || keys['ArrowRight']) mx += 1;
    }

    const len = Math.hypot(mx, mz);
    let cvx = 0, cvz = 0;
    if (state.player.dashTimer > 0 && !state.player.downed) {
      engageCombatOnPlayerAction();
      // Smooth short dash (ease-out curve: fast initial burst -> smooth deceleration, NO teleport!)
      const stepDt = Math.min(dt, state.player.dashTimer);
      const dur = Math.max(0.01, state.player.dashDuration || 0.24);
      const progress = 1 - (state.player.dashTimer / dur);
      const avgSpd = (state.player.dashDist || 2.35) / dur;
      const curSpd = avgSpd * Math.max(0.45, 1.55 - 1.1 * progress);
      cvx = state.player.dashDirX * curSpd;
      cvz = state.player.dashDirZ * curSpd;
      state.player.x += cvx * stepDt;
      state.player.z += cvz * stepDt;
      clampArenaPos(state.player);
      state.player.rotY = Math.atan2(state.player.dashDirX, state.player.dashDirZ);
      state.player.dashTimer = Math.max(0, state.player.dashTimer - dt);
      if (!state.player.dashSparkDone && progress >= 0.4) {
        state.player.dashSparkDone = true;
        combatVfx.spawnHitSparks({ x: state.player.x, y: 0.45, z: state.player.z, color: 0x34d399, count: 5 });
      }
    } else if (state.player.swingTimer > 0 && !state.player.downed) {
      // Attacking: stop completely in place until swing finishes (dodge cancels immediately)
      cvx = 0;
      cvz = 0;
    } else if (((state.player.parryStunTimer || 0) > 0 || (state.player.paralyzeTimer || 0) > 0) && !state.player.downed) {
      cvx = 0;
      cvz = 0;
    } else if ((state.player.guardTimer || 0) > 0 && !state.player.downed) {
      // Hold-to-Guard active: character stays firmly planted even if movement input is pressed!
      cvx = 0;
      cvz = 0;
    } else if ((state.player.rootTimer || 0) > 0 && !state.player.downed) {
      // v21.66 Root Snare active: movement locked in place, can still rotate / guard / parry / attack or Dodge out!
      cvx = 0;
      cvz = 0;
      if (len > 0.08) {
        state.player.rotY = Math.atan2(mx / Math.max(1, len), mz / Math.max(1, len));
      }
    } else if (len > 0.05 && !state.player.downed) {
      engageCombatOnPlayerAction();
      mx /= Math.max(1, len); mz /= Math.max(1, len);
      const slowMult = (state.player.mudSlowTimer || 0) > 0 ? 0.58 : 1.0;
      cvx = mx * stats.moveSpeed * slowMult;
      cvz = mz * stats.moveSpeed * slowMult;
      state.player.x += cvx * dt;
      state.player.z += cvz * dt;
      clampArenaPos(state.player);
      state.player.rotY = Math.atan2(mx, mz);
    }
    if (state.combatType !== 'duel' && state.combatEngaged && (state.enemyWakeTimer || 0) > 0) {
      state.enemyWakeTimer = Math.max(0, state.enemyWakeTimer - dt);
    }

    if ((state.player.mudSlowTimer || 0) > 0) {
      state.player.mudSlowTimer = Math.max(0, state.player.mudSlowTimer - dt);
    }
    if ((state.player.paralyzeImmunityTimer || 0) > 0) {
      state.player.paralyzeImmunityTimer = Math.max(0, state.player.paralyzeImmunityTimer - dt);
    }
    if ((state.player.paralyzeTimer || 0) > 0) {
      state.player.paralyzeTimer = Math.max(0, state.player.paralyzeTimer - dt);
      const pv = ensurePlayerParalyzeVfxMesh();
      pv.visible = state.player.paralyzeTimer > 0 && !state.player.downed;
      pv.position.set(state.player.x, 0, state.player.z);
      pv.rotation.y += dt * 3.8;
      if (state.player.paralyzeTimer <= 0) {
        state.player.paralyzeImmunityTimer = 1.5;
        pv.visible = false;
      }
    } else if (playerParalyzeVfxMesh && playerParalyzeVfxMesh.visible) {
      playerParalyzeVfxMesh.visible = false;
    }
    if ((state.player.rootTimer || 0) > 0) {
      state.player.rootTimer = Math.max(0, state.player.rootTimer - dt);
      const rv = ensurePlayerRootVfxMesh();
      rv.visible = state.player.rootTimer > 0 && !state.player.downed;
      rv.position.set(state.player.x, 0, state.player.z);
      rv.rotation.y += dt * 2.2;
      const pulse = 0.94 + Math.sin(now * 0.012) * 0.08;
      rv.scale.set(pulse, 1.0, pulse);
    } else if (playerRootVfxMesh && playerRootVfxMesh.visible) {
      playerRootVfxMesh.visible = false;
    }
    const isSwingingNow = state.player.swingTimer > 0 || (state.player.guardTimer || 0) > 0 || (state.player.rootTimer || 0) > 0 || (state.player.paralyzeTimer || 0) > 0;
    if (state.player.mesh) {
      const pCtrl = state.player.mesh.userData?.animCtrl;
      state.player.mesh.position.set(state.player.x, 0, state.player.z);
      state.player.mesh.rotation.y = state.player.rotY;
      if (pCtrl) {
        state.player.mesh.rotation.z = 0;
        pCtrl.downed = Boolean(state.player.downed);
        if (state.player.swingTimer > 0) state.player.swingTimer = Math.max(0, state.player.swingTimer - dt);
        if (!isSwingingNow && len > 0.55 && !state.player.downed) pCtrl.setLocomotion('run', 0.94);
        else if (!isSwingingNow && len > 0.05 && !state.player.downed) pCtrl.setLocomotion('walk', 1.0);
        else pCtrl.setLocomotion('idle', 1.0);
        pCtrl.update(dt);
      } else {
        state.player.mesh.rotation.z = state.player.downed ? Math.PI / 2 : 0;
        if (state.player.swingTimer > 0) {
          state.player.swingTimer -= dt;
          state.player.mesh.userData.weaponPivot.rotation.x = Math.sin(state.player.swingTimer * 28) * 1.3;
        } else {
          state.player.mesh.userData.weaponPivot.rotation.x = 0;
        }
      }
    }

    for (let i = state.projectiles.length - 1; i >= 0; i--) {
      const p = state.projectiles[i];
      if (p.enemyProjectile) {
        const step = p.speed * dt;
        p.x += p.dx * step;
        p.z += p.dz * step;
        p.traveled += step;
        p.mesh.position.set(p.x, p.shape === 'arrow' ? 1.28 : (1.25 + Math.sin(p.traveled * 1.8) * 0.08), p.z);
        if (p.shape === 'boulder' || p.shape === 'thorn_seed' || p.shape === 'bone_shard') { p.mesh.rotation.y += dt * 9.0; p.mesh.rotation.x += dt * 6.0; }
        else if (p.shape !== 'arrow') p.mesh.rotation.y += dt * 5.0;

        let consumed = false;
        if (!state.player.downed && Math.hypot(state.player.x - p.x, state.player.z - p.z) <= p.hitRadius) {
          consumed = true;
          combatVfx.spawnHitSparks({ x: p.x, y: 1.2, z: p.z, color: p.color || 0xc084fc, count: 10 });
          damagePlayer(p.dmg, 'none', p.sourceBoss || state.boss);
        } else {
          for (let ai = 0; ai < state.allies.length; ai++) {
            const a = state.allies[ai];
            if (!a.downed && Math.hypot(a.x - p.x, a.z - p.z) <= p.hitRadius + 0.15) {
              consumed = true;
              combatVfx.spawnHitSparks({ x: p.x, y: 1.2, z: p.z, color: p.color || 0xc084fc, count: 8 });
              const rawAlly = Math.round(p.dmg * 0.72);
              const dmgA = Math.max(8, rawAlly - a.shield);
              a.shield = Math.max(0, a.shield - rawAlly);
              a.hp = Math.max(0, a.hp - dmgA);
              if (a.hp <= 0) a.downed = true;
              break;
            }
          }
        }
        const outOfBounds = p.traveled >= p.maxDist || Math.hypot(p.x, p.z) > 17.6;
        if (consumed || outOfBounds) {
          scene.remove(p.mesh);
          if (p.mat) p.mat.dispose();
          if (p.haloMat) p.haloMat.dispose();
          state.projectiles.splice(i, 1);
        }
      } else if (p.directional) {
        const step = p.speed * dt;
        p.x += p.dx * step;
        p.z += p.dz * step;
        p.traveled += step;
        p.mesh.position.set(p.x, 1.1, p.z);

        let hitTarget = null;
        let hitIsTotem = false;
        if (state.combatType === 'duel' && state.duel?.phase === 'fight' && state.duel.opp) {
          const opp = state.duel.opp;
          if (Math.hypot(opp.x - p.x, opp.z - p.z) <= p.hitRadius) hitTarget = opp;
        } else if (state.combatType === 'dungeon') {
          for (let mi = 0; mi < state.mobs.length; mi++) {
            const m = state.mobs[mi];
            if (m && m.hp > 0 && Math.hypot(m.x - p.x, m.z - p.z) <= (m.isMidBoss ? p.hitRadius + 0.45 : p.hitRadius)) {
              hitTarget = m;
              break;
            }
          }
        } else if (state.combatType === 'boss') {
          for (let ti = 0; ti < state.totems.length; ti++) {
            const t = state.totems[ti];
            if (Math.hypot(t.x - p.x, t.z - p.z) <= p.hitRadius) {
              hitTarget = t;
              hitIsTotem = true;
              break;
            }
          }
          if (!hitTarget && state.mobs.length > 0) {
            for (let mi = 0; mi < state.mobs.length; mi++) {
              const m = state.mobs[mi];
              if (m && m.hp > 0 && Math.hypot(m.x - p.x, m.z - p.z) <= (m.isMidBoss ? p.hitRadius + 0.45 : p.hitRadius)) {
                hitTarget = m;
                break;
              }
            }
          }
          if (!hitTarget && state.boss && state.boss.hp > 0 && Math.hypot(state.boss.x - p.x, state.boss.z - p.z) <= p.hitRadius + 0.95) {
            hitTarget = state.boss;
          }
        }

        const outOfBounds = p.traveled >= p.maxDist || Math.hypot(p.x, p.z) > 17.2;
        if (hitTarget || outOfBounds) {
          scene.remove(p.mesh);
          if (p.mat) p.mat.dispose();
          state.projectiles.splice(i, 1);
          if (hitTarget && p.onHitTarget) p.onHitTarget(hitTarget, hitIsTotem);
        }
      } else {
        const dx = p.tx - p.x, dz = p.tz - p.z, dist = Math.hypot(dx, dz);
        if (dist <= p.speed * dt + 0.4) { scene.remove(p.mesh); if (p.mat) p.mat.dispose(); state.projectiles.splice(i, 1); if (p.onHit) p.onHit(); }
        else { p.x += (dx / dist) * p.speed * dt; p.z += (dz / dist) * p.speed * dt; p.mesh.position.set(p.x, 1.1, p.z); }
      }
    }

    for (let i = state.telegraphs.length - 1; i >= 0; i--) {
      const tg = state.telegraphs[i];
      tg.timer -= dt;
      if (tg.type === 'share') {
        tg.x = state.player.x;
        tg.z = state.player.z;
        tg.mesh.position.set(tg.x, 0.055, tg.z);
      }
      const p = Math.max(0, Math.min(1, 1 - tg.timer / Math.max(0.01, tg.maxDuration)));
      const s = Math.max(0.02, p);
      if (tg.fillMesh) {
        if (tg.type === 'line') {
          tg.fillMesh.scale.set(1, s, 1);
          if (tg.leadMesh) tg.leadMesh.position.y = Math.max(0.08, tg.radius * s);
        } else if (tg.type === 'f8_donut') {
          const minFrac = (tg.innerSafeR || 2.25) / Math.max(0.5, tg.radius || 5.85);
          const ds = minFrac + (1 - minFrac) * p;
          tg.fillMesh.scale.set(ds, ds, 1);
        } else {
          tg.fillMesh.scale.set(s, s, 1);
          if (tg.leadMesh) tg.leadMesh.scale.set(s, s, 1);
        }
      }
      // Subtle warning flash right before full fill (last 12%) for crisp dodge timing
      const nearHit = p >= 0.88 ? (p - 0.88) / 0.12 : 0;
      if (tg.fillMat) tg.fillMat.opacity = 0.42 + p * 0.16 + nearHit * 0.16;
      if (tg.leadMat) tg.leadMat.opacity = 0.72 + nearHit * 0.28;
      if (tg.borderMat) tg.borderMat.opacity = 0.85 + nearHit * 0.15;

      if (tg.timer <= 0) {
        disposeTelegraph(tg);
        state.telegraphs.splice(i, 1);
        if (tg.onResolve) tg.onResolve();
      }
    }

    try {
      if (state.combatType === 'duel') {
        updateDuelCombatFrame(dt, cvx, cvz);
      } else if (state.combatType === 'dungeon') {
        updateMobs(dt);
        updateAllies(dt);
      } else {
        updateBoss(dt);
        if (state.mobs.length > 0) updateMobs(dt);
        updateAllies(dt);
      }
    } catch (combatErr) {
      console.error('[Combat Loop Error]', combatErr);
    }

    camera.updateMatrixWorld();
    if (state.combatType !== 'duel') {
      updateRemotePeersFrame(dt);
      updateMobHpBarsFrame();
      syncOnlinePartyFrame(save, state.player, 'combat', cvx, cvz, false);
    }
    floor1Arena.update(now * 0.001);
    floor2Arena.update(now * 0.001);
    floor3Arena.update(now * 0.001);
    floor4Arena.update(now * 0.001);
    floor5Arena.update(now * 0.001);
    floor6Arena.update(now * 0.001);
    floor7Arena.update(now * 0.001);
    floor8Arena.update(now * 0.001);
    floor9Arena.update(now * 0.001);
    floor10Arena.update(now * 0.001);
    duelArena.update(now * 0.001);
    if (Array.isArray(state.pendingSkillEvents) && state.pendingSkillEvents.length > 0) {
      for (let ei = state.pendingSkillEvents.length - 1; ei >= 0; ei--) {
        const ev = state.pendingSkillEvents[ei];
        ev.delay -= dt;
        if (ev.delay <= 0) {
          state.pendingSkillEvents.splice(ei, 1);
          try { if (ev.fn) ev.fn(); } catch (err) { console.error('[Skill Event Error]', err); }
        }
      }
    }
    combatVfx.update(dt);

    if (state.victoryPending) {
      state.victoryDelay -= dt;
      if (state.victoryDelay <= 0) {
        const pendingKind = state.victoryPending;
        state.victoryPending = null;
        state.victoryDelay = 0;
        if (pendingKind === 'boss') handleVictory();
        else if (pendingKind === 'dungeon') handleDungeonVictory();
      }
    }

    let shakeX = 0, shakeZ = 0;
    if (state.shakeTimer > 0) { state.shakeTimer -= dt; shakeX = (Math.random() - 0.5) * 0.45; shakeZ = (Math.random() - 0.5) * 0.45; }
    const vpB = getViewportModeInfo();
    const cY = vpB.isPortrait ? 15.5 : (vpB.isMobileLandscape ? 13.8 : 14.6);
    const cZ = vpB.isPortrait ? 11.5 : (vpB.isMobileLandscape ? 10.8 : 11.8);
    if (state.combatType === 'duel' && state.duel?.opp) {
      const focusX = state.player.x * 0.68 + state.duel.opp.x * 0.32;
      const focusZ = state.player.z * 0.68 + state.duel.opp.z * 0.32;
      _camGoalVec.set(focusX + shakeX, cY + 0.3, focusZ + cZ + 0.6 + shakeZ);
      camera.position.lerp(_camGoalVec, 0.12);
      camera.lookAt(focusX, 0.7, focusZ - 0.8);
    } else {
      _camGoalVec.set(state.player.x + shakeX, cY, state.player.z + cZ + shakeZ);
      camera.position.lerp(_camGoalVec, 0.12);
      camera.lookAt(state.player.x, 0.65, state.player.z - (vpB.isPortrait ? 1.5 : 1.15));
    }

    syncAccum += dt;
    if (syncAccum >= 0.1) {
      syncAccum = 0;
      channel.postMessage({
        room: state.roomCode, sender: save.name, type: 'state',
        weaponTypeId: save.equipped.weapon?.weaponTypeId || 'sword_shield',
        gender: save.gender || 'male',
        x: state.player.x, z: state.player.z, rotY: state.player.rotY,
        hp: state.player.hp, maxHp: state.player.maxHp, downed: state.player.downed
      });
    }
  }

  // Throttle HUD DOM updates inside animate() to ~5.5Hz (discrete events still call updateHud() immediately)
  if (now - lastHudTime >= 180) {
    lastHudTime = now;
    updateHud();
  }
  if (invAvatarActive) {
    renderInvAvatarPreview(dt);
  }
  renderer.render(scene, camera);
}

function handleViewportResize() {
  syncViewportLayoutMode();
  camera.aspect = window.innerWidth / Math.max(1, window.innerHeight);
  applyTownCameraFov(state.mode === 'town');
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
  if (state.mode === 'combat') {
    requestAnimationFrame(layoutGuardButton);
    setTimeout(layoutGuardButton, 120);
  }
}
window.addEventListener('resize', handleViewportResize);
window.addEventListener('orientationchange', () => {
  setTimeout(handleViewportResize, 90);
  setTimeout(handleViewportResize, 280);
});

initFirebaseCloud({
  onReady: () => {
    if (save) {
      updateHud();
      syncMyGuildSnapshot(save).then(() => { syncPlayerMaxHp(); updateHud(); });
  syncMyOnlineParty(save).then(() => updateHud());
    }
  },
  onCloudAccountLoaded: (remoteAcc) => {
    if (!remoteAcc || !Array.isArray(remoteAcc.characters)) return;
    remoteAcc.characters.forEach(hydrateCharacter);
    // Merge remote characters by id (keep newer if both exist)
    const localMap = new Map((account.characters || []).map((c) => [c.id, c]));
    remoteAcc.characters.forEach((rc) => {
      if (!localMap.has(rc.id)) {
        account.characters.push(rc);
      }
    });
    if (!account.lastCharId && remoteAcc.lastCharId) {
      account.lastCharId = remoteAcc.lastCharId;
    }
    try { localStorage.setItem(ACCOUNT_KEY, JSON.stringify(account)); } catch {}
    if (state.mode === 'char_select') showCharSelectView();
    if (save) updateHud();
  }
});

// Apply thermal-optimized graphics preset right on startup
applyGraphicsPreset(perfConfig.presetId, false);

// === V18.2 MOBILE BACK-BUTTON "게임을 종료하시겠습니까?" GUARD ===
(function initMobileBackExitGuard() {
  const exitModal = document.getElementById('modal-exit-confirm');
  const btnCancel = document.getElementById('btn-exit-cancel');
  const btnOk = document.getElementById('btn-exit-ok');
  if (!exitModal) return;

  let guardArmed = false;
  let allowingExit = false;

  const armHistoryGuard = () => {
    if (allowingExit) return;
    try {
      if (!history.state || !history.state.aincradGuard) {
        history.pushState({ aincradGuard: true }, '', window.location.href);
      }
      guardArmed = true;
    } catch {}
  };

  // Arm immediately and re-verify on first user gesture (required by some mobile browsers)
  armHistoryGuard();
  const armOnGesture = () => {
    if (!guardArmed) armHistoryGuard();
  };
  window.addEventListener('pointerdown', armOnGesture, { passive: true });
  window.addEventListener('touchstart', armOnGesture, { passive: true });

  window.addEventListener('popstate', () => {
    if (allowingExit) return;

    // Re-push guard state so subsequent back presses are also caught cleanly
    try { history.pushState({ aincradGuard: true }, '', window.location.href); } catch {}

    // 1) If Exit Confirm modal is already open, close it
    if (!exitModal.classList.contains('hidden')) {
      exitModal.classList.add('hidden');
      return;
    }

    // 1.2) Close Solo AI Confirm Popup first (keeps Tower Modal open behind it)
    const aiConfirmModal = document.getElementById('modal-ai-confirm');
    if (aiConfirmModal && !aiConfirmModal.classList.contains('hidden')) {
      closeSoloAiConfirmModal();
      return;
    }

    // 1.5) Close custom SAO Select Picker or Batch Salvage Confirm popup first
    const customPopup = document.getElementById('sao-select-overlay') || document.getElementById('inv-salvage-confirm-overlay');
    if (customPopup) {
      customPopup.remove();
      return;
    }

    // 2) If a Pet Gacha result/rates overlay is open, close it first
    const petClose = document.getElementById('pet-res-close-x') || document.getElementById('pet-rate-close');
    if (petClose) {
      petClose.click();
      return;
    }

    // 3) If any in-game modal (Inventory/Shop/Guild/Party/Tower/Menu) is open, close it first
    if (isAnyModalOpen()) {
      closeAllModals();
      return;
    }

    // 4) On main screen (Town / Combat / Character Select) -> Ask "게임을 종료하시겠습니까?"
    resetMovementInput();
    exitModal.classList.remove('hidden');
  });

  if (btnCancel) {
    btnCancel.addEventListener('click', () => {
      exitModal.classList.add('hidden');
    });
  }

  exitModal.addEventListener('click', (e) => {
    if (e.target === exitModal) exitModal.classList.add('hidden');
  });

  if (btnOk) {
    btnOk.addEventListener('click', async () => {
      allowingExit = true;
      exitModal.classList.add('hidden');
      try {
        persistAccount();
        if (getCloudStatus().status === 'online') {
          await Promise.race([
            saveCloudAccountNow(account),
            new Promise((r) => setTimeout(r, 600))
          ]);
        }
      } catch {}

      try { window.close(); } catch {}
      try {
        history.go(-2);
      } catch {
        history.back();
      }
      // Fallback hint if mobile browser tab was opened directly without prior history
      setTimeout(() => {
        if (!document.hidden && typeof showToast === 'function') {
          showToast('💾 저장 완료! 브라우저 탭을 닫거나 뒤로가기를 한 번 더 눌러 종료해 주세요.');
        }
      }, 450);
    });
  }
})();

// === v21.49 GLOBAL SAO VECTOR ICON LIBRARY (Materials, Forge, Currencies & All System UI) ===
const SAO_GLOBAL_SVG_ICONS = {
  // 1) 5 Floor Crafting Materials (1F~5F Lisbeth's Forge & Drops)
  '🦴': {
    id: 'mat_f1',
    svg: `<svg viewBox="0 0 32 32" fill="none"><path d="M16 3L27 11V21L16 29L5 21V11L16 3Z" fill="rgba(248,250,252,0.12)" stroke="#e2e8f0" stroke-width="1.3"/><path d="M9.5 19.5C7.6 19.5 6.5 21 7.2 22.7C7.8 24.1 9.5 24.4 10.7 23.5C11.4 24.7 13.1 24.6 13.8 23.3C14.3 22.4 14.1 21.3 13.4 20.6L20.6 13.4C21.3 14.1 22.4 14.3 23.3 13.8C24.6 13.1 24.7 11.4 23.5 10.7C24.4 9.5 24.1 7.8 22.7 7.2C21 6.5 19.5 7.6 19.5 9.5C19.5 10.3 19.8 11 20.3 11.4L11.4 20.3C11 19.8 10.3 19.5 9.5 19.5Z" fill="#f8fafc" stroke="#94a3b8" stroke-width="1"/><path d="M13 19L19 13" stroke="#38bdf8" stroke-width="1.4" stroke-linecap="round"/><circle cx="22.5" cy="9.5" r="1.3" fill="#fde047"/></svg>`
  },
  '⚙️': {
    id: 'mat_f2',
    svg: `<svg viewBox="0 0 32 32" fill="none"><path d="M16 4.5L18.2 7.2L21.6 6.4L22.2 9.8L25.6 10.4L24.8 13.8L27.5 16L24.8 18.2L25.6 21.6L22.2 22.2L21.6 25.6L18.2 24.8L16 27.5L13.8 24.8L10.4 25.6L9.8 22.2L6.4 21.6L7.2 18.2L4.5 16L7.2 13.8L6.4 10.4L9.8 9.8L10.4 6.4L13.8 7.2L16 4.5Z" fill="#cbd5e1" stroke="#38bdf8" stroke-width="1.2" stroke-linejoin="round"/><circle cx="16" cy="16" r="5.2" fill="#0f172a" stroke="#7dd3fc" stroke-width="1.4"/><circle cx="16" cy="16" r="2.2" fill="#38bdf8"/></svg>`
  },
  '🧪': {
    id: 'mat_f3',
    svg: `<svg viewBox="0 0 32 32" fill="none"><path d="M13 5H19V9.5L25 22.2C25.8 24 24.5 26 22.5 26H9.5C7.5 26 6.2 24 7 22.2L13 9.5V5Z" fill="rgba(16,185,129,0.22)" stroke="#a7f3d0" stroke-width="1.5" stroke-linejoin="round"/><path d="M9.6 18.5H22.4L24 22.3C24.5 23.4 23.7 24.6 22.4 24.6H9.6C8.3 24.6 7.5 23.4 8 22.3L9.6 18.5Z" fill="#10b981"/><path d="M11.5 5H20.5" stroke="#fde047" stroke-width="2" stroke-linecap="round"/><circle cx="14" cy="21.5" r="1.4" fill="#ecfdf5"/><circle cx="18.5" cy="15.5" r="1.2" fill="#6ee7b7"/></svg>`
  },
  '❤️‍🔥': {
    id: 'hp_elixir',
    svg: `<svg viewBox="0 0 36 36" fill="none"><defs><linearGradient id="sao_elx_b" x1="18" y1="10" x2="18" y2="33" gradientUnits="userSpaceOnUse"><stop offset="0%" stop-color="#fda4af"/><stop offset="45%" stop-color="#e11d48"/><stop offset="100%" stop-color="#881337"/></linearGradient><linearGradient id="sao_elx_g" x1="18" y1="3" x2="18" y2="12" gradientUnits="userSpaceOnUse"><stop offset="0%" stop-color="#fef9c3"/><stop offset="100%" stop-color="#d97706"/></linearGradient></defs><path d="M14.5 4H21.5L20.5 7.5H15.5L14.5 4Z" fill="url(#sao_elx_g)" stroke="#fef08a" stroke-width="0.9"/><rect x="13.5" y="7.5" width="9" height="3.2" rx="1.4" fill="#fbbf24" stroke="#fef9c3" stroke-width="0.9"/><path d="M15 10.7H21L23 14.5L27.5 18.8C29 20.3 29 22.8 27.5 24.4L21.5 31C19.6 33 16.4 33 14.5 31L8.5 24.4C7 22.8 7 20.3 8.5 18.8L13 14.5L15 10.7Z" fill="url(#sao_elx_b)" stroke="#fecdd3" stroke-width="1.35" stroke-linejoin="round"/><path d="M11 21.5L18 15L25 21.5L18 29.2L11 21.5Z" fill="#fb7185" opacity="0.58"/><path d="M13 18.5L15.8 15.8M11.8 21.5L14 19.3" stroke="#ffffff" stroke-width="1.6" stroke-linecap="round" opacity="0.9"/><path d="M18 16.5L19.5 20.2L23 21.5L19.5 22.8L18 26.5L16.5 22.8L13 21.5L16.5 20.2Z" fill="#fef08a"/><path d="M10.5 15.5C9 14 7 14.2 6.5 16M25.5 15.5C27 14 29 14.2 29.5 16" stroke="#fde047" stroke-width="1.4" stroke-linecap="round"/></svg>`
  },
  '🔥': {
    id: 'mat_f4',
    svg: `<svg viewBox="0 0 32 32" fill="none"><path d="M16.5 4C18.5 9 23.5 11.5 23.5 18.2C23.5 23 20.2 27.2 16 27.2C11.8 27.2 8.5 23.4 8.5 18.5C8.5 15 10.3 12.2 12.2 10.6C12.1 12.8 13.1 14 14.2 14.3C13.6 10.5 14.8 6.8 16.5 4Z" fill="#f97316" stroke="#fed7aa" stroke-width="1.3" stroke-linejoin="round"/><path d="M16.2 13.5C18 16 19.6 18 19.6 20.8C19.6 23.3 18 25.2 16 25.2C14 25.2 12.4 23.3 12.4 20.8C12.4 18.6 14 16.4 16.2 13.5Z" fill="#fef08a"/><path d="M16 18.8L17.4 21.8L16 23.8L14.6 21.8Z" fill="#ffffff"/></svg>`
  },
  '❄️': {
    id: 'mat_f5',
    svg: `<svg viewBox="0 0 32 32" fill="none"><path d="M16 4V28M5.6 10L26.4 22M26.4 10L5.6 22" stroke="#7dd3fc" stroke-width="2" stroke-linecap="round"/><path d="M13.2 6.8L16 9.5L18.8 6.8M13.2 25.2L16 22.5L18.8 25.2M6.8 13.5L10.3 12.8L9.6 9.2M25.2 18.5L21.7 19.2L22.4 22.8M22.4 9.2L21.7 12.8L25.2 13.5M9.6 22.8L10.3 19.2L6.8 18.5" stroke="#e0f2fe" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/><path d="M16 11.2L20.2 13.6V18.4L16 20.8L11.8 18.4V13.6L16 11.2Z" fill="#38bdf8" stroke="#ffffff" stroke-width="1.2"/></svg>`
  },
  // 2) Forge, Craft & Gear Icons
  '🔨': {
    id: 'hammer',
    svg: `<svg viewBox="0 0 32 32" fill="none"><path d="M12.5 6.5L22.5 10.5L20 16.5L10 12.5Z" fill="#f97316" stroke="#fff7ed" stroke-width="1.3" stroke-linejoin="round"/><path d="M15.8 14.8L8.2 26.2" stroke="#fbbf24" stroke-width="3" stroke-linecap="round"/><path d="M24 7L25 9.5L27.5 10.5L25 11.5L24 14L23 11.5L20.5 10.5L23 9.5Z" fill="#fef08a"/></svg>`
  },
  '⚒️': {
    id: 'craft',
    svg: `<svg viewBox="0 0 32 32" fill="none"><path d="M7 18.5H25C25 21.5 22.6 23 20 23.4L21.8 27H10.2L12 23.4C9.2 23 7 21.2 7 18.5Z" fill="#cbd5e1" stroke="#f8fafc" stroke-width="1.2" stroke-linejoin="round"/><path d="M13 6L21.5 9.5L19.5 14L11 10.5Z" fill="#f59e0b" stroke="#fef9c3" stroke-width="1.1" stroke-linejoin="round"/><path d="M15.6 12.4L10.2 19.5" stroke="#fbbf24" stroke-width="2.4" stroke-linecap="round"/><path d="M24.2 7.2L25.1 9.5L27.4 10.4L25.1 11.3L24.2 13.6L23.3 11.3L21 10.4L23.3 9.5Z" fill="#fde047"/></svg>`
  },
  '🎲': {
    id: 'random_cube',
    svg: `<svg viewBox="0 0 32 32" fill="none"><path d="M16 4.5L26.5 10.5V21.5L16 27.5L5.5 21.5V10.5L16 4.5Z" fill="rgba(245,158,11,0.22)" stroke="#fde047" stroke-width="1.4" stroke-linejoin="round"/><path d="M16 4.5V16M16 16L26.5 10.5M16 16L5.5 10.5M16 16V27.5" stroke="#fbbf24" stroke-width="1.1" opacity="0.85"/><path d="M16 10.5L19.2 16L16 21.5L12.8 16Z" fill="#ffffff"/></svg>`
  },
  '⚔️': {
    id: 'swords',
    svg: `<svg viewBox="0 0 32 32" fill="none"><path d="M7.5 24.5L22.5 7.5L25 7.5L25 10L10 24.5Z" fill="#e0f2fe" stroke="#38bdf8" stroke-width="1.1"/><path d="M24.5 24.5L9.5 7.5L7 7.5L7 10L22 24.5Z" fill="#e0e7ff" stroke="#818cf8" stroke-width="1.1"/><path d="M6.5 20.5L11.5 25.5M25.5 20.5L20.5 25.5" stroke="#fbbf24" stroke-width="2.2" stroke-linecap="round"/></svg>`
  },
  '🛡️': {
    id: 'shield',
    svg: `<svg viewBox="0 0 32 32" fill="none"><path d="M16 4.5L25.5 8.5V16.8C25.5 22.4 21.4 26.2 16 28C10.6 26.2 6.5 22.4 6.5 16.8V8.5L16 4.5Z" fill="#1e3a5f" stroke="#7dd3fc" stroke-width="1.5" stroke-linejoin="round"/><path d="M16 8.2V23.8M10.5 14.8H21.5" stroke="#38bdf8" stroke-width="1.8" stroke-linecap="round"/><path d="M16 11.5L18.5 14.8L16 18.1L13.5 14.8Z" fill="#e0f2fe"/></svg>`
  },
  // 3) Currencies & System Icons
  '💰': {
    id: 'col',
    svg: `<svg viewBox="0 0 32 32" fill="none"><circle cx="16" cy="16" r="11" fill="#f59e0b" stroke="#fef08a" stroke-width="1.6"/><circle cx="16" cy="16" r="8" stroke="#92400e" stroke-width="1" stroke-dasharray="2 1.8"/><path d="M19.6 12.2C18.6 11.2 17.2 10.7 15.6 10.9C12.7 11.2 11 13.4 11 16C11 18.6 12.7 20.8 15.6 21.1C17.2 21.3 18.6 20.8 19.6 19.8" stroke="#ffffff" stroke-width="2.2" stroke-linecap="round"/><path d="M10 14.8H17.5M10 17.2H17.5" stroke="#fef9c3" stroke-width="1.2" stroke-linecap="round"/></svg>`
  },
  '💎': {
    id: 'stone',
    svg: `<svg viewBox="0 0 32 32" fill="none"><path d="M10.5 6.5H21.5L27 13L16 26.5L5 13L10.5 6.5Z" fill="#0ea5e9" stroke="#e0f2fe" stroke-width="1.4" stroke-linejoin="round"/><path d="M5 13H27M10.5 6.5L12.5 13L16 26.5L19.5 13L21.5 6.5" stroke="#bae6fd" stroke-width="1.1"/></svg>`
  },
  '♦️': {
    id: 'ruby',
    svg: `<svg viewBox="0 0 32 32" fill="none"><path d="M16 4.5L26 16L16 27.5L6 16L16 4.5Z" fill="#e11d48" stroke="#fda4af" stroke-width="1.5" stroke-linejoin="round"/><path d="M16 9L21.5 16L16 23L10.5 16Z" fill="#fb7185"/><path d="M16 11.5L18.5 16L16 18.5L13.5 16Z" fill="#ffffff" opacity="0.9"/></svg>`
  },
  '📜': {
    id: 'scroll',
    svg: `<svg viewBox="0 0 32 32" fill="none"><rect x="7" y="5.5" width="18" height="21" rx="3" fill="#fef3c7" stroke="#fbbf24" stroke-width="1.5"/><path d="M11 11.5H21M11 16H20M11 20.5H17" stroke="#92400e" stroke-width="1.8" stroke-linecap="round"/><circle cx="22.5" cy="22.5" r="3.5" fill="#e11d48" stroke="#fef08a" stroke-width="1.1"/></svg>`
  },
  '🎁': {
    id: 'gift',
    svg: `<svg viewBox="0 0 32 32" fill="none"><rect x="6" y="13" width="20" height="13.5" rx="2.5" fill="#dc2626" stroke="#fde047" stroke-width="1.4"/><rect x="4.8" y="9.5" width="22.4" height="4.5" rx="1.6" fill="#ef4444" stroke="#fef08a" stroke-width="1.3"/><path d="M16 9.5V26.5" stroke="#fde047" stroke-width="2.6"/><path d="M16 9.5C13.5 5.5 9.5 6 10.5 9.5M16 9.5C18.5 5.5 22.5 6 21.5 9.5" stroke="#fef08a" stroke-width="1.8" stroke-linecap="round"/></svg>`
  },
  '⚡': {
    id: 'bolt',
    svg: `<svg viewBox="0 0 32 32" fill="none"><path d="M18.5 4.5L7.5 17.5H15.5L13.5 27.5L24.5 14.5H16.5L18.5 4.5Z" fill="#fde047" stroke="#ffffff" stroke-width="1.2" stroke-linejoin="round"/></svg>`
  },
  '✨': {
    id: 'sparkle',
    svg: `<svg viewBox="0 0 32 32" fill="none"><path d="M16 4L18.6 13.4L28 16L18.6 18.6L16 28L13.4 18.6L4 16L13.4 13.4L16 4Z" fill="#fef08a" stroke="#ffffff" stroke-width="1"/><circle cx="24.5" cy="8" r="1.8" fill="#7dd3fc"/></svg>`
  },
  '🌟': {
    id: 'star',
    svg: `<svg viewBox="0 0 32 32" fill="none"><path d="M16 4.5L19.4 11.6L27.2 12.6L21.5 18L22.9 25.8L16 22L9.1 25.8L10.5 18L4.8 12.6L12.6 11.6L16 4.5Z" fill="#fbbf24" stroke="#fef9c3" stroke-width="1.3" stroke-linejoin="round"/></svg>`
  },
  '🏰': {
    id: 'guild',
    svg: `<svg viewBox="0 0 32 32" fill="none"><path d="M16 4.5L25.5 8.5V16.8C25.5 22.2 21.5 26 16 28C10.5 26 6.5 22.2 6.5 16.8V8.5L16 4.5Z" fill="#4f46e5" stroke="#c7d2fe" stroke-width="1.4"/><path d="M11 19L12.2 13L14.8 15.5L16 11.5L17.2 15.5L19.8 13L21 19H11Z" fill="#fde047"/></svg>`
  },
  '👑': {
    id: 'crown',
    svg: `<svg viewBox="0 0 32 32" fill="none"><path d="M5.5 22.5L7.5 10.5L13 15.5L16 8.5L19 15.5L24.5 10.5L26.5 22.5H5.5Z" fill="#fbbf24" stroke="#fef9c3" stroke-width="1.4" stroke-linejoin="round"/><rect x="6" y="23.5" width="20" height="2.8" rx="1.4" fill="#f59e0b"/></svg>`
  },
  '🔒': {
    id: 'lock',
    svg: `<svg viewBox="0 0 32 32" fill="none"><path d="M11 14V10.5C11 7.7 13.2 5.5 16 5.5C18.8 5.5 21 7.7 21 10.5V14" stroke="#cbd5e1" stroke-width="2.2" stroke-linecap="round"/><rect x="7.5" y="13.5" width="17" height="13" rx="3" fill="#475569" stroke="#e2e8f0" stroke-width="1.3"/><circle cx="16" cy="19.5" r="2" fill="#fbbf24"/></svg>`
  },
  '🔍': {
    id: 'inspect',
    svg: `<svg viewBox="0 0 32 32" fill="none"><circle cx="14" cy="14" r="7.5" fill="rgba(56,189,248,0.18)" stroke="#7dd3fc" stroke-width="2"/><path d="M19.8 19.8L26.2 26.2" stroke="#e0f2fe" stroke-width="2.6" stroke-linecap="round"/></svg>`
  },
  '📊': {
    id: 'stats',
    svg: `<svg viewBox="0 0 32 32" fill="none"><rect x="6" y="16" width="4.5" height="10" rx="1.5" fill="#38bdf8"/><rect x="13.8" y="10.5" width="4.5" height="15.5" rx="1.5" fill="#fbbf24"/><rect x="21.5" y="6" width="4.5" height="20" rx="1.5" fill="#4ade80"/></svg>`
  },
  '🎒': {
    id: 'bag',
    svg: `<svg viewBox="0 0 32 32" fill="none"><path d="M12 9.5V8C12 6.6 13.1 5.5 14.5 5.5H17.5C18.9 5.5 20 6.6 20 8V9.5" stroke="#fde047" stroke-width="1.8"/><rect x="7" y="9.5" width="18" height="17" rx="3.8" fill="#64748b" stroke="#e2e8f0" stroke-width="1.3"/><rect x="13.5" y="15.5" width="5" height="5" rx="1.2" fill="#fbbf24"/></svg>`
  },
  '💾': {
    id: 'save',
    svg: `<svg viewBox="0 0 32 32" fill="none"><path d="M7 6.5H21.5L25.5 10.5V25.5H7V6.5Z" fill="#0f172a" stroke="#38bdf8" stroke-width="1.5" stroke-linejoin="round"/><rect x="11" y="6.5" width="9" height="6.5" rx="1" fill="#7dd3fc"/><rect x="10.5" y="17.5" width="11" height="8" rx="1" fill="#1e3a5f" stroke="#38bdf8" stroke-width="1"/></svg>`
  },
  '🍀': {
    id: 'clover',
    svg: `<svg viewBox="0 0 32 32" fill="none"><circle cx="12.5" cy="12" r="4.5" fill="#4ade80"/><circle cx="19.5" cy="12" r="4.5" fill="#22c55e"/><circle cx="12.5" cy="18.8" r="4.5" fill="#22c55e"/><circle cx="19.5" cy="18.8" r="4.5" fill="#16a34a"/><path d="M16 19.5L15 27.5" stroke="#86efac" stroke-width="2" stroke-linecap="round"/></svg>`
  },
  '📋': {
    id: 'quest_list',
    svg: `<svg viewBox="0 0 32 32" fill="none"><rect x="7.5" y="6.5" width="17" height="20" rx="2.8" fill="#0f2922" stroke="#6ee7b7" stroke-width="1.4"/><rect x="12" y="4.5" width="8" height="3.5" rx="1.5" fill="#fbbf24"/><path d="M11 13.5H21M11 18H19M11 22.5H16.5" stroke="#a7f3d0" stroke-width="1.7" stroke-linecap="round"/></svg>`
  },
  '🏆': {
    id: 'trophy',
    svg: `<svg viewBox="0 0 32 32" fill="none"><path d="M10 6.5H22V14.5C22 18 19.3 20.5 16 20.5C12.7 20.5 10 18 10 14.5V6.5Z" fill="#fbbf24" stroke="#fef9c3" stroke-width="1.3"/><path d="M10 9H6.5C6.5 13 8 15 10 15.5M22 9H25.5C25.5 13 24 15 22 15.5" stroke="#fde047" stroke-width="1.6" stroke-linecap="round"/><path d="M16 20.5V24.5M11.5 26H20.5" stroke="#f59e0b" stroke-width="2.2" stroke-linecap="round"/></svg>`
  },
  '🐗': {
    id: 'mat_boar_tusk',
    svg: `<svg viewBox="0 0 32 32" fill="none"><path d="M7.5 24C10 15.5 15.5 9.5 24.5 6.5C23.2 14.5 18.2 21.5 11.2 25.5L7.5 24Z" fill="#fef3c7" stroke="#f59e0b" stroke-width="1.4" stroke-linejoin="round"/><path d="M11 21.5C14.5 16.5 18.2 12.5 22.5 9.5" stroke="#ffffff" stroke-width="1.4" stroke-linecap="round"/><circle cx="10.2" cy="23.2" r="2.1" fill="#78350f" stroke="#fde68a" stroke-width="1"/></svg>`
  },
  '🔮': {
    id: 'mat_magma_orb',
    svg: `<svg viewBox="0 0 32 32" fill="none"><circle cx="16" cy="16" r="10.5" fill="rgba(168,85,247,0.28)" stroke="#d8b4fe" stroke-width="1.5"/><circle cx="16" cy="16" r="6.8" fill="#a855f7" stroke="#f97316" stroke-width="1.4"/><path d="M13 13.5L16 10.5L19 13.5L16 21.5Z" fill="#fef08a"/><circle cx="12.5" cy="12" r="1.4" fill="#ffffff"/></svg>`
  },
  '🪓': {
    id: 'mat_orc_steel',
    svg: `<svg viewBox="0 0 32 32" fill="none"><path d="M9.5 24.5L21 13" stroke="#92400e" stroke-width="3" stroke-linecap="round"/><path d="M16 6.5C21.5 7 25.5 10.5 26 16.5L18.2 18.5L13.5 13.8L16 6.5Z" fill="#cbd5e1" stroke="#f8fafc" stroke-width="1.4" stroke-linejoin="round"/><path d="M21 9.5C23 11.2 24 13.4 24.2 15.6" stroke="#ef4444" stroke-width="1.6" stroke-linecap="round"/></svg>`
  },
  '🪨': {
    id: 'mat_troll_core',
    svg: `<svg viewBox="0 0 32 32" fill="none"><path d="M16 4.5L25.5 10.5L24 22.5L16 27.5L8 22.5L6.5 10.5L16 4.5Z" fill="#475569" stroke="#cbd5e1" stroke-width="1.4" stroke-linejoin="round"/><path d="M16 10L20.5 15.5L16 22L11.5 15.5L16 10Z" fill="#14b8a6" stroke="#99f6e4" stroke-width="1.2"/><circle cx="16" cy="16" r="1.8" fill="#ffffff"/></svg>`
  },
  '🌿': {
    id: 'mat_worldtree_core',
    svg: `<svg viewBox="0 0 32 32" fill="none"><path d="M7.5 24.5C8 14.5 14 8 24.5 7.5C24 18 17.5 24 7.5 24.5Z" fill="#22c55e" stroke="#bbf7d0" stroke-width="1.4" stroke-linejoin="round"/><path d="M9.5 22.5L21.5 10.5" stroke="#fef08a" stroke-width="1.7" stroke-linecap="round"/><circle cx="17.5" cy="14.5" r="2.1" fill="#ecfdf5"/></svg>`
  },
  '💀': {
    id: 'mat_bone_core',
    svg: `<svg viewBox="0 0 32 32" fill="none"><path d="M8.5 14.5C8.5 9.5 11.8 6 16 6C20.2 6 23.5 9.5 23.5 14.5C23.5 17.5 22.1 19.6 20.5 20.8V24.5H11.5V20.8C9.9 19.6 8.5 17.5 8.5 14.5Z" fill="#e7e5e4" stroke="#f5f5f4" stroke-width="1.3" stroke-linejoin="round"/><circle cx="13" cy="14.5" r="2.1" fill="#f97316"/><circle cx="19" cy="14.5" r="2.1" fill="#f97316"/><path d="M14 21.5V24.5M16 21.5V24.5M18 21.5V24.5" stroke="#57534e" stroke-width="1.4" stroke-linecap="round"/></svg>`
  },
  '🌸': {
    id: 'mat_flower_core',
    svg: `<svg viewBox="0 0 32 32" fill="none"><path d="M16 5.5C18.5 5.5 20 8.5 18.5 12.2C22 10.6 25.5 12 25.8 14.8C26 17.4 23 19.2 19.4 18.4C21.6 21.6 20.4 25.4 17.8 25.8C15.5 26.2 13.6 23.8 13.8 20.2C10.5 22.2 6.8 20.8 6.4 18C6 15.2 8.8 13.4 12.6 13.8C10.8 10.2 12.8 5.5 16 5.5Z" fill="#f472b6" stroke="#fbcfe8" stroke-width="1.3" stroke-linejoin="round"/><circle cx="16" cy="16" r="3.2" fill="#fde047" stroke="#fef9c3" stroke-width="1.1"/></svg>`
  },
  '⚓': {
    id: 'mat_pirate_compass',
    svg: `<svg viewBox="0 0 32 32" fill="none"><circle cx="16" cy="8.2" r="2.8" stroke="#67e8f9" stroke-width="2"/><path d="M16 11V25M10.5 14.2H21.5M7.5 18.5C8 23 11.4 25.8 16 25.8C20.6 25.8 24 23 24.5 18.5" stroke="#22d3ee" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"/><path d="M6 19.5L8 17.5L10 19.5M22 19.5L24 17.5L26 19.5" stroke="#fbbf24" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>`
  },
  '☠️': {
    id: 'mat_skeleton_crown',
    svg: `<svg viewBox="0 0 32 32" fill="none"><path d="M8 12.5L10.5 6.5L16 10L21.5 6.5L24 12.5H8Z" fill="#fbbf24" stroke="#fef08a" stroke-width="1.3" stroke-linejoin="round"/><path d="M9.5 14.5C9.5 12.8 11.8 12 16 12C20.2 12 22.5 12.8 22.5 14.5C22.5 18.2 21 20.2 19.6 21.3V25H12.4V21.3C11 20.2 9.5 18.2 9.5 14.5Z" fill="#e7e5e4" stroke="#c084fc" stroke-width="1.4" stroke-linejoin="round"/><circle cx="13.4" cy="16.8" r="1.9" fill="#a855f7"/><circle cx="18.6" cy="16.8" r="1.9" fill="#a855f7"/><path d="M14.2 22.4V25M16 22.4V25M17.8 22.4V25" stroke="#4c1d95" stroke-width="1.4" stroke-linecap="round"/></svg>`
  }
};
SAO_GLOBAL_SVG_ICONS['☠'] = SAO_GLOBAL_SVG_ICONS['☠️'];

// Also alias emoji variants without variation selector (FE0F)
SAO_GLOBAL_SVG_ICONS['⚙'] = SAO_GLOBAL_SVG_ICONS['⚙️'];
SAO_GLOBAL_SVG_ICONS['❄'] = SAO_GLOBAL_SVG_ICONS['❄️'];
SAO_GLOBAL_SVG_ICONS['⚒'] = SAO_GLOBAL_SVG_ICONS['⚒️'];
SAO_GLOBAL_SVG_ICONS['⚔'] = SAO_GLOBAL_SVG_ICONS['⚔️'];
SAO_GLOBAL_SVG_ICONS['🛡'] = SAO_GLOBAL_SVG_ICONS['🛡️'];
SAO_GLOBAL_SVG_ICONS['♦'] = SAO_GLOBAL_SVG_ICONS['♦️'];
SAO_GLOBAL_SVG_ICONS['❤‍🔥'] = SAO_GLOBAL_SVG_ICONS['❤️‍🔥'];

const _SAO_ICON_REGEX = new RegExp(
  Object.keys(SAO_GLOBAL_SVG_ICONS)
    .sort((a, b) => b.length - a.length)
    .map((k) => k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))
    .join('|'),
  'g'
);

function upgradeSaoIconsInRoot(root) {
  if (!root || root.nodeType !== 1) return;
  const rootModalId = root.id || root.closest?.('.modal')?.id || '';
  const allowFlaskMatIcon = rootModalId === 'modal-forge' || rootModalId === 'modal-tower' || rootModalId === 'modal-result' || rootModalId === 'modal-quest';
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  const targets = [];
  let node;
  while ((node = walker.nextNode())) {
    const val = node.nodeValue;
    if (!val || !_SAO_ICON_REGEX.test(val)) {
      _SAO_ICON_REGEX.lastIndex = 0;
      continue;
    }
    _SAO_ICON_REGEX.lastIndex = 0;
    const p = node.parentElement;
    if (!p) continue;
    const tag = p.tagName;
    if (tag === 'SCRIPT' || tag === 'STYLE' || tag === 'OPTION' || tag === 'INPUT' || tag === 'TEXTAREA') continue;
    if (p.closest('.sao-ico, .sao-qd-svg, svg')) continue;
    // Never touch elements that already render custom PNG/WebP icon images or weapon/skill/gear icon containers!
    if (p.querySelector?.('img, canvas')) continue;
    if (p.closest('.wsk-sk-ico, .wsk-wep-ico, .qslot-icon, .act-btn, .inv-slot-ico, .inv-eq-ico, .has-wep-img, .sao-clean-gear-tile, .sao-forge-hero-box, .fg-tile, .fg-tile-icon, [data-uid]')) continue;
    targets.push(node);
  }
  targets.forEach((txtNode) => {
    const parent = txtNode.parentElement;
    if (!parent) return;
    const raw = txtNode.nodeValue || '';
    const trimmed = raw.trim();
    const inPotionSlot = Boolean(parent.closest('#modal-inventory, #modal-shop, #quickslot-bar, [data-qcard], [data-cid], [data-cons-id]'));
    const isStandaloneEmoji = Boolean(SAO_GLOBAL_SVG_ICONS[trimmed]) && parent.childNodes.length === 1;
    const frag = document.createDocumentFragment();
    let lastIdx = 0;
    let replacedAny = false;
    _SAO_ICON_REGEX.lastIndex = 0;
    let m;
    while ((m = _SAO_ICON_REGEX.exec(raw)) !== null) {
      const key = m[0];
      // 1) Never split ZWJ compound emojis (prevents ❤️‍🔥 from splitting into ❤️ + 🔥)
      const prevCh = m.index > 0 ? raw[m.index - 1] : '';
      const nextCh = m.index + key.length < raw.length ? raw[m.index + key.length] : '';
      if (prevCh === '\u200D' || nextCh === '\u200D') continue;
      // 2) Preserve PNG potion placeholders ('🧪') inside Inventory / Shop / Quickslots!
      if (key === '🧪' && (!allowFlaskMatIcon || inPotionSlot)) continue;

      const spec = SAO_GLOBAL_SVG_ICONS[key];
      if (!spec) continue;
      if (m.index > lastIdx) {
        frag.appendChild(document.createTextNode(raw.slice(lastIdx, m.index)));
      }
      const span = document.createElement('span');
      span.className = isStandaloneEmoji
        ? `sao-ico sao-ico-solo sao-ico-${spec.id}`
        : `sao-ico sao-ico-${spec.id}`;
      span.setAttribute('aria-hidden', 'true');
      span.innerHTML = spec.svg;
      frag.appendChild(span);
      lastIdx = m.index + key.length;
      replacedAny = true;
    }
    if (!replacedAny) return;
    if (lastIdx < raw.length) {
      frag.appendChild(document.createTextNode(raw.slice(lastIdx)));
    }
    parent.replaceChild(frag, txtNode);
  });
}

if (typeof document !== 'undefined' && typeof MutationObserver !== 'undefined') {
  let _sanitizingPureBladeUi = false;
  const sanitizePureBladeUiRoot = (root) => {
    if (!root || root.nodeType !== 1) return;
    const modalId = root.id || root.closest?.('.modal')?.id || '';
    const isPatchModal = modalId === 'modal-patch';

    root.querySelectorAll('.derived-row').forEach((row) => {
      if (row.querySelector('strong.mag') || /마법\s*공격|마공/.test(row.textContent || '')) {
        row.remove();
      }
    });
    if (!isPatchModal) {
      // Remove ANY stat row showing "마법 공격력" / "마법공격력" / "마공" across Forge, Inventory, Shop, Duel!
      root.querySelectorAll('div, tr, li').forEach((el) => {
        if (el.children.length > 3) return;
        const txt = (el.textContent || '').trim();
        if (!txt || txt.length > 48) return;
        if (/마법\s*공격력?|마공\s*:/.test(txt) && !/물리|공격력\s*\d+\s*\/\s*마공/.test(txt)) {
          el.remove();
        }
      });
    }
    root.querySelectorAll('option').forEach((opt) => {
      const v = String(opt.value || '');
      const t = String(opt.textContent || '');
      if (v === 'staff' || v === 'axe_mace' || v === 'grimoire' || /지팡이|둔기|전투도끼/.test(t)) {
        opt.remove();
      }
    });
    // v21.47.1: Remove temporary stat buff filter tabs & 2nd/3rd potion quickslot cards ONLY inside Inventory/Shop (NEVER touch #modal-skills!)
    const isSkillsModal = modalId === 'modal-skills' || Boolean(root.querySelector?.('.wsk-wep-bar, .wsk-skill-card'));
    if (!isSkillsModal) {
      root.querySelectorAll('[data-cf="buff"], [data-cfilter="buff"], [data-cons-filter="buff"], [data-qcard="1"], [data-qcard="2"], [data-qassign="1"], [data-qassign="2"]').forEach((el) => {
        el.remove();
      });
      if (modalId === 'modal-shop') {
        // Hide removed temporary stat buff subtab ("능력치 버프 포션 (60초)") & stretch HP potion tab cleanly
        root.querySelectorAll('button').forEach((b) => {
          const bt = (b.textContent || '').trim();
          if (/능력치\s*버프\s*포션|버프\s*포션/.test(bt)) {
            b.style.display = 'none';
            if (b.parentElement) b.parentElement.style.gridTemplateColumns = '1fr';
          }
        });
        root.querySelectorAll('[data-item-id], [data-buy], [data-cid], [data-cons], [data-id]').forEach((el) => {
          const cid = el.dataset.itemId || el.dataset.buy || el.dataset.cid || el.dataset.cons || el.dataset.id || '';
          if (isRemovedConsumableId(cid)) {
            const card = el.closest('.shop-card, .shop-item, .shop-row, .shop-pot-card, .cons-shop-card') || el;
            card.style.display = 'none';
          }
        });
        root.querySelectorAll('.shop-card, .shop-item, .shop-row, .shop-pot-card, .cons-shop-card').forEach((card) => {
          if (card.style.display === 'none') return;
          const txt = card.textContent || '';
          for (const rmName of REMOVED_CONSUMABLE_NAMES) {
            if (rmName && txt.includes(rmName)) {
              card.style.display = 'none';
              break;
            }
          }
        });
        // Ensure #shop-root inner scroll container fills the unified fixed-height shop modal cleanly on every tab
        const sr = root.querySelector('#shop-root') || root.firstElementChild;
        if (sr && sr.children.length >= 2) {
          const children = Array.from(sr.children);
          children.forEach((ch, idx) => {
            if (ch.classList.contains('pet-res-overlay') || ch.classList.contains('inv-confirm-overlay')) return;
            if (idx < children.length - 1) {
              ch.style.flexShrink = '0';
            } else {
              ch.style.flex = '1 1 auto';
              ch.style.minHeight = '0';
              ch.style.overflowY = 'auto';
              ch.style.overflowX = 'hidden';
            }
          });
        }
      }
      root.querySelectorAll('button').forEach((b) => {
        if (b.classList.contains('wsk-btn') || b.hasAttribute('data-wsk-equip')) return;
        const txt = (b.textContent || '').trim();
        if (/^(✨\s*)?버프(\s*포션)?$/.test(txt) || /^Q[23]\b/.test(txt)) {
          b.remove();
        }
      });
      const qcard0 = root.querySelector('[data-qcard="0"]');
      if (qcard0) {
        const parentGrid = qcard0.parentElement;
        if (parentGrid) parentGrid.style.gridTemplateColumns = '1fr';
        qcard0.style.width = '100%';
        qcard0.style.maxWidth = 'none';
      }
      const qassign0 = root.querySelector('[data-qassign="0"]');
      if (qassign0 && qassign0.parentElement) {
        qassign0.parentElement.style.gridTemplateColumns = '1fr';
      }
    }
    if (!isPatchModal) {
      const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
      let node;
      while ((node = walker.nextNode())) {
        const orig = node.nodeValue;
        if (!orig || !/(마공|물공|물리\s*공격)/.test(orig)) continue;
        const next = orig
          .replace(/\s*\/\s*마공\s*\d+/g, '')
          .replace(/물리\s*공격\s*\(물공\)/g, '공격력')
          .replace(/물리\s*공격력/g, '공격력')
          .replace(/물리\s*공격/g, '공격력')
          .replace(/물공/g, '공격력');
        if (next !== orig) node.nodeValue = next;
      }
    }

    // === v21.54 FORGE ENHANCE IMAGE FIX + WEAPON ATTACK SPEED & CRIT ENHANCE DISPLAY ===
    const findSelectedItemByTitle = (container, isEquippedHint = null) => {
      if (!save) return null;
      const eqList = Object.values(save.equipped || {}).filter(Boolean);
      const bagList = Array.isArray(save.bag) ? save.bag.filter(Boolean) : [];
      const stoList = Array.isArray(save.storage) ? save.storage.filter(Boolean) : [];
      const allItems = isEquippedHint === true
        ? [...eqList, ...bagList, ...stoList]
        : (isEquippedHint === false ? [...bagList, ...stoList, ...eqList] : [...eqList, ...bagList, ...stoList]);

      // 1) Try direct active/selected uid in DOM first
      const selEl = container.querySelector('.selected[data-uid], .active[data-uid], [data-forge-uid], [data-selected-uid]');
      const domUid = selEl?.dataset?.uid || selEl?.dataset?.forgeUid || selEl?.dataset?.selectedUid;
      if (domUid) {
        const hit = allItems.find((x) => x.uid === domUid);
        if (hit) return hit;
      }
      // 2) Match title text like "[희귀] +4 정예 쌍검" or "[전설] 미스릴 대검"
      const txtAll = container.textContent || '';
      const titleMatch = txtAll.match(/\[(?:초라한|일반|고급|희귀|영웅|전설|유일한)\]\s*(?:\+(\d+)\s*)?([^\n\r]+)/);
      const lvMatch = txtAll.match(/Lv\.?\s*(\d+)/i);
      const wantPlus = titleMatch && titleMatch[1] ? Number(titleMatch[1]) : 0;
      const wantLv = lvMatch ? Number(lvMatch[1]) : null;
      if (titleMatch) {
        const rawRest = titleMatch[2].trim();
        const byExact = allItems.find((it) => {
          if (!it?.name || !rawRest.startsWith(it.name)) return false;
          if ((it.plus || 0) !== wantPlus) return false;
          if (wantLv !== null && (it.itemLevel || 1) !== wantLv) return false;
          return true;
        });
        if (byExact) return byExact;
        const byName = allItems.find((it) => it?.name && rawRest.startsWith(it.name));
        if (byName) return byName;
      }
      return null;
    };

    if (modalId === 'modal-forge' && save) {
      const fullTxt = root.textContent || '';
      const isEnhanceView = /강화\s*성공\s*확률|강화하기|최대\s*강화\s*레벨/.test(fullTxt);
      const fixForgeHeroPedestal = () => {
        if (!isEnhanceView) return;
        const isEquippedLoc = /위치\s*:\s*착용/.test(fullTxt);
        const selItem = findSelectedItemByTitle(root, isEquippedLoc);
        if (selItem) {
          const iconPath = getItemIconPath(selItem);
          // Helper: Clean any weapon/gear/accessory tile so ONLY its PNG image + corner badges (+N, Lv.N, 착용/가방/창고) show — zero overlapping emojis!
          const cleanGearTileToPngOnly = (tileEl, imgSrc, isHero = false) => {
            if (!tileEl) return;
            tileEl.classList.add('sao-clean-gear-tile');
            if (isHero) tileEl.classList.add('sao-forge-hero-box');

            // Ensure exactly one clean PNG <img> exists inside tileEl
            let mainImg = tileEl.querySelector('img.sao-gear-clean-img, img.wep-icon-img');
            if (!mainImg && imgSrc) {
              mainImg = document.createElement('img');
              mainImg.className = isHero ? 'wep-icon-img sao-forge-hero-img sao-gear-clean-img' : 'wep-icon-img sao-gear-clean-img';
              mainImg.alt = '';
              tileEl.appendChild(mainImg);
            }
            if (mainImg) {
              mainImg.classList.add('sao-gear-clean-img');
              if (isHero) mainImg.classList.add('sao-forge-hero-img');
              if (imgSrc && mainImg.getAttribute('src') !== imgSrc) {
                mainImg.setAttribute('src', imgSrc);
              }
              // Move mainImg directly under tileEl so it centers cleanly via absolute positioning!
              if (mainImg.parentElement !== tileEl) {
                tileEl.appendChild(mainImg);
              }
              // Remove any duplicate extra <img> inside the same tile
              tileEl.querySelectorAll('img').forEach((im) => {
                if (im !== mainImg) im.remove();
              });
            }

            // Strip any direct stray emoji/text nodes inside tileEl
            Array.from(tileEl.childNodes).forEach((cn) => {
              if (cn.nodeType === 3) {
                const rawT = (cn.nodeValue || '').trim();
                if (rawT && !/^(\+\d+|Lv\.?\s*\d+|착용|가방|창고)$/i.test(rawT)) {
                  cn.nodeValue = '';
                }
              }
            });

            // Classify each child element: keep ONLY badges (+N, Lv.N, 착용/가방/창고, lock/check/elem) and hide ALL emoji/SVG icon wrappers!
            Array.from(tileEl.children).forEach((ch) => {
              if (ch === mainImg) return;
              const ct = (ch.textContent || '').trim();
              const cls = String(ch.className || '');
              if (/^Lv\.?\s*\d+$/i.test(ct) || /badge-lv|fg-lv|tile-lv/i.test(cls)) {
                ch.classList.add('sao-tile-badge-lv');
                return;
              }
              if (/^\+\d+$/.test(ct) || /badge-plus|fg-plus|tile-plus/i.test(cls)) {
                ch.classList.add('sao-tile-badge-plus');
                return;
              }
              if (/^(착용|가방|창고)$/.test(ct) || /badge-loc|fg-loc|loc-badge/i.test(cls)) {
                ch.classList.add('sao-tile-badge-loc');
                return;
              }
              if (/badge-lock|badge-check|badge-elem|check/i.test(cls) || ct === '✓' || ct === '✔') {
                ch.style.zIndex = '4';
                return;
              }
              // Otherwise it is the old fallback emoji / SVG icon wrapper -> hide it completely!
              ch.style.display = 'none';
            });
          };

          // 1) Fix Center Forge Enhance Pedestal Box (select the box containing Lv.X, NOT the Lv.X span itself!)
          if (iconPath) {
            const lvLeafs = Array.from(root.querySelectorAll('span, div')).filter((el) => {
              if (el.closest('button') || el.closest('[data-uid]')) return false;
              const t = (el.textContent || '').trim();
              return /^Lv\.?\s*\d+$/i.test(t) && el.children.length === 0;
            });
            const heroTileBox = lvLeafs.length > 0 ? lvLeafs[0].parentElement : null;
            if (heroTileBox && heroTileBox !== root && !heroTileBox.closest('button')) {
              cleanGearTileToPngOnly(heroTileBox, iconPath, true);
            }
          }

          // 2) Inject Weapon Attack Speed & Crit Chance rows (with +1 enhancement preview delta!)
          const existingWepRows = root.querySelectorAll('.sao-forge-wep-extra-row');
          if (selItem.slot === 'weapon') {
            const curEff = getEffectiveItemValues(selItem);
            const curPlus = Math.max(0, Number(selItem.plus || 0));
            const nextEff = getEffectiveItemValues({ ...selItem, plus: curPlus + 1 });
            const apsDelta = Math.max(0, Number((nextEff.atkSpeed - curEff.atkSpeed).toFixed(2)));
            const critDelta = Math.max(0, Number((nextEff.critPct - curEff.critPct).toFixed(1)));
            const sig = `${selItem.uid}_${curPlus}_${curEff.atkSpeed}_${curEff.critPct}`;

            // Find the "공격력" stat row inside the Forge stat card
            const atkRow = Array.from(root.querySelectorAll('div')).find((el) => {
              if (el.children.length < 2 || el.children.length > 3) return false;
              const t = (el.textContent || '').trim();
              return /^[^\n]{0,8}공격력\s*\d+/.test(t) && t.length < 44;
            });
            if (atkRow && atkRow.parentElement) {
              const prevSig = atkRow.parentElement.dataset.saoWepSig;
              if (prevSig !== sig || existingWepRows.length === 0) {
                existingWepRows.forEach((r) => r.remove());
                atkRow.parentElement.dataset.saoWepSig = sig;
                const rowClass = atkRow.className || 'sao-forge-stat-row';

                const aspdRow = document.createElement('div');
                aspdRow.className = `${rowClass} sao-forge-wep-extra-row`;
                aspdRow.innerHTML = `
                  <span>⚡ 공격 속도</span>
                  <strong>${curEff.atkSpeed.toFixed(2)}/s${curPlus < 15 && apsDelta > 0 ? ` <span class="sao-enh-up">(+${apsDelta.toFixed(2)})</span>` : ''}</strong>
                `;

                const critRow = document.createElement('div');
                critRow.className = `${rowClass} sao-forge-wep-extra-row`;
                critRow.innerHTML = `
                  <span>🎯 치명타 확률</span>
                  <strong>+${curEff.critPct.toFixed(1)}%${curPlus < 15 && critDelta > 0 ? ` <span class="sao-enh-up">(+${critDelta.toFixed(1)}%)</span>` : ''}</strong>
                `;

                atkRow.insertAdjacentElement('afterend', critRow);
                atkRow.insertAdjacentElement('afterend', aspdRow);
              }
            }
          } else {
            existingWepRows.forEach((r) => r.remove());
          }
        }
      };
      fixForgeHeroPedestal();
      // Clean EVERY bottom forge item tile so ONLY its weapon/armor/accessory PNG + corner badges display!
      const cleanAllForgeGridTiles = () => {
        if (!save) return;
        const itemLookup = new Map();
        Object.values(save.equipped || {}).forEach((it) => { if (it?.uid) itemLookup.set(it.uid, it); });
        (save.bag || []).forEach((it) => { if (it?.uid) itemLookup.set(it.uid, it); });
        (save.storage || []).forEach((it) => { if (it?.uid) itemLookup.set(it.uid, it); });

        root.querySelectorAll('[data-uid], .has-wep-img, .fg-tile').forEach((tile) => {
          if (tile.classList.contains('sao-forge-hero-box')) return;
          const uid = tile.dataset?.uid;
          const item = uid ? itemLookup.get(uid) : null;
          const src = item ? getItemIconPath(item) : (tile.querySelector('img.wep-icon-img')?.getAttribute('src') || null);
          if (!src) return;

          tile.classList.add('sao-clean-gear-tile');
          let mainImg = tile.querySelector('img.sao-gear-clean-img, img.wep-icon-img');
          if (!mainImg) {
            mainImg = document.createElement('img');
            mainImg.className = 'wep-icon-img sao-gear-clean-img';
            mainImg.alt = item?.name || '';
            tile.appendChild(mainImg);
          } else {
            mainImg.classList.add('sao-gear-clean-img');
            if (mainImg.parentElement !== tile) tile.appendChild(mainImg);
          }
          if (mainImg.getAttribute('src') !== src) mainImg.setAttribute('src', src);
          tile.querySelectorAll('img').forEach((im) => { if (im !== mainImg) im.remove(); });

          Array.from(tile.childNodes).forEach((cn) => {
            if (cn.nodeType === 3) {
              const rawT = (cn.nodeValue || '').trim();
              if (rawT && !/^(\+\d+|Lv\.?\s*\d+|착용|가방|창고)$/i.test(rawT)) cn.nodeValue = '';
            }
          });
          Array.from(tile.children).forEach((ch) => {
            if (ch === mainImg) return;
            const ct = (ch.textContent || '').trim();
            const cls = String(ch.className || '');
            if (/^Lv\.?\s*\d+$/i.test(ct) || /badge-lv|fg-lv|tile-lv/i.test(cls)) {
              ch.classList.add('sao-tile-badge-lv');
              return;
            }
            if (/^\+\d+$/.test(ct) || /badge-plus|fg-plus|tile-plus/i.test(cls)) {
              ch.classList.add('sao-tile-badge-plus');
              return;
            }
            if (/^(착용|가방|창고)$/.test(ct) || /badge-loc|fg-loc|loc-badge/i.test(cls)) {
              ch.classList.add('sao-tile-badge-loc');
              return;
            }
            if (/badge-lock|badge-check|badge-elem|check/i.test(cls) || ct === '✓' || ct === '✔') {
              ch.style.zIndex = '4';
              return;
            }
            ch.style.display = 'none';
          });
        });
      };
      cleanAllForgeGridTiles();
      if (!root._wepIconRafPending) {
        root._wepIconRafPending = true;
        requestAnimationFrame(() => {
          root._wepIconRafPending = false;
          refreshWeaponIcons();
          fixForgeHeroPedestal();
          cleanAllForgeGridTiles();
        });
      }
    }

    // v21.56: Inventory Detail Popup (place Attack Speed & Crit INSIDE the inner stat box + remove "세트:" line) & sync 2pt/lv text!
    if (modalId === 'modal-inventory' && save) {
      // 1) Sync hardcoded "특성 +3" -> "특성 +2" and "총 (lv*3)pt" -> "총 (lv*2)pt"
      const curLvNum = Math.max(1, Number(save.level || 1));
      const invTxtW = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
      let invTn;
      while ((invTn = invTxtW.nextNode())) {
        const v = invTn.nodeValue || '';
        if (!v) continue;
        let nv = v;
        if (nv.includes('특성 +3')) nv = nv.replace(/특성\s*\+3/g, `특성 +${STAT_PTS_PER_LV}`);
        if (/총\s*\d+pt/.test(nv)) nv = nv.replace(/총\s*\d+pt/g, `총 ${curLvNum * STAT_PTS_PER_LV}pt`);
        if (nv !== v) invTn.nodeValue = nv;
      }

      // 2) Clean Equipment Detail Card: remove "세트:" line & insert compact Attack Speed / Crit INSIDE the inner stat box!
      const detCard = root.querySelector('.inv-detail-card');
      if (detCard) {
        detCard.querySelectorAll('div').forEach((d) => {
          if (d.querySelector('div')) return;
          if (/^세트\s*:/.test((d.textContent || '').trim())) {
            d.remove();
          }
        });
        if (!detCard.querySelector('.sao-inv-wep-extra')) {
          const detItem = findSelectedItemByTitle(detCard, null);
          if (detItem && detItem.slot === 'weapon') {
            // Strictly match the INNER leaf div ("공격력: 260"), NEVER the outer stat box wrapper!
            const atkLine = Array.from(detCard.querySelectorAll('div')).find(
              (d) => !d.querySelector('div') && /^공격력\s*:/.test((d.textContent || '').trim())
            );
            if (atkLine) {
              const eff = getEffectiveItemValues(detItem);
              const eqWep = save.equipped?.weapon;
              const eqEff = eqWep ? getEffectiveItemValues(eqWep) : { atkSpeed: 0, critPct: 0 };
              const isSameEq = Boolean(eqWep && eqWep.uid === detItem.uid);
              const fmtDiff = (a, b, unit) => {
                if (isSameEq) return '';
                const d = Number((a - b).toFixed(2));
                if (d > 0.005) return ` <span class="inv-diff-pos">(+${d}${unit})</span>`;
                if (d < -0.005) return ` <span class="inv-diff-neg">(${d}${unit})</span>`;
                return '';
              };
              const aspdLine = document.createElement('div');
              aspdLine.className = 'sao-inv-wep-extra';
              aspdLine.innerHTML = `공격 속도: <strong>${eff.atkSpeed.toFixed(2)}/s</strong>${eff.aspdBonusPct > 0 ? ` <span style="color:#7dd3fc;font-weight:700">(+${(eff.aspdBonusPct * 100).toFixed(1)}%)</span>` : ''}${fmtDiff(eff.atkSpeed, eqEff.atkSpeed, '/s')}`;
              const critLine = document.createElement('div');
              critLine.className = 'sao-inv-wep-extra';
              critLine.innerHTML = `치명타 확률: <strong>+${eff.critPct.toFixed(1)}%</strong>${fmtDiff(eff.critPct, eqEff.critPct, '%')}`;
              atkLine.insertAdjacentElement('afterend', critLine);
              atkLine.insertAdjacentElement('afterend', aspdLine);
            }
          }
        }
      }
    }
    // v21.52 + v21.53: Duel Lobby legacy weapon name sync + AI Difficulty Selector (하 / 중 / 상)!
    if (modalId === 'modal-duel' || Boolean(root.querySelector?.('.duel-panel, .duel-root'))) {
      const duelRoot = root.querySelector('.duel-root') || root;
      const isAiDuelView = /AI\s*1:1\s*실전\s*결투|AI\s*도전자/.test(duelRoot.textContent || '');
      const existingBar = duelRoot.querySelector('.sao-ai-diff-bar');
      if (isAiDuelView) {
        if (!existingBar) {
          const curDiff = getDuelAiDifficultyId();
          const bar = document.createElement('div');
          bar.className = 'sao-ai-diff-bar';
          bar.innerHTML = `
            <div class="sao-ai-diff-head">
              <span class="sao-ai-diff-title">🤖 AI 전투 난이도</span>
              <span class="sao-ai-diff-desc" id="sao-ai-diff-desc">${DUEL_AI_DIFFICULTIES[curDiff].desc}</span>
            </div>
            <div class="sao-ai-diff-pills">
              ${['easy', 'normal', 'hard'].map((dk) => {
                const cfg = DUEL_AI_DIFFICULTIES[dk];
                return `<button type="button" class="sao-ai-diff-btn diff-${dk}${curDiff === dk ? ' active' : ''}" data-aidiff="${dk}"><strong>${cfg.label}</strong><small>${cfg.badge}</small></button>`;
              }).join('')}
            </div>
          `;
          const recordBar = duelRoot.querySelector('.duel-record-bar');
          const tabRow = recordBar?.nextElementSibling;
          if (tabRow && tabRow.parentElement) {
            tabRow.insertAdjacentElement('afterend', bar);
          } else {
            duelRoot.insertBefore(bar, duelRoot.firstChild);
          }
          bar.querySelectorAll('[data-aidiff]').forEach((b) => {
            b.addEventListener('click', () => {
              const dk = b.dataset.aidiff;
              if (!DUEL_AI_DIFFICULTIES[dk]) return;
              if (save) {
                save.duelAiDifficulty = dk;
                persistSave();
              }
              bar.querySelectorAll('[data-aidiff]').forEach((x) => x.classList.toggle('active', x.dataset.aidiff === dk));
              const descEl = bar.querySelector('#sao-ai-diff-desc');
              if (descEl) descEl.textContent = DUEL_AI_DIFFICULTIES[dk].desc;
              showToast(`🤖 AI 결투 난이도 [${DUEL_AI_DIFFICULTIES[dk].label} · ${DUEL_AI_DIFFICULTIES[dk].badge}] 설정!`);
            });
          });
        }
      } else if (existingBar) {
        existingBar.remove();
      }
      const duelWalker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
      let dNode;
      while ((dNode = duelWalker.nextNode())) {
        const dv = dNode.nodeValue || '';
        if (!/무기\s*·\s*전투력/.test(dv)) continue;
        const card = dNode.parentElement?.closest?.('[class*="card"], [class*="fighter"], [class*="slot"], [class*="box"], div')?.parentElement || dNode.parentElement?.parentElement;
        let oppName = '';
        if (card) {
          const titleEl = card.querySelector('strong, h4, h3, [class*="name"]');
          if (titleEl) {
            oppName = (titleEl.textContent || '').replace(/Lv\.\s*\d+.*/i, '').trim();
          }
        }
        const mappedWepId = resolveActiveBladeWeaponId(null, oppName);
        const mappedWepName = WEAPON_TYPES[mappedWepId]?.name || '한손검';
        const nextDv = dv.replace(/무기(\s*·\s*전투력)/g, `${mappedWepName}$1`);
        if (nextDv !== dv) dNode.nodeValue = nextDv;
      }
    }
    // v21.75: Move Dismantle out of Inventory -> hide Inventory '분해' tab (now lives in Forge with Bag + Storage support!)
    if (modalId === 'modal-inventory') {
      root.querySelectorAll('button').forEach((b) => {
        const bt = (b.textContent || '').replace(/\s+/g, '').trim();
        const tabKey = String(b.dataset?.tab || b.dataset?.invTab || '').toLowerCase();
        if (tabKey === 'dismantle' || /^(?:🔥|🔨)?분해$/.test(bt)) {
          b.style.display = 'none';
        }
      });
      const invHdrChk = root.querySelector('.inv-right-header');
      if (invHdrChk && /^\s*(?:🔥|🔨)?\s*분해\b/.test((invHdrChk.textContent || '').trim())) {
        requestAnimationFrame(() => openInventoryModal('bag'));
      }
    }


    // v21.77.2: Repair Inventory tiles (especially over-level items where itemLevel > player.level!)
    // Prevents refreshWeaponIcons() from stuffing gear PNG into tiny top-left lock badge while leaving cyan emoji in center
    if (modalId === 'modal-inventory' && save) {
      const repairInvGearTiles = () => {
        const eqList = Object.values(save.equipped || {}).filter(Boolean);
        const bagList = Array.isArray(save.bag) ? save.bag.filter(Boolean) : [];
        const stoList = Array.isArray(save.storage) ? save.storage.filter(Boolean) : [];
        const byUid = new Map();
        [...eqList, ...bagList, ...stoList].forEach((it) => { if (it?.uid) byUid.set(String(it.uid), it); });
        const playerLv = Math.max(1, Number(save.level || 1));

        root.querySelectorAll('[data-uid]').forEach((tile) => {
          if (tile.closest('.inv-detail-card')) return;
          const uid = String(tile.dataset.uid || '');
          const item = byUid.get(uid);
          if (!item) return;
          const iconPath = getItemIconPath(item);
          if (!iconPath) return;

          const isOverLv = (Number(item.itemLevel || 1)) > playerLv;
          const isLockedItem = Boolean(item.locked);
          const children = Array.from(tile.children || []);
          const isBadgeEl = (el) => {
            if (!el) return false;
            const cls = String(el.className || '');
            const txt = (el.textContent || '').trim();
            if (/lock|req|lv|plus|tag|badge|elem|chk|check|loc/i.test(cls)) return true;
            if (/^(Lv\.?\s*\d+|\+\d+|🔒|🔐|✓|✔|착용|가방|창고)$/i.test(txt)) return true;
            const r = el.getBoundingClientRect ? el.getBoundingClientRect() : null;
            if (r && r.width > 0 && r.width < 26 && r.height > 0 && r.height < 26) return true;
            return false;
          };

          // 1) Pull any erroneously placed gear <img> OUT of tiny corner lock/level badges and restore 🔒
          children.forEach((ch) => {
            if (!isBadgeEl(ch)) return;
            const wrongImg = ch.querySelector('img.wep-icon-img, img[src*="/assets/gear/"], img[src*="/assets/weapons/"]');
            if (wrongImg) {
              wrongImg.remove();
              const cls = String(ch.className || '');
              if (/lock|req/i.test(cls) || isOverLv || isLockedItem) {
                ch.textContent = '🔒';
                ch.classList.add('sao-inv-lock-badge');
              }
            }
          });

          // 2) Find the real center icon holder (explicit class first, otherwise non-badge span/div)
          let iconHolder = tile.querySelector('.inv-slot-ico, .inv-eq-ico, .inv-item-ico, .inv-ico, .item-icon, .slot-ico');
          if (!iconHolder) {
            iconHolder = children.find((ch) => ch.tagName !== 'IMG' && !isBadgeEl(ch));
          }

          if (iconHolder) {
            const curImg = iconHolder.querySelector('img');
            const curSrc = curImg?.getAttribute('src') || '';
            const hasStrayEmoji = Array.from(iconHolder.childNodes).some(
              (cn) => cn.nodeType === 3 && (cn.nodeValue || '').trim().length > 0
            );
            if (!curImg || curSrc !== iconPath || hasStrayEmoji) {
              iconHolder.innerHTML = `<img class="wep-icon-img sao-inv-fixed-img" src="${iconPath}" alt="" draggable="false" />`;
            } else {
              curImg.classList.add('sao-inv-fixed-img');
            }
          } else {
            // Tile has no separate icon wrapper -> ensure a clean centered <img> exists & clear raw emoji text nodes
            Array.from(tile.childNodes).forEach((cn) => {
              if (cn.nodeType === 3 && (cn.nodeValue || '').trim() && !/^(Lv\.?\s*\d+|\+\d+)$/i.test(cn.nodeValue.trim())) {
                cn.nodeValue = '';
              }
            });
            let directImg = Array.from(tile.children).find((ch) => ch.tagName === 'IMG');
            if (!directImg) {
              directImg = document.createElement('img');
              directImg.className = 'wep-icon-img sao-inv-fixed-img';
              directImg.alt = '';
              directImg.draggable = false;
              directImg.src = iconPath;
              tile.insertBefore(directImg, tile.firstChild);
            } else if (directImg.getAttribute('src') !== iconPath) {
              directImg.setAttribute('src', iconPath);
            }
          }
        });
      };

      repairInvGearTiles();
      if (!root._invTileFixPending) {
        root._invTileFixPending = true;
        requestAnimationFrame(() => {
          repairInvGearTiles();
          setTimeout(() => {
            root._invTileFixPending = false;
            repairInvGearTiles();
          }, 60);
        });
      }
    }

    // v21.50: Inventory UX polish — Rename "던전 장비" -> "장비" & inject compact "등급정리" / "창고정리" button!
    if (modalId === 'modal-inventory') {
      const invHdr = root.querySelector('.inv-right-header');
      if (invHdr) {
        // 1) Rename "던전 장비 (무기 · 방어구 · 목걸이 · 반지)" -> "장비"
        const hdrWalker = document.createTreeWalker(invHdr, NodeFilter.SHOW_TEXT);
        let hNode;
        while ((hNode = hdrWalker.nextNode())) {
          const v = hNode.nodeValue || '';
          if (v.includes('던전 장비')) {
            const nextH = v.replace(/던전\s*장비\s*\([\s\S]*?\)/g, '장비').replace(/던전\s*장비/g, '장비');
            if (nextH !== v) hNode.nodeValue = nextH;
          }
        }
        // 2) Inject compact small Sort button on Bag / Dismantle / Storage headers!
        const hdrTxt = (invHdr.textContent || '').trim();
        let sortMode = null;
        if (/창고/.test(hdrTxt)) sortMode = 'storage';
        else if (/분해/.test(hdrTxt)) sortMode = 'dismantle';
        else if (/장비/.test(hdrTxt) && !/능력치|소모품|펫/.test(hdrTxt)) sortMode = 'bag';

        if (sortMode && !invHdr.querySelector('.inv-sort-mini-btn')) {
          const rightSpans = Array.from(invHdr.children);
          const countEl = rightSpans.length >= 2 ? rightSpans[rightSpans.length - 1] : null;
          const sortBtn = document.createElement('button');
          sortBtn.type = 'button';
          sortBtn.className = 'inv-sort-mini-btn';
          sortBtn.dataset.sortMode = sortMode;
          sortBtn.textContent = sortMode === 'storage' ? '창고정리' : '등급정리';
          sortBtn.addEventListener('click', (ev) => {
            ev.preventDefault();
            ev.stopPropagation();
            if (!save) return;
            const scroller = document.querySelector('#modal-inventory .inv-right-body') || document.querySelector('#modal-inventory .inv-body');
            const prevTop = scroller ? scroller.scrollTop : 0;
            if (sortMode === 'storage') {
              sortGearListByRarity(save.storage);
              persistSave();
              openInventoryModal('storage');
              showToast('✨ 창고를 등급순으로 정리했습니다!');
            } else {
              enforceBagCapacityToStorage(save, { notify: false });
              sortGearListByRarity(save.bag);
              persistSave();
              openInventoryModal(sortMode);
              showToast('✨ 장비를 등급순으로 정리했습니다!');
            }
            requestAnimationFrame(() => {
              refreshWeaponIcons();
              const scAfter = document.querySelector('#modal-inventory .inv-right-body') || document.querySelector('#modal-inventory .inv-body');
              if (scAfter) scAfter.scrollTop = prevTop;
            });
          });
          if (countEl) {
            const ctrlWrap = document.createElement('span');
            ctrlWrap.className = 'inv-hdr-right-wrap';
            invHdr.insertBefore(ctrlWrap, countEl);
            ctrlWrap.appendChild(sortBtn);
            ctrlWrap.appendChild(countEl);
          } else {
            invHdr.appendChild(sortBtn);
          }
        }
      }
    }

    // v21.70: Safety-net fixer if inventory.js renders a "N층 장비 선물상자 xK 개봉!" modal with "콜 +0 | 강화석 +0"
    if (modalId === 'modal-inventory' && save) {
      const boxPopups = Array.from(root.querySelectorAll('div')).filter((el) => {
        if (el.dataset?.saoFloorBoxFixed === '1') return false;
        if (el.id === 'sao-floor-box-result' || el.closest('#sao-floor-box-result')) return false;
        const t = (el.textContent || '');
        return /\d+층\s*장비\s*선물상자\s*x\d+\s*개봉/.test(t) && /콜\s*\+0/.test(t) && /강화석\s*\+0/.test(t);
      });
      // Pick the innermost card matching the empty box popup
      const targetPopup = boxPopups.length > 0 ? boxPopups[boxPopups.length - 1] : null;
      if (targetPopup) {
        targetPopup.dataset.saoFloorBoxFixed = '1';
        const m = (targetPopup.textContent || '').match(/(\d+)층\s*장비\s*선물상자\s*x(\d+)\s*개봉/);
        if (m) {
          const fl = Math.max(1, Math.min(10, Number(m[1]) || 1));
          const cnt = Math.max(1, Number(m[2]) || 1);
          const { opened, storageCnt } = rollFloorGearBoxRewards(save, fl, cnt);
          persistSave();
          updateHud();
          const rewardRow = Array.from(targetPopup.querySelectorAll('div')).find((d) => /콜\s*\+0/.test(d.textContent || '') && !d.querySelector('button'));
          if (rewardRow) {
            const rowsHtml = opened.map((it) => {
              const rar = RARITIES[it.rarityId] || RARITIES.common;
              const imgPath = getItemIconPath(it);
              const icoHtml = imgPath
                ? `<img src="${imgPath}" alt="" style="width:30px;height:30px;object-fit:contain;flex-shrink:0;border-radius:6px;background:rgba(15,23,42,0.75);padding:2px;" />`
                : `<span style="font-size:18px">⚔️</span>`;
              return `<div style="display:flex;align-items:center;gap:8px;padding:5px 8px;border-radius:8px;background:rgba(15,23,42,0.75);border:1px solid ${rar.color || '#64748b'};margin-bottom:5px;text-align:left">
                ${icoHtml}
                <div style="min-width:0;flex:1">
                  <div style="font-size:12px;font-weight:800;color:${rar.color || '#f8fafc'}">[${rar.name}] ${it.name}</div>
                  <div style="font-size:10.5px;color:#cbd5e1">Lv.${it.itemLevel || 1} · ${it.slot === 'weapon' ? `공격력 ${it.patk}` : `HP +${it.hp} / 방어 +${it.def}`}</div>
                </div>
              </div>`;
            }).join('');
            const storageNote = storageCnt > 0 ? `<div style="font-size:11px;color:#fbbf24;margin-top:4px">📦 가방 가득 참 → ${storageCnt}개 창고 보관</div>` : '';
            rewardRow.innerHTML = `<div style="max-height:220px;overflow-y:auto;width:100%">${rowsHtml}${storageNote}</div>`;
          }
        }
      }
    }
    // v21.49: Upgrade all raw emojis in this modal/HUD into crisp SAO vector SVG icons!
    upgradeSaoIconsInRoot(root);
  };

  // v21.50: Capture-phase Confirmation Popup when pressing "선택 분해 (N개)" in Dismantle tab!
  document.addEventListener('click', (e) => {
    const btn = e.target?.closest?.('#modal-inventory button');
    if (!btn || btn.disabled) return;
    if (btn.dataset.saoConfirmed === '1') return;
    const txt = (btn.textContent || '').trim();
    const m = txt.match(/선택\s*분해\s*\((\d+)\s*개?\)/);
    if (!m) return;
    const cnt = Number(m[1] || 0);
    if (cnt <= 0) return;

    e.preventDefault();
    e.stopPropagation();
    e.stopImmediatePropagation();

    document.getElementById('sao-sel-dismantle-confirm')?.remove();
    const overlay = document.createElement('div');
    overlay.id = 'sao-sel-dismantle-confirm';
    overlay.className = 'inv-confirm-overlay';
    overlay.innerHTML = `
      <div class="inv-confirm-card">
        <div class="inv-confirm-title">⚠️ 선택 장비 분해 확인</div>
        <div class="inv-confirm-body">
          <p>선택한 장비 <strong>${cnt}개</strong>를 정말 분해하시겠습니까?</p>
          <p class="inv-confirm-sub">분해된 장비는 복구할 수 없으며 강화석과 콜로 환원됩니다.</p>
        </div>
        <div class="inv-confirm-actions">
          <button type="button" class="inv-confirm-btn cancel" id="sao-sel-dis-cancel">취소</button>
          <button type="button" class="inv-confirm-btn ok" id="sao-sel-dis-ok">분해하기</button>
        </div>
      </div>
    `;
    const invModal = document.getElementById('modal-inventory') || document.body;
    invModal.appendChild(overlay);
    overlay.addEventListener('click', (ev) => {
      if (ev.target === overlay) overlay.remove();
    });
    overlay.querySelector('#sao-sel-dis-cancel')?.addEventListener('click', () => overlay.remove());
    overlay.querySelector('#sao-sel-dis-ok')?.addEventListener('click', () => {
      overlay.remove();
      btn.dataset.saoConfirmed = '1';
      try {
        btn.click();
      } finally {
        delete btn.dataset.saoConfirmed;
      }
    });
  }, true);

  // === v21.70: FLOOR GEAR GIFT BOX DIRECT OPENER & FORGE/INVENTORY SCROLL POSITION PRESERVER ===
  let _lastSelectedFloorBoxId = null;
  const _modalScrollSnap = {
    'modal-forge': { entries: [], winY: 0, lockUntil: 0 },
    'modal-inventory': { entries: [], winY: 0, lockUntil: 0, detailOpenSnap: null }
  };

  function captureModalScrollEntries(modalId) {
    const modal = document.getElementById(modalId);
    if (!modal || modal.classList.contains('hidden')) return null;
    const entries = [];
    const nodes = [modal, ...modal.querySelectorAll('*')];
    const clsOrdinal = new Map();
    for (let i = 0; i < nodes.length; i++) {
      const el = nodes[i];
      if (!el) continue;
      const clsKey = `${el.tagName}|${el.id || ''}|${String(el.className || '').replace(/\s+/g, ' ').trim()}`;
      const ord = clsOrdinal.get(clsKey) || 0;
      clsOrdinal.set(clsKey, ord + 1);
      if (el.scrollTop > 0) {
        entries.push({ el, clsKey, ord, top: el.scrollTop });
      }
    }
    return {
      entries,
      winY: window.scrollY || document.documentElement?.scrollTop || 0
    };
  }

  function restoreModalScrollEntries(modalId, snap) {
    if (!snap) return;
    const modal = document.getElementById(modalId);
    if (!modal || modal.classList.contains('hidden')) return;
    if (snap.entries && snap.entries.length > 0) {
      const nodes = [modal, ...modal.querySelectorAll('*')];
      const byKey = new Map();
      for (let i = 0; i < nodes.length; i++) {
        const el = nodes[i];
        if (!el) continue;
        const clsKey = `${el.tagName}|${el.id || ''}|${String(el.className || '').replace(/\s+/g, ' ').trim()}`;
        let list = byKey.get(clsKey);
        if (!list) { list = []; byKey.set(clsKey, list); }
        list.push(el);
      }
      snap.entries.forEach((ent) => {
        if (ent.top <= 0) return;
        let targetEl = (ent.el && ent.el.isConnected && modal.contains(ent.el)) ? ent.el : null;
        if (!targetEl) {
          const cand = byKey.get(ent.clsKey);
          if (cand && cand[ent.ord]) targetEl = cand[ent.ord];
          else if (cand && cand[0]) targetEl = cand[0];
        }
        if (targetEl && targetEl.scrollHeight > targetEl.clientHeight + 2) {
          targetEl.scrollTop = ent.top;
        }
      });
    }
    if (snap.winY > 0 && Math.abs((window.scrollY || 0) - snap.winY) > 2) {
      window.scrollTo(0, snap.winY);
    }
  }

  function scheduleModalScrollRestore(modalId, snap) {
    if (!snap || ((!snap.entries || snap.entries.length === 0) && !(snap.winY > 0))) return;
    const st = _modalScrollSnap[modalId];
    if (st) {
      st.entries = snap.entries;
      st.winY = snap.winY;
      st.lockUntil = performance.now() + 420;
    }
    const run = () => restoreModalScrollEntries(modalId, snap);
    Promise.resolve().then(run);
    requestAnimationFrame(() => {
      run();
      requestAnimationFrame(run);
    });
    setTimeout(run, 40);
    setTimeout(run, 100);
  }

  // Track live scroll inside Forge & Inventory (ignoring abrupt resets to 0 during a locked restore window)
  document.addEventListener('scroll', (e) => {
    const t = e.target;
    if (!t || t.nodeType !== 1) return;
    const modal = t.closest?.('#modal-forge, #modal-inventory');
    if (!modal) return;
    const mid = modal.id;
    const st = _modalScrollSnap[mid];
    if (!st) return;
    if (performance.now() < st.lockUntil) return;
    // Do not overwrite saved scroll while an Inventory detail popup is covering the list
    if (mid === 'modal-inventory' && modal.querySelector('.inv-detail-card')) return;
    const snap = captureModalScrollEntries(mid);
    if (snap) {
      st.entries = snap.entries;
      st.winY = snap.winY;
    }
  }, true);

  // Capture-phase click handler for:
  // (1) Floor Gear Gift Box direct opening inside #modal-inventory
  // (2) Scroll preservation in #modal-forge (on enhance / item click) & #modal-inventory (on item click / detail X close)
  document.addEventListener('click', (e) => {
    const target = e.target;
    if (!target || target.nodeType !== 1) return;

    // --- 0) Guild Modal Tab Switch -> keep fixed size & reset inner scroll top ---
    const guildModalHit = target.closest?.('.sao-guild-fixed-modal') || (target.closest?.('.modal') && isGuildModalElement(target.closest('.modal')) ? target.closest('.modal') : null);
    if (guildModalHit) {
      const gBtn = target.closest?.('button');
      const gTxt = (gBtn?.textContent || '').replace(/\s+/g, '');
      if (gBtn && /(홈·출석|길드원|미션|길드상점|레이드)/.test(gTxt)) {
        requestAnimationFrame(() => {
          stabilizeGuildModalLayout(guildModalHit);
          guildModalHit.querySelectorAll('.sao-guild-scroll-pane, .sao-guild-direct-scroll').forEach((sc) => { sc.scrollTop = 0; });
        });
      }
    }

    // --- 0B) Party Board Modal: Layout Re-stabilize + Prerequisite Floor Gate on Party Room Launch ---
    const ptModalHit = target.closest?.('.sao-ptb-modal') || (target.closest?.('.modal') && isPartyBoardModalElement(target.closest('.modal')) ? target.closest('.modal') : null);
    if (ptModalHit) {
      const pBtn = target.closest?.('button');
      const pTxt = (pBtn?.textContent || '').replace(/\s+/g, ' ').trim();
      if (pBtn && /파티 모집 목록|파티 모집 올리기|내 파티|파티실/.test(pTxt)) {
        requestAnimationFrame(() => stabilizePartyBoardModalLayout(ptModalHit));
        setTimeout(() => stabilizePartyBoardModalLayout(ptModalHit), 70);
      }
      if (pBtn && !pBtn.disabled && /출격|던전\s*입장|보스\s*입장|전투\s*시작|입장하기/.test(pTxt) && !/게시판|탈퇴|해산|거절|추방|취소/.test(pTxt)) {
        const pr = getPartyRoleInfo(save);
        if (pr && pr.isHost && pr.isMulti) {
          const mFl = pTxt.match(/(\d+)\s*층/) || pTxt.match(/(\d+)-1/);
          const targetFl = mFl ? Number(mFl[1]) : Number(pr.party?.floor || 1);
          if (!checkPartyMembersFloorAccess(targetFl).ok) {
            e.preventDefault();
            e.stopPropagation();
            e.stopImmediatePropagation();
            return;
          }
        }
      }
    }

    // --- A) #modal-forge Scroll Preservation ---
    const forgeModal = target.closest('#modal-forge');
    if (forgeModal && !forgeModal.classList.contains('hidden')) {
      const btn = target.closest('button');
      const bTxt = (btn?.textContent || '').trim();
      const isModalClose = Boolean(btn && (btn.classList.contains('modal-close') || btn.id?.includes('close') || (/^[×✕X]$/.test(bTxt) && !btn.closest('.inv-detail-card'))));
      const isTopTab = Boolean(btn && /^(장비\s*강화|장비\s*제작|🔥?\s*장비\s*분해)$/.test(bTxt));
      if (isModalClose || isTopTab) {
        _modalScrollSnap['modal-forge'].entries = [];
        _modalScrollSnap['modal-forge'].winY = 0;
        _modalScrollSnap['modal-forge'].lockUntil = 0;
      } else {
        const snap = captureModalScrollEntries('modal-forge');
        if (snap && (snap.entries.length > 0 || snap.winY > 0)) {
          scheduleModalScrollRestore('modal-forge', snap);
        }
      }
      return;
    }

    // --- B) #modal-inventory Floor Gift Box Interceptor + Scroll Preservation ---
    const invModal = target.closest('#modal-inventory');
    if (invModal && !invModal.classList.contains('hidden')) {
      // Track if user clicked a floor gear gift box tile
      const consEl = target.closest('[data-cid], [data-cons-id], [data-item-id]');
      const candCid = consEl?.dataset?.cid || consEl?.dataset?.consId || consEl?.dataset?.itemId || '';
      if (candCid && candCid.startsWith('gift_box_f')) {
        _lastSelectedFloorBoxId = candCid;
      } else if (consEl && candCid) {
        _lastSelectedFloorBoxId = null;
      }

      const btn = target.closest('button');
      const bTxt = (btn?.textContent || '').trim();

      // Intercept Floor Gear Gift Box open buttons ("1개 개봉", "모두 개봉", "전체 개봉", "개봉", "사용")
      if (btn && !btn.disabled && !btn.closest('#sao-floor-box-result') && /개봉|사용/.test(bTxt)) {
        const detBox = btn.closest('.inv-detail-card, .inv-confirm-card, .inv-modal-detail') || invModal;
        const detTxt = detBox?.textContent || '';
        const flMatch = detTxt.match(/(\d+)층\s*장비\s*선물상자/);
        const boxId = flMatch ? `gift_box_f${flMatch[1]}` : (_lastSelectedFloorBoxId && (save?.consumables?.[_lastSelectedFloorBoxId] || 0) > 0 ? _lastSelectedFloorBoxId : null);
        if (boxId && CONSUMABLE_ITEMS?.[boxId]?.isFloorGearBox) {
          e.preventDefault();
          e.stopPropagation();
          e.stopImmediatePropagation();
          const owned = save?.consumables?.[boxId] || 0;
          let qtyOpen = 1;
          if (/모두|전체|일괄/.test(bTxt)) qtyOpen = owned;
          else {
            const qm = bTxt.match(/(\d+)\s*개/);
            if (qm) qtyOpen = Number(qm[1]) || 1;
          }
          const snapBefore = captureModalScrollEntries('modal-inventory') || _modalScrollSnap['modal-inventory'];
          if (openFloorGearGiftBox(save, boxId, qtyOpen, { showModal: true })) {
            openInventoryModal('consumables');
            scheduleModalScrollRestore('modal-inventory', snapBefore);
          }
          return;
        }
      }

      // Preserve Inventory scroll when clicking items, opening detail card, or pressing X / backdrop to close detail card!
      const isMainInvTab = Boolean(btn && /^(장비|소모품|능력치|펫|분해|창고|프리셋|상세|특성)$/.test(bTxt));
      const isEntireModalClose = Boolean(btn && !btn.closest('.inv-detail-card') && (btn.classList.contains('modal-close') || btn.id?.includes('close') || btn.closest('.modal-header')));
      if (isMainInvTab || isEntireModalClose) {
        _modalScrollSnap['modal-inventory'].entries = [];
        _modalScrollSnap['modal-inventory'].winY = 0;
        _modalScrollSnap['modal-inventory'].detailOpenSnap = null;
        _modalScrollSnap['modal-inventory'].lockUntil = 0;
        return;
      }

      const inDetail = Boolean(target.closest('.inv-detail-card, .inv-detail-overlay, .inv-detail-backdrop'));
      const hasDetailOpen = Boolean(invModal.querySelector('.inv-detail-card'));
      if (inDetail || hasDetailOpen) {
        // Closing detail card (X button / backdrop) or clicking an action inside detail card:
        // restore the scroll snapshot taken right BEFORE the detail card opened!
        const snapToUse = _modalScrollSnap['modal-inventory'].detailOpenSnap || {
          entries: _modalScrollSnap['modal-inventory'].entries,
          winY: _modalScrollSnap['modal-inventory'].winY
        };
        if (snapToUse && ((snapToUse.entries && snapToUse.entries.length > 0) || snapToUse.winY > 0)) {
          scheduleModalScrollRestore('modal-inventory', snapToUse);
        }
      } else {
        // Clicking an equipment/consumable tile in the list: capture current scroll & preserve it!
        const snapNow = captureModalScrollEntries('modal-inventory');
        if (snapNow && (snapNow.entries.length > 0 || snapNow.winY > 0)) {
          _modalScrollSnap['modal-inventory'].detailOpenSnap = snapNow;
          scheduleModalScrollRestore('modal-inventory', snapNow);
        }
      }
    }
  }, true);


  // === v21.72.3 GUILD MODAL FIXED-SIZE LOCK (Prevent modal height/width jumping on tab switches) ===
  function ensureGuildFixedSizeStyle() {
    if (document.getElementById('sao-guild-fixed-size-css')) return;
    const st = document.createElement('style');
    st.id = 'sao-guild-fixed-size-css';
    st.textContent = `
      /* v21.76.1: Dramatic Boss Cut-in 'BOSS' stamp replacing verbose gimmick text */
      #boss-cutin #cutin-gimmick.sao-cutin-boss-stamp {
        display: flex !important;
        align-items: center !important;
        justify-content: center !important;
        gap: 12px !important;
        margin-top: 10px !important;
        font-size: 22px !important;
        font-weight: 900 !important;
        letter-spacing: 0.42em !important;
        padding-left: 0.42em !important;
        color: #fb7185 !important;
        text-shadow: 0 0 14px rgba(244, 63, 94, 0.82), 0 2px 6px rgba(0, 0, 0, 0.85) !important;
      }
      #boss-cutin #cutin-gimmick.sao-cutin-boss-stamp::before,
      #boss-cutin #cutin-gimmick.sao-cutin-boss-stamp::after {
        content: '';
        width: 34px;
        height: 2px;
        background: linear-gradient(90deg, transparent, #f43f5e, #fbbf24);
        border-radius: 2px;
      }
      #boss-cutin #cutin-gimmick.sao-cutin-boss-stamp::after {
        background: linear-gradient(270deg, transparent, #f43f5e, #fbbf24);
      }
      /* v21.73: Prevent mobile WebGL canvas ring flicker when AINCRAD MENU quick-drawer opens */
      #quick-drawer, #quick-drawer .sao-qd-panel {
        backdrop-filter: none !important;
        -webkit-backdrop-filter: none !important;
        transform: translateZ(0);
        will-change: transform, opacity;
        isolation: isolate;
      }
      #quick-drawer .sao-qd-panel {
        background: linear-gradient(165deg, rgba(13, 21, 38, 0.94), rgba(8, 14, 28, 0.96)) !important;
      }
      .sao-guild-fixed-modal {
        align-items: center !important;
        justify-content: center !important;
      }
      .sao-guild-fixed-card {
        width: min(92vw, 460px) !important;
        max-width: min(92vw, 460px) !important;
        height: min(76vh, 610px) !important;
        height: min(76dvh, 610px) !important;
        min-height: min(76vh, 610px) !important;
        min-height: min(76dvh, 610px) !important;
        max-height: min(76vh, 610px) !important;
        max-height: min(76dvh, 610px) !important;
        display: flex !important;
        flex-direction: column !important;
        overflow: hidden !important;
        box-sizing: border-box !important;
      }
      .sao-guild-fixed-card.sao-guild-direct-scroll {
        overflow-y: auto !important;
        overflow-x: hidden !important;
        -webkit-overflow-scrolling: touch !important;
      }
      .sao-guild-fixed-card.sao-guild-direct-scroll > * {
        flex-shrink: 0 !important;
      }
      .sao-guild-fixed-hdr {
        flex: 0 0 auto !important;
        flex-shrink: 0 !important;
      }
      .sao-guild-flex-shell {
        flex: 1 1 auto !important;
        min-height: 0 !important;
        display: flex !important;
        flex-direction: column !important;
        overflow: hidden !important;
      }
      .sao-guild-scroll-pane {
        flex: 1 1 auto !important;
        min-height: 0 !important;
        overflow-y: auto !important;
        overflow-x: hidden !important;
        -webkit-overflow-scrolling: touch !important;
      }

      /* v21.75: Clean Party Board & Waiting Room Layout (fixes header clipping, vertical join label, viewport sizing & picker scroll) */
      .sao-ptb-modal {
        align-items: center !important;
        justify-content: center !important;
        padding: 12px 8px !important;
        box-sizing: border-box !important;
      }
      .sao-ptb-card {
        width: min(94vw, 460px) !important;
        max-width: min(94vw, 460px) !important;
        max-height: min(84vh, 680px) !important;
        max-height: min(84dvh, 680px) !important;
        display: flex !important;
        flex-direction: column !important;
        overflow: hidden !important;
        box-sizing: border-box !important;
      }
      .sao-ptb-card *,
      .sao-ptb-card *::before,
      .sao-ptb-card *::after {
        box-sizing: border-box !important;
      }
      .sao-ptb-hdr {
        display: flex !important;
        align-items: center !important;
        justify-content: space-between !important;
        gap: 6px !important;
        flex-wrap: nowrap !important;
        flex: 0 0 auto !important;
        width: 100% !important;
      }
      .sao-ptb-hdr-title {
        flex: 1 1 auto !important;
        min-width: 0 !important;
        overflow: hidden !important;
        text-overflow: ellipsis !important;
        white-space: nowrap !important;
        font-size: clamp(14px, 3.8vw, 16.5px) !important;
      }
      .sao-ptb-hdr-right {
        display: inline-flex !important;
        align-items: center !important;
        gap: 6px !important;
        flex-shrink: 0 !important;
      }
      .sao-ptb-cp-pill {
        flex-shrink: 0 !important;
        white-space: nowrap !important;
        font-size: 11.5px !important;
        padding: 3px 8px !important;
      }
      .sao-ptb-scroll-body {
        flex: 1 1 auto !important;
        min-height: 0 !important;
        overflow-y: auto !important;
        overflow-x: hidden !important;
        -webkit-overflow-scrolling: touch !important;
      }
      .sao-ptb-card select,
      .sao-ptb-card input,
      .sao-ptb-card textarea {
        width: 100% !important;
        max-width: 100% !important;
        min-width: 0 !important;
        overflow: hidden !important;
        text-overflow: ellipsis !important;
        white-space: nowrap !important;
      }
      .sao-ptb-form-row2 {
        display: grid !important;
        grid-template-columns: minmax(0, 1fr) minmax(0, 1fr) !important;
        gap: 8px !important;
        width: 100% !important;
        max-width: 100% !important;
      }
      .sao-ptb-form-row2.sao-ptb-floor-row {
        grid-template-columns: minmax(0, 1.28fr) minmax(0, 0.88fr) !important;
      }
      .sao-ptb-form-row2 > * {
        min-width: 0 !important;
        max-width: 100% !important;
      }
      .sao-ptb-form-box {
        width: 100% !important;
        max-width: 100% !important;
        margin-left: 0 !important;
        margin-right: 0 !important;
        overflow-x: hidden !important;
      }
      .sao-ptb-joinbar {
        display: flex !important;
        flex-direction: column !important;
        align-items: stretch !important;
        gap: 8px !important;
        width: 100% !important;
      }
      .sao-ptb-joinbar-lbl {
        display: block !important;
        width: 100% !important;
        white-space: nowrap !important;
        writing-mode: horizontal-tb !important;
        font-size: 12.5px !important;
        font-weight: 800 !important;
        color: #cbd5e1 !important;
      }
      .sao-ptb-joinbar-btns {
        display: grid !important;
        grid-template-columns: 1fr 1fr !important;
        gap: 8px !important;
        width: 100% !important;
      }
      .sao-ptb-joinbar-btns > button {
        width: 100% !important;
        min-width: 0 !important;
        white-space: nowrap !important;
      }
      /* Ensure custom dark-purple SAO select popup scrolls smoothly with 10+ floor / CP options */
      .sao-select-list, .custom-select-list, .sao-picker-list, [class*="select-options"], [class*="picker-options"] {
        max-height: 54dvh !important;
        overflow-y: auto !important;
        -webkit-overflow-scrolling: touch !important;
      }

      /* v21.75: Forge Dismantle Tab (Bag + Storage full support) */
      #sao-forge-dismantle-pane {
        display: flex;
        flex-direction: column;
        gap: 10px;
        width: 100%;
        padding: 4px 2px 8px;
        box-sizing: border-box;
      }
      .sao-fd-subtabs {
        display: grid;
        grid-template-columns: repeat(3, minmax(0, 1fr));
        gap: 6px;
      }
      .sao-fd-subtab {
        padding: 8px 6px;
        border-radius: 10px;
        border: 1px solid rgba(148, 163, 184, 0.30);
        background: rgba(15, 23, 42, 0.72);
        color: #cbd5e1;
        font-size: 12px;
        font-weight: 800;
        cursor: pointer;
        white-space: nowrap;
        text-align: center;
      }
      .sao-fd-subtab.active {
        background: linear-gradient(135deg, rgba(14, 165, 233, 0.32), rgba(79, 70, 229, 0.36));
        border-color: rgba(56, 189, 248, 0.80);
        color: #f8fafc;
      }
      .sao-fd-quickrow {
        display: flex;
        flex-wrap: wrap;
        gap: 5px;
        align-items: center;
      }
      .sao-fd-qbtn {
        padding: 5px 8px;
        border-radius: 8px;
        border: 1px solid rgba(148, 163, 184, 0.32);
        background: rgba(30, 41, 59, 0.78);
        color: #e2e8f0;
        font-size: 11px;
        font-weight: 800;
        cursor: pointer;
        white-space: nowrap;
      }
      .sao-fd-qbtn.clear {
        border-color: rgba(244, 63, 94, 0.45);
        color: #fda4af;
      }
      .sao-fd-grid {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(76px, 1fr));
        gap: 7px;
        max-height: 41dvh;
        overflow-y: auto;
        overflow-x: hidden;
        padding: 4px 2px;
        -webkit-overflow-scrolling: touch;
      }
      .sao-fd-tile {
        position: relative;
        height: 86px;
        border-radius: 10px;
        border: 1.5px solid rgba(100, 116, 139, 0.45);
        background: linear-gradient(160deg, rgba(15, 23, 42, 0.90), rgba(30, 41, 59, 0.85));
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        padding: 4px;
        cursor: pointer;
        overflow: hidden;
        user-select: none;
      }
      .sao-fd-tile.selected {
        box-shadow: 0 0 0 2px #facc15, inset 0 0 14px rgba(250, 204, 21, 0.25);
        background: linear-gradient(160deg, rgba(66, 48, 16, 0.72), rgba(20, 28, 48, 0.92));
      }
      .sao-fd-tile.locked {
        opacity: 0.48;
        cursor: not-allowed;
      }
      .sao-fd-tile img {
        width: 40px;
        height: 40px;
        object-fit: contain;
        pointer-events: none;
      }
      .sao-fd-tile-name {
        width: 100%;
        font-size: 9.5px;
        font-weight: 800;
        text-align: center;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
        margin-top: 3px;
        color: #e2e8f0;
      }
      .sao-fd-loc {
        position: absolute;
        top: 3px;
        left: 3px;
        padding: 1px 4px;
        border-radius: 4px;
        font-size: 9px;
        font-weight: 900;
        line-height: 1.2;
      }
      .sao-fd-loc.bag {
        background: rgba(14, 165, 233, 0.85);
        color: #fff;
      }
      .sao-fd-loc.storage {
        background: rgba(245, 158, 11, 0.88);
        color: #1e1b4b;
      }
      .sao-fd-plus {
        position: absolute;
        top: 3px;
        right: 3px;
        padding: 1px 4px;
        border-radius: 4px;
        font-size: 9px;
        font-weight: 900;
        background: rgba(15, 23, 42, 0.85);
        color: #fde047;
      }
      .sao-fd-lv {
        position: absolute;
        bottom: 18px;
        left: 3px;
        font-size: 9px;
        font-weight: 800;
        color: #cbd5e1;
        text-shadow: 0 1px 2px #000;
      }
      .sao-fd-chk {
        position: absolute;
        bottom: 18px;
        right: 3px;
        width: 16px;
        height: 16px;
        border-radius: 50%;
        background: #facc15;
        color: #1e1b4b;
        font-size: 11px;
        font-weight: 900;
        display: flex;
        align-items: center;
        justify-content: center;
      }
      .sao-fd-footer {
        display: flex;
        flex-direction: column;
        gap: 8px;
        background: rgba(15, 23, 42, 0.82);
        border: 1px solid rgba(148, 163, 184, 0.28);
        border-radius: 12px;
        padding: 10px 12px;
      }
      .sao-fd-summary {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        flex-wrap: wrap;
        font-size: 12px;
        font-weight: 800;
        color: #e2e8f0;
      }
      .sao-fd-exec {
        width: 100%;
        padding: 11px;
        border: none;
        border-radius: 10px;
        background: linear-gradient(135deg, #f97316, #dc2626);
        color: #fff;
        font-size: 13.5px;
        font-weight: 900;
        cursor: pointer;
      }
      .sao-fd-exec:disabled {
        opacity: 0.42;
        cursor: not-allowed;
      }
    `;
    (document.head || document.documentElement).appendChild(st);
  }

  function isGuildModalElement(el) {
    if (!el || el.nodeType !== 1) return false;
    const id = (el.id || '').toLowerCase();
    if (['modal-tower', 'modal-inventory', 'modal-forge', 'modal-shop', 'modal-skills', 'modal-quest', 'modal-party', 'modal-patch', 'modal-duel', 'modal-result', 'modal-exit-confirm', 'modal-ai-confirm'].includes(id)) {
      return false;
    }
    if (id.includes('guild')) return true;
    if (el.querySelector?.('[id*="guild"], [class*="guild-tab"], [class*="guild-panel"], [class*="guild-body"], [class*="guild-header"]')) {
      return true;
    }
    const txt = (el.textContent || '');
    return txt.includes('홈·출석') && txt.includes('길드원') && txt.includes('길드상점');
  }

  function isGuildHeaderOrTabBar(child) {
    if (!child || child.nodeType !== 1) return false;
    const cls = (typeof child.className === 'string' ? child.className : '').toLowerCase();
    const id = (child.id || '').toLowerCase();
    if (/header|hdr|tabs|tab-bar|tabbar|nav/.test(cls) || /header|tabs/.test(id)) return true;
    if (child.querySelector?.('.close-modal')) return true;
    const btns = child.querySelectorAll?.('button') || [];
    if (btns.length >= 3 && btns.length <= 6) {
      const bt = (child.textContent || '');
      if (bt.includes('홈·출석') || (bt.includes('길드원') && bt.includes('미션'))) return true;
    }
    return false;
  }

  function getFlowChildren(parent) {
    return Array.from(parent?.children || []).filter((ch) => {
      if (!ch || ch.tagName === 'STYLE' || ch.tagName === 'SCRIPT') return false;
      if (ch.classList?.contains('hidden')) return false;
      try {
        const pos = window.getComputedStyle(ch).position;
        if (pos === 'fixed' || pos === 'absolute') return false;
      } catch {}
      return true;
    });
  }

  function stabilizeGuildModalLayout(elRoot) {
    const guildModal = elRoot?.classList?.contains('modal')
      ? (isGuildModalElement(elRoot) ? elRoot : null)
      : (Array.from(document.querySelectorAll('.modal')).find((m) => isGuildModalElement(m)) || null);
    if (!guildModal) return;
    ensureGuildFixedSizeStyle();
    const card = guildModal.querySelector(':scope > .modal-card, :scope > .modal-content, :scope > .guild-modal-card, :scope > .guild-panel, :scope > .guild-card') || getFlowChildren(guildModal)[0];
    if (!card) return;
    guildModal.classList.add('sao-guild-fixed-modal');
    card.classList.add('sao-guild-fixed-card');

    const topKids = getFlowChildren(card);
    const fixedTop = [];
    const otherTop = [];
    topKids.forEach((ch) => {
      if (isGuildHeaderOrTabBar(ch)) fixedTop.push(ch);
      else otherTop.push(ch);
    });

    if (otherTop.length === 1) {
      card.classList.remove('sao-guild-direct-scroll');
      fixedTop.forEach((ch) => {
        ch.classList.remove('sao-guild-flex-shell', 'sao-guild-scroll-pane');
        ch.classList.add('sao-guild-fixed-hdr');
      });
      const bodyEl = otherTop[0];
      const innerKids = getFlowChildren(bodyEl);
      const innerFixed = [];
      const innerOther = [];
      innerKids.forEach((ch) => {
        if (isGuildHeaderOrTabBar(ch)) innerFixed.push(ch);
        else innerOther.push(ch);
      });
      if (innerFixed.length > 0 && innerOther.length === 1 && innerOther[0].tagName === 'DIV') {
        bodyEl.classList.remove('sao-guild-scroll-pane', 'sao-guild-fixed-hdr');
        bodyEl.classList.add('sao-guild-flex-shell');
        innerFixed.forEach((ch) => {
          ch.classList.remove('sao-guild-flex-shell', 'sao-guild-scroll-pane');
          ch.classList.add('sao-guild-fixed-hdr');
        });
        innerOther[0].classList.remove('sao-guild-flex-shell', 'sao-guild-fixed-hdr');
        innerOther[0].classList.add('sao-guild-scroll-pane');
      } else {
        bodyEl.classList.remove('sao-guild-flex-shell', 'sao-guild-fixed-hdr');
        bodyEl.classList.add('sao-guild-scroll-pane');
      }
    } else if (otherTop.length > 1) {
      card.classList.add('sao-guild-direct-scroll');
      fixedTop.forEach((ch) => ch.classList.add('sao-guild-fixed-hdr'));
    }
  }

  window.addEventListener('sao-guild-open', () => {
    requestAnimationFrame(() => stabilizeGuildModalLayout(null));
    setTimeout(() => stabilizeGuildModalLayout(null), 80);
  });

  // === v21.75 PARTY BOARD & WAITING ROOM OVERHAUL ===
  // 1) Dynamic 1~10F floor options WITHOUT boss/mob parenthetical names
  // 2) Expanded Min CP options (up to 150,000+)
  // 3) Clean responsive sizing (header, waiting room join-mode bar, scroll body)
  // 4) Bottom launch button text: "출격" -> "던전 입장"
  const PARTY_MIN_CP_OPTIONS = [
    { value: '0', label: '제한 없음' },
    { value: '1000', label: '전투력 1,000+' },
    { value: '3000', label: '전투력 3,000+' },
    { value: '5000', label: '전투력 5,000+' },
    { value: '10000', label: '전투력 10,000+' },
    { value: '20000', label: '전투력 20,000+' },
    { value: '35000', label: '전투력 35,000+' },
    { value: '50000', label: '전투력 50,000+' },
    { value: '75000', label: '전투력 75,000+' },
    { value: '100000', label: '전투력 100,000+' },
    { value: '150000', label: '전투력 150,000+' }
  ];

  function stripBossParenText(str) {
    if (!str) return '';
    // Keep member counts like (1/4), (2/4), (0명) intact while removing boss/monster names in parentheses
    return String(str)
      .replace(/\s*\((?!\d+\s*\/\s*\d+\)|\d+\s*명\)|추천\)|길드와\s*동일\))[^)]*\)/g, '')
      .replace(/\s{2,}/g, ' ')
      .trim();
  }

  function getOpenPartyFloorList() {
    return (Array.isArray(FLOORS) ? FLOORS : [])
      .filter((f) => f && !f.lockedFuture && Number(f.floor) >= 1)
      .sort((a, b) => Number(a.floor) - Number(b.floor))
      .map((f) => ({
        floor: Number(f.floor),
        label: `${f.floor}층 · ${stripBossParenText(f.theme || `${f.floor}층`)}`
      }));
  }

  function isPartyBoardModalElement(el) {
    if (!el || el.nodeType !== 1) return false;
    const id = (el.id || '').toLowerCase();
    if (['modal-tower', 'modal-inventory', 'modal-forge', 'modal-shop', 'modal-skills', 'modal-quest', 'modal-party', 'modal-patch', 'modal-duel', 'modal-result', 'modal-exit-confirm', 'modal-ai-confirm'].includes(id)) {
      return false;
    }
    if (id.includes('partyboard') || id.includes('party-board') || id.includes('party_board')) return true;
    if (el.querySelector?.('[id*="partyboard"], [class*="pt-board"], [class*="pt-form"], [class*="pt-tab"], .pt-btn')) return true;
    const txt = (el.textContent || '');
    return (txt.includes('파티 모집 목록') && (txt.includes('파티 모집 올리기') || txt.includes('아인크라드 파티 모집')))
      || (txt.includes('파티 대기실') && (txt.includes('파티 채팅') || txt.includes('파티원 모집 대기중')));
  }

  function syncPartyFormTitleNoBoss(card, floorSelect, contentSelect) {
    if (!card) return;
    const fl = Number(floorSelect?.value || 1) || 1;
    const cVal = String(contentSelect?.value || '').toLowerCase();
    const isBoss = cVal.includes('boss') || (contentSelect?.selectedOptions?.[0]?.textContent || '').includes('보스');
    const cleanTitle = isBoss
      ? `${fl}층 보스 같이 잡으실 분!`
      : `${fl}-1 던전 같이 가실 분!`;

    const titleInput = Array.from(card.querySelectorAll('input[type="text"], input:not([type])')).find((inp) => {
      const ph = inp.placeholder || '';
      return /파티|보스|던전|잡으실|가실/.test(ph) || !/채팅/.test(ph);
    });
    if (titleInput && !/채팅/.test(titleInput.placeholder || '')) {
      const wantPh = (titleInput.placeholder && /\([^)]+\)/.test(titleInput.placeholder))
        ? stripBossParenText(titleInput.placeholder)
        : cleanTitle;
      if (titleInput.placeholder !== wantPh) titleInput.placeholder = wantPh;
      if (titleInput.value && /\([^)]+\)/.test(titleInput.value) && /같이\s*(?:잡으실|가실)/.test(titleInput.value)) {
        if (titleInput.value !== cleanTitle) titleInput.value = cleanTitle;
      }
    }
  }

  function upgradePartySelectElements(card) {
    if (!card) return;
    const selects = Array.from(card.querySelectorAll('select'));
    let floorSel = null;
    let contentSel = null;

    selects.forEach((sel) => {
      const opts = Array.from(sel.options || []);
      const optTexts = opts.map((o) => o.textContent || '').join(' ');

      // A) Floor Select ("1층 · 에메랄드 초원 ...") -> update dynamically to 1~10F WITHOUT boss/mob names!
      if (/1층\s*·/.test(optTexts) || (sel.id || '').toLowerCase().includes('floor')) {
        floorSel = sel;
        const openFloors = getOpenPartyFloorList();
        const sig = openFloors.map((x) => `${x.floor}:${x.label}`).join('|');
        if (sel.dataset.saoFlSig !== sig) {
          const prevVal = String(sel.value || '1');
          sel.innerHTML = openFloors.map((x) => `<option value="${x.floor}">${x.label}</option>`).join('');
          const hasPrev = openFloors.some((x) => String(x.floor) === prevVal);
          sel.value = hasPrev ? prevVal : String(openFloors[0]?.floor || 1);
          sel.dataset.saoFlSig = sig;
        }
      }
      // B) Min CP Select ("제한 없음" + "전투력 500+") -> expand up to 150,000+!
      else if (/제한\s*없음/.test(optTexts) && /전투력\s*[\d,]+\+/.test(optTexts)) {
        const sig = PARTY_MIN_CP_OPTIONS.map((o) => o.value).join(',');
        if (sel.dataset.saoCpSig !== sig) {
          const prevVal = String(sel.value || '0');
          sel.innerHTML = PARTY_MIN_CP_OPTIONS.map((o) => `<option value="${o.value}">${o.label}</option>`).join('');
          const hasPrev = PARTY_MIN_CP_OPTIONS.some((o) => o.value === prevVal);
          sel.value = hasPrev ? prevVal : '0';
          sel.dataset.saoCpSig = sig;
        }
      }
      // C) Content Select ("1-1 던전" / "1층 보스")
      else if (/\d+-1\s*던전|\d+층\s*보스/.test(optTexts) || (sel.id || '').toLowerCase().includes('content') || (sel.id || '').toLowerCase().includes('type')) {
        contentSel = sel;
      }
    });

    // Also update any custom picker button display text mirroring the <select> (STRICT diff guard prevents observer loops!)
    const syncContentOptionsForFloor = () => {
      if (!floorSel) return;
      const fl = Number(floorSel.value || 1) || 1;
      if (contentSel) {
        Array.from(contentSel.options || []).forEach((opt) => {
          const ov = String(opt.value || '').toLowerCase();
          const ot = opt.textContent || '';
          let wantTxt = ot;
          if (ov === 'boss' || ot.includes('보스')) {
            wantTxt = `💀 ${fl}층 보스`;
          } else if (ov === 'dungeon' || ot.includes('던전')) {
            wantTxt = `🗺️ ${fl}-1 던전`;
          }
          if (wantTxt !== ot) opt.textContent = wantTxt;
        });
      }
      syncPartyFormTitleNoBoss(card, floorSel, contentSel);
    };

    if (floorSel) {
      syncContentOptionsForFloor();
      if (floorSel.dataset.saoFlChangeBound !== '1') {
        floorSel.dataset.saoFlChangeBound = '1';
        floorSel.addEventListener('change', () => {
          setTimeout(syncContentOptionsForFloor, 0);
        });
      }
    }
    if (contentSel && contentSel.dataset.saoCtChangeBound !== '1') {
      contentSel.dataset.saoCtChangeBound = '1';
      contentSel.addEventListener('change', () => {
        setTimeout(() => syncPartyFormTitleNoBoss(card, floorSel, contentSel), 0);
      });
    }

    // Strip any boss/mob parentheticals from custom dropdown display triggers inside party creation
    card.querySelectorAll('button, span, div').forEach((el) => {
      if (el.children.length > 0) return;
      const t = (el.textContent || '').trim();
      if (/^\d+층\s*·.*\([^)]+\)/.test(t)) {
        const cleaned = stripBossParenText(t);
        if (cleaned && cleaned !== t) el.textContent = cleaned;
      }
    });
  }

  function stabilizePartyBoardModalLayout(elRoot) {
    const ptModal = elRoot?.classList?.contains('modal')
      ? (isPartyBoardModalElement(elRoot) ? elRoot : null)
      : (Array.from(document.querySelectorAll('.modal')).find((m) => isPartyBoardModalElement(m)) || null);
    if (!ptModal) return;
    ensureGuildFixedSizeStyle();
    const card = ptModal.querySelector(':scope > .modal-card, :scope > .modal-content, :scope > div') || getFlowChildren(ptModal)[0];
    if (!card) return;
    ptModal.classList.add('sao-ptb-modal');
    card.classList.add('sao-ptb-card');

    // 1) Clean modal header (NEVER convert header to 2-col grid!)
    const topKids = getFlowChildren(card);
    const hdr = card.querySelector(':scope > .modal-header, :scope > header') || topKids.find((ch) => Boolean(ch.querySelector?.('.close-modal')));
    if (hdr) {
      hdr.classList.remove('sao-ptb-form-row2', 'sao-ptb-grid2');
      hdr.classList.add('sao-ptb-hdr');
      const titleEl = hdr.querySelector('h2, h3, .modal-title, strong');
      if (titleEl) {
        titleEl.classList.add('sao-ptb-hdr-title');
        const tw = document.createTreeWalker(titleEl, NodeFilter.SHOW_TEXT);
        let tn;
        while ((tn = tw.nextNode())) {
          const v = tn.nodeValue || '';
          if (v.includes('아인크라드 파티 모집 게시판')) {
            tn.nodeValue = v.replace('아인크라드 파티 모집 게시판', '파티 모집');
          } else if (v.includes('아인크라드 파티 모집')) {
            tn.nodeValue = v.replace('아인크라드 파티 모집', '파티 모집');
          }
        }
      }
      // Make "내 전투력 N" pill compact so it never collides with title or X button
      hdr.querySelectorAll('span, div').forEach((sp) => {
        if (sp === titleEl || sp.contains(titleEl)) return;
        const st = (sp.textContent || '').trim();
        if (/^내\s*전투력\s*[\d,]+$/.test(st) && sp.children.length <= 2) {
          sp.classList.add('sao-ptb-cp-pill');
        }
      });
    }

    // 2) Ensure main content area below header scrolls cleanly within viewport
    const bodyKids = topKids.filter((ch) => ch !== hdr);
    if (bodyKids.length === 1) {
      bodyKids[0].classList.add('sao-ptb-scroll-body');
    } else if (bodyKids.length > 1) {
      // If card has direct multiple sections, make the card itself scroll smoothly below header or directly
      card.style.overflowY = 'auto';
    }

    // 3) Upgrade floor (1~10F, no boss names) & Min CP (up to 150,000+) selects!
    upgradePartySelectElements(card);

    // 4) Fix 2-column form field rows ONLY (never headers or single-line join bars!)
    card.querySelectorAll('div, form, section').forEach((box) => {
      if (box === hdr || (hdr && hdr.contains(box)) || box.querySelector(':scope > .close-modal')) return;
      const kids = Array.from(box.children || []);
      const bTxt = (box.textContent || '').trim();

      // Fix Waiting Room "파티 가입 방식" row (prevent vertical 1-char-per-line wrapping!)
      if (bTxt.includes('파티 가입 방식') && bTxt.includes('자동가입') && bTxt.includes('승인가입') && !box.querySelector('select')) {
        const innerBtns = Array.from(box.querySelectorAll('button')).filter((b) => /자동가입|승인가입/.test(b.textContent || ''));
        if (innerBtns.length === 2 && kids.length <= 3) {
          box.classList.remove('sao-ptb-form-row2', 'sao-ptb-grid2');
          box.classList.add('sao-ptb-joinbar');
          const lbl = kids.find((k) => (k.textContent || '').includes('파티 가입 방식') && !k.querySelector('button'));
          if (lbl) lbl.classList.add('sao-ptb-joinbar-lbl');
          const btnParent = innerBtns[0].parentElement;
          if (btnParent && btnParent !== box) {
            btnParent.classList.add('sao-ptb-joinbar-btns');
          } else if (btnParent === box && !box.querySelector('.sao-ptb-joinbar-btns')) {
            const wrap = document.createElement('div');
            wrap.className = 'sao-ptb-joinbar-btns';
            box.appendChild(wrap);
            innerBtns.forEach((b) => wrap.appendChild(b));
          }
          return;
        }
      }

      // Apply 2-column grid ONLY to genuine 2-field form rows containing <select>s or the 2 big join-mode cards in Create tab
      const directSelectHolders = kids.filter((k) => Boolean(k.querySelector('select')));
      if (kids.length === 2 && directSelectHolders.length === 2) {
        box.classList.add('sao-ptb-form-row2');
        if (bTxt.includes('공략 층 선택') && bTxt.includes('콘텐츠 선택')) {
          box.classList.add('sao-ptb-floor-row');
        }
      } else if (kids.length === 2 && kids.every((k) => k.tagName === 'BUTTON') && bTxt.includes('자동가입') && bTxt.includes('승인가입')) {
        box.classList.add('sao-ptb-form-row2');
      }

      if (box.querySelector('select') && box.querySelector('input')) {
        box.classList.add('sao-ptb-form-box');
      }
    });

    // 5) Waiting Room & Party Board text polish:
    //    - Strip parenthetical boss/mob names from goal lines ("목표: 2-1 던전 · 붉은 협곡")
    //    - Rename bottom launch button from "파티 출격!" / "출격!" -> "던전 입장"
    const textWalker = document.createTreeWalker(card, NodeFilter.SHOW_TEXT);
    let tNode;
    while ((tNode = textWalker.nextNode())) {
      const orig = tNode.nodeValue || '';
      if (!orig.trim()) continue;
      let next = orig;
      const inBtn = Boolean(tNode.parentElement?.closest?.('button'));
      if (inBtn && /파티\s*출격!?|출격!/.test(next)) {
        next = stripBossParenText(next)
          .replace(/던전\s*·[^(\n]*?파티\s*출격!?/g, '던전 입장')
          .replace(/보스\s*·[^(\n]*?파티\s*출격!?/g, '보스 던전 입장')
          .replace(/파티\s*출격!?/g, '던전 입장')
          .replace(/출격!/g, '던전 입장');
      } else if (/목표\s*:|파티\s*모집을\s*시작했습니다/.test(next) && /\([^)]+\)/.test(next)) {
        next = stripBossParenText(next);
      }
      if (next !== orig) tNode.nodeValue = next;
    }
  }

  window.addEventListener('sao-partyboard-open', () => {
    requestAnimationFrame(() => stabilizePartyBoardModalLayout(null));
    setTimeout(() => stabilizePartyBoardModalLayout(null), 90);
  });

  // === v21.75 FORGE DISMANTLE TAB (Moved from Inventory -> Forge, Supports BOTH Bag & Storage!) ===
  const _forgeDismantleState = {
    active: false,
    locFilter: 'all', // 'all' | 'bag' | 'storage'
    selectedUids: new Set()
  };

  function calcGearDismantleYield(it) {
    if (!it) return { col: 0, stone: 0 };
    const rId = it.rarityId || 'common';
    const stoneBaseMap = { shabby: 1, common: 1, uncommon: 2, rare: 3, epic: 5, legendary: 8, unique: 14 };
    const colMultMap = { shabby: 0.7, common: 1.0, uncommon: 1.5, rare: 2.3, epic: 3.6, legendary: 5.5, unique: 9.0 };
    const lv = Math.max(1, Number(it.itemLevel || 1));
    const plus = Math.max(0, Number(it.plus || 0));
    const stone = (stoneBaseMap[rId] || 1) + Math.floor(lv / 12) + Math.floor(plus * 0.65);
    const col = Math.round((24 + lv * 12) * (colMultMap[rId] || 1.0)) + plus * 65;
    return { col, stone };
  }

  function getForgeDismantlePool() {
    if (!save) return [];
    const bagItems = (Array.isArray(save.bag) ? save.bag : []).filter(Boolean).map((item) => ({ item, loc: 'bag' }));
    const stoItems = (Array.isArray(save.storage) ? save.storage : []).filter(Boolean).map((item) => ({ item, loc: 'storage' }));
    if (_forgeDismantleState.locFilter === 'bag') return bagItems;
    if (_forgeDismantleState.locFilter === 'storage') return stoItems;
    return [...bagItems, ...stoItems];
  }

  function closeForgeDismantlePane(forgeModal) {
    _forgeDismantleState.active = false;
    _forgeDismantleState.selectedUids.clear();
    if (!forgeModal) return;
    forgeModal.querySelector('#sao-forge-dismantle-pane')?.remove();
    forgeModal.querySelectorAll('[data-sao-fd-hidden="1"]').forEach((el) => {
      el.style.display = el.dataset.saoFdOrigDisp || '';
      delete el.dataset.saoFdHidden;
      delete el.dataset.saoFdOrigDisp;
    });
    const disBtn = forgeModal.querySelector('#btn-sao-forge-dismantle-tab');
    if (disBtn) disBtn.classList.remove('active');
  }

  function renderForgeDismantlePane(forgeModal) {
    if (!forgeModal || !save) return;
    ensureGuildFixedSizeStyle();
    const tabBar = forgeModal.querySelector('#btn-sao-forge-dismantle-tab')?.parentElement;
    if (!tabBar) return;

    // Highlight Dismantle tab & un-highlight Enhance/Craft tabs
    Array.from(tabBar.querySelectorAll('button')).forEach((b) => {
      b.classList.toggle('active', b.id === 'btn-sao-forge-dismantle-tab');
    });

    // Hide original Forge body siblings below tabBar (preserve header & tabBar!)
    const parentBox = tabBar.parentElement;
    if (parentBox) {
      let afterTabBar = false;
      Array.from(parentBox.children).forEach((ch) => {
        if (ch === tabBar) { afterTabBar = true; return; }
        if (!afterTabBar) return;
        if (ch.id === 'sao-forge-dismantle-pane') return;
        if (ch.dataset.saoFdHidden !== '1') {
          ch.dataset.saoFdOrigDisp = ch.style.display || '';
          ch.dataset.saoFdHidden = '1';
        }
        ch.style.display = 'none';
      });
    }

    let pane = forgeModal.querySelector('#sao-forge-dismantle-pane');
    if (!pane) {
      pane = document.createElement('div');
      pane.id = 'sao-forge-dismantle-pane';
      tabBar.insertAdjacentElement('afterend', pane);
    }

    const bagCount = Array.isArray(save.bag) ? save.bag.length : 0;
    const stoCount = Array.isArray(save.storage) ? save.storage.length : 0;
    const allPool = [
      ...(Array.isArray(save.bag) ? save.bag : []).filter(Boolean).map((item) => ({ item, loc: 'bag' })),
      ...(Array.isArray(save.storage) ? save.storage : []).filter(Boolean).map((item) => ({ item, loc: 'storage' }))
    ];
    const validUnlockedSet = new Set(allPool.filter((e) => !e.item.locked).map((e) => e.item.uid));
    Array.from(_forgeDismantleState.selectedUids).forEach((uid) => {
      if (!validUnlockedSet.has(uid)) _forgeDismantleState.selectedUids.delete(uid);
    });

    const visiblePool = getForgeDismantlePool();

    let selBagCnt = 0, selStoCnt = 0, sumCol = 0, sumStone = 0;
    allPool.forEach(({ item, loc }) => {
      if (!_forgeDismantleState.selectedUids.has(item.uid)) return;
      if (loc === 'bag') selBagCnt++;
      else selStoCnt++;
      const y = calcGearDismantleYield(item);
      sumCol += y.col;
      sumStone += y.stone;
    });
    const selTotal = selBagCnt + selStoCnt;

    const tilesHtml = visiblePool.length === 0
      ? `<div style="grid-column:1/-1;text-align:center;color:#94a3b8;font-size:12.5px;padding:28px 8px;">분해할 수 있는 장비가 없습니다.</div>`
      : visiblePool.map(({ item, loc }) => {
          const rar = RARITIES[item.rarityId] || RARITIES.common;
          const isLocked = Boolean(item.locked);
          const isSel = !isLocked && _forgeDismantleState.selectedUids.has(item.uid);
          const imgPath = getItemIconPath(item);
          const iconHtml = imgPath
            ? `<img src="${imgPath}" alt="" />`
            : `<span style="font-size:24px;">⚔️</span>`;
          return `
            <div class="sao-fd-tile${isSel ? ' selected' : ''}${isLocked ? ' locked' : ''}" data-fd-uid="${item.uid}" style="border-color:${isSel ? '#facc15' : (rar.color || '#64748b')};">
              <span class="sao-fd-loc ${loc}">${loc === 'bag' ? '가방' : '창고'}</span>
              ${(item.plus || 0) > 0 ? `<span class="sao-fd-plus">+${item.plus}</span>` : ''}
              ${iconHtml}
              <span class="sao-fd-lv">Lv.${item.itemLevel || 1}</span>
              ${isLocked ? `<span class="sao-fd-chk" style="background:#475569;color:#f8fafc;">🔒</span>` : (isSel ? `<span class="sao-fd-chk">✓</span>` : '')}
              <div class="sao-fd-tile-name" style="color:${rar.color || '#e2e8f0'}">${item.name || '장비'}</div>
            </div>
          `;
        }).join('');

    pane.innerHTML = `
      <div class="sao-fd-subtabs">
        <button type="button" class="sao-fd-subtab${_forgeDismantleState.locFilter === 'all' ? ' active' : ''}" data-fd-loc="all">전체 (${bagCount + stoCount})</button>
        <button type="button" class="sao-fd-subtab${_forgeDismantleState.locFilter === 'bag' ? ' active' : ''}" data-fd-loc="bag">🎒 가방 (${bagCount})</button>
        <button type="button" class="sao-fd-subtab${_forgeDismantleState.locFilter === 'storage' ? ' active' : ''}" data-fd-loc="storage">📦 창고 (${stoCount})</button>
      </div>
      <div class="sao-fd-quickrow">
        <button type="button" class="sao-fd-qbtn" data-fd-qsel="common">일반 이하</button>
        <button type="button" class="sao-fd-qbtn" data-fd-qsel="uncommon">고급 이하</button>
        <button type="button" class="sao-fd-qbtn" data-fd-qsel="rare">희귀 이하</button>
        <button type="button" class="sao-fd-qbtn" data-fd-qsel="epic">영웅 이하</button>
        <button type="button" class="sao-fd-qbtn" data-fd-sort="1">✨ 등급정리</button>
        <button type="button" class="sao-fd-qbtn clear" data-fd-clear="1">해제</button>
      </div>
      <div class="sao-fd-grid">${tilesHtml}</div>
      <div class="sao-fd-footer">
        <div class="sao-fd-summary">
          <span>선택: <strong style="color:#fde047">${selTotal}개</strong> <small style="color:#94a3b8">(가방 ${selBagCnt} · 창고 ${selStoCnt})</small></span>
          <span style="color:#fde68a">🪙 +${sumCol.toLocaleString()} · 💎 +${sumStone}</span>
        </div>
        <button type="button" class="sao-fd-exec" id="btn-sao-fd-run" ${selTotal <= 0 ? 'disabled' : ''}>
          🔥 선택 장비 분해 (${selTotal}개)
        </button>
      </div>
    `;

    // Bind sub-tabs
    pane.querySelectorAll('[data-fd-loc]').forEach((btn) => {
      btn.addEventListener('click', (ev) => {
        ev.stopPropagation();
        _forgeDismantleState.locFilter = btn.dataset.fdLoc || 'all';
        renderForgeDismantlePane(forgeModal);
      });
    });

    // Bind quick rarity selectors (operates on currently visible location filter — respects locked items!)
    const maxOrderMap = { common: 1, uncommon: 2, rare: 3, epic: 4 };
    pane.querySelectorAll('[data-fd-qsel]').forEach((btn) => {
      btn.addEventListener('click', (ev) => {
        ev.stopPropagation();
        const maxIdx = maxOrderMap[btn.dataset.fdQsel] ?? 1;
        const targetPool = getForgeDismantlePool();
        let added = 0;
        targetPool.forEach(({ item }) => {
          if (item.locked) return;
          const rIdx = RARITY_ORDER.indexOf(item.rarityId);
          if (rIdx >= 0 && rIdx <= maxIdx) {
            _forgeDismantleState.selectedUids.add(item.uid);
            added++;
          }
        });
        if (added === 0) showToast('ℹ️ 현재 목록에 선택한 등급 이하의 분해 가능한 장비가 없습니다.');
        renderForgeDismantlePane(forgeModal);
      });
    });

    // Bind sort & clear
    pane.querySelector('[data-fd-sort="1"]')?.addEventListener('click', (ev) => {
      ev.stopPropagation();
      sortGearListByRarity(save.bag);
      sortGearListByRarity(save.storage);
      persistSave();
      renderForgeDismantlePane(forgeModal);
      showToast('✨ 가방과 창고를 등급순으로 정리했습니다!');
    });
    pane.querySelector('[data-fd-clear="1"]')?.addEventListener('click', (ev) => {
      ev.stopPropagation();
      _forgeDismantleState.selectedUids.clear();
      renderForgeDismantlePane(forgeModal);
    });

    // Bind tile selection toggle
    pane.querySelectorAll('.sao-fd-tile').forEach((tile) => {
      tile.addEventListener('click', (ev) => {
        ev.stopPropagation();
        const uid = tile.dataset.fdUid;
        if (!uid) return;
        const entry = visiblePool.find((x) => x.item.uid === uid);
        if (!entry) return;
        if (entry.item.locked) {
          showToast('🔒 잠금된 장비는 분해할 수 없습니다.');
          return;
        }
        if (_forgeDismantleState.selectedUids.has(uid)) _forgeDismantleState.selectedUids.delete(uid);
        else _forgeDismantleState.selectedUids.add(uid);
        const scGrid = pane.querySelector('.sao-fd-grid');
        const prevScroll = scGrid ? scGrid.scrollTop : 0;
        renderForgeDismantlePane(forgeModal);
        const nextGrid = forgeModal.querySelector('#sao-forge-dismantle-pane .sao-fd-grid');
        if (nextGrid) nextGrid.scrollTop = prevScroll;
      });
    });

    // Bind Execute Dismantle with confirmation modal
    pane.querySelector('#btn-sao-fd-run')?.addEventListener('click', (ev) => {
      ev.stopPropagation();
      if (selTotal <= 0) return;
      document.getElementById('sao-forge-dis-confirm')?.remove();
      const overlay = document.createElement('div');
      overlay.id = 'sao-forge-dis-confirm';
      overlay.className = 'inv-confirm-overlay';
      overlay.innerHTML = `
        <div class="inv-confirm-card">
          <div class="inv-confirm-title">⚠️ 대장간 장비 분해 확인</div>
          <div class="inv-confirm-body">
            <p>선택한 장비 <strong>${selTotal}개</strong> (가방 ${selBagCnt} · 창고 ${selStoCnt})를 정말 분해하시겠습니까?</p>
            <p class="inv-confirm-sub">예상 획득: 🪙 ${sumCol.toLocaleString()} Col · 💎 강화석 +${sumStone}개 (분해 시 복구 불가)</p>
          </div>
          <div class="inv-confirm-actions">
            <button type="button" class="inv-confirm-btn cancel" id="sao-fd-cf-cancel">취소</button>
            <button type="button" class="inv-confirm-btn ok" id="sao-fd-cf-ok">분해하기</button>
          </div>
        </div>
      `;
      forgeModal.appendChild(overlay);
      overlay.addEventListener('click', (e2) => { if (e2.target === overlay) overlay.remove(); });
      overlay.querySelector('#sao-fd-cf-cancel')?.addEventListener('click', () => overlay.remove());
      overlay.querySelector('#sao-fd-cf-ok')?.addEventListener('click', () => {
        overlay.remove();
        const delSet = new Set(_forgeDismantleState.selectedUids);
        let gainCol = 0, gainStone = 0, removedCount = 0;

        const filterArr = (arr) => {
          if (!Array.isArray(arr)) return [];
          return arr.filter((it) => {
            if (it && !it.locked && delSet.has(it.uid)) {
              const y = calcGearDismantleYield(it);
              gainCol += y.col;
              gainStone += y.stone;
              removedCount++;
              return false;
            }
            return true;
          });
        };

        save.bag = filterArr(save.bag);
        save.storage = filterArr(save.storage);
        save.col = (save.col || 0) + gainCol;
        save.stone = (save.stone || 0) + gainStone;
        _forgeDismantleState.selectedUids.clear();

        persistSave();
        updateHud();
        renderForgeDismantlePane(forgeModal);
        showToast(`🔥 장비 ${removedCount}개 분해 완료! (🪙 +${gainCol.toLocaleString()} Col · 💎 강화석 +${gainStone})`);
      });
    });
  }

  function ensureForgeDismantleTab(forgeModal) {
    if (!forgeModal || !save) return;
    ensureGuildFixedSizeStyle();
    const btns = Array.from(forgeModal.querySelectorAll('button'));
    const enhBtn = btns.find((b) => /^장비\s*강화$/.test((b.textContent || '').replace(/[^\uAC00-\uD7A3\s]/g, '').trim()));
    const craftBtn = btns.find((b) => /^장비\s*제작$/.test((b.textContent || '').replace(/[^\uAC00-\uD7A3\s]/g, '').trim()));
    const tabBar = enhBtn?.parentElement && enhBtn.parentElement === craftBtn?.parentElement ? enhBtn.parentElement : null;
    if (!tabBar) return;

    let disBtn = tabBar.querySelector('#btn-sao-forge-dismantle-tab');
    if (!disBtn) {
      disBtn = document.createElement('button');
      disBtn.type = 'button';
      disBtn.id = 'btn-sao-forge-dismantle-tab';
      disBtn.className = (craftBtn.className || enhBtn.className || '').replace(/\bactive\b/g, '').trim();
      disBtn.textContent = '🔥 장비 분해';
      tabBar.appendChild(disBtn);

      disBtn.addEventListener('click', (ev) => {
        ev.preventDefault();
        ev.stopPropagation();
        _forgeDismantleState.active = true;
        renderForgeDismantlePane(forgeModal);
      });
    }

    // Bind Enhance/Craft tabs to cleanly exit Dismantle pane
    [enhBtn, craftBtn].forEach((tb) => {
      if (tb && tb.dataset.saoFdExitBound !== '1') {
        tb.dataset.saoFdExitBound = '1';
        tb.addEventListener('click', () => {
          closeForgeDismantlePane(forgeModal);
        }, true);
      }
    });

    // If dismantle tab is currently active and DOM refreshed, keep it rendered
    if (_forgeDismantleState.active && !forgeModal.querySelector('#sao-forge-dismantle-pane')) {
      renderForgeDismantlePane(forgeModal);
    }
  }

  window.addEventListener('sao-forge-reset-dismantle', () => {
    closeForgeDismantlePane(document.getElementById('modal-forge'));
  });

  let _obsBurstCount = 0;
  let _obsBurstWinStart = 0;
  let _obsDeferredRaf = false;
  const _obsDeferredRoots = new Set();
  const runObserverOnRoots = (rootsSet) => {
    _sanitizingPureBladeUi = true;
    try {
      rootsSet.forEach((elRoot) => {
        if (!elRoot || !elRoot.isConnected) return;
        try { sanitizePureBladeUiRoot(elRoot); } catch (err) { console.error('[SAO UI Sanitize]', err); }
        try { if (isGuildModalElement(elRoot)) stabilizeGuildModalLayout(elRoot); } catch (err) { console.error('[SAO Guild Size]', err); }
        try { if (isPartyBoardModalElement(elRoot)) stabilizePartyBoardModalLayout(elRoot); } catch (err) { console.error('[SAO PartyBoard Size]', err); }
        try { if (elRoot?.id === 'modal-forge') ensureForgeDismantleTab(elRoot); } catch (err) { console.error('[SAO Forge Dismantle]', err); }
        const mid = elRoot?.id;
        if ((mid === 'modal-forge' || mid === 'modal-inventory') && _modalScrollSnap[mid] && performance.now() < _modalScrollSnap[mid].lockUntil) {
          restoreModalScrollEntries(mid, _modalScrollSnap[mid]);
        }
      });
    } finally {
      // CRITICAL: Flush all self-caused mutations BEFORE unlocking so microtask loops can NEVER happen!
      try { _pureBladeObserver.takeRecords(); } catch {}
      _sanitizingPureBladeUi = false;
    }
  };

  const _pureBladeObserver = new MutationObserver((mutations) => {
    if (_sanitizingPureBladeUi) {
      try { _pureBladeObserver.takeRecords(); } catch {}
      return;
    }
    const touched = new Set();
    for (const m of mutations) {
      const el = m.target?.nodeType === 1 ? m.target : m.target?.parentElement;
      if (!el) continue;
      const modal = el.closest?.('.modal');
      if (modal) {
        touched.add(modal);
      } else {
        const hudRoot = el.closest?.('#top-bar, .top-bar, #quest-hud-widget, #town-dock, #active-buffs-row');
        if (hudRoot) touched.add(hudRoot);
      }
    }
    if (touched.size === 0) return;

    // Circuit-breaker: if bursts exceed 16 passes within 400ms, coalesce into next animation frame!
    const nowTs = performance.now();
    if (nowTs - _obsBurstWinStart > 400) {
      _obsBurstWinStart = nowTs;
      _obsBurstCount = 0;
    }
    _obsBurstCount++;
    if (_obsBurstCount > 16) {
      touched.forEach((r) => _obsDeferredRoots.add(r));
      if (!_obsDeferredRaf) {
        _obsDeferredRaf = true;
        requestAnimationFrame(() => {
          _obsDeferredRaf = false;
          const batch = new Set(_obsDeferredRoots);
          _obsDeferredRoots.clear();
          _obsBurstCount = 0;
          _obsBurstWinStart = performance.now();
          if (batch.size > 0) runObserverOnRoots(batch);
        });
      }
      return;
    }
    runObserverOnRoots(touched);
  });
  const _attachPureBladeObserver = () => {
    if (document.body) {
      document.body.classList.add('sao-theme-v2149');
      _sanitizingPureBladeUi = true;
      try {
        ensureGuildFixedSizeStyle();
        document.querySelectorAll('#top-bar, .top-bar, #quest-hud-widget, #town-dock, .modal').forEach((elRoot) => {
          try { sanitizePureBladeUiRoot(elRoot); } catch (err) { console.error('[SAO UI Init]', err); }
          try { if (isGuildModalElement(elRoot)) stabilizeGuildModalLayout(elRoot); } catch (err) { console.error('[SAO Guild Init]', err); }
          try { if (isPartyBoardModalElement(elRoot)) stabilizePartyBoardModalLayout(elRoot); } catch (err) { console.error('[SAO PartyBoard Init]', err); }
          try { if (elRoot?.id === 'modal-forge') ensureForgeDismantleTab(elRoot); } catch (err) { console.error('[SAO Forge Dismantle Init]', err); }
        });
      } finally {
        try { _pureBladeObserver.takeRecords(); } catch {}
        _sanitizingPureBladeUi = false;
      }
      _pureBladeObserver.observe(document.body, { childList: true, subtree: true });
    }
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', _attachPureBladeObserver);
  else _attachPureBladeObserver();
}


// =============================================================================
// v21.76 SAO "LINK START" LOADING SCREEN + PRIORITY ASSET & SKILL ICON PRELOADER
// =============================================================================
const FLOOR_REQUIRED_GLB_KEYS = {
  1: ['pig_base', 'forest_pig'],
  2: ['goblin_dual', 'goblin_assassin'],
  3: ['magma_goblin', 'goblin_mage'],
  4: ['orc_warrior', 'orc_archer', 'orc_berserker'],
  5: ['ghoul', 'ashen_troll'],
  6: ['tree_golem', 'boss_tree_golem'],
  7: ['magma_golem', 'bone_golem_boss'],
  8: ['bog_golem', 'flower_tree_golem_boss'],
  9: ['sea_occultist', 'undead_pirate_boss'],
  10: ['skeleton_warrior', 'skeleton_king_boss']
};

const SAO_LOADING_TIPS = [
  '💡 보스의 붉은 장판은 가드 불가! 대시(무적)나 이동으로 회피하세요.',
  '💡 파란색/보라색 일반 공격은 타이밍에 맞춰 가드하면 저스트 패링이 발동합니다!',
  '💡 대장간의 [🔥 장비 분해] 탭에서 가방과 창고의 불필요한 장비를 한 번에 분해할 수 있습니다.',
  '💡 각 층 *-1 던전을 먼저 클리어하면 해당 층 보스 레이드가 해금됩니다.',
  '💡 10층 보스 [불멸의 스켈레톤 군주]의 영혼석을 파괴하면 피해 감소 결계가 해제되고 경직됩니다!'
];

function ensureSaoLoadingScreenDom() {
  if (typeof document === 'undefined') return null;
  if (!document.getElementById('sao-loading-screen-css')) {
    const st = document.createElement('style');
    st.id = 'sao-loading-screen-css';
    st.textContent = `
      #sao-loading-overlay {
        position: fixed;
        inset: 0;
        z-index: 99999;
        background: radial-gradient(circle at 50% 38%, #0f213d 0%, #071020 58%, #030712 100%);
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        padding: 24px 20px;
        box-sizing: border-box;
        color: #f8fafc;
        opacity: 1;
        transition: opacity 0.36s ease;
        user-select: none;
        touch-action: none;
      }
      #sao-loading-overlay.fade-out {
        opacity: 0;
        pointer-events: none;
      }
      #sao-loading-overlay.hidden {
        display: none !important;
      }
      .sao-ld-rings {
        position: relative;
        width: 112px;
        height: 112px;
        margin-bottom: 22px;
        display: flex;
        align-items: center;
        justify-content: center;
      }
      .sao-ld-ring-outer {
        position: absolute;
        inset: 0;
        border-radius: 50%;
        border: 3px solid rgba(56, 189, 248, 0.16);
        border-top-color: #38bdf8;
        border-right-color: #7dd3fc;
        box-shadow: 0 0 22px rgba(56, 189, 248, 0.35);
        animation: saoLdSpin 1.35s linear infinite;
      }
      .sao-ld-ring-inner {
        position: absolute;
        inset: 14px;
        border-radius: 50%;
        border: 2.5px solid rgba(251, 191, 36, 0.16);
        border-bottom-color: #fbbf24;
        border-left-color: #fde047;
        animation: saoLdSpinRev 1.85s linear infinite;
      }
      .sao-ld-core {
        width: 52px;
        height: 52px;
        border-radius: 50%;
        background: radial-gradient(circle, rgba(56, 189, 248, 0.30), rgba(15, 23, 42, 0.90));
        border: 1.5px solid rgba(125, 211, 252, 0.65);
        display: flex;
        align-items: center;
        justify-content: center;
        box-shadow: 0 0 18px rgba(56, 189, 248, 0.42);
      }
      .sao-ld-title {
        font-size: 24px;
        font-weight: 900;
        letter-spacing: 0.22em;
        color: #f8fafc;
        text-shadow: 0 0 18px rgba(56, 189, 248, 0.65);
        margin: 0 0 6px 0;
        text-align: center;
      }
      .sao-ld-sub {
        font-size: 11.5px;
        font-weight: 800;
        letter-spacing: 0.24em;
        color: #38bdf8;
        margin-bottom: 24px;
        text-align: center;
      }
      .sao-ld-bar-wrap {
        width: min(82vw, 320px);
        background: rgba(15, 23, 42, 0.85);
        border: 1px solid rgba(56, 189, 248, 0.42);
        border-radius: 999px;
        padding: 3px;
        box-shadow: inset 0 2px 6px rgba(0, 0, 0, 0.55), 0 0 16px rgba(14, 165, 233, 0.22);
        margin-bottom: 10px;
      }
      .sao-ld-bar-fill {
        height: 10px;
        width: 8%;
        border-radius: 999px;
        background: linear-gradient(90deg, #0284c7, #38bdf8, #fde047);
        box-shadow: 0 0 12px rgba(56, 189, 248, 0.72);
        transition: width 0.22s ease;
      }
      .sao-ld-status-row {
        width: min(82vw, 320px);
        display: flex;
        align-items: center;
        justify-content: space-between;
        font-size: 12px;
        font-weight: 700;
        color: #cbd5e1;
        margin-bottom: 26px;
      }
      .sao-ld-pct {
        color: #fde047;
        font-weight: 900;
        font-variant-numeric: tabular-nums;
      }
      .sao-ld-tip {
        max-width: min(88vw, 360px);
        padding: 10px 14px;
        border-radius: 12px;
        background: rgba(15, 23, 42, 0.72);
        border: 1px solid rgba(148, 163, 184, 0.22);
        font-size: 11.5px;
        line-height: 1.48;
        color: #94a3b8;
        text-align: center;
      }
      @keyframes saoLdSpin { to { transform: rotate(360deg); } }
      @keyframes saoLdSpinRev { to { transform: rotate(-360deg); } }
    `;
    (document.head || document.documentElement).appendChild(st);
  }

  let el = document.getElementById('sao-loading-overlay');
  if (!el && document.body) {
    el = document.createElement('div');
    el.id = 'sao-loading-overlay';
    const tip = SAO_LOADING_TIPS[Math.floor(Math.random() * SAO_LOADING_TIPS.length)];
    el.innerHTML = `
      <div class="sao-ld-rings" aria-hidden="true">
        <div class="sao-ld-ring-outer"></div>
        <div class="sao-ld-ring-inner"></div>
        <div class="sao-ld-core">
          <svg viewBox="0 0 32 32" width="28" height="28" fill="none">
            <path d="M16 4L25 11.5V20.5L16 28L7 20.5V11.5L16 4Z" stroke="#7dd3fc" stroke-width="1.8" fill="rgba(56,189,248,0.18)"/>
            <path d="M10.5 21.5L21.5 10.5M21.5 21.5L10.5 10.5" stroke="#fde047" stroke-width="2.2" stroke-linecap="round"/>
          </svg>
        </div>
      </div>
      <div class="sao-ld-title">AINCRAD RAID</div>
      <div class="sao-ld-sub" id="sao-ld-sub">LINK START // SYSTEM LOADING</div>
      <div class="sao-ld-bar-wrap"><div class="sao-ld-bar-fill" id="sao-ld-fill"></div></div>
      <div class="sao-ld-status-row">
        <span id="sao-ld-msg">게임 리소스 준비 중...</span>
        <span class="sao-ld-pct" id="sao-ld-pct">0%</span>
      </div>
      <div class="sao-ld-tip" id="sao-ld-tip">${tip}</div>
    `;
    document.body.appendChild(el);
  }
  return el;
}

let _saoLoaderHideTimer = null;
function showSaoLoadingScreen(subTitle = 'LINK START // SYSTEM LOADING', statusMsg = '리소스 불러오는 중...', pct = 8) {
  const el = ensureSaoLoadingScreenDom();
  if (!el) return;
  if (_saoLoaderHideTimer) { clearTimeout(_saoLoaderHideTimer); _saoLoaderHideTimer = null; }
  el.classList.remove('hidden', 'fade-out');
  const subEl = el.querySelector('#sao-ld-sub');
  const tipEl = el.querySelector('#sao-ld-tip');
  if (subEl) subEl.textContent = subTitle;
  if (tipEl) tipEl.textContent = SAO_LOADING_TIPS[Math.floor(Math.random() * SAO_LOADING_TIPS.length)];
  updateSaoLoadingScreen(pct, statusMsg);
}

function updateSaoLoadingScreen(pct, statusMsg = null) {
  const el = document.getElementById('sao-loading-overlay');
  if (!el) return;
  const clamped = Math.max(4, Math.min(100, Math.round(pct || 0)));
  const fillEl = el.querySelector('#sao-ld-fill');
  const pctEl = el.querySelector('#sao-ld-pct');
  const msgEl = el.querySelector('#sao-ld-msg');
  if (fillEl) fillEl.style.width = `${clamped}%`;
  if (pctEl) pctEl.textContent = `${clamped}%`;
  if (statusMsg && msgEl) msgEl.textContent = statusMsg;
}

function hideSaoLoadingScreen() {
  const el = document.getElementById('sao-loading-overlay');
  if (!el || el.classList.contains('hidden')) return;
  updateSaoLoadingScreen(100, '준비 완료!');
  el.classList.add('fade-out');
  _saoLoaderHideTimer = setTimeout(() => {
    el.classList.add('hidden');
    _saoLoaderHideTimer = null;
  }, 360);
}

function collectEssentialSkillAndWeaponIconUrls() {
  const urls = new Set([
    './assets/skills/dodge.png',
    './assets/skills/guard.png'
  ]);
  if (SKILLS && typeof SKILLS === 'object') {
    Object.keys(SKILLS).forEach((sid) => {
      if (sid) urls.add(`./assets/skills/${sid}.png`);
    });
  }
  const activeWepIds = Array.isArray(ACTIVE_WEAPON_ORDER) ? ACTIVE_WEAPON_ORDER : [];
  activeWepIds.forEach((wid) => {
    urls.add(`./assets/weapons/icons/${wid}_t0.png`);
  });
  const chars = Array.isArray(account?.characters) ? account.characters : [];
  chars.forEach((c) => {
    const wep = c?.equipped?.weapon;
    if (wep) {
      const p = getWeaponIconPath(wep);
      if (p) urls.add(p);
    }
  });
  return Array.from(urls);
}

function collectActiveCombatIconUrls() {
  const urls = ['./assets/skills/dodge.png', './assets/skills/guard.png'];
  try {
    if (save) {
      const stats = getPlayerStats();
      const wepSrc = (stats?.wepItem ? getWeaponIconPath(stats.wepItem) : null)
        || (stats?.wepType?.id ? `./assets/weapons/icons/${stats.wepType.id}_t0.png` : null);
      if (wepSrc) urls.push(wepSrc);
      if (stats?.sk1?.id) urls.push(`./assets/skills/${stats.sk1.id}.png`);
      if (stats?.sk2?.id) urls.push(`./assets/skills/${stats.sk2.id}.png`);
    }
  } catch {}
  return Array.from(new Set(urls));
}

function hasMissingCombatAssets(floorNum) {
  const flKeys = FLOOR_REQUIRED_GLB_KEYS[Number(floorNum) || 1] || [];
  const needGlbs = isGlbEnabled()
    ? ['kirito', 'yuuki', 'warrior_sword_shield', ...flKeys].filter((k) => !isGlbReady(k))
    : [];
  const needImgs = collectActiveCombatIconUrls().filter((u) => !_saoLoadedImgUrls.has(u) && !_saoFailedImgUrls.has(u));
  return needGlbs.length > 0 || needImgs.length > 0;
}

async function ensureFloorCombatAssetsReady(floorNum, labelText = '전투 구역') {
  const flKeys = FLOOR_REQUIRED_GLB_KEYS[Number(floorNum) || 1] || [];
  const needGlbs = isGlbEnabled()
    ? ['kirito', 'yuuki', 'warrior_sword_shield', ...flKeys].filter((k) => !isGlbReady(k))
    : [];
  const needImgs = collectActiveCombatIconUrls().filter((u) => !_saoLoadedImgUrls.has(u) && !_saoFailedImgUrls.has(u));
  const totalTasks = needGlbs.length + needImgs.length;
  if (totalTasks === 0) return;

  let doneTasks = 0;
  const tickProgress = (msg) => {
    const pct = 12 + Math.round((doneTasks / Math.max(1, totalTasks)) * 86);
    updateSaoLoadingScreen(pct, msg);
  };

  showSaoLoadingScreen(`${labelText} // LOADING`, `${labelText} 3D 모델·아이콘 불러오는 중...`, 12);

  const glbP = needGlbs.length > 0
    ? ensureGlbKeysLoaded(needGlbs, {
        timeoutMs: 6000,
        onProgress: (d) => {
          doneTasks = Math.min(totalTasks, d + needImgs.filter((u) => _saoLoadedImgUrls.has(u)).length);
          tickProgress(`${labelText} 3D 몬스터·보스 불러오는 중...`);
        }
      })
    : Promise.resolve(true);

  const imgP = Promise.all(
    needImgs.map((u) =>
      preloadSingleImageAsset(u, { retries: 1 }).then(() => {
        doneTasks++;
        tickProgress('스킬·무기 아이콘 확인 중...');
      })
    )
  );

  await Promise.race([
    Promise.all([glbP, imgP]),
    new Promise((r) => setTimeout(r, 6200))
  ]);
  hideSaoLoadingScreen();
}

async function runInitialBootPreload() {
  showSaoLoadingScreen('LINK START // SYSTEM INITIALIZING', '캐릭터 3D 모델 & 스킬 아이콘 불러오는 중...', 10);

  const heroGlbKeys = isGlbEnabled() ? ['kirito', 'yuuki', 'warrior_sword_shield'] : [];
  const iconUrls = collectEssentialSkillAndWeaponIconUrls();
  const totalWeight = heroGlbKeys.length * 4 + iconUrls.length;
  let glbDone = 0;
  let imgDone = 0;

  const refreshBootBar = (msg) => {
    const weighted = glbDone * 4 + imgDone;
    const pct = Math.min(98, 10 + Math.round((weighted / Math.max(1, totalWeight)) * 88));
    updateSaoLoadingScreen(pct, msg);
  };

  try { preloadWeaponIconImages(); } catch {}

  const glbPromise = heroGlbKeys.length > 0
    ? ensureGlbKeysLoaded(heroGlbKeys, {
        timeoutMs: 8500,
        onProgress: (d) => {
          glbDone = d;
          refreshBootBar(d < heroGlbKeys.length ? `캐릭터 3D 모델 동기화 중 (${d}/${heroGlbKeys.length})...` : '스킬·무기 아이콘 마무리 중...');
        }
      })
    : Promise.resolve(true);

  const imgPromise = Promise.all(
    iconUrls.map((u) =>
      preloadSingleImageAsset(u, { retries: 1 }).then(() => {
        imgDone++;
        refreshBootBar(glbDone < heroGlbKeys.length ? '캐릭터 3D 모델 & 아이콘 불러오는 중...' : `스킬·무기 아이콘 캐싱 중 (${imgDone}/${iconUrls.length})...`);
      })
    )
  );

  await Promise.race([
    Promise.all([glbPromise, imgPromise]),
    new Promise((r) => setTimeout(r, 9200))
  ]);

  // Refresh 3D character preview so the loaded Kirito/Yuuki model renders BEFORE the loading screen fades out!
  if ((state.mode === 'char_select' || state.mode === 'char_create') && state.previewMesh?.userData?.previewWep) {
    setPreviewMesh(
      state.previewMesh.userData.previewWep,
      state.previewMesh.userData.previewGlow,
      state.previewMesh.userData.previewGender || 'male'
    );
  } else if (save) {
    rebuildPlayerMesh();
  }
  try { refreshWeaponIcons(); } catch {}

  // Let WebGL render 2 frames with the real 3D hero model, then smoothly reveal the screen
  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      hideSaoLoadingScreen();
    });
  });
}


// =============================================================================
// v21.77 PC WIDESCREEN & MOBILE LANDSCAPE RESPONSIVE LAYOUT + PC KEYCAP HUD
// =============================================================================
function ensureResponsivePcLandscapeUI() {
  if (typeof document === 'undefined') return;
  syncViewportLayoutMode();

  if (!document.getElementById('sao-responsive-layout-css')) {
    const st = document.createElement('style');
    st.id = 'sao-responsive-layout-css';
    st.textContent = `
      /* =====================================================================
         0) GLOBAL PATCH NOTES & SELECT PICKER OVERFLOW PROTECTION (ALL MODES!)
         ===================================================================== */
      #modal-patch > .modal-card,
      #modal-patch > .modal-content,
      #modal-patch > div {
        max-width: min(94vw, 520px) !important;
        overflow-x: hidden !important;
        box-sizing: border-box !important;
      }
      #patch-notes-pane,
      #patch-rates-pane {
        width: 100% !important;
        max-width: 100% !important;
        overflow-x: hidden !important;
        box-sizing: border-box !important;
      }
      #modal-patch .patch-card {
        width: 100% !important;
        max-width: 100% !important;
        overflow-x: hidden !important;
        box-sizing: border-box !important;
      }
      #modal-patch .patch-card-head {
        display: flex !important;
        flex-wrap: wrap !important;
        align-items: center !important;
        justify-content: space-between !important;
        gap: 6px !important;
        max-width: 100% !important;
      }
      #modal-patch .patch-ul {
        width: 100% !important;
        max-width: 100% !important;
        padding-left: 16px !important;
        margin: 6px 0 0 0 !important;
        box-sizing: border-box !important;
      }
      #modal-patch .patch-ul li,
      #modal-patch .patch-card p {
        max-width: 100% !important;
        white-space: normal !important;
        overflow-wrap: anywhere !important;
        word-break: break-word !important;
        line-height: 1.5 !important;
      }
      #modal-patch .rate-table {
        width: 100% !important;
        max-width: 100% !important;
        table-layout: fixed !important;
        font-size: 11px !important;
      }
      #modal-patch .rate-table th,
      #modal-patch .rate-table td {
        padding: 5px 2px !important;
        word-break: keep-all !important;
        overflow-wrap: break-word !important;
      }
      #sao-select-overlay [class*="list"],
      #sao-select-overlay [class*="body"],
      #sao-select-overlay ul {
        max-height: 55dvh !important;
        overflow-y: auto !important;
        -webkit-overflow-scrolling: touch !important;
      }

      /* =====================================================================
         1) SHARED LANDSCAPE & PC STYLES (body.sao-vp-wide — portrait untouched!)
         ===================================================================== */
      body.sao-vp-wide #top-bar {
        padding-left: max(14px, env(safe-area-inset-left)) !important;
        padding-right: max(14px, env(safe-area-inset-right)) !important;
        gap: 10px !important;
      }

      /* CRITICAL: #combat-controls is a full-screen overlay containing BOTH joystick & buttons — NEVER move or scale it! */
      body.sao-vp-wide #combat-controls {
        inset: 0 !important;
        left: 0 !important;
        top: 0 !important;
        right: 0 !important;
        bottom: 0 !important;
        transform: none !important;
      }

      /* Crisp centering for Quick Menu Toggle Arrow (< / >) across PC & Mobile */
      #btn-quick-toggle {
        display: inline-flex !important;
        align-items: center !important;
        justify-content: center !important;
        padding: 0 !important;
        line-height: 1 !important;
      }
      #quick-toggle-arrow {
        display: inline-flex !important;
        align-items: center !important;
        justify-content: center !important;
        width: 100% !important;
        height: 100% !important;
        margin: 0 !important;
        padding: 0 !important;
        line-height: 1 !important;
      }
      /* Clean Inventory fixed gear icon & corner lock badge */
      .sao-inv-fixed-img {
        width: 100% !important;
        height: 100% !important;
        max-width: 46px !important;
        max-height: 46px !important;
        object-fit: contain !important;
        display: block !important;
        margin: 0 auto !important;
        pointer-events: none !important;
      }
      .sao-inv-lock-badge {
        font-size: 11px !important;
        line-height: 1 !important;
        z-index: 4 !important;
      }

      /* Boss HUD: MUST be position:fixed + margin:0 so left:50% + translateX(-50%) sits dead-center at TOP! */
      body.sao-vp-wide #boss-hud {
        position: fixed !important;
        top: 58px !important;
        left: 50% !important;
        right: auto !important;
        margin: 0 !important;
        transform: translateX(-50%) !important;
        width: min(48vw, 480px) !important;
        max-width: 480px !important;
        z-index: 45 !important;
      }

      /* Mechanics & Toast banners cleanly centered */
      body.sao-vp-wide #boss-mechanic-banner,
      body.sao-vp-wide #toast-banner {
        max-width: min(62vw, 540px) !important;
      }

      /* Party Mini List tucked neatly on top-left below Top Bar */
      body.sao-vp-wide #party-mini-list {
        left: max(14px, env(safe-area-inset-left)) !important;
        max-width: 200px !important;
      }

      /* Strict visibility guard: NEVER let responsive rules override .hidden on screens or modals! */
      #char-screen.hidden,
      #char-select-view.hidden,
      #char-create-view.hidden,
      .modal.hidden {
        display: none !important;
      }

      /* Character Select & Creation: Split-Screen (Left = 3D Hero Showcase, Right = Glass Panel!) */
      body.sao-vp-wide #char-screen:not(.hidden) {
        display: flex !important;
        flex-direction: column !important;
        justify-content: center !important;
        align-items: flex-end !important;
        padding: 14px max(22px, env(safe-area-inset-right)) 14px max(22px, env(safe-area-inset-left)) !important;
        box-sizing: border-box !important;
      }
      body.sao-vp-wide #char-screen .char-del-btn {
        white-space: nowrap !important;
        flex-shrink: 0 !important;
        min-width: 48px !important;
      }
      body.sao-vp-mobile-landscape #char-select-view .char-slot-card {
        padding: 8px 10px !important;
        margin-bottom: 6px !important;
      }
      body.sao-vp-mobile-landscape #char-select-view #btn-enter-world {
        padding: 10px 12px !important;
        margin-top: 6px !important;
      }
      body.sao-vp-wide #char-screen-title {
        position: fixed !important;
        left: max(24px, env(safe-area-inset-left)) !important;
        top: max(14px, env(safe-area-inset-top)) !important;
        text-align: left !important;
        margin: 0 !important;
        font-size: clamp(19px, 2.6vw, 30px) !important;
        z-index: 5;
        pointer-events: none;
      }
      body.sao-vp-wide #char-screen-subtitle {
        position: fixed !important;
        left: max(24px, env(safe-area-inset-left)) !important;
        top: calc(max(14px, env(safe-area-inset-top)) + 32px) !important;
        text-align: left !important;
        margin: 0 !important;
        font-size: clamp(11px, 1.35vw, 13.5px) !important;
        z-index: 5;
        pointer-events: none;
      }
      body.sao-vp-wide #char-select-view,
      body.sao-vp-wide #char-create-view {
        width: min(44vw, 420px) !important;
        max-width: 420px !important;
        max-height: 86dvh !important;
        overflow-y: auto !important;
        overflow-x: hidden !important;
        margin: auto 0 auto auto !important;
        -webkit-overflow-scrolling: touch !important;
      }

      /* Town Quest Bar & Proximity Action Button */
      body.sao-vp-wide #town-quest-bar {
        right: max(16px, env(safe-area-inset-right)) !important;
        left: auto !important;
        bottom: max(12px, env(safe-area-inset-bottom)) !important;
        width: auto !important;
        min-width: 220px !important;
        max-width: min(40vw, 340px) !important;
      }
      body.sao-vp-wide #btn-town-interact {
        bottom: max(58px, calc(env(safe-area-inset-bottom) + 52px)) !important;
        right: max(16px, env(safe-area-inset-right)) !important;
      }

      /* Modals: Fit every screen ratio smoothly with guaranteed internal scroll */
      body.sao-vp-wide .modal {
        padding: 8px max(14px, env(safe-area-inset-right)) 8px max(14px, env(safe-area-inset-left)) !important;
        box-sizing: border-box !important;
      }
      body.sao-vp-wide .modal > .modal-card,
      body.sao-vp-wide .modal > .modal-content,
      body.sao-vp-wide .modal > div:not(.inv-confirm-overlay) {
        max-height: 90dvh !important;
        box-sizing: border-box !important;
      }
      /* Solo / AI Entry Confirm & Result Modals MUST scroll smoothly in short landscape heights! */
      body.sao-vp-wide #modal-ai-confirm,
      body.sao-vp-wide #modal-result,
      body.sao-vp-wide #modal-exit-confirm {
        overflow-y: auto !important;
        -webkit-overflow-scrolling: touch !important;
        touch-action: pan-y !important;
      }
      body.sao-vp-wide #modal-ai-confirm > div,
      body.sao-vp-wide #modal-ai-confirm .modal-card,
      body.sao-vp-wide #modal-result > div,
      body.sao-vp-wide #modal-result .modal-card {
        max-height: 92dvh !important;
        overflow-y: auto !important;
        overflow-x: hidden !important;
        -webkit-overflow-scrolling: touch !important;
        touch-action: pan-y !important;
      }
      /* Compact Mobile Landscape layout for #modal-ai-confirm so ALL entry buttons fit cleanly */
      body.sao-vp-mobile-landscape #modal-ai-confirm > div,
      body.sao-vp-mobile-landscape #modal-ai-confirm .modal-card {
        width: min(86vw, 480px) !important;
        max-width: 480px !important;
        padding: 10px 14px 12px !important;
      }
      body.sao-vp-mobile-landscape #modal-ai-confirm #sao-ai-stage-title {
        font-size: 15px !important;
        margin: 2px 0 !important;
      }
      body.sao-vp-mobile-landscape #modal-ai-confirm #sao-ai-stage-sub {
        font-size: 11.5px !important;
        margin-bottom: 6px !important;
      }
      body.sao-vp-mobile-landscape #modal-ai-confirm .sao-ai-squad-preview {
        gap: 6px !important;
        margin: 6px 0 !important;
      }
      body.sao-vp-mobile-landscape #modal-ai-confirm .sao-ai-chip {
        padding: 6px 4px !important;
      }
      body.sao-vp-mobile-landscape #modal-ai-confirm .sao-ai-wep-wrap {
        width: 28px !important;
        height: 28px !important;
      }
      body.sao-vp-mobile-landscape #modal-ai-confirm .sao-ai-tool-btn {
        padding: 6px 10px !important;
        font-size: 12px !important;
        margin: 4px 0 6px !important;
      }
      body.sao-vp-mobile-landscape #modal-ai-confirm button {
        padding-top: 8px !important;
        padding-bottom: 8px !important;
        min-height: 36px !important;
      }

      /* =====================================================================
         2) MOBILE LANDSCAPE SPECIFIC (Short height: 340px ~ 560px)
         ===================================================================== */
      body.sao-vp-mobile-landscape #top-bar {
        padding-top: 4px !important;
        padding-bottom: 4px !important;
        min-height: 38px !important;
      }
      body.sao-vp-mobile-landscape #boss-hud {
        top: 42px !important;
        width: min(46vw, 380px) !important;
        padding: 4px 9px !important;
      }
      body.sao-vp-mobile-landscape #boss-hud-icon {
        width: 26px !important;
        height: 26px !important;
      }
      body.sao-vp-mobile-landscape #boss-hud-name,
      body.sao-vp-mobile-landscape #boss-hud-floor {
        font-size: 11px !important;
      }
      body.sao-vp-mobile-landscape #party-mini-list {
        top: 46px !important;
        max-width: 168px !important;
      }

      /* Left-Hand Compact Joystick */
      body.sao-vp-mobile-landscape #joystick-zone {
        width: 104px !important;
        height: 104px !important;
        left: max(18px, env(safe-area-inset-left)) !important;
        bottom: max(12px, env(safe-area-inset-bottom)) !important;
      }
      body.sao-vp-mobile-landscape #joystick-stick {
        width: 42px !important;
        height: 42px !important;
      }

      /* Right-Hand Compact Ergonomic Action Arc (Zero transform — exact viewport placement!) */
      body.sao-vp-mobile-landscape #btn-attack {
        width: 64px !important;
        height: 64px !important;
        right: max(16px, env(safe-area-inset-right)) !important;
        bottom: max(12px, env(safe-area-inset-bottom)) !important;
      }
      body.sao-vp-mobile-landscape #btn-skill1 {
        width: 48px !important;
        height: 48px !important;
        right: calc(max(16px, env(safe-area-inset-right)) + 74px) !important;
        bottom: max(14px, env(safe-area-inset-bottom)) !important;
      }
      body.sao-vp-mobile-landscape #btn-skill2 {
        width: 48px !important;
        height: 48px !important;
        right: calc(max(16px, env(safe-area-inset-right)) + 68px) !important;
        bottom: calc(max(12px, env(safe-area-inset-bottom)) + 66px) !important;
      }
      body.sao-vp-mobile-landscape #btn-dodge {
        width: 48px !important;
        height: 48px !important;
        right: calc(max(16px, env(safe-area-inset-right)) + 10px) !important;
        bottom: calc(max(12px, env(safe-area-inset-bottom)) + 76px) !important;
      }
      body.sao-vp-mobile-landscape #quickslot-bar {
        right: calc(max(16px, env(safe-area-inset-right)) + 132px) !important;
        bottom: max(14px, env(safe-area-inset-bottom)) !important;
        left: auto !important;
        top: auto !important;
        transform: none !important;
      }
      body.sao-vp-mobile-landscape #quickslot-bar .qslot-btn {
        width: 48px !important;
        height: 48px !important;
      }

      /* Quick Menu in Mobile Landscape: 5-column horizontal compact grid (2 neat rows, zero scroll!) */
      body.sao-vp-mobile-landscape #quick-drawer {
        top: 46px !important;
        right: max(10px, env(safe-area-inset-right)) !important;
      }
      body.sao-vp-mobile-landscape #quick-drawer .sao-qd-panel {
        max-height: 76dvh !important;
        overflow-y: auto !important;
        padding: 8px 10px !important;
      }
      body.sao-vp-mobile-landscape #quick-drawer .sao-qd-grid {
        grid-template-columns: repeat(5, minmax(56px, 1fr)) !important;
        gap: 6px !important;
      }
      body.sao-vp-mobile-landscape #quick-drawer .sao-qd-tile {
        padding: 5px 3px !important;
        min-height: 54px !important;
      }

      /* Mobile Landscape Boss Cut-in: Compact centered card (safe for any DOM wrapper structure!) */
      body.sao-vp-mobile-landscape #boss-cutin > div,
      body.sao-vp-mobile-landscape #boss-cutin .cutin-card {
        max-width: min(74vw, 370px) !important;
        max-height: 86dvh !important;
        padding: 10px 16px !important;
        overflow: hidden !important;
      }
      body.sao-vp-mobile-landscape #cutin-img {
        width: 92px !important;
        height: 92px !important;
        margin: 4px auto !important;
      }
      body.sao-vp-mobile-landscape #cutin-name {
        font-size: 18px !important;
        margin: 2px 0 !important;
      }
      body.sao-vp-mobile-landscape #boss-cutin #cutin-gimmick.sao-cutin-boss-stamp {
        margin-top: 5px !important;
        font-size: 16px !important;
      }

      /* Mobile Landscape Modals */
      body.sao-vp-mobile-landscape .sao-guild-fixed-card {
        width: min(86vw, 560px) !important;
        max-width: min(86vw, 560px) !important;
        height: 86dvh !important;
        min-height: 86dvh !important;
        max-height: 86dvh !important;
      }
      body.sao-vp-mobile-landscape .sao-ptb-card {
        width: min(88vw, 560px) !important;
        max-width: min(88vw, 560px) !important;
        max-height: 88dvh !important;
      }
      body.sao-vp-mobile-landscape #modal-patch > .modal-card,
      body.sao-vp-mobile-landscape #modal-patch > .modal-content,
      body.sao-vp-mobile-landscape #modal-patch > div {
        width: min(88vw, 560px) !important;
        max-width: min(88vw, 560px) !important;
        max-height: 86dvh !important;
      }
      body.sao-vp-mobile-landscape #char-select-view,
      body.sao-vp-mobile-landscape #char-create-view {
        width: min(48vw, 380px) !important;
        max-height: 86dvh !important;
        padding: 10px 12px !important;
      }

      /* =====================================================================
         3) PC WIDESCREEN DESKTOP MODE (body.sao-vp-pc)
         ===================================================================== */
      body.sao-vp-pc #top-bar {
        padding: 10px 24px !important;
      }
      body.sao-vp-pc #boss-hud {
        top: 66px !important;
        width: min(46vw, 520px) !important;
        max-width: 520px !important;
      }
      body.sao-vp-pc #btn-attack {
        right: 28px !important;
        bottom: 24px !important;
      }
      body.sao-vp-pc #btn-skill1 {
        right: 118px !important;
        bottom: 26px !important;
      }
      body.sao-vp-pc #btn-skill2 {
        right: 108px !important;
        bottom: 102px !important;
      }
      body.sao-vp-pc #btn-dodge {
        right: 26px !important;
        bottom: 116px !important;
      }
      body.sao-vp-pc #quickslot-bar {
        right: 194px !important;
        bottom: 26px !important;
        left: auto !important;
        top: auto !important;
      }
      body.sao-vp-pc #quick-drawer {
        right: 22px !important;
        top: 72px !important;
      }
      body.sao-vp-pc #quick-drawer .sao-qd-tile:hover {
        transform: translateY(-2px);
        filter: brightness(1.12);
      }

      /* Hide touch joystick on pure PC mouse+keyboard (automatically returns if user touches screen!) */
      body.sao-vp-pc.sao-input-pc #joystick-zone {
        display: none !important;
      }

      /* Spacious Desktop Modal Proportions */
      body.sao-vp-pc #modal-inventory > .modal-card,
      body.sao-vp-pc #modal-inventory > .modal-content,
      body.sao-vp-pc #modal-forge > .modal-card,
      body.sao-vp-pc #modal-forge > .modal-content,
      body.sao-vp-pc #modal-shop > .modal-card,
      body.sao-vp-pc #modal-shop > .modal-content,
      body.sao-vp-pc #modal-skills > .modal-card,
      body.sao-vp-pc #modal-skills > .modal-content {
        width: min(88vw, 780px) !important;
        max-width: 780px !important;
        max-height: 84dvh !important;
      }
      body.sao-vp-pc #modal-tower > .modal-card,
      body.sao-vp-pc #modal-tower > .modal-content,
      body.sao-vp-pc #modal-quest > .modal-card,
      body.sao-vp-pc #modal-quest > .modal-content,
      body.sao-vp-pc #modal-party > .modal-card,
      body.sao-vp-pc #modal-party > .modal-content,
      body.sao-vp-pc #modal-patch > .modal-card,
      body.sao-vp-pc #modal-patch > .modal-content,
      body.sao-vp-pc #modal-duel > .modal-card,
      body.sao-vp-pc #modal-duel > .modal-content {
        width: min(82vw, 560px) !important;
        max-width: 560px !important;
        max-height: 84dvh !important;
      }
      body.sao-vp-pc .sao-guild-fixed-card {
        width: min(82vw, 560px) !important;
        max-width: 560px !important;
        height: min(78dvh, 660px) !important;
        min-height: min(78dvh, 660px) !important;
        max-height: min(78dvh, 660px) !important;
      }
      body.sao-vp-pc .sao-ptb-card {
        width: min(82vw, 560px) !important;
        max-width: 560px !important;
        max-height: 84dvh !important;
      }

      /* PC Keycap Badges on Action Buttons (Uses <kbd>, never hijacked by .act-btn span, never clipped by circular overflow!) */
      kbd.sao-pc-keycap {
        display: none !important;
      }
      body.sao-vp-pc.sao-input-pc .act-btn > kbd.sao-pc-keycap,
      body.sao-vp-pc.sao-input-pc .qslot-btn > kbd.sao-pc-keycap {
        display: inline-flex !important;
        align-items: center !important;
        justify-content: center !important;
        position: absolute !important;
        top: 2px !important;
        left: 50% !important;
        right: auto !important;
        bottom: auto !important;
        transform: translateX(-50%) !important;
        width: auto !important;
        height: auto !important;
        min-width: 16px !important;
        padding: 1px 4px !important;
        margin: 0 !important;
        border-radius: 4px !important;
        background: rgba(8, 14, 28, 0.88) !important;
        border: 1px solid rgba(125, 211, 252, 0.70) !important;
        color: #fde047 !important;
        font-family: inherit !important;
        font-size: 8.5px !important;
        font-weight: 900 !important;
        line-height: 1.15 !important;
        letter-spacing: 0.02em !important;
        white-space: nowrap !important;
        box-shadow: 0 1px 4px rgba(0, 0, 0, 0.65) !important;
        pointer-events: none !important;
        z-index: 7 !important;
      }

      /* Sleek Bottom-Left PC Controls Hint Bar (ONLY shown in PC Desktop mode!) */
      #sao-pc-keyhint {
        display: none;
        position: fixed;
        left: 22px;
        bottom: 20px;
        z-index: 42;
        padding: 8px 12px;
        border-radius: 12px;
        background: rgba(8, 15, 30, 0.76);
        border: 1px solid rgba(56, 189, 248, 0.34);
        box-shadow: 0 6px 20px rgba(0, 0, 0, 0.42);
        color: #cbd5e1;
        font-size: 11px;
        font-weight: 700;
        line-height: 1.45;
        pointer-events: none;
        max-width: 440px;
      }
      #sao-pc-keyhint kbd {
        display: inline-block;
        padding: 1px 5px;
        margin: 0 2px;
        border-radius: 4px;
        background: rgba(30, 41, 59, 0.92);
        border: 1px solid rgba(148, 163, 184, 0.55);
        color: #fde047;
        font-family: inherit;
        font-size: 10px;
        font-weight: 900;
      }
      body.sao-vp-pc.sao-input-pc #sao-pc-keyhint.visible {
        display: block;
      }
    `;
    (document.head || document.documentElement).appendChild(st);
  }

  // Inject crisp <kbd> PC Keycap Badges onto Combat Action Buttons & Quickslot
  const keyMap = [
    ['btn-attack', 'SPC'],
    ['btn-skill1', 'Q'],
    ['btn-skill2', 'E'],
    ['btn-dodge', 'SHF'],
    ['btn-guard', 'F'],
    ['qslot-0', '1']
  ];
  keyMap.forEach(([id, label]) => {
    const el = document.getElementById(id);
    if (!el) return;
    el.querySelectorAll('span.sao-pc-keycap').forEach((oldSp) => oldSp.remove());
    if (el.querySelector('kbd.sao-pc-keycap')) return;
    const cap = document.createElement('kbd');
    cap.className = 'sao-pc-keycap';
    cap.textContent = label;
    el.appendChild(cap);
  });

  // Create Bottom-Left PC Controls Hint Bar
  let hintEl = document.getElementById('sao-pc-keyhint');
  if (!hintEl && document.body) {
    hintEl = document.createElement('div');
    hintEl.id = 'sao-pc-keyhint';
    document.body.appendChild(hintEl);
  }
}

function updatePcKeyHintBar() {
  const hintEl = document.getElementById('sao-pc-keyhint');
  if (!hintEl) return;
  if (state.mode === 'town' && !isAnyModalOpen()) {
    hintEl.classList.add('visible');
    hintEl.innerHTML = `<kbd>WASD</kbd> 이동 · <kbd>마우스 드래그</kbd> 시점 · <kbd>E</kbd> 상호작용 · <kbd>M</kbd> 메뉴 · <kbd>T</kbd> 층공략 · <kbd>I</kbd> 가방 · <kbd>B</kbd> 대장간`;
  } else if (state.mode === 'combat' && !isAnyModalOpen()) {
    hintEl.classList.add('visible');
    hintEl.innerHTML = `<kbd>WASD</kbd> 이동 · <kbd>좌클릭</kbd>/<kbd>Space</kbd> 공격 · <kbd>우클릭</kbd>/<kbd>F</kbd> 가드·패링 · <kbd>Q</kbd><kbd>E</kbd> 스킬 · <kbd>Shift</kbd> 회피 · <kbd>1</kbd> 포션`;
  } else {
    hintEl.classList.remove('visible');
  }
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => { ensureSaoLoadingScreenDom(); ensureResponsivePcLandscapeUI(); });
} else {
  ensureSaoLoadingScreenDom();
  ensureResponsivePcLandscapeUI();
}
openCharacterScreen(false);
requestAnimationFrame(animate);
runInitialBootPreload();
