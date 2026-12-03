import { ACTIVE_WEAPON_ORDER, getWeaponIconPath } from './weaponSystem.js';

let getSaveFn = null;
let lastSelectedWeaponUid = null;
let initialized = false;
let preloaded = false;

function buildWeaponMap(save) {
  const map = new Map();
  if (!save) return map;
  const add = (it) => {
    if (it && it.slot === 'weapon' && it.uid) map.set(it.uid, it);
  };
  add(save.equipped?.weapon);
  (save.bag || []).forEach(add);
  (save.storage || []).forEach(add);
  (save.merchantDeals || []).forEach((d) => add(d?.item));
  return map;
}

function makeImgEl(path, altText, sizeClass = '') {
  const img = document.createElement('img');
  img.className = `wep-icon-img ${sizeClass}`.trim();
  img.src = path;
  img.alt = altText || 'weapon';
  img.loading = 'lazy';
  img.draggable = false;
  return img;
}

/**
 * Replaces the emoji icon inside a slot/card element with our PNG weapon image,
 * while preserving all overlay badges (level, +plus, lock, element, discount tag, check mark).
 */
function injectWeaponImgIntoSlot(container, item, sizeClass = '') {
  if (!container || !item) return false;
  const path = getWeaponIconPath(item);
  if (!path) return false;

  // Already injected with the exact same path?
  const existing = container.querySelector(':scope > img.wep-icon-img, :scope > .rpg-icon > img.wep-icon-img, :scope > .rpg-slot-icon > img.wep-icon-img, :scope > .fg-tile-icon > img.wep-icon-img, :scope > .fg-stage-icon > img.wep-icon-img');
  if (existing && existing.getAttribute('src') === path) return true;

  // 1) Look for a dedicated icon child element
  const iconChild = container.querySelector(
    ':scope > .rpg-icon, :scope > .rpg-slot-icon, :scope > .slot-icon, :scope > .inv-item-icon, :scope > .inv-detail-icon, :scope > .fg-tile-icon, :scope > .fg-item-icon, :scope > .fg-stage-icon, :scope > .fg-icon-box, :scope > .fg-res-icon'
  );
  if (iconChild) {
    iconChild.innerHTML = '';
    iconChild.appendChild(makeImgEl(path, item.name, sizeClass));
    container.classList.add('has-wep-img');
    return true;
  }

  // 2) For .sh-icon-box (Shop deals): keep .sh-disc-tag badge, strip bare emoji text nodes, append <img>
  if (container.classList.contains('sh-icon-box')) {
    Array.from(container.childNodes).forEach((node) => {
      if (node.nodeType === Node.TEXT_NODE && node.textContent.trim()) {
        node.textContent = '';
      }
    });
    const oldImg = container.querySelector('img.wep-icon-img');
    if (oldImg) oldImg.remove();
    container.appendChild(makeImgEl(path, item.name, 'shop'));
    container.classList.add('has-wep-img');
    return true;
  }

  // 3) Fallback: find a direct child span/div that holds only the weapon emoji (not a badge)
  const candidates = Array.from(container.children).filter((ch) => {
    const cls = String(ch.className || '');
    if (cls.includes('badge') || cls.includes('tag') || cls.includes('lv') || cls.includes('plus') || cls.includes('elem') || cls.includes('lock') || cls.includes('check') || cls.includes('label') || cls.includes('name')) {
      return false;
    }
    const txt = (ch.textContent || '').trim();
    return txt.length > 0 && txt.length <= 4 && ch.children.length === 0;
  });
  if (candidates.length > 0) {
    candidates[0].innerHTML = '';
    candidates[0].appendChild(makeImgEl(path, item.name, sizeClass));
    container.classList.add('has-wep-img');
    return true;
  }

  // 4) Last fallback: bare emoji text node directly inside the slot container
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

function findWeaponFromDataset(el, wepMap) {
  if (!el || !el.dataset) return null;
  for (const val of Object.values(el.dataset)) {
    if (val && wepMap.has(val)) return wepMap.get(val);
  }
  return null;
}

function enhanceRoot(root, save, wepMap, rootKind) {
  if (!root || !save) return;

  // 1) Equipped weapon slot in Inventory
  if (rootKind === 'inventory' && save.equipped?.weapon) {
    const eqWepEl = root.querySelector('[data-eqslot="weapon"]');
    if (eqWepEl) injectWeaponImgIntoSlot(eqWepEl, save.equipped.weapon, 'slot');
  }

  // 2) All tiles / cards with any data-* attribute matching a weapon UID
  const dataEls = root.querySelectorAll('[data-uid], [data-itemuid], [data-baguid], [data-storuid], [data-celluid], [data-fguid], [data-duid], [data-equipuid]');
  dataEls.forEach((el) => {
    const item = findWeaponFromDataset(el, wepMap);
    if (!item) return;
    // Skip action buttons inside detail bars (only inject into tile/card containers)
    if (el.tagName === 'BUTTON' && !el.className.includes('slot') && !el.className.includes('cell') && !el.className.includes('tile') && !el.className.includes('card')) {
      return;
    }
    injectWeaponImgIntoSlot(el, item, 'slot');
  });

  // 3) Detail / Forge Stage big icon box
  if (rootKind === 'inventory') {
    const detailIconBox = root.querySelector('.inv-detail-icon, .detail-icon-box, .inv-selected-icon');
    if (detailIconBox) {
      // Find matching weapon via action button uid inside detail panel or last clicked weapon
      let targetItem = null;
      const detailRoot = detailIconBox.closest('.inv-detail, .inv-detail-card, .inv-detail-panel, .inv-right-panel') || root;
      const btnWithUid = detailRoot.querySelector('[data-uid], [data-itemuid], [data-lockuid], [data-equipuid], [data-salvageuid]');
      if (btnWithUid) targetItem = findWeaponFromDataset(btnWithUid, wepMap);
      if (!targetItem && lastSelectedWeaponUid && wepMap.has(lastSelectedWeaponUid)) {
        const cand = wepMap.get(lastSelectedWeaponUid);
        if (detailRoot.textContent && detailRoot.textContent.includes(cand.name)) {
          targetItem = cand;
        }
      }
      if (targetItem) {
        const path = getWeaponIconPath(targetItem);
        if (path) {
          detailIconBox.innerHTML = '';
          detailIconBox.appendChild(makeImgEl(path, targetItem.name, 'detail'));
          detailIconBox.classList.add('has-wep-img');
        }
      }
    }
  }

  if (rootKind === 'forge') {
    // Active selected forge tile or enhance stage
    const activeTile = root.querySelector('.active[data-fguid], .selected[data-fguid]');
    const activeItem = activeTile ? findWeaponFromDataset(activeTile, wepMap) : (lastSelectedWeaponUid ? wepMap.get(lastSelectedWeaponUid) : null);
    if (activeItem) {
      const stageIcon = root.querySelector('.fg-stage-icon, .fg-target-icon, .fg-anvil-icon');
      if (stageIcon) {
        const path = getWeaponIconPath(activeItem);
        if (path) {
          stageIcon.innerHTML = '';
          stageIcon.appendChild(makeImgEl(path, activeItem.name, 'detail'));
          stageIcon.classList.add('has-wep-img');
        }
      }
    }
    // Crafted result overlay (newest item in bag[0])
    const newest = save.bag?.[0];
    if (newest && newest.slot === 'weapon') {
      const craftIcon = root.querySelector('.fg-craft-res-icon, .fg-res-icon');
      if (craftIcon && root.textContent && root.textContent.includes(newest.name)) {
        const path = getWeaponIconPath(newest);
        if (path) {
          craftIcon.innerHTML = '';
          craftIcon.appendChild(makeImgEl(path, newest.name, 'detail'));
          craftIcon.classList.add('has-wep-img');
        }
      }
    }
  }

  // 4) Shop Today's Special Deals (.sh-card + [data-buydeal])
  if (rootKind === 'shop' && Array.isArray(save.merchantDeals)) {
    root.querySelectorAll('[data-buydeal]').forEach((btn) => {
      const idx = Number(btn.dataset.buydeal);
      const deal = save.merchantDeals[idx];
      if (!deal || deal.kind !== 'gear' || deal.item?.slot !== 'weapon') return;
      const card = btn.closest('.sh-card');
      const iconBox = card?.querySelector('.sh-icon-box');
      if (iconBox) injectWeaponImgIntoSlot(iconBox, deal.item, 'shop');
    });
  }
}

export function refreshWeaponIcons() {
  if (!getSaveFn) return;
  const save = getSaveFn();
  if (!save) return;
  const wepMap = buildWeaponMap(save);
  enhanceRoot(document.getElementById('inventory-root'), save, wepMap, 'inventory');
  enhanceRoot(document.getElementById('forge-root'), save, wepMap, 'forge');
  enhanceRoot(document.getElementById('shop-root'), save, wepMap, 'shop');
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
}

export function initWeaponIconRenderer(getSaveCallback) {
  getSaveFn = getSaveCallback;
  if (initialized) return;
  initialized = true;

  // Capture last clicked weapon UID for detail/stage views
  document.addEventListener('click', (e) => {
    const save = getSaveFn ? getSaveFn() : null;
    if (!save) return;
    const eqEl = e.target?.closest?.('[data-eqslot="weapon"]');
    if (eqEl && save.equipped?.weapon?.uid) {
      lastSelectedWeaponUid = save.equipped.weapon.uid;
      return;
    }
    const uidEl = e.target?.closest?.('[data-uid], [data-itemuid], [data-baguid], [data-storuid], [data-celluid], [data-fguid]');
    if (uidEl) {
      const wepMap = buildWeaponMap(save);
      const found = findWeaponFromDataset(uidEl, wepMap);
      if (found) lastSelectedWeaponUid = found.uid;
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
      const wepMap = buildWeaponMap(save);
      enhanceRoot(el, save, wepMap, kind);
    };
    const obs = new MutationObserver(() => {
      if (!scheduled) {
        scheduled = true;
        requestAnimationFrame(run);
      }
    });
    obs.observe(el, { childList: true, subtree: true });
  };

  observeTarget('inventory-root', 'inventory');
  observeTarget('forge-root', 'forge');
  observeTarget('shop-root', 'shop');
}
