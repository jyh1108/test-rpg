import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import * as SkeletonUtils from 'three/addons/utils/SkeletonUtils.js';

const TOGGLE_KEY = 'aincrad_use_glb_v17';

export const GLB_PATHS = {
  kirito: './assets/models/kirito.glb',
  yuuki: './assets/models/yuuki.glb',
  warrior_sword_shield: './assets/models/warrior_sword_shield.glb',
  goblin_dual: './assets/models/goblin_dual.glb',
  pig_base: './assets/models/pig_base.glb',
  forest_pig: './assets/models/forest_pig.glb',
  goblin_assassin: './assets/models/goblin_assassin.glb',
  magma_goblin: './assets/models/magma_goblin.glb',
  goblin_mage: './assets/models/goblin_mage.glb',
  orc_warrior: './assets/models/orc_warrior.glb',
  orc_archer: './assets/models/orc_archer.glb',
  orc_berserker: './assets/models/orc_berserker.glb',
  ghoul: './assets/models/ghoul.glb',
  ashen_troll: './assets/models/ashen_troll.glb',
  tree_golem: './assets/models/tree_golem.glb',
  boss_tree_golem: './assets/models/boss_tree_golem.glb',
  magma_golem: './assets/models/magma_golem.glb',
  bone_golem_boss: './assets/models/bone_golem_boss.glb',
  bog_golem: './assets/models/bog_golem.glb',
  flower_tree_golem_boss: './assets/models/flower_tree_golem_boss.glb',
  sea_occultist: './assets/models/sea_occultist.glb',
  undead_pirate_boss: './assets/models/undead_pirate_boss.glb',
  skeleton_warrior: './assets/models/skeleton_warrior.glb',
  skeleton_king_boss: './assets/models/skeleton_king_boss.glb',
  villager_klein: './assets/models/villager_klein.glb',
  villager_knight: './assets/models/villager_knight.glb',
  villager_rogue: './assets/models/villager_rogue.glb',
  // v21.88: Tiered 3D Weapon & Shield GLBs (one_hand_sword, sword_shield, greatsword, rapier, dagger, dual_blades)
  wep_one_hand_sword_t1: './assets/weapons/one_hand_sword_t1.glb',
  wep_one_hand_sword_t2: './assets/weapons/one_hand_sword_t2.glb',
  wep_one_hand_sword_t3: './assets/weapons/one_hand_sword_t3.glb',
  wep_sword_shield_t2: './assets/weapons/sword_shield_t2.glb',
  wep_shield_t2: './assets/weapons/shield_t2.glb',
  wep_shield_t3: './assets/weapons/shield_t3.glb',
  wep_greatsword_t1: './assets/weapons/greatsword_t1.glb',
  wep_greatsword_t2: './assets/weapons/greatsword_t2.glb',
  wep_greatsword_t3: './assets/weapons/greatsword_t3.glb',
  wep_rapier_t1: './assets/weapons/rapier_t1.glb',
  wep_rapier_t2: './assets/weapons/rapier_t2.glb',
  wep_rapier_t3: './assets/weapons/rapier_t3.glb',
  wep_dagger_t1: './assets/weapons/dagger_t1.glb',
  wep_dagger_t2: './assets/weapons/dagger_t2.glb',
  wep_dagger_t3: './assets/weapons/dagger_t3.glb',
  wep_dual_blades: './assets/weapons/dual_blades.glb'
};

const GLB_FALLBACK_URLS = {
  wep_one_hand_sword_t1: ['./assets/models/weapons/one_hand_sword_t1.glb', './assets/models/one_hand_sword_t1.glb', './assets/weapons/steel_sword.glb'],
  wep_one_hand_sword_t2: ['./assets/models/weapons/one_hand_sword_t2.glb', './assets/models/one_hand_sword_t2.glb', './assets/weapons/sapphire_sword.glb'],
  wep_one_hand_sword_t3: ['./assets/models/weapons/one_hand_sword_t3.glb', './assets/models/one_hand_sword_t3.glb', './assets/weapons/sao_kirito_sword_2.glb'],
  wep_sword_shield_t2: ['./assets/models/weapons/sword_shield_t2.glb', './assets/models/sword_shield_t2.glb', './assets/weapons/stylized_sword_and_shield_lowpoly.glb'],
  wep_shield_t2: ['./assets/models/weapons/shield_t2.glb', './assets/weapons/sword_shield_t2.glb', './assets/weapons/stylized_sword_and_shield_lowpoly.glb'],
  wep_shield_t3: ['./assets/models/weapons/shield_t3.glb', './assets/models/shield_t3.glb', './assets/weapons/방패3.glb'],
  wep_greatsword_t1: ['./assets/models/weapons/greatsword_t1.glb', './assets/models/greatsword_t1.glb', './assets/weapons/대검1.glb'],
  wep_greatsword_t2: ['./assets/models/weapons/greatsword_t2.glb', './assets/models/greatsword_t2.glb', './assets/weapons/대검2.glb'],
  wep_greatsword_t3: ['./assets/models/weapons/greatsword_t3.glb', './assets/models/greatsword_t3.glb', './assets/weapons/대검3.glb'],
  wep_rapier_t1: ['./assets/models/weapons/rapier_t1.glb', './assets/models/rapier_t1.glb', './assets/weapons/레피1.glb'],
  wep_rapier_t2: ['./assets/models/weapons/rapier_t2.glb', './assets/models/rapier_t2.glb', './assets/weapons/레피2.glb'],
  wep_rapier_t3: ['./assets/models/weapons/rapier_t3.glb', './assets/models/rapier_t3.glb', './assets/weapons/레피3.glb'],
  wep_dagger_t1: ['./assets/models/weapons/dagger_t1.glb', './assets/models/dagger_t1.glb', './assets/weapons/단검1.glb'],
  wep_dagger_t2: ['./assets/models/weapons/dagger_t2.glb', './assets/models/dagger_t2.glb', './assets/weapons/단검2.glb'],
  wep_dagger_t3: ['./assets/models/weapons/dagger_t3.glb', './assets/models/dagger_t3.glb', './assets/weapons/단검3.glb'],
  wep_dual_blades: ['./assets/models/weapons/dual_blades.glb', './assets/models/dual_blades.glb', './assets/weapons/이도류-v1.glb']
};

// v21.88: Scalable Weapon-by-Tier GLB Registry (ALL 6 melee weapon types: one_hand_sword, sword_shield, greatsword, rapier, dagger, dual_blades!)
export const WEAPON_GLB_REGISTRY = {
  one_hand_sword: {
    1: 'wep_one_hand_sword_t1',
    2: 'wep_one_hand_sword_t2',
    3: 'wep_one_hand_sword_t3'
  },
  sword_shield: {
    1: 'wep_one_hand_sword_t1',
    2: 'wep_sword_shield_t2',
    3: 'wep_one_hand_sword_t3'
  },
  greatsword: {
    1: 'wep_greatsword_t1',
    2: 'wep_greatsword_t2',
    3: 'wep_greatsword_t3'
  },
  rapier: {
    1: 'wep_rapier_t1',
    2: 'wep_rapier_t2',
    3: 'wep_rapier_t3'
  },
  dagger: {
    1: 'wep_dagger_t1',
    2: 'wep_dagger_t2',
    3: 'wep_dagger_t3'
  },
  dual_blades: {
    1: 'wep_dual_blades_r',
    2: 'wep_dual_blades_r',
    3: 'wep_dual_blades_r'
  }
};

// v21.85: Shield-by-Tier GLB Registry (Tier 1 keeps classic round shield; Tier 2 uses Escudo from sword_shield_t2.glb; Tier 3 uses shield_t3.glb!)
export const SHIELD_GLB_REGISTRY = {
  1: null,
  2: 'wep_shield_t2',
  3: 'wep_shield_t3'
};

// Precomputed grip-aligned transforms into Kirito/Yuuki rMount (+Y blade, +X guard width, +Z thickness) & shieldGrp (+Z front, +X upright)
const WEAPON_GLB_SPECS = {
  wep_one_hand_sword_t1: {
    // Steel Sword (Lv.1~10, Tier 1)
    scale: 3.11111,
    pos: [0.0, 0.46044, 0.0],
    quat: [0.5, -0.5, 0.5, -0.5],
    glowW: 0.16, glowH: 1.24, glowD: 0.085, glowY: 0.70,
    baseEmissiveInt: 0.08
  },
  wep_one_hand_sword_t2: {
    // Sapphire Sword (Lv.11~25, Tier 2)
    scale: 0.03559,
    pos: [0.03132, 1.34517, 0.0],
    quat: [0.798503, 0.601991, 0.0, 0.0],
    glowW: 0.16, glowH: 1.32, glowD: 0.085, glowY: 0.74,
    baseEmissiveInt: 0.16
  },
  wep_one_hand_sword_t3: {
    // SAO Kirito Sword 2 (Lv.26~45, Tier 3) — 100% original black/silver texture color (no purple rarity tint at rest!)
    scale: 1.12201,
    pos: [-0.21747, 0.45275, -0.24126],
    quat: [0.773005, 0.231138, -0.252467, 0.534134],
    glowW: 0.17, glowH: 1.34, glowD: 0.088, glowY: 0.76,
    preserveOriginalColor: true,
    baseEmissiveHex: 0x000000,
    baseEmissiveInt: 0.0,
    maxMetalness: 0.24,
    minRoughness: 0.34,
    maxRoughness: 0.54
  },
  wep_sword_shield_t2: {
    // Stylized Sword And Shield Tier 2 (Lv.11~25) — Espada (Sword mesh #1)
    includeNode: 'Espada',
    includeMeshIndex: 1,
    scale: 0.010801,
    pos: [0.26541, 0.25688, -0.04284],
    quat: [0.123917, -0.235567, -0.199626, 0.943028],
    glowW: 0.18, glowH: 1.24, glowD: 0.09, glowY: 0.72,
    preserveOriginalColor: true,
    baseEmissiveHex: 0x000000,
    baseEmissiveInt: 0.0,
    maxMetalness: 0.24,
    minRoughness: 0.36,
    maxRoughness: 0.58,
    colorBoost: [1.42, 1.42, 1.45]
  },
  wep_shield_t2: {
    // v21.86 Dedicated Tier 2 Shield (assets/weapons/shield_t2.glb, Escudo mesh #0 — bold size & bright wood/steel contrast)
    includeNode: 'Escudo',
    includeMeshIndex: 0,
    scale: 0.0112,
    pos: [-0.1468, 0.4036, -0.088],
    quat: [0.074788, -0.108731, -0.526952, 0.839587],
    preserveOriginalColor: true,
    baseEmissiveHex: 0x000000,
    baseEmissiveInt: 0.0,
    maxMetalness: 0.20,
    minRoughness: 0.36,
    maxRoughness: 0.56,
    colorBoost: [1.55, 1.52, 1.48]
  },
  wep_shield_t3: {
    // Tier 3 Fantasy Kite Shield (Lv.26~45, Shield 3) — Rz(-90°) aligns shield +Y top upright along fist thumb (+Z of hand_l) & +Z face outward!
    scale: 0.86,
    pos: [0.02, 0.0, 0.085],
    quat: [0.0, 0.0, -0.707107, 0.707107],
    preserveOriginalColor: true,
    baseEmissiveHex: 0x000000,
    baseEmissiveInt: 0.0,
    maxMetalness: 0.20,
    minRoughness: 0.38,
    maxRoughness: 0.56,
    colorBoost: [1.55, 1.62, 1.75]
  },
  wep_greatsword_t1: {
    // Greatsword Tier 1 (Lv.1~10)
    scale: 0.044155,
    pos: [0.0, 0.63715, 0.04018],
    quat: [0.5, -0.5, 0.5, -0.5],
    glowW: 0.28, glowH: 1.82, glowD: 0.10, glowY: 1.08,
    preserveOriginalColor: true,
    baseEmissiveHex: 0x000000,
    baseEmissiveInt: 0.0,
    maxMetalness: 0.28,
    minRoughness: 0.32,
    maxRoughness: 0.54,
    colorBoost: [1.22, 1.22, 1.24]
  },
  wep_greatsword_t2: {
    // Kirito Black Greatsword Tier 2 (Lv.11~25)
    scale: 0.148769,
    pos: [0.0, 0.86286, 0.0],
    quat: [0.5, -0.5, 0.5, 0.5],
    glowW: 0.36, glowH: 1.86, glowD: 0.11, glowY: 1.08,
    preserveOriginalColor: true,
    baseEmissiveHex: 0x000000,
    baseEmissiveInt: 0.0,
    maxMetalness: 0.26,
    minRoughness: 0.34,
    maxRoughness: 0.54,
    colorBoost: [1.35, 1.35, 1.45]
  },
  wep_greatsword_t3: {
    // v21.86 Favonius Greatsword Tier 3 (Lv.26~45) — Radiant Legendary Edition (glowing crystal, holy cyan-gold aura, animated runes & starflare!)
    scale: 15.05,
    pos: [0.0, 0.9557, 0.0],
    quat: [0.0, 0.0, -0.853245, 0.521511],
    glowW: 0.46, glowH: 2.08, glowD: 0.14, glowY: 1.20,
    preserveOriginalColor: true,
    preserveEmissiveAndGlass: true,
    radiantT3Greatsword: true,
    baseEmissiveHex: 0x38bdf8,
    baseEmissiveInt: 0.24,
    maxMetalness: 0.22,
    minRoughness: 0.22,
    maxRoughness: 0.42,
    colorBoost: [1.62, 1.64, 1.72]
  },
  wep_rapier_t1: {
    // Miraz Sword — Rapier Tier 1 (Lv.1~10)
    scale: 1.019881,
    pos: [-0.00029, 0.46437, 0.0],
    quat: [0.0, 0.0, 0.562538, 0.826772],
    glowW: 0.11, glowH: 1.38, glowD: 0.072, glowY: 0.78,
    preserveOriginalColor: true,
    baseEmissiveHex: 0x000000,
    baseEmissiveInt: 0.0,
    maxMetalness: 0.26,
    minRoughness: 0.32,
    maxRoughness: 0.54,
    colorBoost: [1.28, 1.28, 1.28]
  },
  wep_rapier_t2: {
    // SAO Lambent Light Rapier — Rapier Tier 2 (Lv.11~25)
    scale: 0.533568,
    pos: [0.04181, 0.48086, 0.1374],
    quat: [0.071844, -0.033143, -0.83434, 0.545543],
    glowW: 0.12, glowH: 1.42, glowD: 0.075, glowY: 0.82,
    preserveOriginalColor: true,
    baseEmissiveHex: 0x000000,
    baseEmissiveInt: 0.0,
    maxMetalness: 0.28,
    minRoughness: 0.28,
    maxRoughness: 0.50,
    colorBoost: [1.24, 1.28, 1.32]
  },
  wep_rapier_t3: {
    // Rose Rapier — Rapier Tier 3 (Lv.26~45)
    scale: 0.016376,
    pos: [0.00025, -0.28658, 0.0],
    quat: [0.0, 0.707107, 0.0, 0.707107],
    glowW: 0.13, glowH: 1.44, glowD: 0.08, glowY: 0.84,
    preserveOriginalColor: true,
    baseEmissiveHex: 0x000000,
    baseEmissiveInt: 0.0,
    maxMetalness: 0.26,
    minRoughness: 0.28,
    maxRoughness: 0.48,
    colorBoost: [1.34, 1.32, 1.32]
  },
  wep_dagger_t1: {
    // Dagger - 01 — Dagger Tier 1 (Lv.1~10)
    scale: 1.52739,
    pos: [-0.14321, -0.39839, 0.0762],
    quat: [0.6371, 0.717164, -0.179815, -0.217822],
    glowW: 0.12, glowH: 0.76, glowD: 0.068, glowY: 0.44,
    preserveOriginalColor: true,
    baseEmissiveHex: 0x000000,
    baseEmissiveInt: 0.0,
    maxMetalness: 0.28,
    minRoughness: 0.30,
    maxRoughness: 0.54,
    colorBoost: [1.28, 1.28, 1.28]
  },
  wep_dagger_t2: {
    // Stylized Assassin Dagger — Dagger Tier 2 (Lv.11~25, KHR_materials_unlit safe)
    scale: 0.011125,
    pos: [-0.15888, 0.06349, -0.00022],
    quat: [0.291532, 0.956561, 0.000256, 0.000686],
    glowW: 0.14, glowH: 0.80, glowD: 0.075, glowY: 0.46,
    preserveOriginalColor: true,
    baseEmissiveHex: 0x000000,
    baseEmissiveInt: 0.0,
    maxMetalness: 0.24,
    minRoughness: 0.34,
    maxRoughness: 0.56,
    colorBoost: [1.18, 1.18, 1.18]
  },
  wep_dagger_t3: {
    // Chinese Style Jade/Bronze Dagger — Dagger Tier 3 (Lv.26~45)
    scale: 0.424186,
    pos: [0.00649, 0.74214, 0.0],
    quat: [0.707107, 0.0, 0.707107, 0.0],
    glowW: 0.14, glowH: 0.78, glowD: 0.078, glowY: 0.44,
    preserveOriginalColor: true,
    baseEmissiveHex: 0x000000,
    baseEmissiveInt: 0.0,
    maxMetalness: 0.26,
    minRoughness: 0.30,
    maxRoughness: 0.52,
    colorBoost: [1.32, 1.32, 1.30]
  },
  wep_dual_blades_r: {
    // v21.88 SAO Elucidator (Right Hand — Unified Tier 1~3, split node #0 of assets/weapons/dual_blades.glb)
    sourceKey: 'wep_dual_blades',
    includeNode: 'Elucidator',
    includeMeshIndex: 0,
    scale: 1.0,
    pos: [0.0, 0.0, 0.0],
    quat: [0.0, 0.0, 0.0, 1.0],
    glowW: 0.16, glowH: 1.30, glowD: 0.082, glowY: 0.70,
    preserveOriginalColor: true,
    baseEmissiveHex: 0x000000,
    baseEmissiveInt: 0.0,
    maxMetalness: 0.26,
    minRoughness: 0.32,
    maxRoughness: 0.52,
    colorBoost: [1.35, 1.35, 1.40]
  },
  wep_dual_blades_l: {
    // v21.88 SAO Dark Repulser (Left Hand — Unified Tier 1~3, split node #1 of assets/weapons/dual_blades.glb)
    sourceKey: 'wep_dual_blades',
    includeNode: 'DarkRepulser',
    includeMeshIndex: 1,
    scale: 1.0,
    pos: [0.0, 0.0, 0.0],
    quat: [0.0, 0.0, 0.0, 1.0],
    glowW: 0.16, glowH: 1.32, glowD: 0.082, glowY: 0.72,
    preserveOriginalColor: true,
    baseEmissiveHex: 0x000000,
    baseEmissiveInt: 0.0,
    maxMetalness: 0.24,
    minRoughness: 0.28,
    maxRoughness: 0.48,
    colorBoost: [1.26, 1.30, 1.30]
  }
};

function resolveGlbCacheKey(key) {
  return WEAPON_GLB_SPECS[key]?.sourceKey || key;
}

export function getWeaponGlbKey(weaponTypeId, weaponTier = 1) {
  const t = Math.max(1, Math.min(3, Math.round(Number(weaponTier) || 1)));
  return WEAPON_GLB_REGISTRY[weaponTypeId]?.[t] || null;
}

export function getShieldGlbKey(weaponTier = 1) {
  const t = Math.max(1, Math.min(3, Math.round(Number(weaponTier) || 1)));
  return SHIELD_GLB_REGISTRY[t] || null;
}

export function getPriorityWeaponGlbKeys() {
  const out = [];
  const pushKey = (k) => {
    const resolved = resolveGlbCacheKey(k);
    if (resolved && GLB_PATHS[resolved] && !out.includes(resolved)) out.push(resolved);
  };
  Object.values(WEAPON_GLB_REGISTRY).forEach((tiers) => {
    Object.values(tiers || {}).forEach(pushKey);
  });
  Object.values(SHIELD_GLB_REGISTRY).forEach(pushKey);
  return out;
}

function buildGlbWeaponInstance(glbKey, glowColor = 0x38bdf8) {
  const spec = WEAPON_GLB_SPECS[glbKey];
  if (!spec) return null;
  const asset = cache[resolveGlbCacheKey(glbKey)];
  if (!asset) return null;
  const cloned = asset.scene.clone(true);
  const mats = [];
  const matMap = new Map();

  const matchesNodeFilter = (obj, token) => {
    if (!token) return true;
    const low = token.toLowerCase();
    let cur = obj;
    while (cur) {
      if (cur.name && cur.name.toLowerCase().includes(low)) return true;
      cur = cur.parent;
    }
    return false;
  };

  let meshOrder = 0;
  let visibleMeshCount = 0;
  const allMeshes = [];

  cloned.traverse((obj) => {
    if (!obj.isMesh) return;
    const curMeshIdx = meshOrder++;
    allMeshes.push(obj);
    if (spec.includeNode) {
      const hitByName = matchesNodeFilter(obj, spec.includeNode);
      const hitByIdx = typeof spec.includeMeshIndex === 'number' && curMeshIdx === spec.includeMeshIndex;
      if (!hitByName && !hitByIdx) {
        obj.visible = false;
        return;
      }
    }
    obj.visible = true;
    visibleMeshCount++;
    obj.castShadow = realShadowsEnabled;
    obj.receiveShadow = false;
    obj.frustumCulled = false;
    const orig = obj.material;
    if (orig && !Array.isArray(orig)) {
      let m = matMap.get(orig);
      if (!m) {
        m = orig.clone();
        const isGlassOrCore = Boolean(
          spec.preserveEmissiveAndGlass && (
            m.transparent ||
            (typeof m.transmission === 'number' && m.transmission > 0.05) ||
            (m.emissive && (m.emissive.r + m.emissive.g + m.emissive.b) > 0.1)
          )
        );
        if (isGlassOrCore) {
          // Make Tier 3 Greatsword crystal & inner core blaze brightly even without an environment cubemap
          if (spec.radiantT3Greatsword) {
            if (typeof m.transmission === 'number') m.transmission = 0;
            if (m.transparent) {
              m.color?.setHex(0x7dd3fc);
              m.emissive?.setHex(0x38bdf8);
              m.emissiveIntensity = 1.95;
              m.opacity = 0.90;
              m.roughness = 0.06;
              m.metalness = 0.08;
            } else {
              m.color?.setHex(0xf0f9ff);
              m.emissive?.setHex(0x7dd3fc);
              m.emissiveIntensity = 2.85;
            }
          }
        } else {
          // Tune PBR for Hemisphere+Directional scene lighting so metallic weapons/shields stay bright & crisp!
          const maxMet = spec.maxMetalness ?? 0.32;
          const minRgh = spec.minRoughness ?? 0.26;
          const maxRgh = spec.maxRoughness ?? 0.62;
          if (typeof m.metalness === 'number') m.metalness = Math.min(maxMet, m.metalness);
          else m.metalness = Math.min(maxMet, 0.28);
          if (typeof m.roughness === 'number') m.roughness = Math.max(minRgh, Math.min(maxRgh, m.roughness));
          else m.roughness = 0.42;
          if (Array.isArray(spec.colorBoost) && m.color) {
            m.color.setRGB(
              (m.color.r ?? 1) * spec.colorBoost[0],
              (m.color.g ?? 1) * spec.colorBoost[1],
              (m.color.b ?? 1) * spec.colorBoost[2]
            );
          }
          // Clear black placeholder emissive maps (e.g. kirito_sw_2_txtr_emissive) so SAO skill glow illuminates cleanly!
          if (m.emissiveMap) m.emissiveMap = null;
          if (m.emissive) {
            const restHex = spec.preserveOriginalColor
              ? (spec.baseEmissiveHex ?? 0x000000)
              : (glowColor || 0x38bdf8);
            m.emissive.setHex(restHex);
            m.emissiveIntensity = spec.preserveOriginalColor ? (spec.baseEmissiveInt ?? 0.0) : (spec.baseEmissiveInt ?? 0.12);
          }
          mats.push(m);
        }
        m.side = THREE.DoubleSide;
        m.needsUpdate = true;
        matMap.set(orig, m);
      }
      obj.material = m;
    }
  });

  // Safety fallback: if a standalone single-mesh GLB didn't match filter name, never leave weapon/shield invisible!
  if (visibleMeshCount === 0 && allMeshes.length > 0) {
    allMeshes[0].visible = true;
  }

  const holder = new THREE.Group();
  holder.name = '__glbWeaponHolder_' + glbKey;
  cloned.position.set(spec.pos[0], spec.pos[1], spec.pos[2]);
  cloned.quaternion.set(spec.quat[0], spec.quat[1], spec.quat[2], spec.quat[3]);
  cloned.scale.setScalar(spec.scale);
  holder.add(cloned);

  // v21.86 Tier 3 Greatsword Legendary Holy/Ice-Blue Radiant Aura & Animated Runes
  if (spec.radiantT3Greatsword) {
    const fxGrp = new THREE.Group();
    fxGrp.name = '__gsT3RadiantFx';

    const edgeCyanMat = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.26,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide
    });
    const edgeCoreMat = new THREE.MeshBasicMaterial({
      color: 0xe0f2fe,
      transparent: true,
      opacity: 0.36,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide
    });
    const goldRuneMat = new THREE.MeshBasicMaterial({
      color: 0xfde047,
      transparent: true,
      opacity: 0.68,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide
    });
    const goldSoftMat = new THREE.MeshBasicMaterial({
      color: 0xfbbf24,
      transparent: true,
      opacity: 0.34,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide
    });

    // v21.87: Removed boxy outer blue blade blur (outerEdge/innerEdge/tipPrism) — keeps the crisp glowing blue sword blade + jewel runes & sparkles!
    // 1) Crossguard Celestial Rune Rings (dual counter-rotating halos around the central jewel)
    const guardRing = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.017, 8, 28), goldRuneMat);
    guardRing.position.set(0, 0.27, 0);
    const guardHalo = new THREE.Mesh(new THREE.TorusGeometry(0.33, 0.013, 8, 32), edgeCyanMat);
    guardHalo.position.set(0, 0.27, 0);
    const guardTicks = new THREE.Group();
    guardTicks.position.set(0, 0.27, 0);
    const tickGeo = new THREE.OctahedronGeometry(0.032, 0);
    for (let ti = 0; ti < 4; ti++) {
      const a = (ti * Math.PI) / 2;
      const tk = new THREE.Mesh(tickGeo, goldRuneMat);
      tk.position.set(Math.cos(a) * 0.285, Math.sin(a) * 0.285, 0);
      tk.scale.set(0.8, 1.4, 0.8);
      guardTicks.add(tk);
    }

    // 3) Crossguard 4-Point Holy Starflare (front & back jewel glare)
    const starGrp = new THREE.Group();
    starGrp.position.set(0, 0.27, 0);
    const flareH = new THREE.Mesh(new THREE.OctahedronGeometry(0.058, 0), edgeCoreMat);
    flareH.scale.set(5.4, 0.42, 0.42);
    const flareV = new THREE.Mesh(new THREE.OctahedronGeometry(0.058, 0), edgeCoreMat);
    flareV.scale.set(0.42, 5.4, 0.42);
    const flareD1 = new THREE.Mesh(new THREE.OctahedronGeometry(0.045, 0), goldSoftMat);
    flareD1.scale.set(3.4, 0.36, 0.36);
    flareD1.rotation.z = Math.PI / 4;
    const flareD2 = new THREE.Mesh(new THREE.OctahedronGeometry(0.045, 0), goldSoftMat);
    flareD2.scale.set(3.4, 0.36, 0.36);
    flareD2.rotation.z = -Math.PI / 4;
    starGrp.add(flareH, flareV, flareD1, flareD2);

    // 4) Pommel Wing Crystal Glow + Floating Blade Light Motes (6 shimmering diamonds along edge)
    const pommelOrb = new THREE.Mesh(new THREE.OctahedronGeometry(0.078, 0), edgeCoreMat);
    pommelOrb.position.set(0, -0.26, 0);
    const sparkGeo = new THREE.OctahedronGeometry(0.044, 0);
    const sparks = [];
    [
      [-0.22, 0.56,  0.04, 0.0],
      [ 0.22, 0.82, -0.04, 1.1],
      [-0.20, 1.14,  0.04, 2.2],
      [ 0.20, 1.46, -0.04, 3.3],
      [-0.14, 1.78,  0.03, 4.4],
      [ 0.00, 2.16,  0.00, 5.2]
    ].forEach(([sx, sy, sz, phase], idx) => {
      const sp = new THREE.Mesh(sparkGeo, idx % 2 === 1 ? goldRuneMat : edgeCoreMat);
      sp.position.set(sx, sy, sz);
      sp.scale.set(0.72, 1.55, 0.72);
      sp.userData._baseY = sy;
      sp.userData._phase = phase;
      sparks.push(sp);
      fxGrp.add(sp);
    });

    fxGrp.add(guardRing, guardHalo, guardTicks, starGrp, pommelOrb);
    fxGrp.userData._radiantParts = {
      guardRing, guardHalo, guardTicks, starGrp, pommelOrb, sparks,
      edgeCyanMat, edgeCoreMat, goldRuneMat
    };
    holder.add(fxGrp);
  }

  return { holder, mats, spec };
}

const loader = new GLTFLoader();
const cache = {}; // key -> { scene, animations }
let preloadPromise = null;
let realShadowsEnabled = false;
let sharedBlobShadowTex = null;
let sharedBlobGeo = null;
let sharedBlobMat = null;

export function setGlbShadowMode(useRealShadows) {
  realShadowsEnabled = Boolean(useRealShadows);
}

function getBlobShadowTexture() {
  if (sharedBlobShadowTex) return sharedBlobShadowTex;
  const c = document.createElement('canvas');
  c.width = 64;
  c.height = 64;
  const g = c.getContext('2d');
  const grad = g.createRadialGradient(32, 32, 4, 32, 32, 30);
  grad.addColorStop(0, 'rgba(2, 6, 23, 0.56)');
  grad.addColorStop(0.55, 'rgba(2, 6, 23, 0.28)');
  grad.addColorStop(1, 'rgba(2, 6, 23, 0)');
  g.fillStyle = grad;
  g.fillRect(0, 0, 64, 64);
  sharedBlobShadowTex = new THREE.CanvasTexture(c);
  return sharedBlobShadowTex;
}

function getSharedBlobGeo() {
  if (!sharedBlobGeo) sharedBlobGeo = new THREE.PlaneGeometry(2, 2);
  return sharedBlobGeo;
}

function getSharedBlobMat() {
  if (!sharedBlobMat) {
    sharedBlobMat = new THREE.MeshBasicMaterial({
      map: getBlobShadowTexture(),
      transparent: true,
      depthWrite: false
    });
  }
  return sharedBlobMat;
}

export function isGlbEnabled() {
  return true;
}

export function setGlbEnabled(_flag) {
  try {
    localStorage.setItem(TOGGLE_KEY, '1');
  } catch {}
}

export function isGlbReady(key) {
  const resolved = resolveGlbCacheKey(key);
  return isGlbEnabled() && Boolean(cache[resolved]);
}


// === v21.9.1: SAO FRENZY BOAR RECOLOR (DARK CHARCOAL-BLACK COAT + CRIMSON EYES + CURVED IVORY TUSKS) ===
function recolorPigToBlackBoar(root) {
  if (!root || root.userData?._recoloredBlackBoar) return;
  root.traverse((obj) => {
    if (!obj.isMesh || !obj.geometry?.attributes?.color) return;
    const colAttr = obj.geometry.attributes.color;
    const arr = colAttr.array;
    const stride = colAttr.itemSize || 3;
    for (let i = 0; i < arr.length; i += stride) {
      const r = arr[i];
      const g = arr[i + 1];
      let nr, ng, nb;
      if (r > 0.80) {
        // Main body coat -> SAO Frenzy Boar dark charcoal blue-black (#353949)
        nr = 0.036; ng = 0.041; nb = 0.068;
      } else if (r > 0.70) {
        // Snout disc -> deeper charcoal slate (#2b2e3d)
        nr = 0.023; ng = 0.026; nb = 0.042;
      } else if (r > 0.25) {
        // Inner ear -> dark slate-black
        nr = 0.019; ng = 0.021; nb = 0.034;
      } else if (r > 0.15) {
        // Fur patches/shading -> deep obsidian black for crisp 3D depth
        nr = 0.014; ng = 0.016; nb = 0.026;
      } else if (r > 0.10) {
        // Nostrils -> pitch black
        nr = 0.005; ng = 0.005; nb = 0.008;
      } else if (r > 0.05) {
        // Hooves -> dark obsidian
        nr = 0.009; ng = 0.010; nb = 0.015;
      } else if (g < 0.025) {
        // Original eye vertices -> fierce crimson red
        nr = 0.96; ng = 0.06; nb = 0.10;
      } else {
        nr = 0.024; ng = 0.027; nb = 0.044;
      }
      arr[i] = nr;
      arr[i + 1] = ng;
      arr[i + 2] = nb;
    }
    colAttr.needsUpdate = true;
  });
  if (root.userData) root.userData._recoloredBlackBoar = true;
}

function buildCurvedTuskMesh(side, tuskMat, scaleMult = 1.0) {
  // Multi-segment tapered upward-curving ivory boar tusk
  const grp = new THREE.Group();
  const segs = [
    { r0: 0.027, r1: 0.022, len: 0.065, pos: [0, 0, 0], rot: [0.35, 0, -side * 0.65] },
    { r0: 0.022, r1: 0.015, len: 0.068, pos: [side * 0.038, 0.042, 0.022], rot: [0.18, 0, -side * 0.28] },
    { r0: 0.015, r1: 0.003, len: 0.065, pos: [side * 0.050, 0.100, 0.034], rot: [-0.08, 0, side * 0.16] }
  ];
  segs.forEach((s) => {
    const geo = new THREE.CylinderGeometry(s.r1 * scaleMult, s.r0 * scaleMult, s.len * scaleMult, 7);
    const mesh = new THREE.Mesh(geo, tuskMat);
    mesh.position.set(s.pos[0] * scaleMult, s.pos[1] * scaleMult, s.pos[2] * scaleMult);
    mesh.rotation.set(s.rot[0], s.rot[1], s.rot[2]);
    grp.add(mesh);
  });
  return grp;
}

function attachFrenzyBoarDetails(bones, isMidBoss = false) {
  const headBone = bones.Head;
  if (!headBone) return;

  const eyeOuterMat = new THREE.MeshBasicMaterial({ color: isMidBoss ? 0xff1e38 : 0xff2b45 });
  const eyeCoreMat = new THREE.MeshBasicMaterial({ color: 0xffa8b8 });
  const tuskMat = new THREE.MeshStandardMaterial({
    color: 0xebe1c8,
    roughness: 0.45,
    metalness: 0.05
  });

  const eyeScale = isMidBoss ? 1.15 : 1.0;
  const tuskScale = isMidBoss ? 1.22 : 1.05;

  [-1, 1].forEach((side) => {
    // 1) Fierce glowing crimson slanted eyes right over the boar's eye sockets
    const eyeGrp = new THREE.Group();
    eyeGrp.name = '__boarEye';
    eyeGrp.position.set(side * 0.188, -0.042, 0.062);
    eyeGrp.rotation.set(0.12, side * 0.36, -side * 0.28);

    const eyeOuter = new THREE.Mesh(new THREE.SphereGeometry(0.033 * eyeScale, 10, 8), eyeOuterMat);
    eyeOuter.scale.set(0.55, 0.78, 1.32);
    const eyeCore = new THREE.Mesh(new THREE.SphereGeometry(0.018 * eyeScale, 8, 6), eyeCoreMat);
    eyeCore.scale.set(0.65, 0.72, 1.15);
    eyeCore.position.set(side * 0.008, 0, 0.006);
    eyeGrp.add(eyeOuter, eyeCore);
    headBone.add(eyeGrp);

    // 2) Curved cream-ivory tusks emerging from lower sides of the snout
    const tusk = buildCurvedTuskMesh(side, tuskMat, tuskScale);
    tusk.name = '__boarTusk';
    tusk.position.set(side * 0.098, -0.228, 0.145);
    headBone.add(tusk);
  });
}

const inFlightLoads = new Map();
const loadListeners = [];

function loadSingleGlb(key, url) {
  if (cache[key]) return Promise.resolve(true);
  if (!url) return Promise.resolve(false);
  if (inFlightLoads.has(key)) return inFlightLoads.get(key);

  const candidates = [url, ...(GLB_FALLBACK_URLS[key] || [])].filter((u, idx, arr) => Boolean(u) && arr.indexOf(u) === idx);
  const p = new Promise((resolve) => {
    const tryIdx = (idx) => {
      const curUrl = candidates[idx];
      loader.load(
        curUrl,
        (gltf) => {
          if (key === 'pig_base') recolorPigToBlackBoar(gltf.scene);
          cache[key] = {
            scene: gltf.scene,
            animations: gltf.animations || []
          };
          inFlightLoads.delete(key);
          loadListeners.forEach((fn) => { try { fn(key); } catch {} });
          resolve(true);
        },
        undefined,
        (err) => {
          if (idx + 1 < candidates.length) {
            tryIdx(idx + 1);
            return;
          }
          console.warn(`[GLB] Failed to load ${key} (${curUrl}):`, err);
          inFlightLoads.delete(key);
          resolve(false);
        }
      );
    };
    tryIdx(0);
  });
  inFlightLoads.set(key, p);
  return p;
}

export function getGlbLoadStats() {
  const keys = Object.keys(GLB_PATHS);
  const loaded = keys.filter((k) => Boolean(cache[k])).length;
  return { loaded, total: keys.length };
}

export function ensureGlbKeysLoaded(keys = [], { onProgress = null, timeoutMs = 8500 } = {}) {
  const validKeys = Array.from(new Set((Array.isArray(keys) ? keys : []).filter((k) => Boolean(GLB_PATHS[k]))));
  if (validKeys.length === 0) {
    if (onProgress) try { onProgress(1, 1); } catch {}
    return Promise.resolve(true);
  }
  let done = 0;
  const total = validKeys.length;
  const notify = () => {
    if (onProgress) try { onProgress(done, total); } catch {}
  };
  const tasks = validKeys.map((k) => {
    if (cache[k]) {
      done++;
      notify();
      return Promise.resolve(true);
    }
    return loadSingleGlb(k, GLB_PATHS[k]).then((ok) => {
      done++;
      notify();
      return ok;
    });
  });

  const allP = Promise.all(tasks).then((res) => res.some(Boolean));
  if (!timeoutMs || timeoutMs <= 0) return allP;
  return Promise.race([
    allP,
    new Promise((resolve) => setTimeout(() => resolve(false), timeoutMs))
  ]);
}

export function preloadGlbAssets({ onLoaded, onProgress } = {}) {
  if (onLoaded) loadListeners.push(onLoaded);
  if (!preloadPromise) {
    const heroKeys = ['kirito', 'yuuki', 'warrior_sword_shield', ...getPriorityWeaponGlbKeys()].filter((k) => Boolean(GLB_PATHS[k]));
    const bgKeys = Object.keys(GLB_PATHS).filter((k) => !heroKeys.includes(k));

    preloadPromise = (async () => {
      // Phase 1: Priority Hero GLBs first so character select & player mesh appear immediately without bandwidth contention
      await ensureGlbKeysLoaded(heroKeys, { onProgress, timeoutMs: 0 });
      // Phase 2: Load remaining villagers, dungeon mobs & bosses in gentle batches of 3 in background
      const batchSize = 3;
      for (let i = 0; i < bgKeys.length; i += batchSize) {
        const batch = bgKeys.slice(i, i + batchSize);
        await Promise.all(batch.map((k) => loadSingleGlb(k, GLB_PATHS[k])));
      }
      return Object.keys(cache).length > 0;
    })();
  } else if (onLoaded) {
    // Notify immediately for already-cached keys
    Object.keys(cache).forEach((k) => { try { onLoaded(k); } catch {} });
  }
  return preloadPromise;
}

// === KIRITO HAND-ATTACHED 3D WEAPONS (Aligned to Kirito's hand_r / hand_l +Z forward fist axis) ===
function attachKiritoWeapons(bones, weaponTypeId, glowColor = 0x38bdf8, weaponTier = 1) {
  const rightHand = bones.hand_r;
  const leftHand = bones.hand_l;
  if (!rightHand) return;

  const bladeMat = new THREE.MeshStandardMaterial({
    color: 0xe2e8f0,
    emissive: glowColor,
    emissiveIntensity: 0.28,
    metalness: 0.72,
    roughness: 0.24
  });
  const darkBladeMat = new THREE.MeshStandardMaterial({
    color: 0x1e293b,
    emissive: glowColor,
    emissiveIntensity: 0.35,
    metalness: 0.82,
    roughness: 0.22
  });
  const cyanBladeMat = new THREE.MeshStandardMaterial({
    color: 0x67e8f9,
    emissive: 0x06b6d4,
    emissiveIntensity: 0.45,
    metalness: 0.52,
    roughness: 0.22
  });
  const handleMat = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.55, roughness: 0.4 });
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xfbbf24, metalness: 0.7, roughness: 0.3 });

  // v21.7: Slightly slimmer, well-proportioned 3D weapon scale across all 8 weapon types
  const WEAPON_3D_SCALE = 0.78;
  const makeHandMount = () => {
    const mount = new THREE.Group();
    mount.name = '__kiritoWeaponMount';
    // Palm grip center; rotate X +90° so +Y blade geometry extends straight forward along +Z out of fist!
    mount.position.set(0, 0.085, 0.025);
    mount.rotation.set(Math.PI / 2, 0, 0);
    mount.scale.setScalar(WEAPON_3D_SCALE);
    return mount;
  };

  const rMount = makeHandMount();

  // Helper: attach an additive SAO luminous glow sheath onto any blade/head/orb/shield!
  const attachBoxGlow = (parent, w, h, d, posY, targetMat, baseInt = 0.28) => {
    const auraMat = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide
    });
    const coreMat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    const auraMesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), auraMat);
    auraMesh.position.y = posY;
    auraMesh.visible = false;
    const coreMesh = new THREE.Mesh(new THREE.BoxGeometry(w * 0.62, h * 0.94, d * 0.6), coreMat);
    coreMesh.position.y = posY;
    coreMesh.visible = false;
    parent.add(auraMesh, coreMesh);
    return {
      targetMat,
      baseEmissive: new THREE.Color(glowColor),
      baseEmissiveInt: baseInt,
      auraMesh,
      auraMat,
      coreMesh,
      coreMat,
      scaleAmp: [0.55, 0.16, 0.55]
    };
  };

  if (weaponTypeId === 'sword_shield' || weaponTypeId === 'one_hand_sword') {
    const isOneHand = weaponTypeId === 'one_hand_sword';
    const glbWepKey = getWeaponGlbKey(weaponTypeId, weaponTier);
    const glbInst = glbWepKey ? buildGlbWeaponInstance(glbWepKey, glowColor) : null;
    if (glbInst) {
      rMount.add(glbInst.holder);
      const sp = glbInst.spec;
      const gRef = attachBoxGlow(
        rMount,
        sp.glowW, sp.glowH, sp.glowD, sp.glowY,
        glbInst.mats[0] || null,
        sp.preserveOriginalColor ? (sp.baseEmissiveInt ?? 0.0) : (sp.baseEmissiveInt ?? 0.12)
      );
      if (sp.preserveOriginalColor) {
        gRef.baseEmissive = new THREE.Color(sp.baseEmissiveHex ?? 0x000000);
      }
      gRef.targetMats = glbInst.mats;
      rMount.userData._rightGlow = gRef;
    } else {
      const resolvedWepKey = glbWepKey ? resolveGlbCacheKey(glbWepKey) : null;
      if (resolvedWepKey && GLB_PATHS[resolvedWepKey]) {
        // Trigger async load so onLoaded refreshes hero mesh with the real 3D GLB sword immediately!
        loadSingleGlb(resolvedWepKey, GLB_PATHS[resolvedWepKey]);
      }
      const grip = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.024, 0.24, 6), handleMat);
      const pommel = new THREE.Mesh(new THREE.SphereGeometry(0.036, 8, 8), goldMat);
      pommel.position.y = -0.13;
      const guard = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.04, 0.06), isOneHand ? handleMat : goldMat);
      guard.position.y = 0.12;
      const blade = new THREE.Mesh(new THREE.BoxGeometry(0.085, 1.05, 0.026), isOneHand ? darkBladeMat : bladeMat);
      blade.position.y = 0.66;
      const tip = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.16, 4), isOneHand ? darkBladeMat : bladeMat);
      tip.rotation.y = Math.PI / 4;
      tip.position.y = 1.26;
      rMount.add(grip, pommel, guard, blade, tip);
      rMount.userData._rightGlow = attachBoxGlow(rMount, 0.16, 1.32, 0.085, 0.76, isOneHand ? darkBladeMat : bladeMat, isOneHand ? 0.35 : 0.28);
    }
    rightHand.add(rMount);

    if (weaponTypeId === 'sword_shield' && leftHand) {
      const shieldGrp = new THREE.Group();
      shieldGrp.name = '__kiritoShieldMount';
      shieldGrp.position.set(-0.065, 0.06, 0.02);
      shieldGrp.rotation.set(0, -Math.PI / 2, 0);
      shieldGrp.scale.setScalar(0.80);

      // v21.26 Dedicated Left-Hand Shield Energy Aura (lights up on Shield Bash / Guardian Sanctuary / Aegis Counter!)
      const shAuraMat = new THREE.MeshBasicMaterial({
        color: 0x38bdf8,
        transparent: true,
        opacity: 0,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        side: THREE.DoubleSide
      });
      const shCoreMat = new THREE.MeshBasicMaterial({
        color: 0xffffff,
        transparent: true,
        opacity: 0,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        side: THREE.DoubleSide
      });

      const shGlbKey = getShieldGlbKey(weaponTier);
      const shGlbInst = shGlbKey ? buildGlbWeaponInstance(shGlbKey, glowColor) : null;
      if (shGlbInst) {
        const shAuraMesh = new THREE.Mesh(new THREE.CircleGeometry(0.46, 24), shAuraMat);
        shAuraMesh.position.z = 0.18;
        shAuraMesh.visible = false;
        const shCoreMesh = new THREE.Mesh(new THREE.TorusGeometry(0.39, 0.055, 8, 26), shCoreMat);
        shCoreMesh.position.z = 0.175;
        shCoreMesh.visible = false;
        shieldGrp.add(shGlbInst.holder, shAuraMesh, shCoreMesh);
        shieldGrp.userData._leftGlow = {
          targetMat: shGlbInst.mats[0] || null,
          targetMats: shGlbInst.mats,
          baseEmissive: new THREE.Color(0x000000),
          baseEmissiveInt: 0,
          auraMesh: shAuraMesh,
          auraMat: shAuraMat,
          coreMesh: shCoreMesh,
          coreMat: shCoreMat,
          scaleAmp: [0.42, 0.42, 0.1]
        };
      } else {
        const resolvedShKey = shGlbKey ? resolveGlbCacheKey(shGlbKey) : null;
        if (resolvedShKey && GLB_PATHS[resolvedShKey]) {
          loadSingleGlb(resolvedShKey, GLB_PATHS[resolvedShKey]);
        }
        const shieldDiscMat = new THREE.MeshStandardMaterial({
          color: 0x1e3a5f,
          emissive: 0x000000,
          emissiveIntensity: 0,
          metalness: 0.55,
          roughness: 0.35
        });
        const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.045, 16), shieldDiscMat);
        disc.rotation.x = Math.PI / 2;
        const rim = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.032, 8, 24), goldMat);
        const bossMat = new THREE.MeshBasicMaterial({ color: glowColor });
        const boss = new THREE.Mesh(new THREE.SphereGeometry(0.085, 10, 8), bossMat);
        boss.position.z = 0.02;

        const shAuraMesh = new THREE.Mesh(new THREE.CircleGeometry(0.46, 24), shAuraMat);
        shAuraMesh.position.z = 0.055;
        shAuraMesh.visible = false;
        const shCoreMesh = new THREE.Mesh(new THREE.TorusGeometry(0.39, 0.055, 8, 26), shCoreMat);
        shCoreMesh.position.z = 0.05;
        shCoreMesh.visible = false;

        shieldGrp.add(disc, rim, boss, shAuraMesh, shCoreMesh);
        shieldGrp.userData._leftGlow = {
          targetMat: shieldDiscMat,
          bossMat,
          baseEmissive: new THREE.Color(0x000000),
          baseEmissiveInt: 0,
          auraMesh: shAuraMesh,
          auraMat: shAuraMat,
          coreMesh: shCoreMesh,
          coreMat: shCoreMat,
          scaleAmp: [0.42, 0.42, 0.1]
        };
      }
      leftHand.add(shieldGrp);
    }
  } else if (weaponTypeId === 'rapier') {
    const glbWepKey = getWeaponGlbKey('rapier', weaponTier);
    const glbInst = glbWepKey ? buildGlbWeaponInstance(glbWepKey, glowColor) : null;
    if (glbInst) {
      rMount.add(glbInst.holder);
      const sp = glbInst.spec;
      const gRef = attachBoxGlow(
        rMount,
        sp.glowW, sp.glowH, sp.glowD, sp.glowY,
        glbInst.mats[0] || null,
        sp.preserveOriginalColor ? (sp.baseEmissiveInt ?? 0.0) : (sp.baseEmissiveInt ?? 0.12)
      );
      if (sp.preserveOriginalColor) {
        gRef.baseEmissive = new THREE.Color(sp.baseEmissiveHex ?? 0x000000);
      }
      gRef.targetMats = glbInst.mats;
      rMount.userData._rightGlow = gRef;
    } else {
      const resolvedRapKey = glbWepKey ? resolveGlbCacheKey(glbWepKey) : null;
      if (resolvedRapKey && GLB_PATHS[resolvedRapKey]) {
        loadSingleGlb(resolvedRapKey, GLB_PATHS[resolvedRapKey]);
      }
      const grip = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.022, 0.22, 6), handleMat);
      const cup = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.55), bladeMat);
      cup.rotation.x = Math.PI;
      cup.position.y = 0.15;
      const cross = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.026, 0.03), goldMat);
      cross.position.y = 0.12;
      const blade = new THREE.Mesh(new THREE.ConeGeometry(0.032, 1.28, 6), bladeMat);
      blade.position.y = 0.78;
      rMount.add(grip, cup, cross, blade);
      rMount.userData._rightGlow = attachBoxGlow(rMount, 0.10, 1.38, 0.07, 0.80, bladeMat, 0.28);
    }
    rightHand.add(rMount);
  } else if (weaponTypeId === 'dagger') {
    const glbWepKey = getWeaponGlbKey('dagger', weaponTier);
    const glbInst = glbWepKey ? buildGlbWeaponInstance(glbWepKey, glowColor) : null;
    if (glbInst) {
      rMount.add(glbInst.holder);
      const sp = glbInst.spec;
      const gRef = attachBoxGlow(
        rMount,
        sp.glowW, sp.glowH, sp.glowD, sp.glowY,
        glbInst.mats[0] || null,
        sp.preserveOriginalColor ? (sp.baseEmissiveInt ?? 0.0) : (sp.baseEmissiveInt ?? 0.12)
      );
      if (sp.preserveOriginalColor) {
        gRef.baseEmissive = new THREE.Color(sp.baseEmissiveHex ?? 0x000000);
      }
      gRef.targetMats = glbInst.mats;
      rMount.userData._rightGlow = gRef;
    } else {
      const resolvedDagKey = glbWepKey ? resolveGlbCacheKey(glbWepKey) : null;
      if (resolvedDagKey && GLB_PATHS[resolvedDagKey]) {
        loadSingleGlb(resolvedDagKey, GLB_PATHS[resolvedDagKey]);
      }
      const grip = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.2, 6), handleMat);
      const guard = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.03, 0.05), handleMat);
      guard.position.y = 0.10;
      const blade = new THREE.Mesh(new THREE.ConeGeometry(0.052, 0.58, 4), bladeMat);
      blade.scale.set(1, 1, 0.45);
      blade.position.y = 0.40;
      rMount.add(grip, guard, blade);
      rMount.userData._rightGlow = attachBoxGlow(rMount, 0.13, 0.68, 0.07, 0.42, bladeMat, 0.28);
    }
    rightHand.add(rMount);
  } else if (weaponTypeId === 'greatsword') {
    const glbWepKey = getWeaponGlbKey('greatsword', weaponTier);
    const glbInst = glbWepKey ? buildGlbWeaponInstance(glbWepKey, glowColor) : null;
    if (glbInst) {
      rMount.add(glbInst.holder);
      const sp = glbInst.spec;
      const gRef = attachBoxGlow(
        rMount,
        sp.glowW, sp.glowH, sp.glowD, sp.glowY,
        glbInst.mats[0] || null,
        sp.preserveOriginalColor ? (sp.baseEmissiveInt ?? 0.0) : (sp.baseEmissiveInt ?? 0.12)
      );
      if (sp.preserveOriginalColor) {
        gRef.baseEmissive = new THREE.Color(sp.baseEmissiveHex ?? 0x000000);
      }
      gRef.targetMats = glbInst.mats;
      rMount.userData._rightGlow = gRef;
    } else {
      const resolvedGsKey = glbWepKey ? resolveGlbCacheKey(glbWepKey) : null;
      if (resolvedGsKey && GLB_PATHS[resolvedGsKey]) {
        loadSingleGlb(resolvedGsKey, GLB_PATHS[resolvedGsKey]);
      }
      const grip = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.032, 0.36, 6), handleMat);
      const guard = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.07, 0.09), handleMat);
      guard.position.y = 0.18;
      const blade = new THREE.Mesh(new THREE.BoxGeometry(0.22, 1.55, 0.045), darkBladeMat);
      blade.position.y = 0.98;
      const tip = new THREE.Mesh(new THREE.ConeGeometry(0.155, 0.28, 4), darkBladeMat);
      tip.rotation.y = Math.PI / 4;
      tip.position.y = 1.89;
      rMount.add(grip, guard, blade, tip);
      rMount.userData._rightGlow = attachBoxGlow(rMount, 0.34, 1.88, 0.12, 1.10, darkBladeMat, 0.35);
    }
    rightHand.add(rMount);
  } else if (weaponTypeId === 'dual_blades') {
    const glbRightInst = buildGlbWeaponInstance('wep_dual_blades_r', glowColor);
    const glbLeftInst = leftHand ? buildGlbWeaponInstance('wep_dual_blades_l', 0x06b6d4) : null;
    if (glbRightInst) {
      rMount.add(glbRightInst.holder);
      const spR = glbRightInst.spec;
      const gRefR = attachBoxGlow(
        rMount,
        spR.glowW, spR.glowH, spR.glowD, spR.glowY,
        glbRightInst.mats[0] || null,
        spR.preserveOriginalColor ? (spR.baseEmissiveInt ?? 0.0) : (spR.baseEmissiveInt ?? 0.12)
      );
      if (spR.preserveOriginalColor) {
        gRefR.baseEmissive = new THREE.Color(spR.baseEmissiveHex ?? 0x000000);
      }
      gRefR.targetMats = glbRightInst.mats;
      rMount.userData._rightGlow = gRefR;
      rightHand.add(rMount);

      if (leftHand && glbLeftInst) {
        const lMount = makeHandMount();
        lMount.add(glbLeftInst.holder);
        const spL = glbLeftInst.spec;
        const gRefL = attachBoxGlow(
          lMount,
          spL.glowW, spL.glowH, spL.glowD, spL.glowY,
          glbLeftInst.mats[0] || null,
          spL.preserveOriginalColor ? (spL.baseEmissiveInt ?? 0.0) : (spL.baseEmissiveInt ?? 0.12)
        );
        if (spL.preserveOriginalColor) {
          gRefL.baseEmissive = new THREE.Color(spL.baseEmissiveHex ?? 0x000000);
        }
        gRefL.targetMats = glbLeftInst.mats;
        lMount.userData._leftGlow = gRefL;
        leftHand.add(lMount);
      }
    } else {
      const resolvedDualKey = resolveGlbCacheKey('wep_dual_blades_r');
      if (resolvedDualKey && GLB_PATHS[resolvedDualKey]) {
        loadSingleGlb(resolvedDualKey, GLB_PATHS[resolvedDualKey]);
      }
      const makeBlade = (mat, keyName, baseInt) => {
        const m = makeHandMount();
        const grip = new THREE.Mesh(new THREE.CylinderGeometry(0.021, 0.023, 0.22, 6), handleMat);
        const guard = new THREE.Mesh(new THREE.BoxGeometry(0.20, 0.038, 0.056), handleMat);
        guard.position.y = 0.11;
        const blade = new THREE.Mesh(new THREE.BoxGeometry(0.082, 0.84, 0.026), mat);
        blade.position.y = 0.54;
        const tip = new THREE.Mesh(new THREE.ConeGeometry(0.058, 0.14, 4), mat);
        tip.rotation.y = Math.PI / 4;
        tip.position.y = 1.03;
        m.add(grip, guard, blade, tip);
        m.userData[keyName] = attachBoxGlow(m, 0.15, 1.06, 0.082, 0.62, mat, baseInt);
        return m;
      };
      rightHand.add(makeBlade(darkBladeMat, '_rightGlow', 0.35));
      if (leftHand) leftHand.add(makeBlade(cyanBladeMat, '_leftGlow', 0.45));
    }
  }
}

const ANIME_LOWER_BONES = new Set([
  'root', 'pelvis',
  'thigh_l', 'thigh_r', 'calf_l', 'calf_r',
  'foot_l', 'foot_r', 'ball_l', 'ball_r',
  'ball_leaf_l', 'ball_leaf_r'
]);

function makeFilteredClip(clip, keepLower) {
  const filtered = clip.tracks.filter((tr) => {
    const boneName = tr.name.split('.')[0];
    const isLower = ANIME_LOWER_BONES.has(boneName);
    return keepLower ? isLower : !isLower;
  });
  if (filtered.length === 0) return null;
  return new THREE.AnimationClip(`${clip.name}_${keepLower ? 'lower' : 'upper'}`, clip.duration, filtered);
}

function createAnimeHeroController(heroKey, cloned, asset, bones, uniqueMats, opts) {
  const { weaponTypeId = 'sword_shield', glowColor = 0x38bdf8, weaponTier = 1 } = opts;

  attachKiritoWeapons(bones, weaponTypeId, glowColor, weaponTier);
  let rightGlowRef = null;
  let leftGlowRef = null;
  let radiantFxNode = null;
  let radiantClock = 0;
  if (bones.hand_r) {
    bones.hand_r.traverse((ch) => {
      if (ch.userData && ch.userData._rightGlow) rightGlowRef = ch.userData._rightGlow;
      if (ch.name === '__gsT3RadiantFx' && ch.userData?._radiantParts) radiantFxNode = ch;
    });
  }
  if (bones.hand_l) {
    bones.hand_l.traverse((ch) => {
      if (ch.userData && ch.userData._leftGlow) leftGlowRef = ch.userData._leftGlow;
    });
  }

  if (!asset._clipsByKey) {
    asset._clipsByKey = {};
    asset._durations = {};
    asset._lowerClips = {};
    asset._upperClips = {};
    asset.animations.forEach((clip) => {
      const k = clip.name.toLowerCase();
      asset._clipsByKey[k] = clip;
      asset._durations[k] = clip.duration || 1.0;
    });
  }
  const clipsByKey = asset._clipsByKey;
  const durations = asset._durations;

  const mixer = new THREE.AnimationMixer(cloned);
  const actionCache = {};
  const lowerActions = {};
  const upperActions = {};

  const getAction = (k) => {
    if (!k || !clipsByKey[k]) return null;
    if (!actionCache[k]) actionCache[k] = mixer.clipAction(clipsByKey[k]);
    return actionCache[k];
  };

  const getLowerAction = (k) => {
    if (!k || !clipsByKey[k]) return null;
    if (lowerActions[k] !== undefined) return lowerActions[k];
    if (asset._lowerClips[k] === undefined) {
      asset._lowerClips[k] = makeFilteredClip(clipsByKey[k], true);
    }
    lowerActions[k] = asset._lowerClips[k] ? mixer.clipAction(asset._lowerClips[k]) : null;
    return lowerActions[k];
  };

  const getUpperAction = (k) => {
    if (!k || !clipsByKey[k]) return null;
    if (upperActions[k] !== undefined) return upperActions[k];
    if (asset._upperClips[k] === undefined) {
      asset._upperClips[k] = makeFilteredClip(clipsByKey[k], false);
    }
    upperActions[k] = asset._upperClips[k] ? mixer.clipAction(asset._upperClips[k]) : null;
    return upperActions[k];
  };

  const getIdleClipName = () => {
    if (weaponTypeId === 'sword_shield' && clipsByKey.idle_shield) return 'idle_shield';
    if ((weaponTypeId === 'one_hand_sword' || weaponTypeId === 'rapier' || weaponTypeId === 'dual_blades') && clipsByKey.idle_sword) return 'idle_sword';
    if (weaponTypeId === 'dagger' && clipsByKey.one_hand_weapon_idle) return 'one_hand_weapon_idle';
    return clipsByKey.idle_a ? 'idle_a' : Object.keys(clipsByKey)[0];
  };

  const getLocoClipKey = (mode) => {
    if (mode === 'run') return clipsByKey.run_anime ? 'run_anime' : (clipsByKey.sprint ? 'sprint' : 'jog');
    if (mode === 'walk') return clipsByKey.walk ? 'walk' : 'jog';
    if (mode === 'dizzy') return clipsByKey.dizzy ? 'dizzy' : getIdleClipName();
    return getIdleClipName();
  };

  let activeLoco = null;
  let activeLowerLoco = null;
  let activeOneShot = null;
  let activeOneShotKey = null;
  let activeOneShotSpeed = 1.0;
  let activeOneShotSplittable = false;
  let activeOneShotIsUpper = false;
  let desiredLocoMode = 'idle';
  let desiredLocoSpeed = 1.0;

  const stopLowerLoco = (fade = 0.08) => {
    if (activeLowerLoco) {
      if (fade > 0) activeLowerLoco.fadeOut(fade);
      else activeLowerLoco.stop();
      activeLowerLoco = null;
    }
  };

  const syncLowerLoco = (mode, speedScale) => {
    const clipKey = getLocoClipKey(mode);
    const target = getLowerAction(clipKey);
    if (!target) return false;
    target.setLoop(THREE.LoopRepeat, Infinity);
    target.timeScale = mode === 'run' ? speedScale * 0.92 : speedScale * 0.95;
    if (activeLowerLoco === target && target.isRunning()) return true;
    if (activeLowerLoco && activeLowerLoco !== target) {
      target.reset().setEffectiveWeight(1).play();
      activeLowerLoco.crossFadeTo(target, 0.12, false);
    } else {
      target.reset().setEffectiveWeight(1).fadeIn(0.08).play();
    }
    activeLowerLoco = target;
    return true;
  };

  const playLoco = (mode, speedScale = 1.0) => {
    desiredLocoMode = mode;
    desiredLocoSpeed = speedScale;
    const isMoving = mode === 'run' || mode === 'walk';

    // While attacking/using a skill, allow lower-body locomotion + upper-body swing seamlessly!
    if (activeOneShot) {
      if (activeOneShotSplittable && activeOneShotKey) {
        if (isMoving) {
          if (!activeOneShotIsUpper) {
            const upAct = getUpperAction(activeOneShotKey);
            if (upAct) {
              const curTime = activeOneShot.time;
              activeOneShot.stop();
              upAct.reset();
              upAct.time = curTime;
              upAct.setLoop(THREE.LoopOnce, 1);
              upAct.clampWhenFinished = false;
              upAct.timeScale = activeOneShotSpeed;
              upAct.setEffectiveWeight(1).play();
              activeOneShot = upAct;
              activeOneShotIsUpper = true;
            }
          }
          if (activeOneShotIsUpper) {
            if (activeLoco) { activeLoco.stop(); activeLoco = null; }
            syncLowerLoco(mode, speedScale);
          }
        } else if (activeOneShotIsUpper) {
          // Stopped moving mid-swing: keep lower body grounded in idle lower pose
          syncLowerLoco('idle', 1.0);
        }
      }
      return;
    }

    stopLowerLoco(0.08);
    const clipKey = getLocoClipKey(mode);
    const target = getAction(clipKey) || getAction('idle_a') || getAction(Object.keys(clipsByKey)[0]);
    if (!target) return;
    target.setLoop(THREE.LoopRepeat, Infinity);
    target.timeScale = mode === 'run' ? speedScale * 0.92 : speedScale * 0.95;
    if (activeLoco === target && target.isRunning() && target.getEffectiveWeight() >= 0.99) return;
    target.stopFading();
    target.enabled = true;
    if (activeLoco && activeLoco !== target) {
      target.reset().setEffectiveWeight(1).play();
      activeLoco.crossFadeTo(target, 0.14, false);
    } else {
      target.setEffectiveWeight(1).play();
    }
    activeLoco = target;
  };

  const playOneShot = (clipNames, targetDuration = 0.55, clamp = false, optsOne = {}) => {
    const { splittable = false, minSpeed = 0.65, maxSpeed = 1.95, repeatCount = 1 } = optsOne;
    const reps = Math.max(1, Math.round(repeatCount || 1));
    const names = Array.isArray(clipNames) ? clipNames : [clipNames];
    let pickedKey = null;
    for (const nm of names) {
      if (clipsByKey[nm]) { pickedKey = nm; break; }
    }
    if (!pickedKey) return targetDuration;

    const isMoving = desiredLocoMode === 'run' || desiredLocoMode === 'walk';
    const useUpperSplit = Boolean(splittable && reps === 1 && isMoving && !clamp && getUpperAction(pickedKey) && getLowerAction(getLocoClipKey(desiredLocoMode)));
    const nextAct = useUpperSplit ? getUpperAction(pickedKey) : getAction(pickedKey);
    const clipDur = Math.max(0.25, durations[pickedKey] || 0.8);
    const perCycleTarget = reps > 1 ? Math.max(0.07, targetDuration / reps) : Math.max(0.28, targetDuration);
    const speed = clamp ? 1.25 : Math.max(minSpeed, Math.min(maxSpeed, clipDur / perCycleTarget));
    const actualDur = (clipDur / speed) * reps;

    if (activeOneShot && activeOneShot !== nextAct) {
      if (reps > 1) activeOneShot.stop();
      else activeOneShot.fadeOut(0.06);
    }
    if (useUpperSplit) {
      if (activeLoco) { activeLoco.stop(); activeLoco = null; }
      syncLowerLoco(desiredLocoMode, desiredLocoSpeed);
    } else {
      stopLowerLoco(reps > 1 ? 0 : 0.06);
      if (activeLoco && !clamp) {
        if (reps > 1) activeLoco.stop();
        else activeLoco.fadeOut(0.08);
      } else if (activeLoco && clamp) {
        activeLoco.stop();
      }
    }

    nextAct.stopFading();
    nextAct.enabled = true;
    nextAct.reset();
    nextAct.setLoop(reps > 1 ? THREE.LoopRepeat : THREE.LoopOnce, reps);
    nextAct.clampWhenFinished = clamp;
    nextAct.timeScale = speed;
    nextAct.setEffectiveWeight(1);
    if (reps > 1) nextAct.play();
    else nextAct.fadeIn(0.06).play();
    activeOneShot = nextAct;
    activeOneShotKey = pickedKey;
    activeOneShotSpeed = speed;
    activeOneShotSplittable = Boolean(splittable && reps === 1 && !clamp);
    activeOneShotIsUpper = useUpperSplit;
    return actualDur;
  };

  playLoco('idle', 1.0);

  const attackPools = {
    sword_shield:   ['sword_regular_a', 'sword_regular_b', 'shield_oneshot'],
    one_hand_sword: ['sword_regular_a', 'sword_regular_b', 'sword_regular_c'],
    rapier:         ['spear_thrust', 'sword_regular_a', 'sword_regular_b'],
    dagger:         ['dagger_stab', 'sword_regular_a', 'dual_wield_cross_slash'],
    greatsword:     ['two_handed_horizontal_swing', 'two_handed_overhead_slam', 'sword_regular_c'],

    dual_blades:    ['dual_wield_combo', 'dual_wield_cross_slash', 'sword_regular_a']
  };

  const skill1Map = {
    sword_shield:   ['shield_oneshot', 'sword_regular_c'],
    one_hand_sword: ['one_hand_slash_combo', 'sword_attack'],
    rapier:         ['spear_thrust', 'sword_attack'],
    dagger:         ['dagger_stab', 'dual_wield_cross_slash'],
    greatsword:     ['two_handed_overhead_slam', 'two_handed_horizontal_swing'],

    dual_blades:    ['dual_wield_cross_slash', 'dual_wield_combo']
  };

  const skill2Map = {
    sword_shield:   ['defend', 'attack_jump'],
    one_hand_sword: ['attack_jump', 'sword_attack'],
    rapier:         ['sword_attack', 'spear_thrust'],
    dagger:         ['dual_wield_cross_slash', 'dagger_stab'],
    greatsword:     ['attack_ground_pound', 'two_handed_overhead_slam'],

    dual_blades:    ['dual_wield_combo', 'attack_jump']
  };

  let wasDowned = false;
  let wasFlashing = false;
  let activeSkillId = null;
  let isProceduralSkill = false;
  let starSplashPhase = 0;
  let luminousStingPhase = 0;
  const savedProceduralQuats = new Map();
  const applyProceduralBoneDelta = (bone, rx, ry, rz) => {
    if (!bone) return;
    if (!savedProceduralQuats.has(bone)) {
      savedProceduralQuats.set(bone, bone.quaternion.clone());
    }
    applyParentDeltaEuler(bone, rx, ry, rz);
  };
  const restoreProceduralBones = () => {
    if (savedProceduralQuats.size === 0) return;
    savedProceduralQuats.forEach((q, bone) => {
      bone.quaternion.copy(q);
    });
    savedProceduralQuats.clear();
  };
  let rightGlowTimer = 0;
  let rightGlowDur = 0.55;
  const rightGlowColor = new THREE.Color(0x38bdf8);
  let leftGlowTimer = 0;
  let leftGlowDur = 0.55;
  const leftGlowColor = new THREE.Color(0x38bdf8);

  const igniteWeaponGlow = (handMode, hexColor, dur = 0.56, leftHex = null) => {
    if (handMode === 'right' || handMode === 'both') {
      rightGlowColor.setHex(hexColor);
      rightGlowDur = dur;
      rightGlowTimer = dur;
    } else {
      rightGlowTimer = 0;
    }
    if (handMode === 'left' || handMode === 'both') {
      leftGlowColor.setHex(leftHex ?? hexColor);
      leftGlowDur = dur;
      leftGlowTimer = dur;
    } else {
      leftGlowTimer = 0;
    }
  };

  const updateGlowRef = (ref, timer, dur, color) => {
    if (!ref) return;
    if (timer > 0) {
      const gp = timer / Math.max(0.01, dur);
      const pulse = Math.sin(gp * Math.PI * 0.85);
      const intens = Math.max(0, Math.min(1, pulse * 1.18));
      ref.auraMesh.visible = intens > 0.04;
      ref.coreMesh.visible = intens > 0.06;
      ref.auraMat.color.copy(color);
      ref.auraMat.opacity = 0.84 * intens;
      ref.coreMat.opacity = 0.94 * intens;
      const [ax, ay, az] = ref.scaleAmp || [0.55, 0.16, 0.55];
      ref.auraMesh.scale.set(1 + intens * ax, 1 + intens * ay, 1 + intens * az);
      ref.coreMesh.scale.set(1 + intens * ax * 0.55, 1 + intens * ay * 0.55, 1 + intens * az * 0.55);
      const glowMats = Array.isArray(ref.targetMats) && ref.targetMats.length > 0
        ? ref.targetMats
        : (ref.targetMat ? [ref.targetMat] : []);
      glowMats.forEach((tm) => {
        if (tm && tm.emissive) {
          tm.emissive.copy(color);
          tm.emissiveIntensity = 0.45 + intens * 2.1;
        }
      });
      if (ref.bossMat && ref.bossMat.color) {
        ref.bossMat.color.copy(color);
      }
    } else if (ref.auraMesh.visible) {
      ref.auraMesh.visible = false;
      ref.coreMesh.visible = false;
      const glowMats = Array.isArray(ref.targetMats) && ref.targetMats.length > 0
        ? ref.targetMats
        : (ref.targetMat ? [ref.targetMat] : []);
      glowMats.forEach((tm) => {
        if (tm && tm.emissive) {
          tm.emissive.copy(ref.baseEmissive);
          tm.emissiveIntensity = ref.baseEmissiveInt;
        }
      });
      if (ref.bossMat && ref.bossMat.color) {
        ref.bossMat.color.setHex(glowColor || 0x38bdf8);
      }
    }
  };

  // Dedicated animation clips, glow hand ('left' = Shield/Offhand, 'right' = Main Weapon, 'both' = Both!), & glow colors for ALL 32 skills
  const SKILL_ANIM_PROFILES = {
    // 1) 검방패 (Sword & Shield): Shield skills glow LEFT SHIELD ONLY! Sword skills glow RIGHT SWORD ONLY!
    shield_bash:         { clips: ['idle_shield', 'idle_a'],                 dur: 0.72, hand: 'left',  color: 0x38bdf8, glowDur: 0.88, proceduralPose: true },
    howl:                { clips: ['idle_shield', 'idle_a'],                 dur: 0.92, hand: 'left',  color: 0xf97316, glowDur: 1.12, proceduralPose: true },
    sunlight_slant:      { clips: ['idle_shield', 'idle_a'],                 dur: 0.80, hand: 'right', color: 0xfacc15, glowDur: 0.96, proceduralPose: true },
    guardian_sanctuary:  { clips: ['idle_shield', 'idle_a'],                 dur: 0.82, hand: 'left',  color: 0xfbbf24, glowDur: 1.05, proceduralPose: true },
    vertical_arc:        { clips: ['idle_sword', 'idle_a'], dur: 0.82, hand: 'right', color: 0x38bdf8, glowDur: 0.90, proceduralPose: true },
    aegis_counter:       { clips: ['idle_shield', 'idle_a'],                 dur: 1.12, hand: 'both',  color: 0xfde047, leftColor: 0xfbbf24, glowDur: 1.38, proceduralPose: true },
    // 2) 한손검 (One-Hand Sword)
    sonic_leap:          { clips: ['spear_thrust', 'sword_attack'],          dur: 0.44, hand: 'right', color: 0x38bdf8, glowDur: 0.58 },
    horizontal_square:   { clips: ['idle_sword', 'idle_a'], dur: 1.18, hand: 'right', color: 0x67e8f9, glowDur: 1.52, proceduralPose: true },
    vorpal_strike:       { clips: ['idle_sword', 'idle_a'], dur: 1.04, hand: 'right', color: 0xef4444, glowDur: 1.38, proceduralPose: true },
    nova_ascension:      { clips: ['idle_sword', 'idle_a'], dur: 1.88, hand: 'right', color: 0xfbbf24, glowDur: 2.15, proceduralPose: true },
    // 3) 레이피어 (Rapier)
    linear:              { clips: ['spear_thrust', 'sword_attack'],          dur: 0.42, hand: 'right', color: 0xf472b6, glowDur: 0.54 },
    quadruple_pain:      { clips: ['spear_thrust', 'sword_attack'],          dur: 0.48, repeatCount: 4, maxSpeed: 28.0, hand: 'right', color: 0xe879f9, glowDur: 0.72 },
    flashing_penetrator: { clips: ['spear_thrust', 'sword_attack'],          dur: 0.46, hand: 'right', color: 0xfbcfe8, glowDur: 0.64 },
    luminous_sting:      { clips: ['spear_thrust', 'sword_attack'],          dur: 1.52, chargeDur: 0.34, thrustDur: 1.04, repeatCount: 10, maxSpeed: 36.0, hand: 'right', color: 0xf472b6, glowDur: 1.72, multiPhase: 'luminous_sting' },
    star_splash:         { clips: ['spear_thrust', 'sword_attack'],          dur: 1.60, openingDur: 0.44, repeatCount: 4, maxSpeed: 28.0, hand: 'right', color: 0xfda4af, glowDur: 1.92, multiPhase: 'star_splash' },
    // 4) 단검 (Dagger — 5스킬 SAO 전면 개편)
    shadow_stitch:       { clips: ['one_hand_weapon_idle', 'idle_a'], dur: 0.60, hand: 'right', color: 0xa855f7, glowDur: 0.74, proceduralPose: true },
    venom_fang:          { clips: ['one_hand_weapon_idle', 'idle_a'], dur: 0.74, hand: 'right', color: 0x22c55e, glowDur: 0.90, proceduralPose: true },
    rapid_bite:          { clips: ['dagger_stab', 'sword_regular_a'], dur: 0.72, repeatCount: 6, maxSpeed: 32.0, hand: 'right', color: 0xa855f7, glowDur: 0.92 },
    crimson_dance:       { clips: ['one_hand_weapon_idle', 'idle_a'], dur: 1.04, hand: 'right', color: 0xf43f5e, glowDur: 1.24, proceduralPose: true },
    phantom_assassinate: { clips: ['one_hand_weapon_idle', 'idle_a'], dur: 1.14, hand: 'right', color: 0xe11d48, glowDur: 1.44, proceduralPose: true },
    // 5) 대검 (Greatsword — 5스킬 SAO 전면 개편)
    avalanche_cleave:    { clips: ['idle_a', 'idle_sword'], dur: 0.86, hand: 'right', color: 0x38bdf8, glowDur: 1.04, proceduralPose: true },
    cyclone_blade:       { clips: ['idle_a', 'idle_sword'], dur: 1.12, hand: 'right', color: 0x67e8f9, glowDur: 1.32, proceduralPose: true },
    cascade:             { clips: ['idle_a', 'idle_sword'], dur: 1.08, hand: 'right', color: 0xfbbf24, glowDur: 1.32, proceduralPose: true },
    earth_shatter:       { clips: ['idle_a', 'idle_sword'], dur: 1.04, hand: 'right', color: 0xf97316, glowDur: 1.30, proceduralPose: true },
    crimson_execution:   { clips: ['idle_a', 'idle_sword'], dur: 1.26, hand: 'right', color: 0xef4444, glowDur: 1.56, proceduralPose: true },
    // 8) 이도류 (Dual Blades — 5스킬 SAO 오의 전면 개편)
    double_circular:     { clips: ['idle_sword', 'idle_a'], dur: 0.74, hand: 'both', color: 0x38bdf8, leftColor: 0x67e8f9, glowDur: 0.90, proceduralPose: true },
    end_revolver:        { clips: ['idle_sword', 'idle_a'], dur: 0.96, hand: 'both', color: 0x60a5fa, leftColor: 0xa855f7, glowDur: 1.18, proceduralPose: true },
    phantom_rush:        { clips: ['idle_sword', 'idle_a'], dur: 1.06, hand: 'both', color: 0xa855f7, leftColor: 0x38bdf8, glowDur: 1.38, proceduralPose: true },
    starburst_stream:    { clips: ['idle_sword', 'idle_a'], dur: 2.16, hand: 'both', color: 0x38bdf8, leftColor: 0xe0f2fe, glowDur: 2.48, proceduralPose: true },
    the_eclipse:         { clips: ['idle_sword', 'idle_a'], dur: 2.28, hand: 'both', color: 0xf59e0b, leftColor: 0xa855f7, glowDur: 2.65, proceduralPose: true },
    // v21.94 Lv.3 New Skills (All 6 Melee Weapon Types)
    iron_guard_slash:    { clips: ['shield_oneshot', 'sword_regular_a'],         dur: 0.64, hand: 'both',  color: 0x38bdf8, leftColor: 0xfbbf24, glowDur: 0.84 },
    crescent_slash:      { clips: ['one_hand_slash_combo', 'sword_regular_c'],   dur: 0.62, hand: 'right', color: 0xf59e0b, glowDur: 0.84 },
    parallel_sting:      { clips: ['spear_thrust', 'sword_attack'],              dur: 0.44, repeatCount: 2, maxSpeed: 22.0, hand: 'right', color: 0xf472b6, glowDur: 0.68 },
    fade_edge:           { clips: ['dual_wield_cross_slash', 'dagger_stab'],     dur: 0.56, hand: 'right', color: 0x10b981, glowDur: 0.74 },
    heavy_breaker:       { clips: ['two_handed_overhead_slam', 'attack_ground_pound'], dur: 0.76, hand: 'right', color: 0xf97316, glowDur: 0.96 },
    twin_fang:           { clips: ['dual_wield_cross_slash', 'dual_wield_combo'], dur: 0.58, hand: 'both',  color: 0x38bdf8, leftColor: 0xa855f7, glowDur: 0.78 }
  };

  return {
    key: heroKey,
    mixer,
    bones,
    cloned,
    actionType: null,
    actionTimer: 0,
    actionDuration: 0.45,
    comboIndex: 0,
    hitFlash: 0,
    hitFlinch: 0,
    staggered: false,
    downed: false,
    dead: false,

    setLocomotion(mode, speedScale = 1.0) {
      if (this.dead || this.downed) return;
      if (isProceduralSkill && this.actionTimer > 0) {
        desiredLocoMode = mode;
        desiredLocoSpeed = speedScale;
        return;
      }
      playLoco(mode, speedScale);
    },

    triggerAttack(comboStep = null, targetAtkCd = 0.72) {
      if (this.dead || this.downed) return null;
      restoreProceduralBones();
      cloned.position.set(0, 0, 0);
      cloned.rotation.y = 0;
      activeSkillId = null;
      isProceduralSkill = false;
      starSplashPhase = 0;
      luminousStingPhase = 0;
      const pool = attackPools[weaponTypeId] || attackPools.sword_shield;
      if (typeof comboStep === 'number') this.comboIndex = ((comboStep % pool.length) + pool.length) % pool.length;
      else this.comboIndex = (this.comboIndex + 1) % pool.length;
      const clipName = pool[this.comboIndex];
      const desiredDur = Math.max(0.38, Math.min(1.22, (targetAtkCd || 0.72) * 0.90));
      const dur = playOneShot([clipName, 'sword_regular_a'], desiredDur, false, {
        splittable: true,
        minSpeed: 0.65,
        maxSpeed: 1.85
      });
      this.actionType = 'attack';
      this.actionDuration = Math.min(desiredDur + 0.14, dur);
      this.actionTimer = this.actionDuration;
      return { variant: this.comboIndex, duration: this.actionDuration };
    },

    triggerSkill(slot = 1, skillId = null) {
      if (this.dead || this.downed) return;
      activeSkillId = skillId;
      const prof = skillId ? SKILL_ANIM_PROFILES[skillId] : null;
      const list = prof
        ? prof.clips
        : (slot >= 2 ? (skill2Map[weaponTypeId] || ['attack_jump']) : (skill1Map[weaponTypeId] || ['one_hand_slash_combo']));
      const targetDur = prof ? prof.dur : (slot >= 2 ? 0.68 : 0.58);
      if (prof) {
        igniteWeaponGlow(prof.hand, prof.color, prof.glowDur || 0.60, prof.leftColor ?? null);
      } else {
        igniteWeaponGlow('right', 0x38bdf8, 0.46);
      }

      restoreProceduralBones();
      starSplashPhase = 0;
      luminousStingPhase = 0;
      let dur = targetDur;
      if (prof?.multiPhase === 'luminous_sting') {
        // Stage 0 (0.00..0.34s): Coiled backstep & energy charge on clean Idle_Sword!
        isProceduralSkill = true;
        if (activeOneShot) {
          activeOneShot.stop();
          activeOneShot = null;
          activeOneShotKey = null;
          activeOneShotSplittable = false;
          activeOneShotIsUpper = false;
        }
        stopLowerLoco(0);
        if (activeLoco) {
          activeLoco.stop();
          activeLoco = null;
        }
        const idleKey = getIdleClipName();
        const idleAct = getAction(idleKey) || getAction('idle_a') || getAction(Object.keys(clipsByKey)[0]);
        if (idleAct) {
          idleAct.stopFading();
          idleAct.enabled = true;
          idleAct.reset();
          idleAct.setLoop(THREE.LoopRepeat, Infinity);
          idleAct.timeScale = 0.05;
          idleAct.setEffectiveWeight(1).play();
          activeLoco = idleAct;
        }
        dur = targetDur;
      } else if (prof?.multiPhase === 'star_splash') {
        // Stage 0 (0.00..0.44s): Rapid 4x Spear_Thrust opening (exact Quadruple Pain motion!)
        isProceduralSkill = false;
        playOneShot(list, prof.openingDur || 0.44, false, {
          splittable: false,
          minSpeed: 1.0,
          maxSpeed: prof.maxSpeed || 28.0,
          repeatCount: prof.repeatCount || 4
        });
        dur = targetDur;
      } else if (prof?.proceduralPose) {
        isProceduralSkill = true;
        if (activeOneShot) {
          activeOneShot.stop();
          activeOneShot = null;
          activeOneShotKey = null;
          activeOneShotSplittable = false;
          activeOneShotIsUpper = false;
        }
        stopLowerLoco(0);
        if (activeLoco) {
          activeLoco.stop();
          activeLoco = null;
        }
        const idleKey = getIdleClipName();
        const idleAct = getAction(idleKey) || getAction('idle_a') || getAction(Object.keys(clipsByKey)[0]);
        if (idleAct) {
          idleAct.stopFading();
          idleAct.enabled = true;
          idleAct.reset();
          idleAct.setLoop(THREE.LoopRepeat, Infinity);
          idleAct.timeScale = 0.05;
          idleAct.setEffectiveWeight(1).play();
          activeLoco = idleAct;
        }
      } else {
        isProceduralSkill = false;
        const reps = prof?.repeatCount || 1;
        const maxDurCap = reps > 1 ? Math.max(0.42, targetDur + 0.08) : 0.86;
        dur = Math.min(maxDurCap, playOneShot(list, targetDur, false, {
          splittable: false,
          minSpeed: 0.85,
          maxSpeed: prof?.maxSpeed || 2.25,
          repeatCount: reps
        }));
      }
      this.actionType = slot === 2 ? 'skill2' : 'skill1';
      this.actionDuration = dur;
      this.actionTimer = this.actionDuration;
    },

    triggerDodge(dashVisualDur = 0.34) {
      if (this.dead || this.downed) return;
      restoreProceduralBones();
      cloned.position.set(0, 0, 0);
      cloned.rotation.y = 0;
      activeSkillId = null;
      isProceduralSkill = false;
      starSplashPhase = 0;
      luminousStingPhase = 0;
      const dur = playOneShot(['roll', 'dodge_back'], dashVisualDur, false, {
        splittable: false,
        minSpeed: 1.6,
        maxSpeed: 3.2
      });
      this.actionType = 'dodge';
      this.actionDuration = Math.min(0.42, dur);
      this.actionTimer = this.actionDuration;
    },

    triggerGuard(duration = 2.0) {
      if (this.dead || this.downed) return;
      restoreProceduralBones();
      cloned.position.set(0, 0, 0);
      cloned.rotation.y = 0;
      activeSkillId = '__guard__';
      isProceduralSkill = true;
      starSplashPhase = 0;
      luminousStingPhase = 0;
      if (activeOneShot) {
        activeOneShot.stop();
        activeOneShot = null;
        activeOneShotKey = null;
        activeOneShotSplittable = false;
        activeOneShotIsUpper = false;
      }
      stopLowerLoco(0);
      if (activeLoco) {
        activeLoco.stop();
        activeLoco = null;
      }
      const idleKey = getIdleClipName();
      const idleAct = getAction(idleKey) || getAction('idle_a') || getAction(Object.keys(clipsByKey)[0]);
      if (idleAct) {
        idleAct.stopFading();
        idleAct.enabled = true;
        idleAct.reset();
        idleAct.setLoop(THREE.LoopRepeat, Infinity);
        idleAct.timeScale = 0.04;
        idleAct.setEffectiveWeight(1).play();
        activeLoco = idleAct;
      }
      // Weapon-only / Shield-only glow (sword_shield -> LEFT SHIELD ONLY, dual_blades -> BOTH, others -> RIGHT SWORD ONLY!)
      if (weaponTypeId === 'sword_shield') {
        igniteWeaponGlow('left', 0x7dd3fc, duration + 0.08);
      } else if (weaponTypeId === 'dual_blades') {
        igniteWeaponGlow('both', 0x7dd3fc, duration + 0.08, 0xe0f2fe);
      } else {
        igniteWeaponGlow('right', 0xbae6fd, duration + 0.08);
      }
      this.actionType = 'guard';
      this.actionDuration = duration;
      this.actionTimer = duration;
    },

    cancelGuard() {
      if (activeSkillId !== '__guard__' && this.actionType !== 'guard') return;
      restoreProceduralBones();
      cloned.position.set(0, 0, 0);
      cloned.rotation.y = 0;
      activeSkillId = null;
      isProceduralSkill = false;
      this.actionType = null;
      this.actionTimer = 0;
      rightGlowTimer = 0;
      leftGlowTimer = 0;
      updateGlowRef(rightGlowRef, 0, rightGlowDur, rightGlowColor);
      updateGlowRef(leftGlowRef, 0, leftGlowDur, leftGlowColor);
      activeLoco = null;
      playLoco(desiredLocoMode, desiredLocoSpeed);
    },

    triggerSkillCharge(skillId = null, duration = 1.24) {
      if (this.dead || this.downed) return null;
      restoreProceduralBones();
      cloned.position.set(0, 0, 0);
      cloned.rotation.y = 0;
      activeSkillId = '__skill_charge__';
      isProceduralSkill = true;
      starSplashPhase = 0;
      luminousStingPhase = 0;
      if (activeOneShot) {
        activeOneShot.stop();
        activeOneShot = null;
        activeOneShotKey = null;
        activeOneShotSplittable = false;
        activeOneShotIsUpper = false;
      }
      stopLowerLoco(0);
      if (activeLoco) {
        activeLoco.stop();
        activeLoco = null;
      }
      const idleKey = getIdleClipName();
      const idleAct = getAction(idleKey) || getAction('idle_a') || getAction(Object.keys(clipsByKey)[0]);
      if (idleAct) {
        idleAct.stopFading();
        idleAct.enabled = true;
        idleAct.reset();
        idleAct.setLoop(THREE.LoopRepeat, Infinity);
        idleAct.timeScale = 0.04;
        idleAct.setEffectiveWeight(1).play();
        activeLoco = idleAct;
      }
      const prof = skillId ? SKILL_ANIM_PROFILES[skillId] : null;
      const hand = prof?.hand || (weaponTypeId === 'dual_blades' ? 'both' : 'right');
      const mainCol = prof?.color ?? 0x38bdf8;
      const leftCol = prof?.leftColor ?? null;
      igniteWeaponGlow(hand, mainCol, duration + 0.28, leftCol);
      this.actionType = 'skill_charge';
      this.actionDuration = duration;
      this.actionTimer = duration;
      this._chargeHand = hand;
      return { hand, color: mainCol, leftColor: leftCol };
    },

    cancelSkillCharge() {
      if (activeSkillId !== '__skill_charge__' && this.actionType !== 'skill_charge') return;
      restoreProceduralBones();
      cloned.position.set(0, 0, 0);
      cloned.rotation.y = 0;
      activeSkillId = null;
      isProceduralSkill = false;
      this.actionType = null;
      this.actionTimer = 0;
      this._chargeHand = null;
      rightGlowTimer = 0;
      leftGlowTimer = 0;
      updateGlowRef(rightGlowRef, 0, rightGlowDur, rightGlowColor);
      updateGlowRef(leftGlowRef, 0, leftGlowDur, leftGlowColor);
      activeLoco = null;
      playLoco(desiredLocoMode, desiredLocoSpeed);
    },

    triggerWindup(duration = 0.85) {
      this.actionType = 'windup';
      this.actionDuration = duration;
      this.actionTimer = duration;
    },

    triggerHit() {
      if (this.dead) return;
      this.hitFlash = 0.18;
    },

    triggerDeath() {
      this.dead = true;
      this.actionType = 'death';
      playOneShot(['death_a'], 1.2, true, { splittable: false });
    },

    update(dt) {
      if (this.downed && !wasDowned && !this.dead) {
        wasDowned = true;
        playOneShot(['death_a'], 1.0, true, { splittable: false });
      } else if (!this.downed && wasDowned && !this.dead) {
        wasDowned = false;
        if (activeOneShot) { activeOneShot.stop(); activeOneShot = null; }
        activeOneShotKey = null;
        activeOneShotSplittable = false;
        activeOneShotIsUpper = false;
        stopLowerLoco(0);
        activeLoco = null;
        playLoco('idle', 1.0);
      }

      // Always restore any procedurally-overridden bones BEFORE mixer evaluates this frame (zero accumulation!)
      restoreProceduralBones();
      mixer.update(dt);

      // Dirty-flagged hit flash emissive feedback (zero material churn when idle)
      if (this.hitFlash > 0) {
        wasFlashing = true;
        this.hitFlash = Math.max(0, this.hitFlash - dt);
        const f = this.hitFlash / 0.18;
        for (let i = 0; i < uniqueMats.length; i++) {
          uniqueMats[i].emissive.setRGB(0.85 * f, 0.18 * f, 0.12 * f);
          uniqueMats[i].emissiveIntensity = 0.25 + f * 0.85;
        }
      } else if (wasFlashing) {
        wasFlashing = false;
        for (let i = 0; i < uniqueMats.length; i++) {
          uniqueMats[i].emissive.setHex(0x000000);
          uniqueMats[i].emissiveIntensity = 0;
        }
      }

      if (this.dead || this.downed) return;

      if (this.staggered && !activeOneShot) {
        playLoco('dizzy', 1.0);
        return;
      }

      // Independent Left-Hand (Shield/Offhand) & Right-Hand (Weapon) SAO Glow Update
      if (rightGlowTimer > 0) rightGlowTimer = Math.max(0, rightGlowTimer - dt);
      if (leftGlowTimer > 0) leftGlowTimer = Math.max(0, leftGlowTimer - dt);
      updateGlowRef(rightGlowRef, rightGlowTimer, rightGlowDur, rightGlowColor);
      updateGlowRef(leftGlowRef, leftGlowTimer, leftGlowDur, leftGlowColor);

      // v21.86 Live Celestial Animation for Tier 3 Greatsword Radiant FX
      if (radiantFxNode && radiantFxNode.userData?._radiantParts) {
        radiantClock += dt;
        const rp = radiantFxNode.userData._radiantParts;
        const pulse = 0.5 + 0.5 * Math.sin(radiantClock * 3.4);
        rp.guardRing.rotation.z = radiantClock * 1.15;
        rp.guardHalo.rotation.z = -radiantClock * 0.85;
        rp.guardTicks.rotation.z = radiantClock * 1.15;
        const sScale = 0.88 + pulse * 0.28;
        rp.starGrp.scale.setScalar(sScale);
        rp.starGrp.rotation.z = Math.sin(radiantClock * 1.6) * 0.22;
        rp.edgeCyanMat.opacity = 0.20 + pulse * 0.14;
        rp.edgeCoreMat.opacity = 0.28 + pulse * 0.18;
        rp.goldRuneMat.opacity = 0.56 + pulse * 0.26;
        rp.pommelOrb.rotation.y = radiantClock * 2.2;
        for (let si = 0; si < rp.sparks.length; si++) {
          const sp = rp.sparks[si];
          const ph = (sp.userData._phase || 0) + radiantClock * 2.8;
          sp.position.y = (sp.userData._baseY || 1.0) + Math.sin(ph) * 0.055;
          sp.rotation.y = ph * 1.4;
          const sc = 0.65 + 0.45 * (0.5 + 0.5 * Math.sin(ph * 1.7));
          sp.scale.set(0.72 * sc, 1.55 * sc, 0.72 * sc);
        }
      }

      if (this.actionTimer > 0) {
        this.actionTimer = Math.max(0, this.actionTimer - dt);
        const sp = 1 - this.actionTimer / Math.max(0.01, this.actionDuration);
        cloned.rotation.y = 0;
        cloned.position.x = 0;
        cloned.position.y = 0;
        cloned.position.z = 0;

        if (activeSkillId === '__guard__') {
          // v21.47 Universal Hold-to-Guard Stance (up to 2.0s hold; weapon/shield glow ONLY, planted firmly in place!)
          const el = sp * this.actionDuration;
          const enter = Math.min(1, el / 0.11);
          const exit = this.actionTimer < 0.12 ? (this.actionTimer / 0.12) : 1.0;
          const env = Math.sin(enter * Math.PI * 0.5) * exit;
          const breath = Math.sin(el * 5.2) * 0.015 * env;

          if (weaponTypeId === 'sword_shield') {
            // 검방패: 왼손 방패만 빛나며 가슴 정면으로 단단히 들어올려 방어!
            cloned.position.set(0, -0.07 * env, -0.06 * env);
            cloned.rotation.y = -0.34 * env;
            applyProceduralBoneDelta(bones.spine_01, (0.16 + breath) * env, -0.30 * env, -0.04 * env);
            applyProceduralBoneDelta(bones.spine_02, 0.12 * env, -0.28 * env, -0.04 * env);
            applyProceduralBoneDelta(bones.head, -0.14 * env, 0.34 * env, 0);
            applyProceduralBoneDelta(bones.upperarm_l, -0.82 * env, 0.84 * env, 0.44 * env);
            applyProceduralBoneDelta(bones.lowerarm_l, -0.18 * env, 0.24 * env, 0.32 * env);
            applyProceduralBoneDelta(bones.upperarm_r, 0.32 * env, -0.38 * env, -0.26 * env);
            applyProceduralBoneDelta(bones.lowerarm_r, 0.12 * env, 0, 0.14 * env);
          } else if (weaponTypeId === 'dual_blades') {
            // 이도류: 양손 쌍검이 빛나며 몸 앞에서 X자로 교차 방어!
            cloned.position.set(0, -0.08 * env, -0.05 * env);
            cloned.rotation.y = 0;
            applyProceduralBoneDelta(bones.spine_01, (0.18 + breath) * env, 0, 0);
            applyProceduralBoneDelta(bones.spine_02, 0.12 * env, 0, 0);
            applyProceduralBoneDelta(bones.head, -0.16 * env, 0, 0);
            applyProceduralBoneDelta(bones.upperarm_r, -1.04 * env, 0.62 * env, 0.56 * env);
            applyProceduralBoneDelta(bones.lowerarm_r, -0.24 * env, -0.16 * env, 0.44 * env);
            applyProceduralBoneDelta(bones.upperarm_l, -1.02 * env, -0.62 * env, -0.56 * env);
            applyProceduralBoneDelta(bones.lowerarm_l, -0.24 * env, 0.16 * env, -0.44 * env);
          } else {
            // 한손검 · 레이피어 · 단검 · 대검: 오른손 검만 빛나며 검을 얼굴·가슴 앞으로 비스듬히 세워 방어!
            cloned.position.set(0, -0.07 * env, -0.06 * env);
            cloned.rotation.y = 0.24 * env;
            applyProceduralBoneDelta(bones.spine_01, (0.14 + breath) * env, 0.24 * env, 0.04 * env);
            applyProceduralBoneDelta(bones.spine_02, 0.10 * env, 0.26 * env, 0.04 * env);
            applyProceduralBoneDelta(bones.head, -0.12 * env, -0.28 * env, 0);
            applyProceduralBoneDelta(bones.upperarm_r, -1.16 * env, 0.68 * env, 0.52 * env);
            applyProceduralBoneDelta(bones.lowerarm_r, -0.34 * env, -0.18 * env, 0.54 * env);
            applyProceduralBoneDelta(bones.hand_r, -0.42 * env, 0.28 * env, 0.24 * env);
            applyProceduralBoneDelta(bones.upperarm_l, 0.28 * env, -0.36 * env, 0.34 * env);
          }
        } else if (activeSkillId === '__skill_charge__') {
          // v21.103 SAO Sword Skill System-Assist Charge Stance (Weapon glows & coils right before release!)
          const el = sp * this.actionDuration;
          const enter = Math.min(1, el / 0.16);
          const env = Math.sin(enter * Math.PI * 0.5);
          const ramp = Math.min(1, sp * 1.15);
          const tremor = Math.sin(el * 32.0) * (0.008 + 0.014 * ramp) * env;

          if (weaponTypeId === 'sword_shield' && this._chargeHand === 'left') {
            // 검방패(방패 스킬): 왼손 방패에 빛을 응축하며 몸을 낮춰 돌진 준비
            cloned.position.set(0, (-0.08 - 0.03 * ramp) * env, -0.09 * env);
            cloned.rotation.y = -0.36 * env;
            applyProceduralBoneDelta(bones.spine_01, (0.20 + tremor) * env, -0.32 * env, -0.05 * env);
            applyProceduralBoneDelta(bones.spine_02, 0.14 * env, -0.28 * env, 0);
            applyProceduralBoneDelta(bones.head, -0.18 * env, 0.36 * env, 0);
            applyProceduralBoneDelta(bones.upperarm_l, (-0.86 + tremor) * env, 0.82 * env, 0.48 * env);
            applyProceduralBoneDelta(bones.lowerarm_l, -0.22 * env, 0.28 * env, 0.36 * env);
            applyProceduralBoneDelta(bones.upperarm_r, 0.36 * env, -0.44 * env, -0.30 * env);
          } else if (weaponTypeId === 'dual_blades') {
            // 이도류: 양손 쌍검이 강렬하게 빛나며 낮게 웅크린 SAO 이도류 발도 자세
            cloned.position.set(0, (-0.10 - 0.04 * ramp) * env, -0.08 * env);
            cloned.rotation.y = 0;
            applyProceduralBoneDelta(bones.spine_01, (0.24 + tremor) * env, 0, 0);
            applyProceduralBoneDelta(bones.spine_02, 0.16 * env, 0, 0);
            applyProceduralBoneDelta(bones.head, -0.24 * env, 0, 0);
            applyProceduralBoneDelta(bones.upperarm_r, (-0.52 + tremor) * env, -0.58 * env, -0.68 * env);
            applyProceduralBoneDelta(bones.lowerarm_r, -0.32 * env, 0.12 * env, -0.28 * env);
            applyProceduralBoneDelta(bones.upperarm_l, (-0.52 - tremor) * env, 0.58 * env, 0.68 * env);
            applyProceduralBoneDelta(bones.lowerarm_l, -0.32 * env, -0.12 * env, 0.28 * env);
          } else if (weaponTypeId === 'greatsword') {
            // 대검: 빛나는 대검을 우측 뒤로 힘껏 들어올려 에너지를 모으는 준비 자세
            cloned.position.set(0, (-0.08 - 0.03 * ramp) * env, -0.10 * env);
            cloned.rotation.y = 0.42 * env;
            applyProceduralBoneDelta(bones.spine_01, (0.16 + tremor) * env, 0.36 * env, 0.08 * env);
            applyProceduralBoneDelta(bones.spine_02, 0.12 * env, 0.34 * env, 0.06 * env);
            applyProceduralBoneDelta(bones.head, -0.16 * env, -0.42 * env, 0);
            applyProceduralBoneDelta(bones.upperarm_r, (-1.42 + tremor) * env, -0.35 * env, -0.45 * env);
            applyProceduralBoneDelta(bones.lowerarm_r, -0.42 * env, 0.18 * env, -0.22 * env);
            applyProceduralBoneDelta(bones.upperarm_l, -0.78 * env, 0.65 * env, 0.42 * env);
          } else {
            // 한손검 · 레이피어 · 단검 · 검방패(검 스킬): 오른손 검이 빛나며 SAO 소드 스킬 준비 자세
            cloned.position.set(0, (-0.08 - 0.03 * ramp) * env, -0.09 * env);
            cloned.rotation.y = 0.34 * env;
            applyProceduralBoneDelta(bones.spine_01, (0.18 + tremor) * env, 0.30 * env, 0.06 * env);
            applyProceduralBoneDelta(bones.spine_02, 0.12 * env, 0.28 * env, 0.04 * env);
            applyProceduralBoneDelta(bones.head, -0.18 * env, -0.36 * env, 0);
            applyProceduralBoneDelta(bones.upperarm_r, (-0.72 + tremor) * env, -0.52 * env, -0.58 * env);
            applyProceduralBoneDelta(bones.lowerarm_r, -0.34 * env, 0.22 * env, 0.24 * env);
            applyProceduralBoneDelta(bones.hand_r, -0.22 * env, 0.16 * env, 0.12 * env);
            applyProceduralBoneDelta(bones.upperarm_l, -0.26 * env, 0.46 * env, 0.42 * env);
          }
        } else if (activeSkillId === 'vertical_arc') {
          // v21.29 Vertical Arc: Clean 2-Stroke V-Slash ONLY (0.82s total, zero extra fidget/accumulation!)
          // 0.00..0.13s (sp 0.00..0.16): Raise glowing right sword to High-Right (Pose A)
          // 0.13..0.34s (sp 0.16..0.41): Stroke 1 (\) Downward Diagonal Slash -> Low-Center (Pose A -> Pose B)
          // 0.34..0.47s (sp 0.41..0.57): Clean Hold at V Vertex (Pose B — zero jitter while Stroke 1 glows!)
          // 0.47..0.68s (sp 0.57..0.83): Stroke 2 (/) Upward Diagonal Uppercut -> High-Left (Pose B -> Pose C)
          // 0.68..0.82s (sp 0.83..1.00): Clean Return to Idle (Pose C -> Idle)
          const lerp3 = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
          const Z0 = [0, 0, 0];
          const pA = {
            s1: [-0.10, -0.34, -0.06], s2: [-0.10, -0.36, -0.06], hd: [0.04, 0.22, 0],
            ur: [-1.60, 0.86, 0.92],   lr: [-0.56, -0.19, 0.43],  hr: [-0.80, 0.06, 0],
            ul: [0.18, 0.24, 0.20],    pz: -0.03
          };
          const pB = {
            s1: [0.26, 0.32, 0.08],    s2: [0.22, 0.36, 0.08],    hd: [-0.18, -0.24, 0],
            ur: [-0.99, 0.23, 0.51],   lr: [0.02, -0.18, 0.54],   hr: [-0.76, 0.27, 0],
            ul: [0.30, -0.34, 0.28],   pz: 0.18
          };
          const pC = {
            s1: [-0.14, 0.56, -0.08],  s2: [-0.16, 0.60, -0.08],  hd: [0.05, -0.32, 0],
            ur: [-1.38, 0.64, 0.62],   lr: [-0.24, -0.16, 0.32],  hr: [-0.70, 0.06, 0],
            ul: [0.24, -0.48, 0.32],   pz: 0.20
          };

          let cur;
          if (sp < 0.16) {
            const t = Math.sin((sp / 0.16) * Math.PI * 0.5);
            cur = {
              s1: lerp3(Z0, pA.s1, t), s2: lerp3(Z0, pA.s2, t), hd: lerp3(Z0, pA.hd, t),
              ur: lerp3(Z0, pA.ur, t), lr: lerp3(Z0, pA.lr, t), hr: lerp3(Z0, pA.hr, t),
              ul: lerp3(Z0, pA.ul, t), pz: pA.pz * t
            };
          } else if (sp < 0.41) {
            const raw = (sp - 0.16) / 0.25;
            const t = 1 - Math.pow(1 - raw, 2.2);
            cur = {
              s1: lerp3(pA.s1, pB.s1, t), s2: lerp3(pA.s2, pB.s2, t), hd: lerp3(pA.hd, pB.hd, t),
              ur: lerp3(pA.ur, pB.ur, t), lr: lerp3(pA.lr, pB.lr, t), hr: lerp3(pA.hr, pB.hr, t),
              ul: lerp3(pA.ul, pB.ul, t), pz: pA.pz + (pB.pz - pA.pz) * t
            };
          } else if (sp < 0.57) {
            cur = pB;
          } else if (sp < 0.83) {
            const raw = (sp - 0.57) / 0.26;
            const t = 1 - Math.pow(1 - raw, 2.1);
            cur = {
              s1: lerp3(pB.s1, pC.s1, t), s2: lerp3(pB.s2, pC.s2, t), hd: lerp3(pB.hd, pC.hd, t),
              ur: lerp3(pB.ur, pC.ur, t), lr: lerp3(pB.lr, pC.lr, t), hr: lerp3(pB.hr, pC.hr, t),
              ul: lerp3(pB.ul, pC.ul, t), pz: pB.pz + (pC.pz - pB.pz) * t
            };
          } else {
            const raw = (sp - 0.83) / 0.17;
            const t = 1 - raw * raw;
            cur = {
              s1: lerp3(Z0, pC.s1, t), s2: lerp3(Z0, pC.s2, t), hd: lerp3(Z0, pC.hd, t),
              ur: lerp3(Z0, pC.ur, t), lr: lerp3(Z0, pC.lr, t), hr: lerp3(Z0, pC.hr, t),
              ul: lerp3(Z0, pC.ul, t), pz: pC.pz * t
            };
          }

          cloned.position.y = 0;
          cloned.position.z = cur.pz;
          applyProceduralBoneDelta(bones.spine_01, cur.s1[0], cur.s1[1], cur.s1[2]);
          applyProceduralBoneDelta(bones.spine_02, cur.s2[0], cur.s2[1], cur.s2[2]);
          applyProceduralBoneDelta(bones.head, cur.hd[0], cur.hd[1], cur.hd[2]);
          applyProceduralBoneDelta(bones.upperarm_r, cur.ur[0], cur.ur[1], cur.ur[2]);
          applyProceduralBoneDelta(bones.lowerarm_r, cur.lr[0], cur.lr[1], cur.lr[2]);
          applyProceduralBoneDelta(bones.hand_r, cur.hr[0], cur.hr[1], cur.hr[2]);
          applyProceduralBoneDelta(bones.upperarm_l, cur.ul[0], cur.ul[1], cur.ul[2]);
        } else if (activeSkillId === 'horizontal_square') {
          // v21.32 SAO Horizontal Square: High-Impact Late-Game 4-Stroke Wide Dash & Snap-Back Motion (1.18s)
          // Each stroke lunges FAR forward (+2.85~3.55m) with wide lateral sweep (±0.95m),
          // full body yaw twist, aerodynamic sprint lean, and snappy recoil back to start!
          const lerp3 = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
          const blendPose = (pa, pb, t) => ({
            s1: lerp3(pa.s1, pb.s1, t), s2: lerp3(pa.s2, pb.s2, t), hd: lerp3(pa.hd, pb.hd, t),
            ur: lerp3(pa.ur, pb.ur, t), lr: lerp3(pa.lr, pb.lr, t), hr: lerp3(pa.hr, pb.hr, t),
            ul: lerp3(pa.ul, pb.ul, t)
          });
          const pZ = {
            s1: [0, 0, 0], s2: [0, 0, 0], hd: [0, 0, 0],
            ur: [0, 0, 0], lr: [0, 0, 0], hr: [0, 0, 0], ul: [0, 0, 0]
          };
          const pR = {
            s1: [0.08, -0.56, -0.08], s2: [0.08, -0.60, -0.08], hd: [-0.04, 0.42, 0],
            ur: [-1.30, 0.56, 0.78],  lr: [-0.32, -0.20, 0.50], hr: [-0.78, 0.14, 0],
            ul: [0.24, 0.34, 0.28]
          };
          const pT = {
            s1: [-0.18, 0.12, -0.05], s2: [-0.20, 0.14, -0.05], hd: [0.08, -0.08, 0],
            ur: [-1.58, 0.84, 0.82],  lr: [-0.46, -0.20, 0.40], hr: [-0.76, 0.08, 0],
            ul: [0.26, -0.16, 0.30]
          };
          const pL = {
            s1: [0.12, 0.72, 0.08],   s2: [0.10, 0.76, 0.08],   hd: [-0.06, -0.48, 0],
            ur: [-1.22, 0.48, 0.62],  lr: [-0.12, -0.18, 0.44], hr: [-0.74, 0.20, 0],
            ul: [0.32, -0.54, 0.36]
          };
          const pB = {
            s1: [0.30, 0.28, 0.09],   s2: [0.26, 0.32, 0.09],   hd: [-0.20, -0.24, 0],
            ur: [-1.02, 0.25, 0.54],  lr: [0.04, -0.20, 0.56],  hr: [-0.78, 0.28, 0],
            ul: [0.36, -0.34, 0.32]
          };

          const snap = (u) => {
            const c = Math.min(1, u / 0.72);
            return 1 - Math.pow(1 - c, 2.4);
          };
          // Explosive forward dash (0..0.46) -> fast whip-back to base (0.46..1.00)
          const dartCurve = (u) => {
            if (u <= 0.46) {
              const k = u / 0.46;
              return 1 - Math.pow(1 - k, 2.4);
            }
            const k = (u - 0.46) / 0.54;
            return Math.pow(Math.cos(k * Math.PI * 0.5), 1.35);
          };

          let cur;
          let bodyX = 0;
          let bodyY = 0;
          let bodyZ = 0;
          let bodyYaw = 0;
          let dartAmt = 0;

          if (sp < 0.08) {
            // Beat 0 (0.00..0.09s): Deep coiled crouch-back before 1st explosive surge
            const w = Math.sin((sp / 0.08) * Math.PI * 0.5);
            cur = blendPose(pZ, pR, w);
            bodyZ = -0.38 * w;
            bodyY = -0.10 * w;
            bodyYaw = -0.26 * w;
          } else if (sp < 0.28) {
            // Beat 1 (0.09..0.33s): Stroke 1 (R -> T) Huge +2.85m diagonal forward lunge!
            const u = (sp - 0.08) / 0.20;
            cur = blendPose(pR, pT, snap(u));
            dartAmt = dartCurve(u);
            bodyZ = -0.24 * (1 - dartAmt) + 2.85 * dartAmt;
            bodyX = (-0.88 + 1.05 * u) * dartAmt;
            bodyY = -0.12 * dartAmt + Math.sin(u * Math.PI) * 0.14;
            bodyYaw = (-0.36 + 0.52 * u) * dartAmt;
          } else if (sp < 0.48) {
            // Beat 2 (0.33..0.57s): Stroke 2 (T -> L) Huge +3.05m sweeping forward lunge!
            const u = (sp - 0.28) / 0.20;
            cur = blendPose(pT, pL, snap(u));
            dartAmt = dartCurve(u);
            bodyZ = -0.20 * (1 - dartAmt) + 3.05 * dartAmt;
            bodyX = (0.12 + 0.85 * u) * dartAmt;
            bodyY = -0.12 * dartAmt + Math.sin(u * Math.PI) * 0.14;
            bodyYaw = (0.14 + 0.34 * u) * dartAmt;
          } else if (sp < 0.68) {
            // Beat 3 (0.57..0.80s): Stroke 3 (L -> B) Huge +3.15m low sweeping lunge!
            const u = (sp - 0.48) / 0.20;
            cur = blendPose(pL, pB, snap(u));
            dartAmt = dartCurve(u);
            bodyZ = -0.20 * (1 - dartAmt) + 3.15 * dartAmt;
            bodyX = (0.92 - 1.05 * u) * dartAmt;
            bodyY = -0.15 * dartAmt;
            bodyYaw = (0.38 - 0.48 * u) * dartAmt;
          } else if (sp < 0.88) {
            // Beat 4 (0.80..1.04s): Stroke 4 (B -> R) Colossal +3.55m finishing surge + backstep recoil!
            const u = (sp - 0.68) / 0.20;
            cur = blendPose(pB, pR, snap(u));
            dartAmt = dartCurve(u);
            bodyZ = -0.36 * (1 - dartAmt) + 3.55 * dartAmt;
            bodyX = (-0.12 - 0.82 * u) * dartAmt;
            bodyY = Math.sin(u * Math.PI) * 0.28 - 0.08 * dartAmt;
            bodyYaw = (-0.12 - 0.36 * u) * dartAmt;
          } else {
            // Beat 5 (1.04..1.18s): Dramatic backstep landing recoil -> Idle as 4-way # square detonates!
            const raw = (sp - 0.88) / 0.12;
            const r = 1 - raw * raw;
            cur = blendPose(pZ, pR, r);
            bodyZ = -0.34 * r;
            bodyY = -0.06 * r;
            bodyYaw = -0.20 * r;
          }

          cloned.position.x = bodyX;
          cloned.position.y = bodyY;
          cloned.position.z = bodyZ;
          cloned.rotation.y = bodyYaw;
          const lean1 = 0.34 * dartAmt;
          const lean2 = 0.22 * dartAmt;
          applyProceduralBoneDelta(bones.spine_01, cur.s1[0] + lean1, cur.s1[1], cur.s1[2]);
          applyProceduralBoneDelta(bones.spine_02, cur.s2[0] + lean2, cur.s2[1], cur.s2[2]);
          applyProceduralBoneDelta(bones.head, cur.hd[0] - 0.34 * dartAmt, cur.hd[1], cur.hd[2]);
          applyProceduralBoneDelta(bones.upperarm_r, cur.ur[0], cur.ur[1], cur.ur[2]);
          applyProceduralBoneDelta(bones.lowerarm_r, cur.lr[0], cur.lr[1], cur.lr[2]);
          applyProceduralBoneDelta(bones.hand_r, cur.hr[0], cur.hr[1], cur.hr[2]);
          applyProceduralBoneDelta(bones.upperarm_l, cur.ul[0] + 0.24 * dartAmt, cur.ul[1], cur.ul[2]);
        } else if (activeSkillId === 'howl') {
          // v21.36 검방패 2번 [하울 (Howl)]: 방패를 높이 들고 기합을 내지르는 탱커 어그로 도발 모션 (0.92s)
          const lerp3 = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
          const blendPose = (pa, pb, t) => ({
            s1: lerp3(pa.s1, pb.s1, t), s2: lerp3(pa.s2, pb.s2, t), hd: lerp3(pa.hd, pb.hd, t),
            ur: lerp3(pa.ur, pb.ur, t), lr: lerp3(pa.lr, pb.lr, t), hr: lerp3(pa.hr, pb.hr, t),
            ul: lerp3(pa.ul, pb.ul, t)
          });
          const pZ = {
            s1: [0, 0, 0], s2: [0, 0, 0], hd: [0, 0, 0],
            ur: [0, 0, 0], lr: [0, 0, 0], hr: [0, 0, 0], ul: [0, 0, 0]
          };
          // Coiled breath gather (자세를 낮추고 방패를 가슴 쪽으로 모아 기합 준비)
          const pCoil = {
            s1: [0.22, -0.14, 0],      s2: [0.20, -0.16, 0],      hd: [0.24, 0.08, 0],
            ur: [0.22, -0.20, -0.18],  lr: [0.16, 0, 0.14],       hr: [0, 0, 0],
            ul: [0.18, 0.34, 0.20]
          };
          // Shield-Raised Warcry Roar (왼손 방패를 높이 치켜들고 가슴을 활짝 열어 포효! 오른손 검은 뒤로 고정)
          const pRoar = {
            s1: [-0.22, -0.26, -0.06], s2: [-0.24, -0.28, -0.06], hd: [-0.32, 0.14, 0],
            ur: [0.40, -0.44, -0.34],  lr: [0.12, 0, 0.16],       hr: [0.10, 0, 0],
            ul: [-1.08, 0.66, 0.44]
          };

          let cur;
          let bodyY = 0, bodyZ = 0, bodyYaw = 0;

          if (sp < 0.22) {
            // Beat 0 (0.00..0.20s): 낮게 웅크리며 기합 모으기
            const w = Math.sin((sp / 0.22) * Math.PI * 0.5);
            cur = blendPose(pZ, pCoil, w);
            bodyY = -0.10 * w;
            bodyZ = -0.14 * w;
            bodyYaw = -0.12 * w;
          } else if (sp < 0.46) {
            // Beat 1 (0.20..0.42s): 방패를 높이 들며 포효 폭발!
            const raw = (sp - 0.22) / 0.24;
            const s = 1 - Math.pow(1 - raw, 2.4);
            cur = blendPose(pCoil, pRoar, s);
            bodyY = -0.10 + 0.16 * s;
            bodyZ = -0.14 + 0.38 * s;
            bodyYaw = -0.12 - 0.16 * s;
          } else if (sp < 0.78) {
            // Beat 2 (0.42..0.72s): 방패 치켜든 채 기합 유지 (미세한 포효 떨림)
            const u = (sp - 0.46) / 0.32;
            const vib = Math.sin(u * Math.PI * 10) * 0.018 * (1 - u * 0.5);
            cur = pRoar;
            bodyY = 0.06 + Math.abs(vib) * 0.6;
            bodyZ = 0.24 + vib;
            bodyYaw = -0.28 + vib * 1.4;
          } else {
            // Beat 3 (0.72..0.92s): 깔끔하게 방패 가드 자세로 복귀
            const raw = (sp - 0.78) / 0.22;
            const r = 1 - raw * raw;
            cur = blendPose(pZ, pRoar, r);
            bodyY = 0.06 * r;
            bodyZ = 0.24 * r;
            bodyYaw = -0.28 * r;
          }

          cloned.position.x = 0;
          cloned.position.y = bodyY;
          cloned.position.z = bodyZ;
          cloned.rotation.y = bodyYaw;
          applyProceduralBoneDelta(bones.spine_01, cur.s1[0], cur.s1[1], cur.s1[2]);
          applyProceduralBoneDelta(bones.spine_02, cur.s2[0], cur.s2[1], cur.s2[2]);
          applyProceduralBoneDelta(bones.head, cur.hd[0], cur.hd[1], cur.hd[2]);
          applyProceduralBoneDelta(bones.upperarm_r, cur.ur[0], cur.ur[1], cur.ur[2]);
          applyProceduralBoneDelta(bones.lowerarm_r, cur.lr[0], cur.lr[1], cur.lr[2]);
          applyProceduralBoneDelta(bones.hand_r, cur.hr[0], cur.hr[1], cur.hr[2]);
          applyProceduralBoneDelta(bones.upperarm_l, cur.ul[0], cur.ul[1], cur.ul[2]);
        } else if (activeSkillId === 'sunlight_slant') {
          // v21.35 검방패 2번 [선라이트 슬랜트 (Sunlight Slant)]:
          // 노란 검광이 점화된 오른손 검으로 몸을 살짝 돌려 우상단 -> 좌하단으로 강하게 사선 베기! (0.80s)
          const lerp3 = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
          const blendPose = (pa, pb, t) => ({
            s1: lerp3(pa.s1, pb.s1, t), s2: lerp3(pa.s2, pb.s2, t), hd: lerp3(pa.hd, pb.hd, t),
            ur: lerp3(pa.ur, pb.ur, t), lr: lerp3(pa.lr, pb.lr, t), hr: lerp3(pa.hr, pb.hr, t),
            ul: lerp3(pa.ul, pb.ul, t)
          });
          const pZ = {
            s1: [0, 0, 0], s2: [0, 0, 0], hd: [0, 0, 0],
            ur: [0, 0, 0], lr: [0, 0, 0], hr: [0, 0, 0], ul: [0, 0, 0]
          };
          // High-Right Coiled Windup (몸을 우측으로 살짝 비틀고 오른손 검을 오른쪽 위로 치켜듦, 왼손 방패는 단단히 고정)
          const pRU = {
            s1: [-0.14, -0.44, -0.09], s2: [-0.14, -0.48, -0.09], hd: [0.05, 0.34, 0],
            ur: [-1.54, 0.86, 0.88],   lr: [-0.52, -0.18, 0.40],  hr: [-0.76, 0.06, 0],
            ul: [0.10, 0.24, 0.16]
          };
          // Low-Left Heavy Follow-Through (몸을 좌측으로 강하게 비틀며 오른손 검을 왼쪽 아래로 끝까지 내려그음!)
          const pLL = {
            s1: [0.34, 0.56, 0.12],    s2: [0.28, 0.60, 0.12],    hd: [-0.22, -0.38, 0],
            ur: [-0.82, 0.16, 0.44],   lr: [0.08, -0.16, 0.54],   hr: [-0.74, 0.26, 0],
            ul: [0.28, -0.34, 0.28]
          };

          let cur;
          let bodyX = 0, bodyY = 0, bodyZ = 0, bodyYaw = 0;

          if (sp < 0.275) {
            // Beat 0 (0.00..0.22s): 몸을 오른쪽으로 살짝 돌리며 검에 노란 기운 응축 (Idle -> pRU)
            const w = Math.sin((sp / 0.275) * Math.PI * 0.5);
            cur = blendPose(pZ, pRU, w);
            bodyZ = -0.24 * w;
            bodyX = -0.14 * w;
            bodyY = -0.05 * w;
            bodyYaw = -0.48 * w;
          } else if (sp < 0.55) {
            // Beat 1 (0.22..0.44s): 몸을 강하게 돌리며 전방으로 치고 나가 우상단 -> 좌하단 사선 베기! (pRU -> pLL)
            const raw = (sp - 0.275) / 0.275;
            const s = 1 - Math.pow(1 - raw, 2.5);
            cur = blendPose(pRU, pLL, s);
            bodyZ = -0.24 + 1.68 * s;
            bodyX = -0.14 + 0.48 * s;
            bodyY = -0.05 + Math.sin(raw * Math.PI) * 0.16 - 0.08 * s;
            bodyYaw = -0.48 + 1.12 * s;
          } else if (sp < 0.75) {
            // Beat 2 (0.44..0.60s): 묵직한 단타 절단 팔로우스루 정지 (pLL)
            const settle = Math.sin(((sp - 0.55) / 0.20) * Math.PI) * 0.04;
            cur = pLL;
            bodyZ = 1.44 + settle;
            bodyX = 0.34;
            bodyY = -0.13 - settle * 0.5;
            bodyYaw = 0.64;
          } else {
            // Beat 3 (0.60..0.80s): 깔끔하게 방패 가드 자세로 복귀 (pLL -> Idle)
            const raw = (sp - 0.75) / 0.25;
            const r = 1 - raw * raw;
            cur = blendPose(pZ, pLL, r);
            bodyZ = 1.44 * r;
            bodyX = 0.34 * r;
            bodyY = -0.13 * r;
            bodyYaw = 0.64 * r;
          }

          cloned.position.x = bodyX;
          cloned.position.y = bodyY;
          cloned.position.z = bodyZ;
          cloned.rotation.y = bodyYaw;
          applyProceduralBoneDelta(bones.spine_01, cur.s1[0], cur.s1[1], cur.s1[2]);
          applyProceduralBoneDelta(bones.spine_02, cur.s2[0], cur.s2[1], cur.s2[2]);
          applyProceduralBoneDelta(bones.head, cur.hd[0], cur.hd[1], cur.hd[2]);
          applyProceduralBoneDelta(bones.upperarm_r, cur.ur[0], cur.ur[1], cur.ur[2]);
          applyProceduralBoneDelta(bones.lowerarm_r, cur.lr[0], cur.lr[1], cur.lr[2]);
          applyProceduralBoneDelta(bones.hand_r, cur.hr[0], cur.hr[1], cur.hr[2]);
          applyProceduralBoneDelta(bones.upperarm_l, cur.ul[0], cur.ul[1], cur.ul[2]);
        } else if (activeSkillId === 'shield_bash') {
          // v21.44 검방패 1번 [실드 배시 (Shield Bash)]: 왼손 방패만 빛나며 강하게 몸을 실어 밀어치는 전용 방패 돌진 모션 (0.72s)
          const lerp3 = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
          const blendP = (pa, pb, t) => ({
            s1: lerp3(pa.s1, pb.s1, t), s2: lerp3(pa.s2, pb.s2, t), hd: lerp3(pa.hd, pb.hd, t),
            ur: lerp3(pa.ur, pb.ur, t), lr: lerp3(pa.lr, pb.lr, t),
            ul: lerp3(pa.ul, pb.ul, t), ll: lerp3(pa.ll, pb.ll, t)
          });
          const pZ = { s1:[0,0,0], s2:[0,0,0], hd:[0,0,0], ur:[0,0,0], lr:[0,0,0], ul:[0,0,0], ll:[0,0,0] };
          // Coiled brace (왼쪽 어깨·방패를 낮게 당겨 힘 모으기)
          const pCoil = {
            s1:[0.24, 0.22, 0.04], s2:[0.20, 0.26, 0.04], hd:[-0.18,-0.18,0],
            ur:[0.30,-0.32,-0.22], lr:[0.14, 0, 0.12],
            ul:[0.16, 0.22, 0.16], ll:[0.22, 0.10, 0.12]
          };
          // Shield Ram Impact (왼쪽 방패를 정면으로 강하게 들이밀며 몸을 실어 가격!)
          const pRam = {
            s1:[0.30,-0.56,-0.08], s2:[0.24,-0.60,-0.08], hd:[-0.22, 0.44,0],
            ur:[0.44,-0.48,-0.38], lr:[0.18,-0.08, 0.14],
            ul:[-0.78, 0.92, 0.46], ll:[-0.14, 0.20, 0.22]
          };

          let cur, by = 0, bz = 0, byaw = 0;
          if (sp < 0.22) {
            const w = Math.sin((sp / 0.22) * Math.PI * 0.5);
            cur = blendP(pZ, pCoil, w);
            bz = -0.28 * w; by = -0.10 * w; byaw = 0.24 * w;
          } else if (sp < 0.56) {
            const u = (sp - 0.22) / 0.34;
            const s = 1 - Math.pow(1 - Math.min(1, u / 0.78), 2.5);
            cur = blendP(pCoil, pRam, s);
            bz = -0.28 + 1.15 * s; by = -0.10 * (1 - s * 0.35); byaw = 0.24 - 0.66 * s;
          } else if (sp < 0.76) {
            cur = pRam; bz = 0.87; by = -0.065; byaw = -0.42;
          } else {
            const r = 1 - Math.pow((sp - 0.76) / 0.24, 1.5);
            cur = blendP(pZ, pRam, r);
            bz = 0.87 * r; by = -0.065 * r; byaw = -0.42 * r;
          }
          cloned.position.set(0, by, bz);
          cloned.rotation.y = byaw;
          applyProceduralBoneDelta(bones.spine_01, cur.s1[0], cur.s1[1], cur.s1[2]);
          applyProceduralBoneDelta(bones.spine_02, cur.s2[0], cur.s2[1], cur.s2[2]);
          applyProceduralBoneDelta(bones.head, cur.hd[0], cur.hd[1], cur.hd[2]);
          applyProceduralBoneDelta(bones.upperarm_r, cur.ur[0], cur.ur[1], cur.ur[2]);
          applyProceduralBoneDelta(bones.lowerarm_r, cur.lr[0], cur.lr[1], cur.lr[2]);
          applyProceduralBoneDelta(bones.upperarm_l, cur.ul[0], cur.ul[1], cur.ul[2]);
          applyProceduralBoneDelta(bones.lowerarm_l, cur.ll[0], cur.ll[1], cur.ll[2]);
        } else if (activeSkillId === 'aegis_counter') {
          // v21.44 검방패 5번 [이지스 카운터 (Aegis Counter)]:
          // ① 0.00..0.38s 황금 이지스 방어 충격파 전개 -> ② 0.38..0.64s 사선 반격 올려베기 -> ③ 0.64..0.92s 백금 관통 반격 찌르기 -> ④ 복귀 (1.12s)
          const lerp3 = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
          const blendP = (pa, pb, t) => ({
            s1: lerp3(pa.s1, pb.s1, t), s2: lerp3(pa.s2, pb.s2, t), hd: lerp3(pa.hd, pb.hd, t),
            ur: lerp3(pa.ur, pb.ur, t), lr: lerp3(pa.lr, pb.lr, t), hr: lerp3(pa.hr, pb.hr, t),
            ul: lerp3(pa.ul, pb.ul, t)
          });
          const pZ     = { s1:[0,0,0], s2:[0,0,0], hd:[0,0,0], ur:[0,0,0], lr:[0,0,0], hr:[0,0,0], ul:[0,0,0] };
          const pGuard = { s1:[0.18,-0.46,-0.06], s2:[0.16,-0.48,-0.06], hd:[-0.12, 0.36,0], ur:[0.26,-0.42,-0.28], lr:[0.12, 0, 0.14], hr:[0,0,0], ul:[-0.84, 0.88, 0.48] };
          const pCutUp = { s1:[-0.16, 0.56,-0.08], s2:[-0.18, 0.60,-0.08], hd:[0.06,-0.34,0], ur:[-1.46, 0.72, 0.66], lr:[-0.28,-0.16, 0.32], hr:[-0.72, 0.06,0], ul:[0.30,-0.46, 0.36] };
          const pLance = { s1:[0.30, 0.32, 0.04], s2:[0.24, 0.38, 0.04], hd:[-0.28,-0.28,0], ur:[-0.98, 0.52, 0.72], lr:[-0.08,-0.14, 0.24], hr:[-0.74, 0.16,0], ul:[0.42,-0.54, 0.44] };
          const snap = (u) => 1 - Math.pow(1 - Math.min(1, u / 0.78), 2.4);

          let cur, bx = 0, by = 0, bz = 0, byaw = 0;
          if (sp < 0.34) {
            // Act 1: Heavy Aegis Shield Guard Stance + Golden Impact Wall
            const u = sp / 0.34;
            const w = u < 0.40 ? Math.sin((u / 0.40) * Math.PI * 0.5) : 1.0;
            cur = blendP(pZ, pGuard, w);
            bz = -0.22 * w + (u > 0.40 ? 0.36 * Math.sin(((u - 0.40) / 0.60) * Math.PI) : 0);
            by = -0.10 * w;
            byaw = -0.34 * w;
          } else if (sp < 0.58) {
            // Act 2: Explosive Counter Diagonal Upward Slash!
            const u = (sp - 0.34) / 0.24;
            const s = snap(u);
            cur = blendP(pGuard, pCutUp, s);
            bz = 1.45 * s; bx = (-0.36 + 0.72 * s); by = Math.sin(u * Math.PI) * 0.22; byaw = -0.34 + 0.82 * s;
          } else if (sp < 0.84) {
            // Act 3: Piercing Golden-White Counter Lance Lunge!
            const u = (sp - 0.58) / 0.26;
            const s = snap(u);
            cur = blendP(pCutUp, pLance, s);
            bz = 1.45 + 1.15 * s; bx = 0.36 * (1 - s); by = -0.08 * s; byaw = 0.48 - 0.32 * s;
          } else {
            const r = 1 - Math.pow((sp - 0.84) / 0.16, 1.5);
            cur = blendP(pZ, pLance, r);
            bz = 2.60 * r; by = -0.08 * r; byaw = 0.16 * r;
          }
          cloned.position.set(bx, by, bz);
          cloned.rotation.y = byaw;
          applyProceduralBoneDelta(bones.spine_01, cur.s1[0], cur.s1[1], cur.s1[2]);
          applyProceduralBoneDelta(bones.spine_02, cur.s2[0], cur.s2[1], cur.s2[2]);
          applyProceduralBoneDelta(bones.head, cur.hd[0], cur.hd[1], cur.hd[2]);
          applyProceduralBoneDelta(bones.upperarm_r, cur.ur[0], cur.ur[1], cur.ur[2]);
          applyProceduralBoneDelta(bones.lowerarm_r, cur.lr[0], cur.lr[1], cur.lr[2]);
          applyProceduralBoneDelta(bones.hand_r, cur.hr[0], cur.hr[1], cur.hr[2]);
          applyProceduralBoneDelta(bones.upperarm_l, cur.ul[0], cur.ul[1], cur.ul[2]);
        } else if (activeSkillId === 'guardian_sanctuary') {
          // v21.37 수호의 성역 전용 모션: 방패를 가슴에 모아 힘을 응축 -> 양팔을 넓게 펼쳐 성역 돔 전개 & 주변 적 날리기!
          const lerp3 = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
          const blendPose = (pa, pb, t) => ({
            s1: lerp3(pa.s1, pb.s1, t), s2: lerp3(pa.s2, pb.s2, t), hd: lerp3(pa.hd, pb.hd, t),
            ur: lerp3(pa.ur, pb.ur, t), lr: lerp3(pa.lr, pb.lr, t), hr: lerp3(pa.hr, pb.hr, t),
            ul: lerp3(pa.ul, pb.ul, t)
          });
          const pZ = { s1:[0,0,0], s2:[0,0,0], hd:[0,0,0], ur:[0,0,0], lr:[0,0,0], hr:[0,0,0], ul:[0,0,0] };
          const pBrace = {
            s1:[0.24, -0.16, 0], s2:[0.20, -0.18, 0], hd:[0.18, 0.10, 0],
            ur:[0.18, -0.22, -0.16], lr:[0.14, 0, 0.12], hr:[0,0,0],
            ul:[0.22, 0.42, 0.24]
          };
          const pExpand = {
            s1:[-0.18, -0.22, -0.04], s2:[-0.20, -0.24, -0.04], hd:[-0.20, 0.14, 0],
            ur:[0.32, -0.52, -0.44], lr:[0.06, 0, 0.12], hr:[0.08, 0, 0],
            ul:[-0.96, 0.78, 0.56]
          };
          let cur, bodyY = 0, bodyZ = 0;
          if (sp < 0.23) {
            const w = Math.sin((sp / 0.23) * Math.PI * 0.5);
            cur = blendPose(pZ, pBrace, w);
            bodyY = -0.12 * w;
            bodyZ = -0.12 * w;
          } else if (sp < 0.48) {
            const raw = (sp - 0.23) / 0.25;
            const s = 1 - Math.pow(1 - raw, 2.5);
            cur = blendPose(pBrace, pExpand, s);
            bodyY = -0.12 + 0.18 * s;
            bodyZ = -0.12 + 0.30 * s;
          } else if (sp < 0.76) {
            cur = pExpand;
            bodyY = 0.06;
            bodyZ = 0.18;
          } else {
            const raw = (sp - 0.76) / 0.24;
            const r = 1 - raw * raw;
            cur = blendPose(pZ, pExpand, r);
            bodyY = 0.06 * r;
            bodyZ = 0.18 * r;
          }
          cloned.position.x = 0;
          cloned.position.y = bodyY;
          cloned.position.z = bodyZ;
          applyProceduralBoneDelta(bones.spine_01, cur.s1[0], cur.s1[1], cur.s1[2]);
          applyProceduralBoneDelta(bones.spine_02, cur.s2[0], cur.s2[1], cur.s2[2]);
          applyProceduralBoneDelta(bones.head, cur.hd[0], cur.hd[1], cur.hd[2]);
          applyProceduralBoneDelta(bones.upperarm_r, cur.ur[0], cur.ur[1], cur.ur[2]);
          applyProceduralBoneDelta(bones.lowerarm_r, cur.lr[0], cur.lr[1], cur.lr[2]);
          applyProceduralBoneDelta(bones.hand_r, cur.hr[0], cur.hr[1], cur.hr[2]);
          applyProceduralBoneDelta(bones.upperarm_l, cur.ul[0], cur.ul[1], cur.ul[2]);

        } else if (activeSkillId === 'vorpal_strike') {
          // v21.33 SAO Sharp Nail (샤프 네일): Crimson 3-Hit Sword Skill Motion (1.04s total)
          // 1격 (Right-Low -> Left-High): 우하단부터 낮게 베어올리기
          // 2격 (Left -> Right):          좌에서 우로 강하게 수평 후려치기
          // 3격 (Right-High -> Left-Low): 우상단에서 좌하단으로 날카롭게 베어내리기
          const lerp3 = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
          const blendPose = (pa, pb, t) => ({
            s1: lerp3(pa.s1, pb.s1, t), s2: lerp3(pa.s2, pb.s2, t), hd: lerp3(pa.hd, pb.hd, t),
            ur: lerp3(pa.ur, pb.ur, t), lr: lerp3(pa.lr, pb.lr, t), hr: lerp3(pa.hr, pb.hr, t),
            ul: lerp3(pa.ul, pb.ul, t)
          });
          const pZ = {
            s1: [0, 0, 0], s2: [0, 0, 0], hd: [0, 0, 0],
            ur: [0, 0, 0], lr: [0, 0, 0], hr: [0, 0, 0], ul: [0, 0, 0]
          };
          // Right-Low (우하단 낮게 웅크린 시작 자세)
          const pRL = {
            s1: [0.32, -0.46, -0.09], s2: [0.28, -0.50, -0.09], hd: [-0.22, 0.36, 0],
            ur: [-0.80, 0.16, 0.44],  lr: [0.10, -0.16, 0.56],  hr: [-0.74, 0.24, 0],
            ul: [0.26, 0.30, 0.24]
          };
          // Left-High (1격 올려베기 끝 자세)
          const pLU = {
            s1: [-0.16, 0.62, -0.08], s2: [-0.18, 0.66, -0.08], hd: [0.06, -0.38, 0],
            ur: [-1.42, 0.68, 0.64],  lr: [-0.26, -0.16, 0.32], hr: [-0.70, 0.06, 0],
            ul: [0.24, -0.52, 0.34]
          };
          // Left-Mid (2격 좌->우 수평 후려치기 시작)
          const pL = {
            s1: [0.12, 0.72, 0.06],   s2: [0.10, 0.76, 0.06],   hd: [-0.06, -0.46, 0],
            ur: [-1.18, 0.46, 0.58],  lr: [-0.10, -0.18, 0.42], hr: [-0.72, 0.18, 0],
            ul: [0.30, -0.54, 0.36]
          };
          // Right-Mid (2격 좌->우 수평 후려치기 끝)
          const pR = {
            s1: [0.10, -0.62, -0.08], s2: [0.08, -0.66, -0.08], hd: [-0.04, 0.44, 0],
            ur: [-1.28, 0.56, 0.76],  lr: [-0.30, -0.20, 0.48], hr: [-0.76, 0.14, 0],
            ul: [0.22, 0.36, 0.26]
          };
          // Right-High (3격 우상단 치켜들기)
          const pRU = {
            s1: [-0.14, -0.44, -0.08], s2: [-0.14, -0.48, -0.08], hd: [0.06, 0.30, 0],
            ur: [-1.62, 0.88, 0.94],   lr: [-0.58, -0.20, 0.44],  hr: [-0.80, 0.06, 0],
            ul: [0.22, 0.30, 0.24]
          };
          // Left-Low (3격 좌하단 날카로운 베어내리기 피니시)
          const pLL = {
            s1: [0.36, 0.58, 0.12],   s2: [0.30, 0.62, 0.12],   hd: [-0.24, -0.40, 0],
            ur: [-0.86, 0.18, 0.46],  lr: [0.08, -0.18, 0.56],  hr: [-0.76, 0.28, 0],
            ul: [0.34, -0.46, 0.34]
          };

          const snap = (u) => {
            const c = Math.min(1, u / 0.76);
            return 1 - Math.pow(1 - c, 2.35);
          };
          const lungeCurve = (u) => {
            if (u <= 0.48) return 1 - Math.pow(1 - u / 0.48, 2.3);
            return Math.pow(Math.cos(((u - 0.48) / 0.52) * Math.PI * 0.5), 1.3);
          };

          let cur;
          let bodyX = 0, bodyY = 0, bodyZ = 0, bodyYaw = 0, lungeAmt = 0;

          if (sp < 0.105) {
            // Beat 0 (0.00..0.11s): Low coiled crouch on right side
            const w = Math.sin((sp / 0.105) * Math.PI * 0.5);
            cur = blendPose(pZ, pRL, w);
            bodyZ = -0.32 * w;
            bodyY = -0.14 * w;
            bodyYaw = -0.32 * w;
          } else if (sp < 0.365) {
            // Beat 1 (0.11..0.38s): 1st Strike — Low diagonal upward slash (Right-Low -> Left-High)
            const u = (sp - 0.105) / 0.260;
            cur = blendPose(pRL, pLU, snap(u));
            lungeAmt = lungeCurve(u);
            bodyZ = -0.22 * (1 - lungeAmt) + 1.65 * lungeAmt;
            bodyX = (-0.52 + 0.95 * u) * lungeAmt;
            bodyY = (-0.12 + 0.24 * Math.sin(u * Math.PI)) * lungeAmt;
            bodyYaw = (-0.34 + 0.72 * snap(u)) * lungeAmt;
          } else if (sp < 0.635) {
            // Beat 2 (0.38..0.66s): 2nd Strike — Ferocious Left -> Right horizontal whip slash!
            const u = (sp - 0.365) / 0.270;
            cur = u < 0.14
              ? blendPose(pLU, pL, u / 0.14)
              : blendPose(pL, pR, snap((u - 0.14) / 0.86));
            lungeAmt = lungeCurve(u);
            bodyZ = -0.16 * (1 - lungeAmt) + 1.95 * lungeAmt;
            bodyX = (0.62 - 1.24 * snap(u)) * lungeAmt;
            bodyY = -0.10 * lungeAmt;
            bodyYaw = (0.42 - 0.94 * snap(u)) * lungeAmt;
          } else if (sp < 0.895) {
            // Beat 3 (0.66..0.93s): 3rd Strike — High-Right -> Left-Low razor downward cleave finisher!
            const u = (sp - 0.635) / 0.260;
            cur = u < 0.18
              ? blendPose(pR, pRU, u / 0.18)
              : blendPose(pRU, pLL, snap((u - 0.18) / 0.82));
            lungeAmt = lungeCurve(u);
            bodyZ = -0.24 * (1 - lungeAmt) + 2.55 * lungeAmt;
            bodyX = (-0.58 + 1.12 * snap(u)) * lungeAmt;
            bodyY = u < 0.35
              ? Math.sin((u / 0.35) * Math.PI * 0.5) * 0.26
              : (0.26 * (1 - (u - 0.35) / 0.65) - 0.14 * lungeAmt);
            bodyYaw = (-0.42 + 0.88 * snap(u)) * lungeAmt;
          } else {
            // Beat 4 (0.93..1.04s): Crisp recovery back to Idle_Sword
            const raw = (sp - 0.895) / 0.105;
            const r = 1 - raw * raw;
            cur = blendPose(pZ, pLL, r);
            bodyZ = -0.16 * r;
            bodyY = -0.06 * r;
            bodyYaw = 0.16 * r;
          }

          cloned.position.x = bodyX;
          cloned.position.y = bodyY;
          cloned.position.z = bodyZ;
          cloned.rotation.y = bodyYaw;
          applyProceduralBoneDelta(bones.spine_01, cur.s1[0] + 0.20 * lungeAmt, cur.s1[1], cur.s1[2]);
          applyProceduralBoneDelta(bones.spine_02, cur.s2[0] + 0.14 * lungeAmt, cur.s2[1], cur.s2[2]);
          applyProceduralBoneDelta(bones.head, cur.hd[0] - 0.20 * lungeAmt, cur.hd[1], cur.hd[2]);
          applyProceduralBoneDelta(bones.upperarm_r, cur.ur[0], cur.ur[1], cur.ur[2]);
          applyProceduralBoneDelta(bones.lowerarm_r, cur.lr[0], cur.lr[1], cur.lr[2]);
          applyProceduralBoneDelta(bones.hand_r, cur.hr[0], cur.hr[1], cur.hr[2]);
          applyProceduralBoneDelta(bones.upperarm_l, cur.ul[0] + 0.18 * lungeAmt, cur.ul[1], cur.ul[2]);
        } else if (activeSkillId === 'luminous_sting') {
          // v21.41 레이피어 4번 [루미너스 스팅 (Luminous Sting)]:
          // ① 0.00..0.34s: 살짝 뒤로 빠지며(-0.68m) 낮게 웅크려 기 응축!
          // ② 0.34..1.38s: 내장 찌르기(Spear_Thrust) 10회 초고속 연속 재생(0.104s × 10) + 전진 펜싱 스텝!
          // ③ 1.38..1.52s: 깔끔한 제자리 복귀
          const el = sp * this.actionDuration;

          if (el < 0.34) {
            // Act 1: Backstep + coiled fencing charge posture
            const w = Math.sin(Math.min(1, el / 0.24) * Math.PI * 0.5);
            const vib = el > 0.18 ? Math.sin((el - 0.18) * 65) * 0.015 : 0;
            cloned.position.z = -0.68 * w + vib;
            cloned.position.x = -0.10 * w;
            cloned.position.y = -0.11 * w;
            cloned.rotation.y = -0.28 * w;
            applyProceduralBoneDelta(bones.spine_01, 0.24 * w, -0.34 * w, -0.05 * w);
            applyProceduralBoneDelta(bones.spine_02, 0.18 * w, -0.36 * w, -0.05 * w);
            applyProceduralBoneDelta(bones.head, -0.22 * w, 0.38 * w, 0);
            applyProceduralBoneDelta(bones.upperarm_r, -0.38 * w, -0.24 * w, 0.18 * w);
            applyProceduralBoneDelta(bones.lowerarm_r, 0.42 * w, 0.12 * w, 0.32 * w);
            applyProceduralBoneDelta(bones.upperarm_l, -0.28 * w, 0.52 * w, 0.24 * w);
          } else if (el < 1.38) {
            // Act 2: Trigger real 10x rapid Spear_Thrust clip seamlessly!
            if (luminousStingPhase === 0) {
              luminousStingPhase = 1;
              isProceduralSkill = false;
              restoreProceduralBones();
              playOneShot(['spear_thrust', 'sword_attack'], 1.04, false, {
                splittable: false,
                minSpeed: 1.0,
                maxSpeed: 36.0,
                repeatCount: 10
              });
            }
            const tRel = el - 0.34;
            const seg = (tRel / 1.04) * 10;
            const idx = Math.min(9, Math.floor(seg));
            const u = seg - idx;
            const pulse = Math.sin(u * Math.PI);
            // Smooth rapid forward surge from -0.68m -> +1.45m, climaxing at +2.15m on 10th thrust!
            const surge = Math.min(1, tRel / 0.18);
            const baseZ = -0.68 * (1 - surge) + (0.48 + idx * 0.115) * surge;
            const boost = idx === 9 ? 0.72 : 0.36;
            const sidePattern = [-0.18, 0.18, -0.22, 0.22, -0.14, 0.14, -0.20, 0.20, -0.12, 0.0];
            const yawPattern  = [-0.12, 0.12, -0.14, 0.14, -0.09, 0.09, -0.13, 0.13, -0.08, 0.0];
            cloned.position.z = baseZ + boost * pulse;
            cloned.position.x = sidePattern[idx] * (0.35 + 0.65 * pulse);
            cloned.position.y = -0.07 * pulse;
            cloned.rotation.y = yawPattern[idx] * pulse;
          } else {
            // Act 3: Crisp backstep return to origin
            const raw = (el - 1.38) / 0.14;
            const r = 1 - raw * raw;
            cloned.position.z = 1.52 * r;
            cloned.position.x = 0;
            cloned.position.y = Math.sin(raw * Math.PI) * 0.10;
            cloned.rotation.y = 0;
          }
        } else if (activeSkillId === 'quadruple_pain') {
          // v21.38 Quadruple Pain: 4x consecutive Spear_Thrust clip + crisp fencing step-in footwork per thrust!
          const seg = sp * 4;
          const idx = Math.min(3, Math.floor(seg));
          const u = seg - idx;
          const pulse = Math.sin(u * Math.PI);
          const sideTargets = [-0.20, 0.20, -0.15, 0.0];
          const yawTargets  = [-0.14, 0.14, -0.10, 0.0];
          const baseFwd     = [0.22, 0.44, 0.68, 0.96];
          const thrustBoost = idx === 3 ? 0.72 : 0.44;
          cloned.position.z = baseFwd[idx] + thrustBoost * pulse;
          cloned.position.x = sideTargets[idx] * (0.35 + 0.65 * pulse);
          cloned.position.y = -0.05 * pulse;
          cloned.rotation.y = yawTargets[idx] * pulse;
        } else if (activeSkillId === 'sonic_leap' || activeSkillId === 'linear' || activeSkillId === 'flashing_penetrator' || activeSkillId === 'parallel_sting') {
          const env = sp < 0.16 ? (sp / 0.16) : (sp > 0.76 ? Math.max(0, (1 - sp) / 0.24) : 1.0);
          cloned.position.y = -0.06 * env;
          cloned.position.z = 0.25 * env;
          applyProceduralBoneDelta(bones.spine_01, 0.26 * env, 0.22 * env, 0);
          applyProceduralBoneDelta(bones.spine_02, 0.20 * env, 0.26 * env, 0);
          applyProceduralBoneDelta(bones.head, -0.34 * env, -0.28 * env, 0);
          applyProceduralBoneDelta(bones.upperarm_r, -0.18 * env, 0.52 * env, -0.36 * env);
          applyProceduralBoneDelta(bones.upperarm_l, 0.32 * env, -0.45 * env, 0.38 * env);

        } else if (activeSkillId === 'nova_ascension') {
          // v21.34 SAO Nova Ascension (노바 어센션): 10-Hit One-Handed Sword Ultimate (1.88s total)
          // 0.00..0.08s: Coiled stance
          // 0.08..0.64s: Hits 1~4 (고속 교차 4연격: 우하→좌상, 좌상→우하, 우→좌, 좌→우)
          // 0.64..1.12s: Hits 5~8 (가속 난무 4연격: 우하→좌상, 좌하→우상, 우상→좌하, 좌상→우하)
          // 1.12..1.34s: Hit 9 (도약 어센션 수직 올려베기)
          // 1.34..1.72s: Hit 10 (피니시 — 몸을 고속으로 540° 회전하며 일섬 참격!)
          // 1.72..1.88s: 착지 및 복귀
          const lerp3 = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
          const blendPose = (pa, pb, t) => ({
            s1: lerp3(pa.s1, pb.s1, t), s2: lerp3(pa.s2, pb.s2, t), hd: lerp3(pa.hd, pb.hd, t),
            ur: lerp3(pa.ur, pb.ur, t), lr: lerp3(pa.lr, pb.lr, t), hr: lerp3(pa.hr, pb.hr, t),
            ul: lerp3(pa.ul, pb.ul, t)
          });
          const pZ  = { s1:[0,0,0], s2:[0,0,0], hd:[0,0,0], ur:[0,0,0], lr:[0,0,0], hr:[0,0,0], ul:[0,0,0] };
          const pRL = { s1:[0.30,-0.46,-0.08], s2:[0.26,-0.50,-0.08], hd:[-0.20,0.34,0], ur:[-0.82,0.16,0.44], lr:[0.10,-0.16,0.56], hr:[-0.74,0.24,0], ul:[0.26,0.30,0.24] };
          const pLU = { s1:[-0.16,0.62,-0.08], s2:[-0.18,0.66,-0.08], hd:[0.06,-0.38,0], ur:[-1.44,0.68,0.64], lr:[-0.26,-0.16,0.32], hr:[-0.70,0.06,0], ul:[0.24,-0.52,0.34] };
          const pRU = { s1:[-0.14,-0.46,-0.08], s2:[-0.14,-0.50,-0.08], hd:[0.06,0.30,0], ur:[-1.62,0.88,0.94], lr:[-0.58,-0.20,0.44], hr:[-0.80,0.06,0], ul:[0.22,0.30,0.24] };
          const pLL = { s1:[0.34,0.58,0.10],   s2:[0.28,0.62,0.10],   hd:[-0.22,-0.38,0], ur:[-0.86,0.18,0.46], lr:[0.08,-0.18,0.56], hr:[-0.76,0.28,0], ul:[0.34,-0.46,0.34] };
          const pR  = { s1:[0.10,-0.62,-0.08], s2:[0.08,-0.66,-0.08], hd:[-0.04,0.44,0], ur:[-1.28,0.56,0.76], lr:[-0.30,-0.20,0.48], hr:[-0.76,0.14,0], ul:[0.22,0.36,0.26] };
          const pL  = { s1:[0.12,0.72,0.06],   s2:[0.10,0.76,0.06],   hd:[-0.06,-0.46,0], ur:[-1.18,0.46,0.58], lr:[-0.10,-0.18,0.42], hr:[-0.72,0.18,0], ul:[0.30,-0.54,0.36] };
          const pSpin = {
            s1:[0.18, 0.28, 0.06], s2:[0.16, 0.36, 0.06], hd:[-0.12, -0.24, 0],
            ur:[-1.32, 0.42, 0.92], lr:[-0.18, -0.24, 0.24], hr:[-0.76, 0.12, 0],
            ul:[0.34, -0.58, 0.48]
          };

          const snap = (u) => {
            const c = Math.min(1, u / 0.78);
            return 1 - Math.pow(1 - c, 2.3);
          };
          const el = sp * 1.88;
          let cur = pZ;
          let bodyX = 0, bodyY = 0, bodyZ = 0, bodyYaw = 0;

          if (el < 0.08) {
            const w = Math.sin((el / 0.08) * Math.PI * 0.5);
            cur = blendPose(pZ, pRL, w);
            bodyZ = -0.35 * w;
            bodyY = -0.12 * w;
            bodyYaw = -0.28 * w;
          } else if (el < 0.64) {
            const idx = Math.min(3, Math.floor((el - 0.08) / 0.14));
            const u = ((el - 0.08) - idx * 0.14) / 0.14;
            const s = snap(u);
            const pairs = [[pRL, pLU], [pLU, pRL], [pR, pL], [pL, pR]];
            cur = blendPose(pairs[idx][0], pairs[idx][1], s);
            const pulse = Math.sin(u * Math.PI);
            bodyZ = 0.85 + idx * 0.28 + 0.55 * pulse;
            bodyX = (idx % 2 === 0 ? -0.45 + 0.90 * s : 0.45 - 0.90 * s) * (0.65 + 0.35 * pulse);
            bodyY = -0.08 + 0.08 * pulse;
            bodyYaw = idx % 2 === 0 ? (-0.36 + 0.76 * s) : (0.36 - 0.76 * s);
          } else if (el < 1.12) {
            const idx = Math.min(3, Math.floor((el - 0.64) / 0.12));
            const u = ((el - 0.64) - idx * 0.12) / 0.12;
            const s = snap(u);
            const pairs = [[pRL, pLU], [pLL, pRU], [pRU, pLL], [pLU, pRL]];
            cur = blendPose(pairs[idx][0], pairs[idx][1], s);
            const pulse = Math.sin(u * Math.PI);
            bodyZ = 1.78 + idx * 0.14 + 0.48 * pulse;
            bodyX = (idx % 2 === 0 ? -0.58 + 1.16 * s : 0.58 - 1.16 * s) * 0.85;
            bodyY = -0.06 + 0.14 * pulse;
            bodyYaw = idx % 2 === 0 ? (-0.42 + 0.86 * s) : (0.42 - 0.86 * s);
          } else if (el < 1.34) {
            const u = (el - 1.12) / 0.22;
            const s = snap(u);
            cur = blendPose(pRL, pRU, s);
            bodyZ = 2.25 + 0.42 * s;
            bodyX = -0.25 * (1 - s);
            bodyY = Math.sin(u * Math.PI * 0.5) * 0.74;
            bodyYaw = -0.45 + 0.85 * s;
          } else if (el < 1.72) {
            const u = (el - 1.34) / 0.38;
            const spinEase = u < 0.82 ? (1 - Math.pow(1 - u / 0.82, 2.0)) : 1.0;
            cur = u < 0.15 ? blendPose(pRU, pSpin, u / 0.15) : (u < 0.82 ? pSpin : blendPose(pSpin, pLL, (u - 0.82) / 0.18));
            bodyYaw = 0.40 + spinEase * Math.PI * 3.0; // Full 540° blistering body spin!
            bodyZ = 2.67 + 0.65 * Math.sin(Math.min(1, u / 0.78) * Math.PI * 0.5) - (u > 0.78 ? ((u - 0.78) / 0.22) * 0.55 : 0);
            bodyY = Math.max(0, 0.74 * Math.cos(u * Math.PI * 0.52));
            bodyX = Math.sin(u * Math.PI * 2.0) * 0.22 * (1 - u);
          } else {
            const raw = (el - 1.72) / 0.16;
            const r = 1 - raw * raw;
            cur = blendPose(pZ, pLL, r);
            bodyZ = 2.45 * r;
            bodyY = 0;
            bodyYaw = 0;
          }

          cloned.position.x = bodyX;
          cloned.position.y = bodyY;
          cloned.position.z = bodyZ;
          cloned.rotation.y = bodyYaw;
          applyProceduralBoneDelta(bones.spine_01, cur.s1[0], cur.s1[1], cur.s1[2]);
          applyProceduralBoneDelta(bones.spine_02, cur.s2[0], cur.s2[1], cur.s2[2]);
          applyProceduralBoneDelta(bones.head, cur.hd[0], cur.hd[1], cur.hd[2]);
          applyProceduralBoneDelta(bones.upperarm_r, cur.ur[0], cur.ur[1], cur.ur[2]);
          applyProceduralBoneDelta(bones.lowerarm_r, cur.lr[0], cur.lr[1], cur.lr[2]);
          applyProceduralBoneDelta(bones.hand_r, cur.hr[0], cur.hr[1], cur.hr[2]);
          applyProceduralBoneDelta(bones.upperarm_l, cur.ul[0], cur.ul[1], cur.ul[2]);
        } else if (activeSkillId === 'star_splash') {
          // v21.40 SAO Star Splash (스타 스플래시): 3-Act Rapier Ultimate (1.60s total)
          // Act 1 (0.00..0.44s): Quadruple Pain 4x rapid Spear_Thrust opening!
          // Act 2 (0.44..1.14s): Wide side-to-side 5-stroke Star (★) weaving slashes!
          // Act 3 (1.14..1.60s): Blazing center piercing Spear_Thrust detonation ("파악~!") + recoil!
          const el = sp * this.actionDuration;

          if (el < 0.44) {
            // Act 1: Exact rapid 4-thrust fencing footwork (0.11s × 4)
            const seg = (el / 0.44) * 4;
            const idx = Math.min(3, Math.floor(seg));
            const u = seg - idx;
            const pulse = Math.sin(u * Math.PI);
            const sideT = [-0.24, 0.24, -0.18, 0.0];
            const yawT  = [-0.15, 0.15, -0.11, 0.0];
            const fwdB  = [0.24, 0.48, 0.72, 0.98];
            cloned.position.z = fwdB[idx] + 0.48 * pulse;
            cloned.position.x = sideT[idx] * (0.35 + 0.65 * pulse);
            cloned.position.y = -0.05 * pulse;
            cloned.rotation.y = yawT[idx] * pulse;
          } else if (el < 1.14) {
            // Transition cleanly from 4x Spear_Thrust -> Idle_Sword for wide procedural 5-stroke star weave
            if (starSplashPhase === 0) {
              starSplashPhase = 1;
              isProceduralSkill = true;
              if (activeOneShot) {
                activeOneShot.stop();
                activeOneShot = null;
                activeOneShotKey = null;
                activeOneShotSplittable = false;
                activeOneShotIsUpper = false;
              }
              stopLowerLoco(0);
              if (activeLoco) {
                activeLoco.stop();
                activeLoco = null;
              }
              const idleKey = getIdleClipName();
              const idleAct = getAction(idleKey) || getAction('idle_a') || getAction(Object.keys(clipsByKey)[0]);
              if (idleAct) {
                idleAct.stopFading();
                idleAct.enabled = true;
                idleAct.reset();
                idleAct.setLoop(THREE.LoopRepeat, Infinity);
                idleAct.timeScale = 0.05;
                idleAct.setEffectiveWeight(1).play();
                activeLoco = idleAct;
              }
            }

            // Act 2 (0.44..1.14s): 5 wide darting star strokes (0.14s each)
            const lerp3 = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
            const blendPose = (pa, pb, t) => ({
              s1: lerp3(pa.s1, pb.s1, t), s2: lerp3(pa.s2, pb.s2, t), hd: lerp3(pa.hd, pb.hd, t),
              ur: lerp3(pa.ur, pb.ur, t), lr: lerp3(pa.lr, pb.lr, t), hr: lerp3(pa.hr, pb.hr, t),
              ul: lerp3(pa.ul, pb.ul, t)
            });
            // 5 crisp fencing sweep poses matching the 5 star vertices (LL -> Top -> LR -> UL -> UR -> LL)
            const pLL = { s1:[0.26, 0.56, 0.08],  s2:[0.22, 0.60, 0.08],  hd:[-0.16,-0.38,0], ur:[-0.90, 0.22, 0.48], lr:[0.04,-0.16, 0.52], hr:[-0.74, 0.24,0], ul:[0.30,-0.44, 0.34] };
            const pT  = { s1:[-0.18, 0.04,-0.04], s2:[-0.20, 0.06,-0.04], hd:[0.08, -0.04,0], ur:[-1.58, 0.84, 0.84], lr:[-0.44,-0.18, 0.38], hr:[-0.74, 0.06,0], ul:[0.24,-0.14, 0.30] };
            const pLR = { s1:[0.26,-0.52,-0.08],  s2:[0.22,-0.56,-0.08],  hd:[-0.16, 0.36,0], ur:[-0.86, 0.18, 0.46], lr:[0.06,-0.16, 0.54], hr:[-0.74, 0.22,0], ul:[0.24, 0.34, 0.26] };
            const pUL = { s1:[-0.08, 0.74, 0.06], s2:[-0.10, 0.78, 0.06], hd:[0.02, -0.48,0], ur:[-1.34, 0.58, 0.64], lr:[-0.18,-0.18, 0.36], hr:[-0.72, 0.14,0], ul:[0.30,-0.56, 0.38] };
            const pUR = { s1:[-0.08,-0.68,-0.08], s2:[-0.10,-0.72,-0.08], hd:[0.02,  0.46,0], ur:[-1.44, 0.70, 0.82], lr:[-0.36,-0.20, 0.44], hr:[-0.76, 0.12,0], ul:[0.22, 0.42, 0.30] };

            const starSeq = [
              // Stroke 1: Lower-Left -> Top
              { from: pLL, to: pT,  x0:  0.85, x1:  0.00, z0: 1.35, z1: 2.45, yPeak: 0.34, yaw0:  0.34, yaw1: -0.04 },
              // Stroke 2: Top -> Lower-Right
              { from: pT,  to: pLR, x0:  0.00, x1: -1.15, z0: 2.35, z1: 1.65, yPeak: 0.24, yaw0: -0.06, yaw1: -0.44 },
              // Stroke 3: Lower-Right -> Upper-Left (wide diagonal sweep!)
              { from: pLR, to: pUL, x0: -1.15, x1:  1.32, z0: 1.65, z1: 2.35, yPeak: 0.28, yaw0: -0.44, yaw1:  0.48 },
              // Stroke 4: Upper-Left -> Upper-Right (wide horizontal crossbar!)
              { from: pUL, to: pUR, x0:  1.32, x1: -1.32, z0: 2.35, z1: 2.35, yPeak: 0.22, yaw0:  0.48, yaw1: -0.52 },
              // Stroke 5: Upper-Right -> Lower-Left (closing ★!)
              { from: pUR, to: pLL, x0: -1.32, x1:  0.92, z0: 2.35, z1: 1.55, yPeak: 0.26, yaw0: -0.52, yaw1:  0.42 }
            ];
            const idx = Math.min(4, Math.floor((el - 0.44) / 0.14));
            const u = ((el - 0.44) - idx * 0.14) / 0.14;
            const s = 1 - Math.pow(1 - Math.min(1, u / 0.80), 2.3);
            const seg = starSeq[idx];
            const cur = blendPose(seg.from, seg.to, s);
            const hop = Math.sin(u * Math.PI);

            cloned.position.x = seg.x0 + (seg.x1 - seg.x0) * s;
            cloned.position.z = seg.z0 + (seg.z1 - seg.z0) * s + 0.32 * hop;
            cloned.position.y = seg.yPeak * hop;
            cloned.rotation.y = seg.yaw0 + (seg.yaw1 - seg.yaw0) * s;

            applyProceduralBoneDelta(bones.spine_01, cur.s1[0] + 0.18 * hop, cur.s1[1], cur.s1[2]);
            applyProceduralBoneDelta(bones.spine_02, cur.s2[0] + 0.14 * hop, cur.s2[1], cur.s2[2]);
            applyProceduralBoneDelta(bones.head, cur.hd[0] - 0.16 * hop, cur.hd[1], cur.hd[2]);
            applyProceduralBoneDelta(bones.upperarm_r, cur.ur[0], cur.ur[1], cur.ur[2]);
            applyProceduralBoneDelta(bones.lowerarm_r, cur.lr[0], cur.lr[1], cur.lr[2]);
            applyProceduralBoneDelta(bones.hand_r, cur.hr[0], cur.hr[1], cur.hr[2]);
            applyProceduralBoneDelta(bones.upperarm_l, cur.ul[0] + 0.18 * hop, cur.ul[1], cur.ul[2]);
          } else {
            // Act 3 (1.14..1.60s): Blazing Center Piercing Finisher ("파악~!") using real Spear_Thrust clip!
            if (starSplashPhase < 2) {
              starSplashPhase = 2;
              isProceduralSkill = false;
              restoreProceduralBones();
              playOneShot(['spear_thrust', 'sword_attack'], 0.38, false, {
                splittable: false,
                minSpeed: 1.0,
                maxSpeed: 12.0,
                repeatCount: 1
              });
            }
            const u = Math.min(1, (el - 1.14) / 0.46);
            if (u < 0.45) {
              // Explosive lunge straight through the heart of the glowing ★!
              const k = 1 - Math.pow(1 - u / 0.45, 2.5);
              cloned.position.x = 0.92 * (1 - k);
              cloned.position.z = 1.55 + 1.50 * k;
              cloned.position.y = -0.08 * k;
              cloned.rotation.y = 0.42 * (1 - k);
              applyProceduralBoneDelta(bones.spine_01, 0.24 * k, 0.20 * k, 0);
              applyProceduralBoneDelta(bones.spine_02, 0.18 * k, 0.22 * k, 0);
              applyProceduralBoneDelta(bones.head, -0.28 * k, -0.20 * k, 0);
            } else {
              // Crisp graceful backstep recovery to origin
              const r = 1 - Math.pow((u - 0.45) / 0.55, 1.5);
              cloned.position.x = 0;
              cloned.position.z = 3.05 * r;
              cloned.position.y = Math.sin(((u - 0.45) / 0.55) * Math.PI) * 0.18;
              cloned.rotation.y = 0;
            }
          }
        } else if (activeSkillId === 'shadow_stitch' || activeSkillId === 'venom_fang' || activeSkillId === 'rapid_bite' || activeSkillId === 'crimson_dance' || activeSkillId === 'phantom_assassinate') {
          // v21.42 DAGGER (단검) 5-SKILL SAO CHOREOGRAPHY
          const lerp3 = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
          const blendP = (pa, pb, t) => ({
            s1: lerp3(pa.s1, pb.s1, t), s2: lerp3(pa.s2, pb.s2, t), hd: lerp3(pa.hd, pb.hd, t),
            ur: lerp3(pa.ur, pb.ur, t), lr: lerp3(pa.lr, pb.lr, t), hr: lerp3(pa.hr, pb.hr, t),
            ul: lerp3(pa.ul, pb.ul, t)
          });
          const pZ  = { s1:[0,0,0], s2:[0,0,0], hd:[0,0,0], ur:[0,0,0], lr:[0,0,0], hr:[0,0,0], ul:[0,0,0] };
          const pLow = { s1:[0.42,-0.32,-0.06], s2:[0.34,-0.34,-0.06], hd:[-0.36,0.24,0], ur:[-0.68,0.18,0.42], lr:[0.22,-0.12,0.52], hr:[-0.60,0.20,0], ul:[0.42,-0.46,0.44] };
          const pR  = { s1:[0.16,-0.64,-0.08], s2:[0.14,-0.68,-0.08], hd:[-0.10,0.46,0], ur:[-1.24,0.58,0.78], lr:[-0.24,-0.18,0.44], hr:[-0.74,0.14,0], ul:[0.28,0.38,0.28] };
          const pL  = { s1:[0.18, 0.70, 0.08], s2:[0.16, 0.74, 0.08], hd:[-0.10,-0.48,0], ur:[-1.16,0.44,0.60], lr:[-0.08,-0.16,0.40], hr:[-0.72,0.18,0], ul:[0.34,-0.56,0.38] };
          const pRU = { s1:[-0.16,-0.48,-0.08], s2:[-0.16,-0.52,-0.08], hd:[0.06,0.32,0], ur:[-1.58,0.86,0.92], lr:[-0.52,-0.18,0.42], hr:[-0.78,0.06,0], ul:[0.24,0.32,0.26] };
          const pLL = { s1:[0.36, 0.58, 0.10], s2:[0.30, 0.62, 0.10], hd:[-0.24,-0.38,0], ur:[-0.86,0.18,0.48], lr:[0.08,-0.16,0.54], hr:[-0.74,0.26,0], ul:[0.34,-0.46,0.34] };
          const snap = (u) => 1 - Math.pow(1 - Math.min(1, u / 0.78), 2.3);

          if (activeSkillId === 'rapid_bite') {
            const seg = sp * 6;
            const idx = Math.min(5, Math.floor(seg));
            const u = seg - idx;
            const pulse = Math.sin(u * Math.PI);
            const sides = [-0.26, 0.26, -0.32, 0.32, -0.18, 0.0];
            cloned.position.z = 0.28 + idx * 0.20 + (idx === 5 ? 0.65 : 0.36) * pulse;
            cloned.position.x = sides[idx] * (0.4 + 0.6 * pulse);
            cloned.position.y = -0.09 * pulse;
            cloned.rotation.y = sides[idx] * 0.6 * pulse;
          } else {
            let cur = pZ, bx = 0, by = 0, bz = 0, byaw = 0;
            if (activeSkillId === 'shadow_stitch') {
              if (sp < 0.24) {
                const w = Math.sin((sp / 0.24) * Math.PI * 0.5);
                cur = blendP(pZ, pLow, w);
                bz = -0.38 * w; by = -0.18 * w; byaw = -0.26 * w;
              } else if (sp < 0.68) {
                const u = (sp - 0.24) / 0.44;
                const s = snap(u);
                cur = blendP(pR, pL, s);
                bz = -0.38 + 1.45 * s; bx = (-0.28 + 0.56 * s); by = -0.14 * (1 - u * 0.6); byaw = -0.32 + 0.92 * s;
              } else {
                const r = 1 - Math.pow((sp - 0.68) / 0.32, 1.8);
                cur = blendP(pZ, pL, r);
                bz = 1.07 * r; bx = 0.28 * r; byaw = 0.60 * r;
              }
            } else if (activeSkillId === 'venom_fang') {
              if (sp < 0.12) {
                cur = blendP(pZ, pL, sp / 0.12);
                bz = -0.18 * (sp / 0.12); by = -0.08 * (sp / 0.12);
              } else if (sp < 0.40) {
                const u = (sp - 0.12) / 0.28;
                cur = blendP(pL, pR, snap(u));
                const p = Math.sin(u * Math.PI);
                bz = 0.85 + 0.55 * p; bx = (0.45 - 0.90 * snap(u)); by = -0.08; byaw = 0.42 - 0.86 * snap(u);
              } else if (sp < 0.68) {
                const u = (sp - 0.40) / 0.28;
                cur = blendP(pR, pL, snap(u));
                const p = Math.sin(u * Math.PI);
                bz = 1.25 + 0.55 * p; bx = (-0.45 + 0.90 * snap(u)); by = -0.08; byaw = -0.44 + 0.88 * snap(u);
              } else if (sp < 0.88) {
                const u = (sp - 0.68) / 0.20;
                cur = blendP(pLow, pRU, snap(u));
                bz = 1.55 + 0.65 * snap(u); by = Math.sin(u * Math.PI) * 0.26; byaw = -0.22 * snap(u);
              } else {
                const r = 1 - (sp - 0.88) / 0.12;
                cur = blendP(pZ, pRU, r); bz = 2.0 * r;
              }
            } else if (activeSkillId === 'crimson_dance') {
              if (sp < 0.10) {
                cur = blendP(pZ, pLow, sp / 0.10);
                by = -0.14 * (sp / 0.10);
              } else if (sp < 0.86) {
                const u = (sp - 0.10) / 0.76;
                cur = { s1:[0.20,0.30,0.06], s2:[0.16,0.36,0.06], hd:[-0.12,-0.24,0], ur:[-1.32,0.44,0.92], lr:[-0.18,-0.22,0.26], hr:[-0.76,0.12,0], ul:[0.34,-0.56,0.46] };
                byaw = u * Math.PI * 4.0;
                bz = Math.sin(u * Math.PI) * 1.95;
                bx = Math.sin(u * Math.PI * 2.0) * 0.55;
                by = 0.18 * Math.sin(u * Math.PI);
              } else {
                const r = 1 - (sp - 0.86) / 0.14;
                cur = blendP(pZ, pR, r); bz = 0.35 * r;
              }
            } else if (activeSkillId === 'phantom_assassinate') {
              if (sp < 0.18) {
                const w = Math.sin((sp / 0.18) * Math.PI * 0.5);
                cur = blendP(pZ, pLow, w);
                bz = -0.62 * w; by = -0.18 * w; byaw = -0.32 * w;
              } else if (sp < 0.48) {
                const u = (sp - 0.18) / 0.30;
                const s = snap(u);
                cur = blendP(pRU, pLL, s);
                bz = -0.62 + 3.05 * s; bx = (-0.65 + 1.30 * s); by = Math.sin(u * Math.PI) * 0.32; byaw = -0.42 + 0.94 * s;
              } else if (sp < 0.82) {
                const u = (sp - 0.48) / 0.34;
                const s = snap(u);
                cur = blendP(pL, pR, s);
                bz = 2.43 + 0.85 * Math.sin(u * Math.PI); bx = (0.65 - 1.30 * s); by = Math.sin(u * Math.PI) * 0.40; byaw = 0.52 - 1.12 * s;
              } else {
                const raw = (sp - 0.82) / 0.18;
                const r = 1 - raw * raw;
                cur = blendP(pZ, pR, r);
                bz = 2.43 * r - 0.25 * (1 - r); by = Math.sin(raw * Math.PI) * 0.20; byaw = -0.60 * r;
              }
            }
            cloned.position.set(bx, by, bz);
            cloned.rotation.y = byaw;
            applyProceduralBoneDelta(bones.spine_01, cur.s1[0], cur.s1[1], cur.s1[2]);
            applyProceduralBoneDelta(bones.spine_02, cur.s2[0], cur.s2[1], cur.s2[2]);
            applyProceduralBoneDelta(bones.head, cur.hd[0], cur.hd[1], cur.hd[2]);
            applyProceduralBoneDelta(bones.upperarm_r, cur.ur[0], cur.ur[1], cur.ur[2]);
            applyProceduralBoneDelta(bones.lowerarm_r, cur.lr[0], cur.lr[1], cur.lr[2]);
            applyProceduralBoneDelta(bones.hand_r, cur.hr[0], cur.hr[1], cur.hr[2]);
            applyProceduralBoneDelta(bones.upperarm_l, cur.ul[0], cur.ul[1], cur.ul[2]);
          }
        } else if (activeSkillId === 'avalanche_cleave' || activeSkillId === 'cyclone_blade' || activeSkillId === 'cascade' || activeSkillId === 'earth_shatter' || activeSkillId === 'crimson_execution') {
          // v21.42 GREATSWORD (대검) 5-SKILL HEAVY SAO CHOREOGRAPHY
          const lerp3 = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
          const blendP = (pa, pb, t) => ({
            s1: lerp3(pa.s1, pb.s1, t), s2: lerp3(pa.s2, pb.s2, t), hd: lerp3(pa.hd, pb.hd, t),
            ur: lerp3(pa.ur, pb.ur, t), lr: lerp3(pa.lr, pb.lr, t), hr: lerp3(pa.hr, pb.hr, t),
            ul: lerp3(pa.ul, pb.ul, t)
          });
          const pZ   = { s1:[0,0,0], s2:[0,0,0], hd:[0,0,0], ur:[0,0,0], lr:[0,0,0], hr:[0,0,0], ul:[0,0,0] };
          const pHigh = { s1:[-0.24,-0.16,-0.04], s2:[-0.24,-0.18,-0.04], hd:[-0.14,0.12,0], ur:[-1.72,0.88,0.86], lr:[-0.62,-0.18,0.34], hr:[-0.82,0.04,0], ul:[-1.24,0.48,0.42] };
          const pSlam = { s1:[0.44, 0.22, 0.06],  s2:[0.38, 0.26, 0.06],  hd:[-0.30,-0.16,0], ur:[-0.78,0.14,0.44], lr:[0.12,-0.16,0.58],  hr:[-0.74,0.28,0], ul:[0.28,-0.32,0.30] };
          const pLowR = { s1:[0.32,-0.48,-0.08],  s2:[0.28,-0.52,-0.08],  hd:[-0.20,0.34,0],  ur:[-0.84,0.18,0.46], lr:[0.10,-0.16,0.56],  hr:[-0.74,0.24,0], ul:[0.26,0.34,0.26] };
          const pSpin = { s1:[0.18, 0.32, 0.06],  s2:[0.16, 0.38, 0.06],  hd:[-0.10,-0.24,0], ur:[-1.30,0.46,0.92], lr:[-0.18,-0.22,0.26], hr:[-0.76,0.12,0], ul:[-0.45,0.62,0.44] };
          const pL    = { s1:[0.14, 0.68, 0.08],  s2:[0.12, 0.72, 0.08],  hd:[-0.08,-0.44,0], ur:[-1.18,0.46,0.60], lr:[-0.10,-0.18,0.42], hr:[-0.74,0.18,0], ul:[0.30,-0.54,0.36] };
          const pR    = { s1:[0.12,-0.64,-0.08],  s2:[0.10,-0.68,-0.08],  hd:[-0.06,0.44,0],  ur:[-1.28,0.56,0.78], lr:[-0.30,-0.20,0.48], hr:[-0.76,0.14,0], ul:[0.24,0.36,0.28] };
          const snap = (u) => 1 - Math.pow(1 - Math.min(1, u / 0.78), 2.4);

          let cur = pZ, bx = 0, by = 0, bz = 0, byaw = 0;
          if (activeSkillId === 'avalanche_cleave') {
            if (sp < 0.30) {
              const w = Math.sin((sp / 0.30) * Math.PI * 0.5);
              cur = blendP(pZ, pHigh, w); bz = -0.32 * w; by = 0.14 * w; byaw = -0.20 * w;
            } else if (sp < 0.56) {
              const u = (sp - 0.30) / 0.26;
              const s = snap(u);
              cur = blendP(pHigh, pSlam, s);
              bz = -0.32 + 1.88 * s; by = 0.14 * (1 - s) - 0.10 * s; byaw = -0.20 + 0.44 * s;
            } else if (sp < 0.76) {
              cur = pSlam; bz = 1.56; by = -0.10; byaw = 0.24;
            } else {
              const r = 1 - Math.pow((sp - 0.76) / 0.24, 1.6);
              cur = blendP(pZ, pSlam, r); bz = 1.56 * r; by = -0.10 * r; byaw = 0.24 * r;
            }
          } else if (activeSkillId === 'cyclone_blade') {
            if (sp < 0.14) {
              const w = Math.sin((sp / 0.14) * Math.PI * 0.5);
              cur = blendP(pZ, pR, w); byaw = -0.45 * w; by = -0.08 * w;
            } else if (sp < 0.84) {
              const u = (sp - 0.14) / 0.70;
              cur = pSpin;
              byaw = -0.45 + u * Math.PI * 4.0;
              bz = Math.sin(u * Math.PI) * 1.45;
              by = Math.sin(u * Math.PI) * 0.22;
            } else {
              const r = 1 - (sp - 0.84) / 0.16;
              cur = blendP(pZ, pL, r); bz = 0.35 * r; byaw = 0.35 * r;
            }
          } else if (activeSkillId === 'cascade') {
            if (sp < 0.14) {
              const w = sp / 0.14;
              cur = blendP(pZ, pLowR, w); bz = -0.28 * w; by = -0.12 * w; byaw = -0.32 * w;
            } else if (sp < 0.46) {
              const u = (sp - 0.14) / 0.32;
              const s = snap(u);
              cur = blendP(pLowR, pHigh, s);
              bz = -0.28 + 1.42 * s; by = -0.12 + 0.64 * Math.sin(u * Math.PI * 0.55); byaw = -0.32 + 0.54 * s;
            } else if (sp < 0.78) {
              const u = (sp - 0.46) / 0.32;
              const s = snap(u);
              cur = blendP(pHigh, pSlam, s);
              bz = 1.14 + 1.18 * s; by = Math.max(-0.10, 0.52 * Math.cos(u * Math.PI * 0.58)); byaw = 0.22 - 0.08 * s;
            } else {
              const r = 1 - Math.pow((sp - 0.78) / 0.22, 1.6);
              cur = blendP(pZ, pSlam, r); bz = 2.32 * r; by = -0.10 * r; byaw = 0.14 * r;
            }
          } else if (activeSkillId === 'earth_shatter') {
            if (sp < 0.36) {
              const u = sp / 0.36;
              const s = Math.sin(u * Math.PI * 0.5);
              cur = blendP(pZ, pHigh, s);
              bz = 1.25 * s; by = 0.72 * Math.sin(u * Math.PI * 0.62); byaw = -0.18 * s;
            } else if (sp < 0.58) {
              const u = (sp - 0.36) / 0.22;
              const s = snap(u);
              cur = blendP(pHigh, pSlam, s);
              bz = 1.25 + 0.75 * s; by = 0.68 * (1 - s) - 0.12 * s; byaw = -0.18 + 0.32 * s;
            } else if (sp < 0.80) {
              const vib = Math.sin((sp - 0.58) * 90) * 0.02;
              cur = pSlam; bz = 2.00 + vib; by = -0.12; byaw = 0.14;
            } else {
              const r = 1 - Math.pow((sp - 0.80) / 0.20, 1.5);
              cur = blendP(pZ, pSlam, r); bz = 2.00 * r; by = -0.12 * r; byaw = 0.14 * r;
            }
          } else if (activeSkillId === 'crimson_execution') {
            if (sp < 0.16) {
              const w = Math.sin((sp / 0.16) * Math.PI * 0.5);
              cur = blendP(pZ, pR, w); bz = -0.52 * w; by = -0.12 * w; byaw = -0.48 * w;
            } else if (sp < 0.46) {
              const u = (sp - 0.16) / 0.30;
              const s = snap(u);
              cur = blendP(pR, pL, s);
              bz = -0.52 + 1.85 * s; bx = (-0.42 + 0.84 * s); by = -0.06; byaw = -0.48 + 1.06 * s;
            } else if (sp < 0.64) {
              const u = (sp - 0.46) / 0.18;
              cur = blendP(pL, pHigh, u);
              bz = 1.33 + 0.42 * u; bx = 0.42 * (1 - u); by = 0.64 * Math.sin(u * Math.PI * 0.5); byaw = 0.58 - 0.82 * u;
            } else if (sp < 0.84) {
              const u = (sp - 0.64) / 0.20;
              const s = snap(u);
              cur = blendP(pHigh, pSlam, s);
              bz = 1.75 + 1.05 * s; by = 0.64 * (1 - s) - 0.14 * s; byaw = -0.24 + 0.56 * s;
            } else {
              const r = 1 - Math.pow((sp - 0.84) / 0.16, 1.5);
              cur = blendP(pZ, pSlam, r); bz = 2.80 * r; by = -0.14 * r; byaw = 0.32 * r;
            }
          }
          cloned.position.set(bx, by, bz);
          cloned.rotation.y = byaw;
          applyProceduralBoneDelta(bones.spine_01, cur.s1[0], cur.s1[1], cur.s1[2]);
          applyProceduralBoneDelta(bones.spine_02, cur.s2[0], cur.s2[1], cur.s2[2]);
          applyProceduralBoneDelta(bones.head, cur.hd[0], cur.hd[1], cur.hd[2]);
          applyProceduralBoneDelta(bones.upperarm_r, cur.ur[0], cur.ur[1], cur.ur[2]);
          applyProceduralBoneDelta(bones.lowerarm_r, cur.lr[0], cur.lr[1], cur.lr[2]);
          applyProceduralBoneDelta(bones.hand_r, cur.hr[0], cur.hr[1], cur.hr[2]);
          applyProceduralBoneDelta(bones.upperarm_l, cur.ul[0], cur.ul[1], cur.ul[2]);
        } else if (activeSkillId === 'double_circular' || activeSkillId === 'end_revolver' || activeSkillId === 'phantom_rush' || activeSkillId === 'starburst_stream' || activeSkillId === 'the_eclipse') {
          // v21.42 DUAL BLADES (이도류) 5-SKILL LEGENDARY KIRITO CHOREOGRAPHY (BOTH ARMS!)
          const lerp3 = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
          const blendD = (pa, pb, t) => ({
            s1: lerp3(pa.s1, pb.s1, t), s2: lerp3(pa.s2, pb.s2, t), hd: lerp3(pa.hd, pb.hd, t),
            ur: lerp3(pa.ur, pb.ur, t), lr: lerp3(pa.lr, pb.lr, t),
            ul: lerp3(pa.ul, pb.ul, t), ll: lerp3(pa.ll, pb.ll, t)
          });
          const pZ   = { s1:[0,0,0], s2:[0,0,0], hd:[0,0,0], ur:[0,0,0], lr:[0,0,0], ul:[0,0,0], ll:[0,0,0] };
          const pRSlash = { s1:[0.20, 0.56, 0.08],  s2:[0.16, 0.62, 0.08],  hd:[-0.12,-0.38,0], ur:[-1.12, 0.44, 0.58], lr:[-0.12,-0.16, 0.44], ul:[-1.38,-0.62,-0.56], ll:[-0.32, 0.14,-0.30] };
          const pLSlash = { s1:[0.20,-0.56,-0.08],  s2:[0.16,-0.62,-0.08],  hd:[-0.12, 0.38,0], ur:[-1.44, 0.72, 0.84], lr:[-0.38,-0.18, 0.42], ul:[-1.08,-0.34,-0.68], ll:[-0.10, 0.16,-0.44] };
          const pXOpen  = { s1:[-0.18, 0.00, 0.00], s2:[-0.20, 0.00, 0.00], hd:[-0.14, 0.00,0], ur:[-1.54, 0.82, 0.92], lr:[-0.46,-0.18, 0.36], ul:[-1.48,-0.78,-0.88], ll:[-0.44, 0.18,-0.34] };
          const pXClose = { s1:[0.38, 0.06, 0.00],  s2:[0.32, 0.08, 0.00],  hd:[-0.28,-0.04,0], ur:[-0.86, 0.22, 0.52], lr:[0.08,-0.16, 0.56],  ul:[-0.84,-0.22,-0.52], ll:[0.08, 0.16,-0.54] };
          const pSpinD  = { s1:[0.18, 0.26, 0.05],  s2:[0.14, 0.30, 0.05],  hd:[-0.10,-0.20,0], ur:[-1.30, 0.46, 0.94], lr:[-0.18,-0.20, 0.24], ul:[-1.28,-0.46,-0.92], ll:[-0.18, 0.20,-0.24] };
          const snap = (u) => 1 - Math.pow(1 - Math.min(1, u / 0.78), 2.3);

          let cur = pZ, bx = 0, by = 0, bz = 0, byaw = 0;
          const el = sp * this.actionDuration;

          if (activeSkillId === 'double_circular') {
            // Compact early-game double spin (+1.48m tight melee reach)
            if (sp < 0.12) {
              cur = blendD(pZ, pXOpen, sp / 0.12); bz = -0.18 * (sp / 0.12); by = -0.06 * (sp / 0.12);
            } else if (sp < 0.84) {
              const u = (sp - 0.12) / 0.72;
              cur = pSpinD;
              byaw = u * Math.PI * 4.0;
              bz = Math.sin(u * Math.PI) * 1.48;
              by = Math.sin(u * Math.PI) * 0.18;
            } else {
              const r = 1 - (sp - 0.84) / 0.16;
              cur = blendD(pZ, pXClose, r); bz = 0.32 * r;
            }
          } else if (activeSkillId === 'end_revolver') {
            if (sp < 0.28) {
              const u = sp / 0.28;
              cur = blendD(pLSlash, pRSlash, snap(u));
              bz = 0.95 * snap(u); bx = -0.35 + 0.70 * snap(u); byaw = -0.32 + 0.68 * snap(u);
            } else if (sp < 0.56) {
              const u = (sp - 0.28) / 0.28;
              cur = blendD(pRSlash, pLSlash, snap(u));
              bz = 0.95 + 0.75 * snap(u); bx = 0.35 - 0.70 * snap(u); byaw = 0.36 - 0.72 * snap(u);
            } else if (sp < 0.86) {
              const u = (sp - 0.56) / 0.30;
              cur = u < 0.55 ? blendD(pLSlash, pXOpen, u / 0.55) : blendD(pXOpen, pXClose, (u - 0.55) / 0.45);
              bz = 1.70 + 0.95 * snap(u);
              by = Math.sin(u * Math.PI) * 0.72;
              byaw = u * Math.PI * 2.0;
            } else {
              const r = 1 - Math.pow((sp - 0.86) / 0.14, 1.5);
              cur = blendD(pZ, pXClose, r); bz = 2.65 * r;
            }
          } else if (activeSkillId === 'phantom_rush') {
            // v21.46 SAO Phantom Rush (팬텀 러시) Complete Redesign (1.06s):
            // Act 1 (0.00..0.16s): Deep coiled crouch-back (-0.48m), both blades swept back like Kirito's shadow flash!
            // Act 2 (0.16..0.34s): Razor-clean high-speed Flash-Through Dash (+3.35m straight pierce silhouette!)
            // Act 3 (0.34..0.58s): Snappy 180° Reverse Phantom Spin-Cut slicing back across the target!
            // Act 4 (0.58..0.88s): Stylish aerial cross-sheathe leap back to origin as delayed phantom echoes detonate!
            const pFlash = {
              s1:[0.44, 0.00, 0.00], s2:[0.36, 0.00, 0.00], hd:[-0.42, 0.00, 0.00],
              ur:[0.48,-0.52,-0.58], lr:[0.14, 0.00, 0.18],
              ul:[0.48, 0.52, 0.58], ll:[0.14, 0.00,-0.18]
            };
            if (el < 0.16) {
              const w = Math.sin((el / 0.16) * Math.PI * 0.5);
              cur = blendD(pZ, pFlash, w);
              bz = -0.48 * w; by = -0.18 * w;
            } else if (el < 0.34) {
              const u = (el - 0.16) / 0.18;
              const s = 1 - Math.pow(1 - u, 2.8);
              cur = pFlash;
              bz = -0.48 + 3.83 * s; by = -0.14 * (1 - u * 0.4);
            } else if (el < 0.58) {
              const u = (el - 0.34) / 0.24;
              const s = snap(u);
              cur = blendD(pFlash, pXOpen, s);
              bz = 3.35 - 0.55 * s;
              by = Math.sin(u * Math.PI) * 0.22;
              byaw = Math.PI * s;
            } else if (el < 0.88) {
              const u = (el - 0.58) / 0.30;
              const s = snap(u);
              cur = blendD(pXOpen, pXClose, s);
              bz = 2.80 * (1 - s);
              by = Math.sin(u * Math.PI) * 0.46;
              byaw = Math.PI + Math.PI * s;
            } else {
              const r = 1 - Math.pow((el - 0.88) / 0.18, 1.5);
              cur = blendD(pZ, pXClose, r);
              bz = -0.18 * r; by = -0.06 * r;
            }
          } else if (activeSkillId === 'starburst_stream') {
            if (el < 0.08) {
              const w = el / 0.08;
              cur = blendD(pZ, pXOpen, w); bz = -0.36 * w; by = -0.10 * w;
            } else if (el < 1.32) {
              const seg = ((el - 0.08) / 1.24) * 12;
              const idx = Math.min(11, Math.floor(seg));
              const u = seg - idx;
              const s = snap(u);
              const pairs = [[pLSlash, pRSlash], [pRSlash, pLSlash], [pXOpen, pXClose], [pXClose, pXOpen]];
              const pr = pairs[idx % 4];
              cur = blendD(pr[0], pr[1], s);
              const pulse = Math.sin(u * Math.PI);
              bz = 0.72 + idx * 0.14 + 0.42 * pulse;
              bx = (idx % 2 === 0 ? -0.58 + 1.16 * s : 0.58 - 1.16 * s) * 0.85;
              by = -0.06 + 0.12 * pulse;
              byaw = idx % 2 === 0 ? (-0.42 + 0.84 * s) : (0.42 - 0.84 * s);
            } else if (el < 1.66) {
              const seg = ((el - 1.32) / 0.34) * 3;
              const idx = Math.min(2, Math.floor(seg));
              const u = seg - idx;
              cur = idx % 2 === 0 ? blendD(pXClose, pXOpen, snap(u)) : blendD(pXOpen, pRSlash, snap(u));
              bz = 2.38 + 0.35 * ((el - 1.32) / 0.34);
              by = Math.sin(((el - 1.32) / 0.34) * Math.PI * 0.55) * 0.68;
              byaw = (idx % 2 === 0 ? 1 : -1) * 0.48 * snap(u);
            } else if (el < 2.02) {
              const u = (el - 1.66) / 0.36;
              cur = u < 0.65 ? pSpinD : blendD(pSpinD, pXClose, (u - 0.65) / 0.35);
              byaw = u * Math.PI * 2.0;
              bz = 2.73 + 0.78 * snap(u);
              by = Math.max(0, 0.68 * Math.cos(u * Math.PI * 0.55));
            } else {
              const r = 1 - Math.pow((el - 2.02) / 0.14, 1.5);
              cur = blendD(pZ, pXClose, r); bz = 3.51 * r;
            }
          } else if (activeSkillId === 'the_eclipse') {
            if (el < 0.20) {
              const w = Math.sin((el / 0.20) * Math.PI * 0.5);
              cur = blendD(pZ, pXOpen, w); bz = -0.45 * w; by = 0.14 * w;
            } else if (el < 1.40) {
              const seg = ((el - 0.20) / 1.20) * 12;
              const idx = Math.min(11, Math.floor(seg));
              const u = seg - idx;
              const s = snap(u);
              cur = idx % 2 === 0 ? blendD(pLSlash, pRSlash, s) : blendD(pRSlash, pLSlash, s);
              const pulse = Math.sin(u * Math.PI);
              bz = 0.90 + idx * 0.14 + 0.52 * pulse;
              bx = Math.sin((el - 0.20) * 14.0) * 0.85;
              by = 0.10 + 0.16 * pulse;
              byaw = (idx % 2 === 0 ? -0.52 + 1.04 * s : 0.52 - 1.04 * s);
            } else if (el < 1.72) {
              const u = (el - 1.40) / 0.32;
              cur = u < 0.5 ? blendD(pXClose, pXOpen, u * 2) : blendD(pXOpen, pSpinD, (u - 0.5) * 2);
              bz = 2.55 + 0.45 * u;
              by = Math.sin(u * Math.PI * 0.55) * 0.88;
              byaw = u * Math.PI * 1.0;
            } else if (el < 2.12) {
              const u = (el - 1.72) / 0.40;
              const spinEase = u < 0.78 ? (1 - Math.pow(1 - u / 0.78, 2.0)) : 1.0;
              cur = u < 0.75 ? pSpinD : blendD(pSpinD, pXClose, (u - 0.75) / 0.25);
              byaw = Math.PI + spinEase * Math.PI * 3.0;
              bz = 3.00 + 0.65 * Math.sin(Math.min(1, u / 0.78) * Math.PI * 0.5);
              by = Math.max(0, 0.88 * Math.cos(u * Math.PI * 0.54));
            } else {
              const r = 1 - Math.pow((el - 2.12) / 0.16, 1.5);
              cur = blendD(pZ, pXClose, r); bz = 3.20 * r;
            }
          }
          cloned.position.set(bx, by, bz);
          cloned.rotation.y = byaw;
          applyProceduralBoneDelta(bones.spine_01, cur.s1[0], cur.s1[1], cur.s1[2]);
          applyProceduralBoneDelta(bones.spine_02, cur.s2[0], cur.s2[1], cur.s2[2]);
          applyProceduralBoneDelta(bones.head, cur.hd[0], cur.hd[1], cur.hd[2]);
          applyProceduralBoneDelta(bones.upperarm_r, cur.ur[0], cur.ur[1], cur.ur[2]);
          applyProceduralBoneDelta(bones.lowerarm_r, cur.lr[0], cur.lr[1], cur.lr[2]);
          applyProceduralBoneDelta(bones.upperarm_l, cur.ul[0], cur.ul[1], cur.ul[2]);
          applyProceduralBoneDelta(bones.lowerarm_l, cur.ll[0], cur.ll[1], cur.ll[2]);
        }
        if (this.actionTimer <= 0) {
          const wasProc = isProceduralSkill;
          this.actionType = null;
          activeSkillId = null;
          isProceduralSkill = false;
          starSplashPhase = 0;
          luminousStingPhase = 0;
          cloned.position.x = 0;
          cloned.position.y = 0;
          cloned.position.z = 0;
          cloned.rotation.y = 0;
          if (wasProc) {
            restoreProceduralBones();
            activeLoco = null;
            playLoco(desiredLocoMode, desiredLocoSpeed);
          } else if (activeOneShot) {
            const prev = activeOneShot;
            activeOneShot = null;
            activeOneShotKey = null;
            activeOneShotSplittable = false;
            activeOneShotIsUpper = false;
            stopLowerLoco(0.08);
            activeLoco = null;
            playLoco(desiredLocoMode, desiredLocoSpeed);
            if (prev !== activeLoco) prev.fadeOut(0.10);
          }
        }
      }
    }
  };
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
    isBoss = false,
    isAlly = false,
    glowColor = 0x38bdf8,
    ringColor = null
  } = opts;

  // forest_pig.glb faces +X natively -> rotate -90 deg around Y to face +Z forward
  const baseYaw = key === 'forest_pig' ? -Math.PI / 2 : 0;
  const baseOffsetZ = key === 'forest_pig' ? -0.35 : 0;

  const wrapper = new THREE.Group();
  const cloned = SkeletonUtils.clone(asset.scene);
  cloned.scale.setScalar(scale);
  cloned.rotation.y = baseYaw;
  cloned.position.z = baseOffsetZ;

  const uniqueMats = [];
  const matMap = new Map();
  const bones = {};
  const sharedSkeletons = [];

  cloned.traverse((obj) => {
    if (obj.isSkinnedMesh && obj.skeleton && obj.skeleton.bones?.length > 0) {
      const sk = obj.skeleton;
      const match = sharedSkeletons.find(
        (existing) =>
          existing.bones.length === sk.bones.length &&
          existing.bones[0] === sk.bones[0] &&
          existing.bones[sk.bones.length - 1] === sk.bones[sk.bones.length - 1]
      );
      if (match) {
        obj.skeleton = match;
      } else {
        sharedSkeletons.push(sk);
      }
    }
    if (obj.isBone || obj.name) {
      if (
        ['Hips', 'Spine', 'Spine1', 'Spine2', 'Chest', 'Neck', 'Head', 'Jaw',
         'LeftShoulder', 'LeftArm', 'LeftForeArm', 'LeftHand',
         'RightShoulder', 'RightArm', 'RightForeArm', 'RightHand',
         'pelvis', 'spine_01', 'spine_02', 'spine_03', 'head',
         'clavicle_l', 'clavicle_r', 'upperarm_l', 'upperarm_r',
         'hand_l', 'hand_r', 'lowerarm_l', 'lowerarm_r',
         'Bip01-Spine_5', 'Bip01-Spine1_6', 'Bip01-Neck_7', 'Bip01-Head_18'].includes(obj.name)
      ) {
        bones[obj.name] = obj;
      }
    }
    if (obj.isMesh) {
      obj.castShadow = realShadowsEnabled;
      obj.receiveShadow = false;
      obj.frustumCulled = false;

      // Clone material per instance so hit-flash emissive affects only this unit
      const origMat = obj.material;
      if (origMat && !Array.isArray(origMat)) {
        let instMat = matMap.get(origMat);
        if (!instMat) {
          instMat = origMat.clone();
          if (key === 'kirito' || key === 'yuuki') {
            instMat.roughness = Math.max(0.58, Math.min(0.88, instMat.roughness ?? 0.72));
            instMat.metalness = 0.04;
          } else if (key === 'forest_pig') {
            // Convert alphaMode:BLEND to crisp alpha-cutout opaque so body never z-sorts inside out!
            instMat.transparent = false;
            instMat.alphaTest = 0.45;
            instMat.depthWrite = true;
            instMat.side = THREE.DoubleSide;
            instMat.roughness = 0.82;
            instMat.metalness = 0.04;
          } else if (key === 'pig_base') {
            instMat.roughness = 0.84;
            instMat.metalness = 0.02;
          } else {
            instMat.roughness = Math.min(0.78, instMat.roughness ?? 0.8);
            const nm = (obj.name || '').toLowerCase();
            instMat.metalness = (nm.includes('sword') || nm.includes('cleaver') || nm.includes('mace') || nm.includes('armour') || nm.includes('gorget') || nm.includes('chainmail') || nm.includes('pauldron') || nm.includes('helmet'))
              ? 0.42
              : (instMat.metalness ?? 0.05);
          }
          const hasNativeEmissive =
            instMat.emissive &&
            (instMat.emissive.r > 0.02 || instMat.emissive.g > 0.02 || instMat.emissive.b > 0.02);
          if (hasNativeEmissive) {
            instMat.userData._baseEmissive = instMat.emissive.clone();
            instMat.userData._baseEmissiveInt = instMat.emissiveIntensity ?? 1.0;
          } else if (isMidBoss) {
            instMat.emissive = new THREE.Color(0x3a0f08);
            instMat.emissiveIntensity = 0.25;
            instMat.userData._baseEmissive = instMat.emissive.clone();
            instMat.userData._baseEmissiveInt = 0.25;
          } else {
            instMat.emissive = new THREE.Color(0x000000);
            instMat.emissiveIntensity = 0;
            instMat.userData._baseEmissive = new THREE.Color(0x000000);
            instMat.userData._baseEmissiveInt = 0;
          }
          matMap.set(origMat, instMat);
          uniqueMats.push(instMat);
        }
        obj.material = instMat;
      }
    }
  });

  if (key === 'pig_base') {
    attachFrenzyBoarDetails(bones, isMidBoss);
  }
  wrapper.add(cloned);

  // Ultra-lightweight Blob Shadow disc (visible when real ShadowMap is off for cool phones!)
  const blobR =
    key === 'forest_pig' ? 2.15
    : key === 'goblin_assassin' ? 0.72 * scale
    : key === 'goblin_mage' ? 0.76 * scale
    : key === 'magma_goblin' ? 0.68 * scale
    : key === 'skeleton_king_boss' ? 1.62 * scale
    : key === 'skeleton_warrior' ? 0.90 * scale
    : key === 'undead_pirate_boss' ? 1.56 * scale
    : key === 'sea_occultist' ? 0.94 * scale
    : key === 'flower_tree_golem_boss' ? 1.68 * scale
    : key === 'bog_golem' ? 1.06 * scale
    : key === 'bone_golem_boss' ? 1.72 * scale
    : key === 'magma_golem' ? 1.00 * scale
    : key === 'boss_tree_golem' ? 1.82 * scale
    : key === 'tree_golem' ? 1.02 * scale
    : key === 'ashen_troll' ? 1.48 * scale
    : key === 'ghoul' ? 0.86 * scale
    : key === 'orc_berserker' ? 1.05 * scale
    : (key === 'orc_warrior' || key === 'orc_archer') ? 0.92 * scale
    : key === 'pig_base' ? 0.88 * scale
    : (key === 'goblin_dual' ? 0.62 : 0.68) * scale;
  const blobShadow = new THREE.Mesh(getSharedBlobGeo(), getSharedBlobMat());
  blobShadow.scale.set(blobR, blobR, 1);
  blobShadow.name = '__blobShadow';
  blobShadow.rotation.x = -Math.PI / 2;
  blobShadow.position.y = 0.03;
  blobShadow.visible = !realShadowsEnabled;
  wrapper.add(blobShadow);

  // Subtle ground ring for Floor Boss / Mid-Boss / Ally readability
  if (isBoss) {
    const rIn = (key === 'goblin_assassin' || key === 'goblin_mage') ? 1.28 : (key === 'orc_berserker' ? 1.55 : (key === 'ashen_troll' ? 1.72 : (key === 'bone_golem_boss' ? 1.78 : (key === 'flower_tree_golem_boss' ? 1.76 : (key === 'undead_pirate_boss' ? 1.68 : (key === 'skeleton_king_boss' ? 1.78 : (key === 'boss_tree_golem' ? 1.92 : 1.85)))))));
    const rOut = (key === 'goblin_assassin' || key === 'goblin_mage') ? 1.58 : (key === 'orc_berserker' ? 1.88 : (key === 'ashen_troll' ? 2.08 : (key === 'bone_golem_boss' ? 2.16 : (key === 'flower_tree_golem_boss' ? 2.14 : (key === 'undead_pirate_boss' ? 2.04 : (key === 'skeleton_king_boss' ? 2.16 : (key === 'boss_tree_golem' ? 2.32 : 2.22)))))));
    const rCol = key === 'goblin_mage' ? 0xa855f7 : (key === 'goblin_assassin' ? 0xc026d3 : (key === 'orc_berserker' ? 0xdc2626 : (key === 'ashen_troll' ? 0x14b8a6 : (key === 'boss_tree_golem' ? 0x22c55e : (key === 'bone_golem_boss' ? 0xe2e8f0 : (key === 'flower_tree_golem_boss' ? 0xf472b6 : (key === 'undead_pirate_boss' ? 0x22d3ee : (key === 'skeleton_king_boss' ? 0xa855f7 : 0xef4444))))))));
    const bossRing = new THREE.Mesh(
      new THREE.RingGeometry(rIn, rOut, 36),
      new THREE.MeshBasicMaterial({ color: rCol, transparent: true, opacity: 0.76, side: THREE.DoubleSide })
    );
    bossRing.rotation.x = -Math.PI / 2;
    bossRing.position.y = 0.05;
    wrapper.add(bossRing);
  } else if (isMidBoss) {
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
      new THREE.MeshBasicMaterial({ color: ringColor || glowColor || 0x22c55e, transparent: true, opacity: 0.74, side: THREE.DoubleSide })
    );
    allyRing.rotation.x = -Math.PI / 2;
    allyRing.position.y = 0.04;
    wrapper.add(allyRing);
  }

  // Dedicated Anime Hero (Kirito / Yuuki) Native Animation & Weapon-Attachment Controller
  if (key === 'kirito' || key === 'yuuki') {
    const heroCtrl = createAnimeHeroController(key, cloned, asset, bones, uniqueMats, opts);
    wrapper.userData = {
      isGlb: true,
      glbKey: key,
      animCtrl: heroCtrl,
      clonedMats: uniqueMats,
      weaponPivot: { rotation: { x: 0, y: 0, z: 0 } }
    };
    return wrapper;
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
    const fallbackWalk = name === 'run' && !actions.run && actions.walk;
    const target = actions[name] || (fallbackWalk ? actions.walk : null) || actions.idle || Object.values(actions)[0];
    if (!target) return;
    target.timeScale = fallbackWalk ? timeScale * 1.45 : timeScale;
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

  let wasGoblinEmissiveDirty = false;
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
      if (this.dead) return null;
      if (key === 'goblin_dual') {
        const count = 5;
        let nextIdx = typeof comboStep === 'number'
          ? ((comboStep % count) + count) % count
          : Math.floor(Math.random() * count);
        if (typeof comboStep !== 'number' && nextIdx === this.comboIndex) {
          nextIdx = (nextIdx + 1 + Math.floor(Math.random() * (count - 1))) % count;
        }
        this.comboIndex = nextIdx;
        const durations = [0.30, 0.30, 0.44, 0.38, 0.42];
        this.actionType = 'attack';
        this.actionDuration = durations[nextIdx] || 0.32;
        this.actionTimer = this.actionDuration;
        return { variant: nextIdx, duration: this.actionDuration };
      }

      if (key === 'pig_base') {
        // Single iconic fast rush-charge attack (brief crouch windup -> explosive forward dash!)
        this.comboIndex = 0;
        this.actionType = 'attack';
        this.actionDuration = 0.62;
        this.actionTimer = this.actionDuration;
        return { variant: 0, duration: this.actionDuration, isCharge: true };
      }
      if (key === 'forest_pig') {
        const v = typeof comboStep === 'number' ? comboStep : 0;
        this.comboIndex = v;
        this.actionType = 'attack';
        this.actionDuration = v === 2 ? 0.72 : (v === 1 ? 0.62 : 0.56);
        this.actionTimer = this.actionDuration;
        return { variant: v, duration: this.actionDuration };
      }
      if (key === 'goblin_assassin') {
        const v = typeof comboStep === 'number' ? comboStep : 0;
        this.comboIndex = v;
        this.actionType = 'attack';
        // v === 0: Skill 1 Lunging Long-Arm Stab Dash (0.48s), v === 1: Skill 2 Faster 3-Hit Back-and-Forth Stab (0.52s)
        this.actionDuration = v === 1 ? 0.52 : 0.48;
        this.actionTimer = this.actionDuration;
        return { variant: v, duration: this.actionDuration };
      }
      if (key === 'magma_goblin') {
        const nextIdx = typeof comboStep === 'number' ? (comboStep % 3) : ((this.comboIndex + 1) % 3);
        this.comboIndex = nextIdx;
        this.actionType = 'attack';
        this.actionDuration = nextIdx === 2 ? 0.46 : 0.34;
        this.actionTimer = this.actionDuration;
        return { variant: nextIdx, duration: this.actionDuration };
      }
      if (key === 'goblin_mage') {
        const v = typeof comboStep === 'number' ? comboStep : ((this.comboIndex + 1) % 2);
        this.comboIndex = v;
        this.actionType = 'attack';
        this.actionDuration = 0.56;
        this.actionTimer = this.actionDuration;
        return { variant: v, duration: this.actionDuration };
      }
      if (key === 'orc_warrior') {
        const nextIdx = typeof comboStep === 'number' ? (comboStep % 3) : ((this.comboIndex + 1) % 3);
        this.comboIndex = nextIdx;
        this.actionType = 'attack';
        this.actionDuration = nextIdx === 2 ? 0.52 : 0.40;
        this.actionTimer = this.actionDuration;
        return { variant: nextIdx, duration: this.actionDuration };
      }
      if (key === 'orc_archer') {
        const v = typeof comboStep === 'number' ? comboStep : 0;
        this.comboIndex = v;
        this.actionType = 'attack';
        this.actionDuration = v === 1 ? 0.62 : 0.48;
        this.actionTimer = this.actionDuration;
        return { variant: v, duration: this.actionDuration };
      }
      if (key === 'orc_berserker') {
        const v = typeof comboStep === 'number' ? comboStep : ((this.comboIndex + 1) % 3);
        this.comboIndex = v;
        this.actionType = 'attack';
        this.actionDuration = v === 0 ? 0.56 : 0.68;
        this.actionTimer = this.actionDuration;
        return { variant: v, duration: this.actionDuration };
      }
      if (key === 'ghoul') {
        const v = typeof comboStep === 'number' ? (comboStep % 2) : ((this.comboIndex + 1) % 2);
        this.comboIndex = v;
        this.actionType = 'attack';
        this.actionDuration = v === 1 ? 0.58 : 0.42;
        this.actionTimer = this.actionDuration;
        return { variant: v, duration: this.actionDuration };
      }
      if (key === 'ashen_troll') {
        const v = typeof comboStep === 'number' ? (comboStep % 3) : ((this.comboIndex + 1) % 3);
        this.comboIndex = v;
        this.actionType = 'attack';
        this.actionDuration = v === 0 ? 0.60 : (v === 1 ? 0.74 : 0.66);
        this.actionTimer = this.actionDuration;
        return { variant: v, duration: this.actionDuration };
      }
      if (key === 'tree_golem') {
        const v = typeof comboStep === 'number' ? (comboStep % 2) : ((this.comboIndex + 1) % 2);
        this.comboIndex = v;
        this.actionType = 'attack';
        this.actionDuration = v === 1 ? 0.62 : 0.48;
        this.actionTimer = this.actionDuration;
        return { variant: v, duration: this.actionDuration };
      }
      if (key === 'boss_tree_golem') {
        const v = typeof comboStep === 'number' ? (comboStep % 3) : ((this.comboIndex + 1) % 3);
        this.comboIndex = v;
        this.actionType = 'attack';
        this.actionDuration = v === 0 ? 0.64 : (v === 1 ? 0.78 : 0.68);
        this.actionTimer = this.actionDuration;
        return { variant: v, duration: this.actionDuration };
      }
      if (key === 'magma_golem') {
        const v = typeof comboStep === 'number' ? (comboStep % 2) : ((this.comboIndex + 1) % 2);
        this.comboIndex = v;
        this.actionType = 'attack';
        this.actionDuration = v === 1 ? 0.64 : 0.50;
        this.actionTimer = this.actionDuration;
        return { variant: v, duration: this.actionDuration };
      }
      if (key === 'bone_golem_boss') {
        const v = typeof comboStep === 'number' ? (comboStep % 3) : ((this.comboIndex + 1) % 3);
        this.comboIndex = v;
        this.actionType = 'attack';
        this.actionDuration = v === 0 ? 0.62 : (v === 1 ? 0.76 : 0.66);
        this.actionTimer = this.actionDuration;
        return { variant: v, duration: this.actionDuration };
      }
      if (key === 'bog_golem') {
        const v = typeof comboStep === 'number' ? (comboStep % 2) : ((this.comboIndex + 1) % 2);
        this.comboIndex = v;
        this.actionType = 'attack';
        this.actionDuration = v === 1 ? 0.66 : 0.52;
        this.actionTimer = this.actionDuration;
        return { variant: v, duration: this.actionDuration };
      }
      if (key === 'flower_tree_golem_boss') {
        const v = typeof comboStep === 'number' ? (comboStep % 3) : ((this.comboIndex + 1) % 3);
        this.comboIndex = v;
        this.actionType = 'attack';
        this.actionDuration = v === 0 ? 0.58 : (v === 1 ? 0.72 : 0.68);
        this.actionTimer = this.actionDuration;
        return { variant: v, duration: this.actionDuration };
      }
      if (key === 'sea_occultist') {
        const v = typeof comboStep === 'number' ? (comboStep % 2) : ((this.comboIndex + 1) % 2);
        this.comboIndex = v;
        this.actionType = 'attack';
        this.actionDuration = v === 1 ? 0.64 : 0.48;
        this.actionTimer = this.actionDuration;
        return { variant: v, duration: this.actionDuration };
      }
      if (key === 'undead_pirate_boss') {
        const v = typeof comboStep === 'number' ? (comboStep % 3) : ((this.comboIndex + 1) % 3);
        this.comboIndex = v;
        this.actionType = 'attack';
        this.actionDuration = v === 0 ? 0.60 : (v === 1 ? 0.72 : 0.66);
        this.actionTimer = this.actionDuration;
        return { variant: v, duration: this.actionDuration };
      }
      if (key === 'skeleton_warrior') {
        const v = typeof comboStep === 'number' ? (comboStep % 2) : ((this.comboIndex + 1) % 2);
        this.comboIndex = v;
        this.actionType = 'attack';
        this.actionDuration = v === 1 ? 0.58 : 0.46;
        this.actionTimer = this.actionDuration;
        return { variant: v, duration: this.actionDuration };
      }
      if (key === 'skeleton_king_boss') {
        const v = typeof comboStep === 'number' ? (comboStep % 3) : ((this.comboIndex + 1) % 3);
        this.comboIndex = v;
        this.actionType = 'attack';
        this.actionDuration = v === 0 ? 0.60 : (v === 1 ? 0.72 : 0.68);
        this.actionTimer = this.actionDuration;
        return { variant: v, duration: this.actionDuration };
      }

      if (typeof comboStep === 'number') this.comboIndex = comboStep % 3;
      else this.comboIndex = (this.comboIndex + 1) % 3;
      this.actionType = 'attack';
      this.actionDuration = 0.30;
      this.actionTimer = this.actionDuration;
      return { variant: this.comboIndex, duration: this.actionDuration };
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

    triggerStealthLeap(duration = 0.36) {
      if (this.dead) return;
      this.actionType = 'stealth_leap';
      this.actionDuration = Math.max(0.2, duration);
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

      cloned.position.set(0, 0, baseOffsetZ);
      cloned.rotation.set(0, baseYaw, 0);

      // Dirty-flagged Hit / Windup emissive feedback
      if (this.hitFlash > 0) {
        wasGoblinEmissiveDirty = true;
        this.hitFlash = Math.max(0, this.hitFlash - dt);
        const f = this.hitFlash / 0.18;
        for (let i = 0; i < uniqueMats.length; i++) {
          uniqueMats[i].emissive.setRGB(0.85 * f + (isMidBoss ? 0.2 : 0), 0.18 * f, 0.12 * f);
          uniqueMats[i].emissiveIntensity = 0.25 + f * 0.9;
        }
      } else if (this.actionType === 'windup' && this.actionTimer > 0) {
        wasGoblinEmissiveDirty = true;
        const pulse = 0.35 + Math.sin(performance.now() * 0.025) * 0.25;
        for (let i = 0; i < uniqueMats.length; i++) {
          uniqueMats[i].emissive.setRGB(0.95, 0.28, 0.08);
          uniqueMats[i].emissiveIntensity = pulse;
        }
      } else if (wasGoblinEmissiveDirty) {
        wasGoblinEmissiveDirty = false;
        for (let i = 0; i < uniqueMats.length; i++) {
          const m = uniqueMats[i];
          if (m.userData?._baseEmissive) {
            m.emissive.copy(m.userData._baseEmissive);
            m.emissiveIntensity = m.userData._baseEmissiveInt ?? 0;
          } else if (isMidBoss) {
            m.emissive.setHex(0x3a0f08);
            m.emissiveIntensity = 0.25;
          } else {
            m.emissive.setHex(0x000000);
            m.emissiveIntensity = 0;
          }
        }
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
        if (key === 'forest_pig' || key === 'pig_base') {
          cloned.rotation.z = Math.sin(t) * 0.14;
          applyParentDeltaEuler(bones.Head || bones['Bip01-Head_18'], 0.22, Math.sin(t) * 0.24, 0);
        } else {
          applyParentDeltaEuler(bones.Spine1, 0.18, Math.sin(t) * 0.22, Math.cos(t) * 0.16);
          applyParentDeltaEuler(bones.Head, 0.25, -Math.sin(t) * 0.28, 0);
        }
        return;
      }

      // Hit flinch recoil
      if (this.hitFlinch > 0) {
        this.hitFlinch = Math.max(0, this.hitFlinch - dt);
        const fl = Math.sin((this.hitFlinch / 0.18) * Math.PI);
        applyParentDeltaEuler(bones.Spine1 || bones.Chest, -0.22 * fl, 0, 0);
        applyParentDeltaEuler(bones.Head, -0.18 * fl, 0, 0);
        cloned.position.z = baseOffsetZ - (key === 'forest_pig' ? 0.12 : 0.16) * fl;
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
        } else if (key === 'warrior_sword_shield' || key === 'villager_klein' || key === 'villager_knight' || key === 'villager_rogue') {
          this._applyWarriorCombatPose(p);
        } else if (key === 'goblin_dual') {
          this._applyGoblinCombatPose(p);
        } else if (key === 'pig_base') {
          this._applyPigCombatPose(p);
        } else if (key === 'forest_pig') {
          this._applyForestPigCombatPose(p);
        } else if (key === 'goblin_assassin') {
          this._applyGoblinAssassinCombatPose(p);
        } else if (key === 'magma_goblin') {
          this._applyMagmaGoblinCombatPose(p);
        } else if (key === 'goblin_mage') {
          this._applyGoblinMageCombatPose(p);
        } else if (key === 'orc_warrior') {
          this._applyOrcWarriorCombatPose(p);
        } else if (key === 'orc_archer') {
          this._applyOrcArcherCombatPose(p);
        } else if (key === 'orc_berserker') {
          this._applyOrcBerserkerCombatPose(p);
        } else if (key === 'ghoul') {
          this._applyGhoulCombatPose(p);
        } else if (key === 'ashen_troll') {
          this._applyAshenTrollCombatPose(p);
        } else if (key === 'tree_golem') {
          this._applyTreeGolemCombatPose(p);
        } else if (key === 'boss_tree_golem') {
          this._applyRootColossusCombatPose(p);
        } else if (key === 'magma_golem') {
          this._applyMagmaGolemCombatPose(p);
        } else if (key === 'bone_golem_boss') {
          this._applyBoneColossusCombatPose(p);
        } else if (key === 'bog_golem') {
          this._applyBogGolemCombatPose(p);
        } else if (key === 'flower_tree_golem_boss') {
          this._applyFlowerTreeGolemCombatPose(p);
        } else if (key === 'sea_occultist') {
          this._applySeaOccultistCombatPose(p);
        } else if (key === 'undead_pirate_boss') {
          this._applyUndeadPirateCombatPose(p);
        } else if (key === 'skeleton_warrior') {
          this._applySkeletonWarriorCombatPose(p);
        } else if (key === 'skeleton_king_boss') {
          this._applySkeletonKingCombatPose(p);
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
        const w = Math.min(1, p * 1.35);
        const shake = Math.sin(performance.now() * 0.04) * 0.06;
        applyParentDeltaEuler(bones.Spine1, -0.18 * w, shake, 0);
        applyParentDeltaEuler(bones.Spine2, -0.22 * w, -shake, 0);
        applyParentDeltaEuler(bones.RightArm, -2.3 * w, -0.35 * w, -0.6 * w);
        applyParentDeltaEuler(bones.LeftArm, -2.3 * w, 0.35 * w, 0.6 * w);
        cloned.position.y += w * 0.08;
        return;
      }

      if (this.actionType !== 'attack') return;

      const env = Math.sin(p * Math.PI);
      const decay = p > 0.72 ? 1 - (p - 0.72) / 0.28 : 1;

      if (this.comboIndex === 0) {
        // Motion 0: Right-Hand Diagonal Cleave (fast torso twist + lunge)
        const swing = p < 0.24 ? -(p / 0.24) : -1 + Math.min(1, (p - 0.24) / 0.44) * 2.25;
        const s = swing * decay;
        cloned.position.z += env * 0.30;
        applyParentDeltaEuler(bones.Spine1, 0.20 * decay, s * 0.42, 0.08 * s);
        applyParentDeltaEuler(bones.Spine2, 0.18 * decay, s * 0.54, 0);
        applyParentDeltaEuler(bones.RightArm, (-1.85 + Math.max(0, swing + 1) * 0.65) * decay, s * 0.95, -0.55 * decay);
        applyParentDeltaEuler(bones.RightForeArm, -0.32 * decay, 0.35 * decay, 0);
        applyParentDeltaEuler(bones.LeftArm, -0.55 * decay, -0.45 * decay, 0.45 * decay);
      } else if (this.comboIndex === 1) {
        // Motion 1: Left-Hand Reverse Sweep (crouched wide slash)
        const swing = p < 0.24 ? -(p / 0.24) : -1 + Math.min(1, (p - 0.24) / 0.44) * 2.25;
        const s = swing * decay;
        cloned.position.z += env * 0.30;
        cloned.position.y -= env * 0.06;
        applyParentDeltaEuler(bones.Spine1, 0.24 * decay, -s * 0.42, -0.08 * s);
        applyParentDeltaEuler(bones.Spine2, 0.20 * decay, -s * 0.54, 0);
        applyParentDeltaEuler(bones.LeftArm, (-1.75 + Math.max(0, swing + 1) * 0.6) * decay, -s * 0.95, 0.55 * decay);
        applyParentDeltaEuler(bones.LeftForeArm, -0.32 * decay, -0.35 * decay, 0);
        applyParentDeltaEuler(bones.RightArm, -0.55 * decay, 0.45 * decay, -0.45 * decay);
      } else if (this.comboIndex === 2) {
        // Motion 2: Rapid 2-Hit Alternating Dual Flurry (Right -> Left combo)
        cloned.position.z += env * 0.34;
        const p1 = Math.min(1, p / 0.52);
        const p2 = Math.max(0, Math.min(1, (p - 0.42) / 0.58));
        const s1 = p < 0.54 ? (p1 < 0.28 ? -(p1 / 0.28) : -1 + Math.min(1, (p1 - 0.28) / 0.52) * 2.15) * (1 - Math.max(0, p1 - 0.8) * 5) : 0;
        const s2 = p > 0.42 ? (p2 < 0.28 ? -(p2 / 0.28) : -1 + Math.min(1, (p2 - 0.28) / 0.52) * 2.15) * (1 - Math.max(0, p2 - 0.78) * 4.5) : 0;
        const twist = s1 * 0.48 - s2 * 0.52;
        applyParentDeltaEuler(bones.Spine1, 0.25 * env, twist * 0.8, 0);
        applyParentDeltaEuler(bones.Spine2, 0.22 * env, twist, 0);
        applyParentDeltaEuler(bones.RightArm, -1.65 * Math.min(1, env * 1.4), s1 * 0.95, -0.5 * env);
        applyParentDeltaEuler(bones.LeftArm, -1.65 * Math.min(1, env * 1.4), -s2 * 0.95, 0.5 * env);
      } else if (this.comboIndex === 3) {
        // Motion 3: Leaping Twin-Cleaver Overhead X-Chop
        const chop = p < 0.30 ? -(p / 0.30) : -1 + Math.min(1, (p - 0.30) / 0.36) * 2.25;
        cloned.position.z += env * 0.42;
        cloned.position.y += env * 0.28;
        applyParentDeltaEuler(bones.Spine1, (0.38 * chop + 0.22) * decay, 0, 0);
        applyParentDeltaEuler(bones.Spine2, 0.30 * chop * decay, 0, 0);
        applyParentDeltaEuler(bones.RightArm, (-2.35 + Math.max(0, chop + 1) * 1.25) * decay, 0.60 * decay, -0.32 * decay);
        applyParentDeltaEuler(bones.LeftArm, (-2.35 + Math.max(0, chop + 1) * 1.25) * decay, -0.60 * decay, 0.32 * decay);
      } else {
        // Motion 4: 360° Dual-Cleaver Whirlwind Spin Slash
        cloned.rotation.y = p * Math.PI * 2;
        cloned.position.z += env * 0.28;
        cloned.position.y += env * 0.14;
        applyParentDeltaEuler(bones.Spine1, 0.26 * env, 0, 0);
        applyParentDeltaEuler(bones.Spine2, 0.22 * env, 0.3 * env, 0);
        applyParentDeltaEuler(bones.RightArm, -1.45 * env, 0.45 * env, -0.95 * env);
        applyParentDeltaEuler(bones.LeftArm, -1.45 * env, -0.45 * env, 0.95 * env);
      }
    },

    _applyPigCombatPose(p) {
      if (this.actionType !== 'attack') return;
      // Phase 1 (0..0.38): Quick crouch & pull-back telegraph, head lowered ready to ram
      if (p < 0.38) {
        const w = Math.sin((p / 0.38) * Math.PI * 0.5);
        cloned.position.z = baseOffsetZ - 0.24 * w;
        cloned.position.y = -0.05 * w;
        cloned.rotation.x = 0.14 * w;
        applyParentDeltaEuler(bones.Neck, 0.26 * w, 0, 0);
        applyParentDeltaEuler(bones.Head, 0.34 * w, 0, 0);
      } else if (p < 0.88) {
        // Phase 2 (0.38..0.88): High-speed forward rush charge with head down & upward gore snap
        const cp = (p - 0.38) / 0.50;
        const thrust = Math.sin(cp * Math.PI);
        cloned.position.z = baseOffsetZ + 0.36 * thrust;
        cloned.position.y = 0.12 * thrust;
        cloned.rotation.x = -0.10 * thrust;
        const gore = cp < 0.65 ? 0.32 : 0.32 - ((cp - 0.65) / 0.35) * 0.72;
        applyParentDeltaEuler(bones.Neck, gore * 0.65, 0, 0);
        applyParentDeltaEuler(bones.Head, gore, 0, 0);
      } else {
        // Phase 3 (0.88..1.0): Crisp skid-brake recovery
        const rp = (p - 0.88) / 0.12;
        cloned.rotation.x = -0.08 * (1 - rp);
      }
    },

    _applyForestPigCombatPose(p) {
      if (this.actionType === 'windup') {
        // Fierce boss roar/stomp telegraph before rage AoE or charge
        const w = Math.min(1, p * 1.4);
        const shake = Math.sin(performance.now() * 0.036) * 0.045;
        cloned.rotation.y = baseYaw + shake;
        cloned.position.y = Math.abs(Math.sin(performance.now() * 0.018)) * 0.14 * w;
        cloned.rotation.z = -0.12 * w;
        return;
      }
      if (this.actionType === 'attack') {
        const env = Math.sin(p * Math.PI);
        if (this.comboIndex === 2) {
          // Variant 2: Phase 2 Furious Rush Headbutt (low head-down gallop -> upward gore snap at end)
          const gore = p < 0.75 ? 0.20 : 0.20 - ((p - 0.75) / 0.25) * 0.45;
          cloned.position.z = baseOffsetZ + 0.35 * env;
          cloned.position.y = Math.abs(Math.sin(p * Math.PI * 3)) * 0.14;
          cloned.rotation.z = gore;
        } else if (this.comboIndex === 1) {
          // Variant 1: Heavy Earth Stomp Slam (rear up high -> crash down!)
          const leap = p < 0.42 ? Math.sin((p / 0.42) * Math.PI * 0.5) : Math.cos(((p - 0.42) / 0.58) * Math.PI * 0.5);
          cloned.position.y = Math.max(0, leap * 0.65);
          cloned.rotation.z = p < 0.45 ? -0.28 * leap : 0.22 * Math.sin(((p - 0.45) / 0.55) * Math.PI);
        } else {
          // Variant 0: Heavy Tusk Gore Lunge (forward cone attack)
          const lunge = p < 0.35 ? -(p / 0.35) * 0.38 : -0.38 + Math.min(1, (p - 0.35) / 0.35) * 1.25;
          const decay = p > 0.75 ? 1 - (p - 0.75) / 0.25 : 1;
          cloned.position.z = baseOffsetZ + lunge * decay;
          cloned.position.y = env * 0.26;
          cloned.rotation.z = (p < 0.35 ? -0.16 * (p / 0.35) : 0.18 * env) * decay;
        }
      }
    },

    _applyGoblinAssassinCombatPose(p) {
      if (this.actionType === 'stealth_leap') {
        // Skill 3: High acrobatic shadow jump before vanishing into 2s stealth
        const arch = Math.sin(p * Math.PI * 0.85);
        cloned.position.y = arch * 2.15;
        cloned.position.z = baseOffsetZ - p * 0.35;
        cloned.rotation.x = -p * 0.75;
        applyParentDeltaEuler(bones.Spine1, 0.32 * arch, 0, 0);
        applyParentDeltaEuler(bones.Spine2, 0.25 * arch, 0, 0);
        applyParentDeltaEuler(bones.RightArm, 0.35 * arch, -0.55 * arch, -0.75 * arch);
        applyParentDeltaEuler(bones.LeftArm, 0.35 * arch, 0.55 * arch, 0.75 * arch);
        return;
      }

      if (this.actionType === 'windup') {
        // Low coiled assassin stance, right dagger pulled back ready to strike
        const w = Math.min(1, p * 1.45);
        const tremble = Math.sin(performance.now() * 0.045) * 0.05;
        cloned.position.y = -0.14 * w;
        cloned.position.z = baseOffsetZ - 0.16 * w;
        applyParentDeltaEuler(bones.Spine1, 0.26 * w, -0.32 * w + tremble, 0);
        applyParentDeltaEuler(bones.Spine2, 0.22 * w, -0.38 * w, 0);
        applyParentDeltaEuler(bones.RightArm, 0.08 * w, -0.58 * w, -0.82 * w);
        applyParentDeltaEuler(bones.RightForeArm, 0.12 * w, 0.82 * w, 0);
        applyParentDeltaEuler(bones.LeftArm, 0.15 * w, 0.65 * w, 0.65 * w);
        return;
      }

      if (this.actionType !== 'attack') return;

      if (this.comboIndex === 0) {
        // Skill 1: Long-Arm Forward Thrust Dash (arm stretches fully straight forward while dashing!)
        const hold = p < 0.14 ? (p / 0.14) : (p > 0.82 ? (1 - p) / 0.18 : 1.0);
        cloned.position.y = -0.16 * hold;
        cloned.position.z = baseOffsetZ + 0.42 * hold;
        applyParentDeltaEuler(bones.Spine1, 0.34 * hold, 0.42 * hold, 0);
        applyParentDeltaEuler(bones.Spine2, 0.26 * hold, 0.48 * hold, 0);
        applyParentDeltaEuler(bones.Head, -0.24 * hold, -0.42 * hold, 0);
        // RightArm: rz(-1.15) lifts to horizontal, ry(+1.48) points straight forward (+Z)!
        applyParentDeltaEuler(bones.RightShoulder, 0, 0.25 * hold, 0);
        applyParentDeltaEuler(bones.RightArm, -0.06 * hold, 1.48 * hold, -1.15 * hold);
        applyParentDeltaEuler(bones.RightForeArm, -0.12 * hold, -0.34 * hold, 0);
        applyParentDeltaEuler(bones.LeftArm, 0.25 * hold, -0.75 * hold, 0.55 * hold);
      } else {
        // Skill 2: Rapid 3-Hit Back-and-Forth Stab Flurry!
        const decay = p > 0.86 ? (1 - p) / 0.14 : 1.0;
        const cycle = (p * 3.0) % 1.0; // 3 crisp thrust cycles
        // 0..0.28 pull back -> 0.28..0.68 explosive forward thrust -> 0.68..1.0 retract
        let thrust = 0;
        if (cycle < 0.28) {
          thrust = -Math.sin((cycle / 0.28) * Math.PI * 0.5);
        } else if (cycle < 0.68) {
          thrust = -1 + ((cycle - 0.28) / 0.40) * 2.0;
        } else {
          thrust = 1 - ((cycle - 0.68) / 0.32) * 1.4;
        }
        const fExt = Math.max(0, thrust);   // 0..1 forward reach
        const bRet = Math.max(0, -thrust);  // 0..1 pull-back cock

        cloned.position.y = -0.10 * decay;
        cloned.position.z = baseOffsetZ + (fExt * 0.34 - bRet * 0.14) * decay;
        applyParentDeltaEuler(bones.Spine1, 0.24 * decay, (fExt * 0.38 - bRet * 0.32) * decay, 0);
        applyParentDeltaEuler(bones.Spine2, 0.18 * decay, (fExt * 0.44 - bRet * 0.38) * decay, 0);
        applyParentDeltaEuler(bones.Head, -0.16 * decay, -(fExt * 0.32 - bRet * 0.25) * decay, 0);

        const armRy = (fExt * 1.48 - bRet * 0.68) * decay;
        const armRz = (-0.82 - fExt * 0.36) * decay;
        applyParentDeltaEuler(bones.RightArm, -0.05 * fExt * decay, armRy, armRz);
        applyParentDeltaEuler(bones.RightForeArm, (bRet * 0.22 - fExt * 0.14) * decay, (bRet * 0.92 - fExt * 0.34) * decay, 0);
        applyParentDeltaEuler(bones.LeftArm, 0.18 * decay, (bRet * 0.45 - fExt * 0.55) * decay, 0.62 * decay);
      }
    },

    _applyMagmaGoblinCombatPose(p) {
      if (this.actionType === 'windup') {
        const w = Math.min(1, p * 1.4);
        cloned.position.y = -0.08 * w;
        applyParentDeltaEuler(bones.Spine1, -0.18 * w, 0, 0);
        applyParentDeltaEuler(bones.RightArm, -0.45 * w, -0.35 * w, -1.25 * w);
        applyParentDeltaEuler(bones.LeftArm, -0.45 * w, 0.35 * w, 1.25 * w);
        return;
      }
      if (this.actionType !== 'attack') return;
      const env = Math.sin(p * Math.PI);
      const swing = p < 0.26 ? -(p / 0.26) : -1 + Math.min(1, (p - 0.26) / 0.44) * 2.25;
      const decay = p > 0.74 ? 1 - (p - 0.74) / 0.26 : 1;
      const s = swing * decay;
      cloned.position.z = baseOffsetZ + env * 0.28;
      if (this.comboIndex === 0) {
        // Right fierce molten claw swipe
        applyParentDeltaEuler(bones.Spine1, 0.20 * env, s * 0.42, 0);
        applyParentDeltaEuler(bones.Spine2, 0.16 * env, s * 0.50, 0);
        applyParentDeltaEuler(bones.RightArm, -0.18 * decay, s * 1.15, -0.88 * decay);
        applyParentDeltaEuler(bones.RightForeArm, -0.25 * decay, 0.45 * decay, 0);
        applyParentDeltaEuler(bones.LeftArm, 0.22 * env, -0.45 * env, 0.45 * env);
      } else if (this.comboIndex === 1) {
        // Left volcanic hook swipe
        applyParentDeltaEuler(bones.Spine1, 0.20 * env, -s * 0.42, 0);
        applyParentDeltaEuler(bones.Spine2, 0.16 * env, -s * 0.50, 0);
        applyParentDeltaEuler(bones.LeftArm, -0.18 * decay, -s * 1.15, 0.88 * decay);
        applyParentDeltaEuler(bones.LeftForeArm, -0.25 * decay, -0.45 * decay, 0);
        applyParentDeltaEuler(bones.RightArm, 0.22 * env, 0.45 * env, -0.45 * env);
      } else {
        // Heavy double-fist volcanic ground slam!
        const slam = p < 0.35 ? -(p / 0.35) : -1 + Math.min(1, (p - 0.35) / 0.35) * 2.2;
        cloned.position.y = Math.max(0, Math.sin(Math.min(1, p * 1.4) * Math.PI) * 0.28);
        applyParentDeltaEuler(bones.Spine1, (0.34 * slam + 0.12) * decay, 0, 0);
        applyParentDeltaEuler(bones.RightArm, (-0.35 + slam * 0.85) * decay, 0.45 * decay, (-1.15 + slam * 0.35) * decay);
        applyParentDeltaEuler(bones.LeftArm, (-0.35 + slam * 0.85) * decay, -0.45 * decay, (1.15 - slam * 0.35) * decay);
      }
    },

    _applyGoblinMageCombatPose(p) {
      if (this.actionType === 'windup') {
        // Arcane channeling stance: lift both druid staff & crystal wand skyward with gentle hover!
        const w = Math.min(1, p * 1.5);
        const pulse = Math.sin(performance.now() * 0.018) * 0.08;
        cloned.position.y = (0.14 + pulse * 0.4) * w;
        applyParentDeltaEuler(bones.Spine1, -0.16 * w, 0, 0);
        applyParentDeltaEuler(bones.Spine2, -0.14 * w, 0, 0);
        applyParentDeltaEuler(bones.Head, -0.12 * w, 0, 0);
        applyParentDeltaEuler(bones.RightArm, -0.35 * w, 0.55 * w, (-1.35 - pulse) * w);
        applyParentDeltaEuler(bones.RightForeArm, -0.22 * w, 0.28 * w, 0);
        applyParentDeltaEuler(bones.LeftArm, -0.28 * w, -0.55 * w, (1.28 + pulse) * w);
        applyParentDeltaEuler(bones.LeftForeArm, -0.22 * w, -0.28 * w, 0);
        return;
      }
      if (this.actionType !== 'attack') return;
      // Crisp Arcane Staff / Wand Release Cast!
      const env = Math.sin(p * Math.PI);
      const thrust = p < 0.25 ? -(p / 0.25) : -1 + Math.min(1, (p - 0.25) / 0.42) * 2.15;
      const decay = p > 0.72 ? 1 - (p - 0.72) / 0.28 : 1;
      const t = thrust * decay;
      cloned.position.y = env * 0.10;
      cloned.position.z = baseOffsetZ + Math.max(0, t) * 0.22;
      applyParentDeltaEuler(bones.Spine1, 0.18 * decay, t * 0.28, 0);
      applyParentDeltaEuler(bones.Spine2, 0.16 * decay, t * 0.34, 0);
      if (this.comboIndex === 0) {
        // Right-hand Druid Staff forward cast
        applyParentDeltaEuler(bones.RightArm, -0.12 * decay, (0.35 + t * 0.95) * decay, -1.05 * decay);
        applyParentDeltaEuler(bones.RightForeArm, -0.15 * decay, -0.20 * decay, 0);
        applyParentDeltaEuler(bones.LeftArm, 0.12 * decay, -0.45 * decay, 0.55 * decay);
      } else {
        // Left-hand Crystal Wand arcane sweep
        applyParentDeltaEuler(bones.LeftArm, -0.12 * decay, (-0.35 - t * 0.95) * decay, 1.05 * decay);
        applyParentDeltaEuler(bones.LeftForeArm, -0.15 * decay, 0.20 * decay, 0);
        applyParentDeltaEuler(bones.RightArm, 0.12 * decay, 0.45 * decay, -0.55 * decay);
      }
    },

    _applyOrcWarriorCombatPose(p) {
      if (this.actionType === 'windup') {
        const w = Math.min(1, p * 1.4);
        applyParentDeltaEuler(bones.Spine1, -0.14 * w, -0.42 * w, 0);
        applyParentDeltaEuler(bones.RightArm, -0.35 * w, -0.65 * w, -1.10 * w);
        applyParentDeltaEuler(bones.LeftArm, 0.15 * w, 0.35 * w, 0.45 * w);
        return;
      }
      if (this.actionType !== 'attack') return;
      const env = Math.sin(p * Math.PI);
      const swing = p < 0.28 ? -(p / 0.28) : -1 + Math.min(1, (p - 0.28) / 0.42) * 2.3;
      const decay = p > 0.74 ? 1 - (p - 0.74) / 0.26 : 1;
      const s = swing * decay;
      cloned.position.z = baseOffsetZ + env * 0.26;
      if (this.comboIndex === 2) {
        // Heavy overhead orcish cleaver chop!
        applyParentDeltaEuler(bones.Spine1, (0.30 * s + 0.10) * decay, 0.12 * decay, 0);
        applyParentDeltaEuler(bones.RightArm, (-0.25 + s * 0.95) * decay, 0.35 * decay, (-1.25 + s * 0.45) * decay);
        applyParentDeltaEuler(bones.RightForeArm, -0.22 * decay, 0.35 * decay, 0);
      } else {
        // Wide right-handed horizontal/diagonal cleaver slash
        const dir = this.comboIndex === 0 ? 1 : -1;
        applyParentDeltaEuler(bones.Spine1, 0.16 * env, dir * s * 0.48, 0);
        applyParentDeltaEuler(bones.Spine2, 0.14 * env, dir * s * 0.52, 0);
        applyParentDeltaEuler(bones.RightArm, -0.14 * decay, dir * s * 1.18, -0.92 * decay);
        applyParentDeltaEuler(bones.RightForeArm, -0.18 * decay, 0.42 * decay, 0);
        applyParentDeltaEuler(bones.LeftArm, 0.18 * env, -dir * 0.45 * env, 0.48 * env);
      }
    },

    _applyOrcArcherCombatPose(p) {
      if (this.actionType === 'windup') {
        const w = Math.min(1, p * 1.5);
        // Side-stance bow aim: extend left bow arm straight ahead, draw right arrow hand back!
        applyParentDeltaEuler(bones.Spine1, 0.04 * w, -0.58 * w, 0);
        applyParentDeltaEuler(bones.Spine2, 0.04 * w, -0.35 * w, 0);
        applyParentDeltaEuler(bones.Head, 0, 0.65 * w, 0);
        applyParentDeltaEuler(bones.LeftArm, -0.05 * w, 1.15 * w, 0.95 * w);
        applyParentDeltaEuler(bones.LeftForeArm, 0, 0.15 * w, 0);
        applyParentDeltaEuler(bones.RightArm, -0.12 * w, -0.78 * w, -1.05 * w);
        applyParentDeltaEuler(bones.RightForeArm, -0.25 * w, 1.35 * w, 0);
        return;
      }
      if (this.actionType !== 'attack') return;
      // Draw (0~0.55) -> Crisp Release Recoil (0.55~1.0)
      const draw = p < 0.55 ? Math.min(1, p / 0.42) : Math.max(0, 1 - (p - 0.55) / 0.35);
      const recoil = p >= 0.55 ? Math.sin(Math.min(1, (p - 0.55) / 0.45) * Math.PI) : 0;
      applyParentDeltaEuler(bones.Spine1, -0.08 * recoil, -0.55 * draw - 0.25 * recoil, 0);
      applyParentDeltaEuler(bones.Head, 0, 0.52 * draw + 0.22 * recoil, 0);
      applyParentDeltaEuler(bones.LeftArm, -0.06 * (draw + recoil), 1.10 * draw + 0.65 * recoil, (0.95 + 0.15 * recoil) * Math.max(draw, recoil));
      applyParentDeltaEuler(bones.RightArm, -0.14 * draw, -0.82 * draw - 0.95 * recoil, -1.02 * (draw + recoil * 0.7));
      applyParentDeltaEuler(bones.RightForeArm, -0.22 * draw, 1.35 * draw - 0.25 * recoil, 0);
    },

    _applyOrcBerserkerCombatPose(p) {
      if (this.actionType === 'windup') {
        // Intimidating Warlord Windup: hoist massive spiked mace high behind right shoulder!
        const w = Math.min(1, p * 1.45);
        cloned.position.y = -0.06 * w;
        applyParentDeltaEuler(bones.Spine1, -0.24 * w, -0.35 * w, 0);
        applyParentDeltaEuler(bones.Spine2, -0.18 * w, -0.28 * w, 0);
        applyParentDeltaEuler(bones.RightArm, -0.58 * w, -0.45 * w, -1.55 * w);
        applyParentDeltaEuler(bones.RightForeArm, -0.30 * w, 0.48 * w, 0);
        applyParentDeltaEuler(bones.LeftArm, -0.18 * w, 0.45 * w, 0.75 * w);
        return;
      }
      if (this.actionType !== 'attack') return;
      const env = Math.sin(p * Math.PI);
      const decay = p > 0.75 ? 1 - (p - 0.75) / 0.25 : 1;
      if (this.comboIndex === 0) {
        // Wide Heavy Horizontal Spiked Mace Cleave — strictly sweeps across front 90° telegraph cone!
        const sw = p < 0.22 ? -(p / 0.22) * 0.85 : -0.85 + Math.min(1, (p - 0.22) / 0.46) * 1.85;
        const s = sw * decay;
        cloned.position.z = baseOffsetZ + env * 0.28;
        applyParentDeltaEuler(bones.Spine1, 0.16 * env, s * 0.28, 0);
        applyParentDeltaEuler(bones.Spine2, 0.14 * env, s * 0.32, 0);
        applyParentDeltaEuler(bones.RightArm, -0.20 * decay, (0.18 + s * 0.88) * decay, -0.92 * decay);
        applyParentDeltaEuler(bones.RightForeArm, -0.18 * decay, 0.28 * decay, 0);
        applyParentDeltaEuler(bones.LeftArm, 0.16 * env, -0.38 * env, 0.48 * env);
      } else {
        // Colossal Overhead Earth-Shattering Mace Slam / Seismic Smash!
        const sl = p < 0.30 ? -(p / 0.30) : -1 + Math.min(1, (p - 0.30) / 0.36) * 2.35;
        const s = sl * decay;
        cloned.position.y = Math.max(0, Math.sin(Math.min(1, p * 1.35) * Math.PI) * 0.24);
        cloned.position.z = baseOffsetZ + Math.max(0, s) * 0.32;
        applyParentDeltaEuler(bones.Spine1, (0.38 * s + 0.12) * decay, 0, 0);
        applyParentDeltaEuler(bones.Spine2, (0.28 * s + 0.08) * decay, 0, 0);
        applyParentDeltaEuler(bones.RightArm, (-0.32 + s * 1.05) * decay, 0.38 * decay, (-1.45 + s * 0.65) * decay);
        applyParentDeltaEuler(bones.RightForeArm, -0.20 * decay, 0.25 * decay, 0);
        applyParentDeltaEuler(bones.LeftArm, (-0.15 + s * 0.55) * decay, -0.45 * decay, (0.85 - s * 0.35) * decay);
      }
    },

    _applyGhoulCombatPose(p) {
      if (this.actionType === 'windup') {
        const w = Math.min(1, p * 1.4);
        cloned.position.y = -0.14 * w;
        cloned.position.z = baseOffsetZ - 0.16 * w;
        applyParentDeltaEuler(bones.Spine, 0.24 * w, 0, 0);
        applyParentDeltaEuler(bones.Neck, -0.30 * w, 0, 0);
        applyParentDeltaEuler(bones.Jaw, 0.55 * w, 0, 0);
        return;
      }
      if (this.actionType !== 'attack') return;
      const env = Math.sin(p * Math.PI);
      const decay = p > 0.76 ? 1 - (p - 0.76) / 0.24 : 1;
      if (this.comboIndex === 0) {
        const sw = p < 0.28 ? -(p / 0.28) : -1 + Math.min(1, (p - 0.28) / 0.42) * 2.2;
        const s = sw * decay;
        cloned.position.y = env * 0.18;
        cloned.position.z = baseOffsetZ + env * 0.34;
        applyParentDeltaEuler(bones.Chest, -0.22 * env, s * 0.30, 0);
        applyParentDeltaEuler(bones.Neck, 0.24 * env, 0, 0);
        applyParentDeltaEuler(bones.Jaw, 0.68 * env, 0, 0);
        applyParentDeltaEuler(bones.RightFrontUpLeg, (-0.95 + Math.max(0, s) * 0.95) * decay, 0, -0.25 * decay);
        applyParentDeltaEuler(bones.LeftFrontUpLeg, -0.35 * env, 0, 0.18 * env);
      } else {
        const arc = Math.sin(p * Math.PI);
        const snap = p > 0.42 && p < 0.72 ? Math.sin(((p - 0.42) / 0.30) * Math.PI) : 0;
        cloned.position.y = arc * 0.46;
        cloned.position.z = baseOffsetZ + arc * 0.42;
        cloned.rotation.x = (p < 0.45 ? -0.26 * (p / 0.45) : 0.24 * Math.sin(((p - 0.45) / 0.55) * Math.PI));
        applyParentDeltaEuler(bones.Spine, -0.20 * arc, 0, 0);
        applyParentDeltaEuler(bones.Head, 0.25 * snap, 0, 0);
        applyParentDeltaEuler(bones.Jaw, (0.85 * arc - 0.55 * snap), 0, 0);
        applyParentDeltaEuler(bones.LeftFrontUpLeg, -0.88 * arc, 0, 0.22 * arc);
        applyParentDeltaEuler(bones.RightFrontUpLeg, -0.88 * arc, 0, -0.22 * arc);
      }
    },

    _applyAshenTrollCombatPose(p) {
      if (this.actionType === 'windup') {
        const w = Math.min(1, p * 1.35);
        cloned.position.y = 0.06 * w;
        applyParentDeltaEuler(bones.Spine1, -0.22 * w, 0, 0);
        applyParentDeltaEuler(bones.Spine2, -0.18 * w, 0, 0);
        applyParentDeltaEuler(bones.Head, -0.24 * w, 0, 0);
        applyParentDeltaEuler(bones.RightArm, -0.45 * w, 0.25 * w, -1.35 * w);
        applyParentDeltaEuler(bones.LeftArm, -0.45 * w, -0.25 * w, 1.35 * w);
        applyParentDeltaEuler(bones.RightForeArm, -0.25 * w, 0.35 * w, 0);
        applyParentDeltaEuler(bones.LeftForeArm, -0.25 * w, -0.35 * w, 0);
        return;
      }
      if (this.actionType !== 'attack') return;
      const env = Math.sin(p * Math.PI);
      const decay = p > 0.76 ? 1 - (p - 0.76) / 0.24 : 1;
      if (this.comboIndex === 0) {
        const sw = p < 0.22 ? -(p / 0.22) * 0.85 : -0.85 + Math.min(1, (p - 0.22) / 0.46) * 1.85;
        const s = sw * decay;
        cloned.position.z = baseOffsetZ + env * 0.30;
        applyParentDeltaEuler(bones.Spine1, 0.16 * env, s * 0.28, 0);
        applyParentDeltaEuler(bones.Spine2, 0.14 * env, s * 0.32, 0);
        applyParentDeltaEuler(bones.RightArm, -0.22 * decay, (0.20 + s * 0.90) * decay, -0.88 * decay);
        applyParentDeltaEuler(bones.RightForeArm, -0.20 * decay, 0.30 * decay, 0);
        applyParentDeltaEuler(bones.LeftArm, 0.18 * env, -0.38 * env, 0.45 * env);
      } else if (this.comboIndex === 1) {
        const sl = p < 0.28 ? -(p / 0.28) : -1 + Math.min(1, (p - 0.28) / 0.38) * 2.30;
        const s = sl * decay;
        cloned.position.y = Math.max(0, Math.sin(Math.min(1, p * 1.35) * Math.PI) * 0.28);
        cloned.position.z = baseOffsetZ + Math.max(0, s) * 0.34;
        applyParentDeltaEuler(bones.Spine1, (0.36 * s + 0.14) * decay, 0, 0);
        applyParentDeltaEuler(bones.Spine2, (0.28 * s + 0.10) * decay, 0, 0);
        applyParentDeltaEuler(bones.RightArm, (-0.35 + s * 1.05) * decay, 0.32 * decay, (-1.30 + s * 0.72) * decay);
        applyParentDeltaEuler(bones.LeftArm, (-0.35 + s * 1.05) * decay, -0.32 * decay, (1.30 - s * 0.72) * decay);
      } else {
        const th = p < 0.34 ? -(p / 0.34) : -1 + Math.min(1, (p - 0.34) / 0.36) * 2.25;
        const s = th * decay;
        cloned.position.z = baseOffsetZ + Math.max(0, s) * 0.26;
        applyParentDeltaEuler(bones.Spine1, 0.18 * s * decay, s * 0.34, 0);
        applyParentDeltaEuler(bones.Spine2, 0.15 * s * decay, s * 0.38, 0);
        applyParentDeltaEuler(bones.Head, -0.22 * env, 0, 0);
        applyParentDeltaEuler(bones.RightArm, (-0.42 + s * 1.15) * decay, s * 0.55, -1.10 * decay);
        applyParentDeltaEuler(bones.LeftArm, -0.25 * env, -0.45 * env, 0.65 * env);
      }
    },

    _applyTreeGolemCombatPose(p) {
      if (this.actionType === 'windup') {
        const w = Math.min(1, p * 1.4);
        cloned.position.y = 0.04 * w;
        applyParentDeltaEuler(bones.Spine1, -0.16 * w, 0, 0);
        applyParentDeltaEuler(bones.RightArm, -0.35 * w, 0.25 * w, -1.15 * w);
        applyParentDeltaEuler(bones.LeftArm, -0.35 * w, -0.25 * w, 1.15 * w);
        return;
      }
      if (this.actionType !== 'attack') return;
      const env = Math.sin(p * Math.PI);
      const decay = p > 0.76 ? 1 - (p - 0.76) / 0.24 : 1;
      if (this.comboIndex === 0) {
        // Heavy Timber Haymaker Sweep
        const sw = p < 0.26 ? -(p / 0.26) * 0.90 : -0.90 + Math.min(1, (p - 0.26) / 0.44) * 1.95;
        const s = sw * decay;
        cloned.position.z = baseOffsetZ + env * 0.26;
        applyParentDeltaEuler(bones.Spine1, 0.14 * env, s * 0.30, 0);
        applyParentDeltaEuler(bones.Spine2, 0.12 * env, s * 0.34, 0);
        applyParentDeltaEuler(bones.RightArm, -0.20 * decay, (0.18 + s * 0.88) * decay, -0.82 * decay);
        applyParentDeltaEuler(bones.LeftArm, 0.16 * env, -0.32 * env, 0.40 * env);
      } else {
        // Two-Handed Overhead Branch Slam
        const sl = p < 0.30 ? -(p / 0.30) : -1 + Math.min(1, (p - 0.30) / 0.38) * 2.25;
        const s = sl * decay;
        cloned.position.y = Math.max(0, Math.sin(Math.min(1, p * 1.35) * Math.PI) * 0.22);
        cloned.position.z = baseOffsetZ + Math.max(0, s) * 0.28;
        applyParentDeltaEuler(bones.Spine1, (0.30 * s + 0.12) * decay, 0, 0);
        applyParentDeltaEuler(bones.RightArm, (-0.30 + s * 1.00) * decay, 0.26 * decay, (-1.22 + s * 0.68) * decay);
        applyParentDeltaEuler(bones.LeftArm, (-0.30 + s * 1.00) * decay, -0.26 * decay, (1.22 - s * 0.68) * decay);
      }
    },

    _applyRootColossusCombatPose(p) {
      if (this.actionType === 'windup') {
        const w = Math.min(1, p * 1.35);
        cloned.position.y = 0.08 * w;
        applyParentDeltaEuler(bones.Spine1, -0.20 * w, 0, 0);
        applyParentDeltaEuler(bones.Spine2, -0.18 * w, 0, 0);
        applyParentDeltaEuler(bones.Head, -0.20 * w, 0, 0);
        applyParentDeltaEuler(bones.RightArm, -0.40 * w, 0.22 * w, -1.30 * w);
        applyParentDeltaEuler(bones.LeftArm, -0.40 * w, -0.22 * w, 1.30 * w);
        applyParentDeltaEuler(bones.RightForeArm, -0.22 * w, 0.32 * w, 0);
        applyParentDeltaEuler(bones.LeftForeArm, -0.22 * w, -0.32 * w, 0);
        return;
      }
      if (this.actionType !== 'attack') return;
      const env = Math.sin(p * Math.PI);
      const decay = p > 0.76 ? 1 - (p - 0.76) / 0.24 : 1;
      if (this.comboIndex === 0) {
        // Colossal Timber Horizontal Sweep (Front 90° Cone)
        const sw = p < 0.24 ? -(p / 0.24) * 0.85 : -0.85 + Math.min(1, (p - 0.24) / 0.44) * 1.85;
        const s = sw * decay;
        cloned.position.z = baseOffsetZ + env * 0.34;
        applyParentDeltaEuler(bones.Spine1, 0.14 * env, s * 0.26, 0);
        applyParentDeltaEuler(bones.Spine2, 0.14 * env, s * 0.32, 0);
        applyParentDeltaEuler(bones.RightArm, -0.18 * decay, (0.20 + s * 0.86) * decay, -0.82 * decay);
        applyParentDeltaEuler(bones.LeftArm, 0.18 * env, -0.36 * env, 0.45 * env);
      } else if (this.comboIndex === 1) {
        // Earth-Piercing Two-Handed Root Slam
        const sl = p < 0.28 ? -(p / 0.28) : -1 + Math.min(1, (p - 0.28) / 0.38) * 2.35;
        const s = sl * decay;
        cloned.position.y = Math.max(0, Math.sin(Math.min(1, p * 1.3) * Math.PI) * 0.26);
        cloned.position.z = baseOffsetZ + Math.max(0, s) * 0.36;
        applyParentDeltaEuler(bones.Spine1, (0.34 * s + 0.14) * decay, 0, 0);
        applyParentDeltaEuler(bones.Spine2, (0.26 * s + 0.10) * decay, 0, 0);
        applyParentDeltaEuler(bones.RightArm, (-0.34 + s * 1.05) * decay, 0.30 * decay, (-1.28 + s * 0.70) * decay);
        applyParentDeltaEuler(bones.LeftArm, (-0.34 + s * 1.05) * decay, -0.30 * decay, (1.28 - s * 0.70) * decay);
      } else {
        // Ancient Canopy Roar / Thorn Seed Volley Cast
        const th = p < 0.32 ? -(p / 0.32) : -1 + Math.min(1, (p - 0.32) / 0.36) * 2.20;
        const s = th * decay;
        cloned.position.z = baseOffsetZ + Math.max(0, s) * 0.24;
        applyParentDeltaEuler(bones.Spine1, -0.12 * env + 0.16 * s * decay, s * 0.24, 0);
        applyParentDeltaEuler(bones.Head, -0.26 * env, 0, 0);
        applyParentDeltaEuler(bones.RightArm, (-0.38 + s * 0.95) * decay, s * 0.42, -1.05 * decay);
        applyParentDeltaEuler(bones.LeftArm, (-0.38 + s * 0.95) * decay, -s * 0.42, 1.05 * decay);
      }
    },

    _applyMagmaGolemCombatPose(p) {
      if (this.actionType === 'windup') {
        const w = Math.min(1, p * 1.4);
        cloned.position.y = 0.04 * w;
        applyParentDeltaEuler(bones.Spine1, -0.18 * w, 0, 0);
        applyParentDeltaEuler(bones.RightArm, -0.38 * w, 0.24 * w, -1.18 * w);
        applyParentDeltaEuler(bones.LeftArm, -0.38 * w, -0.24 * w, 1.18 * w);
        return;
      }
      if (this.actionType !== 'attack') return;
      const env = Math.sin(p * Math.PI);
      const decay = p > 0.76 ? 1 - (p - 0.76) / 0.24 : 1;
      if (this.comboIndex === 0) {
        const sw = p < 0.25 ? -(p / 0.25) * 0.92 : -0.92 + Math.min(1, (p - 0.25) / 0.44) * 2.00;
        const s = sw * decay;
        cloned.position.z = baseOffsetZ + env * 0.28;
        applyParentDeltaEuler(bones.Spine1, 0.14 * env, s * 0.30, 0);
        applyParentDeltaEuler(bones.Spine2, 0.12 * env, s * 0.34, 0);
        applyParentDeltaEuler(bones.RightArm, -0.22 * decay, (0.20 + s * 0.90) * decay, -0.84 * decay);
        applyParentDeltaEuler(bones.LeftArm, 0.16 * env, -0.32 * env, 0.42 * env);
      } else {
        const sl = p < 0.30 ? -(p / 0.30) : -1 + Math.min(1, (p - 0.30) / 0.38) * 2.30;
        const s = sl * decay;
        cloned.position.y = Math.max(0, Math.sin(Math.min(1, p * 1.35) * Math.PI) * 0.24);
        cloned.position.z = baseOffsetZ + Math.max(0, s) * 0.30;
        applyParentDeltaEuler(bones.Spine1, (0.32 * s + 0.12) * decay, 0, 0);
        applyParentDeltaEuler(bones.RightArm, (-0.32 + s * 1.02) * decay, 0.28 * decay, (-1.24 + s * 0.70) * decay);
        applyParentDeltaEuler(bones.LeftArm, (-0.32 + s * 1.02) * decay, -0.28 * decay, (1.24 - s * 0.70) * decay);
      }
    },

    _applyBoneColossusCombatPose(p) {
      if (this.actionType === 'windup') {
        const w = Math.min(1, p * 1.35);
        cloned.position.y = 0.08 * w;
        applyParentDeltaEuler(bones.Spine1, -0.22 * w, 0, 0);
        applyParentDeltaEuler(bones.Spine2, -0.20 * w, 0, 0);
        applyParentDeltaEuler(bones.Head, -0.22 * w, 0, 0);
        applyParentDeltaEuler(bones.RightArm, -0.42 * w, 0.24 * w, -1.32 * w);
        applyParentDeltaEuler(bones.LeftArm, -0.42 * w, -0.24 * w, 1.32 * w);
        return;
      }
      if (this.actionType !== 'attack') return;
      const env = Math.sin(p * Math.PI);
      const decay = p > 0.76 ? 1 - (p - 0.76) / 0.24 : 1;
      if (this.comboIndex === 0) {
        const sw = p < 0.24 ? -(p / 0.24) * 0.88 : -0.88 + Math.min(1, (p - 0.24) / 0.44) * 1.92;
        const s = sw * decay;
        cloned.position.z = baseOffsetZ + env * 0.34;
        applyParentDeltaEuler(bones.Spine1, 0.16 * env, s * 0.28, 0);
        applyParentDeltaEuler(bones.Spine2, 0.14 * env, s * 0.34, 0);
        applyParentDeltaEuler(bones.RightArm, -0.20 * decay, (0.20 + s * 0.88) * decay, -0.85 * decay);
        applyParentDeltaEuler(bones.LeftArm, 0.18 * env, -0.38 * env, 0.48 * env);
      } else if (this.comboIndex === 1) {
        const sl = p < 0.28 ? -(p / 0.28) : -1 + Math.min(1, (p - 0.28) / 0.38) * 2.40;
        const s = sl * decay;
        cloned.position.y = Math.max(0, Math.sin(Math.min(1, p * 1.3) * Math.PI) * 0.28);
        cloned.position.z = baseOffsetZ + Math.max(0, s) * 0.36;
        applyParentDeltaEuler(bones.Spine1, (0.36 * s + 0.14) * decay, 0, 0);
        applyParentDeltaEuler(bones.Spine2, (0.28 * s + 0.10) * decay, 0, 0);
        applyParentDeltaEuler(bones.RightArm, (-0.36 + s * 1.08) * decay, 0.30 * decay, (-1.30 + s * 0.72) * decay);
        applyParentDeltaEuler(bones.LeftArm, (-0.36 + s * 1.08) * decay, -0.30 * decay, (1.30 - s * 0.72) * decay);
      } else {
        const th = p < 0.30 ? -(p / 0.30) : -1 + Math.min(1, (p - 0.30) / 0.36) * 2.25;
        const s = th * decay;
        cloned.position.z = baseOffsetZ + Math.max(0, s) * 0.24;
        applyParentDeltaEuler(bones.Spine1, -0.14 * env + 0.18 * s * decay, s * 0.26, 0);
        applyParentDeltaEuler(bones.Head, -0.28 * env, 0, 0);
        applyParentDeltaEuler(bones.RightArm, (-0.40 + s * 0.96) * decay, s * 0.42, -1.08 * decay);
        applyParentDeltaEuler(bones.LeftArm, (-0.40 + s * 0.96) * decay, -s * 0.42, 1.08 * decay);
      }
    },

    _applyBogGolemCombatPose(p) {
      if (this.actionType === 'windup') {
        const w = Math.min(1, p * 1.4);
        cloned.position.y = 0.04 * w;
        applyParentDeltaEuler(bones.Spine1, -0.18 * w, 0, 0);
        applyParentDeltaEuler(bones.RightArm, -0.36 * w, 0.22 * w, -1.12 * w);
        applyParentDeltaEuler(bones.LeftArm, -0.36 * w, -0.22 * w, 1.12 * w);
        return;
      }
      if (this.actionType !== 'attack') return;
      const env = Math.sin(p * Math.PI);
      const decay = p > 0.76 ? 1 - (p - 0.76) / 0.24 : 1;
      if (this.comboIndex === 0) {
        const sw = p < 0.26 ? -(p / 0.26) * 0.92 : -0.92 + Math.min(1, (p - 0.26) / 0.44) * 2.02;
        const s = sw * decay;
        cloned.position.z = baseOffsetZ + env * 0.28;
        applyParentDeltaEuler(bones.Spine1, 0.14 * env, s * 0.30, 0);
        applyParentDeltaEuler(bones.Spine2, 0.14 * env, s * 0.34, 0);
        applyParentDeltaEuler(bones.RightArm, -0.22 * decay, (0.20 + s * 0.92) * decay, -0.82 * decay);
        applyParentDeltaEuler(bones.LeftArm, 0.16 * env, -0.34 * env, 0.42 * env);
      } else {
        const sl = p < 0.30 ? -(p / 0.30) : -1 + Math.min(1, (p - 0.30) / 0.38) * 2.32;
        const s = sl * decay;
        cloned.position.y = Math.max(0, Math.sin(Math.min(1, p * 1.35) * Math.PI) * 0.22);
        cloned.position.z = baseOffsetZ + Math.max(0, s) * 0.32;
        applyParentDeltaEuler(bones.Spine1, (0.34 * s + 0.12) * decay, 0, 0);
        applyParentDeltaEuler(bones.RightArm, (-0.34 + s * 1.04) * decay, 0.28 * decay, (-1.22 + s * 0.68) * decay);
        applyParentDeltaEuler(bones.LeftArm, (-0.34 + s * 1.04) * decay, -0.28 * decay, (1.22 - s * 0.68) * decay);
      }
    },

    _applyFlowerTreeGolemCombatPose(p) {
      if (this.actionType === 'windup') {
        const w = Math.min(1, p * 1.4);
        const pulse = Math.sin(performance.now() * 0.018) * 0.06;
        cloned.position.y = (0.12 + pulse) * w;
        applyParentDeltaEuler(bones.Spine1, -0.16 * w, 0, 0);
        applyParentDeltaEuler(bones.Spine2, -0.14 * w, 0, 0);
        applyParentDeltaEuler(bones.RightArm, -0.38 * w, 0.42 * w, (-1.28 - pulse) * w);
        applyParentDeltaEuler(bones.LeftArm, -0.38 * w, -0.42 * w, (1.28 + pulse) * w);
        return;
      }
      if (this.actionType !== 'attack') return;
      const env = Math.sin(p * Math.PI);
      const decay = p > 0.76 ? 1 - (p - 0.76) / 0.24 : 1;
      if (this.comboIndex === 0) {
        // Graceful vine whip cross-sweep
        const sw = p < 0.24 ? -(p / 0.24) * 0.90 : -0.90 + Math.min(1, (p - 0.24) / 0.44) * 1.96;
        const s = sw * decay;
        cloned.position.z = baseOffsetZ + env * 0.28;
        applyParentDeltaEuler(bones.Spine1, 0.14 * env, s * 0.34, 0);
        applyParentDeltaEuler(bones.Spine2, 0.14 * env, s * 0.38, 0);
        applyParentDeltaEuler(bones.RightArm, -0.18 * decay, (0.24 + s * 0.94) * decay, -0.88 * decay);
        applyParentDeltaEuler(bones.LeftArm, 0.14 * env, -0.42 * env, 0.56 * env);
      } else if (this.comboIndex === 1) {
        // Blooming Radiance / Petal Orbit Cast (arms open wide skyward)
        cloned.position.y = env * 0.26;
        applyParentDeltaEuler(bones.Spine1, -0.22 * env, 0, 0);
        applyParentDeltaEuler(bones.Spine2, -0.18 * env, 0, 0);
        applyParentDeltaEuler(bones.Head, -0.24 * env, 0, 0);
        applyParentDeltaEuler(bones.RightArm, -0.45 * env, -0.55 * env, -1.45 * env);
        applyParentDeltaEuler(bones.LeftArm, -0.45 * env, 0.55 * env, 1.45 * env);
      } else {
        // Thorn Vine Wrap / Seed Detonation Spin Cast
        cloned.rotation.y = baseYaw + p * Math.PI * 2;
        cloned.position.y = env * 0.18;
        applyParentDeltaEuler(bones.Spine2, 0.16 * env, 0.25 * env, 0);
        applyParentDeltaEuler(bones.RightArm, -0.22 * env, 0.45 * env, -1.18 * env);
        applyParentDeltaEuler(bones.LeftArm, -0.22 * env, -0.45 * env, 1.18 * env);
      }
    },

    _applySeaOccultistCombatPose(p) {
      if (this.actionType === 'windup') {
        const w = Math.min(1, p * 1.4);
        cloned.position.y = 0.08 * w;
        applyParentDeltaEuler(bones.Spine1, -0.18 * w, 0, 0);
        applyParentDeltaEuler(bones.RightArm, -0.42 * w, 0.25 * w, -1.20 * w);
        applyParentDeltaEuler(bones.LeftArm, -0.42 * w, -0.25 * w, 1.20 * w);
        return;
      }
      if (this.actionType !== 'attack') return;
      const env = Math.sin(p * Math.PI);
      const decay = p > 0.76 ? 1 - (p - 0.76) / 0.24 : 1;
      if (this.comboIndex === 0) {
        const sw = p < 0.26 ? -(p / 0.26) * 0.90 : -0.90 + Math.min(1, (p - 0.26) / 0.44) * 1.98;
        const s = sw * decay;
        cloned.position.z = baseOffsetZ + env * 0.26;
        applyParentDeltaEuler(bones.Spine1, 0.14 * env, s * 0.34, 0);
        applyParentDeltaEuler(bones.RightArm, -0.20 * decay, (0.22 + s * 0.96) * decay, -0.78 * decay);
        applyParentDeltaEuler(bones.LeftArm, 0.12 * env, -0.36 * env, 0.46 * env);
      } else {
        // Abyssal ink-orb / sea-curse channel cast
        cloned.position.y = env * 0.18;
        cloned.position.z = baseOffsetZ + env * 0.22;
        applyParentDeltaEuler(bones.Spine1, -0.16 * env, 0, 0);
        applyParentDeltaEuler(bones.RightArm, -0.52 * env, 0.42 * env, -1.24 * env);
        applyParentDeltaEuler(bones.LeftArm, -0.52 * env, -0.42 * env, 1.24 * env);
      }
    },

    _applyUndeadPirateCombatPose(p) {
      if (this.actionType === 'windup') {
        const w = Math.min(1, p * 1.35);
        cloned.position.y = 0.06 * w;
        applyParentDeltaEuler(bones.Spine1, -0.20 * w, -0.24 * w, 0);
        applyParentDeltaEuler(bones.Spine2, -0.16 * w, -0.26 * w, 0);
        applyParentDeltaEuler(bones.RightArm, -0.46 * w, 0.36 * w, -1.36 * w);
        applyParentDeltaEuler(bones.LeftArm, -0.18 * w, -0.28 * w, 0.68 * w);
        return;
      }
      if (this.actionType !== 'attack') return;
      const env = Math.sin(p * Math.PI);
      const decay = p > 0.76 ? 1 - (p - 0.76) / 0.24 : 1;
      if (this.comboIndex === 0) {
        // Sweeping Ghost Cutlass Slash
        const sw = p < 0.22 ? -(p / 0.22) * 0.95 : -0.95 + Math.min(1, (p - 0.22) / 0.44) * 2.10;
        const s = sw * decay;
        cloned.position.z = baseOffsetZ + env * 0.34;
        applyParentDeltaEuler(bones.Spine1, 0.16 * env, s * 0.38, 0);
        applyParentDeltaEuler(bones.Spine2, 0.16 * env, s * 0.44, 0);
        applyParentDeltaEuler(bones.RightArm, -0.20 * decay, (0.28 + s * 1.04) * decay, -0.92 * decay);
        applyParentDeltaEuler(bones.LeftArm, 0.16 * env, -0.44 * env, 0.52 * env);
      } else if (this.comboIndex === 1) {
        // Captain's Broadside / Anchor Command Signal (dramatic skyward command thrust)
        cloned.position.y = env * 0.24;
        applyParentDeltaEuler(bones.Spine1, -0.24 * env, 0, 0);
        applyParentDeltaEuler(bones.Head, -0.26 * env, 0, 0);
        applyParentDeltaEuler(bones.RightArm, -0.58 * env, -0.35 * env, -1.52 * env);
        applyParentDeltaEuler(bones.LeftArm, -0.32 * env, 0.42 * env, 1.15 * env);
      } else {
        // Abyssal Maelstrom Vortex Spin Cast
        cloned.rotation.y = baseYaw + p * Math.PI * 2;
        cloned.position.y = env * 0.18;
        applyParentDeltaEuler(bones.Spine2, 0.18 * env, 0.28 * env, 0);
        applyParentDeltaEuler(bones.RightArm, -0.26 * env, 0.48 * env, -1.24 * env);
        applyParentDeltaEuler(bones.LeftArm, -0.26 * env, -0.48 * env, 1.24 * env);
      }
    },

    _applySkeletonWarriorCombatPose(p) {
      if (this.actionType === 'windup') {
        const w = Math.min(1, p * 1.4);
        cloned.position.y = 0.06 * w;
        applyParentDeltaEuler(bones.Spine1, -0.16 * w, -0.22 * w, 0);
        applyParentDeltaEuler(bones.RightArm, -0.44 * w, 0.34 * w, -1.26 * w);
        applyParentDeltaEuler(bones.LeftArm, 0.14 * w, -0.26 * w, 0.56 * w);
        return;
      }
      if (this.actionType !== 'attack') return;
      const env = Math.sin(p * Math.PI);
      const decay = p > 0.76 ? 1 - (p - 0.76) / 0.24 : 1;
      if (this.comboIndex === 0) {
        const sw = p < 0.24 ? -(p / 0.24) * 0.92 : -0.92 + Math.min(1, (p - 0.24) / 0.44) * 2.02;
        const s = sw * decay;
        cloned.position.z = baseOffsetZ + env * 0.28;
        applyParentDeltaEuler(bones.Spine1, 0.14 * env, s * 0.36, 0);
        applyParentDeltaEuler(bones.RightArm, -0.18 * decay, (0.24 + s * 1.00) * decay, -0.84 * decay);
        applyParentDeltaEuler(bones.LeftArm, 0.14 * env, -0.34 * env, 0.44 * env);
      } else {
        // Overhead Bone Cleave / Cross Wave Cast
        const slam = p < 0.36 ? -(p / 0.36) * 1.15 : -1.15 + Math.min(1, (p - 0.36) / 0.34) * 2.28;
        const s = slam * decay;
        cloned.position.y = env * 0.16;
        cloned.position.z = baseOffsetZ + env * 0.30;
        applyParentDeltaEuler(bones.Spine1, s * 0.26, 0, 0);
        applyParentDeltaEuler(bones.RightArm, s * 0.52, 0.24 * decay, -1.06 * decay);
        applyParentDeltaEuler(bones.LeftArm, s * 0.52, -0.24 * decay, 1.06 * decay);
      }
    },

    _applySkeletonKingCombatPose(p) {
      if (this.actionType === 'windup') {
        const w = Math.min(1, p * 1.35);
        cloned.position.y = 0.08 * w;
        applyParentDeltaEuler(bones.Spine1, -0.22 * w, -0.26 * w, 0);
        applyParentDeltaEuler(bones.Spine2, -0.18 * w, -0.28 * w, 0);
        applyParentDeltaEuler(bones.RightArm, -0.52 * w, 0.38 * w, -1.42 * w);
        applyParentDeltaEuler(bones.LeftArm, -0.28 * w, -0.32 * w, 0.92 * w);
        return;
      }
      if (this.actionType !== 'attack') return;
      const env = Math.sin(p * Math.PI);
      const decay = p > 0.76 ? 1 - (p - 0.76) / 0.24 : 1;
      if (this.comboIndex === 0) {
        // Heavy Sovereign Greatsword Double Cleave
        const sw = p < 0.22 ? -(p / 0.22) * 0.98 : -0.98 + Math.min(1, (p - 0.22) / 0.44) * 2.18;
        const s = sw * decay;
        cloned.position.z = baseOffsetZ + env * 0.36;
        applyParentDeltaEuler(bones.Spine1, 0.16 * env, s * 0.40, 0);
        applyParentDeltaEuler(bones.Spine2, 0.18 * env, s * 0.46, 0);
        applyParentDeltaEuler(bones.RightArm, -0.22 * decay, (0.30 + s * 1.08) * decay, -0.96 * decay);
        applyParentDeltaEuler(bones.LeftArm, 0.16 * env, -0.44 * env, 0.56 * env);
      } else if (this.comboIndex === 1) {
        // Reaper's Cross / Bone Cage Command Slam
        const slam = p < 0.34 ? -(p / 0.34) * 1.20 : -1.20 + Math.min(1, (p - 0.34) / 0.34) * 2.40;
        const s = slam * decay;
        cloned.position.y = env * 0.26;
        applyParentDeltaEuler(bones.Spine1, s * 0.28, 0, 0);
        applyParentDeltaEuler(bones.Head, -0.22 * env, 0, 0);
        applyParentDeltaEuler(bones.RightArm, s * 0.56, 0.32 * decay, -1.32 * decay);
        applyParentDeltaEuler(bones.LeftArm, s * 0.56, -0.32 * decay, 1.32 * decay);
      } else {
        // Necromantic Vortex / Guillotine Spin Release
        cloned.rotation.y = baseYaw + p * Math.PI * 2;
        cloned.position.y = env * 0.20;
        applyParentDeltaEuler(bones.Spine2, 0.18 * env, 0.30 * env, 0);
        applyParentDeltaEuler(bones.RightArm, -0.28 * env, 0.52 * env, -1.28 * env);
        applyParentDeltaEuler(bones.LeftArm, -0.28 * env, -0.52 * env, 1.28 * env);
      }
    }
  };

  wrapper.userData = {
    isGlb: true,
    glbKey: key,
    animCtrl: ctrl,
    clonedMats: uniqueMats,
    weaponPivot: { rotation: { x: 0, y: 0, z: 0 } }
  };

  return wrapper;
}

// ==========================================
// 3D COMBAT VFX MANAGER (Slash Arcs, Skill Waves, Hit Sparks, Dying Collapses)
// ==========================================
export function createCombatVfxManager(scene) {
  const dyingEntities = [];

  // Shared unit geometries (created ONCE, never allocated/disposed per hit!)
  const sharedSparkGeo = new THREE.OctahedronGeometry(0.085, 0);

  // === v21.45 RAZOR-SHARP ANIME CRESCENT SLASH & SLEEK SHOCKWAVE GEOMETRIES ===
  function createTaperedCrescentGeo(arcAngle = Math.PI * 1.42, rOuter = 1.0, maxThick = 0.27, yRise = 0.24, segs = 40) {
    const pos = [];
    const uvs = [];
    const idx = [];
    for (let i = 0; i <= segs; i++) {
      const u = i / segs; // 0 = needle tail, 1 = razor leading tip
      const theta = -arcAngle * 0.5 + u * arcAngle;
      const sinT = Math.sin(theta);
      const cosT = Math.cos(theta);
      // Asymmetric razor crescent taper: wispy needle tail -> sleek curved blade peaking near u=0.72 -> needle-sharp tip!
      const env = Math.pow(Math.sin(u * Math.PI), 0.72) * (0.24 + 0.96 * Math.pow(u, 0.72));
      const ro = rOuter * (0.84 + 0.16 * Math.pow(u, 0.55));
      const ri = Math.max(0.16, ro - maxThick * env);
      const y = (u - 0.5) * yRise;
      pos.push(sinT * ri, y - 0.02 * env, cosT * ri);
      pos.push(sinT * ro, y + 0.02 * env, cosT * ro);
      uvs.push(u, 0, u, 1);
      if (i < segs) {
        const a = i * 2;
        idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
      }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    geo.setIndex(idx);
    geo.computeVertexNormals();
    return geo;
  }

  function createShockwaveRingGeo(rInner = 0.76, rOuter = 1.0, segs = 48) {
    const pos = [];
    const uvs = [];
    const idx = [];
    for (let i = 0; i <= segs; i++) {
      const u = i / segs;
      const a = u * Math.PI * 2;
      const c = Math.cos(a), s = Math.sin(a);
      pos.push(c * rInner, s * rInner, 0);
      pos.push(c * rOuter, s * rOuter, 0);
      uvs.push(u, 0, u, 1);
      if (i < segs) {
        const k = i * 2;
        idx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2);
      }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    geo.setIndex(idx);
    return geo;
  }

  function createRazorSlashTex(mode = 'blade') {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 64;
    const g = c.getContext('2d');
    g.clearRect(0, 0, 256, 64);

    if (mode === 'blade') {
      // Radial gradient (y=0 inner trailing haze -> y=64 outer razor cutting edge!)
      const gY = g.createLinearGradient(0, 0, 0, 64);
      gY.addColorStop(0.00, 'rgba(255,255,255,0)');
      gY.addColorStop(0.28, 'rgba(255,255,255,0.22)');
      gY.addColorStop(0.62, 'rgba(255,255,255,0.78)');
      gY.addColorStop(0.84, 'rgba(255,255,255,1.0)');
      gY.addColorStop(0.95, 'rgba(255,255,255,0.85)');
      gY.addColorStop(1.00, 'rgba(255,255,255,0)');
      g.fillStyle = gY;
      g.fillRect(0, 0, 256, 64);

      // Sharp anime speed-line fiber streaks carved along the slash arc
      g.globalCompositeOperation = 'source-atop';
      for (let s = 0; s < 5; s++) {
        const sy = 14 + s * 9;
        g.fillStyle = s >= 3 ? 'rgba(255,255,255,0.95)' : 'rgba(255,255,255,0.35)';
        g.fillRect(0, sy, 256, s === 4 ? 5 : 2.2);
      }
      // Longitudinal alpha envelope: wispy tail (left) -> blazing tip (right)
      g.globalCompositeOperation = 'destination-in';
      const gX = g.createLinearGradient(0, 0, 256, 0);
      gX.addColorStop(0.00, 'rgba(255,255,255,0)');
      gX.addColorStop(0.18, 'rgba(255,255,255,0.38)');
      gX.addColorStop(0.58, 'rgba(255,255,255,0.95)');
      gX.addColorStop(0.88, 'rgba(255,255,255,1.0)');
      gX.addColorStop(1.00, 'rgba(255,255,255,0)');
      g.fillStyle = gX;
      g.fillRect(0, 0, 256, 64);
    } else if (mode === 'core') {
      // Ultra-sharp white-hot cutting edge core
      const gY = g.createLinearGradient(0, 0, 0, 64);
      gY.addColorStop(0.00, 'rgba(255,255,255,0)');
      gY.addColorStop(0.45, 'rgba(255,255,255,0.45)');
      gY.addColorStop(0.75, 'rgba(255,255,255,1.0)');
      gY.addColorStop(0.92, 'rgba(255,255,255,0.95)');
      gY.addColorStop(1.00, 'rgba(255,255,255,0)');
      g.fillStyle = gY;
      g.fillRect(0, 0, 256, 64);
      g.globalCompositeOperation = 'destination-in';
      const gX = g.createLinearGradient(0, 0, 256, 0);
      gX.addColorStop(0.00, 'rgba(255,255,255,0)');
      gX.addColorStop(0.28, 'rgba(255,255,255,0.45)');
      gX.addColorStop(0.76, 'rgba(255,255,255,1.0)');
      gX.addColorStop(0.96, 'rgba(255,255,255,0.85)');
      gX.addColorStop(1.00, 'rgba(255,255,255,0)');
      g.fillStyle = gX;
      g.fillRect(0, 0, 256, 64);
    } else {
      // Sleek shockwave ring texture (transparent inner -> sharp neon leading rim)
      const gY = g.createLinearGradient(0, 0, 0, 64);
      gY.addColorStop(0.00, 'rgba(255,255,255,0)');
      gY.addColorStop(0.46, 'rgba(255,255,255,0.16)');
      gY.addColorStop(0.76, 'rgba(255,255,255,0.82)');
      gY.addColorStop(0.89, 'rgba(255,255,255,1.0)');
      gY.addColorStop(0.96, 'rgba(255,255,255,0.55)');
      gY.addColorStop(1.00, 'rgba(255,255,255,0)');
      g.fillStyle = gY;
      g.fillRect(0, 0, 256, 64);
    }
    const tex = new THREE.CanvasTexture(c);
    tex.needsUpdate = true;
    return tex;
  }

  const sharedSlashBladeGeo = createTaperedCrescentGeo(Math.PI * 1.46, 1.00, 0.28, 0.26, 40);
  const sharedSlashCoreGeo  = createTaperedCrescentGeo(Math.PI * 1.38, 1.01, 0.10, 0.24, 36);
  const sharedSlashStreakGeo = createTaperedCrescentGeo(Math.PI * 1.56, 1.12, 0.08, -0.18, 36);
  const sharedSlashBladeTex = createRazorSlashTex('blade');
  const sharedSlashCoreTex  = createRazorSlashTex('core');
  const sharedWaveGeo = createShockwaveRingGeo(0.74, 1.0, 48);
  const sharedWaveTex = createRazorSlashTex('wave');

  // Sharp asymmetric triangular glass/polygon shard geometry for SAO monster disintegration
  const shardGeo = new THREE.BufferGeometry();
  shardGeo.setAttribute(
    'position',
    new THREE.Float32BufferAttribute([
      0.0,   0.16,  0.0,
     -0.095, -0.11, 0.015,
      0.115, -0.07, -0.015
    ], 3)
  );
  shardGeo.computeVertexNormals();

  // Soft radiant white-cyan anime flash glow texture (for center burst mist)
  function createSaoFlashTexture() {
    const c = document.createElement('canvas');
    c.width = 128;
    c.height = 128;
    const g = c.getContext('2d');
    const grad = g.createRadialGradient(64, 64, 4, 64, 64, 62);
    grad.addColorStop(0.0, 'rgba(255, 255, 255, 1.0)');
    grad.addColorStop(0.24, 'rgba(186, 248, 255, 0.92)');
    grad.addColorStop(0.55, 'rgba(56, 210, 255, 0.42)');
    grad.addColorStop(1.0, 'rgba(14, 165, 233, 0.0)');
    g.fillStyle = grad;
    g.fillRect(0, 0, 128, 128);
    return new THREE.CanvasTexture(c);
  }
  const saoFlashTex = createSaoFlashTexture();

  // Pre-allocated reusable object pools (ZERO runtime WebGL buffer/shader churn!)
  const SPARK_POOL_SIZE = 80;
  const SLASH_POOL_SIZE = 28;
  const WAVE_POOL_SIZE = 16;
  const SOLID_SHARD_COUNT = 240;
  const GLOW_SHARD_COUNT = 150;
  const FLASH_POOL_SIZE = 28;

  const _dummy = new THREE.Object3D();
  const _tmpColor = new THREE.Color();
  const _zeroMatrix = new THREE.Matrix4().makeScale(0, 0, 0);

  // Layer 1: Solid crystalline SAO blue / cyan triangular shards (clearly visible even on bright green grass!)
  const solidShardMat = new THREE.MeshBasicMaterial({
    color: 0xffffff,
    side: THREE.DoubleSide
  });
  const solidShardMesh = new THREE.InstancedMesh(shardGeo, solidShardMat, SOLID_SHARD_COUNT);
  solidShardMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  solidShardMesh.frustumCulled = false;
  scene.add(solidShardMesh);

  const solidShards = [];
  for (let i = 0; i < SOLID_SHARD_COUNT; i++) {
    solidShardMesh.setMatrixAt(i, _zeroMatrix);
    solidShardMesh.setColorAt(i, _tmpColor.setHex(0x38bdf8));
    solidShards.push({
      active: false, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0,
      rx: 0, ry: 0, rz: 0, vrx: 0, vry: 0, vrz: 0,
      sx: 1, sy: 1, timer: 0, maxDuration: 0.85
    });
  }
  solidShardMesh.instanceMatrix.needsUpdate = true;
  if (solidShardMesh.instanceColor) solidShardMesh.instanceColor.needsUpdate = true;
  let solidShardCursor = 0;

  // Layer 2: Luminous additive glowing white-cyan polygon shards (SAO burst bloom core!)
  const glowShardMat = new THREE.MeshBasicMaterial({
    color: 0xffffff,
    transparent: true,
    opacity: 0.92,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide
  });
  const glowShardMesh = new THREE.InstancedMesh(shardGeo, glowShardMat, GLOW_SHARD_COUNT);
  glowShardMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  glowShardMesh.frustumCulled = false;
  scene.add(glowShardMesh);

  const glowShards = [];
  for (let i = 0; i < GLOW_SHARD_COUNT; i++) {
    glowShardMesh.setMatrixAt(i, _zeroMatrix);
    glowShardMesh.setColorAt(i, _tmpColor.setHex(0xa5f3fc));
    glowShards.push({
      active: false, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0,
      rx: 0, ry: 0, rz: 0, vrx: 0, vry: 0, vrz: 0,
      sx: 1, sy: 1, timer: 0, maxDuration: 0.75
    });
  }
  glowShardMesh.instanceMatrix.needsUpdate = true;
  if (glowShardMesh.instanceColor) glowShardMesh.instanceColor.needsUpdate = true;
  let glowShardCursor = 0;

  // Flash core sprites (radiant cyan-white burst mist at disintegration center)
  const flashPool = [];
  for (let i = 0; i < FLASH_POOL_SIZE; i++) {
    const mat = new THREE.SpriteMaterial({
      map: saoFlashTex,
      color: 0xd8ffff,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    const sp = new THREE.Sprite(mat);
    sp.visible = false;
    scene.add(sp);
    flashPool.push({ active: false, sp, mat, baseScale: 2.5, timer: 0, maxDuration: 0.42 });
  }
  let flashCursor = 0;

  const SAO_SOLID_PALETTE = [0x0284c7, 0x2563eb, 0x38bdf8, 0x22d3ee, 0x60a5fa, 0x1d4ed8, 0x7dd3fc];
  const SAO_GLOW_PALETTE = [0xffffff, 0xe0ffff, 0xa5f3fc, 0x67e8f9, 0x7dd3fc];

  const sparkPool = [];
  for (let i = 0; i < SPARK_POOL_SIZE; i++) {
    const mat = new THREE.MeshBasicMaterial({ color: 0xfef08a, transparent: true, opacity: 1 });
    const mesh = new THREE.Mesh(sharedSparkGeo, mat);
    mesh.visible = false;
    mesh.frustumCulled = false;
    scene.add(mesh);
    sparkPool.push({ active: false, mesh, mat, vx: 0, vy: 0, vz: 0, timer: 0, maxDuration: 0.26 });
  }
  let sparkCursor = 0;

  const slashPool = [];
  for (let i = 0; i < SLASH_POOL_SIZE; i++) {
    // Layer 1: High-contrast colored razor blade (vivid even on bright daylight grass!)
    const bladeMat = new THREE.MeshBasicMaterial({
      map: sharedSlashBladeTex,
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.95,
      side: THREE.DoubleSide,
      depthWrite: false
    });
    // Layer 2: Additive luminous neon bloom + white-hot razor cutting edge core!
    const coreMat = new THREE.MeshBasicMaterial({
      map: sharedSlashCoreTex,
      color: 0xffffff,
      transparent: true,
      opacity: 1.0,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
      depthWrite: false
    });
    // Layer 3: Sleek offset outer speed-ribbon streak!
    const streakMat = new THREE.MeshBasicMaterial({
      map: sharedSlashCoreTex,
      color: 0x7dd3fc,
      transparent: true,
      opacity: 0.78,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
      depthWrite: false
    });
    const bladeMesh = new THREE.Mesh(sharedSlashBladeGeo, bladeMat);
    const coreMesh = new THREE.Mesh(sharedSlashCoreGeo, coreMat);
    coreMesh.position.y = 0.015;
    const streakMesh = new THREE.Mesh(sharedSlashStreakGeo, streakMat);
    streakMesh.position.y = 0.11;
    streakMesh.rotation.y = -0.42;

    const tiltGrp = new THREE.Group();
    tiltGrp.add(bladeMesh, coreMesh, streakMesh);
    const grp = new THREE.Group();
    grp.add(tiltGrp);
    grp.visible = false;
    scene.add(grp);
    slashPool.push({
      active: false, grp, tiltGrp, bladeMat, coreMat, streakMat,
      baseRotY: 0, spinArc: 3.2, baseScale: 1, timer: 0, maxDuration: 0.32
    });
  }
  let slashCursor = 0;

  const wavePool = [];
  for (let i = 0; i < WAVE_POOL_SIZE; i++) {
    // Sleek razor-thin dual-layer shockwave ring (zero chunky flat donut!)
    const mat = new THREE.MeshBasicMaterial({
      map: sharedWaveTex,
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.88,
      side: THREE.DoubleSide,
      depthWrite: false
    });
    const rimMat = new THREE.MeshBasicMaterial({
      map: sharedWaveTex,
      color: 0xffffff,
      transparent: true,
      opacity: 0.92,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
      depthWrite: false
    });
    const outerMesh = new THREE.Mesh(sharedWaveGeo, mat);
    const rimMesh = new THREE.Mesh(sharedWaveGeo, rimMat);
    rimMesh.scale.set(1.01, 1.01, 1);
    rimMesh.position.z = 0.015;
    const mesh = new THREE.Group();
    mesh.add(outerMesh, rimMesh);
    mesh.rotation.x = -Math.PI / 2;
    mesh.visible = false;
    scene.add(mesh);
    wavePool.push({ active: false, mesh, mat, rimMat, maxRadius: 3.6, timer: 0, maxDuration: 0.34 });
  }
  let waveCursor = 0;

  // === v21.25 SAO SWORD SKILL LUMINOUS LIGHT RIBBON + SPIRAL WIND RINGS POOL ===
  const createSaoBeamTex = () => {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 64;
    const g = c.getContext('2d');
    g.clearRect(0, 0, 256, 64);
    const gradX = g.createLinearGradient(0, 0, 256, 0);
    gradX.addColorStop(0.0, 'rgba(255,255,255,0)');
    gradX.addColorStop(0.18, 'rgba(186,230,253,0.42)');
    gradX.addColorStop(0.68, 'rgba(255,255,255,0.96)');
    gradX.addColorStop(0.92, 'rgba(255,255,255,1.0)');
    gradX.addColorStop(1.0, 'rgba(255,255,255,0)');
    g.fillStyle = gradX;
    g.beginPath();
    g.moveTo(0, 32);
    g.quadraticCurveTo(140, 2, 246, 22);
    g.lineTo(256, 32);
    g.lineTo(246, 42);
    g.quadraticCurveTo(140, 62, 0, 32);
    g.closePath();
    g.fill();
    const gradY = g.createLinearGradient(0, 0, 0, 64);
    gradY.addColorStop(0.0, 'rgba(0,0,0,0)');
    gradY.addColorStop(0.32, 'rgba(255,255,255,0.55)');
    gradY.addColorStop(0.50, 'rgba(255,255,255,1.0)');
    gradY.addColorStop(0.68, 'rgba(255,255,255,0.55)');
    gradY.addColorStop(1.0, 'rgba(0,0,0,0)');
    g.globalCompositeOperation = 'source-atop';
    g.fillStyle = gradY;
    g.fillRect(0, 0, 256, 64);
    return new THREE.CanvasTexture(c);
  };
  const sharedBeamTex = createSaoBeamTex();
  const sharedBeamPlaneGeo = new THREE.PlaneGeometry(1, 1);
  const sharedSpiralRingGeo = new THREE.RingGeometry(0.42, 0.52, 22, 1, 0, Math.PI * 1.38);

  const BEAM_POOL_SIZE = 52;
  const beamPool = [];
  for (let i = 0; i < BEAM_POOL_SIZE; i++) {
    const grp = new THREE.Group();
    grp.visible = false;
    const outerMat = new THREE.MeshBasicMaterial({
      map: sharedBeamTex,
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.95,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
      depthWrite: false
    });
    const coreMat = new THREE.MeshBasicMaterial({
      map: sharedBeamTex,
      color: 0xffffff,
      transparent: true,
      opacity: 1.0,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
      depthWrite: false
    });
    const pH = new THREE.Mesh(sharedBeamPlaneGeo, outerMat);
    pH.rotation.x = -Math.PI / 2;
    const pV = new THREE.Mesh(sharedBeamPlaneGeo, outerMat);
    const cH = new THREE.Mesh(sharedBeamPlaneGeo, coreMat);
    cH.rotation.x = -Math.PI / 2;
    cH.scale.set(0.96, 0.42, 1);
    const cV = new THREE.Mesh(sharedBeamPlaneGeo, coreMat);
    cV.scale.set(0.96, 0.42, 1);
    const ribbonGrp = new THREE.Group();
    ribbonGrp.add(pH, pV, cH, cV);
    grp.add(ribbonGrp);
    scene.add(grp);
    beamPool.push({
      active: false,
      grp,
      ribbonGrp,
      outerMat,
      coreMat,
      startX: 0, startY: 1, startZ: 0,
      endX: 1, endY: 1, endZ: 0,
      len: 3.5,
      width: 0.42,
      drawDuration: 0,
      expandFromCenter: false,
      tipFlashDone: true,
      flashScale: 2.3,
      timer: 0,
      maxDuration: 0.42
    });
  }
  let beamCursor = 0;

  const RING_POOL_SIZE = 108;
  const spiralRingPool = [];
  for (let i = 0; i < RING_POOL_SIZE; i++) {
    const mat = new THREE.MeshBasicMaterial({
      color: 0x7dd3fc,
      transparent: true,
      opacity: 0.9,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
      depthWrite: false
    });
    const mesh = new THREE.Mesh(sharedSpiralRingGeo, mat);
    mesh.visible = false;
    scene.add(mesh);
    spiralRingPool.push({
      active: false,
      mesh,
      mat,
      baseScale: 0.9,
      spinSpd: 7.5,
      revealDelay: 0,
      timer: 0,
      maxDuration: 0.36
    });
  }
  let spiralRingCursor = 0;

  const _xAxis = new THREE.Vector3(1, 0, 0);
  const _zAxis = new THREE.Vector3(0, 0, 1);
  const _dirVec = new THREE.Vector3();
  const _ringQ = new THREE.Quaternion();
  const _spinQ = new THREE.Quaternion();

  // v21.26 Sacred Protective Dome Pool (Guardian Sanctuary, Holy Sanctuary, Aegis Barrier, Eclipse Corona)
  const sharedDomeGeo = new THREE.SphereGeometry(1, 22, 14, 0, Math.PI * 2, 0, Math.PI * 0.52);
  const sharedShieldArcGeo = new THREE.CylinderGeometry(1.0, 1.08, 1.45, 18, 1, true, -Math.PI * 0.34, Math.PI * 0.68);
  const DOME_POOL_SIZE = 8;
  const domePool = [];
  for (let i = 0; i < DOME_POOL_SIZE; i++) {
    const mat = new THREE.MeshBasicMaterial({
      color: 0xfbbf24,
      transparent: true,
      opacity: 0.42,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
      depthWrite: false
    });
    const mesh = new THREE.Mesh(sharedDomeGeo, mat);
    mesh.visible = false;
    scene.add(mesh);
    domePool.push({ active: false, mesh, mat, maxRadius: 2.6, baseOpacity: 0.42, timer: 0, maxDuration: 0.68 });
  }
  let domeCursor = 0;

  const SHIELD_WALL_POOL_SIZE = 8;
  const shieldWallPool = [];
  for (let i = 0; i < SHIELD_WALL_POOL_SIZE; i++) {
    const grp = new THREE.Group();
    grp.visible = false;
    const outerMat = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.88,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
      depthWrite: false
    });
    const innerMat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.92,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
      depthWrite: false
    });
    const outerMesh = new THREE.Mesh(sharedShieldArcGeo, outerMat);
    const innerMesh = new THREE.Mesh(sharedShieldArcGeo, innerMat);
    innerMesh.scale.set(0.92, 0.72, 0.92);
    grp.add(outerMesh, innerMesh);
    scene.add(grp);
    shieldWallPool.push({
      active: false,
      grp,
      outerMat,
      innerMat,
      startX: 0,
      startZ: 0,
      dirX: 0,
      dirZ: 1,
      travelDist: 2.0,
      maxScale: 1.8,
      timer: 0,
      maxDuration: 0.34
    });
  }
  let shieldWallCursor = 0;

  function spawnSacredDome({ x, z, radius = 2.6, color = 0xfbbf24, ringColor = 0x7dd3fc, opacity = 0.42, duration = 0.72 }) {
    const d = domePool[domeCursor];
    domeCursor = (domeCursor + 1) % DOME_POOL_SIZE;
    d.active = true;
    d.mat.color.setHex(color);
    d.mat.opacity = opacity;
    d.baseOpacity = opacity;
    d.maxRadius = radius;
    d.mesh.position.set(x, 0.04, z);
    d.mesh.scale.set(0.35, 0.35, 0.35);
    d.mesh.visible = true;
    d.timer = duration;
    d.maxDuration = duration;
    spawnSkillWave({ x, z, color: ringColor, maxRadius: radius * 1.15, duration: duration * 0.75 });
  }

  function spawnShieldBurst({ x, z, rotY, color = 0x38bdf8, coreColor = 0xffffff, radius = 1.75, travelDist = 2.1, duration = 0.34 }) {
    const sw = shieldWallPool[shieldWallCursor];
    shieldWallCursor = (shieldWallCursor + 1) % SHIELD_WALL_POOL_SIZE;
    const fx = Math.sin(rotY);
    const fz = Math.cos(rotY);
    sw.active = true;
    sw.outerMat.color.setHex(color);
    sw.innerMat.color.setHex(coreColor);
    sw.outerMat.opacity = 0.9;
    sw.innerMat.opacity = 0.95;
    sw.startX = x + fx * 0.45;
    sw.startZ = z + fz * 0.45;
    sw.dirX = fx;
    sw.dirZ = fz;
    sw.travelDist = travelDist;
    sw.maxScale = radius;
    sw.grp.position.set(sw.startX, 0.95, sw.startZ);
    sw.grp.rotation.set(0, rotY, 0);
    sw.grp.scale.set(radius * 0.55, 0.85, radius * 0.55);
    sw.grp.visible = true;
    sw.timer = duration;
    sw.maxDuration = duration;
    spawnSaoFlash({ x: x + fx * 1.1, y: 1.05, z: z + fz * 1.1, scale: 2.6, duration: 0.24 });
    spawnSkillWave({ x: x + fx * 1.35, z: z + fz * 1.35, color, maxRadius: radius * 1.55, duration: 0.32 });
  }

  function spawnSaoSwordTrail({
    startX, startZ, endX, endZ,
    y = 1.08,
    startY = null,
    endY = null,
    glowColor = 0x38bdf8,
    coreColor = 0xffffff,
    width = 0.56,
    ringCount = 6,
    ringRadius = 0.85,
    duration = 0.42,
    drawDuration = 0,
    expandFromCenter = false,
    flashScale = 2.3
  }) {
    const sy = typeof startY === 'number' ? startY : y;
    const ey = typeof endY === 'number' ? endY : y;
    const dx = endX - startX;
    const dy = ey - sy;
    const dz = endZ - startZ;
    const len = Math.max(0.75, Math.hypot(dx, dy, dz));
    const initFrac = drawDuration > 0 ? (expandFromCenter ? 0.16 : 0.08) : 1.0;

    _dirVec.set(dx / len, dy / len, dz / len);
    const b = beamPool[beamCursor];
    beamCursor = (beamCursor + 1) % BEAM_POOL_SIZE;
    b.active = true;
    b.startX = startX; b.startY = sy; b.startZ = startZ;
    b.endX = endX;     b.endY = ey;   b.endZ = endZ;
    b.drawDuration = Math.max(0, drawDuration || 0);
    b.expandFromCenter = Boolean(expandFromCenter);
    b.tipFlashDone = b.drawDuration <= 0;
    b.flashScale = flashScale;
    b.outerMat.color.setHex(glowColor);
    b.coreMat.color.setHex(coreColor);
    b.outerMat.opacity = 0.96;
    b.coreMat.opacity = 1.0;
    b.grp.position.set(
      b.expandFromCenter ? (startX + endX) * 0.5 : startX + dx * (initFrac * 0.5),
      b.expandFromCenter ? (sy + ey) * 0.5 : sy + dy * (initFrac * 0.5),
      b.expandFromCenter ? (startZ + endZ) * 0.5 : startZ + dz * (initFrac * 0.5)
    );
    b.grp.quaternion.setFromUnitVectors(_xAxis, _dirVec);
    b.len = len;
    b.width = width;
    b.ribbonGrp.scale.set(len * initFrac, width, width);
    b.grp.visible = true;
    b.timer = duration;
    b.maxDuration = duration;

    _ringQ.setFromUnitVectors(_zAxis, _dirVec);
    for (let r = 0; r < ringCount; r++) {
      const t = (r + 0.65) / (ringCount + 0.5);
      const rx = startX + dx * t;
      const ry = sy + dy * t;
      const rz = startZ + dz * t;
      const slot = spiralRingPool[spiralRingCursor];
      spiralRingCursor = (spiralRingCursor + 1) % RING_POOL_SIZE;
      slot.active = true;
      slot.mat.color.setHex(glowColor);
      slot.mat.opacity = 0.88;
      slot.mesh.position.set(rx, ry + (Math.random() - 0.5) * 0.12, rz);
      _spinQ.setFromAxisAngle(_zAxis, r * 1.15 + Math.random() * 0.4);
      slot.mesh.quaternion.copy(_ringQ).multiply(_spinQ);
      slot.baseScale = ringRadius * (0.68 + Math.sin(t * Math.PI) * 0.55);
      slot.mesh.scale.setScalar(slot.baseScale * 0.55);
      slot.spinSpd = (r % 2 === 0 ? 1 : -1) * (7.0 + Math.random() * 3.5);
      const rDelay = b.drawDuration > 0 ? t * b.drawDuration : 0;
      slot.revealDelay = rDelay;
      slot.mesh.visible = rDelay <= 0;
      slot.timer = Math.max(0.18, (duration - rDelay) * (0.76 + t * 0.22));
      slot.maxDuration = slot.timer;
    }

    if (b.drawDuration <= 0 && flashScale > 0) {
      spawnSaoFlash({ x: endX, y: Math.max(0.45, ey), z: endZ, scale: flashScale, duration: 0.26 });
    }
  }

  function spawnSlashArc({
    x, z, rotY,
    color = 0x38bdf8,
    secondaryColor = null,
    y = 1.05,
    radius = 1.9,
    tilt = 0.25,
    scale = 1.0,
    duration = 0.28,
    spinArc = 3.4,
    doubleCross = false
  }) {
    const emit = (tiltX, tiltZ, angleOff, yOff, colHex, radMult, arcDir) => {
      const slot = slashPool[slashCursor];
      slashCursor = (slashCursor + 1) % SLASH_POOL_SIZE;
      slot.active = true;
      slot.bladeMat.color.setHex(colHex);
      slot.bladeMat.opacity = 0.96;
      slot.coreMat.opacity = 1.0;
      slot.streakMat.color.setHex(colHex);
      slot.streakMat.opacity = 0.82;
      slot.grp.position.set(x, y + yOff, z);
      slot.baseRotY = rotY + angleOff;
      slot.spinArc = spinArc * arcDir;
      slot.grp.rotation.y = slot.baseRotY;
      slot.tiltGrp.rotation.set(tiltX, 0, tiltZ);
      slot.baseScale = radius * scale * radMult;
      slot.grp.scale.set(slot.baseScale * 0.72, slot.baseScale * 0.65, slot.baseScale * 0.72);
      slot.grp.visible = true;
      slot.timer = duration;
      slot.maxDuration = duration;
    };
    const tSign = tilt >= 0 ? 1 : -1;
    const tMag = Math.max(0.14, Math.min(0.65, Math.abs(tilt) * 1.45));
    emit(tMag * tSign, tMag * 0.55 * tSign, -0.65, 0, color, 1.0, 1);
    if (doubleCross) {
      // Second angled razor crescent slicing across in 3D for a sleek anime cyclone!
      emit(-tMag * tSign * 0.92, -tMag * 0.65 * tSign, Math.PI * 0.78, 0.22, secondaryColor ?? color, 0.94, 1);
    }
  }

  function spawnSkillWave({ x, z, color = 0x38bdf8, maxRadius = 3.6, duration = 0.34 }) {
    const slot = wavePool[waveCursor];
    waveCursor = (waveCursor + 1) % WAVE_POOL_SIZE;
    slot.active = true;
    slot.mat.color.setHex(color);
    slot.mat.opacity = 0.88;
    slot.rimMat.opacity = 0.92;
    slot.mesh.position.set(x, 0.14, z);
    slot.mesh.scale.set(0.45, 0.45, 1);
    slot.mesh.visible = true;
    slot.maxRadius = maxRadius;
    slot.timer = duration;
    slot.maxDuration = duration;
  }

  function spawnHitSparks({ x, y = 1.05, z, color = 0xfef08a, count = 5 }) {
    const n = Math.min(count, 6);
    for (let i = 0; i < n; i++) {
      const slot = sparkPool[sparkCursor];
      sparkCursor = (sparkCursor + 1) % SPARK_POOL_SIZE;
      slot.active = true;
      slot.mat.color.setHex(color);
      slot.mat.opacity = 1;
      slot.mesh.position.set(x, y, z);
      slot.mesh.scale.setScalar(1);
      slot.mesh.visible = true;
      const ang = Math.random() * Math.PI * 2;
      const spd = 2.4 + Math.random() * 3.4;
      slot.vx = Math.cos(ang) * spd;
      slot.vy = 1.7 + Math.random() * 2.4;
      slot.vz = Math.sin(ang) * spd;
      slot.timer = 0.25;
      slot.maxDuration = 0.25;
    }
  }

  function spawnSaoFlash({ x, y = 1.0, z, scale = 3.0, duration = 0.44 }) {
    const f = flashPool[flashCursor];
    flashCursor = (flashCursor + 1) % FLASH_POOL_SIZE;
    f.active = true;
    f.sp.position.set(x, y, z);
    f.baseScale = scale;
    f.sp.scale.set(scale * 0.45, scale * 0.45, 1);
    f.mat.opacity = 0.96;
    f.sp.visible = true;
    f.timer = duration;
    f.maxDuration = duration;
  }

  function spawnPolygonShatter({ x, y = 0.9, z, radius = 0.65, height = 1.2, solidCount = 38, glowCount = 24, sizeMult = 1.0, flashScale = 3.2, waveRadius = 2.4 }) {
    // 1) Radiant white-cyan anime flash core + ground shockwave ring
    spawnSaoFlash({ x, y: Math.max(0.75, y), z, scale: flashScale, duration: 0.45 });
    if (flashScale >= 4.0) {
      spawnSaoFlash({ x: x + 0.35, y: y + 0.4, z: z - 0.25, scale: flashScale * 0.8, duration: 0.56 });
    }
    spawnSkillWave({ x, z, color: 0x67e8f9, maxRadius: waveRadius, duration: 0.42 });

    // 2) Solid blue/cyan polygon shards bursting from the monster's 3D body volume
    let solidDirty = false;
    for (let i = 0; i < solidCount; i++) {
      const sh = solidShards[solidShardCursor];
      const idx = solidShardCursor;
      solidShardCursor = (solidShardCursor + 1) % SOLID_SHARD_COUNT;

      const ang = Math.random() * Math.PI * 2;
      const rOff = Math.pow(Math.random(), 0.6) * radius;
      const yOff = (Math.random() - 0.15) * height;
      sh.active = true;
      sh.x = x + Math.cos(ang) * rOff;
      sh.y = Math.max(0.14, y + yOff * 0.55);
      sh.z = z + Math.sin(ang) * rOff;

      const burstSpd = (1.6 + Math.random() * 4.4) * (0.85 + sizeMult * 0.28);
      const outAng = ang + (Math.random() - 0.5) * 0.7;
      sh.vx = Math.cos(outAng) * burstSpd;
      sh.vy = 1.2 + Math.random() * 3.8 * sizeMult;
      sh.vz = Math.sin(outAng) * burstSpd;

      sh.rx = Math.random() * Math.PI * 2;
      sh.ry = Math.random() * Math.PI * 2;
      sh.rz = Math.random() * Math.PI * 2;
      sh.vrx = (Math.random() - 0.5) * 14;
      sh.vry = (Math.random() - 0.5) * 14;
      sh.vrz = (Math.random() - 0.5) * 14;

      sh.sx = (0.65 + Math.random() * 1.15) * sizeMult;
      sh.sy = (0.75 + Math.random() * 1.35) * sizeMult;
      sh.maxDuration = 0.82 + Math.random() * 0.45;
      sh.timer = sh.maxDuration;

      const hex = SAO_SOLID_PALETTE[Math.floor(Math.random() * SAO_SOLID_PALETTE.length)];
      solidShardMesh.setColorAt(idx, _tmpColor.setHex(hex));
      solidDirty = true;
    }
    if (solidDirty && solidShardMesh.instanceColor) {
      solidShardMesh.instanceColor.needsUpdate = true;
    }

    // 3) Glowing white-cyan additive polygon shards (blooming energy cloud)
    let glowDirty = false;
    for (let i = 0; i < glowCount; i++) {
      const sh = glowShards[glowShardCursor];
      const idx = glowShardCursor;
      glowShardCursor = (glowShardCursor + 1) % GLOW_SHARD_COUNT;

      const ang = Math.random() * Math.PI * 2;
      const rOff = Math.pow(Math.random(), 0.7) * radius * 0.85;
      const yOff = (Math.random() - 0.1) * height;
      sh.active = true;
      sh.x = x + Math.cos(ang) * rOff;
      sh.y = Math.max(0.20, y + yOff * 0.55);
      sh.z = z + Math.sin(ang) * rOff;

      const burstSpd = (1.1 + Math.random() * 3.4) * (0.85 + sizeMult * 0.25);
      sh.vx = Math.cos(ang) * burstSpd;
      sh.vy = 1.6 + Math.random() * 3.6 * sizeMult;
      sh.vz = Math.sin(ang) * burstSpd;

      sh.rx = Math.random() * Math.PI * 2;
      sh.ry = Math.random() * Math.PI * 2;
      sh.rz = Math.random() * Math.PI * 2;
      sh.vrx = (Math.random() - 0.5) * 12;
      sh.vry = (Math.random() - 0.5) * 12;
      sh.vrz = (Math.random() - 0.5) * 12;

      sh.sx = (0.75 + Math.random() * 1.25) * sizeMult;
      sh.sy = (0.85 + Math.random() * 1.45) * sizeMult;
      sh.maxDuration = 0.72 + Math.random() * 0.38;
      sh.timer = sh.maxDuration;

      const hex = SAO_GLOW_PALETTE[Math.floor(Math.random() * SAO_GLOW_PALETTE.length)];
      glowShardMesh.setColorAt(idx, _tmpColor.setHex(hex));
      glowDirty = true;
    }
    if (glowDirty && glowShardMesh.instanceColor) {
      glowShardMesh.instanceColor.needsUpdate = true;
    }
  }

  function disposeMeshClonedMats(mesh) {
    const mats = mesh?.userData?.clonedMats;
    if (Array.isArray(mats)) {
      for (let i = 0; i < mats.length; i++) {
        try { mats[i].dispose(); } catch {}
      }
      mesh.userData.clonedMats = null;
    }
  }

  function flashMeshCyan(mesh, intensity) {
    const mats = mesh?.userData?.clonedMats;
    if (Array.isArray(mats) && mats.length > 0) {
      for (let i = 0; i < mats.length; i++) {
        if (mats[i].emissive) {
          mats[i].emissive.setRGB(0.45, 0.96, 1.0);
          mats[i].emissiveIntensity = intensity;
        }
      }
      return;
    }
    mesh.traverse((ch) => {
      if (ch.isMesh && ch.material && ch.material.emissive) {
        ch.material.emissive.setRGB(0.42, 0.95, 1.0);
        ch.material.emissiveIntensity = intensity;
      }
    });
  }

  function addDyingMesh(mesh, durationOrOpts = 0.52) {
    if (!mesh) return;
    const opts = (typeof durationOrOpts === 'object' && durationOrOpts !== null) ? durationOrOpts : {};
    const isBoss = Boolean(opts.isBoss);
    const isMidBoss = Boolean(opts.isMidBoss);
    const preDelay = isBoss ? 1.15 : (isMidBoss ? 0.78 : 0.55);

    const bx = typeof opts.x === 'number' ? opts.x : mesh.position.x;
    const bz = typeof opts.z === 'number' ? opts.z : mesh.position.z;

    dyingEntities.push({
      mesh,
      baseX: bx,
      baseZ: bz,
      isBoss,
      isMidBoss,
      timer: preDelay,
      maxDuration: preDelay
    });
  }

  function clear() {
    for (let i = 0; i < SPARK_POOL_SIZE; i++) {
      sparkPool[i].active = false;
      sparkPool[i].mesh.visible = false;
    }
    for (let i = 0; i < SLASH_POOL_SIZE; i++) {
      slashPool[i].active = false;
      slashPool[i].grp.visible = false;
    }
    for (let i = 0; i < WAVE_POOL_SIZE; i++) {
      wavePool[i].active = false;
      wavePool[i].mesh.visible = false;
    }
    for (let i = 0; i < BEAM_POOL_SIZE; i++) {
      beamPool[i].active = false;
      beamPool[i].grp.visible = false;
    }
    for (let i = 0; i < RING_POOL_SIZE; i++) {
      spiralRingPool[i].active = false;
      spiralRingPool[i].mesh.visible = false;
    }
    for (let i = 0; i < DOME_POOL_SIZE; i++) {
      domePool[i].active = false;
      domePool[i].mesh.visible = false;
    }
    for (let i = 0; i < SHIELD_WALL_POOL_SIZE; i++) {
      shieldWallPool[i].active = false;
      shieldWallPool[i].grp.visible = false;
    }
    for (let i = 0; i < FLASH_POOL_SIZE; i++) {
      flashPool[i].active = false;
      flashPool[i].sp.visible = false;
    }
    for (let i = 0; i < SOLID_SHARD_COUNT; i++) {
      if (solidShards[i].active) {
        solidShards[i].active = false;
        solidShardMesh.setMatrixAt(i, _zeroMatrix);
      }
    }
    solidShardMesh.instanceMatrix.needsUpdate = true;
    for (let i = 0; i < GLOW_SHARD_COUNT; i++) {
      if (glowShards[i].active) {
        glowShards[i].active = false;
        glowShardMesh.setMatrixAt(i, _zeroMatrix);
      }
    }
    glowShardMesh.instanceMatrix.needsUpdate = true;
    for (let i = 0; i < dyingEntities.length; i++) {
      scene.remove(dyingEntities[i].mesh);
      disposeMeshClonedMats(dyingEntities[i].mesh);
    }
    dyingEntities.length = 0;
  }

  function update(dt) {
    for (let i = 0; i < SPARK_POOL_SIZE; i++) {
      const s = sparkPool[i];
      if (!s.active) continue;
      s.timer -= dt;
      if (s.timer <= 0) {
        s.active = false;
        s.mesh.visible = false;
      } else {
        const p = 1 - s.timer / s.maxDuration;
        s.vy -= 11.5 * dt;
        s.mesh.position.x += s.vx * dt;
        s.mesh.position.y = Math.max(0.05, s.mesh.position.y + s.vy * dt);
        s.mesh.position.z += s.vz * dt;
        s.mesh.scale.setScalar(Math.max(0.02, 1 - p));
        s.mat.opacity = Math.max(0, 1 - p);
      }
    }

    for (let i = 0; i < SLASH_POOL_SIZE; i++) {
      const sl = slashPool[i];
      if (!sl.active) continue;
      sl.timer -= dt;
      if (sl.timer <= 0) {
        sl.active = false;
        sl.grp.visible = false;
      } else {
        const p = 1 - sl.timer / sl.maxDuration;
        // Snappy anime whip spin (fast ease-out burst -> sleek lingering razor trail!)
        const whip = 1 - Math.pow(1 - p, 2.35);
        const radScale = sl.baseScale * (0.76 + whip * 0.36);
        const yScale = sl.baseScale * (0.68 + whip * 0.24);
        sl.grp.scale.set(radScale, yScale, radScale);
        sl.grp.rotation.y = sl.baseRotY + whip * sl.spinArc;
        const fade = p < 0.22 ? 1.0 : Math.max(0, 1 - Math.pow((p - 0.22) / 0.78, 1.35));
        sl.bladeMat.opacity = 0.96 * fade;
        sl.coreMat.opacity = 1.0 * Math.pow(fade, 1.15);
        sl.streakMat.opacity = 0.80 * Math.pow(fade, 1.25);
      }
    }

    for (let i = 0; i < WAVE_POOL_SIZE; i++) {
      const w = wavePool[i];
      if (!w.active) continue;
      w.timer -= dt;
      if (w.timer <= 0) {
        w.active = false;
        w.mesh.visible = false;
      } else {
        const p = 1 - w.timer / w.maxDuration;
        const ease = 1 - Math.pow(1 - p, 2.1);
        const sc = 0.42 + ease * w.maxRadius;
        w.mesh.scale.set(sc, sc, 1);
        const fade = Math.max(0, Math.pow(1 - p, 1.3));
        w.mat.opacity = 0.86 * fade;
        w.rimMat.opacity = 0.92 * fade;
      }
    }

    // Update radiant SAO flash sprites
    for (let i = 0; i < FLASH_POOL_SIZE; i++) {
      const f = flashPool[i];
      if (!f.active) continue;
      f.timer -= dt;
      if (f.timer <= 0) {
        f.active = false;
        f.sp.visible = false;
      } else {
        const p = 1 - f.timer / f.maxDuration;
        const sc = f.baseScale * (0.55 + Math.pow(p, 0.5) * 1.15);
        f.sp.scale.set(sc, sc, 1);
        f.mat.opacity = Math.max(0, Math.pow(1 - p, 1.35) * 0.96);
      }
    }

    // Update solid blue/cyan SAO polygon shards (fast burst -> midair crystal float -> shrink out)
    const drag = Math.exp(-3.1 * dt);
    let solidMatDirty = false;
    for (let i = 0; i < SOLID_SHARD_COUNT; i++) {
      const sh = solidShards[i];
      if (!sh.active) continue;
      solidMatDirty = true;
      sh.timer -= dt;
      if (sh.timer <= 0) {
        sh.active = false;
        solidShardMesh.setMatrixAt(i, _zeroMatrix);
      } else {
        const p = 1 - sh.timer / sh.maxDuration;
        sh.vx *= drag;
        sh.vz *= drag;
        sh.vy = sh.vy * drag - 1.55 * dt;
        sh.x += sh.vx * dt;
        sh.y = Math.max(0.08, sh.y + sh.vy * dt);
        sh.z += sh.vz * dt;
        sh.rx += sh.vrx * dt;
        sh.ry += sh.vry * dt;
        sh.rz += sh.vrz * dt;
        const fadeScale = p < 0.55 ? 1.0 : Math.max(0.01, 1 - (p - 0.55) / 0.45);
        _dummy.position.set(sh.x, sh.y, sh.z);
        _dummy.rotation.set(sh.rx, sh.ry, sh.rz);
        _dummy.scale.set(sh.sx * fadeScale, sh.sy * fadeScale, 1);
        _dummy.updateMatrix();
        solidShardMesh.setMatrixAt(i, _dummy.matrix);
      }
    }
    if (solidMatDirty) solidShardMesh.instanceMatrix.needsUpdate = true;

    // Update glowing white-cyan additive SAO polygon shards
    let glowMatDirty = false;
    for (let i = 0; i < GLOW_SHARD_COUNT; i++) {
      const sh = glowShards[i];
      if (!sh.active) continue;
      glowMatDirty = true;
      sh.timer -= dt;
      if (sh.timer <= 0) {
        sh.active = false;
        glowShardMesh.setMatrixAt(i, _zeroMatrix);
      } else {
        const p = 1 - sh.timer / sh.maxDuration;
        sh.vx *= drag;
        sh.vz *= drag;
        sh.vy = sh.vy * drag + 0.45 * dt; // bright cyan shards drift gently upward!
        sh.x += sh.vx * dt;
        sh.y = Math.max(0.12, sh.y + sh.vy * dt);
        sh.z += sh.vz * dt;
        sh.rx += sh.vrx * dt;
        sh.ry += sh.vry * dt;
        sh.rz += sh.vrz * dt;
        const fadeScale = p < 0.45 ? 1.0 : Math.max(0.01, 1 - (p - 0.45) / 0.55);
        _dummy.position.set(sh.x, sh.y, sh.z);
        _dummy.rotation.set(sh.rx, sh.ry, sh.rz);
        _dummy.scale.set(sh.sx * fadeScale, sh.sy * fadeScale, 1);
        _dummy.updateMatrix();
        glowShardMesh.setMatrixAt(i, _dummy.matrix);
      }
    }
    if (glowMatDirty) glowShardMesh.instanceMatrix.needsUpdate = true;

    // Update SAO luminous sword light ribbons (supports both instant & progressive stroke drawing!)
    for (let i = 0; i < BEAM_POOL_SIZE; i++) {
      const b = beamPool[i];
      if (!b.active) continue;
      b.timer -= dt;
      if (b.timer <= 0) {
        b.active = false;
        b.grp.visible = false;
      } else {
        const elapsed = b.maxDuration - b.timer;
        const p = elapsed / b.maxDuration;
        if (b.drawDuration > 0) {
          const rawDraw = Math.min(1, elapsed / b.drawDuration);
          const drawP = Math.max(0.08, 1 - Math.pow(1 - rawDraw, 2.2));
          const dx = b.endX - b.startX;
          const dy = b.endY - b.startY;
          const dz = b.endZ - b.startZ;
          if (b.expandFromCenter) {
            b.grp.position.set(
              (b.startX + b.endX) * 0.5,
              (b.startY + b.endY) * 0.5,
              (b.startZ + b.endZ) * 0.5
            );
          } else {
            b.grp.position.set(
              b.startX + dx * (drawP * 0.5),
              b.startY + dy * (drawP * 0.5),
              b.startZ + dz * (drawP * 0.5)
            );
          }
          if (!b.tipFlashDone && rawDraw >= 0.88) {
            b.tipFlashDone = true;
            if ((b.flashScale || 0) > 0) {
              spawnSaoFlash({ x: b.endX, y: Math.max(0.35, b.endY), z: b.endZ, scale: b.flashScale, duration: 0.26 });
              if (b.expandFromCenter) {
                spawnSaoFlash({ x: b.startX, y: Math.max(0.35, b.startY), z: b.startZ, scale: b.flashScale * 0.9, duration: 0.26 });
              }
            }
          }
          const fadeStart = Math.min(0.75, (b.drawDuration / b.maxDuration) + 0.15);
          const fadeP = p <= fadeStart ? 0 : (p - fadeStart) / Math.max(0.05, 1 - fadeStart);
          const wScale = rawDraw < 1 ? (0.75 + 0.42 * rawDraw) : Math.max(0.08, 1.17 * (1 - fadeP * 0.85));
          b.ribbonGrp.scale.set(b.len * drawP, b.width * wScale, b.width * wScale);
          b.outerMat.opacity = Math.max(0, (1 - fadeP * fadeP) * 0.98);
          b.coreMat.opacity = Math.max(0, (1 - fadeP) * 1.0);
        } else {
          const wScale = p < 0.14 ? (0.45 + (p / 0.14) * 0.85) : Math.max(0.06, 1.3 * (1 - (p - 0.14) / 0.86));
          b.ribbonGrp.scale.set(b.len * (0.94 + p * 0.14), b.width * wScale, b.width * wScale);
          b.outerMat.opacity = Math.max(0, (1 - p * p) * 0.96);
          b.coreMat.opacity = Math.max(0, (1 - p) * 1.0);
        }
      }
    }

    // Update SAO spiraling crescent wind rings (with staggered revealDelay synced to stroke tip!)
    for (let i = 0; i < RING_POOL_SIZE; i++) {
      const r = spiralRingPool[i];
      if (!r.active) continue;
      if (r.revealDelay > 0) {
        r.revealDelay -= dt;
        if (r.revealDelay <= 0) r.mesh.visible = true;
        continue;
      }
      r.timer -= dt;
      if (r.timer <= 0) {
        r.active = false;
        r.mesh.visible = false;
      } else {
        const p = 1 - r.timer / r.maxDuration;
        r.mesh.rotateZ(r.spinSpd * dt);
        r.mesh.scale.setScalar(r.baseScale * (0.55 + p * 0.92));
        r.mat.opacity = Math.max(0, (1 - p) * 0.88);
      }
    }

    // Update Sacred Protective Domes
    for (let i = 0; i < DOME_POOL_SIZE; i++) {
      const d = domePool[i];
      if (!d.active) continue;
      d.timer -= dt;
      if (d.timer <= 0) {
        d.active = false;
        d.mesh.visible = false;
      } else {
        const p = 1 - d.timer / d.maxDuration;
        const easeOut = 1 - Math.pow(1 - p, 3);
        const rad = d.maxRadius * (0.38 + easeOut * 0.68);
        d.mesh.scale.set(rad, rad * 0.86, rad);
        d.mesh.rotation.y += dt * 1.4;
        d.mat.opacity = d.baseOpacity * (p < 0.2 ? (p / 0.2) : Math.max(0, 1 - (p - 0.2) / 0.8));
      }
    }

    // Update Directional Shield Impact Shockwave Walls
    for (let i = 0; i < SHIELD_WALL_POOL_SIZE; i++) {
      const sw = shieldWallPool[i];
      if (!sw.active) continue;
      sw.timer -= dt;
      if (sw.timer <= 0) {
        sw.active = false;
        sw.grp.visible = false;
      } else {
        const p = 1 - sw.timer / sw.maxDuration;
        const easeOut = 1 - Math.pow(1 - p, 2);
        sw.grp.position.x = sw.startX + sw.dirX * sw.travelDist * easeOut;
        sw.grp.position.z = sw.startZ + sw.dirZ * sw.travelDist * easeOut;
        const sc = sw.maxScale * (0.55 + easeOut * 0.72);
        sw.grp.scale.set(sc, 0.85 + easeOut * 0.35, sc);
        sw.outerMat.opacity = Math.max(0, (1 - p) * 0.90);
        sw.innerMat.opacity = Math.max(0, (1 - p * 1.1) * 0.95);
      }
    }

    // Update dying entities: brief cyan flash + jitter -> explosive SAO polygon shatter!
    for (let i = dyingEntities.length - 1; i >= 0; i--) {
      const d = dyingEntities[i];
      d.timer -= dt;
      const p = Math.min(1, 1 - d.timer / Math.max(0.01, d.maxDuration));
      const easeIn = p * p;
      const jit = (d.isBoss ? 0.095 : 0.055) * (0.12 + easeIn * 1.25);
      d.mesh.position.x = d.baseX + (Math.random() - 0.5) * jit * 2;
      d.mesh.position.z = d.baseZ + (Math.random() - 0.5) * jit * 2;
      flashMeshCyan(d.mesh, 0.28 + easeIn * 1.95);

      if (d.timer <= 0) {
        scene.remove(d.mesh);
        disposeMeshClonedMats(d.mesh);
        dyingEntities.splice(i, 1);

        if (d.isBoss) {
          spawnPolygonShatter({
            x: d.baseX, y: 1.55, z: d.baseZ,
            radius: 1.55, height: 2.4,
            solidCount: 105, glowCount: 70,
            sizeMult: 1.42, flashScale: 6.2, waveRadius: 5.6
          });
        } else if (d.isMidBoss) {
          spawnPolygonShatter({
            x: d.baseX, y: 1.15, z: d.baseZ,
            radius: 1.05, height: 1.7,
            solidCount: 62, glowCount: 40,
            sizeMult: 1.18, flashScale: 4.3, waveRadius: 3.7
          });
        } else {
          spawnPolygonShatter({
            x: d.baseX, y: 0.82, z: d.baseZ,
            radius: 0.65, height: 1.15,
            solidCount: 38, glowCount: 24,
            sizeMult: 0.96, flashScale: 3.0, waveRadius: 2.3
          });
        }
      }
    }
  }

  let brightArenaMode = false;
  function setBrightArenaMode(enabled) {
    const next = Boolean(enabled);
    if (next === brightArenaMode) return;
    brightArenaMode = next;
    const targetBlend = next ? THREE.NormalBlending : THREE.AdditiveBlending;
    beamPool.forEach((b) => {
      b.outerMat.blending = targetBlend;
      b.outerMat.needsUpdate = true;
      b.coreMat.blending = targetBlend;
      b.coreMat.needsUpdate = true;
    });
    spiralRingPool.forEach((r) => {
      r.mat.blending = targetBlend;
      r.mat.needsUpdate = true;
    });
    slashPool.forEach((s) => {
      s.coreMat.blending = targetBlend;
      s.coreMat.needsUpdate = true;
      s.streakMat.blending = targetBlend;
      s.streakMat.needsUpdate = true;
    });
    wavePool.forEach((w) => {
      w.rimMat.blending = targetBlend;
      w.rimMat.needsUpdate = true;
    });
    domePool.forEach((d) => {
      d.mat.blending = targetBlend;
      d.mat.needsUpdate = true;
    });
    shieldWallPool.forEach((sw) => {
      sw.outerMat.blending = targetBlend;
      sw.outerMat.needsUpdate = true;
      sw.innerMat.blending = targetBlend;
      sw.innerMat.needsUpdate = true;
    });
    flashPool.forEach((f) => {
      f.mat.blending = targetBlend;
      f.mat.needsUpdate = true;
    });
  }

  return {
    spawnSlashArc,
    spawnSkillWave,
    spawnHitSparks,
    spawnSaoSwordTrail,
    spawnSacredDome,
    spawnShieldBurst,
    spawnPolygonShatter,
    setBrightArenaMode,
    addDyingMesh,
    clear,
    update
  };
}
