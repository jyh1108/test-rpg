import * as THREE from 'three';

export function createHeroMesh(classId, tierGlowColor = 0x38bdf8, isAlly = false) {
  const group = new THREE.Group();

  const bodyColors = {
    swordsman: 0x1e293b,
    dualblade: 0x111827,
    paladin: 0xe2e8f0,
    mage: 0x064e3b
  };
  const accentColors = {
    swordsman: 0x38bdf8,
    dualblade: 0xa855f7,
    paladin: 0xf59e0b,
    mage: 0x10b981
  };

  const armorMat = new THREE.MeshStandardMaterial({
    color: isAlly ? 0x334155 : (bodyColors[classId] || 0x1e293b),
    roughness: 0.4,
    metalness: 0.5
  });
  const accentMat = new THREE.MeshStandardMaterial({
    color: accentColors[classId] || 0x38bdf8,
    emissive: accentColors[classId] || 0x38bdf8,
    emissiveIntensity: 0.35
  });

  // Coat / Torso
  const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.48, 1.15, 8), armorMat);
  torso.position.y = 0.72;
  torso.castShadow = true;
  group.add(torso);

  // Trim
  const trim = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.14, 0.45), accentMat);
  trim.position.y = 1.05;
  group.add(trim);

  // Head
  const head = new THREE.Mesh(
    new THREE.SphereGeometry(0.28, 12, 12),
    new THREE.MeshStandardMaterial({ color: 0xfde68a, roughness: 0.6 })
  );
  head.position.y = 1.52;
  group.add(head);

  // Hair / Hood
  const hair = new THREE.Mesh(
    new THREE.SphereGeometry(0.30, 12, 12, 0, Math.PI * 2, 0, Math.PI * 0.6),
    new THREE.MeshStandardMaterial({ color: classId === 'paladin' ? 0xfbbf24 : 0x0f172a })
  );
  hair.position.y = 1.56;
  group.add(hair);

  // Weapon Pivot
  const weaponPivot = new THREE.Group();
  weaponPivot.position.set(0.45, 0.95, 0.15);
  group.add(weaponPivot);

  const bladeMat = new THREE.MeshStandardMaterial({
    color: 0xf8fafc,
    emissive: tierGlowColor,
    emissiveIntensity: 0.7,
    metalness: 0.8,
    roughness: 0.2
  });

  if (classId === 'swordsman') {
    const blade = new THREE.Mesh(new THREE.BoxGeometry(0.1, 1.35, 0.18), bladeMat);
    blade.position.set(0, 0.45, 0.35);
    blade.rotation.x = Math.PI * 0.28;
    weaponPivot.add(blade);
  } else if (classId === 'dualblade') {
    const bladeR = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.25, 0.15), bladeMat);
    bladeR.position.set(0, 0.4, 0.35);
    bladeR.rotation.x = Math.PI * 0.28;
    weaponPivot.add(bladeR);

    const bladeL = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.25, 0.15), bladeMat);
    bladeL.position.set(-0.9, 0.4, 0.35);
    bladeL.rotation.x = Math.PI * 0.28;
    weaponPivot.add(bladeL);
  } else if (classId === 'paladin') {
    const sword = new THREE.Mesh(new THREE.BoxGeometry(0.1, 1.15, 0.16), bladeMat);
    sword.position.set(0, 0.35, 0.3);
    sword.rotation.x = Math.PI * 0.25;
    weaponPivot.add(sword);

    const shield = new THREE.Mesh(
      new THREE.BoxGeometry(0.14, 0.95, 0.7),
      new THREE.MeshStandardMaterial({ color: 0xf59e0b, metalness: 0.7, roughness: 0.25 })
    );
    shield.position.set(-0.88, 0.05, 0.35);
    weaponPivot.add(shield);
  } else if (classId === 'mage') {
    const staff = new THREE.Mesh(
      new THREE.CylinderGeometry(0.05, 0.05, 1.65, 8),
      new THREE.MeshStandardMaterial({ color: 0x78350f })
    );
    staff.position.set(0, 0.35, 0.25);
    staff.rotation.x = Math.PI * 0.18;
    weaponPivot.add(staff);

    const orb = new THREE.Mesh(new THREE.OctahedronGeometry(0.22), bladeMat);
    orb.position.set(0, 1.15, 0.5);
    weaponPivot.add(orb);
  }

  // Ground Ring
  const ring = new THREE.Mesh(
    new THREE.RingGeometry(0.52, 0.64, 24),
    new THREE.MeshBasicMaterial({
      color: isAlly ? 0x22c55e : accentColors[classId],
      side: THREE.DoubleSide
    })
  );
  ring.rotation.x = -Math.PI / 2;
  ring.position.y = 0.03;
  group.add(ring);

  group.userData.weaponPivot = weaponPivot;
  return group;
}

export function createBossMesh(floorNum) {
  const group = new THREE.Group();

  if (floorNum === 1) {
    // 1F: Illfang the Kobold Lord
    const body = new THREE.Mesh(
      new THREE.CylinderGeometry(0.85, 1.1, 2.3, 10),
      new THREE.MeshStandardMaterial({ color: 0x374151, metalness: 0.6, roughness: 0.35 })
    );
    body.position.y = 1.25;
    group.add(body);

    const cape = new THREE.Mesh(
      new THREE.ConeGeometry(1.35, 2.2, 8, 1, true),
      new THREE.MeshStandardMaterial({ color: 0x991b1b, side: THREE.DoubleSide })
    );
    cape.position.set(0, 1.2, -0.25);
    group.add(cape);

    const head = new THREE.Mesh(
      new THREE.ConeGeometry(0.65, 1.1, 6),
      new THREE.MeshStandardMaterial({ color: 0x4b5563, metalness: 0.7 })
    );
    head.position.set(0, 2.65, 0.15);
    head.rotation.x = Math.PI * 0.35;
    group.add(head);

    const talwar = new THREE.Mesh(
      new THREE.BoxGeometry(0.18, 2.8, 0.45),
      new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0x991b1b, emissiveIntensity: 0.6 })
    );
    talwar.position.set(1.25, 1.6, 0.6);
    talwar.rotation.z = -0.35;
    group.add(talwar);
  } else if (floorNum === 2) {
    // 2F: Asterius Iron Juggernaut
    const torso = new THREE.Mesh(
      new THREE.BoxGeometry(2.2, 2.4, 1.6),
      new THREE.MeshStandardMaterial({ color: 0x44403c, metalness: 0.8, roughness: 0.3 })
    );
    torso.position.y = 1.4;
    group.add(torso);

    const core = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.55),
      new THREE.MeshStandardMaterial({ color: 0xfbbf24, emissive: 0xf97316, emissiveIntensity: 1.2 })
    );
    core.position.set(0, 1.5, 0.82);
    group.add(core);

    [-1.45, 1.45].forEach((x) => {
      const pauldron = new THREE.Mesh(
        new THREE.DodecahedronGeometry(0.75),
        new THREE.MeshStandardMaterial({ color: 0x57534e, metalness: 0.75 })
      );
      pauldron.position.set(x, 2.2, 0);
      group.add(pauldron);
    });
  } else if (floorNum === 3) {
    // 3F: Venom Hydra Matriarch (3 Heads)
    const base = new THREE.Mesh(
      new THREE.CylinderGeometry(1.1, 1.5, 1.6, 12),
      new THREE.MeshStandardMaterial({ color: 0x065f46, roughness: 0.4 })
    );
    base.position.y = 0.8;
    group.add(base);

    const offsets = [
      { x: 0, y: 2.8, z: 0.3, s: 0.62 },
      { x: -1.15, y: 2.25, z: 0.45, s: 0.45 },
      { x: 1.15, y: 2.25, z: 0.45, s: 0.45 }
    ];
    offsets.forEach((o) => {
      const neck = new THREE.Mesh(
        new THREE.CylinderGeometry(0.25, 0.38, 1.6, 8),
        new THREE.MeshStandardMaterial({ color: 0x10b981 })
      );
      neck.position.set(o.x * 0.6, o.y - 0.7, 0.15);
      neck.rotation.z = -o.x * 0.35;
      group.add(neck);

      const head = new THREE.Mesh(
        new THREE.ConeGeometry(o.s, o.s * 2.1, 6),
        new THREE.MeshStandardMaterial({ color: 0xa855f7, emissive: 0x6b21a8, emissiveIntensity: 0.6 })
      );
      head.position.set(o.x, o.y, o.z);
      head.rotation.x = Math.PI * 0.45;
      group.add(head);
    });
  } else if (floorNum === 4) {
    // 4F: Ifrit Crimson Seraph (4 Blazing Wings)
    const body = new THREE.Mesh(
      new THREE.ConeGeometry(0.95, 2.7, 8),
      new THREE.MeshStandardMaterial({ color: 0x7f1d1d, metalness: 0.6 })
    );
    body.position.y = 1.5;
    group.add(body);

    const halo = new THREE.Mesh(
      new THREE.TorusGeometry(0.95, 0.08, 8, 24),
      new THREE.MeshBasicMaterial({ color: 0xfbbf24 })
    );
    halo.position.set(0, 2.7, -0.35);
    group.add(halo);

    const wingAngles = [
      [-1.4, 2.3, 0.45],
      [1.4, 2.3, -0.45],
      [-1.3, 1.4, 0.85],
      [1.3, 1.4, -0.85]
    ];
    wingAngles.forEach(([wx, wy, rz]) => {
      const wing = new THREE.Mesh(
        new THREE.BoxGeometry(1.8, 0.45, 0.1),
        new THREE.MeshStandardMaterial({ color: 0xf97316, emissive: 0xea580c, emissiveIntensity: 0.9 })
      );
      wing.position.set(wx, wy, -0.25);
      wing.rotation.z = rz;
      group.add(wing);
    });
  } else {
    // 5F: Glacies Frost Emperor
    const robe = new THREE.Mesh(
      new THREE.ConeGeometry(1.2, 3.0, 10),
      new THREE.MeshStandardMaterial({ color: 0x1e3a8a, metalness: 0.5, roughness: 0.25 })
    );
    robe.position.y = 1.55;
    group.add(robe);

    const crown = new THREE.Mesh(
      new THREE.CylinderGeometry(0.55, 0.42, 0.65, 6),
      new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0284c7, emissiveIntensity: 0.9 })
    );
    crown.position.y = 3.15;
    group.add(crown);

    for (let i = 0; i < 6; i++) {
      const ang = (i / 6) * Math.PI * 2;
      const crystal = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.32),
        new THREE.MeshStandardMaterial({ color: 0xbae6fd, emissive: 0x38bdf8, emissiveIntensity: 0.8 })
      );
      crystal.position.set(Math.cos(ang) * 1.45, 2.2, Math.sin(ang) * 1.45);
      group.add(crystal);
    }
  }

  // Boss Danger Ring
  const dangerRing = new THREE.Mesh(
    new THREE.RingGeometry(1.4, 1.65, 32),
    new THREE.MeshBasicMaterial({ color: 0xf43f5e, side: THREE.DoubleSide })
  );
  dangerRing.rotation.x = -Math.PI / 2;
  dangerRing.position.y = 0.04;
  group.add(dangerRing);

  return group;
}

export function createTotemMesh() {
  const group = new THREE.Group();
  const pillar = new THREE.Mesh(
    new THREE.CylinderGeometry(0.45, 0.6, 2.1, 6),
    new THREE.MeshStandardMaterial({ color: 0x581c87, emissive: 0x9333ea, emissiveIntensity: 0.7 })
  );
  pillar.position.y = 1.05;
  group.add(pillar);

  const ring = new THREE.Mesh(
    new THREE.RingGeometry(0.8, 1.0, 20),
    new THREE.MeshBasicMaterial({ color: 0xc084fc, side: THREE.DoubleSide })
  );
  ring.rotation.x = -Math.PI / 2;
  ring.position.y = 0.04;
  group.add(ring);
  return group;
}
