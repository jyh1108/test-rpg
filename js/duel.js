import { RARITIES, WEAPON_TYPES, EQUIP_SLOTS, SLOT_ITEM_SUFFIX } from './data.js';
import { getWeaponIconPath } from './weaponSystem.js';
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

const DUEL_STALE_MS = 30 * 60 * 1000; // 30 minutes
const DUEL_COL_PRESETS = [0, 100, 500, 1000, 5000];

let ctx = null;
let unsubDuel = null;
let duelNet = createPartyNetSync();
let lastStartedMatchId = null;
let myDuelActionSeq = 0;
let myDuelLastAction = { type: null, variant: 0 };
let myPvpHitSeq = 0;
let myRecentPvpHits = [];
let lastReceivedOppHitSeq = 0;
let isLaunchingNow = false;

const ui = {
  tab: 'online', // 'online' | 'ai'
  loading: false,
  rooms: [],
  room: null, // active online duel room doc
  wagerMode: 'col', // 'col' | 'item'
  aiWagerMode: 'col',
  aiMyWager: { type: 'col', col: 200, item: null },
  aiOppWager: { type: 'col', col: 200, item: null },
  aiOppProfile: null,
  permissionError: false
};

export function initDuelUI(callbacks) {
  ctx = callbacks;
}

export function ensureDuelSave(charObj) {
  if (!charObj) return;
  if (typeof charObj.duelWins !== 'number') charObj.duelWins = 0;
  if (typeof charObj.duelLosses !== 'number') charObj.duelLosses = 0;
  if (typeof charObj.duelDraws !== 'number') charObj.duelDraws = 0;
}

export function getActiveDuelRoom() {
  return ui.room;
}

export function isDuelRoomActive() {
  return Boolean(ui.room);
}

function makeDuelId() {
  return 'duel_' + Math.random().toString(36).slice(2, 9) + Date.now().toString(36).slice(-4);
}

function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function sanitizeItemForNet(item) {
  if (!item) return null;
  return {
    uid: item.uid,
    slot: item.slot,
    weaponTypeId: item.weaponTypeId || null,
    element: item.element || 'none',
    rarityId: item.rarityId || 'common',
    floor: item.floor || 1,
    itemLevel: item.itemLevel || 1,
    setId: item.setId || 'f1_kobold',
    name: item.name || '장비',
    patk: item.patk || 0,
    matk: item.matk || 0,
    hp: item.hp || 0,
    def: item.def || 0,
    stats: item.stats ? { ...item.stats } : {},
    plus: item.plus || 0,
    pity: item.pity || 0,
    isStarter: Boolean(item.isStarter),
    locked: false,
    tradeable: true
  };
}

export function formatWagerShort(w) {
  if (!w) return '🤝 0 COL (친선)';
  if (w.type === 'item' && w.item) {
    const r = RARITIES[w.item.rarityId] || RARITIES.common;
    const plusStr = (w.item.plus || 0) > 0 ? `+${w.item.plus} ` : '';
    return `🎒 [${r.name}] ${plusStr}${w.item.name}`;
  }
  const c = Math.max(0, Math.floor(Number(w.col) || 0));
  return c > 0 ? `💰 ${c.toLocaleString()} COL` : '🤝 0 COL (친선전)';
}

function renderItemStatSummary(item) {
  if (!item) return '';
  const vals = ctx?.getEffectiveItemValues ? ctx.getEffectiveItemValues(item) : item;
  const parts = [];
  if (vals.patk > 0) parts.push(`물공 ${vals.patk}`);
  if (vals.matk > 0) parts.push(`마공 ${vals.matk}`);
  if (vals.hp > 0) parts.push(`HP +${vals.hp}`);
  if (vals.def > 0) parts.push(`방어 ${vals.def}`);
  const sub = Object.entries(item.stats || {})
    .map(([k, v]) => `${k.toUpperCase()}+${v}`)
    .slice(0, 3)
    .join(' ');
  return [parts.join(' · '), sub].filter(Boolean).join(' | ');
}

function renderWagerDetailCard(w) {
  if (!w || (w.type === 'col' && !(w.col > 0))) {
    return `<div class="duel-wager-display empty">🤝 친선전 (0 COL)</div>`;
  }
  if (w.type === 'col') {
    return `
      <div class="duel-wager-display col">
        <span class="duel-wager-ico">💰</span>
        <div>
          <strong>${Math.floor(w.col).toLocaleString()} COL</strong>
          <small>승리 시 상대에게 전액 지급</small>
        </div>
      </div>`;
  }
  if (w.type === 'item' && w.item) {
    const it = w.item;
    const r = RARITIES[it.rarityId] || RARITIES.common;
    const plusStr = (it.plus || 0) > 0 ? `+${it.plus} ` : '';
    const slotLabel = EQUIP_SLOTS[it.slot]?.label || SLOT_ITEM_SUFFIX[it.slot] || '장비';
    const wepImg = getWeaponIconPath(it);
    return `
      <div class="duel-wager-display item rarity-${it.rarityId || 'common'}">
        <div class="duel-item-row-flex">
          ${wepImg ? `<div class="duel-wep-thumb rarity-${it.rarityId || 'common'}"><img class="wep-icon-img duel" src="${wepImg}" alt="" /></div>` : ''}
          <div class="duel-item-body">
            <div class="duel-item-head">
              <span class="text-${it.rarityId || 'common'}">[${r.name}] ${plusStr}${escapeHtml(it.name)}</span>
              <span class="duel-item-lv">Lv.${it.itemLevel || 1} ${slotLabel}</span>
            </div>
            <div class="duel-item-stats">${escapeHtml(renderItemStatSummary(it))}</div>
          </div>
        </div>
      </div>`;
  }
  return `<div class="duel-wager-display empty">내기 미설정</div>`;
}

function validateMyWager(save, wager) {
  if (!save || !wager) return { ok: true };
  if (wager.type === 'col') {
    const amt = Math.max(0, Math.floor(Number(wager.col) || 0));
    if (amt > (save.col || 0)) {
      return { ok: false, reason: `보유 콜(${(save.col || 0).toLocaleString()} COL)이 부족합니다.` };
    }
    return { ok: true };
  }
  if (wager.type === 'item') {
    if (!wager.item || !wager.item.uid) return { ok: false, reason: '가방에서 걸 장비를 선택해 주세요.' };
    const bagItem = (save.bag || []).find((x) => x.uid === wager.item.uid);
    if (!bagItem) return { ok: false, reason: '선택한 장비가 가방에 없습니다.' };
    if (bagItem.locked) return { ok: false, reason: '잠긴 장비는 걸 수 없습니다. 인벤토리에서 잠금을 해제해 주세요.' };
    return { ok: true };
  }
  return { ok: true };
}

export function escrowMyDuelWager(save, wager) {
  if (!save || !wager) return { ok: true, escrowed: { type: 'col', col: 0, item: null } };
  const check = validateMyWager(save, wager);
  if (!check.ok) return { ok: false, reason: check.reason };

  if (wager.type === 'col') {
    const amt = Math.max(0, Math.floor(Number(wager.col) || 0));
    save.col = Math.max(0, (save.col || 0) - amt);
    return { ok: true, escrowed: { type: 'col', col: amt, item: null } };
  }
  if (wager.type === 'item' && wager.item) {
    const idx = (save.bag || []).findIndex((x) => x.uid === wager.item.uid);
    if (idx < 0) return { ok: false, reason: '선택한 장비가 가방에 없습니다.' };
    const [removed] = save.bag.splice(idx, 1);
    return { ok: true, escrowed: { type: 'item', col: 0, item: sanitizeItemForNet(removed) } };
  }
  return { ok: true, escrowed: { type: 'col', col: 0, item: null } };
}

export function settleDuelWagerOutcome(save, outcome, myEscrow, oppWager) {
  ensureDuelSave(save);
  const gainedLines = [];
  const lostLines = [];

  const grantWagerToMe = (w, labelPrefix) => {
    if (!w) return;
    if (w.type === 'col' && (w.col || 0) > 0) {
      const amt = Math.floor(w.col);
      save.col = (save.col || 0) + amt;
      gainedLines.push(`${labelPrefix} 💰 +${amt.toLocaleString()} COL`);
    } else if (w.type === 'item' && w.item) {
      const copy = sanitizeItemForNet(w.item);
      copy.uid = `duel_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
      copy.locked = false;
      save.bag.push(copy);
      const r = RARITIES[copy.rarityId] || RARITIES.common;
      const p = (copy.plus || 0) > 0 ? `+${copy.plus} ` : '';
      gainedLines.push(`${labelPrefix} 🎒 [${r.name}] ${p}${copy.name}`);
    }
  };

  if (outcome === 'win') {
    save.duelWins = (save.duelWins || 0) + 1;
    grantWagerToMe(myEscrow, '내 내기 회수:');
    grantWagerToMe(oppWager, '🏆 승리 전리품 획득:');
  } else if (outcome === 'draw') {
    save.duelDraws = (save.duelDraws || 0) + 1;
    grantWagerToMe(myEscrow, '🤝 무승부 반환:');
  } else {
    save.duelLosses = (save.duelLosses || 0) + 1;
    if (myEscrow?.type === 'col' && (myEscrow.col || 0) > 0) {
      lostLines.push(`💸 내기 상실: ${Math.floor(myEscrow.col).toLocaleString()} COL`);
    } else if (myEscrow?.type === 'item' && myEscrow.item) {
      const r = RARITIES[myEscrow.item.rarityId] || RARITIES.common;
      const p = (myEscrow.item.plus || 0) > 0 ? `+${myEscrow.item.plus} ` : '';
      lostLines.push(`💸 내기 상실: [${r.name}] ${p}${myEscrow.item.name}`);
    }
  }

  return { gainedLines, lostLines };
}

function buildMyMemberSnapshot(save) {
  const stats = ctx.getPlayerStats();
  const wep = save.equipped?.weapon;
  return {
    charId: save.id,
    name: save.name,
    gender: save.gender === 'female' ? 'female' : 'male',
    level: save.level || 1,
    cp: stats.combatPower || save.lastCp || 100,
    maxHp: stats.maxHp || 1000,
    weaponTypeId: wep?.weaponTypeId || 'sword_shield',
    weaponName: wep?.name || '기본 무기',
    wager: { type: 'col', col: 0, item: null },
    accepted: false,
    joinedAt: Date.now()
  };
}

const RANDOM_AI_DUEL_NAMES = [
  '검은별', '하늘검객', '은빛여명', '밤안개', '푸른바람', '붉은달빛',
  '서리칼날', '폭풍질주', '새벽빛', '황혼기사', '유성우', '천둥번개',
  '별빛검사', '여우비', '겨울바람', '그림자별', '백은기사', '푸른혜성',
  '달빛검객', '불꽃송곳니', '청풍명월', '초승달', '노을빛', '백야행',
  '바람칼날', '은하수', '적월기사', '검은혜성', '눈꽃송이', '창공의빛'
];
const RANDOM_AI_DUEL_WEAPONS = [
  'sword_shield', 'one_hand_sword', 'rapier', 'dagger',
  'greatsword', 'axe_mace', 'staff', 'dual_blades'
];

function ensureAiDuelOpponent(save) {
  const stats = ctx.getPlayerStats();
  const floor = Math.max(1, save.unlockedFloor || 1);
  const prevName = ui.aiOppProfile?.name || '';
  const namePool = RANDOM_AI_DUEL_NAMES.filter((n) => n !== prevName && n !== save?.name);
  const randName = namePool[Math.floor(Math.random() * namePool.length)] || '은빛여명';
  const randGender = Math.random() < 0.5 ? 'female' : 'male';
  const randWep = RANDOM_AI_DUEL_WEAPONS[Math.floor(Math.random() * RANDOM_AI_DUEL_WEAPONS.length)];

  ui.aiOppProfile = {
    charId: `ai_duel_${Date.now()}`,
    name: randName,
    gender: randGender,
    level: save.level || 1,
    cp: Math.round((stats.combatPower || 150) * (0.94 + Math.random() * 0.12)),
    maxHp: Math.round((stats.maxHp || 1000) * 1.05),
    patk: Math.round(Math.max(stats.patk || 50, stats.matk || 50) * 0.92),
    def: Math.round((stats.def || 20) * 0.9),
    weaponTypeId: randWep,
    floor
  };
  syncAiOpponentWager(save);
}

function syncAiOpponentWager(save) {
  const floor = Math.max(1, save.unlockedFloor || 1);
  if (ui.aiMyWager?.type === 'item' && ui.aiMyWager.item && ctx?.generateLootItem) {
    const oppItem = ctx.generateLootItem({
      floorNum: Math.max(1, ui.aiMyWager.item.floor || floor),
      jobId: 'adventurer',
      forcedRarity: ui.aiMyWager.item.rarityId || 'common',
      forcedLevel: ui.aiMyWager.item.itemLevel || Math.max(1, save.level || 1)
    });
    if ((ui.aiMyWager.item.plus || 0) > 0) {
      oppItem.plus = Math.min(10, Math.max(0, (ui.aiMyWager.item.plus || 0) - (Math.random() < 0.4 ? 1 : 0)));
    }
    ui.aiOppWager = { type: 'item', col: 0, item: sanitizeItemForNet(oppItem) };
  } else {
    const amt = Math.max(0, Math.floor(Number(ui.aiMyWager?.col) || 0));
    ui.aiOppWager = { type: 'col', col: amt, item: null };
  }
}

function detachDuelSubscription() {
  if (unsubDuel) {
    try { unsubDuel(); } catch {}
    unsubDuel = null;
  }
  duelNet.stopSession();
}

export function resetDuelNetCombatCounters() {
  myDuelActionSeq = 0;
  myDuelLastAction = { type: null, variant: 0 };
  myPvpHitSeq = 0;
  myRecentPvpHits = [];
  lastReceivedOppHitSeq = 0;
  duelNet.resetCombatCounters();
}

export function recordMyDuelAction(type, variant = 0) {
  myDuelActionSeq++;
  myDuelLastAction = { type, variant };
}

export function queueMyDuelHitToOpponent({ dmg, crit = false, elem = 'none', skillName = '' }) {
  myPvpHitSeq++;
  myRecentPvpHits.push({
    seq: myPvpHitSeq,
    dmg: Math.max(1, Math.round(dmg)),
    crit: Boolean(crit),
    elem: elem || 'none',
    sk: skillName || ''
  });
  if (myRecentPvpHits.length > 6) myRecentPvpHits.shift();
}

export function syncDuelFramePacket(save, player, vx = 0, vz = 0, extra = {}, force = false) {
  if (!ui.room || !save || !player) return;
  if (Object.keys(ui.room.members || {}).length < 2) return;

  duelNet.sendMyState({
    id: save.id,
    nm: save.name,
    g: save.gender === 'female' ? 'female' : 'male',
    wep: save.equipped?.weapon?.weaponTypeId || 'sword_shield',
    m: 'duel',
    x: Number(player.x.toFixed(2)),
    z: Number(player.z.toFixed(2)),
    vx: Number(vx.toFixed(2)),
    vz: Number(vz.toFixed(2)),
    r: Number(player.rotY.toFixed(2)),
    hp: Math.max(0, Math.round(player.hp)),
    mhp: Math.max(1, Math.round(player.maxHp)),
    sh: Math.max(0, Math.round(player.shield || 0)),
    inv: (player.invulnTimer || 0) > 0,
    aSeq: myDuelActionSeq,
    aT: myDuelLastAction.type,
    aV: myDuelLastAction.variant,
    pHits: myRecentPvpHits,
    forfeit: Boolean(extra.forfeit)
  }, force);
}

function subscribeToDuelRoom(roomId) {
  detachDuelSubscription();
  if (!roomId) return;
  unsubDuel = subscribePartyRoom(
    roomId,
    (room) => {
      const save = ctx?.getSave();
      if (!room || !save || !room.members || !room.members[save.id]) {
        const wasInCombat = ctx?.isInDuelCombat?.();
        ui.room = null;
        detachDuelSubscription();
        if (wasInCombat && ctx?.onDuelOpponentLeft) {
          ctx.onDuelOpponentLeft();
        }
        renderDuelModal();
        return;
      }

      ui.room = room;

      duelNet.syncRoom(room, save.id, {
        writeRoomPatch: (rid, patch) => updatePartyRoom(rid, patch),
        onPeerState: (remote) => {
          if (!remote || remote.id === save.id) return;
          if (ctx?.onDuelPeerState) ctx.onDuelPeerState(remote);
          if (Array.isArray(remote.pHits) && ctx?.onDuelIncomingHit) {
            let maxSeq = lastReceivedOppHitSeq;
            remote.pHits.forEach((h) => {
              if (h && h.seq > lastReceivedOppHitSeq) {
                if (h.seq > maxSeq) maxSeq = h.seq;
                ctx.onDuelIncomingHit(h);
              }
            });
            lastReceivedOppHitSeq = maxSeq;
          }
          if (remote.forfeit && ctx?.onDuelOpponentLeft) {
            ctx.onDuelOpponentLeft();
          }
        }
      });

      const memberList = Object.values(room.members || {});
      const me = room.members[save.id];
      const opp = memberList.find((m) => m.charId !== save.id) || null;

      if (!opp && ctx?.isInDuelCombat?.()) {
        ctx.onDuelOpponentLeft();
        return;
      }

      if (
        room.status === 'waiting' &&
        room.hostCharId === save.id &&
        me && opp &&
        me.accepted && opp.accepted &&
        !isLaunchingNow
      ) {
        isLaunchingNow = true;
        const matchId = `dm_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
        updatePartyRoom(room.id, {
          status: 'fighting',
          matchId,
          startedAt: Date.now()
        }).catch(() => {}).finally(() => {
          isLaunchingNow = false;
        });
      }

      if (
        room.status === 'fighting' &&
        room.matchId &&
        room.matchId !== lastStartedMatchId &&
        me && opp
      ) {
        lastStartedMatchId = room.matchId;
        if (ctx?.onLaunchDuelMatch) {
          ctx.onLaunchDuelMatch({
            isAi: false,
            roomId: room.id,
            matchId: room.matchId,
            isHost: room.hostCharId === save.id,
            myWager: me.wager || { type: 'col', col: 0, item: null },
            oppWager: opp.wager || { type: 'col', col: 0, item: null },
            opponent: {
              charId: opp.charId,
              name: opp.name,
              gender: opp.gender || 'male',
              level: opp.level || 1,
              cp: opp.cp || 100,
              maxHp: opp.maxHp || 1000,
              weaponTypeId: opp.weaponTypeId || 'sword_shield'
            }
          });
        }
      }

      if (!document.getElementById('modal-duel')?.classList.contains('hidden')) {
        renderDuelModal();
      }
    },
    (err) => {
      console.warn('[Duel] subscribe error:', err);
    }
  );
}

export async function leaveOnlineDuelRoom(forfeit = false) {
  const room = ui.room;
  const save = ctx?.getSave();
  if (!room || !save) {
    ui.room = null;
    detachDuelSubscription();
    return;
  }

  if (forfeit) {
    try {
      syncDuelFramePacket(save, { x: 0, z: 0, rotY: 0, hp: 0, maxHp: 1, shield: 0 }, 0, 0, { forfeit: true }, true);
    } catch {}
  }

  const rid = room.id;
  const isHost = room.hostCharId === save.id;
  const others = Object.keys(room.members || {}).filter((id) => id !== save.id);

  ui.room = null;
  detachDuelSubscription();

  try {
    if (others.length === 0 || (isHost && room.status === 'waiting')) {
      await deletePartyRoom(rid);
    } else {
      const patch = {
        [`members.${save.id}`]: guildDeleteField(),
        [`live.${save.id}`]: guildDeleteField()
      };
      if (isHost && others[0]) {
        patch.hostCharId = others[0];
        patch[`members.${others[0]}.accepted`] = false;
      } else if (others[0] && room.status === 'waiting') {
        patch[`members.${others[0]}.accepted`] = false;
      }
      if (room.status === 'waiting') patch.status = 'waiting';
      await updatePartyRoom(rid, patch);
    }
  } catch (err) {
    console.warn('[Duel] leave room cleanup error:', err);
  }
}

export async function cleanupFinishedOnlineDuelRoom() {
  const room = ui.room;
  const save = ctx?.getSave();
  if (!room || !save) {
    ui.room = null;
    detachDuelSubscription();
    return;
  }
  const rid = room.id;
  const isHost = room.hostCharId === save.id;
  ui.room = null;
  detachDuelSubscription();
  if (isHost) {
    try { await deletePartyRoom(rid); } catch {}
  }
}

async function refreshDuelRooms() {
  const cs = getCloudStatus();
  if (cs.status !== 'online') {
    ui.rooms = [];
    return;
  }
  try {
    ui.permissionError = false;
    const all = await listPartyRooms(40);
    const now = Date.now();
    ui.rooms = all.filter((r) => {
      if (r.kind !== 'duel') return false;
      if (r.status !== 'waiting') return false;
      const mCount = Object.keys(r.members || {}).length;
      if (mCount <= 0 || mCount >= 2) return false;
      if (r.updatedAt && now - r.updatedAt > DUEL_STALE_MS) return false;
      return true;
    });
  } catch (err) {
    console.warn('[Duel] list rooms error:', err);
    const code = String(err?.code || '');
    if (code.includes('permission-denied')) ui.permissionError = true;
    ui.rooms = [];
  }
}

export async function openDuelModal() {
  if (!ctx) return;
  const save = ctx.getSave();
  if (!save) return;
  ensureDuelSave(save);
  if (!ui.aiOppProfile) ensureAiDuelOpponent(save);

  const modal = document.getElementById('modal-duel');
  if (modal) modal.classList.remove('hidden');

  ui.loading = true;
  renderDuelModal();
  await refreshDuelRooms();
  ui.loading = false;
  renderDuelModal();
}

function renderWagerPickerPanel(save, currentWager, modeKey) {
  const curMode = modeKey === 'item' ? 'item' : 'col';
  const curCol = currentWager?.type === 'col' ? (currentWager.col || 0) : 0;
  const curItemUid = currentWager?.type === 'item' ? currentWager.item?.uid : null;
  const bagItems = (save.bag || []).slice();

  return `
    <div class="duel-wager-editor">
      <div class="duel-wager-mode-tabs">
        <button type="button" class="duel-tab-pill ${curMode === 'col' ? 'active' : ''}" data-dwmode="col">💰 콜(돈) 걸기</button>
        <button type="button" class="duel-tab-pill ${curMode === 'item' ? 'active' : ''}" data-dwmode="item">🎒 가방 장비 걸기 (${bagItems.length})</button>
      </div>

      ${curMode === 'col' ? `
        <div class="duel-col-box">
          <div class="duel-col-bal">보유 콜: <strong>${(save.col || 0).toLocaleString()} COL</strong></div>
          <div class="duel-col-input-row">
            <input type="number" id="duel-col-input" min="0" max="${save.col || 0}" step="50" value="${curCol}" placeholder="걸 콜 금액" />
            <button type="button" class="sao-btn cyan" id="btn-duel-apply-col">내기 적용</button>
          </div>
          <div class="duel-col-presets">
            ${DUEL_COL_PRESETS.map((amt) => `
              <button type="button" class="duel-preset-btn" data-dcol="${amt}">${amt === 0 ? '친선(0)' : amt.toLocaleString()}</button>
            `).join('')}
            <button type="button" class="duel-preset-btn allin" data-dcol="${save.col || 0}">전액</button>
          </div>
        </div>
      ` : `
        <div class="duel-bag-picker">
          ${bagItems.length === 0
            ? `<div class="duel-empty-tip">가방에 걸 수 있는 장비가 없습니다. 던전에서 장비를 획득해 오세요!</div>`
            : bagItems.map((it) => {
                const r = RARITIES[it.rarityId] || RARITIES.common;
                const plusStr = (it.plus || 0) > 0 ? `+${it.plus} ` : '';
                const isSel = it.uid === curItemUid;
                const isLocked = Boolean(it.locked);
                const wepImg = getWeaponIconPath(it);
                return `
                  <button type="button" class="duel-bag-item ${isSel ? 'selected' : ''} ${isLocked ? 'locked' : ''}" data-duid="${it.uid}" ${isLocked ? 'disabled' : ''}>
                    <div class="duel-item-row-flex">
                      ${wepImg ? `<div class="duel-wep-thumb sm rarity-${it.rarityId || 'common'}"><img class="wep-icon-img duel" src="${wepImg}" alt="" /></div>` : ''}
                      <div class="duel-item-body">
                        <div class="duel-bag-item-top">
                          <span class="text-${it.rarityId || 'common'}" style="font-weight:800">[${r.name}] ${plusStr}${escapeHtml(it.name)}</span>
                          <span class="duel-bag-tag">${isLocked ? '🔐 잠금' : (isSel ? '✅ 선택됨' : `Lv.${it.itemLevel || 1}`)}</span>
                        </div>
                        <div class="duel-bag-item-sub">${escapeHtml(renderItemStatSummary(it))}</div>
                      </div>
                    </div>
                  </button>`;
              }).join('')
          }
        </div>
      `}
    </div>`;
}

function renderOnlineWagerRoom(save, room) {
  const members = Object.values(room.members || {});
  const me = room.members[save.id];
  const opp = members.find((m) => m.charId !== save.id) || null;
  const myAccepted = Boolean(me?.accepted);
  const oppAccepted = Boolean(opp?.accepted);
  const myCheck = validateMyWager(save, me?.wager);

  return `
    <div class="duel-room-wrap">
      <div class="duel-room-banner">
        <span>⚔️ 1:1 온라인 결투 대기실</span>
        <button type="button" class="mini-pill-btn danger" id="btn-duel-leave-room">🚪 방 나가기</button>
      </div>

      <div class="duel-vs-grid">
        <div class="duel-fighter-card me ${myAccepted ? 'accepted' : ''}">
          <div class="duel-fighter-head">
            <span class="duel-role-tag me">나 (ME)</span>
            <span class="duel-acc-pill ${myAccepted ? 'on' : ''}">${myAccepted ? '✅ 수락 완료' : '⏳ 대기중'}</span>
          </div>
          <h4>${escapeHtml(me?.name || save.name)} <small>Lv.${me?.level || save.level}</small></h4>
          <div class="duel-fighter-meta">${WEAPON_TYPES[me?.weaponTypeId]?.icon || '⚔️'} ${WEAPON_TYPES[me?.weaponTypeId]?.shortName || '무기'} · 전투력 ${(me?.cp || 0).toLocaleString()}</div>
          <div class="duel-stake-label">내가 건 내기</div>
          ${renderWagerDetailCard(me?.wager)}
        </div>

        <div class="duel-vs-badge">VS</div>

        <div class="duel-fighter-card opp ${oppAccepted ? 'accepted' : ''}">
          ${opp ? `
            <div class="duel-fighter-head">
              <span class="duel-role-tag opp">상대방</span>
              <span class="duel-acc-pill ${oppAccepted ? 'on' : ''}">${oppAccepted ? '✅ 수락 완료' : '⏳ 대기중'}</span>
            </div>
            <h4>${escapeHtml(opp.name)} <small>Lv.${opp.level || 1}</small></h4>
            <div class="duel-fighter-meta">${WEAPON_TYPES[opp.weaponTypeId]?.icon || '⚔️'} ${WEAPON_TYPES[opp.weaponTypeId]?.shortName || '무기'} · 전투력 ${(opp.cp || 0).toLocaleString()}</div>
            <div class="duel-stake-label">상대가 건 내기</div>
            ${renderWagerDetailCard(opp.wager)}
          ` : `
            <div class="duel-waiting-opp">
              <div class="duel-spinner">⚔️</div>
              <strong>상대방 입장 대기 중...</strong>
              <small>다른 유저가 결투장 목록에서 참가하면 서로 건 내기를 확인하고 결투를 시작할 수 있습니다.</small>
            </div>
          `}
        </div>
      </div>

      ${renderWagerPickerPanel(save, me?.wager, ui.wagerMode)}

      <div class="duel-rule-strip">
        ⏱️ 제한시간 60초 · 🚫 포션 사용 불가 · 💥 3·2·1 후 시작 · 🏆 KO 또는 남은 HP 많은 쪽이 상대 내기 획득 (내기 변경 시 양쪽 수락 자동 초기화)
      </div>

      <div class="duel-accept-bar">
        ${!myCheck.ok ? `<div class="duel-warn-text">⚠️ ${escapeHtml(myCheck.reason)}</div>` : ''}
        <button type="button" id="btn-duel-toggle-accept" class="sao-btn ${myAccepted ? 'orange' : 'cyan'} full" ${(!opp || !myCheck.ok) ? 'disabled' : ''}>
          ${!opp
            ? '⏳ 상대방 입장 대기중...'
            : myAccepted
              ? (oppAccepted ? '🔥 양쪽 수락 완료! 결투장 입장중...' : '↩️ 수락 취소 (상대방 수락 대기중)')
              : '✅ 상대 내기 확인 완료 — 결투 수락!'}
        </button>
      </div>
    </div>`;
}

function renderAiWagerRoom(save) {
  if (!ui.aiOppProfile) ensureAiDuelOpponent(save);
  const stats = ctx.getPlayerStats();
  const opp = ui.aiOppProfile;
  const myCheck = validateMyWager(save, ui.aiMyWager);

  return `
    <div class="duel-room-wrap">
      <div class="duel-room-banner ai">
        <span>🤖 AI 1:1 실전 결투 (내기 &amp; 전리품 실제 적용!)</span>
        <button type="button" class="mini-pill-btn" id="btn-duel-reroll-ai">🔄 상대 변경</button>
      </div>

      <div class="duel-vs-grid">
        <div class="duel-fighter-card me">
          <div class="duel-fighter-head">
            <span class="duel-role-tag me">나 (ME)</span>
            <span class="duel-acc-pill">⏳ 수락 전</span>
          </div>
          <h4>${escapeHtml(save.name)} <small>Lv.${save.level || 1}</small></h4>
          <div class="duel-fighter-meta">${stats.wepType.icon} ${stats.wepType.shortName} · 전투력 ${(stats.combatPower || 0).toLocaleString()}</div>
          <div class="duel-stake-label">내가 건 내기</div>
          ${renderWagerDetailCard(ui.aiMyWager)}
        </div>

        <div class="duel-vs-badge">VS</div>

        <div class="duel-fighter-card opp accepted">
          <div class="duel-fighter-head">
            <span class="duel-role-tag opp">AI 도전자</span>
            <span class="duel-acc-pill on">✅ 수락 완료</span>
          </div>
          <h4>${escapeHtml(opp.name)} <small>Lv.${opp.level}</small></h4>
          <div class="duel-fighter-meta">${WEAPON_TYPES[opp.weaponTypeId]?.icon || '⚔️'} ${WEAPON_TYPES[opp.weaponTypeId]?.shortName || '무기'} · 전투력 ${opp.cp.toLocaleString()}</div>
          <div class="duel-stake-label">상대가 건 내기 (승리 시 획득)</div>
          ${renderWagerDetailCard(ui.aiOppWager)}
        </div>
      </div>

      ${renderWagerPickerPanel(save, ui.aiMyWager, ui.aiWagerMode)}

      <div class="duel-rule-strip">
        ⏱️ 제한시간 60초 · 🚫 포션 사용 불가 · 💥 입장 후 3·2·1 카운트다운 · 🏆 승리 시 상대 내기 획득 / 패배 시 내 내기 상실
      </div>

      <div class="duel-accept-bar">
        ${!myCheck.ok ? `<div class="duel-warn-text">⚠️ ${escapeHtml(myCheck.reason)}</div>` : ''}
        <button type="button" id="btn-duel-start-ai" class="sao-btn orange full" ${!myCheck.ok ? 'disabled' : ''}>
          ⚔️ 서로 수락 완료 — 결투장 입장 (3 · 2 · 1)
        </button>
      </div>
    </div>`;
}

export function renderDuelModal() {
  const root = document.getElementById('duel-root');
  if (!root || !ctx) return;
  const save = ctx.getSave();
  if (!save) return;
  ensureDuelSave(save);

  if (ui.room && ui.room.members && ui.room.members[save.id]) {
    root.innerHTML = renderOnlineWagerRoom(save, ui.room);
    bindOnlineRoomEvents(save);
    return;
  }

  const cs = getCloudStatus();
  const isOnline = cs.status === 'online';

  root.innerHTML = `
    <div class="duel-record-bar">
      <span>🏆 내 결투 전적: <strong>${save.duelWins || 0}승</strong> ${save.duelLosses || 0}패 ${save.duelDraws || 0}무</span>
      <span>💰 보유 ${(save.col || 0).toLocaleString()} COL</span>
    </div>

    <div class="inv-tabs" style="grid-template-columns:1fr 1fr;margin-bottom:8px">
      <button type="button" class="duel-main-tab ${ui.tab === 'online' ? 'active' : ''}" data-dtab="online">🌐 온라인 1:1 결투방</button>
      <button type="button" class="duel-main-tab ${ui.tab === 'ai' ? 'active' : ''}" data-dtab="ai">🤖 AI 결투 (즉시 체험)</button>
    </div>

    ${ui.tab === 'ai' ? renderAiWagerRoom(save) : `
      <div class="duel-lobby-actions">
        <button type="button" id="btn-duel-create-room" class="sao-btn orange" ${!isOnline ? 'disabled' : ''}>➕ 1:1 결투방 만들기</button>
        <button type="button" id="btn-duel-refresh" class="mini-pill-btn">🔄 새로고침</button>
      </div>

      ${!isOnline ? `<div class="duel-empty-tip">☁️ 온라인 서버 연결 중입니다. 잠시 후 새로고침하거나 [🤖 AI 결투] 탭에서 바로 즐겨보세요!</div>` : ''}
      ${ui.permissionError ? `<div class="duel-warn-text">🔒 Firebase Firestore 규칙에서 parties 읽기/쓰기를 허용해 주세요.</div>` : ''}

      <div class="duel-room-list">
        ${ui.loading
          ? `<div class="duel-empty-tip">결투방 목록을 불러오는 중...</div>`
          : ui.rooms.length === 0
            ? `<div class="duel-empty-tip">현재 대기 중인 1:1 결투방이 없습니다.<br/><strong>[➕ 1:1 결투방 만들기]</strong>로 상대방을 기다리거나, <strong>[🤖 AI 결투]</strong>로 즉시 내기 대결을 해보세요!</div>`
            : ui.rooms.map((r) => {
                const host = r.members?.[r.hostCharId] || Object.values(r.members || {})[0];
                const wt = WEAPON_TYPES[host?.weaponTypeId] || WEAPON_TYPES.sword_shield;
                return `
                  <div class="duel-list-card">
                    <div class="duel-list-info">
                      <h4>${wt.icon} ${escapeHtml(host?.name || '도전자')} <span class="class-badge">Lv.${host?.level || 1}</span></h4>
                      <p>전투력 ${(host?.cp || 0).toLocaleString()} · 내기: <strong>${escapeHtml(formatWagerShort(host?.wager))}</strong></p>
                    </div>
                    <button type="button" class="sao-btn cyan btn-duel-join" data-rid="${r.id}">도전 참가</button>
                  </div>`;
              }).join('')
        }
      </div>
    `}
  `;

  bindLobbyEvents(save);
}

function bindLobbyEvents(save) {
  const root = document.getElementById('duel-root');
  if (!root) return;

  root.querySelectorAll('[data-dtab]').forEach((btn) => {
    btn.addEventListener('click', () => {
      ui.tab = btn.dataset.dtab;
      renderDuelModal();
    });
  });

  const btnRefresh = document.getElementById('btn-duel-refresh');
  if (btnRefresh) {
    btnRefresh.addEventListener('click', async () => {
      ui.loading = true;
      renderDuelModal();
      await refreshDuelRooms();
      ui.loading = false;
      renderDuelModal();
    });
  }

  const btnCreate = document.getElementById('btn-duel-create-room');
  if (btnCreate) {
    btnCreate.addEventListener('click', async () => {
      try {
        const rid = makeDuelId();
        const mySnap = buildMyMemberSnapshot(save);
        await createPartyRoom(rid, {
          kind: 'duel',
          status: 'waiting',
          hostCharId: save.id,
          title: `${save.name}의 1:1 결투`,
          members: { [save.id]: mySnap },
          matchId: null,
          createdAt: Date.now()
        });
        ui.wagerMode = 'col';
        subscribeToDuelRoom(rid);
        ctx.showToast('⚔️ 1:1 결투방을 생성했습니다! 내기를 설정하고 상대를 기다리세요.');
      } catch (err) {
        console.warn('[Duel] create room failed:', err);
        ctx.showToast('결투방 생성에 실패했습니다. 네트워크 상태를 확인해 주세요.');
      }
    });
  }

  root.querySelectorAll('.btn-duel-join').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const rid = btn.dataset.rid;
      try {
        const room = await fetchPartyRoom(rid);
        if (!room || room.kind !== 'duel' || room.status !== 'waiting') {
          ctx.showToast('이미 시작되었거나 사라진 결투방입니다.');
          await refreshDuelRooms();
          renderDuelModal();
          return;
        }
        const mIds = Object.keys(room.members || {});
        if (mIds.length >= 2 && !room.members[save.id]) {
          ctx.showToast('이미 다른 유저가 참가한 결투방입니다.');
          await refreshDuelRooms();
          renderDuelModal();
          return;
        }
        const mySnap = buildMyMemberSnapshot(save);
        const patch = {
          [`members.${save.id}`]: mySnap
        };
        if (room.hostCharId && room.members[room.hostCharId]) {
          patch[`members.${room.hostCharId}.accepted`] = false;
        }
        await updatePartyRoom(rid, patch);
        ui.wagerMode = 'col';
        subscribeToDuelRoom(rid);
        ctx.showToast('⚔️ 결투방에 참가했습니다! 서로 내기를 걸고 수락하세요.');
      } catch (err) {
        console.warn('[Duel] join error:', err);
        ctx.showToast('결투방 참가에 실패했습니다.');
      }
    });
  });

  if (ui.tab === 'ai') {
    const btnReroll = document.getElementById('btn-duel-reroll-ai');
    if (btnReroll) {
      btnReroll.addEventListener('click', () => {
        ensureAiDuelOpponent(save);
        renderDuelModal();
      });
    }

    bindWagerPickerEvents(save, (nextWager) => {
      ui.aiMyWager = nextWager;
      syncAiOpponentWager(save);
      renderDuelModal();
    }, (nextMode) => {
      ui.aiWagerMode = nextMode;
      renderDuelModal();
    });

    const btnStartAi = document.getElementById('btn-duel-start-ai');
    if (btnStartAi) {
      btnStartAi.addEventListener('click', () => {
        const chk = validateMyWager(save, ui.aiMyWager);
        if (!chk.ok) return ctx.showToast(`⚠️ ${chk.reason}`);
        if (ctx?.onLaunchDuelMatch) {
          ctx.onLaunchDuelMatch({
            isAi: true,
            roomId: null,
            matchId: `ai_${Date.now()}`,
            isHost: true,
            myWager: ui.aiMyWager,
            oppWager: ui.aiOppWager,
            opponent: { ...ui.aiOppProfile }
          });
        }
      });
    }
  }
}

function bindWagerPickerEvents(save, onSelectWager, onChangeMode) {
  const root = document.getElementById('duel-root');
  if (!root) return;

  root.querySelectorAll('[data-dwmode]').forEach((btn) => {
    btn.addEventListener('click', () => onChangeMode(btn.dataset.dwmode));
  });

  const colInp = document.getElementById('duel-col-input');
  const applyColBtn = document.getElementById('btn-duel-apply-col');
  if (applyColBtn && colInp) {
    applyColBtn.addEventListener('click', () => {
      const val = Math.max(0, Math.min(save.col || 0, Math.floor(Number(colInp.value) || 0)));
      onSelectWager({ type: 'col', col: val, item: null });
    });
  }

  root.querySelectorAll('[data-dcol]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const val = Math.max(0, Math.min(save.col || 0, Math.floor(Number(btn.dataset.dcol) || 0)));
      onSelectWager({ type: 'col', col: val, item: null });
    });
  });

  root.querySelectorAll('.duel-bag-item[data-duid]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const item = (save.bag || []).find((x) => x.uid === btn.dataset.duid);
      if (!item) return;
      if (item.locked) return ctx.showToast('🔐 잠긴 장비는 걸 수 없습니다.');
      onSelectWager({ type: 'item', col: 0, item: sanitizeItemForNet(item) });
    });
  });
}

function bindOnlineRoomEvents(save) {
  const room = ui.room;
  if (!room) return;

  const btnLeave = document.getElementById('btn-duel-leave-room');
  if (btnLeave) {
    btnLeave.addEventListener('click', async () => {
      await leaveOnlineDuelRoom(false);
      await refreshDuelRooms();
      renderDuelModal();
      ctx.showToast('결투방에서 나왔습니다.');
    });
  }

  bindWagerPickerEvents(
    save,
    async (nextWager) => {
      if (!ui.room) return;
      const patch = {
        [`members.${save.id}.wager`]: nextWager
      };
      // Anti-scam: reset BOTH players' accepted status whenever any wager changes!
      Object.keys(ui.room.members || {}).forEach((cid) => {
        patch[`members.${cid}.accepted`] = false;
      });
      try {
        await updatePartyRoom(ui.room.id, patch);
        ctx.showToast(`내기 변경: ${formatWagerShort(nextWager)} (양쪽 수락 초기화됨)`);
      } catch (err) {
        console.warn('[Duel] wager update failed:', err);
      }
    },
    (nextMode) => {
      ui.wagerMode = nextMode;
      renderDuelModal();
    }
  );

  const btnAccept = document.getElementById('btn-duel-toggle-accept');
  if (btnAccept) {
    btnAccept.addEventListener('click', async () => {
      if (!ui.room) return;
      const me = ui.room.members?.[save.id];
      if (!me) return;
      const nextVal = !Boolean(me.accepted);
      if (nextVal) {
        const chk = validateMyWager(save, me.wager);
        if (!chk.ok) return ctx.showToast(`⚠️ ${chk.reason}`);
      }
      try {
        await updatePartyRoom(ui.room.id, {
          [`members.${save.id}.accepted`]: nextVal
        });
      } catch (err) {
        console.warn('[Duel] accept toggle failed:', err);
      }
    });
  }
}
