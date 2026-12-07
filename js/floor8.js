import * as THREE from 'three';

/**
 * SAO Aincrad Floor 8 Dual 3D Environment (v21.69)
 * - variant 'dungeon' (8-1): Ancient Bog Moss Marsh (moss-covered bog flagstones, sunken emerald-teal mire moat, overgrown marsh columns with glowing buds, drifting bog spores)
 * - variant 'boss'    (8F) : Blooming Ancient Greenhouse Sanctuary (sunlit marble-moss garden terrace with golden floral inlays, outer blossom moat, greenhouse vine arches & blossom lanterns, colossal northern blooming tree-lotus arch, drifting pink & gold petals)
 */
export function createFloor8Arena(scene) {
  const root = new THREE.Group();
  root.visible = false;
  scene.add(root);

  const bogGroup = new THREE.Group();
  const bloomGroup = new THREE.Group();
  root.add(bogGroup);
  root.add(bloomGroup);

  // =========================================================================
  // PART A: 8-1 ANCIENT BOG MOSS MARSH (고대 늪이끼 습지 — 늪이끼 골렘 서식지)
  // =========================================================================
  function createBogFloorTex() {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 512;
    const g = c.getContext('2d');

    const grad = g.createRadialGradient(256, 256, 22, 256, 256, 256);
    grad.addColorStop(0.0, '#2e4439');
    grad.addColorStop(0.54, '#22342c');
    grad.addColorStop(0.84, '#182520');
    grad.addColorStop(1.0, '#0f1916');
    g.fillStyle = grad;
    g.fillRect(0, 0, 512, 512);

    // Damp bog moss patches & turquoise marsh pools
    for (let i = 0; i < 360; i++) {
      const px = Math.abs((Math.sin(i * 43.17) * 43758.5453) % 1) * 512;
      const py = Math.abs((Math.sin(i * 83.41) * 24634.6345) % 1) * 512;
      const r = 2.0 + (i % 6) * 1.7;
      if (i % 11 === 0) g.fillStyle = 'rgba(45, 212, 191, 0.16)';
      else if (i % 3 === 0) g.fillStyle = 'rgba(74, 222, 128, 0.14)';
      else g.fillStyle = 'rgba(15, 26, 20, 0.30)';
      g.beginPath(); g.arc(px, py, r, 0, Math.PI * 2); g.fill();
    }

    // Winding sunken root veins radiating inward
    for (let k = 0; k < 10; k++) {
      const a = (k / 10) * Math.PI * 2 + 0.18;
      g.strokeStyle = 'rgba(20, 83, 45, 0.54)';
      g.lineWidth = 6.0;
      g.beginPath();
      g.moveTo(256 + Math.cos(a) * 250, 256 + Math.sin(a) * 250);
      g.quadraticCurveTo(
        256 + Math.cos(a + 0.16) * 172,
        256 + Math.sin(a + 0.16) * 172,
        256 + Math.cos(a - 0.08) * 108,
        256 + Math.sin(a - 0.08) * 108
      );
      g.stroke();

      g.strokeStyle = 'rgba(94, 234, 212, 0.28)';
      g.lineWidth = 1.8;
      g.stroke();
    }

    // Inner mossy stone ring
    g.strokeStyle = 'rgba(134, 239, 172, 0.28)';
    g.lineWidth = 3.2;
    g.beginPath(); g.arc(256, 256, 152, 0, Math.PI * 2); g.stroke();

    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  const bogFloor = new THREE.Mesh(
    new THREE.CircleGeometry(19.2, 48),
    new THREE.MeshStandardMaterial({ map: createBogFloorTex(), roughness: 0.92, metalness: 0.06 })
  );
  bogFloor.rotation.x = -Math.PI / 2;
  bogFloor.position.y = 0.01;
  bogFloor.receiveShadow = true;
  bogGroup.add(bogFloor);

  const bogMoat = new THREE.Mesh(
    new THREE.RingGeometry(18.6, 50, 36),
    new THREE.MeshStandardMaterial({ color: 0x11322c, roughness: 0.75, metalness: 0.14 })
  );
  bogMoat.rotation.x = -Math.PI / 2;
  bogMoat.position.y = -0.05;
  bogGroup.add(bogMoat);

  const bogBarkMat = new THREE.MeshStandardMaterial({ color: 0x2f2b24, roughness: 0.92, metalness: 0.04 });
  const bogMossMat = new THREE.MeshStandardMaterial({ color: 0x2c5e3b, roughness: 0.88, metalness: 0.05 });
  const bogBudMat = new THREE.MeshBasicMaterial({ color: 0x5eead4 });

  const bogLanterns = [];
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2 + 0.15;
    const rad = 18.4 + (i % 2) * 1.05;
    const px = Math.cos(a) * rad;
    const pz = Math.sin(a) * rad;
    const h = 4.4 + (i % 3) * 1.4;

    const col = new THREE.Group();
    col.position.set(px, 0, pz);
    col.rotation.y = -a + Math.PI / 2;

    const stump = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 1.48, 1.15, 7), bogBarkMat);
    stump.position.y = 0.58;
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.92, h, 7), bogBarkMat);
    trunk.position.y = 1.1 + h * 0.5;
    const canopy = new THREE.Mesh(new THREE.DodecahedronGeometry(1.45, 0), bogMossMat);
    canopy.position.set(0, 1.1 + h, 0);
    canopy.scale.set(1.25, 0.72, 1.15);
    col.add(stump, trunk, canopy);
    bogGroup.add(col);

    if (i % 2 === 0) {
      const lx = Math.cos(a) * 16.8;
      const lz = Math.sin(a) * 16.8;
      const stalk = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.22, 1.35, 6), bogMossMat);
      stalk.position.set(lx, 0.68, lz);
      const bud = new THREE.Mesh(new THREE.OctahedronGeometry(0.42, 1), bogBudMat);
      bud.position.set(lx, 1.55, lz);
      const halo = new THREE.Mesh(
        new THREE.SphereGeometry(0.82, 8, 8),
        new THREE.MeshBasicMaterial({
          color: 0x2dd4bf,
          transparent: true,
          opacity: 0.25,
          blending: THREE.AdditiveBlending,
          depthWrite: false
        })
      );
      halo.position.set(lx, 1.55, lz);
      bogGroup.add(stalk, bud, halo);
      bogLanterns.push({ bud, halo, baseY: 1.55, phase: i * 0.85 });
    }
  }

  // Drifting Bog Spores
  const bogSporeCount = 44;
  const bogSporePos = new Float32Array(bogSporeCount * 3);
  const bogSporeSeeds = [];
  for (let i = 0; i < bogSporeCount; i++) {
    const ang = Math.random() * Math.PI * 2;
    const rad = 10.2 + Math.random() * 12.2;
    const x0 = Math.cos(ang) * rad;
    const z0 = Math.sin(ang) * rad;
    const y0 = Math.random() * 5.0;
    bogSporePos[i * 3] = x0;
    bogSporePos[i * 3 + 1] = y0;
    bogSporePos[i * 3 + 2] = z0;
    bogSporeSeeds.push({ x0, y0, z0, spd: 0.45 + Math.random() * 0.55, ph: Math.random() * Math.PI * 2 });
  }
  const bogSporeGeo = new THREE.BufferGeometry();
  bogSporeGeo.setAttribute('position', new THREE.BufferAttribute(bogSporePos, 3));
  bogGroup.add(new THREE.Points(
    bogSporeGeo,
    new THREE.PointsMaterial({
      color: 0x99f6e4,
      size: 0.24,
      transparent: true,
      opacity: 0.74,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    })
  ));

  // =========================================================================
  // PART B: 8F BLOOMING ANCIENT GREENHOUSE SANCTUARY (만개한 고대의 온실 — 꽃 나무골렘 성소)
  // =========================================================================
  function createBloomFloorTex() {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 512;
    const g = c.getContext('2d');

    const grad = g.createRadialGradient(256, 256, 18, 256, 256, 256);
    grad.addColorStop(0.0, '#4a5244');
    grad.addColorStop(0.46, '#394538');
    grad.addColorStop(0.80, '#2a362c');
    grad.addColorStop(1.0, '#1a241d');
    g.fillStyle = grad;
    g.fillRect(0, 0, 512, 512);

    // Soft mossy paving speckles & fallen sakura petals
    for (let i = 0; i < 420; i++) {
      const px = Math.abs((Math.sin(i * 53.71) * 43758.5453) % 1) * 512;
      const py = Math.abs((Math.sin(i * 97.29) * 24634.6345) % 1) * 512;
      const r = 1.6 + (i % 5) * 1.25;
      if (i % 9 === 0) g.fillStyle = 'rgba(244, 114, 182, 0.26)';
      else if (i % 13 === 0) g.fillStyle = 'rgba(253, 224, 71, 0.20)';
      else if (i % 4 === 0) g.fillStyle = 'rgba(74, 222, 128, 0.14)';
      else g.fillStyle = 'rgba(20, 30, 22, 0.22)';
      g.beginPath(); g.arc(px, py, r, 0, Math.PI * 2); g.fill();
    }

    // Golden-rose sacred botanical lotus mandala rings
    g.strokeStyle = 'rgba(251, 207, 232, 0.30)';
    g.lineWidth = 3.2;
    g.beginPath(); g.arc(256, 256, 152, 0, Math.PI * 2); g.stroke();
    g.strokeStyle = 'rgba(253, 224, 71, 0.25)';
    g.lineWidth = 2.2;
    g.beginPath(); g.arc(256, 256, 114, 0, Math.PI * 2); g.stroke();

    // 8-petal floral inlay lines around the sanctuary center
    g.strokeStyle = 'rgba(244, 114, 182, 0.24)';
    g.lineWidth = 2.4;
    for (let p = 0; p < 8; p++) {
      const a = (p / 8) * Math.PI * 2;
      g.beginPath();
      g.ellipse(
        256 + Math.cos(a) * 66,
        256 + Math.sin(a) * 66,
        36, 16, a, 0, Math.PI * 2
      );
      g.stroke();
    }

    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  const bloomFloor = new THREE.Mesh(
    new THREE.CircleGeometry(19.2, 48),
    new THREE.MeshStandardMaterial({ map: createBloomFloorTex(), roughness: 0.86, metalness: 0.08 })
  );
  bloomFloor.rotation.x = -Math.PI / 2;
  bloomFloor.position.y = 0.01;
  bloomFloor.receiveShadow = true;
  bloomGroup.add(bloomFloor);

  const bloomGardenRim = new THREE.Mesh(
    new THREE.RingGeometry(18.6, 50, 36),
    new THREE.MeshStandardMaterial({ color: 0x1e3528, roughness: 0.92, metalness: 0.05 })
  );
  bloomGardenRim.rotation.x = -Math.PI / 2;
  bloomGardenRim.position.y = -0.05;
  bloomGroup.add(bloomGardenRim);

  const marbleMat = new THREE.MeshStandardMaterial({ color: 0xd6d3c8, roughness: 0.72, metalness: 0.10 });
  const vineMat = new THREE.MeshStandardMaterial({ color: 0x2d6a3e, roughness: 0.85, metalness: 0.04 });
  const petalPinkMat = new THREE.MeshStandardMaterial({ color: 0xf472b6, emissive: 0xbe185d, emissiveIntensity: 0.34, roughness: 0.52 });
  const petalGoldMat = new THREE.MeshBasicMaterial({ color: 0xfde047 });

  // 8 Ancient Greenhouse Columns with Blooming Flower Lanterns
  const bloomLanterns = [];
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + Math.PI / 8;
    const px = Math.cos(a) * 18.2;
    const pz = Math.sin(a) * 18.2;

    const pillar = new THREE.Group();
    pillar.position.set(px, 0, pz);
    pillar.rotation.y = -a + Math.PI / 2;

    const plinth = new THREE.Mesh(new THREE.CylinderGeometry(1.12, 1.42, 0.95, 8), marbleMat);
    plinth.position.y = 0.48;
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.72, 6.2, 8), marbleMat);
    shaft.position.y = 3.9;
    const vineWrap = new THREE.Mesh(new THREE.TorusGeometry(0.76, 0.14, 6, 14), vineMat);
    vineWrap.position.y = 2.6;
    vineWrap.rotation.x = Math.PI / 2 + 0.35;
    const crownFlower = new THREE.Mesh(new THREE.DodecahedronGeometry(1.12, 0), petalPinkMat);
    crownFlower.position.y = 7.25;
    crownFlower.scale.set(1.25, 0.65, 1.25);
    pillar.add(plinth, shaft, vineWrap, crownFlower);
    bloomGroup.add(pillar);

    // Floating Blossom Lantern inside perimeter
    const lx = Math.cos(a) * 16.4;
    const lz = Math.sin(a) * 16.4;
    const orb = new THREE.Mesh(new THREE.OctahedronGeometry(0.38, 1), i % 2 === 0 ? petalGoldMat : new THREE.MeshBasicMaterial({ color: 0xf9a8d4 }));
    orb.position.set(lx, 2.35, lz);
    const halo = new THREE.Mesh(
      new THREE.SphereGeometry(0.78, 8, 8),
      new THREE.MeshBasicMaterial({
        color: i % 2 === 0 ? 0xfbbf24 : 0xf472b6,
        transparent: true,
        opacity: 0.25,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      })
    );
    halo.position.set(lx, 2.35, lz);
    bloomGroup.add(orb, halo);
    bloomLanterns.push({ orb, halo, baseY: 2.35, phase: i * 0.78 });
  }

  // Colossal Northern Greenhouse Floral Tree Arch (z = -19.2)
  const floralArch = new THREE.Group();
  floralArch.position.set(0, 0, -19.2);
  const archL = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 1.48, 9.6, 8), vineMat);
  archL.position.set(-4.6, 4.5, 0);
  archL.rotation.z = -0.26;
  const archR = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 1.48, 9.6, 8), vineMat);
  archR.position.set(4.6, 4.5, 0);
  archR.rotation.z = 0.26;
  const canopyTop = new THREE.Mesh(new THREE.DodecahedronGeometry(3.2, 1), vineMat);
  canopyTop.position.set(0, 9.6, 0);
  canopyTop.scale.set(1.85, 0.75, 1.10);

  // Giant 6-Petal Crown Blossom mounted on top of the northern arch
  const crownGroup = new THREE.Group();
  crownGroup.position.set(0, 6.2, 0.85);
  const blossomCore = new THREE.Mesh(new THREE.OctahedronGeometry(1.05, 1), petalGoldMat);
  crownGroup.add(blossomCore);
  for (let k = 0; k < 6; k++) {
    const pa = (k / 6) * Math.PI * 2;
    const pet = new THREE.Mesh(new THREE.SphereGeometry(0.95, 8, 6), petalPinkMat);
    pet.scale.set(0.65, 1.35, 0.35);
    pet.position.set(Math.cos(pa) * 1.45, Math.sin(pa) * 1.45, -0.15);
    pet.rotation.z = pa - Math.PI / 2;
    crownGroup.add(pet);
  }
  floralArch.add(archL, archR, canopyTop, crownGroup);
  bloomGroup.add(floralArch);

  // Drifting Sunlit Cherry-Blossom Petals
  const petalCount = 52;
  const petalPos = new Float32Array(petalCount * 3);
  const petalSeeds = [];
  for (let i = 0; i < petalCount; i++) {
    const ang = Math.random() * Math.PI * 2;
    const rad = 9.0 + Math.random() * 13.5;
    const x0 = Math.cos(ang) * rad;
    const z0 = Math.sin(ang) * rad;
    const y0 = Math.random() * 6.0;
    petalPos[i * 3] = x0;
    petalPos[i * 3 + 1] = y0;
    petalPos[i * 3 + 2] = z0;
    petalSeeds.push({ x0, y0, z0, spd: 0.45 + Math.random() * 0.55, ph: Math.random() * Math.PI * 2 });
  }
  const petalGeo = new THREE.BufferGeometry();
  petalGeo.setAttribute('position', new THREE.BufferAttribute(petalPos, 3));
  bloomGroup.add(new THREE.Points(
    petalGeo,
    new THREE.PointsMaterial({
      color: 0xfbcfe8,
      size: 0.28,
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
      bogGroup.visible = activeVariant === 'dungeon';
      bloomGroup.visible = activeVariant === 'boss';
    },
    update(timeSec) {
      if (!root.visible) return;
      if (activeVariant === 'dungeon') {
        for (let i = 0; i < bogLanterns.length; i++) {
          const bl = bogLanterns[i];
          const bob = Math.sin(timeSec * 2.4 + bl.phase) * 0.12;
          bl.bud.position.y = bl.baseY + bob;
          bl.halo.position.y = bl.baseY + bob;
          bl.bud.rotation.y = timeSec * 1.1 + bl.phase;
        }
        const arr = bogSporeGeo.attributes.position.array;
        for (let i = 0; i < bogSporeCount; i++) {
          const s = bogSporeSeeds[i];
          const ny = (s.y0 + timeSec * s.spd) % 5.2;
          arr[i * 3] = s.x0 + Math.sin(timeSec * 1.0 + s.ph) * 0.72;
          arr[i * 3 + 1] = 0.35 + ny;
          arr[i * 3 + 2] = s.z0 + Math.cos(timeSec * 0.92 + s.ph) * 0.72;
        }
        bogSporeGeo.attributes.position.needsUpdate = true;
      } else {
        for (let i = 0; i < bloomLanterns.length; i++) {
          const bl = bloomLanterns[i];
          const bob = Math.sin(timeSec * 2.2 + bl.phase) * 0.16;
          bl.orb.position.y = bl.baseY + bob;
          bl.halo.position.y = bl.baseY + bob;
          bl.orb.rotation.y = timeSec * 1.05 + bl.phase;
        }
        crownGroup.rotation.z = timeSec * 0.35;
        blossomCore.rotation.y = timeSec * 1.2;
        crownGroup.position.y = 6.2 + Math.sin(timeSec * 2.0) * 0.22;
        const arr = petalGeo.attributes.position.array;
        for (let i = 0; i < petalCount; i++) {
          const s = petalSeeds[i];
          const ny = ((s.y0 - timeSec * s.spd) % 6.0 + 6.0) % 6.0;
          arr[i * 3] = s.x0 + Math.sin(timeSec * 0.95 + s.ph) * 1.05;
          arr[i * 3 + 1] = 0.35 + ny;
          arr[i * 3 + 2] = s.z0 + Math.cos(timeSec * 0.85 + s.ph) * 1.05;
        }
        petalGeo.attributes.position.needsUpdate = true;
      }
    }
  };
}
