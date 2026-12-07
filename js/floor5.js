import * as THREE from 'three';

/**
 * SAO Aincrad Floor 5 Dual 3D Environment (v21.63)
 * - variant 'dungeon' (5-1): Ashen Mist Graveyard (moonlit ash soil, headstones, iron fences, dead trees, soul lanterns, drifting wisps)
 * - variant 'boss'    (5F) : Ashen Troll's Sealed Ruin Altar (obsidian-ash ritual stones, shattered monoliths, cursed teal braziers, rising ash)
 */
export function createFloor5Arena(scene) {
  const root = new THREE.Group();
  root.visible = false;
  scene.add(root);

  const graveyardGroup = new THREE.Group();
  const altarGroup = new THREE.Group();
  root.add(graveyardGroup);
  root.add(altarGroup);

  // =========================================================================
  // PART A: 5-1 ASHEN MIST GRAVEYARD (잿빛 안개 묘지 — 구울 군락)
  // =========================================================================
  function createGraveyardFloorTex() {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 512;
    const g = c.getContext('2d');

    const grad = g.createRadialGradient(256, 256, 18, 256, 256, 256);
    grad.addColorStop(0.0, '#4a5058');
    grad.addColorStop(0.55, '#3b414a');
    grad.addColorStop(0.86, '#2b3038');
    grad.addColorStop(1.0, '#1e2228');
    g.fillStyle = grad;
    g.fillRect(0, 0, 512, 512);

    // Cracked pale cobblestones & damp moss patches
    for (let i = 0; i < 400; i++) {
      const px = Math.abs((Math.sin(i * 31.71) * 43758.5453) % 1) * 512;
      const py = Math.abs((Math.sin(i * 71.19) * 24634.6345) % 1) * 512;
      const r = 2.0 + (i % 6) * 1.4;
      if (i % 6 === 0) g.fillStyle = 'rgba(64, 118, 108, 0.24)';
      else if (i % 3 === 0) g.fillStyle = 'rgba(130, 142, 156, 0.20)';
      else g.fillStyle = 'rgba(20, 24, 30, 0.28)';
      g.beginPath(); g.arc(px, py, r, 0, Math.PI * 2); g.fill();
    }

    // Worn stone avenue & faint cemetery circle
    g.strokeStyle = 'rgba(148, 163, 184, 0.16)';
    g.lineWidth = 4;
    g.beginPath();
    g.arc(256, 256, 178, 0, Math.PI * 2);
    g.stroke();

    // Subtle stone flagstones along the center lane
    g.fillStyle = 'rgba(116, 126, 140, 0.18)';
    for (let row = 0; row < 10; row++) {
      const y = 36 + row * 46;
      g.fillRect(216 + (row % 2) * 8, y, 36, 26);
      g.fillRect(258 - (row % 2) * 6, y + 6, 38, 24);
    }

    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  const gyFloorMat = new THREE.MeshStandardMaterial({
    map: createGraveyardFloorTex(),
    roughness: 0.92,
    metalness: 0.06
  });
  const gyFloor = new THREE.Mesh(new THREE.CircleGeometry(19.2, 48), gyFloorMat);
  gyFloor.rotation.x = -Math.PI / 2;
  gyFloor.position.y = 0.01;
  gyFloor.receiveShadow = true;
  graveyardGroup.add(gyFloor);

  // Outer mist-shrouded hillside apron
  const gyApron = new THREE.Mesh(
    new THREE.RingGeometry(18.6, 48, 36),
    new THREE.MeshStandardMaterial({ color: 0x262b33, roughness: 0.96, metalness: 0.02 })
  );
  gyApron.rotation.x = -Math.PI / 2;
  gyApron.position.y = -0.04;
  graveyardGroup.add(gyApron);

  const stoneMat = new THREE.MeshStandardMaterial({ color: 0x646e78, roughness: 0.90, metalness: 0.08 });
  const darkStoneMat = new THREE.MeshStandardMaterial({ color: 0x3b424c, roughness: 0.92, metalness: 0.10 });
  const ironMat = new THREE.MeshStandardMaterial({ color: 0x1e252d, roughness: 0.65, metalness: 0.55 });
  const deadWoodMat = new THREE.MeshStandardMaterial({ color: 0x3a322d, roughness: 0.94, metalness: 0.04 });

  // Perimeter wrought-iron graveyard fence posts & tilted tombstones (outside R=17.4)
  const stoneGeo = new THREE.BoxGeometry(0.92, 1.55, 0.28);
  const stoneCapGeo = new THREE.CylinderGeometry(0.46, 0.46, 0.28, 12);
  const fencePostGeo = new THREE.CylinderGeometry(0.09, 0.11, 2.35, 6);
  const fenceBarGeo = new THREE.BoxGeometry(2.6, 0.08, 0.08);
  const crossVGeo = new THREE.BoxGeometry(0.20, 1.65, 0.16);
  const crossHGeo = new THREE.BoxGeometry(0.95, 0.20, 0.16);

  for (let i = 0; i < 20; i++) {
    const a = (i / 20) * Math.PI * 2;
    const r = 17.7 + (i % 2) * 0.45;
    const fx = Math.cos(a) * r;
    const fz = Math.sin(a) * r;

    const post = new THREE.Mesh(fencePostGeo, ironMat);
    post.position.set(fx, 1.15, fz);
    graveyardGroup.add(post);

    if (i % 2 === 0) {
      const nextA = ((i + 1) / 20) * Math.PI * 2;
      const mx = Math.cos((a + nextA) * 0.5) * 17.9;
      const mz = Math.sin((a + nextA) * 0.5) * 17.9;
      const rail = new THREE.Mesh(fenceBarGeo, ironMat);
      rail.position.set(mx, 1.75, mz);
      rail.rotation.y = -((a + nextA) * 0.5) + Math.PI / 2;
      graveyardGroup.add(rail);
      const railLow = rail.clone();
      railLow.position.y = 0.65;
      graveyardGroup.add(railLow);
    }

    const gr = 18.8 + (i % 3) * 1.45;
    const ga = a + 0.14;
    const gx = Math.cos(ga) * gr;
    const gz = Math.sin(ga) * gr;
    const gGrp = new THREE.Group();
    gGrp.position.set(gx, 0, gz);
    gGrp.rotation.y = -ga + Math.PI * 0.5 + ((i % 3) - 1) * 0.22;
    gGrp.rotation.z = ((i % 5) - 2) * 0.06;
    if (i % 3 === 0) {
      const cv = new THREE.Mesh(crossVGeo, stoneMat);
      cv.position.y = 0.82;
      const ch = new THREE.Mesh(crossHGeo, stoneMat);
      ch.position.y = 1.18;
      gGrp.add(cv, ch);
    } else {
      const slab = new THREE.Mesh(stoneGeo, i % 2 === 0 ? stoneMat : darkStoneMat);
      slab.position.y = 0.76;
      const cap = new THREE.Mesh(stoneCapGeo, i % 2 === 0 ? stoneMat : darkStoneMat);
      cap.rotation.x = Math.PI / 2;
      cap.position.y = 1.52;
      gGrp.add(slab, cap);
    }
    graveyardGroup.add(gGrp);
  }

  // Gnarled dead trees around outer graveyard ring
  function buildDeadTree(x, z, sc) {
    const t = new THREE.Group();
    t.position.set(x, 0, z);
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.22 * sc, 0.44 * sc, 3.8 * sc, 7), deadWoodMat);
    trunk.position.y = 1.85 * sc;
    trunk.rotation.z = 0.08;
    t.add(trunk);
    for (let b = 0; b < 4; b++) {
      const ba = b * 1.55 + 0.4;
      const branch = new THREE.Mesh(new THREE.CylinderGeometry(0.06 * sc, 0.16 * sc, 2.3 * sc, 5), deadWoodMat);
      branch.position.set(Math.cos(ba) * 0.65 * sc, (2.7 + (b % 2) * 0.65) * sc, Math.sin(ba) * 0.65 * sc);
      branch.rotation.z = Math.cos(ba) * 0.72;
      branch.rotation.x = Math.sin(ba) * 0.72;
      t.add(branch);
    }
    graveyardGroup.add(t);
  }
  [
    [-19.8, -9.5, 1.15], [20.2, -8.2, 1.05], [-17.5, 11.4, 1.1],
    [18.6, 10.8, 1.2], [-9.2, -20.5, 1.25], [10.4, -20.2, 1.15]
  ].forEach(([tx, tz, sc]) => buildDeadTree(tx, tz, sc));

  // Flickering spectral teal lanterns around the graveyard perimeter
  const gyLanterns = [];
  const lanternPoleGeo = new THREE.CylinderGeometry(0.08, 0.10, 2.9, 6);
  const lanternOrbGeo = new THREE.OctahedronGeometry(0.28, 1);
  const lanternGlowGeo = new THREE.SphereGeometry(0.55, 8, 8);
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2 + 0.25;
    const lx = Math.cos(a) * 16.9;
    const lz = Math.sin(a) * 16.9;
    const pole = new THREE.Mesh(lanternPoleGeo, ironMat);
    pole.position.set(lx, 1.45, lz);
    graveyardGroup.add(pole);

    const orbMat = new THREE.MeshBasicMaterial({ color: 0x5eead4 });
    const orb = new THREE.Mesh(lanternOrbGeo, orbMat);
    orb.position.set(lx, 3.05, lz);
    graveyardGroup.add(orb);

    const haloMat = new THREE.MeshBasicMaterial({
      color: 0x2dd4bf,
      transparent: true,
      opacity: 0.30,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    const halo = new THREE.Mesh(lanternGlowGeo, haloMat);
    halo.position.set(lx, 3.05, lz);
    graveyardGroup.add(halo);
    gyLanterns.push({ orb, halo, baseY: 3.05, phase: i * 1.15 });
  }

  // Drifting soul wisps in the 5-1 Graveyard
  const wispCount = 34;
  const wispPos = new Float32Array(wispCount * 3);
  const wispSeeds = [];
  for (let i = 0; i < wispCount; i++) {
    const ang = Math.random() * Math.PI * 2;
    const rad = 11.5 + Math.random() * 11.5;
    const x0 = Math.cos(ang) * rad;
    const z0 = Math.sin(ang) * rad;
    const y0 = 0.6 + Math.random() * 3.8;
    wispPos[i * 3] = x0;
    wispPos[i * 3 + 1] = y0;
    wispPos[i * 3 + 2] = z0;
    wispSeeds.push({ x0, y0, z0, spd: 0.35 + Math.random() * 0.45, ph: Math.random() * Math.PI * 2 });
  }
  const wispGeo = new THREE.BufferGeometry();
  wispGeo.setAttribute('position', new THREE.BufferAttribute(wispPos, 3));
  const wispPts = new THREE.Points(
    wispGeo,
    new THREE.PointsMaterial({
      color: 0x5eead4,
      size: 0.24,
      transparent: true,
      opacity: 0.72,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    })
  );
  graveyardGroup.add(wispPts);

  // =========================================================================
  // PART B: 5F ASHEN TROLL'S SEALED RUIN ALTAR (잿빛 트롤의 봉인 제단)
  // =========================================================================
  function createAltarFloorTex() {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 512;
    const g = c.getContext('2d');

    const grad = g.createRadialGradient(256, 256, 20, 256, 256, 256);
    grad.addColorStop(0.0, '#4c525e');
    grad.addColorStop(0.50, '#3a404c');
    grad.addColorStop(0.84, '#282d37');
    grad.addColorStop(1.0, '#1a1e26');
    g.fillStyle = grad;
    g.fillRect(0, 0, 512, 512);

    g.strokeStyle = 'rgba(20, 24, 32, 0.50)';
    g.lineWidth = 3;
    for (let r = 60; r <= 230; r += 44) {
      g.beginPath(); g.arc(256, 256, r, 0, Math.PI * 2); g.stroke();
    }
    for (let k = 0; k < 16; k++) {
      const a = (k / 16) * Math.PI * 2;
      g.beginPath();
      g.moveTo(256 + Math.cos(a) * 58, 256 + Math.sin(a) * 58);
      g.lineTo(256 + Math.cos(a) * 245, 256 + Math.sin(a) * 245);
      g.stroke();
    }

    g.strokeStyle = 'rgba(45, 212, 191, 0.30)';
    g.lineWidth = 4;
    g.beginPath(); g.arc(256, 256, 146, 0, Math.PI * 2); g.stroke();
    g.strokeStyle = 'rgba(94, 234, 212, 0.22)';
    g.lineWidth = 2.5;
    g.beginPath(); g.arc(256, 256, 156, 0, Math.PI * 2); g.stroke();

    g.strokeStyle = 'rgba(15, 20, 28, 0.55)';
    g.lineWidth = 2.5;
    for (let s = 0; s < 10; s++) {
      const a = (s / 10) * Math.PI * 2 + 0.3;
      g.beginPath();
      g.moveTo(256, 256);
      g.lineTo(256 + Math.cos(a) * 110, 256 + Math.sin(a) * 110);
      g.stroke();
    }

    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  const altarFloorMat = new THREE.MeshStandardMaterial({
    map: createAltarFloorTex(),
    roughness: 0.88,
    metalness: 0.12
  });
  const altarFloor = new THREE.Mesh(new THREE.CircleGeometry(19.2, 48), altarFloorMat);
  altarFloor.rotation.x = -Math.PI / 2;
  altarFloor.position.y = 0.01;
  altarFloor.receiveShadow = true;
  altarGroup.add(altarFloor);

  const altarApron = new THREE.Mesh(
    new THREE.RingGeometry(18.6, 48, 36),
    new THREE.MeshStandardMaterial({ color: 0x20242c, roughness: 0.95, metalness: 0.06 })
  );
  altarApron.rotation.x = -Math.PI / 2;
  altarApron.position.y = -0.04;
  altarGroup.add(altarApron);

  const rimMesh = new THREE.Mesh(
    new THREE.RingGeometry(16.9, 18.4, 48),
    new THREE.MeshStandardMaterial({ color: 0x39414d, roughness: 0.88, metalness: 0.14 })
  );
  rimMesh.rotation.x = -Math.PI / 2;
  rimMesh.position.y = 0.03;
  altarGroup.add(rimMesh);

  const pillarMat = new THREE.MeshStandardMaterial({ color: 0x4b5563, roughness: 0.88, metalness: 0.14 });
  const runeStripMat = new THREE.MeshBasicMaterial({ color: 0x2dd4bf, transparent: true, opacity: 0.72 });
  const altarBraziers = [];

  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + Math.PI / 8;
    const px = Math.cos(a) * 18.0;
    const pz = Math.sin(a) * 18.0;
    const h = i % 2 === 0 ? 6.4 : 4.2;

    const pGrp = new THREE.Group();
    pGrp.position.set(px, 0, pz);
    pGrp.rotation.y = -a + Math.PI / 2;

    const plinth = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.9, 2.1), darkStoneMat);
    plinth.position.y = 0.45;
    const shaft = new THREE.Mesh(new THREE.BoxGeometry(1.45, h, 1.45), pillarMat);
    shaft.position.y = 0.9 + h * 0.5;
    pGrp.add(plinth, shaft);

    const runeBar = new THREE.Mesh(new THREE.BoxGeometry(0.18, h * 0.68, 1.50), runeStripMat);
    runeBar.position.y = 0.9 + h * 0.52;
    pGrp.add(runeBar);

    altarGroup.add(pGrp);

    const bx = Math.cos(a) * 16.5;
    const bz = Math.sin(a) * 16.5;
    const bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.36, 1.15, 8), ironMat);
    bowl.position.set(bx, 0.58, bz);
    altarGroup.add(bowl);

    const flame = new THREE.Mesh(
      new THREE.ConeGeometry(0.44, 1.25, 7),
      new THREE.MeshBasicMaterial({ color: i % 2 === 0 ? 0x2dd4bf : 0x34d399, transparent: true, opacity: 0.86 })
    );
    flame.position.set(bx, 1.65, bz);
    altarGroup.add(flame);
    altarBraziers.push({ flame, phase: i * 0.9 });
  }

  const archGrp = new THREE.Group();
  archGrp.position.set(0, 0, -18.8);
  const archL = new THREE.Mesh(new THREE.BoxGeometry(2.2, 8.6, 2.2), pillarMat);
  archL.position.set(-4.6, 4.3, 0);
  const archR = new THREE.Mesh(new THREE.BoxGeometry(2.2, 8.6, 2.2), pillarMat);
  archR.position.set(4.6, 4.3, 0);
  const lintel = new THREE.Mesh(new THREE.BoxGeometry(12.2, 1.85, 2.5), darkStoneMat);
  lintel.position.set(0, 9.2, 0);
  const sealGem = new THREE.Mesh(new THREE.OctahedronGeometry(0.95, 0), new THREE.MeshBasicMaterial({ color: 0x2dd4bf }));
  sealGem.position.set(0, 7.6, 0.4);
  archGrp.add(archL, archR, lintel, sealGem);
  altarGroup.add(archGrp);

  const ashCount = 38;
  const ashPos = new Float32Array(ashCount * 3);
  const ashSeeds = [];
  for (let i = 0; i < ashCount; i++) {
    const ang = Math.random() * Math.PI * 2;
    const rad = 10.5 + Math.random() * 12.0;
    const x0 = Math.cos(ang) * rad;
    const z0 = Math.sin(ang) * rad;
    const y0 = Math.random() * 5.2;
    ashPos[i * 3] = x0;
    ashPos[i * 3 + 1] = y0;
    ashPos[i * 3 + 2] = z0;
    ashSeeds.push({ x0, y0, z0, spd: 0.45 + Math.random() * 0.55, ph: Math.random() * Math.PI * 2 });
  }
  const ashGeo = new THREE.BufferGeometry();
  ashGeo.setAttribute('position', new THREE.BufferAttribute(ashPos, 3));
  const ashPts = new THREE.Points(
    ashGeo,
    new THREE.PointsMaterial({
      color: 0x99f6e4,
      size: 0.20,
      transparent: true,
      opacity: 0.65,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    })
  );
  altarGroup.add(ashPts);

  let activeVariant = 'dungeon';

  return {
    group: root,
    setVisible(vis, variant = 'dungeon') {
      root.visible = Boolean(vis);
      activeVariant = variant === 'boss' ? 'boss' : 'dungeon';
      graveyardGroup.visible = activeVariant === 'dungeon';
      altarGroup.visible = activeVariant === 'boss';
    },
    update(timeSec) {
      if (!root.visible) return;
      if (activeVariant === 'dungeon') {
        for (let i = 0; i < gyLanterns.length; i++) {
          const lt = gyLanterns[i];
          const bob = Math.sin(timeSec * 2.4 + lt.phase) * 0.08;
          lt.orb.position.y = lt.baseY + bob;
          lt.halo.position.y = lt.baseY + bob;
          lt.orb.rotation.y = timeSec * 1.1 + lt.phase;
          const sc = 0.92 + Math.sin(timeSec * 4.2 + lt.phase) * 0.12;
          lt.halo.scale.setScalar(sc);
        }
        const arr = wispGeo.attributes.position.array;
        for (let i = 0; i < wispCount; i++) {
          const s = wispSeeds[i];
          const ny = (s.y0 + timeSec * s.spd) % 4.6;
          arr[i * 3] = s.x0 + Math.sin(timeSec * 0.9 + s.ph) * 0.65;
          arr[i * 3 + 1] = 0.45 + ny;
          arr[i * 3 + 2] = s.z0 + Math.cos(timeSec * 0.8 + s.ph) * 0.65;
        }
        wispGeo.attributes.position.needsUpdate = true;
      } else {
        for (let i = 0; i < altarBraziers.length; i++) {
          const br = altarBraziers[i];
          const f = 0.88 + Math.sin(timeSec * 5.0 + br.phase) * 0.14;
          br.flame.scale.set(0.92 + f * 0.08, f, 0.92 + f * 0.08);
        }
        sealGem.rotation.y = timeSec * 0.9;
        sealGem.position.y = 7.6 + Math.sin(timeSec * 2.2) * 0.22;
        const arr = ashGeo.attributes.position.array;
        for (let i = 0; i < ashCount; i++) {
          const s = ashSeeds[i];
          const ny = (s.y0 + timeSec * s.spd) % 5.6;
          arr[i * 3] = s.x0 + Math.sin(timeSec * 1.1 + s.ph) * 0.55;
          arr[i * 3 + 1] = 0.35 + ny;
          arr[i * 3 + 2] = s.z0 + Math.cos(timeSec * 0.95 + s.ph) * 0.55;
        }
        ashGeo.attributes.position.needsUpdate = true;
      }
    }
  };
}
