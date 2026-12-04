import * as THREE from 'three';
import { createAnimatedGlbModel, isGlbReady } from './glbModels.js';

// === EXTENSIBLE 3D MODEL PORTRAIT REGISTRY ===
// 추후 2~5층 보스/몬스터 3D 모델이 추가되면 여기에 1줄씩만 등록하면
// 던전 선택창 · 보스 컷인 · 상단 전투 HUD 아이콘에 자동 반영됩니다.
export const MODEL_PORTRAIT_SPECS = {
  boss_f1: {
    glbKey: 'forest_pig',
    scale: 0.088,
    isBoss: true,
    rotY: 0.42,
    camElev: 0.16,
    targetYBias: 0.03,
    zoom: 1.24,
    bgTop: '#163829',
    bgMid: '#0d2219',
    bgBot: '#050b09',
    glowColor: 'rgba(244, 63, 94, 0.34)',
    rimColor: 0x4ade80,
    keyColor: 0xfff3dc
  },
  boss_f2: {
    glbKey: 'goblin_assassin',
    scale: 1.55,
    isBoss: true,
    rotY: 0.32,
    camElev: 0.10,
    targetYBias: 0.16,
    zoom: 1.36,
    bgTop: '#3b0764',
    bgMid: '#1e1035',
    bgBot: '#090512',
    glowColor: 'rgba(217, 70, 239, 0.42)',
    rimColor: 0xe879f9,
    keyColor: 0xfff0f6
  },
  mob_1_1: {
    glbKey: 'pig_base',
    scale: 1.18,
    isMidBoss: false,
    rotY: 0.48,
    camElev: 0.16,
    targetYBias: 0.04,
    zoom: 1.20,
    bgTop: '#17372a',
    bgMid: '#0f201b',
    bgBot: '#070c10',
    glowColor: 'rgba(52, 211, 153, 0.28)',
    rimColor: 0x38bdf8,
    keyColor: 0xfff5e6
  },
  midboss_1_1: {
    glbKey: 'pig_base',
    scale: 1.45,
    isMidBoss: true,
    rotY: 0.40,
    camElev: 0.12,
    targetYBias: 0.05,
    zoom: 1.28,
    bgTop: '#4c1122',
    bgMid: '#240914',
    bgBot: '#09040a',
    glowColor: 'rgba(244, 63, 94, 0.44)',
    rimColor: 0xfb7185,
    keyColor: 0xffe8d6
  },
  mob_2_1: {
    glbKey: 'goblin_dual',
    scale: 1.08,
    isMidBoss: false,
    rotY: 0.26,
    camElev: 0.10,
    targetYBias: 0.17,
    zoom: 1.38,
    bgTop: '#431d12',
    bgMid: '#24100b',
    bgBot: '#0b0607',
    glowColor: 'rgba(245, 158, 11, 0.32)',
    rimColor: 0xfbbf24,
    keyColor: 0xfff2e0
  },
  midboss_2_1: {
    glbKey: 'goblin_dual',
    scale: 1.32,
    isMidBoss: true,
    rotY: 0.22,
    camElev: 0.08,
    targetYBias: 0.19,
    zoom: 1.44,
    bgTop: '#5c1414',
    bgMid: '#2c0a0d',
    bgBot: '#0c0407',
    glowColor: 'rgba(239, 68, 68, 0.45)',
    rimColor: 0xf97316,
    keyColor: 0xffe4cc
  }
};

const portraitCache = new Map(); // portraitKey -> dataURL
let studio = null;

function ensureStudio() {
  if (studio) return studio;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(34, 1, 0.05, 60);

  const hemi = new THREE.HemisphereLight(0xf0f9ff, 0x1e293b, 1.55);
  const keyLight = new THREE.DirectionalLight(0xfff4e0, 1.75);
  keyLight.position.set(2.8, 4.2, 4.0);
  const fillLight = new THREE.DirectionalLight(0x93c5fd, 0.72);
  fillLight.position.set(-3.2, 1.8, 2.2);
  const rimLight = new THREE.DirectionalLight(0x38bdf8, 1.15);
  rimLight.position.set(-2.4, 3.0, -3.5);

  scene.add(hemi, keyLight, fillLight, rimLight);

  const outCanvas = document.createElement('canvas');
  outCanvas.width = 256;
  outCanvas.height = 256;

  studio = { scene, camera, hemi, keyLight, fillLight, rimLight, outCanvas };
  return studio;
}

function createBackdropTexture(spec) {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const g = c.getContext('2d');

  // Rich vertical base gradient
  const lin = g.createLinearGradient(0, 0, 0, 256);
  lin.addColorStop(0, spec.bgTop || '#1e293b');
  lin.addColorStop(0.55, spec.bgMid || '#0f172a');
  lin.addColorStop(1, spec.bgBot || '#050810');
  g.fillStyle = lin;
  g.fillRect(0, 0, 256, 256);

  // Dramatic center aura glow behind the monster
  const rad = g.createRadialGradient(128, 114, 12, 128, 114, 122);
  rad.addColorStop(0, spec.glowColor || 'rgba(56, 189, 248, 0.30)');
  rad.addColorStop(0.6, 'rgba(15, 23, 42, 0.08)');
  rad.addColorStop(1, 'rgba(0, 0, 0, 0.55)');
  g.fillStyle = rad;
  g.fillRect(0, 0, 256, 256);

  // Subtle SAO diagonal hex/tech scanline accent
  g.strokeStyle = 'rgba(255, 255, 255, 0.05)';
  g.lineWidth = 1;
  for (let y = 16; y < 256; y += 24) {
    g.beginPath();
    g.moveTo(0, y);
    g.lineTo(256, y);
    g.stroke();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function disposeModelTree(root) {
  root.traverse((obj) => {
    if (obj.isMesh) {
      if (obj.material) {
        const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
        mats.forEach((m) => { try { m.dispose(); } catch {} });
      }
    }
  });
}

export function hasModelPortraitSpec(portraitKey) {
  return Boolean(MODEL_PORTRAIT_SPECS[portraitKey]);
}

export function getCachedPortraitUrl(portraitKey) {
  return portraitCache.get(portraitKey) || null;
}

export function getFloorBossPortraitKey(floorNum) {
  return `boss_f${floorNum}`;
}

export function getDungeonMobPortraitKey(floorNum, isMidBoss = false) {
  const key = isMidBoss ? `midboss_${floorNum}_1` : `mob_${floorNum}_1`;
  return MODEL_PORTRAIT_SPECS[key] ? key : null;
}

export function bakePortrait(renderer, portraitKey) {
  if (!renderer || !portraitKey) return null;
  if (portraitCache.has(portraitKey)) return portraitCache.get(portraitKey);

  const spec = MODEL_PORTRAIT_SPECS[portraitKey];
  if (!spec || !isGlbReady(spec.glbKey)) return null;

  const model = createAnimatedGlbModel(spec.glbKey, {
    scale: spec.scale || 1.0,
    isBoss: Boolean(spec.isBoss),
    isMidBoss: Boolean(spec.isMidBoss)
  });
  if (!model) return null;

  // Hide floor shadow disc & ground aura rings so portrait shows clean 3D monster only
  model.traverse((obj) => {
    if (obj.name === '__blobShadow' || obj.geometry?.type === 'RingGeometry') {
      obj.visible = false;
    }
  });

  // Initialize idle animation pose so skinned meshes are posed naturally (never T-pose)
  const ctrl = model.userData?.animCtrl;
  if (ctrl) {
    ctrl.setLocomotion('idle', 1.0);
    ctrl.update(0.02);
  }

  model.rotation.y = spec.rotY ?? 0.36;
  model.updateMatrixWorld(true);

  // Measure visible meshes for automatic centered framing
  const box = new THREE.Box3();
  model.traverse((obj) => {
    if (obj.isMesh && obj.visible) {
      obj.geometry?.computeBoundingBox?.();
      const subBox = new THREE.Box3().setFromObject(obj);
      if (!subBox.isEmpty()) box.union(subBox);
    }
  });
  if (box.isEmpty()) {
    box.setFromCenterAndSize(new THREE.Vector3(0, 0.8, 0), new THREE.Vector3(1.2, 1.4, 1.2));
  }

  const center = box.getCenter(new THREE.Vector3());
  const size = box.getSize(new THREE.Vector3());
  const maxDim = Math.max(size.x, size.y, size.z, 0.6);

  const st = ensureStudio();
  st.keyLight.color.setHex(spec.keyColor ?? 0xfff4e0);
  st.rimLight.color.setHex(spec.rimColor ?? 0x38bdf8);

  const bgTex = createBackdropTexture(spec);
  st.scene.background = bgTex;
  st.scene.add(model);

  const fovRad = THREE.MathUtils.degToRad(st.camera.fov);
  const zoom = spec.zoom || 1.22;
  const dist = ((maxDim * 0.52) / Math.tan(fovRad * 0.5)) / zoom + size.z * 0.28;
  const elev = spec.camElev ?? 0.14;
  const tgtY = center.y + size.y * (spec.targetYBias || 0);

  st.camera.aspect = 1;
  st.camera.position.set(center.x + dist * 0.08, tgtY + dist * elev, center.z + dist);
  st.camera.lookAt(center.x, tgtY, center.z);
  st.camera.updateProjectionMatrix();

  // Render into a square viewport corner of the existing WebGLRenderer (safe on mobile, full ACES+sRGB!)
  const renderPx = Math.max(128, Math.min(256, Math.floor(window.innerWidth), Math.floor(window.innerHeight)));
  const prevShadow = renderer.shadowMap.enabled;
  const prevAutoClear = renderer.autoClear;

  renderer.shadowMap.enabled = false;
  renderer.autoClear = true;
  renderer.setScissorTest(true);
  renderer.setViewport(0, 0, renderPx, renderPx);
  renderer.setScissor(0, 0, renderPx, renderPx);
  renderer.render(st.scene, st.camera);

  const dpr = renderer.getPixelRatio() || 1;
  const sw = Math.min(renderer.domElement.width, Math.round(renderPx * dpr));
  const sh = Math.min(renderer.domElement.height, Math.round(renderPx * dpr));
  const sy = Math.max(0, renderer.domElement.height - sh);

  const ctx2d = st.outCanvas.getContext('2d');
  let dataUrl = null;
  if (ctx2d && sw > 0 && sh > 0) {
    ctx2d.clearRect(0, 0, 256, 256);
    ctx2d.drawImage(renderer.domElement, 0, sy, sw, sh, 0, 0, 256, 256);

    // Subtle crisp inner vignette rim for RPG portrait polish
    const vig = ctx2d.createRadialGradient(128, 128, 86, 128, 128, 142);
    vig.addColorStop(0, 'rgba(0,0,0,0)');
    vig.addColorStop(1, 'rgba(2,6,23,0.42)');
    ctx2d.fillStyle = vig;
    ctx2d.fillRect(0, 0, 256, 256);

    try {
      dataUrl = st.outCanvas.toDataURL('image/webp', 0.90);
      if (!dataUrl || !dataUrl.startsWith('data:image/')) {
        dataUrl = st.outCanvas.toDataURL('image/png');
      }
    } catch {
      try { dataUrl = st.outCanvas.toDataURL('image/png'); } catch {}
    }
  }

  renderer.setScissorTest(false);
  renderer.setViewport(0, 0, window.innerWidth, window.innerHeight);
  renderer.shadowMap.enabled = prevShadow;
  renderer.autoClear = prevAutoClear;

  st.scene.remove(model);
  st.scene.background = null;
  bgTex.dispose();
  disposeModelTree(model);

  if (dataUrl) {
    portraitCache.set(portraitKey, dataUrl);
  }
  return dataUrl;
}

export function bakePortraitsForGlbKey(renderer, glbKey) {
  const baked = [];
  Object.entries(MODEL_PORTRAIT_SPECS).forEach(([pKey, spec]) => {
    if (!glbKey || spec.glbKey === glbKey) {
      const url = bakePortrait(renderer, pKey);
      if (url) baked.push(pKey);
    }
  });
  return baked;
}

export function resolvePortraitSrc(renderer, portraitKey, fallbackUrl) {
  if (!portraitKey || !MODEL_PORTRAIT_SPECS[portraitKey]) return fallbackUrl;
  const cached = portraitCache.get(portraitKey);
  if (cached) return cached;
  const baked = bakePortrait(renderer, portraitKey);
  return baked || fallbackUrl;
}

export function refreshAllPortraitElements(renderer) {
  if (typeof document === 'undefined') return;
  document.querySelectorAll('img[data-portrait-key]').forEach((img) => {
    const pKey = img.dataset.portraitKey;
    if (!pKey) return;
    const url = portraitCache.get(pKey) || bakePortrait(renderer, pKey);
    if (url && img.src !== url) {
      img.src = url;
    }
  });
}
