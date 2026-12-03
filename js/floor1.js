import * as THREE from 'three';

function createFloor1GrassDirtTexture() {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');

  ctx.fillStyle = '#4a7c44';
  ctx.fillRect(0, 0, 512, 512);

  for (let i = 0; i < 240; i++) {
    const x = (i * 73) % 512;
    const y = (i * 137) % 512;
    const r = 12 + (i % 5) * 8;
    ctx.fillStyle = i % 2 === 0 ? 'rgba(92, 148, 74, 0.35)' : 'rgba(56, 98, 52, 0.32)';
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  const dirtGrad = ctx.createRadialGradient(256, 256, 36, 256, 256, 215);
  dirtGrad.addColorStop(0, 'rgba(168, 146, 112, 0.92)');
  dirtGrad.addColorStop(0.55, 'rgba(146, 128, 96, 0.68)');
  dirtGrad.addColorStop(0.85, 'rgba(116, 118, 82, 0.25)');
  dirtGrad.addColorStop(1, 'rgba(74, 124, 68, 0)');
  ctx.fillStyle = dirtGrad;
  ctx.fillRect(0, 0, 512, 512);

  ctx.strokeStyle = 'rgba(226, 232, 240, 0.26)';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(256, 256, 145, 0, Math.PI * 2);
  ctx.stroke();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createFloor1SkyTexture() {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 256;
  const ctx = c.getContext('2d');
  const grad = ctx.createLinearGradient(0, 0, 0, 256);
  grad.addColorStop(0.0, '#1d5da8');
  grad.addColorStop(0.4, '#56a6e6');
  grad.addColorStop(0.75, '#b8dff7');
  grad.addColorStop(1.0, '#fef3c7');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 256);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createFloor1Arena(scene) {
  const group = new THREE.Group();
  group.visible = false;
  scene.add(group);

  const stoneMat = new THREE.MeshStandardMaterial({ color: 0x9aa5b4, roughness: 0.88 });
  const darkStoneMat = new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.9 });
  const woodMat = new THREE.MeshStandardMaterial({ color: 0x6b4226, roughness: 0.88 });

  const sky = new THREE.Mesh(
    new THREE.SphereGeometry(150, 20, 14),
    new THREE.MeshBasicMaterial({ map: createFloor1SkyTexture(), side: THREE.BackSide, fog: false })
  );
  group.add(sky);

  const outerPlains = new THREE.Mesh(
    new THREE.CircleGeometry(95, 40),
    new THREE.MeshStandardMaterial({ color: 0x3f703b, roughness: 0.96 })
  );
  outerPlains.rotation.x = -Math.PI / 2;
  outerPlains.position.y = -0.04;
  outerPlains.receiveShadow = false;
  group.add(outerPlains);

  const battleGround = new THREE.Mesh(
    new THREE.CircleGeometry(18.5, 48),
    new THREE.MeshStandardMaterial({ map: createFloor1GrassDirtTexture(), roughness: 0.92 })
  );
  battleGround.rotation.x = -Math.PI / 2;
  battleGround.receiveShadow = false;
  group.add(battleGround);

  const borderRing = new THREE.Mesh(
    new THREE.RingGeometry(15.3, 15.85, 64),
    new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.85, side: THREE.DoubleSide })
  );
  borderRing.rotation.x = -Math.PI / 2;
  borderRing.position.y = 0.025;
  borderRing.receiveShadow = false;
  group.add(borderRing);

  const torches = [];
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2 + 0.15;
    const r = 16.9;
    const px = Math.cos(a) * r;
    const pz = Math.sin(a) * r;

    const h = i % 2 === 0 ? (3.6 + (i % 3) * 0.9) : 1.75;
    const pillar = new THREE.Mesh(
      new THREE.CylinderGeometry(0.45, 0.56, h, 8),
      i % 2 === 0 ? stoneMat : darkStoneMat
    );
    pillar.position.set(px, h / 2, pz);
    pillar.userData._canCastShadow = true;
    pillar.castShadow = false;
    pillar.receiveShadow = false;
    group.add(pillar);

    if (i % 2 === 0) {
      const bowl = new THREE.Mesh(
        new THREE.CylinderGeometry(0.55, 0.35, 0.35, 8),
        darkStoneMat
      );
      bowl.position.set(px, h + 0.16, pz);
      group.add(bowl);

      const flame = new THREE.Mesh(
        new THREE.DodecahedronGeometry(0.32, 0),
        new THREE.MeshBasicMaterial({ color: 0xfb923c })
      );
      flame.position.set(px, h + 0.55, pz);
      group.add(flame);
      torches.push(flame);
    }
  }

  for (let i = 0; i < 14; i++) {
    const a = (i / 14) * Math.PI * 2 + 0.35;
    const r = 19.5 + (i % 3) * 3.5;
    const rx = Math.cos(a) * r;
    const rz = Math.sin(a) * r;
    const rock = new THREE.Mesh(
      new THREE.DodecahedronGeometry(0.9 + (i % 3) * 0.45, 0),
      darkStoneMat
    );
    rock.position.set(rx, 0.55, rz);
    rock.scale.set(1.2, 0.72, 1.0);
    rock.rotation.y = i * 0.9;
    rock.userData._canCastShadow = true;
    rock.castShadow = false;
    rock.receiveShadow = false;
    group.add(rock);

    if (i % 3 === 0) {
      const bar = new THREE.Group();
      bar.position.set(Math.cos(a + 0.14) * 16.4, 0, Math.sin(a + 0.14) * 16.4);
      bar.rotation.y = -a + Math.PI / 2;
      [-0.6, 0, 0.6].forEach((bx) => {
        const stake = new THREE.Mesh(new THREE.ConeGeometry(0.14, 1.55, 6), woodMat);
        stake.position.set(bx, 0.72, 0);
        stake.rotation.x = 0.28;
        stake.userData._canCastShadow = true;
        stake.castShadow = false;
        bar.add(stake);
      });
      const cross = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.16, 0.14), woodMat);
      cross.position.set(0, 0.55, 0);
      bar.add(cross);
      group.add(bar);
    }
  }

  const hillMat = new THREE.MeshStandardMaterial({ color: 0x3b6944, roughness: 0.95 });
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2;
    const hill = new THREE.Mesh(new THREE.ConeGeometry(22 + (i % 3) * 7, 13 + (i % 3) * 4, 7), hillMat);
    hill.position.set(Math.cos(a) * 68, 4.5, Math.sin(a) * 68);
    group.add(hill);
  }

  const fieldHemi = new THREE.HemisphereLight(0xf0f9ff, 0x5c7a4e, 0.52);
  group.add(fieldHemi);

  return {
    group,
    setVisible(v) {
      group.visible = Boolean(v);
    },
    update(elapsed) {
      if (!group.visible) return;
      torches.forEach((f, idx) => {
        f.scale.setScalar(0.88 + Math.sin(elapsed * 14 + idx * 1.7) * 0.16);
      });
    }
  };
}
