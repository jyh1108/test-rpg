import * as THREE from 'three';

/**
 * SAO Aincrad — Town of Beginnings Visual Overhaul & Central Fountain Flicker Fix (v21.73)
 * 1) Stabilizes Z-fighting on the central fountain plinth / rings & all plaza floor decals
 * 2) Upgrades Central Teleport Monument, Arena (결투장), Armory Vault (장비 보관함), Forge (대장장이),
 *    Guild Hall (길드 관리인), Party Board (파티 모집), Shop (상점), Skills (스킬), Quest (퀘스트), Tower (층 공략)
 * 3) Adds authentic SAO plaza boulevards, blossom planters, gothic lampposts, pennant banners,
 *    sky-city floating rings, and gentle drifting light motes (mobile-optimized, hidden in combat)
 */
export function createSaoTownDecor(scene, townWorld, townRootObjs = []) {
  const root = new THREE.Group();
  root.name = 'saoTownDecorRoot';
  root.visible = false;
  scene.add(root);

  // =========================================================================
  // PART 0: FIX CENTRAL FOUNTAIN & PLAZA FLOOR RING Z-FIGHTING FLICKER
  // =========================================================================
  const _box = new THREE.Box3();
  const _size = new THREE.Vector3();
  const _center = new THREE.Vector3();

  function stabilizeTownFloorMeshes() {
    const flatMeshes = [];
    townRootObjs.forEach((obj) => {
      if (!obj) return;
      obj.updateMatrixWorld(true);
      obj.traverse((ch) => {
        if (!ch || !ch.isMesh || !ch.geometry) return;
        const gType = ch.geometry.type || '';
        const isRingOrDisc = gType === 'RingGeometry' || gType === 'CircleGeometry' || gType === 'PlaneGeometry';
        _box.setFromObject(ch);
        _box.getSize(_size);
        _box.getCenter(_center);
        const horizDist = Math.hypot(_center.x, _center.z);

        // Identify flat horizontal rings/circles/thin discs on the plaza floor or fountain base (y <= 1.25)
        if ((isRingOrDisc && _size.y < 0.25 && _center.y < 1.25) || (horizDist < 11.5 && _size.y < 0.14 && _center.y < 0.85 && Math.max(_size.x, _size.z) > 1.2)) {
          flatMeshes.push({
            mesh: ch,
            gType,
            worldY: _center.y,
            radius: Math.max(_size.x, _size.z) * 0.5,
            horizDist
          });
        }
      });
    });

    // Group and lift overlapping rings cleanly (especially around the central fountain r < 11.5)
    const centerFlats = flatMeshes
      .filter((it) => it.horizDist < 11.5 && it.radius < 14.5)
      .sort((a, b) => (a.worldY - b.worldY) || (b.radius - a.radius));

    centerFlats.forEach((it, idx) => {
      const m = it.mesh;
      const isDecorativeRing = it.gType === 'RingGeometry' || (m.material && m.material.transparent) || (it.gType === 'PlaneGeometry' && it.radius < 9.5);
      // Separate coplanar layers vertically so 16/24-bit mobile depth buffers NEVER flicker
      const lift = isDecorativeRing ? (0.024 + idx * 0.008) : (idx * 0.004);
      m.position.y += lift;

      const mats = Array.isArray(m.material) ? m.material : (m.material ? [m.material] : []);
      mats.forEach((mat) => {
        if (!mat) return;
        mat.polygonOffset = true;
        mat.polygonOffsetFactor = -(idx + 2);
        mat.polygonOffsetUnits = -(idx + 2);
        if (isDecorativeRing) {
          mat.depthWrite = false;
        }
        mat.needsUpdate = true;
      });
      if (isDecorativeRing) {
        m.renderOrder = 3 + idx;
      }
    });

    // Also stabilize station interaction floor rings across the outer plaza
    flatMeshes
      .filter((it) => it.horizDist >= 11.5 && it.radius < 6.0 && it.worldY < 0.35)
      .forEach((it) => {
        const m = it.mesh;
        m.position.y += 0.028;
        const mats = Array.isArray(m.material) ? m.material : (m.material ? [m.material] : []);
        mats.forEach((mat) => {
          if (!mat) return;
          mat.polygonOffset = true;
          mat.polygonOffsetFactor = -3;
          mat.polygonOffsetUnits = -3;
          if (it.gType === 'RingGeometry' || mat.transparent) {
            mat.depthWrite = false;
          }
          mat.needsUpdate = true;
        });
        if (it.gType === 'RingGeometry') m.renderOrder = 4;
      });
  }

  stabilizeTownFloorMeshes();

  // =========================================================================
  // SHARED SAO ARCHITECTURAL MATERIALS (Lightweight & Mobile-Friendly)
  // =========================================================================
  const marbleMat = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.56, metalness: 0.12 });
  const warmStoneMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.72, metalness: 0.08 });
  const slateMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.62, metalness: 0.32 });
  const darkIronMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.44, metalness: 0.72 });
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.32, metalness: 0.82 });
  const silverMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.25, metalness: 0.88 });
  const oakWoodMat = new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.82, metalness: 0.06 });
  const crimsonMat = new THREE.MeshStandardMaterial({ color: 0xb91c1c, roughness: 0.58, metalness: 0.14 });
  const royalBlueMat = new THREE.MeshStandardMaterial({ color: 0x1d4ed8, roughness: 0.56, metalness: 0.16 });
  const tealMat = new THREE.MeshStandardMaterial({ color: 0x0f766e, roughness: 0.52, metalness: 0.20 });
  const violetMat = new THREE.MeshStandardMaterial({ color: 0x6d28d9, roughness: 0.54, metalness: 0.18 });
  const emeraldMat = new THREE.MeshStandardMaterial({ color: 0x047857, roughness: 0.58, metalness: 0.12 });
  const hedgeMat = new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.84, metalness: 0.04 });
  const blossomPinkMat = new THREE.MeshStandardMaterial({ color: 0xfbcfe8, roughness: 0.72, metalness: 0.02 });
  const blossomWhiteMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.70, metalness: 0.02 });

  const cyanGlowMat = new THREE.MeshBasicMaterial({
    color: 0x38bdf8, transparent: true, opacity: 0.78, depthWrite: false,
    polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4
  });
  const cyanSoftMat = new THREE.MeshBasicMaterial({
    color: 0x7dd3fc, transparent: true, opacity: 0.36, side: THREE.DoubleSide, depthWrite: false,
    polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4
  });
  const goldGlowMat = new THREE.MeshBasicMaterial({
    color: 0xfde047, transparent: true, opacity: 0.84, depthWrite: false,
    polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4
  });
  const crimsonGlowMat = new THREE.MeshBasicMaterial({
    color: 0xf43f5e, transparent: true, opacity: 0.82, depthWrite: false
  });
  const warmLampMat = new THREE.MeshBasicMaterial({ color: 0xfef3c7 });
  const warmHaloMat = new THREE.MeshBasicMaterial({
    color: 0xfbbf24, transparent: true, opacity: 0.24, blending: THREE.AdditiveBlending, depthWrite: false
  });
  const cyanHaloMat = new THREE.MeshBasicMaterial({
    color: 0x38bdf8, transparent: true, opacity: 0.26, blending: THREE.AdditiveBlending, depthWrite: false
  });

  const animatedRotors = [];
  const animatedBobbers = [];
  const animatedFlames = [];
  const animatedBanners = [];

  // Helper: Create a stylized SAO Sword (Elucidator / Dark Repulser / Knight Blade)
  function createSaoSwordMesh(bladeHex = 0x38bdf8, hiltHex = 0xf59e0b, scale = 1.0) {
    const g = new THREE.Group();
    const bMat = new THREE.MeshStandardMaterial({ color: bladeHex, roughness: 0.24, metalness: 0.84, emissive: bladeHex, emissiveIntensity: 0.18 });
    const hMat = new THREE.MeshStandardMaterial({ color: hiltHex, roughness: 0.35, metalness: 0.78 });
    const blade = new THREE.Mesh(new THREE.BoxGeometry(0.16, 1.85, 0.05), bMat);
    blade.position.y = 1.10;
    const tip = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.36, 4), bMat);
    tip.rotation.y = Math.PI / 4;
    tip.position.y = 2.18;
    const guard = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.11, 0.12), hMat);
    guard.position.y = 0.20;
    const grip = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.42, 6), darkIronMat);
    grip.position.y = -0.05;
    const pommel = new THREE.Mesh(new THREE.OctahedronGeometry(0.08, 0), hMat);
    pommel.position.y = -0.28;
    g.add(blade, tip, guard, grip, pommel);
    g.scale.setScalar(scale);
    return g;
  }

  // Helper: Create a tall fluttering SAO Heraldic Banner Standard
  function createBannerStandard(colorMat, accentMat = goldMat, height = 4.6) {
    const g = new THREE.Group();
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.34, 0.28, 8), marbleMat);
    base.position.y = 0.14;
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.07, height, 8), darkIronMat);
    pole.position.y = height * 0.5;
    const finial = new THREE.Mesh(new THREE.OctahedronGeometry(0.16, 0), accentMat);
    finial.position.y = height + 0.14;
    const crossbar = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 1.05, 6), accentMat);
    crossbar.rotation.z = Math.PI / 2;
    crossbar.position.set(0, height - 0.35, 0.12);

    const cloth = new THREE.Group();
    cloth.position.set(0, height - 0.38, 0.12);
    const body = new THREE.Mesh(new THREE.BoxGeometry(0.82, 1.85, 0.04), colorMat);
    body.position.y = -0.95;
    const trim = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.12, 0.055), accentMat);
    trim.position.y = -1.82;
    const emblem = new THREE.Mesh(new THREE.OctahedronGeometry(0.18, 0), accentMat);
    emblem.scale.set(1, 1.25, 0.35);
    emblem.position.set(0, -0.85, 0.04);
    cloth.add(body, trim, emblem);
    animatedBanners.push({ obj: cloth, phase: Math.random() * Math.PI * 2 });

    g.add(base, pole, finial, crossbar, cloth);
    return g;
  }

  // Helper: Create a Gothic-Fantasy SAO Brazier with flickering flame
  function createBrazier(flameHex = 0xf97316, haloHex = 0xfbbf24, height = 1.6) {
    const g = new THREE.Group();
    const ped = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.42, height, 8), marbleMat);
    ped.position.y = height * 0.5;
    const bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.48, 0.24, 0.36, 8), darkIronMat);
    bowl.position.y = height + 0.14;
    const trim = new THREE.Mesh(new THREE.TorusGeometry(0.46, 0.045, 6, 16), goldMat);
    trim.rotation.x = Math.PI / 2;
    trim.position.y = height + 0.30;
    const flame = new THREE.Mesh(new THREE.OctahedronGeometry(0.28, 0), new THREE.MeshBasicMaterial({ color: flameHex }));
    flame.scale.set(0.85, 1.45, 0.85);
    flame.position.y = height + 0.52;
    const halo = new THREE.Mesh(
      new THREE.SphereGeometry(0.68, 8, 8),
      new THREE.MeshBasicMaterial({ color: haloHex, transparent: true, opacity: 0.28, blending: THREE.AdditiveBlending, depthWrite: false })
    );
    halo.position.y = height + 0.55;
    animatedFlames.push({ flame, halo, baseY: height + 0.52, phase: Math.random() * Math.PI * 2 });
    g.add(ped, bowl, trim, flame, halo);
    return g;
  }

  // Helper: Create an ornate SAO Floor Rune Pad (Zero Z-fighting!)
  function createFloorRunePad(radius, mainHex, accentHex = 0xfde047) {
    const g = new THREE.Group();
    const outer = new THREE.Mesh(
      new THREE.RingGeometry(radius - 0.18, radius, 32),
      new THREE.MeshBasicMaterial({
        color: mainHex, transparent: true, opacity: 0.72, side: THREE.DoubleSide, depthWrite: false,
        polygonOffset: true, polygonOffsetFactor: -5, polygonOffsetUnits: -5
      })
    );
    outer.rotation.x = -Math.PI / 2;
    outer.position.y = 0.065;
    outer.renderOrder = 8;

    const inner = new THREE.Mesh(
      new THREE.RingGeometry(radius * 0.62, radius * 0.68, 6),
      new THREE.MeshBasicMaterial({
        color: accentHex, transparent: true, opacity: 0.62, side: THREE.DoubleSide, depthWrite: false,
        polygonOffset: true, polygonOffsetFactor: -6, polygonOffsetUnits: -6
      })
    );
    inner.rotation.x = -Math.PI / 2;
    inner.position.y = 0.078;
    inner.renderOrder = 9;
    animatedRotors.push({ obj: inner, axis: 'z', speed: 0.38 });

    g.add(outer, inner);
    return g;
  }

  // =========================================================================
  // PART 1: CENTRAL TELEPORT PLAZA FOUNTAIN — GRAND SAO CRYSTAL MONUMENT
  // =========================================================================
  const fountainGroup = new THREE.Group();
  root.add(fountainGroup);

  // Shimmering Azure Fountain Water Ring around the center pedestal
  const waterPool = new THREE.Mesh(
    new THREE.RingGeometry(1.15, 2.75, 36),
    new THREE.MeshBasicMaterial({
      color: 0x0ea5e9, transparent: true, opacity: 0.42, side: THREE.DoubleSide, depthWrite: false,
      polygonOffset: true, polygonOffsetFactor: -6, polygonOffsetUnits: -6
    })
  );
  waterPool.rotation.x = -Math.PI / 2;
  waterPool.position.y = 0.34;
  waterPool.renderOrder = 10;
  fountainGroup.add(waterPool);

  const waterRipple = new THREE.Mesh(
    new THREE.RingGeometry(1.75, 1.98, 36),
    new THREE.MeshBasicMaterial({
      color: 0xe0f2fe, transparent: true, opacity: 0.52, side: THREE.DoubleSide, depthWrite: false,
      polygonOffset: true, polygonOffsetFactor: -7, polygonOffsetUnits: -7
    })
  );
  waterRipple.rotation.x = -Math.PI / 2;
  waterRipple.position.y = 0.36;
  waterRipple.renderOrder = 11;
  fountainGroup.add(waterRipple);

  // 4 Elegant SAO Marble-Gold Arch Pillars framing the central Teleport Crystal
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
    const px = Math.cos(a) * 2.55;
    const pz = Math.sin(a) * 2.55;
    const col = new THREE.Group();
    col.position.set(px, 0.28, pz);
    col.rotation.y = -a;

    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.40, 0.35, 8), marbleMat);
    base.position.y = 0.17;
    const goldBand1 = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.04, 6, 12), goldMat);
    goldBand1.rotation.x = Math.PI / 2;
    goldBand1.position.y = 2.45;
    const capGem = new THREE.Mesh(new THREE.OctahedronGeometry(0.22, 0), cyanGlowMat);
    capGem.position.y = 2.95;
    animatedBobbers.push({ obj: capGem, baseY: 2.95, amp: 0.12, speed: 2.1, phase: i * 1.5 });
    // Subtle curved arch arm reaching inward above the crystal
    const archArm = new THREE.Mesh(new THREE.BoxGeometry(0.16, 1.45, 0.16), marbleMat);
    archArm.position.set(-0.55, 3.65, 0);
    archArm.rotation.z = 0.58;
    const archTrim = new THREE.Mesh(new THREE.BoxGeometry(0.20, 0.14, 0.20), goldMat);
    archTrim.position.set(-0.92, 4.22, 0);
    col.add(base, goldBand1, capGem, archArm, archTrim);
    fountainGroup.add(col);
  }

  // Twin Counter-Rotating SAO Holographic Rings around the Giant Center Crystal
  const holoRingOuter = new THREE.Mesh(
    new THREE.TorusGeometry(2.65, 0.055, 8, 36),
    cyanGlowMat
  );
  holoRingOuter.position.y = 4.35;
  holoRingOuter.rotation.x = Math.PI / 2 + 0.24;
  animatedRotors.push({ obj: holoRingOuter, axis: 'z', speed: 0.55 });

  const holoRingInner = new THREE.Mesh(
    new THREE.TorusGeometry(1.95, 0.045, 6, 6),
    goldGlowMat
  );
  holoRingInner.position.y = 4.35;
  holoRingInner.rotation.x = Math.PI / 2 - 0.22;
  animatedRotors.push({ obj: holoRingInner, axis: 'z', speed: -0.72 });

  // 4 Orbiting Sky-Blue Crystal Shards high around the central monument
  const shardOrbit = new THREE.Group();
  shardOrbit.position.y = 4.55;
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2;
    const sh = new THREE.Mesh(new THREE.OctahedronGeometry(0.24, 0), cyanGlowMat);
    sh.scale.set(0.65, 1.65, 0.65);
    sh.position.set(Math.cos(a) * 2.85, Math.sin(i * 1.4) * 0.35, Math.sin(a) * 2.85);
    shardOrbit.add(sh);
  }
  animatedRotors.push({ obj: shardOrbit, axis: 'y', speed: 0.42 });
  fountainGroup.add(holoRingOuter, holoRingInner, shardOrbit);

  // =========================================================================
  // PART 2: UPGRADE EVERY TOWN STATION INTO AN ICONIC SAO LANDMARK!
  // =========================================================================
  const stations = Array.isArray(townWorld?.stations) ? townWorld.stations : [];
  const stationPositions = [];

  stations.forEach((st) => {
    if (!st || !st.id) return;
    const ax = typeof st.labelX === 'number' ? st.labelX : (st.x || 0);
    const az = typeof st.labelZ === 'number' ? st.labelZ : (st.z || 0);
    const ix = typeof st.x === 'number' ? st.x : ax;
    const iz = typeof st.z === 'number' ? st.z : az;
    const faceAng = Math.atan2(-ax, -az);
    stationPositions.push({ id: st.id, ax, az, ix, iz, faceAng });

    // Ornate radial pathway accent from central plaza toward each major station
    const distFromCenter = Math.hypot(ix, iz);
    if (distFromCenter > 9.5 && distFromCenter < 30.0) {
      const pathLen = Math.max(2.0, distFromCenter - 8.6);
      const midDist = 7.4 + pathLen * 0.5;
      const dirX = ix / distFromCenter;
      const dirZ = iz / distFromCenter;
      const carpetMat = new THREE.MeshBasicMaterial({
        color: st.id === 'arena' ? 0xf43f5e : (st.id === 'inventory' ? 0x14b8a6 : (st.id === 'forge' ? 0xf59e0b : (st.id === 'guild' ? 0x8b5cf6 : 0x38bdf8))),
        transparent: true, opacity: 0.16, side: THREE.DoubleSide, depthWrite: false,
        polygonOffset: true, polygonOffsetFactor: -5, polygonOffsetUnits: -5
      });
      const carpet = new THREE.Mesh(new THREE.PlaneGeometry(1.75, pathLen), carpetMat);
      carpet.rotation.x = -Math.PI / 2;
      carpet.rotation.z = -Math.atan2(dirX, dirZ);
      carpet.position.set(dirX * midDist, 0.055, dirZ * midDist);
      carpet.renderOrder = 6;
      root.add(carpet);
    }

    const stGrp = new THREE.Group();
    stGrp.position.set(ax, 0, az);
    stGrp.rotation.y = faceAng;
    root.add(stGrp);

    if (st.id === 'arena') {
      // === ⚔️ 결투장: SAO Crimson & Marble Colosseum Gate + Crossed Greatswords + Duelist Ring ===
      // Twin Grand Fluted Marble Columns + Golden Pediment framing the Red Gate
      for (const side of [-1, 1]) {
        const colBase = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.55, 0.95), marbleMat);
        colBase.position.set(side * 2.35, 0.28, 0.15);
        const colShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.38, 4.4, 10), marbleMat);
        colShaft.position.set(side * 2.35, 2.75, 0.15);
        const colCap = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.34, 0.96), goldMat);
        colCap.position.set(side * 2.35, 5.05, 0.15);
        stGrp.add(colBase, colShaft, colCap);

        // Blazing Crimson-Gold Brazier flanking the Colosseum Gate
        const brz = createBrazier(0xf43f5e, 0xfb7185, 1.45);
        brz.position.set(side * 2.85, 0, 1.35);
        stGrp.add(brz);

        // Tall Fluttering Crimson Knight Banners
        const bnr = createBannerStandard(crimsonMat, goldMat, 5.1);
        bnr.position.set(side * 3.75, 0, 0.35);
        stGrp.add(bnr);
      }

      // Grand Pediment Beam & Giant Crossed SAO Greatswords Emblem atop the Duel Gate!
      const headerBeam = new THREE.Mesh(new THREE.BoxGeometry(5.8, 0.55, 0.88), marbleMat);
      headerBeam.position.set(0, 5.38, 0.15);
      const headerTrim = new THREE.Mesh(new THREE.BoxGeometry(6.0, 0.18, 0.96), goldMat);
      headerTrim.position.set(0, 5.72, 0.15);
      const crestPlate = new THREE.Mesh(new THREE.CylinderGeometry(0.92, 0.92, 0.18, 8), crimsonMat);
      crestPlate.rotation.x = Math.PI / 2;
      crestPlate.position.set(0, 6.25, 0.25);
      const crestRing = new THREE.Mesh(new THREE.TorusGeometry(0.92, 0.09, 6, 16), goldMat);
      crestRing.position.set(0, 6.25, 0.34);

      const swordL = createSaoSwordMesh(0x1e293b, 0xe2e8f0, 1.25); // Elucidator dark-silver silhouette
      swordL.position.set(-0.75, 5.15, 0.42);
      swordL.rotation.z = -0.68;
      const swordR = createSaoSwordMesh(0x38bdf8, 0xfde047, 1.25); // Dark Repulser cyan-gold silhouette
      swordR.position.set(0.75, 5.15, 0.42);
      swordR.rotation.z = 0.68;

      const crownHalo = new THREE.Mesh(new THREE.TorusGeometry(1.38, 0.045, 6, 24), crimsonGlowMat);
      crownHalo.position.set(0, 6.25, 0.22);
      animatedRotors.push({ obj: crownHalo, axis: 'z', speed: 0.65 });
      stGrp.add(headerBeam, headerTrim, crestPlate, crestRing, swordL, swordR, crownHalo);

      // Walkable Ceremonial Duelist Arena Circle at interaction zone (ix, iz)
      const duelPad = createFloorRunePad(2.65, 0xf43f5e, 0xfde047);
      duelPad.position.set(ix, 0, iz);
      root.add(duelPad);

    } else if (st.id === 'inventory') {
      // === 🎒 장비 보관함: SAO Royal Armory Vault Pavilion (Weapon Racks, Armor Stand & Golden Chest) ===
      // Ornate Turquoise-Gold Arch Frame around the Armory
      for (const side of [-1, 1]) {
        const post = new THREE.Mesh(new THREE.BoxGeometry(0.32, 3.85, 0.32), marbleMat);
        post.position.set(side * 2.55, 1.92, 0.75);
        const postTop = new THREE.Mesh(new THREE.OctahedronGeometry(0.24, 0), goldMat);
        postTop.position.set(side * 2.55, 4.08, 0.75);
        const lanternGlow = new THREE.Mesh(new THREE.SphereGeometry(0.52, 8, 8), cyanHaloMat);
        lanternGlow.position.set(side * 2.55, 4.08, 0.75);
        stGrp.add(post, postTop, lanternGlow);
      }
      const vaultArch = new THREE.Mesh(new THREE.BoxGeometry(5.5, 0.34, 0.48), tealMat);
      vaultArch.position.set(0, 3.88, 0.75);
      const vaultGoldTrim = new THREE.Mesh(new THREE.BoxGeometry(5.65, 0.12, 0.56), goldMat);
      vaultGoldTrim.position.set(0, 4.10, 0.75);
      const vaultCrest = new THREE.Mesh(new THREE.OctahedronGeometry(0.42, 0), cyanGlowMat);
      vaultCrest.position.set(0, 4.65, 0.75);
      animatedBobbers.push({ obj: vaultCrest, baseY: 4.65, amp: 0.14, speed: 2.0, phase: 0.7 });
      animatedRotors.push({ obj: vaultCrest, axis: 'y', speed: 0.95 });
      stGrp.add(vaultArch, vaultGoldTrim, vaultCrest);

      // Left Side: Illuminated SAO Sword & Shield Display Rack
      const rackGrp = new THREE.Group();
      rackGrp.position.set(-2.95, 0, 1.45);
      rackGrp.rotation.y = 0.42;
      const rackBase = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.22, 0.65), oakWoodMat);
      rackBase.position.y = 0.11;
      const rackBack = new THREE.Mesh(new THREE.BoxGeometry(1.65, 1.95, 0.12), oakWoodMat);
      rackBack.position.set(0, 1.15, -0.22);
      const rackBar = new THREE.Mesh(new THREE.BoxGeometry(1.72, 0.10, 0.22), goldMat);
      rackBar.position.set(0, 2.08, -0.18);
      const sw1 = createSaoSwordMesh(0x38bdf8, 0xf59e0b, 0.78);
      sw1.position.set(-0.48, 0.32, -0.05);
      const sw2 = createSaoSwordMesh(0xfde047, 0xd97706, 0.84);
      sw2.position.set(0, 0.32, -0.05);
      const sw3 = createSaoSwordMesh(0xf43f5e, 0xe2e8f0, 0.78);
      sw3.position.set(0.48, 0.32, -0.05);
      rackGrp.add(rackBase, rackBack, rackBar, sw1, sw2, sw3);
      stGrp.add(rackGrp);

      // Right Side: Knight Armor Stand Mannequin + Golden Treasure Vault Chest
      const armorStand = new THREE.Group();
      armorStand.position.set(2.95, 0, 1.45);
      armorStand.rotation.y = -0.42;
      const standPed = new THREE.Mesh(new THREE.CylinderGeometry(0.58, 0.68, 0.35, 8), marbleMat);
      standPed.position.y = 0.18;
      const standPole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 1.65, 6), oakWoodMat);
      standPole.position.y = 1.05;
      const cuirass = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.78, 0.38), silverMat);
      cuirass.position.y = 1.42;
      const chestTrim = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.14, 0.42), goldMat);
      chestTrim.position.y = 1.56;
      const pauldronL = new THREE.Mesh(new THREE.SphereGeometry(0.24, 8, 6), silverMat);
      pauldronL.position.set(-0.46, 1.72, 0);
      const pauldronR = new THREE.Mesh(new THREE.SphereGeometry(0.24, 8, 6), silverMat);
      pauldronR.position.set(0.46, 1.72, 0);
      const helm = new THREE.Mesh(new THREE.SphereGeometry(0.24, 8, 8), silverMat);
      helm.position.y = 2.08;
      const helmPlume = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.28, 0.34), tealMat);
      helmPlume.position.set(0, 2.28, -0.04);
      armorStand.add(standPed, standPole, cuirass, chestTrim, pauldronL, pauldronR, helm, helmPlume);
      stGrp.add(armorStand);

      // Reinforced Golden Vault Treasure Chest
      const chest = new THREE.Group();
      chest.position.set(1.95, 0, 1.95);
      chest.rotation.y = -0.35;
      const cBox = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.62, 0.74), oakWoodMat);
      cBox.position.y = 0.31;
      const cLid = new THREE.Mesh(new THREE.CylinderGeometry(0.37, 0.37, 1.12, 8, 1, false, 0, Math.PI), tealMat);
      cLid.rotation.z = Math.PI / 2;
      cLid.position.y = 0.62;
      const cLock = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.24, 0.12), goldMat);
      cLock.position.set(0, 0.56, 0.38);
      chest.add(cBox, cLid, cLock);
      stGrp.add(chest);

      const invPad = createFloorRunePad(2.35, 0x14b8a6, 0x7dd3fc);
      invPad.position.set(ix, 0, iz);
      root.add(invPad);

    } else if (st.id === 'forge') {
      // === 🔨 대장장이: Lisbeth's Master Smithy (Glowing Anvil, Molten Hearth & Forged Weapon Rack) ===
      const hearth = createBrazier(0xf97316, 0xfbbf24, 1.35);
      hearth.position.set(-2.55, 0, 1.55);
      const hearth2 = createBrazier(0xf59e0b, 0xfde047, 1.35);
      hearth2.position.set(2.55, 0, 1.55);
      stGrp.add(hearth, hearth2);

      // Heavy Steel Anvil on Oak Stump with Glowing Heated Blade
      const anvilGrp = new THREE.Group();
      anvilGrp.position.set(-1.65, 0, 2.25);
      const stump = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.52, 0.65, 8), oakWoodMat);
      stump.position.y = 0.32;
      const anvilBase = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.24, 0.42), darkIronMat);
      anvilBase.position.y = 0.76;
      const anvilTop = new THREE.Mesh(new THREE.BoxGeometry(1.02, 0.26, 0.46), slateMat);
      anvilTop.position.y = 1.00;
      const hotBlade = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.06, 0.14), new THREE.MeshBasicMaterial({ color: 0xfb923c }));
      hotBlade.position.set(0.05, 1.16, 0);
      hotBlade.rotation.y = 0.25;
      anvilGrp.add(stump, anvilBase, anvilTop, hotBlade);
      stGrp.add(anvilGrp);

      // Quenching Water Barrel + Forge Banner
      const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.38, 0.85, 10), oakWoodMat);
      barrel.position.set(1.75, 0.42, 2.25);
      const barrelWater = new THREE.Mesh(new THREE.CircleGeometry(0.36, 12), cyanGlowMat);
      barrelWater.rotation.x = -Math.PI / 2;
      barrelWater.position.set(1.75, 0.86, 2.25);
      const forgeBanner = createBannerStandard(crimsonMat, goldMat, 4.4);
      forgeBanner.position.set(3.25, 0, 0.65);
      stGrp.add(barrel, barrelWater, forgeBanner);

      const forgePad = createFloorRunePad(2.35, 0xf59e0b, 0xfde047);
      forgePad.position.set(ix, 0, iz);
      root.add(forgePad);

    } else if (st.id === 'guild') {
      // === 🛡️ 길드 관리인: Knights of the Blood Oath (KoB) Style Guild Hall ===
      for (const side of [-1, 1]) {
        const bnr = createBannerStandard(violetMat, goldMat, 4.9);
        bnr.position.set(side * 2.95, 0, 1.05);
        stGrp.add(bnr);
        const ped = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.42, 1.35, 8), marbleMat);
        ped.position.set(side * 2.15, 0.68, 1.75);
        const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.28, 0), new THREE.MeshBasicMaterial({ color: 0xc084fc }));
        gem.position.set(side * 2.15, 1.72, 1.75);
        animatedBobbers.push({ obj: gem, baseY: 1.72, amp: 0.12, speed: 2.2, phase: side });
        stGrp.add(ped, gem);
      }
      // Floating Golden Guild Shield Crest above entrance
      const crest = new THREE.Group();
      crest.position.set(0, 4.85, 0.85);
      const shield = new THREE.Mesh(new THREE.OctahedronGeometry(0.58, 0), goldMat);
      shield.scale.set(0.95, 1.25, 0.28);
      const core = new THREE.Mesh(new THREE.OctahedronGeometry(0.34, 0), new THREE.MeshBasicMaterial({ color: 0xa855f7 }));
      core.position.z = 0.18;
      crest.add(shield, core);
      animatedBobbers.push({ obj: crest, baseY: 4.85, amp: 0.16, speed: 1.8, phase: 1.2 });
      animatedRotors.push({ obj: crest, axis: 'y', speed: 0.65 });
      stGrp.add(crest);

      const guildPad = createFloorRunePad(2.35, 0x8b5cf6, 0xfde047);
      guildPad.position.set(ix, 0, iz);
      root.add(guildPad);

    } else if (st.id === 'partyboard') {
      // === 📋 파티 모집: Frontline Clearing Group Tactical Board & Holo Map ===
      const boardGrp = new THREE.Group();
      boardGrp.position.set(0, 0, 0.55);
      const frame = new THREE.Mesh(new THREE.BoxGeometry(3.2, 1.85, 0.22), oakWoodMat);
      frame.position.y = 2.15;
      const trim = new THREE.Mesh(new THREE.BoxGeometry(3.36, 0.16, 0.28), goldMat);
      trim.position.y = 3.12;
      for (const s of [-1.45, 1.45]) {
        const leg = new THREE.Mesh(new THREE.BoxGeometry(0.22, 3.1, 0.26), darkIronMat);
        leg.position.set(s, 1.55, 0);
        boardGrp.add(leg);
      }
      // Pinned Raid Parchment Notices
      const paperMat = new THREE.MeshBasicMaterial({ color: 0xfef9c3 });
      for (let p = 0; p < 4; p++) {
        const sheet = new THREE.Mesh(new THREE.PlaneGeometry(0.56, 0.68), paperMat);
        sheet.position.set(-1.05 + p * 0.70, 2.2 + (p % 2 === 0 ? 0.14 : -0.14), 0.13);
        sheet.rotation.z = (p % 2 === 0 ? 0.05 : -0.06);
        boardGrp.add(sheet);
      }
      stGrp.add(boardGrp);

      // Floating Cyan Tactical Holo-Crystal Pedestal
      const holoPed = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.46, 1.2, 8), marbleMat);
      holoPed.position.set(2.35, 0.60, 1.15);
      const holoOrb = new THREE.Mesh(new THREE.OctahedronGeometry(0.36, 0), cyanGlowMat);
      holoOrb.position.set(2.35, 1.72, 1.15);
      animatedBobbers.push({ obj: holoOrb, baseY: 1.72, amp: 0.14, speed: 2.3, phase: 2.1 });
      animatedRotors.push({ obj: holoOrb, axis: 'y', speed: 1.1 });
      const bnr = createBannerStandard(royalBlueMat, goldMat, 4.4);
      bnr.position.set(-2.35, 0, 1.05);
      stGrp.add(holoPed, holoOrb, bnr);

      const ptPad = createFloorRunePad(2.30, 0x38bdf8, 0xfde047);
      ptPad.position.set(ix, 0, iz);
      root.add(ptPad);

    } else if (st.id === 'shop') {
      // === 🛒 상점: Aincrad Merchant Guild Boutique ===
      const shelf = new THREE.Group();
      shelf.position.set(-2.35, 0, 1.35);
      shelf.rotation.y = 0.35;
      const tbl = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.92, 0.72), oakWoodMat);
      tbl.position.y = 0.46;
      const potColors = [0xf43f5e, 0x38bdf8, 0x10b981, 0xfbbf24];
      potColors.forEach((colHex, idx) => {
        const bottle = new THREE.Mesh(new THREE.OctahedronGeometry(0.16, 1), new THREE.MeshBasicMaterial({ color: colHex }));
        bottle.position.set(-0.54 + idx * 0.36, 1.08, 0.08);
        shelf.add(bottle);
      });
      stGrp.add(shelf);
      const shopBanner = createBannerStandard(emeraldMat, goldMat, 4.3);
      shopBanner.position.set(2.55, 0, 1.15);
      stGrp.add(shopBanner);

      const shopPad = createFloorRunePad(2.25, 0xfbbf24, 0x34d399);
      shopPad.position.set(ix, 0, iz);
      root.add(shopPad);

    } else if (st.id === 'skills') {
      // === ✨ 스킬: Sword Skill Training Ground (Training Dummies + Holo Slash Rings) ===
      for (const side of [-1, 1]) {
        const dummy = new THREE.Group();
        dummy.position.set(side * 2.25, 0, 1.35);
        const post = new THREE.Mesh(new THREE.CylinderGeometry(0.10, 0.14, 1.95, 6), oakWoodMat);
        post.position.y = 0.98;
        const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.24, 0.92, 8), warmStoneMat);
        torso.position.y = 1.32;
        const arms = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.14, 0.14), oakWoodMat);
        arms.position.y = 1.55;
        const arc = new THREE.Mesh(new THREE.TorusGeometry(0.75, 0.04, 6, 18, Math.PI * 1.2), goldGlowMat);
        arc.position.y = 1.42;
        arc.rotation.x = Math.PI / 2 - 0.35;
        animatedRotors.push({ obj: arc, axis: 'z', speed: side * 1.4 });
        dummy.add(post, torso, arms, arc);
        stGrp.add(dummy);
      }
      const skPad = createFloorRunePad(2.25, 0xfbbf24, 0xfde047);
      skPad.position.set(ix, 0, iz);
      root.add(skPad);

    } else if (st.id === 'quest') {
      // === 📜 퀘스트: Aincrad Quest Guild Arch ===
      const bnrL = createBannerStandard(emeraldMat, goldMat, 4.3);
      bnrL.position.set(-2.35, 0, 1.05);
      const bnrR = createBannerStandard(emeraldMat, goldMat, 4.3);
      bnrR.position.set(2.35, 0, 1.05);
      const qCrystal = new THREE.Mesh(new THREE.OctahedronGeometry(0.36, 0), new THREE.MeshBasicMaterial({ color: 0x34d399 }));
      qCrystal.position.set(0, 4.25, 0.65);
      animatedBobbers.push({ obj: qCrystal, baseY: 4.25, amp: 0.15, speed: 2.1, phase: 0.4 });
      animatedRotors.push({ obj: qCrystal, axis: 'y', speed: 0.85 });
      stGrp.add(bnrL, bnrR, qCrystal);

      const qPad = createFloorRunePad(2.20, 0x10b981, 0xfde047);
      qPad.position.set(ix, 0, iz);
      root.add(qPad);

    } else if (st.id === 'tower') {
      // === 🗼 층 공략: Aincrad Labyrinth Teleport Gate Twin Obelisks ===
      for (const side of [-1, 1]) {
        const ob = new THREE.Group();
        ob.position.set(side * 3.1, 0, 0.65);
        const base = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.6, 1.1), marbleMat);
        base.position.y = 0.30;
        const shaft = new THREE.Mesh(new THREE.BoxGeometry(0.74, 4.8, 0.74), marbleMat);
        shaft.position.y = 2.95;
        const tip = new THREE.Mesh(new THREE.ConeGeometry(0.54, 1.25, 4), goldMat);
        tip.rotation.y = Math.PI / 4;
        tip.position.y = 5.95;
        const orb = new THREE.Mesh(new THREE.OctahedronGeometry(0.34, 0), cyanGlowMat);
        orb.position.y = 6.95;
        animatedBobbers.push({ obj: orb, baseY: 6.95, amp: 0.16, speed: 1.9, phase: side * 1.1 });
        ob.add(base, shaft, tip, orb);
        stGrp.add(ob);
      }
      const gateHolo = new THREE.Mesh(new THREE.TorusGeometry(2.35, 0.075, 8, 32), cyanGlowMat);
      gateHolo.position.set(0, 3.65, 0.55);
      animatedRotors.push({ obj: gateHolo, axis: 'z', speed: 0.52 });
      stGrp.add(gateHolo);

      const twPad = createFloorRunePad(2.65, 0x38bdf8, 0xfde047);
      twPad.position.set(ix, 0, iz);
      root.add(twPad);
    }
  });

  // =========================================================================
  // PART 3: TOWN OF BEGINNINGS PLAZA AMBIENCE (Blossom Planters, Lamps, Sky Rings & Light Motes)
  // =========================================================================
  const detailGroup = new THREE.Group();
  root.add(detailGroup);

  // Place 10 Marble Blossom Planters + 8 Gothic Crystal Lamps in open perimeter pockets (avoiding stations!)
  function isClearOfStations(x, z, minClear = 4.6) {
    if (Math.hypot(x, z) < 9.8) return false;
    for (let i = 0; i < stationPositions.length; i++) {
      const s = stationPositions[i];
      if (Math.hypot(x - s.ax, z - s.az) < minClear) return false;
      if (Math.hypot(x - s.ix, z - s.iz) < minClear - 0.6) return false;
    }
    return true;
  }

  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2 + 0.26;
    const r = 13.8 + (i % 2) * 3.8;
    const px = Math.cos(a) * r;
    const pz = Math.sin(a) * r;
    if (!isClearOfStations(px, pz, 4.4)) continue;

    if (i % 2 === 0) {
      // Sculpted Marble Planter + Blooming SAO Sakura/Ivory Plaza Tree
      const planter = new THREE.Group();
      planter.position.set(px, 0, pz);
      const box = new THREE.Mesh(new THREE.CylinderGeometry(1.12, 1.24, 0.62, 8), marbleMat);
      box.position.y = 0.31;
      const rim = new THREE.Mesh(new THREE.TorusGeometry(1.12, 0.08, 6, 8), goldMat);
      rim.rotation.x = Math.PI / 2;
      rim.position.y = 0.62;
      const bush = new THREE.Mesh(new THREE.DodecahedronGeometry(0.88, 0), hedgeMat);
      bush.scale.set(1.15, 0.55, 1.15);
      bush.position.y = 0.78;
      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.24, 2.35, 6), oakWoodMat);
      trunk.position.y = 1.65;
      const crownMat = (i % 4 === 0) ? blossomPinkMat : blossomWhiteMat;
      const c1 = new THREE.Mesh(new THREE.DodecahedronGeometry(1.28, 1), crownMat);
      c1.position.set(0, 3.25, 0);
      const c2 = new THREE.Mesh(new THREE.DodecahedronGeometry(0.86, 1), crownMat);
      c2.position.set(0.68, 2.88, 0.38);
      const c3 = new THREE.Mesh(new THREE.DodecahedronGeometry(0.82, 1), crownMat);
      c3.position.set(-0.62, 2.94, -0.36);
      planter.add(box, rim, bush, trunk, c1, c2, c3);
      root.add(planter);
    } else {
      // Ornate Gothic-Fantasy SAO Crystal Lamp Post + Wooden Plaza Bench
      const lamp = new THREE.Group();
      lamp.position.set(px, 0, pz);
      lamp.rotation.y = Math.atan2(-px, -pz);
      const base = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.32, 0.45, 8), darkIronMat);
      base.position.y = 0.22;
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 3.85, 6), darkIronMat);
      pole.position.y = 2.0;
      const arm = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.10, 0.65), goldMat);
      arm.position.set(0, 3.82, 0.28);
      const bulb = new THREE.Mesh(new THREE.OctahedronGeometry(0.24, 0), warmLampMat);
      bulb.position.set(0, 3.55, 0.56);
      const halo = new THREE.Mesh(new THREE.SphereGeometry(0.64, 8, 8), warmHaloMat);
      halo.position.set(0, 3.55, 0.56);
      lamp.add(base, pole, arm, bulb, halo);
      detailGroup.add(lamp);
    }
  }

  // Grand Rotating Aincrad Sky Halo High Above the Town of Beginnings
  const skyHalo = new THREE.Mesh(
    new THREE.TorusGeometry(28.0, 0.18, 8, 64),
    new THREE.MeshBasicMaterial({ color: 0x7dd3fc, transparent: true, opacity: 0.26, depthWrite: false })
  );
  skyHalo.rotation.x = Math.PI / 2;
  skyHalo.position.y = 26.5;
  animatedRotors.push({ obj: skyHalo, axis: 'z', speed: 0.06 });
  detailGroup.add(skyHalo);

  // Gentle Drifting SAO Sky-Blue & Blossom Light Motes across the Plaza
  const moteCount = 64;
  const motePos = new Float32Array(moteCount * 3);
  const moteSeeds = [];
  for (let i = 0; i < moteCount; i++) {
    const a = Math.random() * Math.PI * 2;
    const rad = 2.5 + Math.random() * 21.0;
    const x0 = Math.cos(a) * rad;
    const z0 = Math.sin(a) * rad;
    const y0 = Math.random() * 8.5;
    motePos[i * 3] = x0;
    motePos[i * 3 + 1] = y0;
    motePos[i * 3 + 2] = z0;
    moteSeeds.push({ x0, y0, z0, spd: 0.36 + Math.random() * 0.45, ph: Math.random() * Math.PI * 2 });
  }
  const moteGeo = new THREE.BufferGeometry();
  moteGeo.setAttribute('position', new THREE.BufferAttribute(motePos, 3));
  const motePts = new THREE.Points(
    moteGeo,
    new THREE.PointsMaterial({
      color: 0xbae6fd,
      size: 0.24,
      transparent: true,
      opacity: 0.72,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    })
  );
  detailGroup.add(motePts);

  return {
    group: root,
    setVisible(vis) {
      root.visible = Boolean(vis);
    },
    setDetailMode(highDetail) {
      detailGroup.visible = Boolean(highDetail) || true; // keep lightweight lamps/sky-halo visible; scale motes on low
      motePts.visible = Boolean(highDetail);
    },
    update(dt, timeSec) {
      if (!root.visible) return;
      // Gentle water ripple pulse on central fountain
      const wScale = 0.86 + ((timeSec * 0.42) % 1) * 0.56;
      waterRipple.scale.set(wScale, wScale, 1);
      waterRipple.material.opacity = Math.max(0, 0.56 * (1 - ((timeSec * 0.42) % 1)));

      for (let i = 0; i < animatedRotors.length; i++) {
        const r = animatedRotors[i];
        r.obj.rotation[r.axis] += r.speed * dt;
      }
      for (let i = 0; i < animatedBobbers.length; i++) {
        const b = animatedBobbers[i];
        b.obj.position.y = b.baseY + Math.sin(timeSec * b.speed + b.phase) * b.amp;
      }
      for (let i = 0; i < animatedFlames.length; i++) {
        const f = animatedFlames[i];
        const bob = Math.sin(timeSec * 4.2 + f.phase) * 0.08;
        f.flame.position.y = f.baseY + bob;
        f.flame.rotation.y = timeSec * 1.8 + f.phase;
        const sc = 0.92 + Math.sin(timeSec * 5.8 + f.phase) * 0.14;
        f.flame.scale.set(0.85 * sc, 1.45 * sc, 0.85 * sc);
        f.halo.position.y = f.baseY + bob;
      }
      for (let i = 0; i < animatedBanners.length; i++) {
        const bn = animatedBanners[i];
        bn.obj.rotation.x = Math.sin(timeSec * 2.1 + bn.phase) * 0.09;
      }
      if (motePts.visible) {
        const arr = moteGeo.attributes.position.array;
        for (let i = 0; i < moteCount; i++) {
          const s = moteSeeds[i];
          const ny = (s.y0 + timeSec * s.spd) % 9.2;
          arr[i * 3] = s.x0 + Math.sin(timeSec * 0.85 + s.ph) * 0.85;
          arr[i * 3 + 1] = 0.45 + ny;
          arr[i * 3 + 2] = s.z0 + Math.cos(timeSec * 0.78 + s.ph) * 0.85;
        }
        moteGeo.attributes.position.needsUpdate = true;
      }
    }
  };
}
