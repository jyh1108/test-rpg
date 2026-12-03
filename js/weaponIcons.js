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
  enhanceRoot(document.getElementById('inv-root') || document.getElementById('inventory-root'), save, itemMap, 'inventory');
  enhanceRoot(document.getElementById('forge-root'), save, itemMap, 'forge');
  enhanceRoot(document.getElementById('shop-root'), save, itemMap, 'shop');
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
      const save = getSaveFn ? getSaveFn() : null;
      if (!save) return;
      const itemMap = buildEquipMap(save);
      enhanceRoot(el, save, itemMap, kind);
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
}
