import * as THREE from 'three';

/**
 * SAO Aincrad Floor 2 — Red Canyon & Goblin Outpost / Boss Sanctum (v21.53)
 * Mobile-optimized procedural 3D environment with layered terracotta cliffs,
 * wooden goblin palisade barricades, watchtowers, war banners, skull monolith gate,
 * flickering torch flames, and drifting canyon embers.
 */
export function createFloor2Arena(scene) {
  const root = new THREE.Group();
  root.visible = false;
  scene.add(root);

  const stage22Group = new THREE.Group();
  const bossPropsGroup = new THREE.Group();
  root.add(stage22Group);
  root.add(bossPropsGroup);

  function createCanyonGroundTex() {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 512;
    const g = c.getContext('2d');

    const grad = g.createRadialGradient(256, 256, 20, 256, 256, 260);
    grad.addColorStop(0.0, '#9a5234');
    grad.addColorStop(0.55, '#7c3f27');
    grad.addColorStop(0.85, '#5c2d1d');
    grad.addColorStop(1.0, '#3e1e14');
    g.fillStyle = grad;
    g.fillRect(0, 0, 512, 512);

    for (let i = 0; i < 420; i++) {
      const x = (Math.sin(i * 12.9898) * 43758.5453) % 1;
      const y = (Math.sin(i * 78.233) * 24634.6345) % 1;
      const px = Math.abs(x) * 512;
      const py = Math.abs(y) * 512;
      const rad = 1.5 + (i % 5) * 1.1;
      g.fillStyle = i % 3 === 0 ? 'rgba(217, 134, 88, 0.24)' : 'rgba(54, 24, 15, 0.28)';
      g.beginPath();
      g.arc(px, py, rad, 0, Math.PI * 2);
      g.fill();
    }

    g.strokeStyle = 'rgba(42, 16, 10, 0.42)';
    g.lineWidth = 2;
    for (let k = 0; k < 14; k++) {
      const a = (k / 14) * Math.PI * 2 + 0.2;
      g.beginPath();
      g.moveTo(256 + Math.cos(a) * 48, 256 + Math.sin(a) * 48);
      g.lineTo(256 + Math.cos(a + 0.08) * 135, 256 + Math.sin(a + 0.08) * 135);
      g.lineTo(256 + Math.cos(a - 0.05) * 215, 256 + Math.sin(a - 0.05) * 215);
      g.stroke();
    }

    g.strokeStyle = 'rgba(249, 115, 22, 0.34)';
    g.lineWidth = 6;
    g.beginPath();
    g.arc(256, 256, 186, 0, Math.PI * 2);
    g.stroke();

    g.strokeStyle = 'rgba(254, 215, 170, 0.22)';
    g.lineWidth = 2;
    g.setLineDash([12, 10]);
    g.beginPath();
    g.arc(256, 256, 168, 0, Math.PI * 2);
    g.stroke();
    g.setLineDash([]);

    g.strokeStyle = 'rgba(220, 38, 38, 0.28)';
    g.lineWidth = 4;
    g.beginPath();
    g.arc(256, 256, 56, 0, Math.PI * 2);
    g.stroke();

    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  function createCanyonRockTex() {
    const c = document.createElement('canvas');
    c.width = 128;
    c.height = 128;
    const g = c.getContext('2d');
    const bands = ['#6e3220', '#874128', '#5c281a', '#9c4f31', '#652d1d', '#7c3a24'];
    let y = 0;
    bands.forEach((col, idx) => {
      const h = idx === bands.length - 1 ? 128 - y : 21;
      g.fillStyle = col;
      g.fillRect(0, y, 128, h);
      g.fillStyle = 'rgba(28, 10, 6, 0.24)';
      g.fillRect(0, y + h - 3, 128, 3);
      y += h;
    });
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  function createBannerTex(isBoss = false) {
    const c = document.createElement('canvas');
    c.width = 64;
    c.height = 128;
    const g = c.getContext('2d');
    g.fillStyle = isBoss ? '#580a16' : '#7f1d1d';
    g.fillRect(0, 0, 64, 128);
    g.fillStyle = isBoss ? '#dc2626' : '#b91c1c';
    g.fillRect(8, 8, 48, 104);
    g.fillStyle = isBoss ? '#fde047' : '#fed7aa';
    g.beginPath();
    g.moveTo(32, 24);
    g.lineTo(48, 52);
    g.lineTo(39, 52);
    g.lineTo(44, 78);
    g.lineTo(32, 62);
    g.lineTo(20, 78);
    g.lineTo(25, 52);
    g.lineTo(16, 52);
    g.closePath();
    g.fill();
    g.fillStyle = '#2b090e';
    g.fillRect(0, 114, 64, 14);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  const groundTex = createCanyonGroundTex();
  const rockTex = createCanyonRockTex();
  const bannerTexStd = createBannerTex(false);
  const bannerTexBoss = createBannerTex(true);

  const groundMat = new THREE.MeshStandardMaterial({ map: groundTex, roughness: 0.94, metalness: 0.04 });
  const outerGroundMat = new THREE.MeshStandardMaterial({ color: 0x4b2418, roughness: 0.98, metalness: 0.02 });
  const cliffMat = new THREE.MeshStandardMaterial({ map: rockTex, roughness: 0.92, metalness: 0.04 });
  const darkRockMat = new THREE.MeshStandardMaterial({ color: 0x472015, roughness: 0.94, metalness: 0.06 });
  const woodMat = new THREE.MeshStandardMaterial({ color: 0x4a3121, roughness: 0.92, metalness: 0.05 });
  const ironMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.55, metalness: 0.65 });
  const boneMat = new THREE.MeshStandardMaterial({ color: 0xe7dcc8, roughness: 0.85, metalness: 0.05 });
  const flameOuterMat = new THREE.MeshBasicMaterial({ color: 0xf97316, transparent: true, opacity: 0.92 });
  const flameCoreMat = new THREE.MeshBasicMaterial({ color: 0xfef08a, transparent: true, opacity: 0.98 });
  const bannerMatStd = new THREE.MeshStandardMaterial({ map: bannerTexStd, side: THREE.DoubleSide, roughness: 0.82 });
  const bannerMatBoss = new THREE.MeshStandardMaterial({ map: bannerTexBoss, side: THREE.DoubleSide, roughness: 0.78 });

  // 1) Canyon Floor & Outer Apron
  const outerFloor = new THREE.Mesh(new THREE.CircleGeometry(72, 32), outerGroundMat);
  outerFloor.rotation.x = -Math.PI / 2;
  outerFloor.position.y = -0.06;
  root.add(outerFloor);

  const arenaFloor = new THREE.Mesh(new THREE.CircleGeometry(21.5, 48), groundMat);
  arenaFloor.rotation.x = -Math.PI / 2;
  arenaFloor.position.y = 0.0;
  arenaFloor.receiveShadow = true;
  root.add(arenaFloor);

  const rimRing = new THREE.Mesh(
    new THREE.RingGeometry(16.05, 16.45, 48),
    new THREE.MeshBasicMaterial({ color: 0xf97316, transparent: true, opacity: 0.34, side: THREE.DoubleSide })
  );
  rimRing.rotation.x = -Math.PI / 2;
  rimRing.position.y = 0.03;
  root.add(rimRing);

  // 2) Surrounding Red Sandstone Canyon Cliffs & Mesas
  const mesaGeo = new THREE.CylinderGeometry(1, 1.48, 1, 7);
  const boulderGeo = new THREE.DodecahedronGeometry(1, 0);

  for (let i = 0; i < 20; i++) {
    const ang = (i / 20) * Math.PI * 2 + (i % 2) * 0.08;
    const isSouthCam = Math.sin(ang) > 0.58 && Math.abs(Math.cos(ang)) < 0.62;
    const dist = (isSouthCam ? 29.5 : 22.8) + (i % 3) * 3.8;
    const h = isSouthCam ? (3.2 + (i % 2) * 1.4) : (7.2 + (i % 4) * 3.4);
    const rad = isSouthCam ? 4.2 : (3.8 + (i % 3) * 1.7);

    const mesa = new THREE.Mesh(mesaGeo, i % 3 === 0 ? darkRockMat : cliffMat);
    mesa.position.set(Math.cos(ang) * dist, h * 0.48, Math.sin(ang) * dist);
    mesa.scale.set(rad, h, rad * (0.85 + (i % 3) * 0.12));
    mesa.rotation.y = i * 0.7;
    root.add(mesa);

    if (!isSouthCam && i % 2 === 0) {
      const rock = new THREE.Mesh(boulderGeo, darkRockMat);
      const rDist = 17.6 + (i % 3) * 1.4;
      rock.position.set(Math.cos(ang + 0.14) * rDist, 0.65, Math.sin(ang + 0.14) * rDist);
      rock.scale.set(1.1 + (i % 2) * 0.6, 0.8 + (i % 3) * 0.35, 1.0 + (i % 2) * 0.5);
      rock.rotation.set(i * 0.4, i * 0.9, 0.2);
      root.add(rock);
    }
  }

  // 3) Wooden Goblin Spiked Palisade Barricades
  const stakeGeo = new THREE.ConeGeometry(0.16, 2.35, 5);
  const railGeo = new THREE.BoxGeometry(2.6, 0.18, 0.16);
  [-2.65, -2.15, -1.05, -0.52, 0.18, 0.62, 2.52, 2.96].forEach((ang) => {
    const grp = new THREE.Group();
    const r = 17.4;
    grp.position.set(Math.cos(ang) * r, 0, Math.sin(ang) * r);
    grp.rotation.y = -ang + Math.PI / 2;
    for (let s = -2; s <= 2; s++) {
      const st = new THREE.Mesh(stakeGeo, woodMat);
      st.position.set(s * 0.52, 1.08 + (Math.abs(s) % 2) * 0.18, 0);
      st.rotation.x = 0.14;
      grp.add(st);
    }
    const rail = new THREE.Mesh(railGeo, woodMat);
    rail.position.set(0, 0.95, 0.08);
    grp.add(rail);
    root.add(grp);
  });

  // 4) Flickering Goblin War Torches
  const torches = [];
  const flameOuterGeo = new THREE.ConeGeometry(0.24, 0.72, 6);
  const flameCoreGeo = new THREE.ConeGeometry(0.12, 0.44, 5);
  const poleGeo = new THREE.CylinderGeometry(0.09, 0.13, 2.65, 6);
  const bowlGeo = new THREE.CylinderGeometry(0.36, 0.18, 0.32, 6);

  function addTorch(parent, x, z, scale = 1.0) {
    const tGrp = new THREE.Group();
    tGrp.position.set(x, 0, z);
    const pole = new THREE.Mesh(poleGeo, woodMat);
    pole.position.y = 1.3 * scale;
    pole.scale.setScalar(scale);
    const bowl = new THREE.Mesh(bowlGeo, ironMat);
    bowl.position.y = 2.62 * scale;
    bowl.scale.setScalar(scale);
    const fOut = new THREE.Mesh(flameOuterGeo, flameOuterMat);
    fOut.position.y = 3.05 * scale;
    fOut.scale.setScalar(scale);
    const fIn = new THREE.Mesh(flameCoreGeo, flameCoreMat);
    fIn.position.y = 2.98 * scale;
    fIn.scale.setScalar(scale);
    tGrp.add(pole, bowl, fOut, fIn);
    parent.add(tGrp);
    torches.push({ fOut, fIn, scale, phase: Math.random() * Math.PI * 2 });
  }

  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + Math.PI / 8;
    const r = 16.85;
    addTorch(root, Math.cos(a) * r, Math.sin(a) * r, 1.0);
  }

  // 5) Swaying Goblin Tribal War Banners
  const banners = [];
  const bannerPoleGeo = new THREE.CylinderGeometry(0.07, 0.09, 4.4, 6);
  const bannerCrossGeo = new THREE.BoxGeometry(1.35, 0.1, 0.1);
  const bannerClothGeo = new THREE.PlaneGeometry(1.15, 2.25);

  function addBanner(parent, x, z, rotY, isBoss = false) {
    const bGrp = new THREE.Group();
    bGrp.position.set(x, 0, z);
    bGrp.rotation.y = rotY;
    const pole = new THREE.Mesh(bannerPoleGeo, woodMat);
    pole.position.y = 2.2;
    const cross = new THREE.Mesh(bannerCrossGeo, woodMat);
    cross.position.set(0, 4.1, 0);
    const cloth = new THREE.Mesh(bannerClothGeo, isBoss ? bannerMatBoss : bannerMatStd);
    cloth.position.set(0, 2.92, 0.08);
    const skull = new THREE.Mesh(new THREE.OctahedronGeometry(0.22, 0), boneMat);
    skull.position.set(0, 4.48, 0);
    bGrp.add(pole, cross, cloth, skull);
    parent.add(bGrp);
    banners.push({ cloth, phase: Math.random() * Math.PI * 2 });
  }

  [
    [-8.5, -14.8, 0.35],
    [ 8.5, -14.8, -0.35],
    [-15.2, -5.5, 1.15],
    [ 15.2, -5.5, -1.15]
  ].forEach(([bx, bz, ry]) => addBanner(root, bx, bz, ry, false));

  // 6) Stage 2-2 & Boss Extra Props: Goblin Wooden Watchtowers
  function addWatchtower(parent, x, z, rotY) {
    const wt = new THREE.Group();
    wt.position.set(x, 0, z);
    wt.rotation.y = rotY;
    const legGeo = new THREE.CylinderGeometry(0.16, 0.22, 6.2, 6);
    [[-1.1, -1.1], [1.1, -1.1], [-1.1, 1.1], [1.1, 1.1]].forEach(([lx, lz]) => {
      const leg = new THREE.Mesh(legGeo, woodMat);
      leg.position.set(lx, 3.1, lz);
      wt.add(leg);
    });
    const plat = new THREE.Mesh(new THREE.BoxGeometry(3.0, 0.32, 3.0), woodMat);
    plat.position.y = 4.6;
    wt.add(plat);
    const railF = new THREE.Mesh(new THREE.BoxGeometry(3.0, 0.85, 0.16), darkRockMat);
    railF.position.set(0, 5.15, 1.42);
    wt.add(railF);
    const roof = new THREE.Mesh(new THREE.ConeGeometry(2.55, 1.8, 4), bannerMatStd);
    roof.position.y = 7.0;
    roof.rotation.y = Math.PI / 4;
    wt.add(roof);
    parent.add(wt);
  }
  addWatchtower(stage22Group, -14.8, -12.6, 0.65);
  addWatchtower(stage22Group,  14.8, -12.6, -0.65);
  addTorch(stage22Group, -5.5, -15.6, 1.25);
  addTorch(stage22Group,  5.5, -15.6, 1.25);

  // 7) Floor 2 Boss Exclusive Sanctum Skull Gate
  const bossGate = new THREE.Group();
  bossGate.position.set(0, 0, -17.6);
  [-3.8, 3.8].forEach((gx) => {
    const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 1.05, 6.8, 6), darkRockMat);
    pillar.position.set(gx, 3.4, 0);
    bossGate.add(pillar);
    const horn = new THREE.Mesh(new THREE.ConeGeometry(0.42, 4.4, 5), boneMat);
    horn.position.set(gx * 0.72, 6.4, 0.2);
    horn.rotation.z = gx < 0 ? -0.58 : 0.58;
    bossGate.add(horn);
  });
  const lintel = new THREE.Mesh(new THREE.BoxGeometry(8.6, 0.95, 1.25), darkRockMat);
  lintel.position.set(0, 6.6, 0);
  bossGate.add(lintel);
  const skullEmblem = new THREE.Mesh(new THREE.DodecahedronGeometry(1.15, 0), boneMat);
  skullEmblem.position.set(0, 6.7, 0.72);
  skullEmblem.scale.set(1.1, 1.25, 0.75);
  bossGate.add(skullEmblem);
  const eyeMat = new THREE.MeshBasicMaterial({ color: 0xff2244 });
  [-0.38, 0.38].forEach((ex) => {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.17, 6, 6), eyeMat);
    eye.position.set(ex, 6.75, 1.48);
    bossGate.add(eye);
  });
  bossPropsGroup.add(bossGate);
  addBanner(bossPropsGroup, -5.6, -16.8, 0.2, true);
  addBanner(bossPropsGroup,  5.6, -16.8, -0.2, true);
  addTorch(bossPropsGroup, -3.6, -15.4, 1.48);
  addTorch(bossPropsGroup,  3.6, -15.4, 1.48);

  // 8) Floating Canyon Embers
  const emberCount = 54;
  const emberPos = new Float32Array(emberCount * 3);
  const emberSeeds = [];
  for (let i = 0; i < emberCount; i++) {
    const a = Math.random() * Math.PI * 2;
    const r = 3 + Math.random() * 17.5;
    const y = 0.4 + Math.random() * 5.2;
    emberPos[i * 3] = Math.cos(a) * r;
    emberPos[i * 3 + 1] = y;
    emberPos[i * 3 + 2] = Math.sin(a) * r;
    emberSeeds.push({ x0: emberPos[i * 3], z0: emberPos[i * 3 + 2], y0: y, spd: 0.45 + Math.random() * 0.65, ph: Math.random() * 6.28 });
  }
  const emberGeo = new THREE.BufferGeometry();
  emberGeo.setAttribute('position', new THREE.BufferAttribute(emberPos, 3));
  const emberMat = new THREE.PointsMaterial({
    color: 0xfb923c,
    size: 0.22,
    transparent: true,
    opacity: 0.82,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  });
  root.add(new THREE.Points(emberGeo, emberMat));

  return {
    group: root,
    setVisible(vis, variant = '2-1') {
      root.visible = Boolean(vis);
      const v = variant || '2-1';
      stage22Group.visible = v === '2-2' || v === 'boss';
      bossPropsGroup.visible = v === 'boss';
      emberMat.color.setHex(v === 'boss' ? 0xf43f5e : 0xfb923c);
    },
    update(timeSec) {
      if (!root.visible) return;
      for (let i = 0; i < torches.length; i++) {
        const t = torches[i];
        const flick = 0.88 + Math.sin(timeSec * 14.5 + t.phase) * 0.14 + Math.sin(timeSec * 23.0 + t.phase * 1.7) * 0.08;
        t.fOut.scale.set(t.scale * (0.92 + (flick - 0.88) * 0.5), t.scale * flick, t.scale * (0.92 + (flick - 0.88) * 0.5));
        t.fIn.scale.set(t.scale * 0.9, t.scale * (flick * 1.06), t.scale * 0.9);
      }
      for (let i = 0; i < banners.length; i++) {
        const b = banners[i];
        b.cloth.rotation.x = Math.sin(timeSec * 2.6 + b.phase) * 0.09;
      }
      const arr = emberGeo.attributes.position.array;
      for (let i = 0; i < emberCount; i++) {
        const s = emberSeeds[i];
        const ny = (s.y0 + timeSec * s.spd) % 5.8;
        arr[i * 3] = s.x0 + Math.sin(timeSec * 1.4 + s.ph) * 0.55;
        arr[i * 3 + 1] = 0.35 + ny;
        arr[i * 3 + 2] = s.z0 + Math.cos(timeSec * 1.2 + s.ph) * 0.45;
      }
      emberGeo.attributes.position.needsUpdate = true;
    }
  };
}
