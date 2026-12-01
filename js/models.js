import * as THREE from 'three';
import { WEAPON_TYPES } from './data.js';

export function createHeroMesh(weaponTypeId, glowColor = 0x38bdf8, isAlly = false) {
  const group = new THREE.Group();
  const wData = WEAPON_TYPES[weaponTypeId] || WEAPON_TYPES.sword_shield;
  const arch = wData.archetype || 'warrior';

  const bodyColors = { warrior: 0x1e293b, ranger: 0x064e3b, mage: 0x311042, assassin: 0x090d16 };
  const accentColors = { warrior: 0x38bdf8, ranger: 0x22c55e, mage: 0xf59e0b, assassin: 0xa855f7 };

  const armorMat = new THREE.MeshStandardMaterial({
    color: isAlly ? 0x334155 : (bodyColors[arch] || 0x1e293b),
    roughness: 0.4, metalness: 0.5
  });
  const accentMat = new THREE.MeshStandardMaterial({
    color: accentColors[arch] || 0x38bdf8,
    emissive: accentColors[arch] || 0x38bdf8,
    emissiveIntensity: 0.45
  });

  const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.48, 1.15, 8), armorMat);
  torso.position.y = 0.72; group.add(torso);

  const trim = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.14, 0.45), accentMat);
  trim.position.y = 1.05; group.add(trim);

  const cloak = new THREE.Mesh(
    new THREE.BoxGeometry(0.62, 0.95, 0.08),
    new THREE.MeshStandardMaterial({ color: isAlly ? 0x1e293b : accentColors[arch], roughness: 0.7 })
  );
  cloak.position.set(0, 0.78, -0.34); cloak.rotation.x = 0.14; group.add(cloak);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.28, 12, 12), new THREE.MeshStandardMaterial({ color: 0xfde68a, roughness: 0.6 }));
  head.position.y = 1.52; group.add(head);

  const hair = new THREE.Mesh(
    new THREE.SphereGeometry(0.31, 12, 12, 0, Math.PI * 2, 0, Math.PI * 0.62),
    new THREE.MeshStandardMaterial({ color: arch === 'assassin' ? 0x1e1b4b : 0x0f172a })
  );
  hair.position.y = 1.56; group.add(hair);

  const weaponPivot = new THREE.Group();
  weaponPivot.position.set(0.45, 0.95, 0.15);
  group.add(weaponPivot);

  const bladeMat = new THREE.MeshStandardMaterial({
    color: 0xf8fafc, emissive: glowColor, emissiveIntensity: 0.75, metalness: 0.85, roughness: 0.2
  });

  if (weaponTypeId === 'sword_shield') {
    const sword = new THREE.Mesh(new THREE.BoxGeometry(0.1, 1.25, 0.17), bladeMat);
    sword.position.set(0, 0.4, 0.32); sword.rotation.x = Math.PI * 0.26; weaponPivot.add(sword);
    const shield = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.98, 0.72), new THREE.MeshStandardMaterial({ color: 0xf59e0b, metalness: 0.75, roughness: 0.25 }));
    shield.position.set(-0.9, 0.05, 0.35); weaponPivot.add(shield);
  } else if (weaponTypeId === 'dual_blade') {
    const bladeR = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.28, 0.15), bladeMat);
    bladeR.position.set(0, 0.42, 0.35); bladeR.rotation.x = Math.PI * 0.28; weaponPivot.add(bladeR);
    const bladeL = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.28, 0.15), bladeMat);
    bladeL.position.set(-0.9, 0.42, 0.35); bladeL.rotation.x = Math.PI * 0.28; weaponPivot.add(bladeL);
  } else if (weaponTypeId === 'battle_axe') {
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 1.85, 8), new THREE.MeshStandardMaterial({ color: 0x78350f }));
    shaft.position.set(-0.15, 0.45, 0.35); shaft.rotation.x = Math.PI * 0.28; weaponPivot.add(shaft);
    const axeHead = new THREE.Mesh(new THREE.BoxGeometry(0.78, 0.48, 0.12), bladeMat);
    axeHead.position.set(-0.15, 1.05, 0.85); axeHead.rotation.x = Math.PI * 0.28; weaponPivot.add(axeHead);
  } else if (weaponTypeId === 'longbow') {
    const bow = new THREE.Mesh(new THREE.TorusGeometry(0.65, 0.045, 8, 20, Math.PI), new THREE.MeshStandardMaterial({ color: 0x22c55e, emissive: glowColor, emissiveIntensity: 0.5 }));
    bow.position.set(-0.45, 0.1, 0.45); bow.rotation.y = Math.PI / 2; weaponPivot.add(bow);
  } else if (weaponTypeId === 'crossbow') {
    const body = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.14, 0.85), new THREE.MeshStandardMaterial({ color: 0x475569, metalness: 0.7 }));
    body.position.set(-0.2, 0.05, 0.45); weaponPivot.add(body);
    const prod = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.08, 0.12), bladeMat);
    prod.position.set(-0.2, 0.05, 0.78); weaponPivot.add(prod);
  } else if (weaponTypeId === 'fire_staff') {
    const staff = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 1.75, 8), new THREE.MeshStandardMaterial({ color: 0x7f1d1d }));
    staff.position.set(0, 0.35, 0.25); staff.rotation.x = Math.PI * 0.18; weaponPivot.add(staff);
    const fireOrb = new THREE.Mesh(new THREE.OctahedronGeometry(0.24), new THREE.MeshStandardMaterial({ color: 0xfbbf24, emissive: glowColor, emissiveIntensity: 1.1 }));
    fireOrb.position.set(0, 1.2, 0.52); weaponPivot.add(fireOrb);
  } else if (weaponTypeId === 'grimoire') {
    const tome = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.55, 0.12), new THREE.MeshStandardMaterial({ color: 0x0284c7, emissive: glowColor, emissiveIntensity: 0.75 }));
    tome.position.set(0.1, 0.35, 0.55); tome.rotation.x = -0.45; weaponPivot.add(tome);
  } else if (weaponTypeId === 'twin_daggers') {
    const dagR = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.72, 4), bladeMat);
    dagR.position.set(0, 0.15, 0.38); dagR.rotation.x = Math.PI * 0.48; weaponPivot.add(dagR);
    const dagL = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.72, 4), bladeMat);
    dagL.position.set(-0.9, 0.15, 0.38); dagL.rotation.x = Math.PI * 0.48; weaponPivot.add(dagL);
  } else if (weaponTypeId === 'shadow_kunai') {
    [-0.18, 0, 0.18].forEach((ox, idx) => {
      const kunai = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.58, 4), bladeMat);
      kunai.position.set(ox, 0.25 + (idx === 1 ? 0.12 : 0), 0.5); kunai.rotation.x = Math.PI * 0.5; weaponPivot.add(kunai);
    });
  }

  const ring = new THREE.Mesh(
    new THREE.RingGeometry(0.52, 0.64, 24),
    new THREE.MeshBasicMaterial({ color: isAlly ? 0x22c55e : glowColor, side: THREE.DoubleSide })
  );
  ring.rotation.x = -Math.PI / 2; ring.position.y = 0.03; group.add(ring);

  group.userData.weaponPivot = weaponPivot;
  return group;
}

// NEW: Dungeon Trash Mob & Mid-Boss 3D Mesh
export function createMobMesh(floorNum, isMidBoss = false) {
  const group = new THREE.Group();
  const palette = {
    1: { main: 0x64748b, accent: 0xef4444 },
    2: { main: 0x57534e, accent: 0xf59e0b },
    3: { main: 0x065f46, accent: 0xc084fc },
    4: { main: 0x7f1d1d, accent: 0xf97316 },
    5: { main: 0x1e3a8a, accent: 0x38bdf8 }
  }[floorNum] || { main: 0x64748b, accent: 0xef4444 };

  const scale = isMidBoss ? 1.55 : 0.88;

  const body = new THREE.Mesh(
    new THREE.CylinderGeometry(0.42 * scale, 0.54 * scale, 1.2 * scale, 8),
    new THREE.MeshStandardMaterial({ color: palette.main, metalness: 0.45, roughness: 0.45 })
  );
  body.position.y = 0.65 * scale;
  group.add(body);

  const head = new THREE.Mesh(
    isMidBoss ? new THREE.OctahedronGeometry(0.44 * scale) : new THREE.DodecahedronGeometry(0.36 * scale),
    new THREE.MeshStandardMaterial({
      color: isMidBoss ? palette.accent : 0x334155,
      emissive: palette.accent,
      emissiveIntensity: isMidBoss ? 0.65 : 0.25
    })
  );
  head.position.y = 1.45 * scale;
  group.add(head);

  const weapon = new THREE.Mesh(
    new THREE.BoxGeometry(0.14 * scale, 1.15 * scale, 0.22 * scale),
    new THREE.MeshStandardMaterial({ color: palette.accent, emissive: palette.accent, emissiveIntensity: 0.55 })
  );
  weapon.position.set(0.62 * scale, 0.9 * scale, 0.35 * scale);
  weapon.rotation.x = 0.45;
  group.add(weapon);

  if (isMidBoss) {
    const crown = new THREE.Mesh(
      new THREE.TorusGeometry(0.45 * scale, 0.06 * scale, 8, 16),
      new THREE.MeshBasicMaterial({ color: 0xfbbf24 })
    );
    crown.rotation.x = Math.PI / 2;
    crown.position.y = 1.95 * scale;
    group.add(crown);
  }

  const ring = new THREE.Mesh(
    new THREE.RingGeometry(0.6 * scale, 0.74 * scale, 24),
    new THREE.MeshBasicMaterial({ color: isMidBoss ? 0xf59e0b : 0xef4444, side: THREE.DoubleSide })
  );
  ring.rotation.x = -Math.PI / 2;
  ring.position.y = 0.03;
  group.add(ring);

  return group;
}

export function createBossMesh(floorNum) {
  const group = new THREE.Group();
  if (floorNum === 1) {
    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 1.1, 2.3, 10), new THREE.MeshStandardMaterial({ color: 0x374151, metalness: 0.6, roughness: 0.35 }));
    body.position.y = 1.25; group.add(body);
    const cape = new THREE.Mesh(new THREE.ConeGeometry(1.35, 2.2, 8, 1, true), new THREE.MeshStandardMaterial({ color: 0x991b1b, side: THREE.DoubleSide }));
    cape.position.set(0, 1.2, -0.25); group.add(cape);
    const head = new THREE.Mesh(new THREE.ConeGeometry(0.65, 1.1, 6), new THREE.MeshStandardMaterial({ color: 0x4b5563, metalness: 0.7 }));
    head.position.set(0, 2.65, 0.15); head.rotation.x = Math.PI * 0.35; group.add(head);
    const talwar = new THREE.Mesh(new THREE.BoxGeometry(0.18, 2.8, 0.45), new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0x991b1b, emissiveIntensity: 0.6 }));
    talwar.position.set(1.25, 1.6, 0.6); talwar.rotation.z = -0.35; group.add(talwar);
  } else if (floorNum === 2) {
    const torso = new THREE.Mesh(new THREE.BoxGeometry(2.2, 2.4, 1.6), new THREE.MeshStandardMaterial({ color: 0x44403c, metalness: 0.8, roughness: 0.3 }));
    torso.position.y = 1.4; group.add(torso);
    const core = new THREE.Mesh(new THREE.OctahedronGeometry(0.55), new THREE.MeshStandardMaterial({ color: 0xfbbf24, emissive: 0xf97316, emissiveIntensity: 1.2 }));
    core.position.set(0, 1.5, 0.82); group.add(core);
    [-1.45, 1.45].forEach((x) => {
      const pauldron = new THREE.Mesh(new THREE.DodecahedronGeometry(0.75), new THREE.MeshStandardMaterial({ color: 0x57534e, metalness: 0.75 }));
      pauldron.position.set(x, 2.2, 0); group.add(pauldron);
    });
  } else if (floorNum === 3) {
    const base = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.5, 1.6, 12), new THREE.MeshStandardMaterial({ color: 0x065f46, roughness: 0.4 }));
    base.position.y = 0.8; group.add(base);
    [{ x: 0, y: 2.8, z: 0.3, s: 0.62 }, { x: -1.15, y: 2.25, z: 0.45, s: 0.45 }, { x: 1.15, y: 2.25, z: 0.45, s: 0.45 }].forEach((o) => {
      const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.38, 1.6, 8), new THREE.MeshStandardMaterial({ color: 0x10b981 }));
      neck.position.set(o.x * 0.6, o.y - 0.7, 0.15); neck.rotation.z = -o.x * 0.35; group.add(neck);
      const head = new THREE.Mesh(new THREE.ConeGeometry(o.s, o.s * 2.1, 6), new THREE.MeshStandardMaterial({ color: 0xa855f7, emissive: 0x6b21a8, emissiveIntensity: 0.6 }));
      head.position.set(o.x, o.y, o.z); head.rotation.x = Math.PI * 0.45; group.add(head);
    });
  } else if (floorNum === 4) {
    const body = new THREE.Mesh(new THREE.ConeGeometry(0.95, 2.7, 8), new THREE.MeshStandardMaterial({ color: 0x7f1d1d, metalness: 0.6 }));
    body.position.y = 1.5; group.add(body);
    const halo = new THREE.Mesh(new THREE.TorusGeometry(0.95, 0.08, 8, 24), new THREE.MeshBasicMaterial({ color: 0xfbbf24 }));
    halo.position.set(0, 2.7, -0.35); group.add(halo);
    [[-1.4, 2.3, 0.45], [1.4, 2.3, -0.45], [-1.3, 1.4, 0.85], [1.3, 1.4, -0.85]].forEach(([wx, wy, rz]) => {
      const wing = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.45, 0.1), new THREE.MeshStandardMaterial({ color: 0xf97316, emissive: 0xea580c, emissiveIntensity: 0.9 }));
      wing.position.set(wx, wy, -0.25); wing.rotation.z = rz; group.add(wing);
    });
  } else {
    const robe = new THREE.Mesh(new THREE.ConeGeometry(1.2, 3.0, 10), new THREE.MeshStandardMaterial({ color: 0x1e3a8a, metalness: 0.5, roughness: 0.25 }));
    robe.position.y = 1.55; group.add(robe);
    const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.42, 0.65, 6), new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0284c7, emissiveIntensity: 0.9 }));
    crown.position.y = 3.15; group.add(crown);
    for (let i = 0; i < 6; i++) {
      const ang = (i / 6) * Math.PI * 2;
      const crystal = new THREE.Mesh(new THREE.OctahedronGeometry(0.32), new THREE.MeshStandardMaterial({ color: 0xbae6fd, emissive: 0x38bdf8, emissiveIntensity: 0.8 }));
      crystal.position.set(Math.cos(ang) * 1.45, 2.2, Math.sin(ang) * 1.45); group.add(crystal);
    }
  }
  const dangerRing = new THREE.Mesh(new THREE.RingGeometry(1.4, 1.65, 32), new THREE.MeshBasicMaterial({ color: 0xf43f5e, side: THREE.DoubleSide }));
  dangerRing.rotation.x = -Math.PI / 2; dangerRing.position.y = 0.04; group.add(dangerRing);
  return group;
}

export function createTotemMesh() {
  const group = new THREE.Group();
  const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.6, 2.1, 6), new THREE.MeshStandardMaterial({ color: 0x581c87, emissive: 0x9333ea, emissiveIntensity: 0.7 }));
  pillar.position.y = 1.05; group.add(pillar);
  const ring = new THREE.Mesh(new THREE.RingGeometry(0.8, 1.0, 20), new THREE.MeshBasicMaterial({ color: 0xc084fc, side: THREE.DoubleSide }));
  ring.rotation.x = -Math.PI / 2; ring.position.y = 0.04; group.add(ring);
  return group;
}
