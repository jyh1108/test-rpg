import { RARITIES, EQUIP_SLOTS, GEAR_SETS } from './data.js';
import { CONSUMABLE_ITEMS, addConsumable, getConsumableCount } from './consumables.js';
import {
  CRAFT_MATERIALS,
  CRAFT_MATERIAL_ORDER,
  getMaterialCount,
  addMaterial,
  consumeMaterial
} from './materials.js';

let ctx = null;

const uiState = {
  tab: 'consumables', // 'consumables' | 'growth' | 'merchant' | 'convenience'
  consSub: 'hp_mp'    // 'hp_mp' | 'buff'
};

const MERCHANT_REFRESH_COST = 120;
const MAX_SLOT_CAPACITY = 100;

// --- 1. Shop Catalogs ---
const POTION_CATALOG = [
  { id: 'hp_common',    minFloor: 1, price: 40,  group: 'hp_mp' },
  { id: 'mp_common',    minFloor: 1, price: 40,  group: 'hp_mp' },
  { id: 'hp_rare',      minFloor: 2, price: 110, group: 'hp_mp' },
  { id: 'mp_rare',      minFloor: 2, price: 110, group: 'hp_mp' },
  { id: 'hp_epic',      minFloor: 4, price: 260, group: 'hp_mp' },
  { id: 'mp_epic',      minFloor: 4, price: 260, group: 'hp_mp' },

  { id: 'buff_str_common', minFloor: 1, price: 90,  group: 'buff' },
  { id: 'buff_vit_common', minFloor: 1, price: 90,  group: 'buff' },
  { id: 'buff_agi_common', minFloor: 1, price: 90,  group: 'buff' },
  { id: 'buff_dex_common', minFloor: 1, price: 90,  group: 'buff' },
  { id: 'buff_res_common', minFloor: 1, price: 90,  group: 'buff' },
  { id: 'buff_wil_common', minFloor: 1, price: 90,  group: 'buff' },

  { id: 'buff_str_rare',   minFloor: 3, price: 220, group: 'buff' },
  { id: 'buff_vit_rare',   minFloor: 3, price: 220, group: 'buff' },
  { id: 'buff_agi_rare',   minFloor: 3, price: 220, group: 'buff' },
  { id: 'buff_dex_rare',   minFloor: 3, price: 220, group: 'buff' },
  { id: 'buff_res_rare',   minFloor: 3, price: 220, group: 'buff' },
  { id: 'buff_wil_rare',   minFloor: 3, price: 220, group: 'buff' }
];

const GROWTH_CATALOG = [
  { id: 'stone_1',  type: 'stone', qty: 1,  price: 80,  minFloor: 1, icon: '💎', rarityId: 'common',    name: '강화석 1개', desc: '대장간에서 장비를 강화하는 필수 재료입니다.' },
  { id: 'stone_5',  type: 'stone', qty: 5,  price: 380, minFloor: 1, icon: '💎', rarityId: 'rare',      name: '강화석 5개 묶음', desc: '강화석 5개를 소폭 할인된 가격에 구매합니다.' },
  { id: 'stone_10', type: 'stone', qty: 10, price: 720, minFloor: 2, icon: '💠', rarityId: 'epic',      name: '강화석 10개 묶음', desc: '고강화 도전용 대용량 강화석 묶음입니다.' },
  { id: 'scroll_1', type: 'scroll', qty: 1, price: 260, minFloor: 1, icon: '📜', rarityId: 'epic',      name: '강화 보조 주문서', desc: '대장간 강화 시 체크하여 사용하면 강화 성공률이 +10% 증가합니다.' },
  { id: 'exp_boost', type: 'exp_boost', battles: 3, price: 240, minFloor: 1, icon: '✨', rarityId: 'rare', name: '경험치 부스터 (3판)', desc: '던전·보스 클리어 3회 동안 획득 경험치(EXP) +30% 증가!' },
  { id: 'luck_boost', type: 'luck_boost', battles: 3, price: 320, minFloor: 1, icon: '🍀', rarityId: 'epic', name: '행운 부스터 (3판)', desc: '던전·보스 3회 동안 장비 및 전용 재료 드랍 확률 1.5배 상승!' },
  { id: 'box_supply', type: 'box', itemId: 'box_supply', price: 350, minFloor: 1, icon: '🎁', rarityId: 'common', name: '모험가 보급 상자', desc: '인벤토리 [소모품] 탭에서 개봉해 콜·강화석·포션·장비를 획득합니다.' },
  { id: 'box_hero',   type: 'box', itemId: 'box_hero',   price: 950, minFloor: 3, icon: '🎁', rarityId: 'epic',   name: '영웅의 선물상자', desc: '개봉 시 희귀~전설 장비 1개 확정 + 상급 포션·강화석 획득!' }
];

// --- 2. Save Migration & Helpers ---
export function ensureShopSave(charObj) {
  if (!charObj) return;
  if (!charObj.bagCapacity) charObj.bagCapacity = 60;
  if (!charObj.storageCapacity) charObj.storageCapacity = 60;
  if (typeof charObj.enhanceScrolls !== 'number') charObj.enhanceScrolls = 0;
  if (!charObj.boosters || typeof charObj.boosters !== 'object') {
    charObj.boosters = { expBattles: 0, luckBattles: 0 };
  }
  if (!Array.isArray(charObj.merchantDeals)) {
    charObj.merchantDeals = [];
  }
  if (typeof charObj.merchantFresh !== 'boolean') {
    charObj.merchantFresh = false;
  }
}

export function refreshMerchantDeals(save, generateLootFn, markFresh = true) {
  if (!save) return;
  ensureShopSave(save);
  const fl = Math.min(5, Math.max(1, save.unlockedFloor || 1));
  const deals = [];

  // Deal 1: Discounted Enhancement Stones (5 ~ 8 stones, 25% off)
  const stQty = 4 + Math.min(4, fl);
  const stOrig = stQty * 80;
  const stPrice = Math.round(stOrig * 0.72);
  deals.push({
    id: 'm_stone',
    kind: 'stone',
    qty: stQty,
    name: `특가 강화석 ${stQty}개`,
    desc: '떠돌이 상인 한정 할인 강화석 묶음 (1회 한정)',
    icon: '💎',
    rarityId: 'rare',
    origPrice: stOrig,
    price: stPrice,
    discountPct: 28,
    sold: false
  });

  // Deal 2: Exclusive Floor Crafting Material (1~2 of unlocked floor or below)
  const matFloor = Math.max(1, fl - (Math.random() < 0.35 && fl > 1 ? 1 : 0));
  const matObj = CRAFT_MATERIALS[`mat_f${matFloor}`] || CRAFT_MATERIALS.mat_f1;
  const matQty = Math.random() < 0.45 ? 2 : 1;
  const matPrice = (110 + matFloor * 75) * matQty;
  deals.push({
    id: 'm_mat',
    kind: 'material',
    matId: matObj.id,
    qty: matQty,
    name: `${matObj.name} x${matQty}`,
    desc: `${matFloor}층 대장간 구간 랜덤 장비 제작에 쓰이는 전용 재료`,
    icon: matObj.icon,
    rarityId: matObj.rarityId,
    origPrice: Math.round(matPrice * 1.25),
    price: matPrice,
    discountPct: 20,
    sold: false
  });

  // Deal 3: Scroll or Hero Box or Epic Elixir
  const r3 = Math.random();
  if (r3 < 0.4) {
    deals.push({
      id: 'm_scroll',
      kind: 'scroll',
      qty: 2,
      name: '강화 보조 주문서 x2',
      desc: '대장간 강화 성공률 +10% 주문서 특가 2장 세트',
      icon: '📜',
      rarityId: 'epic',
      origPrice: 520,
      price: 390,
      discountPct: 25,
      sold: false
    });
  } else if (r3 < 0.75) {
    const boxId = fl >= 3 ? 'box_hero' : 'box_supply';
    const boxDef = CONSUMABLE_ITEMS[boxId];
    const orig = boxId === 'box_hero' ? 950 : 350;
    deals.push({
      id: 'm_box',
      kind: 'consumable',
      itemId: boxId,
      qty: 1,
      name: `${boxDef.name} (특가)`,
      desc: boxDef.desc,
      icon: boxDef.icon,
      rarityId: boxDef.rarityId,
      origPrice: orig,
      price: Math.round(orig * 0.75),
      discountPct: 25,
      sold: false
    });
  } else {
    const epicElixirs = ['buff_str_epic', 'buff_vit_epic', 'buff_agi_epic', 'buff_wil_epic'];
    const eid = epicElixirs[Math.floor(Math.random() * epicElixirs.length)];
    const edef = CONSUMABLE_ITEMS[eid];
    deals.push({
      id: 'm_elixir',
      kind: 'consumable',
      itemId: eid,
      qty: 2,
      name: `${edef.name} x2`,
      desc: edef.desc,
      icon: edef.icon,
      rarityId: edef.rarityId,
      origPrice: 640,
      price: 450,
      discountPct: 30,
      sold: false
    });
  }

  // Deal 4: Rare ~ Epic Random Gear Piece (Job-compatible)
  if (generateLootFn) {
    const gearRarity = Math.random() < 0.28 ? 'epic' : 'rare';
    const gearItem = generateLootFn({
      floorNum: fl,
      jobId: save.jobId,
      forcedRarity: gearRarity
    });
    const baseGearPrice = (gearRarity === 'epic' ? 750 : 380) + fl * 160;
    deals.push({
      id: 'm_gear',
      kind: 'gear',
      item: gearItem,
      name: `[${RARITIES[gearItem.rarityId].name} Lv.${gearItem.itemLevel}] ${gearItem.name}`,
      desc: '',
      icon: (EQUIP_SLOTS.find((s) => s.id === gearItem.slot) || { icon: '⚔️' }).icon,
      rarityId: gearItem.rarityId,
      origPrice: Math.round(baseGearPrice * 1.25),
      price: baseGearPrice,
      discountPct: 20,
      sold: false
    });
  }

  save.merchantDeals = deals;
  if (markFresh) save.merchantFresh = true;
}

export function updateShopHudWidget(save, isTownMode) {
  const btn = document.getElementById('btn-open-shop');
  const dot = document.getElementById('shop-fresh-badge');
  if (!btn) return;
  btn.classList.toggle('hidden', !isTownMode);
  if (dot && save) {
    dot.classList.toggle('hidden', !save.merchantFresh);
  }
}

export function initShopUI(callbacks) {
  ctx = callbacks;
}

export function openShopModal(initialTab = null) {
  if (!ctx) return;
  const save = ctx.getSave();
  ensureShopSave(save);
  if (save.merchantDeals.length === 0) {
    refreshMerchantDeals(save, ctx.generateLootItem, false);
    ctx.persistSave();
  }
  if (initialTab) uiState.tab = initialTab;
  save.merchantFresh = false;
  ctx.persistSave();
  ctx.updateHud();
  renderShop();
  document.getElementById('modal-shop').classList.remove('hidden');
}

// --- 3. Render Shop UI ---
function renderShop() {
  const root = document.getElementById('shop-root');
  if (!root || !ctx) return;
  const save = ctx.getSave();
  ensureShopSave(save);

  let bodyHtml = '';
  if (uiState.tab === 'consumables') bodyHtml = buildConsumablesTab(save);
  else if (uiState.tab === 'growth') bodyHtml = buildGrowthTab(save);
  else if (uiState.tab === 'merchant') bodyHtml = buildMerchantTab(save);
  else bodyHtml = buildConvenienceTab(save);

  root.innerHTML = `
    <div class="sh-head">
      <div class="sh-title">🏪 아인크라드 상점</div>
      <div class="sh-curr-group">
        <span class="sh-curr-pill">COL <strong>${save.col.toLocaleString()}</strong></span>
        <span class="sh-curr-pill">💎 <strong>${save.stone}</strong></span>
        <button class="inv-close-red" id="sh-close-btn">✕</button>
      </div>
    </div>

    <div class="sh-tabs">
      <button class="sh-tab-btn ${uiState.tab === 'consumables' ? 'active' : ''}" data-shtab="consumables">
        <span>🧪</span><span>소모품</span>
      </button>
      <button class="sh-tab-btn ${uiState.tab === 'growth' ? 'active' : ''}" data-shtab="growth">
        <span>💎</span><span>성장·버프</span>
      </button>
      <button class="sh-tab-btn ${uiState.tab === 'merchant' ? 'active' : ''}" data-shtab="merchant">
        <span>🎲</span><span>오늘의 특가</span>
      </button>
      <button class="sh-tab-btn ${uiState.tab === 'convenience' ? 'active' : ''}" data-shtab="convenience">
        <span>📦</span><span>편의·교환</span>
      </button>
    </div>

    <div class="sh-body">
      ${bodyHtml}
    </div>
  `;

  bindShopEvents(save);
}

function buildConsumablesTab(save) {
  const fl = Math.max(1, save.unlockedFloor || 1);
  const items = POTION_CATALOG.filter((p) => p.group === uiState.consSub);

  const cardsHtml = items.map((entry) => {
    const def = CONSUMABLE_ITEMS[entry.id];
    const locked = fl < entry.minFloor;
    const owned = getConsumableCount(save, entry.id);
    const lack1 = save.col < entry.price;
    const lack5 = save.col < entry.price * 5;

    return `
      <div class="sh-card ${locked ? 'locked' : ''}">
        <div class="sh-card-left">
          <div class="sh-icon-box rarity-${def.rarityId}">${def.icon}</div>
          <div class="sh-info">
            <h4>
              <span class="text-${def.rarityId}">${def.name}</span>
              <span class="sh-owned-tag">보유 ${owned}</span>
            </h4>
            <p>${def.desc}</p>
            <div class="sh-price-line ${lack1 && !locked ? 'lack' : ''}">
              ${locked ? `🔒 ${entry.minFloor}층 도달 시 해금` : `💰 ${entry.price.toLocaleString()} Col`}
            </div>
          </div>
        </div>
        <div class="sh-actions">
          <button class="sh-buy-btn" data-buypot="${entry.id}" data-qty="1" data-price="${entry.price}" ${locked || lack1 ? 'disabled' : ''}>1개 구매</button>
          <button class="sh-buy-btn multi" data-buypot="${entry.id}" data-qty="5" data-price="${entry.price * 5}" ${locked || lack5 ? 'disabled' : ''}>5개 (${(entry.price * 5).toLocaleString()})</button>
        </div>
      </div>`;
  }).join('');

  return `
    <div class="sh-chip-row">
      <button class="sh-chip ${uiState.consSub === 'hp_mp' ? 'active' : ''}" data-csub="hp_mp">🧪 체력 · 마나 포션</button>
      <button class="sh-chip ${uiState.consSub === 'buff' ? 'active' : ''}" data-csub="buff">💪 능력치 버프 포션 (60초)</button>
    </div>
    <div class="sh-list">${cardsHtml}</div>`;
}

function buildGrowthTab(save) {
  const fl = Math.max(1, save.unlockedFloor || 1);
  const expLeft = save.boosters?.expBattles || 0;
  const luckLeft = save.boosters?.luckBattles || 0;
  const scrolls = save.enhanceScrolls || 0;

  const cardsHtml = GROWTH_CATALOG.map((g) => {
    const locked = fl < g.minFloor;
    const lack = save.col < g.price;
    let ownedBadge = '';
    if (g.type === 'scroll') ownedBadge = `<span class="sh-owned-tag">보유 ${scrolls}장</span>`;
    else if (g.type === 'exp_boost' && expLeft > 0) ownedBadge = `<span class="sh-owned-tag">적용중 ${expLeft}판</span>`;
    else if (g.type === 'luck_boost' && luckLeft > 0) ownedBadge = `<span class="sh-owned-tag">적용중 ${luckLeft}판</span>`;
    else if (g.type === 'box') ownedBadge = `<span class="sh-owned-tag">보유 ${getConsumableCount(save, g.itemId)}</span>`;

    return `
      <div class="sh-card ${locked ? 'locked' : ''}">
        <div class="sh-card-left">
          <div class="sh-icon-box rarity-${g.rarityId}">${g.icon}</div>
          <div class="sh-info">
            <h4><span class="text-${g.rarityId}">${g.name}</span> ${ownedBadge}</h4>
            <p>${g.desc}</p>
            <div class="sh-price-line ${lack && !locked ? 'lack' : ''}">
              ${locked ? `🔒 ${g.minFloor}층 도달 시 해금` : `💰 ${g.price.toLocaleString()} Col`}
            </div>
          </div>
        </div>
        <div class="sh-actions">
          <button class="sh-buy-btn" data-buygrowth="${g.id}" ${locked || lack ? 'disabled' : ''}>구매</button>
        </div>
      </div>`;
  }).join('');

  return `
    <div class="sh-sub-bar">
      <span>부스터 현황: <strong>EXP ${expLeft}판</strong> · <strong>행운 ${luckLeft}판</strong></span>
      <span>강화 주문서: <strong>${scrolls}장</strong></span>
    </div>
    <div class="sh-list">${cardsHtml}</div>`;
}

function buildMerchantTab(save) {
  const deals = save.merchantDeals || [];
  const lackRef = save.col < MERCHANT_REFRESH_COST;

  const cardsHtml = deals.map((d, idx) => {
    const lack = save.col < d.price;
    let descText = d.desc;
    if (d.kind === 'gear' && d.item) {
      const eff = ctx.getEffectiveItemValues(d.item);
      const setObj = GEAR_SETS[d.item.setId];
      const mainLine = d.item.slot === 'weapon' ? `물공 ${eff.patk} / 마공 ${eff.matk}` : `HP +${eff.hp} / 방어 +${eff.def}`;
      descText = `${mainLine} · ${setObj ? setObj.name : ''} (${d.item.floor}F)`;
    }

    return `
      <div class="sh-card ${d.sold ? 'sold-out' : ''}">
        <div class="sh-card-left">
          <div class="sh-icon-box rarity-${d.rarityId}">
            <span class="sh-disc-tag">-${d.discountPct}%</span>
            ${d.icon}
          </div>
          <div class="sh-info">
            <h4><span class="text-${d.rarityId}">${d.name}</span></h4>
            <p>${descText}</p>
            <div class="sh-price-line ${lack && !d.sold ? 'lack' : ''}">
              ${d.sold ? '✔ 구매 완료 (품절)' : `<s>${d.origPrice.toLocaleString()}</s> 💰 ${d.price.toLocaleString()} Col`}
            </div>
          </div>
        </div>
        <div class="sh-actions">
          <button class="sh-buy-btn" data-buydeal="${idx}" ${d.sold || lack ? 'disabled' : ''}>
            ${d.sold ? '품절' : '특가 구매'}
          </button>
        </div>
      </div>`;
  }).join('');

  return `
    <div class="sh-sub-bar">
      <span>던전·보스 클리어 시 자동 갱신! (1회 한정 특가)</span>
      <button class="mini-pill-btn" id="sh-refresh-deals" ${lackRef ? 'disabled' : ''}>🔄 새로고침 (${MERCHANT_REFRESH_COST} Col)</button>
    </div>
    <div class="sh-list">${cardsHtml}</div>`;
}

function buildConvenienceTab(save) {
  const bagCap = save.bagCapacity || 60;
  const storCap = save.storageCapacity || 60;
  const bagSteps = Math.max(0, Math.floor((bagCap - 60) / 10));
  const storSteps = Math.max(0, Math.floor((storCap - 60) / 10));
  const bagPrice = 400 + bagSteps * 300;
  const storPrice = 400 + storSteps * 300;
  const bagMax = bagCap >= MAX_SLOT_CAPACITY;
  const storMax = storCap >= MAX_SLOT_CAPACITY;

  // Material Upgrade Exchanges (5 lower -> 1 next floor)
  let exchangeHtml = '';
  for (let i = 0; i < CRAFT_MATERIAL_ORDER.length - 1; i++) {
    const fromMat = CRAFT_MATERIALS[CRAFT_MATERIAL_ORDER[i]];
    const toMat = CRAFT_MATERIALS[CRAFT_MATERIAL_ORDER[i + 1]];
    const ownedFrom = getMaterialCount(save, fromMat.id);
    const ownedTo = getMaterialCount(save, toMat.id);
    const canEx = ownedFrom >= 5;

    exchangeHtml += `
      <div class="sh-card">
        <div class="sh-card-left">
          <div class="sh-icon-box rarity-${toMat.rarityId}">${toMat.icon}</div>
          <div class="sh-info">
            <h4>
              <span class="text-${toMat.rarityId}">${toMat.floor}F ${toMat.name} 교환</span>
              <span class="sh-owned-tag">보유 ${ownedTo}</span>
            </h4>
            <p>${fromMat.icon} ${fromMat.name} 5개 → ${toMat.icon} ${toMat.name} 1개로 상위 변환</p>
            <div class="sh-price-line ${canEx ? '' : 'lack'}">
              재료: ${fromMat.icon} ${fromMat.shortName} ${ownedFrom} / 5개
            </div>
          </div>
        </div>
        <div class="sh-actions">
          <button class="sh-buy-btn" data-exfrom="${fromMat.id}" data-exto="${toMat.id}" ${canEx ? '' : 'disabled'}>교환</button>
        </div>
      </div>`;
  }

  return `
    <div class="sh-sub-bar">
      <span>가방·창고 최대 ${MAX_SLOT_CAPACITY}칸 확장 &amp; 하위 재료 상위 변환</span>
    </div>
    <div class="sh-list">
      <div class="sh-card">
        <div class="sh-card-left">
          <div class="sh-icon-box rarity-rare">🎒</div>
          <div class="sh-info">
            <h4>가방 슬롯 +10칸 확장 <span class="sh-owned-tag">${bagCap} / ${MAX_SLOT_CAPACITY}</span></h4>
            <p>장비 가방 보관 한도를 10칸 늘립니다.</p>
            <div class="sh-price-line ${!bagMax && save.col < bagPrice ? 'lack' : ''}">
              ${bagMax ? '★ 최대 확장 완료' : `💰 ${bagPrice.toLocaleString()} Col`}
            </div>
          </div>
        </div>
        <div class="sh-actions">
          <button class="sh-buy-btn" id="sh-exp-bag" ${bagMax || save.col < bagPrice ? 'disabled' : ''}>${bagMax ? 'MAX' : '확장'}</button>
        </div>
      </div>

      <div class="sh-card">
        <div class="sh-card-left">
          <div class="sh-icon-box rarity-epic">📦</div>
          <div class="sh-info">
            <h4>창고 슬롯 +10칸 확장 <span class="sh-owned-tag">${storCap} / ${MAX_SLOT_CAPACITY}</span></h4>
            <p>예비 세트 장비 보관 창고를 10칸 늘립니다.</p>
            <div class="sh-price-line ${!storMax && save.col < storPrice ? 'lack' : ''}">
              ${storMax ? '★ 최대 확장 완료' : `💰 ${storPrice.toLocaleString()} Col`}
            </div>
          </div>
        </div>
        <div class="sh-actions">
          <button class="sh-buy-btn" id="sh-exp-stor" ${storMax || save.col < storPrice ? 'disabled' : ''}>${storMax ? 'MAX' : '확장'}</button>
        </div>
      </div>

      ${exchangeHtml}
    </div>`;
}

// --- 4. Bind Events ---
function bindShopEvents(save) {
  const root = document.getElementById('shop-root');

  const closeBtn = document.getElementById('sh-close-btn');
  if (closeBtn) closeBtn.addEventListener('click', () => ctx.closeAllModals());

  root.querySelectorAll('.sh-tab-btn').forEach((btn) => {
    btn.addEventListener('click', () => { uiState.tab = btn.dataset.shtab; renderShop(); });
  });

  root.querySelectorAll('.sh-chip[data-csub]').forEach((btn) => {
    btn.addEventListener('click', () => { uiState.consSub = btn.dataset.csub; renderShop(); });
  });

  // Buy Potions
  root.querySelectorAll('[data-buypot]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.buypot;
      const qty = Number(btn.dataset.qty);
      const price = Number(btn.dataset.price);
      if (save.col < price) return ctx.showToast('❌ 콜이 부족합니다.');
      save.col -= price;
      addConsumable(save, id, qty);
      ctx.persistSave(); ctx.updateHud(); renderShop();
      ctx.showToast(`🛒 [${CONSUMABLE_ITEMS[id].name}] x${qty} 구매 완료!`);
    });
  });

  // Buy Growth / Booster / Box
  root.querySelectorAll('[data-buygrowth]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const g = GROWTH_CATALOG.find((x) => x.id === btn.dataset.buygrowth);
      if (!g) return;
      if (save.col < g.price) return ctx.showToast('❌ 콜이 부족합니다.');
      save.col -= g.price;
      if (g.type === 'stone') {
        save.stone += g.qty;
        ctx.showToast(`💎 강화석 +${g.qty} 구매 완료!`);
      } else if (g.type === 'scroll') {
        save.enhanceScrolls = (save.enhanceScrolls || 0) + g.qty;
        ctx.showToast(`📜 강화 보조 주문서 +${g.qty} 구매! (대장간 강화에서 사용)`);
      } else if (g.type === 'exp_boost') {
        save.boosters.expBattles = (save.boosters.expBattles || 0) + g.battles;
        ctx.showToast(`✨ 경험치 부스터 +${g.battles}판 적용! (총 ${save.boosters.expBattles}판)`);
      } else if (g.type === 'luck_boost') {
        save.boosters.luckBattles = (save.boosters.luckBattles || 0) + g.battles;
        ctx.showToast(`🍀 행운 부스터 +${g.battles}판 적용! (총 ${save.boosters.luckBattles}판)`);
      } else if (g.type === 'box') {
        addConsumable(save, g.itemId, 1);
        ctx.showToast(`🎁 [${g.name}] 구매! (인벤토리 [소모품] 탭에서 개봉)`);
      }
      ctx.persistSave(); ctx.updateHud(); renderShop();
    });
  });

  // Buy Merchant Special Deal
  root.querySelectorAll('[data-buydeal]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.dataset.buydeal);
      const d = save.merchantDeals?.[idx];
      if (!d || d.sold) return;
      if (save.col < d.price) return ctx.showToast('❌ 콜이 부족합니다.');
      save.col -= d.price;
      d.sold = true;
      if (d.kind === 'stone') {
        save.stone += d.qty;
      } else if (d.kind === 'material') {
        addMaterial(save, d.matId, d.qty);
      } else if (d.kind === 'scroll') {
        save.enhanceScrolls = (save.enhanceScrolls || 0) + d.qty;
      } else if (d.kind === 'consumable') {
        addConsumable(save, d.itemId, d.qty);
      } else if (d.kind === 'gear' && d.item) {
        save.bag.unshift(d.item);
      }
      ctx.persistSave(); ctx.updateHud(); renderShop();
      ctx.showToast(`🎲 특가 구매 완료: ${d.name}!`);
    });
  });

  const refBtn = document.getElementById('sh-refresh-deals');
  if (refBtn) {
    refBtn.addEventListener('click', () => {
      if (save.col < MERCHANT_REFRESH_COST) return ctx.showToast(`❌ 콜(${MERCHANT_REFRESH_COST} Col)이 부족합니다.`);
      save.col -= MERCHANT_REFRESH_COST;
      refreshMerchantDeals(save, ctx.generateLootItem, false);
      ctx.persistSave(); ctx.updateHud(); renderShop();
      ctx.showToast('🔄 떠돌이 상인 특가 목록이 새로고침되었습니다!');
    });
  }

  // Slot Expansions
  const expBag = document.getElementById('sh-exp-bag');
  if (expBag) {
    expBag.addEventListener('click', () => {
      const cur = save.bagCapacity || 60;
      if (cur >= MAX_SLOT_CAPACITY) return;
      const price = 400 + Math.floor((cur - 60) / 10) * 300;
      if (save.col < price) return ctx.showToast('❌ 콜이 부족합니다.');
      save.col -= price;
      save.bagCapacity = Math.min(MAX_SLOT_CAPACITY, cur + 10);
      ctx.persistSave(); ctx.updateHud(); renderShop();
      ctx.showToast(`🎒 가방 슬롯이 ${save.bagCapacity}칸으로 확장되었습니다!`);
    });
  }

  const expStor = document.getElementById('sh-exp-stor');
  if (expStor) {
    expStor.addEventListener('click', () => {
      const cur = save.storageCapacity || 60;
      if (cur >= MAX_SLOT_CAPACITY) return;
      const price = 400 + Math.floor((cur - 60) / 10) * 300;
      if (save.col < price) return ctx.showToast('❌ 콜이 부족합니다.');
      save.col -= price;
      save.storageCapacity = Math.min(MAX_SLOT_CAPACITY, cur + 10);
      ctx.persistSave(); ctx.updateHud(); renderShop();
      ctx.showToast(`📦 창고 슬롯이 ${save.storageCapacity}칸으로 확장되었습니다!`);
    });
  }

  // Material Upgrade Exchanges
  root.querySelectorAll('[data-exfrom]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const fromId = btn.dataset.exfrom;
      const toId = btn.dataset.exto;
      if (!consumeMaterial(save, fromId, 5)) {
        return ctx.showToast('❌ 하위 재료가 5개 이상 필요합니다.');
      }
      addMaterial(save, toId, 1);
      ctx.persistSave(); ctx.updateHud(); renderShop();
      const toM = CRAFT_MATERIALS[toId];
      ctx.showToast(`🔄 변환 완료! ${toM.icon} ${toM.name} +1 획득!`);
    });
  });
}
