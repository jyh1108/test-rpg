import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import * as SkeletonUtils from 'three/addons/utils/SkeletonUtils.js';

const TOGGLE_KEY = 'aincrad_use_glb_v17';

export const GLB_PATHS = {
  warrior_sword_shield: './assets/models/warrior_sword_shield.glb',
  goblin_dual: './assets/models/goblin_dual.glb'
};

const loader = new GLTFLoader();
const cache = {}; // key -> { scene, animations }
let preloadPromise = null;

export function isGlbEnabled() {
  try {
    const val = localStorage.getItem(TOGGLE_KEY);
    return val === null ? true : val === '1';
  } catch {
    return true;
  }
}

export function setGlbEnabled(flag) {
  try {
    localStorage.setItem(TOGGLE_KEY, flag ? '1' : '0');
  } catch {}
}

export function isGlbReady(key) {
  return isGlbEnabled() && Boolean(cache[key]);
}

function loadSingleGlb(key, url) {
  return new Promise((resolve) => {
    loader.load(
      url,
      (gltf) => {
        cache[key] = {
          scene: gltf.scene,
          animations: gltf.animations || []
        };
        resolve(true);
      },
      undefined,
      (err) => {
        console.warn(`[GLB] Failed to load ${key} (${url}):`, err);
        resolve(false);
      }
    );
  });
}

export function preloadGlbAssets({ onLoaded } = {}) {
  if (!preloadPromise) {
    preloadPromise = Promise.all(
      Object.entries(GLB_PATHS).map(([k, url]) => loadSingleGlb(k, url))
    ).then((results) => {
      const anyOk = results.some(Boolean);
      if (anyOk && onLoaded) onLoaded();
      return anyOk;
    });
  } else if (onLoaded) {
    preloadPromise.then((anyOk) => { if (anyOk) onLoaded(); });
  }
  return preloadPromise;
}

// Reusable scratch math objects (zero per-frame GC allocation)
const _qTmp = new THREE.Quaternion();
const _eTmp = new THREE.Euler(0, 0, 0, 'YXZ');

function applyParentDeltaEuler(bone, rx, ry, rz) {
  if (!bone) return;
  _eTmp.set(rx, ry, rz, 'YXZ');
  _qTmp.setFromEuler(_eTmp);
  bone.quaternion.premultiply(_qTmp);
}

/**
 * Instantiates an independently animated clone of a cached GLB model.
 * Combines baked Idle/Walk/Run AnimationMixer crossfades with procedural upper-body
 * combat overlays (3-hit sword combo, skills, shield guard, dodge, goblin windup/slash,
 * hit flinch, stagger, death collapse).
 */
export function createAnimatedGlbModel(key, opts = {}) {
  const asset = cache[key];
  if (!isGlbEnabled() || !asset) return null;

  const {
    scale = 1.0,
    isMidBoss = false,
    isAlly = false,
    glowColor = 0x38bdf8
  } = opts;

  const wrapper = new THREE.Group();
  const cloned = SkeletonUtils.clone(asset.scene);
  cloned.scale.setScalar(scale);

  const uniqueMats = [];
  const matMap = new Map();
  const bones = {};

  cloned.traverse((obj) => {
    if (obj.isBone || obj.name) {
      if (
        ['Hips', 'Spine', 'Spine1', 'Spine2', 'Neck', 'Head',
         'LeftShoulder', 'LeftArm', 'LeftForeArm', 'LeftHand',
         'RightShoulder', 'RightArm', 'RightForeArm', 'RightHand'].includes(obj.name)
      ) {
        bones[obj.name] = obj;
      }
    }
    if (obj.isMesh) {
      obj.castShadow = true;
      obj.receiveShadow = false;
      obj.frustumCulled = false;

      // Clone material per instance so hit-flash emissive affects only this unit
      const origMat = obj.material;
      if (origMat && !Array.isArray(origMat)) {
        let instMat = matMap.get(origMat);
        if (!instMat) {
          instMat = origMat.clone();
          instMat.roughness = Math.min(0.78, instMat.roughness ?? 0.8);
          const nm = (obj.name || '').toLowerCase();
          instMat.metalness = (nm.includes('sword') || nm.includes('cleaver') || nm.includes('chainmail') || nm.includes('pauldron') || nm.includes('helmet'))
            ? 0.42
            : (instMat.metalness ?? 0.05);
          if (isMidBoss) {
            instMat.emissive = new THREE.Color(0x3a0f08);
            instMat.emissiveIntensity = 0.25;
          } else {
            instMat.emissive = new THREE.Color(0x000000);
            instMat.emissiveIntensity = 0;
          }
          matMap.set(origMat, instMat);
          uniqueMats.push(instMat);
        }
        obj.material = instMat;
      }
    }
  });

  wrapper.add(cloned);

  // Subtle ground ring for Mid-Boss / Ally readability
  if (isMidBoss) {
    const auraRing = new THREE.Mesh(
      new THREE.RingGeometry(0.95, 1.25, 32),
      new THREE.MeshBasicMaterial({ color: 0xf59e0b, transparent: true, opacity: 0.72, side: THREE.DoubleSide })
    );
    auraRing.rotation.x = -Math.PI / 2;
    auraRing.position.y = 0.05;
    wrapper.add(auraRing);
  } else if (isAlly) {
    const allyRing = new THREE.Mesh(
      new THREE.RingGeometry(0.55, 0.7, 24),
      new THREE.MeshBasicMaterial({ color: glowColor || 0x22c55e, transparent: true, opacity: 0.7, side: THREE.DoubleSide })
    );
    allyRing.rotation.x = -Math.PI / 2;
    allyRing.position.y = 0.04;
    wrapper.add(allyRing);
  }

  // Baked GLB AnimationMixer (Idle / Walk / Run)
  const mixer = new THREE.AnimationMixer(cloned);
  const actions = {};
  asset.animations.forEach((clip) => {
    const act = mixer.clipAction(clip);
    act.setLoop(THREE.LoopRepeat, Infinity);
    actions[clip.name.toLowerCase()] = act;
  });

  let activeLoco = null;
  const playLocomotion = (name, timeScale = 1.0) => {
    const target = actions[name] || actions.idle || Object.values(actions)[0];
    if (!target) return;
    target.timeScale = timeScale;
    if (activeLoco === target) return;
    if (activeLoco) {
      target.reset().setEffectiveWeight(1).play();
      activeLoco.crossFadeTo(target, 0.16, false);
    } else {
      target.reset().play();
    }
    activeLoco = target;
  };
  playLocomotion('idle', 1.0);

  const ctrl = {
    key,
    mixer,
    bones,
    cloned,
    actionType: null,     // 'attack' | 'skill1' | 'skill2' | 'dodge' | 'windup' | 'death'
    actionTimer: 0,
    actionDuration: 0.35,
    comboIndex: 0,
    hitFlash: 0,
    hitFlinch: 0,
    staggered: false,
    downed: false,
    dead: false,

    setLocomotion(mode, speedScale = 1.0) {
      if (this.dead) return;
      playLocomotion(mode, speedScale);
    },

    triggerAttack(comboStep = null) {
      if (this.dead) return;
      if (typeof comboStep === 'number') this.comboIndex = comboStep % 3;
      else this.comboIndex = (this.comboIndex + 1) % 3;
      this.actionType = 'attack';
      this.actionDuration = key === 'goblin_dual' ? 0.36 : 0.30;
      this.actionTimer = this.actionDuration;
    },

    triggerSkill(slot = 1) {
      if (this.dead) return;
      this.actionType = slot === 2 ? 'skill2' : 'skill1';
      this.actionDuration = slot === 2 ? 0.48 : 0.40;
      this.actionTimer = this.actionDuration;
    },

    triggerDodge() {
      if (this.dead) return;
      this.actionType = 'dodge';
      this.actionDuration = 0.36;
      this.actionTimer = this.actionDuration;
    },

    triggerWindup(duration = 0.85) {
      if (this.dead) return;
      this.actionType = 'windup';
      this.actionDuration = Math.max(0.3, duration);
      this.actionTimer = this.actionDuration;
    },

    triggerHit() {
      if (this.dead) return;
      this.hitFlash = 0.18;
      this.hitFlinch = 0.18;
    },

    triggerDeath() {
      this.dead = true;
      this.actionType = 'death';
      this.actionDuration = 0.48;
      this.actionTimer = this.actionDuration;
    },

    update(dt) {
      if (!this.dead && !this.downed) {
        mixer.update(dt);
      }

      cloned.position.set(0, 0, 0);
      cloned.rotation.set(0, 0, 0);

      // Hit / Windup emissive feedback
      if (this.hitFlash > 0) {
        this.hitFlash = Math.max(0, this.hitFlash - dt);
        const f = this.hitFlash / 0.18;
        uniqueMats.forEach((m) => {
          m.emissive.setRGB(0.85 * f + (isMidBoss ? 0.2 : 0), 0.18 * f, 0.12 * f);
          m.emissiveIntensity = 0.25 + f * 0.9;
        });
      } else if (this.actionType === 'windup' && this.actionTimer > 0) {
        const pulse = 0.35 + Math.sin(performance.now() * 0.025) * 0.25;
        uniqueMats.forEach((m) => {
          m.emissive.setRGB(0.95, 0.28, 0.08);
          m.emissiveIntensity = pulse;
        });
      } else {
        uniqueMats.forEach((m) => {
          if (isMidBoss) {
            m.emissive.setHex(0x3a0f08);
            m.emissiveIntensity = 0.25;
          } else {
            m.emissive.setHex(0x000000);
            m.emissiveIntensity = 0;
          }
        });
      }

      // Death collapse
      if (this.dead) {
        this.actionTimer = Math.max(0, this.actionTimer - dt);
        const p = 1 - this.actionTimer / Math.max(0.01, this.actionDuration);
        const ease = 1 - Math.pow(1 - p, 2);
        cloned.rotation.x = -ease * (Math.PI * 0.48);
        cloned.position.y = Math.max(-0.18, 0.12 * Math.sin(p * Math.PI) - ease * 0.15);
        return;
      }

      // Downed pose
      if (this.downed) {
        cloned.rotation.x = -Math.PI * 0.47;
        cloned.position.y = 0.12;
        return;
      }

      // Staggered dizzy sway
      if (this.staggered) {
        const t = performance.now() * 0.015;
        applyParentDeltaEuler(bones.Spine1, 0.18, Math.sin(t) * 0.22, Math.cos(t) * 0.16);
        applyParentDeltaEuler(bones.Head, 0.25, -Math.sin(t) * 0.28, 0);
        return;
      }

      // Hit flinch recoil
      if (this.hitFlinch > 0) {
        this.hitFlinch = Math.max(0, this.hitFlinch - dt);
        const fl = Math.sin((this.hitFlinch / 0.18) * Math.PI);
        applyParentDeltaEuler(bones.Spine1, -0.26 * fl, 0, 0);
        applyParentDeltaEuler(bones.Head, -0.2 * fl, 0, 0);
        cloned.position.z = -0.16 * fl;
      }

      // Active combat motion overlay
      if (this.actionTimer > 0 && this.actionType) {
        this.actionTimer = Math.max(0, this.actionTimer - dt);
        const p = 1 - this.actionTimer / Math.max(0.01, this.actionDuration);

        if (this.actionType === 'dodge') {
          const arch = Math.sin(p * Math.PI);
          cloned.position.y = arch * 0.34;
          cloned.rotation.x = arch * 0.42;
          applyParentDeltaEuler(bones.Spine2, 0.35 * arch, 0.2 * arch, 0);
          applyParentDeltaEuler(bones.LeftArm, -0.9 * arch, 0.5 * arch, 0);
          applyParentDeltaEuler(bones.RightArm, 0.55 * arch, 0, -0.35 * arch);
        } else if (key === 'warrior_sword_shield') {
          this._applyWarriorCombatPose(p);
        } else if (key === 'goblin_dual') {
          this._applyGoblinCombatPose(p);
        }

        if (this.actionTimer <= 0) {
          this.actionType = null;
        }
      }
    },

    _applyWarriorCombatPose(p) {
      if (this.actionType === 'attack') {
        const lunge = Math.sin(p * Math.PI) * 0.24;
        cloned.position.z += lunge;

        if (this.comboIndex === 0) {
          // 1st Hit: Horizontal Right-to-Left Slash + Shield Brace
          const swing = p < 0.25 ? -(p / 0.25) : -1 + Math.min(1, (p - 0.25) / 0.45) * 2.25;
          const decay = p > 0.7 ? 1 - (p - 0.7) / 0.3 : 1;
          const s = swing * decay;
          applyParentDeltaEuler(bones.Spine1, 0.14 * decay, s * 0.36, 0);
          applyParentDeltaEuler(bones.Spine2, 0.14 * decay, s * 0.46, 0);
          applyParentDeltaEuler(bones.RightArm, -1.45 * decay, s * 0.95, -0.55 * decay);
          applyParentDeltaEuler(bones.RightForeArm, -0.3 * decay, 0.35 * decay, 0);
          applyParentDeltaEuler(bones.LeftArm, -0.85 * decay, -0.45 * decay, 0.25 * decay);
        } else if (this.comboIndex === 1) {
          // 2nd Hit: Reverse Backhand Slash
          const swing = p < 0.22 ? (p / 0.22) : 1 - Math.min(1, (p - 0.22) / 0.48) * 2.2;
          const decay = p > 0.72 ? 1 - (p - 0.72) / 0.28 : 1;
          const s = swing * decay;
          applyParentDeltaEuler(bones.Spine1, 0.12 * decay, s * 0.35, 0);
          applyParentDeltaEuler(bones.Spine2, 0.12 * decay, s * 0.45, 0);
          applyParentDeltaEuler(bones.RightArm, -1.35 * decay, s * 0.95, -0.35 * decay);
          applyParentDeltaEuler(bones.LeftArm, -0.75 * decay, -0.35 * decay, 0.2 * decay);
        } else {
          // 3rd Hit: Heavy Overhead Vertical Cleave
          const env = Math.sin(p * Math.PI);
          const chop = p < 0.32 ? -(p / 0.32) : -1 + Math.min(1, (p - 0.32) / 0.36) * 2.1;
          const decay = p > 0.7 ? 1 - (p - 0.7) / 0.3 : 1;
          applyParentDeltaEuler(bones.Spine1, (0.28 * chop + 0.15) * decay, 0.15 * env, 0);
          applyParentDeltaEuler(bones.Spine2, 0.22 * chop * decay, 0.15 * env, 0);
          applyParentDeltaEuler(bones.RightArm, (-2.35 + Math.max(0, chop + 1) * 1.15) * decay, 0.15 * decay, -0.22 * decay);
          applyParentDeltaEuler(bones.LeftArm, -0.95 * env, -0.55 * env, 0.15 * env);
          cloned.position.y += env * 0.14;
        }
      } else if (this.actionType === 'skill1') {
        // Skill 1: Leap Slash + Shield Slam
        const env = Math.sin(p * Math.PI);
        const slash = p < 0.3 ? -(p / 0.3) : -1 + Math.min(1, (p - 0.3) / 0.35) * 2.3;
        const decay = p > 0.72 ? 1 - (p - 0.72) / 0.28 : 1;
        cloned.position.y += env * 0.38;
        cloned.position.z += env * 0.35;
        applyParentDeltaEuler(bones.Spine1, 0.32 * env, slash * 0.45 * decay, 0);
        applyParentDeltaEuler(bones.Spine2, 0.25 * env, slash * 0.55 * decay, 0);
        applyParentDeltaEuler(bones.RightArm, -2.15 * decay + Math.max(0, slash + 1) * 0.9 * decay, slash * 0.6 * decay, -0.35 * decay);
        applyParentDeltaEuler(bones.LeftArm, -1.25 * env, -0.55 * env, 0.3 * env);
      } else if (this.actionType === 'skill2') {
        // Skill 2: 360-degree Whirlwind Slash
        const env = Math.sin(p * Math.PI);
        cloned.rotation.y = p * Math.PI * 2;
        cloned.position.y += env * 0.22;
        applyParentDeltaEuler(bones.Spine2, 0.22 * env, 0.4 * env, 0);
        applyParentDeltaEuler(bones.RightArm, -1.55 * env, 0.55 * env, -0.95 * env);
        applyParentDeltaEuler(bones.LeftArm, -1.05 * env, -0.65 * env, 0.4 * env);
      }
    },

    _applyGoblinCombatPose(p) {
      if (this.actionType === 'windup') {
        // Dual-cleaver overhead raise & menacing hunch during telegraph warning
        const w = Math.min(1, p * 1.35);
        const shake = Math.sin(performance.now() * 0.04) * 0.06;
        applyParentDeltaEuler(bones.Spine1, -0.18 * w, shake, 0);
        applyParentDeltaEuler(bones.Spine2, -0.22 * w, -shake, 0);
        applyParentDeltaEuler(bones.RightArm, -2.3 * w, -0.35 * w, -0.6 * w);
        applyParentDeltaEuler(bones.LeftArm, -2.3 * w, 0.35 * w, 0.6 * w);
        cloned.position.y += w * 0.08;
      } else if (this.actionType === 'attack') {
        // Savage Dual-Cleaver X-Chop
        const env = Math.sin(p * Math.PI);
        const chop = p < 0.25 ? -(p / 0.25) : -1 + Math.min(1, (p - 0.25) / 0.4) * 2.2;
        const decay = p > 0.7 ? 1 - (p - 0.7) / 0.3 : 1;
        cloned.position.z += env * 0.36;
        cloned.position.y += env * 0.16;
        applyParentDeltaEuler(bones.Spine1, (0.35 * chop + 0.2) * decay, 0, 0);
        applyParentDeltaEuler(bones.Spine2, 0.28 * chop * decay, 0, 0);
        applyParentDeltaEuler(bones.RightArm, (-2.25 + Math.max(0, chop + 1) * 1.15) * decay, 0.55 * decay, -0.3 * decay);
        applyParentDeltaEuler(bones.LeftArm, (-2.25 + Math.max(0, chop + 1) * 1.15) * decay, -0.55 * decay, 0.3 * decay);
      }
    }
  };

  wrapper.userData = {
    isGlb: true,
    glbKey: key,
    animCtrl: ctrl,
    weaponPivot: { rotation: { x: 0, y: 0, z: 0 } }
  };

  return wrapper;
}

// ==========================================
// 3D COMBAT VFX MANAGER (Slash Arcs, Skill Waves, Hit Sparks, Dying Collapses)
// ==========================================
export function createCombatVfxManager(scene) {
  const effects = [];
  const dyingEntities = [];

  function spawnSlashArc({ x, z, rotY, color = 0x38bdf8, radius = 1.9, tilt = 0.25, scale = 1.0, duration = 0.24, doubleCross = false }) {
    const makeArc = (tiltZ, delayAngle = 0) => {
      const geo = new THREE.RingGeometry(radius * 0.55, radius, 22, 1, -Math.PI * 0.45, Math.PI * 0.9);
      const mat = new THREE.MeshBasicMaterial({
        color,
        transparent: true,
        opacity: 0.92,
        side: THREE.DoubleSide,
        depthWrite: false
      });
      const mesh = new THREE.Mesh(geo, mat);
      const grp = new THREE.Group();
      grp.position.set(x, 1.05, z);
      grp.rotation.y = rotY + delayAngle;
      mesh.rotation.x = -Math.PI / 2;
      mesh.rotation.y = tiltZ;
      grp.add(mesh);
      scene.add(grp);
      effects.push({
        mesh: grp,
        mat,
        geo,
        timer: duration,
        maxDuration: duration,
        onUpdate: (p) => {
          grp.scale.setScalar(scale * (0.72 + p * 0.52));
          grp.rotation.y = rotY + delayAngle + (p - 0.5) * 1.35;
          mat.opacity = Math.max(0, (1 - p) * 0.92);
        }
      });
    };

    makeArc(tilt, 0);
    if (doubleCross) makeArc(-tilt, 0.12);
  }

  function spawnSkillWave({ x, z, color = 0x38bdf8, maxRadius = 3.6, duration = 0.36 }) {
    const geo = new THREE.RingGeometry(0.45, 0.85, 32);
    const mat = new THREE.MeshBasicMaterial({
      color,
      transparent: true,
      opacity: 0.88,
      side: THREE.DoubleSide,
      depthWrite: false
    });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.rotation.x = -Math.PI / 2;
    mesh.position.set(x, 0.14, z);
    scene.add(mesh);
    effects.push({
      mesh,
      mat,
      geo,
      timer: duration,
      maxDuration: duration,
      onUpdate: (p) => {
        const s = 0.5 + p * (maxRadius / 0.85);
        mesh.scale.set(s, s, 1);
        mat.opacity = Math.max(0, (1 - p) * 0.85);
      }
    });
  }

  function spawnHitSparks({ x, y = 1.05, z, color = 0xfef08a, count = 7 }) {
    const sharedGeo = new THREE.OctahedronGeometry(0.09, 0);
    for (let i = 0; i < count; i++) {
      const mat = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 1 });
      const m = new THREE.Mesh(sharedGeo, mat);
      m.position.set(x, y, z);
      const ang = Math.random() * Math.PI * 2;
      const spd = 2.6 + Math.random() * 3.8;
      const vy = 1.8 + Math.random() * 2.8;
      scene.add(m);
      effects.push({
        mesh: m,
        mat,
        geo: i === 0 ? sharedGeo : null,
        vx: Math.cos(ang) * spd,
        vy,
        vz: Math.sin(ang) * spd,
        timer: 0.28,
        maxDuration: 0.28,
        onUpdate: (p, dt, eff) => {
          eff.vy -= 11.5 * dt;
          m.position.x += eff.vx * dt;
          m.position.y = Math.max(0.05, m.position.y + eff.vy * dt);
          m.position.z += eff.vz * dt;
          m.scale.setScalar(Math.max(0.01, 1 - p));
          mat.opacity = Math.max(0, 1 - p);
        }
      });
    }
  }

  function addDyingMesh(mesh, duration = 0.52) {
    if (!mesh) return;
    if (mesh.userData?.animCtrl) {
      mesh.userData.animCtrl.triggerDeath();
    }
    dyingEntities.push({ mesh, timer: duration, maxDuration: duration });
  }

  function clear() {
    effects.forEach((e) => {
      scene.remove(e.mesh);
      if (e.mat) e.mat.dispose();
      if (e.geo) e.geo.dispose();
    });
    effects.length = 0;
    dyingEntities.forEach((d) => scene.remove(d.mesh));
    dyingEntities.length = 0;
  }

  function update(dt) {
    for (let i = effects.length - 1; i >= 0; i--) {
      const e = effects[i];
      e.timer -= dt;
      const p = Math.min(1, 1 - e.timer / e.maxDuration);
      if (e.onUpdate) e.onUpdate(p, dt, e);
      if (e.timer <= 0) {
        scene.remove(e.mesh);
        if (e.mat) e.mat.dispose();
        if (e.geo) e.geo.dispose();
        effects.splice(i, 1);
      }
    }

    for (let i = dyingEntities.length - 1; i >= 0; i--) {
      const d = dyingEntities[i];
      d.timer -= dt;
      if (d.mesh.userData?.animCtrl) {
        d.mesh.userData.animCtrl.update(dt);
      } else {
        const p = Math.min(1, 1 - d.timer / d.maxDuration);
        d.mesh.rotation.x = -p * (Math.PI * 0.48);
        d.mesh.scale.setScalar(Math.max(0.05, 1 - p * 0.65));
      }
      if (d.timer <= 0) {
        scene.remove(d.mesh);
        dyingEntities.splice(i, 1);
      }
    }
  }

  return {
    spawnSlashArc,
    spawnSkillWave,
    spawnHitSparks,
    addDyingMesh,
    clear,
    update
  };
}
