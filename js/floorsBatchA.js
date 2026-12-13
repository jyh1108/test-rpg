// ==============================================================================
// AINCRAD RAID — FLOORS 4 · 5 · 7 · 8 · 10 3D GLB ENGINE, ARENAS, HAZARDS & CREDITS
// (`js/floorsBatchA.js`, v2.1.207)
//   - Zero geometric fallback monsters: loads all 17 unmodified GLBs from `./assets/models/`
//   - Archetype IDs:
//       12 = 4F 황혼 구릉지 (fox_mob, gumiho_boss)
//       13 = 5F 습지 포자림 (slime_mob, mushroom_mob, bog_boss)
//       14 = 7F 침묵의 석회동굴 (bat_mob, spider_mob, spider_midboss, arachne_boss)
//       15 = 8F 산호 해안 석호 (crab_mob, fishman_mob, reef_crab_midboss, crab_king_boss / kraken_boss_alt)
//       16 = 10F 관문 성채 (knight_mob, knight_mid, knight_boss)
// ==============================================================================
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import * as SkeletonUtils from 'three/addons/utils/SkeletonUtils.js';

export const FLOOR5_BOSS_NAME_V21207 = '이끼 포자 늪지 군주'; // Configurable if polcho changes name
export const USE_FLOOR8_KRAKEN_ALT_V21207 = false; // Default: 심해 집게 거대 갑각왕 (set true to swap to kraken_boss_alt)

// Credit lines managed as a single clean constant array for easy future additions
export const GAME_CREDITS_LIST_V21207 = [
  { group: '2층 웨어울프 보스 (CC BY 4.0)', text: '"Werewolf" by vinish.dev (https://vinish.dev/free-3d-models/), CC BY 4.0, simplified for mobile' },
  { group: '4층 여우 · 구미호 (CC BY 4.0)', text: '"Red Fox" by vinish.dev (https://vinish.dev/free-3d-models/), CC BY 4.0, simplified for mobile' },
  { group: '4층 여우 · 구미호 (CC BY 4.0)', text: '"Kitsune" by vinish.dev (https://vinish.dev/free-3d-models/), CC BY 4.0, simplified for mobile' },
  { group: '5층 습지 포자림 (CC BY 4.0)', text: '"Jelly Slime" by vinish.dev (https://vinish.dev/free-3d-models/), CC BY 4.0' },
  { group: '5층 습지 포자림 (CC BY 4.0)', text: '"Mushroom Critter" by vinish.dev (https://vinish.dev/free-3d-models/), CC BY 4.0' },
  { group: '5층 습지 포자림 (CC BY 4.0)', text: '"Bog Monster" by vinish.dev (https://vinish.dev/free-3d-models/), CC BY 4.0, simplified for mobile' },
  { group: '7층 석회동굴 거미 군단 (CC BY 4.0)', text: '"Wolf Spider" by vinish.dev (https://vinish.dev/free-3d-models/), CC BY 4.0' },
  { group: '7층 석회동굴 거미 군단 (CC BY 4.0)', text: '"Huntsman Spider" by vinish.dev (https://vinish.dev/free-3d-models/), CC BY 4.0' },
  { group: '7층 석회동굴 거미 군단 (CC BY 4.0)', text: '"Tarantula" by vinish.dev (https://vinish.dev/free-3d-models/), CC BY 4.0, recoloured and simplified for mobile' },
  { group: '8층 산호 해안 석호 (CC BY 4.0)', text: '"Crab" by vinish.dev (https://vinish.dev/free-3d-models/), CC BY 4.0' },
  { group: '8층 산호 해안 석호 (CC BY 4.0)', text: '"Deep Lurker" by vinish.dev (https://vinish.dev/free-3d-models/), CC BY 4.0, simplified for mobile' },
  { group: '8층 대안 보스 모델 (CC BY 4.0)', text: '"Kraken" by vinish.dev (https://vinish.dev/free-3d-models/), CC BY 4.0, simplified for mobile' },
  { group: '10층 관문 성채 기사단 (CC BY 4.0)', text: '"Plate Armour Knight" by vinish.dev (https://vinish.dev/free-3d-models/), CC BY 4.0, plume recoloured and simplified for mobile' },
  { group: '10층 관문 성채 기사단 (CC BY 4.0)', text: '"Great Helm Knight" by vinish.dev (https://vinish.dev/free-3d-models/), CC BY 4.0, simplified for mobile' },
  { group: '10층 관문 성채 기사단 (CC BY 4.0)', text: '"Black Knight" by vinish.dev (https://vinish.dev/free-3d-models/), CC BY 4.0, recoloured crimson and simplified for mobile' },
  { group: '마법사 플레이어블 캐릭터', text: 'Mage character model by Dawn to Dusk Games (itch.io), textures recolored.' }
];

export const BATCH_A_GLB_SPECS = {
  // 4F
  fox_mob:           { file: 'fox_mob.glb',           scale: 1.72, vertexColors: true,  blobR: 0.72, style: 'fox' },
  gumiho_boss:       { file: 'gumiho_boss.glb',       scale: 2.02, vertexColors: true,  blobR: 1.48, style: 'gumiho', isBoss: true },
  // 5F
  slime_mob:         { file: 'slime_mob.glb',         scale: 2.45, vertexColors: false, blobR: 0.68, style: 'slime', staticAnim: 'hop' },
  mushroom_mob:      { file: 'mushroom_mob.glb',      scale: 2.20, vertexColors: false, blobR: 0.72, style: 'mushroom', staticAnim: 'waddle' },
  bog_boss:          { file: 'bog_boss.glb',          scale: 1.56, vertexColors: true,  blobR: 1.75, style: 'bog', isBoss: true },
  // 7F
  bat_mob:           { file: 'bat_mob.glb',           scale: 0.105, vertexColors: true, blobR: 0.56, style: 'bat', rotYOff: Math.PI, hoverY: 1.45, animSpeed: 0.72 },
  spider_mob:        { file: 'spider_mob.glb',        scale: 26.5, vertexColors: true,  blobR: 0.76, style: 'spider' },
  spider_midboss:    { file: 'spider_midboss.glb',    scale: 20.0, vertexColors: true,  blobR: 1.25, style: 'spider', isMidBoss: true },
  arachne_boss:      { file: 'arachne_boss.glb',      scale: 18.0, vertexColors: true,  blobR: 1.65, style: 'arachne', isBoss: true },
  // 8F
  crab_mob:          { file: 'crab_mob.glb',          scale: 2.90, vertexColors: false, blobR: 0.82, style: 'crab' },
  fishman_mob:       { file: 'fishman_mob.glb',       scale: 0.85, vertexColors: true,  blobR: 0.82, style: 'fishman' },
  reef_crab_midboss: { file: 'reef_crab_midboss.glb', scale: 1.72, vertexColors: false, blobR: 1.55, style: 'reef_crab', staticAnim: 'heavy_crab', isMidBoss: true },
  crab_king_boss:    { file: 'crab_king_boss.glb',    scale: 2.85, vertexColors: false, blobR: 2.35, style: 'crab_king', staticAnim: 'heavy_crab', isBoss: true },
  kraken_boss_alt:   { file: 'kraken_boss_alt.glb',   scale: 0.62, vertexColors: true,  blobR: 2.45, style: 'kraken', isBoss: true },
  // 10F
  knight_mob:        { file: 'knight_mob.glb',        scale: 1.00, vertexColors: false, blobR: 0.76, style: 'knight' },
  knight_mid:        { file: 'knight_mid.glb',        scale: 1.20, vertexColors: false, blobR: 0.96, style: 'knight', isMidBoss: true },
  knight_boss:       { file: 'knight_boss.glb',       scale: 1.52, vertexColors: false, blobR: 1.32, style: 'knight_boss', isBoss: true }
};

export const ARCH_REQUIRED_BATCH_A_KEYS = {
  12: ['fox_mob', 'gumiho_boss'],
  13: ['slime_mob', 'mushroom_mob', 'bog_boss'],
  14: ['bat_mob', 'spider_mob', 'spider_midboss', 'arachne_boss'],
  15: USE_FLOOR8_KRAKEN_ALT_V21207
    ? ['crab_mob', 'fishman_mob', 'reef_crab_midboss', 'kraken_boss_alt']
    : ['crab_mob', 'fishman_mob', 'reef_crab_midboss', 'crab_king_boss'],
  16: ['knight_mob', 'knight_mid', 'knight_boss']
};

const _loader = new GLTFLoader();
const _assetCache = new Map();
const _loadPromises = new Map();
let _blobTex = null;

function getSharedBlobMat() {
  if (!_blobTex) {
    const c = document.createElement('canvas');
    c.width = 64; c.height = 64;
    const g = c.getContext('2d');
    const grad = g.createRadialGradient(32, 32, 4, 32, 32, 30);
    grad.addColorStop(0, 'rgba(2, 6, 23, 0.56)');
    grad.addColorStop(0.55, 'rgba(2, 6, 23, 0.25)');
    grad.addColorStop(1, 'rgba(2, 6, 23, 0)');
    g.fillStyle = grad;
    g.fillRect(0, 0, 64, 64);
    _blobTex = new THREE.CanvasTexture(c);
  }
  return new THREE.MeshBasicMaterial({ map: _blobTex, transparent: true, depthWrite: false });
}

export function isBatchAGlbReady(key) {
  return _assetCache.has(key);
}

export function loadBatchAGlb(key, onLoadedCb = null) {
  const spec = BATCH_A_GLB_SPECS[key];
  if (!spec) return Promise.resolve(null);
  if (_assetCache.has(key)) return Promise.resolve(_assetCache.get(key));
  if (_loadPromises.has(key)) return _loadPromises.get(key);
  const url = `./assets/models/${spec.file}?v=21207`;
  const p = new Promise((resolve) => {
    _loader.load(
      url,
      (gltf) => {
        const entry = {
          scene: gltf.scene || gltf.scenes?.[0],
          animations: gltf.animations || []
        };
        _assetCache.set(key, entry);
        if (typeof onLoadedCb === 'function') {
          try { onLoadedCb(key); } catch {}
        }
        resolve(entry);
      },
      undefined,
      (err) => {
        console.warn(`[BatchA GLB] Failed to load ${key} (${url}):`, err);
        _loadPromises.delete(key);
        resolve(null);
      }
    );
  });
  _loadPromises.set(key, p);
  return p;
}

export function getMissingBatchAKeysForArch(arch) {
  const req = ARCH_REQUIRED_BATCH_A_KEYS[arch] || [];
  return req.filter((k) => !_assetCache.has(k));
}

export function createBatchAGlbModel(key, opts = {}) {
  const spec = BATCH_A_GLB_SPECS[key];
  if (!spec) return null;
  const asset = _assetCache.get(key);
  if (!asset || !asset.scene) {
    loadBatchAGlb(key);
    return null;
  }

  const isMidBoss = Boolean(opts.isMidBoss || spec.isMidBoss);
  const isBoss = Boolean(opts.isBoss || spec.isBoss);
  const scale = typeof opts.scale === 'number' ? opts.scale : spec.scale;
  const castShadows = Boolean(opts.castShadow);

  const wrapper = new THREE.Group();
  const pivot = new THREE.Group();
  const cloned = SkeletonUtils.clone(asset.scene);
  cloned.scale.setScalar(scale);
  if (spec.rotYOff) cloned.rotation.y = spec.rotYOff;
  pivot.add(cloned);
  if (spec.hoverY) pivot.position.y = spec.hoverY;
  wrapper.add(pivot);

  const uniqueMats = [];
  const matMap = new Map();
  const sharedSkeletons = [];
  const bones = {};

  cloned.traverse((obj) => {
    if (obj.isSkinnedMesh && obj.skeleton && obj.skeleton.bones?.length > 0) {
      const sk = obj.skeleton;
      const match = sharedSkeletons.find(
        (ex) => ex.bones.length === sk.bones.length && ex.bones[0] === sk.bones[0] && ex.bones[sk.bones.length - 1] === sk.bones[sk.bones.length - 1]
      );
      if (match) obj.skeleton = match;
      else sharedSkeletons.push(sk);
    }
    if (obj.isBone || obj.name) {
      const nLow = String(obj.name || '').toLowerCase();
      if (['hips', 'spine', 'chest', 'arm_r', 'arm_l', 'upperarm_r', 'shoulder_r', 'forearm_r', 'head'].includes(nLow)) {
        bones[nLow] = obj;
      }
    }
    if (obj.isMesh) {
      obj.userData._canCastShadow = true;
      obj.castShadow = castShadows;
      obj.receiveShadow = false;
      obj.frustumCulled = false;

      const origMat = obj.material;
      const hasColorAttr = Boolean(obj.geometry?.attributes?.color);
      if (origMat && !Array.isArray(origMat)) {
        let instMat = matMap.get(origMat);
        if (!instMat) {
          instMat = origMat.clone();
          const mName = String(instMat.name || '');
          const mLow = mName.toLowerCase();

          if (spec.vertexColors && hasColorAttr) {
            instMat.vertexColors = true;
          }

          if (spec.style === 'slime') {
            if (mLow.includes('blush')) {
              obj.visible = false;
            } else if (mLow.includes('jelly')) {
              instMat.color.setHex(0x38c918);
              instMat.transparent = true;
              instMat.opacity = 0.76;
              instMat.depthWrite = false;
              instMat.roughness = 0.14;
              if (instMat.emissive) instMat.emissive.setHex(0x166534);
              instMat.emissiveIntensity = 0.35;
            } else if (mLow.includes('core')) {
              instMat.color.setHex(0xa3e635);
              if (instMat.emissive) instMat.emissive.setHex(0x65a30d);
              instMat.emissiveIntensity = 0.85;
            } else if (mLow.includes('iris')) {
              instMat.color.setHex(0xd9f99d);
              if (instMat.emissive) instMat.emissive.setHex(0x84cc16);
              instMat.emissiveIntensity = 0.55;
            }
          } else if (spec.style === 'mushroom') {
            if (mLow.includes('blush')) {
              obj.visible = false;
            } else if (mLow.includes('cap_red') || mLow === 'cap') {
              instMat.color.setHex(isMidBoss ? 0x581c87 : 0x7e22ce);
              if (instMat.emissive) instMat.emissive.setHex(isMidBoss ? 0x4c1d95 : 0x3b0764);
              instMat.emissiveIntensity = 0.32;
            } else if (mLow.includes('cap_spot')) {
              instMat.color.setHex(isMidBoss ? 0x2dd4bf : 0x4ade80);
              if (instMat.emissive) instMat.emissive.setHex(0x16a34a);
              instMat.emissiveIntensity = 0.55;
            } else if (mLow.includes('stem')) {
              instMat.color.setHex(0xd6d3c4);
            }
          } else if (spec.style === 'bog') {
            if (mLow.includes('eye')) {
              if (instMat.emissive) instMat.emissive.setHex(0x84cc16);
              instMat.emissiveIntensity = 1.65;
            } else if (mLow.includes('mushroom')) {
              if (instMat.emissive) instMat.emissive.setHex(0x7f1d1d);
              instMat.emissiveIntensity = 0.35;
            }
          } else if (spec.style === 'bat') {
            instMat.side = THREE.DoubleSide;
            if ('metalness' in instMat && instMat.metalness > 0.3) instMat.metalness = 0.15;
          } else if (spec.style === 'arachne' || spec.style === 'spider') {
            if (mLow.includes('eye')) {
              if (instMat.emissive) instMat.emissive.setHex(spec.style === 'arachne' ? 0xe879f9 : 0x4ade80);
              instMat.emissiveIntensity = 1.45;
            }
          } else if (spec.style === 'fishman') {
            if (mLow.includes('glow') || mLow.includes('eye')) {
              if (instMat.emissive) instMat.emissive.setHex(0x22d3ee);
              instMat.emissiveIntensity = 1.4;
            }
          } else if (spec.style === 'reef_crab' || spec.style === 'crab_king') {
            if ('metalness' in instMat) instMat.metalness = 0.08;
            if ('roughness' in instMat) instMat.roughness = 0.62;
          } else if (spec.style === 'knight' || spec.style === 'knight_boss') {
            if ('metalness' in instMat && instMat.metalness > 0.62) {
              instMat.metalness = 0.58;
            }
            if ('roughness' in instMat && instMat.roughness < 0.30) {
              instMat.roughness = 0.34;
            }
            if (mLow.includes('plate') && spec.style === 'knight') {
              if (instMat.emissive) instMat.emissive.setHex(0x1e293b);
              instMat.emissiveIntensity = 0.25;
            } else if (mLow.includes('plate_crimson') || (spec.style === 'knight_boss' && mLow.includes('plate'))) {
              if (instMat.emissive) instMat.emissive.setHex(0x3b0812);
              instMat.emissiveIntensity = 0.32;
            } else if (mLow.includes('slit') && spec.style === 'knight_boss') {
              if (instMat.emissive) instMat.emissive.setHex(0xff1e38);
              instMat.emissiveIntensity = 2.1;
            }
          } else if (spec.style === 'gumiho') {
            if (mLow.includes('eye')) {
              if (instMat.emissive) instMat.emissive.setHex(0xf97316);
              instMat.emissiveIntensity = 1.35;
            }
          }

          instMat.userData = instMat.userData || {};
          instMat.userData._origEmissiveHex = instMat.emissive ? instMat.emissive.getHex() : 0x000000;
          instMat.userData._origEmissiveInt = typeof instMat.emissiveIntensity === 'number' ? instMat.emissiveIntensity : 1.0;
          instMat.needsUpdate = true;
          matMap.set(origMat, instMat);
          uniqueMats.push(instMat);
        } else if (spec.style === 'slime' || spec.style === 'mushroom') {
          if (String(instMat.name || '').toLowerCase().includes('blush')) {
            obj.visible = false;
          }
        }
        obj.material = instMat;
      }
    }
  });

  const blobRad = (opts.blobR || spec.blobR || 0.85) * (isMidBoss && !spec.isMidBoss ? 1.35 : 1.0);
  const blobShadow = new THREE.Mesh(new THREE.CircleGeometry(blobRad, 18), getSharedBlobMat());
  blobShadow.rotation.x = -Math.PI / 2;
  blobShadow.position.y = 0.025;
  blobShadow.name = '__blobShadow';
  wrapper.add(blobShadow);

  if (isMidBoss) {
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(blobRad * 0.92, blobRad * 1.12, 24),
      new THREE.MeshBasicMaterial({ color: 0xfbbf24, transparent: true, opacity: 0.65, side: THREE.DoubleSide, depthWrite: false })
    );
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.036;
    wrapper.add(ring);
  }

  const hasClips = Array.isArray(asset.animations) && asset.animations.length > 0;
  const mixer = hasClips ? new THREE.AnimationMixer(cloned) : null;
  const clipsByKey = {};
  const durations = {};
  (asset.animations || []).forEach((cl) => {
    const rawName = String(cl.name || '');
    const clean = rawName.includes('|') ? rawName.split('|').pop() : rawName;
    const low = clean.toLowerCase();
    if (low === 'sit') return;
    if (!clipsByKey[low] || !rawName.includes('|')) {
      clipsByKey[low] = cl;
      durations[low] = Math.max(0.22, cl.duration || 0.9);
    }
  });

  const actionCache = {};
  const getAct = (k) => {
    if (!mixer) return null;
    const lk = String(k || '').toLowerCase();
    if (!clipsByKey[lk]) return null;
    if (!actionCache[lk]) actionCache[lk] = mixer.clipAction(clipsByKey[lk]);
    return actionCache[lk];
  };

  let activeLoco = null;
  let activeOneShot = null;
  let desiredMode = 'idle';
  let desiredSpd = 1.0;
  let wasFlashing = false;
  let procClock = Math.random() * 10;
  let codeLungeTimer = 0;
  let codeLungeDur = 0.45;
  let codeAttackKind = 'lunge';
  let deathCollapseTimer = 0;

  const pickLocoKey = (mode) => {
    if (spec.style === 'bat') {
      return clipsByKey.bat_flying ? 'bat_flying' : 'bat_idle';
    }
    if (spec.style === 'fox' || spec.style === 'gumiho') {
      if (mode === 'run') return clipsByKey.run ? 'run' : (clipsByKey.trot ? 'trot' : 'walk');
      if (mode === 'walk') return clipsByKey.trot ? 'trot' : (clipsByKey.walk ? 'walk' : 'idle');
      return clipsByKey.idle ? 'idle' : Object.keys(clipsByKey)[0];
    }
    if (spec.style === 'kraken') {
      if (mode === 'run' || mode === 'walk') return clipsByKey.writhe ? 'writhe' : 'idle';
      return clipsByKey.idle ? 'idle' : Object.keys(clipsByKey)[0];
    }
    if (mode === 'run') return clipsByKey.run ? 'run' : (clipsByKey.walk ? 'walk' : 'idle');
    if (mode === 'walk') return clipsByKey.walk ? 'walk' : (clipsByKey.run ? 'run' : 'idle');
    return clipsByKey.idle ? 'idle' : Object.keys(clipsByKey)[0];
  };

  const playLoco = (mode, speedScale = 1.0) => {
    desiredMode = mode;
    desiredSpd = speedScale;
    if (!mixer || activeOneShot) return;
    const lk = pickLocoKey(mode);
    const target = getAct(lk) || getAct(Object.keys(clipsByKey)[0]);
    if (!target) return;
    target.setLoop(THREE.LoopRepeat, Infinity);
    const baseMul = spec.animSpeed || (mode === 'run' ? 1.05 : 0.94);
    target.timeScale = speedScale * baseMul;
    if (activeLoco === target && target.isRunning()) return;
    if (activeLoco && activeLoco !== target) {
      target.reset().setEffectiveWeight(1).play();
      activeLoco.crossFadeTo(target, 0.14, false);
    } else {
      target.reset().setEffectiveWeight(1).play();
    }
    activeLoco = target;
  };

  const playOneShot = (candidates, targetDur = 0.65, clamp = false) => {
    if (!mixer) return targetDur;
    const picked = candidates.find((c) => clipsByKey[c]);
    if (!picked) return targetDur;
    const nextAct = getAct(picked);
    if (!nextAct) return targetDur;
    const clipDur = durations[picked] || 0.9;
    const speed = clamp ? 1.15 : Math.max(0.60, Math.min(2.4, clipDur / Math.max(0.28, targetDur)));
    if (activeOneShot && activeOneShot !== nextAct) activeOneShot.fadeOut(0.06);
    if (activeLoco) {
      if (clamp) activeLoco.stop();
      else activeLoco.fadeOut(0.08);
      activeLoco = null;
    }
    nextAct.stopFading();
    nextAct.enabled = true;
    nextAct.reset();
    nextAct.setLoop(THREE.LoopOnce, 1);
    nextAct.clampWhenFinished = clamp;
    nextAct.timeScale = speed;
    nextAct.setEffectiveWeight(1).fadeIn(0.06).play();
    activeOneShot = nextAct;
    return clipDur / speed;
  };

  if (mixer) playLoco('idle', 1.0);

  const ctrl = {
    key,
    mixer,
    cloned,
    pivot,
    bones,
    actionType: null,
    actionTimer: 0,
    actionDuration: 0.55,
    hitFlash: 0,
    hitFlinch: 0,
    staggered: false,
    dead: false,

    setLocomotion(mode, speedScale = 1.0) {
      if (this.dead) return;
      desiredMode = mode;
      desiredSpd = speedScale;
      if (mixer) playLoco(mode, speedScale);
    },

    triggerAttack(variant = 0, targetDur = 0.62) {
      if (this.dead) return { variant, duration: 0.5 };
      const dUse = Math.max(0.38, targetDur || 0.62);
      let dur = dUse;
      if (spec.style === 'fox' || spec.style === 'gumiho') {
        dur = playOneShot(['bark'], dUse, false);
        codeAttackKind = variant === 2 ? 'spin' : 'lunge';
        codeLungeDur = dur;
        codeLungeTimer = dur;
      } else if (spec.style === 'bat') {
        dur = playOneShot(['bat_attack', 'bat_flying'], dUse, false);
        codeAttackKind = 'dive';
        codeLungeDur = dur;
        codeLungeTimer = dur;
      } else if (spec.style === 'spider' || spec.style === 'arachne') {
        if (spec.style === 'arachne' && variant === 2) {
          dur = playOneShot(['threat'], dUse, false);
        } else {
          dur = playOneShot(['walk'], dUse, false);
        }
        codeAttackKind = 'spider_lunge';
        codeLungeDur = dur;
        codeLungeTimer = dur;
      } else if (spec.style === 'crab') {
        dur = playOneShot(['snap', 'walk'], dUse, false);
      } else if (spec.style === 'knight' || spec.style === 'knight_boss') {
        dur = playOneShot(['run', 'walk'], dUse, false);
        codeAttackKind = variant === 1 ? 'knight_heavy' : 'knight_slash';
        codeLungeDur = dur;
        codeLungeTimer = dur;
      } else if (spec.staticAnim) {
        codeAttackKind = variant === 1 ? 'slam' : 'lunge';
        codeLungeDur = dUse;
        codeLungeTimer = dUse;
      } else {
        dur = playOneShot(['attack', 'roar'], dUse, false);
      }
      this.actionType = 'attack';
      this.actionDuration = dur;
      this.actionTimer = dur;
      return { variant, duration: dur };
    },

    triggerWindup(dur = 0.85) {
      if (this.dead) return;
      const dUse = Math.max(0.42, dur || 0.85);
      if (spec.style === 'arachne') {
        playOneShot(['threat'], dUse, false);
      } else if (spec.style === 'fox' || spec.style === 'gumiho') {
        playOneShot(['bark'], dUse, false);
      } else if (spec.style === 'bog' || spec.style === 'fishman') {
        playOneShot(['roar', 'attack'], dUse, false);
      } else if (spec.style === 'kraken') {
        playOneShot(['rise', 'attack'], dUse, false);
      } else if (spec.style === 'crab') {
        playOneShot(['snap'], dUse, false);
      } else {
        codeAttackKind = 'windup';
        codeLungeDur = dUse;
        codeLungeTimer = dUse;
      }
      this.actionType = 'windup';
      this.actionDuration = dUse;
      this.actionTimer = dUse;
    },

    triggerRoar(dur = 1.15) {
      if (this.dead) return;
      const dUse = Math.max(0.65, dur || 1.15);
      if (clipsByKey.roar) playOneShot(['roar'], dUse, false);
      else if (clipsByKey.threat) playOneShot(['threat'], dUse, false);
      else if (clipsByKey.bark) playOneShot(['bark'], dUse, false);
      else if (clipsByKey.rise) playOneShot(['rise'], dUse, false);
      else {
        codeAttackKind = 'slam';
        codeLungeDur = dUse;
        codeLungeTimer = dUse;
      }
      this.actionType = 'roar';
      this.actionDuration = dUse;
      this.actionTimer = dUse;
    },

    triggerHit() {
      if (this.dead) return;
      this.hitFlash = 0.14;
      this.hitFlinch = 0.12;
    },

    triggerDeath() {
      if (this.dead) return;
      this.dead = true;
      deathCollapseTimer = 0.75;
      if (clipsByKey.die) playOneShot(['die'], 1.1, true);
      else if (clipsByKey.bat_die) playOneShot(['bat_die'], 0.8, true);
    },

    update(dt = 0.016, opts2 = {}) {
      const safeDt = Math.min(0.06, Math.max(0.001, dt || 0.016));
      procClock += safeDt;

      if (opts2 && typeof opts2.moving === 'boolean' && !this.dead && !activeOneShot) {
        const mode = opts2.moving ? (opts2.running ? 'run' : 'walk') : 'idle';
        desiredMode = mode;
        desiredSpd = opts2.speedScale || 1.0;
        if (mixer) playLoco(mode, desiredSpd);
      }

      if (this.actionTimer > 0) {
        this.actionTimer = Math.max(0, this.actionTimer - safeDt);
        if (this.actionTimer <= 0 && activeOneShot && !this.dead) {
          activeOneShot.fadeOut(0.10);
          activeOneShot = null;
          this.actionType = null;
          if (mixer) playLoco(desiredMode, desiredSpd);
        }
      }

      if (this.hitFlash > 0) {
        this.hitFlash = Math.max(0, this.hitFlash - safeDt);
        if (!wasFlashing) {
          wasFlashing = true;
          uniqueMats.forEach((m) => {
            if (m.emissive) m.emissive.setHex(spec.style === 'fox' || spec.style === 'gumiho' ? 0x6b6b6b : 0x661a1a);
            m.emissiveIntensity = 0.75;
          });
        }
      } else if (wasFlashing) {
        wasFlashing = false;
        uniqueMats.forEach((m) => {
          if (m.emissive) m.emissive.setHex(m.userData._origEmissiveHex || 0x000000);
          m.emissiveIntensity = m.userData._origEmissiveInt ?? 1.0;
        });
      }

      let py = spec.hoverY || 0;
      let pz = 0;
      let rx = 0;
      let ry = 0;
      let rz = 0;
      let sx = 1;
      let sy = 1;
      let sz = 1;

      if (this.dead && !clipsByKey.die && !clipsByKey.bat_die) {
        deathCollapseTimer = Math.max(0, deathCollapseTimer - safeDt);
        const dp = 1.0 - deathCollapseTimer / 0.75;
        if (spec.style === 'slime') {
          sy = Math.max(0.08, 1.0 - dp * 0.92);
          sx = 1.0 + dp * 0.55;
          sz = 1.0 + dp * 0.55;
        } else if (spec.style === 'spider' || spec.style === 'arachne' || spec.style === 'crab' || spec.style === 'crab_king' || spec.style === 'reef_crab') {
          rz = dp * Math.PI;
          sy = Math.max(0.35, 1.0 - dp * 0.45);
          py = Math.max(0, py * (1 - dp)) + Math.sin(dp * Math.PI) * 0.25;
        } else {
          rz = dp * (Math.PI * 0.48);
          py = -dp * 0.18;
        }
      } else {
        const isMoving = desiredMode === 'walk' || desiredMode === 'run';
        if (spec.style === 'slime') {
          const freq = isMoving ? 8.2 : 3.2;
          const sVal = Math.sin(procClock * freq);
          if (isMoving) {
            const hop = Math.max(0, sVal);
            py += hop * 0.42;
            sy = 1.0 + sVal * 0.22;
            sx = 1.0 - sVal * 0.14;
            sz = 1.0 - sVal * 0.14;
          } else {
            sy = 1.0 + sVal * 0.08;
            sx = 1.0 - sVal * 0.05;
            sz = 1.0 - sVal * 0.05;
          }
        } else if (spec.style === 'mushroom') {
          const freq = isMoving ? 9.5 : 2.6;
          rz = Math.sin(procClock * freq) * (isMoving ? 0.18 : 0.04);
          py += isMoving ? Math.abs(Math.sin(procClock * freq)) * 0.16 : 0;
        } else if (spec.style === 'bat') {
          py += Math.sin(procClock * 5.2) * 0.18;
        } else if (spec.style === 'crab') {
          ry = isMoving ? Math.PI * 0.5 : 0;
        } else if (spec.style === 'reef_crab' || spec.style === 'crab_king') {
          const freq = isMoving ? 6.2 : 2.0;
          rz = Math.sin(procClock * freq) * (isMoving ? 0.09 : 0.03);
          py += isMoving ? Math.abs(Math.sin(procClock * freq)) * 0.12 : Math.sin(procClock * 2.0) * 0.03;
        }

        if (codeLungeTimer > 0) {
          codeLungeTimer = Math.max(0, codeLungeTimer - safeDt);
          const p = 1.0 - codeLungeTimer / Math.max(0.01, codeLungeDur);
          const arc = Math.sin(p * Math.PI);
          if (codeAttackKind === 'lunge') {
            pz += arc * 0.68;
            rx += arc * 0.22;
            py += arc * 0.16;
          } else if (codeAttackKind === 'dive') {
            py -= arc * 0.95;
            pz += arc * 0.85;
            rx += arc * 0.42;
          } else if (codeAttackKind === 'spider_lunge') {
            pz += arc * 0.62;
            rx -= Math.sin(Math.min(1, p * 2.0) * Math.PI) * 0.34;
          } else if (codeAttackKind === 'slam') {
            py += arc * 0.95;
            rx += (p > 0.5 ? 0.26 : -0.22) * arc;
          } else if (codeAttackKind === 'spin') {
            ry += p * Math.PI * 4.0;
          } else if (codeAttackKind === 'knight_slash' || codeAttackKind === 'knight_heavy') {
            const twist = Math.sin((p - 0.15) * Math.PI * 1.15);
            pz += arc * 0.55;
            ry += twist * (codeAttackKind === 'knight_heavy' ? 1.15 : 0.85);
            rx += arc * 0.16;
          } else if (codeAttackKind === 'windup') {
            rx -= arc * 0.20;
            sy = 1.0 + arc * 0.10;
          }
        }
      }

      if (this.hitFlinch > 0) {
        this.hitFlinch = Math.max(0, this.hitFlinch - safeDt);
        pz -= Math.sin((this.hitFlinch / 0.12) * Math.PI) * (isBoss ? 0.18 : 0.11);
      }

      pivot.position.set(0, py, pz);
      pivot.rotation.set(rx, ry, rz);
      pivot.scale.set(sx, sy, sz);

      if (mixer) mixer.update(safeDt);

      if ((spec.style === 'knight' || spec.style === 'knight_boss') && codeLungeTimer > 0) {
        const p = 1.0 - codeLungeTimer / Math.max(0.01, codeLungeDur);
        const swing = Math.sin(p * Math.PI * 2.0) * 0.85;
        if (bones.chest) bones.chest.rotation.y += swing * 0.65;
        if (bones.arm_r) bones.arm_r.rotation.x -= Math.sin(p * Math.PI) * 1.45;
      }
    }
  };

  wrapper.userData = {
    glbKey: key,
    animCtrl: ctrl,
    isBatchAGlb: true
  };
  return wrapper;
}

export function createBatchAExtraArenas(parentScene) {
  const arenas = {};
  const makeRng = (seed0) => {
    let s = seed0 >>> 0;
    return () => {
      s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
      return s / 4294967296;
    };
  };
  const addBaseFloor = (grp, rad, colHex, ringColHex) => {
    const disc = new THREE.Mesh(
      new THREE.CircleGeometry(rad, 48),
      new THREE.MeshStandardMaterial({ color: colHex, roughness: 0.92, metalness: 0.04 })
    );
    disc.rotation.x = -Math.PI / 2;
    disc.receiveShadow = true;
    grp.add(disc);
    const rim = new THREE.Mesh(
      new THREE.RingGeometry(15.2, 16.0, 48),
      new THREE.MeshBasicMaterial({ color: ringColHex, transparent: true, opacity: 0.42, side: THREE.DoubleSide, depthWrite: false })
    );
    rim.rotation.x = -Math.PI / 2;
    rim.position.y = 0.04;
    grp.add(rim);
  };

  // ARCH 12: 4F Twilight Fox Hills
  {
    const g = new THREE.Group(); g.visible = false;
    addBaseFloor(g, 28, 0x5c3d2e, 0xf97316);
    const rng = makeRng(404);
    const trunkMat = new THREE.MeshStandardMaterial({ color: 0x4a2e1f, roughness: 0.9 });
    const leafMat = new THREE.MeshStandardMaterial({ color: 0xd94826, roughness: 0.82 });
    const stoneMat = new THREE.MeshStandardMaterial({ color: 0x6b5b52, roughness: 0.88 });
    const flameMat = new THREE.MeshBasicMaterial({ color: 0xfb923c });
    for (let i = 0; i < 22; i++) {
      const a = (i / 22) * Math.PI * 2 + (rng() - 0.5) * 0.14;
      const r = 17.5 + rng() * 6.5;
      const x = Math.cos(a) * r, z = Math.sin(a) * r;
      if (i % 3 === 0) {
        const lantern = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.38, 2.2, 6), stoneMat);
        lantern.position.set(x, 1.1, z);
        const orb = new THREE.Mesh(new THREE.SphereGeometry(0.32, 8, 8), flameMat);
        orb.position.set(x, 2.4, z);
        g.add(lantern, orb);
      } else {
        const sc = 0.9 + rng() * 0.6;
        const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.22 * sc, 0.34 * sc, 2.6 * sc, 7), trunkMat);
        tr.position.set(x, 1.3 * sc, z);
        const lf = new THREE.Mesh(new THREE.ConeGeometry(1.7 * sc, 3.4 * sc, 7), leafMat);
        lf.position.set(x, 3.2 * sc, z);
        g.add(tr, lf);
      }
    }
    parentScene.add(g);
    arenas[12] = g;
  }

  // ARCH 13: 5F Swamp Spore Forest
  {
    const g = new THREE.Group(); g.visible = false;
    addBaseFloor(g, 28, 0x263829, 0x4ade80);
    const rng = makeRng(505);
    const cnt = 28;
    const stemInst = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.26, 0.38, 1.8, 7), new THREE.MeshStandardMaterial({ color: 0x9ca88f, roughness: 0.9 }), cnt);
    const capInst = new THREE.InstancedMesh(new THREE.ConeGeometry(1.25, 0.95, 9), new THREE.MeshStandardMaterial({ color: 0x7e22ce, emissive: 0x3b0764, emissiveIntensity: 0.45, roughness: 0.72 }), cnt);
    const dummy = new THREE.Object3D();
    for (let i = 0; i < cnt; i++) {
      const a = (i / cnt) * Math.PI * 2 + (rng() - 0.5) * 0.12;
      const r = 16.8 + rng() * 7.8;
      const sc = 0.75 + rng() * 0.95;
      const x = Math.cos(a) * r, z = Math.sin(a) * r;
      dummy.position.set(x, 0.9 * sc, z); dummy.scale.setScalar(sc); dummy.rotation.set(0, rng() * 6, 0); dummy.updateMatrix();
      stemInst.setMatrixAt(i, dummy.matrix);
      dummy.position.set(x, 1.95 * sc, z); dummy.updateMatrix();
      capInst.setMatrixAt(i, dummy.matrix);
    }
    stemInst.instanceMatrix.needsUpdate = true;
    capInst.instanceMatrix.needsUpdate = true;
    g.add(stemInst, capInst);
    parentScene.add(g);
    arenas[13] = g;
  }

  // ARCH 14: 7F Silent Limestone Cavern
  {
    const g = new THREE.Group(); g.visible = false;
    addBaseFloor(g, 28, 0x22202b, 0xa855f7);
    const rng = makeRng(707);
    const cnt = 26;
    const rockInst = new THREE.InstancedMesh(new THREE.ConeGeometry(1.35, 5.2, 6), new THREE.MeshStandardMaterial({ color: 0x3f3c4e, roughness: 0.92 }), cnt);
    const crysMat = new THREE.MeshStandardMaterial({ color: 0xc084fc, emissive: 0x7e22ce, emissiveIntensity: 0.85, roughness: 0.28 });
    const dummy = new THREE.Object3D();
    for (let i = 0; i < cnt; i++) {
      const a = (i / cnt) * Math.PI * 2 + (rng() - 0.5) * 0.1;
      const r = 17.0 + rng() * 7.5;
      const sc = 0.85 + rng() * 1.1;
      const x = Math.cos(a) * r, z = Math.sin(a) * r;
      dummy.position.set(x, 2.3 * sc, z); dummy.scale.set(sc, sc * 1.2, sc); dummy.rotation.set(0, rng() * 6, 0); dummy.updateMatrix();
      rockInst.setMatrixAt(i, dummy.matrix);
      if (i % 4 === 0) {
        const cr = new THREE.Mesh(new THREE.OctahedronGeometry(0.65, 0), crysMat);
        cr.position.set(x * 0.88, 1.1, z * 0.88);
        g.add(cr);
      }
    }
    rockInst.instanceMatrix.needsUpdate = true;
    g.add(rockInst);
    parentScene.add(g);
    arenas[14] = g;
  }

  // ARCH 15: 8F Coral Coastal Lagoon
  {
    const g = new THREE.Group(); g.visible = false;
    addBaseFloor(g, 28, 0xc9b486, 0x22d3ee);
    const water = new THREE.Mesh(
      new THREE.RingGeometry(13.5, 34, 48),
      new THREE.MeshStandardMaterial({ color: 0x0ea5e9, transparent: true, opacity: 0.52, roughness: 0.18, metalness: 0.1 })
    );
    water.rotation.x = -Math.PI / 2;
    water.position.y = 0.03;
    g.add(water);
    const rng = makeRng(808);
    const reefMat = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.88 });
    const coralMats = [
      new THREE.MeshStandardMaterial({ color: 0xf472b6, emissive: 0x831843, emissiveIntensity: 0.25, roughness: 0.65 }),
      new THREE.MeshStandardMaterial({ color: 0xfb923c, emissive: 0x7c2d12, emissiveIntensity: 0.25, roughness: 0.65 }),
      new THREE.MeshStandardMaterial({ color: 0x2dd4bf, emissive: 0x115e59, emissiveIntensity: 0.25, roughness: 0.65 })
    ];
    for (let i = 0; i < 24; i++) {
      const a = (i / 24) * Math.PI * 2 + (rng() - 0.5) * 0.14;
      const r = 17.2 + rng() * 6.8;
      const x = Math.cos(a) * r, z = Math.sin(a) * r;
      const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(1.1 + rng() * 0.9, 0), reefMat);
      rock.position.set(x, 0.5, z);
      rock.scale.y = 0.65;
      g.add(rock);
      if (i % 2 === 0) {
        const coral = new THREE.Mesh(new THREE.ConeGeometry(0.55, 1.8 + rng() * 0.8, 6), coralMats[i % 3]);
        coral.position.set(x * 0.94, 1.0, z * 0.94);
        g.add(coral);
      }
    }
    parentScene.add(g);
    arenas[15] = g;
  }

  // ARCH 16: 10F Gatekeeper Citadel
  {
    const g = new THREE.Group(); g.visible = false;
    addBaseFloor(g, 28, 0x3a3e4c, 0xef4444);
    const stoneMat = new THREE.MeshStandardMaterial({ color: 0x52586b, roughness: 0.84, metalness: 0.12 });
    const goldMat = new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.4, metalness: 0.45 });
    const bannerMat = new THREE.MeshStandardMaterial({ color: 0x991b1b, emissive: 0x450a0a, emissiveIntensity: 0.35, side: THREE.DoubleSide, roughness: 0.7 });
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2;
      const r = 18.2;
      const x = Math.cos(a) * r, z = Math.sin(a) * r;
      const pil = new THREE.Mesh(new THREE.BoxGeometry(1.9, 7.6, 1.9), stoneMat);
      pil.position.set(x, 3.8, z);
      pil.rotation.y = -a;
      const cap = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.5, 2.3), goldMat);
      cap.position.set(x, 7.8, z);
      cap.rotation.y = -a;
      g.add(pil, cap);
      if (i % 2 === 0) {
        const ban = new THREE.Mesh(new THREE.PlaneGeometry(1.15, 3.8), bannerMat);
        ban.position.set(Math.cos(a) * (r - 1.02), 4.6, Math.sin(a) * (r - 1.02));
        ban.lookAt(0, 4.6, 0);
        g.add(ban);
      }
    }
    parentScene.add(g);
    arenas[16] = g;
  }

  return {
    arenas,
    setVisible(arch) {
      Object.entries(arenas).forEach(([k, grp]) => {
        grp.visible = Number(k) === Number(arch);
      });
    },
    hideAll() {
      Object.values(arenas).forEach((grp) => { grp.visible = false; });
    },
    hasArch(arch) {
      return Boolean(arenas[arch]);
    }
  };
}

const _activeHazards = [];

export function spawnBatchAHazardZone(scene, { x, z, radius = 3.2, duration = 5.0, color = 0x22c55e, tickDmg = 45, element = 'poison', slowSec = 0 } = {}) {
  const mat = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.36, side: THREE.DoubleSide, depthWrite: false });
  const mesh = new THREE.Mesh(new THREE.CircleGeometry(radius, 28), mat);
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.set(x, 0.06, z);
  scene.add(mesh);

  const ringMat = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.72, side: THREE.DoubleSide, depthWrite: false });
  const ring = new THREE.Mesh(new THREE.RingGeometry(radius - 0.2, radius, 28), ringMat);
  ring.rotation.x = -Math.PI / 2;
  ring.position.set(x, 0.075, z);
  scene.add(ring);

  _activeHazards.push({
    x, z, radius, duration, timer: duration, tickAccum: 0.35, tickDmg, element, slowSec, mesh, mat, ring, ringMat
  });
}

export function updateBatchAHazardZones(scene, dt, state, callbacks = {}) {
  for (let i = _activeHazards.length - 1; i >= 0; i--) {
    const h = _activeHazards[i];
    h.timer -= dt;
    if (h.timer <= 0) {
      scene.remove(h.mesh);
      scene.remove(h.ring);
      h.mesh.geometry.dispose(); h.mat.dispose();
      h.ring.geometry.dispose(); h.ringMat.dispose();
      _activeHazards.splice(i, 1);
      continue;
    }
    const fade = Math.min(1, h.timer / 0.8);
    h.mat.opacity = (0.30 + Math.sin(performance.now() * 0.008 + i) * 0.08) * fade;
    h.ringMat.opacity = 0.70 * fade;

    h.tickAccum -= dt;
    if (h.tickAccum <= 0) {
      h.tickAccum = 0.85;
      if (state?.player && !state.player.downed && Math.hypot(state.player.x - h.x, state.player.z - h.z) <= h.radius) {
        if (typeof callbacks.onHitPlayer === 'function') callbacks.onHitPlayer(h);
      }
      if (Array.isArray(state?.allies)) {
        state.allies.forEach((a) => {
          if (!a.downed && Math.hypot(a.x - h.x, a.z - h.z) <= h.radius) {
            if (typeof callbacks.onHitAlly === 'function') callbacks.onHitAlly(a, h);
          }
        });
      }
    }
  }
}

export function clearBatchAHazardZones(scene) {
  while (_activeHazards.length > 0) {
    const h = _activeHazards.pop();
    scene.remove(h.mesh);
    scene.remove(h.ring);
    h.mesh.geometry.dispose(); h.mat.dispose();
    h.ring.geometry.dispose(); h.ringMat.dispose();
  }
}

export function openCreditsModalV21207() {
  if (typeof document === 'undefined') return;
  if (!document.getElementById('sao-credits-css')) {
    const st = document.createElement('style');
    st.id = 'sao-credits-css';
    st.textContent = `
      #modal-credits-v21207 {
        position: fixed; inset: 0; z-index: 10020;
        background: rgba(2, 6, 23, 0.82);
        display: flex; align-items: center; justify-content: center;
        padding: 16px; box-sizing: border-box;
      }
      #modal-credits-v21207.hidden { display: none !important; }
      #modal-credits-v21207 .cr-card {
        width: min(560px, 96vw); max-height: 84vh;
        background: linear-gradient(180deg, #0f1c33 0%, #091120 100%);
        border: 1.5px solid rgba(56, 189, 248, 0.55);
        border-radius: 14px; color: #e2e8f0;
        display: flex; flex-direction: column; overflow: hidden;
        box-shadow: 0 20px 55px rgba(0, 0, 0, 0.65);
      }
      #modal-credits-v21207 .cr-head {
        display: flex; align-items: center; justify-content: space-between;
        padding: 14px 16px; border-bottom: 1px solid rgba(148, 163, 184, 0.22);
        background: rgba(15, 23, 42, 0.85);
      }
      #modal-credits-v21207 .cr-head h3 {
        margin: 0; font-size: 16px; font-weight: 800; color: #7dd3fc;
      }
      #modal-credits-v21207 .cr-close-x {
        background: rgba(51, 65, 85, 0.7); color: #f8fafc;
        border: 1px solid rgba(148, 163, 184, 0.4); border-radius: 8px;
        padding: 6px 12px; font-size: 13px; font-weight: 700; cursor: pointer;
      }
      #modal-credits-v21207 .cr-body {
        padding: 14px 16px; overflow-y: auto; -webkit-overflow-scrolling: touch;
        display: flex; flex-direction: column; gap: 10px;
      }
      #modal-credits-v21207 .cr-intro {
        font-size: 12px; color: #94a3b8; line-height: 1.5; margin: 0 0 4px 0;
      }
      #modal-credits-v21207 .cr-item {
        background: rgba(15, 23, 42, 0.78);
        border: 1px solid rgba(71, 85, 105, 0.45);
        border-radius: 9px; padding: 10px 12px;
      }
      #modal-credits-v21207 .cr-group {
        font-size: 11px; font-weight: 700; color: #38bdf8; margin-bottom: 4px;
      }
      #modal-credits-v21207 .cr-text {
        font-size: 12.5px; color: #f1f5f9; line-height: 1.48;
        word-break: break-word; overflow-wrap: anywhere;
      }
      #modal-credits-v21207 .cr-foot {
        padding: 12px 16px; border-top: 1px solid rgba(148, 163, 184, 0.22);
        display: flex; justify-content: flex-end; background: rgba(15, 23, 42, 0.85);
      }
      #modal-credits-v21207 .cr-close-btn {
        background: linear-gradient(135deg, #0284c7, #2563eb); color: #fff;
        border: none; border-radius: 9px; padding: 9px 22px;
        font-size: 13.5px; font-weight: 800; cursor: pointer;
      }
    `;
    document.head.appendChild(st);
  }

  let modal = document.getElementById('modal-credits-v21207');
  if (!modal) {
    modal = document.createElement('div');
    modal.id = 'modal-credits-v21207';
    modal.className = 'modal hidden';
    modal.addEventListener('click', (e) => {
      if (e.target === modal) modal.classList.add('hidden');
    });
    document.body.appendChild(modal);
  }

  const rowsHtml = GAME_CREDITS_LIST_V21207.map((c) => `
    <div class="cr-item">
      <div class="cr-group">${c.group}</div>
      <div class="cr-text">${c.text}</div>
    </div>
  `).join('');

  modal.innerHTML = `
    <div class="cr-card">
      <div class="cr-head">
        <h3>📜 AINCRAD RAID 크레딧 · 3D 에셋 출처</h3>
        <button type="button" class="cr-close-x" id="btn-cr-close-x">✕ 닫기</button>
      </div>
      <div class="cr-body">
        <p class="cr-intro">본 게임에 사용된 CC BY 4.0 및 외부 3D 모델의 저작자·라이선스 표기입니다.</p>
        ${rowsHtml}
      </div>
      <div class="cr-foot">
        <button type="button" class="cr-close-btn" id="btn-cr-close-btm">닫기</button>
      </div>
    </div>
  `;

  modal.querySelector('#btn-cr-close-x')?.addEventListener('click', () => modal.classList.add('hidden'));
  modal.querySelector('#btn-cr-close-btm')?.addEventListener('click', () => modal.classList.add('hidden'));
  modal.classList.remove('hidden');
}
