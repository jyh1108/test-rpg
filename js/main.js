import * as THREE from 'three';
import { MAIN_CLASSES, WEAPONS, WEAPON_TIERS, ARMOR_TIERS, FLOORS } from './data.js';
import { createHeroMesh, createBossMesh, createTotemMesh } from './models.js';

// --- Persistent Player State (with v1 -> v2 migration) ---
const DEFAULT_SAVE = {
  name: 'PLAYER_' + Math.floor(10 + Math.random() * 89),
  mainClass: 'warrior',
  weaponId: 'sword_shield',
  unlockedFloor: 1,
  col: 500,
  stone: 5,
  core: 1,
  weaponTier: 1,
  weaponPlus: 0,
  weaponPity: 0,
  armorTier: 1,
  armorPlus: 0,
  armorPity: 0,
  aiSquad: true
};

let save = loadSave();

function loadSave() {
  try {
    const raw = localStorage.getItem('aincrad_raid_save_v1');
    const parsed = raw ? { ...DEFAULT_SAVE, ...JSON.parse(raw) } : { ...DEFAULT_SAVE };
    if (!WEAPONS[parsed.weaponId]) {
      parsed.mainClass = 'warrior';
      parsed.weaponId = 'sword_shield';
    } else {
      parsed.mainClass = WEAPONS[parsed.weaponId].classId;
    }
    return parsed;
  } catch {
    return { ...DEFAULT_SAVE };
  }
}

function persistSave() {
  try {
    localStorage.setItem('aincrad_raid_save_v1', JSON.stringify(save));
  } catch {}
}

// --- Computed Stats ---
function getPlayerStats() {
  const wep = WEAPONS[save.weaponId] || WEAPONS.sword_shield;
  const cls = MAIN_CLASSES[wep.classId] || MAIN_CLASSES.warrior;
  const wTier = WEAPON_TIERS[save.weaponTier - 1];
  const aTier = ARMOR_TIERS[save.armorTier - 1];

  const atk = Math.round((wTier.baseAtk + save.weaponPlus * 14) * wep.atkMult);
  const maxHp = Math.round((aTier.baseHp + save.armorPlus * 140) * wep.hpMult);
  const def = aTier.def + save.armorPlus * 3 + (wep.defBonus || 0);
  const crit = Math.min(0.85, wTier.crit + save.weaponPlus * 0.015 + (wep.critBonus || 0));
  return { atk, maxHp, def, crit, cls, wep, wTier, aTier };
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
  selectedTabClass: save.mainClass,
  roomCode: Math.random().toString(36).substring(2, 6).toUpperCase(),
  player: {
    x: 0,
    z: 4,
    rotY: Math.PI,
    hp: 1000,
    maxHp: 1000,
    shield: 0,
    downed: false,
    invulnTimer: 0,
    dodgeCd: 0,
    sk1Cd: 0,
    sk2Cd: 0,
    atkCd: 0,
    swingTimer: 0,
    reviveProgress: 0,
    mesh: null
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

// --- BroadcastChannel Multi-Tab Sync ---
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
  state.player.mesh = createHeroMesh(save.weaponId, stats.wTier.glow, false);
  state.player.mesh.position.set(state.player.x, 0, state.player.z);
  scene.add(state.player.mesh);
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

  // Spawn Balanced AI Squad (Tank, Assassin, Grimoire Support)
  if (save.aiSquad) {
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
        hp: Math.round(stats.maxHp * w.hpMult * 0.92),
        maxHp: Math.round(stats.maxHp * w.hpMult * 0.92),
        shield: 0,
        atk: Math.round(stats.atk * 0.68),
        downed: false,
        atkTimer: Math.random() * 1.0,
        supportTimer: 4.5,
        mesh
      });
    });
  }

  // Spawn Boss
  const bossMesh = createBossMesh(floorNum);
  bossMesh.position.set(0, 0, -5);
  scene.add(bossMesh);

  state.boss = {
    data: floorData,
    x: 0,
    z: -5,
    rotY: 0,
    hp: floorData.maxHp,
    maxHp: floorData.maxHp,
    stagger: 0,
    staggeredTimer: 0,
    phase2: false,
    castingSpecial: false,
    actionTimer: 2.2,
    mesh: bossMesh
  };

  if (floorData.mechanicType === 'totems') spawnPoisonTotems();

  // Boss Cut-in
  const cutin = document.getElementById('boss-cutin');
  document.getElementById('cutin-img').src = floorData.portrait;
  document.getElementById('cutin-floor').textContent = `FLOOR 0${floorNum} // ${floorData.theme}`;
  document.getElementById('cutin-name').textContent = floorData.name;
  document.getElementById('cutin-gimmick').textContent = floorData.gimmick;
  cutin.classList.remove('hidden');
  setTimeout(() => cutin.classList.add('hidden'), 2400);

  // Combat HUD
  document.getElementById('town-dock').classList.add('hidden');
  document.getElementById('combat-controls').classList.remove('hidden');
  document.getElementById('boss-hud').classList.remove('hidden');
  document.getElementById('boss-hud-icon').src = floorData.portrait;
  document.getElementById('boss-hud-floor').textContent = `${floorNum}F BOSS`;
  document.getElementById('boss-hud-name').textContent = floorData.name;
  document.getElementById('boss-mechanic-banner').classList.add('hidden');
  document.getElementById('hud-floor-tag').textContent = `BATTLE // ${floorNum}F`;

  document.getElementById('atk-icon').textContent = stats.wep.atkIcon;
  document.getElementById('sk1-icon').textContent = stats.wep.sk1.icon;
  document.getElementById('sk1-label').textContent = stats.wep.sk1.name.slice(0, 4);
  document.getElementById('sk2-icon').textContent = stats.wep.sk2.icon;
  document.getElementById('sk2-label').textContent = stats.wep.sk2.name.slice(0, 4);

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

// --- Telegraph AoE ---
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

// --- Ranged Projectile Helper ---
function spawnProjectile(sx, sz, tx, tz, color, onHit) {
  const mesh = new THREE.Mesh(
    new THREE.SphereGeometry(0.22, 8, 8),
    new THREE.MeshBasicMaterial({ color })
  );
  mesh.position.set(sx, 1.1, sz);
  scene.add(mesh);
  state.projectiles.push({ x: sx, z: sz, tx, tz, speed: 24, mesh, onHit });
}

// --- Party Heal & Shield ---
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
  state.player.shield = Math.min(state.player.maxHp * 0.6, state.player.shield + shAmt);
  spawnFloatingText(`SHIELD +${shAmt}`, state.player.x, state.player.z, '#38bdf8');
  state.allies.forEach((a) => {
    if (!a.downed) a.shield = Math.min(a.maxHp * 0.6, a.shield + Math.round(a.maxHp * ratio));
  });
}

// --- Combat Actions ---
function performAttack(mult = 1.0, staggerGain = 10, skillObj = null) {
  if (state.mode !== 'combat' || state.player.downed || !state.boss) return;
  const stats = getPlayerStats();
  const wep = stats.wep;
  const range = skillObj?.range || wep.range;
  state.player.swingTimer = 0.2;

  // Support effects (Grimoire / Guardian Shield)
  if (skillObj?.healParty) {
    grantPartyHeal(skillObj.healParty);
    showToast(`💚 ${skillObj.name}! 파티 체력 회복!`);
  }
  if (skillObj?.shieldParty) {
    grantPartyShield(skillObj.shieldParty);
    showToast(`💠 ${skillObj.name}! 파티 전원 보호막 부여!`);
  }

  // Assassin Blink Backstab
  if (skillObj?.blinkToBoss) {
    state.player.x = state.boss.x - Math.sin(state.boss.rotY) * 2.1;
    state.player.z = state.boss.z - Math.cos(state.boss.rotY) * 2.1;
    clampArenaPos(state.player);
    state.player.invulnTimer = 0.4;
    showToast('👤 그림자 습격! 보스 후방 급습!');
  }

  // Find target (nearest totem if within range, else boss)
  let targetEntity = state.boss;
  let isTotemTarget = false;
  for (const t of state.totems) {
    const d = Math.hypot(t.x - state.player.x, t.z - state.player.z);
    if (d <= range + 1.0) {
      targetEntity = t;
      isTotemTarget = true;
      break;
    }
  }

  const dist = Math.hypot(targetEntity.x - state.player.x, targetEntity.z - state.player.z);
  if (dist <= range + 1.4) {
    state.player.rotY = Math.atan2(targetEntity.x - state.player.x, targetEntity.z - state.player.z);
    const isCrit = Math.random() < stats.crit;
    let dmg = Math.round(stats.atk * mult * (isCrit ? 1.7 : 1.0));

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
              showToast('🔥 보스의 독 방어막이 완전히 해제되었습니다!');
            }
          }
        }
      } else if (state.boss) {
        let finalDmg = dmg;
        if (state.totems.length > 0) finalDmg = Math.round(finalDmg * 0.25);
        if (state.boss.staggeredTimer > 0) finalDmg = Math.round(finalDmg * 1.45);

        applyBossDamage(finalDmg, isCrit, false, staggerGain);
        if (!wep.isRanged) state.hitstopTimer = 0.03;
        if (mult > 2.2) state.shakeTimer = 0.16;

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

function applyBossDamage(dmg, isCrit = false, fromRemote = false, staggerGain = 0) {
  if (!state.boss || state.boss.hp <= 0) return;
  state.boss.hp = Math.max(0, state.boss.hp - dmg);

  if (!fromRemote) {
    spawnFloatingText(
      isCrit ? `CRIT ${dmg}!` : `${dmg}`,
      state.boss.x + (Math.random() - 0.5),
      state.boss.z,
      isCrit ? '#fbbf24' : '#ffffff'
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
  if (f.floor >= save.unlockedFloor && f.floor < 5) save.unlockedFloor = f.floor + 1;
  persistSave();

  document.getElementById('result-title').textContent = `FLOOR 0${f.floor} CLEAR!`;
  document.getElementById('result-desc').textContent = `${f.name} 토벌 완료! 다음 층 계단이 개방되었습니다.`;
  document.getElementById('result-rewards').innerHTML = `
    <div>💰 획득 콜(Col): <strong>+${f.rewardCol}</strong></div>
    <div>💎 강화석: <strong>+${f.rewardStone}</strong></div>
    <div>🔥 보스 코어: <strong>+${f.rewardCore}</strong></div>
  `;
  document.getElementById('modal-result').classList.remove('hidden');
  updateHud();
}

function handleDefeat() {
  clearCombatEntities();
  state.mode = 'town';
  document.getElementById('result-title').textContent = 'PARTY WIPED';
  document.getElementById('result-desc').textContent = '파티가 전멸했습니다. 대장간에서 장비를 강화한 뒤 재도전하세요.';
  document.getElementById('result-rewards').innerHTML = '<div>💡 팁: 마법서 보호막이나 방패 탱커와 함께 협동해 보세요!</div>';
  document.getElementById('modal-result').classList.remove('hidden');
}

// --- Boss AI ---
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

  if (candidates.length === 0) {
    handleDefeat();
    return;
  }

  let target = candidates[0];
  const tankAlly = candidates.find((c) => !c.isPlayer && c.ref.weaponId === 'sword_shield');
  if (tankAlly && save.weaponId !== 'sword_shield' && Math.random() < 0.65) target = tankAlly;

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
      setMechanicBanner('⚠️ 보스 광폭화 시전 중! 스킬로 무력화(STAGGER) 게이지를 파괴하세요!');
      createTelegraph({
        type: 'circle',
        x: b.x,
        z: b.z,
        radius: 8.5,
        duration: 3.4,
        color: 0xf59e0b,
        onResolve: () => {
          if (b.castingSpecial && b.staggeredTimer <= 0) {
            b.castingSpecial = false;
            setMechanicBanner('');
            damagePlayer(b.data.atk * 1.6);
            state.allies.forEach((a) => {
              if (!a.downed) a.hp = Math.max(0, a.hp - b.data.atk * 1.1);
            });
          }
        }
      });
    } else if (mech === 'totems' && state.totems.length === 0 && Math.random() < 0.35) {
      spawnPoisonTotems();
    } else if ((mech === 'share_stack' || (mech === 'emperor_phase2' && b.phase2)) && Math.random() < 0.5) {
      setMechanicBanner('🟠 쉐어(집결) 표식! 파티원들과 주황 원 안에 함께 뭉치세요!');
      createTelegraph({
        type: 'share',
        x: state.player.x,
        z: state.player.z,
        radius: 3.3,
        duration: 2.6,
        color: 0xf97316,
        onResolve: () => {
          setMechanicBanner('');
          let insideCount = 1;
          state.allies.forEach((a) => {
            if (!a.downed) insideCount++;
          });
          const splitDmg = Math.round((b.data.atk * 2.4) / insideCount);
          damagePlayer(splitDmg);
          showToast(`🟠 쉐어 피해 분산 완료! (${insideCount}인 분담: ${splitDmg})`);
        }
      });
    } else {
      createTelegraph({
        type: 'cone',
        x: b.x,
        z: b.z,
        radius: 5.5,
        angle: b.rotY,
        duration: 1.35,
        color: 0xef4444,
        onResolve: () => {
          if (Math.hypot(state.player.x - b.x, state.player.z - b.z) <= 5.5) {
            damagePlayer(b.data.atk);
          }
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

// --- AI Squad Behavior ---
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

    // Grimoire Support AI casts party barrier/heal periodically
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
      a.x += (dx / dist) * a.wep.speed * 0.9 * dt;
      a.z += (dz / dist) * a.wep.speed * 0.9 * dt;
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
            applyBossDamage(a.atk, false, false, 6);
          });
        } else {
          applyBossDamage(a.atk, false, false, a.weaponId === 'sword_shield' ? 16 : 7);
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

joyZone.addEventListener('touchstart', (e) => {
  e.preventDefault();
  joy.active = true;
  handleJoyMove(e.touches[0].clientX, e.touches[0].clientY);
});
joyZone.addEventListener('touchmove', (e) => {
  e.preventDefault();
  if (joy.active) handleJoyMove(e.touches[0].clientX, e.touches[0].clientY);
});
joyZone.addEventListener('touchend', () => {
  joy.active = false;
  joy.dx = 0;
  joy.dz = 0;
  joyStick.style.transform = 'translate(0px, 0px)';
});

function triggerAttack() {
  if (state.player.atkCd > 0) return;
  const wep = getPlayerStats().wep;
  state.player.atkCd = wep.atkCd;
  performAttack(1.0, 10);
}

function triggerDodge() {
  if (state.player.dodgeCd > 0 || state.player.downed) return;
  const wep = getPlayerStats().wep;
  state.player.dodgeCd = wep.dodgeCd;
  state.player.invulnTimer = 0.55;
  state.player.x += Math.sin(state.player.rotY) * 3.1;
  state.player.z += Math.cos(state.player.rotY) * 3.1;
  clampArenaPos(state.player);
  spawnFloatingText('DODGE', state.player.x, state.player.z, '#34d399');
}

function triggerSkill1() {
  if (state.player.sk1Cd > 0 || state.player.downed) return;
  const sk = getPlayerStats().wep.sk1;
  state.player.sk1Cd = sk.cd;
  performAttack(sk.mult, sk.stagger, sk);
}

function triggerSkill2() {
  if (state.player.sk2Cd > 0 || state.player.downed) return;
  const sk = getPlayerStats().wep.sk2;
  state.player.sk2Cd = sk.cd;
  performAttack(sk.mult, sk.stagger, sk);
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

// --- Floating UI & HUD ---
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
  document.getElementById('hud-class-badge').textContent = stats.cls.name;
  document.getElementById('hud-weapon-badge').textContent = stats.wep.shortName;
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

// --- Modal Rendering (2-Tier Class -> Weapon Selection) ---
function closeAllModals() {
  document.querySelectorAll('.modal').forEach((m) => m.classList.add('hidden'));
}

document.querySelectorAll('.close-modal').forEach((btn) => btn.addEventListener('click', closeAllModals));
document.getElementById('btn-return-town').addEventListener('click', () => {
  closeAllModals();
  enterTown();
});

document.querySelectorAll('.sao-dock-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    const target = btn.dataset.modal;
    if (target === 'modal-class') {
      state.selectedTabClass = save.mainClass;
      renderClassModal();
    }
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

function renderClassModal() {
  const tabsEl = document.getElementById('class-tabs');
  tabsEl.innerHTML = Object.values(MAIN_CLASSES)
    .map(
      (c) => `
    <button class="class-tab-btn ${state.selectedTabClass === c.id ? 'active' : ''}" data-cls="${c.id}">
      <span>${c.icon}</span>
      <span>${c.name}</span>
    </button>`
    )
    .join('');

  tabsEl.querySelectorAll('.class-tab-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.selectedTabClass = btn.dataset.cls;
      renderClassModal();
    });
  });

  const activeCls = MAIN_CLASSES[state.selectedTabClass] || MAIN_CLASSES.warrior;
  document.getElementById('class-desc-box').innerHTML = `<strong>[${activeCls.name}]</strong> ${activeCls.desc}`;

  const weps = Object.values(WEAPONS).filter((w) => w.classId === state.selectedTabClass);
  const listEl = document.getElementById('weapon-list');
  listEl.innerHTML = weps
    .map(
      (w) => `
    <div class="weapon-card ${save.weaponId === w.id ? 'selected' : ''}" data-wep="${w.id}">
      <div class="weapon-card-top">
        <h4>${w.atkIcon} ${w.name}</h4>
        <span class="role-tag">${w.role}</span>
      </div>
      <p>${w.desc}</p>
      <div class="weapon-stats-mini">
        ${w.speedLabel} | 스킬: [${w.sk1.name}] / [${w.sk2.name}]
      </div>
    </div>`
    )
    .join('');

  listEl.querySelectorAll('.weapon-card').forEach((card) => {
    card.addEventListener('click', () => {
      const wId = card.dataset.wep;
      save.weaponId = wId;
      save.mainClass = WEAPONS[wId].classId;
      persistSave();
      rebuildPlayerMesh();
      updateHud();
      renderClassModal();
      showToast(`⚔️ [${MAIN_CLASSES[save.mainClass].name} - ${WEAPONS[wId].name}] 장착 완료!`);
    });
  });
}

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
  persistSave();
  renderTowerModal();
  showToast('🔓 1~5층 보스 레이드 체험 모드가 해금되었습니다!');
});

function renderForgeModal() {
  const stats = getPlayerStats();
  document.getElementById('forge-weapon-tier').textContent = `TIER ${save.weaponTier}`;
  document.getElementById('forge-weapon-name').textContent = `${stats.wTier.name} (${stats.wep.shortName}) +${save.weaponPlus}`;
  document.getElementById('forge-weapon-stats').textContent =
    `최종 공격력: ${stats.atk} | 치명타: ${Math.round(stats.crit * 100)}% | 천장 보정: +${save.weaponPity}%`;

  const nextW = WEAPON_TIERS[save.weaponTier];
  const craftWBtn = document.getElementById('btn-craft-weapon');
  if (nextW) {
    craftWBtn.textContent = `T${nextW.tier} 제작 (${nextW.costCol} Col + 코어 ${nextW.costCore})`;
    craftWBtn.disabled = false;
  } else {
    craftWBtn.textContent = '최고 티어 달성';
    craftWBtn.disabled = true;
  }

  document.getElementById('forge-armor-tier').textContent = `TIER ${save.armorTier}`;
  document.getElementById('forge-armor-name').textContent = `${stats.aTier.name} +${save.armorPlus}`;
  document.getElementById('forge-armor-stats').textContent =
    `최대 HP: ${stats.maxHp} | 방어력: ${stats.def} | 천장 보정: +${save.armorPity}%`;

  const nextA = ARMOR_TIERS[save.armorTier];
  const craftABtn = document.getElementById('btn-craft-armor');
  if (nextA) {
    craftABtn.textContent = `T${nextA.tier} 제작 (${nextA.costCol} Col + 코어 ${nextA.costCore})`;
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
    showToast(`💦 강화 실패 (장비 유지, 천장 보정 +15%)`);
  }
  persistSave();
  renderForgeModal();
  updateHud();
});

document.getElementById('btn-craft-weapon').addEventListener('click', () => {
  const nextW = WEAPON_TIERS[save.weaponTier];
  if (!nextW) return;
  if (save.col < nextW.costCol || save.core < nextW.costCore) {
    return showToast('❌ 제작 재료(콜 또는 보스 코어)가 부족합니다.');
  }
  save.col -= nextW.costCol;
  save.core -= nextW.costCore;
  save.weaponTier++;
  save.weaponPlus = 0;
  save.weaponPity = 0;
  persistSave();
  rebuildPlayerMesh();
  renderForgeModal();
  updateHud();
  showToast(`🔥 상위 티어 [${nextW.name}] 제작 완료!`);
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
    showToast(`💦 강화 실패 (장비 유지, 천장 보정 +15%)`);
  }
  persistSave();
  renderForgeModal();
  updateHud();
});

document.getElementById('btn-craft-armor').addEventListener('click', () => {
  const nextA = ARMOR_TIERS[save.armorTier];
  if (!nextA) return;
  if (save.col < nextA.costCol || save.core < nextA.costCore) {
    return showToast('❌ 제작 재료(콜 또는 보스 코어)가 부족합니다.');
  }
  save.col -= nextA.costCol;
  save.core -= nextA.costCore;
  save.armorTier++;
  save.armorPlus = 0;
  save.armorPity = 0;
  persistSave();
  renderForgeModal();
  updateHud();
  showToast(`🛡️ 상위 방어구 [${nextA.name}] 제작 완료!`);
});

function renderPartyModal() {
  document.getElementById('room-code-display').textContent = state.roomCode;
  document.getElementById('chk-ai-squad').checked = save.aiSquad;
  const roster = document.getElementById('party-roster');
  const peers = Object.values(state.remotePeers);
  const myCls = MAIN_CLASSES[save.mainClass].name;
  const myWep = WEAPONS[save.weaponId].name;
  roster.innerHTML = `
    <div class="roster-row"><span>👑 ${save.name} (나)</span><span>${myCls} · ${myWep}</span></div>
    ${peers.map((p) => `<div class="roster-row"><span>🌐 ${p.name}</span><span>${WEAPONS[p.weaponId]?.name || '검사'}</span></div>`).join('')}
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
      const wep = getPlayerStats().wep;
      mx /= Math.max(1, len);
      mz /= Math.max(1, len);
      state.player.x += mx * wep.speed * dt;
      state.player.z += mz * wep.speed * dt;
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

    // Update Ranged Projectiles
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

    // Update Telegraphs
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
        weaponId: save.weaponId,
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
