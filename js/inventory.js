import {
  JOB_CLASSES,
  RARITIES,
  RARITY_ORDER,
  STAT_DEFS,
  EQUIP_SLOTS,
  GEAR_SETS,
  getExpRequired
} from './data.js';
import {
  CONSUMABLE_ITEMS,
  getConsumableCount,
  openGiftBoxItem
} from './consumables.js';
import {
  PET_CATALOG,
  PET_RARITY_ORDER,
  MAX_PET_DUP,
  ensurePetsSave,
  getEquippedPetBonuses,
  formatPetEffectSummary
} from './pets.js';
import {
  ELEMENTS,
  ELEMENT_ORDER,
  getElementDef,
  renderElementBadge,
  getElementHintText
} from './elements.js';
import {
  PRESET_COUNT,
  ensurePresetsSave,
  saveCurrentToPreset,
  applyPresetToSave,
  toggleItemLock
} from './presets.js';

let ctx = null;

const uiState = {
  sideMode: 'bag',      // 'bag' | 'consumables' | 'storage' | 'salvage' | 'stats'
  rarityFilter: 'all',
  slotFilter: 'all',
  consFilter: 'all',    // 'all' | 'hp' | 'mp' | 'buff' | 'box'
  selectedSalvage: new Set(),
  inspectTarget: null,  // { item, source: 'equipped'|'bag'|'storage' }
  inspectConsId: null,  // consumable itemId for popup
  boxRewardResult: null // { boxName, openedCount, col, stone, consumables: [], gear: [] }
};

function getItemSvgIcon(item) {
  const colMap = {
    shabby: '#94a3b8', common: '#e2e8f0', rare: '#38bdf8',
    epic: '#c084fc', legendary: '#fbbf24', unique: '#fb7185', relic: '#2dd4bf'
  };
  const c = colMap[item.rarityId] || '#e2e8f0';

  if (item.slot === 'weapon') {
    const wt = item.weaponTypeId;
    if (wt === 'longbow' || wt === 'crossbow') {
      return `<svg class="rpg-slot-svg" viewBox="0 0 48 48"><path d="M14 8 C34 12, 34 36, 14 40" fill="none" stroke="${c}" stroke-width="4" stroke-linecap="round"/><line x1="14" y1="8" x2="14" y2="40" stroke="#cbd5e1" stroke-width="1.8"/><line x1="8" y1="24" x2="40" y2="24" stroke="#fde047" stroke-width="3"/><polygon points="42,24 35,19 35,29" fill="#fde047"/></svg>`;
    }
    if (wt === 'fire_staff') {
      return `<svg class="rpg-slot-svg" viewBox="0 0 48 48"><line x1="10" y1="38" x2="32" y2="16" stroke="#b45309" stroke-width="4.5" stroke-linecap="round"/><circle cx="34" cy="14" r="8" fill="${c}" stroke="#fef08a" stroke-width="2"/></svg>`;
    }
    if (wt === 'grimoire') {
      return `<svg class="rpg-slot-svg" viewBox="0 0 48 48"><rect x="10" y="7" width="28" height="34" rx="4" fill="#1e293b" stroke="${c}" stroke-width="3"/><polygon points="24,14 29,24 24,34 19,24" fill="${c}"/></svg>`;
    }
    if (wt === 'battle_axe') {
      return `<svg class="rpg-slot-svg" viewBox="0 0 48 48"><line x1="12" y1="38" x2="34" y2="12" stroke="#92400e" stroke-width="4.5" stroke-linecap="round"/><path d="M24 8 C36 8, 42 18, 36 28 L26 20 Z" fill="${c}" stroke="#fff" stroke-width="1.5"/></svg>`;
    }
    if (wt === 'twin_daggers' || wt === 'shadow_kunai' || wt === 'dual_blade') {
      return `<svg class="rpg-slot-svg" viewBox="0 0 48 48"><path d="M10 38 L22 10 L26 14 L14 40 Z" fill="${c}" stroke="#fff" stroke-width="1.2"/><path d="M24 38 L36 10 L40 14 L28 40 Z" fill="${c}" stroke="#fff" stroke-width="1.2"/></svg>`;
    }
    return `<svg class="rpg-slot-svg" viewBox="0 0 48 48"><path d="M12 36 L34 10 L38 14 L16 40 Z" fill="${c}" stroke="#fff" stroke-width="1.5"/><path d="M24 22 L38 22 L38 33 C38 39 31 43 31 43 C31 43 24 39 24 33 Z" fill="#f59e0b" stroke="#fef3c7" stroke-width="1.5"/></svg>`;
  }

  if (item.slot === 'head') {
    return `<svg class="rpg-slot-svg" viewBox="0 0 48 48"><path d="M12 29 C12 15, 36 15, 36 29 L38 38 L29 35 L24 39 L19 35 L10 38 Z" fill="${c}" stroke="#0f172a" stroke-width="2"/><path d="M18 27 L30 27" stroke="#0f172a" stroke-width="3" stroke-linecap="round"/><polygon points="24,8 27,16 21,16" fill="#fde047"/></svg>`;
  }
  if (item.slot === 'chest') {
    return `<svg class="rpg-slot-svg" viewBox="0 0 48 48"><path d="M14 10 L20 14 L28 14 L34 10 L41 18 L36 24 L34 22 L34 40 L14 40 L14 22 L12 24 L7 18 Z" fill="${c}" stroke="#0f172a" stroke-width="2"/></svg>`;
  }
  if (item.slot === 'legs') {
    return `<svg class="rpg-slot-svg" viewBox="0 0 48 48"><path d="M13 9 L35 9 L37 40 L27 40 L24 23 L21 40 L11 40 Z" fill="${c}" stroke="#0f172a" stroke-width="2"/></svg>`;
  }
  if (item.slot === 'boots') {
    return `<svg class="rpg-slot-svg" viewBox="0 0 48 48"><path d="M16 10 L28 10 L28 28 L39 31 L39 39 L13 39 L13 28 L16 28 Z" fill="${c}" stroke="#0f172a" stroke-width="2"/></svg>`;
  }
  if (item.slot === 'cloak') {
    return `<svg class="rpg-slot-svg" viewBox="0 0 48 48"><path d="M16 10 L32 10 L40 40 L24 35 L8 40 Z" fill="${c}" stroke="#fff" stroke-width="1.5"/><circle cx="24" cy="12" r="4" fill="#fbbf24"/></svg>`;
  }
  if (item.slot === 'necklace') {
    return `<svg class="rpg-slot-svg" viewBox="0 0 48 48"><path d="M12 12 C12 28, 36 28, 36 12" fill="none" stroke="#e2e8f0" stroke-width="2.5"/><polygon points="24,22 30,31 24,40 18,31" fill="${c}" stroke="#fff" stroke-width="1.5"/></svg>`;
  }
  return `<svg class="rpg-slot-svg" viewBox="0 0 48 48"><circle cx="24" cy="27" r="11" fill="none" stroke="#e2e8f0" stroke-width="4"/><polygon points="24,8 30,15 24,21 18,15" fill="${c}" stroke="#fff" stroke-width="1.5"/></svg>`;
}

function renderSlotCell(item, placeholderLabel, charLevel = 1, extraAttrs = '', isSelectedSalvage = false) {
  if (!item) {
    return `<div class="rpg-slot empty-slot" ${extraAttrs}><span class="rpg-slot-placeholder">${placeholderLabel}</span></div>`;
  }
  const reqLv = item.itemLevel || 1;
  const tooHigh = reqLv > charLevel;
  const plusHtml = item.plus > 0 ? `<span class="rpg-badge-plus">+${item.plus}</span>` : '';
  const checkHtml = isSelectedSalvage
    ? `<span class="rpg-badge-check">✔</span>`
    : item.locked
      ? `<span class="rpg-badge-itemlock" title="잠긴 장비">🔐</span>`
      : tooHigh
        ? `<span class="rpg-badge-lock">🔒</span>`
        : '';
  const elemDot = item.slot === 'weapon'
    ? `<span class="slot-elem-dot">${getElementDef(item.element).icon}</span>`
    : '';
  return `
    <div class="rpg-slot rarity-${item.rarityId} ${isSelectedSalvage ? 'selected-salvage' : ''} ${tooHigh ? 'lv-locked-item' : ''} ${item.locked ? 'item-locked' : ''}" ${extraAttrs}>
      ${checkHtml}
      ${plusHtml}
      ${elemDot}
      ${getItemSvgIcon(item)}
      <span class="rpg-badge-lv ${tooHigh ? 'req-high' : ''}">Lv.${reqLv}</span>
    </div>`;
}

function renderConsumableCell(itemId, qty, quickIdx = -1) {
  const def = CONSUMABLE_ITEMS[itemId];
  if (!def) return `<div class="rpg-slot empty-slot"></div>`;
  const qBadge = quickIdx !== -1 ? `<span class="cons-badge-q">Q${quickIdx + 1}</span>` : '';
  return `
    <div class="rpg-slot rarity-${def.rarityId}" data-consid="${itemId}" title="${def.name}">
      ${qBadge}
      <span class="cons-slot-emoji">${def.icon}</span>
      <span class="cons-badge-qty">x${qty}</span>
    </div>`;
}

export function initInventoryUI(callbacks) {
  ctx = callbacks;
}

export function openInventoryModal(initialMode = 'bag') {
  const save = ctx.getSave();
  if (!Array.isArray(save.storage)) save.storage = [];
  if (save.equipped.head === undefined) save.equipped.head = null;
  uiState.sideMode = initialMode;
  uiState.inspectTarget = null;
  uiState.inspectConsId = null;
  uiState.boxRewardResult = null;
  uiState.selectedSalvage.clear();
  renderInventory();
  document.getElementById('modal-inventory').classList.remove('hidden');
}

function renderInventory() {
  const root = document.getElementById('inv-root');
  if (!root || !ctx) return;
  const save = ctx.getSave();
  if (!Array.isArray(save.storage)) save.storage = [];
  if (save.equipped.head === undefined) save.equipped.head = null;
  const stats = ctx.getPlayerStats();
  const charLv = save.level || 1;
  const curExp = save.exp || 0;
  const reqExp = getExpRequired(charLv);
  const expPct = Math.min(100, (curExp / reqExp) * 100);

  const atkScore = Math.max(stats.patk, stats.matk);
  const survScore = Math.round(stats.maxHp * 0.5 + stats.def * 12);

  const leftSlotsHtml = [
    renderSlotCell(save.equipped.head, '머리', charLv, 'data-eqslot="head"'),
    renderSlotCell(save.equipped.chest, '몸통', charLv, 'data-eqslot="chest"'),
    renderSlotCell(save.equipped.legs, '다리', charLv, 'data-eqslot="legs"')
  ].join('');

  const rightSlotsHtml = [
    renderSlotCell(save.equipped.necklace, '목걸이', charLv, 'data-eqslot="necklace"'),
    renderSlotCell(save.equipped.accessory, '반지', charLv, 'data-eqslot="accessory"'),
    renderSlotCell(save.equipped.boots, '신발', charLv, 'data-eqslot="boots"')
  ].join('');

  ensurePetsSave(save);
  ensurePresetsSave(save);
  const presetBtnsHtml = Array.from({ length: PRESET_COUNT }, (_, idx) => {
    const p = save.presets[idx];
    const isAct = save.activePresetIdx === idx;
    const elemIcon = p ? getElementDef(p.wepElem || 'none').icon : '➕';
    const petIc = p && p.petIcon ? p.petIcon : '';
    return `
      <button class="inv-preset-btn ${isAct ? 'active' : ''} ${p ? '' : 'empty'}" data-preset-load="${idx}" title="${p ? `프리셋 ${idx + 1} 불러오기` : `빈 프리셋 ${idx + 1}`}">
        <span class="inv-preset-title">프리셋 ${idx + 1}</span>
        <span class="inv-preset-meta">${p ? `${elemIcon}${petIc} ${p.cp ? p.cp.toLocaleString() : ''}` : '비어있음'}</span>
      </button>`;
  }).join('');
  const eqPet = getEquippedPetBonuses(save);
  const eqPetSlotHtml = eqPet.pet
    ? `<div class="rpg-slot rarity-${eqPet.pet.rarityId}" id="inv-eq-pet-slot" title="${eqPet.pet.name}">
         ${eqPet.dupLv > 0 ? `<span class="rpg-badge-plus">+${eqPet.dupLv}</span>` : ''}
         <span class="slot-elem-dot">${getElementDef(eqPet.pet.element).icon}</span>
         <span class="inv-pet-slot-emoji">${eqPet.pet.icon}</span>
         <span class="rpg-badge-lv">${eqPet.pet.name.slice(0, 4)}</span>
       </div>`
    : `<div class="rpg-slot empty-slot" id="inv-eq-pet-slot" title="장착된 펫 없음">
         <span class="rpg-slot-placeholder">🐾<br/>펫</span>
       </div>`;

  const topSetEntry = stats.activeSets[0] || null;
  let setTitle = '장착된 세트 없음';
  let setLinesHtml = '<div class="inv-set-line off"><span class="req-desc">같은 층 세트 장비 2/4/6개를 모으면 효과가 발동합니다.</span></div>';
  if (topSetEntry) {
    setTitle = `${topSetEntry.set.name} (${topSetEntry.count}/8)`;
    setLinesHtml = topSetEntry.set.bonuses
      .map((b) => {
        const on = topSetEntry.count >= b.req;
        return `<div class="inv-set-line ${on ? 'on' : 'off'}"><span class="req-tag">${b.req}세트</span><span class="req-desc">${b.desc}</span></div>`;
      })
      .join('');
  }

  let overlayHtml = '';
  if (uiState.boxRewardResult) overlayHtml = buildBoxRewardOverlay(uiState.boxRewardResult);
  else if (uiState.inspectConsId) overlayHtml = buildConsumableDetailOverlay(save, uiState.inspectConsId);
  else if (uiState.inspectTarget) overlayHtml = buildItemDetailOverlay(save, uiState.inspectTarget, charLv);

  root.innerHTML = `
    <div class="inv-rpg-layout">
      <!-- Left Vertical Sidebar (가방 / 소모품 / 펫 / 창고 / 분해) -->
      <div class="inv-side-rail">
        <button class="inv-rail-btn ${uiState.sideMode === 'bag' ? 'active' : ''}" data-rail="bag"><span>🎒</span><span>가방</span></button>
        <button class="inv-rail-btn ${uiState.sideMode === 'consumables' ? 'active' : ''}" data-rail="consumables"><span>🧪</span><span>소모품</span></button>
        <button class="inv-rail-btn ${uiState.sideMode === 'pets' ? 'active' : ''}" data-rail="pets"><span>🐾</span><span>펫</span></button>
        <button class="inv-rail-btn ${uiState.sideMode === 'storage' ? 'active' : ''}" data-rail="storage"><span>📦</span><span>창고</span></button>
        <button class="inv-rail-btn ${uiState.sideMode === 'salvage' ? 'active' : ''}" data-rail="salvage"><span>🔥</span><span>분해</span></button>
      </div>

      <!-- Left Equipped Paperdoll Panel -->
      <div class="inv-left-panel">
        <div class="inv-char-banner">
          <div class="inv-char-title-wrap">
            <div class="inv-char-title">
              <span>${stats.job.icon} ${save.name}</span>
              <span class="class-badge">${stats.job.name}</span>
              <span class="inv-lv-pill">Lv.${charLv}</span>
            </div>
            <div class="inv-exp-track">
              <div class="inv-exp-fill" style="width:${expPct}%"></div>
              <span class="inv-exp-text">EXP ${curExp} / ${reqExp} (레벨업 시 특성 +3 · 스킬 +1)</span>
            </div>
          </div>
          <button class="inv-close-red" id="inv-close-left">✕</button>
        </div>

        <div class="inv-paperdoll">
          <div class="inv-slot-col">${leftSlotsHtml}</div>
          <div class="inv-crest-box">
            <svg class="inv-crest-svg" viewBox="0 0 120 120">
              <defs>
                <radialGradient id="crestGlow" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stop-color="#c084fc" stop-opacity="0.9"/>
                  <stop offset="60%" stop-color="#7c3aed" stop-opacity="0.35"/>
                  <stop offset="100%" stop-color="#7c3aed" stop-opacity="0"/>
                </radialGradient>
              </defs>
              <circle cx="60" cy="60" r="46" fill="url(#crestGlow)"/>
              <circle cx="60" cy="60" r="34" fill="none" stroke="#a855f7" stroke-width="2" opacity="0.7"/>
              <path d="M60 12 L70 50 L108 60 L70 70 L60 108 L50 70 L12 60 L50 50 Z" fill="#9333ea" stroke="#e9d5ff" stroke-width="1.8"/>
              <circle cx="60" cy="60" r="7" fill="#38bdf8"/>
            </svg>
            <div class="inv-cp-top">
              <span>⚔️ 전투력</span>
              <strong>${(stats.combatPower || 0).toLocaleString()}</strong>
            </div>
            <div class="inv-crest-scores">
              <div><span>공격</span><strong>${atkScore}</strong></div>
              <div><span>생존</span><strong>${survScore}</strong></div>
            </div>
          </div>
          <div class="inv-slot-col">${rightSlotsHtml}</div>
        </div>

        <!-- Bottom Row: 무기 / 망토 / 펫 / 특성 -->
        <div class="inv-weapon-row">
          ${renderSlotCell(save.equipped.weapon, '무기', charLv, 'data-eqslot="weapon"')}
          ${renderSlotCell(save.equipped.cloak, '망토', charLv, 'data-eqslot="cloak"')}
          ${eqPetSlotHtml}
          <button class="inv-trait-sq-btn" id="inv-btn-trait">
            <span>📊</span>
            <strong>특성</strong>
            <small>${save.statPoints}pt</small>
          </button>
        </div>

        <!-- 3-Slot One-Touch Loadout Presets (Gear + Pet + Skills) -->
        <div class="inv-preset-bar">
          ${presetBtnsHtml}
          <button class="inv-preset-save-btn" id="inv-btn-preset-save" title="현재 세팅을 선택된 프리셋에 저장">💾 저장</button>
        </div>

        <!-- Active Set Option & Current Stats Button -->
        <div class="inv-set-panel">
          <div class="inv-set-head">
            <span class="inv-set-name">◆ ${setTitle}</span>
            <button class="inv-stat-lookup-btn" id="inv-btn-stats">현재 능력치 🔍</button>
          </div>
          <div class="inv-set-lines">${setLinesHtml}</div>
        </div>
      </div>

      <!-- Right Dynamic Panel -->
      <div class="inv-right-panel" id="inv-right-panel">
        ${buildRightPanelHtml(save, stats, charLv)}
      </div>
    </div>
    ${overlayHtml}
  `;

  bindInventoryEvents(save, charLv);
}

function buildRightPanelHtml(save, stats, charLv) {
  // 1. STATS PANEL
  if (uiState.sideMode === 'stats') {
    const allocRows = STAT_DEFS.map((st) => {
      const invested = save.allocStats[st.key] || 0;
      const total = stats.totalStats[st.key] || 0;
      const bonus = total - invested;
      return `
        <div class="stat-row">
          <div class="stat-row-left">
            <div class="stat-row-title">${st.name}</div>
            <div class="stat-row-effect">${st.effect}</div>
          </div>
          <div class="stat-row-ctrl">
            <button class="stat-step-btn minus" data-stat="${st.key}">-</button>
            <div class="stat-val-badge">${total}<br/><small style="font-size:9px;color:#94a3b8">(${invested}+${bonus})</small></div>
            <button class="stat-step-btn plus" data-stat="${st.key}">+</button>
          </div>
        </div>`;
    }).join('');

    return `
      <div class="inv-right-header">
        <span>📊 Lv.${charLv} 현재 능력치 &amp; 특성 투자</span>
        <button class="mini-pill-btn" id="inv-back-bag">← 가방으로</button>
      </div>
      <div class="inv-right-body">
        <div class="inv-cp-summary-bar">
          <span>⚔️ 종합 전투력 (CP)</span>
          <strong>${(stats.combatPower || 0).toLocaleString()}</strong>
        </div>
        <div class="stat-points-bar" style="margin-bottom:4px">
          <span>잔여 특성 포인트: <strong>${save.statPoints}</strong> pt (총 ${charLv * 3}pt)</span>
          <button id="inv-reset-stats" class="mini-pill-btn">초기화</button>
        </div>
        <div class="stat-alloc-list" style="margin-bottom:4px">${allocRows}</div>
        <div class="derived-stats-box">
          <div class="derived-row"><span>물리공격(물공)</span><strong class="phys">${stats.patk}</strong></div>
          <div class="derived-row"><span>마법공격(마공)</span><strong class="mag">${stats.matk}</strong></div>
          <div class="derived-row"><span>최대 체력(HP)</span><strong>${stats.maxHp}</strong></div>
          <div class="derived-row"><span>최대 마나(MP)</span><strong style="color:#38bdf8">${stats.maxMp} (+${stats.mpRegen.toFixed(1)}/s)</strong></div>
          <div class="derived-row"><span>방어력(DEF)</span><strong>${stats.def}</strong></div>
          <div class="derived-row"><span>공격속도</span><strong>+${(stats.atkSpeedPct * 100).toFixed(1)}%</strong></div>
          <div class="derived-row"><span>이동속도</span><strong>+${Math.round(stats.moveSpeedPct * 100)}%</strong></div>
          <div class="derived-row"><span>스킬 쿨감</span><strong>${Math.round(stats.cdr * 100)}%</strong></div>
          <div class="derived-row"><span>치명타</span><strong>${Math.round(stats.crit * 100)}%</strong></div>
        </div>
        <div class="elem-stats-panel">
          <div class="elem-stats-head">
            <span>⚔️ 속성별 능력치 (속성 강화)</span>
            <span class="elem-stats-sub">${stats.resonanceElem ? `✨ ${getElementDef(stats.resonanceElem).name} 공명 +15` : '무기+펫 합산 · 1당 +0.5%'}</span>
          </div>
          <div class="elem-stats-grid">
            ${ELEMENT_ORDER.map((eid) => {
              const e = ELEMENTS[eid];
              const val = (stats.elementPowers && stats.elementPowers[eid]) || 0;
              const pct = (val * 0.5).toFixed(1);
              return `
                <div class="elem-stat-row ${val > 0 ? 'active' : ''}">
                  <span>${renderElementBadge(eid)}</span>
                  <span class="elem-stat-val">${val}${val > 0 ? `<span class="elem-stat-pct">(+${pct}%)</span>` : ''}</span>
                </div>`;
            }).join('')}
          </div>
        </div>
      </div>`;
  }

  // 2. CONSUMABLES TAB (Potions, Stat Buffs, Gift Boxes + 3 Quickslots Bar)
  if (uiState.sideMode === 'consumables') {
    const qSlots = save.quickSlots || [null, null, null];
    const quickBarHtml = [0, 1, 2]
      .map((idx) => {
        const cid = qSlots[idx];
        const def = cid ? CONSUMABLE_ITEMS[cid] : null;
        const qty = def ? getConsumableCount(save, cid) : 0;
        return `
          <div class="inv-qslot-card ${def ? `rarity-${def.rarityId}` : 'empty'}" data-qcard="${idx}">
            <span class="inv-qslot-num">Q${idx + 1}</span>
            <span style="font-size:17px">${def ? def.icon : '➕'}</span>
            <div class="inv-qslot-info">
              <span class="inv-qslot-name">${def ? def.shortName : '비어있음'}</span>
              <span class="inv-qslot-qty">${def ? `x${qty}` : '슬롯'}</span>
            </div>
          </div>`;
      })
      .join('');

    const ownedList = Object.entries(save.consumables || {})
      .filter(([id, qty]) => qty > 0 && CONSUMABLE_ITEMS[id])
      .filter(([id]) => uiState.consFilter === 'all' || CONSUMABLE_ITEMS[id].category === uiState.consFilter);

    const minCells = 20;
    const totalCells = Math.max(minCells, Math.ceil(ownedList.length / 5) * 5);
    let gridHtml = '';
    for (let i = 0; i < totalCells; i++) {
      const entry = ownedList[i];
      if (entry) {
        const [cid, qty] = entry;
        const qIdx = qSlots.indexOf(cid);
        gridHtml += renderConsumableCell(cid, qty, qIdx);
      } else {
        gridHtml += `<div class="rpg-slot empty-slot"></div>`;
      }
    }

    const chips = [
      { id: 'all', label: '전체' },
      { id: 'hp', label: '체력' },
      { id: 'mp', label: '마나' },
      { id: 'buff', label: '능력치' },
      { id: 'booster', label: '부스터' },
      { id: 'box', label: '상자' }
    ];

    return `
      <div class="inv-right-header">
        <span>🧪 소모품 (포션 장착 · 즉시 사용 · 선물상자 개봉)</span>
        <span class="inv-cap-count">${ownedList.length}종</span>
      </div>
      <div class="inv-right-body">
        <div style="font-size:10.5px;color:#7dd3fc;font-weight:800">전투 퀵슬롯 (터치 시 장착 해제)</div>
        <div class="inv-qslot-strip">${quickBarHtml}</div>
        <div class="cons-filter-row">
          ${chips.map((c) => `<button class="cons-chip ${uiState.consFilter === c.id ? 'active' : ''}" data-cfilter="${c.id}">${c.label}</button>`).join('')}
        </div>
        <div class="inv-grid-5">${gridHtml}</div>
      </div>`;
  }

  // 2.5 PETS TAB (View & Equip/Unequip Owned Pets)
  if (uiState.sideMode === 'pets') {
    ensurePetsSave(save);
    const eq = getEquippedPetBonuses(save);
    const ownedIds = Object.keys(save.pets || {}).filter((pid) => PET_CATALOG[pid]);
    ownedIds.sort((a, b) => {
      const ia = PET_RARITY_ORDER.indexOf(PET_CATALOG[a].rarityId);
      const ib = PET_RARITY_ORDER.indexOf(PET_CATALOG[b].rarityId);
      return ib - ia;
    });

    const eqCardHtml = eq.pet
      ? `<div class="inv-pet-eq-card">
           <div class="inv-pet-eq-left">
             <div class="inv-pet-icon rarity-${eq.pet.rarityId}">${eq.pet.icon}</div>
             <div class="inv-pet-meta">
               <h4 class="text-${eq.pet.rarityId}">동행중: ${eq.pet.name} ${renderElementBadge(eq.pet.element, true)} ${eq.dupLv > 0 ? `<span class="inv-pet-dup">+${eq.dupLv}</span>` : ''}</h4>
               <div class="pet-eff">${formatPetEffectSummary(eq.pet, eq.dupLv)}</div>
             </div>
           </div>
           <button class="mini-pill-btn" id="inv-pet-unequip">해제</button>
         </div>`
      : `<div style="background:rgba(15,23,42,0.7);border:1px dashed #475569;border-radius:8px;padding:9px;text-align:center;font-size:11px;color:#94a3b8">
           동행 중인 펫이 없습니다. 아래 보유 펫에서 <strong>장착</strong>을 눌러보세요!
         </div>`;

    const listHtml = ownedIds.length === 0
      ? `<div style="text-align:center;padding:24px 10px;color:#94a3b8;font-size:11.5px;line-height:1.5">
           보유한 펫이 없습니다.<br/>상점 [🐾 펫 뽑기]에서 루비로 펫을 소환해 보세요!
         </div>`
      : ownedIds.map((pid) => {
          const pet = PET_CATALOG[pid];
          const dupLv = save.pets[pid]?.dup || 0;
          const rar = RARITIES[pet.rarityId] || RARITIES.common;
          const isEq = save.equippedPetId === pid;
          return `
            <div class="inv-pet-row rarity-${pet.rarityId} ${isEq ? 'equipped' : ''}">
              <div class="inv-pet-eq-left">
                <div class="inv-pet-icon rarity-${pet.rarityId}">${pet.icon}</div>
                <div class="inv-pet-meta">
                  <h4>
                    <span class="text-${pet.rarityId}">[${rar.name}] ${pet.name}</span> ${renderElementBadge(pet.element, true)}
                    ${dupLv > 0 ? `<span class="inv-pet-dup">+${dupLv}/${MAX_PET_DUP}</span>` : ''}
                  </h4>
                  <div class="pet-eff">${formatPetEffectSummary(pet, dupLv)}</div>
                  <div class="pet-desc">${pet.desc}</div>
                </div>
              </div>
              <button class="inv-pet-btn ${isEq ? 'active' : ''}" data-inv-equip-pet="${pid}">
                ${isEq ? '동행중 ✔' : '장착'}
              </button>
            </div>`;
        }).join('');

    return `
      <div class="inv-right-header">
        <span>🐾 보유 펫 (${ownedIds.length} / ${Object.keys(PET_CATALOG).length}종)</span>
        <button class="mini-pill-btn" id="inv-goto-pet-shop">🎲 펫 뽑기 ›</button>
      </div>
      <div class="inv-right-body">
        ${eqCardHtml}
        <div class="inv-pet-list">${listHtml}</div>
      </div>`;
  }

  // 3. EQUIPMENT BAG / STORAGE / SALVAGE
  const isStorage = uiState.sideMode === 'storage';
  const isSalvage = uiState.sideMode === 'salvage';
  const sourceArr = isStorage ? save.storage : save.bag;
  const maxCap = isStorage ? (save.storageCapacity || 60) : (save.bagCapacity || 60);

  const filtered = sourceArr.filter((it) => {
    const matchRar = uiState.rarityFilter === 'all' || it.rarityId === uiState.rarityFilter;
    const matchSlot = uiState.slotFilter === 'all' || it.slot === uiState.slotFilter;
    return matchRar && matchSlot;
  });

  // Render exact expanded capacity slots (60 -> 70 -> ... -> 100) when unfiltered so expansion is immediately visible!
  const isFiltered = uiState.rarityFilter !== 'all' || uiState.slotFilter !== 'all';
  const targetCells = isFiltered ? Math.max(25, filtered.length) : Math.max(maxCap, filtered.length);
  const totalCells = Math.ceil(targetCells / 5) * 5;
  let gridHtml = '';
  for (let i = 0; i < totalCells; i++) {
    const item = filtered[i] || null;
    if (item) {
      const sel = isSalvage && uiState.selectedSalvage.has(item.uid);
      gridHtml += renderSlotCell(item, '', charLv, `data-griduid="${item.uid}"`, sel);
    } else {
      gridHtml += `<div class="rpg-slot empty-slot"></div>`;
    }
  }

  const rarityOpts = `<option value="all">전체 등급</option>` + RARITY_ORDER
    .map((rid) => `<option value="${rid}" ${uiState.rarityFilter === rid ? 'selected' : ''}>${RARITIES[rid].name}</option>`)
    .join('');

  const slotOpts = `<option value="all">전체 부위 (무기 포함)</option>` + EQUIP_SLOTS
    .map((s) => `<option value="${s.id}" ${uiState.slotFilter === s.id ? 'selected' : ''}>${s.name}</option>`)
    .join('');

  const salvageBarHtml = isSalvage
    ? `<div class="inv-salvage-bar">
         <button class="sao-btn orange" id="inv-salvage-selected">선택 분해 (${uiState.selectedSalvage.size}개)</button>
         <button class="sao-btn danger" id="inv-salvage-junk">초라한~일반 일괄분해</button>
       </div>`
    : '';

  const headerTitle = isStorage
    ? '📦 창고 보관 장비'
    : isSalvage
      ? '🔥 장비 분해 (터치하여 다중 선택)'
      : '🎒 던전 장비 (무기 · 방어구 · 목걸이 · 반지)';

  return `
    <div class="inv-right-header">
      <span>${headerTitle}</span>
      <span class="inv-cap-count">${sourceArr.length}/${isStorage ? (save.storageCapacity || 60) : (save.bagCapacity || 60)}</span>
    </div>
    <div class="inv-right-body">
      <div class="inv-filter-bar">
        <select class="inv-select" id="inv-filter-rarity">${rarityOpts}</select>
        <select class="inv-select" id="inv-filter-slot">${slotOpts}</select>
      </div>
      ${salvageBarHtml}
      <div class="inv-grid-5">${gridHtml}</div>
    </div>`;
}

// --- Consumable Detail Popup (Equip to Quickslot 1/2/3, Use Now, or Open Gift Box) ---
function buildConsumableDetailOverlay(save, itemId) {
  const def = CONSUMABLE_ITEMS[itemId];
  if (!def) return '';
  const rar = RARITIES[def.rarityId] || RARITIES.common;
  const qty = getConsumableCount(save, itemId);
  const qSlots = save.quickSlots || [null, null, null];
  const catLabel = { hp: '체력 포션', mp: '마나 포션', buff: '일시적 능력치 포션', booster: '성장/부스터 포션', box: '선물상자' }[def.category] || '소모품';

  let actionArea = '';
  if (def.category === 'box') {
    actionArea = `
      <div class="inv-detail-actions">
        <button class="sao-btn orange" id="cons-open-one">🎁 1개 개봉</button>
        <button class="sao-btn cyan" id="cons-open-all" ${qty <= 1 ? 'disabled' : ''}>🎁 모두 개봉 (${qty}개)</button>
      </div>`;
  } else if (def.category === 'booster') {
    actionArea = `
      <button class="sao-btn orange full" style="padding:9px" id="cons-use-now">✨ 즉시 사용하기 (보유 ${qty}개)</button>
    `;
  } else {
    actionArea = `
      <div style="font-size:10.5px;color:#7dd3fc;font-weight:800;margin-bottom:4px">전투 퀵슬롯 장착</div>
      <div class="cons-qassign-row">
        <button class="cons-qassign-btn ${qSlots[0] === itemId ? 'active' : ''}" data-qassign="0">1번 슬롯</button>
        <button class="cons-qassign-btn ${qSlots[1] === itemId ? 'active' : ''}" data-qassign="1">2번 슬롯</button>
        <button class="cons-qassign-btn ${qSlots[2] === itemId ? 'active' : ''}" data-qassign="2">3번 슬롯</button>
      </div>
      <div class="cons-town-hint">💡 대기실에서는 항상 풀피이므로, 전투 중 퀵슬롯(1·2·3)으로 사용합니다.</div>
    `;
  }

  return `
    <div class="inv-detail-overlay" id="inv-detail-backdrop">
      <div class="inv-detail-card rarity-${def.rarityId}">
        <div class="inv-detail-head">
          <div class="inv-detail-icon-box">${renderConsumableCell(itemId, qty, qSlots.indexOf(itemId))}</div>
          <div class="inv-detail-title">
            <h4 class="text-${def.rarityId}">[${rar.name}] ${def.name}</h4>
            <div class="inv-detail-sub">${catLabel} · 보유 ${qty}개</div>
          </div>
        </div>
        <div class="inv-detail-body">
          <div>${def.desc}</div>
          ${def.cd ? `<div style="color:#94a3b8;font-size:10.5px;margin-top:3px">사용 쿨타임: ${def.cd}초</div>` : ''}
        </div>
        ${actionArea}
        <button class="sao-btn full" style="background:#334155;margin-top:7px;padding:7px" id="det-close">닫기</button>
      </div>
    </div>`;
}

// --- Gift Box Opening Result Overlay ---
function buildBoxRewardOverlay(res) {
  const consMap = {};
  res.consumables.forEach((c) => { consMap[c.itemId] = (consMap[c.itemId] || 0) + c.qty; });
  const consRows = Object.entries(consMap)
    .map(([cid, qty]) => {
      const d = CONSUMABLE_ITEMS[cid];
      return `<div class="box-reward-pill">${d.icon} <strong class="text-${d.rarityId}">${d.name}</strong> x${qty}</div>`;
    })
    .join('');

  const gearRows = res.gear
    .map((item) => {
      const rar = RARITIES[item.rarityId];
      const setObj = GEAR_SETS[item.setId];
      const eff = ctx.getEffectiveItemValues(item);
      const statLine = item.slot === 'weapon' ? `물공 ${eff.patk} / 마공 ${eff.matk}` : `HP +${eff.hp} / 방어 +${eff.def}`;
      return `
        <div class="box-reward-pill rarity-${item.rarityId}" style="border-width:1.5px">
          <strong class="text-${item.rarityId}">[${rar.name} Lv.${item.itemLevel}] ${item.name}</strong>
          <div style="font-size:10px;color:#cbd5e1;margin-top:2px">${statLine} · ${setObj ? setObj.name : ''}</div>
        </div>`;
    })
    .join('');

  return `
    <div class="inv-detail-overlay" id="inv-detail-backdrop">
      <div class="inv-detail-card" style="border-color:#fbbf24">
        <h4 style="color:#fde047;font-size:15px;text-align:center;margin-bottom:6px">🎁 ${res.boxName} x${res.openedCount} 개봉!</h4>
        <div class="inv-detail-body">
          <div style="text-align:center;font-weight:800;margin-bottom:4px">
            💰 콜 +${res.col.toLocaleString()} &nbsp;|&nbsp; 💎 강화석 +${res.stone}
          </div>
          <div class="box-reward-list">
            ${gearRows}
            ${consRows}
          </div>
        </div>
        <button class="sao-btn cyan full" style="margin-top:4px;padding:9px" id="det-close">확인 (가방에 자동 보관됨)</button>
      </div>
    </div>`;
}

// --- Equipment Detail Popup ---
function buildItemDetailOverlay(save, target, charLv) {
  const { item, source } = target;
  const rar = RARITIES[item.rarityId] || RARITIES.common;
  const setObj = GEAR_SETS[item.setId];
  const slotMeta = EQUIP_SLOTS.find((s) => s.id === item.slot) || { name: '장비' };
  const eff = ctx.getEffectiveItemValues(item);
  const curEquipped = save.equipped[item.slot];
  const curEff = curEquipped ? ctx.getEffectiveItemValues(curEquipped) : { patk: 0, matk: 0, hp: 0, def: 0 };
  const reqLv = item.itemLevel || 1;
  const lvLocked = reqLv > charLv;

  const diffTag = (a, b) => {
    if (source === 'equipped') return '';
    const d = a - b;
    if (d > 0) return ` <span class="inv-diff-pos">(+${d})</span>`;
    if (d < 0) return ` <span class="inv-diff-neg">(${d})</span>`;
    return '';
  };

  const mainLines =
    item.slot === 'weapon'
      ? `<div style="margin-bottom:4px">무기 속성: ${renderElementBadge(item.element)} <small style="color:#94a3b8">${getElementHintText(item.element)}</small></div>
         <div>물리공격력: <strong>${eff.patk}</strong>${diffTag(eff.patk, curEff.patk)}</div>
         <div>마법공격력: <strong>${eff.matk}</strong>${diffTag(eff.matk, curEff.matk)}</div>`
      : `<div>최대 체력: <strong>+${eff.hp}</strong>${diffTag(eff.hp, curEff.hp)}</div>
         <div>방어력: <strong>+${eff.def}</strong>${diffTag(eff.def, curEff.def)}</div>`;

  let actionBtns = '';
  if (source === 'equipped') {
    actionBtns = `
      <button class="sao-btn orange" id="det-forge">🔨 대장간 강화</button>
      ${item.slot !== 'weapon' ? '<button class="sao-btn cyan" id="det-unequip">해제 (가방으로)</button>' : '<button class="sao-btn disabled" disabled>무기 해제 불가</button>'}
    `;
  } else if (source === 'bag') {
    actionBtns = `
      <button class="sao-btn ${lvLocked ? 'disabled' : 'cyan'}" id="det-equip" ${lvLocked ? 'disabled' : ''}>
        ${lvLocked ? `🔒 Lv.${reqLv} 필요` : '✨ 장착하기'}
      </button>
      <button class="sao-btn orange" id="det-forge">🔨 강화하기</button>
      <button class="sao-btn" style="background:#4338ca" id="det-to-storage">📦 창고 보관</button>
      <button class="sao-btn ${item.locked ? 'disabled' : 'danger'}" id="det-salvage" ${item.locked ? 'disabled' : ''}>${item.locked ? '🔐 잠김 (분해불가)' : `🔥 분해 (+${rar.salvageStone}석)`}</button>
    `;
  } else {
    actionBtns = `
      <button class="sao-btn cyan" id="det-to-bag">🎒 가방으로 꺼내기</button>
      <button class="sao-btn ${item.locked ? 'disabled' : 'danger'}" id="det-salvage" ${item.locked ? 'disabled' : ''}>${item.locked ? '🔐 잠김 (분해불가)' : `🔥 분해 (+${rar.salvageStone}석)`}</button>
    `;
  }

  return `
    <div class="inv-detail-overlay" id="inv-detail-backdrop">
      <div class="inv-detail-card rarity-${item.rarityId}">
        <div class="inv-detail-head-row">
          <div class="inv-detail-head" style="margin-bottom:8px;flex:1;min-width:0">
            <div class="inv-detail-icon-box">${renderSlotCell(item, '', charLv)}</div>
            <div class="inv-detail-title">
              <h4 class="text-${item.rarityId}">[${rar.name}] ${item.plus > 0 ? `+${item.plus} ` : ''}${item.name}</h4>
              <div class="inv-detail-sub">
                ${slotMeta.name} · Lv.${reqLv} · ${item.floor}F
                <span class="inv-trade-pill ${item.tradeable === false ? 'bound' : 'ok'}">${item.tradeable === false ? '귀속' : '거래가능'}</span>
              </div>
            </div>
          </div>
          <button class="inv-lock-btn ${item.locked ? 'locked' : ''}" id="det-toggle-lock">
            ${item.locked ? '🔐 잠금중' : '🔓 잠금'}
          </button>
        </div>
        <div class="inv-detail-body">
          ${mainLines}
          <div>추가 능력치: <strong>${ctx.formatStatBadges(item.stats) || '없음'}</strong></div>
          <div style="color:#7dd3fc;margin-top:4px;font-size:10.5px">세트: ${setObj ? `${setObj.name} (${setObj.tag})` : '없음'}</div>
          ${lvLocked ? `<div class="inv-req-warn">🔒 캐릭터 Lv.${reqLv} 달성 시 장착 가능 (현재 Lv.${charLv})</div>` : ''}
        </div>
        <div class="inv-detail-actions">${actionBtns}</div>
        <button class="sao-btn full" style="background:#334155;margin-top:7px;padding:7px" id="det-close">닫기</button>
      </div>
    </div>`;
}

function bindInventoryEvents(save, charLv) {
  const root = document.getElementById('inv-root');

  const closeBtn = document.getElementById('inv-close-left');
  if (closeBtn) closeBtn.addEventListener('click', () => ctx.closeAllModals());

  root.querySelectorAll('.inv-rail-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      uiState.sideMode = btn.dataset.rail;
      uiState.selectedSalvage.clear();
      uiState.inspectTarget = null;
      uiState.inspectConsId = null;
      uiState.boxRewardResult = null;
      renderInventory();
    });
  });

  root.querySelectorAll('[data-eqslot]').forEach((el) => {
    el.addEventListener('click', () => {
      const item = save.equipped[el.dataset.eqslot];
      if (!item) return ctx.showToast('비어있는 슬롯입니다. 우측 가방에서 장비를 장착하세요.');
      uiState.inspectTarget = { item, source: 'equipped' };
      renderInventory();
    });
  });

  // Preset 1~3 Load & Save Events
  root.querySelectorAll('[data-preset-load]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.dataset.presetLoad);
      ensurePresetsSave(save);
      if (!save.presets[idx]) {
        save.activePresetIdx = idx;
        ctx.persistSave();
        renderInventory();
        ctx.showToast(`📌 프리셋 ${idx + 1} 선택됨! 우측 [💾 저장]을 눌러 현재 세팅을 저장하세요.`);
        return;
      }
      const res = applyPresetToSave(save, idx, charLv);
      if (res.ok) {
        ctx.persistSave();
        ctx.rebuildPlayerMesh();
        ctx.syncPlayerMaxHp();
        ctx.updateHud();
        renderInventory();
        const extra = res.missingCount > 0 ? ` (미보유 장비 ${res.missingCount}개 제외)` : '';
        ctx.showToast(`⚡ 프리셋 ${idx + 1} 적용 완료! (${res.elemDef.icon}${res.elemDef.name}${extra})`);
      }
    });
  });

  const presetSaveBtn = document.getElementById('inv-btn-preset-save');
  if (presetSaveBtn) {
    presetSaveBtn.addEventListener('click', () => {
      ensurePresetsSave(save);
      const idx = save.activePresetIdx || 0;
      const curStats = ctx.getPlayerStats();
      saveCurrentToPreset(save, idx, curStats);
      ctx.persistSave();
      renderInventory();
      ctx.showToast(`💾 현재 장비·펫·스킬 세팅을 [프리셋 ${idx + 1}]에 저장했습니다!`);
    });
  }

  const eqPetSlotEl = document.getElementById('inv-eq-pet-slot');
  if (eqPetSlotEl) eqPetSlotEl.addEventListener('click', () => { uiState.sideMode = 'pets'; renderInventory(); });

  const traitBtn = document.getElementById('inv-btn-trait');
  const statsBtn = document.getElementById('inv-btn-stats');
  if (traitBtn) traitBtn.addEventListener('click', () => { uiState.sideMode = 'stats'; renderInventory(); });
  if (statsBtn) statsBtn.addEventListener('click', () => { uiState.sideMode = 'stats'; renderInventory(); });

  const backBag = document.getElementById('inv-back-bag');
  if (backBag) backBag.addEventListener('click', () => { uiState.sideMode = 'bag'; renderInventory(); });

  // Pets Tab Events
  const gotoPetShop = document.getElementById('inv-goto-pet-shop');
  if (gotoPetShop) {
    gotoPetShop.addEventListener('click', () => {
      if (ctx.openShopForPets) ctx.openShopForPets();
    });
  }

  const petUnequipBtn = document.getElementById('inv-pet-unequip');
  if (petUnequipBtn) {
    petUnequipBtn.addEventListener('click', () => {
      save.equippedPetId = null;
      ctx.syncPlayerMaxHp();
      ctx.persistSave(); ctx.updateHud(); renderInventory();
      ctx.showToast('🐾 펫 동행이 해제되었습니다.');
    });
  }

  root.querySelectorAll('[data-inv-equip-pet]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const pid = btn.dataset.invEquipPet;
      if (save.equippedPetId === pid) {
        save.equippedPetId = null;
        ctx.showToast(`🐾 [${PET_CATALOG[pid].name}] 동행 해제`);
      } else {
        save.equippedPetId = pid;
        ctx.showToast(`🐾 [${PET_CATALOG[pid].name}] 장착 완료! 능력치가 즉시 적용됩니다.`);
      }
      ctx.syncPlayerMaxHp();
      ctx.persistSave(); ctx.updateHud(); renderInventory();
    });
  });

  // Consumables Tab Events
  root.querySelectorAll('.cons-chip').forEach((btn) => {
    btn.addEventListener('click', () => { uiState.consFilter = btn.dataset.cfilter; renderInventory(); });
  });

  root.querySelectorAll('[data-qcard]').forEach((el) => {
    el.addEventListener('click', () => {
      const idx = Number(el.dataset.qcard);
      if (save.quickSlots && save.quickSlots[idx]) {
        const removed = CONSUMABLE_ITEMS[save.quickSlots[idx]];
        save.quickSlots[idx] = null;
        ctx.persistSave(); ctx.updateHud(); renderInventory();
        ctx.showToast(`🔓 Q${idx + 1} 퀵슬롯에서 [${removed ? removed.name : '포션'}] 해제됨`);
      } else {
        ctx.showToast('아래 소모품 아이콘을 눌러 퀵슬롯에 장착하세요!');
      }
    });
  });

  root.querySelectorAll('[data-consid]').forEach((el) => {
    el.addEventListener('click', () => {
      uiState.inspectConsId = el.dataset.consid;
      renderInventory();
    });
  });

  // Equipment Filters & Grid Events
  const rarSel = document.getElementById('inv-filter-rarity');
  if (rarSel) rarSel.addEventListener('change', (e) => { uiState.rarityFilter = e.target.value; renderInventory(); });
  const slotSel = document.getElementById('inv-filter-slot');
  if (slotSel) slotSel.addEventListener('change', (e) => { uiState.slotFilter = e.target.value; renderInventory(); });

  root.querySelectorAll('[data-griduid]').forEach((el) => {
    el.addEventListener('click', () => {
      const uid = el.dataset.griduid;
      if (uiState.sideMode === 'salvage') {
        const targetIt = save.bag.find((x) => x.uid === uid);
        if (targetIt && targetIt.locked) {
          return ctx.showToast('🔐 잠긴 장비는 분해할 수 없습니다! 가방에서 잠금을 해제하세요.');
        }
        if (uiState.selectedSalvage.has(uid)) uiState.selectedSalvage.delete(uid);
        else uiState.selectedSalvage.add(uid);
        renderInventory();
        return;
      }
      const source = uiState.sideMode === 'storage' ? 'storage' : 'bag';
      const arr = source === 'storage' ? save.storage : save.bag;
      const item = arr.find((x) => x.uid === uid);
      if (item) { uiState.inspectTarget = { item, source }; renderInventory(); }
    });
  });

  // Salvage Events
  const salvSelBtn = document.getElementById('inv-salvage-selected');
  if (salvSelBtn) {
    salvSelBtn.addEventListener('click', () => {
      if (uiState.selectedSalvage.size === 0) return ctx.showToast('분해할 장비를 먼저 터치해 선택하세요.');
      let count = 0, colGain = 0, stoneGain = 0;
      save.bag = save.bag.filter((it) => {
        if (uiState.selectedSalvage.has(it.uid) && !it.locked) {
          const r = RARITIES[it.rarityId];
          count++; colGain += r.salvageCol; stoneGain += r.salvageStone;
          return false;
        }
        return true;
      });
      uiState.selectedSalvage.clear();
      save.col += colGain; save.stone += stoneGain;
      ctx.persistSave(); ctx.updateHud(); renderInventory();
      ctx.showToast(`🔥 선택 장비 ${count}개 분해! (+${colGain} Col, 강화석 +${stoneGain})`);
    });
  }

  const salvJunkBtn = document.getElementById('inv-salvage-junk');
  if (salvJunkBtn) {
    salvJunkBtn.addEventListener('click', () => {
      let count = 0, skippedLocked = 0, colGain = 0, stoneGain = 0;
      save.bag = save.bag.filter((it) => {
        if (it.rarityId === 'shabby' || it.rarityId === 'common') {
          if (it.locked) { skippedLocked++; return true; }
          const r = RARITIES[it.rarityId];
          count++; colGain += r.salvageCol; stoneGain += r.salvageStone;
          return false;
        }
        return true;
      });
      if (count === 0) {
        return ctx.showToast(skippedLocked > 0 ? `🔐 잠긴 장비 ${skippedLocked}개 보호됨 (분해 대상 없음)` : '분해할 초라한~일반 장비가 없습니다.');
      }
      save.col += colGain; save.stone += stoneGain;
      ctx.persistSave(); ctx.updateHud(); renderInventory();
      const lockNote = skippedLocked > 0 ? ` · 🔐${skippedLocked}개 보호` : '';
      ctx.showToast(`♻️ 초라한~일반 ${count}개 일괄분해! (+${colGain} Col, 강화석 +${stoneGain}${lockNote})`);
    });
  }

  // Stats Events
  root.querySelectorAll('.stat-step-btn.plus').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (save.statPoints <= 0) return ctx.showToast('❌ 잔여 특성 포인트가 부족합니다. 레벨업을 하세요!');
      save.allocStats[btn.dataset.stat]++; save.statPoints--;
      ctx.persistSave(); ctx.syncPlayerMaxHp(); ctx.updateHud(); renderInventory();
    });
  });

  root.querySelectorAll('.stat-step-btn.minus').forEach((btn) => {
    btn.addEventListener('click', () => {
      const k = btn.dataset.stat;
      if ((save.allocStats[k] || 0) <= 0) return;
      save.allocStats[k]--; save.statPoints++;
      ctx.persistSave(); ctx.syncPlayerMaxHp(); ctx.updateHud(); renderInventory();
    });
  });

  const resetStatBtn = document.getElementById('inv-reset-stats');
  if (resetStatBtn) {
    resetStatBtn.addEventListener('click', () => {
      let refunded = 0;
      Object.keys(save.allocStats).forEach((k) => { refunded += save.allocStats[k] || 0; save.allocStats[k] = 0; });
      save.statPoints += refunded;
      ctx.persistSave(); ctx.syncPlayerMaxHp(); ctx.updateHud(); renderInventory();
      ctx.showToast(`🔄 특성 포인트 ${refunded} pt 초기화 완료!`);
    });
  }

  // Common Overlay Close
  const closeOverlay = () => {
    uiState.inspectTarget = null;
    uiState.inspectConsId = null;
    uiState.boxRewardResult = null;
    renderInventory();
  };
  const backdrop = document.getElementById('inv-detail-backdrop');
  if (backdrop) backdrop.addEventListener('click', (e) => { if (e.target === backdrop) closeOverlay(); });
  const btnClose = document.getElementById('det-close');
  if (btnClose) btnClose.addEventListener('click', closeOverlay);

  // Consumable Detail Popup Actions
  if (uiState.inspectConsId) {
    const cid = uiState.inspectConsId;
    const def = CONSUMABLE_ITEMS[cid];

    root.querySelectorAll('[data-qassign]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const slotIdx = Number(btn.dataset.qassign);
        if (!Array.isArray(save.quickSlots)) save.quickSlots = [null, null, null];
        // Prevent duplicate in another quickslot by swapping
        const existingIdx = save.quickSlots.indexOf(cid);
        if (existingIdx !== -1 && existingIdx !== slotIdx) {
          save.quickSlots[existingIdx] = save.quickSlots[slotIdx];
        }
        save.quickSlots[slotIdx] = cid;
        ctx.persistSave(); ctx.updateHud(); renderInventory();
        ctx.showToast(`✅ [${def.name}] → 전투 Q${slotIdx + 1} 슬롯 장착!`);
      });
    });

    const useNowBtn = document.getElementById('cons-use-now');
    if (useNowBtn) {
      useNowBtn.addEventListener('click', () => {
        if (ctx.useConsumableNow) {
          const ok = ctx.useConsumableNow(cid);
          if (ok) {
            if (getConsumableCount(save, cid) <= 0) uiState.inspectConsId = null;
            renderInventory();
          }
        }
      });
    }

    const doOpenBoxes = (count) => {
      const agg = { boxName: def.name, openedCount: 0, col: 0, stone: 0, consumables: [], gear: [] };
      for (let i = 0; i < count; i++) {
        const res = openGiftBoxItem(cid, save, ctx.generateLootItem);
        if (!res) break;
        agg.openedCount++;
        agg.col += res.col;
        agg.stone += res.stone;
        agg.consumables.push(...res.consumables);
        agg.gear.push(...res.gear);
      }
      if (agg.openedCount > 0) {
        uiState.inspectConsId = null;
        uiState.boxRewardResult = agg;
        ctx.persistSave(); ctx.updateHud(); renderInventory();
      }
    };

    const openOneBtn = document.getElementById('cons-open-one');
    if (openOneBtn) openOneBtn.addEventListener('click', () => doOpenBoxes(1));
    const openAllBtn = document.getElementById('cons-open-all');
    if (openAllBtn) openAllBtn.addEventListener('click', () => doOpenBoxes(getConsumableCount(save, cid)));
  }

  // Equipment Detail Popup Actions
  if (uiState.inspectTarget) {
    const { item, source } = uiState.inspectTarget;

    const btnEquip = document.getElementById('det-equip');
    if (btnEquip) {
      btnEquip.addEventListener('click', () => {
        const reqLv = item.itemLevel || 1;
        if (reqLv > charLv) return ctx.showToast(`🔒 Lv.${reqLv} 이상부터 장착할 수 있습니다! (현재 Lv.${charLv})`);
        if (item.slot === 'weapon' && !JOB_CLASSES[save.jobId].allowedWeapons.includes(item.weaponTypeId)) {
          return ctx.showToast('❌ 현재 직업으로 장착할 수 없는 무기입니다.');
        }
        const idx = save.bag.findIndex((x) => x.uid === item.uid);
        if (idx === -1) return;
        save.bag.splice(idx, 1);
        const prev = save.equipped[item.slot];
        if (prev) save.bag.unshift(prev);
        save.equipped[item.slot] = item;
        uiState.inspectTarget = null;
        ctx.persistSave(); ctx.rebuildPlayerMesh(); ctx.syncPlayerMaxHp(); ctx.updateHud(); renderInventory();
        ctx.showToast(`✨ [${RARITIES[item.rarityId].name} Lv.${reqLv}] ${item.name} 장착!`);
      });
    }

    const btnUnequip = document.getElementById('det-unequip');
    if (btnUnequip) {
      btnUnequip.addEventListener('click', () => {
        save.bag.unshift(item); save.equipped[item.slot] = null;
        uiState.inspectTarget = null;
        ctx.persistSave(); ctx.syncPlayerMaxHp(); ctx.updateHud(); renderInventory();
        ctx.showToast(`🎒 [${item.name}] 장착 해제됨`);
      });
    }

    const btnForge = document.getElementById('det-forge');
    if (btnForge) btnForge.addEventListener('click', () => { uiState.inspectTarget = null; ctx.openForgeForItem(item.uid); });

    const btnToStorage = document.getElementById('det-to-storage');
    if (btnToStorage) {
      btnToStorage.addEventListener('click', () => {
        const idx = save.bag.findIndex((x) => x.uid === item.uid);
        if (idx !== -1) {
          save.bag.splice(idx, 1); save.storage.unshift(item);
          uiState.inspectTarget = null; ctx.persistSave(); renderInventory();
          ctx.showToast(`📦 [${item.name}] 창고에 보관됨`);
        }
      });
    }

    const btnToBag = document.getElementById('det-to-bag');
    if (btnToBag) {
      btnToBag.addEventListener('click', () => {
        const idx = save.storage.findIndex((x) => x.uid === item.uid);
        if (idx !== -1) {
          save.storage.splice(idx, 1); save.bag.unshift(item);
          uiState.inspectTarget = null; ctx.persistSave(); renderInventory();
          ctx.showToast(`🎒 [${item.name}] 가방으로 이동됨`);
        }
      });
    }

    const btnToggleLock = document.getElementById('det-toggle-lock');
    if (btnToggleLock) {
      btnToggleLock.addEventListener('click', () => {
        const nowLocked = toggleItemLock(item);
        if (nowLocked) uiState.selectedSalvage.delete(item.uid);
        ctx.persistSave();
        renderInventory();
        ctx.showToast(nowLocked ? `🔐 [${item.name}] 잠금 설정 (분해 방지)` : `🔓 [${item.name}] 잠금 해제`);
      });
    }

    const btnSalvage = document.getElementById('det-salvage');
    if (btnSalvage) {
      btnSalvage.addEventListener('click', () => {
        if (item.locked) return ctx.showToast('🔐 잠긴 장비는 분해할 수 없습니다!');
        const arr = source === 'storage' ? save.storage : save.bag;
        const idx = arr.findIndex((x) => x.uid === item.uid);
        if (idx !== -1) {
          arr.splice(idx, 1);
          const r = RARITIES[item.rarityId];
          save.col += r.salvageCol; save.stone += r.salvageStone;
          uiState.inspectTarget = null; ctx.persistSave(); ctx.updateHud(); renderInventory();
          ctx.showToast(`🔥 [${item.name}] 분해 (+${r.salvageCol} Col, 강화석 +${r.salvageStone})`);
        }
      });
    }
  }
}
