import { WEAPON_TYPES, SKILLS } from './data.js';
import { getSkillMpCost } from './consumables.js';
import { getEquippedPetBonuses, PET_CATALOG } from './pets.js';
import {
  ACTIVE_WEAPON_ORDER,
  ensureWeaponSystemSave,
  isWeaponUnlocked,
  checkWeaponSkillUnlock,
  scaleWeaponSkill,
  getWeaponLoadoutIds,
  saveWeaponPresetSlot,
  applyWeaponPresetSlot,
  resetAllocStatsFree,
  pruneLockedWeaponLoadouts
} from './weaponSystem.js';

let ctx = null;
const ui = {
  mainTab: 'skills', // 'skills' | 'presets'
  selectedWeaponId: 'sword_shield'
};

function getSkillIconHtml(skillId, sizeCls = 'card') {
  if (!skillId) return '';
  return `<img class="sao-skill-img ${sizeCls}" src="./assets/skills/${skillId}.png" alt="" loading="lazy" draggable="false" />`;
}

function getWeaponTabIconHtml(wid, unlocked = true, cls = 'wsk-wep-img') {
  if (!unlocked) return '🔒';
  return `<img class="${cls}" src="./assets/weapons/icons/${wid}_t0.png" alt="" loading="lazy" draggable="false" />`;
}

export function initSkillsUI(callbacks) {
  ctx = callbacks;
}

export function openSkillsModal(initialTab = 'skills') {
  if (!ctx) return;
  const save = ctx.getSave();
  ensureWeaponSystemSave(save);
  ui.mainTab = initialTab === 'presets' ? 'presets' : 'skills';
  const curWepId = save?.equipped?.weapon?.weaponTypeId;
  if (curWepId && WEAPON_TYPES[curWepId]) {
    ui.selectedWeaponId = curWepId;
  }
  document.getElementById('modal-skills').classList.remove('hidden');
  renderSkillsWindow();
}

function getOwnedWeaponTypes(save) {
  const owned = new Set();
  if (save?.equipped?.weapon?.weaponTypeId) owned.add(save.equipped.weapon.weaponTypeId);
  (save?.bag || []).forEach((it) => { if (it?.slot === 'weapon' && it.weaponTypeId) owned.add(it.weaponTypeId); });
  (save?.storage || []).forEach((it) => { if (it?.slot === 'weapon' && it.weaponTypeId) owned.add(it.weaponTypeId); });
  return owned;
}

function findBestBagWeaponOfType(save, weaponTypeId) {
  const candidates = (save?.bag || []).filter((it) => it && it.slot === 'weapon' && it.weaponTypeId === weaponTypeId);
  if (candidates.length === 0) return null;
  candidates.sort((a, b) => ((b.patk || 0) + (b.matk || 0) + (b.plus || 0) * 15) - ((a.patk || 0) + (a.matk || 0) + (a.plus || 0) * 15));
  return candidates[0];
}

function renderSkillsWindow(opts = {}) {
  const root = document.getElementById('skills-root');
  if (!root || !ctx) return;
  const preserveScroll = Boolean(opts && opts.preserveScroll);
  const prevBody = preserveScroll ? root.querySelector('.wsk-body') : null;
  const savedScrollTop = prevBody ? prevBody.scrollTop : 0;

  const save = ctx.getSave();
  ensureWeaponSystemSave(save);
  const stats = ctx.getPlayerStats();

  let pinnedWepBarHtml = '';
  let bodyHtml = '';
  if (ui.mainTab === 'presets') {
    bodyHtml = buildPresetsTabHtml(save, stats);
  } else {
    const built = buildWeaponSkillsTabHtml(save, stats);
    pinnedWepBarHtml = built.wepBarHtml;
    bodyHtml = built.bodyHtml;
  }

  root.innerHTML = `
    <div class="wsk-shell">
      <div class="wsk-head">
        <div class="wsk-title">⚔️ 무기 스킬 &amp; 프리셋</div>
        <div class="wsk-head-right">
          <span class="wsk-sp-pill">SP <strong>${save.skillPoints || 0}</strong></span>
          <span class="wsk-sp-pill stat">특성 <strong>${save.statPoints || 0}pt</strong></span>
          <button class="inv-close-red" id="wsk-close-btn">✕</button>
        </div>
      </div>

      <div class="wsk-main-tabs">
        <button class="wsk-mtab ${ui.mainTab === 'skills' ? 'active' : ''}" data-wsk-mtab="skills">
          <span>⚡</span><span>무기별 스킬 선택</span>
        </button>
        <button class="wsk-mtab ${ui.mainTab === 'presets' ? 'active' : ''}" data-wsk-mtab="presets">
          <span>🗂️</span><span>전투 프리셋 (1~3)</span>
        </button>
      </div>

      ${pinnedWepBarHtml}
      <div class="wsk-body">${bodyHtml}</div>
    </div>
  `;

  if (preserveScroll && savedScrollTop > 0) {
    const nextBody = root.querySelector('.wsk-body');
    if (nextBody) {
      nextBody.scrollTop = savedScrollTop;
      requestAnimationFrame(() => {
        const b2 = root.querySelector('.wsk-body');
        if (b2) b2.scrollTop = savedScrollTop;
      });
    }
  }

  bindSkillsEvents(save);
}

function buildWeaponSkillsTabHtml(save, stats) {
  const equippedWepId = save.equipped?.weapon?.weaponTypeId || 'sword_shield';
  const ownedSet = getOwnedWeaponTypes(save);

  const pillsHtml = ACTIVE_WEAPON_ORDER.map((wid) => {
    const wt = WEAPON_TYPES[wid];
    if (!wt) return '';
    const unlocked = isWeaponUnlocked(save, wid);
    const isEq = wid === equippedWepId;
    const isSel = wid === ui.selectedWeaponId;
    const hasBag = ownedSet.has(wid);

    return `
      <button class="wsk-wep-pill ${isSel ? 'active' : ''} ${!unlocked ? 'hidden-wep' : ''}" data-wsk-wep="${wid}">
        <span class="wsk-wep-ico">${getWeaponTabIconHtml(wid, unlocked)}</span>
        <span class="wsk-wep-nm">${wt.shortName}</span>
        ${isEq ? '<span class="wsk-tag eq">착용</span>' : (!unlocked ? '<span class="wsk-tag hid">히든</span>' : (hasBag ? '<span class="wsk-tag own">보유</span>' : ''))}
      </button>`;
  }).join('');

  const selWt = WEAPON_TYPES[ui.selectedWeaponId] || WEAPON_TYPES.sword_shield;
  const selUnlocked = isWeaponUnlocked(save, selWt.id);
  const isEquippedType = selWt.id === equippedWepId;
  const bagCandidate = !isEquippedType && selUnlocked ? findBestBagWeaponOfType(save, selWt.id) : null;

  const loadoutIds = getWeaponLoadoutIds(save, selWt.id);
  const sk1Obj = SKILLS[loadoutIds[0]];
  const sk2Obj = SKILLS[loadoutIds[1]];

  const summaryBanner = !selUnlocked
    ? `
      <div class="wsk-banner locked">
        <div class="wsk-banner-top">
          <h4>🔒 ${selWt.name} <span class="wsk-tag hid">히든 무기</span></h4>
          <span class="dmg-type-badge ${selWt.dmgType}">${selWt.dmgType === 'mag' ? '마공' : '물공'}</span>
        </div>
        <p>${selWt.desc}</p>
        <div class="wsk-hidden-notice">${selWt.hiddenHint || '🔒 추후 히든 해금 조건 업데이트 예정입니다.'}</div>
      </div>`
    : `
      <div class="wsk-banner">
        <div class="wsk-banner-top">
          <h4 class="wsk-banner-heading">${getWeaponTabIconHtml(selWt.id, true, 'wsk-banner-wep-img')}<span>${selWt.name}</span><small>${selWt.roleTag || ''}</small></h4>
          <span class="dmg-type-badge ${selWt.dmgType}">${selWt.dmgType === 'mag' ? '마공' : '물공'}</span>
        </div>
        <p>${selWt.desc}</p>
        <div class="wsk-loadout-strip">
          <div class="wsk-slot-chip"><span>1번 슬롯</span><strong class="wsk-slot-val">${sk1Obj ? `${getSkillIconHtml(sk1Obj.id, 'mini')}<span>${sk1Obj.name}</span>` : '<span class="wsk-empty-lbl">비어있음</span>'}</strong></div>
          <div class="wsk-slot-chip ${sk2Obj ? '' : 'empty'}"><span>2번 슬롯</span><strong class="wsk-slot-val">${sk2Obj ? `${getSkillIconHtml(sk2Obj.id, 'mini')}<span>${sk2Obj.name}</span>` : '<span class="wsk-empty-lbl">🔒 미장착</span>'}</strong></div>
        </div>
        ${isEquippedType
          ? `<div class="wsk-eq-status">✔ 현재 착용 중인 무기입니다. 아래에서 전투에 쓸 스킬 2개를 자유롭게 선택하세요.</div>`
          : bagCandidate
            ? `<button class="wsk-quick-equip-btn" id="wsk-quick-equip" data-uid="${bagCandidate.uid}">⚔️ 가방의 [${bagCandidate.name}${bagCandidate.plus ? ` +${bagCandidate.plus}` : ''}] 바로 장착하기</button>`
            : `<div class="wsk-eq-status muted">💡 던전 드랍이나 대장간 제작으로 [${selWt.name}]을 획득해 착용하면 이 스킬들이 전투에 적용됩니다.</div>`}
      </div>`;

  const skillsListHtml = (selWt.skillPool || []).map((sid) => {
    const rawSkill = SKILLS[sid];
    if (!rawSkill) return '';
    const lv = (save.skillLevels && save.skillLevels[sid]) || 1;
    const scaled = scaleWeaponSkill(rawSkill, lv);
    const unlockInfo = checkWeaponSkillUnlock(rawSkill, save, stats.totalStats);
    const reqPillsHtml = (unlockInfo.reqEntries && unlockInfo.reqEntries.length > 0)
      ? `<div class="wsk-stat-reqs">${unlockInfo.reqEntries.map((e) => `<span class="wsk-stat-req-pill ${e.met ? 'met' : 'unmet'}">${e.met ? '✔' : '🔒'} ${e.label} ${e.cur}/${e.req}</span>`).join('')}</div>`
      : '';
    const mpCost = getSkillMpCost(scaled);
    const isSlot1 = loadoutIds[0] === sid;
    const isSlot2 = loadoutIds[1] === sid;
    const maxLv = rawSkill.maxLevel || 5;
    const canUpgrade = unlockInfo.unlocked && (save.skillPoints || 0) > 0 && lv < maxLv;

    const dmgCoef = scaled.dmgType === 'mag' ? scaled.scale.mag : scaled.scale.phys;
    const extraTags = [];
    if (scaled.healParty) extraTags.push(`💚 회복 ${Math.round(scaled.healParty * 100)}%`);
    if (scaled.shieldParty) extraTags.push(`💠 보호막 ${Math.round(scaled.shieldParty * 100)}%`);
    if (scaled.blinkToBoss) extraTags.push('💨 순간돌진');

    return `
      <div class="wsk-skill-card ${!unlockInfo.unlocked ? 'locked' : ''} ${isSlot1 || isSlot2 ? 'equipped' : ''}">
        <div class="wsk-sk-top">
          <div class="wsk-sk-ico has-skill-img">${getSkillIconHtml(scaled.id, 'card')}</div>
          <div class="wsk-sk-info">
            <div class="wsk-sk-name-row">
              <strong>${scaled.name}</strong>
              <span class="wsk-sk-lv">Lv.${lv}/${maxLv}</span>
              ${isSlot1 ? '<span class="wsk-slot-badge s1">SK1 장착</span>' : ''}
              ${isSlot2 ? '<span class="wsk-slot-badge s2">SK2 장착</span>' : ''}
            </div>
            <div class="wsk-sk-meta">
              <span>${scaled.dmgType === 'mag' ? '마공' : '물공'} ${(dmgCoef * 100).toFixed(0)}%</span>
              <span>💧 MP ${mpCost}</span>
              <span>⏱ ${scaled.cd}s</span>
              <span>⚡ 무력화 ${scaled.stagger}</span>
            </div>
            ${extraTags.length ? `<div class="wsk-sk-extras">${extraTags.join(' · ')}</div>` : ''}
            ${reqPillsHtml}
            <p class="wsk-sk-desc">${scaled.desc}</p>
          </div>
        </div>

        <div class="wsk-sk-actions">
          ${unlockInfo.unlocked
            ? `
              <button class="wsk-btn ${isSlot1 ? 'active-s1' : ''}" data-wsk-equip="${sid}" data-slot="0">
                ${isSlot1 ? '✔ 1번 장착중' : '1번 슬롯 장착'}
              </button>
              <button class="wsk-btn ${isSlot2 ? 'active-s2' : ''}" data-wsk-equip="${sid}" data-slot="1">
                ${isSlot2 ? '✔ 2번 해제' : '2번 슬롯 장착'}
              </button>
              <button class="wsk-btn upg" data-wsk-upg="${sid}" ${canUpgrade ? '' : 'disabled'}>
                ${lv >= maxLv ? '★ MAX' : '⬆ 강화 (1 SP)'}
              </button>`
            : `
              <span class="wsk-lock-reason">${unlockInfo.reason}</span>
              <button class="wsk-btn goto-stat" data-wsk-goto-stats="1">📊 특성 투자</button>`}
        </div>
      </div>`;
  }).join('');

  return {
    wepBarHtml: `<div class="wsk-wep-bar">${pillsHtml}</div>`,
    bodyHtml: `${summaryBanner}<div class="wsk-skill-list">${skillsListHtml}</div>`
  };
}

function buildPresetsTabHtml(save, stats) {
  const eqWep = save.equipped?.weapon;
  const curWt = WEAPON_TYPES[eqWep?.weaponTypeId || 'sword_shield'] || WEAPON_TYPES.sword_shield;
  const curSkIds = getWeaponLoadoutIds(save, curWt.id);
  const eqPet = getEquippedPetBonuses(save);

  const alloc = save.allocStats || {};
  const spentStats = ['str', 'vit', 'agi', 'dex', 'res', 'wil'].reduce((s, k) => s + Number(alloc[k] || 0), 0);

  const cardsHtml = [0, 1, 2].map((idx) => {
    const pr = save.weaponPresets?.[idx];
    const isActive = save.activeWeaponPresetIdx === idx && Boolean(pr);

    if (!pr) {
      return `
        <div class="wsk-preset-card empty">
          <div class="wsk-pr-head">
            <strong>🗂️ 프리셋 ${idx + 1} (비어 있음)</strong>
          </div>
          <p class="wsk-pr-sub">현재 장착한 무기 · 방어구 · 펫 · 스킬 2종 · 특성 배분을 통째로 저장합니다.</p>
          <div class="wsk-pr-actions">
            <button class="wsk-btn save" data-wsk-psave="${idx}">💾 현재 세팅 저장</button>
          </div>
        </div>`;
    }

    const wt = WEAPON_TYPES[pr.weaponTypeId] || WEAPON_TYPES.sword_shield;
    const s1 = SKILLS[pr.skillIds?.[0]];
    const s2 = SKILLS[pr.skillIds?.[1]];
    const petDef = pr.equippedPetId ? PET_CATALOG[pr.equippedPetId] : null;
    const gearCount = Object.values(pr.equippedUids || {}).filter(Boolean).length;
    const statLine = [
      pr.allocStats?.str ? `힘${pr.allocStats.str}` : '',
      pr.allocStats?.vit ? `활${pr.allocStats.vit}` : '',
      pr.allocStats?.agi ? `민${pr.allocStats.agi}` : '',
      pr.allocStats?.dex ? `재${pr.allocStats.dex}` : '',
      pr.allocStats?.res ? `수${pr.allocStats.res}` : '',
      pr.allocStats?.wil ? `의${pr.allocStats.wil}` : ''
    ].filter(Boolean).join(' · ') || '투자 특성 없음';

    return `
      <div class="wsk-preset-card ${isActive ? 'active' : ''}">
        <div class="wsk-pr-head">
          <strong class="wsk-pr-title">${getWeaponTabIconHtml(wt.id, true, 'wsk-banner-wep-img')}<span>프리셋 ${idx + 1}: ${pr.name}</span></strong>
          ${isActive ? '<span class="wsk-tag eq">사용중</span>' : ''}
        </div>
        <div class="wsk-pr-details">
          <div>무기: <strong>${pr.weaponName}${pr.weaponPlus ? ` +${pr.weaponPlus}` : ''}</strong> (장비 ${gearCount}부위)</div>
          <div class="wsk-pr-sk-line">스킬: <strong class="wsk-inline-sk">${s1 ? `${getSkillIconHtml(s1.id, 'tiny')}${s1.name}` : '-'}</strong> / <strong class="wsk-inline-sk">${s2 ? `${getSkillIconHtml(s2.id, 'tiny')}${s2.name}` : '-'}</strong></div>
          <div>펫: <strong>${petDef ? `${petDef.icon} ${petDef.name}` : '없음'}</strong> · 특성: <span>${statLine}</span></div>
        </div>
        <div class="wsk-pr-actions">
          <button class="wsk-btn apply" data-wsk-papply="${idx}">⚡ 프리셋 즉시 적용</button>
          <button class="wsk-btn save" data-wsk-psave="${idx}">💾 덮어쓰기</button>
        </div>
      </div>`;
  }).join('');

  return `
    <div class="wsk-banner">
      <div class="wsk-banner-top">
        <h4>현재 장착 세팅</h4>
        <span class="dmg-type-badge ${curWt.dmgType}">${curWt.shortName}</span>
      </div>
      <p>
        무기: <strong>${eqWep ? eqWep.name : '없음'}</strong> ·
        스킬: <strong>${SKILLS[curSkIds[0]]?.name || '-'} / ${SKILLS[curSkIds[1]]?.name || '-'}</strong> ·
        펫: <strong>${eqPet.pet ? eqPet.pet.name : '없음'}</strong> ·
        전투력 <strong>${(stats.combatPower || 0).toLocaleString()}</strong>
      </p>
      <div style="display:flex;gap:6px;margin-top:4px;flex-wrap:wrap">
        <button class="wsk-btn" id="wsk-reset-stats" ${spentStats <= 0 ? 'disabled' : ''}>
          🔄 특성 포인트 무료 초기화 (${spentStats}pt 회수)
        </button>
        <button class="wsk-btn" id="wsk-open-inv-stats">
          📊 인벤토리 [특성 투자] 열기
        </button>
      </div>
    </div>

    <div class="wsk-preset-list">${cardsHtml}</div>
  `;
}

function bindSkillsEvents(save) {
  const root = document.getElementById('skills-root');
  if (!root) return;

  const closeBtn = document.getElementById('wsk-close-btn');
  if (closeBtn) closeBtn.addEventListener('click', () => ctx.closeAllModals());

  root.querySelectorAll('[data-wsk-mtab]').forEach((btn) => {
    btn.addEventListener('click', () => {
      ui.mainTab = btn.dataset.wskMtab;
      renderSkillsWindow();
    });
  });

  root.querySelectorAll('[data-wsk-wep]').forEach((btn) => {
    btn.addEventListener('click', () => {
      ui.selectedWeaponId = btn.dataset.wskWep;
      renderSkillsWindow();
    });
  });

  // Quick equip weapon of this type from bag
  const quickEq = document.getElementById('wsk-quick-equip');
  if (quickEq) {
    quickEq.addEventListener('click', () => {
      const uid = quickEq.dataset.uid;
      const idx = (save.bag || []).findIndex((x) => x && x.uid === uid);
      if (idx === -1) return;
      const item = save.bag.splice(idx, 1)[0];
      const prev = save.equipped.weapon;
      if (prev) save.bag.unshift(prev);
      save.equipped.weapon = item;
      if (ctx.rebuildPlayerMesh) ctx.rebuildPlayerMesh();
      if (ctx.syncPlayerMaxHp) ctx.syncPlayerMaxHp();
      ctx.persistSave();
      if (ctx.updateHud) ctx.updateHud();
      renderSkillsWindow({ preserveScroll: true });
      ctx.showToast(`⚔️ [${item.name}] 장착! 전용 스킬과 외형이 즉시 전환되었습니다.`);
    });
  }

  // Equip skill into Slot 1 (0) or Slot 2 (1) for selected weapon
  root.querySelectorAll('[data-wsk-equip]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const sid = btn.dataset.wskEquip;
      const slot = Number(btn.dataset.slot);
      const wid = ui.selectedWeaponId;
      const cur = [...getWeaponLoadoutIds(save, wid)];
      const otherSlot = slot === 0 ? 1 : 0;

      const chk = checkWeaponSkillUnlock(SKILLS[sid], save);
      if (!chk.unlocked) {
        ctx.showToast(chk.reason || '🔒 해금 조건을 먼저 달성하세요.');
        return;
      }
      if (slot === 1 && cur[1] === sid) {
        cur[1] = null;
        save.weaponSkillLoadout[wid] = cur;
        ctx.persistSave();
        if (ctx.updateHud) ctx.updateHud();
        renderSkillsWindow({ preserveScroll: true });
        ctx.showToast(`⚡ [${WEAPON_TYPES[wid].shortName}] 2번 슬롯 해제`);
        return;
      }
      if (cur[otherSlot] === sid) {
        cur[otherSlot] = cur[slot] || null;
      }
      cur[slot] = sid;
      save.weaponSkillLoadout[wid] = cur;
      pruneLockedWeaponLoadouts(save);
      ctx.persistSave();
      if (ctx.updateHud) ctx.updateHud();
      renderSkillsWindow({ preserveScroll: true });
      ctx.showToast(`⚡ [${WEAPON_TYPES[wid].shortName}] ${slot + 1}번 슬롯에 [${SKILLS[sid].name}] 장착!`);
    });
  });

  // Upgrade skill level with SP
  root.querySelectorAll('[data-wsk-upg]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const sid = btn.dataset.wskUpg;
      const sk = SKILLS[sid];
      if (!sk) return;
      const curLv = (save.skillLevels && save.skillLevels[sid]) || 1;
      const maxLv = sk.maxLevel || 5;
      if (curLv >= maxLv) return;
      if ((save.skillPoints || 0) < 1) return ctx.showToast('❌ 스킬 포인트(SP)가 부족합니다.');
      save.skillPoints -= 1;
      save.skillLevels[sid] = curLv + 1;
      ctx.persistSave();
      if (ctx.updateHud) ctx.updateHud();
      renderSkillsWindow({ preserveScroll: true });
      ctx.showToast(`⬆ [${sk.name}] Lv.${curLv + 1} 강화 완료!`);
    });
  });

  // Save Preset
  root.querySelectorAll('[data-wsk-psave]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.dataset.wskPsave);
      const pr = saveWeaponPresetSlot(save, idx);
      if (pr) {
        ctx.persistSave();
        renderSkillsWindow({ preserveScroll: true });
        ctx.showToast(`💾 프리셋 ${idx + 1} [${pr.name}] 저장 완료!`);
      }
    });
  });

  // Apply Preset
  root.querySelectorAll('[data-wsk-papply]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.dataset.wskPapply);
      const res = applyWeaponPresetSlot(save, idx);
      if (!res.ok) return ctx.showToast(res.msg);
      if (ctx.rebuildPlayerMesh) ctx.rebuildPlayerMesh();
      if (ctx.syncPlayerMaxHp) ctx.syncPlayerMaxHp();
      ctx.persistSave();
      if (ctx.updateHud) ctx.updateHud();
      renderSkillsWindow({ preserveScroll: true });
      ctx.showToast(res.msg);
    });
  });

  // Free Stat Reset
  const resetStatsBtn = document.getElementById('wsk-reset-stats');
  if (resetStatsBtn) {
    resetStatsBtn.addEventListener('click', () => {
      if (!confirm('투자한 모든 특성 포인트를 무료로 초기화할까요?')) return;
      const refunded = resetAllocStatsFree(save);
      if (ctx.syncPlayerMaxHp) ctx.syncPlayerMaxHp();
      ctx.persistSave();
      if (ctx.updateHud) ctx.updateHud();
      renderSkillsWindow({ preserveScroll: true });
      ctx.showToast(`🔄 특성 포인트 ${refunded}pt가 무료 초기화되었습니다!`);
    });
  }

  const openInvStatsBtn = document.getElementById('wsk-open-inv-stats');
  if (openInvStatsBtn) {
    openInvStatsBtn.addEventListener('click', () => {
      ctx.closeAllModals();
      if (ctx.openInventoryStats) ctx.openInventoryStats();
    });
  }
  root.querySelectorAll('[data-wsk-goto-stats]').forEach((btn) => {
    btn.addEventListener('click', () => {
      ctx.closeAllModals();
      if (ctx.openInventoryStats) ctx.openInventoryStats();
    });
  });
}
