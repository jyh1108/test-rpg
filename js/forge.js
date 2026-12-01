import {
  RARITIES,
  RARITY_ORDER,
  EQUIP_SLOTS,
  GEAR_SETS,
  WEAPON_TYPES
} from './data.js';
import {
  CRAFT_MATERIALS,
  CRAFT_MATERIAL_ORDER,
  CRAFT_RARITY_RATES,
  getMaterialForFloor,
  ensureMaterialsSave,
  getMaterialCount,
  consumeMaterial,
  getCraftRecipesForFloor
} from './materials.js';
import { getElementDef, renderElementBadge } from './elements.js';

let ctx = null;

const uiState = {
  mode: 'enhance',       // 'enhance' | 'craft'
  craftFloor: 1,         // Selected floor tier (1~5) for crafting
  catFilter: 'all',      // 'all' | 'weapon' | 'armor' | 'acc'
  srcFilter: 'all',      // 'all' | 'equipped' | 'bag' | 'storage'
  hideUnequipped: false,
  selectedUid: null,     // Starts null (NO auto-selection)
  showRateModal: false,
  craftedResult: null,   // Newly crafted item for showcase modal
  useScroll: false,
  lastAnim: null         // 'ok' | 'fail' | null
};

const STAT_KR = { str: '힘', vit: '활력', agi: '민첩', dex: '재주', res: '수완', wil: '의지' };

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

function getEnhanceInfo(item) {
  const plus = item.plus || 0;
  const costCol = 100 + plus * 60;
  const costStone = 1 + Math.floor(plus / 3);
  const baseRate = plus < 3 ? 100 : Math.max(25, 90 - plus * 7);
  const pity = item.pity || 0;
  const finalRate = Math.min(100, baseRate + pity);
  return { plus, costCol, costStone, baseRate, pity, finalRate };
}

function collectAllItems(save) {
  const list = [];
  EQUIP_SLOTS.forEach((s) => {
    const it = save.equipped?.[s.id];
    if (it) list.push({ item: it, source: 'equipped', sourceLabel: '착용' });
  });
  (save.bag || []).forEach((it) => {
    if (it) list.push({ item: it, source: 'bag', sourceLabel: '가방' });
  });
  (save.storage || []).forEach((it) => {
    if (it) list.push({ item: it, source: 'storage', sourceLabel: '창고' });
  });
  return list;
}

export function initForgeUI(callbacks) {
  ctx = callbacks;
}

export function openForgeModal(targetUid = null) {
  if (!ctx) return;
  const save = ctx.getSave();
  ensureMaterialsSave(save);
  uiState.mode = 'enhance';
  uiState.craftFloor = Math.min(5, Math.max(1, save.unlockedFloor || 1));
  uiState.showRateModal = false;
  uiState.craftedResult = null;
  uiState.lastAnim = null;
  uiState.selectedUid = targetUid || null;
  renderForge();
  document.getElementById('modal-forge').classList.remove('hidden');
}

function renderForge(scrollToTop = false) {
  const root = document.getElementById('forge-root');
  if (!root || !ctx) return;

  const save = ctx.getSave();
  ensureMaterialsSave(save);
  const allItems = collectAllItems(save);

  const filtered = allItems.filter(({ item, source }) => {
    if (uiState.hideUnequipped && source !== 'equipped') return false;
    if (uiState.srcFilter !== 'all' && source !== uiState.srcFilter) return false;
    if (uiState.catFilter !== 'all') {
      const slotMeta = EQUIP_SLOTS.find((s) => s.id === item.slot);
      if (!slotMeta || slotMeta.group !== uiState.catFilter) return false;
    }
    return true;
  });

  const selectedEntry = uiState.selectedUid
    ? (allItems.find((e) => e.item.uid === uiState.selectedUid) || null)
    : null;
  if (!selectedEntry) uiState.selectedUid = null;

  const isCraft = uiState.mode === 'craft';
  const centerHtml = isCraft
    ? buildCraftCenterHtml(save)
    : buildEnhanceCenterHtml(save, selectedEntry);

  const rightPanelHtml = isCraft
    ? ''
    : `<div class="fg-right-panel">${buildRightGridHtml(allItems.length, filtered, selectedEntry)}</div>`;

  let overlayHtml = '';
  if (uiState.craftedResult) overlayHtml = buildCraftedResultOverlay(uiState.craftedResult);
  else if (uiState.showRateModal) overlayHtml = buildRateInfoOverlay();

  root.innerHTML = `
    <div class="fg-topbar">
      <div class="fg-top-left">
        <button class="fg-back-btn" id="fg-close-btn" title="닫기">←</button>
        <span class="fg-title">🔨 리즈벳의 대장간</span>
      </div>
      <div class="fg-top-right">
        <div class="fg-curr-pill"><span>COL</span><strong>${save.col.toLocaleString()}</strong></div>
        <div class="fg-curr-pill"><span>💎</span><strong>${save.stone}</strong></div>
        <button class="inv-close-red" id="fg-close-x">✕</button>
      </div>
    </div>

    <div class="fg-body ${isCraft ? 'craft-layout' : ''}" id="fg-scroll-body">
      <div class="fg-left-menu">
        <button class="fg-mode-btn ${uiState.mode === 'enhance' ? 'active' : ''}" data-fgmode="enhance">
          <span>🔨</span><span>장비 강화</span>
        </button>
        <button class="fg-mode-btn ${uiState.mode === 'craft' ? 'active' : ''}" data-fgmode="craft">
          <span>⚒️</span><span>장비 제작</span>
        </button>
        <div class="fg-blacksmith-note">
          <strong>대장간 안내</strong>
          • 보스·중간보스 전용 재료로 해당 층 구간 장비를 랜덤 제작하세요.<br/>
          • 강화는 +3까지 100%, 실패 시 파괴 없이 천장 +15% 누적!
        </div>
      </div>

      <div class="fg-center-stage">
        ${centerHtml}
      </div>

      ${rightPanelHtml}
    </div>

    ${overlayHtml}
  `;

  uiState.lastAnim = null;
  bindForgeEvents(save, selectedEntry);

  if (scrollToTop) {
    const bodyEl = document.getElementById('fg-scroll-body');
    if (bodyEl) bodyEl.scrollTo({ top: 0, behavior: 'smooth' });
  }
}

function buildEnhanceCenterHtml(save, entry) {
  if (!entry) {
    return `
      <div class="fg-stage-toprow">
        <span class="fg-source-pill">강화 대상 미선택</span>
        <button class="fg-rate-btn" id="fg-rate-pill">% 확률 정보</button>
      </div>
      <div class="fg-empty-stage">
        <div class="fg-empty-icon">🔨</div>
        <h4>강화할 장비를 선택해 주세요</h4>
        <p>장비 목록(착용 · 가방 · 창고)에서 원하는 장비를 터치하면<br/>이곳에 능력치와 강화 버튼이 표시됩니다.</p>
      </div>`;
  }

  const { item, source, sourceLabel } = entry;
  const rar = RARITIES[item.rarityId] || RARITIES.common;
  const setObj = GEAR_SETS[item.setId];
  const slotMeta = EQUIP_SLOTS.find((s) => s.id === item.slot) || { name: '장비' };
  const info = getEnhanceInfo(item);
  const isMax = info.plus >= 15;

  const curEff = ctx.getEffectiveItemValues(item);
  const nextEff = isMax ? curEff : ctx.getEffectiveItemValues({ ...item, plus: info.plus + 1 });

  const diffSpan = (nextVal, curVal) => {
    const d = nextVal - curVal;
    return !isMax && d > 0 ? `<span class="fg-stat-diff">(+${d})</span>` : '';
  };

  let primaryStatsHtml = '';
  if (item.slot === 'weapon') {
    const wt = WEAPON_TYPES[item.weaponTypeId];
    primaryStatsHtml = `
      <div class="fg-stat-line">
        <span>⚔️ 물리 공격력</span>
        <span>${curEff.patk}${diffSpan(nextEff.patk, curEff.patk)}</span>
      </div>
      <div class="fg-stat-line">
        <span>🔮 마법 공격력</span>
        <span>${curEff.matk}${diffSpan(nextEff.matk, curEff.matk)}</span>
      </div>
      ${curEff.def > 0 ? `<div class="fg-stat-line"><span>🛡️ 방어력</span><span>+${curEff.def}${diffSpan(nextEff.def, curEff.def)}</span></div>` : ''}
      <div class="fg-stat-line" style="font-size:10.5px;color:#94a3b8;font-weight:700">
        <span>무기 유형 · 속성</span>
        <span>${wt ? wt.name : '무기'} · ${renderElementBadge(item.element, true)} · Lv.${item.itemLevel || 1}</span>
      </div>`;
  } else {
    primaryStatsHtml = `
      <div class="fg-stat-line">
        <span>❤️ 최대 체력</span>
        <span>+${curEff.hp}${diffSpan(nextEff.hp, curEff.hp)}</span>
      </div>
      <div class="fg-stat-line">
        <span>🛡️ 방어력</span>
        <span>+${curEff.def}${diffSpan(nextEff.def, curEff.def)}</span>
      </div>
      <div class="fg-stat-line" style="font-size:10.5px;color:#94a3b8;font-weight:700">
        <span>부위 · 요구 레벨</span>
        <span>${slotMeta.name} · Lv.${item.itemLevel || 1}</span>
      </div>`;
  }

  const subEntries = Object.entries(item.stats || {}).filter(([, v]) => v > 0);
  const subLinesHtml = subEntries.length > 0
    ? subEntries.map(([k, v]) => `<div class="fg-sub-line"><span>✦ ${STAT_KR[k] || k}</span><strong>+${v}</strong></div>`).join('')
    : `<div class="fg-sub-line"><span>✦ 추가 능력치</span><strong>없음</strong></div>`;

  const flashCls = uiState.lastAnim === 'ok' ? 'flash-ok' : uiState.lastAnim === 'fail' ? 'flash-fail' : '';
  const scrollsOwned = save.enhanceScrolls || 0;
  if (scrollsOwned <= 0 || info.finalRate >= 100) uiState.useScroll = false;
  const scrollBonus = uiState.useScroll && scrollsOwned > 0 ? 10 : 0;
  const effectiveRate = Math.min(100, info.finalRate + scrollBonus);
  const lackCol = save.col < info.costCol;
  const lackStone = save.stone < info.costStone;
  const canEnhance = !isMax && !lackCol && !lackStone;

  const scrollRowHtml = info.finalRate < 100
    ? `<div class="fg-scroll-row">
         <label><input type="checkbox" id="fg-use-scroll" ${uiState.useScroll ? 'checked' : ''} ${scrollsOwned <= 0 ? 'disabled' : ''} /> 📜 강화 보조 주문서 (+10%)</label>
         <strong>보유 ${scrollsOwned}장</strong>
       </div>`
    : '';

  const actionInner = isMax
    ? `<div class="fg-max-msg">★ 최대 강화 레벨(+15)입니다.</div>`
    : `
      <div class="fg-chance-row">
        <span>강화 성공 확률 (+${info.plus} → +${info.plus + 1})</span>
        <strong>${effectiveRate}% ${info.pity > 0 ? `(천장 +${info.pity}%)` : ''} ${scrollBonus > 0 ? '(주문서 +10%)' : ''}</strong>
      </div>
      <div class="fg-pity-track"><div class="fg-pity-fill" style="width:${effectiveRate}%"></div></div>
      ${scrollRowHtml}
      <div class="fg-cost-row">
        <span class="${lackCol ? 'lack' : ''}">💰 ${info.costCol.toLocaleString()} Col</span>
        <span class="${lackStone ? 'lack' : ''}">💎 강화석 ${info.costStone}개</span>
      </div>
      <button class="fg-enhance-btn" id="fg-do-enhance" ${canEnhance ? '' : 'disabled'}>
        ${lackCol || lackStone ? '재료 부족' : `🔨 강화하기 (+${info.plus + 1})`}
      </button>`;

  return `
    <div class="fg-stage-toprow">
      <div class="fg-stage-top-left">
        <span class="fg-source-pill ${source}">위치: ${sourceLabel}</span>
        <button class="fg-deselect-btn" id="fg-deselect">선택 해제</button>
      </div>
      <button class="fg-rate-btn" id="fg-rate-pill">% 확률 정보</button>
    </div>

    <div class="fg-stat-card">
      <div class="fg-stat-primary">${primaryStatsHtml}</div>
      <div class="fg-stat-secondary">
        ${subLinesHtml}
        <div class="fg-sub-set">
          <span>세트 효과</span>
          <span>${setObj ? `${setObj.name} (${item.floor}F)` : '없음'}</span>
        </div>
      </div>
    </div>

    <div class="fg-pedestal-wrap">
      <div class="fg-pedestal-ring ${flashCls}"></div>
      <div class="rpg-slot fg-pedestal-slot rarity-${item.rarityId} ${item.locked ? 'item-locked' : ''}">
        ${item.locked ? '<span class="rpg-badge-itemlock">🔐</span>' : ''}
        ${info.plus > 0 ? `<span class="rpg-badge-plus">+${info.plus}</span>` : ''}
        ${item.slot === 'weapon' ? `<span class="slot-elem-dot">${getElementDef(item.element).icon}</span>` : ''}
        ${getItemSvgIcon(item)}
        <span class="rpg-badge-lv">Lv.${item.itemLevel || 1}</span>
      </div>
    </div>

    <div class="fg-action-box rarity-${item.rarityId}">
      <div class="fg-item-title-bar text-${item.rarityId}">
        [${rar.name}] ${info.plus > 0 ? `+${info.plus} ` : ''}${item.name}
      </div>
      ${actionInner}
    </div>`;
}

// === FLOOR-MATERIAL BASED RANDOM CRAFTING ===
function buildCraftCenterHtml(save) {
  const maxUnlocked = Math.min(5, Math.max(1, save.unlockedFloor || 1));
  if (uiState.craftFloor > maxUnlocked) uiState.craftFloor = maxUnlocked;

  const fl = uiState.craftFloor;
  const mat = getMaterialForFloor(fl);
  const ownedMat = getMaterialCount(save, mat.id);
  const recipes = getCraftRecipesForFloor(fl);

  const floorTabsHtml = CRAFT_MATERIAL_ORDER.map((mid) => {
    const m = CRAFT_MATERIALS[mid];
    const cnt = getMaterialCount(save, mid);
    const locked = m.floor > maxUnlocked;
    return `
      <button class="fg-floor-tab ${m.floor === fl ? 'active' : ''} ${locked ? 'locked' : ''}" data-cfloor="${m.floor}" ${locked ? 'disabled' : ''}>
        <span>${locked ? '🔒' : `${m.floor}F`}</span>
        <span class="fg-floor-tab-icon">${m.icon}</span>
        <span class="fg-floor-tab-cnt">${locked ? '잠김' : `x${cnt}`}</span>
      </button>`;
  }).join('');

  const recipeCardsHtml = recipes.map((r) => {
    const lackMat = ownedMat < r.matQty;
    const lackCol = save.col < r.colCost;
    const canCraft = !lackMat && !lackCol;
    return `
      <div class="fg-craft-card">
        <div class="fg-craft-info">
          <h4>${r.title}</h4>
          <p>${r.desc}</p>
          <div class="fg-craft-cost">
            <span class="${lackMat ? 'lack' : ''}">${mat.icon} ${mat.shortName} ${ownedMat}/${r.matQty}</span>
            <span class="${lackCol ? 'lack' : ''}">💰 ${r.colCost.toLocaleString()} Col</span>
          </div>
        </div>
        <button class="sao-btn ${canCraft ? r.btnClass : 'disabled'} fg-craft-btn" data-craftid="${r.id}" ${canCraft ? '' : 'disabled'}>
          제작
        </button>
      </div>`;
  }).join('');



  return `
    <div class="fg-stage-toprow">
      <span class="fg-source-pill equipped">전용 재료 제작 (Lv.${mat.minLv}~${mat.maxLv} 구간)</span>
      <button class="fg-rate-btn" id="fg-rate-pill">% 제작·강화 확률</button>
    </div>

    <div class="fg-floor-tabs">${floorTabsHtml}</div>

    <div class="fg-mat-banner">
      <div class="fg-mat-banner-left">
        <div class="fg-mat-icon-box rarity-${mat.rarityId}">${mat.icon}</div>
        <div class="fg-mat-banner-info">
          <h4 class="text-${mat.rarityId}">[${fl}층 전용 재료] ${mat.name}</h4>
          <p>${mat.sourceDesc} · Lv.${mat.minLv}~${mat.maxLv} 랜덤 등급 제작</p>
        </div>
      </div>
      <div class="fg-mat-owned-pill">
        <small>보유 수량</small>
        <strong>${ownedMat}개</strong>
      </div>
    </div>

    <div class="fg-craft-grid">
      ${recipeCardsHtml}


    </div>`;
}

function buildCraftedResultOverlay(item) {
  const rar = RARITIES[item.rarityId] || RARITIES.common;
  const setObj = GEAR_SETS[item.setId];
  const slotMeta = EQUIP_SLOTS.find((s) => s.id === item.slot) || { name: '장비' };
  const eff = ctx.getEffectiveItemValues(item);
  const mainStat = item.slot === 'weapon'
    ? `물리공격력 ${eff.patk} · 마법공격력 ${eff.matk}`
    : `최대 체력 +${eff.hp} · 방어력 +${eff.def}`;
  const subTxt = Object.entries(item.stats || {})
    .filter(([, v]) => v > 0)
    .map(([k, v]) => `${STAT_KR[k] || k}+${v}`)
    .join(' · ');

  return `
    <div class="fg-rate-overlay" id="fg-craft-res-backdrop">
      <div class="fg-rate-card rarity-${item.rarityId}">
        <div class="fg-craft-res-head">
          <span class="fg-source-pill equipped">⚒️ 장비 제작 성공!</span>
          <div class="rpg-slot fg-pedestal-slot rarity-${item.rarityId}">
            ${getItemSvgIcon(item)}
            <span class="rpg-badge-lv">Lv.${item.itemLevel || 1}</span>
          </div>
          <h4 class="text-${item.rarityId}" style="font-size:15px">[${rar.name}] ${item.name}</h4>
          <div style="font-size:11px;color:#94a3b8">${slotMeta.name} ${item.slot === 'weapon' ? renderElementBadge(item.element, true) : ''} · 요구 Lv.${item.itemLevel || 1} · ${setObj ? setObj.name : ''}</div>
        </div>
        <div style="background:#0b1120;border:1px solid #334155;border-radius:8px;padding:9px;font-size:11.5px;line-height:1.5;margin-bottom:10px;text-align:center">
          <div><strong>${mainStat}</strong></div>
          <div style="color:#7dd3fc">추가 능력치: ${subTxt || '없음'}</div>
        </div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:7px">
          <button class="sao-btn orange" id="fg-res-go-enhance">🔨 바로 강화하기</button>
          <button class="sao-btn cyan" id="fg-res-close">확인 (가방 보관)</button>
        </div>
      </div>
    </div>`;
}

function buildRightGridHtml(totalCount, filtered, selectedEntry) {
  const tilesHtml = filtered.length === 0
    ? `<div style="grid-column:1/-1;text-align:center;color:#94a3b8;font-size:11.5px;padding:28px 6px">조건에 맞는 장비가 없습니다.</div>`
    : filtered
        .map(({ item, source, sourceLabel }) => {
          const isSel = selectedEntry && selectedEntry.item.uid === item.uid;
          return `
            <div class="fg-tile rarity-${item.rarityId} ${isSel ? 'selected' : ''}" data-fguid="${item.uid}" title="${item.name}">
              <span class="fg-tile-src ${source}">${item.locked ? "🔐" : ""}${sourceLabel}</span>
              ${item.plus > 0 ? `<span class="rpg-badge-plus">+${item.plus}</span>` : ''}
              ${item.slot === 'weapon' ? `<span class="slot-elem-dot">${getElementDef(item.element).icon}</span>` : ''}
              ${getItemSvgIcon(item)}
              <span class="rpg-badge-lv">Lv.${item.itemLevel || 1}</span>
            </div>`;
        })
        .join('');

  return `
    <div class="fg-cat-row">
      <button class="fg-cat-btn ${uiState.catFilter === 'all' ? 'active' : ''}" data-fgcat="all">전체</button>
      <button class="fg-cat-btn ${uiState.catFilter === 'weapon' ? 'active' : ''}" data-fgcat="weapon">⚔️ 무기</button>
      <button class="fg-cat-btn ${uiState.catFilter === 'armor' ? 'active' : ''}" data-fgcat="armor">🛡️ 방어</button>
      <button class="fg-cat-btn ${uiState.catFilter === 'acc' ? 'active' : ''}" data-fgcat="acc">💍 악세</button>
    </div>

    <div class="fg-filter-strip">
      <select class="fg-src-select" id="fg-src-select">
        <option value="all" ${uiState.srcFilter === 'all' ? 'selected' : ''}>착용+가방+창고</option>
        <option value="equipped" ${uiState.srcFilter === 'equipped' ? 'selected' : ''}>착용 장비만</option>
        <option value="bag" ${uiState.srcFilter === 'bag' ? 'selected' : ''}>가방 장비만</option>
        <option value="storage" ${uiState.srcFilter === 'storage' ? 'selected' : ''}>창고 장비만</option>
      </select>
      <button class="fg-toggle-btn ${uiState.hideUnequipped ? 'active' : ''}" id="fg-hide-unequipped">
        미착용 숨김
      </button>
    </div>

    <div class="fg-grid-wrap">${tilesHtml}</div>

    <div class="fg-right-footer">
      <span>표시 ${filtered.length}개</span>
      <span>전체 보유 ${totalCount}개</span>
    </div>`;
}

function buildRateInfoOverlay() {
  const craftRows = RARITY_ORDER.filter((rid) => rid !== 'relic').map((rid) => {
    const r = RARITIES[rid];
    const rate = CRAFT_RARITY_RATES[rid] || 0;
    return `<tr><td class="text-${rid}" style="font-weight:800">${r.name}</td><td style="font-weight:800">${rate.toFixed(1)}%</td></tr>`;
  }).join('');

  let enhRows = '';
  for (let p = 0; p < 15; p++) {
    const rate = p < 3 ? 100 : Math.max(25, 90 - p * 7);
    const col = 100 + p * 60;
    const stone = 1 + Math.floor(p / 3);
    enhRows += `<tr><td>+${p} → +${p + 1}</td><td style="color:#fde047;font-weight:800">${rate}%</td><td>${col}</td><td>${stone}개</td></tr>`;
  }

  return `
    <div class="fg-rate-overlay" id="fg-rate-backdrop">
      <div class="fg-rate-card">
        <div class="modal-head">
          <h3>% 대장간 제작 · 강화 확률표</h3>
          <button class="close-modal" id="fg-close-rate">✕</button>
        </div>

        <h4 style="font-size:12px;color:#7dd3fc;margin:6px 0 4px">⚒️ 전용 재료 장비 제작 등급 확률 (하향 적용)</h4>
        <table class="rate-table" style="margin-bottom:10px">
          <thead><tr><th>제작 등급</th><th>등장 확률</th></tr></thead>
          <tbody>${craftRows}</tbody>
        </table>

        <h4 style="font-size:12px;color:#fde68a;margin:6px 0 4px">🔨 장비 강화 확률 (실패 시 파괴 없음 · 천장 +15%)</h4>
        <table class="rate-table">
          <thead><tr><th>단계</th><th>성공률</th><th>콜</th><th>강화석</th></tr></thead>
          <tbody>${enhRows}</tbody>
        </table>
      </div>
    </div>`;
}

function bindForgeEvents(save, selectedEntry) {
  const root = document.getElementById('forge-root');

  const closeAll = () => ctx.closeAllModals();
  const c1 = document.getElementById('fg-close-btn');
  const c2 = document.getElementById('fg-close-x');
  if (c1) c1.addEventListener('click', closeAll);
  if (c2) c2.addEventListener('click', closeAll);

  const r2 = document.getElementById('fg-rate-pill');
  if (r2) r2.addEventListener('click', () => { uiState.showRateModal = true; renderForge(); });

  const rBackdrop = document.getElementById('fg-rate-backdrop');
  const rClose = document.getElementById('fg-close-rate');
  if (rBackdrop) rBackdrop.addEventListener('click', (e) => { if (e.target === rBackdrop) { uiState.showRateModal = false; renderForge(); } });
  if (rClose) rClose.addEventListener('click', () => { uiState.showRateModal = false; renderForge(); });

  // Crafted Result Popup Events
  const crBackdrop = document.getElementById('fg-craft-res-backdrop');
  const crClose = document.getElementById('fg-res-close');
  const crGoEnh = document.getElementById('fg-res-go-enhance');
  if (crBackdrop) crBackdrop.addEventListener('click', (e) => { if (e.target === crBackdrop) { uiState.craftedResult = null; renderForge(); } });
  if (crClose) crClose.addEventListener('click', () => { uiState.craftedResult = null; renderForge(); });
  if (crGoEnh && uiState.craftedResult) {
    crGoEnh.addEventListener('click', () => {
      uiState.selectedUid = uiState.craftedResult.uid;
      uiState.craftedResult = null;
      uiState.mode = 'enhance';
      renderForge(true);
    });
  }

  const deselectBtn = document.getElementById('fg-deselect');
  if (deselectBtn) {
    deselectBtn.addEventListener('click', () => { uiState.selectedUid = null; renderForge(); });
  }

  root.querySelectorAll('.fg-mode-btn').forEach((btn) => {
    btn.addEventListener('click', () => { uiState.mode = btn.dataset.fgmode; renderForge(true); });
  });

  root.querySelectorAll('.fg-floor-tab[data-cfloor]').forEach((btn) => {
    btn.addEventListener('click', () => {
      uiState.craftFloor = Number(btn.dataset.cfloor);
      renderForge();
    });
  });

  root.querySelectorAll('.fg-cat-btn').forEach((btn) => {
    btn.addEventListener('click', () => { uiState.catFilter = btn.dataset.fgcat; renderForge(); });
  });

  const srcSel = document.getElementById('fg-src-select');
  if (srcSel) srcSel.addEventListener('change', (e) => { uiState.srcFilter = e.target.value; renderForge(); });

  const hideBtn = document.getElementById('fg-hide-unequipped');
  if (hideBtn) hideBtn.addEventListener('click', () => { uiState.hideUnequipped = !uiState.hideUnequipped; renderForge(); });

  root.querySelectorAll('.fg-tile[data-fguid]').forEach((tile) => {
    tile.addEventListener('click', () => {
      uiState.selectedUid = tile.dataset.fguid;
      uiState.mode = 'enhance';
      renderForge(true);
    });
  });

  // Enhancement Auxiliary Scroll toggle
  const scrollChk = document.getElementById('fg-use-scroll');
  if (scrollChk) {
    scrollChk.addEventListener('change', (e) => {
      uiState.useScroll = e.target.checked;
      renderForge();
    });
  }

  // Execute Enhancement
  const doBtn = document.getElementById('fg-do-enhance');
  if (doBtn && selectedEntry) {
    doBtn.addEventListener('click', () => {
      const it = selectedEntry.item;
      const info = getEnhanceInfo(it);
      if (info.plus >= 15) return;
      if (save.col < info.costCol || save.stone < info.costStone) {
        return ctx.showToast('❌ 콜 또는 강화석이 부족합니다.');
      }
      save.col -= info.costCol;
      save.stone -= info.costStone;

      let effectiveRate = info.finalRate;
      if (uiState.useScroll && (save.enhanceScrolls || 0) > 0 && info.finalRate < 100) {
        save.enhanceScrolls -= 1;
        effectiveRate = Math.min(100, info.finalRate + 10);
      }

      if (Math.random() * 100 < effectiveRate) {
        it.plus = info.plus + 1;
        it.pity = 0;
        uiState.lastAnim = 'ok';
        ctx.showToast(`✨ [+${it.plus} ${it.name}] 강화 성공!`);
      } else {
        it.pity = info.pity + 15;
        uiState.lastAnim = 'fail';
        ctx.showToast('💦 강화 실패! (장비 유지 · 천장 보정 +15%)');
      }

      ctx.persistSave();
      ctx.syncPlayerMaxHp();
      ctx.updateHud();
      renderForge();
    });
  }

  // Execute Material-Based Floor Tier Crafting
  const fl = uiState.craftFloor;
  const recipes = getCraftRecipesForFloor(fl);
  root.querySelectorAll('[data-craftid]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const r = recipes.find((x) => x.id === btn.dataset.craftid);
      if (!r) return;
      if (getMaterialCount(save, r.matId) < r.matQty) {
        return ctx.showToast(`❌ [${CRAFT_MATERIALS[r.matId].name}] 재료가 부족합니다! (${r.matQty}개 필요)`);
      }
      if (save.col < r.colCost) {
        return ctx.showToast(`❌ 콜(${r.colCost} Col)이 부족합니다.`);
      }

      consumeMaterial(save, r.matId, r.matQty);
      save.col -= r.colCost;

      let chosenSlot = null;
      if (r.forcedSlot === 'weapon') {
        chosenSlot = 'weapon';
      } else if (r.forcedSlot === 'armor_acc') {
        const pool = ['head', 'chest', 'legs', 'boots', 'cloak', 'necklace', 'accessory'];
        chosenSlot = pool[Math.floor(Math.random() * pool.length)];
      }

      const newItem = ctx.generateLootItem({
        floorNum: fl,
        jobId: save.jobId,
        forcedSlot: chosenSlot,
        customRates: CRAFT_RARITY_RATES
      });
      save.bag.unshift(newItem);
      uiState.craftedResult = newItem;

      ctx.persistSave();
      ctx.updateHud();
      renderForge();
      ctx.showToast(`⚒️ [${RARITIES[newItem.rarityId].name} Lv.${newItem.itemLevel}] ${newItem.name} 제작!`);
    });
  });


}
