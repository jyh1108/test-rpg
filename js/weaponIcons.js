import { ACTIVE_WEAPON_ORDER, GEAR_ICON_SLOTS, getItemIconPath } from './weaponSystem.js';

let getSaveFn = null;
let lastSelectedItemUid = null;
let initialized = false;
let preloaded = false;

const ALL_EQUIP_SLOTS = ['weapon', ...GEAR_ICON_SLOTS];

function buildEquipMap(save) {
  const map = new Map();
  if (!save) return map;
  const add = (it) => {
    if (it && it.uid && getItemIconPath(it)) map.set(it.uid, it);
  };
  Object.values(save.equipped || {}).forEach(add);
  (save.bag || []).forEach(add);
  (save.storage || []).forEach(add);
  (save.merchantDeals || []).forEach((d) => add(d?.item));
  return map;
}

function makeImgEl(path, altText, sizeClass = '', fallbackNode = null) {
  const img = document.createElement('img');
  img.className = `wep-icon-img ${sizeClass}`.trim();
  img.src = path;
  img.alt = altText || 'gear';
  img.loading = 'lazy';
  img.draggable = false;
  if (fallbackNode) {
    img.addEventListener('error', () => {
      if (img.parentNode) img.replaceWith(fallbackNode);
    }, { once: true });
  }
  return img;
}

function isCrestSvg(svgEl) {
  if (!svgEl) return false;
  if (svgEl.closest('.inv-crest, .inv-crest-wrap, .inv-center-crest')) return true;
  const vb = svgEl.getAttribute('viewBox') || '';
  if (vb.includes('120 120')) return true;
  return false;
}

/**
 * Replaces the <svg>, legacy <img>, or emoji inside ANY equipment slot/card
 * with its 2D transparent PNG artwork while keeping all overlay badges intact.
 */
function injectEquipImgIntoSlot(container, item, sizeClass = 'slot') {
  if (!container || !item) return false;
  const path = getItemIconPath(item);
  if (!path) return false;

  const existing = container.querySelector('img.wep-icon-img');
  if (existing && existing.getAttribute('src') === path) return true;
  if (existing) {
    existing.src = path;
    existing.alt = item.name || 'gear';
    return true;
  }

  // 1) Replace inline <svg> artwork directly (Inventory / Forge slots use SVG icons)
  const svgs = Array.from(container.querySelectorAll('svg')).filter((s) => !isCrestSvg(s));
  if (svgs.length > 0) {
    const targetSvg = svgs[0];
    const img = makeImgEl(path, item.name, sizeClass, targetSvg);
    targetSvg.replaceWith(img);
    container.classList.add('has-wep-img');
    return true;
  }

  // 2) Replace existing non-badge <img>
  const imgs = Array.from(container.querySelectorAll('img:not(.wep-icon-img)')).filter((im) => {
    const cls = String(im.className || '');
    return !cls.includes('badge') && !cls.includes('elem');
  });
  if (imgs.length > 0) {
    const oldImg = imgs[0];
    const img = makeImgEl(path, item.name, sizeClass, oldImg);
    oldImg.replaceWith(img);
    container.classList.add('has-wep-img');
    return true;
  }

  // 3) Dedicated icon child holder
  const iconChild = container.querySelector(
    ':scope > .rpg-icon, :scope > .rpg-slot-icon, :scope > .slot-icon, :scope > .inv-item-icon, :scope > .inv-detail-icon, :scope > .fg-tile-icon, :scope > .fg-item-icon, :scope > .fg-stage-icon, :scope > .fg-icon-box, :scope > .fg-res-icon'
  );
  if (iconChild) {
    const backupHtml = iconChild.innerHTML;
    const img = makeImgEl(path, item.name, sizeClass);
    img.addEventListener('error', () => { iconChild.innerHTML = backupHtml; }, { once: true });
    iconChild.innerHTML = '';
    iconChild.appendChild(img);
    container.classList.add('has-wep-img');
    return true;
  }

  // 4) Shop .sh-icon-box
  if (container.classList.contains('sh-icon-box')) {
    Array.from(container.childNodes).forEach((node) => {
      if (node.nodeType === Node.TEXT_NODE && node.textContent.trim()) {
        node.textContent = '';
      }
    });
    container.appendChild(makeImgEl(path, item.name, 'shop'));
    container.classList.add('has-wep-img');
    return true;
  }

  // 5) Fallback: direct child holding only emoji
  const candidates = Array.from(container.children).filter((ch) => {
    const cls = String(ch.className || '');
    if (cls.includes('badge') || cls.includes('tag') || cls.includes('lv') || cls.includes('plus') || cls.includes('elem') || cls.includes('lock') || cls.includes('check') || cls.includes('label') || cls.includes('name')) {
      return false;
    }
    const txt = (ch.textContent || '').trim();
    return txt.length > 0 && txt.length <= 4 && ch.children.length === 0;
  });
  if (candidates.length > 0) {
    const holder = candidates[0];
    const backup = holder.textContent;
    const img = makeImgEl(path, item.name, sizeClass);
    img.addEventListener('error', () => { holder.textContent = backup; }, { once: true });
    holder.innerHTML = '';
    holder.appendChild(img);
    container.classList.add('has-wep-img');
    return true;
  }

  // 6) Last fallback: bare emoji text node
  let replacedText = false;
  Array.from(container.childNodes).forEach((node) => {
    if (node.nodeType === Node.TEXT_NODE && node.textContent.trim().length > 0 && node.textContent.trim().length <= 4) {
      node.textContent = '';
      replacedText = true;
    }
  });
  if (replacedText) {
    container.appendChild(makeImgEl(path, item.name, sizeClass));
    container.classList.add('has-wep-img');
    return true;
  }
  return false;
}

function findItemFromElementAttrs(el, itemMap) {
  if (!el || !el.attributes) return null;
  for (let i = 0; i < el.attributes.length; i++) {
    const attr = el.attributes[i];
    if (attr.name.startsWith('data-') && attr.value && itemMap.has(attr.value)) {
      return itemMap.get(attr.value);
    }
  }
  return null;
}

function isActionButton(el) {
  if (!el || el.tagName !== 'BUTTON') return false;
  const cls = String(el.className || '');
  if (cls.includes('slot') || cls.includes('cell') || cls.includes('tile') || cls.includes('card') || cls.includes('rpg-')) {
    return false;
  }
  return true;
}

function enhanceRoot(root, save, itemMap, rootKind) {
  if (!root || !save) return;

  // 1) ALL 8 equipped slots in Inventory (weapon + head, chest, legs, boots, cloak, necklace, accessory)
  if (rootKind === 'inventory' && save.equipped) {
    ALL_EQUIP_SLOTS.forEach((slotId) => {
      const eqItem = save.equipped[slotId];
      if (!eqItem) return;
      const slotEl = root.querySelector(`[data-eqslot="${slotId}"]`);
      if (slotEl) injectEquipImgIntoSlot(slotEl, eqItem, 'slot');
    });
  }

  // 2) Scan all elements for any data-* attribute matching an equipment UID
  const allEls = root.querySelectorAll('*');
  const matchedContainers = new Set();
  for (let i = 0; i < allEls.length; i++) {
    const el = allEls[i];
    const item = findItemFromElementAttrs(el, itemMap);
    if (!item) continue;
    if (isActionButton(el)) continue;
    matchedContainers.add(el);
    injectEquipImgIntoSlot(el, item, 'slot');
  }

  // 3) Inventory Detail Popup / Right Detail Card big icon
  if (rootKind === 'inventory') {
    const detailPanel = root.querySelector('.inv-detail-overlay, .inv-detail-modal, .inv-detail-card, .inv-detail-panel, .inv-item-detail, .inv-popup');
    if (detailPanel) {
      let targetItem = null;
      const panelEls = detailPanel.querySelectorAll('*');
      for (let i = 0; i < panelEls.length; i++) {
        const found = findItemFromElementAttrs(panelEls[i], itemMap);
        if (found) { targetItem = found; break; }
      }
      if (!targetItem && lastSelectedItemUid && itemMap.has(lastSelectedItemUid)) {
        const cand = itemMap.get(lastSelectedItemUid);
        if (detailPanel.textContent && detailPanel.textContent.includes(cand.name)) {
          targetItem = cand;
        }
      }
      if (targetItem) {
        const iconBox = detailPanel.querySelector('.inv-detail-icon, .detail-icon-box, .rpg-slot, .rpg-cell') || detailPanel;
        injectEquipImgIntoSlot(iconBox, targetItem, 'detail');
      }
    }
  }

  // 4) Forge Stage & Crafted Result big icon
  if (rootKind === 'forge') {
    let activeItem = null;
    const activeTile = root.querySelector('.active, .selected');
    if (activeTile) activeItem = findItemFromElementAttrs(activeTile, itemMap);
    if (!activeItem && lastSelectedItemUid && itemMap.has(lastSelectedItemUid)) {
      const cand = itemMap.get(lastSelectedItemUid);
      if (root.textContent && root.textContent.includes(cand.name)) activeItem = cand;
    }
    if (activeItem) {
      const stageBox = root.querySelector('.fg-stage-icon, .fg-target-icon, .fg-anvil-icon, .fg-stage-slot');
      if (stageBox) {
        injectEquipImgIntoSlot(stageBox, activeItem, 'detail');
      } else {
        const stageArea = root.querySelector('.fg-stage, .fg-left, .fg-enhance-stage');
        if (stageArea) {
          const stageSvg = Array.from(stageArea.querySelectorAll('svg')).find((s) => !matchedContainers.has(s.parentElement));
          if (stageSvg) injectEquipImgIntoSlot(stageSvg.parentElement, activeItem, 'detail');
        }
      }
    }
    const newest = save.bag?.[0];
    if (newest && getItemIconPath(newest)) {
      const craftOverlay = root.querySelector('.fg-craft-overlay, .fg-craft-result, .fg-res-card');
      if (craftOverlay && craftOverlay.textContent && craftOverlay.textContent.includes(newest.name)) {
        const craftIcon = craftOverlay.querySelector('.fg-craft-res-icon, .fg-res-icon, .rpg-slot') || craftOverlay;
        injectEquipImgIntoSlot(craftIcon, newest, 'detail');
      }
    }
  }

  // 5) Shop Today's Special Deals (all gear deals: weapons + armor + accessories)
  if (rootKind === 'shop' && Array.isArray(save.merchantDeals)) {
    root.querySelectorAll('[data-buydeal]').forEach((btn) => {
      const idx = Number(btn.dataset.buydeal);
      const deal = save.merchantDeals[idx];
      if (!deal || deal.kind !== 'gear' || !deal.item || !getItemIconPath(deal.item)) return;
      const card = btn.closest('.sh-card');
      const iconBox = card?.querySelector('.sh-icon-box');
      if (iconBox) injectEquipImgIntoSlot(iconBox, deal.item, 'shop');
    });
  }
}

export function refreshWeaponIcons() {
  if (!getSaveFn) return;
  const save = getSaveFn();
  if (!save) return;
  const itemMap = buildEquipMap(save);
  const invEl = document.getElementById('inv-root') || document.getElementById('inventory-root');
  const fgEl = document.getElementById('forge-root');
  const shEl = document.getElementById('shop-root');
  simplifyPanelTitlesIn(invEl);
  simplifyPanelTitlesIn(fgEl);
  simplifyPanelTitlesIn(shEl);
  stripMpUiIn(invEl, 'inventory');
  stripMpUiIn(fgEl, 'forge');
  stripMpUiIn(shEl, 'shop');
  stripMpUiIn(document.getElementById('skills-root'), 'skills');
  mountInvCenterAvatar(invEl);
  enhanceRoot(invEl, save, itemMap, 'inventory');
  enhanceRoot(fgEl, save, itemMap, 'forge');
  enhanceRoot(shEl, save, itemMap, 'shop');
  enhanceConsumablePotionsIn(invEl, save, 'inventory');
  enhanceConsumablePotionsIn(shEl, save, 'shop');
  upgradeNativeSelectsIn(invEl);
  upgradeNativeSelectsIn(fgEl);
  upgradeNativeSelectsIn(shEl);
  upgradeNativeSelectsIn(document.getElementById('partyboard-root'));
}

export function preloadWeaponIconImages() {
  if (preloaded || typeof Image === 'undefined') return;
  preloaded = true;
  ACTIVE_WEAPON_ORDER.forEach((wid) => {
    [0, 1, 2].forEach((t) => {
      const img = new Image();
      img.src = `./assets/weapons/icons/${wid}_t${t}.png`;
    });
  });
  GEAR_ICON_SLOTS.forEach((slotId) => {
    [0, 1, 2].forEach((t) => {
      const img = new Image();
      img.src = `./assets/gear/icons/${slotId}_t${t}.png`;
    });
  });

}


// ==========================================================
// v21.3.1: INVENTORY SCROLL PRESERVATION & BATCH SALVAGE CONFIRM
// ==========================================================
let invScrollSnapshots = new Map();
let preserveInvScrollUntil = 0;
let bypassBatchSalvageConfirm = false;

function getScrollNodeKey(el, root) {
  if (!el) return '';
  if (el === document.getElementById('modal-inventory')) return '__modal_inventory__';
  if (el === root) return '__inv_root__';
  if (el.id) return `#${el.id}`;
  const cls = String(el.className || '')
    .trim()
    .split(/\s+/)
    .filter((c) => c && c !== 'active' && c !== 'selected' && c !== 'has-wep-img')
    .slice(0, 2)
    .join('.');
  return cls ? `.${cls}` : '';
}

function captureInvScrollState() {
  const modal = document.getElementById('modal-inventory');
  const root = document.getElementById('inv-root') || document.getElementById('inventory-root');
  if (!root) return;

  const snap = new Map();
  if (modal && modal.scrollTop > 0) snap.set('__modal_inventory__', modal.scrollTop);
  if (root.scrollTop > 0) snap.set('__inv_root__', root.scrollTop);

  const descendants = root.querySelectorAll('*');
  for (let i = 0; i < descendants.length; i++) {
    const el = descendants[i];
    if (el.scrollTop > 0) {
      const k = getScrollNodeKey(el, root);
      if (k && !snap.has(k)) snap.set(k, el.scrollTop);
    }
  }
  if (snap.size > 0) {
    invScrollSnapshots = snap;
  }
}

function restoreInvScrollState() {
  if (invScrollSnapshots.size === 0) return;
  const modal = document.getElementById('modal-inventory');
  const root = document.getElementById('inv-root') || document.getElementById('inventory-root');
  if (!root) return;

  const modalTop = invScrollSnapshots.get('__modal_inventory__');
  if (modal && typeof modalTop === 'number') modal.scrollTop = modalTop;

  const rootTop = invScrollSnapshots.get('__inv_root__');
  if (typeof rootTop === 'number') root.scrollTop = rootTop;

  invScrollSnapshots.forEach((topVal, key) => {
    if (key === '__modal_inventory__' || key === '__inv_root__') return;
    try {
      const target = root.querySelector(key);
      if (target) target.scrollTop = topVal;
    } catch {}
  });
}

function isInvTabSwitchClick(target) {
  if (!target || !target.closest) return false;
  if (target.closest('[data-rail], .inv-rail-btn, #inv-btn-stats, #inv-btn-trait, #inv-back-bag, .inv-close-btn, .modal-close-btn')) {
    return true;
  }
  const btn = target.closest('button');
  if (btn) {
    const txt = (btn.textContent || '').trim();
    if (txt === '×' || txt === '✕' || txt === '닫기' || txt.includes('가방으로') || txt.includes('현재 능력치')) {
      return true;
    }
  }
  return false;
}

function openBatchSalvageConfirmModal(count, onConfirm) {
  const existing = document.getElementById('inv-salvage-confirm-overlay');
  if (existing) existing.remove();

  const overlay = document.createElement('div');
  overlay.id = 'inv-salvage-confirm-overlay';
  overlay.className = 'inv-confirm-overlay';
  overlay.innerHTML = `
    <div class="inv-confirm-card" role="dialog" aria-modal="true">
      <div class="inv-confirm-title">🔥 일괄 분해 확인</div>
      <div class="inv-confirm-body">
        <p><strong>초라한~일반</strong> 등급 잠금 해제 장비 <strong>${count}개</strong>를 정말 일괄 분해하시겠습니까?</p>
        <p class="inv-confirm-sub">※ 잠금된 장비와 장착 중인 장비는 제외되며, 분해된 장비는 복구할 수 없습니다.</p>
      </div>
      <div class="inv-confirm-actions">
        <button type="button" class="inv-confirm-btn cancel" id="inv-confirm-cancel">취소</button>
        <button type="button" class="inv-confirm-btn ok" id="inv-confirm-ok">🔥 분해하기</button>
      </div>
    </div>
  `;

  const close = () => overlay.remove();
  overlay.addEventListener('click', (ev) => {
    if (ev.target === overlay) close();
  });
  overlay.querySelector('#inv-confirm-cancel')?.addEventListener('click', close);
  overlay.querySelector('#inv-confirm-ok')?.addEventListener('click', () => {
    close();
    if (typeof onConfirm === 'function') onConfirm();
  });

  document.body.appendChild(overlay);
}





// ==========================================================
// v21.7: GRADE-BASED HP POTION 2D PNG ICONS & 2-SLOT QUICKSLOT CLEANUP
// ==========================================================
const HP_POTION_DATA_URIS = {
  common: 'data:image/webp;base64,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',
  rare: 'data:image/webp;base64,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',
  epic: 'data:image/webp;base64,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',
  legendary: 'data:image/webp;base64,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'
};

const HP_POTION_ICON_FILES = {
  hp_common: HP_POTION_DATA_URIS.common,
  hp_shabby: HP_POTION_DATA_URIS.common,
  hp_rare: HP_POTION_DATA_URIS.rare,
  hp_uncommon: HP_POTION_DATA_URIS.rare,
  hp_epic: HP_POTION_DATA_URIS.epic,
  hp_legendary: HP_POTION_DATA_URIS.legendary,
  hp_unique: HP_POTION_DATA_URIS.legendary
};

export function getHpPotionIconPath(itemId) {
  if (!itemId || typeof itemId !== 'string') return null;
  if (HP_POTION_ICON_FILES[itemId]) return HP_POTION_ICON_FILES[itemId];
  if (itemId.startsWith('hp_')) {
    if (itemId.includes('legend') || itemId.includes('unique') || itemId.includes('max')) return HP_POTION_ICON_FILES.hp_legendary;
    if (itemId.includes('epic') || itemId.includes('high')) return HP_POTION_ICON_FILES.hp_epic;
    if (itemId.includes('rare') || itemId.includes('mid')) return HP_POTION_ICON_FILES.hp_rare;
    return HP_POTION_ICON_FILES.hp_common;
  }
  return null;
}

function injectPotionImgIntoBox(container, potionId, sizeClass = 'slot') {
  if (!container || !potionId) return false;
  const path = getHpPotionIconPath(potionId);
  if (!path) return false;

  const existing = container.querySelector('img.potion-icon-img');
  if (existing && existing.getAttribute('src') === path) return true;
  if (existing) {
    existing.src = path;
    return true;
  }

  const makePotImg = () => {
    const img = document.createElement('img');
    img.className = `potion-icon-img ${sizeClass}`.trim();
    img.src = path;
    img.alt = '';
    img.loading = 'lazy';
    img.draggable = false;
    return img;
  };

  // Dedicated icon child holder
  const iconChild = container.querySelector(
    ':scope > .rpg-icon, :scope > .rpg-slot-icon, :scope > .slot-icon, :scope > .cons-icon, :scope > .inv-item-icon, :scope > .inv-detail-icon'
  );
  if (iconChild) {
    iconChild.innerHTML = '';
    iconChild.appendChild(makePotImg());
    container.classList.add('has-potion-img');
    return true;
  }

  // Shop .sh-icon-box
  if (container.classList.contains('sh-icon-box')) {
    Array.from(container.childNodes).forEach((node) => {
      if (node.nodeType === Node.TEXT_NODE && node.textContent.trim()) {
        node.textContent = '';
      }
    });
    container.appendChild(makePotImg());
    container.classList.add('has-potion-img');
    return true;
  }

  // Direct child span/div containing only the 🧪 emoji
  const candidates = Array.from(container.children).filter((ch) => {
    const cls = String(ch.className || '');
    if (cls.includes('badge') || cls.includes('tag') || cls.includes('qty') || cls.includes('cnt') || cls.includes('num') || cls.includes('label') || cls.includes('name')) {
      return false;
    }
    const txt = (ch.textContent || '').trim();
    return txt.length > 0 && txt.length <= 4 && ch.children.length === 0;
  });
  if (candidates.length > 0) {
    candidates[0].innerHTML = '';
    candidates[0].appendChild(makePotImg());
    container.classList.add('has-potion-img');
    return true;
  }

  // Bare text node fallback
  let cleared = false;
  Array.from(container.childNodes).forEach((node) => {
    if (node.nodeType === Node.TEXT_NODE && node.textContent.trim().length > 0 && node.textContent.trim().length <= 4) {
      node.textContent = '';
      cleared = true;
    }
  });
  if (cleared) {
    container.appendChild(makePotImg());
    container.classList.add('has-potion-img');
    return true;
  }
  return false;
}

function enhanceConsumablePotionsIn(root, save, kind) {
  if (!root) return;

  // 1) Shop consumable cards ([data-buypot^="hp_"]) & Special Deals
  if (kind === 'shop') {
    root.querySelectorAll('[data-buypot^="hp_"]').forEach((btn) => {
      const potId = btn.dataset.buypot;
      const card = btn.closest('.sh-card');
      const iconBox = card?.querySelector('.sh-icon-box');
      if (iconBox) injectPotionImgIntoBox(iconBox, potId, 'shop');
    });
    if (Array.isArray(save?.merchantDeals)) {
      root.querySelectorAll('[data-buydeal]').forEach((btn) => {
        const idx = Number(btn.dataset.buydeal);
        const deal = save.merchantDeals[idx];
        if (!deal || deal.kind !== 'consumable' || !getHpPotionIconPath(deal.itemId)) return;
        const card = btn.closest('.sh-card');
        const iconBox = card?.querySelector('.sh-icon-box');
        if (iconBox) injectPotionImgIntoBox(iconBox, deal.itemId, 'shop');
      });
    }
    return;
  }

  // 2) Inventory Consumables tab: replace hp_* icons, upgrade Q1/Q2 cards, hide Q3 & [마나] tab
  if (kind === 'inventory') {
    // Auto-clear legacy 3rd quickslot in save data
    if (Array.isArray(save?.quickSlots) && save.quickSlots[2]) {
      if (!save.quickSlots[1]) save.quickSlots[1] = save.quickSlots[2];
      save.quickSlots[2] = null;
    }

    // Top quickslot bar inside Consumables tab ([data-qcard="0"|"1"|"2"])
    root.querySelectorAll('[data-qcard]').forEach((card) => {
      const qIdx = Number(card.dataset.qcard);
      if (qIdx >= 2) {
        card.classList.add('qslot3-hidden-ui');
        if (card.parentElement) card.parentElement.classList.add('two-qslot-grid');
        return;
      }
      const cid = save?.quickSlots?.[qIdx];
      if (cid && getHpPotionIconPath(cid)) {
        injectPotionImgIntoBox(card, cid, 'qcard');
      }
    });

    // Quickslot assign buttons in detail popup ([data-qassign="2"])
    root.querySelectorAll('[data-qassign="2"]').forEach((btn) => {
      btn.classList.add('qslot3-hidden-ui');
      if (btn.parentElement) btn.parentElement.classList.add('two-qslot-grid');
    });
    const allEls = root.querySelectorAll('*');
    for (let i = 0; i < allEls.length; i++) {
      const el = allEls[i];
      if (!el.attributes) continue;

      let matchedHpId = null;
      let isThirdQuickSlotBtn = false;

      for (let a = 0; a < el.attributes.length; a++) {
        const at = el.attributes[a];
        if (!at.name.startsWith('data-')) continue;
        if (typeof at.value === 'string' && at.value.startsWith('hp_')) {
          matchedHpId = at.value;
        }
        if ((at.name.includes('qslot') || at.name.includes('slotidx') || at.name.includes('qidx')) && at.value === '2') {
          isThirdQuickSlotBtn = true;
        }
      }

      if (isThirdQuickSlotBtn) {
        el.classList.add('qslot3-hidden-ui');
        continue;
      }

      if (el.tagName === 'BUTTON') {
        const bt = (el.textContent || '').replace(/\s+/g, '');
        if (bt.includes('슬롯3') || bt.includes('3번슬롯') || bt.includes('퀵슬롯3') || bt === '3번장착') {
          el.classList.add('qslot3-hidden-ui');
          if (el.parentElement) el.parentElement.classList.add('two-qslot-grid');
          continue;
        }
        if (MP_UI_DISABLED && bt === '마나') {
          el.classList.add('mp-hidden-ui');
          continue;
        }
      }
      if (el.children.length === 0 && (el.textContent || '').trim() === 'Q3') {
        el.classList.add('qslot3-hidden-ui');
        continue;
      }

      if (matchedHpId && !isActionButton(el)) {
        injectPotionImgIntoBox(el, matchedHpId, 'slot');
      }
    }

    // Detail popup for selected HP potion
    const detailPanel = root.querySelector('.inv-detail-overlay, .inv-detail-modal, .inv-detail-card, .inv-detail-panel, .inv-item-detail, .inv-popup');
    if (detailPanel) {
      const btnWithHp = Array.from(detailPanel.querySelectorAll('*')).find((node) => {
        if (!node.attributes) return false;
        for (let a = 0; a < node.attributes.length; a++) {
          const at = node.attributes[a];
          if (at.name.startsWith('data-') && typeof at.value === 'string' && at.value.startsWith('hp_')) return true;
        }
        return false;
      });
      if (btnWithHp) {
        let hpId = null;
        for (let a = 0; a < btnWithHp.attributes.length; a++) {
          const at = btnWithHp.attributes[a];
          if (at.name.startsWith('data-') && typeof at.value === 'string' && at.value.startsWith('hp_')) {
            hpId = at.value;
            break;
          }
        }
        if (hpId) {
          const iconBox = detailPanel.querySelector('.inv-detail-icon, .detail-icon-box, .rpg-slot, .rpg-cell') || detailPanel;
          injectPotionImgIntoBox(iconBox, hpId, 'detail');
        }
      }
    }
  }
}

// ==========================================================
// v21.6: HIDE ALL MP UI / STATS / REGEN / POTIONS ACROSS MODALS
// ==========================================================
const MP_UI_DISABLED = true;

function isMpStatRowText(txt) {
  const t = String(txt || '').trim();
  if (!t || t.length > 48) return false;
  return (
    t.includes('최대 MP') ||
    t.includes('최대 마나') ||
    t.includes('MP 재생') ||
    t.includes('MP재생') ||
    t.includes('MP 회복') ||
    t.includes('마나 재생') ||
    t.includes('마나 회복') ||
    t === 'MP' ||
    /^MP\s*[:\+\d]/.test(t)
  );
}

function stripMpTextInline(str) {
  let out = String(str || '');
  // Remove phrases like "· 최대 MP +80", "MP +40", "+ 마나 포션 3개", "· 마나"
  out = out.replace(/\s*[·|,/+]\s*(최대\s*MP|MP\s*재생|MP\s*회복|마나\s*재생|마나\s*회복|MP)\s*[+\-]?\d*%?(\/s|\/초)?/gi, '');
  out = out.replace(/(최대\s*MP|MP\s*재생|MP\s*회복|마나\s*재생|마나\s*회복|MP)\s*[+\-]?\d*%?(\/s|\/초)?\s*[·|,/+]\s*/gi, '');
  out = out.replace(/\s*\+\s*마나\s*포션\s*\d*개?/g, '');
  out = out.replace(/체력\s*·\s*마나\s*포션/g, '체력 포션');
  return out;
}

function stripMpUiIn(root, kind) {
  if (!MP_UI_DISABLED || !root) return;

  // 1) Shop: hide MP potion buy cards ([data-buypot^="mp_"]) & clean tab chip text
  if (kind === 'shop') {
    root.querySelectorAll('[data-buypot^="mp_"]').forEach((btn) => {
      const card = btn.closest('.sh-card');
      if (card) card.classList.add('mp-hidden-ui');
    });
    root.querySelectorAll('.sh-chip, button, p, span').forEach((el) => {
      if (el.children.length === 0 && el.textContent && el.textContent.includes('마나')) {
        const cleaned = stripMpTextInline(el.textContent);
        if (cleaned !== el.textContent) el.textContent = cleaned;
      }
    });
  }

  // 2) Inventory: hide MP potions in consumables tab & hide MP / MP regen rows in stats tab
  if (kind === 'inventory') {
    // Consumables: hide any cell/card referencing mp_* via any data-* attribute
    const allEls = root.querySelectorAll('*');
    for (let i = 0; i < allEls.length; i++) {
      const el = allEls[i];
      if (el.attributes) {
        let hasMpAttr = false;
        for (let a = 0; a < el.attributes.length; a++) {
          const at = el.attributes[a];
          if (at.name.startsWith('data-') && typeof at.value === 'string' && at.value.startsWith('mp_')) {
            hasMpAttr = true;
            break;
          }
        }
        if (hasMpAttr) {
          const slotCard = el.closest('.rpg-slot, .rpg-cell, .cons-cell, .inv-cons-card, .inv-slot') || el;
          slotCard.classList.add('mp-hidden-ui');
          continue;
        }
      }

      // Hide MP / MP Regen stat rows inside Stats panel
      if (el.children.length === 0) {
        const txt = (el.textContent || '').trim();
        if (isMpStatRowText(txt)) {
          const row = el.closest('.inv-stat-item, .inv-stat-row, .stat-summary-item, .inv-summary-row, .inv-stat-cell, tr, li') || el.parentElement;
          if (row && row !== root && !row.classList.contains('inv-right-panel') && !row.classList.contains('inv-stat-grid') && !row.classList.contains('inv-summary-grid')) {
            // Only hide if this parent is a single stat row (<= 3 child elements)
            if (row.children.length <= 3) {
              row.classList.add('mp-hidden-ui');
            } else {
              // Compact two-column row (e.g. "최대 MP 364 | MP 재생 7.2"): hide label + adjacent value
              el.classList.add('mp-hidden-ui');
              if (el.nextElementSibling && el.nextElementSibling.tagName === 'STRONG') {
                el.nextElementSibling.classList.add('mp-hidden-ui');
              }
            }
          }
        } else if (txt.includes('MP') && (txt.includes('+') || txt.includes('·'))) {
          // Strip inline MP bonuses from pet / stat lines
          const cleaned = stripMpTextInline(txt);
          if (cleaned !== txt) el.textContent = cleaned;
        }
      }
    }
  }

  // 3) Skills modal: hide MP cost badges/pills (💧 20 / MP 20 / 소모 MP)
  if (kind === 'skills') {
    root.querySelectorAll('span, div, small, strong').forEach((el) => {
      if (el.children.length > 0) return;
      const t = (el.textContent || '').trim();
      if (/^(💧\s*)?MP\s*\d+/i.test(t) || /^💧\s*\d+$/.test(t) || t.includes('MP 소모') || t.includes('마나 소모')) {
        el.classList.add('mp-hidden-ui');
      } else if (t.includes('MP') && (t.includes('·') || t.includes('|'))) {
        const cleaned = t.replace(/\s*[·|]\s*(💧\s*)?(MP|마나)\s*(소모\s*)?\d+/gi, '').replace(/(💧\s*)?(MP|마나)\s*(소모\s*)?\d+\s*[·|]\s*/gi, '');
        if (cleaned !== t) el.textContent = cleaned;
      }
    });
  }

  // 4) Forge: clean "+ 마나 포션 3개" wording in potion supply craft card
  if (kind === 'forge') {
    root.querySelectorAll('p, span, h4').forEach((el) => {
      if (el.children.length === 0 && el.textContent && el.textContent.includes('마나')) {
        const cleaned = stripMpTextInline(el.textContent);
        if (cleaned !== el.textContent) el.textContent = cleaned;
      }
    });
  }
}

// ==========================================================
// v21.4: CENTER 3D AVATAR STAGE & CLEAN SHORT SECTION TITLES
// ==========================================================
let sharedAvatarStageEl = null;
let avatarDragState = { active: false, lastX: 0, deltaX: 0 };

export function getInvAvatarCanvas() {
  const modal = document.getElementById('modal-inventory');
  if (!modal || modal.classList.contains('hidden')) return null;
  if (!sharedAvatarStageEl || !sharedAvatarStageEl.isConnected) return null;
  return sharedAvatarStageEl.querySelector('#inv-avatar-canvas');
}

export function consumeInvAvatarDragDelta() {
  const d = avatarDragState.deltaX;
  avatarDragState.deltaX = 0;
  return { deltaX: d, dragging: avatarDragState.active };
}

export function setInvAvatarWeaponLabel(text) {
  if (!sharedAvatarStageEl) return;
  const tag = sharedAvatarStageEl.querySelector('#inv-avatar-wep-tag');
  if (tag && tag.textContent !== text) tag.textContent = text;
}

function getOrCreateInvAvatarStage() {
  if (sharedAvatarStageEl) return sharedAvatarStageEl;
  const stage = document.createElement('div');
  stage.id = 'inv-avatar-stage';
  stage.className = 'inv-avatar-stage';
  stage.innerHTML = `
    <canvas id="inv-avatar-canvas" class="inv-avatar-canvas"></canvas>
    <span id="inv-avatar-wep-tag" class="inv-avatar-wep-tag"></span>
  `;

  const onStart = (clientX) => {
    avatarDragState.active = true;
    avatarDragState.lastX = clientX;
  };
  const onMove = (clientX) => {
    if (!avatarDragState.active) return;
    avatarDragState.deltaX += (clientX - avatarDragState.lastX);
    avatarDragState.lastX = clientX;
  };
  const onEnd = () => {
    avatarDragState.active = false;
  };

  stage.addEventListener('pointerdown', (e) => {
    onStart(e.clientX);
    try { stage.setPointerCapture(e.pointerId); } catch {}
  });
  stage.addEventListener('pointermove', (e) => onMove(e.clientX));
  stage.addEventListener('pointerup', onEnd);
  stage.addEventListener('pointercancel', onEnd);

  sharedAvatarStageEl = stage;
  return stage;
}

function mountInvCenterAvatar(root) {
  if (!root) return;
  const crestSvgs = Array.from(root.querySelectorAll('svg')).filter((s) => isCrestSvg(s));
  if (crestSvgs.length === 0) return;

  const targetSvg = crestSvgs[0];
  const stage = getOrCreateInvAvatarStage();
  if (targetSvg.parentElement && !targetSvg.parentElement.contains(stage)) {
    targetSvg.style.display = 'none';
    targetSvg.insertAdjacentElement('afterend', stage);
  }
}

const SECTION_TITLE_REWRITES = [
  { match: (t) => t.includes('던전 장비'),           next: '🎒 가방' },
  { match: (t) => t.includes('장비 분해'),           next: '🔥 분해' },
  { match: (t) => t.includes('현재 능력치') && t.includes('특성'), next: '📊 능력치' },
  { match: (t) => t.includes('공용 창고') || (t.includes('창고') && t.includes('(')), next: '📦 창고' },
  { match: (t) => (t.includes('보유 소모품') || (t.includes('소모품') && t.includes('('))), next: '🧪 소모품' },
  { match: (t) => (t.includes('보유 펫') || (t.includes('펫') && t.includes('(') && t.includes('동행'))), next: '🐾 펫' },
  { match: (t) => t.includes('강화 대상') && t.includes('('), next: '🔨 강화' },
  { match: (t) => t.includes('제작 레시피') && t.includes('('), next: '⚒️ 제작' }
];

function simplifyTitleTextNodeOrEl(el) {
  if (!el) return;
  // Never touch buttons, selects, options, or tiny counter badges
  if (el.tagName === 'BUTTON' || el.tagName === 'SELECT' || el.tagName === 'OPTION') return;
  if (el.children.length > 0) return;
  const raw = (el.textContent || '').trim();
  if (!raw || raw.length > 48) return;
  for (let i = 0; i < SECTION_TITLE_REWRITES.length; i++) {
    const rule = SECTION_TITLE_REWRITES[i];
    if (rule.match(raw)) {
      if (el.textContent !== rule.next) el.textContent = rule.next;
      return;
    }
  }
}

function simplifyPanelTitlesIn(root) {
  if (!root) return;
  // 1) Simplify header/title leaf elements
  const nodes = root.querySelectorAll('h1, h2, h3, h4, span, div, strong');
  for (let i = 0; i < nodes.length; i++) {
    simplifyTitleTextNodeOrEl(nodes[i]);
  }
  // 2) Simplify verbose <option> labels like "전체 부위 (무기 포함)" -> "전체 부위"
  const opts = root.querySelectorAll('option');
  for (let i = 0; i < opts.length; i++) {
    const o = opts[i];
    const t = (o.textContent || '').trim();
    if (t === '전체 부위 (무기 포함)') {
      o.textContent = '전체 부위';
      const sel = o.parentElement;
      if (sel && sel._saoTriggerBtn) syncSaoSelectTriggerText(sel, sel._saoTriggerBtn);
    }
  }
}

// ==========================================================
// v21.3.2: CUSTOM SAO GAME-STYLE SELECT PICKER (REPLACES OS WHITE DROPDOWN)
// ==========================================================
function inferSelectModalTitle(selectEl) {
  const opts = Array.from(selectEl.options || []);
  const allText = opts.map((o) => o.textContent || '').join(' ');
  const idStr = String(selectEl.id || '').toLowerCase();

  if (allText.includes('전체 부위') || (allText.includes('무기') && allText.includes('망토'))) {
    return '🛡️ 부위 필터 선택';
  }
  if (allText.includes('전체 등급') || (allText.includes('희귀') && allText.includes('전설'))) {
    return '✨ 등급 필터 선택';
  }
  if (idStr.includes('floor') || allText.includes('1층') || allText.includes('2층')) {
    return '🏰 공략 층 선택';
  }
  if (idStr.includes('type') || (allText.includes('던전') && allText.includes('보스'))) {
    return '⚔️ 콘텐츠 종류 선택';
  }
  if (idStr.includes('max') || allText.includes('2명') || allText.includes('4명')) {
    return '👥 최대 인원 선택';
  }
  if (idStr.includes('mincp') || allText.includes('전투력')) {
    return '🔥 최소 전투력 선택';
  }
  const prevLabel = selectEl.previousElementSibling;
  if (prevLabel && prevLabel.tagName === 'LABEL') {
    const lbl = (prevLabel.textContent || '').trim();
    if (lbl) return `⚙️ ${lbl}`;
  }
  return '⚙️ 항목 선택';
}

function getOptionVisualMeta(text, value) {
  const t = String(text || '').trim();
  const v = String(value || '').toLowerCase();

  // Rarity colors
  if (v === 'shabby' || t.startsWith('초라한')) return { icon: '●', color: '#94a3b8' };
  if (v === 'common' || t.startsWith('일반')) return { icon: '●', color: '#f8fafc' };
  if (v === 'rare' || t.startsWith('희귀')) return { icon: '◆', color: '#38bdf8' };
  if (v === 'epic' || t.startsWith('영웅')) return { icon: '◆', color: '#c084fc' };
  if (v === 'legendary' || t.startsWith('전설')) return { icon: '★', color: '#fbbf24' };
  if (v === 'unique' || t.startsWith('유일')) return { icon: '✦', color: '#fb7185' };

  // Equipment slot icons
  if (t.includes('전체 부위') || t.includes('전체 등급') || v === 'all') return { icon: '📋', color: '#e2e8f0' };
  if (v === 'weapon' || t === '무기') return { icon: '⚔️', color: '#fde68a' };
  if (v === 'head' || t.includes('머리')) return { icon: '🪖', color: '#e2e8f0' };
  if (v === 'chest' || t.includes('몸통') || t.includes('갑옷')) return { icon: '🛡️', color: '#e2e8f0' };
  if (v === 'legs' || t.includes('다리') || t.includes('하의')) return { icon: '👖', color: '#e2e8f0' };
  if (v === 'boots' || t.includes('신발')) return { icon: '🥾', color: '#e2e8f0' };
  if (v === 'cloak' || t.includes('망토')) return { icon: '🧥', color: '#e2e8f0' };
  if (v === 'necklace' || t.includes('목걸이')) return { icon: '📿', color: '#7dd3fc' };
  if (v === 'accessory' || t.includes('반지') || t.includes('장신구')) return { icon: '💍', color: '#c4b5fd' };

  return { icon: '◈', color: '#e2e8f0' };
}

function syncSaoSelectTriggerText(selectEl, btn) {
  if (!selectEl || !btn) return;
  const opt = selectEl.options[selectEl.selectedIndex] || selectEl.options[0];
  const labelSpan = btn.querySelector('.sao-select-label');
  if (labelSpan) labelSpan.textContent = opt ? (opt.textContent || '').trim() : '선택';
  btn.disabled = Boolean(selectEl.disabled);
}

function openSaoSelectModal(selectEl, triggerBtn) {
  if (!selectEl || selectEl.disabled) return;
  const existing = document.getElementById('sao-select-overlay');
  if (existing) existing.remove();

  const title = inferSelectModalTitle(selectEl);
  const opts = Array.from(selectEl.options || []);
  const curIdx = selectEl.selectedIndex;

  const overlay = document.createElement('div');
  overlay.id = 'sao-select-overlay';
  overlay.className = 'sao-select-overlay';

  const listHtml = opts
    .map((o, idx) => {
      const isSelected = idx === curIdx;
      const isDisabled = Boolean(o.disabled);
      const label = (o.textContent || '').trim();
      const meta = getOptionVisualMeta(label, o.value);
      return `
        <button type="button" class="sao-select-opt ${isSelected ? 'selected' : ''}" data-optidx="${idx}" ${isDisabled ? 'disabled' : ''}>
          <span class="sao-opt-left">
            <span class="sao-opt-icon" style="color:${meta.color}">${meta.icon}</span>
            <span class="sao-opt-text" style="color:${isSelected ? '#fde047' : meta.color}">${label}</span>
          </span>
          <span class="sao-opt-radio">${isSelected ? '✓' : ''}</span>
        </button>`;
    })
    .join('');

  overlay.innerHTML = `
    <div class="sao-select-card" role="dialog" aria-modal="true">
      <div class="sao-select-head">
        <span class="sao-select-title">${title}</span>
        <button type="button" class="sao-select-x" id="sao-select-close-x">✕</button>
      </div>
      <div class="sao-select-list">${listHtml}</div>
      <div class="sao-select-foot">
        <button type="button" class="sao-select-cancel" id="sao-select-cancel">닫기</button>
      </div>
    </div>
  `;

  const close = () => overlay.remove();
  overlay.addEventListener('click', (ev) => {
    if (ev.target === overlay) close();
  });
  overlay.querySelector('#sao-select-close-x')?.addEventListener('click', close);
  overlay.querySelector('#sao-select-cancel')?.addEventListener('click', close);

  overlay.querySelectorAll('.sao-select-opt').forEach((optBtn) => {
    optBtn.addEventListener('click', () => {
      const idx = Number(optBtn.dataset.optidx);
      if (Number.isNaN(idx) || !selectEl.options[idx]) return;
      const changed = selectEl.selectedIndex !== idx;
      selectEl.selectedIndex = idx;
      selectEl.value = selectEl.options[idx].value;
      syncSaoSelectTriggerText(selectEl, triggerBtn);
      close();
      if (changed) {
        if (selectEl.closest('#modal-inventory')) {
          captureInvScrollState();
          preserveInvScrollUntil = performance.now() + 650;
        }
        selectEl.dispatchEvent(new Event('input', { bubbles: true }));
        selectEl.dispatchEvent(new Event('change', { bubbles: true }));
      }
    });
  });

  document.body.appendChild(overlay);

  // Scroll currently selected option into view smoothly if list is long
  const selEl = overlay.querySelector('.sao-select-opt.selected');
  if (selEl && selEl.scrollIntoView) {
    selEl.scrollIntoView({ block: 'nearest' });
  }
}

function upgradeNativeSelectsIn(root) {
  if (!root) return;
  const selects = root.querySelectorAll('select');
  for (let i = 0; i < selects.length; i++) {
    const sel = selects[i];
    if (sel.dataset.saoSelect === '1') {
      if (sel._saoTriggerBtn) syncSaoSelectTriggerText(sel, sel._saoTriggerBtn);
      continue;
    }
    sel.dataset.saoSelect = '1';
    sel.classList.add('sao-native-select-hidden');

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'sao-select-trigger';
    if (sel.classList.contains('pt-select')) btn.classList.add('pt-style');
    btn.innerHTML = `<span class="sao-select-label"></span><span class="sao-select-caret">▾</span>`;
    syncSaoSelectTriggerText(sel, btn);

    btn.addEventListener('click', (ev) => {
      ev.preventDefault();
      ev.stopPropagation();
      openSaoSelectModal(sel, btn);
    });

    sel.addEventListener('change', () => {
      syncSaoSelectTriggerText(sel, btn);
    });

    sel._saoTriggerBtn = btn;
    sel.insertAdjacentElement('afterend', btn);
  }
}

function setupInvScrollAndConfirmGuards() {
  const modal = document.getElementById('modal-inventory');
  if (!modal) return;

  // Track scroll continuously inside inventory modal
  modal.addEventListener('scroll', () => {
    captureInvScrollState();
  }, { capture: true, passive: true });

  // Capture scroll right before any tap/click inside inventory modal
  modal.addEventListener('pointerdown', (e) => {
    captureInvScrollState();
    if (isInvTabSwitchClick(e.target)) {
      preserveInvScrollUntil = 0;
      invScrollSnapshots.clear();
    } else {
      preserveInvScrollUntil = performance.now() + 650;
    }
  }, { capture: true, passive: true });

  // Intercept "일괄분해" click BEFORE inventory.js runs, and show confirmation dialog
  modal.addEventListener('click', (e) => {
    if (!isInvTabSwitchClick(e.target)) {
      captureInvScrollState();
      preserveInvScrollUntil = performance.now() + 650;
    }

    if (bypassBatchSalvageConfirm) return;
    const btn = e.target?.closest?.('button');
    if (!btn) return;
    const txt = (btn.textContent || '').replace(/\s+/g, '');
    const bid = String(btn.id || '').toLowerCase();
    const isBatchSalvageBtn =
      txt.includes('일괄분해') ||
      bid.includes('bulk-salvage') ||
      bid.includes('batch-salvage') ||
      bid.includes('salvage-bulk');

    if (!isBatchSalvageBtn) return;

    const save = getSaveFn ? getSaveFn() : null;
    const eligibleCount = Array.isArray(save?.bag)
      ? save.bag.filter((it) => it && !it.locked && (it.rarityId === 'shabby' || it.rarityId === 'common')).length
      : 0;

    // If 0 eligible items, let inventory.js show its normal "없습니다" toast directly
    if (eligibleCount <= 0) return;

    e.preventDefault();
    e.stopPropagation();
    e.stopImmediatePropagation();

    openBatchSalvageConfirmModal(eligibleCount, () => {
      captureInvScrollState();
      preserveInvScrollUntil = performance.now() + 650;
      bypassBatchSalvageConfirm = true;
      try {
        btn.click();
      } finally {
        bypassBatchSalvageConfirm = false;
      }
    });
  }, true);
}

export function initWeaponIconRenderer(getSaveCallback) {
  getSaveFn = getSaveCallback;
  if (initialized) return;
  initialized = true;

  // Capture last clicked gear/weapon UID for detail/stage views
  document.addEventListener('click', (e) => {
    const save = getSaveFn ? getSaveFn() : null;
    if (!save) return;
    const eqEl = e.target?.closest?.('[data-eqslot]');
    if (eqEl) {
      const sid = eqEl.dataset.eqslot;
      if (sid && save.equipped?.[sid]?.uid) {
        lastSelectedItemUid = save.equipped[sid].uid;
        return;
      }
    }
    const itemMap = buildEquipMap(save);
    let cur = e.target;
    for (let depth = 0; depth < 5 && cur && cur !== document.body; depth++) {
      const found = findItemFromElementAttrs(cur, itemMap);
      if (found) {
        lastSelectedItemUid = found.uid;
        break;
      }
      cur = cur.parentElement;
    }
  }, true);

  const observeTarget = (elId, kind) => {
    const el = document.getElementById(elId);
    if (!el || typeof MutationObserver === 'undefined') return;
    let scheduled = false;
    const run = () => {
      scheduled = false;
      simplifyPanelTitlesIn(el);
      stripMpUiIn(el, kind);
      upgradeNativeSelectsIn(el);
      if (kind === 'inventory') mountInvCenterAvatar(el);
      const save = getSaveFn ? getSaveFn() : null;
      if (!save) return;
      if (kind === 'inventory' || kind === 'forge' || kind === 'shop') {
        const itemMap = buildEquipMap(save);
        enhanceRoot(el, save, itemMap, kind);
        enhanceConsumablePotionsIn(el, save, kind);
      }
      if (kind === 'inventory' && performance.now() <= preserveInvScrollUntil) {
        restoreInvScrollState();
      }
    };
    const obs = new MutationObserver(() => {
      if (kind === 'inventory' && performance.now() <= preserveInvScrollUntil) {
        restoreInvScrollState();
      }
      if (!scheduled) {
        scheduled = true;
        requestAnimationFrame(run);
      }
    });
    obs.observe(el, { childList: true, subtree: true });
  };

  setupInvScrollAndConfirmGuards();
  observeTarget('inv-root', 'inventory');
  observeTarget('inventory-root', 'inventory');
  observeTarget('forge-root', 'forge');
  observeTarget('shop-root', 'shop');
  observeTarget('partyboard-root', 'party');
  observeTarget('guild-root', 'guild');
  observeTarget('duel-root', 'duel');
  observeTarget('skills-root', 'skills');
  upgradeNativeSelectsIn(document.body);
}
