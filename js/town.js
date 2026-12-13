// ==============================================================================
// AINCRAD RAID — TOWN PLAZA v4 (`js/town.js`)
// Built strictly per GEMINI_SPEC.md:
//   - Assembles 9 individual GLB models from `./assets/models/town/`
//   - Exact position / scale / rotationY from spec table (never y=0 override!)
//   - Renderer/Material rules: anisotropy<=8, flatShading=false, normalScale 0.7,
//     metalness=0, arena-portal-backing vertexColors=true + DoubleSide
//   - Exact inner-wall 24-angle curve collider + fountain circle + 6 OBB colliders
//   - Camera wall/backing/ground clamp so exterior/underside is never visible
//   - Async non-blocking preload with progress callback & permanent memory cache
// ==============================================================================
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

const TOWN_GLB_BASE_URL = './assets/models/town/';
const TOWN_GLB_CACHE_VER = '21204';

// Exact placement table from GEMINI_SPEC.md (meters, plaza floor y≈0, North = -Z)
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

// Measured exact inner wall radii of town-ground.glb around center (0, -3.3)
// 24 sectors of 15 deg from -180 deg (North -Z) to +165 deg via 0 deg (South +Z)
const WALL_CENTER_X = 0.0;
const WALL_CENTER_Z = -3.3;
const INNER_WALL_RADII_15DEG = [
  36.1, 34.7, 34.3, 34.8, 34.1, 34.3, // -180, -165, -150, -135, -120, -105
  31.7, 30.1, 32.3, 33.9, 33.8, 37.0, //  -90,  -75,  -60,  -45,  -30,  -15
  38.7, 37.3, 33.8, 33.9, 32.2, 30.1, //    0,  +15,  +30,  +45,  +60,  +75
  31.2, 34.5, 34.1, 34.9, 34.4, 34.6  //  +90, +105, +120, +135, +150, +165
];

function getInnerWallRadiusAt(dx, dz) {
  const deg = (Math.atan2(dx, dz) * 180) / Math.PI; // -180..+180
  let f = ((deg + 180) / 15) % 24;
  if (f < 0) f += 24;
  const i0 = Math.floor(f) % 24;
  const i1 = (i0 + 1) % 24;
  const t = f - Math.floor(f);
  return INNER_WALL_RADII_15DEG[i0] * (1 - t) + INNER_WALL_RADII_15DEG[i1] * t;
}

// Central Fountain circular collider (exact center from spec, radius ≈ 8.05m)
const FOUNTAIN_COLLIDER = { x: 0.07, z: -3.30, r: 8.05 };

// Footprint OBB colliders for all 6 structures/portals/board (precomputed cos/sin)
const BUILDING_OBBS = [
  { key: 'dungeon-portal',    cx:   0.0, cz: -40.0, rotDeg:    0, hw:  8.6, hd: 5.1 },
  { key: 'arena-portal',      cx:   0.0, cz:  30.5, rotDeg:  180, hw:  8.1, hd: 2.4 },
  { key: 'guild-house',       cx: -20.0, cz: -18.0, rotDeg:   48, hw: 10.4, hd: 5.8 },
  { key: 'shop',              cx:  20.0, cz: -18.0, rotDeg:  -48, hw:  9.8, hd: 5.2 },
  { key: 'forge',             cx: -23.0, cz:   9.0, rotDeg:  100, hw:  9.8, hd: 6.1 },
  { key: 'quest-party-board', cx:  22.0, cz:  12.0, rotDeg: -115, hw:  8.0, hd: 1.8 }
].map((b) => {
  const rad = (b.rotDeg * Math.PI) / 180;
  return { ...b, cos: Math.cos(rad), sin: Math.sin(rad) };
});

// Interactive Town Stations mapped directly to existing UI flows in js/main.js
const TOWN_STATIONS = [
  {
    id: 'tower',
    label: '던전 · 아인크라드 타워',
    actionText: '던전 · 보스 입장',
    icon: '⚔️',
    theme: 'tower',
    x: 0.0,
    z: -33.6,
    radius: 4.8,
    labelX: 0.0,
    labelY: 4.6,
    labelZ: -34.4,
    ringColor: 0x38bdf8
  },
  {
    id: 'arena',
    label: '결투장 포탈',
    actionText: '1:1 결투장 입장',
    icon: '🏟️',
    theme: 'arena',
    x: 0.0,
    z: 24.4,
    radius: 4.6,
    labelX: 0.0,
    labelY: 4.5,
    labelZ: 25.4,
    ringColor: 0xf43f5e
  },
  {
    id: 'guild',
    label: '길드 하우스',
    actionText: '길드 관리 · 출석',
    icon: '🏰',
    theme: 'guild',
    x: -13.2,
    z: -11.8,
    radius: 4.4,
    labelX: -14.6,
    labelY: 3.6,
    labelZ: -13.0,
    ringColor: 0xa855f7
  },
  {
    id: 'shop',
    label: '만물 상점',
    actionText: '포션 · 특가 · 펫',
    icon: '🛒',
    theme: 'shop',
    x: 13.7,
    z: -12.3,
    radius: 4.4,
    labelX: 15.0,
    labelY: 3.6,
    labelZ: -13.4,
    ringColor: 0xfbbf24
  },
  {
    id: 'forge',
    label: '대장간',
    actionText: '강화 · 제작 · 분해',
    icon: '⚒️',
    theme: 'forge',
    x: -14.0,
    z: 7.4,
    radius: 4.4,
    labelX: -15.6,
    labelY: 3.6,
    labelZ: 7.8,
    ringColor: 0xf97316
  },
  {
    id: 'quest',
    label: '퀘스트 게시판',
    actionText: '메인 · 튜토리얼 퀘스트',
    icon: '📜',
    theme: 'quest',
    x: 19.3,
    z: 7.0,
    radius: 3.9,
    labelX: 19.5,
    labelY: 4.0,
    labelZ: 7.6,
    ringColor: 0x34d399
  },
  {
    id: 'partyboard',
    label: '파티 · 원정 게시판',
    actionText: '파티 모집 · 참가',
    icon: '🚩',
    theme: 'party',
    x: 16.6,
    z: 13.0,
    radius: 3.9,
    labelX: 17.2,
    labelY: 4.0,
    labelZ: 12.6,
    ringColor: 0x60a5fa
  },
  {
    id: 'skills',
    label: '스킬 교관',
    actionText: '소드 스킬 · 마스터리',
    icon: '⚡',
    theme: 'skills',
    x: -11.0,
    z: -3.3,
    radius: 3.8,
    labelX: -11.0,
    labelY: 3.3,
    labelZ: -3.3,
    ringColor: 0x38bdf8
  }
];

// Clean stylized NPC figures stationed at building entrances & fountain perimeter
const TOWN_NPC_SPECS = [
  { name: 'npc_guild_master',  x: -14.6, z: -13.0, rotY:  0.84, bodyCol: 0x5b21b6, trimCol: 0xfde047, hairCol: 0xe2e8f0 },
  { name: 'npc_shopkeeper',    x:  15.0, z: -13.4, rotY: -0.84, bodyCol: 0x0f766e, trimCol: 0xfbbf24, hairCol: 0x92400e },
  { name: 'npc_blacksmith',    x: -15.6, z:   7.8, rotY:  1.74, bodyCol: 0x9a3412, trimCol: 0x94a3b8, hairCol: 0xf472b6 },
  { name: 'npc_receptionist',  x:  18.8, z:  10.3, rotY: -2.01, bodyCol: 0x1d4ed8, trimCol: 0xf8fafc, hairCol: 0xf59e0b },
  { name: 'npc_skill_master',  x: -11.0, z:  -3.3, rotY:  1.57, bodyCol: 0x1e293b, trimCol: 0x38bdf8, hairCol: 0x334155 },
  { name: 'npc_townsman_e',    x:   9.6, z:  -3.3, rotY: -1.65, bodyCol: 0x3f6212, trimCol: 0xfef3c7, hairCol: 0x78350f },
  { name: 'npc_townsman_se',   x:   6.2, z:   5.8, rotY: -2.20, bodyCol: 0x9f1239, trimCol: 0xfde68a, hairCol: 0x1f2937 }
];

function createStylizedTownNpc(spec) {
  const g = new THREE.Group();
  g.name = spec.name;
  // Already built at final boosted character scale (~1.92m), mark so legacy scaler skips it!
  g.userData = { _saoTownNpcScaled: true, baseRotY: spec.rotY, phase: Math.random() * Math.PI * 2 };

  const skinMat = new THREE.MeshStandardMaterial({ color: 0xf7d3b5, roughness: 0.72, metalness: 0 });
  const bodyMat = new THREE.MeshStandardMaterial({ color: spec.bodyCol, roughness: 0.68, metalness: 0 });
  const trimMat = new THREE.MeshStandardMaterial({ color: spec.trimCol, roughness: 0.45, metalness: 0.15 });
  const hairMat = new THREE.MeshStandardMaterial({ color: spec.hairCol, roughness: 0.78, metalness: 0 });
  const bootMat = new THREE.MeshStandardMaterial({ color: 0x292524, roughness: 0.84, metalness: 0 });

  // Ground contact shadow
  const shadow = new THREE.Mesh(
    new THREE.CircleGeometry(0.55, 16),
    new THREE.MeshBasicMaterial({ color: 0x090f1d, transparent: true, opacity: 0.36, depthWrite: false })
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.025;
  shadow.name = '__blobShadow';
  g.add(shadow);

  const legGeo = new THREE.CylinderGeometry(0.11, 0.10, 0.74, 8);
  const legL = new THREE.Mesh(legGeo, bootMat); legL.position.set(-0.14, 0.37, 0);
  const legR = new THREE.Mesh(legGeo, bootMat); legR.position.set( 0.14, 0.37, 0);
  g.add(legL, legR);

  const upper = new THREE.Group();
  upper.position.y = 0.74;
  g.add(upper);
  g.userData.upper = upper;

  const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.28, 0.66, 10), bodyMat);
  torso.position.y = 0.33;
  upper.add(torso);

  const belt = new THREE.Mesh(new THREE.CylinderGeometry(0.265, 0.265, 0.10, 10), trimMat);
  belt.position.y = 0.12;
  upper.add(belt);

  const cloak = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.34, 0.50, 10, 1, true, Math.PI * 0.65, Math.PI * 0.7), trimMat);
  cloak.material = trimMat.clone();
  cloak.material.side = THREE.DoubleSide;
  cloak.position.set(0, 0.34, -0.05);
  upper.add(cloak);

  const armGeo = new THREE.CylinderGeometry(0.08, 0.07, 0.56, 8);
  const armL = new THREE.Mesh(armGeo, bodyMat); armL.position.set(-0.31, 0.32, 0); armL.rotation.z = 0.16;
  const armR = new THREE.Mesh(armGeo, bodyMat); armR.position.set( 0.31, 0.32, 0); armR.rotation.z = -0.16;
  upper.add(armL, armR);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.23, 12, 10), skinMat);
  head.position.y = 0.86;
  upper.add(head);

  const hair = new THREE.Mesh(new THREE.SphereGeometry(0.245, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.62), hairMat);
  hair.position.set(0, 0.89, -0.02);
  upper.add(hair);

  g.traverse((ch) => {
    if (ch.isMesh && ch.name !== '__blobShadow') {
      ch.userData._canCastShadow = true;
    }
  });

  g.position.set(spec.x, 0, spec.z);
  g.rotation.y = spec.rotY;
  return g;
}

// Permanent module-level cache so re-entering Town NEVER re-downloads GLBs!
const _cachedTownGlbScenes = new Map();
let _townPreloadPromise = null;
let _townLoadedCount = 0;
let _townLoadFinished = false;
const _townProgressListeners = new Set();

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

export function createTownWorld(scene, renderer = null) {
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

  // Subtle temporary stone ground placeholder visible ONLY while GLBs are still streaming in
  const placeholderFloor = new THREE.Mesh(
    new THREE.CircleGeometry(42, 48),
    new THREE.MeshStandardMaterial({ color: 0xb8aa96, roughness: 0.92, metalness: 0 })
  );
  placeholderFloor.rotation.x = -Math.PI / 2;
  placeholderFloor.position.set(0, -0.04, -3.3);
  placeholderFloor.receiveShadow = true;
  root.add(placeholderFloor);

  // Warm ambient town point lights (toggled by setDetailMode)
  const townLightsGroup = new THREE.Group();
  const l1 = new THREE.PointLight(0xffdfa8, 1.35, 36, 1.5); l1.position.set(0.07, 7.5, -3.30);
  const l2 = new THREE.PointLight(0x7dd3fc, 1.45, 28, 1.6); l2.position.set(0, 6.2, -34.5);
  const l3 = new THREE.PointLight(0xfda4af, 1.35, 24, 1.6); l3.position.set(0, 5.8, 26.0);
  const l4 = new THREE.PointLight(0xfdba74, 1.25, 24, 1.6); l4.position.set(-15.5, 5.2, 7.5);
  townLightsGroup.add(l1, l2, l3, l4);
  root.add(townLightsGroup);

  // Build NPCs
  const npcs = TOWN_NPC_SPECS.map((sp) => {
    const npc = createStylizedTownNpc(sp);
    npcsGroup.add(npc);
    return npc;
  });

  // Build subtle glowing interaction rings at each station entrance
  const stationRings = [];
  TOWN_STATIONS.forEach((st) => {
    const ringMat = new THREE.MeshBasicMaterial({
      color: st.ringColor || 0x38bdf8,
      transparent: true,
      opacity: 0.34,
      side: THREE.DoubleSide,
      depthWrite: false
    });
    const ring = new THREE.Mesh(new THREE.RingGeometry(1.35, 1.62, 28), ringMat);
    ring.rotation.x = -Math.PI / 2;
    ring.position.set(st.x, 0.06, st.z);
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
    inst.position.set(spec.pos[0], spec.pos[1], spec.pos[2]);
    inst.scale.setScalar(spec.scale);
    inst.rotation.set(0, (spec.rotDeg * Math.PI) / 180, 0);
    applySpecMaterialRules(inst, spec, maxAniso);
    modelsGroup.add(inst);

    if (spec.key === 'town-ground') {
      placeholderFloor.visible = false;
    }
  };

  // Mount anything already cached
  TOWN_PLAZA_MODELS.forEach(mountCachedModel);

  const notifyProgress = (labelText) => {
    const total = TOWN_PLAZA_MODELS.length;
    _townProgressListeners.forEach((fn) => {
      try { fn(_townLoadedCount, total, labelText); } catch {}
    });
  };

  function preload(onProgress = null) {
    if (typeof onProgress === 'function') {
      _townProgressListeners.add(onProgress);
      try {
        onProgress(_townLoadedCount, TOWN_PLAZA_MODELS.length, _townLoadFinished ? '마을 광장 준비 완료!' : '마을 광장 불러오는 중...');
      } catch {}
    }

    if (_townLoadFinished) {
      TOWN_PLAZA_MODELS.forEach(mountCachedModel);
      if (typeof onProgress === 'function') _townProgressListeners.delete(onProgress);
      return Promise.resolve(true);
    }

    if (!_townPreloadPromise) {
      const loader = new GLTFLoader();
      _townLoadedCount = _cachedTownGlbScenes.size;
      const tasks = TOWN_PLAZA_MODELS.map((spec) => {
        if (_cachedTownGlbScenes.has(spec.key)) {
          mountCachedModel(spec);
          return Promise.resolve(true);
        }
        const url = `${TOWN_GLB_BASE_URL}${spec.file}?v=${TOWN_GLB_CACHE_VER}`;
        return new Promise((resolve) => {
          loader.load(
            url,
            (gltf) => {
              const obj = gltf.scene || gltf.scenes?.[0];
              if (obj) {
                _cachedTownGlbScenes.set(spec.key, obj);
                mountCachedModel(spec);
              }
              _townLoadedCount = Math.min(TOWN_PLAZA_MODELS.length, _townLoadedCount + 1);
              notifyProgress(`${spec.label} 로딩 완료 (${_townLoadedCount}/${TOWN_PLAZA_MODELS.length})`);
              resolve(true);
            },
            undefined,
            (err) => {
              console.warn(`[TownPlazaV4] Failed to load ${url}:`, err);
              _townLoadedCount = Math.min(TOWN_PLAZA_MODELS.length, _townLoadedCount + 1);
              notifyProgress(`${spec.label} 건너뜀 (${_townLoadedCount}/${TOWN_PLAZA_MODELS.length})`);
              resolve(false);
            }
          );
        });
      });

      _townPreloadPromise = Promise.all(tasks).then(() => {
        _townLoadFinished = true;
        TOWN_PLAZA_MODELS.forEach(mountCachedModel);
        notifyProgress('아인크라드 마을 광장 준비 완료!');
        _townProgressListeners.clear();
        return true;
      });
    }

    return _townPreloadPromise.finally(() => {
      if (typeof onProgress === 'function') _townProgressListeners.delete(onProgress);
    });
  }

  // Push a 2D point out of all OBBs, central fountain, and inner outer-wall boundary
  function clampTownPosition(pos, pad = 0.65) {
    if (!pos) return pos;
    let x = Number(pos.x || 0);
    let z = Number(pos.z || 0);

    for (let iter = 0; iter < 2; iter++) {
      // 1) Central Fountain circle exclusion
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

      // 2) 6 Structure OBBs (buildings, portals, quest/party board)
      for (let i = 0; i < BUILDING_OBBS.length; i++) {
        const b = BUILDING_OBBS[i];
        const dx = x - b.cx;
        const dz = z - b.cz;
        // Transform into box local coordinates (inverse rotationY)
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
          // Rotate back to world coordinates
          x = b.cx + nlx * b.cos + nlz * b.sin;
          z = b.cz - nlx * b.sin + nlz * b.cos;
        }
      }

      // 3) Outer Plaza Stone Wall (24-angle interpolated inner wall curve + hard AABB safety)
      const wx = x - WALL_CENTER_X;
      const wz = z - WALL_CENTER_Z;
      const wr = Math.hypot(wx, wz);
      const maxR = getInnerWallRadiusAt(wx, wz) - (1.15 + pad * 0.4);
      if (wr > maxR && wr > 0.001) {
        x = WALL_CENTER_X + (wx / wr) * maxR;
        z = WALL_CENTER_Z + (wz / wr) * maxR;
      }
      x = Math.max(-35.5, Math.min(35.5, x));
      z = Math.max(-38.5, Math.min(36.0, z));
    }

    pos.x = x;
    pos.z = z;
    return pos;
  }

  // Clamp camera inside the 9m plaza outer walls, above ground, and in front of arena-portal-backing!
  function clampTownCameraPosition(camVec, focusX = 0, focusZ = 0) {
    if (!camVec) return camVec;
    // Height clamp: prevent underside-of-island view or soaring above walls awkwardly
    camVec.y = Math.max(2.15, Math.min(14.5, camVec.y));

    // Pull camera inward along focus -> camera ray if outside the inner stone wall
    const wx = camVec.x - WALL_CENTER_X;
    const wz = camVec.z - WALL_CENTER_Z;
    const wr = Math.hypot(wx, wz);
    const maxWallR = getInnerWallRadiusAt(wx, wz) - 1.55;
    if (wr > maxWallR && wr > 0.001) {
      // Binary-search safe t along segment from focus to camVec so framing angle stays smooth!
      let lo = 0.0;
      let hi = 1.0;
      for (let s = 0; s < 8; s++) {
        const mid = (lo + hi) * 0.5;
        const tx = focusX + (camVec.x - focusX) * mid;
        const tz = focusZ + (camVec.z - focusZ) * mid;
        const tdx = tx - WALL_CENTER_X;
        const tdz = tz - WALL_CENTER_Z;
        if (Math.hypot(tdx, tdz) <= getInnerWallRadiusAt(tdx, tdz) - 1.55) {
          lo = mid;
        } else {
          hi = mid;
        }
      }
      camVec.x = focusX + (camVec.x - focusX) * lo;
      camVec.z = focusZ + (camVec.z - focusZ) * lo;
    }

    // Keep camera inside hard plaza interior & in front of south arena-portal-backing (z=30.5)
    camVec.x = Math.max(-33.8, Math.min(33.8, camVec.x));
    camVec.z = Math.max(-36.5, Math.min(34.0, camVec.z));
    if (Math.abs(camVec.x) < 8.8 && camVec.z > 27.6 && focusZ < 28.5) {
      const denom = Math.max(0.001, camVec.z - focusZ);
      const frac = Math.max(0.18, Math.min(1.0, (27.6 - focusZ) / denom));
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
  }

  function setDetailMode(high) {
    townLightsGroup.visible = Boolean(high);
  }

  function update(dt, nowSec, player) {
    if (!root.visible) return;

    // Gentle pulse on station interaction floor rings
    for (let i = 0; i < stationRings.length; i++) {
      const sr = stationRings[i];
      const near = player && Math.hypot((player.x || 0) - sr.st.x, (player.z || 0) - sr.st.z) <= sr.st.radius;
      sr.mat.opacity = near
        ? (0.58 + Math.sin(nowSec * 4.5) * 0.16)
        : (0.24 + Math.sin(nowSec * 2.1 + i * 0.9) * 0.08);
      const sc = near ? (1.06 + Math.sin(nowSec * 4.5) * 0.04) : 1.0;
      sr.mesh.scale.setScalar(sc);
    }

    // Subtle idle breathing & polite gaze toward nearby player for town NPCs
    for (let i = 0; i < npcs.length; i++) {
      const npc = npcs[i];
      const ph = npc.userData.phase || 0;
      if (npc.userData.upper) {
        npc.userData.upper.position.y = 0.74 + Math.sin(nowSec * 2.2 + ph) * 0.025;
      }
      if (player) {
        const dx = (player.x || 0) - npc.position.x;
        const dz = (player.z || 0) - npc.position.z;
        const d = Math.hypot(dx, dz);
        const wantYaw = d < 6.5 ? Math.atan2(dx, dz) : npc.userData.baseRotY;
        let diff = wantYaw - npc.rotation.y;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        npc.rotation.y += diff * Math.min(1, (dt || 0.016) * 5.0);
      }
    }
  }

  return {
    isPlazaV4: true,
    root,
    stations: TOWN_STATIONS,
    spawnPoint: { x: 0.0, y: 0.0, z: 19.2, rotY: Math.PI },
    preload,
    isReady: () => _townLoadFinished,
    getLoadProgress: () => ({ loaded: _townLoadedCount, total: TOWN_PLAZA_MODELS.length, ready: _townLoadFinished }),
    setVisible,
    setDetailMode,
    clampTownPosition,
    clampTownCameraPosition,
    getNearestStation,
    update
  };
}
