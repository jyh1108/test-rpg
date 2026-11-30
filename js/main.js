import * as THREE from 'three';
import {
  STAT_DEFS,
  EQUIP_SLOTS,
  SKILLS,
  WEAPONS,
  GEAR_SETS,
  GEAR_ITEMS,
  WEAPON_TIERS,
  ARMOR_TIERS,
  FLOORS
} from './data.js';
import { createHeroMesh, createBossMesh, createTotemMesh } from './models.js';

// --- Persistent Save State (Auto-migrates from v1/v2) ---
const DEFAULT_SAVE = {
  name: 'PLAYER_' + Math.floor(10 + Math.random() * 89),
  unlockedFloor: 1,
  unlockAllGear: false,
  col: 500,
  stone: 5,
  core: 1,
  weaponTier: 1,
  weaponPlus: 0,
  weaponPity: 0,
  armorTier: 1,
  armorPlus: 0,
  armorPity: 0,
  aiSquad: true,
  statPoints: 20,
  allocStats: { str: 0, vit: 0, agi: 0, dex: 0, res: 0, wil: 0 },
  equipped: {
    weapon: 'sword_shield',
    chest: 'kobold_chest',
    legs: 'kobold_legs',
    boots: 'kobold_boots',
    cloak: 'kobold_cloak',
    necklace: 'kobold_necklace',
    accessory: 'kobold_accessory'
  },
  weaponSkillLoadout: {} // { weaponId: [sk1Id, sk2Id] }
};

let save = loadSave();

function loadSave() {
  try {
    const raw = localStorage.getItem('aincrad_raid_save_v1');
    const parsed = raw ? JSON.parse(raw) : {};
    const merged = {
      ...DEFAULT_SAVE,
      ...parsed,
      allocStats: { ...DEFAULT_SAVE.allocStats, ...(parsed.allocStats || {}) },
      equipped: { ...DEFAULT_SAVE.equipped, ...(parsed.equipped || {}) },
      weaponSkillLoadout: { ...(parsed.weaponSkillLoadout || {}) }
    };
    if (parsed.weaponId && WEAPONS[parsed.weaponId] && !parsed.equipped) {
      merged.equipped.weapon = parsed.weaponId;
    }
    if (!WEAPONS[merged.equipped.weapon]) merged.equipped.weapon = 'sword_shield';
    return merged;
  } catch {
    return structuredClone(DEFAULT_SAVE);
  }
}

function persistSave() {
  try {
    localStorage.setItem('aincrad_raid_save_v1', JSON.stringify(save));
  } catch {}
}

// --- Weapon Active Skills Helper ---
function getEquippedWeaponSkills(weaponId = save.equipped.weapon) {
  const wep = WEAPONS[weaponId] || WEAPONS.sword_shield;
  const saved = save.weaponSkillLoadout[weaponId];
  const ids =
    saved && saved.length === 2 && SKILLS[saved[0]] && SKILLS[saved[1]]
      ? saved
      : [wep.skillPool[0], wep.skillPool[1]];
  return [SKILLS[ids[0]], SKILLS[ids[1]]];
}

// --- Active Set Bonus Calculator ---
function getActiveSetSummary() {
  const counts = {};
  ['chest', 'legs', 'boots', 'cloak', 'necklace', 'accessory'].forEach((slot) => {
    const item = GEAR_ITEMS[save.equipped[slot]];
    if (item && item.setId) {
      counts[item.setId] = (counts[item.setId] || 0) + 1;
    }
  });
  return Object.entries(counts).map(([setId, count]) => ({
    set: GEAR_SETS[setId],
    count
  }));
}

// --- Complete Stat Calculation Engine ---
// 힘: 물공+1%, 체력+1 | 활력: 체력+2 | 민첩: 이속+1%, 공속+0.5% | 재주: 공속+1% | 수완: 쿨감+1% | 의지: 마공+1%
function getPlayerStats() {
  const wep = WEAPONS[save.equipped.weapon] || WEAPONS.sword_shield;
  const wTier = WEAPON_TIERS[save.weaponTier - 1];
  const aTier = ARMOR_TIERS[save.armorTier - 1];

  // 1. Sum 6 Core Stats (Allocated + Weapon + 6 Gear Slots + Set Bonuses)
  const totalStats = {
    str: save.allocStats.str || 0,
    vit: save.allocStats.vit || 0,
    agi: save.allocStats.agi || 0,
    dex: save.allocStats.dex || 0,
    res: save.allocStats.res || 0,
    wil: save.allocStats.wil || 0
  };

  const addStatObj = (obj) => {
    if (!obj) return;
    Object.entries(obj).forEach(([k, v]) => {
      if (totalStats[k] !== undefined) totalStats[k] += v;
    });
  };

  addStatObj(wep.bonusStats);

  let gearHp = 0;
  let gearDef = wep.defBonus || 0;
  ['chest', 'legs', 'boots', 'cloak', 'necklace', 'accessory'].forEach((slot) => {
    const item = GEAR_ITEMS[save.equipped[slot]];
    if (item) {
      gearHp += item.hp || 0;
      gearDef += item.def || 0;
      addStatObj(item.stats);
    }
  });

  // 2. Apply Active Set Bonuses
  let setPatkPct = 0;
  let setMatkPct = 0;
  let setHpFlat = 0;
  let setDefFlat = 0;
  let setAspdPct = 0;
  let setMspdPct = 0;
  let setCdrPct = 0;
  let setCritFlat = 0;

  const activeSets = getActiveSetSummary();
  activeSets.forEach(({ set, count }) => {
    set.bonuses.forEach((b) => {
      if (count >= b.req) {
        addStatObj(b.stats);
        setPatkPct += b.patkPct || 0;
        setMatkPct += b.matkPct || 0;
        setHpFlat += b.hpFlat || 0;
        setDefFlat += b.defFlat || 0;
        setAspdPct += b.aspdPct || 0;
        setMspdPct += b.mspdPct || 0;
        setCdrPct += b.cdrPct || 0;
        setCritFlat += b.critFlat || 0;
      }
    });
  });

  // 3. Derived Combat Stats
  const forgeAtkAdd = wTier.atkBonus + save.weaponPlus * 14;
  const rawPatk = wep.basePatk + (wep.dmgType === 'phys' ? forgeAtkAdd : Math.round(forgeAtkAdd * 0.25));
  const rawMatk = wep.baseMatk + (wep.dmgType === 'mag' ? forgeAtkAdd : Math.round(forgeAtkAdd * 0.25));

  // STR -> +1% PATK, +1 HP | WIL -> +1% MATK
  const patk = Math.round(rawPatk * (1 + totalStats.str * 0.01 + setPatkPct));
  const matk = Math.round(rawMatk * (1 + totalStats.wil * 0.01 + setMatkPct));

  // Base HP + Gear HP + Armor Forge + STR*1 + VIT*2 + Set Flat HP
  const maxHp = Math.round(
    400 + gearHp + aTier.hpBonus + save.armorPlus * 120 + totalStats.str * 1 + totalStats.vit * 2 + setHpFlat
  );

  const def = Math.round(gearDef + aTier.defBonus + save.armorPlus * 3 + setDefFlat);

  // AGI -> +1% Move Speed, +0.5% Attack Speed | DEX -> +1% Attack Speed
  const moveSpeedPct = totalStats.agi * 0.01 + setMspdPct;
  const moveSpeed = 5.6 * (1 + moveSpeedPct);

  const atkSpeedPct = totalStats.agi * 0.005 + totalStats.dex * 0.01 + setAspdPct;
  const effectiveAtkCd = Math.max(0.10, wep.atkCd / (1 + atkSpeedPct));

  // RES -> +1% Skill Cooldown Reduction (capped at 70%)
  const cdr = Math.min(0.70, totalStats.res * 0.01 + setCdrPct);

  const crit = Math.min(0.85, wTier.crit + save.weaponPlus * 0.015 + (wep.critBonus || 0) + setCritFlat);

  const [sk1, sk2] = getEquippedWeaponSkills(wep.id);

  return {
    totalStats,
    activeSets,
    patk,
    matk,
    maxHp,
    def,
    crit,
    moveSpeed,
    moveSpeedPct,
    atkSpeedPct,
    effectiveAtkCd,
    cdr,
    wep,
    wTier,
    aTier,
    sk1,
    sk2
  };
}

// --- Three.js Scene Setup ---
const container = document.getElementById('game-container');
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x090f1d);
scene.fog = new THREE.FogExp2(0x090f1d, 0.022);

const camera = new THREE.PerspectiveCamera(48, window.innerWidth / window.innerHeight, 0.1, 120);
camera.position.set(0, 15, 13);

const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
container.appendChild(renderer.domElement);

scene.add(new THREE.HemisphereLight(0xe0f2fe, 0x1e293b, 1.15));
const dirLight = new THREE.DirectionalLight(0xffffff, 1.2);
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
  mode: 'town',
  currentFloor: 1,
  invTab: 'equip',
  selectedEquipSlot: 'weapon',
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

// --- BroadcastChannel Realtime Sync ---
const channel = new BroadcastChannel('aincrad_raid_sync');
channel.onmessage = (ev) => {
  const msg = ev.data;
  if (!msg || msg.room !== state.roomCode || msg.sender === save.name) return;

  if (msg.type === 'state') {
    let peer = state.remotePeers[msg.sender];
    if (!peer) {
      const mesh = createHeroMesh(msg.weaponId || 'sword_shield', 0x38bdf8, true);
      scene.add(mesh);
      peer = { name: msg.sender, weaponId: msg.weaponId, mesh };
      state.remotePeers[msg.sender] = peer;
      showToast(`⚔️ ${msg.sender} 님이 파티에 합류했습니다!`);
    }
    peer.x = msg.x;
    peer.z = msg.z;
    peer.rotY = msg.rotY;
    peer.hp = msg.hp;
    peer.maxHp = msg.maxHp;
    peer.downed = msg.downed;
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
  if (state.player.mesh) scene.remove(state.player.mesh);
  const stats = getPlayerStats();
  state.player.mesh = createHeroMesh(save.equipped.weapon, stats.wTier.glow, false);
  state.player.mesh.position.set(state.player.x, 0, state.player.z);
  scene.add(state.player.mesh);
}

function syncPlayerMaxHp() {
  const stats = getPlayerStats();
  state.player.maxHp = stats.maxHp;
  if (state.mode === 'town' || state.player.hp > stats.maxHp) {
    state.player.hp = stats.maxHp;
  }
}

function clearCombatEntities() {
  state.allies.forEach((a) => scene.remove(a.mesh));
  state.allies = [];
  if (state.boss) {
    scene.remove(state.boss.mesh);
    state.boss = null;
  }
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
  state.player.x = 0;
  state.player.z = 2;
  state.player.hp = stats.maxHp;
  state.player.maxHp = stats.maxHp;
  state.player.shield = 0;
  state.player.downed = false;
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
  state.player.x = 0;
  state.player.z = 8;
  state.player.rotY = Math.PI;
  state.player.hp = stats.maxHp;
  state.player.maxHp = stats.maxHp;
  state.player.shield = 0;
  state.player.downed = false;
  state.player.dodgeCd = 0;
  state.player.sk1Cd = 0;
  state.player.sk2Cd = 0;
  rebuildPlayerMesh();

  floorMesh.material.color.setHex(floorData.floorColor);
  gridHelper.material.color.setHex(floorData.gridColor);

  if (save.aiSquad) {
    const refAtk = Math.max(stats.patk, stats.matk);
    const aiPresets = [
      { name: 'KLEIN_탱커', weaponId: 'sword_shield', x: -2.5, z: 7.5 },
      { name: 'ASUNA_암살', weaponId: 'twin_daggers', x: 2.5, z: 7.5 },
      { name: 'SILICA_서폿', weaponId: 'grimoire', x: 0, z: 9.8 }
    ];
    aiPresets.forEach((p) => {
      const w = WEAPONS[p.weaponId];
      const mesh = createHeroMesh(p.weaponId, 0x22c55e, true);
      mesh.position.set(p.x, 0, p.z);
      scene.add(mesh);
      state.allies.push({
        name: p.name,
        weaponId: p.weaponId,
        wep: w,
        x: p.x,
        z: p.z,
        hp: Math.round(stats.maxHp * (p.weaponId === 'sword_shield' ? 1.25 : 0.9)),
        maxHp: Math.round(stats.maxHp * (p.weaponId === 'sword_shield' ? 1.25 : 0.9)),
        shield: 0,
        atk: Math.round(refAtk * 0.65),
        downed: false,
        atkTimer: Math.random() * 1.0,
        supportTimer: 4.5,
        mesh
      });
    });
  }

  const bossMesh = createBossMesh(floorNum);
  bossMesh.position.set(0, 0, -5);
  scene.add(bossMesh);

  state.boss = {
    data: floorData,
    x: 0, z: -5, rotY: 0,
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

  document.getElementById('atk-icon').textContent = stats.wep.atkIcon;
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
  else {
    el.textContent = text;
    el.classList.remove('hidden');
  }
}

function createTelegraph({ type, x, z, radius, angle = 0, duration, color, onResolve }) {
  const geom =
    type === 'circle' || type === 'share'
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
  const mesh = new THREE.Mesh(
    new THREE.SphereGeometry(0.22, 8, 8),
    new THREE.MeshBasicMaterial({ color })
  );
  mesh.position.set(sx, 1.1, sz);
  scene.add(mesh);
  state.projectiles.push({ x: sx, z: sz, tx, tz, speed: 24, mesh, onHit });
}

function grantPartyHeal(ratio) {
  const healAmt = Math.round(state.player.maxHp * ratio);
  state.player.hp = Math.min(state.player.maxHp, state.player.hp + healAmt);
  spawnFloatingText(`+${healAmt}`, state.player.x, state.player.z, '#4ade80');
  state.allies.forEach((a) => {
    if (!a.downed) a.hp = Math.min(a.maxHp, a.hp + Math.round(a.maxHp * ratio));
  });
}

function grantPartyShield(ratio) {
  const shAmt = Math.round(state.player.maxHp * ratio);
  state.player.shield = Math.min(state.player.maxHp * 0.65, state.player.shield + shAmt);
  spawnFloatingText(`SHIELD +${shAmt}`, state.player.x, state.player.z, '#38bdf8');
  state.allies.forEach((a) => {
    if (!a.downed) a.shield = Math.min(a.maxHp * 0.65, a.shield + Math.round(a.maxHp * ratio));
  });
}

// --- Combat Actions (Uses Separate Physical / Magic Scaling) ---
function performAttack(skillObj = null) {
  if (state.mode !== 'combat' || state.player.downed || !state.boss) return;
  const stats = getPlayerStats();
  const wep = stats.wep;
  const range = skillObj?.range || wep.range;
  const staggerGain = skillObj ? skillObj.stagger : 10;
  const scale = skillObj ? skillObj.scale : wep.scale;
  const dmgType = skillObj ? skillObj.dmgType : wep.dmgType;

  state.player.swingTimer = 0.2;

  if (skillObj?.healParty) {
    grantPartyHeal(skillObj.healParty);
    showToast(`💚 ${skillObj.name}! 파티 체력 회복!`);
  }
  if (skillObj?.shieldParty) {
    grantPartyShield(skillObj.shieldParty);
    showToast(`💠 ${skillObj.name}! 파티 전원 보호막 부여!`);
  }
  if (skillObj?.blinkToBoss) {
    state.player.x = state.boss.x - Math.sin(state.boss.rotY) * 2.1;
    state.player.z = state.boss.z - Math.cos(state.boss.rotY) * 2.1;
    clampArenaPos(state.player);
    state.player.invulnTimer = 0.4;
    showToast('👤 그림자 습격! 보스 후방 급습!');
  }

  let targetEntity = state.boss;
  let isTotemTarget = false;
  for (const t of state.totems) {
    if (Math.hypot(t.x - state.player.x, t.z - state.player.z) <= range + 1.0) {
      targetEntity = t;
      isTotemTarget = true;
      break;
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
            if (state.totems.length === 0) {
              setMechanicBanner('');
              showToast('🔥 보스의 독 방어막이 해제되었습니다!');
            }
          }
        }
      } else if (state.boss) {
        let finalDmg = dmg;
        if (state.totems.length > 0) finalDmg = Math.round(finalDmg * 0.25);
        if (state.boss.staggeredTimer > 0) finalDmg = Math.round(finalDmg * 1.45);

        applyBossDamage(finalDmg, isCrit, false, staggerGain, dmgType);
        if (!wep.isRanged) state.hitstopTimer = 0.03;
        if (skillObj) state.shakeTimer = 0.14;

        channel.postMessage({
          room: state.roomCode,
          sender: save.name,
          type: 'boss_dmg',
          amount: finalDmg
        });
      }
    };

    if (wep.isRanged) {
      const pColor = skillObj?.projColor || wep.projColor || 0x38bdf8;
      spawnProjectile(state.player.x, state.player.z, targetEntity.x, targetEntity.z, pColor, resolveHit);
    } else {
      resolveHit();
    }
  } else if (!wep.isRanged) {
    state.player.x += Math.sin(state.player.rotY) * 0.45;
    state.player.z += Math.cos(state.player.rotY) * 0.45;
  }
}

function applyBossDamage(dmg, isCrit = false, fromRemote = false, staggerGain = 0, dmgType = 'phys') {
  if (!state.boss || state.boss.hp <= 0) return;
  state.boss.hp = Math.max(0, state.boss.hp - dmg);

  if (!fromRemote) {
    const color = isCrit ? '#fbbf24' : dmgType === 'mag' ? '#c084fc' : '#ffffff';
    spawnFloatingText(
      isCrit ? `CRIT ${dmg}!` : `${dmg}`,
      state.boss.x + (Math.random() - 0.5),
      state.boss.z,
      color
    );
  }

  if (state.boss.staggeredTimer <= 0 && staggerGain > 0) {
    state.boss.stagger = Math.min(100, state.boss.stagger + staggerGain);
    if (state.boss.stagger >= 100) {
      state.boss.stagger = 0;
      state.boss.staggeredTimer = 4.0;
      state.boss.castingSpecial = false;
      setMechanicBanner('⚡ 무력화(BREAK) 성공! 4초간 보스 행동 불능 & 피해량 145%!');
      showToast('💥 보스 무력화(STAGGER BREAK)!');
    }
  }

  if (
    state.boss.data.mechanicType === 'emperor_phase2' &&
    !state.boss.phase2 &&
    state.boss.hp <= state.boss.maxHp * 0.5
  ) {
    state.boss.phase2 = true;
    state.shakeTimer = 0.35;
    setMechanicBanner('❄️ [2페이즈 각성] 프로스트 엠퍼러가 빙결 폭풍을 개방합니다!');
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
  save.core += f.rewardCore;
  save.statPoints += f.rewardStatPts || 5;
  if (f.floor >= save.unlockedFloor && f.floor < 5) save.unlockedFloor = f.floor + 1;
  persistSave();

  document.getElementById('result-title').textContent = `FLOOR 0${f.floor} CLEAR!`;
  document.getElementById('result-desc').textContent = `${f.name} 토벌 완료! 다음 층과 새로운 장비 세트가 개방되었습니다.`;
  document.getElementById('result-rewards').innerHTML = `
    <div>💰 획득 콜(Col): <strong>+${f.rewardCol}</strong></div>
    <div>💎 강화석: <strong>+${f.rewardStone}</strong> | 🔥 보스 코어: <strong>+${f.rewardCore}</strong></div>
    <div>📊 능력치 포인트: <strong>+${f.rewardStatPts || 5} pt</strong></div>
  `;
  document.getElementById('modal-result').classList.remove('hidden');
  updateHud();
}

function handleDefeat() {
  clearCombatEntities();
  state.mode = 'town';
  document.getElementById('result-title').textContent = 'PARTY WIPED';
  document.getElementById('result-desc').textContent = '파티가 전멸했습니다. 인벤토리에서 스탯과 세트 장비를 정비하세요.';
  document.getElementById('result-rewards').innerHTML = '<div>💡 팁: 인벤토리에서 능력치 포인트를 투자하고 세트 옵션을 맞춰보세요!</div>';
  document.getElementById('modal-result').classList.remove('hidden');
}

// --- Boss AI & AI Squad ---
function updateBoss(dt) {
  const b = state.boss;
  if (!b || b.hp <= 0) return;

  if (b.staggeredTimer > 0) {
    b.staggeredTimer -= dt;
    b.mesh.rotation.z = Math.sin(performance.now() * 0.03) * 0.14;
    if (b.staggeredTimer <= 0) {
      b.mesh.rotation.z = 0;
      if (state.totems.length === 0) setMechanicBanner('');
    }
    return;
  }

  const candidates = [];
  if (!state.player.downed) candidates.push({ isPlayer: true, ref: state.player });
  state.allies.forEach((a) => {
    if (!a.downed) candidates.push({ isPlayer: false, ref: a });
  });
  if (candidates.length === 0) return handleDefeat();

  let target = candidates[0];
  const tankAlly = candidates.find((c) => !c.isPlayer && c.ref.weaponId === 'sword_shield');
  if (tankAlly && save.equipped.weapon !== 'sword_shield' && Math.random() < 0.65) target = tankAlly;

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
            b.castingSpecial = false;
            setMechanicBanner('');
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
  state.allies.forEach((a) => {
    if (a.downed && Math.hypot(a.x - state.player.x, a.z - state.player.z) < 2.5) nearDowned = a;
  });
  document.getElementById('btn-revive').classList.toggle('hidden', !(nearDowned && !state.player.downed));

  state.allies.forEach((a) => {
    a.mesh.rotation.z = a.downed ? Math.PI / 2 : 0;
    if (a.downed) return;

    if (a.weaponId === 'grimoire') {
      a.supportTimer -= dt;
      if (a.supportTimer <= 0) {
        a.supportTimer = 8.5;
        if (state.player.hp < state.player.maxHp * 0.65) {
          grantPartyHeal(0.22);
          showToast(`💚 [${a.name}] 성스러운 치유 시전!`);
        } else {
          grantPartyShield(0.25);
          showToast(`💠 [${a.name}] 아케인 보호막 전개!`);
        }
      }
    }

    if (state.player.downed) {
      const dx = state.player.x - a.x;
      const dz = state.player.z - a.z;
      const d = Math.hypot(dx, dz);
      if (d > 1.4) {
        a.x += (dx / d) * 6.0 * dt;
        a.z += (dz / d) * 6.0 * dt;
      } else {
        state.player.reviveProgress += dt;
        if (state.player.reviveProgress >= 2.0) {
          state.player.downed = false;
          state.player.hp = Math.round(state.player.maxHp * 0.6);
          state.player.reviveProgress = 0;
          showToast(`💚 ${a.name} 님이 당신을 부활시켰습니다!`);
        }
      }
      a.mesh.position.set(a.x, 0, a.z);
      return;
    }

    const shareTg = state.telegraphs.find((tg) => tg.type === 'share');
    let goalX = state.boss.x;
    let goalZ = state.boss.z;
    let targetTotem = null;

    if (shareTg) {
      goalX = shareTg.x;
      goalZ = shareTg.z;
    } else if (state.totems.length > 0) {
      targetTotem = state.totems[0];
      goalX = targetTotem.x;
      goalZ = targetTotem.z;
    }

    const dx = goalX - a.x;
    const dz = goalZ - a.z;
    const dist = Math.hypot(dx, dz);
    const desiredRange = shareTg ? 0.8 : a.wep.range;

    if (dist > desiredRange) {
      a.x += (dx / dist) * 5.6 * dt;
      a.z += (dz / dist) * 5.6 * dt;
    }
    a.mesh.position.set(a.x, 0, a.z);
    a.mesh.rotation.y = Math.atan2(dx, dz);

    a.atkTimer -= dt;
    if (a.atkTimer <= 0 && dist <= desiredRange + 1.2 && !shareTg) {
      a.atkTimer = a.wep.atkCd * 2.2;
      if (targetTotem) {
        targetTotem.hp -= a.atk;
        if (targetTotem.hp <= 0) {
          scene.remove(targetTotem.mesh);
          state.totems.shift();
          if (state.totems.length === 0) setMechanicBanner('');
        }
      } else {
        if (a.wep.isRanged) {
          spawnProjectile(a.x, a.z, state.boss.x, state.boss.z, a.wep.projColor, () => {
            applyBossDamage(a.atk, false, false, 6, a.wep.dmgType);
          });
        } else {
          applyBossDamage(a.atk, false, false, a.weaponId === 'sword_shield' ? 16 : 7, a.wep.dmgType);
        }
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
  keys[e.code] = true;
  if (e.code === 'Space') triggerAttack();
  if (e.code === 'ShiftLeft') triggerDodge();
  if (e.code === 'KeyQ') triggerSkill1();
  if (e.code === 'KeyE') triggerSkill2();
});
window.addEventListener('keyup', (e) => (keys[e.code] = false));

function handleJoyMove(clientX, clientY) {
  const rect = joyZone.getBoundingClientRect();
  const cx = rect.left + rect.width / 2;
  const cy = rect.top + rect.height / 2;
  let ox = clientX - cx;
  let oy = clientY - cy;
  const maxR = 38;
  const dist = Math.hypot(ox, oy);
  if (dist > maxR) {
    ox = (ox / dist) * maxR;
    oy = (oy / dist) * maxR;
  }
  joyStick.style.transform = `translate(${ox}px, ${oy}px)`;
  joy.dx = ox / maxR;
  joy.dz = oy / maxR;
}

joyZone.addEventListener('touchstart', (e) => { e.preventDefault(); joy.active = true; handleJoyMove(e.touches[0].clientX, e.touches[0].clientY); });
joyZone.addEventListener('touchmove', (e) => { e.preventDefault(); if (joy.active) handleJoyMove(e.touches[0].clientX, e.touches[0].clientY); });
joyZone.addEventListener('touchend', () => { joy.active = false; joy.dx = 0; joy.dz = 0; joyStick.style.transform = 'translate(0px, 0px)'; });

function triggerAttack() {
  if (state.player.atkCd > 0) return;
  const stats = getPlayerStats();
  state.player.atkCd = stats.effectiveAtkCd;
  performAttack(null);
}

function triggerDodge() {
  if (state.player.dodgeCd > 0 || state.player.downed) return;
  const stats = getPlayerStats();
  state.player.dodgeCd = Math.max(0.6, stats.wep.dodgeCd * (1 - stats.cdr));
  state.player.invulnTimer = 0.55;
  state.player.x += Math.sin(state.player.rotY) * 3.1;
  state.player.z += Math.cos(state.player.rotY) * 3.1;
  clampArenaPos(state.player);
  spawnFloatingText('DODGE', state.player.x, state.player.z, '#34d399');
}

function triggerSkill1() {
  if (state.player.sk1Cd > 0 || state.player.downed) return;
  const stats = getPlayerStats();
  state.player.sk1Cd = Math.max(0.8, stats.sk1.cd * (1 - stats.cdr));
  performAttack(stats.sk1);
}

function triggerSkill2() {
  if (state.player.sk2Cd > 0 || state.player.downed) return;
  const stats = getPlayerStats();
  state.player.sk2Cd = Math.max(0.8, stats.sk2.cd * (1 - stats.cdr));
  performAttack(stats.sk2);
}

document.getElementById('btn-attack').addEventListener('click', triggerAttack);
document.getElementById('btn-dodge').addEventListener('click', triggerDodge);
document.getElementById('btn-skill1').addEventListener('click', triggerSkill1);
document.getElementById('btn-skill2').addEventListener('click', triggerSkill2);
document.getElementById('btn-revive').addEventListener('click', () => {
  state.allies.forEach((a) => {
    if (a.downed && Math.hypot(a.x - state.player.x, a.z - state.player.z) < 2.8) {
      a.downed = false;
      a.hp = Math.round(a.maxHp * 0.65);
      showToast(`💚 ${a.name} 부활 완료!`);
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
  if (r > 16.2) {
    ent.x = (ent.x / r) * 16.2;
    ent.z = (ent.z / r) * 16.2;
  }
}

// --- HUD & Floating Text ---
function spawnFloatingText(text, wx, wz, color) {
  const vec = new THREE.Vector3(wx, 1.8, wz).project(camera);
  const sx = (vec.x * 0.5 + 0.5) * window.innerWidth;
  const sy = (-vec.y * 0.5 + 0.5) * window.innerHeight;
  const el = document.createElement('div');
  el.className = 'dmg-float';
  el.textContent = text;
  el.style.left = `${sx}px`;
  el.style.top = `${sy}px`;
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
  const stats = getPlayerStats();
  document.getElementById('hud-weapon-badge').textContent = stats.wep.shortName;
  const dmgBadge = document.getElementById('hud-dmg-badge');
  dmgBadge.textContent = stats.wep.dmgType === 'mag' ? '마공' : '물공';
  dmgBadge.className = `dmg-type-badge ${stats.wep.dmgType}`;

  document.getElementById('hud-patk').textContent = stats.patk;
  document.getElementById('hud-matk').textContent = stats.matk;
  document.getElementById('hud-aspd').textContent = `+${(stats.atkSpeedPct * 100).toFixed(1)}%`;
  document.getElementById('hud-cdr').textContent = `${Math.round(stats.cdr * 100)}%`;

  document.getElementById('hud-col').textContent = save.col.toLocaleString();
  document.getElementById('hud-stone').textContent = save.stone;
  document.getElementById('hud-core').textContent = save.core;

  const hpPct = Math.max(0, (state.player.hp / state.player.maxHp) * 100);
  const shPct = Math.min(100, (state.player.shield / state.player.maxHp) * 100);
  const hpFill = document.getElementById('hud-hp-fill');
  hpFill.style.width = `${hpPct}%`;
  hpFill.classList.toggle('low', hpPct < 30);
  document.getElementById('hud-shield-fill').style.width = `${shPct}%`;
  document.getElementById('hud-hp-text').textContent =
    state.player.shield > 0
      ? `${state.player.hp} (+${state.player.shield}) / ${state.player.maxHp}`
      : `${state.player.hp} / ${state.player.maxHp}`;

  const partyList = document.getElementById('party-mini-list');
  partyList.innerHTML = state.allies
    .map(
      (a) => `
    <div class="party-mini-item">
      <span>${a.name.split('_')[0]}</span>
      <div class="mini-hp-track"><div class="mini-hp-fill" style="width:${Math.max(0, (a.hp / a.maxHp) * 100)}%"></div></div>
    </div>`
    )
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
  if (val > 0.05) {
    el.textContent = val.toFixed(1);
    el.classList.add('active');
  } else {
    el.classList.remove('active');
  }
}

// --- Modal Navigation ---
function closeAllModals() {
  document.querySelectorAll('.modal').forEach((m) => m.classList.add('hidden'));
}

document.querySelectorAll('.close-modal').forEach((btn) => btn.addEventListener('click', closeAllModals));
document.getElementById('btn-return-town').addEventListener('click', () => { closeAllModals(); enterTown(); });

document.querySelectorAll('.sao-dock-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    const target = btn.dataset.modal;
    if (target === 'modal-inventory') renderInventoryModal();
    if (target === 'modal-tower') renderTowerModal();
    if (target === 'modal-forge') renderForgeModal();
    if (target === 'modal-party') renderPartyModal();
    document.getElementById(target).classList.remove('hidden');
  });
});

document.getElementById('btn-open-menu').addEventListener('click', () => {
  if (state.mode === 'combat') {
    if (confirm('전투를 중단하고 거점 마을로 귀환할까요?')) enterTown();
  } else {
    renderPartyModal();
    document.getElementById('modal-party').classList.remove('hidden');
  }
});

// --- INVENTORY MODAL (Equipment/Sets + Weapon Skills + 6 Stats) ---
document.querySelectorAll('.inv-tab-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    state.invTab = btn.dataset.invtab;
    renderInventoryModal();
  });
});

document.getElementById('btn-unlock-all-gear').addEventListener('click', () => {
  save.unlockAllGear = true;
  save.statPoints = Math.max(save.statPoints, 30);
  persistSave();
  renderInventoryModal();
  showToast('🔓 전체 세트 장비(질풍/제왕) 및 테스트 스탯이 해금되었습니다!');
});

function formatStatBadges(obj) {
  if (!obj) return '';
  const labels = { str: '힘', vit: '활력', agi: '민첩', dex: '재주', res: '수완', wil: '의지' };
  return Object.entries(obj)
    .map(([k, v]) => `${labels[k]}+${v}`)
    .join(' · ');
}

function renderInventoryModal() {
  document.querySelectorAll('.inv-tab-btn').forEach((b) => {
    b.classList.toggle('active', b.dataset.invtab === state.invTab);
  });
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
    const isWeapon = s.id === 'weapon';
    const equippedObj = isWeapon ? WEAPONS[save.equipped.weapon] : GEAR_ITEMS[save.equipped[s.id]];
    const icon = isWeapon ? equippedObj.atkIcon : s.icon;
    const itemName = isWeapon ? equippedObj.shortName : equippedObj ? equippedObj.name : '비어있음';
    return `
      <div class="equip-slot-btn ${isWeapon ? 'weapon-slot' : ''} ${state.selectedEquipSlot === s.id ? 'active-slot' : ''}" data-slot="${s.id}">
        <span class="slot-label">${s.name}</span>
        <span class="slot-icon">${icon}</span>
        <span class="slot-item-name">${itemName}</span>
      </div>`;
  }).join('');

  grid.querySelectorAll('.equip-slot-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.selectedEquipSlot = btn.dataset.slot;
      renderEquipPane();
    });
  });

  // Active Sets Summary
  const setsBox = document.getElementById('active-sets-box');
  if (stats.activeSets.length === 0) {
    setsBox.innerHTML = '<div class="set-title-line">활성화된 세트 옵션 없음</div>';
  } else {
    setsBox.innerHTML = stats.activeSets
      .map(({ set, count }) => {
        const lines = set.bonuses
          .map(
            (b) =>
              `<div class="${count >= b.req ? 'set-bonus-on' : 'set-bonus-off'}">${count >= b.req ? '✔' : '▫'} [${b.req}세트] ${b.desc}</div>`
          )
          .join('');
        return `<div class="set-title-line">★ ${set.name} (${count}/6) - ${set.tag}</div>${lines}`;
      })
      .join('<hr style="border:none;border-top:1px solid #334155;margin:5px 0"/>');
  }

  // Slot Item Picker
  const slotMeta = EQUIP_SLOTS.find((s) => s.id === state.selectedEquipSlot);
  document.getElementById('slot-picker-title').textContent = `${slotMeta.icon} ${slotMeta.name} 교체`;
  const listEl = document.getElementById('slot-items-list');

  if (state.selectedEquipSlot === 'weapon') {
    listEl.innerHTML = Object.values(WEAPONS)
      .map((w) => {
        const isEq = save.equipped.weapon === w.id;
        const typeLabel = w.dmgType === 'mag' ? '마법공격력(마공)' : '물리공격력(물공)';
        return `
          <div class="gear-item-card ${isEq ? 'equipped' : ''}" data-wepid="${w.id}">
            <div class="gear-top">
              <h4>${w.atkIcon} ${w.name} ${isEq ? '(장착중)' : ''}</h4>
              <span class="gear-badge">${typeLabel}</span>
            </div>
            <div class="gear-stats">
              물공 ${w.basePatk} | 마공 ${w.baseMatk} | 기본공속 ${w.atkCd}s | ${formatStatBadges(w.bonusStats)}
            </div>
            <div class="gear-stats" style="color:#7dd3fc;margin-top:2px">
              전용 스킬: ${w.skillPool.map((sid) => SKILLS[sid].name).join(' / ')}
            </div>
          </div>`;
      })
      .join('');

    listEl.querySelectorAll('.gear-item-card').forEach((card) => {
      card.addEventListener('click', () => {
        save.equipped.weapon = card.dataset.wepid;
        persistSave();
        rebuildPlayerMesh();
        syncPlayerMaxHp();
        updateHud();
        renderEquipPane();
        showToast(`⚔️ 무기 교체: ${WEAPONS[save.equipped.weapon].name} (전용 스킬 자동 연동)`);
      });
    });
  } else {
    const items = Object.values(GEAR_ITEMS).filter((it) => it.slot === state.selectedEquipSlot);
    listEl.innerHTML = items
      .map((it) => {
        const setInfo = GEAR_SETS[it.setId];
        const unlocked = save.unlockAllGear || save.unlockedFloor >= setInfo.unlockFloor;
        const isEq = save.equipped[state.selectedEquipSlot] === it.id;
        return `
          <div class="gear-item-card ${isEq ? 'equipped' : ''} ${unlocked ? '' : 'locked'}" data-gearid="${it.id}" data-unlocked="${unlocked}">
            <div class="gear-top">
              <h4>${it.name} ${isEq ? '(장착중)' : ''}</h4>
              <span class="gear-badge">${setInfo.name}</span>
            </div>
            <div class="gear-stats">
              HP +${it.hp} | 방어 +${it.def} | ${formatStatBadges(it.stats)}
              ${unlocked ? '' : `<br/><span style="color:#f87171">🔒 ${setInfo.unlockFloor}층 도달 시 해금 (또는 상단 [전체장비 체험])</span>`}
            </div>
          </div>`;
      })
      .join('');

    listEl.querySelectorAll('.gear-item-card').forEach((card) => {
      card.addEventListener('click', () => {
        if (card.dataset.unlocked !== 'true') return showToast('🔒 해당 층을 클리어하거나 [전체장비 체험]을 누르세요!');
        save.equipped[state.selectedEquipSlot] = card.dataset.gearid;
        persistSave();
        syncPlayerMaxHp();
        updateHud();
        renderEquipPane();
        showToast(`🛡️ [${GEAR_ITEMS[card.dataset.gearid].name}] 장착 완료!`);
      });
    });
  }
}

function renderSkillPane() {
  const stats = getPlayerStats();
  const wep = stats.wep;
  const [sk1, sk2] = getEquippedWeaponSkills(wep.id);

  document.getElementById('skill-weapon-banner').innerHTML = `
    <strong>장착 무기: ${wep.atkIcon} ${wep.name}</strong>
    <span style="margin-left:6px;color:#fbbf24">(${wep.dmgType === 'mag' ? '마법공격력 기반' : '물리공격력 기반'} · 쿨감 ${Math.round(stats.cdr * 100)}% 적용)</span>
    <div style="font-size:11px;color:#94a3b8;margin-top:3px">무기를 변경하면 해당 무기의 전용 스킬이 활성화됩니다.</div>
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
  poolEl.innerHTML =
    wep.skillPool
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
      .join('') +
    `<div class="skill-pool-card" style="opacity:0.6;border-style:dashed">
       <div class="skill-pool-info">
         <h4>➕ 추후 스킬 확장 슬롯 (개발 예정)</h4>
         <p>무기별 신규 스킬 및 마법전사/물리마법사 하이브리드 스킬이 이 풀에 추가됩니다.</p>
       </div>
     </div>`;

  poolEl.querySelectorAll('.set-sk-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const slotIdx = Number(btn.dataset.slot);
      const sid = btn.dataset.sid;
      const cur = [sk1.id, sk2.id];
      const otherIdx = slotIdx === 0 ? 1 : 0;
      if (cur[otherIdx] === sid) {
        // Swap slots cleanly
        cur[otherIdx] = cur[slotIdx];
      }
      cur[slotIdx] = sid;
      save.weaponSkillLoadout[wep.id] = cur;
      persistSave();
      renderSkillPane();
      showToast(`⚡ 스킬 슬롯 ${slotIdx + 1}번에 [${SKILLS[sid].name}] 배치 완료!`);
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
    const gearBonus = total - invested;
    return `
      <div class="stat-row">
        <div class="stat-row-left">
          <div class="stat-row-title">${st.name}</div>
          <div class="stat-row-effect">${st.effect}</div>
        </div>
        <div class="stat-row-ctrl">
          <button class="stat-step-btn minus" data-stat="${st.key}">-</button>
          <div class="stat-val-badge">${total}<br/><small style="font-size:9px;color:#94a3b8">(${invested}+${gearBonus})</small></div>
          <button class="stat-step-btn plus" data-stat="${st.key}">+</button>
        </div>
      </div>`;
  }).join('');

  listEl.querySelectorAll('.stat-step-btn.plus').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (save.statPoints <= 0) return showToast('❌ 잔여 능력치 포인트가 부족합니다.');
      save.allocStats[btn.dataset.stat]++;
      save.statPoints--;
      persistSave();
      syncPlayerMaxHp();
      updateHud();
      renderStatsPane();
    });
  });

  listEl.querySelectorAll('.stat-step-btn.minus').forEach((btn) => {
    btn.addEventListener('click', () => {
      const k = btn.dataset.stat;
      if ((save.allocStats[k] || 0) <= 0) return;
      save.allocStats[k]--;
      save.statPoints++;
      persistSave();
      syncPlayerMaxHp();
      updateHud();
      renderStatsPane();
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
  Object.keys(save.allocStats).forEach((k) => {
    refunded += save.allocStats[k] || 0;
    save.allocStats[k] = 0;
  });
  save.statPoints += refunded;
  persistSave();
  syncPlayerMaxHp();
  updateHud();
  renderStatsPane();
  showToast(`🔄 투자된 능력치 ${refunded} pt가 모두 초기화되었습니다.`);
});

// --- Tower, Forge & Party Modals ---
function renderTowerModal() {
  const list = document.getElementById('floor-list');
  list.innerHTML = FLOORS.map((f) => {
    const unlocked = !f.lockedFuture && f.floor <= save.unlockedFloor;
    return `
      <div class="floor-item">
        <img src="${f.portrait}" alt="${f.name}" />
        <div class="floor-meta">
          <h4>${f.floor}층 - ${f.name}</h4>
          <p>${f.gimmick}</p>
        </div>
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
  save.unlockedFloor = 5;
  save.unlockAllGear = true;
  persistSave();
  renderTowerModal();
  showToast('🔓 1~5층 보스 레이드 및 전체 세트 장비가 해금되었습니다!');
});

function renderForgeModal() {
  const stats = getPlayerStats();
  document.getElementById('forge-weapon-tier').textContent = `TIER ${save.weaponTier}`;
  document.getElementById('forge-weapon-name').textContent = `${stats.wTier.name} (${stats.wep.shortName}) +${save.weaponPlus}`;
  document.getElementById('forge-weapon-stats').textContent =
    `물공: ${stats.patk} | 마공: ${stats.matk} | 치명타: ${Math.round(stats.crit * 100)}% | 천장: +${save.weaponPity}%`;

  const nextW = WEAPON_TIERS[save.weaponTier];
  const craftWBtn = document.getElementById('btn-craft-weapon');
  if (nextW) {
    craftWBtn.textContent = `T${nextW.tier} 승급 (${nextW.costCol} Col + 코어 ${nextW.costCore})`;
    craftWBtn.disabled = false;
  } else {
    craftWBtn.textContent = '최고 티어 달성';
    craftWBtn.disabled = true;
  }

  document.getElementById('forge-armor-tier').textContent = `TIER ${save.armorTier}`;
  document.getElementById('forge-armor-name').textContent = `${stats.aTier.name} +${save.armorPlus}`;
  document.getElementById('forge-armor-stats').textContent =
    `최대 HP: ${stats.maxHp} | 방어력: ${stats.def} | 천장: +${save.armorPity}%`;

  const nextA = ARMOR_TIERS[save.armorTier];
  const craftABtn = document.getElementById('btn-craft-armor');
  if (nextA) {
    craftABtn.textContent = `T${nextA.tier} 승급 (${nextA.costCol} Col + 코어 ${nextA.costCore})`;
    craftABtn.disabled = false;
  } else {
    craftABtn.textContent = '최고 티어 달성';
    craftABtn.disabled = true;
  }
}

document.getElementById('btn-enhance-weapon').addEventListener('click', () => {
  if (save.col < 100 || save.stone < 1) return showToast('❌ 콜(100) 또는 강화석(1)이 부족합니다.');
  save.col -= 100;
  save.stone -= 1;
  const baseRate = save.weaponPlus < 3 ? 100 : Math.max(30, 90 - save.weaponPlus * 8);
  const finalRate = Math.min(100, baseRate + save.weaponPity);
  if (Math.random() * 100 < finalRate) {
    save.weaponPlus++;
    save.weaponPity = 0;
    showToast(`✨ 무기 강화 성공! (+${save.weaponPlus})`);
  } else {
    save.weaponPity += 15;
    showToast('💦 강화 실패 (장비 유지, 천장 +15%)');
  }
  persistSave();
  renderForgeModal();
  updateHud();
});

document.getElementById('btn-craft-weapon').addEventListener('click', () => {
  const nextW = WEAPON_TIERS[save.weaponTier];
  if (!nextW) return;
  if (save.col < nextW.costCol || save.core < nextW.costCore) return showToast('❌ 제작 재료가 부족합니다.');
  save.col -= nextW.costCol;
  save.core -= nextW.costCore;
  save.weaponTier++;
  save.weaponPlus = 0;
  save.weaponPity = 0;
  persistSave();
  rebuildPlayerMesh();
  renderForgeModal();
  updateHud();
  showToast(`🔥 무기 티어 승급 [${nextW.name}] 완료!`);
});

document.getElementById('btn-enhance-armor').addEventListener('click', () => {
  if (save.col < 100 || save.stone < 1) return showToast('❌ 콜(100) 또는 강화석(1)이 부족합니다.');
  save.col -= 100;
  save.stone -= 1;
  const baseRate = save.armorPlus < 3 ? 100 : Math.max(30, 90 - save.armorPlus * 8);
  const finalRate = Math.min(100, baseRate + save.armorPity);
  if (Math.random() * 100 < finalRate) {
    save.armorPlus++;
    save.armorPity = 0;
    showToast(`✨ 방어구 강화 성공! (+${save.armorPlus})`);
  } else {
    save.armorPity += 15;
    showToast('💦 강화 실패 (장비 유지, 천장 +15%)');
  }
  persistSave();
  syncPlayerMaxHp();
  renderForgeModal();
  updateHud();
});

document.getElementById('btn-craft-armor').addEventListener('click', () => {
  const nextA = ARMOR_TIERS[save.armorTier];
  if (!nextA) return;
  if (save.col < nextA.costCol || save.core < nextA.costCore) return showToast('❌ 제작 재료가 부족합니다.');
  save.col -= nextA.costCol;
  save.core -= nextA.costCore;
  save.armorTier++;
  save.armorPlus = 0;
  save.armorPity = 0;
  persistSave();
  syncPlayerMaxHp();
  renderForgeModal();
  updateHud();
  showToast(`🛡️ 방어구 티어 승급 [${nextA.name}] 완료!`);
});

function renderPartyModal() {
  document.getElementById('room-code-display').textContent = state.roomCode;
  document.getElementById('chk-ai-squad').checked = save.aiSquad;
  const roster = document.getElementById('party-roster');
  const peers = Object.values(state.remotePeers);
  const myWep = WEAPONS[save.equipped.weapon].name;
  roster.innerHTML = `
    <div class="roster-row"><span>👑 ${save.name} (나)</span><span>${myWep}</span></div>
    ${peers.map((p) => `<div class="roster-row"><span>🌐 ${p.name}</span><span>${WEAPONS[p.weaponId]?.name || '무기'}</span></div>`).join('')}
    ${save.aiSquad ? '<div class="roster-row"><span>🤖 AI 스쿼드 (검&방패 · 쌍단검 · 마법서)</span><span>자동 편성</span></div>' : ''}
  `;
}

document.getElementById('btn-new-room').addEventListener('click', () => {
  state.roomCode = Math.random().toString(36).substring(2, 6).toUpperCase();
  renderPartyModal();
  showToast(`🔑 새 파티 방 코드: ${state.roomCode}`);
});

document.getElementById('btn-join-room').addEventListener('click', () => {
  const code = document.getElementById('input-room-code').value.trim().toUpperCase();
  if (code.length === 4) {
    state.roomCode = code;
    renderPartyModal();
    showToast(`🌐 방 [${code}] 에 접속했습니다!`);
  }
});

document.getElementById('chk-ai-squad').addEventListener('change', (e) => {
  save.aiSquad = e.target.checked;
  persistSave();
  renderPartyModal();
});

// --- Main Loop ---
let lastTime = performance.now();
let syncAccum = 0;

function animate(now) {
  requestAnimationFrame(animate);
  const dt = Math.min(0.05, (now - lastTime) / 1000);
  lastTime = now;

  if (state.hitstopTimer > 0) {
    state.hitstopTimer -= dt;
    renderer.render(scene, camera);
    return;
  }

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
    let mx = joy.dx;
    let mz = joy.dz;
    if (keys['KeyW'] || keys['ArrowUp']) mz -= 1;
    if (keys['KeyS'] || keys['ArrowDown']) mz += 1;
    if (keys['KeyA'] || keys['ArrowLeft']) mx -= 1;
    if (keys['KeyD'] || keys['ArrowRight']) mx += 1;

    const len = Math.hypot(mx, mz);
    if (len > 0.05 && !state.player.downed) {
      const stats = getPlayerStats();
      mx /= Math.max(1, len);
      mz /= Math.max(1, len);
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
      const dx = p.tx - p.x;
      const dz = p.tz - p.z;
      const dist = Math.hypot(dx, dz);
      if (dist <= p.speed * dt + 0.4) {
        scene.remove(p.mesh);
        state.projectiles.splice(i, 1);
        if (p.onHit) p.onHit();
      } else {
        p.x += (dx / dist) * p.speed * dt;
        p.z += (dz / dist) * p.speed * dt;
        p.mesh.position.set(p.x, 1.1, p.z);
      }
    }

    for (let i = state.telegraphs.length - 1; i >= 0; i--) {
      const tg = state.telegraphs[i];
      tg.timer -= dt;
      if (tg.type === 'share') {
        tg.x = state.player.x;
        tg.z = state.player.z;
        tg.mesh.position.set(tg.x, 0.05, tg.z);
      }
      tg.mesh.material.opacity = 0.25 + (1 - tg.timer / tg.maxDuration) * 0.45;
      if (tg.timer <= 0) {
        scene.remove(tg.mesh);
        state.telegraphs.splice(i, 1);
        if (tg.onResolve) tg.onResolve();
      }
    }

    updateBoss(dt);
    updateAllies(dt);

    let shakeX = 0;
    let shakeZ = 0;
    if (state.shakeTimer > 0) {
      state.shakeTimer -= dt;
      shakeX = (Math.random() - 0.5) * 0.45;
      shakeZ = (Math.random() - 0.5) * 0.45;
    }
    camera.position.lerp(
      new THREE.Vector3(state.player.x + shakeX, 15.5, state.player.z + 11.5 + shakeZ),
      0.12
    );
    camera.lookAt(state.player.x, 0.6, state.player.z - 1.5);

    syncAccum += dt;
    if (syncAccum >= 0.1) {
      syncAccum = 0;
      channel.postMessage({
        room: state.roomCode,
        sender: save.name,
        type: 'state',
        weaponId: save.equipped.weapon,
        x: state.player.x,
        z: state.player.z,
        rotY: state.player.rotY,
        hp: state.player.hp,
        maxHp: state.player.maxHp,
        downed: state.player.downed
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

enterTown();
requestAnimationFrame(animate);
