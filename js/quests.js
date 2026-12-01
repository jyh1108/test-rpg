// === V9 SEQUENTIAL MAIN QUEST SYSTEM ===
export const MAIN_QUESTS = [
  {
    id: 'mq_1_1',
    step: 1,
    floor: 1,
    type: 'dungeon',
    target: '1-1',
    title: '1-1 던전 클리어!',
    desc: '1-1 톨바나 초원 외곽 던전의 잡몹과 중간보스를 처치하세요.',
    rewardCol: 120,
    rewardStone: 2
  },
  {
    id: 'mq_1_boss',
    step: 2,
    floor: 1,
    type: 'boss',
    target: 1,
    title: '1층 보스 처치!',
    desc: '1층 보스 [일팡 더 코볼트 로드]를 토벌하고 2층으로 가는 길을 여세요.',
    rewardCol: 220,
    rewardStone: 3
  },
  {
    id: 'mq_2_1',
    step: 3,
    floor: 2,
    type: 'dungeon',
    target: '2-1',
    title: '2-1 던전 클리어!',
    desc: '2-1 울부스 광산 갱도 던전을 클리어하고 2층 보스를 해금하세요.',
    rewardCol: 280,
    rewardStone: 3
  },
  {
    id: 'mq_2_boss',
    step: 4,
    floor: 2,
    type: 'boss',
    target: 2,
    title: '2층 보스 처치!',
    desc: '2층 보스 [아스테리우스 더 타우로스 킹]을 토벌하세요.',
    rewardCol: 420,
    rewardStone: 4
  },
  {
    id: 'mq_3_1',
    step: 5,
    floor: 3,
    type: 'dungeon',
    target: '3-1',
    title: '3-1 던전 클리어!',
    desc: '3-1 다크 엘프 독안개 숲길 던전을 정복하세요.',
    rewardCol: 480,
    rewardStone: 4
  },
  {
    id: 'mq_3_boss',
    step: 6,
    floor: 3,
    type: 'boss',
    target: 3,
    title: '3층 보스 처치!',
    desc: '3층 보스 [네리우스 이블 트렌트 히드라]를 토벌하세요.',
    rewardCol: 680,
    rewardStone: 5
  },
  {
    id: 'mq_4_1',
    step: 7,
    floor: 4,
    type: 'dungeon',
    target: '4-1',
    title: '4-1 던전 클리어!',
    desc: '4-1 로벨리아 화염 회랑 던전을 클리어하세요.',
    rewardCol: 760,
    rewardStone: 5
  },
  {
    id: 'mq_4_boss',
    step: 8,
    floor: 4,
    type: 'boss',
    target: 4,
    title: '4층 보스 처치!',
    desc: '4층 보스 [위스코그 홍련의 세라프]를 토벌하세요.',
    rewardCol: 1050,
    rewardStone: 6
  },
  {
    id: 'mq_5_1',
    step: 9,
    floor: 5,
    type: 'dungeon',
    target: '5-1',
    title: '5-1 던전 클리어!',
    desc: '5-1 카를루인 빙결 통로 던전을 돌파하세요.',
    rewardCol: 1200,
    rewardStone: 7
  },
  {
    id: 'mq_5_boss',
    step: 10,
    floor: 5,
    type: 'boss',
    target: 5,
    title: '5층 보스 처치!',
    desc: '5층 최종 보스 [푸스쿨루스 빙결 군주]를 토벌하세요.',
    rewardCol: 1800,
    rewardStone: 10
  }
];

let ctx = null;

export function ensureQuestsSave(charObj) {
  if (!charObj) return;
  if (!Array.isArray(charObj.claimedQuests)) {
    charObj.claimedQuests = [];
  }
}

export function isQuestCompleted(q, save) {
  if (!q || !save) return false;
  if (q.type === 'dungeon') {
    const dList = Array.isArray(save.clearedDungeons) ? save.clearedDungeons : [];
    return dList.includes(q.target) || (save.unlockedFloor || 1) > q.floor;
  }
  if (q.type === 'boss') {
    const fList = Array.isArray(save.clearedFloors) ? save.clearedFloors : [];
    return fList.includes(q.target) || (save.unlockedFloor || 1) > q.floor;
  }
  return false;
}

export function getCurrentMainQuest(save) {
  if (!save) return null;
  ensureQuestsSave(save);
  return MAIN_QUESTS.find((q) => !save.claimedQuests.includes(q.id)) || null;
}

export function hasClaimableQuest(save) {
  const cur = getCurrentMainQuest(save);
  return Boolean(cur && isQuestCompleted(cur, save));
}

export function updateQuestHudWidgets(save, isTownMode) {
  const badgeEl = document.getElementById('quest-dock-badge');
  const barEl = document.getElementById('town-quest-bar');
  if (!save) return;

  const cur = getCurrentMainQuest(save);
  const claimable = Boolean(cur && isQuestCompleted(cur, save));

  if (badgeEl) {
    badgeEl.classList.toggle('hidden', !claimable);
  }

  if (barEl) {
    if (!isTownMode) {
      barEl.classList.add('hidden');
      return;
    }
    barEl.classList.remove('hidden');
    barEl.classList.toggle('claimable', claimable);

    if (!cur) {
      barEl.innerHTML = `
        <div class="tqb-left">
          <span class="tqb-tag">✔ 완료</span>
          <span class="tqb-title">1~5층 모든 메인 퀘스트를 완료했습니다!</span>
        </div>
        <span class="tqb-action">목록 ›</span>`;
    } else if (claimable) {
      barEl.innerHTML = `
        <div class="tqb-left">
          <span class="tqb-tag">🎁 보상 가능</span>
          <span class="tqb-title">[#${cur.step}] ${cur.title}</span>
        </div>
        <span class="tqb-action">수령하기 ›</span>`;
    } else {
      barEl.innerHTML = `
        <div class="tqb-left">
          <span class="tqb-tag">퀘스트 #${cur.step}</span>
          <span class="tqb-title">${cur.title}</span>
        </div>
        <span class="tqb-action">💰${cur.rewardCol} 💎${cur.rewardStone}</span>`;
    }
  }
}

export function initQuestsUI(callbacks) {
  ctx = callbacks;
}

export function openQuestModal() {
  if (!ctx) return;
  const save = ctx.getSave();
  ensureQuestsSave(save);
  renderQuestModal();
  document.getElementById('modal-quest').classList.remove('hidden');
}

function claimCurrentQuest(save, questId) {
  const cur = getCurrentMainQuest(save);
  if (!cur || cur.id !== questId) return;
  if (!isQuestCompleted(cur, save)) {
    return ctx.showToast('아직 퀘스트 목표를 달성하지 않았습니다.');
  }

  save.claimedQuests.push(cur.id);
  save.col += cur.rewardCol;
  save.stone += cur.rewardStone;
  ctx.persistSave();
  ctx.updateHud();
  renderQuestModal();

  const next = getCurrentMainQuest(save);
  const nextMsg = next ? ` → 다음 퀘스트: [${next.title}]` : ' (모든 메인 퀘스트 완료!)';
  ctx.showToast(`🎉 퀘스트 완료! 💰+${cur.rewardCol} Col · 💎+${cur.rewardStone} 강화석${nextMsg}`);
}

function renderQuestModal() {
  const root = document.getElementById('quest-root');
  if (!root || !ctx) return;
  const save = ctx.getSave();
  ensureQuestsSave(save);

  const claimedCount = save.claimedQuests.filter((id) => MAIN_QUESTS.some((q) => q.id === id)).length;
  const totalCount = MAIN_QUESTS.length;
  const progPct = Math.round((claimedCount / totalCount) * 100);
  const cur = getCurrentMainQuest(save);
  const curClaimable = Boolean(cur && isQuestCompleted(cur, save));

  let featuredHtml = '';
  if (!cur) {
    featuredHtml = `
      <div class="q-active-card claimable" style="text-align:center">
        <div class="q-active-title" style="color:#fde047">🏆 1~5층 메인 퀘스트 올 클리어!</div>
        <div class="q-active-desc">모든 1~5층 공략 퀘스트를 완료했습니다. 추후 6~10층 및 서브 퀘스트가 추가될 예정입니다.</div>
      </div>`;
  } else {
    featuredHtml = `
      <div class="q-active-card ${curClaimable ? 'claimable' : ''}">
        <div class="q-active-top">
          <span class="q-step-badge">MAIN QUEST #${cur.step}</span>
          <span class="q-status-txt">${curClaimable ? '✔ 목표 달성! 보상 수령 가능' : '⚔️ 진행 중 (0 / 1)'}</span>
        </div>
        <div class="q-active-title">${cur.title}</div>
        <div class="q-active-desc">${cur.desc}</div>
        <div class="q-reward-row">
          <span class="q-reward-label">완료 보상</span>
          <span class="q-reward-chip">💰 ${cur.rewardCol.toLocaleString()} Col</span>
          <span class="q-reward-chip">💎 강화석 ${cur.rewardStone}개</span>
        </div>
        ${
          curClaimable
            ? `<button class="q-active-btn claim" id="q-btn-claim" data-qid="${cur.id}">🎁 보상 수령하기</button>`
            : `<button class="q-active-btn go" id="q-btn-go">⚔️ 층 공략하러 가기</button>`
        }
      </div>`;
  }

  const completedQuests = MAIN_QUESTS.filter((q) => save.claimedQuests.includes(q.id)).reverse();
  const listHtml = completedQuests.length === 0
    ? '<div class="q-chain-item locked"><div class="q-chain-left"><p style="text-align:center">현재 진행 중인 퀘스트를 완료하면 다음 퀘스트가 차례대로 열립니다.</p></div></div>'
    : completedQuests.map((q) => `
      <div class="q-chain-item done">
        <div class="q-chain-left">
          <h4><span>#${q.step}</span> <span>${q.title}</span></h4>
          <div class="q-chain-reward">획득 보상: 💰 ${q.rewardCol.toLocaleString()} Col · 💎 강화석 ${q.rewardStone}개</div>
        </div>
        <span class="q-chain-state done">✔ 완료</span>
      </div>`).join('');

  root.innerHTML = `
    <div class="q-modal-head">
      <div class="q-head-title">
        <span>📋 퀘스트</span>
        <span class="q-prog-pill">진행 ${claimedCount} / ${totalCount}</span>
      </div>
      <button class="inv-close-red" id="q-close-btn">✕</button>
    </div>

    <div class="q-overall-track">
      <div class="q-overall-fill" style="width:${progPct}%"></div>
    </div>

    ${featuredHtml}

    <div class="q-list-head">
      <span>완료한 퀘스트 기록</span>
      <small style="color:#94a3b8">클리어 시 다음 퀘스트 개방</small>
    </div>
    <div class="q-chain-list">${listHtml}</div>
  `;

  // Bind events
  const closeBtn = document.getElementById('q-close-btn');
  if (closeBtn) closeBtn.addEventListener('click', () => ctx.closeAllModals());

  const claimBtn = document.getElementById('q-btn-claim');
  if (claimBtn) claimBtn.addEventListener('click', () => claimCurrentQuest(save, claimBtn.dataset.qid));

  const goBtn = document.getElementById('q-btn-go');
  if (goBtn) {
    goBtn.addEventListener('click', () => {
      ctx.closeAllModals();
      if (ctx.openTowerModal) ctx.openTowerModal();
    });
  }

  root.querySelectorAll('[data-miniclaim]').forEach((btn) => {
    btn.addEventListener('click', () => claimCurrentQuest(save, btn.dataset.miniclaim));
  });
}
