import * as THREE from 'three';

/**
 * SAO Aincrad Floor 3 Dual 3D Environment (v21.59)
 * - variant 'dungeon' (3-1): Steady Volcanic Magma Terrain (Z-fighting completely fixed, no strobing)
 * - variant 'boss'    (3F) : Ancient Mossy Rune-Stone Ruin Courtyard (Grounded, atmospheric Goblin Mage lair)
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
  // PART A: 3-1 MAGMA VOLCANIC TERRAIN (안정적인 용암 화산 지형 — 깜빡임 완전 제거)
  // =========================================================================
  function createMagmaFloorTex() {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 512;
    const g = c.getContext('2d');

    // Warm dark basalt volcanic plateau (clear contrast for combat readability)
    const grad = g.createRadialGradient(256, 256, 18, 256, 256, 256);
    grad.addColorStop(0.0, '#3a2926');
    grad.addColorStop(0.55, '#2b1e1c');
    grad.addColorStop(0.86, '#1f1514');
    grad.addColorStop(1.0, '#160d0b');
    g.fillStyle = grad;
    g.fillRect(0, 0, 512, 512);

    // Subtle volcanic stone grit & cooled lava plates
    for (let i = 0; i < 420; i++) {
      const px = Math.abs((Math.sin(i * 19.19) * 43758.5453) % 1) * 512;
      const py = Math.abs((Math.sin(i * 91.73) * 24634.6345) % 1) * 512;
      const r = 1.6 + (i % 5) * 1.2;
      g.fillStyle = i % 4 === 0 ? 'rgba(110, 68, 52, 0.24)' : 'rgba(15, 9, 8, 0.30)';
      g.beginPath();
      g.arc(px, py, r, 0, Math.PI * 2);
      g.fill();
    }

    // Steady molten magma fissures along the rock crust (tasteful, warm, non-strobing)
    const drawLavaCrack = (ang, len0, len1, spread) => {
      const x0 = 256 + Math.cos(ang) * len0;
      const y0 = 256 + Math.sin(ang) * len0;
      const xm = 256 + Math.cos(ang + spread) * ((len0 + len1) * 0.52);
      const ym = 256 + Math.sin(ang + spread) * ((len0 + len1) * 0.52);
      const x1 = 256 + Math.cos(ang - spread * 0.6) * len1;
      const y1 = 256 + Math.sin(ang - spread * 0.6) * len1;

      g.strokeStyle = 'rgba(234, 88, 12, 0.34)';
      g.lineWidth = 9;
      g.lineCap = 'round';
      g.beginPath(); g.moveTo(x0, y0); g.lineTo(xm, ym); g.lineTo(x1, y1); g.stroke();

      g.strokeStyle = '#ea580c';
      g.lineWidth = 3.6;
      g.beginPath(); g.moveTo(x0, y0); g.lineTo(xm, ym); g.lineTo(x1, y1); g.stroke();

      g.strokeStyle = '#fdba74';
      g.lineWidth = 1.4;
      g.beginPath(); g.moveTo(x0, y0); g.lineTo(xm, ym); g.lineTo(x1, y1); g.stroke();
    };

    for (let k = 0; k < 9; k++) {
      const a = (k / 9) * Math.PI * 2 + 0.22;
      drawLavaCrack(a, 54 + (k % 3) * 18, 210 + (k % 2) * 24, (k % 2 === 0 ? 1 : -1) * 0.14);
    }

    // Subtle combat boundary scorched ring
    g.strokeStyle = 'rgba(234, 88, 12, 0.45)';
    g.lineWidth = 6;
    g.beginPath();
    g.arc(256, 256, 188, 0, Math.PI * 2);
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
    g.fillStyle = '#7c1a0a';
    g.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 48; i++) {
      const px = Math.abs((Math.sin(i * 31.7) * 43758.5) % 1) * 256;
      const py = Math.abs((Math.sin(i * 57.3) * 24634.6) % 1) * 256;
      const r = 12 + (i % 6) * 8;
      const rg = g.createRadialGradient(px, py, 2, px, py, r);
      rg.addColorStop(0, i % 3 === 0 ? 'rgba(253, 186, 116, 0.72)' : 'rgba(234, 88, 12, 0.68)');
      rg.addColorStop(0.55, 'rgba(185, 28, 28, 0.40)');
      rg.addColorStop(1, 'rgba(124, 26, 10, 0)');
      g.fillStyle = rg;
      g.beginPath();
      g.arc(px, py, r, 0, Math.PI * 2);
      g.fill();
    }
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(4, 4);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  function createBasaltRockTex() {
    const c = document.createElement('canvas');
    c.width = 128;
    c.height = 128;
    const g = c.getContext('2d');
    g.fillStyle = '#271c1b';
    g.fillRect(0, 0, 128, 128);
    const strata = ['#322321', '#211716', '#3a2723', '#1e1414', '#2c1e1c'];
    strata.forEach((col, idx) => {
      g.fillStyle = col;
      g.fillRect(0, idx * 26, 128, 22);
    });
    // Subtle magma glow near cliff waterline only
    const baseGlow = g.createLinearGradient(0, 96, 0, 128);
    baseGlow.addColorStop(0, 'rgba(234, 88, 12, 0)');
    baseGlow.addColorStop(1, 'rgba(234, 88, 12, 0.45)');
    g.fillStyle = baseGlow;
    g.fillRect(0, 96, 128, 32);
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  const magmaFloorTex = createMagmaFloorTex();
  const lavaLakeTex = createLavaLakeTex();
  const basaltTex = createBasaltRockTex();

  const lavaLakeMat = new THREE.MeshBasicMaterial({ map: lavaLakeTex, color: 0xe66828 });
  const magmaFloorMat = new THREE.MeshStandardMaterial({
    map: magmaFloorTex,
    roughness: 0.88,
    metalness: 0.08
  });
  const basaltMat = new THREE.MeshStandardMaterial({
    map: basaltTex,
    roughness: 0.90,
    metalness: 0.08
  });
  const obsidianMat = new THREE.MeshStandardMaterial({
    color: 0x22181c,
    roughness: 0.52,
    metalness: 0.25
  });
  const moltenCoreMat = new THREE.MeshBasicMaterial({
    color: 0xfb923c,
    transparent: true,
    opacity: 0.88
  });

  // 1) Surrounding Molten Lava Sea (safely below island) + Open-Ended Cliff Skirt (ZERO Z-fighting!)
  const lavaSea = new THREE.Mesh(new THREE.CircleGeometry(78, 36), lavaLakeMat);
  lavaSea.rotation.x = -Math.PI / 2;
  lavaSea.position.y = -0.58;
  magmaGroup.add(lavaSea);

  // CRITICAL: openEnded = true & y = -0.40 so NO top cap ever overlaps magmaFloor at y = 0.0!
  const islandSkirt = new THREE.Mesh(new THREE.CylinderGeometry(21.15, 22.8, 0.72, 40, 1, true), basaltMat);
  islandSkirt.position.y = -0.40;
  magmaGroup.add(islandSkirt);

  const magmaFloor = new THREE.Mesh(new THREE.CircleGeometry(21.2, 48), magmaFloorMat);
  magmaFloor.rotation.x = -Math.PI / 2;
  magmaFloor.position.y = 0.0;
  magmaFloor.receiveShadow = true;
  magmaGroup.add(magmaFloor);

  const magmaRimRing = new THREE.Mesh(
    new THREE.RingGeometry(16.05, 16.46, 48),
    new THREE.MeshBasicMaterial({ color: 0xea580c, transparent: true, opacity: 0.36, side: THREE.DoubleSide })
  );
  magmaRimRing.rotation.x = -Math.PI / 2;
  magmaRimRing.position.y = 0.04;
  magmaGroup.add(magmaRimRing);

  // 2) Volcanic Basalt Spires & Obsidian Outcrops around the Lava Lake
  const spireGeo = new THREE.ConeGeometry(1, 1, 6);
  const boulderGeo = new THREE.DodecahedronGeometry(1, 0);
  for (let i = 0; i < 20; i++) {
    const ang = (i / 20) * Math.PI * 2 + (i % 2) * 0.07;
    const isSouthCam = Math.sin(ang) > 0.56 && Math.abs(Math.cos(ang)) < 0.62;
    const dist = (isSouthCam ? 30.5 : 23.4) + (i % 3) * 3.5;
    const h = isSouthCam ? (2.8 + (i % 2) * 1.2) : (7.4 + (i % 4) * 3.4);
    const rad = isSouthCam ? 3.0 : (2.6 + (i % 3) * 1.4);

    const spire = new THREE.Mesh(spireGeo, i % 3 === 0 ? obsidianMat : basaltMat);
    spire.position.set(Math.cos(ang) * dist, h * 0.45 - 0.5, Math.sin(ang) * dist);
    spire.scale.set(rad, h, rad * (0.85 + (i % 3) * 0.14));
    spire.rotation.y = i * 0.85;
    spire.rotation.z = ((i % 3) - 1) * 0.07;
    magmaGroup.add(spire);

    if (!isSouthCam && i % 2 === 0) {
      const rock = new THREE.Mesh(boulderGeo, obsidianMat);
      const rDist = 17.7 + (i % 3) * 1.2;
      rock.position.set(Math.cos(ang + 0.12) * rDist, 0.5, Math.sin(ang + 0.12) * rDist);
      rock.scale.set(1.1 + (i % 2) * 0.5, 0.68 + (i % 3) * 0.28, 0.98 + (i % 2) * 0.4);
      rock.rotation.set(i * 0.3, i * 0.9, 0.15);
      magmaGroup.add(rock);
    }
  }

  // 3) Calm Glowing Lava Pools along the Outer Rim (no harsh strobe!)
  const lavaVents = [];
  const ventCraterGeo = new THREE.CylinderGeometry(1.05, 1.55, 0.68, 7);
  const ventPoolGeo = new THREE.CircleGeometry(0.92, 12);
  const ventAngles = [-2.55, -1.85, -1.25, -0.55, 0.22, 2.92];
  ventAngles.forEach((a, idx) => {
    const grp = new THREE.Group();
    const r = 17.8 + (idx % 2) * 1.1;
    grp.position.set(Math.cos(a) * r, 0, Math.sin(a) * r);
    const crater = new THREE.Mesh(ventCraterGeo, basaltMat);
    crater.position.y = 0.30;
    const pool = new THREE.Mesh(ventPoolGeo, moltenCoreMat);
    pool.rotation.x = -Math.PI / 2;
    pool.position.y = 0.66;
    grp.add(crater, pool);
    magmaGroup.add(grp);
    lavaVents.push({ pool, phase: idx * 1.15 });
  });

  // 4) Gentle Drifting Volcanic Embers (soft, sparse — never distracting)
  const emberCount = 42;
  const emberPos = new Float32Array(emberCount * 3);
  const emberSeeds = [];
  for (let i = 0; i < emberCount; i++) {
    const a = Math.random() * Math.PI * 2;
    const r = 4.5 + Math.random() * 16.5;
    const y = 0.4 + Math.random() * 5.2;
    emberPos[i * 3] = Math.cos(a) * r;
    emberPos[i * 3 + 1] = y;
    emberPos[i * 3 + 2] = Math.sin(a) * r;
    emberSeeds.push({ x0: emberPos[i * 3], z0: emberPos[i * 3 + 2], y0: y, spd: 0.42 + Math.random() * 0.52, ph: Math.random() * 6.28 });
  }
  const emberGeo = new THREE.BufferGeometry();
  emberGeo.setAttribute('position', new THREE.BufferAttribute(emberPos, 3));
  const emberMat = new THREE.PointsMaterial({
    color: 0xfb923c,
    size: 0.20,
    transparent: true,
    opacity: 0.65,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  });
  magmaGroup.add(new THREE.Points(emberGeo, emberMat));

  // =========================================================================
  // PART B: 3F BOSS — ANCIENT MOSSY RUNE-STONE RUIN COURTYARD
  //         (고블린 마법사 전용 — 차분하고 분위기 있는 고대 석조 마법 유적 공터)
  // =========================================================================
  function createMageCourtyardTex() {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 512;
    const g = c.getContext('2d');

    // Weathered twilight slate & mossy stone courtyard (grounded, natural, clean contrast)
    const grad = g.createRadialGradient(256, 256, 20, 256, 256, 256);
    grad.addColorStop(0.0, '#363442');
    grad.addColorStop(0.55, '#2b2936');
    grad.addColorStop(0.84, '#22212c');
    grad.addColorStop(1.0, '#191922');
    g.fillStyle = grad;
    g.fillRect(0, 0, 512, 512);

    // Subtle mossy patches along outer rim & cracks
    for (let i = 0; i < 60; i++) {
      const a = (i / 60) * Math.PI * 2 + (i % 3) * 0.2;
      const dist = 128 + (i % 5) * 26;
      const px = 256 + Math.cos(a) * dist;
      const py = 256 + Math.sin(a) * dist;
      const r = 10 + (i % 4) * 7;
      g.fillStyle = i % 2 === 0 ? 'rgba(54, 83, 66, 0.26)' : 'rgba(38, 62, 52, 0.22)';
      g.beginPath(); g.arc(px, py, r, 0, Math.PI * 2); g.fill();
    }

    // Concentric weathered stone slab rings & radial stone joints
    g.strokeStyle = 'rgba(18, 17, 25, 0.45)';
    g.lineWidth = 2.5;
    [62, 118, 174, 224].forEach((rad) => {
      g.beginPath(); g.arc(256, 256, rad, 0, Math.PI * 2); g.stroke();
    });
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2;
      g.beginPath();
      g.moveTo(256 + Math.cos(a) * 62, 256 + Math.sin(a) * 62);
      g.lineTo(256 + Math.cos(a) * 238, 256 + Math.sin(a) * 238);
      g.stroke();
    }

    // Understated carved stone mage circle (muted dusty-violet & sage-emerald stone inlay)
    g.strokeStyle = 'rgba(147, 116, 196, 0.34)';
    g.lineWidth = 3.5;
    g.beginPath(); g.arc(256, 256, 186, 0, Math.PI * 2); g.stroke();

    g.strokeStyle = 'rgba(110, 195, 155, 0.28)';
    g.lineWidth = 2;
    g.setLineDash([8, 10]);
    g.beginPath(); g.arc(256, 256, 172, 0, Math.PI * 2); g.stroke();
    g.setLineDash([]);

    // Simple engraved center diamond & 4 cardinal stone runes (modest, atmospheric)
    g.strokeStyle = 'rgba(167, 139, 214, 0.30)';
    g.lineWidth = 2.2;
    g.beginPath();
    g.moveTo(256, 150); g.lineTo(362, 256); g.lineTo(256, 362); g.lineTo(150, 256); g.closePath();
    g.stroke();

    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI * 2;
      const rx = 256 + Math.cos(a) * 106;
      const ry = 256 + Math.sin(a) * 106;
      g.fillStyle = i % 2 === 0 ? 'rgba(167, 139, 250, 0.38)' : 'rgba(110, 231, 183, 0.34)';
      g.beginPath(); g.arc(rx, ry, 5.5, 0, Math.PI * 2); g.fill();
    }

    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  function createRuinedStoneTex() {
    const c = document.createElement('canvas');
    c.width = 128;
    c.height = 128;
    const g = c.getContext('2d');
    g.fillStyle = '#383645';
    g.fillRect(0, 0, 128, 128);
    for (let y = 0; y < 128; y += 32) {
      g.fillStyle = y % 64 === 0 ? '#424052' : '#312f3d';
      g.fillRect(0, y, 128, 29);
      g.fillStyle = '#1f1d28';
      g.fillRect(0, y + 29, 128, 3);
    }
    // Soft moss creeping up the lower stone
    const moss = g.createLinearGradient(0, 88, 0, 128);
    moss.addColorStop(0, 'rgba(54, 83, 66, 0)');
    moss.addColorStop(1, 'rgba(54, 83, 66, 0.55)');
    g.fillStyle = moss;
    g.fillRect(0, 88, 128, 40);
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  function createShamanBannerTex() {
    const c = document.createElement('canvas');
    c.width = 64;
    c.height = 128;
    const g = c.getContext('2d');
    g.fillStyle = '#241c33';
    g.fillRect(0, 0, 64, 128);
    g.fillStyle = '#3a2b52';
    g.fillRect(8, 8, 48, 104);
    // Modest goblin mage crescent & rune dot
    g.strokeStyle = '#c4b5fd';
    g.lineWidth = 2.6;
    g.beginPath(); g.arc(32, 54, 14, 0.3, Math.PI * 1.7); g.stroke();
    g.fillStyle = '#6ee7b7';
    g.beginPath(); g.arc(32, 54, 5, 0, Math.PI * 2); g.fill();
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  const mageFloorTex = createMageCourtyardTex();
  const ruinStoneTex = createRuinedStoneTex();
  const shamanBannerTex = createShamanBannerTex();

  const outerEarthMat = new THREE.MeshStandardMaterial({ color: 0x1b1c24, roughness: 0.95, metalness: 0.02 });
  const ruinStoneMat = new THREE.MeshStandardMaterial({ map: ruinStoneTex, roughness: 0.86, metalness: 0.08 });
  const darkSlateMat = new THREE.MeshStandardMaterial({ color: 0x2a2936, roughness: 0.82, metalness: 0.12 });
  const mossyRockMat = new THREE.MeshStandardMaterial({ color: 0x2c3330, roughness: 0.92, metalness: 0.05 });
  const mageFloorMat = new THREE.MeshStandardMaterial({ map: mageFloorTex, roughness: 0.80, metalness: 0.08 });
  const woodMat = new THREE.MeshStandardMaterial({ color: 0x3b2d26, roughness: 0.92 });
  const shamanBannerMat = new THREE.MeshStandardMaterial({ map: shamanBannerTex, side: THREE.DoubleSide, roughness: 0.82 });
  const softEmeraldFlameMat = new THREE.MeshBasicMaterial({ color: 0x6ee7b7, transparent: true, opacity: 0.82 });
  const softVioletStoneMat = new THREE.MeshStandardMaterial({
    color: 0xa78bfa, emissive: 0x6d28d9, emissiveIntensity: 0.55, roughness: 0.32, metalness: 0.15
  });

  // 1) Surrounding Rocky Highland Floor + Raised Mossy Stone Courtyard (open-ended skirt, zero Z-fighting!)
  const outerApron = new THREE.Mesh(new THREE.CircleGeometry(78, 32), outerEarthMat);
  outerApron.rotation.x = -Math.PI / 2;
  outerApron.position.y = -0.58;
  mageGroup.add(outerApron);

  const courtyardSkirt = new THREE.Mesh(new THREE.CylinderGeometry(20.55, 21.8, 0.70, 36, 1, true), ruinStoneMat);
  courtyardSkirt.position.y = -0.39;
  mageGroup.add(courtyardSkirt);

  const sanctumFloor = new THREE.Mesh(new THREE.CircleGeometry(20.6, 48), mageFloorMat);
  sanctumFloor.rotation.x = -Math.PI / 2;
  sanctumFloor.position.y = 0.0;
  sanctumFloor.receiveShadow = true;
  mageGroup.add(sanctumFloor);

  // Subtle low-key stone boundary ring
  const courtyardRim = new THREE.Mesh(
    new THREE.RingGeometry(16.05, 16.38, 48),
    new THREE.MeshBasicMaterial({ color: 0x8b7bb8, transparent: true, opacity: 0.28, side: THREE.DoubleSide })
  );
  courtyardRim.rotation.x = -Math.PI / 2;
  courtyardRim.position.y = 0.04;
  mageGroup.add(courtyardRim);

  // 2) Weathered Broken Ruin Pillars & Mossy Boulders (varied natural heights, never overcrowded)
  const colGeo = new THREE.CylinderGeometry(0.68, 0.82, 1, 8);
  const plinthGeo = new THREE.BoxGeometry(2.0, 0.55, 2.0);
  const pillarHeights = [4.6, 2.4, 5.2, 1.9, 4.4, 2.8, 4.9, 2.1];
  for (let i = 0; i < 8; i++) {
    const a = -Math.PI / 2 + (i / 8) * Math.PI * 2 + Math.PI / 8;
    const isSouthCam = Math.sin(a) > 0.58 && Math.abs(Math.cos(a)) < 0.62;
    const r = isSouthCam ? 21.2 : 18.2;
    const h = isSouthCam ? Math.min(2.0, pillarHeights[i]) : pillarHeights[i];

    const pGrp = new THREE.Group();
    pGrp.position.set(Math.cos(a) * r, 0, Math.sin(a) * r);

    const plinth = new THREE.Mesh(plinthGeo, darkSlateMat);
    plinth.position.y = 0.27;
    const col = new THREE.Mesh(colGeo, ruinStoneMat);
    col.scale.set(1, h, 1);
    col.position.y = 0.54 + h * 0.5;
    pGrp.add(plinth, col);

    // Add fallen rubble stone beside broken short pillars
    if (h < 3.0) {
      const rubble = new THREE.Mesh(boulderGeo, mossyRockMat);
      rubble.position.set(1.25, 0.42, 0.55);
      rubble.scale.set(0.72, 0.48, 0.65);
      rubble.rotation.set(0.3, i * 0.8, 0.2);
      pGrp.add(rubble);
    }
    mageGroup.add(pGrp);
  }

  // Outer perimeter mossy stone boulders & twisted deadwood trunks for natural depth
  for (let i = 0; i < 14; i++) {
    const a = (i / 14) * Math.PI * 2 + 0.14;
    const isSouthCam = Math.sin(a) > 0.54 && Math.abs(Math.cos(a)) < 0.64;
    if (isSouthCam) continue;
    const dist = 22.8 + (i % 3) * 2.8;
    const rock = new THREE.Mesh(boulderGeo, i % 2 === 0 ? mossyRockMat : darkSlateMat);
    rock.position.set(Math.cos(a) * dist, 0.85 + (i % 3) * 0.5, Math.sin(a) * dist);
    rock.scale.set(2.2 + (i % 3) * 0.9, 1.8 + (i % 4) * 0.85, 2.0 + (i % 2) * 0.8);
    rock.rotation.set(0.2 * i, 0.7 * i, 0.12);
    mageGroup.add(rock);
  }

  // 3) 4 Modest Stone Mana Braziers with Gentle Soft-Emerald Flame
  const braziers = [];
  const brazierAngles = [-2.42, -0.72, 0.45, 2.69];
  const bowlGeo = new THREE.CylinderGeometry(0.68, 0.44, 0.55, 7);
  const flameGeo = new THREE.ConeGeometry(0.34, 0.85, 6);
  brazierAngles.forEach((a, idx) => {
    const grp = new THREE.Group();
    grp.position.set(Math.cos(a) * 16.9, 0, Math.sin(a) * 16.9);
    const stand = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.56, 1.35, 7), darkSlateMat);
    stand.position.y = 0.68;
    const bowl = new THREE.Mesh(bowlGeo, ruinStoneMat);
    bowl.position.y = 1.48;
    const flame = new THREE.Mesh(flameGeo, softEmeraldFlameMat);
    flame.position.y = 2.02;
    grp.add(stand, bowl, flame);
    mageGroup.add(grp);
    braziers.push({ flame, phase: idx * 1.4 });
  });

  // 4) Grounded Northern Goblin Shaman Stone Archway & Altar (atmospheric, modest focal point)
  const northAltar = new THREE.Group();
  northAltar.position.set(0, 0, -17.8);

  const dais = new THREE.Mesh(new THREE.BoxGeometry(8.2, 0.58, 3.2), darkSlateMat);
  dais.position.y = 0.29;
  northAltar.add(dais);

  // Two rugged weathered stone archway pillars + top stone lintel
  [-3.2, 3.2].forEach((ax) => {
    const pillar = new THREE.Mesh(new THREE.BoxGeometry(1.15, 5.4, 1.15), ruinStoneMat);
    pillar.position.set(ax, 2.95, 0);
    northAltar.add(pillar);

    // Simple wooden banner pole with tattered goblin shaman cloth
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.075, 3.9, 6), woodMat);
    pole.position.set(ax * 1.42, 1.95, 0.75);
    const cloth = new THREE.Mesh(new THREE.PlaneGeometry(1.05, 2.05), shamanBannerMat);
    cloth.position.set(ax * 1.42, 2.65, 0.82);
    northAltar.add(pole, cloth);
  });
  const lintel = new THREE.Mesh(new THREE.BoxGeometry(8.2, 0.95, 1.35), ruinStoneMat);
  lintel.position.set(0, 5.9, 0);
  northAltar.add(lintel);

  // One modest softly glowing rune stone resting on a low altar pedestal
  const altarPedestal = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.75, 1.15, 6), darkSlateMat);
  altarPedestal.position.set(0, 1.12, 0.2);
  const altarOrb = new THREE.Mesh(new THREE.OctahedronGeometry(0.48, 0), softVioletStoneMat);
  altarOrb.position.set(0, 2.15, 0.2);
  altarOrb.scale.set(0.85, 1.25, 0.85);
  northAltar.add(altarPedestal, altarOrb);
  mageGroup.add(northAltar);

  // 5) Subtle Drifting Pale-Emerald & Lavender Mana Dust Motes (calm, understated)
  const moteCount = 34;
  const motePos = new Float32Array(moteCount * 3);
  const moteSeeds = [];
  for (let i = 0; i < moteCount; i++) {
    const a = Math.random() * Math.PI * 2;
    const r = 4.0 + Math.random() * 16.5;
    const y = 0.5 + Math.random() * 4.8;
    motePos[i * 3] = Math.cos(a) * r;
    motePos[i * 3 + 1] = y;
    motePos[i * 3 + 2] = Math.sin(a) * r;
    moteSeeds.push({ x0: motePos[i * 3], z0: motePos[i * 3 + 2], y0: y, spd: 0.22 + Math.random() * 0.30, ph: Math.random() * 6.28 });
  }
  const moteGeo = new THREE.BufferGeometry();
  moteGeo.setAttribute('position', new THREE.BufferAttribute(motePos, 3));
  const moteMat = new THREE.PointsMaterial({
    color: 0xa7f3d0,
    size: 0.18,
    transparent: true,
    opacity: 0.55,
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
        // Gentle steady lava drift (no harsh strobing or flickering!)
        lavaLakeTex.offset.x = (timeSec * 0.012) % 1;
        lavaLakeTex.offset.y = (timeSec * 0.008) % 1;

        for (let i = 0; i < lavaVents.length; i++) {
          const v = lavaVents[i];
          v.pool.scale.setScalar(0.95 + Math.sin(timeSec * 2.2 + v.phase) * 0.05);
        }

        const arr = emberGeo.attributes.position.array;
        for (let i = 0; i < emberCount; i++) {
          const s = emberSeeds[i];
          const ny = (s.y0 + timeSec * s.spd) % 5.6;
          arr[i * 3] = s.x0 + Math.sin(timeSec * 1.2 + s.ph) * 0.55;
          arr[i * 3 + 1] = 0.35 + ny;
          arr[i * 3 + 2] = s.z0 + Math.cos(timeSec * 1.0 + s.ph) * 0.45;
        }
        emberGeo.attributes.position.needsUpdate = true;
      } else {
        // Gentle breathing on shaman altar stone & 4 emerald braziers
        altarOrb.position.y = 2.15 + Math.sin(timeSec * 1.8) * 0.14;
        altarOrb.rotation.y = timeSec * 0.75;

        for (let i = 0; i < braziers.length; i++) {
          const b = braziers[i];
          const f = 0.90 + Math.sin(timeSec * 4.2 + b.phase) * 0.10;
          b.flame.scale.set(0.94 + f * 0.06, f, 0.94 + f * 0.06);
        }

        const arr = moteGeo.attributes.position.array;
        for (let i = 0; i < moteCount; i++) {
          const s = moteSeeds[i];
          const ny = (s.y0 + timeSec * s.spd) % 5.2;
          arr[i * 3] = s.x0 + Math.sin(timeSec * 0.9 + s.ph) * 0.50;
          arr[i * 3 + 1] = 0.45 + ny;
          arr[i * 3 + 2] = s.z0 + Math.cos(timeSec * 0.8 + s.ph) * 0.48;
        }
        moteGeo.attributes.position.needsUpdate = true;
      }
    }
  };
}
