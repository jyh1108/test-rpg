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

function makeImgEl(path, altText, sizeClass = '', fallbackNode = null) {
  const img = document.createElement('img');
  img.className = `wep-icon-img ${sizeClass}`.trim();
  img.src = path;
  img.alt = altText || 'weapon';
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
 * Replaces the <svg>, legacy <img>, or emoji inside a weapon slot/card with our 2D PNG icon,
 * while preserving all badges (Lv.X, +강화, 잠금, 속성, 할인 태그 등).
 */
function injectWeaponImgIntoSlot(container, item, sizeClass = 'slot') {
  if (!container || !item) return false;
  const path = getWeaponIconPath(item);
  if (!path) return false;

  // Already injected with this exact image? Skip to avoid re-triggering MutationObserver.
  const existing = container.querySelector('img.wep-icon-img');
  if (existing && existing.getAttribute('src') === path) return true;
  if (existing) {
    existing.src = path;
    existing.alt = item.name || 'weapon';
    return true;
  }

  // 1) Replace inline <svg> weapon artwork directly (Inventory / Forge slots use SVG icons!)
  const svgs = Array.from(container.querySelectorAll('svg')).filter((s) => !isCrestSvg(s));
  if (svgs.length > 0) {
    const targetSvg = svgs[0];
    const img = makeImgEl(path, item.name, sizeClass, targetSvg);
    targetSvg.replaceWith(img);
    container.classList.add('has-wep-img');
    return true;
  }

  // 2) Replace existing non-badge <img> (if slot uses external .svg/.png art)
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

  // 3) Dedicated icon child element (emoji or empty icon holder)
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

  // 4) Shop .sh-icon-box: keep .sh-disc-tag badge, clear bare emoji text, append <img>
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

  // 5) Fallback: child element containing only an emoji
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

  // 6) Last fallback: bare emoji text node directly inside container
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

function findWeaponFromElementAttrs(el, wepMap) {
  if (!el || !el.attributes) return null;
  for (let i = 0; i < el.attributes.length; i++) {
    const attr = el.attributes[i];
    if (attr.name.startsWith('data-') && attr.value && wepMap.has(attr.value)) {
      return wepMap.get(attr.value);
    }
  }
  return null;
}

function isActionButton(el) {
  if (!el || el.tagName !== 'BUTTON') return false;
  const cls = String(el.className || '');
  // Allow slot/cell/tile/card buttons, skip action buttons like "장착", "분해", "잠금", "강화"
  if (cls.includes('slot') || cls.includes('cell') || cls.includes('tile') || cls.includes('card') || cls.includes('rpg-')) {
    return false;
  }
  return true;
}

function enhanceRoot(root, save, wepMap, rootKind) {
  if (!root || !save) return;

  // 1) Equipped weapon slot in Inventory (always data-eqslot="weapon")
  if (rootKind === 'inventory' && save.equipped?.weapon) {
    const eqWepEl = root.querySelector('[data-eqslot="weapon"]');
    if (eqWepEl) injectWeaponImgIntoSlot(eqWepEl, save.equipped.weapon, 'slot');
  }

  // 2) Scan EVERY element inside root for ANY data-* attribute holding a weapon UID
  //    (zero dependency on specific data-* attribute names!)
  const allEls = root.querySelectorAll('*');
  const matchedContainers = new Set();
  for (let i = 0; i < allEls.length; i++) {
    const el = allEls[i];
    const item = findWeaponFromElementAttrs(el, wepMap);
    if (!item) continue;
    if (isActionButton(el)) continue;
    matchedContainers.add(el);
    injectWeaponImgIntoSlot(el, item, 'slot');
  }

  // 3) Inventory Detail Popup / Right Detail Card big icon
  if (rootKind === 'inventory') {
    const detailPanel = root.querySelector('.inv-detail-overlay, .inv-detail-modal, .inv-detail-card, .inv-detail-panel, .inv-item-detail, .inv-popup');
    if (detailPanel) {
      let targetItem = null;
      const panelEls = detailPanel.querySelectorAll('*');
      for (let i = 0; i < panelEls.length; i++) {
        const found = findWeaponFromElementAttrs(panelEls[i], wepMap);
        if (found) { targetItem = found; break; }
      }
      if (!targetItem && lastSelectedWeaponUid && wepMap.has(lastSelectedWeaponUid)) {
        const cand = wepMap.get(lastSelectedWeaponUid);
        if (detailPanel.textContent && detailPanel.textContent.includes(cand.name)) {
          targetItem = cand;
        }
      }
      if (targetItem) {
        const iconBox = detailPanel.querySelector('.inv-detail-icon, .detail-icon-box, .rpg-slot, .rpg-cell') || detailPanel;
        injectWeaponImgIntoSlot(iconBox, targetItem, 'detail');
      }
    }
  }

  // 4) Forge Stage / Crafted Result big icon
  if (rootKind === 'forge') {
    let activeItem = null;
    const activeTile = root.querySelector('.active, .selected');
    if (activeTile) activeItem = findWeaponFromElementAttrs(activeTile, wepMap);
    if (!activeItem && lastSelectedWeaponUid && wepMap.has(lastSelectedWeaponUid)) {
      const cand = wepMap.get(lastSelectedWeaponUid);
      if (root.textContent && root.textContent.includes(cand.name)) activeItem = cand;
    }
    if (activeItem) {
      const stageBox = root.querySelector('.fg-stage-icon, .fg-target-icon, .fg-anvil-icon, .fg-stage-slot, .fg-stage-toprow ~ * .rpg-slot');
      if (stageBox) {
        injectWeaponImgIntoSlot(stageBox, activeItem, 'detail');
      } else {
        // Fallback: first standalone non-tile <svg> inside the enhance stage area
        const stageArea = root.querySelector('.fg-stage, .fg-left, .fg-enhance-stage');
        if (stageArea) {
          const stageSvg = Array.from(stageArea.querySelectorAll('svg')).find((s) => !matchedContainers.has(s.parentElement));
          if (stageSvg) injectWeaponImgIntoSlot(stageSvg.parentElement, activeItem, 'detail');
        }
      }
    }
    const newest = save.bag?.[0];
    if (newest && newest.slot === 'weapon') {
      const craftOverlay = root.querySelector('.fg-craft-overlay, .fg-craft-result, .fg-res-card');
      if (craftOverlay && craftOverlay.textContent && craftOverlay.textContent.includes(newest.name)) {
        const craftIcon = craftOverlay.querySelector('.fg-craft-res-icon, .fg-res-icon, .rpg-slot') || craftOverlay;
        injectWeaponImgIntoSlot(craftIcon, newest, 'detail');
      }
    }
  }

  // 5) Shop Today's Special Deals (.sh-card + [data-buydeal])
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
  enhanceRoot(document.getElementById('inv-root') || document.getElementById('inventory-root'), save, wepMap, 'inventory');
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
    const wepMap = buildWeaponMap(save);
    let cur = e.target;
    for (let depth = 0; depth < 5 && cur && cur !== document.body; depth++) {
      const found = findWeaponFromElementAttrs(cur, wepMap);
      if (found) {
        lastSelectedWeaponUid = found.uid;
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

  // Correct IDs from index.html: #inv-root, #forge-root, #shop-root!
  observeTarget('inv-root', 'inventory');
  observeTarget('inventory-root', 'inventory');
  observeTarget('forge-root', 'forge');
  observeTarget('shop-root', 'shop');
}
