import * as THREE from 'three';

/**
 * SAO Aincrad Floor 10 Dual 3D Environment (v21.72)
 * - variant 'dungeon' (10-1): Ancient Underground Crypt (weathered slate flagstones with necromantic seal, abyssal violet void moat, 10 gothic crypt pillars & weathered sarcophagus tombstones, flickering soulfire braziers, drifting pale-violet soul wisps)
 * - variant 'boss'    (10F) : Throne Hall of the Immortal Skeleton Lord (obsidian-marble ceremonial floor with blazing violet-gold hexagram seal, abyssal outer chasm, 8 gothic cathedral obelisks & soulfire sconces, colossal Northern Bone Sovereign Throne Altar with crossed spectral greatswords & rotating necromantic rune halo, rising soul embers)
 */
export function createFloor10Arena(scene) {
  const root = new THREE.Group();
  root.visible = false;
  scene.add(root);

  const cryptGroup = new THREE.Group();
  const throneGroup = new THREE.Group();
  root.add(cryptGroup);
  root.add(throneGroup);

  // =========================================================================
  // PART A: 10-1 ANCIENT UNDERGROUND CRYPT (망자의 고대 지하 납골당 — 스켈레톤 전사)
  // =========================================================================
  function createCryptFloorTex() {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 512;
    const g = c.getContext('2d');

    const grad = g.createRadialGradient(256, 256, 20, 256, 256, 256);
    grad.addColorStop(0.0, '#2d2838');
    grad.addColorStop(0.55, '#211d2a');
    grad.addColorStop(0.86, '#17141f');
    grad.addColorStop(1.0, '#0d0b14');
    g.fillStyle = grad;
    g.fillRect(0, 0, 512, 512);

    // Ancient crypt slate tiles
    const tile = 32;
    for (let y = 0; y < 512; y += tile) {
      for (let x = 0; x < 512; x += tile) {
        const alt = ((x / tile) + (y / tile)) % 2 === 0;
        g.fillStyle = alt ? 'rgba(64, 56, 82, 0.22)' : 'rgba(22, 18, 30, 0.28)';
        g.fillRect(x + 1, y + 1, tile - 2, tile - 2);
        g.strokeStyle = 'rgba(10, 8, 16, 0.62)';
        g.lineWidth = 1.5;
        g.strokeRect(x, y, tile, tile);
      }
    }

    // Cracked burial rune circles
    g.strokeStyle = 'rgba(168, 85, 247, 0.30)';
    g.lineWidth = 3.0;
    g.beginPath(); g.arc(256, 256, 152, 0, Math.PI * 2); g.stroke();
    g.strokeStyle = 'rgba(192, 132, 252, 0.22)';
    g.lineWidth = 2.0;
    g.beginPath(); g.arc(256, 256, 112, 0, Math.PI * 2); g.stroke();

    // Scattered bone dust & ash specks
    for (let i = 0; i < 240; i++) {
      const px = Math.abs((Math.sin(i * 43.19) * 43758.5453) % 1) * 512;
      const py = Math.abs((Math.sin(i * 87.31) * 24634.6345) % 1) * 512;
      const r = 1.4 + (i % 5) * 1.2;
      g.fillStyle = (i % 7 === 0) ? 'rgba(192, 132, 252, 0.20)' : 'rgba(226, 232, 240, 0.12)';
      g.beginPath(); g.arc(px, py, r, 0, Math.PI * 2); g.fill();
    }

    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  const cryptFloor = new THREE.Mesh(
    new THREE.CircleGeometry(19.2, 48),
    new THREE.MeshStandardMaterial({ map: createCryptFloorTex(), roughness: 0.90, metalness: 0.08 })
  );
  cryptFloor.rotation.x = -Math.PI / 2;
  cryptFloor.position.y = 0.01;
  cryptFloor.receiveShadow = true;
  cryptGroup.add(cryptFloor);

  const cryptMoat = new THREE.Mesh(
    new THREE.RingGeometry(18.6, 54, 40),
    new THREE.MeshStandardMaterial({ color: 0x0b0716, roughness: 0.72, metalness: 0.22 })
  );
  cryptMoat.rotation.x = -Math.PI / 2;
  cryptMoat.position.y = -0.10;
  cryptGroup.add(cryptMoat);

  const cryptRimGlow = new THREE.Mesh(
    new THREE.RingGeometry(18.9, 19.9, 48),
    new THREE.MeshBasicMaterial({ color: 0xa855f7, transparent: true, opacity: 0.26, side: THREE.DoubleSide, depthWrite: false })
  );
  cryptRimGlow.rotation.x = -Math.PI / 2;
  cryptRimGlow.position.y = -0.02;
  cryptGroup.add(cryptRimGlow);

  const stoneMat = new THREE.MeshStandardMaterial({ color: 0x3b3647, roughness: 0.88, metalness: 0.10 });
  const darkIronMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.50, metalness: 0.68 });
  const boneMat = new THREE.MeshStandardMaterial({ color: 0xd6d3d1, roughness: 0.74, metalness: 0.06 });
  const soulFlameMat = new THREE.MeshBasicMaterial({ color: 0xc084fc });

  const cryptBraziers = [];
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2 + 0.16;
    const rad = 18.6 + (i % 2) * 0.65;
    const px = Math.cos(a) * rad;
    const pz = Math.sin(a) * rad;
    const h = 4.4 + (i % 3) * 1.4;

    const grp = new THREE.Group();
    grp.position.set(px, 0, pz);
    grp.rotation.y = -a + Math.PI / 2;

    if (i % 2 === 0) {
      // Gothic Crypt Pillar
      const col = new THREE.Mesh(new THREE.BoxGeometry(1.15, h, 1.15), stoneMat);
      col.position.y = h * 0.5;
      const cap = new THREE.Mesh(new THREE.BoxGeometry(1.48, 0.36, 1.48), stoneMat);
      cap.position.y = h + 0.14;
      const ironBand = new THREE.Mesh(new THREE.BoxGeometry(1.24, 0.20, 1.24), darkIronMat);
      ironBand.position.y = h * 0.68;
      grp.add(col, cap, ironBand);
    } else {
      // Ancient Tombstone & Bone Cairn
      const slab = new THREE.Mesh(new THREE.BoxGeometry(1.65, 2.75, 0.52), stoneMat);
      slab.position.y = 1.38;
      const topArch = new THREE.Mesh(new THREE.CylinderGeometry(0.82, 0.82, 0.52, 12), stoneMat);
      topArch.rotation.x = Math.PI / 2;
      topArch.position.y = 2.75;
      const skullOrn = new THREE.Mesh(new THREE.DodecahedronGeometry(0.32, 0), boneMat);
      skullOrn.position.set(0, 1.68, 0.34);
      grp.add(slab, topArch, skullOrn);
    }
    cryptGroup.add(grp);

    if (i % 2 === 0) {
      const lx = Math.cos(a) * 16.9;
      const lz = Math.sin(a) * 16.9;
      const stand = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.50, 1.35, 8), darkIronMat);
      stand.position.set(lx, 0.68, lz);
      const flame = new THREE.Mesh(new THREE.OctahedronGeometry(0.42, 1), soulFlameMat);
      flame.position.set(lx, 1.85, lz);
      const halo = new THREE.Mesh(
        new THREE.SphereGeometry(0.92, 8, 8),
        new THREE.MeshBasicMaterial({
          color: 0xa855f7,
          transparent: true,
          opacity: 0.28,
          blending: THREE.AdditiveBlending,
          depthWrite: false
        })
      );
      halo.position.set(lx, 1.85, lz);
      cryptGroup.add(stand, flame, halo);
      cryptBraziers.push({ flame, halo, baseY: 1.85, phase: i * 0.94 });
    }
  }

  // Drifting Crypt Soul Wisps
  const wispCount = 48;
  const wispPos = new Float32Array(wispCount * 3);
  const wispSeeds = [];
  for (let i = 0; i < wispCount; i++) {
    const ang = Math.random() * Math.PI * 2;
    const rad = 8.5 + Math.random() * 13.5;
    const x0 = Math.cos(ang) * rad;
    const z0 = Math.sin(ang) * rad;
    const y0 = Math.random() * 5.2;
    wispPos[i * 3] = x0;
    wispPos[i * 3 + 1] = y0;
    wispPos[i * 3 + 2] = z0;
    wispSeeds.push({ x0, y0, z0, spd: 0.44 + Math.random() * 0.50, ph: Math.random() * Math.PI * 2 });
  }
  const wispGeo = new THREE.BufferGeometry();
  wispGeo.setAttribute('position', new THREE.BufferAttribute(wispPos, 3));
  cryptGroup.add(new THREE.Points(
    wispGeo,
    new THREE.PointsMaterial({
      color: 0xd8b4fe,
      size: 0.25,
      transparent: true,
      opacity: 0.78,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    })
  ));

  // =========================================================================
  // PART B: 10F THRONE HALL OF THE IMMORTAL SKELETON LORD (불멸의 해골 왕좌 전당)
  // =========================================================================
  function createThroneFloorTex() {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 512;
    const g = c.getContext('2d');

    const grad = g.createRadialGradient(256, 256, 18, 256, 256, 256);
    grad.addColorStop(0.0, '#2a1f36');
    grad.addColorStop(0.46, '#1c1626');
    grad.addColorStop(0.84, '#130f1b');
    grad.addColorStop(1.0, '#09070e');
    g.fillStyle = grad;
    g.fillRect(0, 0, 512, 512);

    // Obsidian cathedral floor grid
    for (let i = 0; i < 512; i += 32) {
      g.strokeStyle = 'rgba(139, 92, 246, 0.14)';
      g.lineWidth = 1.2;
      g.beginPath(); g.moveTo(i, 0); g.lineTo(i, 512); g.stroke();
      g.beginPath(); g.moveTo(0, i); g.lineTo(512, i); g.stroke();
    }

    // Necromantic Hexagram + Golden Sovereign Ring
    g.strokeStyle = 'rgba(251, 191, 36, 0.36)';
    g.lineWidth = 3.6;
    g.beginPath(); g.arc(256, 256, 166, 0, Math.PI * 2); g.stroke();

    g.strokeStyle = 'rgba(168, 85, 247, 0.42)';
    g.lineWidth = 2.8;
    g.beginPath(); g.arc(256, 256, 134, 0, Math.PI * 2); g.stroke();

    // Two overlapping triangles (hexagram seal)
    for (let t = 0; t < 2; t++) {
      g.strokeStyle = t === 0 ? 'rgba(192, 132, 252, 0.34)' : 'rgba(251, 191, 36, 0.28)';
      g.lineWidth = 2.6;
      g.beginPath();
      for (let v = 0; v <= 3; v++) {
        const ang = (v / 3) * Math.PI * 2 - Math.PI / 2 + (t * Math.PI / 3);
        const vx = 256 + Math.cos(ang) * 130;
        const vy = 256 + Math.sin(ang) * 130;
        if (v === 0) g.moveTo(vx, vy);
        else g.lineTo(vx, vy);
      }
      g.stroke();
    }

    // Subtle spectral sparks on marble
    for (let i = 0; i < 260; i++) {
      const px = Math.abs((Math.sin(i * 61.17) * 43758.5453) % 1) * 512;
      const py = Math.abs((Math.sin(i * 97.43) * 24634.6345) % 1) * 512;
      const r = 1.2 + (i % 4) * 1.1;
      g.fillStyle = (i % 6 === 0) ? 'rgba(192, 132, 252, 0.22)' : 'rgba(253, 224, 71, 0.10)';
      g.beginPath(); g.arc(px, py, r, 0, Math.PI * 2); g.fill();
    }

    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  const throneFloor = new THREE.Mesh(
    new THREE.CircleGeometry(19.2, 48),
    new THREE.MeshStandardMaterial({ map: createThroneFloorTex(), roughness: 0.78, metalness: 0.16 })
  );
  throneFloor.rotation.x = -Math.PI / 2;
  throneFloor.position.y = 0.01;
  throneFloor.receiveShadow = true;
  throneGroup.add(throneFloor);

  const abyssVoid = new THREE.Mesh(
    new THREE.RingGeometry(18.6, 56, 40),
    new THREE.MeshStandardMaterial({ color: 0x07040e, roughness: 0.85, metalness: 0.15 })
  );
  abyssVoid.rotation.x = -Math.PI / 2;
  abyssVoid.position.y = -0.12;
  throneGroup.add(abyssVoid);

  const hallRimGlow = new THREE.Mesh(
    new THREE.RingGeometry(19.0, 20.4, 48),
    new THREE.MeshBasicMaterial({ color: 0x9333ea, transparent: true, opacity: 0.30, side: THREE.DoubleSide, depthWrite: false })
  );
  hallRimGlow.rotation.x = -Math.PI / 2;
  hallRimGlow.position.y = -0.02;
  throneGroup.add(hallRimGlow);

  const obsidianMat = new THREE.MeshStandardMaterial({ color: 0x1e1828, roughness: 0.62, metalness: 0.35 });
  const goldTrimMat = new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.36, metalness: 0.76 });
  const spectralBladeMat = new THREE.MeshStandardMaterial({
    color: 0xa855f7,
    emissive: 0x7e22ce,
    emissiveIntensity: 0.65,
    roughness: 0.30,
    metalness: 0.75,
    transparent: true,
    opacity: 0.82
  });

  // 8 Gothic Obsidian Obelisks & Soulfire Sconces around the Throne Hall
  const hallFlames = [];
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + Math.PI / 8;
    const px = Math.cos(a) * 18.4;
    const pz = Math.sin(a) * 18.4;

    const obelisk = new THREE.Group();
    obelisk.position.set(px, 0, pz);
    obelisk.rotation.y = -a + Math.PI / 2;

    const base = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.9, 1.7), obsidianMat);
    base.position.y = 0.45;
    const shaft = new THREE.Mesh(new THREE.BoxGeometry(1.15, 7.6, 1.15), obsidianMat);
    shaft.position.y = 4.65;
    const spire = new THREE.Mesh(new THREE.ConeGeometry(0.84, 2.2, 4), obsidianMat);
    spire.rotation.y = Math.PI / 4;
    spire.position.y = 9.55;
    const trim = new THREE.Mesh(new THREE.BoxGeometry(1.30, 0.28, 1.30), goldTrimMat);
    trim.position.y = 8.45;
    obelisk.add(base, shaft, spire, trim);
    throneGroup.add(obelisk);

    const lx = Math.cos(a) * 16.5;
    const lz = Math.sin(a) * 16.5;
    const orb = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.42, 1),
      new THREE.MeshBasicMaterial({ color: i % 2 === 0 ? 0xc084fc : 0xfbbf24 })
    );
    orb.position.set(lx, 2.85, lz);
    const halo = new THREE.Mesh(
      new THREE.SphereGeometry(0.92, 8, 8),
      new THREE.MeshBasicMaterial({
        color: i % 2 === 0 ? 0xa855f7 : 0xf59e0b,
        transparent: true,
        opacity: 0.28,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      })
    );
    halo.position.set(lx, 2.85, lz);
    throneGroup.add(orb, halo);
    hallFlames.push({ orb, halo, baseY: 2.85, phase: i * 0.86 });
  }

  // Colossal Northern Bone Sovereign Throne Altar (z = -19.2)
  const throneAltar = new THREE.Group();
  throneAltar.position.set(0, 0, -19.2);

  const dais1 = new THREE.Mesh(new THREE.BoxGeometry(9.2, 0.75, 4.4), obsidianMat);
  dais1.position.y = 0.38;
  const dais2 = new THREE.Mesh(new THREE.BoxGeometry(6.8, 0.75, 3.2), obsidianMat);
  dais2.position.y = 1.12;

  const seat = new THREE.Mesh(new THREE.BoxGeometry(3.4, 1.25, 2.1), obsidianMat);
  seat.position.set(0, 2.1, 0);
  const backRest = new THREE.Mesh(new THREE.BoxGeometry(3.5, 6.2, 0.65), obsidianMat);
  backRest.position.set(0, 5.1, -0.82);
  const crownPeak = new THREE.Mesh(new THREE.ConeGeometry(1.7, 2.5, 4), goldTrimMat);
  crownPeak.rotation.y = Math.PI / 4;
  crownPeak.position.set(0, 9.4, -0.82);

  // Bone Rib Spikes flanking the Throne Backrest
  for (let side of [-1, 1]) {
    for (let r = 0; r < 3; r++) {
      const rib = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.22, 2.35, 6), boneMat);
      rib.position.set(side * (2.15 + r * 0.22), 3.4 + r * 1.45, -0.45);
      rib.rotation.z = side * (-0.52 - r * 0.14);
      throneAltar.add(rib);
    }
    // Giant Crossed Spectral Greatswords behind the throne
    const blade = new THREE.Mesh(new THREE.BoxGeometry(0.55, 8.8, 0.18), spectralBladeMat);
    blade.position.set(side * 1.15, 6.2, -1.65);
    blade.rotation.z = side * 0.42;
    const guard = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.34, 0.34), goldTrimMat);
    guard.position.set(side * 2.8, 2.4, -1.65);
    guard.rotation.z = side * 0.42;
    throneAltar.add(blade, guard);
  }

  // Rotating Necromantic Rune Halo behind the Bone Sovereign Throne
  const runeHalo = new THREE.Group();
  runeHalo.position.set(0, 6.5, -2.05);
  const outerRune = new THREE.Mesh(
    new THREE.TorusGeometry(4.2, 0.14, 8, 32),
    new THREE.MeshBasicMaterial({ color: 0xa855f7 })
  );
  const innerRune = new THREE.Mesh(
    new THREE.TorusGeometry(2.85, 0.10, 8, 24),
    new THREE.MeshBasicMaterial({ color: 0xfbbf24 })
  );
  runeHalo.add(outerRune, innerRune);
  for (let k = 0; k < 6; k++) {
    const ka = (k / 6) * Math.PI * 2;
    const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.32, 0), new THREE.MeshBasicMaterial({ color: 0xe879f9 }));
    gem.position.set(Math.cos(ka) * 4.2, Math.sin(ka) * 4.2, 0);
    runeHalo.add(gem);
  }

  throneAltar.add(dais1, dais2, seat, backRest, crownPeak, runeHalo);
  throneGroup.add(throneAltar);

  // Rising Violet-Gold Soul Embers
  const emberCount = 56;
  const emberPos = new Float32Array(emberCount * 3);
  const emberSeeds = [];
  for (let i = 0; i < emberCount; i++) {
    const ang = Math.random() * Math.PI * 2;
    const rad = 8.4 + Math.random() * 14.0;
    const x0 = Math.cos(ang) * rad;
    const z0 = Math.sin(ang) * rad;
    const y0 = Math.random() * 6.4;
    emberPos[i * 3] = x0;
    emberPos[i * 3 + 1] = y0;
    emberPos[i * 3 + 2] = z0;
    emberSeeds.push({ x0, y0, z0, spd: 0.52 + Math.random() * 0.64, ph: Math.random() * Math.PI * 2 });
  }
  const emberGeo = new THREE.BufferGeometry();
  emberGeo.setAttribute('position', new THREE.BufferAttribute(emberPos, 3));
  throneGroup.add(new THREE.Points(
    emberGeo,
    new THREE.PointsMaterial({
      color: 0xc084fc,
      size: 0.27,
      transparent: true,
      opacity: 0.84,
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
      cryptGroup.visible = activeVariant === 'dungeon';
      throneGroup.visible = activeVariant === 'boss';
    },
    update(timeSec) {
      if (!root.visible) return;
      if (activeVariant === 'dungeon') {
        cryptRimGlow.material.opacity = 0.20 + Math.sin(timeSec * 2.1) * 0.08;
        for (let i = 0; i < cryptBraziers.length; i++) {
          const br = cryptBraziers[i];
          const bob = Math.sin(timeSec * 2.6 + br.phase) * 0.14;
          br.flame.position.y = br.baseY + bob;
          br.halo.position.y = br.baseY + bob;
          br.flame.rotation.y = timeSec * 1.4 + br.phase;
        }
        const arr = wispGeo.attributes.position.array;
        for (let i = 0; i < wispCount; i++) {
          const s = wispSeeds[i];
          const ny = (s.y0 + timeSec * s.spd) % 5.4;
          arr[i * 3] = s.x0 + Math.sin(timeSec * 0.92 + s.ph) * 0.90;
          arr[i * 3 + 1] = 0.28 + ny;
          arr[i * 3 + 2] = s.z0 + Math.cos(timeSec * 0.86 + s.ph) * 0.90;
        }
        wispGeo.attributes.position.needsUpdate = true;
      } else {
        hallRimGlow.material.opacity = 0.22 + Math.sin(timeSec * 2.4) * 0.09;
        runeHalo.rotation.z = timeSec * 0.36;
        for (let i = 0; i < hallFlames.length; i++) {
          const hf = hallFlames[i];
          const bob = Math.sin(timeSec * 2.4 + hf.phase) * 0.16;
          hf.orb.position.y = hf.baseY + bob;
          hf.halo.position.y = hf.baseY + bob;
          hf.orb.rotation.y = timeSec * 1.3 + hf.phase;
        }
        const arr = emberGeo.attributes.position.array;
        for (let i = 0; i < emberCount; i++) {
          const s = emberSeeds[i];
          const ny = (s.y0 + timeSec * s.spd) % 6.6;
          arr[i * 3] = s.x0 + Math.sin(timeSec * 1.05 + s.ph) * 1.05;
          arr[i * 3 + 1] = 0.32 + ny;
          arr[i * 3 + 2] = s.z0 + Math.cos(timeSec * 0.92 + s.ph) * 1.05;
        }
        emberGeo.attributes.position.needsUpdate = true;
      }
    }
  };
}
