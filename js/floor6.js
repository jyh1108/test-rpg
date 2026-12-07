import * as THREE from 'three';

/**
 * SAO Aincrad Floor 6 Dual 3D Environment (v21.65)
 * - variant 'dungeon' (6-1): Ancient World Tree Forest (mossy root clearing, giant hardwood trunks, emerald canopies, glowing runestones, golden fireflies)
 * - variant 'boss'    (6F) : Heart of the World Tree Sanctuary (ancient mossy rune plaza, colossal intertwined northern World Tree arch, floating emerald heart crystal, seed lanterns)
 */
export function createFloor6Arena(scene) {
  const root = new THREE.Group();
  root.visible = false;
  scene.add(root);

  const forestGroup = new THREE.Group();
  const sanctuaryGroup = new THREE.Group();
  root.add(forestGroup);
  root.add(sanctuaryGroup);

  // =========================================================================
  // PART A: 6-1 ANCIENT WORLD TREE FOREST (고대 세계수의 숲 — 나무 골렘 서식지)
  // =========================================================================
  function createForestFloorTex() {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 512;
    const g = c.getContext('2d');

    const grad = g.createRadialGradient(256, 256, 24, 256, 256, 256);
    grad.addColorStop(0.0, '#4f6d43');
    grad.addColorStop(0.48, '#3f5b37');
    grad.addColorStop(0.84, '#2d4329');
    grad.addColorStop(1.0, '#1f2e1d');
    g.fillStyle = grad;
    g.fillRect(0, 0, 512, 512);

    // Dappled golden sunlight & soft moss tufts
    for (let i = 0; i < 420; i++) {
      const px = Math.abs((Math.sin(i * 41.27) * 43758.5453) % 1) * 512;
      const py = Math.abs((Math.sin(i * 83.19) * 24634.6345) % 1) * 512;
      const r = 2.2 + (i % 6) * 1.6;
      if (i % 7 === 0) g.fillStyle = 'rgba(163, 230, 53, 0.16)';
      else if (i % 4 === 0) g.fillStyle = 'rgba(110, 82, 52, 0.24)';
      else g.fillStyle = 'rgba(22, 42, 24, 0.22)';
      g.beginPath(); g.arc(px, py, r, 0, Math.PI * 2); g.fill();
    }

    // Winding ancient tree roots radiating from perimeter
    g.strokeStyle = 'rgba(84, 58, 36, 0.42)';
    g.lineWidth = 6;
    for (let k = 0; k < 10; k++) {
      const a = (k / 10) * Math.PI * 2 + 0.2;
      g.beginPath();
      g.moveTo(256 + Math.cos(a) * 250, 256 + Math.sin(a) * 250);
      g.quadraticCurveTo(
        256 + Math.cos(a + 0.18) * 168,
        256 + Math.sin(a + 0.18) * 168,
        256 + Math.cos(a - 0.08) * 112,
        256 + Math.sin(a - 0.08) * 112
      );
      g.stroke();
    }

    // Mossy stepping stone ring in the clearing
    g.strokeStyle = 'rgba(190, 242, 100, 0.16)';
    g.lineWidth = 3;
    g.beginPath();
    g.arc(256, 256, 152, 0, Math.PI * 2);
    g.stroke();

    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  const forestFloor = new THREE.Mesh(
    new THREE.CircleGeometry(19.2, 48),
    new THREE.MeshStandardMaterial({ map: createForestFloorTex(), roughness: 0.92, metalness: 0.04 })
  );
  forestFloor.rotation.x = -Math.PI / 2;
  forestFloor.position.y = 0.01;
  forestFloor.receiveShadow = true;
  forestGroup.add(forestFloor);

  const forestApron = new THREE.Mesh(
    new THREE.RingGeometry(18.6, 50, 36),
    new THREE.MeshStandardMaterial({ color: 0x223620, roughness: 0.96, metalness: 0.02 })
  );
  forestApron.rotation.x = -Math.PI / 2;
  forestApron.position.y = -0.04;
  forestGroup.add(forestApron);

  const barkMat = new THREE.MeshStandardMaterial({ color: 0x4b3625, roughness: 0.94, metalness: 0.04 });
  const darkBarkMat = new THREE.MeshStandardMaterial({ color: 0x352518, roughness: 0.95, metalness: 0.04 });
  const canopyMatA = new THREE.MeshStandardMaterial({ color: 0x2d6a36, roughness: 0.88, metalness: 0.04 });
  const canopyMatB = new THREE.MeshStandardMaterial({ color: 0x3f8a42, roughness: 0.86, metalness: 0.04 });
  const mossStoneMat = new THREE.MeshStandardMaterial({ color: 0x526356, roughness: 0.90, metalness: 0.08 });

  // Towering ancient trees with wide canopies & buttress roots outside R=17.8
  function addAncientTree(group, x, z, sc, idx) {
    const t = new THREE.Group();
    t.position.set(x, 0, z);
    const trunk = new THREE.Mesh(
      new THREE.CylinderGeometry(0.68 * sc, 1.18 * sc, 7.6 * sc, 8),
      idx % 2 === 0 ? barkMat : darkBarkMat
    );
    trunk.position.y = 3.75 * sc;
    t.add(trunk);

    // Protruding surface roots
    for (let r = 0; r < 3; r++) {
      const ra = (r / 3) * Math.PI * 2 + idx * 0.7;
      const rootMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.16 * sc, 0.34 * sc, 2.5 * sc, 5), barkMat);
      rootMesh.position.set(Math.cos(ra) * 1.15 * sc, 0.45 * sc, Math.sin(ra) * 1.15 * sc);
      rootMesh.rotation.z = -Math.cos(ra) * 1.05;
      rootMesh.rotation.x = Math.sin(ra) * 1.05;
      t.add(rootMesh);
    }

    // Layered lush canopies
    const c1 = new THREE.Mesh(new THREE.DodecahedronGeometry(3.2 * sc, 1), idx % 2 === 0 ? canopyMatA : canopyMatB);
    c1.position.set(0, 7.6 * sc, 0);
    c1.scale.set(1.15, 0.78, 1.15);
    const c2 = new THREE.Mesh(new THREE.DodecahedronGeometry(2.4 * sc, 1), idx % 2 === 0 ? canopyMatB : canopyMatA);
    c2.position.set(1.1 * sc, 9.1 * sc, -0.6 * sc);
    c2.scale.set(1.05, 0.75, 1.05);
    t.add(c1, c2);
    group.add(t);
  }

  for (let i = 0; i < 14; i++) {
    const a = (i / 14) * Math.PI * 2 + 0.12;
    const rad = 18.8 + (i % 3) * 1.85;
    addAncientTree(forestGroup, Math.cos(a) * rad, Math.sin(a) * rad, 0.95 + (i % 3) * 0.22, i);
  }

  // Mossy runestones & glowing emerald forest crystals around the clearing
  const forestCrystals = [];
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2 + 0.4;
    const rx = Math.cos(a) * 17.0;
    const rz = Math.sin(a) * 17.0;

    const stone = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.78, 1.45, 7), mossStoneMat);
    stone.position.set(rx, 0.72, rz);
    forestGroup.add(stone);

    const crys = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.42, 0),
      new THREE.MeshBasicMaterial({ color: i % 2 === 0 ? 0x4ade80 : 0xfde047 })
    );
    crys.position.set(rx, 2.05, rz);
    forestGroup.add(crys);

    const halo = new THREE.Mesh(
      new THREE.SphereGeometry(0.74, 8, 8),
      new THREE.MeshBasicMaterial({
        color: 0x4ade80,
        transparent: true,
        opacity: 0.24,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      })
    );
    halo.position.set(rx, 2.05, rz);
    forestGroup.add(halo);
    forestCrystals.push({ crys, halo, baseY: 2.05, phase: i * 1.05 });
  }

  // Drifting golden-green forest pollen & fireflies
  const flyCount = 40;
  const flyPos = new Float32Array(flyCount * 3);
  const flySeeds = [];
  for (let i = 0; i < flyCount; i++) {
    const ang = Math.random() * Math.PI * 2;
    const rad = 10.0 + Math.random() * 12.5;
    const x0 = Math.cos(ang) * rad;
    const z0 = Math.sin(ang) * rad;
    const y0 = 0.6 + Math.random() * 4.4;
    flyPos[i * 3] = x0;
    flyPos[i * 3 + 1] = y0;
    flyPos[i * 3 + 2] = z0;
    flySeeds.push({ x0, y0, z0, spd: 0.35 + Math.random() * 0.45, ph: Math.random() * Math.PI * 2 });
  }
  const flyGeo = new THREE.BufferGeometry();
  flyGeo.setAttribute('position', new THREE.BufferAttribute(flyPos, 3));
  forestGroup.add(new THREE.Points(
    flyGeo,
    new THREE.PointsMaterial({
      color: 0xd9f99d,
      size: 0.24,
      transparent: true,
      opacity: 0.78,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    })
  ));

  // =========================================================================
  // PART B: 6F HEART OF THE WORLD TREE SANCTUARY (세계수의 심장 성역)
  // =========================================================================
  function createSanctuaryFloorTex() {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 512;
    const g = c.getContext('2d');

    const grad = g.createRadialGradient(256, 256, 18, 256, 256, 256);
    grad.addColorStop(0.0, '#495f4a');
    grad.addColorStop(0.50, '#364b3b');
    grad.addColorStop(0.84, '#24352a');
    grad.addColorStop(1.0, '#16231b');
    g.fillStyle = grad;
    g.fillRect(0, 0, 512, 512);

    // Carved ancient stone slabs & radial sanctuary seams
    g.strokeStyle = 'rgba(18, 28, 22, 0.50)';
    g.lineWidth = 3;
    for (let r = 64; r <= 232; r += 42) {
      g.beginPath(); g.arc(256, 256, r, 0, Math.PI * 2); g.stroke();
    }
    for (let k = 0; k < 12; k++) {
      const a = (k / 12) * Math.PI * 2;
      g.beginPath();
      g.moveTo(256 + Math.cos(a) * 62, 256 + Math.sin(a) * 62);
      g.lineTo(256 + Math.cos(a) * 245, 256 + Math.sin(a) * 245);
      g.stroke();
    }

    // Glowing emerald-gold World Tree root rune circles
    g.strokeStyle = 'rgba(74, 222, 128, 0.34)';
    g.lineWidth = 4;
    g.beginPath(); g.arc(256, 256, 148, 0, Math.PI * 2); g.stroke();
    g.strokeStyle = 'rgba(250, 204, 21, 0.24)';
    g.lineWidth = 2.5;
    g.beginPath(); g.arc(256, 256, 160, 0, Math.PI * 2); g.stroke();

    // Central World Tree leaf-sigil spokes
    g.strokeStyle = 'rgba(74, 222, 128, 0.22)';
    g.lineWidth = 3;
    for (let s = 0; s < 8; s++) {
      const a = (s / 8) * Math.PI * 2;
      g.beginPath();
      g.moveTo(256, 256);
      g.lineTo(256 + Math.cos(a) * 124, 256 + Math.sin(a) * 124);
      g.stroke();
    }

    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  const sancFloor = new THREE.Mesh(
    new THREE.CircleGeometry(19.2, 48),
    new THREE.MeshStandardMaterial({ map: createSanctuaryFloorTex(), roughness: 0.88, metalness: 0.10 })
  );
  sancFloor.rotation.x = -Math.PI / 2;
  sancFloor.position.y = 0.01;
  sancFloor.receiveShadow = true;
  sanctuaryGroup.add(sancFloor);

  const sancApron = new THREE.Mesh(
    new THREE.RingGeometry(18.6, 50, 36),
    new THREE.MeshStandardMaterial({ color: 0x1a281e, roughness: 0.95, metalness: 0.04 })
  );
  sancApron.rotation.x = -Math.PI / 2;
  sancApron.position.y = -0.04;
  sanctuaryGroup.add(sancApron);

  const sancRim = new THREE.Mesh(
    new THREE.RingGeometry(16.9, 18.5, 48),
    new THREE.MeshStandardMaterial({ color: 0x3b4d3e, roughness: 0.88, metalness: 0.12 })
  );
  sancRim.rotation.x = -Math.PI / 2;
  sancRim.position.y = 0.03;
  sanctuaryGroup.add(sancRim);

  // 8 Ancient Root-Wrapped Rune Pillars + Seed Lanterns around the Boss Sanctuary
  const sancLanterns = [];
  const emeraldStripMat = new THREE.MeshBasicMaterial({ color: 0x4ade80, transparent: true, opacity: 0.76 });
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + Math.PI / 8;
    const px = Math.cos(a) * 18.1;
    const pz = Math.sin(a) * 18.1;
    const h = i % 2 === 0 ? 6.8 : 4.8;

    const pGrp = new THREE.Group();
    pGrp.position.set(px, 0, pz);
    pGrp.rotation.y = -a + Math.PI / 2;

    const base = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.45, 0.9, 7), mossStoneMat);
    base.position.y = 0.45;
    const trunkCol = new THREE.Mesh(new THREE.CylinderGeometry(0.78, 1.02, h, 7), barkMat);
    trunkCol.position.y = 0.9 + h * 0.5;
    const runeStrip = new THREE.Mesh(new THREE.BoxGeometry(0.20, h * 0.70, 1.65), emeraldStripMat);
    runeStrip.position.y = 0.9 + h * 0.50;
    const crown = new THREE.Mesh(new THREE.DodecahedronGeometry(1.85, 1), i % 2 === 0 ? canopyMatA : canopyMatB);
    crown.position.y = 0.9 + h + 0.8;
    crown.scale.set(1.2, 0.72, 1.2);
    pGrp.add(base, trunkCol, runeStrip, crown);
    sanctuaryGroup.add(pGrp);

    // Floating luminous seed lantern inside the pillar ring
    const lx = Math.cos(a) * 16.4;
    const lz = Math.sin(a) * 16.4;
    const orb = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.38, 1),
      new THREE.MeshBasicMaterial({ color: i % 2 === 0 ? 0x86efac : 0xfef08a })
    );
    orb.position.set(lx, 2.35, lz);
    sanctuaryGroup.add(orb);
    sancLanterns.push({ orb, baseY: 2.35, phase: i * 0.85 });
  }

  // Colossal Northern World Tree Great Root Arch & Floating Heart Crystal (z = -19.2)
  const worldTreeArch = new THREE.Group();
  worldTreeArch.position.set(0, 0, -19.2);
  const rootL = new THREE.Mesh(new THREE.CylinderGeometry(1.35, 2.25, 10.5, 8), darkBarkMat);
  rootL.position.set(-4.8, 5.1, 0);
  rootL.rotation.z = -0.18;
  const rootR = new THREE.Mesh(new THREE.CylinderGeometry(1.35, 2.25, 10.5, 8), darkBarkMat);
  rootR.position.set(4.8, 5.1, 0);
  rootR.rotation.z = 0.18;
  const archCrown = new THREE.Mesh(new THREE.DodecahedronGeometry(5.6, 1), canopyMatA);
  archCrown.position.set(0, 11.4, -0.5);
  archCrown.scale.set(1.65, 0.72, 0.95);
  const heartCrystal = new THREE.Mesh(
    new THREE.OctahedronGeometry(1.15, 0),
    new THREE.MeshBasicMaterial({ color: 0x4ade80 })
  );
  heartCrystal.position.set(0, 7.2, 0.6);
  const heartHalo = new THREE.Mesh(
    new THREE.SphereGeometry(1.75, 10, 10),
    new THREE.MeshBasicMaterial({
      color: 0x86efac,
      transparent: true,
      opacity: 0.24,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    })
  );
  heartHalo.position.set(0, 7.2, 0.6);
  worldTreeArch.add(rootL, rootR, archCrown, heartCrystal, heartHalo);
  sanctuaryGroup.add(worldTreeArch);

  // Rising emerald-gold life motes in Boss Sanctuary
  const moteCount = 42;
  const motePos = new Float32Array(moteCount * 3);
  const moteSeeds = [];
  for (let i = 0; i < moteCount; i++) {
    const ang = Math.random() * Math.PI * 2;
    const rad = 10.5 + Math.random() * 12.0;
    const x0 = Math.cos(ang) * rad;
    const z0 = Math.sin(ang) * rad;
    const y0 = Math.random() * 5.6;
    motePos[i * 3] = x0;
    motePos[i * 3 + 1] = y0;
    motePos[i * 3 + 2] = z0;
    moteSeeds.push({ x0, y0, z0, spd: 0.45 + Math.random() * 0.55, ph: Math.random() * Math.PI * 2 });
  }
  const moteGeo = new THREE.BufferGeometry();
  moteGeo.setAttribute('position', new THREE.BufferAttribute(motePos, 3));
  sanctuaryGroup.add(new THREE.Points(
    moteGeo,
    new THREE.PointsMaterial({
      color: 0x86efac,
      size: 0.24,
      transparent: true,
      opacity: 0.72,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    })
  ));

  let activeVariant = 'dungeon';

  return {
    group: root,
    setVisible(vis, variant = 'dungeon') {
      root.visible = Boolean(vis);
      activeVariant = variant === 'boss' ? 'boss' : 'dungeon';
      forestGroup.visible = activeVariant === 'dungeon';
      sanctuaryGroup.visible = activeVariant === 'boss';
    },
    update(timeSec) {
      if (!root.visible) return;
      if (activeVariant === 'dungeon') {
        for (let i = 0; i < forestCrystals.length; i++) {
          const fc = forestCrystals[i];
          const bob = Math.sin(timeSec * 2.2 + fc.phase) * 0.10;
          fc.crys.position.y = fc.baseY + bob;
          fc.halo.position.y = fc.baseY + bob;
          fc.crys.rotation.y = timeSec * 1.0 + fc.phase;
        }
        const arr = flyGeo.attributes.position.array;
        for (let i = 0; i < flyCount; i++) {
          const s = flySeeds[i];
          const ny = (s.y0 + timeSec * s.spd) % 4.8;
          arr[i * 3] = s.x0 + Math.sin(timeSec * 0.95 + s.ph) * 0.72;
          arr[i * 3 + 1] = 0.5 + ny;
          arr[i * 3 + 2] = s.z0 + Math.cos(timeSec * 0.85 + s.ph) * 0.72;
        }
        flyGeo.attributes.position.needsUpdate = true;
      } else {
        for (let i = 0; i < sancLanterns.length; i++) {
          const sl = sancLanterns[i];
          sl.orb.position.y = sl.baseY + Math.sin(timeSec * 2.3 + sl.phase) * 0.14;
          sl.orb.rotation.y = timeSec * 1.1 + sl.phase;
        }
        heartCrystal.rotation.y = timeSec * 0.85;
        heartCrystal.position.y = 7.2 + Math.sin(timeSec * 2.0) * 0.24;
        heartHalo.position.y = heartCrystal.position.y;
        const hs = 0.94 + Math.sin(timeSec * 3.4) * 0.10;
        heartHalo.scale.setScalar(hs);
        const arr = moteGeo.attributes.position.array;
        for (let i = 0; i < moteCount; i++) {
          const s = moteSeeds[i];
          const ny = (s.y0 + timeSec * s.spd) % 5.8;
          arr[i * 3] = s.x0 + Math.sin(timeSec * 1.0 + s.ph) * 0.60;
          arr[i * 3 + 1] = 0.4 + ny;
          arr[i * 3 + 2] = s.z0 + Math.cos(timeSec * 0.9 + s.ph) * 0.60;
        }
        moteGeo.attributes.position.needsUpdate = true;
      }
    }
  };
}
