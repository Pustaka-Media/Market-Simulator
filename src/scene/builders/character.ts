import * as THREE from 'three';

export interface CharacterController {
  group: THREE.Group;
  update: (delta: number, moveSpeed: number, elapsedTime: number) => void;
  dispose: () => void;
}

function createContactShadowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(64, 64, 8, 64, 64, 60);
    grad.addColorStop(0, 'rgba(15, 23, 42, 0.45)');
    grad.addColorStop(0.6, 'rgba(15, 23, 42, 0.18)');
    grad.addColorStop(1, 'rgba(15, 23, 42, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 128, 128);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

export function buildCharacter(): CharacterController {
  const root = new THREE.Group();
  root.name = 'PlayerCharacter';

  const geometries: THREE.BufferGeometry[] = [];
  const materials: THREE.Material[] = [];
  const textures: THREE.Texture[] = [];

  const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
    geometries.push(g);
    return g;
  };
  const trackMat = <T extends THREE.Material>(m: T): T => {
    materials.push(m);
    return m;
  };

  // Realistic PBR Materials with calibrated roughness/metalness contrast
  const skinMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xd99b72,
      roughness: 0.62,
      metalness: 0.0,
    })
  );
  const hairMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x18181b,
      roughness: 0.74,
      metalness: 0.04,
    })
  );
  const shirtBlueMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x005baa,
      roughness: 0.76,
      metalness: 0.02,
    })
  );
  const redAccentMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xdc2626,
      roughness: 0.68,
      metalness: 0.04,
    })
  );
  const yellowAccentMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xfacc15,
      roughness: 0.55,
      metalness: 0.08,
    })
  );
  const pantsMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x1e293b,
      roughness: 0.86,
      metalness: 0.02,
    })
  );
  const shoeUpperMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x334155,
      roughness: 0.48,
      metalness: 0.08,
    })
  );
  const soleMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xf8fafc,
      roughness: 0.58,
      metalness: 0.0,
    })
  );
  const metalMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xe2e8f0,
      roughness: 0.22,
      metalness: 0.88,
    })
  );
  const eyeMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x0f172a,
      roughness: 0.25,
      metalness: 0.1,
    })
  );

  // Soft contact shadow directly under feet (Y = 0.01)
  const shadowTex = createContactShadowTexture();
  textures.push(shadowTex);
  const shadowMat = trackMat(
    new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      depthWrite: false,
    })
  );
  const shadowPlane = new THREE.Mesh(
    trackGeo(new THREE.PlaneGeometry(0.95, 0.95)),
    shadowMat
  );
  shadowPlane.rotation.x = -Math.PI / 2;
  shadowPlane.position.y = 0.012;
  root.add(shadowPlane);

  // Articulated Body Hierarchy (Bottom-center pivot at Y = 0)
  const bodyRig = new THREE.Group();
  root.add(bodyRig);

  // Pelvis / Hips (Y = 0.88)
  const pelvis = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.32, 0.15, 0.21)),
    pantsMat
  );
  pelvis.position.y = 0.88;
  pelvis.castShadow = true;
  bodyRig.add(pelvis);

  // Belt + Metallic Buckle
  const belt = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.33, 0.04, 0.22)),
    hairMat
  );
  belt.position.y = 0.95;
  bodyRig.add(belt);

  const buckle = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.06, 0.045, 0.02)),
    metalMat
  );
  buckle.position.set(0, 0.95, 0.11);
  bodyRig.add(buckle);

  // Torso Group (Y = 0.96 -> 1.44)
  const torsoGroup = new THREE.Group();
  torsoGroup.position.y = 0.96;
  bodyRig.add(torsoGroup);

  // Tapered chest / polo shirt silhouette
  const chest = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.38, 0.46, 0.23)),
    shirtBlueMat
  );
  chest.position.y = 0.23;
  chest.castShadow = true;
  torsoGroup.add(chest);

  // Indomaret-style shoulder stripes (Red & Yellow accents)
  const stripeRed = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.39, 0.055, 0.24)),
    redAccentMat
  );
  stripeRed.position.y = 0.36;
  torsoGroup.add(stripeRed);

  const stripeYellow = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.39, 0.03, 0.24)),
    yellowAccentMat
  );
  stripeYellow.position.y = 0.315;
  torsoGroup.add(stripeYellow);

  // Collar + Name Tag Badge
  const collar = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.085, 0.1, 0.05, 16)),
    shirtBlueMat
  );
  collar.position.y = 0.47;
  torsoGroup.add(collar);

  const nameBadge = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.08, 0.045, 0.015)),
    metalMat
  );
  nameBadge.position.set(0.095, 0.35, 0.122);
  torsoGroup.add(nameBadge);

  // Neck + Head Group
  const headGroup = new THREE.Group();
  headGroup.position.y = 0.5;
  torsoGroup.add(headGroup);

  const neck = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.055, 0.065, 0.09, 14)),
    skinMat
  );
  neck.position.y = 0.03;
  headGroup.add(neck);

  // Sculpted Head (slightly elongated rounded head)
  const cranium = new THREE.Mesh(
    trackGeo(new THREE.SphereGeometry(0.132, 20, 18)),
    skinMat
  );
  cranium.scale.set(0.95, 1.08, 1.0);
  cranium.position.y = 0.18;
  cranium.castShadow = true;
  headGroup.add(cranium);

  // Nose + Ears
  const nose = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.026, 0.04, 0.035)),
    skinMat
  );
  nose.position.set(0, 0.165, 0.13);
  headGroup.add(nose);

  const earGeo = trackGeo(new THREE.SphereGeometry(0.028, 10, 10));
  [-1, 1].forEach((side) => {
    const ear = new THREE.Mesh(earGeo, skinMat);
    ear.scale.set(0.45, 1.0, 0.75);
    ear.position.set(side * 0.125, 0.175, 0);
    headGroup.add(ear);
  });

  // Eyes & Eyebrows
  const eyeGeo = trackGeo(new THREE.SphereGeometry(0.014, 10, 10));
  const browGeo = trackGeo(new THREE.BoxGeometry(0.035, 0.008, 0.01));
  [-0.044, 0.044].forEach((ex) => {
    const eye = new THREE.Mesh(eyeGeo, eyeMat);
    eye.position.set(ex, 0.195, 0.118);
    headGroup.add(eye);

    const brow = new THREE.Mesh(browGeo, hairMat);
    brow.position.set(ex, 0.222, 0.122);
    headGroup.add(brow);
  });

  // Layered Hair Volume (top crown + back + side sweep)
  const hairTop = new THREE.Mesh(
    trackGeo(new THREE.SphereGeometry(0.138, 18, 14, 0, Math.PI * 2, 0, Math.PI * 0.56)),
    hairMat
  );
  hairTop.scale.set(0.97, 1.06, 1.03);
  hairTop.position.set(0, 0.192, -0.005);
  hairTop.castShadow = true;
  headGroup.add(hairTop);

  const hairBack = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.22, 0.13, 0.1)),
    hairMat
  );
  hairBack.position.set(0, 0.165, -0.085);
  headGroup.add(hairBack);

  const hairFringe = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.19, 0.045, 0.06)),
    hairMat
  );
  hairFringe.position.set(0, 0.275, 0.085);
  hairFringe.rotation.x = 0.22;
  headGroup.add(hairFringe);

  // Articulated Arms (Left & Right)
  const buildArm = (side: -1 | 1): THREE.Group => {
    const shoulder = new THREE.Group();
    shoulder.position.set(side * 0.24, 0.42, 0);

    // Polo short sleeve
    const sleeve = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.056, 0.052, 0.17, 12)),
      shirtBlueMat
    );
    sleeve.position.y = -0.07;
    sleeve.castShadow = true;
    shoulder.add(sleeve);

    // Forearm
    const forearm = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.042, 0.036, 0.27, 12)),
      skinMat
    );
    forearm.position.y = -0.26;
    forearm.castShadow = true;
    shoulder.add(forearm);

    // Wristwatch on left arm
    if (side === -1) {
      const watch = new THREE.Mesh(
        trackGeo(new THREE.CylinderGeometry(0.04, 0.04, 0.022, 12)),
        metalMat
      );
      watch.position.y = -0.35;
      shoulder.add(watch);
    }

    // Hand
    const hand = new THREE.Mesh(
      trackGeo(new THREE.SphereGeometry(0.042, 12, 10)),
      skinMat
    );
    hand.scale.set(0.85, 1.15, 0.75);
    hand.position.y = -0.42;
    shoulder.add(hand);

    torsoGroup.add(shoulder);
    return shoulder;
  };

  const leftShoulder = buildArm(-1);
  const rightShoulder = buildArm(1);

  // Articulated Legs + Sneakers (Left & Right)
  const buildLeg = (side: -1 | 1): THREE.Group => {
    const hip = new THREE.Group();
    hip.position.set(side * 0.095, 0.84, 0);

    // Thigh + Shin trousers
    const legUpper = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.074, 0.062, 0.42, 14)),
      pantsMat
    );
    legUpper.position.y = -0.21;
    legUpper.castShadow = true;
    hip.add(legUpper);

    const legLower = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.06, 0.05, 0.36, 14)),
      pantsMat
    );
    legLower.position.y = -0.58;
    legLower.castShadow = true;
    hip.add(legLower);

    // Sneaker Upper + White Rubber Sole resting flush at Y = 0
    const shoeUpper = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.115, 0.075, 0.22)),
      shoeUpperMat
    );
    shoeUpper.position.set(0, -0.78, 0.035);
    shoeUpper.castShadow = true;
    hip.add(shoeUpper);

    const shoeSole = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.122, 0.03, 0.235)),
      soleMat
    );
    shoeSole.position.set(0, -0.825, 0.035);
    hip.add(shoeSole);

    bodyRig.add(hip);
    return hip;
  };

  const leftHip = buildLeg(-1);
  const rightHip = buildLeg(1);

  // Ensure all child meshes cast shadows cleanly
  bodyRig.traverse((obj) => {
    if ((obj as THREE.Mesh).isMesh) {
      obj.castShadow = true;
      obj.receiveShadow = true;
    }
  });

  let walkCycle = 0;

  const update = (delta: number, moveSpeed: number, elapsedTime: number) => {
    const speedRatio = THREE.MathUtils.clamp(moveSpeed / 4.2, 0, 1);

    if (speedRatio > 0.04) {
      walkCycle += delta * (4.5 + speedRatio * 7.5);
      const swing = Math.sin(walkCycle) * 0.65 * speedRatio;
      const bob = Math.abs(Math.sin(walkCycle)) * 0.045 * speedRatio;

      leftHip.rotation.x = swing;
      rightHip.rotation.x = -swing;

      leftShoulder.rotation.x = -swing * 0.85;
      rightShoulder.rotation.x = swing * 0.85;
      leftShoulder.rotation.z = -0.07;
      rightShoulder.rotation.z = 0.07;

      bodyRig.position.y = bob;
      torsoGroup.rotation.x = 0.08 * speedRatio;
      torsoGroup.rotation.y = Math.sin(walkCycle) * 0.06 * speedRatio;
      headGroup.rotation.x = -0.04 * speedRatio;
    } else {
      // Smoothly return limbs to natural standing pose + subtle idle breathing
      const breathe = Math.sin(elapsedTime * 2.2) * 0.015;
      leftHip.rotation.x = THREE.MathUtils.damp(leftHip.rotation.x, 0, 10, delta);
      rightHip.rotation.x = THREE.MathUtils.damp(rightHip.rotation.x, 0, 10, delta);
      leftShoulder.rotation.x = THREE.MathUtils.damp(leftShoulder.rotation.x, 0, 10, delta);
      rightShoulder.rotation.x = THREE.MathUtils.damp(rightShoulder.rotation.x, 0, 10, delta);
      leftShoulder.rotation.z = THREE.MathUtils.damp(leftShoulder.rotation.z, -0.06 - breathe, 8, delta);
      rightShoulder.rotation.z = THREE.MathUtils.damp(rightShoulder.rotation.z, 0.06 + breathe, 8, delta);

      bodyRig.position.y = THREE.MathUtils.damp(bodyRig.position.y, breathe * 0.4, 8, delta);
      torsoGroup.rotation.x = THREE.MathUtils.damp(torsoGroup.rotation.x, 0, 8, delta);
      torsoGroup.rotation.y = THREE.MathUtils.damp(torsoGroup.rotation.y, 0, 8, delta);
      headGroup.rotation.x = THREE.MathUtils.damp(headGroup.rotation.x, Math.sin(elapsedTime * 1.1) * 0.03, 6, delta);
    }
  };

  return {
    group: root,
    update,
    dispose: () => {
      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
      textures.forEach((t) => t.dispose());
    },
  };
}
