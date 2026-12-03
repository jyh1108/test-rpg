import { FLOORS, DUNGEONS, JOB_CLASSES, WEAPON_TYPES } from './data.js';
import { createPartyNetSync } from './netSync.js';
import {
  getCloudStatus,
  listPartyRooms,
  fetchPartyRoom,
  createPartyRoom,
  updatePartyRoom,
  deletePartyRoom,
  subscribePartyRoom,
  guildDeleteField
} from './cloud.js';

const PARTY_STALE_MS = 2 * 60 * 60 * 1000; // Hide rooms idle > 2h
const PARTY_QUICK_CHATS = ['안녕하세요!', '준비 완료!', '잠시만요~', '출발해요!'];

let ctx = null;
let unsubParty = null;
let lastHandledLaunchSeq = 0;
const netSync = createPartyNetSync();
let myCombatLaunchSeq = 0;
let myActionSeq = 0;
let myLastAction = { type: null, variant: 0 };

const ui = {
  tab: 'browse',       // 'browse' | 'create'
  floorFilter: 0,      // 0 = all, 1..5 = specific floor
  loading: false,
  rooms: [],
  currentParty: null,
  permissionError: false,
  // Create form state
  formFloor: 1,
  formType: 'dungeon', // 'dungeon' | 'boss'
  formJoinMode: 'auto',// 'auto' | 'approval'
  formMax: 4,
  formMinCp: 0,
  formTitle: ''
};

export function initPartyBoardUI(callbacks) {
  ctx = callbacks;
}

export function ensurePartySave(charObj) {
  if (!charObj) return;
  if (charObj.partyId === undefined) charObj.partyId = null;
  if (!Array.isArray(charObj.pendingPartyIds)) charObj.pendingPartyIds = [];
}

export function getActiveOnlineParty() {
  return ui.currentParty;
}

export function getPartyRoleInfo(save) {
  const room = ui.currentParty;
  if (!save || !save.partyId || !room || !room.members || !room.members[save.id]) {
    return {
      inParty: false,
      isHost: false,
      isMemberOnly: false,
      party: null,
      hostName: '',
      memberCount: 0,
      maxMembers: 4
    };
  }
  const members = Object.values(room.members || {});
  const hostObj = room.members[room.hostCharId] || members[0];
  const isHost = room.hostCharId === save.id;
  return {
    inParty: true,
    isHost,
    isMemberOnly: !isHost,
    isMulti: members.length >= 2,
    party: room,
    hostName: hostObj?.name || '파티장',
    memberCount: members.length,
    maxMembers: room.maxMembers || 4
  };
}

export function isOnlineMultiParty(save) {
  const r = getPartyRoleInfo(save);
  return r.inParty && r.isMulti;
}

export function isOnlineHost(save) {
  const r = getPartyRoleInfo(save);
  return r.inParty && r.isMulti && r.isHost;
}

export function isOnlineClient(save) {
  const r = getPartyRoleInfo(save);
  return r.inParty && r.isMulti && r.isMemberOnly;
}

export function getNetSyncStatus() {
  return netSync.getStatus();
}

export function getMyPartySpawnSlot(save) {
  const room = ui.currentParty;
  if (!save || !room || !room.members) return { x: 0, z: 8 };
  const sortedIds = Object.keys(room.members).sort((a, b) => {
    if (a === room.hostCharId) return -1;
    if (b === room.hostCharId) return 1;
    return (room.members[a]?.joinedAt || 0) - (room.members[b]?.joinedAt || 0);
  });
  const idx = Math.max(0, sortedIds.indexOf(save.id));
  const slots = [
    { x: -1.8, z: 7.8 },
    { x:  1.8, z: 7.8 },
    { x: -0.9, z: 9.4 },
    { x:  0.9, z: 9.4 }
  ];
  return slots[idx % slots.length];
}

let towerLaunchBusy = false;
export async function launchPartyFromTowerGate({ floor, contentType, dungeonId }) {
  if (!ctx) return false;
  const save = ctx.getSave();
  const role = getPartyRoleInfo(save);
  if (!role.inParty || !role.isHost || !role.party) return false;

  const cs = getCloudStatus();
  if (cs.status !== 'online') {
    ctx.showToast('☁️ 서버 연결 후 파티 출격을 시도해 주세요.');
    return false;
  }
  if (towerLaunchBusy) return false;
  towerLaunchBusy = true;

  try {
    const fresh = (await fetchPartyRoom(role.party.id)) || role.party;
    if (!fresh || fresh.hostCharId !== save.id) {
      ctx.showToast('🔒 파티장만 파티 출격을 시작할 수 있습니다.');
      return false;
    }

    const targetFloor = Number(floor) || 1;
    const targetType = contentType === 'boss' ? 'boss' : 'dungeon';
    const floorObj = FLOORS.find((x) => x.floor === targetFloor) || FLOORS[0];
    const targetDgId = dungeonId || floorObj.dungeonId || `${targetFloor}-1`;
    const nextSeq = (fresh.launchSeq || 0) + 1;
    const label = getFloorLabel(targetFloor, targetType);
    const nextChat = [
      ...(Array.isArray(fresh.chat) ? fresh.chat : []),
      { sender: '시스템', text: `⚔️ 파티장(${save.name})이 [${label}] 동시 출격을 시작했습니다!`, ts: Date.now() }
    ].slice(-14);

    ctx.closeAllModals();
    ctx.showToast(`⚔️ [${label}] 파티 전원 동시 출격 중...`);

    await updatePartyRoom(fresh.id, {
      floor: targetFloor,
      contentType: targetType,
      dungeonId: targetDgId,
      status: 'in_combat',
      launchSeq: nextSeq,
      live: {},
      world: { seq: nextSeq, wave: 1, mobs: [], boss: null, lastTg: null, outcome: null },
      chat: nextChat
    });
    return true;
  } catch (err) {
    console.warn('launchPartyFromTowerGate error:', err);
    ctx.showToast(formatPartyError(err));
    return false;
  } finally {
    setTimeout(() => { towerLaunchBusy = false; }, 500);
  }
}

export async function leaveOnlinePartyQuick(save) {
  if (!ctx || !save) return false;
  const role = getPartyRoleInfo(save);
  if (!role.inParty || !role.party) return false;

  const room = role.party;
  const isHost = role.isHost;
  const msg = isHost ? `[${room.title}] 파티를 해산할까요?` : `[${room.title}] 파티에서 탈퇴할까요?`;
  if (!confirm(msg)) return false;

  try {
    detachPartyListener();
    if (isHost) {
      await deletePartyRoom(room.id);
    } else {
      await updatePartyRoom(room.id, { [`members.${save.id}`]: guildDeleteField() });
    }
    save.partyId = null;
    ui.currentParty = null;
    lastHandledLaunchSeq = 0;
    ctx.persistSave();
    ctx.updateHud();
    if (ctx.onPartyChanged) ctx.onPartyChanged();
    ctx.showToast(isHost ? '🗑️ 파티를 해산했습니다.' : '🚪 파티에서 탈퇴했습니다. 이제 단독 입장이 가능합니다.');
    return true;
  } catch (err) {
    ctx.showToast(formatPartyError(err));
    return false;
  }
}

export function hasPartyBoardAlert(save) {
  if (!save) return false;
  const p = ui.currentParty;
  if (!p || p.id !== save.partyId) return false;
  const isHost = p.hostCharId === save.id;
  if (isHost && Object.keys(p.joinRequests || {}).length > 0) return true;
  return false;
}

function formatPartyError(err) {
  const code = err?.code || '';
  const msg = String(err?.message || '');
  if (code.includes('permission-denied') || msg.includes('Missing or insufficient permissions')) {
    ui.permissionError = true;
    return '🔒 Firebase [규칙] 탭에 parties 허용 규칙을 추가해 주세요!';
  }
  return '⚠️ 서버 통신 중 오류가 발생했습니다.';
}

function getFloorLabel(floorNum, contentType) {
  const f = FLOORS.find((x) => x.floor === floorNum) || FLOORS[0];
  if (contentType === 'boss') return `${floorNum}층 보스 · ${f.name}`;
  const dgId = f.dungeonId || `${floorNum}-1`;
  return `${dgId} 던전 · ${f.theme}`;
}

function buildMemberSnapshot(save, cs, ready = false) {
  return {
    charId: save.id,
    ownerUid: cs.uid,
    name: save.name,
    jobId: save.jobId,
    weaponTypeId: save.equipped?.weapon?.weaponTypeId || 'sword_shield',
    level: save.level || 1,
    cp: save.lastCp || 100,
    ready: Boolean(ready),
    joinedAt: Date.now()
  };
}

function detachPartyListener() {
  if (unsubParty) {
    try { unsubParty(); } catch {}
    unsubParty = null;
  }
  netSync.stopSession();
}

export function detachOnlinePartyOnLogout() {
  detachPartyListener();
  ui.currentParty = null;
  lastHandledLaunchSeq = 0;
  myCombatLaunchSeq = 0;
  myActionSeq = 0;
}

async function clearOtherPendingPartyRequests(save, exceptPartyId = null) {
  const ids = [...(save.pendingPartyIds || [])];
  save.pendingPartyIds = [];
  for (const pid of ids) {
    if (!pid || pid === exceptPartyId) continue;
    try {
      await updatePartyRoom(pid, { [`joinRequests.${save.id}`]: guildDeleteField() });
    } catch {}
  }
}

function attachPartyListener(partyId) {
  detachPartyListener();
  if (!partyId || !ctx) return;

  unsubParty = subscribePartyRoom(
    partyId,
    (room) => {
      const save = ctx.getSave();
      if (!save) return;

      // Room was disbanded or player was kicked
      if (!room || !room.members || !room.members[save.id]) {
        const hadRoom = Boolean(ui.currentParty);
        detachPartyListener();
        ui.currentParty = null;
        if (save.partyId === partyId) {
          save.partyId = null;
          ctx.persistSave();
        }
        if (hadRoom) ctx.showToast('📢 파티가 해산되었거나 파티에서 나왔습니다.');
        if (!document.getElementById('modal-partyboard')?.classList.contains('hidden')) {
          refreshPartyList().then(renderPartyBoard);
        }
        if (ctx.onPartyChanged) ctx.onPartyChanged();
        ctx.updateHud();
        return;
      }

      const prevRoom = ui.currentParty;
      ui.currentParty = room;

      // Initialize lastHandledLaunchSeq on first attach so joining doesn't trigger stale launch
      if (!prevRoom) {
        lastHandledLaunchSeq = room.launchSeq || 0;
      }

      // 1) Sync WebRTC P2P & Firestore Fallback Transport
      netSync.syncRoom(room, save.id, {
        writeRoomPatch: (pid, patch) => updatePartyRoom(pid, patch),
        onPeerState: (st) => {
          if (ctx.onPeerState) ctx.onPeerState(st, room);
        },
        onWorldSnapshot: (ws) => {
          if (ctx.onWorldSnapshot) ctx.onWorldSnapshot(ws, myCombatLaunchSeq);
        },
        onHitEvent: (hit) => {
          if (ctx.onRemoteHitEvent) ctx.onRemoteHitEvent(hit);
        },
        onTelegraphEvent: (tg) => {
          if (ctx.onRemoteTelegraph) ctx.onRemoteTelegraph(tg);
        },
        onOutcomeEvent: (out) => {
          if (ctx.onRemoteOutcome) ctx.onRemoteOutcome(out, myCombatLaunchSeq);
        },
        onTransportChange: () => {
          if (!document.getElementById('modal-partyboard')?.classList.contains('hidden')) {
            renderPartyBoard();
          }
          ctx.updateHud();
        }
      });

      // 2) Detect Host Party Launch!
      const seq = room.launchSeq || 0;
      if (room.status === 'in_combat' && seq > lastHandledLaunchSeq) {
        lastHandledLaunchSeq = seq;
        myCombatLaunchSeq = seq;
        netSync.resetCombatCounters();
        ctx.onLaunchPartyCombat(room);
      }

      // 3) Re-render party modal & tower modal if open
      if (!document.getElementById('modal-partyboard')?.classList.contains('hidden')) {
        renderPartyBoard();
      }
      if (ctx.onPartyChanged) ctx.onPartyChanged();
      ctx.updateHud();
    },
    (err) => {
      console.warn('Party subscribe error:', err);
      formatPartyError(err);
    }
  );
}

export async function syncMyOnlineParty(save) {
  if (!save) return null;
  ensurePartySave(save);
  const cs = getCloudStatus();
  if (cs.status !== 'online') return null;

  try {
    // Check if already in a party
    if (save.partyId) {
      const room = await fetchPartyRoom(save.partyId);
      if (room && room.members && room.members[save.id]) {
        ui.currentParty = room;
        lastHandledLaunchSeq = room.launchSeq || 0;
        attachPartyListener(room.id);
        return room;
      } else {
        save.partyId = null;
        ui.currentParty = null;
        if (ctx) ctx.persistSave();
      }
    }

    // Check if any pending join request was approved
    const pendings = [...(save.pendingPartyIds || [])];
    for (const pid of pendings) {
      const room = await fetchPartyRoom(pid);
      if (!room) {
        save.pendingPartyIds = save.pendingPartyIds.filter((x) => x !== pid);
        continue;
      }
      if (room.members && room.members[save.id]) {
        save.partyId = room.id;
        ui.currentParty = room;
        lastHandledLaunchSeq = room.launchSeq || 0;
        await clearOtherPendingPartyRequests(save, room.id);
        attachPartyListener(room.id);
        if (ctx) {
          ctx.persistSave();
          ctx.updateHud();
          ctx.showToast(`🎉 [${room.title}] 파티 가입이 승인되었습니다!`);
        }
        return room;
      }
      if (!room.joinRequests || !room.joinRequests[save.id]) {
        save.pendingPartyIds = save.pendingPartyIds.filter((x) => x !== pid);
      }
    }
  } catch (err) {
    console.warn('syncMyOnlineParty skipped:', err);
  }
  return null;
}

async function refreshPartyList() {
  const cs = getCloudStatus();
  if (cs.status !== 'online') {
    ui.rooms = [];
    return;
  }
  try {
    ui.permissionError = false;
    const all = await listPartyRooms(30);
    const now = Date.now();
    ui.rooms = all.filter((r) => {
      if (r.kind === 'duel') return false;
      const memCount = Object.keys(r.members || {}).length;
      if (memCount <= 0) return false;
      if (r.updatedAt && now - r.updatedAt > PARTY_STALE_MS) return false;
      return true;
    });
  } catch (err) {
    console.warn('listPartyRooms error:', err);
    ui.rooms = [];
    const msg = formatPartyError(err);
    if (ctx) ctx.showToast(msg);
  }
}

export async function openPartyBoardModal(opts = {}) {
  if (!ctx) return;
  const save = ctx.getSave();
  ensurePartySave(save);
  if (opts.tab) ui.tab = opts.tab;
  if (typeof opts.floor === 'number') {
    ui.floorFilter = opts.floor;
    ui.formFloor = opts.floor || Math.min(5, save.unlockedFloor || 1);
  } else if (!ui.formFloor) {
    ui.formFloor = Math.min(5, save.unlockedFloor || 1);
  }

  ui.loading = true;
  document.getElementById('modal-partyboard').classList.remove('hidden');
  renderPartyBoard();

  const cs = getCloudStatus();
  if (cs.status === 'online') {
    await syncMyOnlineParty(save);
    if (!save.partyId) {
      await refreshPartyList();
      // Fallback: detect if approved into any listed room
      const approved = ui.rooms.find((r) => r.members && r.members[save.id]);
      if (approved) {
        save.partyId = approved.id;
        ui.currentParty = approved;
        lastHandledLaunchSeq = approved.launchSeq || 0;
        await clearOtherPendingPartyRequests(save, approved.id);
        attachPartyListener(approved.id);
        ctx.persistSave();
        ctx.showToast(`🎉 [${approved.title}] 파티에 합류했습니다!`);
      }
    }
  }
  ui.loading = false;
  renderPartyBoard();
}

// === V18 HIGH-SPEED HYBRID REALTIME SYNC HOOKS (CALLED FROM main.js) ===
export function reportOnlinePartyDamage() {
  // Handled authoritatively via sendOnlineHitEvent
}

export function broadcastOnlineAction(type, variant = 0) {
  if (!ui.currentParty) return;
  myActionSeq++;
  myLastAction = { type, variant };
}

export function syncOnlinePartyFrame(save, player, mode, vx = 0, vz = 0, force = false) {
  const room = ui.currentParty;
  if (!room || !save || !player) return;
  if (Object.keys(room.members || {}).length < 2) return;

  netSync.sendMyState({
    id: save.id,
    nm: save.name,
    g: save.gender === 'female' ? 'female' : 'male',
    wep: save.equipped?.weapon?.weaponTypeId || 'sword_shield',
    m: mode,
    seq: myCombatLaunchSeq,
    x: Number(player.x.toFixed(2)),
    z: Number(player.z.toFixed(2)),
    vx: Number(vx.toFixed(2)),
    vz: Number(vz.toFixed(2)),
    r: Number(player.rotY.toFixed(2)),
    hp: Math.round(player.hp),
    mhp: Math.round(player.maxHp),
    dn: Boolean(player.downed),
    aSeq: myActionSeq,
    aT: myLastAction.type,
    aV: myLastAction.variant
  }, force);
}

export function broadcastOnlineWorld(worldPayload, force = false) {
  const room = ui.currentParty;
  if (!room) return;
  netSync.sendWorldSnapshot({ ...worldPayload, seq: myCombatLaunchSeq }, force);
}

export function sendOnlineHitEvent(hitPayload) {
  netSync.sendHitEvent({ ...hitPayload, launchSeq: myCombatLaunchSeq });
}

export function broadcastOnlineTelegraph(tgPayload) {
  netSync.sendTelegraphEvent({ ...tgPayload, launchSeq: myCombatLaunchSeq });
}

export function broadcastOnlineOutcome(type) {
  netSync.sendOutcomeEvent({ type, launchSeq: myCombatLaunchSeq });
}

export function onReturnTownPartyReset(save) {
  const room = ui.currentParty;
  if (!room || !save) return;
  if (room.hostCharId === save.id && room.status === 'in_combat') {
    updatePartyRoom(room.id, { status: 'recruiting' }).catch(() => {});
  }
}

// ==========================================
// RENDER PARTY BOARD MODAL
// ==========================================
function renderPartyBoard() {
  const root = document.getElementById('partyboard-root');
  if (!root || !ctx) return;
  const save = ctx.getSave();
  ensurePartySave(save);
  const cs = getCloudStatus();
  const isOnline = cs.status === 'online';

  if (save.partyId && ui.currentParty) {
    renderPartyLobbyView(root, save, ui.currentParty);
  } else {
    renderPartyBoardBrowserView(root, save, isOnline);
  }
}

function renderPartyBoardBrowserView(root, save, isOnline) {
  let bodyHtml = '';
  if (!isOnline) {
    bodyHtml = `
      <div class="pt-card" style="text-align:center;padding:24px 12px">
        <h5>☁️ 서버 연결 필요</h5>
        <p style="font-size:11px;color:#94a3b8;margin-top:4px">
          파티 모집 게시판은 온라인 서버(Firebase) 연결 상태에서 이용할 수 있습니다.
        </p>
      </div>`;
  } else if (ui.permissionError) {
    bodyHtml = `
      <div class="pt-card" style="border-color:#f59e0b;background:rgba(120,53,15,0.2)">
        <h5>🔒 Firebase 보안 규칙 업데이트 필요</h5>
        <p style="font-size:11px;color:#fde68a;line-height:1.45">
          Firebase 콘솔 → <strong>Firestore Database → 규칙</strong> 탭에 아래 <code>parties</code> 허용 규칙을 추가하고 <strong>게시</strong>를 눌러주세요.<br/>
          <code>match /parties/{partyId} { allow read, write: if request.auth != null; }</code>
        </p>
        <button class="pt-btn gold" id="pt-retry-btn">🔄 규칙 적용 후 다시 불러오기</button>
      </div>`;
  } else if (ui.loading) {
    bodyHtml = `<div class="pt-card" style="text-align:center;padding:26px 12px"><span style="font-size:12px;color:#bae6fd">📋 파티 모집 글 불러오는 중...</span></div>`;
  } else if (ui.tab === 'browse') {
    bodyHtml = buildBrowseTabHtml(save);
  } else {
    bodyHtml = buildCreatePartyTabHtml(save);
  }

  root.innerHTML = `
    <div class="pt-head">
      <div class="pt-title">👥 아인크라드 파티 모집 게시판</div>
      <div style="display:flex;align-items:center;gap:6px">
        <span class="gd-curr-pill">내 전투력 <strong>${(save.lastCp || 100).toLocaleString()}</strong></span>
        <button class="inv-close-red" id="pt-close-btn">✕</button>
      </div>
    </div>

    <div class="pt-tabs">
      <button class="pt-tab-btn ${ui.tab === 'browse' ? 'active' : ''}" data-pttab="browse">
        <span>📋</span><span>파티 모집 목록</span>
      </button>
      <button class="pt-tab-btn ${ui.tab === 'create' ? 'active' : ''}" data-pttab="create">
        <span>➕</span><span>파티 모집 올리기</span>
      </button>
    </div>

    <div class="pt-body">${bodyHtml}</div>
  `;

  bindBrowserEvents(save);
}

function buildBrowseTabHtml(save) {
  const filters = [0, 1, 2, 3, 4, 5].map((fl) => `
    <button class="pt-filter-pill ${ui.floorFilter === fl ? 'active' : ''}" data-ptfilter="${fl}">
      ${fl === 0 ? '전체 층' : `${fl}층`}
    </button>
  `).join('');

  const filtered = (ui.rooms || []).filter((r) => ui.floorFilter === 0 || Number(r.floor) === ui.floorFilter);
  const myCp = save.lastCp || 100;

  const listHtml = filtered.length === 0
    ? `<div class="pt-card" style="text-align:center;padding:24px 12px">
         <p style="font-size:11.5px;color:#94a3b8;line-height:1.5">
           현재 모집 중인 파티가 없습니다.<br/>
           <strong>[➕ 파티 모집 올리기]</strong>에서 내가 갈 층의 파티원을 직접 모집해 보세요!
         </p>
       </div>`
    : filtered.map((r) => {
        const members = Object.values(r.members || {});
        const maxM = r.maxMembers || 4;
        const isFull = members.length >= maxM;
        const isFighting = r.status === 'in_combat';
        const mode = r.joinMode === 'approval' ? 'approval' : 'auto';
        const isPending = Boolean(r.joinRequests && r.joinRequests[save.id]);
        const minCp = r.minCp || 0;
        const lackCp = minCp > 0 && myCp < minCp;
        const host = members.find((m) => m.charId === r.hostCharId) || members[0];

        let btnHtml = '';
        if (isFighting) {
          btnHtml = `<button class="pt-btn" disabled>⚔️ 전투중</button>`;
        } else if (isFull) {
          btnHtml = `<button class="pt-btn" disabled>정원 마감</button>`;
        } else if (lackCp) {
          btnHtml = `<button class="pt-btn" disabled>전투력 부족</button>`;
        } else if (mode === 'approval') {
          btnHtml = isPending
            ? `<button class="pt-btn pending" data-pt-cancel="${r.id}">⏳ 신청 취소</button>`
            : `<button class="pt-btn" data-pt-apply="${r.id}">📩 참가신청</button>`;
        } else {
          btnHtml = `<button class="pt-btn gold" data-pt-join="${r.id}">⚡ 즉시참가</button>`;
        }

        const slotChips = [];
        for (let i = 0; i < maxM; i++) {
          const m = members[i];
          if (m) {
            const jb = WEAPON_TYPES[m.weaponTypeId] || JOB_CLASSES[m.jobId] || JOB_CLASSES.warrior;
            slotChips.push(`<span class="pt-slot-chip">${jb.icon} ${m.name} <small style="color:#7dd3fc">Lv.${m.level || 1}</small></span>`);
          } else {
            slotChips.push(`<span class="pt-slot-chip empty">+ 모집중</span>`);
          }
        }

        return `
          <div class="pt-card ${isFighting ? 'fighting' : ''}">
            <div class="pt-card-top">
              <div style="flex:1;min-width:0">
                <div class="pt-badges">
                  <span class="pt-badge floor">${r.floor}층</span>
                  <span class="pt-badge ${r.contentType === 'boss' ? 'boss' : 'dg'}">
                    ${r.contentType === 'boss' ? '💀 보스 레이드' : `🗺️ ${r.dungeonId || `${r.floor}-1`} 던전`}
                  </span>
                  <span class="pt-badge ${mode === 'approval' ? 'appr' : 'auto'}">
                    ${mode === 'approval' ? '✋ 승인가입' : '⚡ 자동가입'}
                  </span>
                  ${isFighting ? '<span class="pt-badge live">🔥 공략 진행중</span>' : ''}
                </div>
                <h5>${r.title || `${r.floor}층 파티 모집합니다!`}</h5>
              </div>
              ${btnHtml}
            </div>
            <div class="pt-meta">
              <span>👑 파티장: ${host ? host.name : '-'}</span>
              <span>👥 인원: <strong style="color:#fde047">${members.length}/${maxM}</strong></span>
              ${minCp > 0 ? `<span style="color:${lackCp ? '#f87171' : '#86efac'}">⚔️ 최소 전투력 ${minCp.toLocaleString()}</span>` : '<span>⚔️ 전투력 무관</span>'}
            </div>
            <div class="pt-slots-mini">${slotChips.join('')}</div>
          </div>`;
      }).join('');

  return `
    <div style="display:flex;align-items:center;justify-content:space-between;gap:6px">
      <div class="pt-filter-row">${filters}</div>
      <button class="pt-btn" id="pt-refresh-list">🔄 새로고침</button>
    </div>
    ${listHtml}`;
}

function buildCreatePartyTabHtml(save) {
  const maxUnlocked = Math.min(5, Math.max(1, save.unlockedFloor || 1));
  const clearedDg = Array.isArray(save.clearedDungeons) ? save.clearedDungeons : [];
  const floorOpts = [1, 2, 3, 4, 5].map((fl) => {
    const f = FLOORS.find((x) => x.floor === fl);
    const locked = fl > maxUnlocked;
    return `<option value="${fl}" ${ui.formFloor === fl ? 'selected' : ''} ${locked ? 'disabled' : ''}>
      ${fl}층 · ${f ? f.theme : ''} ${locked ? '(미해금)' : ''}
    </option>`;
  }).join('');

  const curFloorObj = FLOORS.find((x) => x.floor === ui.formFloor) || FLOORS[0];
  const curDgId = curFloorObj.dungeonId || `${ui.formFloor}-1`;
  const bossUnlocked = clearedDg.includes(curDgId);
  if (ui.formType === 'boss' && !bossUnlocked) ui.formType = 'dungeon';

  const defaultPlaceholder = ui.formType === 'boss'
    ? `${ui.formFloor}층 보스 (${curFloorObj.name}) 같이 잡으실 분!`
    : `${curDgId} 던전 같이 도실 파티원 모집합니다!`;

  return `
    <div class="pt-card">
      <div class="pt-form-grid">
        <div>
          <label class="pt-label">1. 공략 층 선택</label>
          <select class="pt-select" id="pt-form-floor">${floorOpts}</select>
        </div>
        <div>
          <label class="pt-label">2. 콘텐츠 선택</label>
          <select class="pt-select" id="pt-form-type">
            <option value="dungeon" ${ui.formType === 'dungeon' ? 'selected' : ''}>🗺️ ${curDgId} 던전</option>
            <option value="boss" ${ui.formType === 'boss' ? 'selected' : ''} ${bossUnlocked ? '' : 'disabled'}>
              💀 ${ui.formFloor}층 보스 ${bossUnlocked ? '' : `(${curDgId} 클리어 필요)`}
            </option>
          </select>
        </div>
      </div>

      <div class="pt-form-grid">
        <div>
          <label class="pt-label">3. 모집 인원</label>
          <select class="pt-select" id="pt-form-max">
            <option value="2" ${ui.formMax === 2 ? 'selected' : ''}>2인 파티</option>
            <option value="3" ${ui.formMax === 3 ? 'selected' : ''}>3인 파티</option>
            <option value="4" ${ui.formMax === 4 ? 'selected' : ''}>4인 풀파티 (추천)</option>
          </select>
        </div>
        <div>
          <label class="pt-label">4. 최소 전투력 제한</label>
          <select class="pt-select" id="pt-form-mincp">
            <option value="0" ${ui.formMinCp === 0 ? 'selected' : ''}>제한 없음</option>
            <option value="500" ${ui.formMinCp === 500 ? 'selected' : ''}>전투력 500+</option>
            <option value="1500" ${ui.formMinCp === 1500 ? 'selected' : ''}>전투력 1,500+</option>
            <option value="3000" ${ui.formMinCp === 3000 ? 'selected' : ''}>전투력 3,000+</option>
            <option value="5000" ${ui.formMinCp === 5000 ? 'selected' : ''}>전투력 5,000+</option>
          </select>
        </div>
      </div>

      <div>
        <label class="pt-label">5. 가입 방식 (길드와 동일)</label>
        <div class="gd-mode-toggle">
          <button type="button" class="gd-mode-btn auto ${ui.formJoinMode === 'auto' ? 'active' : ''}" data-pt-cmode="auto">
            <strong>⚡ 자동가입</strong>
            <small>누구나 즉시 파티 합류</small>
          </button>
          <button type="button" class="gd-mode-btn approval ${ui.formJoinMode === 'approval' ? 'active' : ''}" data-pt-cmode="approval">
            <strong>✋ 승인가입</strong>
            <small>파티장 확인 후 승인</small>
          </button>
        </div>
      </div>

      <div>
        <label class="pt-label">6. 파티 모집 제목</label>
        <input class="pt-input" id="pt-form-title" type="text" maxlength="32"
          placeholder="${defaultPlaceholder.replace(/"/g, '&quot;')}"
          value="${ui.formTitle.replace(/"/g, '&quot;')}" />
      </div>

      <button class="sao-btn cyan full" id="pt-btn-create">
        📢 파티 모집 게시판에 등록하기
      </button>
    </div>`;
}

function renderPartyLobbyView(root, save, room) {
  const members = Object.values(room.members || {}).sort((a, b) => {
    if (a.charId === room.hostCharId) return -1;
    if (b.charId === room.hostCharId) return 1;
    return (a.joinedAt || 0) - (b.joinedAt || 0);
  });
  const maxM = room.maxMembers || 4;
  const isHost = room.hostCharId === save.id;
  const myMem = room.members?.[save.id];
  const mode = room.joinMode === 'approval' ? 'approval' : 'auto';
  const reqList = Object.values(room.joinRequests || {}).sort((a, b) => (a.requestedAt || 0) - (b.requestedAt || 0));

  const allReady = members.every((m) => m.charId === room.hostCharId || m.ready);

  // Member slots
  const memberRows = [];
  for (let i = 0; i < maxM; i++) {
    const m = members[i];
    if (!m) {
      memberRows.push(`<div class="pt-member-row empty">＋ 파티원 모집 대기중...</div>`);
      continue;
    }
    const jb = WEAPON_TYPES[m.weaponTypeId] || JOB_CLASSES[m.jobId] || JOB_CLASSES.warrior;
    const isMe = m.charId === save.id;
    const isMemberHost = m.charId === room.hostCharId;
    const statusPill = isMemberHost
      ? `<span class="pt-ready-pill host">👑 파티장</span>`
      : m.ready
        ? `<span class="pt-ready-pill yes">✔ 준비완료</span>`
        : `<span class="pt-ready-pill no">대기중</span>`;

    memberRows.push(`
      <div class="pt-member-row ${isMe ? 'me' : ''}">
        <div style="min-width:0;flex:1">
          <div style="font-size:12.5px;font-weight:900;color:#f8fafc">
            ${jb.icon} ${m.name} <span style="font-size:10.5px;color:#94a3b8;font-weight:700">Lv.${m.level || 1}</span>
          </div>
          <div style="font-size:10.5px;color:#7dd3fc">⚔️ 전투력 ${(m.cp || 0).toLocaleString()}</div>
        </div>
        <div style="display:flex;align-items:center;gap:5px">
          ${statusPill}
          ${isHost && !isMe ? `<button class="pt-btn danger" style="padding:4px 7px;font-size:10px" data-pt-kick="${m.charId}">추방</button>` : ''}
        </div>
      </div>`);
  }

  // Pending Applicants Panel (Host only)
  let reqHtml = '';
  if (isHost && (reqList.length > 0 || mode === 'approval')) {
    const reqCards = reqList.length === 0
      ? `<div style="font-size:10.5px;color:#cbd5e1;text-align:center;padding:4px">대기 중인 참가 신청이 없습니다.</div>`
      : reqList.map((req) => {
          const jb = WEAPON_TYPES[req.weaponTypeId] || JOB_CLASSES[req.jobId] || JOB_CLASSES.warrior;
          return `
            <div class="gd-req-card">
              <div class="gd-req-info">
                <strong>${jb.icon} ${req.name}</strong> <span style="color:#94a3b8">Lv.${req.level || 1}</span>
                <small>⚔️ 전투력 ${(req.cp || 0).toLocaleString()}</small>
              </div>
              <div class="gd-req-actions">
                <button class="pt-btn ok" data-pt-approve="${req.charId}">✅ 승인</button>
                <button class="pt-btn danger" data-pt-reject="${req.charId}">거절</button>
              </div>
            </div>`;
        }).join('');

    reqHtml = `
      <div class="gd-req-panel">
        <div class="gd-req-head">
          <span>📩 파티 참가 신청 (${reqList.length}명)</span>
          <span class="pt-badge appr">✋ 승인가입</span>
        </div>
        ${reqCards}
      </div>`;
  }

  // Party Chat Log
  const chats = Array.isArray(room.chat) ? room.chat.slice(-12) : [];
  const chatLinesHtml = chats.length === 0
    ? `<div style="color:#64748b;font-size:10.5px">파티원에게 인사나 출격 준비 메시지를 남겨보세요!</div>`
    : chats.map((c) => `<div class="pt-chat-line"><strong>${c.sender}:</strong> ${c.text}</div>`).join('');

  const quickChipsHtml = PARTY_QUICK_CHATS.map((msg) =>
    `<button type="button" class="pt-quick-chip" data-pt-qchat="${msg}">${msg}</button>`
  ).join('');

  // Host Mode Toggle
  const hostSettingHtml = isHost
    ? `<div class="gd-setting-row">
         <span style="font-size:11px;font-weight:800;color:#e0f2fe">⚙️ 파티 가입 방식</span>
         <div class="gd-setting-pills">
           <button class="gd-pill-opt auto ${mode === 'auto' ? 'active' : ''}" data-pt-setmode="auto">⚡ 자동가입</button>
           <button class="gd-pill-opt approval ${mode === 'approval' ? 'active' : ''}" data-pt-setmode="approval">✋ 승인가입</button>
         </div>
       </div>`
    : '';

  // Primary Bottom Action Button
  const primaryActionHtml = isHost
    ? `<button class="sao-btn orange full" id="pt-btn-launch" ${!allReady ? 'disabled' : ''}>
         ⚔️ ${getFloorLabel(room.floor, room.contentType)} 파티 출격! (${members.length}/${maxM})
       </button>
       ${!allReady ? '<div style="font-size:10.5px;color:#fde68a;text-align:center">모든 파티원이 [✔ 준비 완료]를 누르면 출격할 수 있습니다.</div>' : ''}`
    : `<button class="sao-btn ${myMem?.ready ? 'cyan' : 'orange'} full" id="pt-btn-ready">
         ${myMem?.ready ? '✔ 준비 완료됨 (터치해 취소)' : '✋ 출격 준비 완료하기'}
       </button>`;

  root.innerHTML = `
    <div class="pt-head">
      <div class="pt-title">
        <span>👥 파티 대기실 (${members.length}/${maxM})</span>
        ${members.length >= 2 ? (() => {
          const ns = netSync.getStatus();
          return ns.mode === 'p2p'
            ? '<span class="sync-mode-pill p2p">⚡ P2P 직결</span>'
            : '<span class="sync-mode-pill cloud">☁️ 고속 동기화</span>';
        })() : ''}
      </div>
      <button class="inv-close-red" id="pt-close-btn">✕</button>
    </div>

    <div class="pt-body">
      <div class="pt-lobby-banner">
        <div class="pt-badges">
          <span class="pt-badge floor">${room.floor}층</span>
          <span class="pt-badge ${room.contentType === 'boss' ? 'boss' : 'dg'}">
            ${room.contentType === 'boss' ? '💀 보스 레이드' : `🗺️ ${room.dungeonId || `${room.floor}-1`} 던전`}
          </span>
          <span class="pt-badge ${mode === 'approval' ? 'appr' : 'auto'}">
            ${mode === 'approval' ? '✋ 승인가입' : '⚡ 자동가입'}
          </span>
          ${room.minCp > 0 ? `<span class="pt-badge floor">최소 CP ${room.minCp.toLocaleString()}</span>` : ''}
        </div>
        <h4 style="font-size:14px;color:#fff;margin:0">${room.title}</h4>
        <div style="font-size:11px;color:#bae6fd">목표: <strong>${getFloorLabel(room.floor, room.contentType)}</strong></div>
        ${hostSettingHtml}
      </div>

      ${reqHtml}

      <div style="display:flex;flex-direction:column;gap:6px">${memberRows.join('')}</div>

      <div class="pt-chat-box">
        <div class="pt-chat-log" id="pt-chat-log">${chatLinesHtml}</div>
        <div class="pt-quick-chips">${quickChipsHtml}</div>
        <div class="pt-chat-input-row">
          <input class="pt-input" id="pt-chat-input" type="text" maxlength="40" placeholder="파티 채팅 입력..." style="padding:5px 8px;font-size:11px" />
          <button class="pt-btn" id="pt-chat-send">전송</button>
        </div>
      </div>

      ${primaryActionHtml}

      <button class="pt-btn danger" id="pt-btn-leave" style="padding:8px">
        ${isHost ? '🗑️ 파티 모집 해산하기' : '🚪 파티에서 나가기'}
      </button>
    </div>
  `;

  const chatLog = document.getElementById('pt-chat-log');
  if (chatLog) chatLog.scrollTop = chatLog.scrollHeight;

  bindLobbyEvents(save, room);
}

// ==========================================
// EVENT BINDINGS
// ==========================================
function bindBrowserEvents(save) {
  const root = document.getElementById('partyboard-root');
  const closeBtn = document.getElementById('pt-close-btn');
  if (closeBtn) closeBtn.addEventListener('click', () => ctx.closeAllModals());

  root.querySelectorAll('[data-pttab]').forEach((btn) => {
    btn.addEventListener('click', () => {
      ui.tab = btn.dataset.pttab;
      renderPartyBoard();
    });
  });

  const retryBtn = document.getElementById('pt-retry-btn');
  if (retryBtn) {
    retryBtn.addEventListener('click', async () => {
      ui.loading = true; ui.permissionError = false; renderPartyBoard();
      await refreshPartyList();
      ui.loading = false; renderPartyBoard();
    });
  }

  root.querySelectorAll('[data-ptfilter]').forEach((btn) => {
    btn.addEventListener('click', () => {
      ui.floorFilter = Number(btn.dataset.ptfilter);
      renderPartyBoard();
    });
  });

  const refBtn = document.getElementById('pt-refresh-list');
  if (refBtn) {
    refBtn.addEventListener('click', async () => {
      ui.loading = true; renderPartyBoard();
      await syncMyOnlineParty(save);
      if (!save.partyId) await refreshPartyList();
      ui.loading = false; renderPartyBoard();
    });
  }

  // Instant Join (Auto-Join Party)
  root.querySelectorAll('[data-pt-join]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const pid = btn.dataset.ptJoin;
      const cs = getCloudStatus();
      if (cs.status !== 'online') return ctx.showToast('☁️ 서버 연결 후 이용해 주세요.');
      try {
        const room = await fetchPartyRoom(pid);
        if (!room) {
          await refreshPartyList(); renderPartyBoard();
          return ctx.showToast('❌ 이미 해산된 파티입니다.');
        }
        if (room.status === 'in_combat') return ctx.showToast('⚔️ 이미 전투가 시작된 파티입니다.');
        if (room.joinMode === 'approval') {
          await refreshPartyList(); renderPartyBoard();
          return ctx.showToast('✋ [승인가입] 파티로 변경되었습니다. 참가신청을 눌러주세요.');
        }
        const count = Object.keys(room.members || {}).length;
        if (count >= (room.maxMembers || 4)) return ctx.showToast('❌ 파티 정원이 가득 찼습니다.');
        if ((room.minCp || 0) > (save.lastCp || 100)) return ctx.showToast('❌ 최소 전투력 조건이 부족합니다.');

        const mem = buildMemberSnapshot(save, cs, false);
        await updatePartyRoom(pid, {
          [`members.${save.id}`]: mem,
          [`joinRequests.${save.id}`]: guildDeleteField()
        });

        save.partyId = pid;
        await clearOtherPendingPartyRequests(save, pid);
        ui.currentParty = { ...room, members: { ...(room.members || {}), [save.id]: mem } };
        lastHandledLaunchSeq = room.launchSeq || 0;
        attachPartyListener(pid);
        ctx.persistSave(); ctx.updateHud(); renderPartyBoard();
        ctx.showToast(`🎉 [${room.title}] 파티에 합류했습니다!`);
      } catch (err) {
        console.warn('Join party error:', err);
        ctx.showToast(formatPartyError(err));
      }
    });
  });

  // Apply to Approval-Join Party
  root.querySelectorAll('[data-pt-apply]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const pid = btn.dataset.ptApply;
      const cs = getCloudStatus();
      if (cs.status !== 'online') return ctx.showToast('☁️ 서버 연결 후 이용해 주세요.');
      try {
        const room = await fetchPartyRoom(pid);
        if (!room) return ctx.showToast('❌ 이미 해산된 파티입니다.');
        if (Object.keys(room.members || {}).length >= (room.maxMembers || 4)) {
          return ctx.showToast('❌ 파티 정원이 가득 찼습니다.');
        }
        const req = {
          ...buildMemberSnapshot(save, cs, false),
          requestedAt: Date.now()
        };
        await updatePartyRoom(pid, { [`joinRequests.${save.id}`]: req });
        if (!save.pendingPartyIds.includes(pid)) save.pendingPartyIds.push(pid);
        ui.rooms = ui.rooms.map((item) =>
          item.id === pid ? { ...item, joinRequests: { ...(item.joinRequests || {}), [save.id]: req } } : item
        );
        ctx.persistSave(); renderPartyBoard();
        ctx.showToast(`📩 [${room.title}] 파티에 참가 신청을 보냈습니다!`);
      } catch (err) {
        console.warn('Apply party error:', err);
        ctx.showToast(formatPartyError(err));
      }
    });
  });

  // Cancel Pending Party Request
  root.querySelectorAll('[data-pt-cancel]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const pid = btn.dataset.ptCancel;
      try {
        await updatePartyRoom(pid, { [`joinRequests.${save.id}`]: guildDeleteField() });
        save.pendingPartyIds = (save.pendingPartyIds || []).filter((x) => x !== pid);
        ui.rooms = ui.rooms.map((item) => {
          if (item.id !== pid) return item;
          const next = { ...(item.joinRequests || {}) };
          delete next[save.id];
          return { ...item, joinRequests: next };
        });
        ctx.persistSave(); renderPartyBoard();
        ctx.showToast('↩️ 파티 참가 신청을 취소했습니다.');
      } catch (err) {
        ctx.showToast(formatPartyError(err));
      }
    });
  });

  // Create Form Controls
  const flSel = document.getElementById('pt-form-floor');
  if (flSel) flSel.addEventListener('change', (e) => { ui.formFloor = Number(e.target.value); renderPartyBoard(); });
  const tpSel = document.getElementById('pt-form-type');
  if (tpSel) tpSel.addEventListener('change', (e) => { ui.formType = e.target.value; renderPartyBoard(); });
  const mxSel = document.getElementById('pt-form-max');
  if (mxSel) mxSel.addEventListener('change', (e) => { ui.formMax = Number(e.target.value); });
  const cpSel = document.getElementById('pt-form-mincp');
  if (cpSel) cpSel.addEventListener('change', (e) => { ui.formMinCp = Number(e.target.value); });
  const ttIn = document.getElementById('pt-form-title');
  if (ttIn) ttIn.addEventListener('input', (e) => { ui.formTitle = e.target.value; });

  root.querySelectorAll('[data-pt-cmode]').forEach((btn) => {
    btn.addEventListener('click', () => {
      ui.formJoinMode = btn.dataset.ptCmode === 'approval' ? 'approval' : 'auto';
      renderPartyBoard();
    });
  });

  // Publish New Party Recruitment
  const createBtn = document.getElementById('pt-btn-create');
  if (createBtn) {
    createBtn.addEventListener('click', async () => {
      const cs = getCloudStatus();
      if (cs.status !== 'online') return ctx.showToast('☁️ 서버 연결 후 이용해 주세요.');

      const floorObj = FLOORS.find((x) => x.floor === ui.formFloor) || FLOORS[0];
      const dgId = floorObj.dungeonId || `${ui.formFloor}-1`;
      const defaultTitle = ui.formType === 'boss'
        ? `${ui.formFloor}층 보스 같이 깨실 분!`
        : `${dgId} 던전 파티 모집합니다!`;
      const title = (ui.formTitle || '').trim() || defaultTitle;
      const pid = `pt_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;

      const newRoom = {
        id: pid,
        title,
        floor: ui.formFloor,
        contentType: ui.formType,
        dungeonId: dgId,
        joinMode: ui.formJoinMode,
        maxMembers: ui.formMax,
        minCp: ui.formMinCp,
        status: 'recruiting',
        launchSeq: 0,
        hostCharId: save.id,
        hostUid: cs.uid,
        chat: [{ sender: '시스템', text: `${save.name}님이 [${getFloorLabel(ui.formFloor, ui.formType)}] 파티 모집을 시작했습니다.`, ts: Date.now() }],
        joinRequests: {},
        live: {},
        members: {
          [save.id]: buildMemberSnapshot(save, cs, true)
        }
      };

      try {
        await createPartyRoom(pid, newRoom);
        save.partyId = pid;
        await clearOtherPendingPartyRequests(save, pid);
        ui.currentParty = newRoom;
        lastHandledLaunchSeq = 0;
        ui.formTitle = '';
        attachPartyListener(pid);
        ctx.persistSave(); ctx.updateHud(); renderPartyBoard();
        ctx.showToast(`📢 [${title}] 파티 모집 글이 등록되었습니다!`);
      } catch (err) {
        console.warn('Create party error:', err);
        ctx.showToast(formatPartyError(err));
      }
    });
  }
}

function bindLobbyEvents(save, room) {
  const root = document.getElementById('partyboard-root');
  const closeBtn = document.getElementById('pt-close-btn');
  if (closeBtn) closeBtn.addEventListener('click', () => ctx.closeAllModals());

  // Toggle Join Mode (Host)
  root.querySelectorAll('[data-pt-setmode]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const nextMode = btn.dataset.ptSetmode === 'approval' ? 'approval' : 'auto';
      if (room.joinMode === nextMode) return;
      try {
        await updatePartyRoom(room.id, { joinMode: nextMode });
        ctx.showToast(`⚙️ 파티 가입 방식: ${nextMode === 'approval' ? '✋ 승인가입' : '⚡ 자동가입'}`);
      } catch (err) {
        ctx.showToast(formatPartyError(err));
      }
    });
  });

  // Approve / Reject Join Requests (Host)
  root.querySelectorAll('[data-pt-approve]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const targetId = btn.dataset.ptApprove;
      const req = room.joinRequests?.[targetId];
      if (!req) return;
      if (Object.keys(room.members || {}).length >= (room.maxMembers || 4)) {
        return ctx.showToast('❌ 파티 정원이 가득 차 승인할 수 없습니다.');
      }
      try {
        const mem = { ...req, ready: false, joinedAt: Date.now() };
        delete mem.requestedAt;
        await updatePartyRoom(room.id, {
          [`members.${targetId}`]: mem,
          [`joinRequests.${targetId}`]: guildDeleteField()
        });
        ctx.showToast(`✅ [${req.name}]님의 파티 참가를 승인했습니다!`);
      } catch (err) {
        ctx.showToast(formatPartyError(err));
      }
    });
  });

  root.querySelectorAll('[data-pt-reject]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const targetId = btn.dataset.ptReject;
      const reqName = room.joinRequests?.[targetId]?.name || '신청자';
      try {
        await updatePartyRoom(room.id, { [`joinRequests.${targetId}`]: guildDeleteField() });
        ctx.showToast(`❌ [${reqName}]님의 참가 신청을 거절했습니다.`);
      } catch (err) {
        ctx.showToast(formatPartyError(err));
      }
    });
  });

  // Kick Member (Host)
  root.querySelectorAll('[data-pt-kick]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const targetId = btn.dataset.ptKick;
      const target = room.members?.[targetId];
      if (!target) return;
      if (!confirm(`[${target.name}]님을 파티에서 내보낼까요?`)) return;
      try {
        await updatePartyRoom(room.id, { [`members.${targetId}`]: guildDeleteField() });
        ctx.showToast(`🚪 [${target.name}]님을 파티에서 내보냈습니다.`);
      } catch (err) {
        ctx.showToast(formatPartyError(err));
      }
    });
  });

  // Member Ready Toggle
  const readyBtn = document.getElementById('pt-btn-ready');
  if (readyBtn) {
    readyBtn.addEventListener('click', async () => {
      const curReady = Boolean(room.members?.[save.id]?.ready);
      try {
        await updatePartyRoom(room.id, { [`members.${save.id}.ready`]: !curReady });
      } catch (err) {
        ctx.showToast(formatPartyError(err));
      }
    });
  }

  // Host Launch Party Combat!
  const launchBtn = document.getElementById('pt-btn-launch');
  if (launchBtn) {
    launchBtn.addEventListener('click', async () => {
      const members = Object.values(room.members || {});
      const allReady = members.every((m) => m.charId === room.hostCharId || m.ready);
      if (!allReady) return ctx.showToast('모든 파티원이 준비 완료 상태여야 출격할 수 있습니다.');

      const nextSeq = (room.launchSeq || 0) + 1;
      try {
        await updatePartyRoom(room.id, {
          status: 'in_combat',
          launchSeq: nextSeq,
          live: {},
          world: { seq: nextSeq, wave: 1, mobs: [], boss: null, lastTg: null, outcome: null }
        });
      } catch (err) {
        ctx.showToast(formatPartyError(err));
      }
    });
  }

  // Party Chat Send (Quick chips + Text input)
  const sendChatMsg = async (text) => {
    const clean = (text || '').trim();
    if (!clean) return;
    const nextChat = [...(Array.isArray(room.chat) ? room.chat : []), { sender: save.name, text: clean, ts: Date.now() }].slice(-14);
    try {
      await updatePartyRoom(room.id, { chat: nextChat });
    } catch {}
  };

  root.querySelectorAll('[data-pt-qchat]').forEach((btn) => {
    btn.addEventListener('click', () => sendChatMsg(btn.dataset.ptQchat));
  });

  const chatInput = document.getElementById('pt-chat-input');
  const chatSend = document.getElementById('pt-chat-send');
  if (chatSend && chatInput) {
    const doSend = () => {
      const val = chatInput.value;
      chatInput.value = '';
      sendChatMsg(val);
    };
    chatSend.addEventListener('click', doSend);
    chatInput.addEventListener('keydown', (e) => { if (e.key === 'Enter') doSend(); });
  }

  // Leave / Disband Party
  const leaveBtn = document.getElementById('pt-btn-leave');
  if (leaveBtn) {
    leaveBtn.addEventListener('click', async () => {
      const isHost = room.hostCharId === save.id;
      const msg = isHost ? '파티 모집을 해산할까요?' : '현재 파티에서 나갈까요?';
      if (!confirm(msg)) return;
      try {
        detachPartyListener();
        if (isHost) {
          await deletePartyRoom(room.id);
        } else {
          await updatePartyRoom(room.id, { [`members.${save.id}`]: guildDeleteField() });
        }
        save.partyId = null;
        ui.currentParty = null;
        lastHandledLaunchSeq = 0;
        ctx.persistSave(); ctx.updateHud();
        if (ctx.onPartyChanged) ctx.onPartyChanged();
        await refreshPartyList();
        renderPartyBoard();
        ctx.showToast(isHost ? '🗑️ 파티를 해산했습니다.' : '🚪 파티에서 나왔습니다.');
      } catch (err) {
        ctx.showToast(formatPartyError(err));
      }
    });
  }
}
