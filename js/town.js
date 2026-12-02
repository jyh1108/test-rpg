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

// === PROCEDURAL SAO ARCHITECTURE TEXTURES ===
function createSaoSkyTexture() {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 256;
  const ctx = c.getContext('2d');

  // Crisp Aincrad Floor 1 bright cerulean sky -> pale golden-white horizon
  const grad = ctx.createLinearGradient(0, 0, 0, 256);
  grad.addColorStop(0.0, '#124e9b');
  grad.addColorStop(0.28, '#2b7ed4');
  grad.addColorStop(0.55, '#6cb8f2');
  grad.addColorStop(0.76, '#c6e5fc');
  grad.addColorStop(0.9, '#eef6ff');
  grad.addColorStop(1.0, '#dceaf7');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 256);

  // Bright sun flare
  const sunGrad = ctx.createRadialGradient(390, 82, 5, 390, 82, 92);
  sunGrad.addColorStop(0, 'rgba(255, 254, 240, 0.96)');
  sunGrad.addColorStop(0.28, 'rgba(254, 243, 199, 0.48)');
  sunGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');
  ctx.fillStyle = sunGrad;
  ctx.fillRect(280, 0, 232, 190);

  // High altitude cirrus wisps
  ctx.fillStyle = 'rgba(255, 255, 255, 0.32)';
  for (let i = 0; i < 22; i++) {
    const cx = (i * 47 + 19) % 512;
    const cy = 98 + (i % 5) * 14;
    ctx.beginPath();
    ctx.ellipse(cx, cy, 42 + (i % 3) * 18, 7 + (i % 2) * 4, 0, 0, Math.PI * 2);
    ctx.fill();
  }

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
  tex.repeat.set(14, 14);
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

  // Outer ivory marble ring
  ctx.fillStyle = 'rgba(226, 232, 240, 0.92)';
  ctx.beginPath();
  ctx.arc(cx, cy, 248, 0, Math.PI * 2);
  ctx.fill();

  // Inner slate-blue stone inlay
  ctx.fillStyle = '#334155';
  ctx.beginPath();
  ctx.arc(cx, cy, 224, 0, Math.PI * 2);
  ctx.fill();

  // Mid light stone circle
  ctx.fillStyle = '#cbd5e1';
  ctx.beginPath();
  ctx.arc(cx, cy, 198, 0, Math.PI * 2);
  ctx.fill();

  // SAO geometric cyan lines & 8-point compass star
  ctx.strokeStyle = '#38bdf8';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(cx, cy, 210, 0, Math.PI * 2);
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(cx, cy, 138, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = '#0ea5e9';
  ctx.lineWidth = 3;
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * 52, cy + Math.sin(a) * 52);
    ctx.lineTo(cx + Math.cos(a) * 210, cy + Math.sin(a) * 210);
    ctx.stroke();
  }

  // Center luminous cyan hex crest
  ctx.fillStyle = 'rgba(56, 189, 248, 0.25)';
  ctx.beginPath();
  for (let i = 0; i < 6; i++) {
    const a = (i * Math.PI) / 3 - Math.PI / 6;
    const px = cx + Math.cos(a) * 74;
    const py = cy + Math.sin(a) * 74;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#7dd3fc';
  ctx.lineWidth = 4;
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

// === COLOSSAL 100-FLOOR AINCRAD TOWER (North Landmark + Dungeon Gate) ===
function createAincrad100FloorTower(towerMasonryMat, ivoryStoneMat, darkIronMat) {
  const tower = new THREE.Group();

  // Wide terraced grand foundation podium
  const podium1 = new THREE.Mesh(new THREE.CylinderGeometry(12.2, 13.4, 1.4, 16), ivoryStoneMat);
  podium1.position.y = 0.7;
  tower.add(podium1);

  const podium2 = new THREE.Mesh(new THREE.CylinderGeometry(10.5, 11.4, 1.2, 16), darkIronMat);
  podium2.position.y = 1.9;
  tower.add(podium2);

  // Towering multi-tiered 100-Floor Spire rising 92 units into the sky!
  const tiers = [
    { y: 11.5, h: 18, rTop: 8.6, rBot: 9.8 },
    { y: 27.5, h: 16, rTop: 7.4, rBot: 8.4 },
    { y: 42.0, h: 15, rTop: 6.2, rBot: 7.2 },
    { y: 55.5, h: 14, rTop: 5.0, rBot: 6.0 },
    { y: 68.0, h: 13, rTop: 3.8, rBot: 4.8 },
    { y: 80.5, h: 14, rTop: 1.4, rBot: 3.6 }
  ];

  const cyanBandMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });
  const ringGlowMat = new THREE.MeshBasicMaterial({ color: 0x7dd3fc, transparent: true, opacity: 0.78 });

  tiers.forEach((t, idx) => {
    const seg = new THREE.Mesh(
      new THREE.CylinderGeometry(t.rTop, t.rBot, t.h, 16),
      towerMasonryMat
    );
    seg.position.y = t.y;
    tower.add(seg);

    // Ornate floating-castle iron rim ledge between floor clusters (10F, 25F, 50F, 75F, 100F)
    const rimY = t.y + t.h / 2;
    const rim = new THREE.Mesh(
      new THREE.CylinderGeometry(t.rTop + 1.15, t.rTop + 0.45, 1.15, 16),
      idx % 2 === 0 ? ivoryStoneMat : darkIronMat
    );
    rim.position.y = rimY;
    tower.add(rim);

    // Glowing cyan SAO floor-ring indicator
    const glowRing = new THREE.Mesh(
      new THREE.TorusGeometry(t.rTop + 1.22, 0.14, 8, 36),
      cyanBandMat
    );
    glowRing.rotation.x = Math.PI / 2;
    glowRing.position.y = rimY;
    tower.add(glowRing);
  });

  // 8 Massive Gothic Flying Buttress Ribs hugging the lower 30 units of the tower
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + Math.PI / 8;
    const rib = new THREE.Mesh(new THREE.BoxGeometry(1.3, 24, 2.4), ivoryStoneMat);
    rib.position.set(Math.cos(a) * 9.5, 12, Math.sin(a) * 9.5);
    rib.rotation.y = -a + Math.PI / 2;
    rib.rotation.x = 0.08;
    tower.add(rib);

    const spireTip = new THREE.Mesh(new THREE.ConeGeometry(0.95, 3.6, 4), darkIronMat);
    spireTip.position.set(Math.cos(a) * 9.8, 25.5, Math.sin(a) * 9.8);
    tower.add(spireTip);
  }

  // Summit Spire Needle (100F Ruby Palace Crown)
  const summitNeedle = new THREE.Mesh(new THREE.ConeGeometry(1.5, 14, 8), darkIronMat);
  summitNeedle.position.y = 94.0;
  tower.add(summitNeedle);

  const summitBeacon = new THREE.Mesh(
    new THREE.OctahedronGeometry(1.6, 0),
    new THREE.MeshBasicMaterial({ color: 0x38bdf8 })
  );
  summitBeacon.position.y = 101.8;
  tower.add(summitBeacon);

  // Orbiting SAO Holo Rings around the lower-mid tower
  const holoRing1 = new THREE.Mesh(new THREE.TorusGeometry(11.4, 0.13, 8, 48), ringGlowMat);
  holoRing1.rotation.x = Math.PI / 2.08;
  holoRing1.position.y = 16.5;
  tower.add(holoRing1);

  const holoRing2 = new THREE.Mesh(new THREE.TorusGeometry(9.6, 0.11, 8, 48), ringGlowMat);
  holoRing2.rotation.x = Math.PI / 1.92;
  holoRing2.position.y = 33.0;
  tower.add(holoRing2);

  // === GRAND LABYRINTH / FLOOR CONQUEST PORTAL GATE AT TOWER SOUTH BASE ===
  const gateGroup = new THREE.Group();
  gateGroup.position.set(0, 0, 9.6);
  tower.add(gateGroup);

  // Grand Stone Staircase leading into the Portal
  for (let s = 0; s < 3; s++) {
    const step = new THREE.Mesh(
      new THREE.BoxGeometry(6.8 - s * 0.45, 0.24, 1.2),
      ivoryStoneMat
    );
    step.position.set(0, 0.12 + s * 0.22, 1.55 - s * 0.65);
    gateGroup.add(step);
  }

  // Twin Towering Gate Pillars with Cyan Runes
  [-2.85, 2.85].forEach((px) => {
    const p = new THREE.Mesh(new THREE.BoxGeometry(1.35, 6.4, 1.5), ivoryStoneMat);
    p.position.set(px, 3.2, 0);
    gateGroup.add(p);

    const trimStrip = new THREE.Mesh(new THREE.BoxGeometry(0.18, 5.2, 1.56), cyanBandMat);
    trimStrip.position.set(px, 3.2, 0);
    gateGroup.add(trimStrip);

    const topLantern = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.45, 0),
      new THREE.MeshBasicMaterial({ color: 0x7dd3fc })
    );
    topLantern.position.set(px, 6.95, 0);
    gateGroup.add(topLantern);
  });

  // Grand Arch Header & SAO Crest
  const archTop = new THREE.Mesh(new THREE.BoxGeometry(7.6, 1.35, 1.8), darkIronMat);
  archTop.position.set(0, 6.7, 0);
  gateGroup.add(archTop);

  const archCrown = new THREE.Mesh(new THREE.ConeGeometry(2.3, 2.4, 4), darkIronMat);
  archCrown.rotation.y = Math.PI / 4;
  archCrown.position.set(0, 8.4, 0);
  gateGroup.add(archCrown);

  // Luminous Glowing Blue Teleport Gate Vortex
  const portalCore = new THREE.Mesh(
    new THREE.PlaneGeometry(4.4, 5.4),
    new THREE.MeshBasicMaterial({
      color: 0x0ea5e9,
      transparent: true,
      opacity: 0.72,
      side: THREE.DoubleSide
    })
  );
  portalCore.position.set(0, 3.3, 0.15);
  gateGroup.add(portalCore);

  const portalSwirl = new THREE.Mesh(
    new THREE.TorusGeometry(1.65, 0.12, 10, 36),
    new THREE.MeshBasicMaterial({ color: 0xe0f2fe, transparent: true, opacity: 0.92 })
  );
  portalSwirl.position.set(0, 3.4, 0.24);
  gateGroup.add(portalSwirl);

  const portalSwirlInner = new THREE.Mesh(
    new THREE.TorusGeometry(0.95, 0.08, 8, 28),
    new THREE.MeshBasicMaterial({ color: 0x7dd3fc, transparent: true, opacity: 0.85 })
  );
  portalSwirlInner.position.set(0, 3.4, 0.28);
  gateGroup.add(portalSwirlInner);

  enableShadow(tower, true, true);
  tower.userData = { holoRing1, holoRing2, portalCore, portalSwirl, portalSwirlInner, summitBeacon };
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

  // Subtle Upper-Floor Aincrad Floating Arch/Ceiling Ribs far overhead (Iconic SAO Sky)
  const upperFloorRing = new THREE.Mesh(
    new THREE.TorusGeometry(92, 2.2, 8, 48),
    new THREE.MeshBasicMaterial({ color: 0x93c5fd, transparent: true, opacity: 0.24 })
  );
  upperFloorRing.rotation.x = Math.PI / 2;
  upperFloorRing.position.set(0, 74, -18);
  group.add(upperFloorRing);

  // Drifting High Sky Clouds & Lower Sea-of-Clouds surrounding the Floating Castle
  [
    [-46, 36, -54, 2.2, 0.82], [38, 40, -64, 2.5, 0.82], [62, 32, -16, 2.0, 0.78],
    [-64, 34, 18, 2.1, 0.78], [42, 38, 46, 2.3, 0.8], [-18, 42, 62, 2.0, 0.8],
    // Lower clouds drifting past the floating city edges
    [-52, -4, -36, 4.2, 0.65], [54, -5, -30, 4.5, 0.65],
    [-58, -6, 26, 4.6, 0.62], [56, -5, 32, 4.4, 0.62],
    [0, -6, 58, 5.2, 0.6]
  ].forEach(([cx, cy, cz, sc, op], idx) => {
    const cl = createCloudBank(cx, cy, cz, sc, op);
    cl.userData = { speed: (idx < 6 ? 0.5 : 0.25) + (idx % 3) * 0.2 };
    group.add(cl);
    clouds.push(cl);
  });

  // 1. Massive Stone Floating City Platform (NO green meadow!)
  const plazaGround = new THREE.Mesh(
    new THREE.PlaneGeometry(88, 92),
    new THREE.MeshStandardMaterial({ map: stonePlazaTex, roughness: 0.86, metalness: 0.04 })
  );
  plazaGround.rotation.x = -Math.PI / 2;
  plazaGround.position.set(0, 0, -4);
  plazaGround.receiveShadow = true;
  group.add(plazaGround);

  // Outer Floating Castle Stone Under-Deck (visible beyond walls instead of grass)
  const outerDeck = new THREE.Mesh(
    new THREE.CylinderGeometry(72, 58, 8, 32),
    new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.9 })
  );
  outerDeck.position.set(0, -4.08, -6);
  group.add(outerDeck);

  // Iconic SAO Central Teleport Square Mosaic Floor (0, 0.5) — Open & Unobstructed Sightline to the 100F Tower!
  const mosaicDisc = new THREE.Mesh(
    new THREE.CircleGeometry(5.8, 48),
    new THREE.MeshStandardMaterial({
      map: createTeleportMosaicTexture(),
      transparent: true,
      roughness: 0.65
    })
  );
  mosaicDisc.rotation.x = -Math.PI / 2;
  mosaicDisc.position.set(0, 0.02, 0.8);
  mosaicDisc.receiveShadow = true;
  group.add(mosaicDisc);

  // Glowing Cyan Ceremonial Boulevard leading straight North to the 100-Floor Tower Gate
  const boulevard = new THREE.Mesh(
    new THREE.PlaneGeometry(4.2, 22),
    new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.82 })
  );
  boulevard.rotation.x = -Math.PI / 2;
  boulevard.position.set(0, 0.014, -4.2);
  boulevard.receiveShadow = true;
  group.add(boulevard);

  [-2.0, 2.0].forEach((lx) => {
    const lineGlow = new THREE.Mesh(
      new THREE.PlaneGeometry(0.14, 18),
      new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.72 })
    );
    lineGlow.rotation.x = -Math.PI / 2;
    lineGlow.position.set(lx, 0.024, -5.2);
    group.add(lineGlow);
  });

  // Restored Iconic Central Blue Crystal Fountain (0, 0.8) inside SAO Teleport Square
  const fountainGroup = new THREE.Group();
  fountainGroup.position.set(0, 0, 0.8);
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
  colliders.push({ x: 0, z: 0.8, hw: 2.75, hd: 2.75 });

  const fountainLight = new THREE.PointLight(0x38bdf8, 2.2, 14);
  fountainLight.position.set(0, 4.5, 0.8);
  group.add(fountainLight);

  // 4 Low Ornate SAO Teleport Plaza Corner Obelisks around the central fountain
  const obeliskCrystals = [];
  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 2 + Math.PI / 4;
    const ox = Math.cos(a) * 5.65;
    const oz = 0.8 + Math.sin(a) * 5.65;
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
  }

  // Warm ambient bounce light for bright SAO city feel
  const warmHemi = new THREE.HemisphereLight(0xf0f9ff, 0x94a3b8, 0.62);
  group.add(warmHemi);

  // =========================================================================
  // 2. NORTH CENTERPIECE: COLOSSAL 100-FLOOR AINCRAD TOWER (0, -24.5)
  //    -> Grand Gate at z = -14.9 -> Interaction Ring at (0, -11.5) = "층 공략 게이트"
  // =========================================================================
  const aincradTower = createAincrad100FloorTower(towerMasonryMat, ivoryStoneMat, darkIronMat);
  aincradTower.position.set(0, 0, -24.5);
  group.add(aincradTower);

  const towerGateLight = new THREE.PointLight(0x38bdf8, 3.4, 22);
  towerGateLight.position.set(0, 4.2, -13.6);
  group.add(towerGateLight);

  colliders.push({ x: 0, z: -24.5, hw: 10.6, hd: 10.4 });
  const portalRing = createInteractRing(0, -11.5, 1.85, 0x38bdf8);
  group.add(portalRing);
  stations.push({
    id: 'tower',
    label: '층 공략 게이트',
    icon: '⚔️',
    actionText: '아인크라드 100층 공략 출격',
    theme: 'tower',
    x: 0,
    z: -11.5,
    labelX: 0,
    labelY: 7.4,
    labelZ: -14.8,
    radius: 2.85,
    ring: portalRing
  });

  // =========================================================================
  // 2.5 PARTY RECRUITMENT BOARD RIGHT NEXT TO 100F TOWER GATE (5.4, -12.8)
  // =========================================================================
  const partyBoardGroup = new THREE.Group();
  partyBoardGroup.position.set(5.4, 0, -12.8);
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

  const pbLight = new THREE.PointLight(0x38bdf8, 1.9, 9);
  pbLight.position.set(5.4, 2.6, -11.4);
  group.add(pbLight);

  colliders.push({ x: 5.4, z: -12.8, hw: 2.05, hd: 1.25 });
  const partyBoardRing = createInteractRing(4.85, -10.35, 1.45, 0x0ea5e9);
  group.add(partyBoardRing);
  stations.push({
    id: 'partyboard',
    label: '파티 모집 게시판',
    icon: '👥',
    actionText: '멀티 파티 모집 · 참가',
    theme: 'partyboard',
    x: 4.85,
    z: -10.35,
    labelX: 5.4,
    labelY: 4.1,
    labelZ: -12.4,
    radius: 2.45,
    ring: partyBoardRing
  });

  // =========================================================================
  // 3. WEST: LISBETH-STYLE BLACKSMITH FORGE (-11.0, -0.8)
  // =========================================================================
  const forgeGroup = new THREE.Group();
  forgeGroup.position.set(-11.0, 0, -0.8);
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

  const forgeLight = new THREE.PointLight(0xf97316, 3.0, 12);
  forgeLight.position.set(-8.8, 2.1, -2.2);
  group.add(forgeLight);

  group.add(createBarrelAndCrates(-8.8, 3.0, woodMat));

  colliders.push({ x: -10.6, z: -0.8, hw: 3.3, hd: 3.1 });
  const forgeRing = createInteractRing(-6.4, -0.5, 1.5, 0xf97316);
  group.add(forgeRing);
  stations.push({
    id: 'forge',
    label: '대장장이',
    icon: '🔨',
    actionText: '장비 강화 · 제작',
    theme: 'forge',
    x: -6.4,
    z: -0.5,
    labelX: -9.5,
    labelY: 2.85,
    labelZ: -0.1,
    radius: 2.5,
    ring: forgeRing
  });

  // =========================================================================
  // 4. EAST: SAO ITEM & PET SHOP (11.0, -0.8)
  // =========================================================================
  const shopGroup = new THREE.Group();
  shopGroup.position.set(11.0, 0, -0.8);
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

  const shopLight = new THREE.PointLight(0xfde68a, 1.8, 10);
  shopLight.position.set(8.2, 2.5, -0.8);
  group.add(shopLight);

  group.add(createBarrelAndCrates(8.8, 3.0, woodMat));

  colliders.push({ x: 10.6, z: -0.8, hw: 3.3, hd: 3.1 });
  const shopRing = createInteractRing(6.4, -0.5, 1.5, 0xfbbf24);
  group.add(shopRing);
  stations.push({
    id: 'shop',
    label: '상점',
    icon: '🏪',
    actionText: '포션 · 펫 소환',
    theme: 'shop',
    x: 6.4,
    z: -0.5,
    labelX: 9.5,
    labelY: 2.85,
    labelZ: -0.7,
    radius: 2.5,
    ring: shopRing
  });

  // =========================================================================
  // 5. NORTH-WEST: KNIGHTS OF THE BLOOD / GRAND GUILD HALL (-10.4, -9.8)
  // =========================================================================
  const guildGroup = new THREE.Group();
  guildGroup.position.set(-10.4, 0, -9.8);
  guildGroup.rotation.y = 0.28;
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

  colliders.push({ x: -10.4, z: -9.8, hw: 2.9, hd: 2.5 });
  const guildRing = createInteractRing(-8.6, -6.2, 1.45, 0x818cf8);
  group.add(guildRing);
  stations.push({
    id: 'guild',
    label: '길드 관리인',
    icon: '🏰',
    actionText: '길드 · 출석 · 미션',
    theme: 'guild',
    x: -8.6,
    z: -6.2,
    labelX: -9.7,
    labelY: 3.1,
    labelZ: -7.5,
    radius: 2.45,
    ring: guildRing
  });

  // =========================================================================
  // 6. NORTH-EAST: INFORMATION BROKER & QUEST BOARD (10.4, -9.8)
  // =========================================================================
  const questGroup = new THREE.Group();
  questGroup.position.set(10.4, 0, -9.8);
  questGroup.rotation.y = -0.28;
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

  colliders.push({ x: 10.4, z: -9.8, hw: 2.3, hd: 1.6 });
  const questRing = createInteractRing(8.6, -6.2, 1.45, 0x34d399);
  group.add(questRing);
  stations.push({
    id: 'quest',
    label: '퀘스트 게시판',
    icon: '📋',
    actionText: '퀘스트 확인 · 보상',
    theme: 'quest',
    x: 8.6,
    z: -6.2,
    labelX: 9.7,
    labelY: 3.1,
    labelZ: -8.0,
    radius: 2.45,
    ring: questRing
  });

  // =========================================================================
  // 7. SOUTH-WEST & SOUTH-EAST FUTURE ZONES: DUEL ARENA & AUCTION HOUSE
  // =========================================================================
  const arenaGate = new THREE.Group();
  arenaGate.position.set(-11.4, 0, 5.4);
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

  colliders.push({ x: -11.4, z: 5.4, hw: 1.2, hd: 2.0 });
  const arenaRing = createInteractRing(-8.3, 5.4, 1.3, 0xf43f5e);
  group.add(arenaRing);
  stations.push({
    id: 'arena',
    label: '결투장 (준비중)',
    icon: '⚔️',
    actionText: 'PvP 결투장 (준비중)',
    theme: 'soon',
    comingSoon: true,
    x: -8.3,
    z: 5.4,
    labelX: -10.8,
    labelY: 4.3,
    labelZ: 5.4,
    radius: 2.25,
    ring: arenaRing
  });

  const marketBooth = new THREE.Group();
  marketBooth.position.set(11.4, 0, 5.4);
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

  colliders.push({ x: 11.4, z: 5.4, hw: 1.4, hd: 2.0 });
  const marketRing = createInteractRing(8.3, 5.4, 1.3, 0x10b981);
  group.add(marketRing);
  stations.push({
    id: 'market',
    label: '거래소 (준비중)',
    icon: '⚖️',
    actionText: '유저 거래소 (준비중)',
    theme: 'soon',
    comingSoon: true,
    x: 8.3,
    z: 5.4,
    labelX: 10.8,
    labelY: 3.4,
    labelZ: 5.4,
    radius: 2.25,
    ring: marketRing
  });

  // =========================================================================
  // 7.5 SOUTH PLAZA: INVENTORY ARMORY VAULT (-4.6, 11.3) & SKILL TRAINING DOJO (4.6, 11.3)
  // =========================================================================
  const invGroup = new THREE.Group();
  invGroup.position.set(-4.6, 0, 11.3);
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

  colliders.push({ x: -4.6, z: 11.4, hw: 2.3, hd: 1.45 });
  const invRing = createInteractRing(-4.6, 8.75, 1.4, 0x14b8a6);
  group.add(invRing);
  stations.push({
    id: 'inventory',
    label: '장비 보관함',
    icon: '🎒',
    actionText: '인벤토리 · 장비 장착',
    theme: 'inventory',
    x: -4.6,
    z: 8.75,
    labelX: -4.6,
    labelY: 3.35,
    labelZ: 10.9,
    radius: 2.35,
    ring: invRing
  });

  // --- Skill Training Corner (South-East, 4.6, 11.3) ---
  const skillGroup = new THREE.Group();
  skillGroup.position.set(4.6, 0, 11.3);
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

  const skillLight = new THREE.PointLight(0xc084fc, 1.8, 9);
  skillLight.position.set(5.75, 2.2, 11.55);
  group.add(skillLight);

  colliders.push({ x: 4.6, z: 11.4, hw: 2.3, hd: 1.45 });
  const skillRing = createInteractRing(4.6, 8.75, 1.4, 0xc084fc);
  group.add(skillRing);
  stations.push({
    id: 'skills',
    label: '스킬 훈련장',
    icon: '⚡',
    actionText: '스킬 · 특성 · 마스터리',
    theme: 'skills',
    x: 4.6,
    z: 8.75,
    labelX: 4.6,
    labelY: 3.25,
    labelZ: 10.9,
    radius: 2.35,
    ring: skillRing
  });

  // =========================================================================
  // 8. 360° SAO TOWN OF BEGINNINGS ARCHITECTURE (Arched Colonnades, Townhouses, Clocktowers, City Walls)
  //    * Replaces all forest trees & green mountains!
  // =========================================================================

  // Stone Arched Colonnades framing the Grand Boulevard & South Entrance
  group.add(createStoneArchColonnade(-16.2, -16.5, 0.35, 4, ivoryStoneMat));
  group.add(createStoneArchColonnade(16.2, -16.5, -0.35, 4, ivoryStoneMat));
  group.add(createStoneArchColonnade(-16.5, 12.6, -0.35, 4, ivoryStoneMat));
  group.add(createStoneArchColonnade(16.5, 12.6, 0.35, 4, ivoryStoneMat));

  // Surrounding Multi-Story European SAO Townhouses in 360°
  [
    [-21.5, -10.5, Math.PI * 0.42, wallIvoryMat, roofTerraMat, 6.6, 7.6, 5.4],
    [21.5, -10.5, -Math.PI * 0.42, wallSandMat, roofBlueSlateMat, 6.6, 7.6, 5.4],
    [-21.5, 1.5, Math.PI * 0.5, wallStoneMat, roofBlueSlateMat, 6.4, 6.8, 5.2],
    [21.5, 1.5, -Math.PI * 0.5, wallIvoryMat, roofTerraMat, 6.4, 6.8, 5.2],
    [-19.5, 13.5, Math.PI * 0.72, wallSandMat, roofTerraMat, 6.2, 6.6, 5.2],
    [19.5, 13.5, -Math.PI * 0.72, wallIvoryMat, roofBlueSlateMat, 6.2, 6.6, 5.2],
    [-10.2, 21.5, Math.PI, wallIvoryMat, roofTerraMat, 6.8, 7.2, 5.4],
    [10.2, 21.5, Math.PI, wallStoneMat, roofBlueSlateMat, 6.8, 7.2, 5.4],
    [0, 24.0, Math.PI, wallSandMat, roofBlueSlateMat, 7.4, 8.8, 5.8],
    // Secondary skyline buildings behind the Tower & Plaza
    [-24.0, -24.0, 0.3, wallStoneMat, roofBlueSlateMat, 7.5, 11.5, 6.5],
    [24.0, -24.0, -0.3, wallIvoryMat, roofTerraMat, 7.5, 11.5, 6.5]
  ].forEach(([hx, hz, ry, wm, rm, w, h, d]) => {
    group.add(createSaoTownhouse(hx, hz, ry, wm, rm, w, h, d));
  });

  // Grand Stone Outer Fortress Rampart Wall & Watchtowers encircling the Floating City
  const wallRingCount = 16;
  const wallRadius = 40.5;
  for (let i = 0; i < wallRingCount; i++) {
    const a = (i / wallRingCount) * Math.PI * 2;
    const wx = Math.cos(a) * wallRadius;
    const wz = -4 + Math.sin(a) * wallRadius;

    const wallSeg = new THREE.Mesh(new THREE.BoxGeometry(16.2, 6.2, 1.8), warmMarbleMat);
    wallSeg.position.set(wx, 3.1, wz);
    wallSeg.rotation.y = -a + Math.PI / 2;
    group.add(wallSeg);

    // Every other segment gets a medieval SAO watchtower spire
    if (i % 2 === 0) {
      const wt = new THREE.Mesh(new THREE.CylinderGeometry(2.3, 2.7, 14.5, 10), ivoryStoneMat);
      wt.position.set(wx, 7.25, wz);
      group.add(wt);

      const cap = new THREE.Mesh(
        new THREE.ConeGeometry(3.0, 5.2, 10),
        i % 4 === 0 ? roofBlueSlateMat : roofTerraMat
      );
      cap.position.set(wx, 17.1, wz);
      group.add(cap);
    }
  }

  // South Terrace Stone Balustrade (clean open boulevard behind Inventory & Skill stations)
  [-9.8, 9.8].forEach((fx) => {
    const lowWall = new THREE.Mesh(new THREE.BoxGeometry(9.2, 0.85, 0.65), ivoryStoneMat);
    lowWall.position.set(fx, 0.425, 13.5);
    const topCap = new THREE.Mesh(new THREE.BoxGeometry(9.4, 0.18, 0.8), warmMarbleMat);
    topCap.position.set(fx, 0.92, 13.5);
    group.add(enableShadow(lowWall, true, true));
    group.add(enableShadow(topCap, true, true));
  });

  // Streetlamps & Royal Aincrad / Knights of the Blood Banners lining the Boulevard
  [
    [-5.4, 4.6], [5.4, 4.6],
    [-4.8, -4.6], [4.8, -4.6],
    [-4.6, -10.8], [3.05, -12.2]
  ].forEach(([lx, lz]) => group.add(createLampPost(lx, lz)));

  [
    [-3.1, -3.5, 0x1d4ed8, 0xe0f2fe], [3.1, -3.5, 0x1d4ed8, 0xe0f2fe],
    [-3.1, -8.5, 0xb91c1c, 0xfef3c7], [3.1, -8.5, 0xb91c1c, 0xfef3c7],
    [-2.0, 10.6, 0x1d4ed8, 0xe0f2fe], [2.0, 10.6, 0x1d4ed8, 0xe0f2fe]
  ].forEach(([bx, bz, c1, c2]) => group.add(createSaoBanner(bx, bz, c1, c2)));

  // =========================================================================
  // 9. LIVING SAO PLAYERS STROLLING AROUND TELEPORT SQUARE & FLOATING LIGHT MOTES
  // =========================================================================
  [
    { angle: 0.4, radius: 4.9, speed: 0.22, tunic: 0x0f172a, hair: 0x111827, cape: 0x1e293b }, // Black Swordsman vibe
    { angle: 2.5, radius: 5.4, speed: -0.19, tunic: 0xf8fafc, hair: 0xd97706, cape: 0xdc2626 }, // KoB Red-White vibe
    { angle: 4.4, radius: 4.5, speed: 0.21, tunic: 0x1d4ed8, hair: 0x7c2d12, cape: 0x1e3a8a }   // Blue Knight vibe
  ].forEach((cfg) => {
    const npc = createNpcMesh({ tunicColor: cfg.tunic, hairColor: cfg.hair, capeColor: cfg.cape });
    group.add(npc);
    walkers.push({ mesh: npc, ...cfg });
  });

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
      cz: isTower ? -14.8 : 0.8,
      angle: Math.random() * Math.PI * 2,
      r: isTower ? (1.8 + Math.random() * 4.5) : (2.5 + Math.random() * 6.5),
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
    pos.x = Math.max(-13.6, Math.min(13.6, pos.x));
    pos.z = Math.max(-13.2, Math.min(11.4, pos.z));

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

    // 100-Floor Tower Gate & Holo Rings Animation
    const tu = aincradTower.userData;
    tu.holoRing1.rotation.z += dt * 0.42;
    tu.holoRing2.rotation.z -= dt * 0.55;
    tu.portalSwirl.rotation.z += dt * 1.15;
    tu.portalSwirlInner.rotation.z -= dt * 1.7;
    tu.portalCore.material.opacity = 0.64 + Math.sin(elapsed * 3.2) * 0.14;
    tu.summitBeacon.rotation.y += dt * 1.2;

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

    // Strolling SAO adventurers around the central Teleport Square
    walkers.forEach((w) => {
      w.angle += w.speed * dt;
      const nx = Math.cos(w.angle) * w.radius;
      const nz = 0.8 + Math.sin(w.angle) * w.radius;
      const dir = w.speed >= 0 ? 1 : -1;
      const tx = -Math.sin(w.angle) * dir;
      const tz = Math.cos(w.angle) * dir;
      w.mesh.position.set(nx, Math.abs(Math.sin(elapsed * 5.2 + w.angle)) * 0.08, nz);
      w.mesh.rotation.y = Math.atan2(tx, tz);
    });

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
      group.visible = Boolean(v);
    },
    setDetailMode,
    getNearestStation,
    clampTownPosition,
    update
  };
}
