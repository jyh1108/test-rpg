import * as THREE from 'three';

function createCelestialSkyTexture() {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 256;
  const g = c.getContext('2d');

  // Crisp bright anime sky gradient (cerulean zenith -> soft azure -> misty cloud horizon)
  const grad = g.createLinearGradient(0, 0, 0, 256);
  grad.addColorStop(0.0, '#1d6fd6');
  grad.addColorStop(0.32, '#4ea3f5');
  grad.addColorStop(0.60, '#9bd4ff');
  grad.addColorStop(0.78, '#dcf0ff');
  grad.addColorStop(1.0, '#f4faff');
  g.fillStyle = grad;
  g.fillRect(0, 0, 512, 256);

  // Soft sunlit glow halo near horizon
  const sun = g.createRadialGradient(256, 152, 8, 256, 152, 130);
  sun.addColorStop(0, 'rgba(255, 255, 255, 0.72)');
  sun.addColorStop(0.45, 'rgba(186, 230, 253, 0.35)');
  sun.addColorStop(1, 'rgba(186, 230, 253, 0)');
  g.fillStyle = sun;
  g.fillRect(0, 0, 512, 256);

  // Wispy high-altitude clouds painted onto sky dome
  g.fillStyle = 'rgba(255, 255, 255, 0.52)';
  for (let i = 0; i < 26; i++) {
    const x = (i * 53) % 512;
    const y = 110 + (i % 5) * 18;
    const rx = 24 + (i % 4) * 14;
    const ry = 8 + (i % 3) * 4;
    g.beginPath();
    g.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
    g.fill();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createMarbleArenaFloorTexture() {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 1024;
  const g = c.getContext('2d');
  const cx = 512;
  const cy = 512;

  // Base polished silver-blue marble gradient
  const baseGrad = g.createRadialGradient(cx, cy, 40, cx, cy, 512);
  baseGrad.addColorStop(0.0, '#dcebfa');
  baseGrad.addColorStop(0.38, '#c8ddef');
  baseGrad.addColorStop(0.75, '#b6cee6');
  baseGrad.addColorStop(1.0, '#9cb9d8');
  g.fillStyle = baseGrad;
  g.fillRect(0, 0, 1024, 1024);

  // Subtle marble veining noise
  for (let i = 0; i < 160; i++) {
    const x = Math.random() * 1024;
    const y = Math.random() * 1024;
    const r = 18 + Math.random() * 44;
    g.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.08)' : 'rgba(71,115,168,0.06)';
    g.beginPath();
    g.arc(x, y, r, 0, Math.PI * 2);
    g.fill();
  }

  // Concentric stone slab seams
  g.strokeStyle = 'rgba(84, 118, 158, 0.36)';
  g.lineWidth = 3;
  [185, 305, 415, 478].forEach((r) => {
    g.beginPath();
    g.arc(cx, cy, r, 0, Math.PI * 2);
    g.stroke();
  });

  // Radial marble tile joints (16 spokes)
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    g.beginPath();
    g.moveTo(cx + Math.cos(a) * 185, cy + Math.sin(a) * 185);
    g.lineTo(cx + Math.cos(a) * 498, cy + Math.sin(a) * 498);
    g.stroke();
  }

  // Outer glowing cyan energy ring
  g.save();
  g.strokeStyle = 'rgba(56, 189, 248, 0.55)';
  g.lineWidth = 14;
  g.beginPath();
  g.arc(cx, cy, 456, 0, Math.PI * 2);
  g.stroke();
  g.strokeStyle = '#bae6fd';
  g.lineWidth = 4;
  g.beginPath();
  g.arc(cx, cy, 456, 0, Math.PI * 2);
  g.stroke();

  // Mid decorative subtle ring
  g.strokeStyle = 'rgba(125, 211, 252, 0.38)';
  g.lineWidth = 4;
  g.beginPath();
  g.arc(cx, cy, 345, 0, Math.PI * 2);
  g.stroke();

  // Inner Duel Magic Circle (double glowing cyan ring)
  const centerGlow = g.createRadialGradient(cx, cy, 10, cx, cy, 200);
  centerGlow.addColorStop(0, 'rgba(56, 189, 248, 0.34)');
  centerGlow.addColorStop(0.6, 'rgba(56, 189, 248, 0.14)');
  centerGlow.addColorStop(1, 'rgba(56, 189, 248, 0)');
  g.fillStyle = centerGlow;
  g.beginPath();
  g.arc(cx, cy, 200, 0, Math.PI * 2);
  g.fill();

  g.strokeStyle = 'rgba(14, 165, 233, 0.72)';
  g.lineWidth = 16;
  g.beginPath();
  g.arc(cx, cy, 182, 0, Math.PI * 2);
  g.stroke();

  g.strokeStyle = '#e0f2fe';
  g.lineWidth = 5;
  g.beginPath();
  g.arc(cx, cy, 182, 0, Math.PI * 2);
  g.stroke();

  g.strokeStyle = 'rgba(125, 211, 252, 0.55)';
  g.lineWidth = 3;
  g.beginPath();
  g.arc(cx, cy, 152, 0, Math.PI * 2);
  g.stroke();

  // Center Glowing Sword Crest Emblem (vertical sword silhouette pointing south/north)
  g.shadowColor = '#38bdf8';
  g.shadowBlur = 24;
  g.fillStyle = '#e0f2fe';
  g.strokeStyle = '#7dd3fc';
  g.lineWidth = 4;

  // Blade
  g.beginPath();
  g.moveTo(cx, cy - 118);
  g.lineTo(cx + 15, cy - 82);
  g.lineTo(cx + 12, cy + 44);
  g.lineTo(cx - 12, cy + 44);
  g.lineTo(cx - 15, cy - 82);
  g.closePath();
  g.fill();
  g.stroke();

  // Crossguard
  g.beginPath();
  g.moveTo(cx - 56, cy + 42);
  g.lineTo(cx + 56, cy + 42);
  g.lineTo(cx + 46, cy + 58);
  g.lineTo(cx - 46, cy + 58);
  g.closePath();
  g.fill();
  g.stroke();

  // Grip & Pommel
  g.fillRect(cx - 8, cy + 58, 16, 40);
  g.beginPath();
  g.arc(cx, cy + 106, 13, 0, Math.PI * 2);
  g.fill();

  // Inner blade ridge highlight
  g.shadowBlur = 0;
  g.strokeStyle = '#ffffff';
  g.lineWidth = 3;
  g.beginPath();
  g.moveTo(cx, cy - 102);
  g.lineTo(cx, cy + 38);
  g.stroke();
  g.restore();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createSwordBannerTexture() {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 256;
  const g = c.getContext('2d');

  // Royal sapphire blue banner body
  const bg = g.createLinearGradient(0, 0, 0, 256);
  bg.addColorStop(0, '#1e40af');
  bg.addColorStop(0.55, '#1d4ed8');
  bg.addColorStop(1, '#1e3a8a');
  g.fillStyle = bg;
  g.fillRect(0, 0, 128, 256);

  // Silver-gold border trim
  g.strokeStyle = '#cbd5e1';
  g.lineWidth = 8;
  g.strokeRect(8, 8, 112, 232);

  // White sword crest
  g.fillStyle = '#f8fafc';
  g.beginPath();
  g.moveTo(64, 34);
  g.lineTo(72, 54);
  g.lineTo(70, 146);
  g.lineTo(58, 146);
  g.lineTo(56, 54);
  g.closePath();
  g.fill();

  // Crossguard + handle
  g.fillRect(36, 146, 56, 10);
  g.fillRect(59, 156, 10, 32);
  g.beginPath();
  g.arc(64, 194, 8, 0, Math.PI * 2);
  g.fill();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createDuelArena(scene) {
  const group = new THREE.Group();
  group.visible = false;
  scene.add(group);

  // Shared materials (ultra-lightweight, zero shadow-map cost)
  const marbleMat = new THREE.MeshStandardMaterial({ color: 0xdbe7f5, roughness: 0.62, metalness: 0.08 });
  const trimStoneMat = new THREE.MeshStandardMaterial({ color: 0x9eb6d4, roughness: 0.68, metalness: 0.12 });
  const darkSlateMat = new THREE.MeshStandardMaterial({ color: 0x567196, roughness: 0.72, metalness: 0.16 });
  const cyanGlowMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });
  const brightCyanMat = new THREE.MeshBasicMaterial({ color: 0xbae6fd });
  const crystalMat = new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    emissive: 0x0284c7,
    emissiveIntensity: 0.85,
    roughness: 0.18,
    metalness: 0.25,
    transparent: true,
    opacity: 0.92
  });
  const cloudMat = new THREE.MeshBasicMaterial({ color: 0xf4f9ff, transparent: true, opacity: 0.88 });
  const cloudTintMat = new THREE.MeshBasicMaterial({ color: 0xdbeeff, transparent: true, opacity: 0.82 });
  const bannerMat = new THREE.MeshBasicMaterial({ map: createSwordBannerTexture(), side: THREE.DoubleSide });

  // 1) Celestial Sky Dome
  const skyDome = new THREE.Mesh(
    new THREE.SphereGeometry(185, 20, 14),
    new THREE.MeshBasicMaterial({ map: createCelestialSkyTexture(), side: THREE.BackSide, fog: false })
  );
  group.add(skyDome);

  // 2) Main Floating Circular Marble Arena Floor
  const arenaFloor = new THREE.Mesh(
    new THREE.CircleGeometry(17.5, 48),
    new THREE.MeshStandardMaterial({
      map: createMarbleArenaFloorTexture(),
      roughness: 0.52,
      metalness: 0.08
    })
  );
  arenaFloor.rotation.x = -Math.PI / 2;
  arenaFloor.position.y = 0.01;
  group.add(arenaFloor);

  // Stepped floating stone platform base + glowing cyan underside accent ring
  const platformBase = new THREE.Mesh(
    new THREE.CylinderGeometry(17.7, 16.0, 2.4, 40),
    trimStoneMat
  );
  platformBase.position.y = -1.21;
  group.add(platformBase);

  const rimGlow = new THREE.Mesh(
    new THREE.TorusGeometry(17.45, 0.11, 8, 48),
    cyanGlowMat
  );
  rimGlow.rotation.x = Math.PI / 2;
  rimGlow.position.y = 0.06;
  group.add(rimGlow);

  // 3) Perimeter Stone Balustrade & 8 Glowing Crystal Pedestals
  const crystals = [];
  const postGeo = new THREE.BoxGeometry(1.15, 2.2, 1.15);
  const capGeo = new THREE.BoxGeometry(1.42, 0.28, 1.42);
  const crystalGeo = new THREE.OctahedronGeometry(0.62, 0);
  const ringGeo = new THREE.RingGeometry(0.45, 0.72, 16);

  const pillarAngles = [
    -Math.PI * 0.86, -Math.PI * 0.64, -Math.PI * 0.36, -Math.PI * 0.14,
     Math.PI * 0.14,  Math.PI * 0.36,  Math.PI * 0.64,  Math.PI * 0.86
  ];
  pillarAngles.forEach((ang, idx) => {
    const px = Math.cos(ang) * 17.05;
    const pz = Math.sin(ang) * 17.05;

    const ped = new THREE.Group();
    ped.position.set(px, 0, pz);
    ped.rotation.y = -ang;

    const post = new THREE.Mesh(postGeo, marbleMat);
    post.position.y = 1.1;
    ped.add(post);

    const cap = new THREE.Mesh(capGeo, darkSlateMat);
    cap.position.y = 2.28;
    ped.add(cap);

    const glowRing = new THREE.Mesh(ringGeo, brightCyanMat);
    glowRing.rotation.x = -Math.PI / 2;
    glowRing.position.y = 2.45;
    ped.add(glowRing);

    const crys = new THREE.Mesh(crystalGeo, crystalMat);
    crys.scale.set(0.85, 1.65, 0.85);
    crys.position.y = 3.35;
    ped.add(crys);
    crystals.push({ mesh: crys, baseY: 3.35, phase: idx * 0.85 });

    group.add(ped);
  });

  // Low curved balustrade rail segments between pillars (leaving North & South bridges open)
  const railSegments = [
    [-Math.PI * 0.86, -Math.PI * 0.64],
    [-Math.PI * 0.36, -Math.PI * 0.14],
    [-Math.PI * 0.14,  Math.PI * 0.14],
    [ Math.PI * 0.14,  Math.PI * 0.36],
    [ Math.PI * 0.64,  Math.PI * 0.86],
    [ Math.PI * 0.86,  Math.PI * 1.14]
  ];
  railSegments.forEach(([a0, a1]) => {
    const steps = 4;
    for (let s = 0; s < steps; s++) {
      const m0 = a0 + ((a1 - a0) * s) / steps;
      const m1 = a0 + ((a1 - a0) * (s + 1)) / steps;
      const mid = (m0 + m1) * 0.5;
      const chord = 2 * 17.05 * Math.sin(Math.abs(m1 - m0) * 0.5) + 0.15;
      const wall = new THREE.Mesh(new THREE.BoxGeometry(chord, 0.85, 0.45), marbleMat);
      wall.position.set(Math.cos(mid) * 17.05, 0.45, Math.sin(mid) * 17.05);
      wall.rotation.y = -mid + Math.PI / 2;
      group.add(wall);

      const railTop = new THREE.Mesh(new THREE.BoxGeometry(chord, 0.14, 0.62), trimStoneMat);
      railTop.position.set(Math.cos(mid) * 17.05, 0.94, Math.sin(mid) * 17.05);
      railTop.rotation.y = -mid + Math.PI / 2;
      group.add(railTop);
    }
  });

  // 4) North Grand Bridge & Sky-Castle Portal Gate (Iconic background vista!)
  const northBridge = new THREE.Mesh(new THREE.BoxGeometry(6.4, 1.4, 20), marbleMat);
  northBridge.position.set(0, -0.68, -26.5);
  group.add(northBridge);

  [-3.15, 3.15].forEach((bx) => {
    const strip = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.14, 19.6), brightCyanMat);
    strip.position.set(bx, 0.08, -26.5);
    group.add(strip);

    const rail = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.85, 19.6), trimStoneMat);
    rail.position.set(bx + Math.sign(bx) * 0.3, 0.45, -26.5);
    group.add(rail);
  });

  // Grand Archway Gatehouse at z = -35.5
  const gateGroup = new THREE.Group();
  gateGroup.position.set(0, 0, -35.5);
  group.add(gateGroup);

  // Flanking grand gate towers
  [-5.6, 5.6].forEach((tx) => {
    const tower = new THREE.Mesh(new THREE.CylinderGeometry(2.1, 2.5, 16.5, 8), marbleMat);
    tower.position.set(tx, 7.6, 0);
    gateGroup.add(tower);

    const spire = new THREE.Mesh(new THREE.ConeGeometry(2.6, 6.2, 8), darkSlateMat);
    spire.position.set(tx, 18.8, 0);
    gateGroup.add(spire);

    const band = new THREE.Mesh(new THREE.TorusGeometry(2.25, 0.14, 6, 16), cyanGlowMat);
    band.rotation.x = Math.PI / 2;
    band.position.set(tx, 14.5, 0);
    gateGroup.add(band);
  });

  // Gate arch lintel & luminous cyan portal doorway
  const gateLintel = new THREE.Mesh(new THREE.BoxGeometry(10.5, 3.2, 2.8), marbleMat);
  gateLintel.position.set(0, 11.2, 0);
  gateGroup.add(gateLintel);

  const gateCrest = new THREE.Mesh(new THREE.ConeGeometry(4.2, 6.5, 4), trimStoneMat);
  gateCrest.rotation.y = Math.PI / 4;
  gateCrest.position.set(0, 15.8, 0);
  gateGroup.add(gateCrest);

  const portalGlow = new THREE.Mesh(
    new THREE.PlaneGeometry(6.4, 9.6),
    new THREE.MeshBasicMaterial({ color: 0x7dd3fc, transparent: true, opacity: 0.78, side: THREE.DoubleSide })
  );
  portalGlow.position.set(0, 4.9, 0.8);
  gateGroup.add(portalGlow);

  const portalCore = new THREE.Mesh(
    new THREE.PlaneGeometry(4.2, 7.8),
    new THREE.MeshBasicMaterial({ color: 0xe0f2fe, transparent: true, opacity: 0.9, side: THREE.DoubleSide })
  );
  portalCore.position.set(0, 4.6, 0.9);
  gateGroup.add(portalCore);

  // 5) Flanking Banner Towers with Royal Blue Sword Banners (Left & Right)
  [-12.8, 12.8].forEach((bx) => {
    const bTower = new THREE.Group();
    bTower.position.set(bx, 0, -23.5);
    group.add(bTower);

    const col = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.85, 13.5, 8), marbleMat);
    col.position.y = 6.2;
    bTower.add(col);

    const roof = new THREE.Mesh(new THREE.ConeGeometry(2.1, 4.6, 8), darkSlateMat);
    roof.position.y = 15.2;
    bTower.add(roof);

    // Royal blue sword banner hanging on the front face
    const banner = new THREE.Mesh(new THREE.PlaneGeometry(2.8, 5.4), bannerMat);
    banner.position.set(0, 7.6, 1.85);
    bTower.add(banner);
  });

  // Distant floating sky-citadel spires in far background (left & right horizon)
  [
    { x: -27, z: -28, h: 16, r: 2.2 },
    { x: 27,  z: -28, h: 16, r: 2.2 },
    { x: -38, z: -18, h: 13, r: 1.9 },
    { x: 38,  z: -18, h: 13, r: 1.9 },
    { x: -21, z: -42, h: 20, r: 2.6 },
    { x: 21,  z: -42, h: 20, r: 2.6 }
  ].forEach((sp) => {
    const t = new THREE.Mesh(new THREE.CylinderGeometry(sp.r * 0.82, sp.r, sp.h, 7), trimStoneMat);
    t.position.set(sp.x, sp.h * 0.5 - 3, sp.z);
    group.add(t);

    const c = new THREE.Mesh(new THREE.ConeGeometry(sp.r * 1.12, sp.r * 2.4, 7), darkSlateMat);
    c.position.set(sp.x, sp.h - 3 + sp.r * 1.2, sp.z);
    group.add(c);
  });

  // 6) South Foreground Bridge Stub
  const southBridge = new THREE.Mesh(new THREE.BoxGeometry(5.6, 1.2, 11), marbleMat);
  southBridge.position.set(0, -0.58, 22.2);
  group.add(southBridge);
  [-2.75, 2.75].forEach((sx) => {
    const strip = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.14, 10.6), brightCyanMat);
    strip.position.set(sx, 0.08, 22.2);
    group.add(strip);
  });

  // 7) Sea of Floating Billowing White Clouds beneath & around the arena
  const cloudRing = new THREE.Group();
  group.add(cloudRing);
  const puffGeo = new THREE.DodecahedronGeometry(1, 1);

  for (let i = 0; i < 28; i++) {
    const a = (i / 28) * Math.PI * 2;
    const dist = 21 + (i % 4) * 7.5;
    const cy = -2.2 - (i % 3) * 1.4;
    const cluster = new THREE.Group();
    cluster.position.set(Math.cos(a) * dist, cy, Math.sin(a) * dist);

    for (let k = 0; k < 3; k++) {
      const puff = new THREE.Mesh(puffGeo, k === 2 ? cloudTintMat : cloudMat);
      const sx = 3.2 + ((i + k) % 3) * 1.6;
      const sy = 1.6 + (k % 2) * 0.8;
      puff.scale.set(sx, sy, sx * 0.85);
      puff.position.set((k - 1) * 2.6, (k % 2) * 0.55, (k - 1) * 0.9);
      cluster.add(puff);
    }
    cloudRing.add(cluster);
  }

  // Dedicated bright celestial bounce light (only visible when Duel Arena is active)
  const skyHemi = new THREE.HemisphereLight(0xf0f9ff, 0x93c5fd, 0.65);
  group.add(skyHemi);

  return {
    group,
    setVisible(v) {
      group.visible = Boolean(v);
    },
    update(elapsed) {
      if (!group.visible) return;
      for (let i = 0; i < crystals.length; i++) {
        const cr = crystals[i];
        cr.mesh.position.y = cr.baseY + Math.sin(elapsed * 2.2 + cr.phase) * 0.18;
        cr.mesh.rotation.y = elapsed * 0.85 + cr.phase;
      }
      cloudRing.rotation.y = elapsed * 0.012;
      portalCore.material.opacity = 0.82 + Math.sin(elapsed * 3.1) * 0.12;
    }
  };
}
