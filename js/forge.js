import {
  RARITIES,
  EQUIP_SLOTS,
  GEAR_SETS,
  WEAPON_TYPES
} from './data.js';
import {
  CONSUMABLE_ITEMS,
  addConsumable
} from './consumables.js';

let ctx = null;

const uiState = {
  mode: 'enhance',      // 'enhance' | 'craft'
  catFilter: 'all',     // 'all' | 'weapon' | 'armor' | 'acc'
  srcFilter: 'all',     // 'all' | 'equipped' | 'bag' | 'storage'
  hideUnequipped: false,
  selectedUid: null,    // Starts null (NO auto-selection)
  showRateModal: false,
  lastAnim: null        // 'ok' | 'fail' | null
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
  uiState.mode = 'enhance';
  uiState.showRateModal = false;
  uiState.lastAnim = null;
  // Explicitly clear selection when opened from dock (no auto-select), only select if targetUid was passed from inventory
  uiState.selectedUid = targetUid || null;
  renderForge();
  document.getElementById('modal-forge').classList.remove('hidden');
}

function renderForge(scrollToTop = false) {
  const root = document.getElementById('forge-root');
  if (!root || !ctx) return;

  const save = ctx.getSave();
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

  // NO auto-selection: only resolve if user explicitly picked an item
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
      <!-- Left Sub-Menu -->
      <div class="fg-left-menu">
        <button class="fg-mode-btn ${uiState.mode === 'enhance' ? 'active' : ''}" data-fgmode="enhance">
          <span>🔨</span><span>장비 강화</span>
        </button>
        <button class="fg-mode-btn ${uiState.mode === 'craft' ? 'active' : ''}" data-fgmode="craft">
          <span>⚒️</span><span>장비 제작</span>
        </button>
        <div class="fg-blacksmith-note">
          <strong>대장간 안내</strong>
          • 착용·가방·창고의 장비를 자유롭게 선택해 강화하세요.<br/>
          • +3까지 100% 성공, 실패 시 파괴 없이 천장 +15% 누적!
        </div>
      </div>

      <!-- Center Stage -->
      <div class="fg-center-stage">
        ${centerHtml}
      </div>

      <!-- Right Unified Equipment Grid (Hidden in Craft Mode) -->
      ${rightPanelHtml}
    </div>

    ${uiState.showRateModal ? buildRateInfoOverlay() : ''}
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
        <span>무기 유형 · 요구 레벨</span>
        <span>${wt ? wt.name : '무기'} · Lv.${item.itemLevel || 1}</span>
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
  const lackCol = save.col < info.costCol;
  const lackStone = save.stone < info.costStone;
  const canEnhance = !isMax && !lackCol && !lackStone;

  const actionInner = isMax
    ? `<div class="fg-max-msg">★ 최대 강화 레벨(+15)입니다.</div>`
    : `
      <div class="fg-chance-row">
        <span>강화 성공 확률 (+${info.plus} → +${info.plus + 1})</span>
        <strong>${info.finalRate}% ${info.pity > 0 ? `(천장 +${info.pity}%)` : ''}</strong>
      </div>
      <div class="fg-pity-track"><div class="fg-pity-fill" style="width:${Math.min(100, info.finalRate)}%"></div></div>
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
      <div class="rpg-slot fg-pedestal-slot rarity-${item.rarityId}">
        ${info.plus > 0 ? `<span class="rpg-badge-plus">+${info.plus}</span>` : ''}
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

function buildCraftCenterHtml(save) {
  const fl = Math.max(1, save.unlockedFloor || 1);
  const wCostCol = 250 + fl * 120;
  const gCostCol = 200 + fl * 100;
  const potCostCol = 150;

  return `
    <div class="fg-stage-toprow">
      <span class="fg-source-pill equipped">현재 해금 층: ${fl}F 제작 가능</span>
      <button class="fg-rate-btn" id="fg-rate-pill">% 강화 확률표</button>
    </div>
    <div class="fg-craft-grid">
      <div class="fg-craft-card">
        <div class="fg-craft-info">
          <h4>⚔️ ${fl}층 전용 무기 랜덤 제작</h4>
          <p>현재 직업이 사용할 수 있는 ${fl}층 세트 무기를 제작합니다. (2단계에서 층별 보스 전용 재료 제작으로 개편 예정)</p>
          <div class="fg-craft-cost">비용: 💰 ${wCostCol.toLocaleString()} Col + 💎 강화석 3개</div>
        </div>
        <button class="sao-btn orange fg-craft-btn" id="fg-craft-wep">제작</button>
      </div>

      <div class="fg-craft-card">
        <div class="fg-craft-info">
          <h4>🛡️ ${fl}층 방어구/장신구 랜덤 제작</h4>
          <p>머리·몸통·다리·신발·망토·목걸이·반지 중 ${fl}층 세트 장비를 제작합니다.</p>
          <div class="fg-craft-cost">비용: 💰 ${gCostCol.toLocaleString()} Col + 💎 강화석 2개</div>
        </div>
        <button class="sao-btn cyan fg-craft-btn" id="fg-craft-gear">제작</button>
      </div>

      <div class="fg-craft-card">
        <div class="fg-craft-info">
          <h4>🧪 전투 포션 보급 세트 제작</h4>
          <p>현재 층수에 맞는 체력 포션 3개 + 마나 포션 3개를 즉시 제작합니다.</p>
          <div class="fg-craft-cost">비용: 💰 ${potCostCol} Col</div>
        </div>
        <button class="sao-btn fg-craft-btn" style="background:#0d9488" id="fg-craft-pot">제작</button>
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
              <span class="fg-tile-src ${source}">${sourceLabel}</span>
              ${item.plus > 0 ? `<span class="rpg-badge-plus">+${item.plus}</span>` : ''}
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
  let rows = '';
  for (let p = 0; p < 15; p++) {
    const rate = p < 3 ? 100 : Math.max(25, 90 - p * 7);
    const col = 100 + p * 60;
    const stone = 1 + Math.floor(p / 3);
    rows += `<tr><td>+${p} → +${p + 1}</td><td style="color:#fde047;font-weight:800">${rate}%</td><td>${col} Col</td><td>${stone}개</td></tr>`;
  }
  return `
    <div class="fg-rate-overlay" id="fg-rate-backdrop">
      <div class="fg-rate-card">
        <div class="modal-head">
          <h3>% 장비 강화 확률표</h3>
          <button class="close-modal" id="fg-close-rate">✕</button>
        </div>
        <p class="modal-sub">실패 시 장비가 파괴되거나 단계가 하락하지 않으며, 해당 장비의 천장 보정 확률이 <strong>+15%</strong>씩 누적됩니다.</p>
        <table class="rate-table">
          <thead><tr><th>강화 단계</th><th>기본 성공률</th><th>비용(Col)</th><th>강화석</th></tr></thead>
          <tbody>${rows}</tbody>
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

  const deselectBtn = document.getElementById('fg-deselect');
  if (deselectBtn) {
    deselectBtn.addEventListener('click', () => {
      uiState.selectedUid = null;
      renderForge();
    });
  }

  root.querySelectorAll('.fg-mode-btn').forEach((btn) => {
    btn.addEventListener('click', () => { uiState.mode = btn.dataset.fgmode; renderForge(true); });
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

      if (Math.random() * 100 < info.finalRate) {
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

  // Crafting Actions (Temporary until Step 2 boss-material crafting replaces them)
  const fl = Math.max(1, save.unlockedFloor || 1);
  const craftRates = { shabby: 0, common: 42, rare: 38, epic: 16, legendary: 4, unique: 0, relic: 0 };

  const craftWep = document.getElementById('fg-craft-wep');
  if (craftWep) {
    craftWep.addEventListener('click', () => {
      const costCol = 250 + fl * 120;
      if (save.col < costCol || save.stone < 3) return ctx.showToast('❌ 콜 또는 강화석(3개)이 부족합니다.');
      save.col -= costCol; save.stone -= 3;
      const newItem = ctx.generateLootItem({ floorNum: fl, jobId: save.jobId, forcedSlot: 'weapon', customRates: craftRates });
      save.bag.unshift(newItem);
      ctx.persistSave(); ctx.updateHud(); renderForge();
      ctx.showToast(`⚒️ [${RARITIES[newItem.rarityId].name} Lv.${newItem.itemLevel}] ${newItem.name} 제작 완료! (가방 보관)`);
    });
  }

  const craftGear = document.getElementById('fg-craft-gear');
  if (craftGear) {
    craftGear.addEventListener('click', () => {
      const costCol = 200 + fl * 100;
      if (save.col < costCol || save.stone < 2) return ctx.showToast('❌ 콜 또는 강화석(2개)이 부족합니다.');
      save.col -= costCol; save.stone -= 2;
      const gearSlots = ['head', 'chest', 'legs', 'boots', 'cloak', 'necklace', 'accessory'];
      const slot = gearSlots[Math.floor(Math.random() * gearSlots.length)];
      const newItem = ctx.generateLootItem({ floorNum: fl, jobId: save.jobId, forcedSlot: slot, customRates: craftRates });
      save.bag.unshift(newItem);
      ctx.persistSave(); ctx.updateHud(); renderForge();
      ctx.showToast(`⚒️ [${RARITIES[newItem.rarityId].name} Lv.${newItem.itemLevel}] ${newItem.name} 제작 완료! (가방 보관)`);
    });
  }

  const craftPot = document.getElementById('fg-craft-pot');
  if (craftPot) {
    craftPot.addEventListener('click', () => {
      if (save.col < 150) return ctx.showToast('❌ 콜(150)이 부족합니다.');
      save.col -= 150;
      const tier = fl >= 4 ? 'epic' : fl >= 2 ? 'rare' : 'common';
      const hpId = `hp_${tier}`, mpId = `mp_${tier}`;
      addConsumable(save, hpId, 3);
      addConsumable(save, mpId, 3);
      ctx.persistSave(); ctx.updateHud(); renderForge();
      ctx.showToast(`🧪 ${CONSUMABLE_ITEMS[hpId].name} x3 & ${CONSUMABLE_ITEMS[mpId].name} x3 제작!`);
    });
  }
}
