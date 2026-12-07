import * as THREE from 'three';

/**
 * SAO Aincrad Floor 9 Dual 3D Environment (v21.71)
 * - variant 'dungeon' (9-1): Sunken Ghost Ship Pier (weathered wet timber wharf deck, abyssal ocean moat with sea-foam ring, mooring pilings, broken masts, swaying ghostly lanterns, drifting sea mist)
 * - variant 'boss'    (9F) : Cursed Ghost Galleon Main Deck (grand weathered pirate ship deck with golden compass rose & skull emblem, outer stormy sea, 8 broadside ghost cannons & ship railings, colossal northern mainmast with tattered spectral sail & spinning ship wheel altar, drifting phantom embers & sea spray)
 */
export function createFloor9Arena(scene) {
  const root = new THREE.Group();
  root.visible = false;
  scene.add(root);

  const pierGroup = new THREE.Group();
  const deckGroup = new THREE.Group();
  root.add(pierGroup);
  root.add(deckGroup);

  // =========================================================================
  // PART A: 9-1 SUNKEN GHOST SHIP PIER (침몰한 유령선 부두 — 심해 문어 교단)
  // =========================================================================
  function createPierFloorTex() {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 512;
    const g = c.getContext('2d');

    const grad = g.createRadialGradient(256, 256, 20, 256, 256, 256);
    grad.addColorStop(0.0, '#2c3d42');
    grad.addColorStop(0.55, '#1f2e34');
    grad.addColorStop(0.86, '#162127');
    grad.addColorStop(1.0, '#0d151a');
    g.fillStyle = grad;
    g.fillRect(0, 0, 512, 512);

    // Weathered wet pier planks
    for (let y = 0; y < 512; y += 22) {
      g.fillStyle = (y % 44 === 0) ? 'rgba(15, 23, 30, 0.34)' : 'rgba(56, 78, 86, 0.16)';
      g.fillRect(0, y, 512, 19);
      g.fillStyle = 'rgba(6, 12, 16, 0.65)';
      g.fillRect(0, y + 19, 512, 3);
    }

    // Wet teal puddles & sea barnacle spots
    for (let i = 0; i < 240; i++) {
      const px = Math.abs((Math.sin(i * 47.31) * 43758.5453) % 1) * 512;
      const py = Math.abs((Math.sin(i * 91.17) * 24634.6345) % 1) * 512;
      const r = 2.0 + (i % 6) * 1.9;
      if (i % 8 === 0) g.fillStyle = 'rgba(34, 211, 238, 0.16)';
      else if (i % 4 === 0) g.fillStyle = 'rgba(45, 212, 191, 0.11)';
      else g.fillStyle = 'rgba(8, 15, 22, 0.28)';
      g.beginPath(); g.arc(px, py, r, 0, Math.PI * 2); g.fill();
    }

    // Sunken dock timber rim & spectral mooring circle
    g.strokeStyle = 'rgba(94, 234, 212, 0.28)';
    g.lineWidth = 3.2;
    g.beginPath(); g.arc(256, 256, 154, 0, Math.PI * 2); g.stroke();

    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  const pierFloor = new THREE.Mesh(
    new THREE.CircleGeometry(19.2, 48),
    new THREE.MeshStandardMaterial({ map: createPierFloorTex(), roughness: 0.88, metalness: 0.08 })
  );
  pierFloor.rotation.x = -Math.PI / 2;
  pierFloor.position.y = 0.01;
  pierFloor.receiveShadow = true;
  pierGroup.add(pierFloor);

  const pierSea = new THREE.Mesh(
    new THREE.RingGeometry(18.5, 52, 40),
    new THREE.MeshStandardMaterial({ color: 0x0a2533, roughness: 0.42, metalness: 0.32 })
  );
  pierSea.rotation.x = -Math.PI / 2;
  pierSea.position.y = -0.08;
  pierGroup.add(pierSea);

  const pierFoam = new THREE.Mesh(
    new THREE.RingGeometry(18.9, 20.1, 48),
    new THREE.MeshBasicMaterial({ color: 0x67e8f9, transparent: true, opacity: 0.28, side: THREE.DoubleSide, depthWrite: false })
  );
  pierFoam.rotation.x = -Math.PI / 2;
  pierFoam.position.y = -0.02;
  pierGroup.add(pierFoam);

  const woodDarkMat = new THREE.MeshStandardMaterial({ color: 0x332b24, roughness: 0.92, metalness: 0.05 });
  const ironRustMat = new THREE.MeshStandardMaterial({ color: 0x3f474d, roughness: 0.65, metalness: 0.60 });
  const ghostFlameMat = new THREE.MeshBasicMaterial({ color: 0x5eead4 });

  const pierLanterns = [];
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2 + 0.14;
    const rad = 18.5 + (i % 2) * 0.8;
    const px = Math.cos(a) * rad;
    const pz = Math.sin(a) * rad;
    const h = 3.8 + (i % 3) * 1.45;

    const post = new THREE.Group();
    post.position.set(px, 0, pz);
    post.rotation.y = -a + Math.PI / 2;

    const piling = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.72, h, 8), woodDarkMat);
    piling.position.y = h * 0.5;
    const band = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.08, 6, 12), ironRustMat);
    band.rotation.x = Math.PI / 2;
    band.position.y = h * 0.78;
    post.add(piling, band);

    if (i % 3 === 0) {
      const yard = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 2.8, 6), woodDarkMat);
      yard.rotation.z = Math.PI / 2 + 0.22;
      yard.position.set(0, h - 0.55, 0);
      post.add(yard);
    }
    pierGroup.add(post);

    if (i % 2 === 0) {
      const lx = Math.cos(a) * 17.0;
      const lz = Math.sin(a) * 17.0;
      const cage = new THREE.Mesh(new THREE.OctahedronGeometry(0.40, 1), ghostFlameMat);
      cage.position.set(lx, 2.05, lz);
      const halo = new THREE.Mesh(
        new THREE.SphereGeometry(0.86, 8, 8),
        new THREE.MeshBasicMaterial({
          color: 0x22d3ee,
          transparent: true,
          opacity: 0.26,
          blending: THREE.AdditiveBlending,
          depthWrite: false
        })
      );
      halo.position.set(lx, 2.05, lz);
      pierGroup.add(cage, halo);
      pierLanterns.push({ cage, halo, baseY: 2.05, phase: i * 0.92 });
    }
  }

  // Drifting Ghost Sea Mist
  const mistCount = 46;
  const mistPos = new Float32Array(mistCount * 3);
  const mistSeeds = [];
  for (let i = 0; i < mistCount; i++) {
    const ang = Math.random() * Math.PI * 2;
    const rad = 9.5 + Math.random() * 12.8;
    const x0 = Math.cos(ang) * rad;
    const z0 = Math.sin(ang) * rad;
    const y0 = Math.random() * 4.8;
    mistPos[i * 3] = x0;
    mistPos[i * 3 + 1] = y0;
    mistPos[i * 3 + 2] = z0;
    mistSeeds.push({ x0, y0, z0, spd: 0.42 + Math.random() * 0.52, ph: Math.random() * Math.PI * 2 });
  }
  const mistGeo = new THREE.BufferGeometry();
  mistGeo.setAttribute('position', new THREE.BufferAttribute(mistPos, 3));
  pierGroup.add(new THREE.Points(
    mistGeo,
    new THREE.PointsMaterial({
      color: 0x67e8f9,
      size: 0.26,
      transparent: true,
      opacity: 0.72,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    })
  ));

  // =========================================================================
  // PART B: 9F CURSED GHOST GALLEON DECK (유령 해적선 최상갑판 — 저주받은 유령 선장)
  // =========================================================================
  function createDeckFloorTex() {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 512;
    const g = c.getContext('2d');

    const grad = g.createRadialGradient(256, 256, 18, 256, 256, 256);
    grad.addColorStop(0.0, '#3d332b');
    grad.addColorStop(0.50, '#2d2621');
    grad.addColorStop(0.84, '#1f1b19');
    grad.addColorStop(1.0, '#121011');
    g.fillStyle = grad;
    g.fillRect(0, 0, 512, 512);

    // Ship deck oak planks + iron nail dots
    for (let y = 0; y < 512; y += 20) {
      g.fillStyle = (y % 40 === 0) ? 'rgba(68, 52, 40, 0.28)' : 'rgba(26, 20, 17, 0.28)';
      g.fillRect(0, y, 512, 18);
      g.fillStyle = 'rgba(8, 7, 8, 0.70)';
      g.fillRect(0, y + 18, 512, 2);
    }

    // Golden-cyan Nautical Compass Rose inlaid at deck center
    g.strokeStyle = 'rgba(251, 191, 36, 0.34)';
    g.lineWidth = 3.4;
    g.beginPath(); g.arc(256, 256, 152, 0, Math.PI * 2); g.stroke();
    g.strokeStyle = 'rgba(34, 211, 238, 0.30)';
    g.lineWidth = 2.2;
    g.beginPath(); g.arc(256, 256, 118, 0, Math.PI * 2); g.stroke();

    // 8-point compass star rays
    for (let k = 0; k < 8; k++) {
      const a = (k / 8) * Math.PI * 2;
      const rOut = k % 2 === 0 ? 148 : 108;
      g.strokeStyle = k % 2 === 0 ? 'rgba(253, 224, 71, 0.32)' : 'rgba(94, 234, 212, 0.24)';
      g.lineWidth = k % 2 === 0 ? 3.0 : 2.0;
      g.beginPath();
      g.moveTo(256, 256);
      g.lineTo(256 + Math.cos(a) * rOut, 256 + Math.sin(a) * rOut);
      g.stroke();
    }

    // Subtle ghostly sea-spray speckles
    for (let i = 0; i < 280; i++) {
      const px = Math.abs((Math.sin(i * 59.13) * 43758.5453) % 1) * 512;
      const py = Math.abs((Math.sin(i * 89.47) * 24634.6345) % 1) * 512;
      const r = 1.4 + (i % 4) * 1.1;
      g.fillStyle = (i % 7 === 0) ? 'rgba(34, 211, 238, 0.20)' : 'rgba(10, 12, 16, 0.24)';
      g.beginPath(); g.arc(px, py, r, 0, Math.PI * 2); g.fill();
    }

    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  const deckFloor = new THREE.Mesh(
    new THREE.CircleGeometry(19.2, 48),
    new THREE.MeshStandardMaterial({ map: createDeckFloorTex(), roughness: 0.84, metalness: 0.12 })
  );
  deckFloor.rotation.x = -Math.PI / 2;
  deckFloor.position.y = 0.01;
  deckFloor.receiveShadow = true;
  deckGroup.add(deckFloor);

  const stormySea = new THREE.Mesh(
    new THREE.RingGeometry(18.6, 54, 40),
    new THREE.MeshStandardMaterial({ color: 0x071b28, roughness: 0.38, metalness: 0.36 })
  );
  stormySea.rotation.x = -Math.PI / 2;
  stormySea.position.y = -0.10;
  deckGroup.add(stormySea);

  const deckFoam = new THREE.Mesh(
    new THREE.RingGeometry(19.0, 20.5, 48),
    new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.24, side: THREE.DoubleSide, depthWrite: false })
  );
  deckFoam.rotation.x = -Math.PI / 2;
  deckFoam.position.y = -0.02;
  deckGroup.add(deckFoam);

  const gunwaleMat = new THREE.MeshStandardMaterial({ color: 0x3b281e, roughness: 0.86, metalness: 0.10 });
  const cannonIronMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.45, metalness: 0.78 });
  const goldTrimMat = new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.38, metalness: 0.72 });
  const sailGhostMat = new THREE.MeshStandardMaterial({
    color: 0x164e63,
    emissive: 0x0891b2,
    emissiveIntensity: 0.35,
    transparent: true,
    opacity: 0.68,
    side: THREE.DoubleSide,
    roughness: 0.7
  });

  // 8 Ship Rail Pillars + Broadside Ghost Cannons around the deck perimeter
  const deckLanterns = [];
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + Math.PI / 8;
    const px = Math.cos(a) * 18.2;
    const pz = Math.sin(a) * 18.2;

    const station = new THREE.Group();
    station.position.set(px, 0, pz);
    station.rotation.y = -a + Math.PI / 2;

    // Bulwark wooden pillar
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.95, 2.35, 0.95), gunwaleMat);
    post.position.y = 1.18;
    const cap = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.28, 1.18), goldTrimMat);
    cap.position.y = 2.42;
    station.add(post, cap);

    // Broadside Ghost Cannon aimed inward/outward alongside the rail
    const carriage = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.65, 1.55), gunwaleMat);
    carriage.position.set(1.45, 0.36, 0);
    const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.34, 2.05, 10), cannonIronMat);
    barrel.rotation.x = Math.PI / 2;
    barrel.position.set(1.45, 0.88, -0.15);
    const muzzleGlow = new THREE.Mesh(
      new THREE.RingGeometry(0.14, 0.26, 10),
      new THREE.MeshBasicMaterial({ color: 0x22d3ee, side: THREE.DoubleSide })
    );
    muzzleGlow.position.set(1.45, 0.88, 0.89);
    station.add(carriage, barrel, muzzleGlow);
    deckGroup.add(station);

    // Floating Ghost Ship Lantern
    const lx = Math.cos(a) * 16.5;
    const lz = Math.sin(a) * 16.5;
    const orb = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.38, 1),
      new THREE.MeshBasicMaterial({ color: i % 2 === 0 ? 0x22d3ee : 0xfbbf24 })
    );
    orb.position.set(lx, 2.65, lz);
    const halo = new THREE.Mesh(
      new THREE.SphereGeometry(0.84, 8, 8),
      new THREE.MeshBasicMaterial({
        color: i % 2 === 0 ? 0x22d3ee : 0xf59e0b,
        transparent: true,
        opacity: 0.26,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      })
    );
    halo.position.set(lx, 2.65, lz);
    deckGroup.add(orb, halo);
    deckLanterns.push({ orb, halo, baseY: 2.65, phase: i * 0.82 });
  }

  // Colossal Northern Ghost Ship Mainmast, Tattered Spectral Sail & Captain's Helm Wheel (z = -19.2)
  const sternAltar = new THREE.Group();
  sternAltar.position.set(0, 0, -19.2);

  const mainMast = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 1.08, 13.5, 10), gunwaleMat);
  mainMast.position.y = 6.75;
  const crossYard = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 10.6, 8), gunwaleMat);
  crossYard.rotation.z = Math.PI / 2;
  crossYard.position.set(0, 9.8, 0.25);

  const ghostSail = new THREE.Mesh(new THREE.PlaneGeometry(9.6, 5.8, 6, 4), sailGhostMat);
  ghostSail.position.set(0, 6.8, 0.65);

  // Rotating Captain's Golden Helm Wheel mounted in front of the mast
  const wheelGrp = new THREE.Group();
  wheelGrp.position.set(0, 3.6, 1.35);
  const wheelRim = new THREE.Mesh(new THREE.TorusGeometry(1.65, 0.16, 8, 20), goldTrimMat);
  const wheelHub = new THREE.Mesh(new THREE.OctahedronGeometry(0.48, 1), new THREE.MeshBasicMaterial({ color: 0x22d3ee }));
  wheelGrp.add(wheelRim, wheelHub);
  for (let s = 0; s < 8; s++) {
    const sa = (s / 8) * Math.PI * 2;
    const spoke = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 4.1, 6), gunwaleMat);
    spoke.rotation.z = sa;
    wheelGrp.add(spoke);
  }
  sternAltar.add(mainMast, crossYard, ghostSail, wheelGrp);
  deckGroup.add(sternAltar);

  // Drifting Phantom Embers & Sea Spray
  const sprayCount = 52;
  const sprayPos = new Float32Array(sprayCount * 3);
  const spraySeeds = [];
  for (let i = 0; i < sprayCount; i++) {
    const ang = Math.random() * Math.PI * 2;
    const rad = 8.8 + Math.random() * 13.6;
    const x0 = Math.cos(ang) * rad;
    const z0 = Math.sin(ang) * rad;
    const y0 = Math.random() * 6.0;
    sprayPos[i * 3] = x0;
    sprayPos[i * 3 + 1] = y0;
    sprayPos[i * 3 + 2] = z0;
    spraySeeds.push({ x0, y0, z0, spd: 0.50 + Math.random() * 0.62, ph: Math.random() * Math.PI * 2 });
  }
  const sprayGeo = new THREE.BufferGeometry();
  sprayGeo.setAttribute('position', new THREE.BufferAttribute(sprayPos, 3));
  deckGroup.add(new THREE.Points(
    sprayGeo,
    new THREE.PointsMaterial({
      color: 0x38bdf8,
      size: 0.26,
      transparent: true,
      opacity: 0.82,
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
      pierGroup.visible = activeVariant === 'dungeon';
      deckGroup.visible = activeVariant === 'boss';
    },
    update(timeSec) {
      if (!root.visible) return;
      if (activeVariant === 'dungeon') {
        pierFoam.material.opacity = 0.22 + Math.sin(timeSec * 2.1) * 0.08;
        for (let i = 0; i < pierLanterns.length; i++) {
          const pl = pierLanterns[i];
          const bob = Math.sin(timeSec * 2.3 + pl.phase) * 0.14;
          pl.cage.position.y = pl.baseY + bob;
          pl.halo.position.y = pl.baseY + bob;
          pl.cage.rotation.y = timeSec * 1.15 + pl.phase;
        }
        const arr = mistGeo.attributes.position.array;
        for (let i = 0; i < mistCount; i++) {
          const s = mistSeeds[i];
          const ny = (s.y0 + timeSec * s.spd) % 5.0;
          arr[i * 3] = s.x0 + Math.sin(timeSec * 0.95 + s.ph) * 0.85;
          arr[i * 3 + 1] = 0.30 + ny;
          arr[i * 3 + 2] = s.z0 + Math.cos(timeSec * 0.88 + s.ph) * 0.85;
        }
        mistGeo.attributes.position.needsUpdate = true;
      } else {
        deckFoam.material.opacity = 0.20 + Math.sin(timeSec * 2.4) * 0.08;
        wheelGrp.rotation.z = timeSec * 0.42;
        ghostSail.rotation.y = Math.sin(timeSec * 1.4) * 0.06;
        for (let i = 0; i < deckLanterns.length; i++) {
          const dl = deckLanterns[i];
          const bob = Math.sin(timeSec * 2.2 + dl.phase) * 0.16;
          dl.orb.position.y = dl.baseY + bob;
          dl.halo.position.y = dl.baseY + bob;
          dl.orb.rotation.y = timeSec * 1.1 + dl.phase;
        }
        const arr = sprayGeo.attributes.position.array;
        for (let i = 0; i < sprayCount; i++) {
          const s = spraySeeds[i];
          const ny = (s.y0 + timeSec * s.spd) % 6.2;
          arr[i * 3] = s.x0 + Math.sin(timeSec * 1.1 + s.ph) * 1.1;
          arr[i * 3 + 1] = 0.35 + ny;
          arr[i * 3 + 2] = s.z0 + Math.cos(timeSec * 0.95 + s.ph) * 1.1;
        }
        sprayGeo.attributes.position.needsUpdate = true;
      }
    }
  };
}
