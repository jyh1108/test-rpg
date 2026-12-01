import * as THREE from 'three';

function createStonePlazaTexture() {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');

  ctx.fillStyle = '#8b95a5';
  ctx.fillRect(0, 0, 512, 512);

  const cols = 8;
  const rows = 8;
  const tw = 512 / cols;
  const th = 512 / rows;

  for (let r = 0; r < rows; r++) {
    const offset = (r % 2) * (tw * 0.5);
    for (let col = -1; col <= cols; col++) {
      const x = col * tw + offset;
      const y = r * th;
      const shade = 152 + ((r * 17 + col * 31) % 26) - 13;
      const warm = ((r * 7 + col * 13) % 9) - 4;
      ctx.fillStyle = `rgb(${shade + warm + 6}, ${shade + warm + 4}, ${shade + 8})`;
      ctx.fillRect(x + 2, y + 2, tw - 4, th - 4);

      // Subtle bevel highlight
      ctx.fillStyle = 'rgba(255,255,255,0.12)';
      ctx.fillRect(x + 2, y + 2, tw - 4, 3);
      ctx.fillStyle = 'rgba(15,23,42,0.16)';
      ctx.fillRect(x + 2, y + th - 5, tw - 4, 3);
    }
  }

  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(9, 9);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createAwningTexture(colorA = '#1d4ed8', colorB = '#f8fafc') {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 128;
  const ctx = c.getContext('2d');
  const stripes = 8;
  const w = 256 / stripes;
  for (let i = 0; i < stripes; i++) {
    ctx.fillStyle = i % 2 === 0 ? colorA : colorB;
    ctx.fillRect(i * w, 0, w, 128);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createNpcMesh({ tunicColor = 0x334155, apronColor = null, hairColor = 0x3f2314, hatColor = null }) {
  const g = new THREE.Group();

  // Legs
  const legMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.85 });
  [-0.14, 0.14].forEach((lx) => {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.45, 0.18), legMat);
    leg.position.set(lx, 0.225, 0);
    g.add(leg);
  });

  // Torso
  const torso = new THREE.Mesh(
    new THREE.BoxGeometry(0.56, 0.68, 0.34),
    new THREE.MeshStandardMaterial({ color: tunicColor, roughness: 0.75 })
  );
  torso.position.y = 0.78;
  g.add(torso);

  if (apronColor !== null) {
    const apron = new THREE.Mesh(
      new THREE.BoxGeometry(0.46, 0.56, 0.06),
      new THREE.MeshStandardMaterial({ color: apronColor, roughness: 0.8 })
    );
    apron.position.set(0, 0.72, 0.18);
    g.add(apron);
  }

  // Arms
  const armMat = new THREE.MeshStandardMaterial({ color: tunicColor, roughness: 0.75 });
  [-0.37, 0.37].forEach((ax) => {
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.52, 0.16), armMat);
    arm.position.set(ax, 0.78, 0);
    g.add(arm);
  });

  // Head
  const head = new THREE.Mesh(
    new THREE.SphereGeometry(0.26, 14, 14),
    new THREE.MeshStandardMaterial({ color: 0xfde2c4, roughness: 0.65 })
  );
  head.position.y = 1.36;
  g.add(head);

  // Hair cap
  const hair = new THREE.Mesh(
    new THREE.SphereGeometry(0.275, 14, 12, 0, Math.PI * 2, 0, Math.PI * 0.58),
    new THREE.MeshStandardMaterial({ color: hairColor, roughness: 0.85 })
  );
  hair.position.y = 1.39;
  g.add(hair);

  // Eyes
  const eyeMat = new THREE.MeshBasicMaterial({ color: 0x0f172a });
  [-0.09, 0.09].forEach((ex) => {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.032, 8, 8), eyeMat);
    eye.position.set(ex, 1.35, 0.23);
    g.add(eye);
  });

  if (hatColor !== null) {
    const hat = new THREE.Mesh(
      new THREE.ConeGeometry(0.32, 0.38, 12),
      new THREE.MeshStandardMaterial({ color: hatColor, roughness: 0.6 })
    );
    hat.position.y = 1.72;
    g.add(hat);
  }

  return g;
}

function createInteractRing(x, z, radius = 1.45, color = 0xfbbf24) {
  const ringGroup = new THREE.Group();
  ringGroup.position.set(x, 0.05, z);

  const outer = new THREE.Mesh(
    new THREE.RingGeometry(radius - 0.14, radius, 36),
    new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.82, side: THREE.DoubleSide })
  );
  outer.rotation.x = -Math.PI / 2;
  ringGroup.add(outer);

  const inner = new THREE.Mesh(
    new THREE.CircleGeometry(radius - 0.15, 32),
    new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.14, side: THREE.DoubleSide })
  );
  inner.rotation.x = -Math.PI / 2;
  ringGroup.add(inner);

  ringGroup.userData = { outer, inner, baseColor: color };
  return ringGroup;
}

function createTree(x, z, scale = 1) {
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  g.scale.setScalar(scale);

  const trunk = new THREE.Mesh(
    new THREE.CylinderGeometry(0.22, 0.32, 1.7, 8),
    new THREE.MeshStandardMaterial({ color: 0x6b4226, roughness: 0.9 })
  );
  trunk.position.y = 0.85;
  g.add(trunk);

  const foliageColors = [0x2f855a, 0x38a169, 0x276749];
  const tiers = [
    { y: 2.0, r: 1.25 },
    { y: 2.85, r: 1.0 },
    { y: 3.55, r: 0.68 }
  ];
  tiers.forEach((t, idx) => {
    const crown = new THREE.Mesh(
      new THREE.DodecahedronGeometry(t.r, 1),
      new THREE.MeshStandardMaterial({ color: foliageColors[idx % foliageColors.length], roughness: 0.82 })
    );
    crown.position.y = t.y;
    g.add(crown);
  });
  return g;
}

function createLampPost(x, z) {
  const g = new THREE.Group();
  g.position.set(x, 0, z);

  const base = new THREE.Mesh(
    new THREE.CylinderGeometry(0.22, 0.3, 0.45, 8),
    new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.7 })
  );
  base.position.y = 0.225;
  g.add(base);

  const pole = new THREE.Mesh(
    new THREE.CylinderGeometry(0.08, 0.11, 3.1, 8),
    new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.4, roughness: 0.5 })
  );
  pole.position.y = 1.9;
  g.add(pole);

  const lantern = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.26, 0),
    new THREE.MeshBasicMaterial({ color: 0xfde68a })
  );
  lantern.position.y = 3.55;
  g.add(lantern);

  const cap = new THREE.Mesh(
    new THREE.ConeGeometry(0.32, 0.24, 6),
    new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.6 })
  );
  cap.position.y = 3.88;
  g.add(cap);

  return g;
}

function createBannerPole(x, z, color = 0x2563eb) {
  const g = new THREE.Group();
  g.position.set(x, 0, z);

  const pole = new THREE.Mesh(
    new THREE.CylinderGeometry(0.06, 0.08, 3.8, 8),
    new THREE.MeshStandardMaterial({ color: 0x475569, metalness: 0.5, roughness: 0.4 })
  );
  pole.position.y = 1.9;
  g.add(pole);

  const bar = new THREE.Mesh(
    new THREE.CylinderGeometry(0.04, 0.04, 1.0, 6),
    new THREE.MeshStandardMaterial({ color: 0xd97706, metalness: 0.6, roughness: 0.35 })
  );
  bar.rotation.z = Math.PI / 2;
  bar.position.set(0, 3.5, 0.08);
  g.add(bar);

  const cloth = new THREE.Mesh(
    new THREE.BoxGeometry(0.82, 1.6, 0.05),
    new THREE.MeshStandardMaterial({ color, roughness: 0.7 })
  );
  cloth.position.set(0, 2.68, 0.1);
  g.add(cloth);

  const emblem = new THREE.Mesh(
    new THREE.BoxGeometry(0.14, 0.72, 0.07),
    new THREE.MeshBasicMaterial({ color: 0xe0f2fe })
  );
  emblem.position.set(0, 2.75, 0.11);
  g.add(emblem);

  const emblemH = new THREE.Mesh(
    new THREE.BoxGeometry(0.46, 0.13, 0.07),
    new THREE.MeshBasicMaterial({ color: 0xe0f2fe })
  );
  emblemH.position.set(0, 2.9, 0.11);
  g.add(emblemH);

  return g;
}

export function createTownWorld(scene) {
  const group = new THREE.Group();
  group.visible = false;
  scene.add(group);

  const colliders = []; // { x, z, hw, hd } AABB boxes to prevent clipping into structures
  const npcs = [];
  const stations = [];

  // 1. Cobblestone Plaza Ground
  const stoneTex = createStonePlazaTexture();
  const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(56, 56),
    new THREE.MeshStandardMaterial({ map: stoneTex, roughness: 0.88, metalness: 0.05 })
  );
  ground.rotation.x = -Math.PI / 2;
  group.add(ground);

  // Decorative outer grass beyond the stone walls
  const meadow = new THREE.Mesh(
    new THREE.PlaneGeometry(130, 130),
    new THREE.MeshStandardMaterial({ color: 0x3b7a4b, roughness: 0.95 })
  );
  meadow.rotation.x = -Math.PI / 2;
  meadow.position.y = -0.05;
  group.add(meadow);

  // Central Plaza Circular Stone Trim
  const plazaRing = new THREE.Mesh(
    new THREE.RingGeometry(5.6, 6.2, 48),
    new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.85 })
  );
  plazaRing.rotation.x = -Math.PI / 2;
  plazaRing.position.set(0, 0.015, -1.0);
  group.add(plazaRing);

  // Warm town sunlight + ambient boost (only visible inside group)
  const warmHemi = new THREE.HemisphereLight(0xf0f9ff, 0x64748b, 0.65);
  group.add(warmHemi);

  // 2. Central Landmark: Blue Aincrad Teleport Crystal & Fountain (0, -5.8)
  const fountainGroup = new THREE.Group();
  fountainGroup.position.set(0, 0, -5.8);
  group.add(fountainGroup);

  const basinOuter = new THREE.Mesh(
    new THREE.CylinderGeometry(2.8, 3.1, 0.65, 24),
    new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.78 })
  );
  basinOuter.position.y = 0.325;
  fountainGroup.add(basinOuter);

  const waterMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(2.45, 2.45, 0.56, 24),
    new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      emissive: 0x0284c7,
      emissiveIntensity: 0.45,
      roughness: 0.18,
      metalness: 0.2
    })
  );
  waterMesh.position.y = 0.35;
  fountainGroup.add(waterMesh);

  const pillar = new THREE.Mesh(
    new THREE.CylinderGeometry(0.95, 1.3, 1.9, 12),
    new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.75 })
  );
  pillar.position.y = 1.25;
  fountainGroup.add(pillar);

  const crystal = new THREE.Mesh(
    new THREE.OctahedronGeometry(1.45, 0),
    new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      emissive: 0x0ea5e9,
      emissiveIntensity: 0.85,
      roughness: 0.12,
      metalness: 0.35
    })
  );
  crystal.scale.set(0.72, 1.75, 0.72);
  crystal.position.y = 4.6;
  fountainGroup.add(crystal);

  const crystalOrbit = new THREE.Mesh(
    new THREE.TorusGeometry(2.05, 0.06, 10, 40),
    new THREE.MeshBasicMaterial({ color: 0x7dd3fc, transparent: true, opacity: 0.85 })
  );
  crystalOrbit.rotation.x = Math.PI / 2.2;
  crystalOrbit.position.y = 4.4;
  fountainGroup.add(crystalOrbit);

  const crystalLight = new THREE.PointLight(0x38bdf8, 2.4, 15);
  crystalLight.position.set(0, 4.6, -5.8);
  group.add(crystalLight);

  colliders.push({ x: 0, z: -5.8, hw: 2.9, hd: 2.9 });
  const portalRing = createInteractRing(0, -1.9, 1.6, 0x38bdf8);
  group.add(portalRing);
  stations.push({
    id: 'tower',
    label: '층 공략 게이트',
    icon: '⚔️',
    actionText: '던전 · 보스 출격',
    x: 0,
    z: -1.9,
    labelX: 0,
    labelY: 6.8,
    labelZ: -5.8,
    radius: 2.35,
    ring: portalRing
  });

  // 3. Left Structure: Blacksmith Forge (-10.2, -1.2)
  const forgeGroup = new THREE.Group();
  forgeGroup.position.set(-10.2, 0, -1.2);
  group.add(forgeGroup);

  const forgeWall = new THREE.Mesh(
    new THREE.BoxGeometry(4.4, 3.3, 5.4),
    new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.88 })
  );
  forgeWall.position.set(-0.6, 1.65, 0);
  forgeGroup.add(forgeWall);

  // Terracotta sloped roof
  const forgeRoof = new THREE.Mesh(
    new THREE.BoxGeometry(5.6, 0.45, 6.2),
    new THREE.MeshStandardMaterial({ color: 0xc2410c, roughness: 0.72 })
  );
  forgeRoof.position.set(0.2, 3.65, 0);
  forgeRoof.rotation.z = -0.24;
  forgeGroup.add(forgeRoof);

  // Chimney
  const chimney = new THREE.Mesh(
    new THREE.BoxGeometry(1.1, 2.4, 1.1),
    new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.9 })
  );
  chimney.position.set(-1.5, 4.6, -1.5);
  forgeGroup.add(chimney);

  // Wooden counter & hearth glow
  const forgeCounter = new THREE.Mesh(
    new THREE.BoxGeometry(1.2, 1.1, 4.8),
    new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.82 })
  );
  forgeCounter.position.set(1.9, 0.55, 0);
  forgeGroup.add(forgeCounter);

  const hearthGlow = new THREE.Mesh(
    new THREE.BoxGeometry(0.6, 1.0, 1.5),
    new THREE.MeshBasicMaterial({ color: 0xf97316 })
  );
  hearthGlow.position.set(1.35, 1.0, -1.3);
  forgeGroup.add(hearthGlow);

  const forgeLight = new THREE.PointLight(0xf97316, 2.5, 10);
  forgeLight.position.set(-8.2, 1.8, -2.5);
  group.add(forgeLight);

  // Anvil outside counter
  const anvil = new THREE.Mesh(
    new THREE.BoxGeometry(0.9, 0.52, 0.55),
    new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.7, roughness: 0.35 })
  );
  anvil.position.set(2.8, 0.45, 1.2);
  forgeGroup.add(anvil);

  const smithNpc = createNpcMesh({ tunicColor: 0x475569, apronColor: 0x7c2d12, hairColor: 0x1e293b });
  smithNpc.position.set(1.1, 0, 0.3);
  smithNpc.rotation.y = Math.PI / 2;
  forgeGroup.add(smithNpc);
  npcs.push(smithNpc);

  colliders.push({ x: -9.8, z: -1.2, hw: 3.1, hd: 3.0 });
  const forgeRing = createInteractRing(-5.8, -1.0, 1.45, 0xf97316);
  group.add(forgeRing);
  stations.push({
    id: 'forge',
    label: '대장장이',
    icon: '🔨',
    actionText: '장비 강화 · 제작',
    x: -5.8,
    z: -1.0,
    labelX: -8.8,
    labelY: 3.1,
    labelZ: -0.9,
    radius: 2.25,
    ring: forgeRing
  });

  // 4. Right Structure: Item & Pet Shop (10.2, -1.2)
  const shopGroup = new THREE.Group();
  shopGroup.position.set(10.2, 0, -1.2);
  group.add(shopGroup);

  const shopWall = new THREE.Mesh(
    new THREE.BoxGeometry(4.4, 3.4, 5.4),
    new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.85 })
  );
  shopWall.position.set(0.6, 1.7, 0);
  shopGroup.add(shopWall);

  // Timber frame roof
  const shopRoof = new THREE.Mesh(
    new THREE.BoxGeometry(5.2, 0.45, 6.0),
    new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.78 })
  );
  shopRoof.position.set(0.6, 3.7, 0);
  shopRoof.rotation.z = 0.2;
  shopGroup.add(shopRoof);

  // Blue-and-white striped awning
  const awningTex = createAwningTexture('#1d4ed8', '#f8fafc');
  const awning = new THREE.Mesh(
    new THREE.BoxGeometry(2.3, 0.16, 5.2),
    new THREE.MeshStandardMaterial({ map: awningTex, roughness: 0.65 })
  );
  awning.position.set(-2.1, 2.75, 0);
  awning.rotation.z = 0.28;
  shopGroup.add(awning);

  const shopCounter = new THREE.Mesh(
    new THREE.BoxGeometry(1.2, 1.1, 4.8),
    new THREE.MeshStandardMaterial({ color: 0x92400e, roughness: 0.8 })
  );
  shopCounter.position.set(-1.9, 0.55, 0);
  shopGroup.add(shopCounter);

  // Display potion bottles on counter
  [0xef4444, 0x3b82f6, 0x10b981, 0xfbbf24].forEach((cHex, i) => {
    const bottle = new THREE.Mesh(
      new THREE.CylinderGeometry(0.11, 0.14, 0.34, 8),
      new THREE.MeshStandardMaterial({ color: cHex, emissive: cHex, emissiveIntensity: 0.3 })
    );
    bottle.position.set(-1.9, 1.27, -1.3 + i * 0.85);
    shopGroup.add(bottle);
  });

  const shopNpc = createNpcMesh({ tunicColor: 0x1d4ed8, apronColor: 0xf8fafc, hairColor: 0x5c3a21 });
  shopNpc.position.set(-1.0, 0, 0.1);
  shopNpc.rotation.y = -Math.PI / 2;
  shopGroup.add(shopNpc);
  npcs.push(shopNpc);

  colliders.push({ x: 9.8, z: -1.2, hw: 3.1, hd: 3.0 });
  const shopRing = createInteractRing(5.8, -1.0, 1.45, 0xfbbf24);
  group.add(shopRing);
  stations.push({
    id: 'shop',
    label: '상점',
    icon: '🏪',
    actionText: '포션 · 펫 소환',
    x: 5.8,
    z: -1.0,
    labelX: 8.8,
    labelY: 3.1,
    labelZ: -1.1,
    radius: 2.25,
    ring: shopRing
  });

  // 5. North-West: Guild Hall (-7.2, -9.2)
  const guildGroup = new THREE.Group();
  guildGroup.position.set(-7.2, 0, -9.2);
  group.add(guildGroup);

  const guildBody = new THREE.Mesh(
    new THREE.BoxGeometry(4.4, 3.6, 3.0),
    new THREE.MeshStandardMaterial({ color: 0x312e81, roughness: 0.72 })
  );
  guildBody.position.y = 1.8;
  guildGroup.add(guildBody);

  const guildRoof = new THREE.Mesh(
    new THREE.ConeGeometry(3.5, 1.8, 4),
    new THREE.MeshStandardMaterial({ color: 0x4f46e5, roughness: 0.65 })
  );
  guildRoof.rotation.y = Math.PI / 4;
  guildRoof.position.y = 4.4;
  guildGroup.add(guildRoof);

  const guildNpc = createNpcMesh({ tunicColor: 0x4338ca, apronColor: 0xfde047, hairColor: 0xfef3c7 });
  guildNpc.position.set(0, 0, 2.0);
  guildGroup.add(guildNpc);
  npcs.push(guildNpc);

  colliders.push({ x: -7.2, z: -9.2, hw: 2.5, hd: 1.9 });
  const guildRing = createInteractRing(-6.6, -6.2, 1.35, 0x818cf8);
  group.add(guildRing);
  stations.push({
    id: 'guild',
    label: '길드 관리인',
    icon: '🏰',
    actionText: '길드 · 출석 · 미션',
    x: -6.6,
    z: -6.2,
    labelX: -7.2,
    labelY: 3.2,
    labelZ: -7.2,
    radius: 2.2,
    ring: guildRing
  });

  // 6. North-East: Quest Board (7.2, -9.2)
  const questGroup = new THREE.Group();
  questGroup.position.set(7.2, 0, -9.2);
  group.add(questGroup);

  const boardFrame = new THREE.Mesh(
    new THREE.BoxGeometry(3.4, 2.2, 0.25),
    new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.85 })
  );
  boardFrame.position.y = 1.9;
  questGroup.add(boardFrame);

  [-1.5, 1.5].forEach((px) => {
    const post = new THREE.Mesh(
      new THREE.BoxGeometry(0.24, 3.0, 0.24),
      new THREE.MeshStandardMaterial({ color: 0x451a03, roughness: 0.9 })
    );
    post.position.set(px, 1.5, 0);
    questGroup.add(post);
  });

  // Parchment flyers on board
  [-0.95, 0, 0.95].forEach((fx) => {
    const paper = new THREE.Mesh(
      new THREE.PlaneGeometry(0.68, 0.85),
      new THREE.MeshBasicMaterial({ color: 0xfef3c7 })
    );
    paper.position.set(fx, 1.95, 0.14);
    questGroup.add(paper);
  });

  const questNpc = createNpcMesh({ tunicColor: 0x0f766e, apronColor: 0xfef3c7, hairColor: 0x1e293b });
  questNpc.position.set(0, 0, 1.55);
  questGroup.add(questNpc);
  npcs.push(questNpc);

  colliders.push({ x: 7.2, z: -9.2, hw: 2.0, hd: 1.2 });
  const questRing = createInteractRing(6.6, -6.2, 1.35, 0x34d399);
  group.add(questRing);
  stations.push({
    id: 'quest',
    label: '퀘스트 게시판',
    icon: '📋',
    actionText: '퀘스트 확인 · 보상',
    x: 6.6,
    z: -6.2,
    labelX: 7.2,
    labelY: 3.1,
    labelZ: -7.6,
    radius: 2.2,
    ring: questRing
  });

  // 7. South-West & South-East Future Zones: Arena & Auction House (Coming Soon)
  const arenaGate = new THREE.Group();
  arenaGate.position.set(-9.6, 0, 6.2);
  group.add(arenaGate);
  [-1.1, 1.1].forEach((px) => {
    const p = new THREE.Mesh(
      new THREE.BoxGeometry(0.65, 3.2, 0.65),
      new THREE.MeshStandardMaterial({ color: 0x7f1d1d, roughness: 0.78 })
    );
    p.position.set(0, 1.6, px);
    arenaGate.add(p);
  });
  const arenaArch = new THREE.Mesh(
    new THREE.BoxGeometry(0.75, 0.55, 3.0),
    new THREE.MeshStandardMaterial({ color: 0x991b1b, roughness: 0.7 })
  );
  arenaArch.position.y = 3.3;
  arenaGate.add(arenaArch);
  colliders.push({ x: -9.6, z: 6.2, hw: 1.1, hd: 1.8 });
  const arenaRing = createInteractRing(-7.0, 6.2, 1.25, 0xf43f5e);
  group.add(arenaRing);
  stations.push({
    id: 'arena',
    label: '결투장 (준비중)',
    icon: '⚔️',
    actionText: 'PvP 결투장 (준비중)',
    comingSoon: true,
    x: -7.0,
    z: 6.2,
    labelX: -9.0,
    labelY: 3.9,
    labelZ: 6.2,
    radius: 2.1,
    ring: arenaRing
  });

  const marketBooth = new THREE.Group();
  marketBooth.position.set(9.6, 0, 6.2);
  group.add(marketBooth);
  const marketBase = new THREE.Mesh(
    new THREE.BoxGeometry(1.5, 1.1, 3.0),
    new THREE.MeshStandardMaterial({ color: 0x065f46, roughness: 0.8 })
  );
  marketBase.position.y = 0.55;
  marketBooth.add(marketBase);
  const marketCanopy = new THREE.Mesh(
    new THREE.BoxGeometry(2.1, 0.18, 3.3),
    new THREE.MeshStandardMaterial({ map: createAwningTexture('#059669', '#fef9c3'), roughness: 0.65 })
  );
  marketCanopy.position.y = 2.6;
  marketBooth.add(marketCanopy);
  colliders.push({ x: 9.6, z: 6.2, hw: 1.3, hd: 1.8 });
  const marketRing = createInteractRing(7.0, 6.2, 1.25, 0x10b981);
  group.add(marketRing);
  stations.push({
    id: 'market',
    label: '거래소 (준비중)',
    icon: '⚖️',
    actionText: '유저 거래소 (준비중)',
    comingSoon: true,
    x: 7.0,
    z: 6.2,
    labelX: 9.0,
    labelY: 3.4,
    labelZ: 6.2,
    radius: 2.1,
    ring: marketRing
  });

  // 8. Decorative Props: Streetlamps, Banners, Trees, Front Stone Railings & Distant Castle
  [
    [-4.8, 3.2], [4.8, 3.2],
    [-4.5, -9.8], [4.5, -9.8]
  ].forEach(([lx, lz]) => group.add(createLampPost(lx, lz)));

  [
    [-3.4, -3.5], [3.4, -3.5],
    [-3.4, -8.2], [3.4, -8.2]
  ].forEach(([bx, bz]) => group.add(createBannerPole(bx, bz, 0x2563eb)));

  [
    [-13.2, -7.2, 1.1], [13.2, -7.2, 1.1],
    [-13.5, 3.0, 0.95], [13.5, 3.0, 0.95],
    [-11.5, -13.0, 1.25], [11.5, -13.0, 1.25]
  ].forEach(([tx, tz, sc]) => group.add(createTree(tx, tz, sc)));

  // Front low stone fence / wooden balustrade (like the screenshot foreground)
  const fenceMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.85 });
  const railWood = new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.8 });
  [-8.5, 8.5].forEach((fx) => {
    const lowWall = new THREE.Mesh(new THREE.BoxGeometry(9.5, 0.75, 0.55), fenceMat);
    lowWall.position.set(fx, 0.375, 11.2);
    group.add(lowWall);
    const topRail = new THREE.Mesh(new THREE.BoxGeometry(9.5, 0.16, 0.2), railWood);
    topRail.position.set(fx, 1.28, 11.2);
    group.add(topRail);
  });

  // Background Fantasy Castle Skyline (z = -24)
  const castleMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.85 });
  const roofBlueMat = new THREE.MeshStandardMaterial({ color: 0x3b82f6, roughness: 0.65 });
  const backWall = new THREE.Mesh(new THREE.BoxGeometry(46, 7.5, 2.5), castleMat);
  backWall.position.set(0, 3.75, -24);
  group.add(backWall);

  [
    [-16, 13, 2.5], [-8, 16, 2.8], [0, 20, 3.4], [8, 16, 2.8], [16, 13, 2.5]
  ].forEach(([tx, h, r]) => {
    const tower = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.85, r, h, 10), castleMat);
    tower.position.set(tx, h / 2, -25.5);
    group.add(tower);
    const spire = new THREE.Mesh(new THREE.ConeGeometry(r * 1.12, h * 0.35, 10), roofBlueMat);
    spire.position.set(tx, h + h * 0.175, -25.5);
    group.add(spire);
  });

  // Player crisp white foot ring in town
  const playerFootRing = new THREE.Mesh(
    new THREE.RingGeometry(0.58, 0.72, 28),
    new THREE.MeshBasicMaterial({ color: 0xf8fafc, transparent: true, opacity: 0.9, side: THREE.DoubleSide })
  );
  playerFootRing.rotation.x = -Math.PI / 2;
  playerFootRing.position.y = 0.04;
  group.add(playerFootRing);

  function clampTownPosition(pos) {
    // Outer plaza boundary
    pos.x = Math.max(-12.4, Math.min(12.4, pos.x));
    pos.z = Math.max(-10.8, Math.min(10.2, pos.z));

    const pr = 0.55;
    for (const box of colliders) {
      const dx = pos.x - box.x;
      const dz = pos.z - box.z;
      const ox = box.hw + pr - Math.abs(dx);
      const oz = box.hd + pr - Math.abs(dz);
      if (ox > 0 && oz > 0) {
        if (ox < oz) pos.x += dx >= 0 ? ox : -ox;
        else pos.z += dz >= 0 ? oz : -oz;
      }
    }
  }

  function update(dt, elapsed, playerPos) {
    if (!group.visible) return;
    // Animate central teleport crystal
    crystal.rotation.y += dt * 0.9;
    crystal.position.y = 4.6 + Math.sin(elapsed * 2.1) * 0.22;
    crystalOrbit.rotation.z -= dt * 1.35;

    // Flicker forge hearth light
    forgeLight.intensity = 2.2 + Math.sin(elapsed * 14.0) * 0.35 + Math.cos(elapsed * 23.0) * 0.2;

    // Subtle idle breathing for NPCs
    npcs.forEach((npc, idx) => {
      npc.position.y = Math.sin(elapsed * 2.2 + idx * 1.1) * 0.03;
    });

    // Follow player foot ring & highlight nearby station rings
    if (playerPos) {
      playerFootRing.position.set(playerPos.x, 0.04, playerPos.z);
    }

    stations.forEach((st, idx) => {
      if (!st.ring) return;
      const dist = playerPos ? Math.hypot(playerPos.x - st.x, playerPos.z - st.z) : 99;
      const near = dist <= st.radius;
      const pulse = 1 + Math.sin(elapsed * (near ? 6.0 : 2.6) + idx) * (near ? 0.09 : 0.04);
      st.ring.scale.set(pulse, 1, pulse);
      st.ring.userData.outer.material.opacity = near ? 1.0 : 0.68;
      st.ring.userData.inner.material.opacity = near ? 0.32 : 0.12;
    });
  }

  return {
    group,
    stations,
    setVisible(v) {
      group.visible = Boolean(v);
    },
    clampTownPosition,
    update
  };
}
