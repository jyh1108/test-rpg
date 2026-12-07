/**
 * SAO Aincrad — Main Quest System (1F ~ 10F, #1 ~ #20) (v21.74.1)
 * - Guarantees visible Quest Modal Header + Progress Pill + Red Close (✕) Button + Backdrop Close
 * - Restores sleek compact #town-quest-bar UI matching original design
 * - Preserves full 1~10F main quests (#1~#20), legacy 1~5F migration, and Claim All
 */

export const MAIN_QUESTS = [
  // === 1F ~ 5F ===
  { id: 'mq_01', num: 1,  floor: 1,  kind: 'dungeon', target: '1-1',  title: '1-1 던전 클리어!',   desc: '1층 에메랄드 초원 (1-1 던전)을 클리어하세요.',            rewardCol: 220,   rewardStone: 2,  rewardRuby: 0 },
  { id: 'mq_02', num: 2,  floor: 1,  kind: 'boss',    target: 1,      title: '1층 보스 처치!',     desc: '1층 보스 [코볼트 로드]를 토벌하세요.',                     rewardCol: 300,   rewardStone: 3,  rewardRuby: 0 },
  { id: 'mq_03', num: 3,  floor: 2,  kind: 'dungeon', target: '2-1',  title: '2-1 던전 클리어!',   desc: '2층 황혼의 협곡 (2-1 던전)을 클리어하세요.',               rewardCol: 340,   rewardStone: 3,  rewardRuby: 0 },
  { id: 'mq_04', num: 4,  floor: 2,  kind: 'boss',    target: 2,      title: '2층 보스 처치!',     desc: '2층 보스 [그림자 암살자]를 토벌하세요.',                   rewardCol: 420,   rewardStone: 4,  rewardRuby: 0 },
  { id: 'mq_05', num: 5,  floor: 3,  kind: 'dungeon', target: '3-1',  title: '3-1 던전 클리어!',   desc: '3층 독안개 숲 (3-1 던전)을 클리어하세요.',                 rewardCol: 480,   rewardStone: 4,  rewardRuby: 0 },
  { id: 'mq_06', num: 6,  floor: 3,  kind: 'boss',    target: 3,      title: '3층 보스 처치!',     desc: '3층 보스 [독안개 대마법사]를 토벌하세요.',                 rewardCol: 680,   rewardStone: 5,  rewardRuby: 0 },
  { id: 'mq_07', num: 7,  floor: 4,  kind: 'dungeon', target: '4-1',  title: '4-1 던전 클리어!',   desc: '4층 오크 요새 (4-1 던전)을 클리어하세요.',                 rewardCol: 760,   rewardStone: 5,  rewardRuby: 0 },
  { id: 'mq_08', num: 8,  floor: 4,  kind: 'boss',    target: 4,      title: '4층 보스 처치!',     desc: '4층 보스 [광전사 오크 군주]를 토벌하세요.',                rewardCol: 1050,  rewardStone: 6,  rewardRuby: 0 },
  { id: 'mq_09', num: 9,  floor: 5,  kind: 'dungeon', target: '5-1',  title: '5-1 던전 클리어!',   desc: '5층 잿빛 묘지 (5-1 던전)을 클리어하세요.',                 rewardCol: 1200,  rewardStone: 7,  rewardRuby: 0 },
  { id: 'mq_10', num: 10, floor: 5,  kind: 'boss',    target: 5,      title: '5층 보스 처치!',     desc: '5층 보스 [잿빛 심연 트롤]을 토벌하세요.',                  rewardCol: 1800,  rewardStone: 10, rewardRuby: 0 },

  // === 6F ~ 10F ===
  { id: 'mq_11', num: 11, floor: 6,  kind: 'dungeon', target: '6-1',  title: '6-1 던전 클리어!',   desc: '6층 고대 세계수 숲 (6-1 던전)을 클리어하세요.',            rewardCol: 2200,  rewardStone: 12, rewardRuby: 5 },
  { id: 'mq_12', num: 12, floor: 6,  kind: 'boss',    target: 6,      title: '6층 보스 처치!',     desc: '6층 보스 [고대 세계수 수호자]를 토벌하세요.',              rewardCol: 3200,  rewardStone: 15, rewardRuby: 10 },
  { id: 'mq_13', num: 13, floor: 7,  kind: 'dungeon', target: '7-1',  title: '7-1 던전 클리어!',   desc: '7층 용암 화로 균열 (7-1 던전)을 클리어하세요.',            rewardCol: 3800,  rewardStone: 16, rewardRuby: 8 },
  { id: 'mq_14', num: 14, floor: 7,  kind: 'boss',    target: 7,      title: '7층 보스 처치!',     desc: '7층 보스 [백골 심연의 거신]을 토벌하세요.',                rewardCol: 5200,  rewardStone: 20, rewardRuby: 12 },
  { id: 'mq_15', num: 15, floor: 8,  kind: 'dungeon', target: '8-1',  title: '8-1 던전 클리어!',   desc: '8층 고대 늪지대 (8-1 던전)을 클리어하세요.',               rewardCol: 6200,  rewardStone: 22, rewardRuby: 10 },
  { id: 'mq_16', num: 16, floor: 8,  kind: 'boss',    target: 8,      title: '8층 보스 처치!',     desc: '8층 보스 [만개한 꽃 나무골렘]을 토벌하세요.',              rewardCol: 8500,  rewardStone: 26, rewardRuby: 15 },
  { id: 'mq_17', num: 17, floor: 9,  kind: 'dungeon', target: '9-1',  title: '9-1 던전 클리어!',   desc: '9층 침몰한 유령선 부두 (9-1 던전)을 클리어하세요.',        rewardCol: 10000, rewardStone: 28, rewardRuby: 12 },
  { id: 'mq_18', num: 18, floor: 9,  kind: 'boss',    target: 9,      title: '9층 보스 처치!',     desc: '9층 보스 [저주받은 유령 선장]을 토벌하세요.',              rewardCol: 13500, rewardStone: 34, rewardRuby: 20 },
  { id: 'mq_19', num: 19, floor: 10, kind: 'dungeon', target: '10-1', title: '10-1 던전 클리어!',  desc: '10층 망자의 고대 지하 납골당 (10-1 던전)을 클리어하세요.', rewardCol: 16000, rewardStone: 38, rewardRuby: 15 },
  { id: 'mq_20', num: 20, floor: 10, kind: 'boss',    target: 10,     title: '10층 보스 처치!',    desc: '10층 보스 [불멸의 스켈레톤 군주]를 토벌하세요.',          rewardCol: 25000, rewardStone: 50, rewardRuby: 35 }
];

let _ctx = null;

function ensureQuestStyles() {
  if (typeof document === 'undefined' || document.getElementById('sao-quest-v2174-css')) return;
  const st = document.createElement('style');
  st.id = 'sao-quest-v2174-css';
  st.textContent = `
    #modal-quest .sao-q-shell {
      display: flex;
      flex-direction: column;
      max-height: 78dvh;
      width: 100%;
      box-sizing: border-box;
    }
    #modal-quest .sao-q-hdr {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      padding: 2px 0 12px 0;
      margin-bottom: 10px;
      border-bottom: 1px solid rgba(148, 163, 184, 0.22);
      flex: 0 0 auto;
    }
    #modal-quest .sao-q-hdr-left {
      display: flex;
      align-items: center;
      gap: 8px;
      min-width: 0;
    }
    #modal-quest .sao-q-hdr-title {
      font-size: 16px;
      font-weight: 900;
      color: #f8fafc;
      white-space: nowrap;
    }
    #modal-quest .sao-q-hdr-prog {
      display: inline-flex;
      align-items: center;
      padding: 3px 9px;
      border-radius: 999px;
      font-size: 11.5px;
      font-weight: 800;
      color: #c7d2fe;
      background: rgba(99, 102, 241, 0.24);
      border: 1px solid rgba(129, 140, 248, 0.45);
      white-space: nowrap;
    }
    #modal-quest .sao-q-close-btn {
      width: 32px;
      height: 32px;
      flex-shrink: 0;
      border-radius: 9px;
      border: 1px solid rgba(252, 165, 165, 0.55);
      background: linear-gradient(135deg, #ef4444, #b91c1c);
      color: #fff;
      font-size: 16px;
      font-weight: 900;
      line-height: 1;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
    }
    #modal-quest .sao-q-scroll {
      flex: 1 1 auto;
      min-height: 0;
      overflow-y: auto;
      overflow-x: hidden;
      -webkit-overflow-scrolling: touch;
      padding-right: 2px;
    }
    .sao-q-card {
      background: linear-gradient(155deg, rgba(24, 32, 56, 0.94), rgba(15, 22, 40, 0.96));
      border: 1.5px solid rgba(129, 140, 248, 0.42);
      border-radius: 13px;
      padding: 14px;
      margin-bottom: 12px;
      box-shadow: 0 6px 18px rgba(0, 0, 0, 0.32);
    }
    .sao-q-card.claimable {
      border-color: rgba(250, 204, 21, 0.85);
      background: linear-gradient(155deg, rgba(66, 48, 18, 0.55), rgba(18, 26, 46, 0.95));
    }
    .sao-q-card.all-clear {
      border-color: rgba(250, 204, 21, 0.78);
      background: linear-gradient(155deg, rgba(66, 46, 14, 0.55), rgba(20, 24, 42, 0.96));
      text-align: center;
      padding: 18px 14px;
    }
    .sao-q-top-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      margin-bottom: 6px;
    }
    .sao-q-pill {
      display: inline-flex;
      align-items: center;
      gap: 4px;
      padding: 2px 8px;
      border-radius: 999px;
      font-size: 11px;
      font-weight: 800;
      background: rgba(99, 102, 241, 0.28);
      color: #c7d2fe;
      border: 1px solid rgba(129, 140, 248, 0.45);
    }
    .sao-q-pill.ready {
      background: rgba(234, 179, 8, 0.25);
      color: #fde047;
      border-color: rgba(250, 204, 21, 0.65);
    }
    .sao-q-title {
      font-size: 15.5px;
      font-weight: 900;
      color: #f8fafc;
      margin: 0 0 5px 0;
    }
    .sao-q-desc {
      font-size: 12.5px;
      color: #cbd5e1;
      margin: 0 0 10px 0;
      line-height: 1.45;
    }
    .sao-q-rewards {
      display: flex;
      flex-wrap: wrap;
      gap: 6px;
      font-size: 12px;
      font-weight: 700;
      color: #fde68a;
      background: rgba(15, 23, 42, 0.65);
      border: 1px solid rgba(148, 163, 184, 0.22);
      border-radius: 9px;
      padding: 7px 10px;
      margin-bottom: 10px;
    }
    .sao-q-actions {
      display: flex;
      gap: 8px;
      flex-wrap: wrap;
    }
    .sao-q-btn {
      flex: 1 1 auto;
      border: none;
      border-radius: 9px;
      padding: 10px 12px;
      font-size: 13px;
      font-weight: 800;
      cursor: pointer;
      color: #fff;
    }
    .sao-q-btn.claim {
      background: linear-gradient(135deg, #f59e0b, #eab308);
      color: #1e1b4b;
    }
    .sao-q-btn.claim-all {
      background: linear-gradient(135deg, #10b981, #059669);
      color: #ecfdf5;
    }
    .sao-q-btn.go {
      background: linear-gradient(135deg, #0284c7, #4f46e5);
      color: #f8fafc;
    }
    .sao-q-sec-hdr {
      display: flex;
      align-items: center;
      justify-content: space-between;
      font-size: 12px;
      font-weight: 800;
      color: #a5b4fc;
      margin: 10px 2px 7px;
    }
    .sao-q-sec-sub {
      font-size: 10.5px;
      color: #64748b;
      font-weight: 600;
    }
    .sao-q-hist-list {
      display: flex;
      flex-direction: column;
      gap: 7px;
    }
    .sao-q-hist-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      background: rgba(15, 23, 42, 0.72);
      border: 1px solid rgba(100, 116, 139, 0.28);
      border-radius: 10px;
      padding: 9px 11px;
    }
    .sao-q-hist-title {
      font-size: 13px;
      font-weight: 800;
      color: #e2e8f0;
      margin-bottom: 2px;
    }
    .sao-q-hist-rew {
      font-size: 11px;
      color: #fbbf24;
      font-weight: 600;
      line-height: 1.35;
    }
    .sao-q-done-pill {
      flex-shrink: 0;
      padding: 3px 9px;
      border-radius: 7px;
      font-size: 11px;
      font-weight: 800;
      color: #34d399;
      background: rgba(16, 185, 129, 0.14);
      border: 1px solid rgba(16, 185, 129, 0.35);
      white-space: nowrap;
    }
    /* Restore original sleek compact proportions for #town-quest-bar */
    #town-quest-bar .sao-tqb-pill {
      display: inline-flex;
      align-items: center;
      gap: 3px;
      padding: 2px 7px;
      border-radius: 999px;
      font-size: 11px;
      font-weight: 800;
      line-height: 1.25;
      white-space: nowrap;
      flex-shrink: 0;
    }
    #town-quest-bar .sao-tqb-pill.done {
      background: rgba(99, 102, 241, 0.24);
      color: #c7d2fe;
      border: 1px solid rgba(129, 140, 248, 0.40);
    }
    #town-quest-bar .sao-tqb-pill.ready {
      background: rgba(234, 179, 8, 0.24);
      color: #fde047;
      border: 1px solid rgba(250, 204, 21, 0.55);
    }
    #town-quest-bar .sao-tqb-pill.active {
      background: rgba(14, 165, 233, 0.22);
      color: #7dd3fc;
      border: 1px solid rgba(56, 189, 248, 0.42);
    }
    #town-quest-bar .sao-tqb-title {
      flex: 1 1 auto;
      min-width: 0;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
      font-size: 12px;
      font-weight: 700;
      color: #f1f5f9;
      margin: 0 6px;
      line-height: 1.25;
    }
    #town-quest-bar .sao-tqb-cta {
      font-size: 11.5px;
      font-weight: 800;
      color: #cbd5e1;
      white-space: nowrap;
      flex-shrink: 0;
      line-height: 1.25;
    }
  `;
  (document.head || document.documentElement).appendChild(st);
}

export function ensureQuestsSave(c) {
  if (!c || typeof c !== 'object') return;
  if (!Array.isArray(c.claimedQuests)) c.claimedQuests = [];

  const validIds = new Set(MAIN_QUESTS.map((q) => q.id));
  const hasNewIds = c.claimedQuests.some((id) => validIds.has(id));
  const legacyEntries = c.claimedQuests.filter((id) => typeof id === 'string' && !validIds.has(id));

  if (!c._questV2173Migrated && legacyEntries.length > 0 && !hasNewIds) {
    const migratedCount = Math.min(10, legacyEntries.length);
    const nextClaimed = [];
    for (let i = 0; i < migratedCount; i++) {
      nextClaimed.push(MAIN_QUESTS[i].id);
    }
    c.claimedQuests = nextClaimed;
  } else if (legacyEntries.length > 0) {
    c.claimedQuests = Array.from(new Set(c.claimedQuests.filter((id) => validIds.has(id))));
  }
  c._questV2173Migrated = true;
}

function isQuestCompleted(save, q) {
  if (!save || !q) return false;
  const clearedDgs = Array.isArray(save.clearedDungeons) ? save.clearedDungeons : [];
  const clearedFl = Array.isArray(save.clearedFloors) ? save.clearedFloors : [];
  const unlockedFl = Math.max(1, Number(save.unlockedFloor || 1));

  if (q.kind === 'dungeon') {
    return clearedDgs.includes(q.target) || clearedFl.includes(q.floor) || unlockedFl > q.floor;
  }
  if (q.kind === 'boss') {
    return clearedFl.includes(q.target) || unlockedFl > q.target;
  }
  return false;
}

function getQuestProgressState(save) {
  ensureQuestsSave(save);
  const claimedSet = new Set(save.claimedQuests || []);
  const claimedList = MAIN_QUESTS.filter((q) => claimedSet.has(q.id));
  const currentQuest = MAIN_QUESTS.find((q) => !claimedSet.has(q.id)) || null;
  const currentDone = currentQuest ? isQuestCompleted(save, currentQuest) : false;

  const claimableQueue = [];
  for (let i = 0; i < MAIN_QUESTS.length; i++) {
    const q = MAIN_QUESTS[i];
    if (claimedSet.has(q.id)) continue;
    if (isQuestCompleted(save, q)) claimableQueue.push(q);
    else break;
  }

  return {
    claimedSet,
    claimedList,
    currentQuest,
    currentDone,
    claimableQueue,
    total: MAIN_QUESTS.length,
    doneCount: claimedList.length
  };
}

function formatRewardText(q) {
  const parts = [];
  if (q.rewardCol > 0) parts.push(`🪙 ${q.rewardCol.toLocaleString()} Col`);
  if (q.rewardStone > 0) parts.push(`💎 강화석 ${q.rewardStone}개`);
  if (q.rewardRuby > 0) parts.push(`💠 루비 ${q.rewardRuby}`);
  return parts.join(' · ');
}

function claimQuests(listToClaim) {
  if (!_ctx) return;
  const save = _ctx.getSave?.();
  if (!save || !Array.isArray(listToClaim) || listToClaim.length === 0) return;
  ensureQuestsSave(save);

  let totCol = 0, totStone = 0, totRuby = 0, count = 0;
  listToClaim.forEach((q) => {
    if (!q || save.claimedQuests.includes(q.id)) return;
    if (!isQuestCompleted(save, q)) return;
    save.claimedQuests.push(q.id);
    save.col = (save.col || 0) + (q.rewardCol || 0);
    save.stone = (save.stone || 0) + (q.rewardStone || 0);
    if (q.rewardRuby > 0) save.ruby = (save.ruby || 0) + q.rewardRuby;
    totCol += q.rewardCol || 0;
    totStone += q.rewardStone || 0;
    totRuby += q.rewardRuby || 0;
    count++;
  });

  if (count <= 0) return;
  _ctx.persistSave?.();
  _ctx.updateHud?.();
  renderQuestModal();

  const rewParts = [];
  if (totCol > 0) rewParts.push(`${totCol.toLocaleString()} Col`);
  if (totStone > 0) rewParts.push(`강화석 +${totStone}`);
  if (totRuby > 0) rewParts.push(`루비 +${totRuby}`);
  _ctx.showToast?.(
    count > 1
      ? `🎁 메인 퀘스트 ${count}개 보상 일괄 수령! (${rewParts.join(' · ')})`
      : `🎁 [${listToClaim[0].title}] 완료 보상 획득! (${rewParts.join(' · ')})`
  );
}

function renderQuestModal() {
  if (!_ctx || typeof document === 'undefined') return;
  const save = _ctx.getSave?.();
  if (!save) return;
  ensureQuestStyles();

  const modal = document.getElementById('modal-quest');
  if (!modal) return;
  const st = getQuestProgressState(save);

  // Backdrop click closes modal cleanly
  if (modal.dataset.saoBackdropBound !== '1') {
    modal.dataset.saoBackdropBound = '1';
    modal.addEventListener('click', (e) => {
      if (e.target === modal) _ctx.closeAllModals?.();
    });
  }

  // Locate inner body container
  let body = modal.querySelector('#quest-modal-body, #quest-list, .quest-body, .modal-body');
  if (!body) {
    const card = modal.querySelector('.modal-card, .modal-content') || modal.firstElementChild;
    if (card) {
      body = card.querySelector('.sao-quest-auto-body');
      if (!body) {
        body = document.createElement('div');
        body.className = 'sao-quest-auto-body';
        card.appendChild(body);
      }
    }
  }
  if (!body) return;

  // Check if #modal-quest already has an external close button OUTSIDE `body`
  const externalClose = Array.from(modal.querySelectorAll('.close-modal, button')).find(
    (b) => !body.contains(b) && (b.classList.contains('close-modal') || /^[×✕X]$/.test((b.textContent || '').trim()))
  );
  if (externalClose) {
    // Sync external header progress text if it exists
    const extHdr = externalClose.closest('.modal-header, header, div');
    if (extHdr) {
      const walker = document.createTreeWalker(extHdr, NodeFilter.SHOW_TEXT);
      let tn;
      while ((tn = walker.nextNode())) {
        if (/진행\s*\d+\s*\/\s*\d+/.test(tn.nodeValue || '')) {
          tn.nodeValue = tn.nodeValue.replace(/진행\s*\d+\s*\/\s*\d+/, `진행 ${st.doneCount} / ${st.total}`);
        }
      }
    }
  }

  let topCardHtml = '';
  if (!st.currentQuest) {
    topCardHtml = `
      <div class="sao-q-card all-clear">
        <div style="font-size:16px;font-weight:900;color:#fde047;margin-bottom:6px;">🏆 1~10층 메인 퀘스트 올 클리어!</div>
        <div style="font-size:12.5px;color:#e2e8f0;line-height:1.5;">
          모든 1~10층 공략 퀘스트를 완료했습니다.<br/>
          추후 11층 이상 상층부 및 서브 퀘스트가 추가될 예정입니다.
        </div>
      </div>
    `;
  } else {
    const q = st.currentQuest;
    const isReady = st.currentDone;
    const multiCount = st.claimableQueue.length;
    topCardHtml = `
      <div class="sao-q-card${isReady ? ' claimable' : ''}">
        <div class="sao-q-top-row">
          <span class="sao-q-pill${isReady ? ' ready' : ''}">${isReady ? '🎁 클리어 완료 · 보상 수령 가능' : `⚔️ 진행중 · ${q.floor}층 메인`}</span>
          <span style="font-size:11.5px;font-weight:800;color:#94a3b8;">#${q.num} / ${st.total}</span>
        </div>
        <div class="sao-q-title">#${q.num} ${q.title}</div>
        <div class="sao-q-desc">${q.desc}</div>
        <div class="sao-q-rewards">
          <span>보상:</span>
          <span>${formatRewardText(q)}</span>
        </div>
        <div class="sao-q-actions">
          ${isReady
            ? `<button type="button" class="sao-q-btn claim" data-q-claim="one">🎁 보상 받기</button>` +
              (multiCount >= 2 ? `<button type="button" class="sao-q-btn claim-all" data-q-claim="all">✨ 완료 ${multiCount}개 일괄 수령</button>` : '')
            : `<button type="button" class="sao-q-btn go" data-q-go="tower">🗺️ 층 공략 바로가기</button>`
          }
        </div>
      </div>
    `;
  }

  let nextPreviewHtml = '';
  if (st.currentQuest) {
    const nextQ = MAIN_QUESTS.find((x) => x.num === st.currentQuest.num + 1);
    if (nextQ) {
      nextPreviewHtml = `
        <div style="font-size:11.5px;color:#94a3b8;background:rgba(15,23,42,0.55);border:1px dashed rgba(148,163,184,0.28);border-radius:9px;padding:8px 10px;margin-bottom:10px;">
          🔒 다음 퀘스트: <strong style="color:#cbd5e1">#${nextQ.num} ${nextQ.title}</strong> (${formatRewardText(nextQ)})
        </div>
      `;
    }
  }

  const histRowsHtml = [...st.claimedList].reverse().map((q) => `
    <div class="sao-q-hist-row">
      <div style="min-width:0;flex:1;">
        <div class="sao-q-hist-title">#${q.num} ${q.title}</div>
        <div class="sao-q-hist-rew">획득 보상: ${formatRewardText(q)}</div>
      </div>
      <span class="sao-q-done-pill">✓ 완료</span>
    </div>
  `).join('');

  const builtInHeaderHtml = externalClose ? '' : `
    <div class="sao-q-hdr">
      <div class="sao-q-hdr-left">
        <span class="sao-q-hdr-title">📋 퀘스트</span>
        <span class="sao-q-hdr-prog">진행 ${st.doneCount} / ${st.total}</span>
      </div>
      <button type="button" class="sao-q-close-btn close-modal" data-q-close="1" aria-label="닫기">✕</button>
    </div>
  `;

  body.innerHTML = `
    <div class="sao-q-shell">
      ${builtInHeaderHtml}
      <div class="sao-q-scroll">
        ${topCardHtml}
        ${nextPreviewHtml}
        <div class="sao-q-sec-hdr">
          <span>완료한 퀘스트 기록</span>
          <span class="sao-q-sec-sub">클리어 시 다음 퀘스트 개방</span>
        </div>
        <div class="sao-q-hist-list">
          ${histRowsHtml || '<div style="text-align:center;color:#64748b;font-size:12px;padding:16px 0;">아직 완료한 메인 퀘스트가 없습니다.</div>'}
        </div>
      </div>
    </div>
  `;

  body.querySelector('[data-q-close="1"]')?.addEventListener('click', (ev) => {
    ev.stopPropagation();
    _ctx.closeAllModals?.();
  });
  body.querySelector('[data-q-claim="one"]')?.addEventListener('click', () => {
    if (st.currentQuest) claimQuests([st.currentQuest]);
  });
  body.querySelector('[data-q-claim="all"]')?.addEventListener('click', () => {
    claimQuests(st.claimableQueue);
  });
  body.querySelector('[data-q-go="tower"]')?.addEventListener('click', () => {
    _ctx.closeAllModals?.();
    _ctx.openTowerModal?.();
  });
}

export function initQuestsUI(ctx) {
  _ctx = ctx || {};
  ensureQuestStyles();
}

export function openQuestModal() {
  if (!_ctx || typeof document === 'undefined') return;
  _ctx.closeAllModals?.();
  renderQuestModal();
  const modal = document.getElementById('modal-quest');
  if (modal) modal.classList.remove('hidden');
}

export function updateQuestHudWidgets(save, isTown = true) {
  if (typeof document === 'undefined') return;
  ensureQuestStyles();
  const bar = document.getElementById('town-quest-bar');
  const badge = document.getElementById('quest-dock-badge');

  if (!save) {
    if (bar) bar.classList.add('hidden');
    if (badge) badge.classList.add('hidden');
    return;
  }

  const st = getQuestProgressState(save);
  const hasClaimable = st.claimableQueue.length > 0;

  if (badge) {
    badge.classList.toggle('hidden', !hasClaimable);
  }

  if (bar) {
    bar.classList.toggle('hidden', !isTown);
    if (isTown) {
      let pillClass = 'done';
      let stTxt = '✓ 완료';
      let tTxt = '1~10층 모든 메인 퀘스트 완료';
      let aTxt = '목록 ›';

      if (st.currentQuest) {
        if (st.currentDone) {
          pillClass = 'ready';
          stTxt = '🎁 보상';
          tTxt = `#${st.currentQuest.num} ${st.currentQuest.title}`;
          aTxt = '수령 ›';
        } else {
          pillClass = 'active';
          stTxt = `#${st.currentQuest.num}`;
          tTxt = st.currentQuest.title;
          aTxt = '목록 ›';
        }
      }

      // Preserve existing original child spans if present and not replaced, otherwise render sleek original-sized spans
      const origChildren = Array.from(bar.children || []);
      if (origChildren.length === 3 && !bar.dataset.saoQCustom && origChildren.every((c) => c.tagName === 'SPAN')) {
        origChildren[0].textContent = stTxt;
        origChildren[1].textContent = tTxt;
        origChildren[2].textContent = aTxt;
      } else {
        bar.dataset.saoQCustom = '1';
        bar.innerHTML = `
          <span class="sao-tqb-pill ${pillClass}">${stTxt}</span>
          <span class="sao-tqb-title">${tTxt}</span>
          <span class="sao-tqb-cta" style="color:${hasClaimable ? '#fde047' : '#cbd5e1'}">${aTxt}</span>
        `;
      }
    }
  }
}
