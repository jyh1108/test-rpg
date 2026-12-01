import { JOB_CLASSES, WEAPON_TYPES, SKILLS } from './data.js';

let ctx = null;
let selectedWeaponTab = null;

export function initSkillsUI(callbacks) {
  ctx = callbacks;
}

export function openSkillsModal() {
  if (!ctx) return;
  const save = ctx.getSave();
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
  return parts.join(' + ') || '보조';
}

function renderSkillsModal() {
  const root = document.getElementById('skills-root');
  if (!root || !ctx) return;

  const save = ctx.getSave();
  const stats = ctx.getPlayerStats();
  const job = JOB_CLASSES[save.jobId] || JOB_CLASSES.warrior;
  const equippedWepType = save.equipped.weapon?.weaponTypeId || job.starterWeapon;

  if (!job.allowedWeapons.includes(selectedWeaponTab)) {
    selectedWeaponTab = job.allowedWeapons[0];
  }

  const wt = WEAPON_TYPES[selectedWeaponTab];
  const isCurrentWep = selectedWeaponTab === equippedWepType;
  const [sk1Id, sk2Id] = getWeaponLoadoutIds(save, selectedWeaponTab);
  const activeSkills = [SKILLS[sk1Id], SKILLS[sk2Id]];

  // Only renders weapons belonging to the character's chosen job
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
          <div class="sk-slot-num">전투 스킬 ${idx + 1}번</div>
          <div class="sk-active-head">
            <div class="sk-active-icon">${sk.icon}</div>
            <h4>${sk.name}</h4>
          </div>
          <div class="sk-active-stats">${formatScale(sk)} · 쿨 ${effCd}s · 무력화 ${sk.stagger}</div>
          <div class="sk-active-desc">${sk.desc}</div>
        </div>`;
    })
    .join('');

  const poolHtml =
    wt.skillPool
      .map((sid) => {
        const sk = SKILLS[sid];
        const effCd = Math.max(0.8, sk.cd * (1 - stats.cdr)).toFixed(1);
        const inSlot1 = sk1Id === sid;
        const inSlot2 = sk2Id === sid;
        const typeTag = sk.dmgType === 'mag'
          ? '<span class="dmg-type-badge mag">마공</span>'
          : '<span class="dmg-type-badge phys">물공</span>';

        return `
          <div class="sk-pool-item ${inSlot1 || inSlot2 ? 'is-equipped' : ''}">
            <div class="sk-pool-left">
              <h4>${sk.icon} ${sk.name} ${typeTag} <small style="color:#fbbf24">${formatScale(sk)} · ${effCd}s</small></h4>
              <p>${sk.desc}</p>
            </div>
            <div class="sk-pool-actions">
              <button class="sk-assign-btn ${inSlot1 ? 'active' : ''}" data-assign-slot="0" data-sid="${sid}">1번 슬롯</button>
              <button class="sk-assign-btn ${inSlot2 ? 'active' : ''}" data-assign-slot="1" data-sid="${sid}">2번 슬롯</button>
            </div>
          </div>`;
      })
      .join('') +
    `
      <div class="sk-pool-item future-slot">
        <div class="sk-pool-left">
          <h4>➕ ${wt.shortName} 추가 스킬 (업데이트 예정)</h4>
          <p>추후 신규 스킬이 추가되면 이 목록에서 원하는 스킬 2개를 자유롭게 조합할 수 있습니다.</p>
        </div>
      </div>`;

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

    <div class="sk-wep-tabs">${tabsHtml}</div>

    <div class="sk-wep-summary">
      <div class="sk-wep-summary-top">
        <strong>${wt.atkIcon} ${wt.name} ${dmgBadge}</strong>
        <span class="sk-wep-status-pill ${isCurrentWep ? 'on' : 'off'}">
          ${isCurrentWep ? '✔ 현재 장착 무기' : '해당 무기 장착 시 적용'}
        </span>
      </div>
      <div class="sk-wep-meta">
        기본 공속 ${wt.atkCd}s · 사거리 ${wt.range}m (${wt.isRanged ? '원거리' : '근접'}) · 현재 쿨감 ${Math.round(stats.cdr * 100)}% 적용
      </div>
    </div>

    <div class="sk-section-title">
      <span>장착된 전투 스킬 (2슬롯)</span>
      <small>무기별 개별 저장됨</small>
    </div>
    <div class="sk-active-grid">${activeCardsHtml}</div>

    <div class="sk-section-title">
      <span>${wt.shortName} 전용 스킬 목록</span>
      <small>버튼으로 1·2번 슬롯 배치</small>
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
      if (next[otherIdx] === sid) {
        next[otherIdx] = next[slotIdx];
      }
      next[slotIdx] = sid;
      if (!save.weaponSkillLoadout) save.weaponSkillLoadout = {};
      save.weaponSkillLoadout[weaponTypeId] = next;
      ctx.persistSave();
      renderSkillsModal();
      ctx.showToast(`⚡ [${WEAPON_TYPES[weaponTypeId].shortName}] ${slotIdx + 1}번 스킬 → ${SKILLS[sid].name}`);
    });
  });
}
