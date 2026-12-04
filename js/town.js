import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import * as SkeletonUtils from 'three/addons/utils/SkeletonUtils.js';

const VILLAGER_GLB_PATHS = {
  knight: './assets/models/villager_knight.glb',
  rogue:  './assets/models/villager_rogue.glb',
  klein:  './assets/models/villager_klein.glb'
};

const villagerLoader = new GLTFLoader();
const villagerAssetCache = {};
let villagerLoadStarted = false;
let sharedVillagerBlobGeo = null;
let sharedVillagerBlobMat = null;

function getVillagerBlobParts() {
  if (!sharedVillagerBlobGeo) {
    sharedVillagerBlobGeo = new THREE.PlaneGeometry(1.15, 1.15);
  }
  if (!sharedVillagerBlobMat) {
    const c = document.createElement('canvas');
    c.width = 48;
    c.height = 48;
    const g = c.getContext('2d');
    const grad = g.createRadialGradient(24, 24, 3, 24, 24, 22);
    grad.addColorStop(0, 'rgba(2, 6, 23, 0.46)');
    grad.addColorStop(0.6, 'rgba(2, 6, 23, 0.20)');
    grad.addColorStop(1, 'rgba(2, 6, 23, 0)');
    g.fillStyle = grad;
    g.fillRect(0, 0, 48, 48);
    sharedVillagerBlobMat = new THREE.MeshBasicMaterial({
      map: new THREE.CanvasTexture(c),
      transparent: true,
      depthWrite: false
    });
  }
  return { geo: sharedVillagerBlobGeo, mat: sharedVillagerBlobMat };
}

function enableShadow(obj, cast = true, receive = true) {
  obj.traverse((child) => {
    if (child.isMesh) {
      child.castShadow = cast;
      child.receiveShadow = receive;
    }
  });
  return obj;
}

// === PROCEDURAL SAO ARCHITECTURE TEXTURES ===
function createSaoSkyTexture() {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 512;
  const ctx = c.getContext('2d');

  // Vivid anime Aincrad sky: bright cobalt zenith -> clear azure -> dreamy misty cyan-white horizon
  const grad = ctx.createLinearGradient(0, 0, 0, 512);
  grad.addColorStop(0.0, '#1665c0');
  grad.addColorStop(0.22, '#3593e3');
  grad.addColorStop(0.45, '#72c2f7');
  grad.addColorStop(0.62, '#c8ebfe');
  grad.addColorStop(0.75, '#eef8ff');
  grad.addColorStop(1.0, '#dbeefd');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1024, 512);

  // Soft sunlit sky glow
  const sunGrad = ctx.createRadialGradient(780, 145, 10, 780, 145, 210);
  sunGrad.addColorStop(0, 'rgba(255, 255, 255, 0.92)');
  sunGrad.addColorStop(0.35, 'rgba(224, 244, 255, 0.45)');
  sunGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');
  ctx.fillStyle = sunGrad;
  ctx.fillRect(540, 0, 484, 380);

  // Painterly fluffy cumulus clouds across the mid-upper horizon
  const drawCloudCluster = (cx, cy, s) => {
    const puffs = [
      [0, 0, 46, 22], [-34, 6, 34, 17], [36, 5, 36, 18],
      [-16, -12, 30, 18], [18, -10, 28, 17], [0, 10, 56, 14]
    ];
    // Soft blue-white cloud underside shadow
    ctx.fillStyle = 'rgba(186, 224, 252, 0.48)';
    puffs.forEach(([px, py, rx, ry]) => {
      ctx.beginPath();
      ctx.ellipse(cx + px * s, cy + (py + 6) * s, rx * s, ry * s, 0, 0, Math.PI * 2);
      ctx.fill();
    });
    // Bright sunlit white cloud tops
    ctx.fillStyle = 'rgba(255, 255, 255, 0.88)';
    puffs.forEach(([px, py, rx, ry]) => {
      ctx.beginPath();
      ctx.ellipse(cx + px * s, cy + py * s, rx * s * 0.94, ry * s * 0.9, 0, 0, Math.PI * 2);
      ctx.fill();
    });
  };

  for (let i = 0; i < 16; i++) {
    const cx = (i * 67 + 28) % 1024;
    const cy = 190 + (i % 4) * 28;
    const sc = 0.72 + (i % 3) * 0.32;
    drawCloudCluster(cx, cy, sc);
  }

  // Horizon misty sea-of-clouds veil
  const mist = ctx.createLinearGradient(0, 250, 0, 390);
  mist.addColorStop(0, 'rgba(232, 246, 255, 0)');
  mist.addColorStop(0.55, 'rgba(238, 248, 255, 0.75)');
  mist.addColorStop(1, 'rgba(220, 238, 252, 0.92)');
  ctx.fillStyle = mist;
  ctx.fillRect(0, 250, 1024, 150);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createSaoPlazaStoneTexture() {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');

  // Clean European warm-ivory cobblestone mortar (NO green moss)
  ctx.fillStyle = '#8b93a0';
  ctx.fillRect(0, 0, 512, 512);

  const cols = 8;
  const rows = 8;
  const tw = 512 / cols;
  const th = 512 / rows;

  for (let r = 0; r < rows; r++) {
    const offset = (r % 2) * (tw * 0.5);
    for (let col = -1; col <= cols; col++) {
      const x = col * tw + offset;
      const y = r * th;
      const hash = (r * 37 + (col + 7) * 53) % 24;
      const base = 188 + (hash - 12);
      const warm = ((r * 13 + col * 17) % 9) - 2;
      ctx.fillStyle = `rgb(${base + warm + 6}, ${base + warm + 3}, ${base - 2})`;
      ctx.fillRect(x + 2, y + 2, tw - 4, th - 4);

      ctx.fillStyle = 'rgba(255,255,255,0.2)';
      ctx.fillRect(x + 3, y + 3, tw - 6, 3);
      ctx.fillStyle = 'rgba(30,41,59,0.14)';
      ctx.fillRect(x + 3, y + th - 5, tw - 6, 3);
    }
  }

  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(21, 21);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createTeleportMosaicTexture() {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');

  ctx.clearRect(0, 0, 512, 512);
  const cx = 256, cy = 256;

  // Clean bright white marble outer collar
  ctx.fillStyle = '#f1f5f9';
  ctx.beginPath();
  ctx.arc(cx, cy, 248, 0, Math.PI * 2);
  ctx.fill();

  // Deep slate-navy cyber-fantasy ring band
  ctx.fillStyle = '#1e293b';
  ctx.beginPath();
  ctx.arc(cx, cy, 224, 0, Math.PI * 2);
  ctx.fill();

  // Crisp bright stone inner plaza deck
  ctx.fillStyle = '#e2e8f0';
  ctx.beginPath();
  ctx.arc(cx, cy, 198, 0, Math.PI * 2);
  ctx.fill();

  // Bright cyan glowing segmented ring inside the dark band
  ctx.strokeStyle = '#38bdf8';
  ctx.lineWidth = 7;
  for (let i = 0; i < 8; i++) {
    const a0 = (i * Math.PI) / 4 + 0.08;
    const a1 = ((i + 1) * Math.PI) / 4 - 0.08;
    ctx.beginPath();
    ctx.arc(cx, cy, 211, a0, a1);
    ctx.stroke();
  }

  // Secondary inner cyan ring & radial alignment spokes
  ctx.strokeStyle = '#0ea5e9';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(cx, cy, 152, 0, Math.PI * 2);
  ctx.stroke();

  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * 152, cy + Math.sin(a) * 152);
    ctx.lineTo(cx + Math.cos(a) * 204, cy + Math.sin(a) * 204);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// === NEW V19 PROCEDURAL TEXTURES FOR SAO TOWER GATE ===
function createPortalVistaTexture() {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 640;
  const ctx = c.getContext('2d');

  // Radiant blue-cyan portal sky gradient
  const bg = ctx.createLinearGradient(0, 0, 0, 640);
  bg.addColorStop(0.0, '#1d8cf8');
  bg.addColorStop(0.32, '#38bdf8');
  bg.addColorStop(0.68, '#7dd3fc');
  bg.addColorStop(0.88, '#cffafe');
  bg.addColorStop(1.0, '#ffffff');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 512, 640);

  // Soft vertical energy light rays
  for (let i = 0; i < 7; i++) {
    const rx = 50 + i * 68;
    const rg = ctx.createLinearGradient(rx, 0, rx, 640);
    rg.addColorStop(0, 'rgba(224, 242, 254, 0.04)');
    rg.addColorStop(0.5, 'rgba(224, 242, 254, 0.24)');
    rg.addColorStop(1, 'rgba(255, 255, 255, 0.55)');
    ctx.fillStyle = rg;
    ctx.fillRect(rx, 0, 26, 640);
  }

  // Luminous radial aura behind the inner Aincrad Spire
  const halo = ctx.createRadialGradient(256, 360, 20, 256, 360, 240);
  halo.addColorStop(0, 'rgba(224, 252, 255, 0.92)');
  halo.addColorStop(0.45, 'rgba(56, 189, 248, 0.45)');
  halo.addColorStop(1, 'rgba(14, 165, 233, 0)');
  ctx.fillStyle = halo;
  ctx.fillRect(0, 80, 512, 520);

  // Inner Aincrad 100-Floor Tower Silhouette inside the Portal!
  const cx = 256;
  const baseY = 545;
  const steps = 16;
  for (let i = 0; i < steps; i++) {
    const t = i / steps;
    const w = 228 * (1 - t * 0.86);
    const h = 23;
    const y = baseY - i * 22;
    const shade = Math.round(58 + t * 55);
    ctx.fillStyle = `rgba(${shade}, ${shade + 55}, ${shade + 108}, ${0.88 - t * 0.12})`;
    ctx.fillRect(cx - w / 2, y - h, w, h);

    // Glowing cyan rim on each inner tower floor
    ctx.fillStyle = 'rgba(125, 211, 252, 0.78)';
    ctx.fillRect(cx - w / 2 - 4, y - h, w + 8, 3);

    // Subtle dark floor window line
    ctx.fillStyle = 'rgba(15, 23, 42, 0.35)';
    ctx.fillRect(cx - w * 0.44, y - h + 7, w * 0.88, 5);
  }
  // Inner tower summit needle
  ctx.fillStyle = '#3b82f6';
  ctx.beginPath();
  ctx.moveTo(cx, 128);
  ctx.lineTo(cx - 14, 195);
  ctx.lineTo(cx + 14, 195);
  ctx.closePath();
  ctx.fill();

  // Orbiting rings around inner portal tower
  ctx.strokeStyle = 'rgba(186, 230, 253, 0.72)';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.ellipse(cx, 355, 145, 22, 0, 0, Math.PI * 2);
  ctx.stroke();

  // Bright misty floor glow at portal threshold
  const floorMist = ctx.createLinearGradient(0, 495, 0, 640);
  floorMist.addColorStop(0, 'rgba(186, 244, 255, 0)');
  floorMist.addColorStop(0.55, 'rgba(207, 250, 254, 0.86)');
  floorMist.addColorStop(1, 'rgba(255, 255, 255, 0.98)');
  ctx.fillStyle = floorMist;
  ctx.fillRect(0, 495, 512, 145);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createGateSignTexture(text = '게이트 입구') {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 192;
  const ctx = c.getContext('2d');
  ctx.clearRect(0, 0, 512, 192);

  // Outer wing accents (left & right cyan spikes)
  ctx.fillStyle = '#38bdf8';
  ctx.beginPath();
  ctx.moveTo(22, 118); ctx.lineTo(54, 62); ctx.lineTo(68, 126); ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(490, 118); ctx.lineTo(458, 62); ctx.lineTo(444, 126); ctx.closePath();
  ctx.fill();

  // Main hexagonal dark-navy neon sign plate
  const drawHexPlate = (pad) => {
    ctx.beginPath();
    ctx.moveTo(86 + pad, 76 + pad);
    ctx.lineTo(426 - pad, 76 + pad);
    ctx.lineTo(462 - pad, 122);
    ctx.lineTo(426 - pad, 166 - pad);
    ctx.lineTo(86 + pad, 166 - pad);
    ctx.lineTo(50 + pad, 122);
    ctx.closePath();
  };

  ctx.save();
  ctx.shadowColor = '#38bdf8';
  ctx.shadowBlur = 18;
  drawHexPlate(0);
  ctx.fillStyle = '#0f2744';
  ctx.fill();
  ctx.lineWidth = 6;
  ctx.strokeStyle = '#7dd3fc';
  ctx.stroke();
  ctx.restore();

  // Inner metallic accent border
  drawHexPlate(7);
  ctx.lineWidth = 2;
  ctx.strokeStyle = 'rgba(186, 230, 253, 0.5)';
  ctx.stroke();

  // Crossed glowing cyan swords crest at top-center
  ctx.save();
  ctx.translate(256, 52);
  ctx.shadowColor = '#38bdf8';
  ctx.shadowBlur = 12;
  ctx.strokeStyle = '#e0f2fe';
  ctx.lineCap = 'round';
  [-0.72, 0.72].forEach((rot) => {
    ctx.save();
    ctx.rotate(rot);
    // Blade
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(0, -34); ctx.lineTo(0, 18);
    ctx.stroke();
    // Crossguard
    ctx.lineWidth = 5;
    ctx.strokeStyle = '#38bdf8';
    ctx.beginPath();
    ctx.moveTo(-13, 12); ctx.lineTo(13, 12);
    ctx.stroke();
    // Grip
    ctx.lineWidth = 5;
    ctx.strokeStyle = '#7dd3fc';
    ctx.beginPath();
    ctx.moveTo(0, 13); ctx.lineTo(0, 26);
    ctx.stroke();
    ctx.restore();
  });
  ctx.restore();

  // Crisp glowing Korean title
  ctx.save();
  ctx.font = '900 44px "Noto Sans KR", "Malgun Gothic", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.shadowColor = '#0ea5e9';
  ctx.shadowBlur = 12;
  ctx.fillStyle = '#f8fafc';
  ctx.fillText(text, 256, 124);
  ctx.restore();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createHoloBannerTexture() {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 256;
  const ctx = c.getContext('2d');

  const g = ctx.createLinearGradient(0, 0, 0, 256);
  g.addColorStop(0.0, 'rgba(56, 189, 248, 0.85)');
  g.addColorStop(0.55, 'rgba(14, 165, 233, 0.62)');
  g.addColorStop(0.88, 'rgba(125, 211, 252, 0.28)');
  g.addColorStop(1.0, 'rgba(125, 211, 252, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(8, 0, 112, 256);

  // Glowing side borders & SAO geometric vertical emblem
  ctx.fillStyle = '#e0f2fe';
  ctx.fillRect(8, 0, 5, 215);
  ctx.fillRect(115, 0, 5, 215);

  ctx.strokeStyle = 'rgba(224, 242, 254, 0.85)';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(64, 26); ctx.lineTo(94, 72); ctx.lineTo(64, 118); ctx.lineTo(34, 72); ctx.closePath();
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(64, 134); ctx.lineTo(64, 198);
  ctx.stroke();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createTowerMasonryTexture() {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');

  // Monumental Aincrad blue-grey iron & white stone masonry
  ctx.fillStyle = '#475569';
  ctx.fillRect(0, 0, 512, 512);

  const rows = 16;
  const cols = 8;
  const rh = 512 / rows;
  const cw = 512 / cols;

  for (let r = 0; r < rows; r++) {
    const off = (r % 2) * (cw * 0.5);
    for (let col = -1; col <= cols; col++) {
      const x = col * cw + off;
      const y = r * rh;
      const v = 135 + ((r * 19 + col * 31) % 24) - 12;
      ctx.fillStyle = `rgb(${v - 4}, ${v + 2}, ${v + 14})`;
      ctx.fillRect(x + 2, y + 2, cw - 4, rh - 4);
    }
    // Horizontal floor band every 4 rows (100-floor tiered look)
    if (r % 4 === 0) {
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(0, r * rh, 512, 7);
      ctx.fillStyle = 'rgba(56, 189, 248, 0.75)';
      ctx.fillRect(0, r * rh + 7, 512, 3);
    }
  }

  // Tall glowing narrow Gothic windows along the tower shaft
  for (let col = 0; col < 8; col++) {
    const wx = col * cw + cw * 0.36;
    for (let tier = 0; tier < 4; tier++) {
      const wy = tier * (rh * 4) + rh * 1.1;
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(wx - 2, wy - 2, 16, 46);
      const wg = ctx.createLinearGradient(0, wy, 0, wy + 42);
      wg.addColorStop(0, '#7dd3fc');
      wg.addColorStop(1, '#0284c7');
      ctx.fillStyle = wg;
      ctx.fillRect(wx, wy, 12, 42);
    }
  }

  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 4);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createSaoBuildingWallTexture(plaster = '#f2eadc', trim = '#6b5344', withArchedWindows = true) {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');

  // Carved stone lower story
  ctx.fillStyle = '#b4bcc8';
  ctx.fillRect(0, 168, 256, 88);
  ctx.fillStyle = '#8b95a5';
  for (let y = 170; y < 256; y += 22) {
    ctx.fillRect(0, y, 256, 2);
    for (let x = ((y / 22) % 2) * 28; x < 256; x += 56) {
      ctx.fillRect(x, y, 2, 22);
    }
  }

  // Bright Town of Beginnings ivory/cream plaster upper facade
  ctx.fillStyle = plaster;
  ctx.fillRect(0, 0, 256, 168);

  // Subtle horizontal stone molding & timber framing
  ctx.fillStyle = '#cbd5e1';
  ctx.fillRect(0, 160, 256, 10);

  ctx.fillStyle = trim;
  ctx.fillRect(0, 0, 256, 10);
  ctx.fillRect(0, 0, 12, 162);
  ctx.fillRect(244, 0, 12, 162);
  ctx.fillRect(123, 0, 10, 162);

  if (withArchedWindows) {
    [52, 174].forEach((wx) => {
      // Gothic/European arched window frame
      ctx.fillStyle = '#334155';
      ctx.beginPath();
      ctx.arc(wx + 16, 66, 18, Math.PI, 0);
      ctx.lineTo(wx + 34, 126);
      ctx.lineTo(wx - 2, 126);
      ctx.closePath();
      ctx.fill();

      const wg = ctx.createLinearGradient(0, 52, 0, 122);
      wg.addColorStop(0, '#fef9c3');
      wg.addColorStop(1, '#f59e0b');
      ctx.fillStyle = wg;
      ctx.beginPath();
      ctx.arc(wx + 16, 68, 13, Math.PI, 0);
      ctx.lineTo(wx + 29, 121);
      ctx.lineTo(wx + 3, 121);
      ctx.closePath();
      ctx.fill();

      // Mullion cross
      ctx.fillStyle = '#334155';
      ctx.fillRect(wx + 14, 54, 4, 67);
      ctx.fillRect(wx + 3, 88, 26, 4);

      // Stone sill
      ctx.fillStyle = '#94a3b8';
      ctx.fillRect(wx - 6, 124, 44, 7);
    });
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createRoofTileTexture(baseHex = '#b84a2c', darkHex = '#8c3119') {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');

  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 256, 256);

  const rows = 8;
  const cols = 8;
  const rw = 256 / cols;
  const rh = 256 / rows;
  for (let r = 0; r < rows; r++) {
    const off = (r % 2) * (rw * 0.5);
    for (let col = -1; col <= cols; col++) {
      const x = col * rw + off;
      const y = r * rh;
      ctx.fillStyle = (r + col) % 2 === 0 ? baseHex : darkHex;
      ctx.beginPath();
      ctx.arc(x + rw / 2, y + rh * 0.6, rw * 0.54, 0, Math.PI, false);
      ctx.fill();
      ctx.strokeStyle = 'rgba(0,0,0,0.18)';
      ctx.lineWidth = 2;
      ctx.stroke();
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 2);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createWoodPlankTexture() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#7c4a26';
  ctx.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 32) {
    ctx.fillStyle = y % 64 === 0 ? '#8a552e' : '#734321';
    ctx.fillRect(0, y, 256, 30);
    ctx.fillStyle = '#4a2811';
    ctx.fillRect(0, y + 30, 256, 2);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createAwningTexture(colorA = '#1d4ed8', colorB = '#f8fafc') {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 128;
  const ctx = c.getContext('2d');
  const stripes = 8;
  const w = 256 / stripes;
  for (let i = 0; i < stripes; i++) {
    ctx.fillStyle = i % 2 === 0 ? colorA : colorB;
    ctx.fillRect(i * w, 0, w, 128);
  }
  ctx.fillStyle = 'rgba(0,0,0,0.16)';
  ctx.fillRect(0, 114, 256, 14);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// === REUSABLE SAO PROPS ===
function createNpcMesh({ tunicColor = 0x334155, apronColor = null, hairColor = 0x3f2314, capeColor = null }) {
  const g = new THREE.Group();

  const legMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.85 });
  [-0.13, 0.13].forEach((lx) => {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.48, 0.18), legMat);
    leg.position.set(lx, 0.24, 0);
    g.add(leg);
  });

  const torso = new THREE.Mesh(
    new THREE.BoxGeometry(0.56, 0.68, 0.34),
    new THREE.MeshStandardMaterial({ color: tunicColor, roughness: 0.72 })
  );
  torso.position.y = 0.8;
  g.add(torso);

  if (apronColor !== null) {
    const apron = new THREE.Mesh(
      new THREE.BoxGeometry(0.46, 0.56, 0.06),
      new THREE.MeshStandardMaterial({ color: apronColor, roughness: 0.78 })
    );
    apron.position.set(0, 0.74, 0.18);
    g.add(apron);
  }

  if (capeColor !== null) {
    const cape = new THREE.Mesh(
      new THREE.BoxGeometry(0.52, 0.82, 0.06),
      new THREE.MeshStandardMaterial({ color: capeColor, roughness: 0.72 })
    );
    cape.position.set(0, 0.72, -0.2);
    cape.rotation.x = 0.1;
    g.add(cape);
  }

  const armMat = new THREE.MeshStandardMaterial({ color: tunicColor, roughness: 0.72 });
  [-0.36, 0.36].forEach((ax) => {
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.52, 0.16), armMat);
    arm.position.set(ax, 0.8, 0);
    g.add(arm);
  });

  const head = new THREE.Mesh(
    new THREE.SphereGeometry(0.26, 16, 16),
    new THREE.MeshStandardMaterial({ color: 0xfde2c4, roughness: 0.6 })
  );
  head.position.y = 1.38;
  g.add(head);

  const hair = new THREE.Mesh(
    new THREE.SphereGeometry(0.278, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.6),
    new THREE.MeshStandardMaterial({ color: hairColor, roughness: 0.82 })
  );
  hair.position.y = 1.41;
  g.add(hair);

  const eyeMat = new THREE.MeshBasicMaterial({ color: 0x0f172a });
  [-0.09, 0.09].forEach((ex) => {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.032, 8, 8), eyeMat);
    eye.position.set(ex, 1.37, 0.23);
    g.add(eye);
  });

  return enableShadow(g, true, false);
}

function createInteractRing(x, z, radius = 1.5, color = 0xfbbf24) {
  const ringGroup = new THREE.Group();
  ringGroup.position.set(x, 0.045, z);

  const outer = new THREE.Mesh(
    new THREE.RingGeometry(radius - 0.16, radius, 40),
    new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.88, side: THREE.DoubleSide })
  );
  outer.rotation.x = -Math.PI / 2;
  ringGroup.add(outer);

  const inner = new THREE.Mesh(
    new THREE.CircleGeometry(radius - 0.17, 36),
    new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.16, side: THREE.DoubleSide })
  );
  inner.rotation.x = -Math.PI / 2;
  ringGroup.add(inner);

  ringGroup.userData = { outer, inner, baseColor: color };
  return ringGroup;
}

function createLampPost(x, z) {
  const g = new THREE.Group();
  g.position.set(x, 0, z);

  const base = new THREE.Mesh(
    new THREE.CylinderGeometry(0.2, 0.34, 0.58, 8),
    new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.7 })
  );
  base.position.y = 0.29;
  g.add(base);

  const pole = new THREE.Mesh(
    new THREE.CylinderGeometry(0.07, 0.11, 3.4, 8),
    new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.5, roughness: 0.42 })
  );
  pole.position.y = 2.1;
  g.add(pole);

  const lantern = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.26, 0),
    new THREE.MeshBasicMaterial({ color: 0xe0f2fe })
  );
  lantern.position.y = 3.92;
  g.add(lantern);

  const halo = new THREE.Mesh(
    new THREE.SphereGeometry(0.46, 10, 10),
    new THREE.MeshBasicMaterial({ color: 0x7dd3fc, transparent: true, opacity: 0.24 })
  );
  halo.position.y = 3.92;
  g.add(halo);

  const cap = new THREE.Mesh(
    new THREE.ConeGeometry(0.34, 0.3, 6),
    new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.55 })
  );
  cap.position.y = 4.26;
  g.add(cap);

  return enableShadow(g, true, false);
}

function createSaoBanner(x, z, clothColor = 0x1d4ed8, crossColor = 0xf8fafc) {
  const g = new THREE.Group();
  g.position.set(x, 0, z);

  const pole = new THREE.Mesh(
    new THREE.CylinderGeometry(0.06, 0.09, 4.4, 8),
    new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.6, roughness: 0.35 })
  );
  pole.position.y = 2.2;
  g.add(pole);

  const finial = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.16, 0),
    new THREE.MeshStandardMaterial({ color: 0xfbbf24, metalness: 0.75, roughness: 0.25 })
  );
  finial.position.y = 4.52;
  g.add(finial);

  const bar = new THREE.Mesh(
    new THREE.CylinderGeometry(0.04, 0.04, 1.15, 6),
    new THREE.MeshStandardMaterial({ color: 0xd97706, metalness: 0.65, roughness: 0.3 })
  );
  bar.rotation.z = Math.PI / 2;
  bar.position.set(0, 3.92, 0.09);
  g.add(bar);

  const cloth = new THREE.Mesh(
    new THREE.BoxGeometry(0.92, 1.9, 0.05),
    new THREE.MeshStandardMaterial({ color: clothColor, roughness: 0.65 })
  );
  cloth.position.set(0, 2.95, 0.11);
  g.add(cloth);

  const crossV = new THREE.Mesh(
    new THREE.BoxGeometry(0.14, 0.88, 0.07),
    new THREE.MeshBasicMaterial({ color: crossColor })
  );
  crossV.position.set(0, 3.02, 0.12);
  g.add(crossV);

  const crossH = new THREE.Mesh(
    new THREE.BoxGeometry(0.54, 0.14, 0.07),
    new THREE.MeshBasicMaterial({ color: crossColor })
  );
  crossH.position.set(0, 3.2, 0.12);
  g.add(crossH);

  return enableShadow(g, true, false);
}

function createStoneArchColonnade(x, z, rotY, count = 4, stoneMat) {
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  g.rotation.y = rotY;
  const span = 3.2;
  const totalW = count * span;

  for (let i = 0; i <= count; i++) {
    const px = -totalW / 2 + i * span;
    const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.65, 4.4, 0.75), stoneMat);
    pillar.position.set(px, 2.2, 0);
    g.add(pillar);
    const cap = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.28, 0.95), stoneMat);
    cap.position.set(px, 4.35, 0);
    g.add(cap);
  }
  const entablature = new THREE.Mesh(new THREE.BoxGeometry(totalW + 1.0, 0.85, 0.95), stoneMat);
  entablature.position.set(0, 4.88, 0);
  g.add(entablature);

  // Decorative top balustrade parapet
  const rail = new THREE.Mesh(new THREE.BoxGeometry(totalW + 0.8, 0.35, 0.5), stoneMat);
  rail.position.set(0, 5.55, 0);
  g.add(rail);

  return enableShadow(g, true, true);
}

function createSaoTownhouse(x, z, rotY, wallMat, roofMat, width = 6.2, height = 6.8, depth = 5.2) {
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  g.rotation.y = rotY;

  const body = new THREE.Mesh(new THREE.BoxGeometry(width, height, depth), wallMat);
  body.position.y = height / 2;
  g.add(body);

  // Cornice trim
  const cornice = new THREE.Mesh(
    new THREE.BoxGeometry(width + 0.45, 0.3, depth + 0.45),
    new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.75 })
  );
  cornice.position.y = height;
  g.add(cornice);

  // Steep European gabled/pyramidal roof
  const roof = new THREE.Mesh(new THREE.ConeGeometry(Math.max(width, depth) * 0.78, 3.6, 4), roofMat);
  roof.rotation.y = Math.PI / 4;
  roof.position.y = height + 1.85;
  g.add(roof);

  return enableShadow(g, true, true);
}

function createBarrelAndCrates(x, z, woodMat) {
  const g = new THREE.Group();
  g.position.set(x, 0, z);

  const crate = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.82, 0.82), woodMat);
  crate.position.set(0, 0.41, 0);
  g.add(crate);

  const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.36, 0.88, 10), woodMat);
  barrel.position.set(0.85, 0.44, 0.22);
  g.add(barrel);

  const hoop = new THREE.Mesh(
    new THREE.TorusGeometry(0.35, 0.03, 6, 16),
    new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.7, roughness: 0.35 })
  );
  hoop.rotation.x = Math.PI / 2;
  hoop.position.set(0.85, 0.65, 0.22);
  g.add(hoop);

  return enableShadow(g, true, true);
}

function createCloudBank(x, y, z, scale = 1, opacity = 0.85) {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  g.scale.setScalar(scale);
  const mat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity });
  [
    [0, 0, 0, 2.8],
    [-2.4, -0.35, 0.2, 2.0],
    [2.5, -0.25, -0.15, 2.2],
    [0.7, 0.65, 0.3, 1.8]
  ].forEach(([cx, cy, cz, r]) => {
    const puff = new THREE.Mesh(new THREE.SphereGeometry(r, 10, 8), mat);
    puff.position.set(cx, cy, cz);
    puff.scale.set(1.35, 0.62, 0.95);
    g.add(puff);
  });
  return g;
}

// === V19 FLOATING SKY ISLAND & DISTANT AQUEDUCT BUILDERS ===
function createFloatingIsland(x, y, z, scale = 1.0) {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  g.scale.setScalar(scale);

  const rockMat = new THREE.MeshBasicMaterial({ color: 0x8fb5d6 });
  const topMat = new THREE.MeshBasicMaterial({ color: 0xdbeafe });
  const spireMat = new THREE.MeshBasicMaterial({ color: 0x9fc2e0 });

  // Inverted jagged conical floating castle base
  const under = new THREE.Mesh(new THREE.ConeGeometry(8.5, 13.5, 7), rockMat);
  under.rotation.x = Math.PI;
  under.position.y = -6.75;
  g.add(under);

  // Terraced platform cap
  const deck = new THREE.Mesh(new THREE.CylinderGeometry(8.8, 7.6, 1.4, 8), topMat);
  deck.position.y = 0.5;
  g.add(deck);

  // Distant silhouette citadel spires on top
  [
    [0, 6.2, 0, 1.9, 10.5],
    [-3.4, 3.8, 0.8, 1.2, 6.2],
    [3.6, 4.1, -0.6, 1.3, 6.8],
    [-1.6, 3.2, -2.2, 1.0, 4.8]
  ].forEach(([sx, sy, sz, sr, sh]) => {
    const sp = new THREE.Mesh(new THREE.ConeGeometry(sr, sh, 6), spireMat);
    sp.position.set(sx, sy, sz);
    g.add(sp);
  });

  // Soft misty ring beneath island
  const mistRing = new THREE.Mesh(
    new THREE.RingGeometry(4.5, 11.5, 20),
    new THREE.MeshBasicMaterial({ color: 0xeaf6ff, transparent: true, opacity: 0.42, side: THREE.DoubleSide })
  );
  mistRing.rotation.x = -Math.PI / 2;
  mistRing.position.y = -3.8;
  g.add(mistRing);

  return g;
}

function createSkyAqueduct(x, y, z, rotY, spans = 7) {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  g.rotation.y = rotY;
  const spanW = 7.4;
  const totalW = spans * spanW;
  const bridgeMat = new THREE.MeshBasicMaterial({ color: 0xbcd8f2 });
  const deckMat = new THREE.MeshBasicMaterial({ color: 0xd9ecfc });

  // Upper deck beam
  const deck = new THREE.Mesh(new THREE.BoxGeometry(totalW + 4, 1.6, 2.2), deckMat);
  deck.position.y = 9.5;
  g.add(deck);

  // Tall slender aqueduct pillars & arch spandrels
  for (let i = 0; i <= spans; i++) {
    const px = -totalW / 2 + i * spanW;
    const pier = new THREE.Mesh(new THREE.BoxGeometry(1.5, 15, 2.0), bridgeMat);
    pier.position.set(px, 2.0, 0);
    g.add(pier);

    if (i < spans) {
      const arch = new THREE.Mesh(
        new THREE.TorusGeometry(spanW * 0.44, 0.48, 6, 14, Math.PI),
        bridgeMat
      );
      arch.position.set(px + spanW * 0.5, 6.2, 0);
      g.add(arch);
    }
  }
  return g;
}

// === V19.1 STEPPED AINCRAD 100F TOWER & PROTRUDING ARCHWAY GATE ("게이트 입구") ===
function createAincrad100FloorTower(towerMasonryMat, ivoryStoneMat, darkIronMat) {
  const tower = new THREE.Group();

  const slateStepMat = new THREE.MeshStandardMaterial({ color: 0x4b5c74, roughness: 0.65, metalness: 0.28 });
  const slateDarkMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.62, metalness: 0.35 });
  const silverFrameMat = new THREE.MeshStandardMaterial({ color: 0xe8eef5, roughness: 0.4, metalness: 0.3 });
  const cyanNeonMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });
  const cyanBrightMat = new THREE.MeshBasicMaterial({ color: 0xbae6fd });

  // 1. Radiant Cyan Halo Ring hugging the Tower Foundation
  const baseGlowRing = new THREE.Mesh(
    new THREE.RingGeometry(10.8, 13.8, 48),
    new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.45, side: THREE.DoubleSide })
  );
  baseGlowRing.rotation.x = -Math.PI / 2;
  baseGlowRing.position.y = 0.06;
  tower.add(baseGlowRing);

  // 2. Sleek Stepped Conical 100-Floor Aincrad Spire (rBot = 11.2 -> 4.0 so sky & floating islands shine on both sides!)
  const tierCount = 12;
  let curY = 0;
  for (let i = 0; i < tierCount; i++) {
    const t = i / (tierCount - 1);
    const h = i < 4 ? 2.15 : (i < 8 ? 2.75 : 3.4);
    const rBot = 11.2 * (1 - t * 0.64);
    const rTop = rBot * 0.93;

    const seg = new THREE.Mesh(
      new THREE.CylinderGeometry(rTop, rBot, h, 24),
      i % 2 === 0 ? slateStepMat : towerMasonryMat
    );
    seg.position.y = curY + h / 2;
    tower.add(seg);

    const ledge = new THREE.Mesh(
      new THREE.CylinderGeometry(rBot + 0.42, rBot + 0.26, 0.4, 24),
      i % 2 === 0 ? slateDarkMat : silverFrameMat
    );
    ledge.position.y = curY + 0.2;
    tower.add(ledge);

    if (i === 1 || i === 3 || i === 6 || i === 9 || i === 11) {
      const neonRing = new THREE.Mesh(
        new THREE.TorusGeometry(rBot + 0.40, 0.11, 8, 40),
        i <= 3 ? cyanNeonMat : cyanBrightMat
      );
      neonRing.rotation.x = Math.PI / 2;
      neonRing.position.y = curY + 0.4;
      tower.add(neonRing);
    }

    curY += h;
  }

  // Upper Towering Extension Spire rising into the clouds
  const upperSpire = new THREE.Mesh(new THREE.CylinderGeometry(2.0, 4.1, 28, 16), towerMasonryMat);
  upperSpire.position.y = curY + 14;
  tower.add(upperSpire);

  const summitNeedle = new THREE.Mesh(new THREE.ConeGeometry(2.2, 16, 12), slateDarkMat);
  summitNeedle.position.y = curY + 36;
  tower.add(summitNeedle);

  const summitBeacon = new THREE.Mesh(new THREE.OctahedronGeometry(1.45, 0), cyanBrightMat);
  summitBeacon.position.y = curY + 45;
  tower.add(summitBeacon);

  // 3. Upper Orbiting Sky Halo Ring with Hanging Cross-Spires (positioned cleanly in portrait camera frame!)
  const skyRingGroup = new THREE.Group();
  skyRingGroup.position.set(0, 22.5, 0);
  tower.add(skyRingGroup);

  const mainSkyRingMat = new THREE.MeshBasicMaterial({ color: 0x9ec5e6, transparent: true, opacity: 0.8 });
  const holoRing1 = new THREE.Mesh(new THREE.TorusGeometry(18.0, 0.36, 8, 56), mainSkyRingMat);
  holoRing1.rotation.x = Math.PI / 2;
  skyRingGroup.add(holoRing1);

  const holoRing1Glow = new THREE.Mesh(
    new THREE.TorusGeometry(18.0, 0.12, 6, 56),
    new THREE.MeshBasicMaterial({ color: 0xe0f2fe, transparent: true, opacity: 0.88 })
  );
  holoRing1Glow.rotation.x = Math.PI / 2;
  holoRing1Glow.position.y = 0.22;
  skyRingGroup.add(holoRing1Glow);

  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2 + 0.35;
    const rx = Math.cos(a) * 18.0;
    const rz = Math.sin(a) * 18.0;
    const strut = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.04, 5.2, 6), mainSkyRingMat);
    strut.position.set(rx, -2.1, rz);
    skyRingGroup.add(strut);
    const cross = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.14, 0.14), mainSkyRingMat);
    cross.position.set(rx, -1.35, rz);
    cross.rotation.y = -a;
    skyRingGroup.add(cross);
  }

  const holoRing2 = new THREE.Mesh(
    new THREE.TorusGeometry(12.2, 0.18, 8, 48),
    new THREE.MeshBasicMaterial({ color: 0xbae6fd, transparent: true, opacity: 0.68 })
  );
  holoRing2.rotation.x = Math.PI / 2;
  holoRing2.position.y = 35.5;
  tower.add(holoRing2);

  // =========================================================================
  // 4. GRAND CURVED PORTAL ARCHWAY PROTRUDING CLEARLY IN FRONT OF TOWER (z = +12.1 > rBot+ledge 11.62!)
  // =========================================================================
  const gateGroup = new THREE.Group();
  gateGroup.position.set(0, 0, 12.1);
  tower.add(gateGroup);

  // Wide Luminous 4-Step Entrance Staircase leading into the Portal
  for (let s = 0; s < 4; s++) {
    const sw = 7.8 - s * 0.42;
    const step = new THREE.Mesh(new THREE.BoxGeometry(sw, 0.22, 0.95), silverFrameMat);
    step.position.set(0, 0.11 + s * 0.22, 2.85 - s * 0.6);
    gateGroup.add(step);

    const stepGlow = new THREE.Mesh(new THREE.BoxGeometry(sw * 0.92, 0.06, 0.08), cyanNeonMat);
    stepGlow.position.set(0, 0.20 + s * 0.22, 3.33 - s * 0.6);
    gateGroup.add(stepGlow);
  }

  // Deep Dark-Slate Vault Housing bridging seamlessly back into the Tower wall (front face at z = -0.05)
  const vaultBack = new THREE.Mesh(new THREE.BoxGeometry(10.6, 8.2, 2.8), slateDarkMat);
  vaultBack.position.set(0, 4.1, -1.45);
  gateGroup.add(vaultBack);

  // Faceted Silver-White Side Piers + Glowing Vertical Cyan Neon Pillars + Outer Wing Buttresses
  [-4.05, 4.05].forEach((sx) => {
    const sign = sx < 0 ? -1 : 1;

    // Main silver arch pier (front face at z = +1.30)
    const mainPier = new THREE.Mesh(new THREE.BoxGeometry(1.65, 7.8, 1.9), silverFrameMat);
    mainPier.position.set(sx, 3.9, 0.35);
    gateGroup.add(mainPier);

    // Angled outer stepped wing wall
    const wing = new THREE.Mesh(new THREE.BoxGeometry(2.4, 6.0, 1.7), slateStepMat);
    wing.position.set(sx + sign * 1.85, 3.0, -0.15);
    wing.rotation.y = -sign * 0.28;
    gateGroup.add(wing);

    const wingTrim = new THREE.Mesh(new THREE.BoxGeometry(2.5, 0.34, 1.8), silverFrameMat);
    wingTrim.position.set(sx + sign * 1.85, 6.05, -0.15);
    wingTrim.rotation.y = -sign * 0.28;
    gateGroup.add(wingTrim);

    // Tall vertical glowing cyan neon tube on inner archway edge
    const lightBar = new THREE.Mesh(new THREE.BoxGeometry(0.28, 6.9, 0.28), cyanNeonMat);
    lightBar.position.set(sx - sign * 0.84, 3.65, 1.32);
    gateGroup.add(lightBar);

    const lightCore = new THREE.Mesh(new THREE.BoxGeometry(0.12, 6.7, 0.32), cyanBrightMat);
    lightCore.position.set(sx - sign * 0.84, 3.65, 1.35);
    gateGroup.add(lightCore);

    // Outer cyan accent bar
    const outerNeon = new THREE.Mesh(new THREE.BoxGeometry(0.2, 5.8, 0.24), cyanNeonMat);
    outerNeon.position.set(sx + sign * 0.84, 3.25, 1.32);
    gateGroup.add(outerNeon);
  });

  // Flanking Translucent Glowing Cyan Hologram Banners (Left & Right of Arch)
  const holoBannerMat = new THREE.MeshBasicMaterial({
    map: createHoloBannerTexture(),
    transparent: true,
    side: THREE.DoubleSide,
    depthWrite: false
  });
  const holoBanners = [];
  [-5.85, 5.85].forEach((bx) => {
    const bMesh = new THREE.Mesh(new THREE.PlaneGeometry(1.75, 4.0), holoBannerMat);
    bMesh.position.set(bx, 4.1, 0.95);
    bMesh.rotation.y = bx < 0 ? 0.24 : -0.24;
    gateGroup.add(bMesh);
    holoBanners.push(bMesh);
  });

  // Curved Semi-Circular Arch Frame (Outer Silver Ring + Glowing Cyan Inner & Outer Neon Rims)
  const outerArch = new THREE.Mesh(
    new THREE.TorusGeometry(3.85, 0.66, 10, 32, Math.PI),
    silverFrameMat
  );
  outerArch.position.set(0, 4.35, 0.48);
  gateGroup.add(outerArch);

  const innerArchGlow = new THREE.Mesh(
    new THREE.TorusGeometry(3.22, 0.19, 8, 32, Math.PI),
    cyanBrightMat
  );
  innerArchGlow.position.set(0, 4.35, 0.72);
  gateGroup.add(innerArchGlow);

  const outerArchNeon = new THREE.Mesh(
    new THREE.TorusGeometry(4.50, 0.13, 8, 32, Math.PI),
    cyanNeonMat
  );
  outerArchNeon.position.set(0, 4.35, 0.64);
  gateGroup.add(outerArchNeon);

  // Rounded Archway Portal Interior (100% OUTSIDE tower wall -> vivid glowing inner spire vista!)
  const archShape = new THREE.Shape();
  archShape.moveTo(-3.15, 0.65);
  archShape.lineTo(3.15, 0.65);
  archShape.lineTo(3.15, 4.35);
  archShape.absarc(0, 4.35, 3.15, 0, Math.PI, false);
  archShape.lineTo(-3.15, 0.65);

  const portalGeom = new THREE.ShapeGeometry(archShape, 28);
  const posAttr = portalGeom.attributes.position;
  const uvArr = new Float32Array(posAttr.count * 2);
  for (let i = 0; i < posAttr.count; i++) {
    const px = posAttr.getX(i);
    const py = posAttr.getY(i);
    uvArr[i * 2] = (px + 3.15) / 6.3;
    uvArr[i * 2 + 1] = (py - 0.65) / 6.85;
  }
  portalGeom.setAttribute('uv', new THREE.BufferAttribute(uvArr, 2));

  const portalCore = new THREE.Mesh(
    portalGeom,
    new THREE.MeshBasicMaterial({
      map: createPortalVistaTexture(),
      side: THREE.DoubleSide
    })
  );
  portalCore.position.set(0, 0, 0.30);
  gateGroup.add(portalCore);

  const portalShimmer = new THREE.Mesh(
    portalGeom,
    new THREE.MeshBasicMaterial({
      color: 0x7dd3fc,
      transparent: true,
      opacity: 0.18,
      side: THREE.DoubleSide,
      depthWrite: false
    })
  );
  portalShimmer.position.set(0, 0, 0.44);
  gateGroup.add(portalShimmer);

  // Radiant threshold mist glow on the top landing
  const thresholdGlow = new THREE.Mesh(
    new THREE.PlaneGeometry(6.6, 2.0),
    new THREE.MeshBasicMaterial({ color: 0x7dd3fc, transparent: true, opacity: 0.5, side: THREE.DoubleSide, depthWrite: false })
  );
  thresholdGlow.rotation.x = -Math.PI / 2;
  thresholdGlow.position.set(0, 0.92, 1.05);
  gateGroup.add(thresholdGlow);

  // 5. Glowing 3D Header Signboard ("⚔️ 게이트 입구") mounted cleanly above the Arch
  const gateSignMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(7.2, 2.7),
    new THREE.MeshBasicMaterial({
      map: createGateSignTexture('게이트 입구'),
      transparent: true,
      side: THREE.DoubleSide,
      depthWrite: false
    })
  );
  gateSignMesh.position.set(0, 9.35, 1.48);
  gateGroup.add(gateSignMesh);

  enableShadow(tower, true, true);
  tower.userData = {
    skyRingGroup,
    holoRing2,
    portalCore,
    portalShimmer,
    holoBanners,
    gateSignMesh,
    summitBeacon
  };
  return tower;
}

// === MAIN SAO TOWN OF BEGINNINGS FACTORY ===
export function createTownWorld(scene) {
  const group = new THREE.Group();
  group.visible = false;
  scene.add(group);

  const colliders = [];
  const npcs = [];
  const stations = [];
  const walkers = [];
  const clouds = [];

  // Shared SAO Architectural Materials (NO green forest/grass!)
  const stonePlazaTex = createSaoPlazaStoneTexture();
  const towerMasonryMat = new THREE.MeshStandardMaterial({
    map: createTowerMasonryTexture(),
    roughness: 0.72,
    metalness: 0.18
  });
  const ivoryStoneMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.78 });
  const warmMarbleMat = new THREE.MeshStandardMaterial({ color: 0xd6d3cd, roughness: 0.8 });
  const darkIronMat = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.55, roughness: 0.42 });
  const wallIvoryMat = new THREE.MeshStandardMaterial({
    map: createSaoBuildingWallTexture('#f4ede0', '#634935', true),
    roughness: 0.82
  });
  const wallSandMat = new THREE.MeshStandardMaterial({
    map: createSaoBuildingWallTexture('#ebe0cc', '#523b2a', true),
    roughness: 0.84
  });
  const wallStoneMat = new THREE.MeshStandardMaterial({
    map: createSaoBuildingWallTexture('#e2e8f0', '#475569', true),
    roughness: 0.8
  });
  const roofTerraMat = new THREE.MeshStandardMaterial({
    map: createRoofTileTexture('#bd4f32', '#8c331c'),
    roughness: 0.74
  });
  const roofBlueSlateMat = new THREE.MeshStandardMaterial({
    map: createRoofTileTexture('#3b5b82', '#263d5c'),
    roughness: 0.72
  });
  const woodMat = new THREE.MeshStandardMaterial({
    map: createWoodPlankTexture(),
    roughness: 0.82
  });

  // 0. Bright Aincrad Sky Dome + Sea of Clouds (Above & Below Floating Castle Edge)
  const skyDome = new THREE.Mesh(
    new THREE.SphereGeometry(210, 24, 16),
    new THREE.MeshBasicMaterial({ map: createSaoSkyTexture(), side: THREE.BackSide, fog: false })
  );
  group.add(skyDome);

  // Floating Aincrad Sky Islands & Misty Arched Sky-Aqueduct Bridges framed cleanly left & right of the Tower
  const floatingIslands = [];
  [
    [-38, 16.5, -62, 1.12],
    [39,  17.0, -61, 1.12],
    [-70, 15.5, -28, 1.10],
    [70,  16.0, -26, 1.10],
    [-58, 21.0,  46, 1.10],
    [60,  20.5,  48, 1.10]
  ].forEach(([ix, iy, iz, isc], idx) => {
    const isl = createFloatingIsland(ix, iy, iz, isc);
    isl.userData = { baseY: iy, phase: idx * 1.15 };
    group.add(isl);
    floatingIslands.push(isl);
  });

  // Distant Pale Blue-White Arched Aqueduct Sky-Bridges spanning left & right of the Tower
  group.add(createSkyAqueduct(-46, 4.2, -52, 0.18, 6));
  group.add(createSkyAqueduct(46,  4.2, -52, -0.18, 6));
  group.add(createSkyAqueduct(-68, 4.8, 22, Math.PI * 0.48, 6));
  group.add(createSkyAqueduct(68,  4.8, 22, -Math.PI * 0.48, 6));

  // Drifting High Sky Clouds & Lower Sea-of-Clouds surrounding the Floating Castle
  [
    [-48, 34, -56, 2.4, 0.84], [42, 37, -64, 2.6, 0.84], [64, 30, -16, 2.1, 0.8],
    [-66, 32, 18, 2.2, 0.8], [42, 36, 48, 2.3, 0.82], [-18, 39, 62, 2.1, 0.82],
    [-54, -4, -36, 4.4, 0.72], [56, -5, -30, 4.6, 0.72],
    [-58, -6, 26, 4.6, 0.68], [56, -5, 32, 4.4, 0.68],
    [0, -6, 58, 5.2, 0.66]
  ].forEach(([cx, cy, cz, sc, op], idx) => {
    const cl = createCloudBank(cx, cy, cz, sc, op);
    cl.userData = { speed: (idx < 6 ? 0.48 : 0.24) + (idx % 3) * 0.18 };
    group.add(cl);
    clouds.push(cl);
  });

  // 1. Grand Expanded Stone Floating City Platform (v21.15 Spacious Layout)
  const plazaGround = new THREE.Mesh(
    new THREE.PlaneGeometry(136, 140),
    new THREE.MeshStandardMaterial({ map: stonePlazaTex, roughness: 0.86, metalness: 0.04 })
  );
  plazaGround.rotation.x = -Math.PI / 2;
  plazaGround.position.set(0, 0, -5);
  plazaGround.receiveShadow = true;
  group.add(plazaGround);

  // Outer Floating Castle Stone Under-Deck (expanded for 56m citadel wall)
  const outerDeck = new THREE.Mesh(
    new THREE.CylinderGeometry(94, 76, 8, 32),
    new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.9 })
  );
  outerDeck.position.set(0, -4.08, -6);
  group.add(outerDeck);

  // Iconic SAO Central Teleport Square Mosaic Floor (0, 1.0)
  const mosaicDisc = new THREE.Mesh(
    new THREE.CircleGeometry(7.2, 48),
    new THREE.MeshStandardMaterial({
      map: createTeleportMosaicTexture(),
      transparent: true,
      roughness: 0.65
    })
  );
  mosaicDisc.rotation.x = -Math.PI / 2;
  mosaicDisc.position.set(0, 0.02, 1.0);
  mosaicDisc.receiveShadow = true;
  group.add(mosaicDisc);

  // Wide Luminous Translucent Blue Ceremonial Boulevard leading from Fountain to Tower Gate
  const boulevard = new THREE.Mesh(
    new THREE.PlaneGeometry(6.4, 24.0),
    new THREE.MeshBasicMaterial({ color: 0x7dd3fc, transparent: true, opacity: 0.36, depthWrite: false })
  );
  boulevard.rotation.x = -Math.PI / 2;
  boulevard.position.set(0, 0.024, -10.4);
  group.add(boulevard);

  [-3.15, 3.15].forEach((lx) => {
    const lineGlow = new THREE.Mesh(
      new THREE.PlaneGeometry(0.18, 23.4),
      new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.82 })
    );
    lineGlow.rotation.x = -Math.PI / 2;
    lineGlow.position.set(lx, 0.028, -10.4);
    group.add(lineGlow);
  });

  // Restored Iconic Central Blue Crystal Fountain (0, 1.0) inside SAO Teleport Square
  const fountainGroup = new THREE.Group();
  fountainGroup.position.set(0, 0, 1.0);
  group.add(fountainGroup);

  const fStepBase = new THREE.Mesh(
    new THREE.CylinderGeometry(3.0, 3.25, 0.22, 24),
    ivoryStoneMat
  );
  fStepBase.position.y = 0.11;
  fountainGroup.add(fStepBase);

  const fBasinOuter = new THREE.Mesh(
    new THREE.CylinderGeometry(2.45, 2.7, 0.68, 24),
    warmMarbleMat
  );
  fBasinOuter.position.y = 0.45;
  fountainGroup.add(fBasinOuter);

  const fWaterMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(2.15, 2.15, 0.6, 24),
    new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      emissive: 0x0284c7,
      emissiveIntensity: 0.52,
      roughness: 0.14,
      metalness: 0.25
    })
  );
  fWaterMesh.position.y = 0.46;
  fountainGroup.add(fWaterMesh);

  const fWaterRipple = new THREE.Mesh(
    new THREE.RingGeometry(0.95, 1.15, 32),
    new THREE.MeshBasicMaterial({ color: 0xe0f2fe, transparent: true, opacity: 0.62, side: THREE.DoubleSide })
  );
  fWaterRipple.rotation.x = -Math.PI / 2;
  fWaterRipple.position.y = 0.78;
  fountainGroup.add(fWaterRipple);

  for (let i = 0; i < 4; i++) {
    const ang = (i * Math.PI) / 2 + Math.PI / 4;
    const sp = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.24, 2.85, 8), ivoryStoneMat);
    sp.position.set(Math.cos(ang) * 1.62, 1.62, Math.sin(ang) * 1.62);
    fountainGroup.add(sp);
  }

  const fPedestal = new THREE.Mesh(new THREE.CylinderGeometry(0.82, 1.15, 1.85, 12), ivoryStoneMat);
  fPedestal.position.y = 1.22;
  fountainGroup.add(fPedestal);

  const fCrystal = new THREE.Mesh(
    new THREE.OctahedronGeometry(1.28, 0),
    new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      emissive: 0x0ea5e9,
      emissiveIntensity: 0.9,
      roughness: 0.1,
      metalness: 0.35
    })
  );
  fCrystal.scale.set(0.72, 1.75, 0.72);
  fCrystal.position.y = 4.35;
  fountainGroup.add(fCrystal);

  const fOrbit1 = new THREE.Mesh(
    new THREE.TorusGeometry(1.85, 0.055, 10, 40),
    new THREE.MeshBasicMaterial({ color: 0x7dd3fc, transparent: true, opacity: 0.85 })
  );
  fOrbit1.rotation.x = Math.PI / 2.25;
  fOrbit1.position.y = 4.15;
  fountainGroup.add(fOrbit1);

  const fOrbit2 = new THREE.Mesh(
    new THREE.TorusGeometry(2.2, 0.038, 8, 40),
    new THREE.MeshBasicMaterial({ color: 0xbae6fd, transparent: true, opacity: 0.65 })
  );
  fOrbit2.rotation.x = Math.PI / 2.6;
  fOrbit2.rotation.y = 0.5;
  fOrbit2.position.y = 3.88;
  fountainGroup.add(fOrbit2);

  enableShadow(fountainGroup, true, true);
  colliders.push({ x: 0, z: 1.0, hw: 2.95, hd: 2.95 });

  const fountainLight = new THREE.PointLight(0x38bdf8, 2.2, 16);
  fountainLight.position.set(0, 4.5, 1.0);
  group.add(fountainLight);

  // 4 Low Ornate SAO Teleport Plaza Corner Obelisks around the expanded central mosaic (radius 7.4)
  const obeliskCrystals = [];
  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 2 + Math.PI / 4;
    const ox = Math.cos(a) * 7.4;
    const oz = 1.0 + Math.sin(a) * 7.4;
    const ob = new THREE.Group();
    ob.position.set(ox, 0, oz);
    const ped = new THREE.Mesh(new THREE.BoxGeometry(0.68, 1.35, 0.68), ivoryStoneMat);
    ped.position.y = 0.675;
    ob.add(ped);
    const cry = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.28, 0),
      new THREE.MeshBasicMaterial({ color: 0x38bdf8 })
    );
    cry.position.y = 1.88;
    ob.add(cry);
    obeliskCrystals.push(cry);
    group.add(enableShadow(ob, true, true));
    colliders.push({ x: ox, z: oz, hw: 0.42, hd: 0.42 });
  }

  // Warm ambient bounce light for bright SAO city feel
  const warmHemi = new THREE.HemisphereLight(0xf0f9ff, 0x94a3b8, 0.62);
  group.add(warmHemi);

  // =========================================================================
  // 2. NORTH CENTERPIECE: COLOSSAL 100-FLOOR AINCRAD TOWER (0, -37.0)
  // =========================================================================
  const aincradTower = createAincrad100FloorTower(towerMasonryMat, ivoryStoneMat, darkIronMat);
  aincradTower.position.set(0, 0, -37.0);
  group.add(aincradTower);

  const towerGateLight = new THREE.PointLight(0x38bdf8, 3.4, 24);
  towerGateLight.position.set(0, 4.8, -22.2);
  group.add(towerGateLight);

  colliders.push({ x: 0, z: -37.0, hw: 11.4, hd: 14.4 });
  const portalRing = createInteractRing(0, -19.0, 2.0, 0x38bdf8);
  group.add(portalRing);
  stations.push({
    id: 'tower',
    label: '게이트 입구',
    icon: '⚔️',
    actionText: '층 공략 · 던전/보스 출격',
    theme: 'tower',
    hasBuiltInSign: true,
    x: 0,
    z: -19.0,
    labelX: 0,
    labelY: 9.4,
    labelZ: -23.4,
    radius: 3.4,
    ring: portalRing
  });

  // =========================================================================
  // 2.5 PARTY RECRUITMENT BOARD RIGHT OF GATE ENTRANCE (12.4, -18.8)
  // =========================================================================
  const partyBoardGroup = new THREE.Group();
  partyBoardGroup.position.set(12.4, 0, -18.8);
  partyBoardGroup.rotation.y = -0.22;
  group.add(partyBoardGroup);

  // Stone platform + Ornate SAO Holo Party Notice Board
  const pbBase = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.24, 1.9), ivoryStoneMat);
  pbBase.position.y = 0.12;
  partyBoardGroup.add(pbBase);

  [-1.55, 1.55].forEach((px) => {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.24, 3.3, 0.24), darkIronMat);
    post.position.set(px, 1.65, 0);
    partyBoardGroup.add(post);
  });

  const pbFrame = new THREE.Mesh(new THREE.BoxGeometry(3.5, 2.25, 0.24), darkIronMat);
  pbFrame.position.y = 2.05;
  partyBoardGroup.add(pbFrame);

  const pbScreen = new THREE.Mesh(
    new THREE.PlaneGeometry(3.15, 1.85),
    new THREE.MeshBasicMaterial({ color: 0x0c4a6e })
  );
  pbScreen.position.set(0, 2.05, 0.14);
  partyBoardGroup.add(pbScreen);

  // Glowing SAO Party Recruitment Cards on the Holo Board
  [
    [-0.95, 2.42, 0x38bdf8], [0.0, 2.42, 0x34d399], [0.95, 2.42, 0xfbbf24],
    [-0.95, 1.68, 0x818cf8], [0.0, 1.68, 0xfb7185], [0.95, 1.68, 0x38bdf8]
  ].forEach(([cx, cy, cHex]) => {
    const card = new THREE.Mesh(
      new THREE.PlaneGeometry(0.76, 0.56),
      new THREE.MeshBasicMaterial({ color: cHex })
    );
    card.position.set(cx, cy, 0.16);
    partyBoardGroup.add(card);
  });

  const pbCanopy = new THREE.Mesh(new THREE.BoxGeometry(4.1, 0.26, 1.45), roofBlueSlateMat);
  pbCanopy.position.set(0, 3.38, 0.15);
  pbCanopy.rotation.x = 0.2;
  partyBoardGroup.add(pbCanopy);

  const pbCrest = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.32, 0),
    new THREE.MeshBasicMaterial({ color: 0x38bdf8 })
  );
  pbCrest.position.set(0, 3.92, 0.15);
  partyBoardGroup.add(pbCrest);

  enableShadow(partyBoardGroup, true, true);

  const partyNpc = createNpcMesh({ tunicColor: 0x0284c7, apronColor: 0xe0f2fe, hairColor: 0x0f172a, capeColor: 0x0369a1 });
  partyNpc.position.set(-1.35, 0.24, 1.15);
  partyNpc.rotation.y = 0.28;
  partyBoardGroup.add(partyNpc);
  npcs.push(partyNpc);

  const pbLight = new THREE.PointLight(0x38bdf8, 1.9, 11);
  pbLight.position.set(12.4, 2.6, -17.2);
  group.add(pbLight);

  colliders.push({ x: 12.4, z: -18.8, hw: 2.05, hd: 1.25 });
  const partyBoardRing = createInteractRing(11.5, -15.5, 1.45, 0x0ea5e9);
  group.add(partyBoardRing);
  stations.push({
    id: 'partyboard',
    label: '파티 모집 게시판',
    icon: '👥',
    actionText: '멀티 파티 모집 · 참가',
    theme: 'partyboard',
    x: 11.5,
    z: -15.5,
    labelX: 12.4,
    labelY: 4.1,
    labelZ: -18.4,
    radius: 2.5,
    ring: partyBoardRing
  });

  // =========================================================================
  // 3. WEST: LISBETH-STYLE BLACKSMITH FORGE (-11.0, -0.8)
  // =========================================================================
  const forgeGroup = new THREE.Group();
  forgeGroup.position.set(-19.6, 0, -1.0);
  group.add(forgeGroup);

  const forgeBody = new THREE.Mesh(new THREE.BoxGeometry(4.8, 3.8, 5.8), wallSandMat);
  forgeBody.position.set(-0.7, 1.9, 0);
  forgeGroup.add(forgeBody);

  const forgeRoof = new THREE.Mesh(new THREE.BoxGeometry(6.6, 0.42, 6.6), roofTerraMat);
  forgeRoof.position.set(0.25, 4.05, 0);
  forgeRoof.rotation.z = -0.24;
  forgeGroup.add(forgeRoof);

  [-2.5, 2.5].forEach((pz) => {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.26, 3.4, 0.26), woodMat);
    post.position.set(2.4, 1.7, pz);
    forgeGroup.add(post);
  });

  const chimney = new THREE.Mesh(new THREE.BoxGeometry(1.25, 3.2, 1.25), darkIronMat);
  chimney.position.set(-1.6, 5.4, -1.7);
  forgeGroup.add(chimney);

  const hearthBox = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.8, 2.0), darkIronMat);
  hearthBox.position.set(1.55, 0.9, -1.45);
  forgeGroup.add(hearthBox);

  const hearthFlame = new THREE.Mesh(
    new THREE.DodecahedronGeometry(0.55, 0),
    new THREE.MeshBasicMaterial({ color: 0xfb923c })
  );
  hearthFlame.position.set(1.85, 1.05, -1.45);
  forgeGroup.add(hearthFlame);

  const forgeCounter = new THREE.Mesh(new THREE.BoxGeometry(1.15, 1.08, 3.2), woodMat);
  forgeCounter.position.set(2.1, 0.54, 1.05);
  forgeGroup.add(forgeCounter);

  const anvilStump = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.42, 0.52, 10), woodMat);
  anvilStump.position.set(3.0, 0.26, 1.35);
  forgeGroup.add(anvilStump);
  const anvil = new THREE.Mesh(
    new THREE.BoxGeometry(0.88, 0.42, 0.48),
    new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.78, roughness: 0.28 })
  );
  anvil.position.set(3.0, 0.68, 1.35);
  forgeGroup.add(anvil);

  // Weapon Display Rack
  const rackFrame = new THREE.Mesh(new THREE.BoxGeometry(0.22, 1.5, 1.4), woodMat);
  rackFrame.position.set(2.45, 0.75, -2.55);
  forgeGroup.add(rackFrame);
  [-0.35, 0.35].forEach((sz) => {
    const blade = new THREE.Mesh(
      new THREE.BoxGeometry(0.08, 1.2, 0.16),
      new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.85, roughness: 0.2 })
    );
    blade.position.set(2.6, 0.94, -2.55 + sz);
    forgeGroup.add(blade);
  });

  enableShadow(forgeGroup, true, true);

  const smithNpc = createNpcMesh({ tunicColor: 0xbe123c, apronColor: 0xfef2f2, hairColor: 0xf472b6 });
  smithNpc.position.set(1.15, 0, 0.9);
  smithNpc.rotation.y = Math.PI / 2;
  forgeGroup.add(smithNpc);
  npcs.push(smithNpc);

  const forgeLight = new THREE.PointLight(0xf97316, 3.0, 13);
  forgeLight.position.set(-17.4, 2.1, -2.4);
  group.add(forgeLight);

  group.add(createBarrelAndCrates(-17.6, 2.8, woodMat));

  colliders.push({ x: -19.2, z: -1.0, hw: 3.3, hd: 3.1 });
  const forgeRing = createInteractRing(-14.2, -0.7, 1.5, 0xf97316);
  group.add(forgeRing);
  stations.push({
    id: 'forge',
    label: '대장장이',
    icon: '🔨',
    actionText: '장비 강화 · 제작',
    theme: 'forge',
    x: -14.2,
    z: -0.7,
    labelX: -18.1,
    labelY: 2.85,
    labelZ: -0.3,
    radius: 2.6,
    ring: forgeRing
  });

  // =========================================================================
  // 4. EAST: SAO ITEM & PET SHOP (11.0, -0.8)
  // =========================================================================
  const shopGroup = new THREE.Group();
  shopGroup.position.set(19.6, 0, -1.0);
  group.add(shopGroup);

  const shopBody = new THREE.Mesh(new THREE.BoxGeometry(4.8, 3.9, 5.8), wallIvoryMat);
  shopBody.position.set(0.7, 1.95, 0);
  shopGroup.add(shopBody);

  const shopUpper = new THREE.Mesh(new THREE.BoxGeometry(5.1, 2.2, 6.0), wallIvoryMat);
  shopUpper.position.set(0.7, 4.95, 0);
  shopGroup.add(shopUpper);

  const shopRoof = new THREE.Mesh(new THREE.ConeGeometry(4.6, 2.6, 4), roofBlueSlateMat);
  shopRoof.rotation.y = Math.PI / 4;
  shopRoof.position.set(0.7, 7.3, 0);
  shopGroup.add(shopRoof);

  const awningTex = createAwningTexture('#1d4ed8', '#f8fafc');
  const awning = new THREE.Mesh(
    new THREE.BoxGeometry(2.6, 0.16, 5.5),
    new THREE.MeshStandardMaterial({ map: awningTex, roughness: 0.62 })
  );
  awning.position.set(-2.3, 2.9, 0);
  awning.rotation.z = 0.28;
  shopGroup.add(awning);

  [-2.5, 2.5].forEach((pz) => {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.22, 2.65, 0.22), woodMat);
    post.position.set(-3.3, 1.325, pz);
    shopGroup.add(post);
  });

  const shopCounter = new THREE.Mesh(new THREE.BoxGeometry(1.25, 1.08, 4.9), woodMat);
  shopCounter.position.set(-2.2, 0.54, 0);
  shopGroup.add(shopCounter);

  [0xef4444, 0x3b82f6, 0x10b981, 0xfbbf24, 0xc084fc].forEach((cHex, i) => {
    const bottle = new THREE.Mesh(
      new THREE.CylinderGeometry(0.11, 0.15, 0.36, 8),
      new THREE.MeshStandardMaterial({ color: cHex, emissive: cHex, emissiveIntensity: 0.35 })
    );
    bottle.position.set(-2.2, 1.26, -1.6 + i * 0.72);
    shopGroup.add(bottle);
  });

  const giftBox = new THREE.Mesh(
    new THREE.BoxGeometry(0.45, 0.45, 0.45),
    new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.4 })
  );
  giftBox.position.set(-2.2, 1.3, 1.9);
  shopGroup.add(giftBox);

  enableShadow(shopGroup, true, true);

  const shopNpc = createNpcMesh({ tunicColor: 0x1e40af, apronColor: 0xf8fafc, hairColor: 0x451a03 });
  shopNpc.position.set(-1.1, 0, 0.1);
  shopNpc.rotation.y = -Math.PI / 2;
  shopGroup.add(shopNpc);
  npcs.push(shopNpc);

  const shopLight = new THREE.PointLight(0xfde68a, 1.8, 12);
  shopLight.position.set(16.8, 2.5, -1.0);
  group.add(shopLight);

  group.add(createBarrelAndCrates(17.6, 2.8, woodMat));

  colliders.push({ x: 19.2, z: -1.0, hw: 3.3, hd: 3.1 });
  const shopRing = createInteractRing(14.2, -0.7, 1.5, 0xfbbf24);
  group.add(shopRing);
  stations.push({
    id: 'shop',
    label: '상점',
    icon: '🏪',
    actionText: '포션 · 펫 소환',
    theme: 'shop',
    x: 14.2,
    z: -0.7,
    labelX: 18.1,
    labelY: 2.85,
    labelZ: -0.9,
    radius: 2.6,
    ring: shopRing
  });

  // =========================================================================
  // 5. NORTH-WEST: KNIGHTS OF THE BLOOD / GRAND GUILD HALL (-10.4, -9.8)
  // =========================================================================
  const guildGroup = new THREE.Group();
  guildGroup.position.set(-18.2, 0, -16.4);
  guildGroup.rotation.y = 0.32;
  group.add(guildGroup);

  const guildSteps = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.32, 1.8), ivoryStoneMat);
  guildSteps.position.set(0, 0.16, 2.0);
  guildGroup.add(guildSteps);

  const guildBody = new THREE.Mesh(new THREE.BoxGeometry(5.4, 4.4, 3.8), wallStoneMat);
  guildBody.position.y = 2.2;
  guildGroup.add(guildBody);

  [-1.4, 1.4].forEach((px) => {
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.28, 4.0, 10), ivoryStoneMat);
    col.position.set(px, 2.0, 2.0);
    guildGroup.add(col);
  });

  const guildRoof = new THREE.Mesh(new THREE.ConeGeometry(4.4, 2.6, 4), roofBlueSlateMat);
  guildRoof.rotation.y = Math.PI / 4;
  guildRoof.position.y = 5.65;
  guildGroup.add(guildRoof);

  const guildCrest = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.55, 0),
    new THREE.MeshStandardMaterial({ color: 0xfbbf24, emissive: 0xd97706, emissiveIntensity: 0.45, metalness: 0.75, roughness: 0.25 })
  );
  guildCrest.position.set(0, 3.7, 1.98);
  guildGroup.add(guildCrest);

  enableShadow(guildGroup, true, true);

  const guildNpc = createNpcMesh({ tunicColor: 0xf8fafc, apronColor: 0xdc2626, hairColor: 0xd97706, capeColor: 0xb91c1c });
  guildNpc.position.set(0, 0.32, 2.45);
  guildGroup.add(guildNpc);
  npcs.push(guildNpc);

  colliders.push({ x: -18.2, z: -16.4, hw: 3.0, hd: 2.6 });
  const guildRing = createInteractRing(-15.8, -12.2, 1.45, 0x818cf8);
  group.add(guildRing);
  stations.push({
    id: 'guild',
    label: '길드 관리인',
    icon: '🏰',
    actionText: '길드 · 출석 · 미션',
    theme: 'guild',
    x: -15.8,
    z: -12.2,
    labelX: -17.3,
    labelY: 3.1,
    labelZ: -13.9,
    radius: 2.5,
    ring: guildRing
  });

  // =========================================================================
  // 6. NORTH-EAST: INFORMATION BROKER & QUEST BOARD (10.4, -9.8)
  // =========================================================================
  const questGroup = new THREE.Group();
  questGroup.position.set(19.6, 0, -13.2);
  questGroup.rotation.y = -0.40;
  group.add(questGroup);

  const boardBack = new THREE.Mesh(new THREE.BoxGeometry(3.8, 2.35, 0.28), woodMat);
  boardBack.position.y = 2.0;
  questGroup.add(boardBack);

  const boardRoof = new THREE.Mesh(new THREE.BoxGeometry(4.5, 0.28, 1.7), roofTerraMat);
  boardRoof.position.set(0, 3.4, 0.15);
  boardRoof.rotation.x = 0.22;
  questGroup.add(boardRoof);

  [-1.75, 1.75].forEach((px) => {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.24, 3.4, 0.24), woodMat);
    post.position.set(px, 1.7, 0);
    questGroup.add(post);
  });

  [
    [-1.15, 2.15, 0xfef3c7], [-0.35, 1.85, 0xfecaca],
    [0.42, 2.2, 0xbae6fd], [1.18, 1.9, 0xfef08a]
  ].forEach(([fx, fy, cHex]) => {
    const paper = new THREE.Mesh(
      new THREE.PlaneGeometry(0.65, 0.82),
      new THREE.MeshBasicMaterial({ color: cHex })
    );
    paper.position.set(fx, fy, 0.16);
    questGroup.add(paper);
  });

  enableShadow(questGroup, true, true);

  const questNpc = createNpcMesh({ tunicColor: 0x0f766e, apronColor: 0xfef3c7, hairColor: 0x78350f, capeColor: 0x115e59 });
  questNpc.position.set(0, 0, 1.65);
  questGroup.add(questNpc);
  npcs.push(questNpc);

  colliders.push({ x: 19.6, z: -13.2, hw: 2.3, hd: 1.6 });
  const questRing = createInteractRing(17.1, -10.2, 1.45, 0x34d399);
  group.add(questRing);
  stations.push({
    id: 'quest',
    label: '퀘스트 게시판',
    icon: '📋',
    actionText: '퀘스트 확인 · 보상',
    theme: 'quest',
    x: 17.1,
    z: -10.2,
    labelX: 18.8,
    labelY: 3.1,
    labelZ: -11.9,
    radius: 2.5,
    ring: questRing
  });

  // =========================================================================
  // 7. SOUTH-WEST & SOUTH-EAST FUTURE ZONES: DUEL ARENA & AUCTION HOUSE
  // =========================================================================
  const arenaGate = new THREE.Group();
  arenaGate.position.set(-19.8, 0, 10.6);
  group.add(arenaGate);
  [-1.25, 1.25].forEach((px) => {
    const p = new THREE.Mesh(
      new THREE.BoxGeometry(0.78, 3.8, 0.78),
      new THREE.MeshStandardMaterial({ color: 0x991b1b, roughness: 0.72 })
    );
    p.position.set(0, 1.9, px);
    arenaGate.add(p);
  });
  const arenaArch = new THREE.Mesh(
    new THREE.BoxGeometry(0.95, 0.7, 3.5),
    new THREE.MeshStandardMaterial({ color: 0x7f1d1d, roughness: 0.68 })
  );
  arenaArch.position.y = 3.9;
  arenaGate.add(arenaArch);
  enableShadow(arenaGate, true, true);

  colliders.push({ x: -19.8, z: 10.6, hw: 1.3, hd: 2.0 });
  const arenaRing = createInteractRing(-16.2, 10.6, 1.35, 0xf43f5e);
  group.add(arenaRing);
  stations.push({
    id: 'arena',
    label: '결투장',
    icon: '⚔️',
    actionText: '1:1 PvP 결투장 입장',
    theme: 'arena',
    comingSoon: false,
    x: -16.2,
    z: 10.6,
    labelX: -19.2,
    labelY: 4.3,
    labelZ: 10.6,
    radius: 2.4,
    ring: arenaRing
  });

  const marketBooth = new THREE.Group();
  marketBooth.position.set(19.8, 0, 10.6);
  group.add(marketBooth);
  const marketBase = new THREE.Mesh(new THREE.BoxGeometry(1.6, 1.1, 3.4), woodMat);
  marketBase.position.y = 0.55;
  marketBooth.add(marketBase);
  const marketCanopy = new THREE.Mesh(
    new THREE.BoxGeometry(2.4, 0.18, 3.8),
    new THREE.MeshStandardMaterial({ map: createAwningTexture('#059669', '#fef9c3'), roughness: 0.65 })
  );
  marketCanopy.position.y = 2.8;
  marketBooth.add(marketCanopy);
  [-1.5, 1.5].forEach((mz) => {
    const mp = new THREE.Mesh(new THREE.BoxGeometry(0.18, 2.75, 0.18), woodMat);
    mp.position.set(0, 1.375, mz);
    marketBooth.add(mp);
  });
  enableShadow(marketBooth, true, true);

  colliders.push({ x: 19.8, z: 10.6, hw: 1.5, hd: 2.0 });
  const marketRing = createInteractRing(16.2, 10.6, 1.35, 0x10b981);
  group.add(marketRing);
  stations.push({
    id: 'market',
    label: '거래소 (준비중)',
    icon: '⚖️',
    actionText: '유저 거래소 (준비중)',
    theme: 'soon',
    comingSoon: true,
    x: 16.2,
    z: 10.6,
    labelX: 19.2,
    labelY: 3.4,
    labelZ: 10.6,
    radius: 2.4,
    ring: marketRing
  });

  // =========================================================================
  // 7.5 SOUTH PLAZA: INVENTORY ARMORY VAULT (-4.6, 11.3) & SKILL TRAINING DOJO (4.6, 11.3)
  // =========================================================================
  const invGroup = new THREE.Group();
  invGroup.position.set(-8.6, 0, 19.4);
  group.add(invGroup);

  // Stone platform + Timber Canopy
  const invBase = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.24, 2.5), ivoryStoneMat);
  invBase.position.y = 0.12;
  invGroup.add(invBase);

  [-1.75, 1.75].forEach((px) => {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.22, 3.1, 0.22), woodMat);
    post.position.set(px, 1.55, 0.85);
    invGroup.add(post);
  });

  const invRoof = new THREE.Mesh(
    new THREE.BoxGeometry(4.6, 0.24, 2.8),
    new THREE.MeshStandardMaterial({ map: createAwningTexture('#0d9488', '#f0fdfa'), roughness: 0.65 })
  );
  invRoof.position.set(0, 3.18, 0.15);
  invRoof.rotation.x = -0.18;
  invGroup.add(invRoof);

  // Adventurer's Golden-Trimmed Vault Chest
  const chestBody = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.85, 0.95), woodMat);
  chestBody.position.set(-0.95, 0.66, 0.25);
  invGroup.add(chestBody);

  const chestGold = new THREE.Mesh(
    new THREE.BoxGeometry(1.56, 0.14, 1.0),
    new THREE.MeshStandardMaterial({ color: 0xfbbf24, metalness: 0.72, roughness: 0.28 })
  );
  chestGold.position.set(-0.95, 0.95, 0.25);
  invGroup.add(chestGold);

  const chestClasp = new THREE.Mesh(
    new THREE.BoxGeometry(0.24, 0.3, 0.1),
    new THREE.MeshStandardMaterial({ color: 0xfde047, metalness: 0.8, roughness: 0.2 })
  );
  chestClasp.position.set(-0.95, 0.82, -0.25);
  invGroup.add(chestClasp);

  // Armor & Shield Mannequin Stand
  const standPole = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 1.7, 8), woodMat);
  standPole.position.set(1.15, 1.05, 0.35);
  invGroup.add(standPole);
  const standArmor = new THREE.Mesh(
    new THREE.BoxGeometry(0.68, 0.78, 0.36),
    new THREE.MeshStandardMaterial({ color: 0x64748b, metalness: 0.65, roughness: 0.32 })
  );
  standArmor.position.set(1.15, 1.38, 0.35);
  invGroup.add(standArmor);
  const standShield = new THREE.Mesh(
    new THREE.BoxGeometry(0.55, 0.7, 0.1),
    new THREE.MeshStandardMaterial({ color: 0x0f766e, metalness: 0.45, roughness: 0.4 })
  );
  standShield.position.set(1.15, 1.35, 0.1);
  invGroup.add(standShield);

  enableShadow(invGroup, true, true);

  const invNpc = createNpcMesh({ tunicColor: 0x0f766e, apronColor: 0xfef3c7, hairColor: 0x3f2314 });
  invNpc.position.set(0.1, 0.24, -0.25);
  invNpc.rotation.y = Math.PI;
  invGroup.add(invNpc);
  npcs.push(invNpc);

  colliders.push({ x: -8.6, z: 19.4, hw: 2.35, hd: 1.5 });
  const invRing = createInteractRing(-8.6, 16.1, 1.4, 0x14b8a6);
  group.add(invRing);
  stations.push({
    id: 'inventory',
    label: '장비 보관함',
    icon: '🎒',
    actionText: '인벤토리 · 장비 장착',
    theme: 'inventory',
    x: -8.6,
    z: 16.1,
    labelX: -8.6,
    labelY: 3.35,
    labelZ: 18.9,
    radius: 2.4,
    ring: invRing
  });

  // --- Skill Training Corner (South-East, 4.6, 11.3) ---
  const skillGroup = new THREE.Group();
  skillGroup.position.set(8.6, 0, 19.4);
  group.add(skillGroup);

  const skillDais = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.24, 2.5), ivoryStoneMat);
  skillDais.position.y = 0.12;
  skillGroup.add(skillDais);

  // Wooden SAO Sword-Skill Training Dummy
  const dummyPost = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.14, 1.85, 8), woodMat);
  dummyPost.position.set(-1.15, 1.05, 0.25);
  skillGroup.add(dummyPost);
  const dummyBody = new THREE.Mesh(
    new THREE.CylinderGeometry(0.32, 0.28, 0.85, 10),
    new THREE.MeshStandardMaterial({ color: 0xd6b078, roughness: 0.9 })
  );
  dummyBody.position.set(-1.15, 1.32, 0.25);
  skillGroup.add(dummyBody);
  const dummyArm = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.14, 0.14), woodMat);
  dummyArm.position.set(-1.15, 1.45, 0.25);
  skillGroup.add(dummyArm);
  const dummyHead = new THREE.Mesh(
    new THREE.SphereGeometry(0.24, 10, 10),
    new THREE.MeshStandardMaterial({ color: 0xd6b078, roughness: 0.9 })
  );
  dummyHead.position.set(-1.15, 1.98, 0.25);
  skillGroup.add(dummyHead);

  // Glowing Skill Mastery Crystal Pedestal
  const skillPed = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.56, 1.15, 8), darkIronMat);
  skillPed.position.set(1.15, 0.75, 0.25);
  skillGroup.add(skillPed);

  const skillCrystal = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.45, 0),
    new THREE.MeshStandardMaterial({
      color: 0xfbbf24,
      emissive: 0xa855f7,
      emissiveIntensity: 0.85,
      roughness: 0.15,
      metalness: 0.4
    })
  );
  skillCrystal.position.set(1.15, 1.95, 0.25);
  skillGroup.add(skillCrystal);

  const skillHalo = new THREE.Mesh(
    new THREE.TorusGeometry(0.72, 0.045, 8, 28),
    new THREE.MeshBasicMaterial({ color: 0xfde047, transparent: true, opacity: 0.85 })
  );
  skillHalo.rotation.x = Math.PI / 2.2;
  skillHalo.position.set(1.15, 1.95, 0.25);
  skillGroup.add(skillHalo);

  enableShadow(skillGroup, true, true);

  const skillNpc = createNpcMesh({ tunicColor: 0x3b0764, apronColor: 0xfbbf24, hairColor: 0xe2e8f0, capeColor: 0x581c87 });
  skillNpc.position.set(-0.05, 0.24, -0.25);
  skillNpc.rotation.y = Math.PI;
  skillGroup.add(skillNpc);
  npcs.push(skillNpc);

  const skillLight = new THREE.PointLight(0xc084fc, 1.8, 11);
  skillLight.position.set(9.75, 2.2, 19.65);
  group.add(skillLight);

  colliders.push({ x: 8.6, z: 19.4, hw: 2.35, hd: 1.5 });
  const skillRing = createInteractRing(8.6, 16.1, 1.4, 0xc084fc);
  group.add(skillRing);
  stations.push({
    id: 'skills',
    label: '스킬 훈련장',
    icon: '⚡',
    actionText: '스킬 · 특성 · 마스터리',
    theme: 'skills',
    x: 8.6,
    z: 16.1,
    labelX: 8.6,
    labelY: 3.25,
    labelZ: 18.9,
    radius: 2.4,
    ring: skillRing
  });

  // =========================================================================
  // 8. 360° SAO TOWN OF BEGINNINGS ARCHITECTURE (Arched Colonnades, Townhouses, Clocktowers, City Walls)
  //    * Replaces all forest trees & green mountains!
  // =========================================================================

  // Bright White SAO Courtyard Colonnades cleanly framing SW & SE corners (zero overlap with houses/stations!)
  group.add(createStoneArchColonnade(-25.8, 19.2, -0.45, 3, ivoryStoneMat));
  group.add(createStoneArchColonnade(25.8, 19.2, 0.45, 3, ivoryStoneMat));

  // Sleek low white terrace walls flanking north-west & north-east behind Guild/Quest
  const brightWallMat = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.72 });
  [
    [-26.2, -22.2, 0.28],
    [26.2, -22.2, -0.28]
  ].forEach(([wx, wz, ry]) => {
    const wSeg = new THREE.Mesh(new THREE.BoxGeometry(9.0, 3.4, 0.9), brightWallMat);
    wSeg.position.set(wx, 1.7, wz);
    wSeg.rotation.y = ry;
    group.add(wSeg);
  });

  // Surrounding SAO Townhouses set well behind the expanded plaza (zero clipping with colonnades or shops!)
  [
    [-34.0, -8.5, Math.PI * 0.5, wallStoneMat, roofBlueSlateMat, 6.4, 6.8, 5.2],
    [-34.0,  6.5, Math.PI * 0.5, wallIvoryMat, roofTerraMat,     6.4, 6.4, 5.2],
    [ 34.0, -8.5, -Math.PI * 0.5, wallIvoryMat, roofTerraMat,    6.4, 6.8, 5.2],
    [ 34.0,  6.5, -Math.PI * 0.5, wallStoneMat, roofBlueSlateMat,6.4, 6.4, 5.2],
    [-32.0, 25.5, Math.PI * 0.72, wallSandMat, roofTerraMat,     6.4, 6.8, 5.4],
    [ 32.0, 25.5, -Math.PI * 0.72, wallIvoryMat, roofBlueSlateMat,6.4, 6.8, 5.4],
    [-15.5, 32.0, Math.PI, wallIvoryMat, roofTerraMat,           7.0, 7.4, 5.6],
    [ 15.5, 32.0, Math.PI, wallStoneMat, roofBlueSlateMat,       7.0, 7.4, 5.6],
    [  0.0, 34.5, Math.PI, wallSandMat, roofBlueSlateMat,        7.6, 8.8, 6.0]
  ].forEach(([hx, hz, ry, wm, rm, w, h, d]) => {
    group.add(createSaoTownhouse(hx, hz, ry, wm, rm, w, h, d));
  });

  // Grand Floating-City Perimeter Parapet (expanded radius 56m)
  const wallRingCount = 16;
  const wallRadius = 56.0;
  for (let i = 0; i < wallRingCount; i++) {
    const a = (i / wallRingCount) * Math.PI * 2;
    const wx = Math.cos(a) * wallRadius;
    const wz = -5 + Math.sin(a) * wallRadius;
    const isNorthArc = wz < -18;

    const wallH = isNorthArc ? 2.2 : 5.6;
    const wallSeg = new THREE.Mesh(new THREE.BoxGeometry(22.4, wallH, 1.6), isNorthArc ? brightWallMat : warmMarbleMat);
    wallSeg.position.set(wx, wallH / 2, wz);
    wallSeg.rotation.y = -a + Math.PI / 2;
    group.add(wallSeg);

    if (!isNorthArc && i % 2 === 0) {
      const wt = new THREE.Mesh(new THREE.CylinderGeometry(2.3, 2.7, 13.5, 10), ivoryStoneMat);
      wt.position.set(wx, 6.75, wz);
      group.add(wt);

      const cap = new THREE.Mesh(
        new THREE.ConeGeometry(3.1, 4.8, 10),
        i % 4 === 0 ? roofBlueSlateMat : roofTerraMat
      );
      cap.position.set(wx, 15.8, wz);
      group.add(cap);
    }
  }

  // South Terrace Stone Balustrade behind Inventory & Skill stations (wide open center promenade)
  [-15.6, 15.6].forEach((fx) => {
    const lowWall = new THREE.Mesh(new THREE.BoxGeometry(9.2, 0.85, 0.65), ivoryStoneMat);
    lowWall.position.set(fx, 0.425, 24.4);
    const topCap = new THREE.Mesh(new THREE.BoxGeometry(9.4, 0.18, 0.8), warmMarbleMat);
    topCap.position.set(fx, 0.92, 24.4);
    group.add(enableShadow(lowWall, true, true));
    group.add(enableShadow(topCap, true, true));
  });

  // Streetlamps & Royal Aincrad / Knights of the Blood Banners cleanly flanking walkways (zero ring/path overlap!)
  [
    [-9.8, 9.2],   [9.8, 9.2],
    [-9.8, -8.4],  [9.8, -8.4],
    [-7.2, -18.5], [7.2, -18.5],
    [-14.2, 17.8], [14.2, 17.8]
  ].forEach(([lx, lz]) => {
    group.add(createLampPost(lx, lz));
    colliders.push({ x: lx, z: lz, hw: 0.32, hd: 0.32 });
  });

  [
    [-4.3, -6.8,  0x1d4ed8, 0xe0f2fe], [4.3, -6.8,  0x1d4ed8, 0xe0f2fe],
    [-4.3, -14.2, 0xb91c1c, 0xfef3c7], [4.3, -14.2, 0xb91c1c, 0xfef3c7],
    [-3.6, 18.2,  0x1d4ed8, 0xe0f2fe], [3.6, 18.2,  0x1d4ed8, 0xe0f2fe]
  ].forEach(([bx, bz, c1, c2]) => group.add(createSaoBanner(bx, bz, c1, c2)));

  // =========================================================================
  // 9. ULTRA-LIGHTWEIGHT 3D TOWN RESIDENTS (12 GLB WALKERS — 12 DISJOINT ZONES)
  // =========================================================================
  const VILLAGER_CONFIGS = [
    // 1~2) Central Teleport Fountain Ring (exact 180° opposite, synced timing -> always 11m apart!)
    {
      modelKey: 'knight', scale: 0.98, mode: 'orbit', fixedTiming: true,
      cx: 0, cz: 1.0, radius: 5.5, angle: 0.35, angSpeed: 0.20, walkRate: 0.98,
      pauseEvery: 14.0, pauseDur: 3.0, animAccum: 0.000
    },
    {
      modelKey: 'rogue', scale: 0.95, mode: 'orbit', fixedTiming: true,
      cx: 0, cz: 1.0, radius: 5.5, angle: 3.49, angSpeed: 0.20, walkRate: 1.02,
      pauseEvery: 14.0, pauseDur: 3.0, animAccum: 0.006
    },
    // 3~4) North Gate Boulevard (West & East lanes, always separated across the 6.4m boulevard)
    {
      modelKey: 'klein', scale: 0.97, mode: 'path',
      waypoints: [[-2.3, -7.2], [-2.3, -17.2], [-1.4, -17.2], [-1.4, -7.2]],
      wpIdx: 0, moveSpeed: 1.30, walkRate: 1.00,
      pauseEvery: 11.0, pauseDur: 3.4, animAccum: 0.011
    },
    {
      modelKey: 'knight', scale: 0.96, mode: 'path',
      waypoints: [[2.3, -17.2], [2.3, -7.2], [1.4, -7.2], [1.4, -17.2]],
      wpIdx: 0, moveSpeed: 1.25, walkRate: 0.96,
      pauseEvery: 12.5, pauseDur: 3.2, animAccum: 0.017
    },
    // 5) North-West Guild Hall Courtyard
    {
      modelKey: 'rogue', scale: 0.94, mode: 'path',
      waypoints: [[-14.2, -12.6], [-11.0, -16.8], [-10.6, -11.4], [-14.0, -10.8]],
      wpIdx: 0, moveSpeed: 1.22, walkRate: 1.02,
      pauseEvery: 10.5, pauseDur: 3.8, animAccum: 0.022
    },
    // 6) North-East Party Board <-> Quest Board Courtyard
    {
      modelKey: 'klein', scale: 0.96, mode: 'path',
      waypoints: [[9.4, -14.2], [14.6, -14.6], [15.4, -10.8], [11.2, -10.6]],
      wpIdx: 1, moveSpeed: 1.24, walkRate: 1.00,
      pauseEvery: 11.5, pauseDur: 3.5, animAccum: 0.028
    },
    // 7) West Blacksmith Forge Promenade
    {
      modelKey: 'klein', scale: 0.98, mode: 'path',
      waypoints: [[-13.8, -5.6], [-13.6, 3.6], [-10.6, 3.2], [-10.8, -5.0]],
      wpIdx: 0, moveSpeed: 1.20, walkRate: 0.96,
      pauseEvery: 13.0, pauseDur: 3.6, animAccum: 0.033
    },
    // 8) East Item & Pet Shop Promenade
    {
      modelKey: 'knight', scale: 0.97, mode: 'path',
      waypoints: [[13.8, 3.6], [13.6, -5.6], [10.6, -5.0], [10.8, 3.2]],
      wpIdx: 0, moveSpeed: 1.18, walkRate: 0.95,
      pauseEvery: 12.0, pauseDur: 3.5, animAccum: 0.039
    },
    // 9) South-West Duel Arena Courtyard
    {
      modelKey: 'rogue', scale: 0.96, mode: 'path',
      waypoints: [[-15.4, 7.0], [-15.8, 14.0], [-12.0, 14.2], [-11.8, 7.6]],
      wpIdx: 2, moveSpeed: 1.26, walkRate: 1.04,
      pauseEvery: 10.0, pauseDur: 3.2, animAccum: 0.044
    },
    // 10) South-East Market Booth Courtyard
    {
      modelKey: 'klein', scale: 0.95, mode: 'path',
      waypoints: [[15.4, 14.0], [15.8, 7.0], [12.0, 7.6], [11.8, 14.2]],
      wpIdx: 2, moveSpeed: 1.24, walkRate: 1.00,
      pauseEvery: 11.0, pauseDur: 3.4, animAccum: 0.050
    },
    // 11) South-West Armory Vault Plaza
    {
      modelKey: 'knight', scale: 0.95, mode: 'path',
      waypoints: [[-8.8, 14.8], [-4.0, 14.8], [-4.0, 10.6], [-8.4, 10.6]],
      wpIdx: 1, moveSpeed: 1.16, walkRate: 0.94,
      pauseEvery: 13.5, pauseDur: 3.8, animAccum: 0.055
    },
    // 12) South-East Skill Training Dojo Plaza
    {
      modelKey: 'rogue', scale: 0.94, mode: 'path',
      waypoints: [[8.8, 10.6], [4.0, 10.6], [4.0, 14.8], [8.4, 14.8]],
      wpIdx: 1, moveSpeed: 1.22, walkRate: 1.02,
      pauseEvery: 12.5, pauseDur: 3.4, animAccum: 0.061
    }
  ];

  function createVillagerInstance(cfg, asset) {
    const holder = new THREE.Group();
    const cloned = SkeletonUtils.clone(asset.scene);
    cloned.scale.setScalar(cfg.scale || 0.97);
    cloned.traverse((obj) => {
      if (obj.isMesh) {
        obj.castShadow = false;
        obj.receiveShadow = false;
        obj.frustumCulled = true;
      }
    });
    holder.add(cloned);

    const { geo, mat } = getVillagerBlobParts();
    const shadow = new THREE.Mesh(geo, mat);
    shadow.rotation.x = -Math.PI / 2;
    shadow.position.y = 0.035;
    holder.add(shadow);

    const mixer = new THREE.AnimationMixer(cloned);
    const clips = asset.animations || [];
    const idleClip = clips.find((c) => /idle/i.test(c.name)) || clips[0] || null;
    const walkClip = clips.find((c) => /walk/i.test(c.name)) || idleClip;

    const actions = {
      idle: idleClip ? mixer.clipAction(idleClip) : null,
      walk: walkClip ? mixer.clipAction(walkClip) : null
    };
    if (actions.idle) {
      actions.idle.setLoop(THREE.LoopRepeat, Infinity);
      actions.idle.time = Math.random() * 2.0;
    }
    if (actions.walk) {
      actions.walk.setLoop(THREE.LoopRepeat, Infinity);
      actions.walk.timeScale = cfg.walkRate || 1.0;
      actions.walk.time = Math.random() * 1.2;
      actions.walk.play();
    } else if (actions.idle) {
      actions.idle.play();
    }
    mixer.update(0.01);

    let sx = 0, sz = 0, sRot = 0;
    if (cfg.mode === 'orbit') {
      sx = cfg.cx + Math.cos(cfg.angle) * cfg.radius;
      sz = cfg.cz + Math.sin(cfg.angle) * cfg.radius;
      const dir = cfg.angSpeed >= 0 ? 1 : -1;
      sRot = Math.atan2(-Math.sin(cfg.angle) * dir, Math.cos(cfg.angle) * dir);
    } else {
      const p0 = cfg.waypoints[cfg.wpIdx % cfg.waypoints.length];
      const p1 = cfg.waypoints[(cfg.wpIdx + 1) % cfg.waypoints.length];
      sx = p0[0];
      sz = p0[1];
      sRot = Math.atan2(p1[0] - p0[0], p1[1] - p0[1]);
    }
    holder.position.set(sx, 0, sz);
    holder.rotation.y = sRot;
    group.add(holder);

    return {
      ...cfg,
      x: sx,
      z: sz,
      rotY: sRot,
      mesh: holder,
      mixer,
      actions,
      activeState: 'walk',
      walkTimer: cfg.fixedTiming ? (cfg.pauseEvery || 14) : (cfg.pauseEvery || 11) * (0.45 + Math.random() * 0.55),
      pauseTimer: 0,
      animAccum: cfg.animAccum || 0
    };
  }

  function spawnVillagersForKey(key) {
    const asset = villagerAssetCache[key];
    if (!asset) return;
    VILLAGER_CONFIGS.forEach((cfg, idx) => {
      if (cfg.modelKey !== key) return;
      if (walkers.some((w) => w._slotIdx === idx)) return;
      const inst = createVillagerInstance(cfg, asset);
      inst._slotIdx = idx;
      walkers.push(inst);
    });
  }

  function ensureVillagersLoaded() {
    if (villagerLoadStarted) {
      Object.keys(villagerAssetCache).forEach(spawnVillagersForKey);
      return;
    }
    villagerLoadStarted = true;
    Object.entries(VILLAGER_GLB_PATHS).forEach(([key, url]) => {
      villagerLoader.load(
        url,
        (gltf) => {
          gltf.scene.traverse((obj) => {
            if (obj.isMesh && obj.material && !Array.isArray(obj.material)) {
              obj.material.roughness = 0.84;
              obj.material.metalness = 0.08;
            }
          });
          villagerAssetCache[key] = {
            scene: gltf.scene,
            animations: gltf.animations || []
          };
          spawnVillagersForKey(key);
        },
        undefined,
        (err) => {
          console.warn(`[Town Villager GLB] Failed to load ${key}:`, err);
        }
      );
    });
  }

  const motes = [];
  const moteGeo = new THREE.OctahedronGeometry(0.08, 0);
  const cyanMoteMat = new THREE.MeshBasicMaterial({ color: 0x7dd3fc, transparent: true, opacity: 0.85 });
  const goldMoteMat = new THREE.MeshBasicMaterial({ color: 0xfef08a, transparent: true, opacity: 0.72 });
  for (let i = 0; i < 34; i++) {
    const isTower = i < 18;
    const m = new THREE.Mesh(moteGeo, isTower ? cyanMoteMat : goldMoteMat);
    m.userData = {
      isTower,
      cx: 0,
      cz: isTower ? -24.5 : 1.0,
      angle: Math.random() * Math.PI * 2,
      r: isTower ? (2.2 + Math.random() * 5.2) : (3.5 + Math.random() * 11.5),
      baseY: isTower ? (1.2 + Math.random() * 8.5) : (0.9 + Math.random() * 3.5),
      speed: 0.25 + Math.random() * 0.45,
      phase: Math.random() * Math.PI * 2
    };
    group.add(m);
    motes.push(m);
  }

  // Player crisp SAO cyan-white foot ring in town
  const playerFootRing = new THREE.Mesh(
    new THREE.RingGeometry(0.58, 0.74, 32),
    new THREE.MeshBasicMaterial({ color: 0xe0f2fe, transparent: true, opacity: 0.92, side: THREE.DoubleSide })
  );
  playerFootRing.rotation.x = -Math.PI / 2;
  playerFootRing.position.y = 0.04;
  group.add(playerFootRing);

  function clampTownPosition(pos) {
    pos.x = Math.max(-23.2, Math.min(23.2, pos.x));
    pos.z = Math.max(-22.2, Math.min(22.2, pos.z));

    const pr = 0.56;
    for (const box of colliders) {
      const dx = pos.x - box.x;
      const dz = pos.z - box.z;
      const ox = box.hw + pr - Math.abs(dx);
      const oz = box.hd + pr - Math.abs(dz);
      if (ox > 0 && oz > 0) {
        if (ox < oz) pos.x += dx >= 0 ? ox : -ox;
        else pos.z += dz >= 0 ? oz : -oz;
      }
    }
  }

  function update(dt, elapsed, playerPos) {
    if (!group.visible) return;

    // V19 Colossal Stepped Tower, Orbiting Sky Ring, Portal Shimmer, & Floating Islands Animation
    const tu = aincradTower.userData;
    tu.skyRingGroup.rotation.y += dt * 0.14;
    tu.holoRing2.rotation.z -= dt * 0.28;
    tu.portalShimmer.material.opacity = 0.14 + Math.sin(elapsed * 2.8) * 0.08;
    tu.summitBeacon.rotation.y += dt * 1.2;
    tu.holoBanners.forEach((b, idx) => {
      b.position.y = 4.1 + Math.sin(elapsed * 2.2 + idx * Math.PI) * 0.1;
    });
    if (playerPos) {
      const gateDist = Math.hypot(playerPos.x, playerPos.z + 19.0);
      const signScale = gateDist <= 3.6 ? (1.06 + Math.sin(elapsed * 5.0) * 0.03) : 1.0;
      tu.gateSignMesh.scale.setScalar(signScale);
    }
    floatingIslands.forEach((isl) => {
      isl.position.y = isl.userData.baseY + Math.sin(elapsed * 0.65 + isl.userData.phase) * 0.55;
    });

    // Restored Central Blue Crystal Fountain animation
    fCrystal.rotation.y += dt * 0.85;
    fCrystal.position.y = 4.35 + Math.sin(elapsed * 2.0) * 0.22;
    fOrbit1.rotation.z -= dt * 1.25;
    fOrbit2.rotation.z += dt * 0.9;
    const ripScale = 1 + ((elapsed * 0.75) % 1) * 0.82;
    fWaterRipple.scale.setScalar(ripScale);
    fWaterRipple.material.opacity = Math.max(0, 0.62 * (1 - ((elapsed * 0.75) % 1)));

    // Skill Training Dojo crystal float
    skillCrystal.rotation.y += dt * 1.3;
    skillCrystal.position.y = 1.95 + Math.sin(elapsed * 2.6) * 0.12;
    skillHalo.rotation.z += dt * 1.6;

    // Central plaza corner crystals gentle float
    obeliskCrystals.forEach((cry, idx) => {
      cry.rotation.y += dt * 1.1;
      cry.position.y = 1.88 + Math.sin(elapsed * 2.4 + idx * 1.5) * 0.14;
    });

    // Forge hearth flame flicker (skip PointLight math when low/med light mode is active)
    hearthFlame.scale.setScalar(0.9 + Math.sin(elapsed * 16) * 0.14);
    if (forgeLight.visible) {
      forgeLight.intensity = 2.7 + Math.sin(elapsed * 14) * 0.45 + Math.cos(elapsed * 23) * 0.25;
    }

    // Party Board crest spin
    pbCrest.rotation.y += dt * 1.4;
    pbCrest.position.y = 3.92 + Math.sin(elapsed * 2.5) * 0.1;

    // Stationary NPC subtle breathing (idx 0 = partyNpc(0.24), 3 = guildNpc(0.32), 5/6 = inv/skillNpc(0.24))
    npcs.forEach((npc, idx) => {
      const baseY = idx === 3 ? 0.32 : (idx === 0 || idx === 5 || idx === 6 ? 0.24 : 0);
      npc.position.y = baseY + Math.sin(elapsed * 2.2 + idx * 1.1) * 0.03;
    });

    // Ultra-lightweight 3D Town Residents (5 GLB villagers with staggered 20Hz skeleton update)
    const setVillagerClip = (w, nextState) => {
      if (w.activeState === nextState) return;
      const prevAct = w.actions[w.activeState];
      const nextAct = w.actions[nextState];
      w.activeState = nextState;
      if (nextAct && nextAct !== prevAct) {
        nextAct.reset();
        nextAct.enabled = true;
        if (nextState === 'walk') nextAct.timeScale = w.walkRate || 1.0;
        if (prevAct) nextAct.crossFadeFrom(prevAct, 0.25, false);
        nextAct.play();
      }
    };

    for (let wi = 0; wi < walkers.length; wi++) {
      const w = walkers[wi];
      if (w.pauseTimer > 0) {
        w.pauseTimer -= dt;
        setVillagerClip(w, 'idle');
        if (w.pauseTimer <= 0) {
          w.walkTimer = w.fixedTiming ? (w.pauseEvery || 14) : (w.pauseEvery || 11) * (0.8 + Math.random() * 0.45);
          setVillagerClip(w, 'walk');
        }
      } else {
        w.walkTimer -= dt;
        setVillagerClip(w, 'walk');
        let targetRot = w.rotY;

        if (w.mode === 'orbit') {
          w.angle += w.angSpeed * dt;
          w.x = w.cx + Math.cos(w.angle) * w.radius;
          w.z = w.cz + Math.sin(w.angle) * w.radius;
          const dir = w.angSpeed >= 0 ? 1 : -1;
          targetRot = Math.atan2(-Math.sin(w.angle) * dir, Math.cos(w.angle) * dir);
        } else {
          const nextIdx = (w.wpIdx + 1) % w.waypoints.length;
          const tgt = w.waypoints[nextIdx];
          const dx = tgt[0] - w.x;
          const dz = tgt[1] - w.z;
          const dist = Math.hypot(dx, dz);
          const step = (w.moveSpeed || 1.2) * dt;
          if (dist <= step + 0.08) {
            w.x = tgt[0];
            w.z = tgt[1];
            w.wpIdx = nextIdx;
          } else {
            w.x += (dx / dist) * step;
            w.z += (dz / dist) * step;
            targetRot = Math.atan2(dx, dz);
          }
        }

        // Smooth shortest-arc turn
        let dRot = targetRot - w.rotY;
        while (dRot > Math.PI) dRot -= Math.PI * 2;
        while (dRot < -Math.PI) dRot += Math.PI * 2;
        w.rotY += dRot * Math.min(1, dt * 6.5);

        w.mesh.position.set(w.x, 0, w.z);
        w.mesh.rotation.y = w.rotY;

        if (w.walkTimer <= 0) {
          w.pauseTimer = w.fixedTiming ? (w.pauseDur || 3.0) : (w.pauseDur || 3.2) * (0.8 + Math.random() * 0.4);
          setVillagerClip(w, 'idle');
        }
      }

      // Staggered 15Hz skeleton mixer step (updates only 2~3 of 12 villagers per frame for cool mobile thermals!)
      w.animAccum += dt;
      if (w.animAccum >= 0.066) {
        w.mixer.update(w.animAccum);
        w.animAccum = 0;
      }
    }

    // Drifting sky & lower-deck clouds
    clouds.forEach((cl) => {
      cl.position.x += cl.userData.speed * dt;
      if (cl.position.x > 82) cl.position.x = -82;
    });

    // Floating holographic & golden motes
    motes.forEach((m) => {
      const u = m.userData;
      u.angle += u.speed * dt * (u.isTower ? 0.72 : 0.2);
      m.position.set(
        u.cx + Math.cos(u.angle) * u.r,
        u.baseY + Math.sin(elapsed * 1.9 + u.phase) * 0.48,
        u.cz + Math.sin(u.angle) * u.r
      );
      m.rotation.y += dt * 1.4;
    });

    if (playerPos) {
      playerFootRing.position.set(playerPos.x, 0.04, playerPos.z);
    }

    stations.forEach((st, idx) => {
      if (!st.ring) return;
      const dist = playerPos ? Math.hypot(playerPos.x - st.x, playerPos.z - st.z) : 99;
      const near = dist <= st.radius;
      const pulse = 1 + Math.sin(elapsed * (near ? 6.0 : 2.6) + idx) * (near ? 0.09 : 0.04);
      st.ring.scale.set(pulse, 1, pulse);
      st.ring.userData.outer.material.opacity = near ? 1.0 : 0.74;
      st.ring.userData.inner.material.opacity = near ? 0.34 : 0.14;
    });
  }

  function getNearestStation(playerPos) {
    if (!playerPos) return null;
    let best = null;
    let bestDist = Infinity;
    for (const st of stations) {
      const d = Math.hypot(playerPos.x - st.x, playerPos.z - st.z);
      if (d <= st.radius && d < bestDist) {
        best = st;
        bestDist = d;
      }
    }
    return best;
  }

  const dynamicPointLights = [fountainLight, towerGateLight, pbLight, forgeLight, shopLight, skillLight];
  function setDetailMode(highQuality) {
    const on = Boolean(highQuality);
    dynamicPointLights.forEach((lt) => {
      if (lt) lt.visible = on;
    });
    // Slightly brighten warm hemisphere ambient when PointLights are off so town stays vibrant
    warmHemi.intensity = on ? 0.62 : 0.85;
  }

  return {
    group,
    stations,
    setVisible(v) {
      const show = Boolean(v);
      group.visible = show;
      if (show) ensureVillagersLoaded();
    },
    setDetailMode,
    getNearestStation,
    clampTownPosition,
    update
  };
}
