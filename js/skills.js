import {
  JOB_CLASSES,
  WEAPON_TYPES,
  SKILLS,
  MAX_SKILL_LEVEL,
  getScaledSkill,
  checkSkillUnlock,
  isHiddenSkill
} from './data.js';

let ctx = null;
let selectedWeaponTab = null;

export function initSkillsUI(callbacks) {
  ctx = callbacks;
}

export function openSkillsModal() {
  if (!ctx) return;
  const save = ctx.getSave();
  if (!save.skillLevels) save.skillLevels = {};
  const job = JOB_CLASSES[save.jobId] || JOB_CLASSES.warrior;
  const equippedWepType = save.equipped.weapon?.weaponTypeId || job.starterWeapon;

  selectedWeaponTab = job.allowedWeapons.includes(equippedWepType)
    ? equippedWepType
    : job.allowedWeapons[0];

  renderSkillsModal();
  document.getElementById('modal-skills').classList.remove('hidden');
}

function getWeaponLoadoutIds(save, weaponTypeId) {
  const wt = WEAPON_TYPES[weaponTypeId];
  const saved = save.weaponSkillLoadout?.[weaponTypeId];
  if (saved && saved.length === 2 && SKILLS[saved[0]] && SKILLS[saved[1]]) {
    return [saved[0], saved[1]];
  }
  return [wt.skillPool[0], wt.skillPool[1]];
}

function formatScale(sk) {
  const parts = [];
  if (sk.scale.phys > 0) parts.push(`물공 ${(sk.scale.phys * 100).toFixed(0)}%`);
  if (sk.scale.mag > 0) parts.push(`마공 ${(sk.scale.mag * 100).toFixed(0)}%`);
  if (sk.healParty) parts.push(`힐 ${Math.round(sk.healParty * 100)}%`);
  if (sk.shieldParty) parts.push(`보호막 ${Math.round(sk.shieldParty * 100)}%`);
  return parts.join(' · ') || '보조';
}

function renderSkillsModal() {
  const root = document.getElementById('skills-root');
  if (!root || !ctx) return;

  const save = ctx.getSave();
  if (!save.skillLevels) save.skillLevels = {};
  const stats = ctx.getPlayerStats();
  const job = JOB_CLASSES[save.jobId] || JOB_CLASSES.warrior;
  const equippedWepType = save.equipped.weapon?.weaponTypeId || job.starterWeapon;

  if (!job.allowedWeapons.includes(selectedWeaponTab)) {
    selectedWeaponTab = job.allowedWeapons[0];
  }

  const wt = WEAPON_TYPES[selectedWeaponTab];
  const isCurrentWep = selectedWeaponTab === equippedWepType;
  const [sk1Id, sk2Id] = getWeaponLoadoutIds(save, selectedWeaponTab);
  const activeSkills = [sk1Id, sk2Id].map((sid) => getScaledSkill(SKILLS[sid], save.skillLevels[sid] || 1));

  const tabsHtml = job.allowedWeapons
    .map((wid) => {
      const w = WEAPON_TYPES[wid];
      const isEq = wid === equippedWepType;
      return `
        <button class="sk-wep-tab ${wid === selectedWeaponTab ? 'active' : ''}" data-skwep="${wid}">
          ${isEq ? '<span class="sk-equipped-tag">장착중</span>' : ''}
          <span class="sk-wep-tab-icon">${w.atkIcon}</span>
          <span class="sk-wep-tab-name">${w.shortName}</span>
        </button>`;
    })
    .join('');

  const activeCardsHtml = activeSkills
    .map((sk, idx) => {
      const effCd = Math.max(0.8, sk.cd * (1 - stats.cdr)).toFixed(1);
      return `
        <div class="sk-active-card">
          <div class="sk-slot-num">
            <span>전투 스킬 ${idx + 1}번</span>
            <span class="sk-lv-badge">Lv.${sk.level}</span>
          </div>
          <div class="sk-active-head">
            <div class="sk-active-icon">${sk.icon}</div>
            <h4>${sk.name}</h4>
          </div>
          <div class="sk-active-stats">${formatScale(sk)} · 쿨 ${effCd}s</div>
          <div class="sk-active-desc">${sk.desc}</div>
        </div>`;
    })
    .join('');

  const sp = save.skillPoints || 0;
  const poolHtml = wt.skillPool
    .map((sid) => {
      const baseSk = SKILLS[sid];
      const unlockInfo = checkSkillUnlock(baseSk, save, stats.totalStats);
      const hidden = isHiddenSkill(baseSk);
      const curLv = save.skillLevels[sid] || 1;
      const curSk = getScaledSkill(baseSk, curLv);
      const nextSk = curLv < MAX_SKILL_LEVEL ? getScaledSkill(baseSk, curLv + 1) : null;
      const effCd = Math.max(0.8, curSk.cd * (1 - stats.cdr)).toFixed(1);

      const inSlot1 = sk1Id === sid;
      const inSlot2 = sk2Id === sid;
      const typeTag = baseSk.dmgType === 'mag'
        ? '<span class="dmg-type-badge mag">마공</span>'
        : '<span class="dmg-type-badge phys">물공</span>';

      // Locked Skill Handling
      if (!unlockInfo.unlocked) {
        // Special-condition Hidden Skill: NO preview, only "히든"
        if (hidden) {
          return `
            <div class="sk-pool-item is-locked" style="border-color:#6d28d9;background:rgba(28,16,52,0.75)">
              <div class="sk-pool-top">
                <div class="sk-pool-left">
                  <h4 style="color:#c4b5fd">🔒 히든</h4>
                  <p style="color:#94a3b8">해금 전에는 스킬 정보를 확인할 수 없습니다.</p>
                </div>
              </div>
              <div class="sk-unlock-banner" style="background:rgba(124,58,237,0.18);border-color:rgba(167,139,250,0.45);color:#ddd6fe">
                <span>해금 조건: 히든</span>
                <span class="sk-unlock-tag" style="background:#3b0764;color:#e9d5ff">히든</span>
              </div>
            </div>`;
        }

        // Standard Level-Unlock Skill
        return `
          <div class="sk-pool-item is-locked">
            <div class="sk-pool-top">
              <div class="sk-pool-left">
                <h4>🔒 ${baseSk.icon} ${baseSk.name} ${typeTag} <small style="color:#94a3b8">(${formatScale(curSk)})</small></h4>
                <p>${baseSk.desc}</p>
              </div>
            </div>
            <div class="sk-unlock-banner">
              <span>해금 조건: ${unlockInfo.reqText}</span>
              <span class="sk-unlock-tag">레벨 해금 · ${unlockInfo.progressText}</span>
            </div>
          </div>`;
      }

      const nextLine = nextSk
        ? `<div class="sk-next-preview">▲ 다음 Lv.${curLv + 1}: ${formatScale(nextSk)} · 무력화 ${nextSk.stagger} · 쿨 ${Math.max(0.8, nextSk.cd * (1 - stats.cdr)).toFixed(1)}s</div>`
        : `<div class="sk-next-preview" style="color:#fde047">★ MAX LEVEL (Lv.${MAX_SKILL_LEVEL}) 달성!</div>`;

      const canUpgrade = sp > 0 && curLv < MAX_SKILL_LEVEL;
      const hiddenClearedBadge = hidden
        ? '<span style="font-size:9px;background:#581c87;color:#f3e8ff;padding:1px 5px;border-radius:4px;font-weight:900">히든 해금</span>'
        : '';

      return `
        <div class="sk-pool-item ${inSlot1 || inSlot2 ? 'is-equipped' : ''}">
          <div class="sk-pool-top">
            <div class="sk-pool-left">
              <h4>
                ${baseSk.icon} ${baseSk.name}
                <span class="sk-lv-badge">Lv.${curLv}/${MAX_SKILL_LEVEL}</span>
                ${typeTag}
                ${hiddenClearedBadge}
              </h4>
              <p style="color:#fbbf24;font-weight:700;margin-bottom:2px">${formatScale(curSk)} · 무력화 ${curSk.stagger} · 쿨 ${effCd}s</p>
              <p>${baseSk.desc}</p>
              ${nextLine}
            </div>
          </div>
          <div class="sk-pool-controls">
            <div class="sk-assign-group">
              <button class="sk-assign-btn ${inSlot1 ? 'active' : ''}" data-assign-slot="0" data-sid="${sid}">1번 슬롯</button>
              <button class="sk-assign-btn ${inSlot2 ? 'active' : ''}" data-assign-slot="1" data-sid="${sid}">2번 슬롯</button>
            </div>
            <button class="sk-lvup-btn" data-lvup-sid="${sid}" ${canUpgrade ? '' : 'disabled'}>
              ${curLv >= MAX_SKILL_LEVEL ? 'MAX' : '▲ 스킬 Lv업 (1 SP)'}
            </button>
          </div>
        </div>`;
    })
    .join('');

  const dmgBadge = wt.dmgType === 'mag'
    ? '<span class="dmg-type-badge mag">마법공격</span>'
    : '<span class="dmg-type-badge phys">물리공격</span>';

  root.innerHTML = `
    <div class="sk-modal-head">
      <div class="sk-head-title">
        <span>⚡ 스킬</span>
        <span class="sk-job-pill">${job.icon} ${job.name} 전용</span>
      </div>
      <button class="inv-close-red" id="sk-close-btn">✕</button>
    </div>

    <div class="sk-sp-bar">
      <span>잔여 스킬 포인트: <strong>${sp} SP</strong> <small style="color:#cbd5e1">(Lv.${save.level || 1} · 레벨업당 +1 SP)</small></span>
      <button class="mini-pill-btn" id="sk-reset-sp">스킬 초기화</button>
    </div>

    <div class="sk-wep-tabs">${tabsHtml}</div>

    <div class="sk-wep-summary">
      <div class="sk-wep-summary-top">
        <strong>${wt.atkIcon} ${wt.name} ${dmgBadge}</strong>
        <span class="sk-wep-status-pill ${isCurrentWep ? 'on' : 'off'}">
          ${isCurrentWep ? '✔ 현재 장착 무기' : '해당 무기 장착 시 적용'}
        </span>
      </div>
      <div class="sk-wep-meta">
        기본 공속 ${wt.atkCd}s · 사거리 ${wt.range}m (${wt.isRanged ? '원거리' : '근접'}) · 쿨감 ${Math.round(stats.cdr * 100)}% 적용
      </div>
    </div>

    <div class="sk-section-title">
      <span>장착된 전투 스킬 (2슬롯)</span>
      <small>무기별 개별 저장됨</small>
    </div>
    <div class="sk-active-grid">${activeCardsHtml}</div>

    <div class="sk-section-title">
      <span>${wt.shortName} 스킬 트리 (해금 &amp; 레벨업)</span>
      <small>Lv.1~${MAX_SKILL_LEVEL}</small>
    </div>
    <div class="sk-pool-list">${poolHtml}</div>
  `;

  bindSkillsEvents(save, selectedWeaponTab, [sk1Id, sk2Id]);
}

function bindSkillsEvents(save, weaponTypeId, currentPair) {
  const root = document.getElementById('skills-root');

  const closeBtn = document.getElementById('sk-close-btn');
  if (closeBtn) closeBtn.addEventListener('click', () => ctx.closeAllModals());

  root.querySelectorAll('.sk-wep-tab').forEach((btn) => {
    btn.addEventListener('click', () => {
      selectedWeaponTab = btn.dataset.skwep;
      renderSkillsModal();
    });
  });

  root.querySelectorAll('.sk-assign-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const slotIdx = Number(btn.dataset.assignSlot);
      const sid = btn.dataset.sid;
      const next = [...currentPair];
      const otherIdx = slotIdx === 0 ? 1 : 0;
      if (next[otherIdx] === sid) next[otherIdx] = next[slotIdx];
      next[slotIdx] = sid;
      if (!save.weaponSkillLoadout) save.weaponSkillLoadout = {};
      save.weaponSkillLoadout[weaponTypeId] = next;
      ctx.persistSave();
      renderSkillsModal();
      ctx.showToast(`⚡ [${WEAPON_TYPES[weaponTypeId].shortName}] ${slotIdx + 1}번 스킬 → ${SKILLS[sid].name}`);
    });
  });

  root.querySelectorAll('.sk-lvup-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const sid = btn.dataset.lvupSid;
      const curLv = save.skillLevels[sid] || 1;
      if ((save.skillPoints || 0) <= 0) return ctx.showToast('❌ 잔여 스킬 포인트(SP)가 부족합니다.');
      if (curLv >= MAX_SKILL_LEVEL) return;
      save.skillPoints -= 1;
      save.skillLevels[sid] = curLv + 1;
      ctx.persistSave();
      renderSkillsModal();
      ctx.showToast(`✨ [${SKILLS[sid].name}] Lv.${curLv + 1} 강화 완료!`);
    });
  });

  const resetBtn = document.getElementById('sk-reset-sp');
  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      let refunded = 0;
      Object.keys(save.skillLevels || {}).forEach((sid) => {
        const lv = save.skillLevels[sid] || 1;
        if (lv > 1) {
          refunded += lv - 1;
          save.skillLevels[sid] = 1;
        }
      });
      if (refunded === 0) return ctx.showToast('초기화할 스킬 레벨이 없습니다.');
      save.skillPoints = (save.skillPoints || 0) + refunded;
      ctx.persistSave();
      renderSkillsModal();
      ctx.showToast(`🔄 스킬 포인트 ${refunded} SP가 모두 반환되었습니다!`);
    });
  }
}
