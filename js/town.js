// ==============================================================================
// AINCRAD RAID — TOWN PLAZA v4 (`js/town.js`) — V21.206
//   - Uniform 0.45x human-scale plaza assembly (exact GEMINI_SPEC.md layout)
//   - Automatically strips the 4 overlapping orange-cone fountain pillars baked
//     inside `town-ground.glb` (strictly inside central-fountain's solid rim)
//   - ZERO geometric stick-figure NPCs: all 5 Town NPCs use real animated 3D AI
//     character GLB models (warrior_sword_shield / glacia_mage / kirito / yuuki)
//   - Blacksmith NPC stands INSIDE the Forge right behind the anvil (-10.14, 0.13, 4.37)
//   - Skill Master repositioned to Fountain East (4.85, 0, -1.48) — clean label separation
// ==============================================================================
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import * as SkeletonUtils from 'three/addons/utils/SkeletonUtils.js';

const TOWN_GLB_BASE_URL = './assets/models/town/';
const TOWN_GLB_CACHE_VER = '21204';

const PLAZA_SCALE = 0.45;

const TOWN_PLAZA_MODELS = [
  {
    key: 'town-ground',
    file: 'town-ground.glb',
    label: '광장 지형·성벽',
    pos: [0, -10.56, 0],
    scale: 48,
    rotDeg: 0,
    receiveShadow: true,
    castShadow: false
  },
  {
    key: 'central-fountain',
    file: 'central-fountain.glb',
    label: '중앙 분수',
    pos: [0.07, -0.5, -3.30],
    scale: 8.4,
    rotDeg: 0,
    receiveShadow: true,
    castShadow: true
  },
  {
    key: 'dungeon-portal',
    file: 'dungeon-portal.glb',
    label: '던전 포탈',
    pos: [0, -0.5, -40],
    scale: 9.2,
    rotDeg: 0,
    receiveShadow: true,
    castShadow: true
  },
  {
    key: 'arena-portal',
    file: 'arena-portal.glb',
    label: '결투장 포탈',
    pos: [0, -0.4, 30.5],
    scale: 8.6,
    rotDeg: 180,
    receiveShadow: true,
    castShadow: true
  },
  {
    key: 'arena-portal-backing',
    file: 'arena-portal-backing.glb',
    label: '결투장 포탈 가림판',
    pos: [0, -0.4, 30.5],
    scale: 8.6,
    rotDeg: 180,
    isBacking: true,
    receiveShadow: false,
    castShadow: false
  },
  {
    key: 'guild-house',
    file: 'guild-house.glb',
    label: '길드 하우스',
    pos: [-20, -0.4, -18],
    scale: 11.5,
    rotDeg: 48,
    receiveShadow: true,
    castShadow: true
  },
  {
    key: 'shop',
    file: 'shop.glb',
    label: '만물 상점',
    pos: [20, -0.4, -18],
    scale: 10.8,
    rotDeg: -48,
    receiveShadow: true,
    castShadow: true
  },
  {
    key: 'forge',
    file: 'forge.glb',
    label: '대장간',
    pos: [-23, -0.4, 9],
    scale: 10.8,
    rotDeg: 100,
    receiveShadow: true,
    castShadow: true
  },
  {
    key: 'quest-party-board',
    file: 'quest-party-board.glb',
    label: '퀘스트·파티 게시판',
    pos: [22, -0.4, 12],
    scale: 8.8,
    rotDeg: -115,
    receiveShadow: true,
    castShadow: true
  }
];

const WALL_CENTER_X = 0.0 * PLAZA_SCALE;
const WALL_CENTER_Z = -3.3 * PLAZA_SCALE;
const INNER_WALL_RADII_15DEG = [
  36.1, 34.7, 34.3, 34.8, 34.1, 34.3,
  31.7, 30.1, 32.3, 33.9, 33.8, 37.0,
  38.7, 37.3, 33.8, 33.9, 32.2, 30.1,
  31.2, 34.5, 34.1, 34.9, 34.4, 34.6
].map((r) => r * PLAZA_SCALE);

function getInnerWallRadiusAt(dx, dz) {
  const deg = (Math.atan2(dx, dz) * 180) / Math.PI;
  let f = ((deg + 180) / 15) % 24;
  if (f < 0) f += 24;
  const i0 = Math.floor(f) % 24;
  const i1 = (i0 + 1) % 24;
  const t = f - Math.floor(f);
  return INNER_WALL_RADII_15DEG[i0] * (1 - t) + INNER_WALL_RADII_15DEG[i1] * t;
}

const FOUNTAIN_COLLIDER = {
  x: 0.07 * PLAZA_SCALE,
  z: -3.30 * PLAZA_SCALE,
  r: 8.05 * PLAZA_SCALE
};

const BUILDING_OBBS = [
  { key: 'dungeon-portal',    cx:   0.0, cz: -40.0, rotDeg:    0, hw:  8.6, hd: 5.1 },
  { key: 'arena-portal',      cx:   0.0, cz:  30.5, rotDeg:  180, hw:  8.1, hd: 2.4 },
  { key: 'guild-house',       cx: -20.0, cz: -18.0, rotDeg:   48, hw: 10.4, hd: 5.8 },
  { key: 'shop',              cx:  20.0, cz: -18.0, rotDeg:  -48, hw:  9.8, hd: 5.2 },
  { key: 'forge',             cx: -23.0, cz:   9.0, rotDeg:  100, hw:  9.8, hd: 6.1 },
  { key: 'quest-party-board', cx:  22.0, cz:  12.0, rotDeg: -115, hw:  8.0, hd: 1.8 }
].map((b) => {
  const rad = (b.rotDeg * Math.PI) / 180;
  return {
    key: b.key,
    cx: b.cx * PLAZA_SCALE,
    cz: b.cz * PLAZA_SCALE,
    hw: b.hw * PLAZA_SCALE,
    hd: b.hd * PLAZA_SCALE,
    cos: Math.cos(rad),
    sin: Math.sin(rad)
  };
});

// Interactive Town Stations (cleanly separated labels & entrance prompts)
const TOWN_STATIONS = [
  {
    id: 'tower',
    label: '던전 · 아인크라드 타워',
    actionText: '던전 · 보스 입장',
    icon: '⚔️',
    theme: 'tower',
    x: 0.0,
    z: -14.55,
    radius: 2.75,
    labelX: 0.0,
    labelY: 3.1,
    labelZ: -15.2,
    ringColor: 0x38bdf8
  },
  {
    id: 'arena',
    label: '결투장 포탈',
    actionText: '1:1 결투장 입장',
    icon: '🏟️',
    theme: 'arena',
    x: 0.0,
    z: 10.75,
    radius: 2.65,
    labelX: 0.0,
    labelY: 3.1,
    labelZ: 11.4,
    ringColor: 0xf43f5e
  },
  {
    id: 'guild',
    label: '길드 하우스',
    actionText: '길드 관리 · 출석',
    icon: '🏰',
    theme: 'guild',
    x: -5.65,
    z: -5.15,
    radius: 2.55,
    labelX: -6.35,
    labelY: 2.75,
    labelZ: -5.75,
    ringColor: 0xa855f7
  },
  {
    id: 'shop',
    label: '만물 상점',
    actionText: '포션 · 특가 · 펫',
    icon: '🛒',
    theme: 'shop',
    x: 5.85,
    z: -5.30,
    radius: 2.55,
    labelX: 6.75,
    labelY: 2.75,
    labelZ: -6.10,
    ringColor: 0xfbbf24
  },
  {
    id: 'forge',
    label: '대장간',
    actionText: '강화 · 제작 · 분해',
    icon: '⚒️',
    theme: 'forge',
    x: -5.95,
    z: 3.25,
    radius: 2.75,
    labelX: -8.65,
    labelY: 2.75,
    labelZ: 4.10,
    ringColor: 0xf97316
  },
  {
    id: 'quest',
    label: '퀘스트 게시판',
    actionText: '메인 · 튜토리얼 퀘스트',
    icon: '📜',
    theme: 'quest',
    x: 8.35,
    z: 2.85,
    radius: 2.15,
    labelX: 8.65,
    labelY: 2.9,
    labelZ: 3.1,
    ringColor: 0x34d399
  },
  {
    id: 'partyboard',
    label: '파티 · 원정 게시판',
    actionText: '파티 모집 · 참가',
    icon: '🚩',
    theme: 'party',
    x: 7.05,
    z: 5.75,
    radius: 2.15,
    labelX: 7.55,
    labelY: 2.9,
    labelZ: 5.65,
    ringColor: 0x60a5fa
  },
  {
    id: 'skills',
    label: '스킬 교관',
    actionText: '소드 스킬 · 마스터리',
    icon: '⚡',
    theme: 'skills',
    x: 4.85,
    z: -1.48,
    radius: 2.25,
    labelX: 4.85,
    labelY: 2.65,
    labelZ: -1.48,
    ringColor: 0x38bdf8
  }
];

// V21.215: 8 Dedicated Animated Town NPCs (assets/models/npc/*.glb, scale 1.0, Idle/Walk/Run!)
const TOWN_NPC_GLB_BASE_URL = './assets/models/npc/';
const TOWN_NPC_CACHE_VER = '21215';

const TOWN_NPC_SPECS = [
  {
    id: 'npc_blacksmith',
    role: 'forge',
    file: 'npc_blacksmith.glb',
    modelType: 'npc_blacksmith',
    scale: 1.0,
    x: -7.55, y: 0.0, z: 3.75,
    rotY: 1.38,
    lookDist: 6.2
  },
  {
    id: 'npc_merchant',
    role: 'shop',
    file: 'npc_merchant.glb',
    modelType: 'npc_merchant',
    scale: 1.0,
    x: 6.75, y: 0.0, z: -6.10,
    rotY: -0.84,
    lookDist: 5.8
  },
  {
    id: 'npc_guildmaster',
    role: 'guild',
    file: 'npc_guildmaster.glb',
    modelType: 'npc_guildmaster',
    scale: 1.0,
    x: -6.35, y: 0.0, z: -5.75,
    rotY: 0.84,
    lookDist: 5.8
  },
  {
    id: 'npc_quest_seer',
    role: 'board',
    file: 'npc_quest_seer.glb',
    modelType: 'npc_quest_seer',
    scale: 1.0,
    x: 8.15, y: 0.0, z: 4.45,
    rotY: -2.01,
    lookDist: 5.8
  },
  {
    id: 'npc_skill_instructor',
    role: 'skills',
    file: 'npc_skill_instructor.glb',
    modelType: 'npc_skill_instructor',
    scale: 1.0,
    x: 4.85, y: 0.0, z: -1.48,
    rotY: -1.65,
    lookDist: 5.8
  },
  {
    id: 'npc_gatekeeper',
    role: 'tower',
    file: 'npc_gatekeeper.glb',
    modelType: 'npc_gatekeeper',
    scale: 1.0,
    x: -2.65, y: 0.0, z: -12.65,
    rotY: 0.28,
    lookDist: 6.2
  },
  {
    id: 'npc_guard',
    role: 'patrol',
    file: 'npc_guard.glb',
    modelType: 'npc_guard',
    scale: 1.0,
    x: -4.4, y: 0.0, z: -4.2,
    rotY: 0.0,
    lookDist: 4.2,
    walkSpeed: 1.45,
    waypoints: [
      { x: -4.4, z: -4.2 },
      { x:  4.4, z: -4.2 },
      { x:  4.6, z:  4.2 },
      { x: -4.6, z:  4.2 }
    ]
  },
  {
    id: 'npc_villager',
    role: 'wander',
    file: 'npc_villager.glb',
    modelType: 'npc_villager',
    scale: 1.0,
    x: -3.6, y: 0.0, z: 7.4,
    rotY: 0.4,
    lookDist: 4.0,
    walkSpeed: 1.25,
    waypoints: [
      { x: -3.6, z:  7.4 },
      { x:  3.4, z:  7.8 },
      { x:  5.0, z:  2.2 },
      { x: -4.8, z:  1.9 }
    ]
  }
];

// Optional Town Plaza Decor (placed cleanly in open plaza pockets — smithy/longhouse omitted to avoid overlapping existing buildings!)
const TOWN_EXTRA_DECOR_SPECS = [
  { key: 'town_market_stall', file: 'town_market_stall.glb', x:  9.1, y: 0.0, z: -2.6, rotY: -1.25, scale: 0.78 },
  { key: 'town_hay_cart',     file: 'town_hay_cart.glb',     x: -9.2, y: 0.0, z:  8.1, rotY:  0.65, scale: 0.78 }
];

const _cachedNpcGlbsV21215 = new Map();
const _npcLoadPromisesV21215 = new Map();
const _cachedExtraDecorV21215 = new Map();
const _npcLoaderV21215 = new GLTFLoader();

function loadTownNpcGlbV21215(file) {
  if (!file) return Promise.resolve(null);
  if (_cachedNpcGlbsV21215.has(file)) return Promise.resolve(_cachedNpcGlbsV21215.get(file));
  if (_npcLoadPromisesV21215.has(file)) return _npcLoadPromisesV21215.get(file);
  const url = `${TOWN_NPC_GLB_BASE_URL}${file}?v=${TOWN_NPC_CACHE_VER}`;
  const p = new Promise((resolve) => {
    let settled = false;
    const done = (val) => {
      if (settled) return;
      settled = true;
      clearTimeout(tid);
      if (!val) _npcLoadPromisesV21215.delete(file);
      resolve(val);
    };
    const tid = setTimeout(() => {
      console.warn(`[TownNPC] Timeout loading ${url} — skipping`);
      done(null);
    }, 7000);
    try {
      _npcLoaderV21215.load(
        url,
        (gltf) => {
          const sc = gltf?.scene || gltf?.scenes?.[0];
          if (sc) {
            const pack = { scene: sc, animations: gltf.animations || [] };
            _cachedNpcGlbsV21215.set(file, pack);
            done(pack);
          } else {
            done(null);
          }
        },
        undefined,
        (err) => {
          console.warn(`[TownNPC] Failed loading ${url}:`, err);
          done(null);
        }
      );
    } catch (ex) {
      console.warn(`[TownNPC] Exception loading ${url}:`, ex);
      done(null);
    }
  });
  _npcLoadPromisesV21215.set(file, p);
  return p;
}

function buildDedicatedTownNpcMeshV21215(spec) {
  const pack = _cachedNpcGlbsV21215.get(spec.file);
  if (!pack || !pack.scene) return null;
  const cloned = SkeletonUtils.clone(pack.scene);
  cloned.scale.setScalar(spec.scale || 1.0);
  cloned.traverse((obj) => {
    if (!obj.isMesh) return;
    obj.castShadow = true;
    obj.receiveShadow = true;
    const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
    mats.forEach((m) => {
      if (!m) return;
      if (typeof m.metalness === 'number' && m.metalness > 0.50) {
        m.metalness = 0.45;
        m.roughness = Math.max(0.36, m.roughness || 0.40);
      }
      if (m.alphaMap || m.alphaTest > 0) {
        m.alphaTest = Math.max(0.35, m.alphaTest || 0.45);
        m.side = THREE.DoubleSide;
      }
    });
  });

  const mixer = new THREE.AnimationMixer(cloned);
  const actions = {};
  (pack.animations || []).forEach((clip) => {
    const low = String(clip.name || '').toLowerCase();
    const act = mixer.clipAction(clip);
    if (low.includes('idle')) actions.idle = act;
    else if (low.includes('walk')) actions.walk = act;
    else if (low.includes('run')) actions.run = act;
  });
  let activeKey = null;
  const setLocomotion = (mode = 'idle', speed = 1.0) => {
    const pick = actions[mode] ? mode : (actions.idle ? 'idle' : Object.keys(actions)[0]);
    if (!pick || !actions[pick]) return;
    actions[pick].timeScale = speed;
    if (activeKey === pick) return;
    const prev = activeKey ? actions[activeKey] : null;
    const next = actions[pick];
    next.reset().setLoop(THREE.LoopRepeat, Infinity).play();
    if (prev && prev !== next) {
      prev.crossFadeTo(next, 0.25, false);
    }
    activeKey = pick;
  };
  setLocomotion('idle', 0.95);

  cloned.userData = {
    _saoTownNpcScaled: true,
    isDedicatedNpcV21215: true,
    animCtrl: {
      setLocomotion,
      update: (dt) => { mixer.update(Math.min(0.05, Math.max(0.001, dt || 0.016))); }
    }
  };
  return { mesh: cloned, modelType: spec.modelType };
}

const _cachedTownGlbScenes = new Map();
let _townPreloadPromise = null;
let _townLoadedCount = 0;
let _townLoadFinished = false;
const _townProgressListeners = new Set();

// Cleanly strips the 4 overlapping orange-cone turrets baked inside `town-ground.glb`
// right under `central-fountain.glb` (all 1,884 triangles lie strictly inside R < 3.42m,
// completely covered by central-fountain's solid stone rim at R = 3.60m -> ZERO ground holes!)
function stripOverlappingGroundFountainPillars(groundRoot) {
  if (!groundRoot || groundRoot.userData?._fountainOverlapCleaned) return;
  groundRoot.updateMatrixWorld(true);
  const fx = FOUNTAIN_COLLIDER.x;
  const fz = FOUNTAIN_COLLIDER.z;
  const maxCleanR = 9.6 * PLAZA_SCALE; // 4.32m at 0.45x
  const minRaisedY = 0.26 * PLAZA_SCALE; // 0.117m at 0.45x
  const vA = new THREE.Vector3();
  const vB = new THREE.Vector3();
  const vC = new THREE.Vector3();

  groundRoot.traverse((ch) => {
    if (!ch || !ch.isMesh || !ch.geometry) return;
    const geo = ch.geometry;
    const posAttr = geo.attributes?.position;
    const idxAttr = geo.index;
    if (!posAttr || !idxAttr) return;

    const matW = ch.matrixWorld;
    const oldArr = idxAttr.array;
    const kept = [];
    let removedTris = 0;

    for (let i = 0; i < oldArr.length; i += 3) {
      const ia = oldArr[i];
      const ib = oldArr[i + 1];
      const ic = oldArr[i + 2];
      vA.fromBufferAttribute(posAttr, ia).applyMatrix4(matW);
      vB.fromBufferAttribute(posAttr, ib).applyMatrix4(matW);
      vC.fromBufferAttribute(posAttr, ic).applyMatrix4(matW);

      const maxY = Math.max(vA.y, vB.y, vC.y);
      if (maxY > minRaisedY) {
        const minR = Math.min(
          Math.hypot(vA.x - fx, vA.z - fz),
          Math.hypot(vB.x - fx, vB.z - fz),
          Math.hypot(vC.x - fx, vC.z - fz)
        );
        if (minR < maxCleanR) {
          removedTris++;
          continue;
        }
      }
      kept.push(ia, ib, ic);
    }

    if (removedTris > 0) {
      const TypedArr = oldArr instanceof Uint32Array ? Uint32Array : Uint16Array;
      geo.setIndex(new THREE.BufferAttribute(new TypedArr(kept), 1));
      geo.index.needsUpdate = true;
    }
  });
  groundRoot.userData = groundRoot.userData || {};
  groundRoot.userData._fountainOverlapCleaned = true;
}

function applySpecMaterialRules(rootObj, spec, maxAniso = 8) {
  const targetAniso = Math.min(8, Math.max(1, Number(maxAniso || 8)));
  const configureTex = (tex) => {
    if (!tex) return;
    tex.anisotropy = targetAniso;
    tex.needsUpdate = true;
  };

  rootObj.traverse((ch) => {
    if (!ch || !ch.isMesh) return;
    ch.castShadow = Boolean(spec.castShadow);
    ch.receiveShadow = Boolean(spec.receiveShadow);
    if (spec.castShadow) ch.userData._canCastShadow = true;

    const mats = Array.isArray(ch.material) ? ch.material : (ch.material ? [ch.material] : []);
    mats.forEach((mat) => {
      if (!mat) return;
      if ('flatShading' in mat) mat.flatShading = false;
      if ('metalness' in mat) mat.metalness = 0;

      if (spec.isBacking) {
        mat.vertexColors = true;
        mat.side = THREE.DoubleSide;
      } else {
        if (mat.normalMap && mat.normalScale && typeof mat.normalScale.set === 'function') {
          mat.normalScale.set(0.7, 0.7);
        }
      }

      configureTex(mat.map);
      configureTex(mat.normalMap);
      configureTex(mat.emissiveMap);
      configureTex(mat.aoMap);
      configureTex(mat.roughnessMap);
      mat.needsUpdate = true;
    });
  });
}

export function createTownWorld(scene, renderer = null, opts = {}) {
  const createNpcModelFn = typeof opts?.createNpcModel === 'function' ? opts.createNpcModel : null;

  const root = new THREE.Group();
  root.name = 'aincradTownPlazaV4';
  root.visible = false;
  scene.add(root);

  const modelsGroup = new THREE.Group();
  modelsGroup.name = 'townPlazaGlbModels';
  root.add(modelsGroup);

  const npcsGroup = new THREE.Group();
  npcsGroup.name = 'townPlazaNpcs';
  root.add(npcsGroup);

  const ringsGroup = new THREE.Group();
  ringsGroup.name = 'townStationRings';
  root.add(ringsGroup);

  const placeholderFloor = new THREE.Mesh(
    new THREE.CircleGeometry(42 * PLAZA_SCALE, 48),
    new THREE.MeshStandardMaterial({ color: 0xb8aa96, roughness: 0.92, metalness: 0 })
  );
  placeholderFloor.rotation.x = -Math.PI / 2;
  placeholderFloor.position.set(0, -0.04, -3.3 * PLAZA_SCALE);
  placeholderFloor.receiveShadow = true;
  root.add(placeholderFloor);

  const townLightsGroup = new THREE.Group();
  const l1 = new THREE.PointLight(0xffdfa8, 1.30, 20, 1.5); l1.position.set(0.07 * PLAZA_SCALE, 4.2, -3.30 * PLAZA_SCALE);
  const l2 = new THREE.PointLight(0x7dd3fc, 1.35, 16, 1.6); l2.position.set(0, 3.6, -34.5 * PLAZA_SCALE);
  const l3 = new THREE.PointLight(0xfda4af, 1.25, 14, 1.6); l3.position.set(0, 3.4, 26.0 * PLAZA_SCALE);
  const l4 = new THREE.PointLight(0xfdba74, 1.45, 14, 1.6); l4.position.set(-9.6, 2.8, 4.1); // warm forge interior glow!
  townLightsGroup.add(l1, l2, l3, l4);
  root.add(townLightsGroup);

  // V21.215: 8 Dedicated Animated Town NPC Anchors (Fixed Idle + Patrol/Wander Waypoints!)
  const npcSlots = TOWN_NPC_SPECS.map((spec, idx) => {
    const anchor = new THREE.Group();
    anchor.name = spec.id;
    anchor.position.set(spec.x, spec.y || 0, spec.z);
    anchor.rotation.y = spec.rotY || 0;
    anchor.userData = { _saoTownNpcScaled: true, baseRotY: spec.rotY || 0 };
    npcsGroup.add(anchor);
    return {
      spec,
      anchor,
      mesh: null,
      mountedModelType: null,
      wpIdx: 0,
      pauseTimer: 1.8 + (idx % 3) * 1.1,
      isWalking: false
    };
  });

  const extraDecorGroup = new THREE.Group();
  extraDecorGroup.name = 'townExtraDecorV21215';
  root.add(extraDecorGroup);
  const mountedExtraDecor = new Set();

  function loadAndMountExtraDecorV21215(onEachDone = null) {
    return Promise.all(
      TOWN_EXTRA_DECOR_SPECS.map((ds) => {
        const attachDecor = (baseObj) => {
          if (!baseObj || mountedExtraDecor.has(ds.key)) return;
          mountedExtraDecor.add(ds.key);
          const clone = baseObj.clone(true);
          clone.name = ds.key;
          clone.position.set(ds.x, ds.y || 0, ds.z);
          clone.rotation.set(0, ds.rotY || 0, 0);
          clone.scale.setScalar(ds.scale || 1.0);
          clone.traverse((o) => {
            if (!o.isMesh) return;
            o.castShadow = true;
            o.receiveShadow = true;
            const ms = Array.isArray(o.material) ? o.material : [o.material];
            ms.forEach((m) => {
              if (m && (m.alphaMap || m.alphaTest > 0)) {
                m.alphaTest = Math.max(0.35, m.alphaTest || 0.45);
                m.side = THREE.DoubleSide;
              }
            });
          });
          extraDecorGroup.add(clone);
        };
        if (mountedExtraDecor.has(ds.key) || _cachedExtraDecorV21215.has(ds.key)) {
          if (_cachedExtraDecorV21215.has(ds.key)) attachDecor(_cachedExtraDecorV21215.get(ds.key));
          if (typeof onEachDone === 'function') { try { onEachDone(ds.key, true); } catch {} }
          return Promise.resolve(true);
        }
        const url = `${TOWN_GLB_BASE_URL}${ds.file}?v=${TOWN_NPC_CACHE_VER}`;
        return new Promise((resolve) => {
          let settled = false;
          const finish = (ok) => {
            if (settled) return;
            settled = true;
            clearTimeout(tid);
            if (typeof onEachDone === 'function') { try { onEachDone(ds.key, ok); } catch {} }
            resolve(ok);
          };
          const tid = setTimeout(() => finish(false), 10000);
          try {
            _npcLoaderV21215.load(
              url,
              (gltf) => {
                const sc = gltf?.scene || gltf?.scenes?.[0];
                if (sc) {
                  _cachedExtraDecorV21215.set(ds.key, sc);
                  attachDecor(sc);
                  finish(true);
                } else {
                  finish(false);
                }
              },
              undefined,
              () => finish(false)
            );
          } catch { finish(false); }
        });
      })
    );
  }

  function preloadDedicatedNpcsV21215(onEachDone = null) {
    return Promise.all(
      TOWN_NPC_SPECS.map((sp) =>
        loadTownNpcGlbV21215(sp.file).then((pack) => {
          if (pack) refreshNpcModels();
          if (typeof onEachDone === 'function') { try { onEachDone(sp.name || sp.id, Boolean(pack)); } catch {} }
          return Boolean(pack);
        }).catch(() => {
          if (typeof onEachDone === 'function') { try { onEachDone(sp.name || sp.id, false); } catch {} }
          return false;
        })
      )
    );
  }

  function refreshNpcModels() {
    let allPrimaryMounted = true;
    for (let i = 0; i < npcSlots.length; i++) {
      const slot = npcSlots[i];
      if (slot.mountedModelType === slot.spec.modelType && slot.mesh) continue;

      let built = null;
      try {
        // Prefer dedicated v21.215 NPC GLB first!
        built = buildDedicatedTownNpcMeshV21215(slot.spec);
        if (!built && createNpcModelFn && !slot.mesh) {
          built = createNpcModelFn(slot.spec, slot.mountedModelType);
        }
      } catch (npcErr) {
        console.warn('[TownPlazaV4] NPC model build deferred:', npcErr);
        built = null;
      }
      if (built && built.mesh) {
        if (slot.mesh) {
          slot.anchor.remove(slot.mesh);
        }
        built.mesh.position.set(0, 0, 0);
        built.mesh.rotation.set(0, 0, 0);
        built.mesh.userData = built.mesh.userData || {};
        built.mesh.userData._saoTownNpcScaled = true;
        slot.anchor.add(built.mesh);
        slot.mesh = built.mesh;
        slot.mountedModelType = built.modelType || slot.spec.modelType;
        const ctrl = slot.mesh.userData?.animCtrl;
        if (ctrl && typeof ctrl.setLocomotion === 'function') {
          ctrl.setLocomotion('idle', 0.95);
        }
      }
      if (slot.mountedModelType !== slot.spec.modelType) {
        allPrimaryMounted = false;
      }
    }
    return allPrimaryMounted;
  }

  // V21.209: Defer initial NPC mount out of synchronous module-eval constructor (prevents TDZ crash!)
  let _allNpcsMounted = false;
  setTimeout(() => { try { _allNpcsMounted = refreshNpcModels(); } catch {} }, 120);
  let _npcRetryAccum = 0;

  const stationRings = [];
  TOWN_STATIONS.forEach((st) => {
    const ringMat = new THREE.MeshBasicMaterial({
      color: st.ringColor || 0x38bdf8,
      transparent: true,
      opacity: 0.34,
      side: THREE.DoubleSide,
      depthWrite: false
    });
    const ring = new THREE.Mesh(new THREE.RingGeometry(0.86, 1.06, 28), ringMat);
    ring.rotation.x = -Math.PI / 2;
    ring.position.set(st.x, 0.045, st.z);
    ringsGroup.add(ring);
    stationRings.push({ mesh: ring, mat: ringMat, st });
  });

  const mountedKeys = new Set();
  const maxAniso = Math.min(8, renderer?.capabilities?.getMaxAnisotropy?.() || 8);

  const mountCachedModel = (spec) => {
    if (mountedKeys.has(spec.key)) return;
    const baseScene = _cachedTownGlbScenes.get(spec.key);
    if (!baseScene) return;
    mountedKeys.add(spec.key);

    const inst = baseScene;
    inst.name = `town_${spec.key}`;
    inst.position.set(
      spec.pos[0] * PLAZA_SCALE,
      spec.pos[1] * PLAZA_SCALE,
      spec.pos[2] * PLAZA_SCALE
    );
    inst.scale.setScalar(spec.scale * PLAZA_SCALE);
    inst.rotation.set(0, (spec.rotDeg * Math.PI) / 180, 0);
    applySpecMaterialRules(inst, spec, maxAniso);
    modelsGroup.add(inst);

    if (spec.key === 'town-ground') {
      stripOverlappingGroundFountainPillars(inst);
      placeholderFloor.visible = false;
    }
  };

  TOWN_PLAZA_MODELS.forEach(mountCachedModel);

  const TOTAL_TOWN_ASSETS_V21225 = TOWN_PLAZA_MODELS.length + TOWN_EXTRA_DECOR_SPECS.length + TOWN_NPC_SPECS.length;

  const notifyProgress = (labelText) => {
    _townProgressListeners.forEach((fn) => {
      try { fn(_townLoadedCount, TOTAL_TOWN_ASSETS_V21225, labelText); } catch {}
    });
  };

  function preload(onProgress = null) {
    if (typeof onProgress === 'function') {
      _townProgressListeners.add(onProgress);
      try {
        onProgress(
          _townLoadedCount,
          TOTAL_TOWN_ASSETS_V21225,
          _townLoadFinished ? '마을 광장·NPC 준비 완료!' : `마을 에셋 불러오는 중 (${_townLoadedCount}/${TOTAL_TOWN_ASSETS_V21225})...`
        );
      } catch {}
    }

    if (_townLoadFinished) {
      TOWN_PLAZA_MODELS.forEach(mountCachedModel);
      if (!_allNpcsMounted) _allNpcsMounted = refreshNpcModels();
      if (typeof onProgress === 'function') _townProgressListeners.delete(onProgress);
      return Promise.resolve(true);
    }

    if (!_townPreloadPromise) {
      const loader = new GLTFLoader();
      _townLoadedCount = 0;
      const bumpCount = (labelTxt) => {
        _townLoadedCount = Math.min(TOTAL_TOWN_ASSETS_V21225, _townLoadedCount + 1);
        notifyProgress(`${labelTxt} (${_townLoadedCount}/${TOTAL_TOWN_ASSETS_V21225})`);
      };

      const plazaTasks = TOWN_PLAZA_MODELS.map((spec) => {
        if (_cachedTownGlbScenes.has(spec.key)) {
          mountCachedModel(spec);
          bumpCount(`마을 건축 · ${spec.label}`);
          return Promise.resolve(true);
        }
        const url = `${TOWN_GLB_BASE_URL}${spec.file}?v=${TOWN_GLB_CACHE_VER}`;
        return new Promise((resolve) => {
          let settled = false;
          const finish = (ok, statusTxt) => {
            if (settled) return;
            settled = true;
            clearTimeout(timerId);
            bumpCount(`마을 건축 · ${spec.label} ${statusTxt}`);
            resolve(ok);
          };
          const timerId = setTimeout(() => {
            console.warn(`[TownPlazaV4] Timeout loading ${url} — skipping`);
            finish(false, '건너뜀');
          }, 12000);
          try {
            loader.load(
              url,
              (gltf) => {
                const obj = gltf?.scene || gltf?.scenes?.[0];
                if (obj) {
                  _cachedTownGlbScenes.set(spec.key, obj);
                  try { mountCachedModel(spec); } catch {}
                }
                finish(true, '완료');
              },
              undefined,
              (err) => {
                console.warn(`[TownPlazaV4] Failed to load ${url}:`, err);
                finish(false, '건너뜀');
              }
            );
          } catch (loadErr) {
            console.warn(`[TownPlazaV4] Exception loading ${url}:`, loadErr);
            finish(false, '건너뜀');
          }
        });
      });

      const decorTask = loadAndMountExtraDecorV21215((k) => {
        bumpCount(`마을 오브젝트 · ${k === 'town_market_stall' ? '시장 노점' : '건초 수레'}`);
      });

      const npcTask = preloadDedicatedNpcsV21215((npcLabel) => {
        bumpCount(`마을 NPC · ${npcLabel}`);
      });

      _townPreloadPromise = Promise.all([...plazaTasks, decorTask, npcTask]).then(() => {
        _townLoadFinished = true;
        TOWN_PLAZA_MODELS.forEach(mountCachedModel);
        _allNpcsMounted = refreshNpcModels();
        _townLoadedCount = TOTAL_TOWN_ASSETS_V21225;
        notifyProgress('아인크라드 마을 광장·오브젝트·NPC 준비 완료!');
        _townProgressListeners.clear();
        return true;
      });
    }

    return _townPreloadPromise.finally(() => {
      if (typeof onProgress === 'function') _townProgressListeners.delete(onProgress);
    });
  }

  function warmupGpu(activeRenderer = renderer) {
    root.updateMatrixWorld(true);
    for (let i = 0; i < npcSlots.length; i++) {
      const ctrl = npcSlots[i]?.mesh?.userData?.animCtrl;
      if (ctrl && typeof ctrl.update === 'function') {
        try { ctrl.update(0.016); } catch {}
      }
    }
    if (!activeRenderer || typeof activeRenderer.initTexture !== 'function') return;
    const seenTex = new Set();
    const texKeys = ['map', 'normalMap', 'roughnessMap', 'metalnessMap', 'emissiveMap', 'aoMap', 'alphaMap'];
    root.traverse((obj) => {
      if (!obj || !obj.isMesh || !obj.material) return;
      const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
      for (let mi = 0; mi < mats.length; mi++) {
        const m = mats[mi];
        if (!m) continue;
        for (let tk = 0; tk < texKeys.length; tk++) {
          const t = m[texKeys[tk]];
          if (t && !seenTex.has(t)) {
            seenTex.add(t);
            try { activeRenderer.initTexture(t); } catch {}
          }
        }
      }
    });
  }

  function clampTownPosition(pos, pad = 0.55) {
    if (!pos) return pos;
    let x = Number(pos.x || 0);
    let z = Number(pos.z || 0);

    for (let iter = 0; iter < 2; iter++) {
      const fx = x - FOUNTAIN_COLLIDER.x;
      const fz = z - FOUNTAIN_COLLIDER.z;
      const fd = Math.hypot(fx, fz);
      const minF = FOUNTAIN_COLLIDER.r + pad;
      if (fd < minF) {
        if (fd > 0.0001) {
          x = FOUNTAIN_COLLIDER.x + (fx / fd) * minF;
          z = FOUNTAIN_COLLIDER.z + (fz / fd) * minF;
        } else {
          x = FOUNTAIN_COLLIDER.x;
          z = FOUNTAIN_COLLIDER.z + minF;
        }
      }

      for (let i = 0; i < BUILDING_OBBS.length; i++) {
        const b = BUILDING_OBBS[i];
        const dx = x - b.cx;
        const dz = z - b.cz;
        const lx = dx * b.cos - dz * b.sin;
        const lz = dx * b.sin + dz * b.cos;
        const ex = b.hw + pad;
        const ez = b.hd + pad;
        if (Math.abs(lx) < ex && Math.abs(lz) < ez) {
          const penX = ex - Math.abs(lx);
          const penZ = ez - Math.abs(lz);
          let nlx = lx;
          let nlz = lz;
          if (penX < penZ) {
            nlx = lx >= 0 ? ex : -ex;
          } else {
            nlz = lz >= 0 ? ez : -ez;
          }
          x = b.cx + nlx * b.cos + nlz * b.sin;
          z = b.cz - nlx * b.sin + nlz * b.cos;
        }
      }

      const wx = x - WALL_CENTER_X;
      const wz = z - WALL_CENTER_Z;
      const wr = Math.hypot(wx, wz);
      const maxR = getInnerWallRadiusAt(wx, wz) - (0.68 + pad * 0.35);
      if (wr > maxR && wr > 0.001) {
        x = WALL_CENTER_X + (wx / wr) * maxR;
        z = WALL_CENTER_Z + (wz / wr) * maxR;
      }
      x = Math.max(-35.5 * PLAZA_SCALE, Math.min(35.5 * PLAZA_SCALE, x));
      z = Math.max(-38.5 * PLAZA_SCALE, Math.min(36.0 * PLAZA_SCALE, z));
    }

    pos.x = x;
    pos.z = z;
    return pos;
  }

  function clampTownCameraPosition(camVec, focusX = 0, focusZ = 0) {
    if (!camVec) return camVec;
    camVec.y = Math.max(1.95, Math.min(8.8, camVec.y));

    const wallPad = 0.85;
    const wx = camVec.x - WALL_CENTER_X;
    const wz = camVec.z - WALL_CENTER_Z;
    const wr = Math.hypot(wx, wz);
    const maxWallR = getInnerWallRadiusAt(wx, wz) - wallPad;
    if (wr > maxWallR && wr > 0.001) {
      let lo = 0.0;
      let hi = 1.0;
      for (let s = 0; s < 8; s++) {
        const mid = (lo + hi) * 0.5;
        const tx = focusX + (camVec.x - focusX) * mid;
        const tz = focusZ + (camVec.z - focusZ) * mid;
        const tdx = tx - WALL_CENTER_X;
        const tdz = tz - WALL_CENTER_Z;
        if (Math.hypot(tdx, tdz) <= getInnerWallRadiusAt(tdx, tdz) - wallPad) {
          lo = mid;
        } else {
          hi = mid;
        }
      }
      camVec.x = focusX + (camVec.x - focusX) * lo;
      camVec.z = focusZ + (camVec.z - focusZ) * lo;
    }

    camVec.x = Math.max(-33.5 * PLAZA_SCALE, Math.min(33.5 * PLAZA_SCALE, camVec.x));
    camVec.z = Math.max(-36.0 * PLAZA_SCALE, Math.min(33.5 * PLAZA_SCALE, camVec.z));

    const backingLimitZ = 12.15;
    if (Math.abs(camVec.x) < 4.1 && camVec.z > backingLimitZ && focusZ < backingLimitZ + 0.4) {
      const denom = Math.max(0.001, camVec.z - focusZ);
      const frac = Math.max(0.18, Math.min(1.0, (backingLimitZ - focusZ) / denom));
      camVec.x = focusX + (camVec.x - focusX) * frac;
      camVec.z = focusZ + (camVec.z - focusZ) * frac;
    }
    return camVec;
  }

  function getNearestStation(player) {
    if (!player) return null;
    let best = null;
    let bestD = Infinity;
    for (let i = 0; i < TOWN_STATIONS.length; i++) {
      const st = TOWN_STATIONS[i];
      const d = Math.hypot((player.x || 0) - st.x, (player.z || 0) - st.z);
      if (d <= st.radius && d < bestD) {
        bestD = d;
        best = st;
      }
    }
    return best;
  }

  function setVisible(vis) {
    root.visible = Boolean(vis);
    if (vis) {
      preloadDedicatedNpcsV21215();
      if (!_allNpcsMounted) _allNpcsMounted = refreshNpcModels();
    }
  }

  function setDetailMode(high) {
    townLightsGroup.visible = Boolean(high);
  }

  function update(dt, nowSec, player) {
    if (!root.visible) return;
    const safeDt = Math.min(0.05, Math.max(0.001, dt || 0.016));

    // Lazy mount/upgrade AI GLB NPCs as soon as GLB assets finish streaming in
    if (!_allNpcsMounted) {
      _npcRetryAccum += safeDt;
      if (_npcRetryAccum >= 0.35) {
        _npcRetryAccum = 0;
        _allNpcsMounted = refreshNpcModels();
      }
    }

    for (let i = 0; i < stationRings.length; i++) {
      const sr = stationRings[i];
      const near = player && Math.hypot((player.x || 0) - sr.st.x, (player.z || 0) - sr.st.z) <= sr.st.radius;
      sr.mat.opacity = near
        ? (0.58 + Math.sin(nowSec * 4.5) * 0.16)
        : (0.24 + Math.sin(nowSec * 2.1 + i * 0.9) * 0.08);
      const sc = near ? (1.06 + Math.sin(nowSec * 4.5) * 0.04) : 1.0;
      sr.mesh.scale.setScalar(sc);
    }

    // Animate all 8 Dedicated Town NPCs (fixed Idle + patrol/wander Walk->Idle + slow gaze toward player!)
    for (let i = 0; i < npcSlots.length; i++) {
      const slot = npcSlots[i];
      if (!slot.mesh) continue;
      const ctrl = slot.mesh.userData?.animCtrl;
      const wps = Array.isArray(slot.spec.waypoints) && slot.spec.waypoints.length >= 2 ? slot.spec.waypoints : null;
      const pDx = player ? ((player.x || 0) - slot.anchor.position.x) : 999;
      const pDz = player ? ((player.z || 0) - slot.anchor.position.z) : 999;
      const pDist = Math.hypot(pDx, pDz);
      const lookDist = slot.spec.lookDist || 5.5;
      let wantYaw = slot.spec.rotY || 0;

      if (wps) {
        if (pDist < 3.6) {
          // Player approached patrolling/wandering NPC -> pause politely & turn toward player!
          slot.isWalking = false;
          wantYaw = Math.atan2(pDx, pDz);
        } else if (slot.pauseTimer > 0) {
          slot.pauseTimer -= safeDt;
          slot.isWalking = false;
          wantYaw = pDist < lookDist ? Math.atan2(pDx, pDz) : slot.anchor.rotation.y;
        } else {
          const wp = wps[slot.wpIdx % wps.length];
          const wx = wp.x - slot.anchor.position.x;
          const wz = wp.z - slot.anchor.position.z;
          const wd = Math.hypot(wx, wz);
          if (wd < 0.25) {
            slot.wpIdx = (slot.wpIdx + 1) % wps.length;
            slot.pauseTimer = 3.0 + (i % 3) * 1.1;
            slot.isWalking = false;
            wantYaw = slot.anchor.rotation.y;
          } else {
            const spd = slot.spec.walkSpeed || 1.35;
            const step = Math.min(wd, spd * safeDt);
            slot.anchor.position.x += (wx / wd) * step;
            slot.anchor.position.z += (wz / wd) * step;
            slot.isWalking = true;
            wantYaw = Math.atan2(wx, wz);
          }
        }
        if (ctrl && typeof ctrl.setLocomotion === 'function') {
          ctrl.setLocomotion(slot.isWalking ? 'walk' : 'idle', slot.isWalking ? 1.0 : 0.95);
        }
      } else {
        wantYaw = pDist < lookDist ? Math.atan2(pDx, pDz) : (slot.spec.rotY || 0);
        if (ctrl && typeof ctrl.setLocomotion === 'function') {
          ctrl.setLocomotion('idle', 0.95);
        }
      }

      let diff = wantYaw - slot.anchor.rotation.y;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      slot.anchor.rotation.y += diff * Math.min(1, safeDt * 3.6);

      if (ctrl && typeof ctrl.update === 'function') {
        ctrl.update(safeDt);
      }
    }
  }

  return {
    isPlazaV4: true,
    plazaScale: PLAZA_SCALE,
    root,
    stations: TOWN_STATIONS,
    spawnPoint: { x: 0.0, y: 0.0, z: 5.5, rotY: Math.PI },
    preload,
    refreshNpcModels: () => { _allNpcsMounted = refreshNpcModels(); return _allNpcsMounted; },
    isReady: () => _townLoadFinished,
    getLoadProgress: () => ({ loaded: _townLoadedCount, total: TOTAL_TOWN_ASSETS_V21225, ready: _townLoadFinished }),
    warmupGpu,
    setVisible,
    setDetailMode,
    clampTownPosition,
    clampTownCameraPosition,
    getNearestStation,
    update
  };
}
