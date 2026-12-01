import { JOB_CLASSES } from './data.js';
import { addConsumable } from './consumables.js';
import {
  getCloudStatus,
  listGuilds,
  fetchGuild,
  createGuildDoc,
  updateGuildDoc,
  guildDeleteField,
  deleteGuildDoc
} from './cloud.js';

export const GUILD_CREATE_COST = 500;
export const GUILD_EMBLEMS = ['⚔️', '🛡️', '🐉', '🔥', '❄️', '👑', '🌟', '🦅'];

export const GUILD_JOIN_MODES = {
  auto:     { id: 'auto',     label: '자동가입', icon: '⚡', desc: '누구나 신청 즉시 바로 가입' },
  approval: { id: 'approval', label: '승인가입', icon: '✋', desc: '길드장·부길드장 승인 후 가입' }
};

export const GUILD_RANKS = {
  master: { id: 'master', name: '길드장',     icon: '👑', order: 4 },
  vice:   { id: 'vice',   name: '부길드장',   icon: '⭐', order: 3 },
  honor:  { id: 'honor',  name: '명예길드원', icon: '🎖️', order: 2 },
  member: { id: 'member', name: '길드원',     icon: '🛡️', order: 1 }
};

export const GUILD_ATTENDANCE_TIERS = [
  { id: 't1', req: 1, label: '1명 출석', rewardText: '💎 강화석 +2',        reward: { stone: 2 } },
  { id: 't3', req: 3, label: '3명 출석', rewardText: '🪙 길드 코인 +25',     reward: { guildCoins: 25 } },
  { id: 't5', req: 5, label: '5명 출석', rewardText: '🎁 보급 상자 +1',      reward: { boxId: 'box_supply' } }
];

export const GUILD_DAILY_MISSIONS = [
  {
    id: 'gm_checkin', title: '길드 일일 출석체크 완료', target: 1, type: 'checkin',
    guildCoins: 20, guildExp: 30, extraText: '', extra: {}
  },
  {
    id: 'gm_mobs', title: '던전 몬스터 10마리 처치', target: 10, type: 'mob',
    guildCoins: 25, guildExp: 40, extraText: ' · 💰 150 Col', extra: { col: 150 }
  },
  {
    id: 'gm_dungeon', title: '던전 1회 클리어', target: 1, type: 'dungeon',
    guildCoins: 30, guildExp: 50, extraText: ' · 💎 강화석 +2', extra: { stone: 2 }
  },
  {
    id: 'gm_boss', title: '층 보스 1회 토벌', target: 1, type: 'boss',
    guildCoins: 40, guildExp: 80, extraText: ' · ♦️ 루비 +5', extra: { ruby: 5 }
  }
];

export const GUILD_SHOP_CATALOG = [
  { id: 'gs_stone3',  type: 'stone',      qty: 3,  cost: 30,  dailyLimit: 2, minLv: 1, icon: '💎', rarityId: 'common',    name: '강화석 3개 묶음',   desc: '대장간 장비 강화용 강화석 3개를 길드 코인으로 교환합니다.' },
  { id: 'gs_scroll',  type: 'scroll',     qty: 1,  cost: 60,  dailyLimit: 1, minLv: 1, icon: '📜', rarityId: 'epic',      name: '강화 보조 주문서',   desc: '대장간 강화 성공률 +10% 보조 주문서 1장' },
  { id: 'gs_exp',     type: 'consumable', itemId: 'pot_exp',    qty: 1, cost: 50,  dailyLimit: 1, minLv: 1, icon: '✨', rarityId: 'rare',      name: '경험치 포션 (3판)',  desc: '인벤토리 [소모품]에서 사용 시 3판 EXP +30%' },
  { id: 'gs_luck',    type: 'consumable', itemId: 'pot_luck',   qty: 1, cost: 65,  dailyLimit: 1, minLv: 1, icon: '🍀', rarityId: 'epic',      name: '행운 포션 (3판)',    desc: '인벤토리 [소모품]에서 사용 시 3판 드랍률 1.5배' },
  { id: 'gs_ruby10',  type: 'ruby',       qty: 10, cost: 80,  dailyLimit: 1, minLv: 1, icon: '♦️', rarityId: 'unique',    name: '루비 10개 주머니',   desc: '펫 소환용 루비 10개(1회 뽑기분)를 교환합니다.' },
  { id: 'gs_supply',  type: 'consumable', itemId: 'box_supply', qty: 1, cost: 70,  dailyLimit: 1, minLv: 1, icon: '🎁', rarityId: 'common',    name: '모험가 보급 상자',   desc: '개봉 시 콜·강화석·포션 및 랜덤 장비 획득' },
  { id: 'gs_hero',    type: 'consumable', itemId: 'box_hero',   qty: 1, cost: 180, dailyLimit: 1, minLv: 2, icon: '🎁', rarityId: 'epic',      name: '영웅의 선물상자',    desc: '희귀~전설 장비 1개 확정 + 상급 포션·강화석 (길드 Lv.2)' },
  { id: 'gs_legend',  type: 'consumable', itemId: 'box_legend', qty: 1, cost: 350, dailyLimit: 1, minLv: 3, icon: '👑', rarityId: 'legendary', name: '아인크라드 보물상자', desc: '영웅~유일한 장비 1개 확정 + 최상급 비약 (길드 Lv.3)' }
];

let ctx = null;

const uiState = {
  noGuildTab: 'find',     // 'find' | 'create'
  tab: 'home',            // 'home' | 'members' | 'missions' | 'shop' | 'raid'
  loading: false,
  guildList: [],
  searchQuery: '',
  selectedEmblem: '⚔️',
  selectedJoinMode: 'auto', // 'auto' | 'approval'
  createName: '',
  createNotice: '',
  currentGuild: null,
  editingNotice: false
};

export function getGuildDateKey() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getGuildLevelInfo(totalExp = 0) {
  let level = 1;
  let rem = Math.max(0, Math.floor(totalExp || 0));
  while (level < 10) {
    const req = 200 + (level - 1) * 180;
    if (rem >= req) {
      rem -= req;
      level++;
    } else {
      return { level, curExp: rem, reqExp: req, maxMembers: 15 + (level - 1) * 3 };
    }
  }
  return { level: 10, curExp: rem, reqExp: 9999, maxMembers: 42 };
}

function getGuildJoinMode(g) {
  return g && g.joinMode === 'approval' ? 'approval' : 'auto';
}

function renderJoinModeBadge(modeId) {
  const m = GUILD_JOIN_MODES[modeId === 'approval' ? 'approval' : 'auto'];
  return `<span class="gd-mode-badge ${m.id}">${m.icon} ${m.label}</span>`;
}

// Synchronous passive stat bonus applied inside getPlayerStats()
export function getGuildPassiveBonuses(save) {
  if (!save || !save.guildId) {
    return { patkPct: 0, matkPct: 0, hpFlat: 0, defFlat: 0, level: 0 };
  }
  const lv = Math.max(1, save.guildLevel || 1);
  return {
    patkPct: Number((lv * 0.02).toFixed(3)),
    matkPct: Number((lv * 0.02).toFixed(3)),
    hpFlat: lv * 40,
    defFlat: lv * 3,
    level: lv
  };
}

export function ensureGuildSave(charObj) {
  if (!charObj) return;
  if (charObj.guildId === undefined) charObj.guildId = null;
  if (charObj.guildName === undefined) charObj.guildName = '';
  if (typeof charObj.guildLevel !== 'number') charObj.guildLevel = 0;
  if (typeof charObj.guildCoins !== 'number') charObj.guildCoins = 0;
  if (!Array.isArray(charObj.pendingGuildIds)) charObj.pendingGuildIds = [];

  const today = getGuildDateKey();
  if (!charObj.guildDaily || charObj.guildDaily.date !== today) {
    charObj.guildDaily = {
      date: today,
      checkedIn: false,
      attTierClaimed: [],
      progress: { checkin: 0, mob: 0, dungeon: 0, boss: 0 },
      claimedMissions: [],
      shopBought: {}
    };
  }
}

export function recordGuildActivity(save, type, amount = 1) {
  if (!save || !save.guildId) return;
  ensureGuildSave(save);
  const p = save.guildDaily.progress;
  p[type] = (p[type] || 0) + amount;
}

export function hasGuildClaimableAlert(save) {
  if (!save || !save.guildId) return false;
  ensureGuildSave(save);
  if (!save.guildDaily.checkedIn) return true;
  for (const m of GUILD_DAILY_MISSIONS) {
    const prog = save.guildDaily.progress[m.type] || 0;
    const claimed = save.guildDaily.claimedMissions.includes(m.id);
    if (!claimed && prog >= m.target) return true;
  }
  const g = uiState.currentGuild;
  if (g && g.id === save.guildId) {
    const myRank = g.members?.[save.id]?.rank;
    const reqCount = Object.keys(g.joinRequests || {}).length;
    if ((myRank === 'master' || myRank === 'vice') && reqCount > 0) return true;
  }
  return false;
}

export function updateGuildHudWidget(save, isTownMode) {
  const btn = document.getElementById('btn-open-guild');
  const dot = document.getElementById('guild-alert-badge');
  if (!btn) return;
  btn.classList.toggle('hidden', !isTownMode);
  if (dot && save) {
    dot.classList.toggle('hidden', !hasGuildClaimableAlert(save));
  }
}

export function initGuildUI(callbacks) {
  ctx = callbacks;
}

// Cleanup any leftover join requests from other guilds when this character joins/creates a guild
async function clearOtherPendingRequests(save, exceptGuildId = null) {
  const ids = [...(save.pendingGuildIds || [])];
  save.pendingGuildIds = [];
  for (const gid of ids) {
    if (!gid || gid === exceptGuildId) continue;
    try {
      await updateGuildDoc(gid, { [`joinRequests.${save.id}`]: guildDeleteField() });
    } catch {}
  }
}

// Sync current guild membership OR detect if any pending approval request was accepted!
export async function syncMyGuildSnapshot(save) {
  if (!save) return null;
  ensureGuildSave(save);
  const cs = getCloudStatus();
  if (cs.status !== 'online') return null;

  try {
    // Case A: Not currently in a guild -> check if a pending request was approved!
    if (!save.guildId) {
      const checkIds = [...(save.pendingGuildIds || [])];
      for (const gid of checkIds) {
        const g = await fetchGuild(gid);
        if (!g) {
          save.pendingGuildIds = save.pendingGuildIds.filter((x) => x !== gid);
          continue;
        }
        if (g.members && g.members[save.id]) {
          const lvInfo = getGuildLevelInfo(g.exp || 0);
          save.guildId = g.id;
          save.guildName = g.name;
          save.guildLevel = lvInfo.level;
          uiState.currentGuild = g;
          await clearOtherPendingRequests(save, g.id);
          if (ctx) {
            ctx.persistSave();
            ctx.syncPlayerMaxHp();
            ctx.updateHud();
            ctx.showToast(`🎉 [${g.name}] 길드 가입이 승인되었습니다!`);
          }
          return g;
        }
        // If neither member nor in joinRequests, the request was rejected or canceled
        if (!g.joinRequests || !g.joinRequests[save.id]) {
          save.pendingGuildIds = save.pendingGuildIds.filter((x) => x !== gid);
        }
      }
      return null;
    }

    // Case B: Already in a guild -> refresh snapshot & keep member stats up to date
    const g = await fetchGuild(save.guildId);
    if (!g || !g.members || !g.members[save.id]) {
      save.guildId = null;
      save.guildName = '';
      save.guildLevel = 0;
      uiState.currentGuild = null;
      if (ctx) { ctx.persistSave(); ctx.syncPlayerMaxHp(); ctx.updateHud(); }
      return null;
    }
    const lvInfo = getGuildLevelInfo(g.exp || 0);
    save.guildName = g.name;
    save.guildLevel = lvInfo.level;

    const m = g.members[save.id];
    const newCp = save.lastCp || 100;
    const newLv = save.level || 1;
    if (m.level !== newLv || m.cp !== newCp || m.name !== save.name || m.jobId !== save.jobId) {
      const updatedM = { ...m, name: save.name, jobId: save.jobId, level: newLv, cp: newCp };
      g.members[save.id] = updatedM;
      await updateGuildDoc(g.id, { [`members.${save.id}`]: updatedM });
    }
    uiState.currentGuild = g;
    return g;
  } catch (err) {
    console.warn('Guild sync failed:', err);
    return null;
  }
}

export async function openGuildModal(initialTab = null) {
  if (!ctx) return;
  const save = ctx.getSave();
  ensureGuildSave(save);
  if (initialTab) uiState.tab = initialTab;
  uiState.editingNotice = false;
  uiState.loading = true;
  document.getElementById('modal-guild').classList.remove('hidden');
  renderGuild();

  const cs = getCloudStatus();
  if (cs.status === 'online') {
    // First check membership or newly approved join requests
    await syncMyGuildSnapshot(save);
    if (save.guildId) {
      ctx.syncPlayerMaxHp();
      ctx.updateHud();
    } else {
      try {
        uiState.guildList = await listGuilds(30);
        // Fallback check: even if pendingGuildIds was lost, detect approval directly from guildList
        const approvedGuild = uiState.guildList.find((g) => g.members && g.members[save.id]);
        if (approvedGuild) {
          const lvInfo = getGuildLevelInfo(approvedGuild.exp || 0);
          save.guildId = approvedGuild.id;
          save.guildName = approvedGuild.name;
          save.guildLevel = lvInfo.level;
          uiState.currentGuild = approvedGuild;
          await clearOtherPendingRequests(save, approvedGuild.id);
          ctx.persistSave(); ctx.syncPlayerMaxHp(); ctx.updateHud();
          ctx.showToast(`🎉 [${approvedGuild.name}] 길드 가입이 승인되었습니다!`);
        }
      } catch (err) {
        console.warn('List guilds failed:', err);
        uiState.guildList = [];
      }
    }
  }
  uiState.loading = false;
  renderGuild();
}

// ==========================================
// RENDER GUILD MODAL
// ==========================================
function renderGuild() {
  const root = document.getElementById('guild-root');
  if (!root || !ctx) return;
  const save = ctx.getSave();
  ensureGuildSave(save);
  const cs = getCloudStatus();
  const isOnline = cs.status === 'online';

  if (!save.guildId) {
    renderNoGuildView(root, save, isOnline);
  } else {
    renderInGuildView(root, save, isOnline);
  }
}

function renderNoGuildView(root, save, isOnline) {
  const bodyHtml = !isOnline
    ? `<div class="gd-card" style="text-align:center;padding:24px 12px">
         <h5>☁️ 서버 연결 필요</h5>
         <p>길드 찾기 및 창설은 온라인 서버(Firebase) 연결 상태에서 이용할 수 있습니다.<br/>잠시 후 다시 열어주세요.</p>
       </div>`
    : uiState.loading
      ? `<div class="gd-card" style="text-align:center;padding:28px 12px"><p>🏰 길드 목록 불러오는 중...</p></div>`
      : uiState.noGuildTab === 'find'
        ? buildFindGuildTab(save)
        : buildCreateGuildTab(save);

  root.innerHTML = `
    <div class="gd-head">
      <div class="gd-title">🏰 아인크라드 길드</div>
      <div class="gd-curr-group">
        <span class="gd-curr-pill">COL <strong>${save.col.toLocaleString()}</strong></span>
        <span class="gd-curr-pill">🪙 <strong>${(save.guildCoins || 0).toLocaleString()}</strong></span>
        <button class="inv-close-red" id="gd-close-btn">✕</button>
      </div>
    </div>

    <div class="gd-tabs two-col">
      <button class="gd-tab-btn ${uiState.noGuildTab === 'find' ? 'active' : ''}" data-ngtab="find">
        <span>🔍</span><span>길드 찾기</span>
      </button>
      <button class="gd-tab-btn ${uiState.noGuildTab === 'create' ? 'active' : ''}" data-ngtab="create">
        <span>🏰</span><span>길드 만들기</span>
      </button>
    </div>

    <div class="gd-body">${bodyHtml}</div>
  `;

  bindNoGuildEvents(save);
}

function buildFindGuildTab(save) {
  const q = (uiState.searchQuery || '').trim().toLowerCase();
  const filtered = (uiState.guildList || []).filter((g) => !q || (g.name || '').toLowerCase().includes(q));

  const listHtml = filtered.length === 0
    ? `<div class="gd-card" style="text-align:center;padding:22px 10px">
         <p>조건에 맞는 길드가 없습니다.<br/>[🏰 길드 만들기] 탭에서 첫 길드를 창설해 보세요!</p>
       </div>`
    : filtered.map((g) => {
        const lvInfo = getGuildLevelInfo(g.exp || 0);
        const membersArr = Object.values(g.members || {});
        const totalCp = membersArr.reduce((s, m) => s + (m.cp || 0), 0);
        const isFull = membersArr.length >= lvInfo.maxMembers;
        const masterObj = membersArr.find((m) => m.rank === 'master');
        const joinMode = getGuildJoinMode(g);
        const isPending = Boolean(g.joinRequests && g.joinRequests[save.id]);

        let actionBtnHtml = '';
        if (isFull) {
          actionBtnHtml = `<button class="gd-btn-sm" disabled>정원 마감</button>`;
        } else if (joinMode === 'approval') {
          if (isPending) {
            actionBtnHtml = `<button class="gd-btn-sm pending" data-cancelreq="${g.id}">⏳ 신청 취소</button>`;
          } else {
            actionBtnHtml = `<button class="gd-btn-sm" data-applyguild="${g.id}">📩 가입신청</button>`;
          }
        } else {
          actionBtnHtml = `<button class="gd-btn-sm gold" data-joinguild="${g.id}">⚡ 즉시가입</button>`;
        }

        return `
          <div class="gd-card">
            <div class="gd-card-row">
              <div style="display:flex;align-items:center;gap:9px;min-width:0;flex:1">
                <div class="gd-emblem-lg" style="width:42px;height:42px;font-size:22px">${g.emblem || '⚔️'}</div>
                <div style="min-width:0;flex:1">
                  <h5 style="display:flex;align-items:center;gap:5px;flex-wrap:wrap">
                    <span>${g.name}</span>
                    <span class="gd-lv-badge">Lv.${lvInfo.level}</span>
                    ${renderJoinModeBadge(joinMode)}
                  </h5>
                  <p>길드장: ${masterObj ? masterObj.name : '-'} · 인원 ${membersArr.length}/${lvInfo.maxMembers} · 총 전투력 ${totalCp.toLocaleString()}</p>
                  <p style="color:#c7d2fe;margin-top:2px">${g.notice || '함께 아인크라드를 공략할 길드원을 모집합니다!'}</p>
                </div>
              </div>
              ${actionBtnHtml}
            </div>
          </div>`;
      }).join('');

  return `
    <div class="gd-search-row">
      <input class="gd-input" id="gd-search-input" type="text" placeholder="길드 이름 검색..." value="${uiState.searchQuery.replace(/"/g, '&quot;')}" />
      <button class="gd-btn-sm" id="gd-refresh-list">🔄 새로고침</button>
    </div>
    ${listHtml}`;
}

function buildCreateGuildTab(save) {
  const lackCol = save.col < GUILD_CREATE_COST;
  const emblemsHtml = GUILD_EMBLEMS.map((em) =>
    `<button type="button" class="gd-emblem-opt ${uiState.selectedEmblem === em ? 'active' : ''}" data-emblem="${em}">${em}</button>`
  ).join('');

  return `
    <div class="gd-card">
      <h5>1. 길드 문양 선택</h5>
      <div class="gd-emblem-grid">${emblemsHtml}</div>
    </div>

    <div class="gd-card">
      <h5>2. 가입 방식 설정</h5>
      <div class="gd-mode-toggle">
        <button type="button" class="gd-mode-btn auto ${uiState.selectedJoinMode === 'auto' ? 'active' : ''}" data-create-mode="auto">
          <strong>⚡ 자동가입</strong>
          <small>누구나 즉시 길드 가입</small>
        </button>
        <button type="button" class="gd-mode-btn approval ${uiState.selectedJoinMode === 'approval' ? 'active' : ''}" data-create-mode="approval">
          <strong>✋ 승인가입</strong>
          <small>길드장·부길드장 승인 필요</small>
        </button>
      </div>
    </div>

    <div class="gd-card">
      <h5>3. 길드 이름 &amp; 소개글</h5>
      <input class="gd-input" id="gd-create-name" type="text" maxlength="12" placeholder="길드 이름 (2~12자)" value="${uiState.createName.replace(/"/g, '&quot;')}" />
      <input class="gd-input" id="gd-create-notice" type="text" maxlength="40" placeholder="길드 소개 / 공지 (선택, 최대 40자)" value="${uiState.createNotice.replace(/"/g, '&quot;')}" />
      <div style="font-size:11px;color:${lackCol ? '#f87171' : '#fde68a'};font-weight:800">
        창설 비용: 💰 ${GUILD_CREATE_COST.toLocaleString()} Col (보유: ${save.col.toLocaleString()} Col)
      </div>
      <button class="sao-btn orange full" id="gd-btn-create" ${lackCol ? 'disabled' : ''}>
        🏰 길드 창설하기 (길드장 취임)
      </button>
    </div>`;
}

function renderInGuildView(root, save, isOnline) {
  const g = uiState.currentGuild;
  const checkinAlert = !save.guildDaily.checkedIn;
  const missionAlert = GUILD_DAILY_MISSIONS.some(
    (m) => !save.guildDaily.claimedMissions.includes(m.id) && (save.guildDaily.progress[m.type] || 0) >= m.target
  );
  const myRank = g?.members?.[save.id]?.rank;
  const pendingReqCount = Object.keys(g?.joinRequests || {}).length;
  const memberReqAlert = (myRank === 'master' || myRank === 'vice') && pendingReqCount > 0;

  let bodyHtml = '';
  if (!isOnline && !g) {
    bodyHtml = `<div class="gd-card" style="text-align:center;padding:24px 12px"><p>☁️ 서버 연결을 확인 중입니다...</p></div>`;
  } else if (uiState.loading || !g) {
    bodyHtml = `<div class="gd-card" style="text-align:center;padding:28px 12px"><p>🏰 길드 정보 불러오는 중...</p></div>`;
  } else if (uiState.tab === 'home') {
    bodyHtml = buildGuildHomeTab(save, g);
  } else if (uiState.tab === 'members') {
    bodyHtml = buildGuildMembersTab(save, g);
  } else if (uiState.tab === 'missions') {
    bodyHtml = buildGuildMissionsTab(save, g);
  } else if (uiState.tab === 'shop') {
    bodyHtml = buildGuildShopTab(save, g);
  } else {
    bodyHtml = buildGuildRaidTab(save, g);
  }

  root.innerHTML = `
    <div class="gd-head">
      <div class="gd-title">${g ? `${g.emblem || '🏰'} ${g.name}` : `🏰 ${save.guildName || '길드'}`}</div>
      <div class="gd-curr-group">
        <span class="gd-curr-pill">🪙 <strong>${(save.guildCoins || 0).toLocaleString()}</strong></span>
        <span class="gd-curr-pill">COL <strong>${save.col.toLocaleString()}</strong></span>
        <button class="inv-close-red" id="gd-close-btn">✕</button>
      </div>
    </div>

    <div class="gd-tabs">
      <button class="gd-tab-btn ${uiState.tab === 'home' ? 'active' : ''}" data-gdtab="home">
        <span>🏰</span><span>홈·출석</span>${checkinAlert ? '<span class="gd-tab-dot"></span>' : ''}
      </button>
      <button class="gd-tab-btn ${uiState.tab === 'members' ? 'active' : ''}" data-gdtab="members">
        <span>👥</span><span>길드원${memberReqAlert ? `(${pendingReqCount})` : ''}</span>${memberReqAlert ? '<span class="gd-tab-dot"></span>' : ''}
      </button>
      <button class="gd-tab-btn ${uiState.tab === 'missions' ? 'active' : ''}" data-gdtab="missions">
        <span>📋</span><span>미션</span>${missionAlert ? '<span class="gd-tab-dot"></span>' : ''}
      </button>
      <button class="gd-tab-btn ${uiState.tab === 'shop' ? 'active' : ''}" data-gdtab="shop">
        <span>🏪</span><span>길드상점</span>
      </button>
      <button class="gd-tab-btn ${uiState.tab === 'raid' ? 'active' : ''}" data-gdtab="raid">
        <span>🐉</span><span>레이드</span>
      </button>
    </div>

    <div class="gd-body">${bodyHtml}</div>
  `;

  bindInGuildEvents(save, g);
}

function buildGuildHomeTab(save, g) {
  const today = getGuildDateKey();
  const lvInfo = getGuildLevelInfo(g.exp || 0);
  const expPct = Math.min(100, (lvInfo.curExp / Math.max(1, lvInfo.reqExp)) * 100);
  const membersArr = Object.values(g.members || {});
  const totalCp = membersArr.reduce((s, m) => s + (m.cp || 0), 0);
  const myMember = g.members?.[save.id];
  const myRank = GUILD_RANKS[myMember?.rank] || GUILD_RANKS.member;
  const canManage = myRank.id === 'master' || myRank.id === 'vice';
  const joinMode = getGuildJoinMode(g);

  const attCountToday = g.attendanceDate === today ? (g.attendanceCharIds?.length || 0) : 0;
  const checkedIn = Boolean(save.guildDaily.checkedIn);
  const honorBonus = myRank.id === 'honor' ? 3 : 0;

  const buff = getGuildPassiveBonuses(save);

  const noticeInner = uiState.editingNotice
    ? `<div style="display:flex;gap:5px;width:100%">
         <input class="gd-input" id="gd-notice-input" type="text" maxlength="40" value="${(g.notice || '').replace(/"/g, '&quot;')}" />
         <button class="gd-btn-sm gold" id="gd-notice-save">저장</button>
         <button class="gd-btn-sm" id="gd-notice-cancel">취소</button>
       </div>`
    : `<span style="flex:1;min-width:0">📢 ${g.notice || '길드 공지가 없습니다.'}</span>
       ${canManage ? '<button class="mini-pill-btn" id="gd-notice-edit">✏️ 수정</button>' : ''}`;

  const joinSettingHtml = canManage
    ? `<div class="gd-setting-row">
         <span style="font-size:11px;font-weight:800;color:#e2e8f0">⚙️ 가입 설정</span>
         <div class="gd-setting-pills">
           <button class="gd-pill-opt auto ${joinMode === 'auto' ? 'active' : ''}" data-set-joinmode="auto">⚡ 자동가입</button>
           <button class="gd-pill-opt approval ${joinMode === 'approval' ? 'active' : ''}" data-set-joinmode="approval">✋ 승인가입</button>
         </div>
       </div>`
    : '';

  const tiersHtml = GUILD_ATTENDANCE_TIERS.map((t) => {
    const claimed = save.guildDaily.attTierClaimed.includes(t.id);
    const ready = !claimed && attCountToday >= t.req;
    return `
      <div class="gd-att-tier ${claimed ? 'claimed' : ready ? 'ready' : ''}" data-atttier="${t.id}">
        <span>${t.label}</span>
        <strong>${t.rewardText}</strong>
        <span style="font-size:9px;color:${claimed ? '#4ade80' : ready ? '#fde047' : '#64748b'}">
          ${claimed ? '✔ 수령완료' : ready ? '터치해 수령!' : `${attCountToday}/${t.req}명`}
        </span>
      </div>`;
  }).join('');

  return `
    <div class="gd-banner">
      <div class="gd-banner-top">
        <div class="gd-emblem-lg">${g.emblem || '⚔️'}</div>
        <div class="gd-banner-meta">
          <h4>
            <span>${g.name}</span>
            <span class="gd-lv-badge">Lv.${lvInfo.level}</span>
            ${renderJoinModeBadge(joinMode)}
            <span class="gd-rank-badge gd-rank-${myRank.id}">${myRank.icon} ${myRank.name}</span>
          </h4>
          <div class="gd-banner-sub">
            인원 ${membersArr.length}/${lvInfo.maxMembers}명 · 총 전투력 ⚔️ ${totalCp.toLocaleString()} · 내 기여도 ${(myMember?.contribution || 0).toLocaleString()}
          </div>
        </div>
      </div>

      <div class="gd-exp-wrap">
        <div class="gd-exp-row">
          <span>길드 경험치 (Lv.${lvInfo.level})</span>
          <span>${lvInfo.curExp} / ${lvInfo.reqExp} EXP</span>
        </div>
        <div class="gd-exp-track"><div class="gd-exp-fill" style="width:${expPct}%"></div></div>
      </div>

      <div class="gd-notice-box">${noticeInner}</div>
      ${joinSettingHtml}
    </div>

    <div class="gd-buff-strip">
      <span>✨ 길드 패시브 버프 (Lv.${buff.level} 상시 적용)</span>
      <span>물공/마공 +${Math.round(buff.patkPct * 100)}% · HP +${buff.hpFlat} · 방어 +${buff.defFlat}</span>
    </div>

    <div class="gd-card">
      <div class="gd-card-row">
        <div>
          <h5>📅 오늘의 길드 출석체크 (오늘 출석 ${attCountToday}명)</h5>
          <p>보상: 🪙 길드 코인 +${30 + honorBonus}${honorBonus > 0 ? '(명예+10%)' : ''} · 💰 150 Col · ♦️ 5 루비 · 길드 EXP +40</p>
        </div>
        <button class="gd-btn-sm gold" id="gd-btn-checkin" ${checkedIn ? 'disabled' : ''}>
          ${checkedIn ? '✔ 출석 완료' : '📅 출석체크'}
        </button>
      </div>
      <div class="gd-att-tiers">${tiersHtml}</div>
    </div>`;
}

function buildGuildMembersTab(save, g) {
  const today = getGuildDateKey();
  const membersArr = Object.values(g.members || {});
  membersArr.sort((a, b) => {
    const oa = (GUILD_RANKS[a.rank] || GUILD_RANKS.member).order;
    const ob = (GUILD_RANKS[b.rank] || GUILD_RANKS.member).order;
    if (ob !== oa) return ob - oa;
    return (b.cp || 0) - (a.cp || 0);
  });

  const myMember = g.members?.[save.id];
  const myRankId = myMember?.rank || 'member';
  const canManage = myRankId === 'master' || myRankId === 'vice';
  const attIds = g.attendanceDate === today ? (g.attendanceCharIds || []) : [];

  // Pending Join Requests Panel (Visible to Master & Vice Master)
  const reqList = Object.values(g.joinRequests || {}).sort((a, b) => (a.requestedAt || 0) - (b.requestedAt || 0));
  let reqPanelHtml = '';
  if (canManage && (reqList.length > 0 || getGuildJoinMode(g) === 'approval')) {
    const reqCards = reqList.length === 0
      ? `<div style="font-size:10.5px;color:#cbd5e1;text-align:center;padding:5px">현재 대기 중인 가입 신청이 없습니다.</div>`
      : reqList.map((r) => {
          const jb = JOB_CLASSES[r.jobId] || JOB_CLASSES.warrior;
          return `
            <div class="gd-req-card">
              <div class="gd-req-info">
                <strong>${jb.icon} ${r.name}</strong> <span style="color:#94a3b8">Lv.${r.level || 1}</span>
                <small>⚔️ 전투력 ${(r.cp || 0).toLocaleString()}</small>
              </div>
              <div class="gd-req-actions">
                <button class="gd-btn-sm ok" data-approve-req="${r.charId}">✅ 승인</button>
                <button class="gd-btn-sm danger" data-reject-req="${r.charId}">거절</button>
              </div>
            </div>`;
        }).join('');

    reqPanelHtml = `
      <div class="gd-req-panel">
        <div class="gd-req-head">
          <span>📩 가입 신청 대기 (${reqList.length}명)</span>
          ${renderJoinModeBadge(getGuildJoinMode(g))}
        </div>
        ${reqCards}
      </div>`;
  }

  const cardsHtml = membersArr.map((m) => {
    const r = GUILD_RANKS[m.rank] || GUILD_RANKS.member;
    const jb = JOB_CLASSES[m.jobId] || JOB_CLASSES.warrior;
    const isMe = m.charId === save.id;
    const didCheckin = attIds.includes(m.charId);

    let ctrlHtml = '';
    if (!isMe && myRankId === 'master') {
      ctrlHtml = `
        <div class="gd-member-ctrl">
          <select class="gd-rank-select" data-rank-target="${m.charId}">
            <option value="vice" ${m.rank === 'vice' ? 'selected' : ''}>⭐ 부길드장</option>
            <option value="honor" ${m.rank === 'honor' ? 'selected' : ''}>🎖️ 명예길드원</option>
            <option value="member" ${m.rank === 'member' ? 'selected' : ''}>🛡️ 길드원</option>
          </select>
          <button class="gd-btn-sm gold" data-transfer-master="${m.charId}">👑 위임</button>
          <button class="gd-btn-sm danger" data-kick-member="${m.charId}">추방</button>
        </div>`;
    } else if (!isMe && myRankId === 'vice' && (m.rank === 'honor' || m.rank === 'member')) {
      ctrlHtml = `
        <div class="gd-member-ctrl">
          <select class="gd-rank-select" data-rank-target="${m.charId}">
            <option value="honor" ${m.rank === 'honor' ? 'selected' : ''}>🎖️ 명예길드원</option>
            <option value="member" ${m.rank === 'member' ? 'selected' : ''}>🛡️ 길드원</option>
          </select>
          ${m.rank === 'member' ? `<button class="gd-btn-sm danger" data-kick-member="${m.charId}">추방</button>` : ''}
        </div>`;
    }

    return `
      <div class="gd-member-card ${isMe ? 'me' : ''}">
        <div class="gd-member-top">
          <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;min-width:0">
            <span class="gd-rank-badge gd-rank-${r.id}">${r.icon} ${r.name}</span>
            <strong style="font-size:12.5px;color:#f8fafc">${jb.icon} ${m.name}</strong>
            <span style="font-size:10.5px;color:#94a3b8">Lv.${m.level || 1}</span>
          </div>
          <span style="font-size:10.5px;font-weight:900;color:${didCheckin ? '#4ade80' : '#64748b'};white-space:nowrap">
            ${didCheckin ? '✔ 출석' : '미출석'}
          </span>
        </div>
        <div style="display:flex;justify-content:space-between;font-size:10.8px;color:#cbd5e1">
          <span>⚔️ 전투력 <strong>${(m.cp || 0).toLocaleString()}</strong></span>
          <span>기여도 <strong style="color:#fde68a">${(m.contribution || 0).toLocaleString()}</strong></span>
        </div>
        ${ctrlHtml}
      </div>`;
  }).join('');

  const canDisband = myRankId === 'master' && membersArr.length <= 1;
  const leaveLabel = canDisband ? '🗑️ 길드 해산하기' : '🚪 길드 탈퇴하기';

  return `
    <div class="sh-sub-bar">
      <span>등급: 👑 길드장 · ⭐ 부길드장 · 🎖️ 명예 · 🛡️ 길드원</span>
      <button class="mini-pill-btn" id="gd-refresh-cur">🔄</button>
    </div>
    ${reqPanelHtml}
    ${cardsHtml}
    <button class="gd-btn-sm danger" id="gd-btn-leave" style="margin-top:4px;padding:8px">
      ${leaveLabel}
    </button>`;
}

function buildGuildMissionsTab(save, g) {
  const prog = save.guildDaily.progress || {};
  const claimedArr = save.guildDaily.claimedMissions || [];

  const cardsHtml = GUILD_DAILY_MISSIONS.map((m) => {
    const cur = Math.min(m.target, prog[m.type] || 0);
    const isClaimed = claimedArr.includes(m.id);
    const isDone = !isClaimed && cur >= m.target;
    const pct = Math.min(100, (cur / m.target) * 100);

    return `
      <div class="gd-mission-card ${isClaimed ? 'claimed' : isDone ? 'done' : ''}">
        <div class="gd-mission-left">
          <h5>${m.title} <span style="font-size:10.5px;color:#7dd3fc">(${cur}/${m.target})</span></h5>
          <div class="gd-exp-track" style="height:6px"><div class="gd-exp-fill" style="width:${pct}%"></div></div>
          <div class="gd-mission-reward">🪙 길드 코인 +${m.guildCoins} · 길드 EXP +${m.guildExp}${m.extraText}</div>
        </div>
        <button class="gd-btn-sm ${isDone ? 'gold' : ''}" data-claim-gm="${m.id}" ${isDone ? '' : 'disabled'}>
          ${isClaimed ? '완료 ✔' : isDone ? '보상 수령' : '진행중'}
        </button>
      </div>`;
  }).join('');

  return `
    <div class="sh-sub-bar">
      <span>📋 <strong>일일 길드 미션</strong> (매일 00시 초기화)</span>
      <span>완료 시 길드 EXP &amp; 코인 획득</span>
    </div>
    ${cardsHtml}`;
}

function buildGuildShopTab(save, g) {
  const lvInfo = getGuildLevelInfo(g.exp || 0);
  const coins = save.guildCoins || 0;
  const boughtMap = save.guildDaily.shopBought || {};

  const cardsHtml = GUILD_SHOP_CATALOG.map((item) => {
    const locked = lvInfo.level < item.minLv;
    const bought = boughtMap[item.id] || 0;
    const soldOut = bought >= item.dailyLimit;
    const lack = coins < item.cost;

    return `
      <div class="sh-card ${locked ? 'locked' : soldOut ? 'sold-out' : ''}">
        <div class="sh-card-left">
          <div class="sh-icon-box rarity-${item.rarityId}">${item.icon}</div>
          <div class="sh-info">
            <h4>
              <span class="text-${item.rarityId}">${item.name}</span>
              <span class="sh-owned-tag">오늘 ${bought}/${item.dailyLimit}</span>
            </h4>
            <p>${item.desc}</p>
            <div class="sh-price-line ${!locked && !soldOut && lack ? 'lack' : ''}">
              ${locked ? `🔒 길드 Lv.${item.minLv} 달성 시 해금` : soldOut ? '✔ 오늘 구매 완료 (00시 초기화)' : `🪙 ${item.cost} 길드 코인`}
            </div>
          </div>
        </div>
        <div class="sh-actions">
          <button class="sh-buy-btn" data-buy-gshop="${item.id}" ${locked || soldOut || lack ? 'disabled' : ''}>
            ${soldOut ? '품절' : '교환'}
          </button>
        </div>
      </div>`;
  }).join('');

  return `
    <div class="sh-sub-bar">
      <span>보유 길드 코인: <strong>🪙 ${coins.toLocaleString()}</strong></span>
      <span>현재 길드 Lv.${lvInfo.level} (매일 00시 초기화)</span>
    </div>
    <div class="sh-list">${cardsHtml}</div>`;
}

function buildGuildRaidTab(save, g) {
  return `
    <div class="gd-raid-hero" id="gd-raid-coming-card">
      <span class="gd-raid-badge">COMING SOON · 준비중</span>
      <div class="gd-raid-emoji">🐉</div>
      <h4>아인크라드 길드 전용 레이드</h4>
      <p>
        길드원 전체가 힘을 합쳐 거대 레이드 보스의 체력을 함께 깎고,<br/>
        주간 누적 피해량에 따라 <strong>대량 길드 코인 · 루비 · 전용 장비</strong>를 받는 협동 콘텐츠가 준비되고 있습니다.
      </p>
      <button class="sao-btn orange" id="gd-raid-enter-btn" style="margin-top:4px;padding:9px 20px">
        ⚔️ 길드 레이드 입장
      </button>
    </div>

    <div class="gd-card">
      <h5>📌 예정된 길드 레이드 특징</h5>
      <p>
        • 길드원 전원이 공유하는 보스 체력 &amp; 실시간 누적 딜 미터기<br/>
        • 속성별 주간 로테이션 보스 (무기·펫 속성 프리셋 활용)<br/>
        • 참여만 해도 지급되는 일일 참여 보상 &amp; 길드 랭킹 보상
      </p>
    </div>`;
}

// ==========================================
// EVENT BINDINGS
// ==========================================
function bindNoGuildEvents(save) {
  const root = document.getElementById('guild-root');
  const closeBtn = document.getElementById('gd-close-btn');
  if (closeBtn) closeBtn.addEventListener('click', () => ctx.closeAllModals());

  root.querySelectorAll('[data-ngtab]').forEach((btn) => {
    btn.addEventListener('click', () => {
      uiState.noGuildTab = btn.dataset.ngtab;
      renderGuild();
    });
  });

  const searchIn = document.getElementById('gd-search-input');
  if (searchIn) {
    searchIn.addEventListener('input', (e) => {
      uiState.searchQuery = e.target.value;
      renderGuild();
      const restored = document.getElementById('gd-search-input');
      if (restored) { restored.focus(); restored.setSelectionRange(restored.value.length, restored.value.length); }
    });
  }

  const refBtn = document.getElementById('gd-refresh-list');
  if (refBtn) {
    refBtn.addEventListener('click', async () => {
      uiState.loading = true; renderGuild();
      await syncMyGuildSnapshot(save);
      if (!save.guildId) {
        try { uiState.guildList = await listGuilds(30); } catch { uiState.guildList = []; }
      }
      uiState.loading = false; renderGuild();
    });
  }

  // Instant Join (Auto-Join Guild)
  root.querySelectorAll('[data-joinguild]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const gid = btn.dataset.joinguild;
      const cs = getCloudStatus();
      if (cs.status !== 'online') return ctx.showToast('☁️ 서버 연결 후 이용해 주세요.');
      try {
        const g = await fetchGuild(gid);
        if (!g) return ctx.showToast('❌ 이미 해산된 길드입니다.');
        if (getGuildJoinMode(g) === 'approval') {
          uiState.guildList = await listGuilds(30);
          renderGuild();
          return ctx.showToast('✋ 해당 길드가 [승인가입]으로 변경되었습니다. 가입신청을 눌러주세요.');
        }
        const lvInfo = getGuildLevelInfo(g.exp || 0);
        const count = Object.keys(g.members || {}).length;
        if (count >= lvInfo.maxMembers) return ctx.showToast('❌ 길드 정원이 가득 찼습니다.');

        const newMember = {
          charId: save.id,
          ownerUid: cs.uid,
          name: save.name,
          jobId: save.jobId,
          level: save.level || 1,
          cp: save.lastCp || 100,
          rank: 'member',
          contribution: 0,
          joinedAt: Date.now()
        };
        await updateGuildDoc(gid, {
          [`members.${save.id}`]: newMember,
          [`joinRequests.${save.id}`]: guildDeleteField()
        });

        g.members = { ...(g.members || {}), [save.id]: newMember };
        if (g.joinRequests) delete g.joinRequests[save.id];

        save.guildId = gid;
        save.guildName = g.name;
        save.guildLevel = lvInfo.level;
        await clearOtherPendingRequests(save, gid);
        uiState.currentGuild = g;
        uiState.tab = 'home';
        ctx.persistSave(); ctx.syncPlayerMaxHp(); ctx.updateHud(); renderGuild();
        ctx.showToast(`🎉 [${g.name}] 길드에 즉시 가입했습니다!`);
      } catch (err) {
        console.warn('Join guild error:', err);
        ctx.showToast('⚠️ 길드 가입 실패 (네트워크 확인)');
      }
    });
  });

  // Apply to Approval-Join Guild
  root.querySelectorAll('[data-applyguild]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const gid = btn.dataset.applyguild;
      const cs = getCloudStatus();
      if (cs.status !== 'online') return ctx.showToast('☁️ 서버 연결 후 이용해 주세요.');
      try {
        const g = await fetchGuild(gid);
        if (!g) return ctx.showToast('❌ 이미 해산된 길드입니다.');
        const lvInfo = getGuildLevelInfo(g.exp || 0);
        if (Object.keys(g.members || {}).length >= lvInfo.maxMembers) {
          return ctx.showToast('❌ 길드 정원이 가득 찼습니다.');
        }

        const reqObj = {
          charId: save.id,
          ownerUid: cs.uid,
          name: save.name,
          jobId: save.jobId,
          level: save.level || 1,
          cp: save.lastCp || 100,
          requestedAt: Date.now()
        };
        await updateGuildDoc(gid, { [`joinRequests.${save.id}`]: reqObj });

        if (!save.pendingGuildIds.includes(gid)) save.pendingGuildIds.push(gid);
        uiState.guildList = (uiState.guildList || []).map((item) =>
          item.id === gid
            ? { ...item, joinRequests: { ...(item.joinRequests || {}), [save.id]: reqObj } }
            : item
        );
        ctx.persistSave();
        renderGuild();
        ctx.showToast(`📩 [${g.name}] 길드에 가입 신청을 보냈습니다! (승인 대기중)`);
      } catch (err) {
        console.warn('Apply guild error:', err);
        ctx.showToast('⚠️ 가입 신청 실패 (네트워크 확인)');
      }
    });
  });

  // Cancel Pending Join Request
  root.querySelectorAll('[data-cancelreq]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const gid = btn.dataset.cancelreq;
      try {
        await updateGuildDoc(gid, { [`joinRequests.${save.id}`]: guildDeleteField() });
        save.pendingGuildIds = (save.pendingGuildIds || []).filter((x) => x !== gid);
        uiState.guildList = (uiState.guildList || []).map((item) => {
          if (item.id !== gid) return item;
          const nextReq = { ...(item.joinRequests || {}) };
          delete nextReq[save.id];
          return { ...item, joinRequests: nextReq };
        });
        ctx.persistSave();
        renderGuild();
        ctx.showToast('↩️ 길드 가입 신청을 취소했습니다.');
      } catch (err) {
        console.warn('Cancel request error:', err);
        ctx.showToast('⚠️ 신청 취소 실패');
      }
    });
  });

  // Emblem & Create Join Mode selection
  root.querySelectorAll('[data-emblem]').forEach((btn) => {
    btn.addEventListener('click', () => {
      uiState.selectedEmblem = btn.dataset.emblem;
      renderGuild();
    });
  });

  root.querySelectorAll('[data-create-mode]').forEach((btn) => {
    btn.addEventListener('click', () => {
      uiState.selectedJoinMode = btn.dataset.createMode === 'approval' ? 'approval' : 'auto';
      renderGuild();
    });
  });

  const nameIn = document.getElementById('gd-create-name');
  if (nameIn) nameIn.addEventListener('input', (e) => { uiState.createName = e.target.value; });
  const noticeIn = document.getElementById('gd-create-notice');
  if (noticeIn) noticeIn.addEventListener('input', (e) => { uiState.createNotice = e.target.value; });

  // Create new guild
  const createBtn = document.getElementById('gd-btn-create');
  if (createBtn) {
    createBtn.addEventListener('click', async () => {
      const cs = getCloudStatus();
      if (cs.status !== 'online') return ctx.showToast('☁️ 서버 연결 후 이용해 주세요.');
      const gName = (uiState.createName || '').trim();
      if (gName.length < 2 || gName.length > 12) {
        return ctx.showToast('❌ 길드 이름은 2~12자로 입력해 주세요.');
      }
      if (save.col < GUILD_CREATE_COST) {
        return ctx.showToast(`❌ 길드 창설 비용(${GUILD_CREATE_COST} Col)이 부족합니다.`);
      }

      try {
        const existing = await listGuilds(50);
        if (existing.some((x) => (x.name || '').toLowerCase() === gName.toLowerCase())) {
          return ctx.showToast('❌ 이미 사용 중인 길드 이름입니다.');
        }

        const gid = `gd_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
        const gNotice = (uiState.createNotice || '').trim() || '함께 성장하는 아인크라드 길드입니다!';
        const newGuild = {
          id: gid,
          name: gName,
          emblem: uiState.selectedEmblem || '⚔️',
          joinMode: uiState.selectedJoinMode || 'auto',
          notice: gNotice,
          exp: 0,
          createdAt: Date.now(),
          masterCharId: save.id,
          attendanceDate: '',
          attendanceCharIds: [],
          joinRequests: {},
          members: {
            [save.id]: {
              charId: save.id,
              ownerUid: cs.uid,
              name: save.name,
              jobId: save.jobId,
              level: save.level || 1,
              cp: save.lastCp || 100,
              rank: 'master',
              contribution: 0,
              joinedAt: Date.now()
            }
          }
        };

        await createGuildDoc(gid, newGuild);
        save.col -= GUILD_CREATE_COST;
        save.guildId = gid;
        save.guildName = gName;
        save.guildLevel = 1;
        await clearOtherPendingRequests(save, gid);
        uiState.currentGuild = newGuild;
        uiState.createName = '';
        uiState.createNotice = '';
        uiState.tab = 'home';

        ctx.persistSave(); ctx.syncPlayerMaxHp(); ctx.updateHud(); renderGuild();
        const modeInfo = GUILD_JOIN_MODES[newGuild.joinMode];
        ctx.showToast(`🏰 [${gName}] 창설 완료! (${modeInfo.icon} ${modeInfo.label})`);
      } catch (err) {
        console.warn('Create guild error:', err);
        ctx.showToast('⚠️ 길드 창설 중 오류가 발생했습니다.');
      }
    });
  }
}

function bindInGuildEvents(save, g) {
  const root = document.getElementById('guild-root');
  const closeBtn = document.getElementById('gd-close-btn');
  if (closeBtn) closeBtn.addEventListener('click', () => ctx.closeAllModals());

  root.querySelectorAll('[data-gdtab]').forEach((btn) => {
    btn.addEventListener('click', () => {
      uiState.tab = btn.dataset.gdtab;
      uiState.editingNotice = false;
      renderGuild();
    });
  });

  if (!g) return;

  // Notice edit / save
  const editNotice = document.getElementById('gd-notice-edit');
  if (editNotice) editNotice.addEventListener('click', () => { uiState.editingNotice = true; renderGuild(); });
  const cancelNotice = document.getElementById('gd-notice-cancel');
  if (cancelNotice) cancelNotice.addEventListener('click', () => { uiState.editingNotice = false; renderGuild(); });
  const saveNotice = document.getElementById('gd-notice-save');
  if (saveNotice) {
    saveNotice.addEventListener('click', async () => {
      const val = (document.getElementById('gd-notice-input')?.value || '').trim();
      g.notice = val || '길드 공지가 없습니다.';
      await updateGuildDoc(g.id, { notice: g.notice });
      uiState.editingNotice = false;
      renderGuild();
      ctx.showToast('📢 길드 공지가 수정되었습니다.');
    });
  }

  // Toggle Guild Join Mode (Auto <-> Approval)
  root.querySelectorAll('[data-set-joinmode]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const nextMode = btn.dataset.setJoinmode === 'approval' ? 'approval' : 'auto';
      if (getGuildJoinMode(g) === nextMode) return;
      try {
        g.joinMode = nextMode;
        await updateGuildDoc(g.id, { joinMode: nextMode });
        renderGuild();
        const mInfo = GUILD_JOIN_MODES[nextMode];
        ctx.showToast(`⚙️ 길드 가입 방식이 [${mInfo.icon} ${mInfo.label}](으)로 변경되었습니다.`);
      } catch (err) {
        console.warn('Join mode update error:', err);
        ctx.showToast('⚠️ 설정 변경 실패');
      }
    });
  });

  // Daily Check-in
  const checkinBtn = document.getElementById('gd-btn-checkin');
  if (checkinBtn) {
    checkinBtn.addEventListener('click', async () => {
      if (save.guildDaily.checkedIn) return;
      try {
        const fresh = (await fetchGuild(g.id)) || g;
        const today = getGuildDateKey();
        const attIds = fresh.attendanceDate === today ? [...(fresh.attendanceCharIds || [])] : [];
        if (!attIds.includes(save.id)) attIds.push(save.id);

        const myM = fresh.members?.[save.id];
        const isHonor = myM?.rank === 'honor';
        const coinGain = isHonor ? 33 : 30;
        const expGain = 40;

        fresh.exp = (fresh.exp || 0) + expGain;
        fresh.attendanceDate = today;
        fresh.attendanceCharIds = attIds;
        if (myM) myM.contribution = (myM.contribution || 0) + 30;

        const patch = {
          exp: fresh.exp,
          attendanceDate: fresh.attendanceDate,
          attendanceCharIds: fresh.attendanceCharIds
        };
        if (myM) patch[`members.${save.id}.contribution`] = myM.contribution;
        await updateGuildDoc(fresh.id, patch);

        const lvInfo = getGuildLevelInfo(fresh.exp);
        save.guildLevel = lvInfo.level;
        save.guildCoins = (save.guildCoins || 0) + coinGain;
        save.col += 150;
        save.ruby = (save.ruby || 0) + 5;
        save.guildDaily.checkedIn = true;
        recordGuildActivity(save, 'checkin', 1);

        uiState.currentGuild = fresh;
        ctx.persistSave(); ctx.syncPlayerMaxHp(); ctx.updateHud(); renderGuild();
        ctx.showToast(`📅 출석 완료! 🪙+${coinGain} · 💰+150 · ♦️+5 · 길드EXP+${expGain}`);
      } catch (err) {
        console.warn('Check-in error:', err);
        ctx.showToast('⚠️ 출석체크 저장 실패');
      }
    });
  }

  // Daily Attendance Tier Rewards
  root.querySelectorAll('[data-atttier]').forEach((el) => {
    el.addEventListener('click', () => {
      const tid = el.dataset.atttier;
      const tier = GUILD_ATTENDANCE_TIERS.find((x) => x.id === tid);
      if (!tier) return;
      const today = getGuildDateKey();
      const attCount = g.attendanceDate === today ? (g.attendanceCharIds?.length || 0) : 0;
      if (save.guildDaily.attTierClaimed.includes(tid)) return;
      if (attCount < tier.req) return ctx.showToast(`오늘 출석 인원이 ${tier.req}명 이상일 때 받을 수 있습니다.`);

      save.guildDaily.attTierClaimed.push(tid);
      if (tier.reward.stone) save.stone += tier.reward.stone;
      if (tier.reward.guildCoins) save.guildCoins = (save.guildCoins || 0) + tier.reward.guildCoins;
      if (tier.reward.boxId) addConsumable(save, tier.reward.boxId, 1);

      ctx.persistSave(); ctx.updateHud(); renderGuild();
      ctx.showToast(`🎁 누적 출석 보상 수령! (${tier.rewardText})`);
    });
  });

  // Members Refresh
  const refCur = document.getElementById('gd-refresh-cur');
  if (refCur) {
    refCur.addEventListener('click', async () => {
      uiState.loading = true; renderGuild();
      await syncMyGuildSnapshot(save);
      uiState.loading = false; renderGuild();
    });
  }

  // Approve Join Request
  root.querySelectorAll('[data-approve-req]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const targetId = btn.dataset.approveReq;
      try {
        const fresh = (await fetchGuild(g.id)) || g;
        const req = fresh.joinRequests?.[targetId];
        if (!req) {
          uiState.currentGuild = fresh;
          renderGuild();
          return ctx.showToast('이미 처리되었거나 취소된 신청입니다.');
        }
        const lvInfo = getGuildLevelInfo(fresh.exp || 0);
        if (Object.keys(fresh.members || {}).length >= lvInfo.maxMembers) {
          return ctx.showToast('❌ 길드 정원이 가득 차 승인할 수 없습니다.');
        }

        const newMember = {
          charId: req.charId,
          ownerUid: req.ownerUid || '',
          name: req.name,
          jobId: req.jobId,
          level: req.level || 1,
          cp: req.cp || 100,
          rank: 'member',
          contribution: 0,
          joinedAt: Date.now()
        };
        await updateGuildDoc(fresh.id, {
          [`members.${targetId}`]: newMember,
          [`joinRequests.${targetId}`]: guildDeleteField()
        });

        fresh.members = { ...(fresh.members || {}), [targetId]: newMember };
        delete fresh.joinRequests[targetId];
        uiState.currentGuild = fresh;
        ctx.updateHud();
        renderGuild();
        ctx.showToast(`✅ [${req.name}]님의 길드 가입을 승인했습니다!`);
      } catch (err) {
        console.warn('Approve request error:', err);
        ctx.showToast('⚠️ 승인 처리 실패');
      }
    });
  });

  // Reject Join Request
  root.querySelectorAll('[data-reject-req]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const targetId = btn.dataset.rejectReq;
      const reqName = g.joinRequests?.[targetId]?.name || '신청자';
      try {
        await updateGuildDoc(g.id, { [`joinRequests.${targetId}`]: guildDeleteField() });
        if (g.joinRequests) delete g.joinRequests[targetId];
        ctx.updateHud();
        renderGuild();
        ctx.showToast(`❌ [${reqName}]님의 가입 신청을 거절했습니다.`);
      } catch (err) {
        console.warn('Reject request error:', err);
        ctx.showToast('⚠️ 거절 처리 실패');
      }
    });
  });

  // Member Rank Change Dropdown
  root.querySelectorAll('[data-rank-target]').forEach((sel) => {
    sel.addEventListener('change', async (e) => {
      const targetId = sel.dataset.rankTarget;
      const newRank = e.target.value;
      if (!g.members?.[targetId] || !GUILD_RANKS[newRank]) return;
      g.members[targetId].rank = newRank;
      await updateGuildDoc(g.id, { [`members.${targetId}.rank`]: newRank });
      renderGuild();
      ctx.showToast(`🎖️ [${g.members[targetId].name}] 등급을 [${GUILD_RANKS[newRank].name}](으)로 변경했습니다.`);
    });
  });

  // Master Transfer
  root.querySelectorAll('[data-transfer-master]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const targetId = btn.dataset.transferMaster;
      const targetM = g.members?.[targetId];
      if (!targetM) return;
      if (!confirm(`[${targetM.name}]님에게 👑 길드장 권한을 위임할까요? (본인은 부길드장으로 변경됩니다)`)) return;
      g.members[targetId].rank = 'master';
      if (g.members[save.id]) g.members[save.id].rank = 'vice';
      g.masterCharId = targetId;
      await updateGuildDoc(g.id, {
        [`members.${targetId}.rank`]: 'master',
        [`members.${save.id}.rank`]: 'vice',
        masterCharId: targetId
      });
      renderGuild();
      ctx.showToast(`👑 [${targetM.name}]님에게 길드장을 위임했습니다.`);
    });
  });

  // Kick Member (Atomic Field Delete)
  root.querySelectorAll('[data-kick-member]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const targetId = btn.dataset.kickMember;
      const targetM = g.members?.[targetId];
      if (!targetM) return;
      if (!confirm(`[${targetM.name}]님을 길드에서 추방할까요?`)) return;
      delete g.members[targetId];
      await updateGuildDoc(g.id, { [`members.${targetId}`]: guildDeleteField() });
      renderGuild();
      ctx.showToast(`🚪 [${targetM.name}]님을 길드에서 추방했습니다.`);
    });
  });

  // Leave or Disband Guild
  const leaveBtn = document.getElementById('gd-btn-leave');
  if (leaveBtn) {
    leaveBtn.addEventListener('click', async () => {
      const memIds = Object.keys(g.members || {});
      const myRank = g.members?.[save.id]?.rank;
      if (myRank === 'master' && memIds.length > 1) {
        return ctx.showToast('👑 길드장은 다른 길드원에게 길드장을 위임한 뒤 탈퇴할 수 있습니다.');
      }
      const msg = myRank === 'master'
        ? `[${g.name}] 길드를 완전히 해산할까요?`
        : `[${g.name}] 길드에서 탈퇴할까요?`;
      if (!confirm(msg)) return;

      try {
        if (myRank === 'master' && memIds.length <= 1) {
          await deleteGuildDoc(g.id);
        } else {
          delete g.members[save.id];
          await updateGuildDoc(g.id, { [`members.${save.id}`]: guildDeleteField() });
        }
        save.guildId = null;
        save.guildName = '';
        save.guildLevel = 0;
        uiState.currentGuild = null;
        uiState.guildList = await listGuilds(30);
        ctx.persistSave(); ctx.syncPlayerMaxHp(); ctx.updateHud(); renderGuild();
        ctx.showToast(myRank === 'master' ? '🗑️ 길드가 해산되었습니다.' : '🚪 길드에서 탈퇴했습니다.');
      } catch (err) {
        console.warn('Leave guild error:', err);
        ctx.showToast('⚠️ 처리 중 오류가 발생했습니다.');
      }
    });
  }

  // Claim Daily Guild Mission Reward
  root.querySelectorAll('[data-claim-gm]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const mid = btn.dataset.claimGm;
      const m = GUILD_DAILY_MISSIONS.find((x) => x.id === mid);
      if (!m) return;
      if (save.guildDaily.claimedMissions.includes(mid)) return;
      if ((save.guildDaily.progress[m.type] || 0) < m.target) return;

      save.guildDaily.claimedMissions.push(mid);
      save.guildCoins = (save.guildCoins || 0) + m.guildCoins;
      if (m.extra.col) save.col += m.extra.col;
      if (m.extra.stone) save.stone += m.extra.stone;
      if (m.extra.ruby) save.ruby = (save.ruby || 0) + m.extra.ruby;

      try {
        const fresh = (await fetchGuild(g.id)) || g;
        fresh.exp = (fresh.exp || 0) + m.guildExp;
        const patch = { exp: fresh.exp };
        if (fresh.members?.[save.id]) {
          fresh.members[save.id].contribution = (fresh.members[save.id].contribution || 0) + m.guildExp;
          patch[`members.${save.id}.contribution`] = fresh.members[save.id].contribution;
        }
        await updateGuildDoc(fresh.id, patch);
        save.guildLevel = getGuildLevelInfo(fresh.exp).level;
        uiState.currentGuild = fresh;
      } catch {}

      ctx.persistSave(); ctx.syncPlayerMaxHp(); ctx.updateHud(); renderGuild();
      ctx.showToast(`🎉 미션 완료! 🪙+${m.guildCoins} · 길드EXP+${m.guildExp}${m.extraText}`);
    });
  });

  // Buy from Guild Exclusive Shop
  root.querySelectorAll('[data-buy-gshop]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const item = GUILD_SHOP_CATALOG.find((x) => x.id === btn.dataset.buyGshop);
      if (!item) return;
      const lvInfo = getGuildLevelInfo(g.exp || 0);
      if (lvInfo.level < item.minLv) return ctx.showToast(`🔒 길드 Lv.${item.minLv} 이상부터 구매 가능합니다.`);
      const bought = save.guildDaily.shopBought[item.id] || 0;
      if (bought >= item.dailyLimit) return ctx.showToast('🕒 오늘 구매 한도를 모두 사용했습니다.');
      if ((save.guildCoins || 0) < item.cost) return ctx.showToast('❌ 길드 코인이 부족합니다.');

      save.guildCoins -= item.cost;
      save.guildDaily.shopBought[item.id] = bought + 1;

      if (item.type === 'stone') save.stone += item.qty;
      else if (item.type === 'scroll') save.enhanceScrolls = (save.enhanceScrolls || 0) + item.qty;
      else if (item.type === 'ruby') save.ruby = (save.ruby || 0) + item.qty;
      else if (item.type === 'consumable') addConsumable(save, item.itemId, item.qty);

      ctx.persistSave(); ctx.updateHud(); renderGuild();
      ctx.showToast(`🏪 길드 상점 교환 완료: [${item.name}]!`);
    });
  });

  // Guild Raid Placeholder Click ("준비중입니다.")
  const showRaidSoon = () => {
    ctx.showToast('🚧 길드 전용 레이드는 현재 준비중입니다! (추후 업데이트 예정)');
  };
  const raidBtn = document.getElementById('gd-raid-enter-btn');
  const raidCard = document.getElementById('gd-raid-coming-card');
  if (raidBtn) raidBtn.addEventListener('click', (e) => { e.stopPropagation(); showRaidSoon(); });
  if (raidCard) raidCard.addEventListener('click', showRaidSoon);
}
