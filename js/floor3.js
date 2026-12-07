import * as THREE from 'three';

/**
 * SAO Aincrad Floor 3 Dual 3D Environment (v21.58)
 * - variant 'dungeon' (3-1): Magma Volcanic Terrain (마그마 고블린 화산지대)
 * - variant 'boss'    (3F) : Goblin Archmage Arcane Sanctum (고블린 대마법사 비전 성소)
 * Mobile-optimized procedural Three.js geometry & canvas textures.
 */
export function createFloor3Arena(scene) {
  const root = new THREE.Group();
  root.visible = false;
  scene.add(root);

  const magmaGroup = new THREE.Group();
  const mageGroup = new THREE.Group();
  root.add(magmaGroup);
  root.add(mageGroup);

  // =========================================================================
  // PART A: 3-1 MAGMA VOLCANIC TERRAIN (마그마 분위기 지형)
  // =========================================================================
  function createMagmaFloorTex() {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 512;
    const g = c.getContext('2d');

    // Charred basalt / volcanic rock base
    const grad = g.createRadialGradient(256, 256, 18, 256, 256, 260);
    grad.addColorStop(0.0, '#2c1f1d');
    grad.addColorStop(0.58, '#201615');
    grad.addColorStop(0.86, '#181010');
    grad.addColorStop(1.0, '#120806');
    g.fillStyle = grad;
    g.fillRect(0, 0, 512, 512);

    // Volcanic ash speckles & rock grain
    for (let i = 0; i < 460; i++) {
      const px = Math.abs((Math.sin(i * 19.19) * 43758.5453) % 1) * 512;
      const py = Math.abs((Math.sin(i * 91.73) * 24634.6345) % 1) * 512;
      const r = 1.4 + (i % 5) * 1.1;
      g.fillStyle = i % 4 === 0 ? 'rgba(92, 54, 42, 0.25)' : 'rgba(12, 6, 5, 0.36)';
      g.beginPath();
      g.arc(px, py, r, 0, Math.PI * 2);
      g.fill();
    }

    // Glowing molten magma veins cracking across the basalt island
    const drawLavaCrack = (ang, len0, len1, spread) => {
      const x0 = 256 + Math.cos(ang) * len0;
      const y0 = 256 + Math.sin(ang) * len0;
      const xm = 256 + Math.cos(ang + spread) * ((len0 + len1) * 0.52);
      const ym = 256 + Math.sin(ang + spread) * ((len0 + len1) * 0.52);
      const x1 = 256 + Math.cos(ang - spread * 0.6) * len1;
      const y1 = 256 + Math.sin(ang - spread * 0.6) * len1;

      g.strokeStyle = 'rgba(234, 88, 12, 0.42)';
      g.lineWidth = 10;
      g.lineCap = 'round';
      g.beginPath(); g.moveTo(x0, y0); g.lineTo(xm, ym); g.lineTo(x1, y1); g.stroke();

      g.strokeStyle = '#f97316';
      g.lineWidth = 4.2;
      g.beginPath(); g.moveTo(x0, y0); g.lineTo(xm, ym); g.lineTo(x1, y1); g.stroke();

      g.strokeStyle = '#fef08a';
      g.lineWidth = 1.6;
      g.beginPath(); g.moveTo(x0, y0); g.lineTo(xm, ym); g.lineTo(x1, y1); g.stroke();
    };

    for (let k = 0; k < 11; k++) {
      const a = (k / 11) * Math.PI * 2 + 0.18;
      drawLavaCrack(a, 34 + (k % 3) * 16, 212 + (k % 2) * 26, (k % 2 === 0 ? 1 : -1) * 0.13);
    }

    // Molten magma combat ring
    g.strokeStyle = 'rgba(249, 115, 22, 0.52)';
    g.lineWidth = 7;
    g.beginPath();
    g.arc(256, 256, 188, 0, Math.PI * 2);
    g.stroke();

    g.strokeStyle = 'rgba(254, 240, 138, 0.34)';
    g.lineWidth = 2;
    g.beginPath();
    g.arc(256, 256, 188, 0, Math.PI * 2);
    g.stroke();

    // Central magma fissure ring
    g.strokeStyle = 'rgba(239, 68, 68, 0.42)';
    g.lineWidth = 4;
    g.beginPath();
    g.arc(256, 256, 42, 0, Math.PI * 2);
    g.stroke();

    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  function createLavaLakeTex() {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 256;
    const g = c.getContext('2d');
    g.fillStyle = '#9a1c0b';
    g.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 65; i++) {
      const px = Math.abs((Math.sin(i * 31.7) * 43758.5) % 1) * 256;
      const py = Math.abs((Math.sin(i * 57.3) * 24634.6) % 1) * 256;
      const r = 10 + (i % 6) * 7;
      const rg = g.createRadialGradient(px, py, 2, px, py, r);
      rg.addColorStop(0, i % 3 === 0 ? 'rgba(254, 240, 138, 0.85)' : 'rgba(249, 115, 22, 0.8)');
      rg.addColorStop(0.55, 'rgba(220, 38, 38, 0.45)');
      rg.addColorStop(1, 'rgba(127, 29, 29, 0)');
      g.fillStyle = rg;
      g.beginPath();
      g.arc(px, py, r, 0, Math.PI * 2);
      g.fill();
    }
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(5, 5);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  function createBasaltRockTex() {
    const c = document.createElement('canvas');
    c.width = 128;
    c.height = 128;
    const g = c.getContext('2d');
    g.fillStyle = '#231919';
    g.fillRect(0, 0, 128, 128);
    const strata = ['#2c1e1d', '#1c1313', '#36221e', '#1a1111', '#291a19'];
    strata.forEach((col, idx) => {
      g.fillStyle = col;
      g.fillRect(0, idx * 26, 128, 22);
    });
    // Glowing lava veins running through rock base
    g.strokeStyle = '#f97316';
    g.lineWidth = 3;
    g.beginPath();
    g.moveTo(14, 128); g.lineTo(36, 94); g.lineTo(28, 66);
    g.moveTo(86, 128); g.lineTo(98, 98); g.lineTo(84, 72);
    g.stroke();
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  const magmaFloorTex = createMagmaFloorTex();
  const lavaLakeTex = createLavaLakeTex();
  const basaltTex = createBasaltRockTex();

  const lavaLakeMat = new THREE.MeshBasicMaterial({ map: lavaLakeTex, color: 0xff7a2e });
  const magmaFloorMat = new THREE.MeshStandardMaterial({
    map: magmaFloorTex,
    roughness: 0.88,
    metalness: 0.12
  });
  const basaltMat = new THREE.MeshStandardMaterial({
    map: basaltTex,
    roughness: 0.90,
    metalness: 0.10
  });
  const obsidianMat = new THREE.MeshStandardMaterial({
    color: 0x1a1216,
    roughness: 0.45,
    metalness: 0.35
  });
  const moltenCoreMat = new THREE.MeshBasicMaterial({
    color: 0xffa62b,
    transparent: true,
    opacity: 0.92
  });

  // 1) Surrounding Molten Lava Sea + Raised Obsidian Combat Island
  const lavaSea = new THREE.Mesh(new THREE.CircleGeometry(78, 36), lavaLakeMat);
  lavaSea.rotation.x = -Math.PI / 2;
  lavaSea.position.y = -0.35;
  magmaGroup.add(lavaSea);

  // Island basalt cliff skirt dropping into the lava sea
  const islandSkirt = new THREE.Mesh(new THREE.CylinderGeometry(21.2, 22.8, 0.72, 40), basaltMat);
  islandSkirt.position.y = -0.36;
  magmaGroup.add(islandSkirt);

  const magmaFloor = new THREE.Mesh(new THREE.CircleGeometry(21.2, 48), magmaFloorMat);
  magmaFloor.rotation.x = -Math.PI / 2;
  magmaFloor.position.y = 0.0;
  magmaFloor.receiveShadow = true;
  magmaGroup.add(magmaFloor);

  const magmaRimRing = new THREE.Mesh(
    new THREE.RingGeometry(16.05, 16.52, 48),
    new THREE.MeshBasicMaterial({ color: 0xf97316, transparent: true, opacity: 0.46, side: THREE.DoubleSide })
  );
  magmaRimRing.rotation.x = -Math.PI / 2;
  magmaRimRing.position.y = 0.03;
  magmaGroup.add(magmaRimRing);

  // 2) Jagged Volcanic Basalt Spires & Obsidian Ridges around the Lava Lake
  const spireGeo = new THREE.ConeGeometry(1, 1, 6);
  const boulderGeo = new THREE.DodecahedronGeometry(1, 0);
  for (let i = 0; i < 22; i++) {
    const ang = (i / 22) * Math.PI * 2 + (i % 2) * 0.07;
    const isSouthCam = Math.sin(ang) > 0.56 && Math.abs(Math.cos(ang)) < 0.62;
    const dist = (isSouthCam ? 30.5 : 23.2) + (i % 3) * 3.6;
    const h = isSouthCam ? (3.0 + (i % 2) * 1.4) : (7.8 + (i % 4) * 3.8);
    const rad = isSouthCam ? 3.2 : (2.6 + (i % 3) * 1.5);

    const spire = new THREE.Mesh(spireGeo, i % 3 === 0 ? obsidianMat : basaltMat);
    spire.position.set(Math.cos(ang) * dist, h * 0.46 - 0.3, Math.sin(ang) * dist);
    spire.scale.set(rad, h, rad * (0.85 + (i % 3) * 0.14));
    spire.rotation.y = i * 0.85;
    spire.rotation.z = ((i % 3) - 1) * 0.08;
    magmaGroup.add(spire);

    if (!isSouthCam && i % 2 === 0) {
      const rock = new THREE.Mesh(boulderGeo, obsidianMat);
      const rDist = 17.5 + (i % 3) * 1.3;
      rock.position.set(Math.cos(ang + 0.12) * rDist, 0.55, Math.sin(ang + 0.12) * rDist);
      rock.scale.set(1.15 + (i % 2) * 0.55, 0.72 + (i % 3) * 0.32, 1.0 + (i % 2) * 0.45);
      rock.rotation.set(i * 0.3, i * 0.9, 0.15);
      magmaGroup.add(rock);
    }
  }

  // 3) Glowing Magma Vents / Bubbling Lava Geysers along the Rim
  const lavaVents = [];
  const ventCraterGeo = new THREE.CylinderGeometry(1.05, 1.55, 0.75, 7);
  const ventPoolGeo = new THREE.CircleGeometry(0.95, 12);
  const ventPlumeGeo = new THREE.ConeGeometry(0.45, 1.55, 6);
  const ventAngles = [-2.55, -1.85, -1.25, -0.55, 0.22, 2.92];
  ventAngles.forEach((a, idx) => {
    const grp = new THREE.Group();
    const r = 17.6 + (idx % 2) * 1.2;
    grp.position.set(Math.cos(a) * r, 0, Math.sin(a) * r);
    const crater = new THREE.Mesh(ventCraterGeo, basaltMat);
    crater.position.y = 0.34;
    const pool = new THREE.Mesh(ventPoolGeo, moltenCoreMat);
    pool.rotation.x = -Math.PI / 2;
    pool.position.y = 0.73;
    const plume = new THREE.Mesh(
      ventPlumeGeo,
      new THREE.MeshBasicMaterial({ color: 0xf97316, transparent: true, opacity: 0.78 })
    );
    plume.position.y = 1.25;
    grp.add(crater, pool, plume);
    magmaGroup.add(grp);
    lavaVents.push({ pool, plume, phase: idx * 1.15 });
  });

  // 4) Rising Volcanic Embers
  const emberCount = 68;
  const emberPos = new Float32Array(emberCount * 3);
  const emberSeeds = [];
  for (let i = 0; i < emberCount; i++) {
    const a = Math.random() * Math.PI * 2;
    const r = 2.5 + Math.random() * 18.5;
    const y = 0.25 + Math.random() * 5.8;
    emberPos[i * 3] = Math.cos(a) * r;
    emberPos[i * 3 + 1] = y;
    emberPos[i * 3 + 2] = Math.sin(a) * r;
    emberSeeds.push({ x0: emberPos[i * 3], z0: emberPos[i * 3 + 2], y0: y, spd: 0.65 + Math.random() * 0.85, ph: Math.random() * 6.28 });
  }
  const emberGeo = new THREE.BufferGeometry();
  emberGeo.setAttribute('position', new THREE.BufferAttribute(emberPos, 3));
  const emberMat = new THREE.PointsMaterial({
    color: 0xff8c24,
    size: 0.25,
    transparent: true,
    opacity: 0.88,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  });
  magmaGroup.add(new THREE.Points(emberGeo, emberMat));

  // =========================================================================
  // PART B: 3F BOSS — GOBLIN ARCHMAGE ARCANE SANCTUM (고블린 마법사 전용 비전 성소)
  // =========================================================================
  function createMageFloorTex() {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 512;
    const g = c.getContext('2d');

    // Polished dark indigo-obsidian sanctum stone
    const grad = g.createRadialGradient(256, 256, 16, 256, 256, 256);
    grad.addColorStop(0.0, '#24183b');
    grad.addColorStop(0.55, '#19112b');
    grad.addColorStop(0.86, '#100b1e');
    grad.addColorStop(1.0, '#090612');
    g.fillStyle = grad;
    g.fillRect(0, 0, 512, 512);

    // Subtle concentric stone slab seams
    g.strokeStyle = 'rgba(139, 92, 246, 0.16)';
    g.lineWidth = 2;
    [76, 134, 192, 238].forEach((rad) => {
      g.beginPath(); g.arc(256, 256, rad, 0, Math.PI * 2); g.stroke();
    });
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      g.beginPath();
      g.moveTo(256 + Math.cos(a) * 76, 256 + Math.sin(a) * 76);
      g.lineTo(256 + Math.cos(a) * 246, 256 + Math.sin(a) * 246);
      g.stroke();
    }

    // Glowing Grand Arcane Hexagram Magic Circle (matches Goblin Mage's purple wand + emerald druid staff!)
    const drawPoly = (rad, sides, rot, strokeStyle, lw) => {
      g.strokeStyle = strokeStyle;
      g.lineWidth = lw;
      g.beginPath();
      for (let i = 0; i <= sides; i++) {
        const a = rot + (i / sides) * Math.PI * 2;
        const x = 256 + Math.cos(a) * rad;
        const y = 256 + Math.sin(a) * rad;
        if (i === 0) g.moveTo(x, y); else g.lineTo(x, y);
      }
      g.stroke();
    };

    // Outer arcane boundary circle
    g.strokeStyle = 'rgba(168, 85, 247, 0.62)';
    g.lineWidth = 5;
    g.beginPath(); g.arc(256, 256, 190, 0, Math.PI * 2); g.stroke();

    g.strokeStyle = 'rgba(74, 222, 128, 0.42)';
    g.lineWidth = 2.5;
    g.setLineDash([10, 8]);
    g.beginPath(); g.arc(256, 256, 174, 0, Math.PI * 2); g.stroke();
    g.setLineDash([]);

    // Interlocking Arcane Triangles (Hexagram)
    drawPoly(138, 3, -Math.PI / 2, 'rgba(192, 132, 252, 0.56)', 3.5);
    drawPoly(138, 3,  Math.PI / 2, 'rgba(52, 211, 153, 0.48)', 3.5);
    drawPoly(78, 6, 0, 'rgba(244, 114, 182, 0.46)', 2.4);

    // 6 Rune Nodes at hexagram vertices
    for (let i = 0; i < 6; i++) {
      const a = -Math.PI / 2 + (i / 6) * Math.PI * 2;
      const nx = 256 + Math.cos(a) * 138;
      const ny = 256 + Math.sin(a) * 138;
      g.fillStyle = i % 2 === 0 ? 'rgba(192, 132, 252, 0.85)' : 'rgba(74, 222, 128, 0.82)';
      g.beginPath(); g.arc(nx, ny, 7.5, 0, Math.PI * 2); g.fill();
      g.strokeStyle = '#ffffff';
      g.lineWidth = 1.6;
      g.beginPath(); g.arc(nx, ny, 12, 0, Math.PI * 2); g.stroke();
    }

    // Center arcane eye ring
    g.strokeStyle = 'rgba(232, 121, 249, 0.72)';
    g.lineWidth = 3;
    g.beginPath(); g.arc(256, 256, 36, 0, Math.PI * 2); g.stroke();

    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  function createRuneRingTex() {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 256;
    const g = c.getContext('2d');
    g.clearRect(0, 0, 256, 256);
    g.strokeStyle = 'rgba(192, 132, 252, 0.85)';
    g.lineWidth = 4;
    g.beginPath(); g.arc(128, 128, 112, 0, Math.PI * 2); g.stroke();
    g.strokeStyle = 'rgba(74, 222, 128, 0.78)';
    g.lineWidth = 2.5;
    g.beginPath(); g.arc(128, 128, 96, 0, Math.PI * 2); g.stroke();
    // Glowing rune ticks between the two rings
    g.strokeStyle = 'rgba(245, 208, 254, 0.9)';
    g.lineWidth = 3;
    for (let i = 0; i < 24; i++) {
      const a = (i / 24) * Math.PI * 2;
      const r0 = i % 2 === 0 ? 97 : 100;
      const r1 = i % 2 === 0 ? 111 : 108;
      g.beginPath();
      g.moveTo(128 + Math.cos(a) * r0, 128 + Math.sin(a) * r0);
      g.lineTo(128 + Math.cos(a) * r1, 128 + Math.sin(a) * r1);
      g.stroke();
    }
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  function createArcaneBannerTex() {
    const c = document.createElement('canvas');
    c.width = 64;
    c.height = 128;
    const g = c.getContext('2d');
    g.fillStyle = '#1e1038';
    g.fillRect(0, 0, 64, 128);
    g.fillStyle = '#4c1d95';
    g.fillRect(7, 7, 50, 108);
    // Golden arcane star + emerald core
    g.strokeStyle = '#fde047';
    g.lineWidth = 3;
    g.beginPath();
    g.moveTo(32, 20); g.lineTo(48, 56); g.lineTo(32, 92); g.lineTo(16, 56); g.closePath();
    g.stroke();
    g.fillStyle = '#4ade80';
    g.beginPath(); g.arc(32, 56, 8, 0, Math.PI * 2); g.fill();
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  const mageFloorTex = createMageFloorTex();
  const runeRingTex = createRuneRingTex();
  const arcaneBannerTex = createArcaneBannerTex();

  const mageStoneMat = new THREE.MeshStandardMaterial({ color: 0x221836, roughness: 0.72, metalness: 0.22 });
  const mageTrimMat = new THREE.MeshStandardMaterial({ color: 0x432b6e, roughness: 0.55, metalness: 0.45 });
  const mageFloorMat = new THREE.MeshStandardMaterial({ map: mageFloorTex, roughness: 0.65, metalness: 0.18 });
  const voidAbyssMat = new THREE.MeshBasicMaterial({ color: 0x0b0618 });
  const violetCrystalMat = new THREE.MeshStandardMaterial({
    color: 0xc084fc, emissive: 0x9333ea, emissiveIntensity: 0.95, roughness: 0.18, metalness: 0.2
  });
  const emeraldCrystalMat = new THREE.MeshStandardMaterial({
    color: 0x6ee7b7, emissive: 0x10b981, emissiveIntensity: 0.90, roughness: 0.18, metalness: 0.2
  });
  const arcaneBannerMat = new THREE.MeshStandardMaterial({
    map: arcaneBannerTex, side: THREE.DoubleSide, roughness: 0.72
  });

  // 1) Abyssal Void Floor + Floating Arcane Sanctum Platform
  const voidApron = new THREE.Mesh(new THREE.CircleGeometry(78, 32), voidAbyssMat);
  voidApron.rotation.x = -Math.PI / 2;
  voidApron.position.y = -1.2;
  mageGroup.add(voidApron);

  const sanctumBase = new THREE.Mesh(new THREE.CylinderGeometry(20.6, 18.8, 1.2, 36), mageStoneMat);
  sanctumBase.position.y = -0.62;
  mageGroup.add(sanctumBase);

  const sanctumFloor = new THREE.Mesh(new THREE.CircleGeometry(20.6, 48), mageFloorMat);
  sanctumFloor.rotation.x = -Math.PI / 2;
  sanctumFloor.position.y = 0.0;
  sanctumFloor.receiveShadow = true;
  mageGroup.add(sanctumFloor);

  // Rotating Glowing Holographic Rune Circle hovering just above floor!
  const floorRuneRing = new THREE.Mesh(
    new THREE.PlaneGeometry(33.2, 33.2),
    new THREE.MeshBasicMaterial({
      map: runeRingTex,
      transparent: true,
      opacity: 0.55,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide
    })
  );
  floorRuneRing.rotation.x = -Math.PI / 2;
  floorRuneRing.position.y = 0.05;
  mageGroup.add(floorRuneRing);

  // 2) 6 Arcane Obelisk Pillars with Levitating Spinning Mana Crystals
  const mageCrystals = [];
  const obeliskGeo = new THREE.CylinderGeometry(0.65, 1.05, 6.2, 6);
  const plinthGeo = new THREE.BoxGeometry(2.5, 0.75, 2.5);
  const crystalGeo = new THREE.OctahedronGeometry(0.72, 0);
  const haloGeo = new THREE.TorusGeometry(1.18, 0.055, 8, 24);

  for (let i = 0; i < 6; i++) {
    const a = -Math.PI / 2 + (i / 6) * Math.PI * 2 + Math.PI / 6;
    const isSouthCam = Math.sin(a) > 0.65;
    const r = isSouthCam ? 19.6 : 17.8;
    const pGrp = new THREE.Group();
    pGrp.position.set(Math.cos(a) * r, 0, Math.sin(a) * r);

    const plinth = new THREE.Mesh(plinthGeo, mageTrimMat);
    plinth.position.y = 0.38;
    const colH = isSouthCam ? 0.52 : 1.0;
    const obelisk = new THREE.Mesh(obeliskGeo, mageStoneMat);
    obelisk.scale.set(1, colH, 1);
    obelisk.position.y = 0.72 + 3.1 * colH;

    const isEmerald = i % 2 === 1;
    const crys = new THREE.Mesh(crystalGeo, isEmerald ? emeraldCrystalMat : violetCrystalMat);
    const baseY = 0.72 + 6.2 * colH + 1.15;
    crys.position.y = baseY;
    crys.scale.set(0.85, 1.45, 0.85);

    const halo = new THREE.Mesh(
      haloGeo,
      new THREE.MeshBasicMaterial({
        color: isEmerald ? 0x34d399 : 0xc084fc,
        transparent: true,
        opacity: 0.72
      })
    );
    halo.position.y = baseY;
    halo.rotation.x = Math.PI / 2;

    pGrp.add(plinth, obelisk, crys, halo);
    mageGroup.add(pGrp);
    mageCrystals.push({ crys, halo, baseY, phase: i * 1.05 });
  }

  // 3) Grand Northern Archmage Sanctum Gate + Rotating Vertical Arcane Halo Portal!
  const northAltar = new THREE.Group();
  northAltar.position.set(0, 0, -17.6);
  const altarSteps = new THREE.Mesh(new THREE.BoxGeometry(9.6, 0.75, 3.8), mageTrimMat);
  altarSteps.position.y = 0.38;
  northAltar.add(altarSteps);

  [-4.4, 4.4].forEach((ax, idx) => {
    const tower = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.92, 8.2, 6), mageStoneMat);
    tower.position.set(ax, 4.1, 0);
    northAltar.add(tower);

    const bannerPole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 4.6, 6), mageTrimMat);
    bannerPole.position.set(ax * 1.38, 2.3, 0.8);
    const cloth = new THREE.Mesh(new THREE.PlaneGeometry(1.25, 2.45), arcaneBannerMat);
    cloth.position.set(ax * 1.38, 3.15, 0.88);
    northAltar.add(bannerPole, cloth);

    const orb = new THREE.Mesh(crystalGeo, idx === 0 ? violetCrystalMat : emeraldCrystalMat);
    orb.position.set(ax, 9.1, 0);
    orb.scale.set(0.95, 1.65, 0.95);
    northAltar.add(orb);
    mageCrystals.push({ crys: orb, halo: null, baseY: 9.1, phase: idx * 2.1 + 0.5 });
  });

  // Giant levitating vertical arcane magic circle behind the Goblin Archmage!
  const bossPortalRing = new THREE.Mesh(
    new THREE.PlaneGeometry(10.8, 10.8),
    new THREE.MeshBasicMaterial({
      map: runeRingTex,
      color: 0xd8b4fe,
      transparent: true,
      opacity: 0.78,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide
    })
  );
  bossPortalRing.position.set(0, 5.8, -0.35);
  northAltar.add(bossPortalRing);
  mageGroup.add(northAltar);

  // 4) Floating Outer Arcane Monolith Shards in the Abyss (depth & grandeur!)
  const floatingShards = [];
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2 + 0.25;
    if (Math.sin(a) > 0.62 && Math.abs(Math.cos(a)) < 0.55) continue;
    const dist = 25.5 + (i % 3) * 4.5;
    const baseY = 2.8 + (i % 4) * 2.2;
    const shard = new THREE.Mesh(
      new THREE.OctahedronGeometry(1.1 + (i % 3) * 0.45, 0),
      i % 2 === 0 ? mageStoneMat : mageTrimMat
    );
    shard.scale.set(0.75, 2.3, 0.75);
    shard.position.set(Math.cos(a) * dist, baseY, Math.sin(a) * dist);
    mageGroup.add(shard);
    floatingShards.push({ mesh: shard, baseY, phase: i * 0.8 });
  }

  // 5) Drifting Arcane Mana Motes (Violet + Emerald)
  const moteCount = 72;
  const motePos = new Float32Array(moteCount * 3);
  const moteColors = new Float32Array(moteCount * 3);
  const moteSeeds = [];
  const colV = new THREE.Color(0xc084fc);
  const colE = new THREE.Color(0x4ade80);
  const colC = new THREE.Color(0x67e8f9);
  for (let i = 0; i < moteCount; i++) {
    const a = Math.random() * Math.PI * 2;
    const r = 2.0 + Math.random() * 19.0;
    const y = 0.4 + Math.random() * 6.5;
    motePos[i * 3] = Math.cos(a) * r;
    motePos[i * 3 + 1] = y;
    motePos[i * 3 + 2] = Math.sin(a) * r;
    const cc = i % 3 === 0 ? colV : (i % 3 === 1 ? colE : colC);
    moteColors[i * 3] = cc.r;
    moteColors[i * 3 + 1] = cc.g;
    moteColors[i * 3 + 2] = cc.b;
    moteSeeds.push({ x0: motePos[i * 3], z0: motePos[i * 3 + 2], y0: y, spd: 0.32 + Math.random() * 0.48, ph: Math.random() * 6.28 });
  }
  const moteGeo = new THREE.BufferGeometry();
  moteGeo.setAttribute('position', new THREE.BufferAttribute(motePos, 3));
  moteGeo.setAttribute('color', new THREE.BufferAttribute(moteColors, 3));
  const moteMat = new THREE.PointsMaterial({
    size: 0.24,
    vertexColors: true,
    transparent: true,
    opacity: 0.88,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  });
  mageGroup.add(new THREE.Points(moteGeo, moteMat));

  let activeVariant = 'dungeon';

  return {
    group: root,
    setVisible(vis, variant = 'dungeon') {
      root.visible = Boolean(vis);
      activeVariant = variant === 'boss' ? 'boss' : 'dungeon';
      magmaGroup.visible = activeVariant === 'dungeon';
      mageGroup.visible = activeVariant === 'boss';
    },
    update(timeSec) {
      if (!root.visible) return;
      if (activeVariant === 'dungeon') {
        // Animate lava lake UV drift & pulsing molten heat
        lavaLakeTex.offset.x = (timeSec * 0.018) % 1;
        lavaLakeTex.offset.y = (timeSec * 0.012) % 1;
        const heatPulse = 0.88 + Math.sin(timeSec * 2.8) * 0.12;
        magmaRimRing.material.opacity = 0.34 + (heatPulse - 0.88) * 1.1;

        for (let i = 0; i < lavaVents.length; i++) {
          const v = lavaVents[i];
          const p = 0.82 + Math.sin(timeSec * 6.5 + v.phase) * 0.24 + Math.sin(timeSec * 11.2 + v.phase) * 0.10;
          v.plume.scale.set(0.85 + p * 0.18, p * 1.15, 0.85 + p * 0.18);
          v.pool.scale.setScalar(0.92 + Math.sin(timeSec * 4.5 + v.phase) * 0.09);
        }

        const arr = emberGeo.attributes.position.array;
        for (let i = 0; i < emberCount; i++) {
          const s = emberSeeds[i];
          const ny = (s.y0 + timeSec * s.spd) % 6.2;
          arr[i * 3] = s.x0 + Math.sin(timeSec * 1.6 + s.ph) * 0.65;
          arr[i * 3 + 1] = 0.25 + ny;
          arr[i * 3 + 2] = s.z0 + Math.cos(timeSec * 1.3 + s.ph) * 0.55;
        }
        emberGeo.attributes.position.needsUpdate = true;
      } else {
        // Animate Goblin Archmage Arcane Sanctum!
        floorRuneRing.rotation.z = timeSec * 0.18;
        bossPortalRing.rotation.z = -timeSec * 0.42;
        bossPortalRing.scale.setScalar(0.96 + Math.sin(timeSec * 2.2) * 0.05);

        for (let i = 0; i < mageCrystals.length; i++) {
          const mc = mageCrystals[i];
          const bob = Math.sin(timeSec * 2.1 + mc.phase) * 0.26;
          mc.crys.position.y = mc.baseY + bob;
          mc.crys.rotation.y = timeSec * 1.25 + mc.phase;
          if (mc.halo) {
            mc.halo.position.y = mc.baseY + bob;
            mc.halo.rotation.z = -timeSec * 1.6 + mc.phase;
          }
        }
        for (let i = 0; i < floatingShards.length; i++) {
          const fs = floatingShards[i];
          fs.mesh.position.y = fs.baseY + Math.sin(timeSec * 1.1 + fs.phase) * 0.55;
          fs.mesh.rotation.y = timeSec * 0.22 + fs.phase;
        }

        const arr = moteGeo.attributes.position.array;
        for (let i = 0; i < moteCount; i++) {
          const s = moteSeeds[i];
          const ny = (s.y0 + timeSec * s.spd) % 6.8;
          arr[i * 3] = s.x0 + Math.sin(timeSec * 1.1 + s.ph) * 0.72;
          arr[i * 3 + 1] = 0.35 + ny;
          arr[i * 3 + 2] = s.z0 + Math.cos(timeSec * 0.95 + s.ph) * 0.68;
        }
        moteGeo.attributes.position.needsUpdate = true;
      }
    }
  };
}
