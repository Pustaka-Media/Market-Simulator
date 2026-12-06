import * as THREE from 'three';
import { StoreMaterials } from '../materials';
import { AABB, STORE_BOUNDS } from '../types';

export interface EnvironmentResult {
  group: THREE.Group;
  colliders: AABB[];
  dispose: () => void;
}

function seededRand(seed: number): () => number {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

export function buildExteriorEnvironment(
  mats: StoreMaterials
): EnvironmentResult {
  const group = new THREE.Group();
  group.name = 'ExteriorEnvironment';
  const geometries: THREE.BufferGeometry[] = [];
  const colliders: AABB[] = [];
  const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
    geometries.push(g);
    return g;
  };

  const { width, depth, halfW, halfD } = STORE_BOUNDS;

  // 1. Expansive Green Grass Lawn (Rumput Hijau) surrounding the expanded 18m x 20m store
  const grassGround = new THREE.Mesh(
    trackGeo(new THREE.PlaneGeometry(110, 110)),
    mats.grass
  );
  grassGround.rotation.x = -Math.PI / 2;
  grassGround.position.set(0, -0.08, 4);
  grassGround.receiveShadow = true;
  group.add(grassGround);

  // 2. Front Terrace (Teras Depan Pintu) & Parking Apron
  const terraceW = width + 1.6;
  const terraceD = 3.4;
  const terraceDeck = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(terraceW, 0.08, terraceD)),
    mats.paving
  );
  terraceDeck.position.set(0, -0.025, halfD + terraceD / 2);
  terraceDeck.receiveShadow = true;
  group.add(terraceDeck);

  const frontCurb = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(terraceW + 0.16, 0.1, 0.18)),
    mats.curbConcrete
  );
  frontCurb.position.set(0, -0.015, halfD + terraceD);
  frontCurb.receiveShadow = true;
  group.add(frontCurb);

  const apronD = 3.4;
  const parkingApron = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(terraceW + 3.6, 0.04, apronD)),
    mats.paving
  );
  parkingApron.position.set(0, -0.055, halfD + terraceD + apronD / 2);
  parkingApron.receiveShadow = true;
  group.add(parkingApron);

  // Yellow parking wheel-stops along wider front parking apron
  const bumperGeo = trackGeo(new THREE.BoxGeometry(1.5, 0.1, 0.16));
  [-7.2, -4.8, -2.4, 2.4, 4.8, 7.2].forEach((bx) => {
    const bumper = new THREE.Mesh(bumperGeo, mats.yellowBrand);
    bumper.position.set(bx, 0.01, halfD + terraceD + 0.85);
    bumper.castShadow = true;
    bumper.receiveShadow = true;
    group.add(bumper);
  });

  // Outdoor Planter Boxes with ornamental shrubs flanking the entrance terrace
  const planterBoxGeo = trackGeo(new THREE.BoxGeometry(1.8, 0.36, 0.56));
  [-6.8, 6.8].forEach((px) => {
    const planter = new THREE.Mesh(planterBoxGeo, mats.curbConcrete);
    planter.position.set(px, 0.18, halfD + terraceD - 0.45);
    planter.castShadow = true;
    planter.receiveShadow = true;
    group.add(planter);
    colliders.push({
      minX: px - 0.95,
      maxX: px + 0.95,
      minZ: halfD + terraceD - 0.8,
      maxZ: halfD + terraceD - 0.1,
    });

    const shrubGeo = trackGeo(new THREE.DodecahedronGeometry(0.24, 1));
    [-0.55, 0, 0.55].forEach((ox) => {
      const shrub = new THREE.Mesh(shrubGeo, mats.grass);
      shrub.position.set(px + ox, 0.42, halfD + terraceD - 0.45);
      shrub.castShadow = true;
      group.add(shrub);
    });
  });

  // Outdoor Wooden Terrace Bench on left & right terrace wings
  const buildBench = (bx: number) => {
    const benchGroup = new THREE.Group();
    const benchSeat = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(1.5, 0.06, 0.44)),
      mats.woodWarm
    );
    benchSeat.position.y = 0.42;
    benchSeat.castShadow = true;
    benchGroup.add(benchSeat);
    const benchLegGeo = trackGeo(new THREE.BoxGeometry(0.08, 0.42, 0.38));
    [-0.6, 0.6].forEach((lx) => {
      const leg = new THREE.Mesh(benchLegGeo, mats.gondolaDark);
      leg.position.set(lx, 0.21, 0);
      benchGroup.add(leg);
    });
    benchGroup.position.set(bx, 0.015, halfD + 1.2);
    group.add(benchGroup);
    colliders.push({
      minX: bx - 0.8,
      maxX: bx + 0.8,
      minZ: halfD + 0.92,
      maxZ: halfD + 1.48,
    });
  };
  buildBench(-4.2);
  buildBench(4.2);

  // 3. Asphalt Street (Jalan Raya di Depan Pintu)
  const roadD = 6.0;
  const roadZ = halfD + terraceD + apronD + roadD / 2; // ~19.8
  const roadW = 96;
  const roadMesh = new THREE.Mesh(
    trackGeo(new THREE.PlaneGeometry(roadW, roadD)),
    mats.asphalt
  );
  roadMesh.rotation.x = -Math.PI / 2;
  roadMesh.position.set(0, -0.045, roadZ);
  roadMesh.receiveShadow = true;
  group.add(roadMesh);

  const roadCurbGeo = trackGeo(new THREE.BoxGeometry(roadW, 0.1, 0.22));
  const nearCurb = new THREE.Mesh(roadCurbGeo, mats.curbConcrete);
  nearCurb.position.set(0, -0.02, roadZ - roadD / 2 - 0.11);
  nearCurb.receiveShadow = true;
  group.add(nearCurb);

  const farCurb = new THREE.Mesh(roadCurbGeo, mats.curbConcrete);
  farCurb.position.set(0, -0.02, roadZ + roadD / 2 + 0.11);
  farCurb.receiveShadow = true;
  group.add(farCurb);

  const farSidewalk = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(roadW, 0.06, 1.8)),
    mats.paving
  );
  farSidewalk.position.set(0, -0.045, roadZ + roadD / 2 + 1.12);
  farSidewalk.receiveShadow = true;
  group.add(farSidewalk);

  // Zebra Crossing stripes aligned with the entrance doors
  const zebraGeo = trackGeo(new THREE.BoxGeometry(0.46, 0.008, 4.4));
  [-1.2, -0.4, 0.4, 1.2].forEach((zx) => {
    const stripe = new THREE.Mesh(zebraGeo, mats.gondolaWhite);
    stripe.position.set(zx, -0.039, roadZ);
    stripe.receiveShadow = true;
    group.add(stripe);
  });

  // Exterior Indomaret Tri-Color Wall Band around outer sides
  const extBandBlue = trackGeo(new THREE.BoxGeometry(0.03, 0.45, depth + 0.2));
  [-halfW - 0.2, halfW + 0.2].forEach((wx) => {
    const sideBand = new THREE.Mesh(extBandBlue, mats.blueBrand);
    sideBand.position.set(wx, 3.12, 0);
    group.add(sideBand);
  });

  // 4. Perimeter Hedges & Composite Trees around expanded 18m x 20m walls
  const rand = seededRand(88421);

  const treeCoords: Array<[number, number, number]> = [
    // Left side exterior grass (outside X = -9)
    [-11.8, -8.5, 1.15],
    [-12.6, -3.5, 1.05],
    [-11.6, 1.8, 1.2],
    [-12.8, 6.8, 1.1],
    [-14.2, 11.8, 1.25],
    // Right side exterior grass (outside X = +9)
    [11.8, -8.2, 1.1],
    [12.6, -3.0, 1.25],
    [11.6, 2.2, 1.0],
    [12.4, 7.2, 1.15],
    [14.2, 11.8, 1.2],
    // Back wall exterior garden (outside Z = -10)
    [-8.6, -12.8, 1.2],
    [-4.2, -13.4, 1.05],
    [0.2, -12.9, 1.15],
    [4.6, -13.5, 1.1],
    [9.0, -12.8, 1.2],
    // Street trees along far curb across the road
    [-13.0, roadZ + 5.3, 1.15],
    [-6.5, roadZ + 5.1, 1.1],
    [0.4, roadZ + 5.4, 1.25],
    [7.0, roadZ + 5.2, 1.05],
    [13.4, roadZ + 5.3, 1.15],
  ];

  const treeCount = treeCoords.length;
  const trunkGeo = trackGeo(new THREE.CylinderGeometry(0.16, 0.24, 1.9, 10));
  trunkGeo.translate(0, 0.95, 0);

  const rootGeo = trackGeo(new THREE.ConeGeometry(0.42, 0.45, 8));
  rootGeo.translate(0, 0.22, 0);

  const branchGeo = trackGeo(new THREE.CylinderGeometry(0.06, 0.1, 0.95, 7));
  branchGeo.translate(0, 0.45, 0);

  const crownGeo = trackGeo(new THREE.IcosahedronGeometry(0.95, 1));

  const trunkInst = new THREE.InstancedMesh(trunkGeo, mats.bark, treeCount);
  const rootInst = new THREE.InstancedMesh(rootGeo, mats.bark, treeCount);
  const branchInst = new THREE.InstancedMesh(branchGeo, mats.bark, treeCount * 3);
  const crownInst = new THREE.InstancedMesh(crownGeo, mats.foliage, treeCount * 5);

  const dummy = new THREE.Object3D();
  const crownColors = [0x2e7d32, 0x388e3c, 0x43a047, 0x1b5e20, 0x4caf50];
  const colorObj = new THREE.Color();

  treeCoords.forEach(([tx, tz, baseScale], idx) => {
    const s = baseScale * (0.92 + rand() * 0.18);
    const baseY = -0.08;

    dummy.position.set(tx, baseY, tz);
    dummy.rotation.set(0, rand() * Math.PI * 2, 0);
    dummy.scale.set(s, s, s);
    dummy.updateMatrix();
    trunkInst.setMatrixAt(idx, dummy.matrix);
    rootInst.setMatrixAt(idx, dummy.matrix);
    colliders.push({
      minX: tx - 0.42 * s,
      maxX: tx + 0.42 * s,
      minZ: tz - 0.42 * s,
      maxZ: tz + 0.42 * s,
    });

    for (let b = 0; b < 3; b++) {
      const angle = (b / 3) * Math.PI * 2 + rand() * 0.4;
      dummy.position.set(tx, baseY + 1.45 * s, tz);
      dummy.rotation.set(0.55, angle, 0);
      dummy.scale.set(s, s, s);
      dummy.updateMatrix();
      branchInst.setMatrixAt(idx * 3 + b, dummy.matrix);
    }

    const offsets: Array<[number, number, number, number]> = [
      [0, 2.85, 0, 1.15],
      [0.62, 2.35, 0.3, 0.86],
      [-0.62, 2.4, -0.28, 0.88],
      [0.25, 2.45, -0.6, 0.84],
      [-0.28, 2.42, 0.62, 0.82],
    ];

    offsets.forEach(([ox, oy, oz, cs], cIdx) => {
      dummy.position.set(tx + ox * s, baseY + oy * s, tz + oz * s);
      dummy.rotation.set(rand() * 0.6, rand() * Math.PI * 2, rand() * 0.6);
      dummy.scale.set(s * cs, s * cs * 0.82, s * cs);
      dummy.updateMatrix();
      const flatIdx = idx * 5 + cIdx;
      crownInst.setMatrixAt(flatIdx, dummy.matrix);
      colorObj.setHex(crownColors[(idx + cIdx) % crownColors.length]);
      colorObj.offsetHSL(0, (rand() - 0.5) * 0.06, (rand() - 0.5) * 0.06);
      crownInst.setColorAt(flatIdx, colorObj);
    });
  });

  [trunkInst, rootInst, branchInst, crownInst].forEach((inst) => {
    inst.instanceMatrix.needsUpdate = true;
    inst.computeBoundingSphere();
    inst.castShadow = true;
    inst.receiveShadow = true;
    group.add(inst);
  });
  if (crownInst.instanceColor) crownInst.instanceColor.needsUpdate = true;

  // Perimeter ornamental shrubs hugging the left, right, and back exterior walls
  const shrubPositions: Array<[number, number]> = [];
  for (let z = -9.0; z <= 9.0; z += 1.5) {
    shrubPositions.push([-halfW - 0.65, z], [halfW + 0.65, z]);
  }
  for (let x = -8.2; x <= 8.2; x += 1.5) {
    shrubPositions.push([x, -halfD - 0.65]);
  }

  const hedgeGeo = trackGeo(new THREE.DodecahedronGeometry(0.36, 1));
  const hedgeInst = new THREE.InstancedMesh(
    hedgeGeo,
    mats.foliage,
    shrubPositions.length
  );
  shrubPositions.forEach(([sx, sz], i) => {
    dummy.position.set(sx, 0.14, sz);
    dummy.rotation.set(0, rand() * Math.PI, 0);
    const sc = 0.85 + rand() * 0.35;
    dummy.scale.set(sc, sc * 0.72, sc);
    dummy.updateMatrix();
    hedgeInst.setMatrixAt(i, dummy.matrix);
    colorObj.setHex(i % 2 === 0 ? 0x2e7d32 : 0x388e3c);
    hedgeInst.setColorAt(i, colorObj);
  });
  hedgeInst.instanceMatrix.needsUpdate = true;
  if (hedgeInst.instanceColor) hedgeInst.instanceColor.needsUpdate = true;
  hedgeInst.computeBoundingSphere();
  hedgeInst.castShadow = true;
  hedgeInst.receiveShadow = true;
  group.add(hedgeInst);

  return {
    group,
    colliders,
    dispose: () => {
      geometries.forEach((g) => g.dispose());
    },
  };
}
