import * as THREE from 'three';
import {
  JOB_CLASSES,
  RARITIES,
  RARITY_ORDER,
  DROP_RATES_BY_TIER,
  getDropRateTierForFloor,
  STAT_DEFS,
  EQUIP_SLOTS,
  SLOT_BASE_STATS,
  SLOT_ITEM_SUFFIX,
  SKILLS,
  WEAPON_TYPES,
  GEAR_SETS,
  FLOORS,
  PATCH_NOTES
} from './data.js';
import { createHeroMesh, createBossMesh, createTotemMesh } from './models.js';

// --- Helpers ---
function uid(prefix = 'it') {
  return prefix + '_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 7);
}

function formatStatBadges(obj) {
  if (!obj) return '';
  const labels = { str: '힘', vit: '활력', agi: '민첩', dex: '재주', res: '수완', wil: '의지' };
  return Object.entries(obj).filter(([, v]) => v > 0).map(([k, v]) => `${labels[k]}+${v}`).join(' · ');
}

function rollRarity(floorNum) {
  const tierKey = getDropRateTierForFloor(floorNum);
  const rates = DROP_RATES_BY_TIER[tierKey].rates;
  const r = Math.random() * 100;
  let acc = 0;
  for (const key of RARITY_ORDER) {
    acc += rates[key] || 0;
    if (r < acc) return key;
  }
  return 'common';
}

function generateLootItem({ floorNum, jobId = 'warrior', forcedSlot = null, forcedWeaponType = null, forcedRarity = null, forcedSetId = null }) {
  const floorData = FLOORS.find((f) => f.floor === floorNum) || FLOORS[0];
  const job = JOB_CLASSES[jobId] || JOB_CLASSES.warrior;
  const rarityId = forcedRarity || rollRarity(floorNum);
  const rarity = RARITIES[rarityId];
  const floorScale = 1 + (floorNum - 1) * 0.42;

  const slotPool = ['weapon', 'chest', 'legs', 'boots', 'cloak', 'necklace', 'accessory'];
  const slot = forcedSlot || slotPool[Math.floor(Math.random() * slotPool.length)];
  const setId =
    forcedSetId ||
    (floorData.dropSets && floorData.dropSets.length > 0
      ? floorData.dropSets[Math.floor(Math.random() * floorData.dropSets.length)]
      : 'f1_kobold');
  const setObj = GEAR_SETS[setId];

  const stats = {};
  const allStatKeys = ['str', 'vit', 'agi', 'dex', 'res', 'wil'];
  const pickStat = (preferredList) => {
    if (preferredList && preferredList.length > 0 && Math.random() < 0.72) {
      return preferredList[Math.floor(Math.random() * preferredList.length)];
    }
    return allStatKeys[Math.floor(Math.random() * allStatKeys.length)];
  };

  if (slot === 'weapon') {
    const wepPool = job.allowedWeapons || Object.keys(WEAPON_TYPES);
    const wTypeId = forcedWeaponType || wepPool[Math.floor(Math.random() * wepPool.length)];
    const wt = WEAPON_TYPES[wTypeId];

    const patk = Math.round(wt.basePatk * floorScale * rarity.mult * (0.94 + Math.random() * 0.12));
    const matk = Math.round(wt.baseMatk * floorScale * rarity.mult * (0.94 + Math.random() * 0.12));
    const def = Math.round((wt.defBonus || 0) * floorScale * rarity.mult);

    const numSubs = Math.max(1, rarity.subStats);
    for (let i = 0; i < numSubs; i++) {
      const k = pickStat(wt.mainStats);
      stats[k] = (stats[k] || 0) + Math.max(1, Math.round((2 + floorNum * 1.6) * rarity.mult));
    }

    return {
      uid: uid('wp'), slot: 'weapon', weaponTypeId: wTypeId, rarityId, floor: floorNum, setId,
      name: `${setObj.name} ${wt.shortName}`, patk, matk, hp: 0, def, stats, plus: 0, pity: 0
    };
  } else {
    const base = SLOT_BASE_STATS[slot];
    const hp = Math.round(base.hp * floorScale * rarity.mult * (0.94 + Math.random() * 0.12));
    const def = Math.round(base.def * floorScale * rarity.mult * (0.94 + Math.random() * 0.12));

    const numSubs = Math.max(1, rarity.subStats);
    for (let i = 0; i < numSubs; i++) {
      const k = pickStat(setObj.statBias);
      stats[k] = (stats[k] || 0) + Math.max(1, Math.round((2 + floorNum * 1.5) * rarity.mult));
    }

    return {
      uid: uid('gr'), slot, rarityId, floor: floorNum, setId,
      name: `${setObj.name} ${SLOT_ITEM_SUFFIX[slot]}`, patk: 0, matk: 0, hp, def, stats, plus: 0, pity: 0
    };
  }
}

function getEffectiveItemValues(item) {
  if (!item) return { patk: 0, matk: 0, hp: 0, def: 0 };
  const enhanceMult = 1 + (item.plus || 0) * 0.12;
  if (item.slot === 'weapon') {
    const wt = WEAPON_TYPES[item.weaponTypeId];
    const flatAdd = (item.plus || 0) * 6;
    return {
      patk: Math.round(item.patk * enhanceMult + (wt.dmgType === 'phys' ? flatAdd : 0)),
      matk: Math.round(item.matk * enhanceMult + (wt.dmgType === 'mag' ? flatAdd : 0)),
      hp: 0,
      def: Math.round((item.def || 0) * enhanceMult)
    };
  }
  return {
    patk: 0, matk: 0,
    hp: Math.round((item.hp || 0) * enhanceMult + (item.plus || 0) * 18),
    def: Math.round((item.def || 0) * enhanceMult + (item.plus || 0) * 2)
  };
}

// --- Multi-Character Account Save Store (Max 3 Slots) ---
const ACCOUNT_KEY = 'aincrad_raid_account_v5';

function createCharacterData(name, jobId) {
  const job = JOB_CLASSES[jobId] || JOB_CLASSES.warrior;
  const starterWeapon = generateLootItem({
    floorNum: 1, jobId, forcedSlot: 'weapon',
    forcedWeaponType: job.starterWeapon, forcedRarity: 'common', forcedSetId: job.starterSet
  });
  const starterChest = generateLootItem({
    floorNum: 1, jobId, forcedSlot: 'chest', forcedRarity: 'shabby', forcedSetId: job.starterSet
  });
  const starterLegs = generateLootItem({
    floorNum: 1, jobId, forcedSlot: 'legs', forcedRarity: 'shabby', forcedSetId: job.starterSet
  });

  // Give secondary job weapon (shabby) in bag so player can test weapon-skill swapping right away
  const bag = [];
  if (job.allowedWeapons.length > 1) {
    bag.push(
      generateLootItem({
        floorNum: 1, jobId, forcedSlot: 'weapon',
        forcedWeaponType: job.allowedWeapons[1], forcedRarity: 'shabby', forcedSetId: job.starterSet
      })
    );
  }

  return {
    id: uid('char'),
    name: name.trim() || `${job.name}_${Math.floor(10 + Math.random() * 89)}`,
    jobId,
    level: 1,
    unlockedFloor: 1,
    col: 600,
    stone: 8,
    aiSquad: true,
    statPoints: 20,
    allocStats: { str: 0, vit: 0, agi: 0, dex: 0, res: 0, wil: 0 },
    equipped: {
      weapon: starterWeapon,
      chest: starterChest,
      legs: starterLegs,
      boots: null,
      cloak: null,
      necklace: null,
      accessory: null
    },
    bag,
    weaponSkillLoadout: {}
  };
}

let account = loadAccount();
let save = null; // Currently active character object

function loadAccount() {
  try {
    const raw = localStorage.getItem(ACCOUNT_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && Array.isArray(parsed.characters)) return parsed;
    }
    // Migrate single v4 character into slot 1 if it exists
    const v4Raw = localStorage.getItem('aincrad_raid_save_v4');
    if (v4Raw) {
      const v4 = JSON.parse(v4Raw);
      const wType = WEAPON_TYPES[v4.equipped?.weapon?.weaponTypeId] || WEAPON_TYPES.sword_shield;
      const migrated = {
        ...createCharacterData(v4.name || 'KIRITO', wType.archetype || 'warrior'),
        ...v4,
        id: uid('char'),
        jobId: wType.archetype || 'warrior',
        level: Math.max(1, v4.unlockedFloor || 1)
      };
      return { characters: [migrated], lastCharId: migrated.id };
    }
  } catch {}
  return { characters: [], lastCharId: null };
}

function persistAccount() {
  try {
    localStorage.setItem(ACCOUNT_KEY, JSON.stringify(account));
  } catch {}
}

function persistSave() {
  persistAccount();
}

// --- Active Character Computed Stats ---
function getEquippedWeaponSkills() {
  if (!save) return [SKILLS.shield_bash, SKILLS.guardian_sanctuary];
  const eqWep = save.equipped.weapon;
  const wTypeId = eqWep ? eqWep.weaponTypeId : 'sword_shield';
  const wt = WEAPON_TYPES[wTypeId] || WEAPON_TYPES.sword_shield;
  const saved = save.weaponSkillLoadout[wTypeId];
  const ids =
    saved && saved.length === 2 && SKILLS[saved[0]] && SKILLS[saved[1]]
      ? saved
      : [wt.skillPool[0], wt.skillPool[1]];
  return [SKILLS[ids[0]], SKILLS[ids[1]]];
}

function getActiveSetSummary() {
  if (!save) return [];
  const counts = {};
  Object.values(save.equipped).forEach((item) => {
    if (item && item.setId && GEAR_SETS[item.setId]) {
      counts[item.setId] = (counts[item.setId] || 0) + 1;
    }
  });
  return Object.entries(counts)
    .sort((a, b) => b[1] - a[1])
    .map(([setId, count]) => ({ set: GEAR_SETS[setId], count }));
}

function getPlayerStats() {
  const job = JOB_CLASSES[save.jobId] || JOB_CLASSES.warrior;
  const eqWep = save.equipped.weapon;
  const wt = WEAPON_TYPES[eqWep?.weaponTypeId] || WEAPON_TYPES[job.starterWeapon];
  const rar = RARITIES[eqWep?.rarityId] || RARITIES.common;

  const totalStats = {
    str: (job.baseStats.str || 0) + (save.allocStats.str || 0),
    vit: (job.baseStats.vit || 0) + (save.allocStats.vit || 0),
    agi: (job.baseStats.agi || 0) + (save.allocStats.agi || 0),
    dex: (job.baseStats.dex || 0) + (save.allocStats.dex || 0),
    res: (job.baseStats.res || 0) + (save.allocStats.res || 0),
    wil: (job.baseStats.wil || 0) + (save.allocStats.wil || 0)
  };

  const addStatObj = (obj) => {
    if (!obj) return;
    Object.entries(obj).forEach(([k, v]) => {
      if (totalStats[k] !== undefined) totalStats[k] += v;
    });
  };

  let rawPatk = 20, rawMatk = 10, gearHp = 0, gearDef = 0;

  Object.values(save.equipped).forEach((item) => {
    if (!item) return;
    const eff = getEffectiveItemValues(item);
    if (item.slot === 'weapon') {
      rawPatk = eff.patk; rawMatk = eff.matk; gearDef += eff.def;
    } else {
      gearHp += eff.hp; gearDef += eff.def;
    }
    addStatObj(item.stats);
  });

  let setPatkPct = 0, setMatkPct = 0, setHpFlat = 0, setDefFlat = 0;
  let setAspdPct = 0, setMspdPct = 0, setCdrPct = 0, setCritFlat = 0;

  const activeSets = getActiveSetSummary();
  activeSets.forEach(({ set, count }) => {
    set.bonuses.forEach((b) => {
      if (count >= b.req) {
        addStatObj(b.stats);
        setPatkPct += b.patkPct || 0; setMatkPct += b.matkPct || 0;
        setHpFlat += b.hpFlat || 0; setDefFlat += b.defFlat || 0;
        setAspdPct += b.aspdPct || 0; setMspdPct += b.mspdPct || 0;
        setCdrPct += b.cdrPct || 0; setCritFlat += b.critFlat || 0;
      }
    });
  });

  const patk = Math.round(rawPatk * (1 + totalStats.str * 0.01 + setPatkPct));
  const matk = Math.round(rawMatk * (1 + totalStats.wil * 0.01 + setMatkPct));
  const maxHp = Math.round(450 + gearHp + totalStats.str * 1 + totalStats.vit * 2 + setHpFlat);
  const def = Math.round(gearDef + setDefFlat);

  const moveSpeedPct = totalStats.agi * 0.01 + setMspdPct;
  const moveSpeed = 5.6 * (1 + moveSpeedPct);

  const atkSpeedPct = totalStats.agi * 0.005 + totalStats.dex * 0.01 + setAspdPct;
  const effectiveAtkCd = Math.max(0.10, wt.atkCd / (1 + atkSpeedPct));

  const cdr = Math.min(0.70, totalStats.res * 0.01 + setCdrPct);
  const crit = Math.min(0.85, 0.08 + (wt.critBonus || 0) + (eqWep?.plus || 0) * 0.01 + setCritFlat);
  const [sk1, sk2] = getEquippedWeaponSkills();

  return {
    job, totalStats, activeSets,
    patk, matk, maxHp, def, crit,
    moveSpeed, moveSpeedPct, atkSpeedPct, effectiveAtkCd, cdr,
    wepType: wt, wepItem: eqWep, wepGlow: rar.glow, sk1, sk2
  };
}

// --- Three.js Scene ---
const container = document.getElementById('game-container');
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x090f1d);
scene.fog = new THREE.FogExp2(0x090f1d, 0.022);

const camera = new THREE.PerspectiveCamera(48, window.innerWidth / window.innerHeight, 0.1, 120);
camera.position.set(0, 4.5, 6.5);

const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
container.appendChild(renderer.domElement);

scene.add(new THREE.HemisphereLight(0xe0f2fe, 0x1e293b, 1.25));
const dirLight = new THREE.DirectionalLight(0xffffff, 1.3);
dirLight.position.set(10, 22, 12);
scene.add(dirLight);

const arenaGroup = new THREE.Group();
scene.add(arenaGroup);

const floorMesh = new THREE.Mesh(
  new THREE.CircleGeometry(18, 48),
  new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.8 })
);
floorMesh.rotation.x = -Math.PI / 2;
arenaGroup.add(floorMesh);

const gridHelper = new THREE.GridHelper(32, 16, 0x38bdf8, 0x1e293b);
gridHelper.position.y = 0.02;
arenaGroup.add(gridHelper);

// --- Runtime State ---
const state = {
  mode: 'char_select', // 'char_select' | 'char_create' | 'town' | 'combat'
  selectedCharId: account.lastCharId || (account.characters[0]?.id || null),
  createJobId: 'warrior',
  previewMesh: null,
  currentFloor: 1,
  invTab: 'equip',
  bagFilter: 'all',
  forgeTargetUid: null,
  patchTab: 'notes',
  roomCode: Math.random().toString(36).substring(2, 6).toUpperCase(),
  player: {
    x: 0, z: 4, rotY: Math.PI,
    hp: 1000, maxHp: 1000, shield: 0, downed: false,
    invulnTimer: 0, dodgeCd: 0, sk1Cd: 0, sk2Cd: 0, atkCd: 0,
    swingTimer: 0, reviveProgress: 0, mesh: null
  },
  allies: [],
  remotePeers: {},
  boss: null,
  totems: [],
  telegraphs: [],
  projectiles: [],
  hitstopTimer: 0,
  shakeTimer: 0
};

// === CHARACTER SELECT & CREATION LOGIC ===
function setPreviewMesh(weaponTypeId, glowColor = 0x38bdf8) {
  if (state.previewMesh) scene.remove(state.previewMesh);
  if (state.player.mesh) { scene.remove(state.player.mesh); state.player.mesh = null; }
  state.previewMesh = createHeroMesh(weaponTypeId, glowColor, false);
  state.previewMesh.position.set(0, 0, 0);
  scene.add(state.previewMesh);
}

function openCharacterScreen(forceCreate = false) {
  clearCombatEntities();
  closeAllModals();
  document.getElementById('ui-layer').classList.add('hidden');
  document.getElementById('char-screen').classList.remove('hidden');

  floorMesh.material.color.setHex(0x131d33);
  gridHelper.material.color.setHex(0x38bdf8);

  if (forceCreate || account.characters.length === 0) {
    showCharCreateView();
  } else {
    showCharSelectView();
  }
}

function showCharSelectView() {
  state.mode = 'char_select';
  document.getElementById('char-screen-subtitle').textContent = `캐릭터 선택 (${account.characters.length} / 3 슬롯)`;
  document.getElementById('char-select-view').classList.remove('hidden');
  document.getElementById('char-create-view').classList.add('hidden');

  if (!account.characters.some((c) => c.id === state.selectedCharId)) {
    state.selectedCharId = account.characters[0]?.id || null;
  }

  const listEl = document.getElementById('char-slots-list');
  let html = account.characters
    .map((c) => {
      const job = JOB_CLASSES[c.jobId] || JOB_CLASSES.warrior;
      const wep = c.equipped?.weapon;
      const isSel = c.id === state.selectedCharId;
      return `
        <div class="char-slot-card ${isSel ? 'selected' : ''}" data-cid="${c.id}">
          <div class="char-slot-info">
            <h4>
              <span>${job.icon} ${c.name}</span>
              <span class="class-badge">${job.name}</span>
              <span class="dmg-type-badge ${job.dmgType}">${job.dmgLabel}</span>
            </h4>
            <p>최고 도달: ${c.unlockedFloor}F | 장착 무기: ${wep ? wep.name : '없음'} | 보유 콜: ${c.col.toLocaleString()}</p>
          </div>
          <button class="char-del-btn" data-delid="${c.id}">삭제</button>
        </div>`;
    })
    .join('');

  if (account.characters.length < 3) {
    html += `<div class="char-slot-card empty" id="btn-slot-add">＋ 새 캐릭터 생성하기 (${account.characters.length}/3)</div>`;
  }
  listEl.innerHTML = html;

  listEl.querySelectorAll('.char-slot-card[data-cid]').forEach((card) => {
    card.addEventListener('click', (e) => {
      if (e.target.closest('.char-del-btn')) return;
      state.selectedCharId = card.dataset.cid;
      showCharSelectView();
    });
  });

  listEl.querySelectorAll('.char-del-btn').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const target = account.characters.find((c) => c.id === btn.dataset.delid);
      if (!target) return;
      if (confirm(`[${target.name}] 캐릭터를 정말 삭제할까요? (복구 불가)`)) {
        account.characters = account.characters.filter((c) => c.id !== target.id);
        persistAccount();
        if (account.characters.length === 0) showCharCreateView();
        else showCharSelectView();
      }
    });
  });

  const addBtn = document.getElementById('btn-slot-add');
  if (addBtn) addBtn.addEventListener('click', showCharCreateView);

  const selectedChar = account.characters.find((c) => c.id === state.selectedCharId);
  const enterBtn = document.getElementById('btn-enter-world');
  enterBtn.disabled = !selectedChar;
  if (selectedChar) {
    const wep = selectedChar.equipped?.weapon;
    const rar = RARITIES[wep?.rarityId] || RARITIES.common;
    setPreviewMesh(wep?.weaponTypeId || JOB_CLASSES[selectedChar.jobId].starterWeapon, rar.glow);
  }
}

function showCharCreateView() {
  state.mode = 'char_create';
  document.getElementById('char-screen-subtitle').textContent = '신규 캐릭터 생성 — 직업을 선택하세요';
  document.getElementById('char-select-view').classList.add('hidden');
  document.getElementById('char-create-view').classList.remove('hidden');

  const backBtn = document.getElementById('btn-back-select');
  backBtn.classList.toggle('hidden', account.characters.length === 0);

  renderCreateClassUI();
}

function renderCreateClassUI() {
  const grid = document.getElementById('create-class-grid');
  grid.innerHTML = Object.values(JOB_CLASSES)
    .map(
      (j) => `
      <div class="create-cls-card ${state.createJobId === j.id ? 'selected' : ''}" data-job="${j.id}">
        <span class="create-cls-icon">${j.icon}</span>
        <span class="create-cls-name">${j.name}</span>
        <span class="create-cls-type dmg-type-badge ${j.dmgType}">${j.dmgType === 'mag' ? '마공' : '물공'}</span>
      </div>`
    )
    .join('');

  grid.querySelectorAll('.create-cls-card').forEach((card) => {
    card.addEventListener('click', () => {
      state.createJobId = card.dataset.job;
      renderCreateClassUI();
    });
  });

  const job = JOB_CLASSES[state.createJobId];
  const wepNames = job.allowedWeapons.map((wid) => WEAPON_TYPES[wid].name).join(' · ');
  const starterWt = WEAPON_TYPES[job.starterWeapon];
  const starterSkills = starterWt.skillPool.map((sid) => SKILLS[sid].name).join(' / ');

  document.getElementById('create-class-detail').innerHTML = `
    <h4>${job.icon} ${job.name} <span class="dmg-type-badge ${job.dmgType}" style="margin-left:4px">${job.dmgLabel} 특화</span></h4>
    <div class="create-detail-meta">${job.desc}</div>
    <div class="create-detail-stats">기본 능력치: ${formatStatBadges(job.baseStats)}</div>
    <div class="create-detail-weps">전용 무기군: ${wepNames} (시작 스킬: ${starterSkills})</div>
  `;

  setPreviewMesh(job.starterWeapon, job.dmgType === 'mag' ? 0xc084fc : 0x38bdf8);
}

document.getElementById('btn-back-select').addEventListener('click', showCharSelectView);

document.getElementById('btn-enter-world').addEventListener('click', () => {
  const chosen = account.characters.find((c) => c.id === state.selectedCharId);
  if (!chosen) return;
  loginCharacter(chosen);
});

document.getElementById('btn-confirm-create').addEventListener('click', () => {
  if (account.characters.length >= 3) return alert('캐릭터 슬롯(최대 3개)이 가득 찼습니다.');
  const inputEl = document.getElementById('input-char-name');
  const nick = inputEl.value.trim();
  const newChar = createCharacterData(nick, state.createJobId);
  account.characters.push(newChar);
  account.lastCharId = newChar.id;
  persistAccount();
  inputEl.value = '';
  loginCharacter(newChar);
});

function loginCharacter(charObj) {
  save = charObj;
  account.lastCharId = charObj.id;
  state.selectedCharId = charObj.id;
  state.forgeTargetUid = save.equipped.weapon?.uid || null;
  persistAccount();

  if (state.previewMesh) { scene.remove(state.previewMesh); state.previewMesh = null; }
  document.getElementById('char-screen').classList.add('hidden');
  document.getElementById('ui-layer').classList.remove('hidden');
  enterTown();
  showToast(`⚔️ [${JOB_CLASSES[save.jobId].name}] ${save.name} 접속 완료!`);
}

// --- BroadcastChannel Realtime Sync ---
const channel = new BroadcastChannel('aincrad_raid_sync');
channel.onmessage = (ev) => {
  const msg = ev.data;
  if (!save || !msg || msg.room !== state.roomCode || msg.sender === save.name) return;

  if (msg.type === 'state') {
    let peer = state.remotePeers[msg.sender];
    if (!peer) {
      const mesh = createHeroMesh(msg.weaponTypeId || 'sword_shield', 0x38bdf8, true);
      scene.add(mesh);
      peer = { name: msg.sender, weaponTypeId: msg.weaponTypeId, mesh };
      state.remotePeers[msg.sender] = peer;
      showToast(`⚔️ ${msg.sender} 님이 파티에 합류했습니다!`);
    }
    peer.x = msg.x; peer.z = msg.z; peer.rotY = msg.rotY;
    peer.hp = msg.hp; peer.maxHp = msg.maxHp; peer.downed = msg.downed;
    peer.mesh.position.set(peer.x, 0, peer.z);
    peer.mesh.rotation.y = peer.rotY;
    peer.mesh.rotation.z = peer.downed ? Math.PI / 2 : 0;
  } else if (msg.type === 'boss_dmg' && state.boss && state.mode === 'combat') {
    applyBossDamage(msg.amount, false, true);
  } else if (msg.type === 'ping') {
    showToast(`📣 [${msg.sender}] ${msg.text}`);
  }
};

function rebuildPlayerMesh() {
  if (!save) return;
  if (state.player.mesh) scene.remove(state.player.mesh);
  const stats = getPlayerStats();
  state.player.mesh = createHeroMesh(stats.wepType.id, stats.wepGlow, false);
  state.player.mesh.position.set(state.player.x, 0, state.player.z);
  scene.add(state.player.mesh);
}

function syncPlayerMaxHp() {
  if (!save) return;
  const stats = getPlayerStats();
  state.player.maxHp = stats.maxHp;
  if (state.mode === 'town' || state.player.hp > stats.maxHp) state.player.hp = stats.maxHp;
}

function clearCombatEntities() {
  state.allies.forEach((a) => scene.remove(a.mesh));
  state.allies = [];
  if (state.boss) { scene.remove(state.boss.mesh); state.boss = null; }
  state.totems.forEach((t) => scene.remove(t.mesh));
  state.totems = [];
  state.telegraphs.forEach((tg) => scene.remove(tg.mesh));
  state.telegraphs = [];
  state.projectiles.forEach((p) => scene.remove(p.mesh));
  state.projectiles = [];
}

function enterTown() {
  state.mode = 'town';
  clearCombatEntities();
  const stats = getPlayerStats();
  state.player.x = 0; state.player.z = 2;
  state.player.hp = stats.maxHp; state.player.maxHp = stats.maxHp;
  state.player.shield = 0; state.player.downed = false;
  rebuildPlayerMesh();

  floorMesh.material.color.setHex(0x1e293b);
  gridHelper.material.color.setHex(0x38bdf8);

  document.getElementById('town-dock').classList.remove('hidden');
  document.getElementById('combat-controls').classList.add('hidden');
  document.getElementById('boss-hud').classList.add('hidden');
  document.getElementById('hud-floor-tag').textContent = `TOWN // ${save.unlockedFloor}F`;
  updateHud();
}

function startFloorCombat(floorNum) {
  const floorData = FLOORS.find((f) => f.floor === floorNum);
  if (!floorData || floorData.lockedFuture) return;

  closeAllModals();
  clearCombatEntities();
  state.mode = 'combat';
  state.currentFloor = floorNum;

  const stats = getPlayerStats();
  state.player.x = 0; state.player.z = 8; state.player.rotY = Math.PI;
  state.player.hp = stats.maxHp; state.player.maxHp = stats.maxHp;
  state.player.shield = 0; state.player.downed = false;
  state.player.dodgeCd = 0; state.player.sk1Cd = 0; state.player.sk2Cd = 0;
  rebuildPlayerMesh();

  floorMesh.material.color.setHex(floorData.floorColor);
  gridHelper.material.color.setHex(floorData.gridColor);

  if (save.aiSquad) {
    const refAtk = Math.max(stats.patk, stats.matk);
    const aiPresets = [
      { name: 'KLEIN_탱커', weaponTypeId: 'sword_shield', x: -2.5, z: 7.5 },
      { name: 'ASUNA_암살', weaponTypeId: 'twin_daggers', x: 2.5, z: 7.5 },
      { name: 'SILICA_서폿', weaponTypeId: 'grimoire', x: 0, z: 9.8 }
    ];
    aiPresets.forEach((p) => {
      const wt = WEAPON_TYPES[p.weaponTypeId];
      const mesh = createHeroMesh(p.weaponTypeId, 0x22c55e, true);
      mesh.position.set(p.x, 0, p.z);
      scene.add(mesh);
      state.allies.push({
        name: p.name, weaponTypeId: p.weaponTypeId, wep: wt,
        x: p.x, z: p.z,
        hp: Math.round(stats.maxHp * (p.weaponTypeId === 'sword_shield' ? 1.25 : 0.9)),
        maxHp: Math.round(stats.maxHp * (p.weaponTypeId === 'sword_shield' ? 1.25 : 0.9)),
        shield: 0, atk: Math.round(refAtk * 0.65),
        downed: false, atkTimer: Math.random(), supportTimer: 4.5, mesh
      });
    });
  }

  const bossMesh = createBossMesh(floorNum);
  bossMesh.position.set(0, 0, -5);
  scene.add(bossMesh);

  state.boss = {
    data: floorData, x: 0, z: -5, rotY: 0,
    hp: floorData.maxHp, maxHp: floorData.maxHp,
    stagger: 0, staggeredTimer: 0, phase2: false, castingSpecial: false, actionTimer: 2.2,
    mesh: bossMesh
  };

  if (floorData.mechanicType === 'totems') spawnPoisonTotems();

  const cutin = document.getElementById('boss-cutin');
  document.getElementById('cutin-img').src = floorData.portrait;
  document.getElementById('cutin-floor').textContent = `FLOOR 0${floorNum} // ${floorData.theme}`;
  document.getElementById('cutin-name').textContent = floorData.name;
  document.getElementById('cutin-gimmick').textContent = floorData.gimmick;
  cutin.classList.remove('hidden');
  setTimeout(() => cutin.classList.add('hidden'), 2400);

  document.getElementById('town-dock').classList.add('hidden');
  document.getElementById('combat-controls').classList.remove('hidden');
  document.getElementById('boss-hud').classList.remove('hidden');
  document.getElementById('boss-hud-icon').src = floorData.portrait;
  document.getElementById('boss-hud-floor').textContent = `${floorNum}F BOSS`;
  document.getElementById('boss-hud-name').textContent = floorData.name;
  document.getElementById('boss-mechanic-banner').classList.add('hidden');
  document.getElementById('hud-floor-tag').textContent = `BATTLE // ${floorNum}F`;

  document.getElementById('atk-icon').textContent = stats.wepType.atkIcon;
  document.getElementById('sk1-icon').textContent = stats.sk1.icon;
  document.getElementById('sk1-label').textContent = stats.sk1.name.slice(0, 4);
  document.getElementById('sk2-icon').textContent = stats.sk2.icon;
  document.getElementById('sk2-label').textContent = stats.sk2.name.slice(0, 4);
  updateHud();
}

function spawnPoisonTotems() {
  state.totems.forEach((t) => scene.remove(t.mesh));
  state.totems = [];
  [{ x: -8.5, z: -2 }, { x: 8.5, z: -2 }].forEach((c, idx) => {
    const mesh = createTotemMesh();
    mesh.position.set(c.x, 0, c.z);
    scene.add(mesh);
    state.totems.push({ id: idx, x: c.x, z: c.z, hp: 450, maxHp: 450, mesh });
  });
  setMechanicBanner('🟣 외곽 맹독 토템 2개 활성화! 토템 파괴 전까지 보스 방어막 적용!');
}

function setMechanicBanner(text) {
  const el = document.getElementById('boss-mechanic-banner');
  if (!text) el.classList.add('hidden');
  else { el.textContent = text; el.classList.remove('hidden'); }
}

function createTelegraph({ type, x, z, radius, angle = 0, duration, color, onResolve }) {
  const geom = type === 'circle' || type === 'share'
    ? new THREE.CircleGeometry(radius, 32)
    : new THREE.CircleGeometry(radius, 24, -Math.PI / 4, Math.PI / 2);
  const mat = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.36, side: THREE.DoubleSide });
  const mesh = new THREE.Mesh(geom, mat);
  mesh.rotation.x = -Math.PI / 2;
  if (type === 'cone') mesh.rotation.z = -angle + Math.PI / 2;
  mesh.position.set(x, 0.05, z);
  scene.add(mesh);
  state.telegraphs.push({ type, x, z, radius, angle, timer: duration, maxDuration: duration, mesh, onResolve });
}

function spawnProjectile(sx, sz, tx, tz, color, onHit) {
  const mesh = new THREE.Mesh(new THREE.SphereGeometry(0.22, 8, 8), new THREE.MeshBasicMaterial({ color }));
  mesh.position.set(sx, 1.1, sz);
  scene.add(mesh);
  state.projectiles.push({ x: sx, z: sz, tx, tz, speed: 24, mesh, onHit });
}

function grantPartyHeal(ratio) {
  const healAmt = Math.round(state.player.maxHp * ratio);
  state.player.hp = Math.min(state.player.maxHp, state.player.hp + healAmt);
  spawnFloatingText(`+${healAmt}`, state.player.x, state.player.z, '#4ade80');
  state.allies.forEach((a) => { if (!a.downed) a.hp = Math.min(a.maxHp, a.hp + Math.round(a.maxHp * ratio)); });
}

function grantPartyShield(ratio) {
  const shAmt = Math.round(state.player.maxHp * ratio);
  state.player.shield = Math.min(state.player.maxHp * 0.65, state.player.shield + shAmt);
  spawnFloatingText(`SHIELD +${shAmt}`, state.player.x, state.player.z, '#38bdf8');
  state.allies.forEach((a) => { if (!a.downed) a.shield = Math.min(a.maxHp * 0.65, a.shield + Math.round(a.maxHp * ratio)); });
}

// --- Combat Actions ---
function performAttack(skillObj = null) {
  if (state.mode !== 'combat' || state.player.downed || !state.boss) return;
  const stats = getPlayerStats();
  const wt = stats.wepType;
  const range = skillObj?.range || wt.range;
  const staggerGain = skillObj ? skillObj.stagger : 10;
  const scale = skillObj ? skillObj.scale : wt.scale;
  const dmgType = skillObj ? skillObj.dmgType : wt.dmgType;

  state.player.swingTimer = 0.2;

  if (skillObj?.healParty) { grantPartyHeal(skillObj.healParty); showToast(`💚 ${skillObj.name}! 파티 회복!`); }
  if (skillObj?.shieldParty) { grantPartyShield(skillObj.shieldParty); showToast(`💠 ${skillObj.name}! 보호막 전개!`); }
  if (skillObj?.blinkToBoss) {
    state.player.x = state.boss.x - Math.sin(state.boss.rotY) * 2.1;
    state.player.z = state.boss.z - Math.cos(state.boss.rotY) * 2.1;
    clampArenaPos(state.player);
    state.player.invulnTimer = 0.4;
    showToast('👤 그림자 습격!');
  }

  let targetEntity = state.boss;
  let isTotemTarget = false;
  for (const t of state.totems) {
    if (Math.hypot(t.x - state.player.x, t.z - state.player.z) <= range + 1.0) {
      targetEntity = t; isTotemTarget = true; break;
    }
  }

  const dist = Math.hypot(targetEntity.x - state.player.x, targetEntity.z - state.player.z);
  if (dist <= range + 1.4) {
    state.player.rotY = Math.atan2(targetEntity.x - state.player.x, targetEntity.z - state.player.z);
    const isCrit = Math.random() < stats.crit;
    const rawScaled = stats.patk * (scale.phys || 0) + stats.matk * (scale.mag || 0);
    const dmg = Math.max(1, Math.round(rawScaled * (isCrit ? 1.7 : 1.0)));

    const resolveHit = () => {
      if (isTotemTarget) {
        const idx = state.totems.indexOf(targetEntity);
        if (idx !== -1) {
          targetEntity.hp -= dmg;
          spawnFloatingText(`-${dmg}`, targetEntity.x, targetEntity.z, '#e879f9');
          if (targetEntity.hp <= 0) {
            scene.remove(targetEntity.mesh);
            state.totems.splice(idx, 1);
            showToast('💥 맹독 토템 파괴!');
            if (state.totems.length === 0) { setMechanicBanner(''); showToast('🔥 보스의 독 방어막 해제!'); }
          }
        }
      } else if (state.boss) {
        let finalDmg = dmg;
        if (state.totems.length > 0) finalDmg = Math.round(finalDmg * 0.25);
        if (state.boss.staggeredTimer > 0) finalDmg = Math.round(finalDmg * 1.45);
        applyBossDamage(finalDmg, isCrit, false, staggerGain, dmgType);
        if (!wt.isRanged) state.hitstopTimer = 0.03;
        if (skillObj) state.shakeTimer = 0.14;
        channel.postMessage({ room: state.roomCode, sender: save.name, type: 'boss_dmg', amount: finalDmg });
      }
    };

    if (wt.isRanged) {
      spawnProjectile(state.player.x, state.player.z, targetEntity.x, targetEntity.z, skillObj?.projColor || wt.projColor || 0x38bdf8, resolveHit);
    } else {
      resolveHit();
    }
  } else if (!wt.isRanged) {
    state.player.x += Math.sin(state.player.rotY) * 0.45;
    state.player.z += Math.cos(state.player.rotY) * 0.45;
  }
}

function applyBossDamage(dmg, isCrit = false, fromRemote = false, staggerGain = 0, dmgType = 'phys') {
  if (!state.boss || state.boss.hp <= 0) return;
  state.boss.hp = Math.max(0, state.boss.hp - dmg);
  if (!fromRemote) {
    const color = isCrit ? '#fbbf24' : dmgType === 'mag' ? '#c084fc' : '#ffffff';
    spawnFloatingText(isCrit ? `CRIT ${dmg}!` : `${dmg}`, state.boss.x + (Math.random() - 0.5), state.boss.z, color);
  }
  if (state.boss.staggeredTimer <= 0 && staggerGain > 0) {
    state.boss.stagger = Math.min(100, state.boss.stagger + staggerGain);
    if (state.boss.stagger >= 100) {
      state.boss.stagger = 0; state.boss.staggeredTimer = 4.0; state.boss.castingSpecial = false;
      setMechanicBanner('⚡ 무력화(BREAK) 성공! 4초간 피해량 145%!');
      showToast('💥 보스 무력화(STAGGER BREAK)!');
    }
  }
  if (state.boss.data.mechanicType === 'emperor_phase2' && !state.boss.phase2 && state.boss.hp <= state.boss.maxHp * 0.5) {
    state.boss.phase2 = true; state.shakeTimer = 0.35;
    setMechanicBanner('❄️ [2페이즈 각성] 빙결 폭풍 패턴 개방!');
    showToast('❄️ 보스 2페이즈 각성!');
  }
  if (state.boss.hp <= 0) handleVictory();
}

function damagePlayer(rawDmg) {
  if (state.player.downed || state.player.invulnTimer > 0) return;
  const stats = getPlayerStats();
  let actual = Math.max(15, Math.round(rawDmg - stats.def * 0.65));
  state.shakeTimer = 0.16;
  if (state.player.shield > 0) {
    const absorbed = Math.min(state.player.shield, actual);
    state.player.shield -= absorbed;
    actual -= absorbed;
    spawnFloatingText(`보호막 -${absorbed}`, state.player.x, state.player.z, '#38bdf8');
  }
  if (actual > 0) {
    state.player.hp = Math.max(0, state.player.hp - actual);
    spawnFloatingText(`-${actual}`, state.player.x, state.player.z, '#f87171');
  }
  if (state.player.hp <= 0) {
    state.player.downed = true;
    showToast('💀 전투 불능! 파티원이 2초간 곁에 있으면 부활합니다!');
  }
}

function handleVictory() {
  const f = state.boss.data;
  clearCombatEntities();
  state.mode = 'town';

  save.col += f.rewardCol;
  save.stone += f.rewardStone;
  save.statPoints += f.rewardStatPts || 5;
  if (f.floor >= save.unlockedFloor && f.floor < 5) save.unlockedFloor = f.floor + 1;

  const armorAccSlots = ['chest', 'legs', 'boots', 'cloak', 'necklace', 'accessory'];
  const drops = [
    generateLootItem({ floorNum: f.floor, jobId: save.jobId, forcedSlot: 'weapon' }),
    generateLootItem({ floorNum: f.floor, jobId: save.jobId, forcedSlot: armorAccSlots[Math.floor(Math.random() * armorAccSlots.length)] }),
    generateLootItem({ floorNum: f.floor, jobId: save.jobId, forcedSlot: armorAccSlots[Math.floor(Math.random() * armorAccSlots.length)] })
  ];
  if (Math.random() < 0.25) {
    drops.push(generateLootItem({ floorNum: f.floor, jobId: save.jobId }));
  }

  drops.forEach((item) => save.bag.unshift(item));
  persistSave();

  document.getElementById('result-title').textContent = `FLOOR 0${f.floor} CLEAR!`;
  document.getElementById('result-desc').textContent = `${f.name} 토벌 완료! 전리품이 가방에 보관되었습니다.`;
  document.getElementById('result-rewards').innerHTML = `
    <div>💰 콜(Col): <strong>+${f.rewardCol}</strong> | 💎 강화석: <strong>+${f.rewardStone}</strong> | 📊 스탯: <strong>+${f.rewardStatPts || 5}pt</strong></div>
  `;
  document.getElementById('result-loot-list').innerHTML = drops
    .map((item) => {
      const rar = RARITIES[item.rarityId];
      const setObj = GEAR_SETS[item.setId];
      const slotMeta = EQUIP_SLOTS.find((s) => s.id === item.slot);
      const eff = getEffectiveItemValues(item);
      const mainLine = item.slot === 'weapon' ? `물공 ${eff.patk} / 마공 ${eff.matk}` : `HP +${eff.hp} / 방어 +${eff.def}`;
      return `
        <div class="gear-item-card rarity-${item.rarityId}">
          <div class="gear-top">
            <h4 class="text-${item.rarityId}">[${rar.name}] ${slotMeta.icon} ${item.name}</h4>
            <span class="gear-badge">${setObj.name}</span>
          </div>
          <div class="gear-stats">${mainLine} | ${formatStatBadges(item.stats)}</div>
        </div>`;
    })
    .join('');

  document.getElementById('modal-result').classList.remove('hidden');
  updateHud();
}

function handleDefeat() {
  clearCombatEntities();
  state.mode = 'town';
  document.getElementById('result-title').textContent = 'PARTY WIPED';
  document.getElementById('result-desc').textContent = '파티가 전멸했습니다. 장비를 강화하거나 세트 옵션을 맞춰 재도전하세요.';
  document.getElementById('result-rewards').innerHTML = '<div>💡 팁: 인벤토리에서 능력치 포인트를 투자하고 세트 옵션을 맞춰보세요!</div>';
  document.getElementById('result-loot-list').innerHTML = '';
  document.getElementById('modal-result').classList.remove('hidden');
}

// --- Boss AI & AI Squad ---
function updateBoss(dt) {
  const b = state.boss;
  if (!b || b.hp <= 0) return;

  if (b.staggeredTimer > 0) {
    b.staggeredTimer -= dt;
    b.mesh.rotation.z = Math.sin(performance.now() * 0.03) * 0.14;
    if (b.staggeredTimer <= 0) { b.mesh.rotation.z = 0; if (state.totems.length === 0) setMechanicBanner(''); }
    return;
  }

  const candidates = [];
  if (!state.player.downed) candidates.push({ isPlayer: true, ref: state.player });
  state.allies.forEach((a) => { if (!a.downed) candidates.push({ isPlayer: false, ref: a }); });
  if (candidates.length === 0) return handleDefeat();

  let target = candidates[0];
  const tankAlly = candidates.find((c) => !c.isPlayer && c.ref.weaponTypeId === 'sword_shield');
  if (tankAlly && save.equipped.weapon?.weaponTypeId !== 'sword_shield' && Math.random() < 0.65) target = tankAlly;

  const dx = target.ref.x - b.x;
  const dz = target.ref.z - b.z;
  const dist = Math.hypot(dx, dz);
  b.rotY = Math.atan2(dx, dz);
  b.mesh.rotation.y = b.rotY;

  if (!b.castingSpecial && dist > 3.2) {
    const spd = b.phase2 ? 3.5 : 2.6;
    b.x += (dx / dist) * spd * dt;
    b.z += (dz / dist) * spd * dt;
    b.mesh.position.set(b.x, 0, b.z);
  }

  b.actionTimer -= dt;
  if (b.actionTimer <= 0) {
    const mech = b.data.mechanicType;
    b.actionTimer = b.phase2 ? 2.7 : 3.5;

    if (mech === 'stagger_check' && !b.castingSpecial && Math.random() < 0.45) {
      b.castingSpecial = true;
      setMechanicBanner('⚠️ 보스 광폭화 시전 중! 무력화 스킬로 차단하세요!');
      createTelegraph({
        type: 'circle', x: b.x, z: b.z, radius: 8.5, duration: 3.4, color: 0xf59e0b,
        onResolve: () => {
          if (b.castingSpecial && b.staggeredTimer <= 0) {
            b.castingSpecial = false; setMechanicBanner('');
            damagePlayer(b.data.atk * 1.6);
            state.allies.forEach((a) => { if (!a.downed) a.hp = Math.max(0, a.hp - b.data.atk * 1.1); });
          }
        }
      });
    } else if (mech === 'totems' && state.totems.length === 0 && Math.random() < 0.35) {
      spawnPoisonTotems();
    } else if ((mech === 'share_stack' || (mech === 'emperor_phase2' && b.phase2)) && Math.random() < 0.5) {
      setMechanicBanner('🟠 쉐어(집결) 표식! 파티원들과 주황 원 안에 함께 뭉치세요!');
      createTelegraph({
        type: 'share', x: state.player.x, z: state.player.z, radius: 3.3, duration: 2.6, color: 0xf97316,
        onResolve: () => {
          setMechanicBanner('');
          let insideCount = 1;
          state.allies.forEach((a) => { if (!a.downed) insideCount++; });
          const splitDmg = Math.round((b.data.atk * 2.4) / insideCount);
          damagePlayer(splitDmg);
          showToast(`🟠 쉐어 피해 분산 완료! (${insideCount}인 분담: ${splitDmg})`);
        }
      });
    } else {
      createTelegraph({
        type: 'cone', x: b.x, z: b.z, radius: 5.5, angle: b.rotY, duration: 1.35, color: 0xef4444,
        onResolve: () => {
          if (Math.hypot(state.player.x - b.x, state.player.z - b.z) <= 5.5) damagePlayer(b.data.atk);
          state.allies.forEach((a) => {
            if (!a.downed && Math.hypot(a.x - b.x, a.z - b.z) <= 5.5) {
              const dmg = Math.max(10, Math.round(b.data.atk * 0.7) - a.shield);
              a.shield = Math.max(0, a.shield - Math.round(b.data.atk * 0.7));
              a.hp = Math.max(0, a.hp - dmg);
              if (a.hp <= 0) a.downed = true;
            }
          });
        }
      });
    }
  }
}

function updateAllies(dt) {
  if (state.mode !== 'combat' || !state.boss) return;

  let nearDowned = null;
  state.allies.forEach((a) => { if (a.downed && Math.hypot(a.x - state.player.x, a.z - state.player.z) < 2.5) nearDowned = a; });
  document.getElementById('btn-revive').classList.toggle('hidden', !(nearDowned && !state.player.downed));

  state.allies.forEach((a) => {
    a.mesh.rotation.z = a.downed ? Math.PI / 2 : 0;
    if (a.downed) return;

    if (a.weaponTypeId === 'grimoire') {
      a.supportTimer -= dt;
      if (a.supportTimer <= 0) {
        a.supportTimer = 8.5;
        if (state.player.hp < state.player.maxHp * 0.65) { grantPartyHeal(0.22); showToast(`💚 [${a.name}] 성스러운 치유!`); }
        else { grantPartyShield(0.25); showToast(`💠 [${a.name}] 아케인 보호막!`); }
      }
    }

    if (state.player.downed) {
      const dx = state.player.x - a.x; const dz = state.player.z - a.z;
      const d = Math.hypot(dx, dz);
      if (d > 1.4) { a.x += (dx / d) * 6.0 * dt; a.z += (dz / d) * 6.0 * dt; }
      else {
        state.player.reviveProgress += dt;
        if (state.player.reviveProgress >= 2.0) {
          state.player.downed = false; state.player.hp = Math.round(state.player.maxHp * 0.6); state.player.reviveProgress = 0;
          showToast(`💚 ${a.name} 님이 부활시켰습니다!`);
        }
      }
      a.mesh.position.set(a.x, 0, a.z);
      return;
    }

    const shareTg = state.telegraphs.find((tg) => tg.type === 'share');
    let goalX = state.boss.x, goalZ = state.boss.z, targetTotem = null;
    if (shareTg) { goalX = shareTg.x; goalZ = shareTg.z; }
    else if (state.totems.length > 0) { targetTotem = state.totems[0]; goalX = targetTotem.x; goalZ = targetTotem.z; }

    const dx = goalX - a.x, dz = goalZ - a.z, dist = Math.hypot(dx, dz);
    const desiredRange = shareTg ? 0.8 : a.wep.range;
    if (dist > desiredRange) { a.x += (dx / dist) * 5.6 * dt; a.z += (dz / dist) * 5.6 * dt; }
    a.mesh.position.set(a.x, 0, a.z);
    a.mesh.rotation.y = Math.atan2(dx, dz);

    a.atkTimer -= dt;
    if (a.atkTimer <= 0 && dist <= desiredRange + 1.2 && !shareTg) {
      a.atkTimer = a.wep.atkCd * 2.2;
      if (targetTotem) {
        targetTotem.hp -= a.atk;
        if (targetTotem.hp <= 0) { scene.remove(targetTotem.mesh); state.totems.shift(); if (state.totems.length === 0) setMechanicBanner(''); }
      } else if (a.wep.isRanged) {
        spawnProjectile(a.x, a.z, state.boss.x, state.boss.z, a.wep.projColor, () => applyBossDamage(a.atk, false, false, 6, a.wep.dmgType));
      } else {
        applyBossDamage(a.atk, false, false, a.weaponTypeId === 'sword_shield' ? 16 : 7, a.wep.dmgType);
      }
    }
  });
}

// --- Input Controls ---
const joy = { active: false, dx: 0, dz: 0 };
const joyZone = document.getElementById('joystick-zone');
const joyStick = document.getElementById('joystick-stick');
const keys = {};

window.addEventListener('keydown', (e) => {
  if (state.mode !== 'combat') return;
  keys[e.code] = true;
  if (e.code === 'Space') triggerAttack();
  if (e.code === 'ShiftLeft') triggerDodge();
  if (e.code === 'KeyQ') triggerSkill1();
  if (e.code === 'KeyE') triggerSkill2();
});
window.addEventListener('keyup', (e) => (keys[e.code] = false));

function handleJoyMove(clientX, clientY) {
  const rect = joyZone.getBoundingClientRect();
  let ox = clientX - (rect.left + rect.width / 2);
  let oy = clientY - (rect.top + rect.height / 2);
  const maxR = 38, dist = Math.hypot(ox, oy);
  if (dist > maxR) { ox = (ox / dist) * maxR; oy = (oy / dist) * maxR; }
  joyStick.style.transform = `translate(${ox}px, ${oy}px)`;
  joy.dx = ox / maxR; joy.dz = oy / maxR;
}

joyZone.addEventListener('touchstart', (e) => { e.preventDefault(); joy.active = true; handleJoyMove(e.touches[0].clientX, e.touches[0].clientY); });
joyZone.addEventListener('touchmove', (e) => { e.preventDefault(); if (joy.active) handleJoyMove(e.touches[0].clientX, e.touches[0].clientY); });
joyZone.addEventListener('touchend', () => { joy.active = false; joy.dx = 0; joy.dz = 0; joyStick.style.transform = 'translate(0px, 0px)'; });

function triggerAttack() { if (state.player.atkCd > 0) return; state.player.atkCd = getPlayerStats().effectiveAtkCd; performAttack(null); }
function triggerDodge() {
  if (state.player.dodgeCd > 0 || state.player.downed) return;
  const stats = getPlayerStats();
  state.player.dodgeCd = Math.max(0.6, stats.wepType.dodgeCd * (1 - stats.cdr));
  state.player.invulnTimer = 0.55;
  state.player.x += Math.sin(state.player.rotY) * 3.1;
  state.player.z += Math.cos(state.player.rotY) * 3.1;
  clampArenaPos(state.player);
  spawnFloatingText('DODGE', state.player.x, state.player.z, '#34d399');
}
function triggerSkill1() { if (state.player.sk1Cd > 0 || state.player.downed) return; const s = getPlayerStats(); state.player.sk1Cd = Math.max(0.8, s.sk1.cd * (1 - s.cdr)); performAttack(s.sk1); }
function triggerSkill2() { if (state.player.sk2Cd > 0 || state.player.downed) return; const s = getPlayerStats(); state.player.sk2Cd = Math.max(0.8, s.sk2.cd * (1 - s.cdr)); performAttack(s.sk2); }

document.getElementById('btn-attack').addEventListener('click', triggerAttack);
document.getElementById('btn-dodge').addEventListener('click', triggerDodge);
document.getElementById('btn-skill1').addEventListener('click', triggerSkill1);
document.getElementById('btn-skill2').addEventListener('click', triggerSkill2);
document.getElementById('btn-revive').addEventListener('click', () => {
  state.allies.forEach((a) => {
    if (a.downed && Math.hypot(a.x - state.player.x, a.z - state.player.z) < 2.8) {
      a.downed = false; a.hp = Math.round(a.maxHp * 0.65); showToast(`💚 ${a.name} 부활 완료!`);
    }
  });
});

document.querySelectorAll('.ping-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    const text = btn.dataset.ping;
    showToast(`📣 [${save.name}] ${text}`);
    channel.postMessage({ room: state.roomCode, sender: save.name, type: 'ping', text });
  });
});

function clampArenaPos(ent) {
  const r = Math.hypot(ent.x, ent.z);
  if (r > 16.2) { ent.x = (ent.x / r) * 16.2; ent.z = (ent.z / r) * 16.2; }
}

// --- HUD & Floating Text ---
function spawnFloatingText(text, wx, wz, color) {
  const vec = new THREE.Vector3(wx, 1.8, wz).project(camera);
  const el = document.createElement('div');
  el.className = 'dmg-float';
  el.textContent = text;
  el.style.left = `${(vec.x * 0.5 + 0.5) * window.innerWidth}px`;
  el.style.top = `${(-vec.y * 0.5 + 0.5) * window.innerHeight}px`;
  el.style.color = color;
  document.getElementById('floating-layer').appendChild(el);
  setTimeout(() => el.remove(), 850);
}

let toastTimeout;
function showToast(msg) {
  const el = document.getElementById('toast-banner');
  el.textContent = msg;
  el.classList.remove('hidden');
  clearTimeout(toastTimeout);
  toastTimeout = setTimeout(() => el.classList.add('hidden'), 2400);
}

function updateHud() {
  if (!save) return;
  const stats = getPlayerStats();
  document.getElementById('hud-class-badge').textContent = stats.job.name;
  document.getElementById('hud-player-name').textContent = save.name;
  const dmgBadge = document.getElementById('hud-dmg-badge');
  dmgBadge.textContent = stats.wepType.dmgType === 'mag' ? '마공' : '물공';
  dmgBadge.className = `dmg-type-badge ${stats.wepType.dmgType}`;

  document.getElementById('hud-patk').textContent = stats.patk;
  document.getElementById('hud-matk').textContent = stats.matk;
  document.getElementById('hud-aspd').textContent = `+${(stats.atkSpeedPct * 100).toFixed(1)}%`;
  document.getElementById('hud-cdr').textContent = `${Math.round(stats.cdr * 100)}%`;

  document.getElementById('hud-col').textContent = save.col.toLocaleString();
  document.getElementById('hud-stone').textContent = save.stone;

  const hpPct = Math.max(0, (state.player.hp / state.player.maxHp) * 100);
  const shPct = Math.min(100, (state.player.shield / state.player.maxHp) * 100);
  const hpFill = document.getElementById('hud-hp-fill');
  hpFill.style.width = `${hpPct}%`;
  hpFill.classList.toggle('low', hpPct < 30);
  document.getElementById('hud-shield-fill').style.width = `${shPct}%`;
  document.getElementById('hud-hp-text').textContent = state.player.shield > 0
    ? `${state.player.hp} (+${state.player.shield}) / ${state.player.maxHp}`
    : `${state.player.hp} / ${state.player.maxHp}`;

  document.getElementById('party-mini-list').innerHTML = state.allies
    .map((a) => `<div class="party-mini-item"><span>${a.name.split('_')[0]}</span><div class="mini-hp-track"><div class="mini-hp-fill" style="width:${Math.max(0, (a.hp / a.maxHp) * 100)}%"></div></div></div>`)
    .join('');

  if (state.boss) {
    const bPct = Math.max(0, (state.boss.hp / state.boss.maxHp) * 100);
    document.getElementById('boss-hp-fill').style.width = `${bPct}%`;
    document.getElementById('boss-hp-text').textContent = `${state.boss.hp.toLocaleString()} (${bPct.toFixed(1)}%)`;
    document.getElementById('boss-stagger-fill').style.width = `${state.boss.stagger}%`;
    document.getElementById('boss-stagger-text').textContent = `STAGGER ${Math.round(state.boss.stagger)}%`;
  }

  updateCdOverlay('cd-dodge', state.player.dodgeCd);
  updateCdOverlay('cd-skill1', state.player.sk1Cd);
  updateCdOverlay('cd-skill2', state.player.sk2Cd);
}

function updateCdOverlay(id, val) {
  const el = document.getElementById(id);
  if (val > 0.05) { el.textContent = val.toFixed(1); el.classList.add('active'); }
  else el.classList.remove('active');
}

// --- Modal Navigation ---
function closeAllModals() { document.querySelectorAll('.modal').forEach((m) => m.classList.add('hidden')); }
document.querySelectorAll('.close-modal').forEach((btn) => btn.addEventListener('click', closeAllModals));
document.getElementById('btn-return-town').addEventListener('click', () => { closeAllModals(); enterTown(); });

document.querySelectorAll('.sao-dock-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    const target = btn.dataset.modal;
    if (target === 'modal-inventory') renderInventoryModal();
    if (target === 'modal-tower') renderTowerModal();
    if (target === 'modal-forge') renderForgeModal();
    if (target === 'modal-patch') renderPatchModal();
    document.getElementById(target).classList.remove('hidden');
  });
});

document.getElementById('btn-open-patch').addEventListener('click', () => {
  renderPatchModal();
  document.getElementById('modal-patch').classList.remove('hidden');
});

document.getElementById('btn-open-menu').addEventListener('click', () => {
  if (state.mode === 'combat') {
    if (confirm('전투를 중단하고 거점 마을로 귀환할까요?')) enterTown();
  } else {
    renderPartyModal();
    document.getElementById('modal-party').classList.remove('hidden');
  }
});

document.getElementById('btn-goto-char-select').addEventListener('click', () => {
  openCharacterScreen(false);
});

// --- INVENTORY MODAL ---
document.querySelectorAll('.inv-tab-btn').forEach((btn) => {
  btn.addEventListener('click', () => { state.invTab = btn.dataset.invtab; renderInventoryModal(); });
});

document.querySelectorAll('.filter-chip').forEach((btn) => {
  btn.addEventListener('click', () => {
    state.bagFilter = btn.dataset.filter;
    document.querySelectorAll('.filter-chip').forEach((c) => c.classList.toggle('active', c === btn));
    renderEquipPane();
  });
});

document.getElementById('btn-salvage-junk').addEventListener('click', () => {
  let count = 0, colGain = 0, stoneGain = 0;
  save.bag = save.bag.filter((item) => {
    if (item.rarityId === 'shabby' || item.rarityId === 'common') {
      const r = RARITIES[item.rarityId];
      count++; colGain += r.salvageCol; stoneGain += r.salvageStone;
      return false;
    }
    return true;
  });
  if (count === 0) return showToast('분해할 초라한~일반 등급 장비가 없습니다.');
  save.col += colGain; save.stone += stoneGain;
  persistSave(); updateHud(); renderEquipPane();
  showToast(`♻️ 장비 ${count}개 일괄 분해 완료! (+${colGain} Col, 강화석 +${stoneGain})`);
});

function renderInventoryModal() {
  document.querySelectorAll('.inv-tab-btn').forEach((b) => b.classList.toggle('active', b.dataset.invtab === state.invTab));
  document.getElementById('inv-pane-equip').classList.toggle('hidden', state.invTab !== 'equip');
  document.getElementById('inv-pane-skills').classList.toggle('hidden', state.invTab !== 'skills');
  document.getElementById('inv-pane-stats').classList.toggle('hidden', state.invTab !== 'stats');
  if (state.invTab === 'equip') renderEquipPane();
  if (state.invTab === 'skills') renderSkillPane();
  if (state.invTab === 'stats') renderStatsPane();
}

function renderEquipPane() {
  const stats = getPlayerStats();
  const grid = document.getElementById('equip-slots-grid');

  grid.innerHTML = EQUIP_SLOTS.map((s) => {
    const item = save.equipped[s.id];
    const isWeapon = s.id === 'weapon';
    const rarCls = item ? `rarity-${item.rarityId}` : '';
    const txtCls = item ? `text-${item.rarityId}` : '';
    const icon = item && isWeapon ? WEAPON_TYPES[item.weaponTypeId].atkIcon : s.icon;
    const plusStr = item && item.plus > 0 ? `+${item.plus} ` : '';
    const labelName = item ? `${plusStr}${item.name}` : '미장착';
    return `
      <div class="equip-slot-btn ${isWeapon ? 'weapon-slot' : ''} ${rarCls}" data-eqslot="${s.id}">
        <span class="slot-label">${s.name}</span>
        <span class="slot-icon">${icon}</span>
        <span class="slot-item-name ${txtCls}">${labelName}</span>
      </div>`;
  }).join('');

  grid.querySelectorAll('.equip-slot-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const item = save.equipped[btn.dataset.eqslot];
      if (!item) return showToast('비어있는 슬롯입니다.');
      state.forgeTargetUid = item.uid;
      closeAllModals();
      renderForgeModal();
      document.getElementById('modal-forge').classList.remove('hidden');
    });
  });

  const setsBox = document.getElementById('active-sets-box');
  if (stats.activeSets.length === 0) {
    setsBox.innerHTML = '<div class="set-title-line">활성화된 세트 옵션 없음</div>';
  } else {
    setsBox.innerHTML = stats.activeSets
      .map(({ set, count }) => {
        const lines = set.bonuses.map((b) => `<div class="${count >= b.req ? 'set-bonus-on' : 'set-bonus-off'}">${count >= b.req ? '✔' : '▫'} [${b.req}세트] ${b.desc}</div>`).join('');
        return `<div class="set-title-line">★ ${set.name} (${count}/7) - ${set.tag}</div>${lines}`;
      })
      .join('<hr style="border:none;border-top:1px solid #334155;margin:4px 0"/>');
  }

  const filtered = save.bag.filter((item) => {
    if (state.bagFilter === 'all') return true;
    const slotMeta = EQUIP_SLOTS.find((s) => s.id === item.slot);
    return slotMeta && slotMeta.group === state.bagFilter;
  });

  document.getElementById('bag-count-text').textContent = `가방 보유 장비: ${filtered.length}개`;
  const listEl = document.getElementById('bag-items-list');

  if (filtered.length === 0) {
    listEl.innerHTML = '<div class="gear-item-card" style="text-align:center;color:#94a3b8">보유한 가방 장비가 없습니다.</div>';
    return;
  }

  listEl.innerHTML = filtered
    .map((item) => {
      const rar = RARITIES[item.rarityId];
      const setObj = GEAR_SETS[item.setId];
      const slotMeta = EQUIP_SLOTS.find((s) => s.id === item.slot);
      const eff = getEffectiveItemValues(item);
      const plusTxt = item.plus > 0 ? `+${item.plus} ` : '';
      const mainLine = item.slot === 'weapon'
        ? `${WEAPON_TYPES[item.weaponTypeId].dmgType === 'mag' ? '마공' : '물공'} | 물공 ${eff.patk} · 마공 ${eff.matk}`
        : `${slotMeta.name} | HP +${eff.hp} · 방어 +${eff.def}`;
      return `
        <div class="gear-item-card rarity-${item.rarityId}">
          <div class="gear-top">
            <h4 class="text-${item.rarityId}">[${rar.name}] ${plusTxt}${item.name}</h4>
            <span class="gear-badge">${item.floor}F · ${setObj.name}</span>
          </div>
          <div class="gear-stats">${mainLine}<br/>능력치: ${formatStatBadges(item.stats) || '없음'}</div>
          <div class="gear-actions">
            <button class="sao-btn cyan btn-equip-bag" data-uid="${item.uid}">장착</button>
            <button class="sao-btn orange btn-forge-bag" data-uid="${item.uid}">강화</button>
            <button class="sao-btn danger btn-salvage-one" data-uid="${item.uid}">분해 (+${rar.salvageStone}석)</button>
          </div>
        </div>`;
    })
    .join('');

  listEl.querySelectorAll('.btn-equip-bag').forEach((btn) => {
    btn.addEventListener('click', () => {
      const idx = save.bag.findIndex((x) => x.uid === btn.dataset.uid);
      if (idx === -1) return;
      const picked = save.bag[idx];
      if (picked.slot === 'weapon' && !JOB_CLASSES[save.jobId].allowedWeapons.includes(picked.weaponTypeId)) {
        return showToast('❌ 현재 직업으로 장착할 수 없는 무기입니다.');
      }
      save.bag.splice(idx, 1);
      const prev = save.equipped[picked.slot];
      if (prev) save.bag.unshift(prev);
      save.equipped[picked.slot] = picked;
      persistSave(); rebuildPlayerMesh(); syncPlayerMaxHp(); updateHud(); renderEquipPane();
      showToast(`✨ [${RARITIES[picked.rarityId].name}] ${picked.name} 장착!`);
    });
  });

  listEl.querySelectorAll('.btn-forge-bag').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.forgeTargetUid = btn.dataset.uid;
      closeAllModals(); renderForgeModal();
      document.getElementById('modal-forge').classList.remove('hidden');
    });
  });

  listEl.querySelectorAll('.btn-salvage-one').forEach((btn) => {
    btn.addEventListener('click', () => {
      const idx = save.bag.findIndex((x) => x.uid === btn.dataset.uid);
      if (idx === -1) return;
      const item = save.bag.splice(idx, 1)[0];
      const r = RARITIES[item.rarityId];
      save.col += r.salvageCol; save.stone += r.salvageStone;
      persistSave(); updateHud(); renderEquipPane();
      showToast(`♻️ [${item.name}] 분해 (+${r.salvageCol} Col, 강화석 +${r.salvageStone})`);
    });
  });
}

function renderSkillPane() {
  const stats = getPlayerStats();
  const wt = stats.wepType;
  const [sk1, sk2] = getEquippedWeaponSkills();

  document.getElementById('skill-weapon-banner').innerHTML = `
    <strong>장착 무기: ${wt.atkIcon} ${stats.wepItem.name} (${wt.name})</strong>
    <span style="margin-left:6px;color:#fbbf24">(${wt.dmgType === 'mag' ? '마공 기반' : '물공 기반'} · 쿨감 ${Math.round(stats.cdr * 100)}%)</span>
  `;

  document.getElementById('equipped-skill-slots').innerHTML = [sk1, sk2]
    .map((sk, idx) => {
      const effCd = Math.max(0.8, sk.cd * (1 - stats.cdr)).toFixed(1);
      const scaleText = sk.scale.mag > 0 ? `마공 ${(sk.scale.mag * 100).toFixed(0)}%` : `물공 ${(sk.scale.phys * 100).toFixed(0)}%`;
      return `
        <div class="skill-slot-box">
          <div style="font-size:10px;color:#38bdf8;font-weight:800">ACTIVE SLOT ${idx + 1}</div>
          <h4>${sk.icon} ${sk.name}</h4>
          <p>${sk.desc}</p>
          <p style="color:#fbbf24;margin-top:4px;font-weight:700">${scaleText} | 쿨타임 ${effCd}s</p>
        </div>`;
    })
    .join('');

  const poolEl = document.getElementById('weapon-skill-pool');
  poolEl.innerHTML = wt.skillPool
    .map((sid) => {
      const sk = SKILLS[sid];
      const scaleText = sk.scale.mag > 0 ? `마공 ${(sk.scale.mag * 100).toFixed(0)}%` : `물공 ${(sk.scale.phys * 100).toFixed(0)}%`;
      return `
        <div class="skill-pool-card">
          <div class="skill-pool-info">
            <h4>${sk.icon} ${sk.name} <small style="color:#fbbf24">(${scaleText})</small></h4>
            <p>${sk.desc}</p>
          </div>
          <div class="skill-pool-btns">
            <button class="mini-pill-btn set-sk-btn" data-slot="0" data-sid="${sid}">1번</button>
            <button class="mini-pill-btn set-sk-btn" data-slot="1" data-sid="${sid}">2번</button>
          </div>
        </div>`;
    })
    .join('');

  poolEl.querySelectorAll('.set-sk-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const slotIdx = Number(btn.dataset.slot), sid = btn.dataset.sid;
      const cur = [sk1.id, sk2.id], otherIdx = slotIdx === 0 ? 1 : 0;
      if (cur[otherIdx] === sid) cur[otherIdx] = cur[slotIdx];
      cur[slotIdx] = sid;
      save.weaponSkillLoadout[wt.id] = cur;
      persistSave(); renderSkillPane();
      showToast(`⚡ 스킬 슬롯 ${slotIdx + 1}번: ${SKILLS[sid].name}`);
    });
  });
}

function renderStatsPane() {
  const stats = getPlayerStats();
  document.getElementById('stat-points-left').textContent = save.statPoints;
  const listEl = document.getElementById('stat-alloc-list');
  listEl.innerHTML = STAT_DEFS.map((st) => {
    const invested = save.allocStats[st.key] || 0;
    const total = stats.totalStats[st.key] || 0;
    const bonus = total - invested;
    return `
      <div class="stat-row">
        <div class="stat-row-left">
          <div class="stat-row-title">${st.name}</div>
          <div class="stat-row-effect">${st.effect}</div>
        </div>
        <div class="stat-row-ctrl">
          <button class="stat-step-btn minus" data-stat="${st.key}">-</button>
          <div class="stat-val-badge">${total}<br/><small style="font-size:9px;color:#94a3b8">(${invested}+${bonus})</small></div>
          <button class="stat-step-btn plus" data-stat="${st.key}">+</button>
        </div>
      </div>`;
  }).join('');

  listEl.querySelectorAll('.stat-step-btn.plus').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (save.statPoints <= 0) return showToast('❌ 잔여 포인트가 부족합니다.');
      save.allocStats[btn.dataset.stat]++; save.statPoints--;
      persistSave(); syncPlayerMaxHp(); updateHud(); renderStatsPane();
    });
  });

  listEl.querySelectorAll('.stat-step-btn.minus').forEach((btn) => {
    btn.addEventListener('click', () => {
      const k = btn.dataset.stat;
      if ((save.allocStats[k] || 0) <= 0) return;
      save.allocStats[k]--; save.statPoints++;
      persistSave(); syncPlayerMaxHp(); updateHud(); renderStatsPane();
    });
  });

  document.getElementById('derived-stats-box').innerHTML = `
    <div class="derived-row"><span>물리 공격력 (물공)</span><strong class="phys">${stats.patk}</strong></div>
    <div class="derived-row"><span>마법 공격력 (마공)</span><strong class="mag">${stats.matk}</strong></div>
    <div class="derived-row"><span>최대 체력 (HP)</span><strong>${stats.maxHp}</strong></div>
    <div class="derived-row"><span>방어력 (DEF)</span><strong>${stats.def}</strong></div>
    <div class="derived-row"><span>공격 속도</span><strong>+${(stats.atkSpeedPct * 100).toFixed(1)}% (${stats.effectiveAtkCd.toFixed(2)}s)</strong></div>
    <div class="derived-row"><span>이동 속도</span><strong>+${Math.round(stats.moveSpeedPct * 100)}%</strong></div>
    <div class="derived-row"><span>스킬 쿨타임 감소</span><strong>${Math.round(stats.cdr * 100)}%</strong></div>
    <div class="derived-row"><span>치명타 확률</span><strong>${Math.round(stats.crit * 100)}%</strong></div>
  `;
}

document.getElementById('btn-reset-stats').addEventListener('click', () => {
  let refunded = 0;
  Object.keys(save.allocStats).forEach((k) => { refunded += save.allocStats[k] || 0; save.allocStats[k] = 0; });
  save.statPoints += refunded;
  persistSave(); syncPlayerMaxHp(); updateHud(); renderStatsPane();
  showToast(`🔄 능력치 ${refunded} pt가 초기화되었습니다.`);
});

// --- FORGE MODAL ---
function getAllOwnedItems() {
  const arr = [];
  Object.values(save.equipped).forEach((it) => { if (it) arr.push({ item: it, equipped: true }); });
  save.bag.forEach((it) => arr.push({ item: it, equipped: false }));
  return arr;
}

function renderForgeModal() {
  const all = getAllOwnedItems();
  let targetEntry = all.find((e) => e.item.uid === state.forgeTargetUid) || all[0];
  if (targetEntry) state.forgeTargetUid = targetEntry.item.uid;

  const panel = document.getElementById('forge-selected-panel');
  if (!targetEntry) {
    panel.innerHTML = '<div>보유한 장비가 없습니다.</div>';
  } else {
    const it = targetEntry.item;
    const rar = RARITIES[it.rarityId];
    const curEff = getEffectiveItemValues(it);
    const nextEff = getEffectiveItemValues({ ...it, plus: it.plus + 1 });
    const costCol = 100 + it.plus * 60;
    const costStone = 1 + Math.floor(it.plus / 3);
    const baseRate = it.plus < 3 ? 100 : Math.max(25, 90 - it.plus * 7);
    const finalRate = Math.min(100, baseRate + (it.pity || 0));

    const statDiffHtml = it.slot === 'weapon'
      ? `<div>물공: <strong>${curEff.patk} → ${nextEff.patk}</strong></div><div>마공: <strong>${curEff.matk} → ${nextEff.matk}</strong></div>`
      : `<div>체력: <strong>+${curEff.hp} → +${nextEff.hp}</strong></div><div>방어: <strong>+${curEff.def} → +${nextEff.def}</strong></div>`;

    panel.className = `forge-selected-panel rarity-${it.rarityId}`;
    panel.innerHTML = `
      <div class="gear-top">
        <h4 class="text-${it.rarityId}">[${rar.name}] +${it.plus} ${it.name} ${targetEntry.equipped ? '(장착중)' : '(가방)'}</h4>
        <span class="gear-badge">성공률 ${finalRate}% (천장 +${it.pity || 0}%)</span>
      </div>
      <div class="forge-preview-grid">${statDiffHtml}</div>
      <button id="btn-do-enhance" class="sao-btn orange full" style="margin-top:4px">
        ${it.plus >= 15 ? '최대 강화(+15) 달성' : `강화 실행 (${costCol} Col + 강화석 ${costStone})`}
      </button>
    `;

    const doBtn = document.getElementById('btn-do-enhance');
    if (it.plus >= 15) doBtn.disabled = true;
    doBtn.addEventListener('click', () => {
      if (it.plus >= 15) return;
      if (save.col < costCol || save.stone < costStone) return showToast('❌ 콜 또는 강화석이 부족합니다.');
      save.col -= costCol; save.stone -= costStone;
      if (Math.random() * 100 < finalRate) { it.plus++; it.pity = 0; showToast(`✨ [+${it.plus} ${it.name}] 강화 성공!`); }
      else { it.pity = (it.pity || 0) + 15; showToast('💦 강화 실패 (개별 천장 +15%)'); }
      persistSave(); syncPlayerMaxHp(); updateHud(); renderForgeModal();
    });
  }

  const listEl = document.getElementById('forge-item-list');
  listEl.innerHTML = all.map(({ item, equipped }) => {
    const rar = RARITIES[item.rarityId];
    const isSel = item.uid === state.forgeTargetUid;
    return `
      <div class="gear-item-card rarity-${item.rarityId}" style="${isSel ? 'background:rgba(14,165,233,0.2)' : ''};cursor:pointer" data-fuid="${item.uid}">
        <div class="gear-top">
          <h4 class="text-${item.rarityId}">[${rar.name}] +${item.plus} ${item.name}</h4>
          <span class="gear-badge">${equipped ? '장착중' : '가방'} · ${item.floor}F</span>
        </div>
      </div>`;
  }).join('');

  listEl.querySelectorAll('[data-fuid]').forEach((el) => {
    el.addEventListener('click', () => { state.forgeTargetUid = el.dataset.fuid; renderForgeModal(); });
  });
}

// --- PATCH NOTES ---
document.querySelectorAll('.patch-tab-btn').forEach((btn) => {
  btn.addEventListener('click', () => { state.patchTab = btn.dataset.ptab; renderPatchModal(); });
});

function renderPatchModal() {
  document.querySelectorAll('.patch-tab-btn').forEach((b) => b.classList.toggle('active', b.dataset.ptab === state.patchTab));
  const notesPane = document.getElementById('patch-notes-pane');
  const ratesPane = document.getElementById('patch-rates-pane');
  notesPane.classList.toggle('hidden', state.patchTab !== 'notes');
  ratesPane.classList.toggle('hidden', state.patchTab !== 'rates');

  notesPane.innerHTML = PATCH_NOTES.map((p) => `
    <div class="patch-card">
      <div class="patch-card-head"><span class="patch-ver">${p.version}</span><span class="patch-date">${p.date}</span></div>
      <ul class="patch-ul">${p.items.map((txt) => `<li>${txt}</li>`).join('')}</ul>
    </div>`).join('');

  const rows = RARITY_ORDER.map((rid) => {
    const r = RARITIES[rid];
    return `<tr>
      <td class="text-${rid}" style="font-weight:800">${r.name}</td>
      <td>${r.mult.toFixed(2)}x</td>
      <td>${DROP_RATES_BY_TIER.low.rates[rid].toFixed(1)}%</td>
      <td>${DROP_RATES_BY_TIER.mid.rates[rid].toFixed(1)}%</td>
      <td>${DROP_RATES_BY_TIER.high.rates[rid].toFixed(1)}%</td>
    </tr>`;
  }).join('');

  ratesPane.innerHTML = `
    <div class="patch-card">
      <div class="patch-card-head"><span class="patch-ver">보스 처치 장비 등급 드랍 확률표</span></div>
      <p style="font-size:11px;color:#cbd5e1;line-height:1.45">보스 1회 토벌 시 <strong>직업 전용 무기 1개 + 방어구/장신구 2개 확정 드랍</strong> (+25% 보너스 1개).</p>
      <table class="rate-table">
        <thead><tr><th>등급</th><th>배율</th><th>1~2층</th><th>3~4층</th><th>5층</th></tr></thead>
        <tbody>${rows}</tbody>
      </table>
    </div>`;
}

// --- Tower & Party ---
function renderTowerModal() {
  const list = document.getElementById('floor-list');
  list.innerHTML = FLOORS.map((f) => {
    const unlocked = !f.lockedFuture && f.floor <= save.unlockedFloor;
    return `
      <div class="floor-item">
        <img src="${f.portrait}" alt="${f.name}" />
        <div class="floor-meta"><h4>${f.floor}층 - ${f.name}</h4><p>${f.gimmick}</p></div>
        <button class="sao-btn ${unlocked ? 'cyan' : 'disabled'}" data-floor="${f.floor}" ${unlocked ? '' : 'disabled'}>
          ${f.lockedFuture ? '준비중' : unlocked ? '출격' : '잠김'}
        </button>
      </div>`;
  }).join('');

  list.querySelectorAll('button[data-floor]').forEach((btn) => {
    btn.addEventListener('click', () => startFloorCombat(Number(btn.dataset.floor)));
  });
}

document.getElementById('btn-unlock-demo').addEventListener('click', () => {
  save.unlockedFloor = 5; persistSave(); renderTowerModal();
  showToast('🔓 1~5층 보스 레이드가 모두 해금되었습니다!');
});

function renderPartyModal() {
  document.getElementById('room-code-display').textContent = state.roomCode;
  document.getElementById('chk-ai-squad').checked = save.aiSquad;
  const peers = Object.values(state.remotePeers);
  const job = JOB_CLASSES[save.jobId];
  document.getElementById('party-roster').innerHTML = `
    <div class="roster-row"><span>👑 ${save.name} (나)</span><span>${job.name} · ${save.equipped.weapon?.name || ''}</span></div>
    ${peers.map((p) => `<div class="roster-row"><span>🌐 ${p.name}</span><span>${WEAPON_TYPES[p.weaponTypeId]?.shortName || '무기'}</span></div>`).join('')}
    ${save.aiSquad ? '<div class="roster-row"><span>🤖 AI 스쿼드 (검&방패 · 쌍단검 · 마법서)</span><span>자동 편성</span></div>' : ''}
  `;
}

document.getElementById('btn-new-room').addEventListener('click', () => {
  state.roomCode = Math.random().toString(36).substring(2, 6).toUpperCase();
  renderPartyModal(); showToast(`🔑 새 파티 방 코드: ${state.roomCode}`);
});

document.getElementById('btn-join-room').addEventListener('click', () => {
  const code = document.getElementById('input-room-code').value.trim().toUpperCase();
  if (code.length === 4) { state.roomCode = code; renderPartyModal(); showToast(`🌐 방 [${code}] 접속!`); }
});

document.getElementById('chk-ai-squad').addEventListener('change', (e) => {
  save.aiSquad = e.target.checked; persistSave(); renderPartyModal();
});

// --- Main Loop ---
let lastTime = performance.now();
let syncAccum = 0;

function animate(now) {
  requestAnimationFrame(animate);
  const dt = Math.min(0.05, (now - lastTime) / 1000);
  lastTime = now;

  if (state.mode === 'char_select' || state.mode === 'char_create') {
    if (state.previewMesh) state.previewMesh.rotation.y += dt * 0.9;
    camera.position.lerp(new THREE.Vector3(0, 2.7, 5.2), 0.1);
    camera.lookAt(0, 0.7, 0);
    renderer.render(scene, camera);
    return;
  }

  if (state.hitstopTimer > 0) { state.hitstopTimer -= dt; renderer.render(scene, camera); return; }

  state.player.dodgeCd = Math.max(0, state.player.dodgeCd - dt);
  state.player.sk1Cd = Math.max(0, state.player.sk1Cd - dt);
  state.player.sk2Cd = Math.max(0, state.player.sk2Cd - dt);
  state.player.atkCd = Math.max(0, state.player.atkCd - dt);
  state.player.invulnTimer = Math.max(0, state.player.invulnTimer - dt);

  if (state.mode === 'town') {
    if (state.player.mesh) state.player.mesh.rotation.y += dt * 0.8;
    camera.position.lerp(new THREE.Vector3(0, 7.5, 9.5), 0.08);
    camera.lookAt(0, 1.1, 2);
  } else if (state.mode === 'combat') {
    let mx = joy.dx, mz = joy.dz;
    if (keys['KeyW'] || keys['ArrowUp']) mz -= 1;
    if (keys['KeyS'] || keys['ArrowDown']) mz += 1;
    if (keys['KeyA'] || keys['ArrowLeft']) mx -= 1;
    if (keys['KeyD'] || keys['ArrowRight']) mx += 1;

    const len = Math.hypot(mx, mz);
    if (len > 0.05 && !state.player.downed) {
      const stats = getPlayerStats();
      mx /= Math.max(1, len); mz /= Math.max(1, len);
      state.player.x += mx * stats.moveSpeed * dt;
      state.player.z += mz * stats.moveSpeed * dt;
      clampArenaPos(state.player);
      state.player.rotY = Math.atan2(mx, mz);
    }

    if (state.player.mesh) {
      state.player.mesh.position.set(state.player.x, 0, state.player.z);
      state.player.mesh.rotation.y = state.player.rotY;
      state.player.mesh.rotation.z = state.player.downed ? Math.PI / 2 : 0;
      if (state.player.swingTimer > 0) {
        state.player.swingTimer -= dt;
        state.player.mesh.userData.weaponPivot.rotation.x = Math.sin(state.player.swingTimer * 28) * 1.3;
      } else {
        state.player.mesh.userData.weaponPivot.rotation.x = 0;
      }
    }

    for (let i = state.projectiles.length - 1; i >= 0; i--) {
      const p = state.projectiles[i];
      const dx = p.tx - p.x, dz = p.tz - p.z, dist = Math.hypot(dx, dz);
      if (dist <= p.speed * dt + 0.4) {
        scene.remove(p.mesh); state.projectiles.splice(i, 1);
        if (p.onHit) p.onHit();
      } else {
        p.x += (dx / dist) * p.speed * dt; p.z += (dz / dist) * p.speed * dt;
        p.mesh.position.set(p.x, 1.1, p.z);
      }
    }

    for (let i = state.telegraphs.length - 1; i >= 0; i--) {
      const tg = state.telegraphs[i];
      tg.timer -= dt;
      if (tg.type === 'share') { tg.x = state.player.x; tg.z = state.player.z; tg.mesh.position.set(tg.x, 0.05, tg.z); }
      tg.mesh.material.opacity = 0.25 + (1 - tg.timer / tg.maxDuration) * 0.45;
      if (tg.timer <= 0) { scene.remove(tg.mesh); state.telegraphs.splice(i, 1); if (tg.onResolve) tg.onResolve(); }
    }

    updateBoss(dt);
    updateAllies(dt);

    let shakeX = 0, shakeZ = 0;
    if (state.shakeTimer > 0) {
      state.shakeTimer -= dt;
      shakeX = (Math.random() - 0.5) * 0.45; shakeZ = (Math.random() - 0.5) * 0.45;
    }
    camera.position.lerp(new THREE.Vector3(state.player.x + shakeX, 15.5, state.player.z + 11.5 + shakeZ), 0.12);
    camera.lookAt(state.player.x, 0.6, state.player.z - 1.5);

    syncAccum += dt;
    if (syncAccum >= 0.1) {
      syncAccum = 0;
      channel.postMessage({
        room: state.roomCode, sender: save.name, type: 'state',
        weaponTypeId: save.equipped.weapon?.weaponTypeId || 'sword_shield',
        x: state.player.x, z: state.player.z, rotY: state.player.rotY,
        hp: state.player.hp, maxHp: state.player.maxHp, downed: state.player.downed
      });
    }
  }

  updateHud();
  renderer.render(scene, camera);
}

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

openCharacterScreen(false);
requestAnimationFrame(animate);
