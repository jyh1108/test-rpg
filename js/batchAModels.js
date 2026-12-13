// ==============================================================================
// AINCRAD RAID — BATCH A MONSTERS & BOSSES (4F · 5F · 7F · 8F · 10F) + CREDITS
// File: `js/batchAModels.js` (v21.207)
//   - Loads all 17 new GLB models from `./assets/models/` with permanent cache
//   - Enforces every material rule (vertexColors=true, slime transparency & blush hide,
//     bat 180deg Y flip & hover, knight plate metalness clamp, emissive accents)
//   - Procedural animations for models without attack/hit/death clips
//   - Persistent ground DoT hazard pools (5F spore, 7F miasma, 10F crimson aura)
//   - Themed instanced arena prop overlays for 4F, 5F, 7F, 8F, 10F
//   - Extensible Credits modal (`GAME_MODEL_CREDITS`) for all CC BY 4.0 assets
// ==============================================================================
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import * as SkeletonUtils from 'three/addons/utils/SkeletonUtils.js';

export const FLOOR5_BOSS_NAME_V21207 = '이끼 포자 늪지 군주';
export const FLOOR8_USE_KRAKEN_ALT_V21207 = false; // Set true if polcho switches 8F boss to kraken_boss_alt.glb

// ==============================================================================
// 1. EXTENSIBLE CREDITS LIST (CC BY 4.0 REQUIRED + RECOMMENDED ATTRIBUTIONS)
//    Add one entry per new CC BY model as future floors are added!
// ==============================================================================
export const GAME_MODEL_CREDITS = [
  {
    category: '2F 보스 · 웨어울프',
    text: '"Werewolf" by vinish.dev (https://vinish.dev/free-3d-models/), CC BY 4.0, simplified for mobile'
  },
  {
    category: '4F 몬스터 · 붉은 여우',
    text: '"Red Fox" by vinish.dev (https://vinish.dev/free-3d-models/), CC BY 4.0, simplified for mobile'
  },
  {
    category: '4F 보스 · 아홉 꼬리 구미호, 홍련',
    text: '"Kitsune" by vinish.dev (https://vinish.dev/free-3d-models/), CC BY 4.0, simplified for mobile'
  },
  {
    category: '5F 몬스터 · 독포자 슬라임',
    text: '"Jelly Slime" by vinish.dev (https://vinish.dev/free-3d-models/), CC BY 4.0'
  },
  {
    category: '5F 몬스터 · 포자 버섯',
    text: '"Mushroom Critter" by vinish.dev (https://vinish.dev/free-3d-models/), CC BY 4.0'
  },
  {
    category: '5F 보스 · 이끼 포자 늪지 군주',
    text: '"Bog Monster" by vinish.dev (https://vinish.dev/free-3d-models/), CC BY 4.0, simplified for mobile'
  },
  {
    category: '7F 몬스터 · 독거미',
    text: '"Wolf Spider" by vinish.dev (https://vinish.dev/free-3d-models/), CC BY 4.0, simplified for mobile'
  },
  {
    category: '7F 중간보스 · 거대 맹독 거미',
    text: '"Huntsman Spider" by vinish.dev (https://vinish.dev/free-3d-models/), CC BY 4.0, simplified for mobile'
  },
  {
    category: '7F 보스 · 암흑 거미 여왕 아라크네',
    text: '"Tarantula" by vinish.dev (https://vinish.dev/free-3d-models/), CC BY 4.0, recoloured and simplified for mobile'
  },
  {
    category: '8F 몬스터 · 갑각 게',
    text: '"Crab" by vinish.dev (https://vinish.dev/free-3d-models/), CC BY 4.0'
  },
  {
    category: '8F 몬스터 · 어인 전사',
    text: '"Deep Lurker" by vinish.dev (https://vinish.dev/free-3d-models/), CC BY 4.0, simplified for mobile'
  },
  {
    category: '8F 대안 보스 · 크라켄',
    text: '"Kraken" by vinish.dev (https://vinish.dev/free-3d-models/), CC BY 4.0, simplified for mobile'
  },
  {
    category: '10F 몬스터 · 강철 근위 병사',
    text: '"Plate Armour Knight" by vinish.dev (https://vinish.dev/free-3d-models/), CC BY 4.0, plume recoloured and simplified for mobile'
  },
  {
    category: '10F 중간보스 · 성채 선봉 기사',
    text: '"Great Helm Knight" by vinish.dev (https://vinish.dev/free-3d-models/), CC BY 4.0, simplified for mobile'
  },
  {
    category: '10F 보스 · 심홍의 관문 수호 기사',
    text: '"Black Knight" by vinish.dev (https://vinish.dev/free-3d-models/), CC BY 4.0, recoloured crimson and simplified for mobile'
  },
  {
    category: '플레이어 캐릭터 · 글라시아(마법사)',
    text: 'Mage character model by Dawn to Dusk Games (itch.io), textures recolored.'
  }
];

export function openGameCreditsModal() {
  if (typeof document === 'undefined') return;
  let modal = document.getElementById('modal-sao-credits');
  if (!modal) {
    const styleId = 'sao-credits-modal-css';
    if (!document.getElementById(styleId)) {
      const st = document.createElement('style');
      st.id = styleId;
      st.textContent = `
        #modal-sao-credits {
          position: fixed;
          inset: 0;
          z-index: 98500;
          background: rgba(2, 6, 23, 0.78);
          backdrop-filter: blur(4px);
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 14px;
          box-sizing: border-box;
        }
        #modal-sao-credits.hidden { display: none !important; }
        .sao-credits-card {
          width: min(560px, 100%);
          max-height: 86vh;
          background: linear-gradient(180deg, #0f172a 0%, #091020 100%);
          border: 1.5px solid rgba(56, 189, 248, 0.45);
          border-radius: 14px;
          box-shadow: 0 18px 48px rgba(0, 0, 0, 0.65);
          display: flex;
          flex-direction: column;
          overflow: hidden;
          color: #f1f5f9;
        }
        .sao-credits-head {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 12px 16px;
          border-bottom: 1px solid rgba(148, 163, 184, 0.2);
          background: rgba(15, 23, 42, 0.92);
        }
        .sao-credits-head h3 {
          margin: 0;
          font-size: 15px;
          color: #7dd3fc;
          letter-spacing: 0.02em;
        }
        .sao-credits-close {
          background: rgba(239, 68, 68, 0.18);
          border: 1px solid rgba(248, 113, 113, 0.5);
          color: #fecaca;
          border-radius: 8px;
          padding: 5px 12px;
          font-size: 12.5px;
          font-weight: 700;
          cursor: pointer;
        }
        .sao-credits-body {
          padding: 12px 14px 16px;
          overflow-y: auto;
          -webkit-overflow-scrolling: touch;
          display: flex;
          flex-direction: column;
          gap: 8px;
        }
        .sao-credits-intro {
          font-size: 12px;
          color: #94a3b8;
          line-height: 1.45;
          margin-bottom: 4px;
        }
        .sao-credit-item {
          background: rgba(30, 41, 59, 0.68);
          border: 1px solid rgba(148, 163, 184, 0.18);
          border-radius: 10px;
          padding: 9px 11px;
        }
        .sao-credit-cat {
          font-size: 11.5px;
          font-weight: 700;
          color: #fbbf24;
          margin-bottom: 3px;
        }
        .sao-credit-txt {
          font-size: 12px;
          color: #e2e8f0;
          line-height: 1.48;
          word-break: break-word;
          overflow-wrap: anywhere;
        }
        .sao-credits-foot {
          padding: 10px 14px;
          border-top: 1px solid rgba(148, 163, 184, 0.18);
          display: flex;
          justify-content: flex-end;
        }
      `;
      document.head.appendChild(st);
    }
    modal = document.createElement('div');
    modal.id = 'modal-sao-credits';
    modal.className = 'modal hidden';
    modal.innerHTML = `
      <div class="sao-credits-card" role="dialog" aria-label="크레딧">
        <div class="sao-credits-head">
          <h3>📜 크레딧 · 3D 모델 출처 (Credits)</h3>
          <button type="button" class="sao-credits-close" id="btn-sao-credits-close-top">닫기 ✕</button>
        </div>
        <div class="sao-credits-body" id="sao-credits-list-body"></div>
        <div class="sao-credits-foot">
          <button type="button" class="sao-credits-close" id="btn-sao-credits-close-btm">닫기</button>
        </div>
      </div>
    `;
    document.body.appendChild(modal);
    const hideCredits = () => modal.classList.add('hidden');
    modal.addEventListener('click', (e) => { if (e.target === modal) hideCredits(); });
    modal.querySelector('#btn-sao-credits-close-top')?.addEventListener('click', hideCredits);
    modal.querySelector('#btn-sao-credits-close-btm')?.addEventListener('click', hideCredits);
  }

  const body = modal.querySelector('#sao-credits-list-body');
  if (body) {
    const esc = (s) => String(s || '').replace(/[&<>"']/g, (m) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
    body.innerHTML = `
      <div class="sao-credits-intro">
        AINCRAD RAID에 사용된 CC BY 4.0 및 제작자 표기 3D 에셋 출처입니다. (일부 모델은 모바일 환경에 맞게 경량화 또는 색상 보정되었습니다.)
      </div>
      ${GAME_MODEL_CREDITS.map((c) => `
        <div class="sao-credit-item">
          <div class="sao-credit-cat">${esc(c.category)}</div>
          <div class="sao-credit-txt">${esc(c.text)}</div>
        </div>
      `).join('')}
    `;
  }
  modal.classList.remove('hidden');
}

// ==============================================================================
// 2. BATCH A GLB REGISTRY (17 NEW MODELS IN `./assets/models/`)
// ==============================================================================
const VER_TAG = '21207';

export const BATCH_A_GLB_SPECS = {
  // 4F: Fox & Gumiho
  fox_mob:           { url: `./assets/models/fox_mob.glb?v=${VER_TAG}`,           scale: 1.70, vc: true,  blobR: 0.72, mode: 'fox' },
  gumiho_boss:       { url: `./assets/models/gumiho_boss.glb?v=${VER_TAG}`,       scale: 2.05, vc: true,  blobR: 1.55, mode: 'gumiho' },
  // 5F: Swamp Slime, Mushroom, Bog Boss
  slime_mob:         { url: `./assets/models/slime_mob.glb?v=${VER_TAG}`,         scale: 2.45, vc: false, blobR: 0.65, mode: 'slime' },
  mushroom_mob:      { url: `./assets/models/mushroom_mob.glb?v=${VER_TAG}`,      scale: 2.20, vc: false, blobR: 0.65, mode: 'mushroom' },
  bog_boss:          { url: `./assets/models/bog_boss.glb?v=${VER_TAG}`,          scale: 1.55, vc: true,  blobR: 1.75, mode: 'bog_boss' },
  // 7F: Bat, Spiders, Arachne
  bat_mob:           { url: `./assets/models/bat_mob.glb?v=${VER_TAG}`,           scale: 0.105, vc: true, blobR: 0.58, mode: 'bat', rotYOff: Math.PI, hoverY: 1.45 },
  spider_mob:        { url: `./assets/models/spider_mob.glb?v=${VER_TAG}`,        scale: 26.5, vc: true,  blobR: 0.72, mode: 'spider' },
  spider_midboss:    { url: `./assets/models/spider_midboss.glb?v=${VER_TAG}`,    scale: 20.0, vc: true,  blobR: 1.35, mode: 'spider' },
  arachne_boss:      { url: `./assets/models/arachne_boss.glb?v=${VER_TAG}`,      scale: 18.5, vc: true,  blobR: 1.85, mode: 'arachne' },
  // 8F: Crab, Fishman, Reef Crab Midboss, Crab King Boss (+ Kraken alt)
  crab_mob:          { url: `./assets/models/crab_mob.glb?v=${VER_TAG}`,          scale: 2.90, vc: false, blobR: 0.85, mode: 'crab' },
  fishman_mob:       { url: `./assets/models/fishman_mob.glb?v=${VER_TAG}`,       scale: 0.85, vc: true,  blobR: 0.82, mode: 'fishman' },
  reef_crab_midboss: { url: `./assets/models/reef_crab_midboss.glb?v=${VER_TAG}`, scale: 1.75, vc: false, blobR: 1.65, mode: 'static_crab' },
  crab_king_boss:    { url: `./assets/models/crab_king_boss.glb?v=${VER_TAG}`,    scale: 2.85, vc: false, blobR: 2.45, mode: 'static_crab' },
  kraken_boss_alt:   { url: `./assets/models/kraken_boss_alt.glb?v=${VER_TAG}`,   scale: 0.62, vc: true,  blobR: 2.60, mode: 'kraken' },
  // 10F: Gate Knights
  knight_mob:        { url: `./assets/models/knight_mob.glb?v=${VER_TAG}`,        scale: 1.02, vc: false, blobR: 0.78, mode: 'knight' },
  knight_mid:        { url: `./assets/models/knight_mid.glb?v=${VER_TAG}`,        scale: 1.22, vc: false, blobR: 1.05, mode: 'knight' },
  knight_boss:       { url: `./assets/models/knight_boss.glb?v=${VER_TAG}`,       scale: 1.52, vc: false, blobR: 1.48, mode: 'knight' }
};

export const ARCH_REQUIRED_BATCH_A_KEYS = {
  12: ['fox_mob', 'gumiho_boss'],
  13: ['slime_mob', 'mushroom_mob', 'bog_boss'],
  14: ['bat_mob', 'spider_mob', 'spider_midboss', 'arachne_boss'],
  15: FLOOR8_USE_KRAKEN_ALT_V21207
    ? ['crab_mob', 'fishman_mob', 'reef_crab_midboss', 'kraken_boss_alt']
    : ['crab_mob', 'fishman_mob', 'reef_crab_midboss', 'crab_king_boss'],
  16: ['knight_mob', 'knight_mid', 'knight_boss']
};

const _loader = new GLTFLoader();
const _assets = {};
const _promises = {};
let _blobTex = null;
let _onAnyLoadedCb = null;

export function setBatchAOnLoadedCallback(cb) {
  _onAnyLoadedCb = typeof cb === 'function' ? cb : null;
}

function getBlobShadowMat() {
  if (!_blobTex) {
    const c = document.createElement('canvas');
    c.width = 64; c.height = 64;
    const g = c.getContext('2d');
    const grad = g.createRadialGradient(32, 32, 4, 32, 32, 30);
    grad.addColorStop(0, 'rgba(2, 6, 23, 0.54)');
    grad.addColorStop(0.55, 'rgba(2, 6, 23, 0.25)');
    grad.addColorStop(1, 'rgba(2, 6, 23, 0)');
    g.fillStyle = grad;
    g.fillRect(0, 0, 64, 64);
    _blobTex = new THREE.CanvasTexture(c);
  }
  return new THREE.MeshBasicMaterial({ map: _blobTex, transparent: true, depthWrite: false });
}

export function isBatchAGlbKey(key) {
  return Boolean(key && BATCH_A_GLB_SPECS[key]);
}

export function isBatchAGlbReady(key) {
  return Boolean(_assets[key]);
}

export function loadBatchAGlb(key) {
  const spec = BATCH_A_GLB_SPECS[key];
  if (!spec) return Promise.resolve(null);
  if (_assets[key]) return Promise.resolve(_assets[key]);
  if (_promises[key]) return _promises[key];

  _promises[key] = new Promise((resolve) => {
    _loader.load(
      spec.url,
      (gltf) => {
        _assets[key] = {
          scene: gltf.scene || gltf.scenes?.[0],
          animations: gltf.animations || []
        };
        if (_onAnyLoadedCb) {
          try { _onAnyLoadedCb(key); } catch {}
        }
        resolve(_assets[key]);
      },
      undefined,
      (err) => {
        console.warn(`[BatchA GLB] Failed to load ${key} (${spec.url}):`, err);
        _promises[key] = null;
        resolve(null);
      }
    );
  });
  return _promises[key];
}

export function ensureBatchAArchKeysLoaded(arch, onEachDone = null) {
  const keys = ARCH_REQUIRED_BATCH_A_KEYS[arch] || [];
  if (keys.length === 0) return Promise.resolve(true);
  return Promise.all(
    keys.map((k) =>
      loadBatchAGlb(k).then((res) => {
        if (typeof onEachDone === 'function') {
          try { onEachDone(k); } catch {}
        }
        return Boolean(res);
      })
    )
  );
}

export function getMissingBatchAKeysForArch(arch) {
  const keys = ARCH_REQUIRED_BATCH_A_KEYS[arch] || [];
  return keys.filter((k) => !isBatchAGlbReady(k));
}

// ==============================================================================
// 3. INSTANTIATE ANIMATED/PROCEDURAL BATCH-A MODEL WITH SPEC MATERIAL FIXES
// ==============================================================================
export function createBatchAGlbModel(key, opts = {}) {
  const spec = BATCH_A_GLB_SPECS[key];
  if (!spec) return null;
  const asset = _assets[key];
  if (!asset || !asset.scene) {
    loadBatchAGlb(key);
    return null;
  }

  const isBoss = Boolean(opts.isBoss);
  const isMidBoss = Boolean(opts.isMidBoss);
  const scale = typeof opts.scale === 'number' ? opts.scale : spec.scale;
  const castShadows = Boolean(opts.shadows);

  const wrapper = new THREE.Group();
  const pivot = new THREE.Group();
  wrapper.add(pivot);

  let cloned;
  try {
    cloned = SkeletonUtils.clone(asset.scene);
  } catch {
    cloned = asset.scene.clone(true);
  }
  cloned.scale.setScalar(scale);
  if (spec.rotYOff) cloned.rotation.y = spec.rotYOff;
  pivot.add(cloned);

  const uniqueMats = [];
  const matMap = new Map();
  const sharedSkeletons = [];
  const knightBones = {};

  cloned.traverse((obj) => {
    if (obj.isSkinnedMesh && obj.skeleton && obj.skeleton.bones?.length > 0) {
      const sk = obj.skeleton;
      const match = sharedSkeletons.find(
        (ex) => ex.bones.length === sk.bones.length && ex.bones[0] === sk.bones[0] && ex.bones[sk.bones.length - 1] === sk.bones[sk.bones.length - 1]
      );
      if (match) obj.skeleton = match;
      else sharedSkeletons.push(sk);
    }

    if (spec.mode === 'knight' && obj.isBone && obj.name) {
      const lowB = obj.name.toLowerCase();
      if (lowB === 'spine' || lowB === 'chest' || lowB.includes('arm_r') || lowB.includes('shoulder_r')) {
        knightBones[lowB] = obj;
      }
    }

    if (obj.isMesh) {
      obj.userData._canCastShadow = true;
      obj.castShadow = castShadows;
      obj.receiveShadow = false;
      obj.frustumCulled = false;

      const hasColorAttr = Boolean(obj.geometry?.attributes?.color);
      const origMats = Array.isArray(obj.material) ? obj.material : (obj.material ? [obj.material] : []);
      const nextMats = origMats.map((origMat) => {
        if (!origMat) return origMat;
        let instMat = matMap.get(origMat);
        if (!instMat) {
          instMat = origMat.clone();
          const mName = String(instMat.name || '');
          const mLow = mName.toLowerCase();

          // 1) Mandatory vertexColors=true for COLOR_0 models (Fox, Gumiho, Bog Boss, Spiders, Arachne, Fishman, Kraken, Bat)
          if (spec.vc && hasColorAttr) {
            instMat.vertexColors = true;
            if (instMat.color) instMat.color.setHex(0xffffff);
          }

          // 2) Per-model material specs
          if (spec.mode === 'slime') {
            if (mLow.includes('blush')) {
              instMat.visible = false;
            } else if (mLow.includes('jelly')) {
              if (instMat.color) instMat.color.setHex(0x65d428);
              if (instMat.emissive) instMat.emissive.setHex(0x1f5c0a);
              instMat.emissiveIntensity = 0.42;
              instMat.transparent = true;
              instMat.opacity = 0.78;
              instMat.depthWrite = false;
              instMat.roughness = 0.14;
              instMat.metalness = 0.0;
            } else if (mLow.includes('core')) {
              if (instMat.color) instMat.color.setHex(0x4c1d95);
              if (instMat.emissive) instMat.emissive.setHex(0x7e22ce);
              instMat.emissiveIntensity = 0.65;
            }
          } else if (spec.mode === 'mushroom') {
            if (mLow.includes('blush')) {
              instMat.visible = false;
            } else if (mLow.includes('cap_red') || (mLow.includes('cap') && !mLow.includes('spot'))) {
              if (instMat.color) instMat.color.setHex(isMidBoss ? 0x581c87 : 0x7e22ce);
              if (instMat.emissive) instMat.emissive.setHex(isMidBoss ? 0x3b0764 : 0x2e1065);
              instMat.emissiveIntensity = isMidBoss ? 0.48 : 0.25;
            } else if (mLow.includes('cap_spot') || mLow.includes('spot')) {
              if (instMat.color) instMat.color.setHex(0xa3e635);
              if (instMat.emissive) instMat.emissive.setHex(0x65a30d);
              instMat.emissiveIntensity = 0.85;
            }
          } else if (spec.mode === 'bog_boss') {
            if (mLow.includes('eye')) {
              if (instMat.emissive) instMat.emissive.setHex(0x4ade80);
              instMat.emissiveIntensity = 1.9;
            } else if (mLow.includes('mushroom')) {
              if (instMat.emissive) instMat.emissive.setHex(0x7f1d1d);
              instMat.emissiveIntensity = 0.35;
            }
          } else if (spec.mode === 'bat') {
            instMat.side = THREE.DoubleSide;
            if (typeof instMat.metalness === 'number' && instMat.metalness > 0.25) {
              instMat.metalness = 0.15;
              instMat.roughness = 0.68;
            }
          } else if (spec.mode === 'spider' || spec.mode === 'arachne') {
            if (mLow.includes('eye')) {
              if (instMat.emissive) instMat.emissive.setHex(spec.mode === 'arachne' ? 0xe879f9 : 0xef4444);
              instMat.emissiveIntensity = 1.5;
            }
          } else if (spec.mode === 'fishman') {
            if (mLow.includes('glow') || mLow.includes('eye')) {
              if (instMat.emissive) instMat.emissive.setHex(0x22d3ee);
              instMat.emissiveIntensity = 1.6;
            }
          } else if (spec.mode === 'static_crab') {
            // Mint CC0 crabs omit metallicFactor (defaults to 1.0 in glTF!) -> lower metalness so diffuse texture shines!
            instMat.metalness = 0.08;
            instMat.roughness = Math.max(0.55, instMat.roughness || 0.62);
          } else if (spec.mode === 'knight') {
            // Knights have metallicFactor 0.65~1.0 on Plate/Gilt/Mail -> clamp to 0.55 so armor never renders black without envMap!
            if (mLow.includes('slit')) {
              if (key === 'knight_boss') {
                if (instMat.color) instMat.color.setHex(0xff1e38);
                if (instMat.emissive) instMat.emissive.setHex(0xff1e38);
                instMat.emissiveIntensity = 2.4;
              }
            } else if (typeof instMat.metalness === 'number' && instMat.metalness > 0.55) {
              instMat.metalness = 0.55;
              instMat.roughness = Math.max(0.32, instMat.roughness || 0.35);
            }
          } else if (spec.mode === 'gumiho' || spec.mode === 'fox') {
            if (mLow.includes('fur')) {
              instMat.roughness = 0.80;
              instMat.metalness = 0.02;
            }
            if (mLow.includes('eye')) {
              if (instMat.emissive) instMat.emissive.setHex(spec.mode === 'gumiho' ? 0xf97316 : 0xd97706);
              instMat.emissiveIntensity = spec.mode === 'gumiho' ? 1.3 : 0.8;
            }
          }

          instMat.userData._origEmissiveHex = instMat.emissive ? instMat.emissive.getHex() : 0x000000;
          instMat.userData._origEmissiveInt = typeof instMat.emissiveIntensity === 'number' ? instMat.emissiveIntensity : 1.0;
          matMap.set(origMat, instMat);
          uniqueMats.push(instMat);
        }
        return instMat;
      });
      obj.material = Array.isArray(obj.material) ? nextMats : nextMats[0];
    }
  });

  // Ground contact shadow + Mid-Boss golden aura ring
  const blobShadow = new THREE.Mesh(new THREE.CircleGeometry(spec.blobR * (isMidBoss && !isBoss ? 1.25 : 1.0), 18), getBlobShadowMat());
  blobShadow.rotation.x = -Math.PI / 2;
  blobShadow.position.y = 0.025;
  blobShadow.name = '__blobShadow';
  wrapper.add(blobShadow);

  if (isMidBoss && !isBoss) {
    const rIn = Math.max(0.95, spec.blobR * 0.95);
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(rIn, rIn + 0.20, 24),
      new THREE.MeshBasicMaterial({ color: 0xfbbf24, transparent: true, opacity: 0.65, side: THREE.DoubleSide, depthWrite: false })
    );
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.036;
    wrapper.add(ring);
  }

  // AnimationMixer + clip lookup
  const hasAnims = Array.isArray(asset.animations) && asset.animations.length > 0;
  const mixer = hasAnims ? new THREE.AnimationMixer(cloned) : null;
  const clipsByKey = {};
  const durations = {};
  (asset.animations || []).forEach((cl) => {
    const raw = String(cl.name || '');
    const clean = raw.includes('|') ? raw.split('|').pop() : raw;
    const low = clean.toLowerCase();
    // Never register 'sit' for combat locomotion!
    if (low === 'sit') return;
    if (!clipsByKey[low] || !raw.includes('|')) {
      clipsByKey[low] = cl;
      durations[low] = Math.max(0.22, cl.duration || 0.8);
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
  let procTime = Math.random() * 10.0;

  // Procedural state for static/partial-clip models
  let procAttackType = null;
  let procAttackElapsed = 0;
  let procAttackDur = 0.55;
  let deathProgress = 0;
  let shellGuardActive = false;

  const pickLocoKey = (mode) => {
    if (spec.mode === 'bat') {
      if (mode === 'run' || mode === 'walk') return clipsByKey.bat_flying ? 'bat_flying' : 'bat_idle';
      return clipsByKey.bat_flying ? 'bat_flying' : 'bat_idle';
    }
    if (spec.mode === 'fox' || spec.mode === 'gumiho') {
      if (mode === 'run') return clipsByKey.run ? 'run' : (clipsByKey.trot ? 'trot' : 'walk');
      if (mode === 'walk') return clipsByKey.trot ? 'trot' : (clipsByKey.walk ? 'walk' : 'idle');
      return 'idle';
    }
    if (spec.mode === 'spider' || spec.mode === 'arachne' || spec.mode === 'crab') {
      if (mode === 'run' || mode === 'walk') return clipsByKey.walk ? 'walk' : 'idle';
      return 'idle';
    }
    if (spec.mode === 'kraken') {
      if (mode === 'run' || mode === 'walk') return clipsByKey.writhe ? 'writhe' : 'idle';
      return 'idle';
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
    if (spec.mode === 'bat') {
      target.timeScale = 0.72 * Math.max(0.75, Math.min(1.25, speedScale));
    } else if (spec.mode === 'crab' && lk === 'walk') {
      target.timeScale = speedScale * 1.45;
    } else {
      target.timeScale = mode === 'run' ? speedScale * 1.08 : speedScale * 0.92;
    }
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
    const clipDur = durations[picked] || 0.85;
    const speed = clamp ? 1.15 : Math.max(0.55, Math.min(2.4, clipDur / Math.max(0.28, targetDur)));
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

  if (spec.hoverY) {
    pivot.position.y = spec.hoverY;
  }
  playLoco('idle', 1.0);

  const ctrl = {
    key,
    mixer,
    cloned,
    pivot,
    actionType: null,
    actionTimer: 0,
    actionDuration: 0.55,
    hitFlash: 0,
    hitFlinch: 0,
    staggered: false,
    dead: false,

    setShellGuard(flag) {
      shellGuardActive = Boolean(flag);
      uniqueMats.forEach((m) => {
        if (!m.emissive) return;
        if (shellGuardActive) {
          m.emissive.setHex(0x0ea5e9);
          m.emissiveIntensity = 0.55;
        } else {
          m.emissive.setHex(m.userData._origEmissiveHex || 0x000000);
          m.emissiveIntensity = m.userData._origEmissiveInt ?? 1.0;
        }
      });
    },

    setLocomotion(mode, speedScale = 1.0) {
      if (this.dead) return;
      playLoco(mode, speedScale);
    },

    triggerAttack(variant = 0, targetDur = 0.62) {
      if (this.dead) return null;
      const durReq = Math.max(0.38, targetDur || 0.62);
      let dur = durReq;

      if (spec.mode === 'fox' || spec.mode === 'gumiho') {
        dur = playOneShot(['bark'], durReq, false);
        procAttackType = (spec.mode === 'gumiho' && variant === 1) ? 'tail_spin' : 'bark_lunge';
        procAttackElapsed = 0;
        procAttackDur = Math.max(durReq, dur);
      } else if (spec.mode === 'slime') {
        procAttackType = 'slime_lunge';
        procAttackElapsed = 0;
        procAttackDur = durReq;
      } else if (spec.mode === 'mushroom') {
        procAttackType = 'headbutt';
        procAttackElapsed = 0;
        procAttackDur = durReq;
      } else if (spec.mode === 'bog_boss' || spec.mode === 'fishman') {
        dur = playOneShot(variant === 3 ? ['roar', 'attack'] : ['attack', 'roar'], durReq, false);
      } else if (spec.mode === 'bat') {
        dur = playOneShot(['bat_attack', 'bat_flying'], durReq, false);
        procAttackType = 'bat_swoop';
        procAttackElapsed = 0;
        procAttackDur = Math.max(0.50, durReq);
      } else if (spec.mode === 'spider') {
        playOneShot(['walk'], durReq, false);
        procAttackType = 'spider_lunge';
        procAttackElapsed = 0;
        procAttackDur = durReq;
      } else if (spec.mode === 'arachne') {
        dur = playOneShot(variant === 1 ? ['threat'] : ['threat', 'walk'], durReq, false);
        procAttackType = 'spider_lunge';
        procAttackElapsed = 0;
        procAttackDur = Math.max(durReq, 0.55);
      } else if (spec.mode === 'crab') {
        dur = playOneShot(['snap', 'walk'], durReq, false);
        procAttackType = 'crab_snap';
        procAttackElapsed = 0;
        procAttackDur = Math.max(durReq, 0.55);
      } else if (spec.mode === 'static_crab') {
        procAttackType = variant === 1 ? 'crab_sweep_l' : (variant === 2 ? 'crab_sweep_r' : 'crab_slam');
        procAttackElapsed = 0;
        procAttackDur = durReq;
      } else if (spec.mode === 'kraken') {
        dur = playOneShot(variant === 2 ? ['rise', 'attack'] : ['attack', 'writhe'], durReq, false);
      } else if (spec.mode === 'knight') {
        playOneShot(['run', 'walk'], durReq, false);
        procAttackType = variant === 1 ? 'knight_slash_l' : (variant === 2 ? 'knight_thrust' : 'knight_slash_r');
        procAttackElapsed = 0;
        procAttackDur = durReq;
      }

      this.actionType = 'attack';
      this.actionDuration = dur;
      this.actionTimer = dur;
      return { variant, duration: dur };
    },

    triggerWindup(dur = 0.85) {
      if (this.dead) return;
      const d = Math.max(0.45, dur || 0.85);
      if (spec.mode === 'arachne') {
        playOneShot(['threat'], d, false);
      } else if (spec.mode === 'fox' || spec.mode === 'gumiho') {
        playOneShot(['bark'], d, false);
      } else if (spec.mode === 'bog_boss' || spec.mode === 'fishman') {
        playOneShot(['roar', 'attack'], d, false);
      } else if (spec.mode === 'kraken') {
        playOneShot(['rise', 'writhe'], d, false);
      } else if (spec.mode === 'crab') {
        playOneShot(['snap'], d, false);
      } else {
        procAttackType = 'windup_coil';
        procAttackElapsed = 0;
        procAttackDur = d;
      }
      this.actionType = 'windup';
      this.actionDuration = d;
      this.actionTimer = d;
    },

    triggerRoar(dur = 1.15) {
      if (this.dead) return;
      const d = Math.max(0.65, dur || 1.15);
      if (spec.mode === 'fox' || spec.mode === 'gumiho') {
        playOneShot(['bark'], d, false);
      } else if (spec.mode === 'arachne') {
        playOneShot(['threat'], d, false);
      } else if (spec.mode === 'bog_boss' || spec.mode === 'fishman') {
        playOneShot(['roar', 'attack'], d, false);
      } else if (spec.mode === 'kraken') {
        playOneShot(['rise'], d, false);
      } else {
        procAttackType = 'windup_coil';
        procAttackElapsed = 0;
        procAttackDur = d;
      }
      this.actionType = 'roar';
      this.actionDuration = d;
      this.actionTimer = d;
    },

    triggerHit() {
      if (this.dead) return;
      this.hitFlash = 0.14;
      this.hitFlinch = 0.12;
    },

    triggerDeath() {
      if (this.dead) return;
      this.dead = true;
      deathProgress = 0;
      if (clipsByKey.die || clipsByKey.bat_die) {
        playOneShot(['die', 'bat_die'], 1.1, true);
      }
    },

    update(dt = 0.016) {
      const safeDt = Math.min(0.06, Math.max(0.001, dt || 0.016));
      procTime += safeDt;

      if (this.actionTimer > 0) {
        this.actionTimer = Math.max(0, this.actionTimer - safeDt);
        if (this.actionTimer <= 0 && !this.dead) {
          if (activeOneShot) {
            activeOneShot.fadeOut(0.10);
            activeOneShot = null;
          }
          this.actionType = null;
          playLoco(desiredMode, desiredSpd);
        }
      }

      // Hit flash
      if (this.hitFlash > 0) {
        this.hitFlash = Math.max(0, this.hitFlash - safeDt);
        if (!wasFlashing) {
          wasFlashing = true;
          uniqueMats.forEach((m) => {
            if (m.emissive) m.emissive.setHex(0x661a1a);
            m.emissiveIntensity = 0.65;
          });
        }
      } else if (wasFlashing) {
        wasFlashing = false;
        uniqueMats.forEach((m) => {
          if (!m.emissive) return;
          if (shellGuardActive) {
            m.emissive.setHex(0x0ea5e9);
            m.emissiveIntensity = 0.55;
          } else {
            m.emissive.setHex(m.userData._origEmissiveHex || 0x000000);
            m.emissiveIntensity = m.userData._origEmissiveInt ?? 1.0;
          }
        });
      }

      // Reset procedural pivot transforms before applying frame offsets
      let px = 0, py = spec.hoverY || 0, pz = 0;
      let rx = 0, ry = 0, rz = 0;
      let sx = 1, sy = 1, sz = 1;

      if (this.dead) {
        deathProgress = Math.min(1, deathProgress + safeDt * 1.45);
        const e = deathProgress * deathProgress;
        if (spec.mode === 'slime') {
          sy = Math.max(0.08, 1 - e * 0.92);
          sx = 1 + e * 0.65;
          sz = 1 + e * 0.65;
        } else if (spec.mode === 'spider' || spec.mode === 'arachne' || spec.mode === 'crab' || spec.mode === 'static_crab') {
          rz = e * Math.PI;
          py = e * 0.35;
          sy = Math.max(0.45, 1 - e * 0.50);
        } else if (!clipsByKey.die && !clipsByKey.bat_die) {
          rz = e * (Math.PI * 0.48);
          py = (spec.hoverY || 0) * (1 - e) - e * 0.25;
        }
      } else {
        const isMoving = desiredMode === 'walk' || desiredMode === 'run';

        // Locomotion procedural motion for static & partial-clip models
        if (spec.mode === 'slime') {
          if (isMoving) {
            const hop = Math.abs(Math.sin(procTime * 6.8));
            py += hop * 0.42;
            sy = 0.78 + hop * 0.44;
            const xz = 1.0 / Math.sqrt(sy);
            sx = xz; sz = xz;
          } else {
            const w = Math.sin(procTime * 3.2) * 0.08;
            sy = 1 + w; sx = 1 - w * 0.5; sz = 1 - w * 0.5;
          }
        } else if (spec.mode === 'mushroom') {
          if (isMoving) {
            rz = Math.sin(procTime * 9.5) * 0.16;
            py += Math.abs(Math.sin(procTime * 9.5)) * 0.14;
          } else {
            sy = 1 + Math.sin(procTime * 2.8) * 0.04;
          }
        } else if (spec.mode === 'bat') {
          py = (spec.hoverY || 1.45) + Math.sin(procTime * 4.4) * 0.18;
        } else if (spec.mode === 'crab') {
          // Crab Walk is sideways scuttle -> smoothly angle body sideways during movement
          ry = isMoving && !activeOneShot ? (Math.PI * 0.48) : 0;
        } else if (spec.mode === 'static_crab') {
          if (shellGuardActive) {
            sy = 0.80; sx = 1.08; sz = 1.08;
          } else if (isMoving) {
            rz = Math.sin(procTime * 7.5) * 0.09;
            py += Math.abs(Math.sin(procTime * 7.5)) * 0.11;
          } else {
            sy = 1 + Math.sin(procTime * 2.4) * 0.03;
          }
        }

        // Procedural attack overlays
        if (procAttackType) {
          procAttackElapsed += safeDt;
          const p = Math.min(1, procAttackElapsed / Math.max(0.01, procAttackDur));
          if (procAttackType === 'tail_spin') {
            ry += p * Math.PI * 4.0; // Double high-speed 360° fiery tail whirlwind!
            py += Math.sin(p * Math.PI) * 0.25;
          } else if (procAttackType === 'bark_lunge' || procAttackType === 'spider_lunge') {
            const lunge = Math.sin(p * Math.PI);
            pz += lunge * (isBoss ? 0.85 : 0.55);
            rx += p < 0.35 ? -lunge * 0.26 : lunge * 0.18;
          } else if (procAttackType === 'slime_lunge') {
            const s = Math.sin(p * Math.PI);
            pz += s * 0.72;
            py += s * 0.45;
            sz = 1 + s * 0.35;
            sy = 1 - s * 0.18;
          } else if (procAttackType === 'headbutt') {
            if (p < 0.35) {
              rx -= (p / 0.35) * 0.35;
              pz -= (p / 0.35) * 0.20;
            } else {
              const q = (p - 0.35) / 0.65;
              const hit = Math.sin(q * Math.PI);
              rx += hit * 0.62;
              pz += hit * 0.65;
            }
          } else if (procAttackType === 'bat_swoop') {
            const dip = Math.sin(p * Math.PI);
            py -= dip * 0.92;
            pz += dip * 0.65;
            rx += dip * 0.35;
          } else if (procAttackType === 'crab_slam') {
            const hop = Math.sin(p * Math.PI);
            py += hop * (isBoss ? 0.95 : 0.65);
            rx += p < 0.45 ? -hop * 0.30 : hop * 0.32;
            pz += hop * 0.55;
          } else if (procAttackType === 'crab_sweep_l' || procAttackType === 'crab_sweep_r') {
            const dir = procAttackType === 'crab_sweep_l' ? 1 : -1;
            const sw = Math.sin(p * Math.PI);
            ry += dir * sw * 0.95;
            pz += sw * 0.42;
          } else if (procAttackType === 'knight_slash_r' || procAttackType === 'knight_slash_l') {
            const dir = procAttackType === 'knight_slash_r' ? -1 : 1;
            const sw = Math.sin(p * Math.PI);
            ry += dir * ((p - 0.45) * 1.45) * sw;
            pz += sw * 0.65;
            rx += sw * 0.20;
          } else if (procAttackType === 'knight_thrust') {
            const sw = Math.sin(p * Math.PI);
            pz += sw * 0.95;
            rx += sw * 0.24;
          } else if (procAttackType === 'windup_coil') {
            const c = Math.sin(p * Math.PI);
            sy *= (1 - c * 0.14);
            sx *= (1 + c * 0.10);
            sz *= (1 + c * 0.10);
          }

          if (p >= 1) {
            procAttackType = null;
          }
        }

        // Hit recoil flinch
        if (this.hitFlinch > 0) {
          this.hitFlinch = Math.max(0, this.hitFlinch - safeDt);
          pz -= Math.sin((this.hitFlinch / 0.12) * Math.PI) * (isBoss ? 0.18 : 0.11);
        }
      }

      pivot.position.set(px, py, pz);
      pivot.rotation.set(rx, ry, rz);
      pivot.scale.set(sx, sy, sz);

      if (mixer) mixer.update(safeDt);

      // Extra upper-body slash twist for 10F Knights (since GLB only has Idle/Walk/Run)
      if (spec.mode === 'knight' && procAttackType && !this.dead) {
        const p = Math.min(1, procAttackElapsed / Math.max(0.01, procAttackDur));
        const sw = Math.sin(p * Math.PI);
        const dir = procAttackType === 'knight_slash_l' ? 1 : -1;
        if (knightBones.chest) knightBones.chest.rotation.y += dir * sw * 0.72;
        if (knightBones.spine) knightBones.spine.rotation.x += sw * 0.28;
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

// ==============================================================================
// 4. PERSISTENT GROUND HAZARD ZONES (5F POISON POOL / 7F MIASMA / 10F FLAME)
// ==============================================================================
export function createBatchAHazardManager(scene) {
  const zones = [];

  function spawnZone({ x, z, radius = 3.2, duration = 5.0, tickInterval = 0.65, tickDmg = 40, color = 0x84cc16, coreColor = 0x4ade80, element = 'poison', label = '독 장판' }) {
    const grp = new THREE.Group();
    grp.position.set(x, 0.05, z);

    const discMat = new THREE.MeshBasicMaterial({
      color,
      transparent: true,
      opacity: 0.34,
      side: THREE.DoubleSide,
      depthWrite: false
    });
    const disc = new THREE.Mesh(new THREE.CircleGeometry(radius, 32), discMat);
    disc.rotation.x = -Math.PI / 2;
    grp.add(disc);

    const ringMat = new THREE.MeshBasicMaterial({
      color: coreColor,
      transparent: true,
      opacity: 0.72,
      side: THREE.DoubleSide,
      depthWrite: false
    });
    const ring = new THREE.Mesh(new THREE.RingGeometry(Math.max(0.1, radius - 0.22), radius, 32), ringMat);
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.01;
    grp.add(ring);

    scene.add(grp);
    zones.push({
      grp, disc, ring, discMat, ringMat,
      x, z, radius,
      timer: duration,
      maxDur: duration,
      tickInterval,
      tickAccum: 0.25,
      tickDmg,
      element,
      label
    });
  }

  function update(dt, player, allies, onDamagePlayer, onDamageAlly) {
    for (let i = zones.length - 1; i >= 0; i--) {
      const zn = zones[i];
      zn.timer -= dt;
      if (zn.timer <= 0) {
        scene.remove(zn.grp);
        zn.disc.geometry.dispose();
        zn.ring.geometry.dispose();
        zn.discMat.dispose();
        zn.ringMat.dispose();
        zones.splice(i, 1);
        continue;
      }
      const fade = Math.min(1, zn.timer / 0.6);
      const pulse = 0.85 + Math.sin(performance.now() * 0.008 + i) * 0.15;
      zn.discMat.opacity = 0.30 * fade * pulse;
      zn.ringMat.opacity = 0.72 * fade;

      zn.tickAccum -= dt;
      if (zn.tickAccum <= 0) {
        zn.tickAccum = zn.tickInterval;
        if (player && !player.downed && Math.hypot(player.x - zn.x, player.z - zn.z) <= zn.radius) {
          if (typeof onDamagePlayer === 'function') onDamagePlayer(zn.tickDmg, zn.element, zn.label);
        }
        if (Array.isArray(allies)) {
          allies.forEach((a) => {
            if (!a.downed && Math.hypot(a.x - zn.x, a.z - zn.z) <= zn.radius) {
              if (typeof onDamageAlly === 'function') onDamageAlly(a, Math.round(zn.tickDmg * 0.65));
            }
          });
        }
      }
    }
  }

  function clear() {
    while (zones.length > 0) {
      const zn = zones.pop();
      scene.remove(zn.grp);
      zn.disc.geometry.dispose();
      zn.ring.geometry.dispose();
      zn.discMat.dispose();
      zn.ringMat.dispose();
    }
  }

  return { spawnZone, update, clear };
}

// ==============================================================================
// 5. THEMED ARENA PROP OVERLAYS FOR 5F(SWAMP) · 7F(CAVE) · 8F(COAST) · 10F(CASTLE)
// ==============================================================================
export function createBatchAArenaProps(scene) {
  const groups = {};
  const dummy = new THREE.Object3D();

  // 5F Swamp Mushrooms (instanced caps + stems around perimeter r = 14.5..19.5)
  {
    const g5 = new THREE.Group();
    g5.visible = false;
    const count = 24;
    const stemInst = new THREE.InstancedMesh(
      new THREE.CylinderGeometry(0.18, 0.28, 1.3, 7),
      new THREE.MeshStandardMaterial({ color: 0xd6d3d1, roughness: 0.9 }),
      count
    );
    const capInst = new THREE.InstancedMesh(
      new THREE.ConeGeometry(0.95, 0.65, 9),
      new THREE.MeshStandardMaterial({ color: 0x7e22ce, emissive: 0x3b0764, emissiveIntensity: 0.45, roughness: 0.72 }),
      count
    );
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2 + (i % 3) * 0.08;
      const r = 14.8 + (i % 4) * 1.3;
      const sc = 0.85 + (i % 5) * 0.28;
      dummy.position.set(Math.cos(a) * r, 0.65 * sc, Math.sin(a) * r);
      dummy.scale.set(sc, sc, sc);
      dummy.rotation.set(0, a, 0);
      dummy.updateMatrix();
      stemInst.setMatrixAt(i, dummy.matrix);
      dummy.position.y = 1.45 * sc;
      dummy.updateMatrix();
      capInst.setMatrixAt(i, dummy.matrix);
    }
    stemInst.instanceMatrix.needsUpdate = true;
    capInst.instanceMatrix.needsUpdate = true;
    g5.add(stemInst, capInst);
    scene.add(g5);
    groups[13] = g5;
  }

  // 7F Limestone Cavern Stalactites & Stalagmites
  {
    const g7 = new THREE.Group();
    g7.visible = false;
    const count = 28;
    const rockInst = new THREE.InstancedMesh(
      new THREE.ConeGeometry(0.85, 4.4, 6),
      new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.92, metalness: 0.05 }),
      count
    );
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2;
      const r = 15.2 + (i % 3) * 1.4;
      const sc = 0.8 + (i % 4) * 0.35;
      dummy.position.set(Math.cos(a) * r, 2.0 * sc, Math.sin(a) * r);
      dummy.scale.set(sc, sc, sc);
      dummy.rotation.set((i % 2 === 0 ? 0.08 : -0.06), a, 0);
      dummy.updateMatrix();
      rockInst.setMatrixAt(i, dummy.matrix);
    }
    rockInst.instanceMatrix.needsUpdate = true;
    g7.add(rockInst);
    scene.add(g7);
    groups[14] = g7;
  }

  // 8F Coral Lagoon: Shallow Translucent Turquoise Water Ring + Coral/Reef Rocks
  {
    const g8 = new THREE.Group();
    g8.visible = false;
    const waterMesh = new THREE.Mesh(
      new THREE.RingGeometry(11.5, 24.5, 40),
      new THREE.MeshStandardMaterial({ color: 0x06b6d4, emissive: 0x0e7490, emissiveIntensity: 0.25, transparent: true, opacity: 0.42, roughness: 0.25, depthWrite: false })
    );
    waterMesh.rotation.x = -Math.PI / 2;
    waterMesh.position.y = 0.04;
    g8.add(waterMesh);

    const count = 20;
    const coralInst = new THREE.InstancedMesh(
      new THREE.DodecahedronGeometry(0.95, 0),
      new THREE.MeshStandardMaterial({ color: 0xfb7185, roughness: 0.78 }),
      count
    );
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2 + 0.15;
      const r = 14.8 + (i % 3) * 1.6;
      const sc = 0.75 + (i % 4) * 0.32;
      dummy.position.set(Math.cos(a) * r, 0.55 * sc, Math.sin(a) * r);
      dummy.scale.set(sc, sc * 1.25, sc);
      dummy.rotation.set(i, a, i * 0.5);
      dummy.updateMatrix();
      coralInst.setMatrixAt(i, dummy.matrix);
    }
    coralInst.instanceMatrix.needsUpdate = true;
    g8.add(coralInst);
    scene.add(g8);
    groups[15] = g8;
  }

  // 10F Gate Fortress: Stone Pillars & Crimson Banners
  {
    const g10 = new THREE.Group();
    g10.visible = false;
    const count = 12;
    const pillarInst = new THREE.InstancedMesh(
      new THREE.BoxGeometry(1.5, 7.6, 1.5),
      new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.85, metalness: 0.12 }),
      count
    );
    const bannerInst = new THREE.InstancedMesh(
      new THREE.PlaneGeometry(1.15, 3.6),
      new THREE.MeshStandardMaterial({ color: 0x991b1b, emissive: 0x450a0a, emissiveIntensity: 0.35, side: THREE.DoubleSide, roughness: 0.7 }),
      count
    );
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2;
      const r = 16.0;
      const px = Math.cos(a) * r, pz = Math.sin(a) * r;
      dummy.position.set(px, 3.8, pz);
      dummy.scale.set(1, 1, 1);
      dummy.rotation.set(0, -a, 0);
      dummy.updateMatrix();
      pillarInst.setMatrixAt(i, dummy.matrix);

      dummy.position.set(Math.cos(a) * (r - 0.82), 4.2, Math.sin(a) * (r - 0.82));
      dummy.rotation.set(0, Math.atan2(-px, -pz), 0);
      dummy.updateMatrix();
      bannerInst.setMatrixAt(i, dummy.matrix);
    }
    pillarInst.instanceMatrix.needsUpdate = true;
    bannerInst.instanceMatrix.needsUpdate = true;
    g10.add(pillarInst, bannerInst);
    scene.add(g10);
    groups[16] = g10;
  }

  function setVisibleArch(arch) {
    Object.entries(groups).forEach(([k, grp]) => {
      grp.visible = Number(k) === Number(arch);
    });
  }

  return { setVisibleArch };
}
