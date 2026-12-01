import {
  JOB_CLASSES,
  RARITIES,
  RARITY_ORDER,
  STAT_DEFS,
  EQUIP_SLOTS,
  SKILLS,
  WEAPON_TYPES,
  GEAR_SETS
} from './data.js';

let ctx = null;

const uiState = {
  sideMode: 'bag',      // 'bag' | 'storage' | 'skills' | 'salvage' | 'stats'
  catTab: 'gear',       // 'weapon' | 'gear'
  rarityFilter: 'all',
  slotFilter: 'all',
  selectedSalvage: new Set(),
  inspectTarget: null   // { item, source: 'equipped'|'bag'|'storage' }
};

// Crisp Inline SVG RPG Icons for Square Grid Cells
function getItemSvgIcon(item) {
  const rar = RARITIES[item.rarityId] || RARITIES.common;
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
    // sword_shield default
    return `<svg class="rpg-slot-svg" viewBox="0 0 48 48"><path d="M12 36 L34 10 L38 14 L16 40 Z" fill="${c}" stroke="#fff" stroke-width="1.5"/><path d="M24 22 L38 22 L38 33 C38 39 31 43 31 43 C31 43 24 39 24 33 Z" fill="#f59e0b" stroke="#fef3c7" stroke-width="1.5"/></svg>`;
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
  // accessory (ring)
  return `<svg class="rpg-slot-svg" viewBox="0 0 48 48"><circle cx="24" cy="27" r="11" fill="none" stroke="#e2e8f0" stroke-width="4"/><polygon points="24,8 30,15 24,21 18,15" fill="${c}" stroke="#fff" stroke-width="1.5"/></svg>`;
}

function renderSlotCell(item, placeholderLabel, extraAttrs = '', isSelectedSalvage = false) {
  if (!item) {
    return `<div class="rpg-slot empty-slot" ${extraAttrs}><span class="rpg-slot-placeholder">${placeholderLabel}</span></div>`;
  }
  const plusHtml = item.plus > 0 ? `<span class="rpg-badge-plus">+${item.plus}</span>` : '';
  const checkHtml = isSelectedSalvage ? `<span class="rpg-badge-check">✔</span>` : '';
  return `
    <div class="rpg-slot rarity-${item.rarityId} ${isSelectedSalvage ? 'selected-salvage' : ''}" ${extraAttrs}>
      ${checkHtml}
      ${plusHtml}
      ${getItemSvgIcon(item)}
      <span class="rpg-badge-lv">${item.floor}F</span>
    </div>`;
}

export function initInventoryUI(callbacks) {
  ctx = callbacks;
}

export function openInventoryModal(initialMode = 'bag') {
  const save = ctx.getSave();
  if (!Array.isArray(save.storage)) save.storage = [];
  uiState.sideMode = initialMode;
  uiState.inspectTarget = null;
  uiState.selectedSalvage.clear();
  renderInventory();
  document.getElementById('modal-inventory').classList.remove('hidden');
}

function renderInventory() {
  const root = document.getElementById('inv-root');
  if (!root || !ctx) return;
  const save = ctx.getSave();
  if (!Array.isArray(save.storage)) save.storage = [];
  const stats = ctx.getPlayerStats();
  const [sk1, sk2] = ctx.getEquippedWeaponSkills();

  const atkScore = Math.max(stats.patk, stats.matk);
  const survScore = Math.round(stats.maxHp * 0.5 + stats.def * 12);

  // Left 3 slots: chest, cloak, legs | Right 3 slots: necklace, accessory, boots
  const leftSlotsHtml = [
    renderSlotCell(save.equipped.chest, '몸통', 'data-eqslot="chest"'),
    renderSlotCell(save.equipped.cloak, '망토', 'data-eqslot="cloak"'),
    renderSlotCell(save.equipped.legs, '다리', 'data-eqslot="legs"')
  ].join('');

  const rightSlotsHtml = [
    renderSlotCell(save.equipped.necklace, '목걸이', 'data-eqslot="necklace"'),
    renderSlotCell(save.equipped.accessory, '장신구', 'data-eqslot="accessory"'),
    renderSlotCell(save.equipped.boots, '신발', 'data-eqslot="boots"')
  ].join('');

  // Top active set for bottom-left box
  const topSetEntry = stats.activeSets[0] || null;
  let setTitle = '장착된 세트 없음';
  let setLinesHtml = '<div class="inv-set-line off"><span class="req-desc">같은 층 세트 장비 2/4/6개를 모으면 효과가 발동합니다.</span></div>';
  if (topSetEntry) {
    setTitle = `${topSetEntry.set.name} (${topSetEntry.count}/7)`;
    setLinesHtml = topSetEntry.set.bonuses
      .map((b) => {
        const on = topSetEntry.count >= b.req;
        return `<div class="inv-set-line ${on ? 'on' : 'off'}"><span class="req-tag">${b.req}세트</span><span class="req-desc">${b.desc}</span></div>`;
      })
      .join('');
  }

  root.innerHTML = `
    <div class="inv-rpg-layout">
      <!-- Left Vertical Sidebar -->
      <div class="inv-side-rail">
        <button class="inv-rail-btn ${uiState.sideMode === 'bag' ? 'active' : ''}" data-rail="bag"><span>🎒</span><span>가방</span></button>
        <button class="inv-rail-btn ${uiState.sideMode === 'storage' ? 'active' : ''}" data-rail="storage"><span>📦</span><span>창고</span></button>
        <button class="inv-rail-btn ${uiState.sideMode === 'skills' ? 'active' : ''}" data-rail="skills"><span>⚡</span><span>스킬</span></button>
        <button class="inv-rail-btn ${uiState.sideMode === 'salvage' ? 'active' : ''}" data-rail="salvage"><span>🔥</span><span>분해</span></button>
      </div>

      <!-- Left Equipped Paperdoll Panel -->
      <div class="inv-left-panel">
        <div class="inv-char-banner">
          <div class="inv-char-title">
            <span>${stats.job.icon} ${save.name}</span>
            <span class="class-badge">${stats.job.name}</span>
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
            <div class="inv-crest-scores">
              <div><span>공격</span><strong>${atkScore}</strong></div>
              <div><span>생존</span><strong>${survScore}</strong></div>
            </div>
          </div>
          <div class="inv-slot-col">${rightSlotsHtml}</div>
        </div>

        <!-- Weapon + Skill1 + Skill2 + Trait/Stats -->
        <div class="inv-weapon-row">
          ${renderSlotCell(save.equipped.weapon, '무기', 'data-eqslot="weapon"')}
          <button class="inv-mini-skill-slot" id="inv-btn-sk1"><span>${sk1.icon}</span><span>${sk1.name.slice(0, 5)}</span></button>
          <button class="inv-mini-skill-slot" id="inv-btn-sk2"><span>${sk2.icon}</span><span>${sk2.name.slice(0, 5)}</span></button>
          <button class="inv-mini-skill-slot trait-btn" id="inv-btn-trait"><span>📊</span><span>특성(${save.statPoints})</span></button>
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

      <!-- Right Dynamic Panel (Grid Bag / Storage / Salvage / Skills / Stats) -->
      <div class="inv-right-panel" id="inv-right-panel">
        ${buildRightPanelHtml(save, stats, sk1, sk2)}
      </div>
    </div>
    ${uiState.inspectTarget ? buildItemDetailOverlay(save, uiState.inspectTarget) : ''}
  `;

  bindInventoryEvents(save, stats, sk1, sk2);
}

function buildRightPanelHtml(save, stats, sk1, sk2) {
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
      <div class="inv-right-top">
        <div class="inv-cat-tabs">
          <button class="inv-cat-tab active">📊 현재 능력치 &amp; 특성 투자</button>
        </div>
        <button class="mini-pill-btn" id="inv-back-bag">← 가방으로</button>
      </div>
      <div class="inv-right-body">
        <div class="stat-points-bar" style="margin-bottom:4px">
          <span>잔여 포인트: <strong>${save.statPoints}</strong> pt</span>
          <button id="inv-reset-stats" class="mini-pill-btn">초기화</button>
        </div>
        <div class="stat-alloc-list" style="margin-bottom:4px">${allocRows}</div>
        <div class="derived-stats-box">
          <div class="derived-row"><span>물리공격(물공)</span><strong class="phys">${stats.patk}</strong></div>
          <div class="derived-row"><span>마법공격(마공)</span><strong class="mag">${stats.matk}</strong></div>
          <div class="derived-row"><span>최대 체력(HP)</span><strong>${stats.maxHp}</strong></div>
          <div class="derived-row"><span>방어력(DEF)</span><strong>${stats.def}</strong></div>
          <div class="derived-row"><span>공격속도</span><strong>+${(stats.atkSpeedPct * 100).toFixed(1)}%</strong></div>
          <div class="derived-row"><span>이동속도</span><strong>+${Math.round(stats.moveSpeedPct * 100)}%</strong></div>
          <div class="derived-row"><span>스킬 쿨감</span><strong>${Math.round(stats.cdr * 100)}%</strong></div>
          <div class="derived-row"><span>치명타</span><strong>${Math.round(stats.crit * 100)}%</strong></div>
        </div>
      </div>`;
  }

  // 2. SKILLS PANEL
  if (uiState.sideMode === 'skills') {
    const wt = stats.wepType;
    const poolHtml = wt.skillPool
      .map((sid) => {
        const sk = SKILLS[sid];
        const scaleText = sk.scale.mag > 0 ? `마공 ${(sk.scale.mag * 100).toFixed(0)}%` : `물공 ${(sk.scale.phys * 100).toFixed(0)}%`;
        const effCd = Math.max(0.8, sk.cd * (1 - stats.cdr)).toFixed(1);
        return `
          <div class="skill-pool-card">
            <div class="skill-pool-info">
              <h4>${sk.icon} ${sk.name} <small style="color:#fbbf24">(${scaleText} · ${effCd}s)</small></h4>
              <p>${sk.desc}</p>
            </div>
            <div class="skill-pool-btns">
              <button class="mini-pill-btn inv-set-sk" data-slot="0" data-sid="${sid}">1번</button>
              <button class="mini-pill-btn inv-set-sk" data-slot="1" data-sid="${sid}">2번</button>
            </div>
          </div>`;
      })
      .join('');

    return `
      <div class="inv-right-top">
        <div class="inv-cat-tabs">
          <button class="inv-cat-tab active">⚡ 장착 무기 전용 스킬</button>
        </div>
        <button class="mini-pill-btn" id="inv-back-bag">← 가방으로</button>
      </div>
      <div class="inv-right-body">
        <div class="skill-weapon-banner" style="margin-bottom:4px">
          <strong>${wt.atkIcon} ${stats.wepItem.name} (${wt.name})</strong>
          <div style="font-size:11px;color:#94a3b8;margin-top:2px">1번: ${sk1.name} / 2번: ${sk2.name} (쿨감 ${Math.round(stats.cdr * 100)}% 적용)</div>
        </div>
        <div class="weapon-skill-pool">${poolHtml}</div>
      </div>`;
  }

  // 3. BAG / STORAGE / SALVAGE 5-COLUMN SQUARE GRID
  const isStorage = uiState.sideMode === 'storage';
  const isSalvage = uiState.sideMode === 'salvage';
  const sourceArr = isStorage ? save.storage : save.bag;

  const filtered = sourceArr.filter((it) => {
    const matchCat = uiState.catTab === 'weapon' ? it.slot === 'weapon' : it.slot !== 'weapon';
    const matchRar = uiState.rarityFilter === 'all' || it.rarityId === uiState.rarityFilter;
    const matchSlot = uiState.slotFilter === 'all' || it.slot === uiState.slotFilter;
    return matchCat && matchRar && matchSlot;
  });

  const minCells = 25;
  const totalCells = Math.max(minCells, Math.ceil(filtered.length / 5) * 5);
  let gridHtml = '';
  for (let i = 0; i < totalCells; i++) {
    const item = filtered[i] || null;
    if (item) {
      const sel = isSalvage && uiState.selectedSalvage.has(item.uid);
      gridHtml += renderSlotCell(item, '', `data-griduid="${item.uid}"`, sel);
    } else {
      gridHtml += `<div class="rpg-slot empty-slot"></div>`;
    }
  }

  const rarityOpts = `<option value="all">전체 등급</option>` + RARITY_ORDER.filter((r) => r !== 'relic')
    .map((rid) => `<option value="${rid}" ${uiState.rarityFilter === rid ? 'selected' : ''}>${RARITIES[rid].name}</option>`)
    .join('');

  const slotOpts = uiState.catTab === 'weapon'
    ? `<option value="all">전체 무기</option>`
    : `<option value="all">전체 부위</option>` + EQUIP_SLOTS.filter((s) => s.id !== 'weapon')
        .map((s) => `<option value="${s.id}" ${uiState.slotFilter === s.id ? 'selected' : ''}>${s.name}</option>`)
        .join('');

  const salvageBarHtml = isSalvage
    ? `<div class="inv-salvage-bar">
         <button class="sao-btn orange" id="inv-salvage-selected">선택 분해 (${uiState.selectedSalvage.size}개)</button>
         <button class="sao-btn danger" id="inv-salvage-junk">초라한~일반 일괄분해</button>
       </div>`
    : '';

  const tabPrefix = isStorage ? '창고' : isSalvage ? '분해' : '던전';

  return `
    <div class="inv-right-top">
      <div class="inv-cat-tabs">
        <button class="inv-cat-tab ${uiState.catTab === 'weapon' ? 'active' : ''}" data-cattab="weapon">${tabPrefix} 무기</button>
        <button class="inv-cat-tab ${uiState.catTab === 'gear' ? 'active' : ''}" data-cattab="gear">${tabPrefix} 장비</button>
      </div>
    </div>
    <div class="inv-right-body">
      <div class="inv-filter-bar">
        <select class="inv-select" id="inv-filter-rarity">${rarityOpts}</select>
        <select class="inv-select" id="inv-filter-slot">${slotOpts}</select>
        <span class="inv-cap-count">${sourceArr.length}/60</span>
      </div>
      ${salvageBarHtml}
      <div class="inv-grid-5">${gridHtml}</div>
    </div>`;
}

function buildItemDetailOverlay(save, target) {
  const { item, source } = target;
  const rar = RARITIES[item.rarityId] || RARITIES.common;
  const setObj = GEAR_SETS[item.setId];
  const slotMeta = EQUIP_SLOTS.find((s) => s.id === item.slot);
  const eff = ctx.getEffectiveItemValues(item);
  const curEquipped = save.equipped[item.slot];
  const curEff = curEquipped ? ctx.getEffectiveItemValues(curEquipped) : { patk: 0, matk: 0, hp: 0, def: 0 };

  const diffTag = (a, b) => {
    if (source === 'equipped') return '';
    const d = a - b;
    if (d > 0) return ` <span class="inv-diff-pos">(+${d})</span>`;
    if (d < 0) return ` <span class="inv-diff-neg">(${d})</span>`;
    return '';
  };

  const mainLines =
    item.slot === 'weapon'
      ? `<div>물리공격력: <strong>${eff.patk}</strong>${diffTag(eff.patk, curEff.patk)}</div>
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
      <button class="sao-btn cyan" id="det-equip">✨ 장착하기</button>
      <button class="sao-btn orange" id="det-forge">🔨 강화하기</button>
      <button class="sao-btn" style="background:#4338ca" id="det-to-storage">📦 창고 보관</button>
      <button class="sao-btn danger" id="det-salvage">🔥 분해 (+${rar.salvageStone}석)</button>
    `;
  } else {
    actionBtns = `
      <button class="sao-btn cyan" id="det-to-bag">🎒 가방으로 꺼내기</button>
      <button class="sao-btn danger" id="det-salvage">🔥 분해 (+${rar.salvageStone}석)</button>
    `;
  }

  return `
    <div class="inv-detail-overlay" id="inv-detail-backdrop">
      <div class="inv-detail-card rarity-${item.rarityId}">
        <div class="inv-detail-head">
          <div class="inv-detail-icon-box">${renderSlotCell(item, '')}</div>
          <div class="inv-detail-title">
            <h4 class="text-${item.rarityId}">[${rar.name}] ${item.plus > 0 ? `+${item.plus} ` : ''}${item.name}</h4>
            <div class="inv-detail-sub">${slotMeta.name} · ${item.floor}F · ${setObj ? setObj.name : ''}</div>
          </div>
        </div>
        <div class="inv-detail-body">
          ${mainLines}
          <div>추가 능력치: <strong>${ctx.formatStatBadges(item.stats) || '없음'}</strong></div>
          <div style="color:#7dd3fc;margin-top:4px;font-size:10.5px">세트: ${setObj ? `${setObj.name} (${setObj.tag})` : '없음'}</div>
        </div>
        <div class="inv-detail-actions">
          ${actionBtns}
        </div>
        <button class="sao-btn full" style="background:#334155;margin-top:7px;padding:7px" id="det-close">닫기</button>
      </div>
    </div>`;
}

function bindInventoryEvents(save, stats, sk1, sk2) {
  const root = document.getElementById('inv-root');

  // Close button
  const closeBtn = document.getElementById('inv-close-left');
  if (closeBtn) closeBtn.addEventListener('click', () => ctx.closeAllModals());

  // Left vertical rail tabs
  root.querySelectorAll('.inv-rail-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      uiState.sideMode = btn.dataset.rail;
      uiState.selectedSalvage.clear();
      renderInventory();
    });
  });

  // Equipped slots click -> inspect
  root.querySelectorAll('[data-eqslot]').forEach((el) => {
    el.addEventListener('click', () => {
      const item = save.equipped[el.dataset.eqslot];
      if (!item) return ctx.showToast('비어있는 슬롯입니다. 우측 가방에서 장비를 장착하세요.');
      uiState.inspectTarget = { item, source: 'equipped' };
      renderInventory();
    });
  });

  // Skill & Stats shortcut buttons on left panel
  const sk1Btn = document.getElementById('inv-btn-sk1');
  const sk2Btn = document.getElementById('inv-btn-sk2');
  const traitBtn = document.getElementById('inv-btn-trait');
  const statsBtn = document.getElementById('inv-btn-stats');
  if (sk1Btn) sk1Btn.addEventListener('click', () => { uiState.sideMode = 'skills'; renderInventory(); });
  if (sk2Btn) sk2Btn.addEventListener('click', () => { uiState.sideMode = 'skills'; renderInventory(); });
  if (traitBtn) traitBtn.addEventListener('click', () => { uiState.sideMode = 'stats'; renderInventory(); });
  if (statsBtn) statsBtn.addEventListener('click', () => { uiState.sideMode = 'stats'; renderInventory(); });

  const backBag = document.getElementById('inv-back-bag');
  if (backBag) backBag.addEventListener('click', () => { uiState.sideMode = 'bag'; renderInventory(); });

  // Category tabs (무기 / 장비)
  root.querySelectorAll('.inv-cat-tab[data-cattab]').forEach((btn) => {
    btn.addEventListener('click', () => {
      uiState.catTab = btn.dataset.cattab;
      uiState.slotFilter = 'all';
      renderInventory();
    });
  });

  // Dropdown filters
  const rarSel = document.getElementById('inv-filter-rarity');
  if (rarSel) rarSel.addEventListener('change', (e) => { uiState.rarityFilter = e.target.value; renderInventory(); });
  const slotSel = document.getElementById('inv-filter-slot');
  if (slotSel) slotSel.addEventListener('change', (e) => { uiState.slotFilter = e.target.value; renderInventory(); });

  // Grid item clicks
  root.querySelectorAll('[data-griduid]').forEach((el) => {
    el.addEventListener('click', () => {
      const uid = el.dataset.griduid;
      if (uiState.sideMode === 'salvage') {
        if (uiState.selectedSalvage.has(uid)) uiState.selectedSalvage.delete(uid);
        else uiState.selectedSalvage.add(uid);
        renderInventory();
        return;
      }
      const source = uiState.sideMode === 'storage' ? 'storage' : 'bag';
      const arr = source === 'storage' ? save.storage : save.bag;
      const item = arr.find((x) => x.uid === uid);
      if (item) {
        uiState.inspectTarget = { item, source };
        renderInventory();
      }
    });
  });

  // Salvage mode buttons
  const salvSelBtn = document.getElementById('inv-salvage-selected');
  if (salvSelBtn) {
    salvSelBtn.addEventListener('click', () => {
      if (uiState.selectedSalvage.size === 0) return ctx.showToast('분해할 장비를 먼저 터치해 선택하세요.');
      let count = 0, colGain = 0, stoneGain = 0;
      save.bag = save.bag.filter((it) => {
        if (uiState.selectedSalvage.has(it.uid)) {
          const r = RARITIES[it.rarityId];
          count++; colGain += r.salvageCol; stoneGain += r.salvageStone;
          return false;
        }
        return true;
      });
      uiState.selectedSalvage.clear();
      ctx.persistSave(); ctx.updateHud(); renderInventory();
      ctx.showToast(`🔥 선택 장비 ${count}개 분해! (+${colGain} Col, 강화석 +${stoneGain})`);
    });
  }

  const salvJunkBtn = document.getElementById('inv-salvage-junk');
  if (salvJunkBtn) {
    salvJunkBtn.addEventListener('click', () => {
      let count = 0, colGain = 0, stoneGain = 0;
      save.bag = save.bag.filter((it) => {
        if (it.rarityId === 'shabby' || it.rarityId === 'common') {
          const r = RARITIES[it.rarityId];
          count++; colGain += r.salvageCol; stoneGain += r.salvageStone;
          return false;
        }
        return true;
      });
      if (count === 0) return ctx.showToast('분해할 초라한~일반 장비가 없습니다.');
      save.col += colGain; save.stone += stoneGain;
      ctx.persistSave(); ctx.updateHud(); renderInventory();
      ctx.showToast(`♻️ 초라한~일반 ${count}개 일괄분해! (+${colGain} Col, 강화석 +${stoneGain})`);
    });
  }

  // Skills pane bindings
  root.querySelectorAll('.inv-set-sk').forEach((btn) => {
    btn.addEventListener('click', () => {
      const slotIdx = Number(btn.dataset.slot), sid = btn.dataset.sid;
      const cur = [sk1.id, sk2.id], otherIdx = slotIdx === 0 ? 1 : 0;
      if (cur[otherIdx] === sid) cur[otherIdx] = cur[slotIdx];
      cur[slotIdx] = sid;
      save.weaponSkillLoadout[stats.wepType.id] = cur;
      ctx.persistSave(); renderInventory();
      ctx.showToast(`⚡ 스킬 슬롯 ${slotIdx + 1}번: ${SKILLS[sid].name}`);
    });
  });

  // Stats pane bindings
  root.querySelectorAll('.stat-step-btn.plus').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (save.statPoints <= 0) return ctx.showToast('❌ 잔여 포인트가 부족합니다.');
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
      ctx.showToast(`🔄 능력치 ${refunded} pt 초기화 완료!`);
    });
  }

  // Detail popup bindings
  if (uiState.inspectTarget) {
    const { item, source } = uiState.inspectTarget;
    const closeDet = () => { uiState.inspectTarget = null; renderInventory(); };

    const backdrop = document.getElementById('inv-detail-backdrop');
    if (backdrop) backdrop.addEventListener('click', (e) => { if (e.target === backdrop) closeDet(); });
    const btnClose = document.getElementById('det-close');
    if (btnClose) btnClose.addEventListener('click', closeDet);

    const btnEquip = document.getElementById('det-equip');
    if (btnEquip) {
      btnEquip.addEventListener('click', () => {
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
        ctx.showToast(`✨ [${RARITIES[item.rarityId].name}] ${item.name} 장착!`);
      });
    }

    const btnUnequip = document.getElementById('det-unequip');
    if (btnUnequip) {
      btnUnequip.addEventListener('click', () => {
        save.bag.unshift(item);
        save.equipped[item.slot] = null;
        uiState.inspectTarget = null;
        ctx.persistSave(); ctx.syncPlayerMaxHp(); ctx.updateHud(); renderInventory();
        ctx.showToast(`🎒 [${item.name}] 장착 해제됨`);
      });
    }

    const btnForge = document.getElementById('det-forge');
    if (btnForge) {
      btnForge.addEventListener('click', () => {
        uiState.inspectTarget = null;
        ctx.openForgeForItem(item.uid);
      });
    }

    const btnToStorage = document.getElementById('det-to-storage');
    if (btnToStorage) {
      btnToStorage.addEventListener('click', () => {
        const idx = save.bag.findIndex((x) => x.uid === item.uid);
        if (idx !== -1) {
          save.bag.splice(idx, 1);
          save.storage.unshift(item);
          uiState.inspectTarget = null;
          ctx.persistSave(); renderInventory();
          ctx.showToast(`📦 [${item.name}] 창고에 보관됨`);
        }
      });
    }

    const btnToBag = document.getElementById('det-to-bag');
    if (btnToBag) {
      btnToBag.addEventListener('click', () => {
        const idx = save.storage.findIndex((x) => x.uid === item.uid);
        if (idx !== -1) {
          save.storage.splice(idx, 1);
          save.bag.unshift(item);
          uiState.inspectTarget = null;
          ctx.persistSave(); renderInventory();
          ctx.showToast(`🎒 [${item.name}] 가방으로 이동됨`);
        }
      });
    }

    const btnSalvage = document.getElementById('det-salvage');
    if (btnSalvage) {
      btnSalvage.addEventListener('click', () => {
        const arr = source === 'storage' ? save.storage : save.bag;
        const idx = arr.findIndex((x) => x.uid === item.uid);
        if (idx !== -1) {
          arr.splice(idx, 1);
          const r = RARITIES[item.rarityId];
          save.col += r.salvageCol; save.stone += r.salvageStone;
          uiState.inspectTarget = null;
          ctx.persistSave(); ctx.updateHud(); renderInventory();
          ctx.showToast(`🔥 [${item.name}] 분해 (+${r.salvageCol} Col, 강화석 +${r.salvageStone})`);
        }
      });
    }
  }
}
