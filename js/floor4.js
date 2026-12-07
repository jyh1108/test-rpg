import * as THREE from 'three';

/**
 * SAO Aincrad Floor 4 Dual 3D Environment (v21.60)
 * - variant 'dungeon' (4-1): Orc Badlands Outpost (rugged ochre-earth, timber palisades, clan banners, campfires)
 * - variant 'boss'    (4F) : Iron Mace Warlord's Fighting Pit (weathered stone pit, spiked iron barricades, war totem)
 */
export function createFloor4Arena(scene) {
  const root = new THREE.Group();
  root.visible = false;
  scene.add(root);

  const outpostGroup = new THREE.Group();
  const pitGroup = new THREE.Group();
  root.add(outpostGroup);
  root.add(pitGroup);

  // =========================================================================
  // PART A: 4-1 ORC BADLANDS OUTPOST (오크 야영지 외곽 황무지)
  // =========================================================================
  function createBadlandsFloorTex() {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 512;
    const g = c.getContext('2d');

    // Sun-baked ochre clay & dusty brown badland earth
    const grad = g.createRadialGradient(256, 256, 16, 256, 256, 256);
    grad.addColorStop(0.0, '#6e5742');
    grad.addColorStop(0.55, '#594534');
    grad.addColorStop(0.86, '#433326');
    grad.addColorStop(1.0, '#302319');
    g.fillStyle = grad;
    g.fillRect(0, 0, 512, 512);

    // Dry gravel, trampled mud patches & sparse scrub tufts
    for (let i = 0; i < 420; i++) {
      const px = Math.abs((Math.sin(i * 27.13) * 43758.5453) % 1) * 512;
      const py = Math.abs((Math.sin(i * 63.91) * 24634.6345) % 1) * 512;
      const r = 1.6 + (i % 5) * 1.3;
      if (i % 7 === 0) g.fillStyle = 'rgba(72, 92, 52, 0.28)';
      else if (i % 3 === 0) g.fillStyle = 'rgba(138, 108, 78, 0.22)';
      else g.fillStyle = 'rgba(32, 22, 16, 0.24)';
      g.beginPath(); g.arc(px, py, r, 0, Math.PI * 2); g.fill();
    }

    // Subtle wagon ruts / dusty camp road leading north-south
    g.strokeStyle = 'rgba(42, 30, 20, 0.28)';
    g.lineWidth = 10;
    g.beginPath(); g.moveTo(222, 18); g.quadraticCurveTo(234, 256, 218, 494); g.stroke();
    g.beginPath(); g.moveTo(290, 18); g.quadraticCurveTo(302, 256, 286, 494); g.stroke();

    // Subtle combat perimeter chalk/ash ring
    g.strokeStyle = 'rgba(180, 130, 76, 0.42)';
    g.lineWidth = 5;
    g.beginPath(); g.arc(256, 256, 188, 0, Math.PI * 2); g.stroke();

    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  function createTimberLogTex() {
    const c = document.createElement('canvas');
    c.width = 64;
    c.height = 128;
    const g = c.getContext('2d');
    g.fillStyle = '#4a3525';
    g.fillRect(0, 0, 64, 128);
    for (let x = 0; x < 64; x += 8) {
      g.fillStyle = x % 16 === 0 ? '#5b4230' : '#3a291c';
      g.fillRect(x, 0, 5, 128);
    }
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  function createOrcBannerTex() {
    const c = document.createElement('canvas');
    c.width = 64;
    c.height = 128;
    const g = c.getContext('2d');
    g.fillStyle = '#5c1414';
    g.fillRect(0, 0, 64, 128);
    g.fillStyle = '#7f1d1d';
    g.fillRect(6, 6, 52, 112);
    // Bold bone-white orc fang / axe-sigil
    g.strokeStyle = '#e7e0d0';
    g.lineWidth = 4;
    g.beginPath();
    g.moveTo(16, 36); g.lineTo(48, 86);
    g.moveTo(48, 36); g.lineTo(16, 86);
    g.stroke();
    g.fillStyle = '#d6cfc2';
    g.beginPath(); g.arc(32, 60, 8, 0, Math.PI * 2); g.fill();
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  const badlandFloorTex = createBadlandsFloorTex();
  const timberTex = createTimberLogTex();
  const orcBannerTex = createOrcBannerTex();

  const outerDustMat = new THREE.MeshStandardMaterial({ color: 0x382a1e, roughness: 0.96, metalness: 0.02 });
  const badlandFloorMat = new THREE.MeshStandardMaterial({ map: badlandFloorTex, roughness: 0.92, metalness: 0.04 });
  const cliffDirtMat = new THREE.MeshStandardMaterial({ color: 0x453326, roughness: 0.94, metalness: 0.04 });
  const timberMat = new THREE.MeshStandardMaterial({ map: timberTex, roughness: 0.90, metalness: 0.05 });
  const ironMat = new THREE.MeshStandardMaterial({ color: 0x3b3f47, roughness: 0.56, metalness: 0.55 });
  const rockMat = new THREE.MeshStandardMaterial({ color: 0x4f463e, roughness: 0.92, metalness: 0.06 });
  const orcBannerMat = new THREE.MeshStandardMaterial({ map: orcBannerTex, side: THREE.DoubleSide, roughness: 0.84 });
  const campFlameMat = new THREE.MeshBasicMaterial({ color: 0xfb923c, transparent: true, opacity: 0.86 });

  // 1) Surrounding Dusty Plain + Open-Ended Cliff Skirt (ZERO Z-fighting!)
  const badlandApron = new THREE.Mesh(new THREE.CircleGeometry(78, 32), outerDustMat);
  badlandApron.rotation.x = -Math.PI / 2;
  badlandApron.position.y = -0.58;
  outpostGroup.add(badlandApron);

  const outpostSkirt = new THREE.Mesh(new THREE.CylinderGeometry(21.15, 22.6, 0.72, 36, 1, true), cliffDirtMat);
  outpostSkirt.position.y = -0.40;
  outpostGroup.add(outpostSkirt);

  const outpostFloor = new THREE.Mesh(new THREE.CircleGeometry(21.2, 48), badlandFloorMat);
  outpostFloor.rotation.x = -Math.PI / 2;
  outpostFloor.position.y = 0.0;
  outpostFloor.receiveShadow = true;
  outpostGroup.add(outpostFloor);

  const outpostRim = new THREE.Mesh(
    new THREE.RingGeometry(16.05, 16.40, 48),
    new THREE.MeshBasicMaterial({ color: 0xb45309, transparent: true, opacity: 0.30, side: THREE.DoubleSide })
  );
  outpostRim.rotation.x = -Math.PI / 2;
  outpostRim.position.y = 0.04;
  outpostGroup.add(outpostRim);

  // 2) Sharpened Wooden Orc Palisade Sections & Boulders around Perimeter (South side open/low for camera)
  const stakeGeo = new THREE.CylinderGeometry(0.24, 0.30, 3.6, 6);
  const stakeTipGeo = new THREE.ConeGeometry(0.24, 0.78, 6);
  const boulderGeo = new THREE.DodecahedronGeometry(1, 0);

  for (let seg = 0; seg < 12; seg++) {
    const baseAng = (seg / 12) * Math.PI * 2 + 0.18;
    const isSouthCam = Math.sin(baseAng) > 0.50 && Math.abs(Math.cos(baseAng)) < 0.70;
    if (isSouthCam) continue;

    // Cluster of 4 sharpened palisade logs
    const rWall = 18.4;
    for (let k = -1; k <= 2; k++) {
      const a = baseAng + k * 0.042;
      const hScale = 0.85 + ((seg + k + 4) % 3) * 0.18;
      const stake = new THREE.Mesh(stakeGeo, timberMat);
      stake.scale.set(1, hScale, 1);
      stake.position.set(Math.cos(a) * rWall, 1.8 * hScale - 0.1, Math.sin(a) * rWall);
      outpostGroup.add(stake);

      const tip = new THREE.Mesh(stakeTipGeo, timberMat);
      tip.position.set(Math.cos(a) * rWall, 3.6 * hScale + 0.25, Math.sin(a) * rWall);
      outpostGroup.add(tip);
    }

    // Add clan war-banner on every other palisade cluster
    if (seg % 2 === 0) {
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 4.8, 6), timberMat);
      pole.position.set(Math.cos(baseAng) * 17.5, 2.4, Math.sin(baseAng) * 17.5);
      const cloth = new THREE.Mesh(new THREE.PlaneGeometry(1.15, 2.15), orcBannerMat);
      cloth.position.set(Math.cos(baseAng) * 17.35, 3.35, Math.sin(baseAng) * 17.35);
      cloth.lookAt(0, 3.35, 0);
      outpostGroup.add(pole, cloth);
    }
  }

  // Outer Badland Mesas & Craggy Boulders
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2 + 0.08;
    const isSouthCam = Math.sin(a) > 0.56 && Math.abs(Math.cos(a)) < 0.65;
    const dist = (isSouthCam ? 30.5 : 23.2) + (i % 3) * 3.2;
    const rock = new THREE.Mesh(boulderGeo, rockMat);
    const sx = isSouthCam ? 2.4 : (2.6 + (i % 3) * 1.1);
    const sy = isSouthCam ? 1.8 : (3.2 + (i % 4) * 1.6);
    rock.position.set(Math.cos(a) * dist, sy * 0.42 - 0.4, Math.sin(a) * dist);
    rock.scale.set(sx, sy, sx * 0.9);
    rock.rotation.set(0.12 * i, 0.85 * i, 0.08);
    outpostGroup.add(rock);
  }

  // 3) 4 Warm Campfire Braziers along the Outpost Edge
  const campFlames = [];
  const fireAngles = [-2.45, -0.70, 0.42, 2.72];
  const flameConeGeo = new THREE.ConeGeometry(0.42, 1.05, 6);
  fireAngles.forEach((a, idx) => {
    const grp = new THREE.Group();
    grp.position.set(Math.cos(a) * 16.9, 0, Math.sin(a) * 16.9);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.22, 6, 8), rockMat);
    ring.rotation.x = Math.PI / 2;
    ring.position.y = 0.20;
    const logs = new THREE.Mesh(new THREE.CylinderGeometry(0.48, 0.56, 0.34, 6), timberMat);
    logs.position.y = 0.24;
    const flame = new THREE.Mesh(flameConeGeo, campFlameMat);
    flame.position.y = 0.88;
    grp.add(ring, logs, flame);
    outpostGroup.add(grp);
    campFlames.push({ flame, phase: idx * 1.35 });
  });

  // Gentle drifting camp sparks
  const sparkCount = 34;
  const sparkPos = new Float32Array(sparkCount * 3);
  const sparkSeeds = [];
  for (let i = 0; i < sparkCount; i++) {
    const a = Math.random() * Math.PI * 2;
    const r = 5.0 + Math.random() * 15.5;
    const y = 0.4 + Math.random() * 4.6;
    sparkPos[i * 3] = Math.cos(a) * r;
    sparkPos[i * 3 + 1] = y;
    sparkPos[i * 3 + 2] = Math.sin(a) * r;
    sparkSeeds.push({ x0: sparkPos[i * 3], z0: sparkPos[i * 3 + 2], y0: y, spd: 0.35 + Math.random() * 0.42, ph: Math.random() * 6.28 });
  }
  const sparkGeo = new THREE.BufferGeometry();
  sparkGeo.setAttribute('position', new THREE.BufferAttribute(sparkPos, 3));
  const sparkMat = new THREE.PointsMaterial({
    color: 0xfdba74,
    size: 0.18,
    transparent: true,
    opacity: 0.58,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  });
  outpostGroup.add(new THREE.Points(sparkGeo, sparkMat));

  // =========================================================================
  // PART B: 4F BOSS — IRON MACE WARLORD'S FIGHTING PIT
  //         (철퇴 오크 군주 전용 — 투박하고 웅장한 석조·철제 오크 투기장)
  // =========================================================================
  function createWarlordPitTex() {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 512;
    const g = c.getContext('2d');

    // Dark iron-grey battle flagstones dusted with ochre war-sand
    const grad = g.createRadialGradient(256, 256, 18, 256, 256, 256);
    grad.addColorStop(0.0, '#4a423c');
    grad.addColorStop(0.58, '#3b3531');
    grad.addColorStop(0.86, '#2d2826');
    grad.addColorStop(1.0, '#201c1b');
    g.fillStyle = grad;
    g.fillRect(0, 0, 512, 512);

    // Concentric flagstone rings & radial cracks
    g.strokeStyle = 'rgba(20, 16, 14, 0.50)';
    g.lineWidth = 2.6;
    [66, 124, 180, 228].forEach((rad) => {
      g.beginPath(); g.arc(256, 256, rad, 0, Math.PI * 2); g.stroke();
    });
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2;
      g.beginPath();
      g.moveTo(256 + Math.cos(a) * 66, 256 + Math.sin(a) * 66);
      g.lineTo(256 + Math.cos(a) * 238, 256 + Math.sin(a) * 238);
      g.stroke();
    }

    // Center mace impact crater scars (adds badass Warlord flavor!)
    g.strokeStyle = 'rgba(18, 14, 12, 0.65)';
    g.lineWidth = 3;
    for (let k = 0; k < 7; k++) {
      const a = (k / 7) * Math.PI * 2 + 0.3;
      g.beginPath();
      g.moveTo(256 + Math.cos(a) * 14, 256 + Math.sin(a) * 14);
      g.lineTo(256 + Math.cos(a + 0.12) * 58, 256 + Math.sin(a + 0.12) * 58);
      g.stroke();
    }

    // Weathered crimson-rust fighting pit boundary ring
    g.strokeStyle = 'rgba(185, 65, 38, 0.42)';
    g.lineWidth = 6;
    g.beginPath(); g.arc(256, 256, 186, 0, Math.PI * 2); g.stroke();

    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  function createPitWallStoneTex() {
    const c = document.createElement('canvas');
    c.width = 128;
    c.height = 128;
    const g = c.getContext('2d');
    g.fillStyle = '#3a3430';
    g.fillRect(0, 0, 128, 128);
    for (let y = 0; y < 128; y += 32) {
      g.fillStyle = y % 64 === 0 ? '#453f3a' : '#312c28';
      g.fillRect(0, y, 128, 29);
      g.fillStyle = '#1c1816';
      g.fillRect(0, y + 29, 128, 3);
    }
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  const pitFloorTex = createWarlordPitTex();
  const pitStoneTex = createPitWallStoneTex();

  const pitOuterMat = new THREE.MeshStandardMaterial({ color: 0x221d1a, roughness: 0.96 });
  const pitFloorMat = new THREE.MeshStandardMaterial({ map: pitFloorTex, roughness: 0.85, metalness: 0.10 });
  const pitStoneMat = new THREE.MeshStandardMaterial({ map: pitStoneTex, roughness: 0.88, metalness: 0.10 });
  const ironSpikeMat = new THREE.MeshStandardMaterial({ color: 0x525864, roughness: 0.44, metalness: 0.65 });
  const boneMat = new THREE.MeshStandardMaterial({ color: 0xd6cbb8, roughness: 0.80, metalness: 0.04 });
  const pitFlameMat = new THREE.MeshBasicMaterial({ color: 0xf97316, transparent: true, opacity: 0.88 });

  // 1) Pit Base + Open-Ended Stone Wall Skirt (ZERO Z-fighting!)
  const pitApron = new THREE.Mesh(new THREE.CircleGeometry(78, 32), pitOuterMat);
  pitApron.rotation.x = -Math.PI / 2;
  pitApron.position.y = -0.58;
  pitGroup.add(pitApron);

  const pitSkirt = new THREE.Mesh(new THREE.CylinderGeometry(20.65, 22.0, 0.70, 36, 1, true), pitStoneMat);
  pitSkirt.position.y = -0.39;
  pitGroup.add(pitSkirt);

  const pitFloor = new THREE.Mesh(new THREE.CircleGeometry(20.7, 48), pitFloorMat);
  pitFloor.rotation.x = -Math.PI / 2;
  pitFloor.position.y = 0.0;
  pitFloor.receiveShadow = true;
  pitGroup.add(pitFloor);

  const pitRim = new THREE.Mesh(
    new THREE.RingGeometry(16.05, 16.44, 48),
    new THREE.MeshBasicMaterial({ color: 0xdc2626, transparent: true, opacity: 0.34, side: THREE.DoubleSide })
  );
  pitRim.rotation.x = -Math.PI / 2;
  pitRim.position.y = 0.04;
  pitGroup.add(pitRim);

  // 2) Rugged Stone Arena Bastions & Iron-Spiked Timber Barricades around Ring
  const pillarBoxGeo = new THREE.BoxGeometry(1.7, 1, 1.7);
  const ironSpikeGeo = new THREE.ConeGeometry(0.14, 1.15, 5);
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i / 10) * Math.PI * 2 + Math.PI / 10;
    const isSouthCam = Math.sin(a) > 0.55 && Math.abs(Math.cos(a)) < 0.64;
    const r = isSouthCam ? 21.4 : 18.2;
    const h = isSouthCam ? 1.8 : (3.8 + (i % 3) * 0.9);

    const pGrp = new THREE.Group();
    pGrp.position.set(Math.cos(a) * r, 0, Math.sin(a) * r);
    pGrp.lookAt(0, 0, 0);

    const col = new THREE.Mesh(pillarBoxGeo, pitStoneMat);
    col.scale.set(1, h, 1);
    col.position.y = h * 0.5;
    pGrp.add(col);

    // Iron band + twin iron spikes atop each stone bastion
    const band = new THREE.Mesh(new THREE.BoxGeometry(1.86, 0.36, 1.86), ironMat);
    band.position.y = h - 0.5;
    pGrp.add(band);

    if (!isSouthCam) {
      [-0.45, 0.45].forEach((sx) => {
        const sp = new THREE.Mesh(ironSpikeGeo, ironSpikeMat);
        sp.position.set(sx, h + 0.52, 0);
        pGrp.add(sp);
      });
    }
    pitGroup.add(pGrp);
  }

  // Outer craggy cliff rocks behind the pit walls
  for (let i = 0; i < 14; i++) {
    const a = (i / 14) * Math.PI * 2 + 0.12;
    const isSouthCam = Math.sin(a) > 0.54 && Math.abs(Math.cos(a)) < 0.66;
    if (isSouthCam) continue;
    const dist = 23.0 + (i % 3) * 2.8;
    const rock = new THREE.Mesh(boulderGeo, rockMat);
    rock.position.set(Math.cos(a) * dist, 1.4 + (i % 3) * 0.7, Math.sin(a) * dist);
    rock.scale.set(2.5 + (i % 3) * 0.9, 2.4 + (i % 4) * 1.1, 2.2 + (i % 2) * 0.8);
    rock.rotation.set(0.15 * i, 0.72 * i, 0.1);
    pitGroup.add(rock);
  }

  // 3) 4 Heavy Iron War-Braziers
  const pitFlames = [];
  const brazierAngles = [-2.42, -0.72, 0.45, 2.69];
  brazierAngles.forEach((a, idx) => {
    const grp = new THREE.Group();
    grp.position.set(Math.cos(a) * 16.9, 0, Math.sin(a) * 16.9);
    const ped = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.62, 1.45, 6), ironMat);
    ped.position.y = 0.72;
    const bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.82, 0.48, 0.58, 7), ironSpikeMat);
    bowl.position.y = 1.62;
    const flame = new THREE.Mesh(flameConeGeo, pitFlameMat);
    flame.position.y = 2.22;
    grp.add(ped, bowl, flame);
    pitGroup.add(grp);
    pitFlames.push({ flame, phase: idx * 1.55 });
  });

  // 4) Northern Orc Warlord Totem Archway & Iron Dais
  const warGate = new THREE.Group();
  warGate.position.set(0, 0, -17.8);

  const dais = new THREE.Mesh(new THREE.BoxGeometry(9.0, 0.62, 3.4), pitStoneMat);
  dais.position.y = 0.31;
  warGate.add(dais);

  [-3.5, 3.5].forEach((gx) => {
    const col = new THREE.Mesh(new THREE.BoxGeometry(1.35, 5.8, 1.35), pitStoneMat);
    col.position.set(gx, 3.15, 0);
    warGate.add(col);

    // Crossed tusks/horns adorning the gate pillars
    const horn = new THREE.Mesh(new THREE.ConeGeometry(0.24, 1.85, 6), boneMat);
    horn.position.set(gx * 0.78, 4.9, 0.85);
    horn.rotation.x = 0.55;
    horn.rotation.z = gx < 0 ? -0.45 : 0.45;
    warGate.add(horn);

    // Tall war banner flanking the gate
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 4.5, 6), timberMat);
    pole.position.set(gx * 1.42, 2.25, 0.72);
    const banner = new THREE.Mesh(new THREE.PlaneGeometry(1.18, 2.25), orcBannerMat);
    banner.position.set(gx * 1.42, 3.15, 0.80);
    warGate.add(pole, banner);
  });

  const lintel = new THREE.Mesh(new THREE.BoxGeometry(9.2, 1.10, 1.55), pitStoneMat);
  lintel.position.set(0, 6.2, 0);
  warGate.add(lintel);

  // Iron skull-spike crest atop gate lintel
  [-1.6, 0, 1.6].forEach((sx, idx) => {
    const sp = new THREE.Mesh(new THREE.ConeGeometry(0.22, idx === 1 ? 1.85 : 1.35, 5), ironSpikeMat);
    sp.position.set(sx, 7.25 + (idx === 1 ? 0.25 : 0), 0);
    warGate.add(sp);
  });
  pitGroup.add(warGate);

  let activeVariant = 'dungeon';

  return {
    group: root,
    setVisible(vis, variant = 'dungeon') {
      root.visible = Boolean(vis);
      activeVariant = variant === 'boss' ? 'boss' : 'dungeon';
      outpostGroup.visible = activeVariant === 'dungeon';
      pitGroup.visible = activeVariant === 'boss';
    },
    update(timeSec) {
      if (!root.visible) return;
      if (activeVariant === 'dungeon') {
        for (let i = 0; i < campFlames.length; i++) {
          const cf = campFlames[i];
          const f = 0.90 + Math.sin(timeSec * 4.8 + cf.phase) * 0.10;
          cf.flame.scale.set(0.95 + f * 0.05, f, 0.95 + f * 0.05);
        }
        const arr = sparkGeo.attributes.position.array;
        for (let i = 0; i < sparkCount; i++) {
          const s = sparkSeeds[i];
          const ny = (s.y0 + timeSec * s.spd) % 5.0;
          arr[i * 3] = s.x0 + Math.sin(timeSec * 1.1 + s.ph) * 0.50;
          arr[i * 3 + 1] = 0.4 + ny;
          arr[i * 3 + 2] = s.z0 + Math.cos(timeSec * 0.9 + s.ph) * 0.45;
        }
        sparkGeo.attributes.position.needsUpdate = true;
      } else {
        for (let i = 0; i < pitFlames.length; i++) {
          const pf = pitFlames[i];
          const f = 0.88 + Math.sin(timeSec * 5.2 + pf.phase) * 0.12;
          pf.flame.scale.set(0.94 + f * 0.06, f, 0.94 + f * 0.06);
        }
      }
    }
  };
}
