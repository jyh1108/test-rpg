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
  ['hp_common', 'hp_rare', 'hp_epic', 'hp_legendary'].forEach((pid) => {
    const img = new Image();
    img.src = `./assets/consumables/${pid}.png`;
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
const HP_POTION_ICON_FILES = {
  hp_common: './assets/consumables/hp_common.png',
  hp_shabby: './assets/consumables/hp_common.png',
  hp_rare: './assets/consumables/hp_rare.png',
  hp_uncommon: './assets/consumables/hp_rare.png',
  hp_epic: './assets/consumables/hp_epic.png',
  hp_legendary: './assets/consumables/hp_legendary.png',
  hp_unique: './assets/consumables/hp_legendary.png'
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
    img.alt = potionId;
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

  // 2) Inventory Consumables tab: replace hp_* icons & hide Slot 3 quickslot assignment button
  if (kind === 'inventory') {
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
          continue;
        }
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
