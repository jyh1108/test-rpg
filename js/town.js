import * as THREE from 'three';

function enableShadow(obj, cast = true, receive = true) {
  obj.traverse((child) => {
    if (child.isMesh) {
      child.castShadow = cast;
      child.receiveShadow = receive;
    }
  });
  return obj;
}

// === PROCEDURAL HIGH-DETAIL TEXTURES ===
function createSkyDomeTexture() {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 256;
  const ctx = c.getContext('2d');

  const grad = ctx.createLinearGradient(0, 0, 0, 256);
  grad.addColorStop(0.0, '#1e63b8');
  grad.addColorStop(0.35, '#4da3e8');
  grad.addColorStop(0.62, '#9bd4f8');
  grad.addColorStop(0.82, '#e2f1fc');
  grad.addColorStop(1.0, '#fef3c7');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 256);

  // Soft golden afternoon sun halo
  const sunGrad = ctx.createRadialGradient(380, 96, 6, 380, 96, 84);
  sunGrad.addColorStop(0, 'rgba(255, 253, 232, 0.95)');
  sunGrad.addColorStop(0.28, 'rgba(254, 240, 180, 0.52)');
  sunGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');
  ctx.fillStyle = sunGrad;
  ctx.fillRect(280, 0, 220, 200);

  // Soft horizon cloud wisps
  ctx.fillStyle = 'rgba(255, 255, 255, 0.35)';
  for (let i = 0; i < 18; i++) {
    const cx = (i * 53 + 25) % 512;
    const cy = 115 + (i % 4) * 14;
    ctx.beginPath();
    ctx.ellipse(cx, cy, 38 + (i % 3) * 18, 9 + (i % 2) * 5, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createStonePlazaTexture() {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');

  // Mortar base
  ctx.fillStyle = '#6c7788';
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
      const hash = (r * 37 + (col + 5) * 53) % 29;
      const base = 166 + (hash - 14);
      const warm = ((r * 11 + col * 19) % 11) - 4;
      ctx.fillStyle = `rgb(${base + warm + 8}, ${base + warm + 4}, ${base + 2})`;
      ctx.fillRect(x + 2, y + 2, tw - 4, th - 4);

      // Stone surface speckles
      ctx.fillStyle = 'rgba(255,255,255,0.14)';
      ctx.fillRect(x + 3, y + 3, tw - 6, 4);
      ctx.fillStyle = 'rgba(15,23,42,0.16)';
      ctx.fillRect(x + 3, y + th - 6, tw - 6, 4);

      if (hash % 5 === 0) {
        ctx.fillStyle = 'rgba(74, 124, 89, 0.22)';
        ctx.fillRect(x + 1, y + th - 4, tw * 0.45, 3);
      }
    }
  }

  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(11, 11);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createTimberWallTexture(plaster = '#ede4d3', beam = '#5c3a21', withWindow = true) {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');

  // Stone lower foundation
  ctx.fillStyle = '#808a99';
  ctx.fillRect(0, 178, 256, 78);
  ctx.fillStyle = '#647080';
  for (let y = 182; y < 256; y += 22) {
    ctx.fillRect(0, y, 256, 2);
    for (let x = ((y / 22) % 2) * 24; x < 256; x += 48) {
      ctx.fillRect(x, y, 2, 22);
    }
  }

  // Warm plaster upper wall
  ctx.fillStyle = plaster;
  ctx.fillRect(0, 0, 256, 178);

  // Subtle plaster grain
  ctx.fillStyle = 'rgba(120, 80, 40, 0.06)';
  for (let i = 0; i < 60; i++) {
    ctx.fillRect((i * 43) % 256, (i * 29) % 175, 16, 8);
  }

  // Dark oak half-timber framing
  ctx.fillStyle = beam;
  ctx.fillRect(0, 0, 256, 14);
  ctx.fillRect(0, 168, 256, 14);
  ctx.fillRect(0, 0, 14, 182);
  ctx.fillRect(242, 0, 14, 182);
  ctx.fillRect(121, 0, 14, 182);

  // Diagonal Tudor braces
  ctx.strokeStyle = beam;
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.moveTo(14, 168); ctx.lineTo(121, 14);
  ctx.moveTo(242, 168); ctx.lineTo(135, 14);
  ctx.stroke();

  if (withWindow) {
    // Warm glowing leaded window
    ctx.fillStyle = '#3b2414';
    ctx.fillRect(86, 46, 84, 78);
    const wGrad = ctx.createLinearGradient(0, 52, 0, 118);
    wGrad.addColorStop(0, '#fef08a');
    wGrad.addColorStop(1, '#f59e0b');
    ctx.fillStyle = wGrad;
    ctx.fillRect(94, 54, 68, 62);

    ctx.fillStyle = '#3b2414';
    ctx.fillRect(126, 54, 5, 62);
    ctx.fillRect(94, 83, 68, 5);
    // Window sill
    ctx.fillStyle = '#475569';
    ctx.fillRect(80, 122, 96, 8);
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createRoofTileTexture(baseHex = '#b44324', darkHex = '#7c2814') {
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
      ctx.strokeStyle = 'rgba(0,0,0,0.22)';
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
    ctx.fillStyle = y % 64 === 0 ? '#855029' : '#734321';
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
  ctx.fillStyle = 'rgba(0,0,0,0.18)';
  ctx.fillRect(0, 114, 256, 14);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// === REUSABLE DETAILED PROPS ===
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
      new THREE.BoxGeometry(0.52, 0.78, 0.06),
      new THREE.MeshStandardMaterial({ color: capeColor, roughness: 0.75 })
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

function createInteractRing(x, z, radius = 1.45, color = 0xfbbf24) {
  const ringGroup = new THREE.Group();
  ringGroup.position.set(x, 0.045, z);

  const outer = new THREE.Mesh(
    new THREE.RingGeometry(radius - 0.15, radius, 40),
    new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.86, side: THREE.DoubleSide })
  );
  outer.rotation.x = -Math.PI / 2;
  ringGroup.add(outer);

  const inner = new THREE.Mesh(
    new THREE.CircleGeometry(radius - 0.16, 36),
    new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.14, side: THREE.DoubleSide })
  );
  inner.rotation.x = -Math.PI / 2;
  ringGroup.add(inner);

  ringGroup.userData = { outer, inner, baseColor: color };
  return ringGroup;
}

function createTree(x, z, scale = 1) {
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  g.scale.setScalar(scale);

  const trunk = new THREE.Mesh(
    new THREE.CylinderGeometry(0.22, 0.36, 1.9, 8),
    new THREE.MeshStandardMaterial({ color: 0x5c3820, roughness: 0.92 })
  );
  trunk.position.y = 0.95;
  g.add(trunk);

  const foliage = [
    { x: 0, y: 2.3, z: 0, r: 1.32, c: 0x2d7a4d },
    { x: -0.65, y: 2.05, z: 0.35, r: 0.92, c: 0x38985f },
    { x: 0.65, y: 2.15, z: -0.25, r: 0.96, c: 0x256940 },
    { x: 0.1, y: 3.15, z: 0.1, r: 0.98, c: 0x43a86b },
    { x: 0, y: 3.85, z: 0, r: 0.62, c: 0x56bc7d }
  ];
  foliage.forEach((f) => {
    const crown = new THREE.Mesh(
      new THREE.DodecahedronGeometry(f.r, 1),
      new THREE.MeshStandardMaterial({ color: f.c, roughness: 0.82 })
    );
    crown.position.set(f.x, f.y, f.z);
    g.add(crown);
  });

  return enableShadow(g, true, true);
}

function createFlowerPlanter(x, z, width = 2.0, depth = 0.85) {
  const g = new THREE.Group();
  g.position.set(x, 0, z);

  const box = new THREE.Mesh(
    new THREE.BoxGeometry(width, 0.45, depth),
    new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.85 })
  );
  box.position.y = 0.225;
  g.add(box);

  const soil = new THREE.Mesh(
    new THREE.BoxGeometry(width - 0.18, 0.1, depth - 0.18),
    new THREE.MeshStandardMaterial({ color: 0x3f2a1d, roughness: 0.95 })
  );
  soil.position.y = 0.44;
  g.add(soil);

  const flowerColors = [0xf43f5e, 0xfbbf24, 0xfb7185, 0xa78bfa, 0x38bdf8];
  const count = Math.max(4, Math.floor(width * 3));
  for (let i = 0; i < count; i++) {
    const fx = -width * 0.38 + (i / Math.max(1, count - 1)) * (width * 0.76);
    const fz = ((i % 2) * 2 - 1) * (depth * 0.18);
    const bush = new THREE.Mesh(
      new THREE.DodecahedronGeometry(0.18, 0),
      new THREE.MeshStandardMaterial({ color: 0x2f855a, roughness: 0.85 })
    );
    bush.position.set(fx, 0.56, fz);
    g.add(bush);
    const bloom = new THREE.Mesh(
      new THREE.SphereGeometry(0.085, 6, 6),
      new THREE.MeshBasicMaterial({ color: flowerColors[i % flowerColors.length] })
    );
    bloom.position.set(fx, 0.7, fz);
    g.add(bloom);
  }
  return enableShadow(g, true, true);
}

function createLampPost(x, z) {
  const g = new THREE.Group();
  g.position.set(x, 0, z);

  const base = new THREE.Mesh(
    new THREE.CylinderGeometry(0.2, 0.32, 0.55, 8),
    new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.7 })
  );
  base.position.y = 0.275;
  g.add(base);

  const pole = new THREE.Mesh(
    new THREE.CylinderGeometry(0.075, 0.11, 3.25, 8),
    new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.45, roughness: 0.45 })
  );
  pole.position.y = 2.0;
  g.add(pole);

  const lantern = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.26, 0),
    new THREE.MeshBasicMaterial({ color: 0xfef08a })
  );
  lantern.position.y = 3.72;
  g.add(lantern);

  const halo = new THREE.Mesh(
    new THREE.SphereGeometry(0.45, 10, 10),
    new THREE.MeshBasicMaterial({ color: 0xfde047, transparent: true, opacity: 0.22 })
  );
  halo.position.y = 3.72;
  g.add(halo);

  const cap = new THREE.Mesh(
    new THREE.ConeGeometry(0.35, 0.28, 6),
    new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.6 })
  );
  cap.position.y = 4.06;
  g.add(cap);

  return enableShadow(g, true, false);
}

function createBannerPole(x, z, color = 0x2563eb) {
  const g = new THREE.Group();
  g.position.set(x, 0, z);

  const pole = new THREE.Mesh(
    new THREE.CylinderGeometry(0.06, 0.085, 4.1, 8),
    new THREE.MeshStandardMaterial({ color: 0x475569, metalness: 0.55, roughness: 0.4 })
  );
  pole.position.y = 2.05;
  g.add(pole);

  const finial = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.14, 0),
    new THREE.MeshStandardMaterial({ color: 0xfbbf24, metalness: 0.7, roughness: 0.3 })
  );
  finial.position.y = 4.2;
  g.add(finial);

  const bar = new THREE.Mesh(
    new THREE.CylinderGeometry(0.04, 0.04, 1.06, 6),
    new THREE.MeshStandardMaterial({ color: 0xd97706, metalness: 0.6, roughness: 0.35 })
  );
  bar.rotation.z = Math.PI / 2;
  bar.position.set(0, 3.65, 0.09);
  g.add(bar);

  const cloth = new THREE.Mesh(
    new THREE.BoxGeometry(0.86, 1.72, 0.05),
    new THREE.MeshStandardMaterial({ color, roughness: 0.68 })
  );
  cloth.position.set(0, 2.78, 0.11);
  g.add(cloth);

  const emblemV = new THREE.Mesh(
    new THREE.BoxGeometry(0.13, 0.78, 0.07),
    new THREE.MeshBasicMaterial({ color: 0xe0f2fe })
  );
  emblemV.position.set(0, 2.84, 0.12);
  g.add(emblemV);

  const emblemH = new THREE.Mesh(
    new THREE.BoxGeometry(0.48, 0.13, 0.07),
    new THREE.MeshBasicMaterial({ color: 0xe0f2fe })
  );
  emblemH.position.set(0, 3.0, 0.12);
  g.add(emblemH);

  return enableShadow(g, true, false);
}

function createBarrelAndCrates(x, z, woodMat) {
  const g = new THREE.Group();
  g.position.set(x, 0, z);

  const crate = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.82, 0.82), woodMat);
  crate.position.set(0, 0.41, 0);
  g.add(crate);

  const barrel = new THREE.Mesh(
    new THREE.CylinderGeometry(0.32, 0.36, 0.88, 10),
    woodMat
  );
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

function createDecorativeHouse(x, z, rotY, wallMat, roofMat, scale = 1) {
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  g.rotation.y = rotY;
  g.scale.setScalar(scale);

  const body = new THREE.Mesh(new THREE.BoxGeometry(5.6, 4.4, 4.8), wallMat);
  body.position.y = 2.2;
  g.add(body);

  // Second story overhang
  const upper = new THREE.Mesh(new THREE.BoxGeometry(6.0, 2.4, 5.2), wallMat);
  upper.position.y = 5.4;
  g.add(upper);

  // Pitched prism roof
  const roof = new THREE.Mesh(new THREE.ConeGeometry(4.6, 2.9, 4), roofMat);
  roof.rotation.y = Math.PI / 4;
  roof.position.y = 8.0;
  g.add(roof);

  return enableShadow(g, true, true);
}

function createFluffyCloud(x, y, z, scale = 1) {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  g.scale.setScalar(scale);
  const mat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.84 });
  [
    [0, 0, 0, 2.2],
    [-2.0, -0.35, 0.2, 1.55],
    [2.05, -0.25, -0.1, 1.7],
    [0.6, 0.6, 0.3, 1.4]
  ].forEach(([cx, cy, cz, r]) => {
    const puff = new THREE.Mesh(new THREE.SphereGeometry(r, 10, 8), mat);
    puff.position.set(cx, cy, cz);
    puff.scale.set(1.25, 0.72, 0.9);
    g.add(puff);
  });
  return g;
}

// === MAIN TOWN WORLD FACTORY ===
export function createTownWorld(scene) {
  const group = new THREE.Group();
  group.visible = false;
  scene.add(group);

  const colliders = [];
  const npcs = [];
  const stations = [];
  const walkers = [];
  const clouds = [];

  // Shared high-detail procedural materials
  const stoneTex = createStonePlazaTexture();
  const timberCreamMat = new THREE.MeshStandardMaterial({
    map: createTimberWallTexture('#eee5d4', '#5c3a21', true),
    roughness: 0.84
  });
  const timberWarmMat = new THREE.MeshStandardMaterial({
    map: createTimberWallTexture('#e8d9c0', '#4a2e18', true),
    roughness: 0.86
  });
  const timberPlainMat = new THREE.MeshStandardMaterial({
    map: createTimberWallTexture('#e5dccb', '#52341c', false),
    roughness: 0.88
  });
  const roofTerraMat = new THREE.MeshStandardMaterial({
    map: createRoofTileTexture('#be4b28', '#8a2d15'),
    roughness: 0.74
  });
  const roofSlateMat = new THREE.MeshStandardMaterial({
    map: createRoofTileTexture('#3f5878', '#293b54'),
    roughness: 0.72
  });
  const woodMat = new THREE.MeshStandardMaterial({
    map: createWoodPlankTexture(),
    roughness: 0.82
  });

  // 0. Gradient Sky Dome + Drifting Clouds
  const skyDome = new THREE.Mesh(
    new THREE.SphereGeometry(145, 24, 16),
    new THREE.MeshBasicMaterial({ map: createSkyDomeTexture(), side: THREE.BackSide, fog: false })
  );
  group.add(skyDome);

  [
    [-34, 28, -42, 1.8], [18, 31, -55, 2.2], [46, 26, -24, 1.5],
    [-48, 29, 14, 1.7], [30, 32, 34, 1.9], [-8, 34, 48, 1.6]
  ].forEach(([cx, cy, cz, sc], idx) => {
    const cl = createFluffyCloud(cx, cy, cz, sc);
    cl.userData = { speed: 0.45 + (idx % 3) * 0.25 };
    group.add(cl);
    clouds.push(cl);
  });

  // 1. Cobblestone Plaza Ground & Scenic Grasslands
  const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(66, 66),
    new THREE.MeshStandardMaterial({ map: stoneTex, roughness: 0.88, metalness: 0.04 })
  );
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  group.add(ground);

  const meadow = new THREE.Mesh(
    new THREE.PlaneGeometry(240, 240),
    new THREE.MeshStandardMaterial({ color: 0x458952, roughness: 0.95 })
  );
  meadow.rotation.x = -Math.PI / 2;
  meadow.position.y = -0.06;
  meadow.receiveShadow = true;
  group.add(meadow);

  // Decorative Central Compass Stone Mosaic
  const plazaRingOuter = new THREE.Mesh(
    new THREE.RingGeometry(5.6, 6.25, 48),
    new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.82 })
  );
  plazaRingOuter.rotation.x = -Math.PI / 2;
  plazaRingOuter.position.set(0, 0.015, -5.8);
  plazaRingOuter.receiveShadow = true;
  group.add(plazaRingOuter);

  const plazaCarpetNS = new THREE.Mesh(
    new THREE.PlaneGeometry(3.4, 16),
    new THREE.MeshStandardMaterial({ color: 0x7a8799, roughness: 0.85 })
  );
  plazaCarpetNS.rotation.x = -Math.PI / 2;
  plazaCarpetNS.position.set(0, 0.012, 3.0);
  plazaCarpetNS.receiveShadow = true;
  group.add(plazaCarpetNS);

  // Warm ambient bounce light specifically for the town
  const warmHemi = new THREE.HemisphereLight(0xf0f9ff, 0x9c8266, 0.55);
  group.add(warmHemi);

  // 2. Central Landmark: Grand Aincrad Blue Teleport Crystal Fountain (0, -5.8)
  const fountainGroup = new THREE.Group();
  fountainGroup.position.set(0, 0, -5.8);
  group.add(fountainGroup);

  const stepBase = new THREE.Mesh(
    new THREE.CylinderGeometry(3.45, 3.7, 0.24, 24),
    new THREE.MeshStandardMaterial({ color: 0xb0bac8, roughness: 0.82 })
  );
  stepBase.position.y = 0.12;
  fountainGroup.add(stepBase);

  const basinOuter = new THREE.Mesh(
    new THREE.CylinderGeometry(2.85, 3.1, 0.72, 24),
    new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.78 })
  );
  basinOuter.position.y = 0.48;
  fountainGroup.add(basinOuter);

  const waterMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(2.52, 2.52, 0.64, 24),
    new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      emissive: 0x0284c7,
      emissiveIntensity: 0.5,
      roughness: 0.14,
      metalness: 0.25
    })
  );
  waterMesh.position.y = 0.48;
  fountainGroup.add(waterMesh);

  const waterRipple = new THREE.Mesh(
    new THREE.RingGeometry(1.1, 1.32, 32),
    new THREE.MeshBasicMaterial({ color: 0xe0f2fe, transparent: true, opacity: 0.6, side: THREE.DoubleSide })
  );
  waterRipple.rotation.x = -Math.PI / 2;
  waterRipple.position.y = 0.82;
  fountainGroup.add(waterRipple);

  // 4 Stone Corner Arch Pillars around the crystal
  const pillarMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.74 });
  for (let i = 0; i < 4; i++) {
    const ang = (i * Math.PI) / 2 + Math.PI / 4;
    const sp = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.28, 3.3, 8), pillarMat);
    sp.position.set(Math.cos(ang) * 1.9, 1.85, Math.sin(ang) * 1.9);
    fountainGroup.add(sp);
  }

  const centralPedestal = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 1.35, 2.1, 12), pillarMat);
  centralPedestal.position.y = 1.35;
  fountainGroup.add(centralPedestal);

  const crystal = new THREE.Mesh(
    new THREE.OctahedronGeometry(1.52, 0),
    new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      emissive: 0x0ea5e9,
      emissiveIntensity: 0.92,
      roughness: 0.1,
      metalness: 0.35
    })
  );
  crystal.scale.set(0.72, 1.82, 0.72);
  crystal.position.y = 4.95;
  fountainGroup.add(crystal);

  const crystalOrbit1 = new THREE.Mesh(
    new THREE.TorusGeometry(2.15, 0.06, 10, 44),
    new THREE.MeshBasicMaterial({ color: 0x7dd3fc, transparent: true, opacity: 0.85 })
  );
  crystalOrbit1.rotation.x = Math.PI / 2.25;
  crystalOrbit1.position.y = 4.7;
  fountainGroup.add(crystalOrbit1);

  const crystalOrbit2 = new THREE.Mesh(
    new THREE.TorusGeometry(2.55, 0.04, 8, 44),
    new THREE.MeshBasicMaterial({ color: 0xbae6fd, transparent: true, opacity: 0.65 })
  );
  crystalOrbit2.rotation.x = Math.PI / 2.6;
  crystalOrbit2.rotation.y = 0.5;
  crystalOrbit2.position.y = 4.4;
  fountainGroup.add(crystalOrbit2);

  enableShadow(fountainGroup, true, true);

  const crystalLight = new THREE.PointLight(0x38bdf8, 2.6, 17);
  crystalLight.position.set(0, 5.2, -5.8);
  group.add(crystalLight);

  colliders.push({ x: 0, z: -5.8, hw: 3.1, hd: 3.1 });
  const portalRing = createInteractRing(0, -1.65, 1.65, 0x38bdf8);
  group.add(portalRing);
  stations.push({
    id: 'tower',
    label: '층 공략 게이트',
    icon: '⚔️',
    actionText: '던전 · 보스 출격',
    x: 0,
    z: -1.65,
    theme: 'tower',
    labelX: 0,
    labelY: 6.1,
    labelZ: -5.8,
    radius: 2.55,
    ring: portalRing
  });

  // 3. Left Structure: Blacksmith Forge (-10.4, -1.2)
  const forgeGroup = new THREE.Group();
  forgeGroup.position.set(-10.4, 0, -1.2);
  group.add(forgeGroup);

  const forgeBody = new THREE.Mesh(new THREE.BoxGeometry(4.8, 3.6, 5.8), timberWarmMat);
  forgeBody.position.set(-0.7, 1.8, 0);
  forgeGroup.add(forgeBody);

  // Sloped terracotta tiled roof + porch awning
  const forgeRoof = new THREE.Mesh(new THREE.BoxGeometry(6.6, 0.42, 6.6), roofTerraMat);
  forgeRoof.position.set(0.25, 3.85, 0);
  forgeRoof.rotation.z = -0.24;
  forgeGroup.add(forgeRoof);

  // Wooden support beams for open smithy porch
  [-2.5, 2.5].forEach((pz) => {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.26, 3.3, 0.26), woodMat);
    post.position.set(2.4, 1.65, pz);
    forgeGroup.add(post);
  });

  // Stone Chimney
  const chimney = new THREE.Mesh(
    new THREE.BoxGeometry(1.25, 2.9, 1.25),
    new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.9 })
  );
  chimney.position.set(-1.6, 5.1, -1.7);
  forgeGroup.add(chimney);

  // Hearth Stone Arch & Glowing Fire
  const hearthBox = new THREE.Mesh(
    new THREE.BoxGeometry(1.1, 1.8, 2.0),
    new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.9 })
  );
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

  // Anvil + Hammer on stone stump
  const anvilStump = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.42, 0.52, 10), woodMat);
  anvilStump.position.set(3.0, 0.26, 1.35);
  forgeGroup.add(anvilStump);
  const anvil = new THREE.Mesh(
    new THREE.BoxGeometry(0.88, 0.42, 0.48),
    new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.78, roughness: 0.28 })
  );
  anvil.position.set(3.0, 0.68, 1.35);
  forgeGroup.add(anvil);

  // Weapon Display Rack next to Forge
  const rackFrame = new THREE.Mesh(new THREE.BoxGeometry(0.22, 1.5, 1.4), woodMat);
  rackFrame.position.set(2.45, 0.75, -2.55);
  forgeGroup.add(rackFrame);
  [-0.35, 0.35].forEach((sz) => {
    const blade = new THREE.Mesh(
      new THREE.BoxGeometry(0.08, 1.15, 0.16),
      new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.85, roughness: 0.2 })
    );
    blade.position.set(2.6, 0.92, -2.55 + sz);
    forgeGroup.add(blade);
  });

  enableShadow(forgeGroup, true, true);

  const smithNpc = createNpcMesh({ tunicColor: 0x475569, apronColor: 0x7c2d12, hairColor: 0x1e293b });
  smithNpc.position.set(1.15, 0, 0.9);
  smithNpc.rotation.y = Math.PI / 2;
  forgeGroup.add(smithNpc);
  npcs.push(smithNpc);

  const forgeLight = new THREE.PointLight(0xf97316, 3.0, 12);
  forgeLight.position.set(-8.2, 2.1, -2.6);
  group.add(forgeLight);

  group.add(createBarrelAndCrates(-8.4, 2.6, woodMat));

  colliders.push({ x: -10.0, z: -1.2, hw: 3.3, hd: 3.1 });
  const forgeRing = createInteractRing(-5.8, -0.8, 1.5, 0xf97316);
  group.add(forgeRing);
  stations.push({
    id: 'forge',
    label: '대장장이',
    icon: '🔨',
    actionText: '장비 강화 · 제작',
    x: -5.8,
    z: -0.8,
    theme: 'forge',
    labelX: -9.1,
    labelY: 2.75,
    labelZ: -0.3,
    radius: 2.5,
    ring: forgeRing
  });

  // 4. Right Structure: General & Pet Shop (10.4, -1.2)
  const shopGroup = new THREE.Group();
  shopGroup.position.set(10.4, 0, -1.2);
  group.add(shopGroup);

  const shopBody = new THREE.Mesh(new THREE.BoxGeometry(4.8, 3.8, 5.8), timberCreamMat);
  shopBody.position.set(0.7, 1.9, 0);
  shopGroup.add(shopBody);

  const shopUpper = new THREE.Mesh(new THREE.BoxGeometry(5.1, 2.1, 6.0), timberCreamMat);
  shopUpper.position.set(0.7, 4.75, 0);
  shopGroup.add(shopUpper);

  const shopRoof = new THREE.Mesh(new THREE.ConeGeometry(4.5, 2.5, 4), roofSlateMat);
  shopRoof.rotation.y = Math.PI / 4;
  shopRoof.position.set(0.7, 7.0, 0);
  shopGroup.add(shopRoof);

  // Blue-and-white striped awning + wooden posts
  const awningTex = createAwningTexture('#1d4ed8', '#f8fafc');
  const awning = new THREE.Mesh(
    new THREE.BoxGeometry(2.6, 0.16, 5.5),
    new THREE.MeshStandardMaterial({ map: awningTex, roughness: 0.62 })
  );
  awning.position.set(-2.3, 2.85, 0);
  awning.rotation.z = 0.28;
  shopGroup.add(awning);

  [-2.5, 2.5].forEach((pz) => {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.22, 2.6, 0.22), woodMat);
    post.position.set(-3.3, 1.3, pz);
    shopGroup.add(post);
  });

  const shopCounter = new THREE.Mesh(new THREE.BoxGeometry(1.25, 1.08, 4.9), woodMat);
  shopCounter.position.set(-2.2, 0.54, 0);
  shopGroup.add(shopCounter);

  // Potions, Ruby Gem & Gift Box on shop counter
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

  const shopNpc = createNpcMesh({ tunicColor: 0x1d4ed8, apronColor: 0xf8fafc, hairColor: 0x5c3a21 });
  shopNpc.position.set(-1.1, 0, 0.1);
  shopNpc.rotation.y = -Math.PI / 2;
  shopGroup.add(shopNpc);
  npcs.push(shopNpc);

  const shopLight = new THREE.PointLight(0xfde68a, 1.8, 10);
  shopLight.position.set(7.6, 2.5, -1.2);
  group.add(shopLight);

  group.add(createBarrelAndCrates(8.4, 2.5, woodMat));

  colliders.push({ x: 10.0, z: -1.2, hw: 3.3, hd: 3.1 });
  const shopRing = createInteractRing(5.8, -0.8, 1.5, 0xfbbf24);
  group.add(shopRing);
  stations.push({
    id: 'shop',
    label: '상점',
    icon: '🏪',
    actionText: '포션 · 펫 소환',
    x: 5.8,
    z: -0.8,
    theme: 'shop',
    labelX: 9.2,
    labelY: 2.75,
    labelZ: -1.1,
    radius: 2.5,
    ring: shopRing
  });

  // 5. North-West: Grand Guild Hall (-7.6, -10.2)
  const guildGroup = new THREE.Group();
  guildGroup.position.set(-7.6, 0, -10.2);
  group.add(guildGroup);

  const guildSteps = new THREE.Mesh(
    new THREE.BoxGeometry(4.2, 0.32, 1.6),
    new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.85 })
  );
  guildSteps.position.set(0, 0.16, 1.9);
  guildGroup.add(guildSteps);

  const guildBody = new THREE.Mesh(
    new THREE.BoxGeometry(5.2, 4.2, 3.6),
    new THREE.MeshStandardMaterial({ color: 0x312e81, roughness: 0.68 })
  );
  guildBody.position.y = 2.1;
  guildGroup.add(guildBody);

  // Twin golden entrance columns
  [-1.35, 1.35].forEach((px) => {
    const col = new THREE.Mesh(
      new THREE.CylinderGeometry(0.22, 0.26, 3.8, 10),
      new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.65 })
    );
    col.position.set(px, 1.9, 1.9);
    guildGroup.add(col);
  });

  const guildRoof = new THREE.Mesh(new THREE.ConeGeometry(4.2, 2.4, 4), roofSlateMat);
  guildRoof.rotation.y = Math.PI / 4;
  guildRoof.position.y = 5.4;
  guildGroup.add(guildRoof);

  const guildCrest = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.55, 0),
    new THREE.MeshStandardMaterial({ color: 0xfbbf24, emissive: 0xd97706, emissiveIntensity: 0.4, metalness: 0.7, roughness: 0.25 })
  );
  guildCrest.position.set(0, 3.55, 1.88);
  guildGroup.add(guildCrest);

  enableShadow(guildGroup, true, true);

  const guildNpc = createNpcMesh({ tunicColor: 0x4338ca, apronColor: 0xfde047, hairColor: 0xfef3c7, capeColor: 0x312e81 });
  guildNpc.position.set(0, 0.32, 2.35);
  guildGroup.add(guildNpc);
  npcs.push(guildNpc);

  colliders.push({ x: -7.6, z: -10.0, hw: 2.8, hd: 2.2 });
  const guildRing = createInteractRing(-7.2, -6.5, 1.4, 0x818cf8);
  group.add(guildRing);
  stations.push({
    id: 'guild',
    label: '길드 관리인',
    icon: '🏰',
    actionText: '길드 · 출석 · 미션',
    x: -7.2,
    z: -6.5,
    theme: 'guild',
    labelX: -7.6,
    labelY: 2.95,
    labelZ: -7.8,
    radius: 2.45,
    ring: guildRing
  });

  // 6. North-East: Covered Quest Notice Board Gazebo (7.6, -10.2)
  const questGroup = new THREE.Group();
  questGroup.position.set(7.6, 0, -10.2);
  group.add(questGroup);

  const boardBack = new THREE.Mesh(new THREE.BoxGeometry(3.8, 2.3, 0.26), woodMat);
  boardBack.position.y = 2.0;
  questGroup.add(boardBack);

  const boardRoof = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.28, 1.6), roofTerraMat);
  boardRoof.position.set(0, 3.35, 0.15);
  boardRoof.rotation.x = 0.22;
  questGroup.add(boardRoof);

  [-1.75, 1.75].forEach((px) => {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.24, 3.35, 0.24), woodMat);
    post.position.set(px, 1.675, 0);
    questGroup.add(post);
  });

  // Colorful Quest Flyers & Gold Seals
  [
    [-1.15, 2.15, 0xfef3c7], [-0.35, 1.85, 0xfecaca],
    [0.42, 2.2, 0xbae6fd], [1.18, 1.9, 0xfef08a]
  ].forEach(([fx, fy, cHex]) => {
    const paper = new THREE.Mesh(
      new THREE.PlaneGeometry(0.65, 0.82),
      new THREE.MeshBasicMaterial({ color: cHex })
    );
    paper.position.set(fx, fy, 0.15);
    questGroup.add(paper);
  });

  enableShadow(questGroup, true, true);

  const questNpc = createNpcMesh({ tunicColor: 0x0f766e, apronColor: 0xfef3c7, hairColor: 0x1e293b });
  questNpc.position.set(0, 0, 1.65);
  questGroup.add(questNpc);
  npcs.push(questNpc);

  colliders.push({ x: 7.6, z: -10.0, hw: 2.2, hd: 1.4 });
  const questRing = createInteractRing(7.2, -6.5, 1.4, 0x34d399);
  group.add(questRing);
  stations.push({
    id: 'quest',
    label: '퀘스트 게시판',
    icon: '📋',
    actionText: '퀘스트 확인 · 보상',
    x: 7.2,
    z: -6.5,
    theme: 'quest',
    labelX: 7.6,
    labelY: 3.05,
    labelZ: -8.4,
    radius: 2.45,
    ring: questRing
  });

  // 7. South-West & South-East Future Zones: Arena & Auction House (Coming Soon)
  const arenaGate = new THREE.Group();
  arenaGate.position.set(-10.2, 0, 6.4);
  group.add(arenaGate);
  [-1.25, 1.25].forEach((px) => {
    const p = new THREE.Mesh(
      new THREE.BoxGeometry(0.75, 3.6, 0.75),
      new THREE.MeshStandardMaterial({ color: 0x7f1d1d, roughness: 0.76 })
    );
    p.position.set(0, 1.8, px);
    arenaGate.add(p);
  });
  const arenaArch = new THREE.Mesh(
    new THREE.BoxGeometry(0.9, 0.65, 3.4),
    new THREE.MeshStandardMaterial({ color: 0x991b1b, roughness: 0.7 })
  );
  arenaArch.position.y = 3.7;
  arenaGate.add(arenaArch);
  enableShadow(arenaGate, true, true);

  colliders.push({ x: -10.2, z: 6.4, hw: 1.2, hd: 2.0 });
  const arenaRing = createInteractRing(-7.2, 6.4, 1.35, 0xf43f5e);
  group.add(arenaRing);
  stations.push({
    id: 'arena',
    label: '결투장 (준비중)',
    icon: '⚔️',
    actionText: 'PvP 결투장 (준비중)',
    comingSoon: true,
    x: -7.2,
    z: 6.4,
    theme: 'soon',
    labelX: -9.8,
    labelY: 4.1,
    labelZ: 6.4,
    radius: 2.35,
    ring: arenaRing
  });

  const marketBooth = new THREE.Group();
  marketBooth.position.set(10.2, 0, 6.4);
  group.add(marketBooth);
  const marketBase = new THREE.Mesh(new THREE.BoxGeometry(1.6, 1.1, 3.4), woodMat);
  marketBase.position.y = 0.55;
  marketBooth.add(marketBase);
  const marketCanopy = new THREE.Mesh(
    new THREE.BoxGeometry(2.4, 0.18, 3.8),
    new THREE.MeshStandardMaterial({ map: createAwningTexture('#059669', '#fef9c3'), roughness: 0.65 })
  );
  marketCanopy.position.y = 2.75;
  marketBooth.add(marketCanopy);
  [-1.5, 1.5].forEach((mz) => {
    const mp = new THREE.Mesh(new THREE.BoxGeometry(0.18, 2.7, 0.18), woodMat);
    mp.position.set(0, 1.35, mz);
    marketBooth.add(mp);
  });
  enableShadow(marketBooth, true, true);

  colliders.push({ x: 10.2, z: 6.4, hw: 1.4, hd: 2.0 });
  const marketRing = createInteractRing(7.2, 6.4, 1.35, 0x10b981);
  group.add(marketRing);
  stations.push({
    id: 'market',
    label: '거래소 (준비중)',
    icon: '⚖️',
    actionText: '유저 거래소 (준비중)',
    comingSoon: true,
    x: 7.2,
    z: 6.4,
    theme: 'soon',
    labelX: 9.8,
    labelY: 3.2,
    labelZ: 6.4,
    radius: 2.35,
    ring: marketRing
  });

  // 8. Surrounding Medieval Townhouses & 360° Horizon Backdrop (So rotating the camera looks awesome everywhere!)
  [
    [-19.5, -11.5, Math.PI * 0.25, timberCreamMat, roofTerraMat, 1.15],
    [19.5, -11.5, -Math.PI * 0.25, timberWarmMat, roofSlateMat, 1.15],
    [-20.5, 2.5, Math.PI * 0.5, timberPlainMat, roofSlateMat, 1.1],
    [20.5, 2.5, -Math.PI * 0.5, timberCreamMat, roofTerraMat, 1.1],
    [-17.5, 16.5, Math.PI * 0.8, timberWarmMat, roofTerraMat, 1.05],
    [17.5, 16.5, -Math.PI * 0.8, timberCreamMat, roofSlateMat, 1.05],
    [-8.5, 21.0, Math.PI, timberPlainMat, roofTerraMat, 1.0],
    [8.5, 21.0, Math.PI, timberCreamMat, roofSlateMat, 1.0]
  ].forEach(([hx, hz, ry, wm, rm, sc]) => {
    group.add(createDecorativeHouse(hx, hz, ry, wm, rm, sc));
  });

  // Streetlamps, Royal Blue Banners, Trees & Flower Planters
  [
    [-4.8, 3.6], [4.8, 3.6],
    [-4.6, -10.2], [4.6, -10.2],
    [-4.8, 10.6], [4.8, 10.6]
  ].forEach(([lx, lz]) => group.add(createLampPost(lx, lz)));

  [
    [-3.8, -3.2], [3.8, -3.2],
    [-3.8, -8.5], [3.8, -8.5]
  ].forEach(([bx, bz]) => group.add(createBannerPole(bx, bz, 0x2563eb)));

  [
    [-14.2, -7.8, 1.2], [14.2, -7.8, 1.2],
    [-14.6, 3.2, 1.05], [14.6, 3.2, 1.05],
    [-13.5, -14.5, 1.3], [13.5, -14.5, 1.3],
    [-13.8, 11.8, 1.15], [13.8, 11.8, 1.15],
    [0, 21.5, 1.35]
  ].forEach(([tx, tz, sc]) => group.add(createTree(tx, tz, sc)));

  [
    [-6.6, 10.9, 3.2, 0.85], [6.6, 10.9, 3.2, 0.85],
    [-3.8, -1.0, 1.6, 0.75], [3.8, -1.0, 1.6, 0.75]
  ].forEach(([fx, fz, fw, fd]) => group.add(createFlowerPlanter(fx, fz, fw, fd)));

  // South Foreground Stone & Wood Terrace Railings (Leave central arch open)
  const fenceMat = new THREE.MeshStandardMaterial({ color: 0xa0aec0, roughness: 0.84 });
  [-9.0, 9.0].forEach((fx) => {
    const lowWall = new THREE.Mesh(new THREE.BoxGeometry(9.2, 0.8, 0.6), fenceMat);
    lowWall.position.set(fx, 0.4, 12.2);
    const topRail = new THREE.Mesh(new THREE.BoxGeometry(9.2, 0.16, 0.22), woodMat);
    topRail.position.set(fx, 1.32, 12.2);
    group.add(enableShadow(lowWall, true, true));
    group.add(enableShadow(topRail, true, true));
  });

  // Grand Background Aincrad Citadel Skyline (North, z = -30)
  const castleMat = new THREE.MeshStandardMaterial({ color: 0xdbe4f0, roughness: 0.82 });
  const roofBlueMat = new THREE.MeshStandardMaterial({ color: 0x2563eb, roughness: 0.62 });
  const backWall = new THREE.Mesh(new THREE.BoxGeometry(58, 9.0, 3.2), castleMat);
  backWall.position.set(0, 4.5, -29);
  group.add(backWall);

  [
    [-22, 16, 3.0], [-11, 20, 3.4], [0, 26, 4.2], [11, 20, 3.4], [22, 16, 3.0]
  ].forEach(([tx, h, r]) => {
    const tower = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.86, r, h, 12), castleMat);
    tower.position.set(tx, h / 2, -31.5);
    group.add(tower);
    const spire = new THREE.Mesh(new THREE.ConeGeometry(r * 1.15, h * 0.36, 12), roofBlueMat);
    spire.position.set(tx, h + h * 0.18, -31.5);
    group.add(spire);
  });

  // Distant Rolling Fantasy Hills around the perimeter
  const hillMat = new THREE.MeshStandardMaterial({ color: 0x4b7f60, roughness: 0.95 });
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    const dist = 62 + (i % 3) * 14;
    const hill = new THREE.Mesh(new THREE.ConeGeometry(24 + (i % 3) * 8, 16 + (i % 4) * 5, 7), hillMat);
    hill.position.set(Math.cos(a) * dist, 6, Math.sin(a) * dist);
    group.add(hill);
  }

  // 9. Living Town Villagers (3 Strolling Adventurers around the Fountain)
  [
    { angle: 0.4, radius: 5.2, speed: 0.24, tunic: 0x3b82f6, hair: 0x4a2e18, cape: 0x1d4ed8 },
    { angle: 2.6, radius: 6.1, speed: -0.19, tunic: 0x10b981, hair: 0x1e293b, cape: null },
    { angle: 4.5, radius: 5.6, speed: 0.21, tunic: 0xe11d48, hair: 0xfde047, cape: 0x881337 }
  ].forEach((cfg) => {
    const npc = createNpcMesh({ tunicColor: cfg.tunic, hairColor: cfg.hair, capeColor: cfg.cape });
    group.add(npc);
    walkers.push({ mesh: npc, ...cfg });
  });

  // 10. Floating Sunlit Magic Particles & Forge Embers
  const moteCount = 32;
  const motes = [];
  const moteGeo = new THREE.SphereGeometry(0.065, 6, 6);
  const cyanMoteMat = new THREE.MeshBasicMaterial({ color: 0x7dd3fc, transparent: true, opacity: 0.8 });
  const goldMoteMat = new THREE.MeshBasicMaterial({ color: 0xfef08a, transparent: true, opacity: 0.72 });
  for (let i = 0; i < moteCount; i++) {
    const isCrystal = i < 14;
    const m = new THREE.Mesh(moteGeo, isCrystal ? cyanMoteMat : goldMoteMat);
    const angle = Math.random() * Math.PI * 2;
    const r = isCrystal ? (1.2 + Math.random() * 2.2) : (4.5 + Math.random() * 10);
    m.userData = {
      isCrystal,
      cx: isCrystal ? 0 : 0,
      cz: isCrystal ? -5.8 : 0,
      angle,
      r,
      baseY: isCrystal ? (1.4 + Math.random() * 4.5) : (0.8 + Math.random() * 3.8),
      speed: 0.3 + Math.random() * 0.5,
      phase: Math.random() * Math.PI * 2
    };
    group.add(m);
    motes.push(m);
  }

  // Player crisp white foot ring in town
  const playerFootRing = new THREE.Mesh(
    new THREE.RingGeometry(0.58, 0.74, 32),
    new THREE.MeshBasicMaterial({ color: 0xf8fafc, transparent: true, opacity: 0.92, side: THREE.DoubleSide })
  );
  playerFootRing.rotation.x = -Math.PI / 2;
  playerFootRing.position.y = 0.04;
  group.add(playerFootRing);

  function clampTownPosition(pos) {
    pos.x = Math.max(-13.2, Math.min(13.2, pos.x));
    pos.z = Math.max(-11.4, Math.min(10.8, pos.z));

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

    // Crystal & water ripples
    crystal.rotation.y += dt * 0.85;
    crystal.position.y = 4.95 + Math.sin(elapsed * 2.0) * 0.24;
    crystalOrbit1.rotation.z -= dt * 1.25;
    crystalOrbit2.rotation.z += dt * 0.9;
    const ripScale = 1 + ((elapsed * 0.75) % 1) * 0.85;
    waterRipple.scale.setScalar(ripScale);
    waterRipple.material.opacity = Math.max(0, 0.62 * (1 - ((elapsed * 0.75) % 1)));

    // Forge fire flicker
    hearthFlame.scale.setScalar(0.9 + Math.sin(elapsed * 16) * 0.14);
    forgeLight.intensity = 2.7 + Math.sin(elapsed * 14) * 0.45 + Math.cos(elapsed * 23) * 0.25;

    // Stationary NPC subtle breathing
    npcs.forEach((npc, idx) => {
      npc.position.y = (idx === 2 ? 0.32 : 0) + Math.sin(elapsed * 2.2 + idx * 1.1) * 0.03;
    });

    // Strolling town villagers
    walkers.forEach((w) => {
      w.angle += w.speed * dt;
      const nx = Math.cos(w.angle) * w.radius;
      const nz = -5.8 + Math.sin(w.angle) * w.radius;
      const dir = w.speed >= 0 ? 1 : -1;
      const tx = -Math.sin(w.angle) * dir;
      const tz = Math.cos(w.angle) * dir;
      w.mesh.position.set(nx, Math.abs(Math.sin(elapsed * 5.2 + w.angle)) * 0.08, nz);
      w.mesh.rotation.y = Math.atan2(tx, tz);
    });

    // Drifting sky clouds
    clouds.forEach((cl) => {
      cl.position.x += cl.userData.speed * dt;
      if (cl.position.x > 65) cl.position.x = -65;
    });

    // Floating sunlit & crystal motes
    motes.forEach((m) => {
      const u = m.userData;
      u.angle += u.speed * dt * (u.isCrystal ? 0.8 : 0.18);
      m.position.set(
        u.cx + Math.cos(u.angle) * u.r,
        u.baseY + Math.sin(elapsed * 1.8 + u.phase) * 0.45,
        u.cz + Math.sin(u.angle) * u.r
      );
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
      st.ring.userData.outer.material.opacity = near ? 1.0 : 0.72;
      st.ring.userData.inner.material.opacity = near ? 0.32 : 0.13;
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

  return {
    group,
    stations,
    setVisible(v) {
      group.visible = Boolean(v);
    },
    getNearestStation,
    clampTownPosition,
    update
  };
}
