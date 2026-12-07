import * as THREE from 'three';

/**
 * SAO Aincrad Floor 7 Dual 3D Environment (v21.68)
 * - variant 'dungeon' (7-1): Lava Furnace Rift (cracked black basalt floor, glowing molten rivers, obsidian furnace monoliths, rising fiery embers)
 * - variant 'boss'    (7F) : Bone-Mud Abyssal Basin (dark bog-mud ritual plaza, colossal northern ribcage/skull arch, bone cairn pillars, pale necrotic wisps)
 */
export function createFloor7Arena(scene) {
  const root = new THREE.Group();
  root.visible = false;
  scene.add(root);

  const furnaceGroup = new THREE.Group();
  const abyssGroup = new THREE.Group();
  root.add(furnaceGroup);
  root.add(abyssGroup);

  // =========================================================================
  // PART A: 7-1 LAVA FURNACE RIFT (용암 화로 단층 — 마그마 골렘 서식지)
  // =========================================================================
  function createFurnaceFloorTex() {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 512;
    const g = c.getContext('2d');

    const grad = g.createRadialGradient(256, 256, 20, 256, 256, 256);
    grad.addColorStop(0.0, '#3a2b28');
    grad.addColorStop(0.52, '#2a201f');
    grad.addColorStop(0.84, '#1e1616');
    grad.addColorStop(1.0, '#130d0d');
    g.fillStyle = grad;
    g.fillRect(0, 0, 512, 512);

    // Scorched basalt ash speckles
    for (let i = 0; i < 360; i++) {
      const px = Math.abs((Math.sin(i * 37.91) * 43758.5453) % 1) * 512;
      const py = Math.abs((Math.sin(i * 71.13) * 24634.6345) % 1) * 512;
      const r = 1.8 + (i % 5) * 1.4;
      g.fillStyle = i % 9 === 0 ? 'rgba(249, 115, 22, 0.22)' : 'rgba(12, 10, 10, 0.28)';
      g.beginPath(); g.arc(px, py, r, 0, Math.PI * 2); g.fill();
    }

    // Glowing molten furnace veins radiating from perimeter cracks
    for (let k = 0; k < 12; k++) {
      const a = (k / 12) * Math.PI * 2 + 0.14;
      g.strokeStyle = 'rgba(234, 88, 12, 0.56)';
      g.lineWidth = 6.5;
      g.beginPath();
      g.moveTo(256 + Math.cos(a) * 250, 256 + Math.sin(a) * 250);
      g.quadraticCurveTo(
        256 + Math.cos(a + 0.14) * 176,
        256 + Math.sin(a + 0.14) * 176,
        256 + Math.cos(a - 0.06) * 116,
        256 + Math.sin(a - 0.06) * 116
      );
      g.stroke();

      g.strokeStyle = 'rgba(253, 224, 71, 0.44)';
      g.lineWidth = 2.2;
      g.stroke();
    }

    // Inner forge ring border
    g.strokeStyle = 'rgba(251, 146, 60, 0.34)';
    g.lineWidth = 3.5;
    g.beginPath(); g.arc(256, 256, 152, 0, Math.PI * 2); g.stroke();

    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  const furnaceFloor = new THREE.Mesh(
    new THREE.CircleGeometry(19.2, 48),
    new THREE.MeshStandardMaterial({ map: createFurnaceFloorTex(), roughness: 0.90, metalness: 0.12 })
  );
  furnaceFloor.rotation.x = -Math.PI / 2;
  furnaceFloor.position.y = 0.01;
  furnaceFloor.receiveShadow = true;
  furnaceGroup.add(furnaceFloor);

  // Outer molten lava moat surrounding the furnace floor
  const lavaMoat = new THREE.Mesh(
    new THREE.RingGeometry(18.6, 50, 36),
    new THREE.MeshBasicMaterial({ color: 0xb9380c })
  );
  lavaMoat.rotation.x = -Math.PI / 2;
  lavaMoat.position.y = -0.06;
  furnaceGroup.add(lavaMoat);

  const obsidianMat = new THREE.MeshStandardMaterial({ color: 0x221d20, roughness: 0.84, metalness: 0.22 });
  const slagMat = new THREE.MeshStandardMaterial({ color: 0x3a2c29, roughness: 0.90, metalness: 0.15 });
  const magmaGlowMat = new THREE.MeshBasicMaterial({ color: 0xf97316, transparent: true, opacity: 0.86 });
  const coreGlowMat = new THREE.MeshBasicMaterial({ color: 0xfde047, transparent: true, opacity: 0.82 });

  // 10 Furnace Monolith Pillars & Molten Grates around perimeter
  const furnaceBraziers = [];
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2 + 0.18;
    const rad = 18.4 + (i % 2) * 1.1;
    const px = Math.cos(a) * rad;
    const pz = Math.sin(a) * rad;
    const h = 4.6 + (i % 3) * 1.6;

    const mono = new THREE.Group();
    mono.position.set(px, 0, pz);
    mono.rotation.y = -a + Math.PI / 2;

    const base = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.55, 1.0, 6), slagMat);
    base.position.y = 0.5;
    const spire = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 1.05, h, 6), obsidianMat);
    spire.position.y = 1.0 + h * 0.5;
    const grate = new THREE.Mesh(new THREE.BoxGeometry(0.26, h * 0.62, 1.62), magmaGlowMat);
    grate.position.y = 1.0 + h * 0.44;
    mono.add(base, spire, grate);
    furnaceGroup.add(mono);

    if (i % 2 === 0) {
      const bx = Math.cos(a) * 16.9;
      const bz = Math.sin(a) * 16.9;
      const vent = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 0.95, 0.72, 7), obsidianMat);
      vent.position.set(bx, 0.36, bz);
      const flame = new THREE.Mesh(new THREE.OctahedronGeometry(0.45, 0), coreGlowMat);
      flame.position.set(bx, 1.12, bz);
      const halo = new THREE.Mesh(
        new THREE.SphereGeometry(0.84, 8, 8),
        new THREE.MeshBasicMaterial({
          color: 0xf97316,
          transparent: true,
          opacity: 0.28,
          blending: THREE.AdditiveBlending,
          depthWrite: false
        })
      );
      halo.position.set(bx, 1.12, bz);
      furnaceGroup.add(vent, flame, halo);
      furnaceBraziers.push({ flame, halo, baseY: 1.12, phase: i * 0.9 });
    }
  }

  // Rising Furnace Embers
  const emberCount = 44;
  const emberPos = new Float32Array(emberCount * 3);
  const emberSeeds = [];
  for (let i = 0; i < emberCount; i++) {
    const ang = Math.random() * Math.PI * 2;
    const rad = 11.0 + Math.random() * 12.5;
    const x0 = Math.cos(ang) * rad;
    const z0 = Math.sin(ang) * rad;
    const y0 = Math.random() * 5.2;
    emberPos[i * 3] = x0;
    emberPos[i * 3 + 1] = y0;
    emberPos[i * 3 + 2] = z0;
    emberSeeds.push({ x0, y0, z0, spd: 0.65 + Math.random() * 0.85, ph: Math.random() * Math.PI * 2 });
  }
  const emberGeo = new THREE.BufferGeometry();
  emberGeo.setAttribute('position', new THREE.BufferAttribute(emberPos, 3));
  furnaceGroup.add(new THREE.Points(
    emberGeo,
    new THREE.PointsMaterial({
      color: 0xfdba74,
      size: 0.26,
      transparent: true,
      opacity: 0.82,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    })
  ));

  // =========================================================================
  // PART B: 7F BONE-MUD ABYSSAL BASIN (유골 진흙 심연 — 백골 심연 거신 성소)
  // =========================================================================
  function createAbyssFloorTex() {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 512;
    const g = c.getContext('2d');

    const grad = g.createRadialGradient(256, 256, 20, 256, 256, 256);
    grad.addColorStop(0.0, '#443d39');
    grad.addColorStop(0.50, '#332d2a');
    grad.addColorStop(0.84, '#231f1e');
    grad.addColorStop(1.0, '#141111');
    g.fillStyle = grad;
    g.fillRect(0, 0, 512, 512);

    // Mud puddles & sunken bleached bone dust
    for (let i = 0; i < 380; i++) {
      const px = Math.abs((Math.sin(i * 47.33) * 43758.5453) % 1) * 512;
      const py = Math.abs((Math.sin(i * 91.17) * 24634.6345) % 1) * 512;
      const r = 2.4 + (i % 7) * 1.8;
      if (i % 10 === 0) g.fillStyle = 'rgba(226, 232, 240, 0.16)';
      else if (i % 4 === 0) g.fillStyle = 'rgba(28, 22, 18, 0.34)';
      else g.fillStyle = 'rgba(87, 73, 62, 0.22)';
      g.beginPath(); g.arc(px, py, r, 0, Math.PI * 2); g.fill();
    }

    // Concentric ritual bone-stone rings
    g.strokeStyle = 'rgba(203, 213, 225, 0.26)';
    g.lineWidth = 3.5;
    g.beginPath(); g.arc(256, 256, 150, 0, Math.PI * 2); g.stroke();
    g.strokeStyle = 'rgba(148, 163, 184, 0.20)';
    g.lineWidth = 2;
    g.beginPath(); g.arc(256, 256, 118, 0, Math.PI * 2); g.stroke();

    // Radial bone-fissure spokes
    g.strokeStyle = 'rgba(15, 13, 12, 0.48)';
    g.lineWidth = 3;
    for (let s = 0; s < 10; s++) {
      const a = (s / 10) * Math.PI * 2;
      g.beginPath();
      g.moveTo(256 + Math.cos(a) * 54, 256 + Math.sin(a) * 54);
      g.lineTo(256 + Math.cos(a) * 244, 256 + Math.sin(a) * 244);
      g.stroke();
    }

    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  const abyssFloor = new THREE.Mesh(
    new THREE.CircleGeometry(19.2, 48),
    new THREE.MeshStandardMaterial({ map: createAbyssFloorTex(), roughness: 0.92, metalness: 0.08 })
  );
  abyssFloor.rotation.x = -Math.PI / 2;
  abyssFloor.position.y = 0.01;
  abyssFloor.receiveShadow = true;
  abyssGroup.add(abyssFloor);

  const abyssBog = new THREE.Mesh(
    new THREE.RingGeometry(18.6, 50, 36),
    new THREE.MeshStandardMaterial({ color: 0x1b1715, roughness: 0.96, metalness: 0.04 })
  );
  abyssBog.rotation.x = -Math.PI / 2;
  abyssBog.position.y = -0.05;
  abyssGroup.add(abyssBog);

  const boneMat = new THREE.MeshStandardMaterial({ color: 0xd9d2c5, roughness: 0.78, metalness: 0.06 });
  const mudStoneMat = new THREE.MeshStandardMaterial({ color: 0x3b332f, roughness: 0.94, metalness: 0.08 });
  const wispCoreMat = new THREE.MeshBasicMaterial({ color: 0xe2e8f0 });

  // 8 Giant Rib-Bone & Mud Cairn Pillars + Pale Soul Wisps around perimeter
  const abyssWisps = [];
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + Math.PI / 8;
    const px = Math.cos(a) * 18.2;
    const pz = Math.sin(a) * 18.2;

    const cairn = new THREE.Group();
    cairn.position.set(px, 0, pz);
    cairn.rotation.y = -a + Math.PI / 2;

    const mound = new THREE.Mesh(new THREE.CylinderGeometry(1.10, 1.75, 1.35, 7), mudStoneMat);
    mound.position.y = 0.68;
    cairn.add(mound);

    for (let r = -1; r <= 1; r++) {
      const rib = new THREE.Mesh(new THREE.CylinderGeometry(0.20, 0.34, 4.6 + (r === 0 ? 1.2 : 0), 6), boneMat);
      rib.position.set(r * 0.72, 3.1, -0.15);
      rib.rotation.z = r * 0.24;
      rib.rotation.x = 0.26;
      cairn.add(rib);
    }
    abyssGroup.add(cairn);

    const wx = Math.cos(a) * 16.5;
    const wz = Math.sin(a) * 16.5;
    const orb = new THREE.Mesh(new THREE.OctahedronGeometry(0.36, 1), wispCoreMat);
    orb.position.set(wx, 2.25, wz);
    const halo = new THREE.Mesh(
      new THREE.SphereGeometry(0.72, 8, 8),
      new THREE.MeshBasicMaterial({
        color: 0x94a3b8,
        transparent: true,
        opacity: 0.24,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      })
    );
    halo.position.set(wx, 2.25, wz);
    abyssGroup.add(orb, halo);
    abyssWisps.push({ orb, halo, baseY: 2.25, phase: i * 0.8 });
  }

  // Colossal Northern Fossil Ribcage & Skull Arch (z = -19.2)
  const boneArch = new THREE.Group();
  boneArch.position.set(0, 0, -19.2);
  const tuskL = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 1.45, 9.2, 7), boneMat);
  tuskL.position.set(-4.5, 4.4, 0);
  tuskL.rotation.z = -0.24;
  const tuskR = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 1.45, 9.2, 7), boneMat);
  tuskR.position.set(4.5, 4.4, 0);
  tuskR.rotation.z = 0.24;
  const skullDome = new THREE.Mesh(new THREE.DodecahedronGeometry(2.6, 1), boneMat);
  skullDome.position.set(0, 9.4, 0.2);
  skullDome.scale.set(1.25, 0.95, 0.92);
  const eyeL = new THREE.Mesh(new THREE.SphereGeometry(0.42, 8, 8), new THREE.MeshBasicMaterial({ color: 0xf97316 }));
  eyeL.position.set(-0.92, 9.2, 2.15);
  const eyeR = new THREE.Mesh(new THREE.SphereGeometry(0.42, 8, 8), new THREE.MeshBasicMaterial({ color: 0xf97316 }));
  eyeR.position.set(0.92, 9.2, 2.15);
  const abyssCore = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.95, 0),
    new THREE.MeshBasicMaterial({ color: 0xfbbf24 })
  );
  abyssCore.position.set(0, 5.8, 0.6);
  boneArch.add(tuskL, tuskR, skullDome, eyeL, eyeR, abyssCore);
  abyssGroup.add(boneArch);

  // Drifting Bone-Ash Spores
  const ashCount = 40;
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
    ashSeeds.push({ x0, y0, z0, spd: 0.42 + Math.random() * 0.48, ph: Math.random() * Math.PI * 2 });
  }
  const ashGeo = new THREE.BufferGeometry();
  ashGeo.setAttribute('position', new THREE.BufferAttribute(ashPos, 3));
  abyssGroup.add(new THREE.Points(
    ashGeo,
    new THREE.PointsMaterial({
      color: 0xe2e8f0,
      size: 0.22,
      transparent: true,
      opacity: 0.68,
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
      furnaceGroup.visible = activeVariant === 'dungeon';
      abyssGroup.visible = activeVariant === 'boss';
    },
    update(timeSec) {
      if (!root.visible) return;
      if (activeVariant === 'dungeon') {
        for (let i = 0; i < furnaceBraziers.length; i++) {
          const fb = furnaceBraziers[i];
          const bob = Math.sin(timeSec * 3.1 + fb.phase) * 0.08;
          fb.flame.position.y = fb.baseY + bob;
          fb.halo.position.y = fb.baseY + bob;
          fb.flame.rotation.y = timeSec * 1.4 + fb.phase;
          fb.halo.scale.setScalar(0.92 + Math.sin(timeSec * 4.5 + fb.phase) * 0.12);
        }
        const arr = emberGeo.attributes.position.array;
        for (let i = 0; i < emberCount; i++) {
          const s = emberSeeds[i];
          const ny = (s.y0 + timeSec * s.spd) % 5.4;
          arr[i * 3] = s.x0 + Math.sin(timeSec * 1.15 + s.ph) * 0.68;
          arr[i * 3 + 1] = 0.4 + ny;
          arr[i * 3 + 2] = s.z0 + Math.cos(timeSec * 1.05 + s.ph) * 0.68;
        }
        emberGeo.attributes.position.needsUpdate = true;
      } else {
        for (let i = 0; i < abyssWisps.length; i++) {
          const aw = abyssWisps[i];
          const bob = Math.sin(timeSec * 2.1 + aw.phase) * 0.14;
          aw.orb.position.y = aw.baseY + bob;
          aw.halo.position.y = aw.baseY + bob;
          aw.orb.rotation.y = timeSec * 1.0 + aw.phase;
        }
        abyssCore.rotation.y = timeSec * 0.95;
        abyssCore.position.y = 5.8 + Math.sin(timeSec * 2.2) * 0.20;
        const arr = ashGeo.attributes.position.array;
        for (let i = 0; i < ashCount; i++) {
          const s = ashSeeds[i];
          const ny = (s.y0 + timeSec * s.spd) % 5.4;
          arr[i * 3] = s.x0 + Math.sin(timeSec * 0.90 + s.ph) * 0.62;
          arr[i * 3 + 1] = 0.4 + ny;
          arr[i * 3 + 2] = s.z0 + Math.cos(timeSec * 0.85 + s.ph) * 0.62;
        }
        ashGeo.attributes.position.needsUpdate = true;
      }
    }
  };
}
