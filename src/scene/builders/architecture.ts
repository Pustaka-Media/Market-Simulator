import * as THREE from 'three';
import { StoreMaterials } from '../materials';
import { AABB, AnimatedHinge, InspectInfo, STORE_BOUNDS } from '../types';

export interface ArchitectureResult {
  group: THREE.Group;
  hinges: AnimatedHinge[];
  colliders: AABB[];
  clickableObjects: THREE.Object3D[];
  dispose: () => void;
}

function tagInspect(obj: THREE.Object3D, info: InspectInfo): void {
  obj.traverse((child) => {
    child.userData.inspectInfo = info;
  });
}

export function buildArchitecture(mats: StoreMaterials): ArchitectureResult {
  const group = new THREE.Group();
  group.name = 'IndomaretArchitecture';
  const geometries: THREE.BufferGeometry[] = [];
  const hinges: AnimatedHinge[] = [];
  const colliders: AABB[] = [];
  const clickableObjects: THREE.Object3D[] = [];

  const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
    geometries.push(g);
    return g;
  };

  const { width, depth, height, halfW, halfD } = STORE_BOUNDS;

  // 1. Glossy Ceramic Floor (60x60cm tiles across expanded 18m x 20m room)
  const floorGeo = trackGeo(new THREE.PlaneGeometry(width, depth));
  const floor = new THREE.Mesh(floorGeo, mats.floor);
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  group.add(floor);

  // Slim exterior fascia lip above storefront (keeps front terrace unobstructed from above)
  const canopy = new THREE.Group();
  const canopyDeck = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(width + 0.5, 0.12, 0.52)),
    mats.aluminum
  );
  canopyDeck.position.set(0, 3.24, halfD + 0.26);
  canopyDeck.castShadow = true;
  canopy.add(canopyDeck);

  const extSignFace = new THREE.Mesh(
    trackGeo(new THREE.PlaneGeometry(width + 0.4, 0.58)),
    mats.exteriorHeader
  );
  extSignFace.position.set(0, 3.58, halfD + 0.53);
  canopy.add(extSignFace);

  const extSignBack = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(width + 0.44, 0.62, 0.1)),
    mats.blueBrand
  );
  extSignBack.position.set(0, 3.58, halfD + 0.47);
  canopy.add(extSignBack);
  group.add(canopy);

  // 2. Clean Open-Top Cutaway Wall Caps (unobstructed permanent top-down view)
  const capH = 0.06;
  const backCap = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(width + 0.36, capH, 0.22)),
    mats.gondolaDark
  );
  backCap.position.set(0, height + capH / 2, -halfD - 0.09);
  group.add(backCap);

  const leftCap = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.22, capH, depth + 0.18)),
    mats.gondolaDark
  );
  leftCap.position.set(-halfW - 0.09, height + capH / 2, 0);
  group.add(leftCap);

  const rightCap = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.22, capH, depth + 0.18)),
    mats.gondolaDark
  );
  rightCap.position.set(halfW + 0.09, height + capH / 2, 0);
  group.add(rightCap);

  // 3. Interior Walls (Left, Right, Back) + Skirting Baseboards
  const wallThickness = 0.18;
  const backWall = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(width, height, wallThickness)),
    mats.wall
  );
  backWall.position.set(0, height / 2, -halfD - wallThickness / 2);
  backWall.receiveShadow = true;
  backWall.castShadow = true;
  group.add(backWall);

  const leftWall = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(wallThickness, height, depth)),
    mats.wall
  );
  leftWall.position.set(-halfW - wallThickness / 2, height / 2, 0);
  leftWall.receiveShadow = true;
  leftWall.castShadow = true;
  group.add(leftWall);

  const rightWall = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(wallThickness, height, depth)),
    mats.wall
  );
  rightWall.position.set(halfW + wallThickness / 2, height / 2, 0);
  rightWall.receiveShadow = true;
  rightWall.castShadow = true;
  group.add(rightWall);

  // Baseboards (plint lantai)
  const baseH = 0.12;
  const backBase = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(width, baseH, 0.03)),
    mats.baseboard
  );
  backBase.position.set(0, baseH / 2, -halfD + 0.015);
  group.add(backBase);

  const leftBase = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.03, baseH, depth)),
    mats.baseboard
  );
  leftBase.position.set(-halfW + 0.015, baseH / 2, 0);
  group.add(leftBase);

  const rightBase = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.03, baseH, depth)),
    mats.baseboard
  );
  rightBase.position.set(halfW - 0.015, baseH / 2, 0);
  group.add(rightBase);

  // 4. Indomaret Signature Tri-Color Upper Wall Friezes
  const friezeH = 0.56;
  const friezeY = height - 0.48;

  const backFrieze = new THREE.Mesh(
    trackGeo(new THREE.PlaneGeometry(width - 0.2, friezeH)),
    mats.friezeDrink
  );
  backFrieze.position.set(0, friezeY, -halfD + 0.02);
  group.add(backFrieze);

  const rightFrieze = new THREE.Mesh(
    trackGeo(new THREE.PlaneGeometry(depth - 0.4, friezeH)),
    mats.friezeSnack
  );
  rightFrieze.rotation.y = -Math.PI / 2;
  rightFrieze.position.set(halfW - 0.02, friezeY, 0);
  group.add(rightFrieze);

  const leftFrieze = new THREE.Mesh(
    trackGeo(new THREE.PlaneGeometry(depth - 0.4, friezeH)),
    mats.friezeDaily
  );
  leftFrieze.rotation.y = Math.PI / 2;
  leftFrieze.position.set(-halfW + 0.02, friezeY, 0);
  group.add(leftFrieze);

  // 5. Front Glass Storefront (Z = +halfD) with Aluminum Frames & Interactive Double Doors
  const storefrontGroup = new THREE.Group();
  const sfZ = halfD;
  const kneeWidth = halfW - 1.65;

  const leftKnee = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(kneeWidth, 0.32, 0.14)),
    mats.blueBrand
  );
  leftKnee.position.set(-1.65 - kneeWidth / 2, 0.16, sfZ);
  leftKnee.castShadow = true;
  leftKnee.receiveShadow = true;
  storefrontGroup.add(leftKnee);

  const rightKnee = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(kneeWidth, 0.32, 0.14)),
    mats.blueBrand
  );
  rightKnee.position.set(1.65 + kneeWidth / 2, 0.16, sfZ);
  rightKnee.castShadow = true;
  rightKnee.receiveShadow = true;
  storefrontGroup.add(rightKnee);

  const sfHeader = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(width, 0.48, 0.18)),
    mats.blueBrand
  );
  sfHeader.position.set(0, height - 0.24, sfZ);
  storefrontGroup.add(sfHeader);

  const sfRedStripe = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(width, 0.08, 0.2)),
    mats.redBrand
  );
  sfRedStripe.position.set(0, height - 0.52, sfZ);
  storefrontGroup.add(sfRedStripe);

  const sfYellowStripe = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(width, 0.05, 0.2)),
    mats.yellowBrand
  );
  sfYellowStripe.position.set(0, height - 0.46, sfZ);
  storefrontGroup.add(sfYellowStripe);

  // Aluminum vertical mullions across the 18m storefront
  const mullionPositions = [
    -halfW + 0.06,
    -6.5,
    -4.1,
    -1.65,
    1.65,
    4.1,
    6.5,
    halfW - 0.06,
  ];
  const mullionGeo = trackGeo(new THREE.BoxGeometry(0.08, height - 0.56, 0.1));
  mullionPositions.forEach((mx) => {
    const mullion = new THREE.Mesh(mullionGeo, mats.aluminum);
    mullion.position.set(mx, (height - 0.56) / 2, sfZ);
    mullion.castShadow = true;
    storefrontGroup.add(mullion);
  });

  const doorTransom = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(3.3, 0.08, 0.1)),
    mats.aluminum
  );
  doorTransom.position.set(0, 2.28, sfZ);
  storefrontGroup.add(doorTransom);

  // Fixed glass panes between mullions on left & right wings
  const glassBays: Array<[number, number]> = [
    [-halfW + 0.06, -6.5],
    [-6.5, -4.1],
    [-4.1, -1.65],
    [1.65, 4.1],
    [4.1, 6.5],
    [6.5, halfW - 0.06],
  ];
  glassBays.forEach(([x0, x1]) => {
    const bw = x1 - x0 - 0.08;
    const gPane = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(bw, height - 0.88, 0.02)),
      mats.glass
    );
    gPane.position.set((x0 + x1) / 2, 0.32 + (height - 0.88) / 2, sfZ);
    gPane.renderOrder = 2;
    storefrontGroup.add(gPane);
  });

  const transomGlass = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(3.22, height - 2.86, 0.02)),
    mats.glass
  );
  transomGlass.position.set(0, 2.32 + (height - 2.86) / 2, sfZ);
  transomGlass.renderOrder = 2;
  storefrontGroup.add(transomGlass);

  // Double Interactive Glass Entrance Doors
  const buildDoorLeaf = (side: 'left' | 'right'): THREE.Group => {
    const dir = side === 'left' ? 1 : -1;
    const doorW = 1.56;
    const doorH = 2.22;
    const pivot = new THREE.Group();
    pivot.position.set(side === 'left' ? -1.6 : 1.6, 0, sfZ);

    const leaf = new THREE.Group();
    const topRail = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(doorW, 0.1, 0.05)),
      mats.aluminum
    );
    topRail.position.set(dir * (doorW / 2), doorH - 0.05, 0);
    leaf.add(topRail);

    const botRail = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(doorW, 0.14, 0.05)),
      mats.aluminum
    );
    botRail.position.set(dir * (doorW / 2), 0.07, 0);
    leaf.add(botRail);

    const outerStile = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.07, doorH, 0.05)),
      mats.aluminum
    );
    outerStile.position.set(dir * 0.035, doorH / 2, 0);
    leaf.add(outerStile);

    const innerStile = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.07, doorH, 0.05)),
      mats.aluminum
    );
    innerStile.position.set(dir * (doorW - 0.035), doorH / 2, 0);
    leaf.add(innerStile);

    const pane = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(doorW - 0.14, doorH - 0.24, 0.02)),
      mats.glass
    );
    pane.position.set(dir * (doorW / 2), doorH / 2, 0);
    pane.renderOrder = 3;
    leaf.add(pane);

    const decal = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.95, 0.34, 0.026)),
      mats.doorDecal
    );
    decal.position.set(dir * (doorW / 2), 1.38, 0);
    leaf.add(decal);

    const handleOffset = dir * (doorW - 0.22);
    [-0.06, 0.06].forEach((hz) => {
      const bar = new THREE.Mesh(
        trackGeo(new THREE.CylinderGeometry(0.016, 0.016, 0.62, 16)),
        mats.stainless
      );
      bar.position.set(handleOffset, 1.08, hz);
      leaf.add(bar);

      [-0.24, 0.24].forEach((hy) => {
        const standoff = new THREE.Mesh(
          trackGeo(new THREE.CylinderGeometry(0.012, 0.012, 0.06, 12)),
          mats.stainless
        );
        standoff.rotation.x = Math.PI / 2;
        standoff.position.set(handleOffset, 1.08 + hy, hz * 0.5);
        leaf.add(standoff);
      });
    });

    pivot.add(leaf);
    return pivot;
  };

  const leftDoorPivot = buildDoorLeaf('left');
  const rightDoorPivot = buildDoorLeaf('right');

  const doorInspectInfo: InspectInfo = {
    id: 'pintu-utama',
    name: 'Pintu Kaca Utama Minimarket',
    category: 'Akses Masuk',
    detail: 'Pintu kaca aluminium ganda.',
    interactiveHint: 'Klik untuk buka / tutup pintu',
  };
  tagInspect(leftDoorPivot, doorInspectInfo);
  tagInspect(rightDoorPivot, doorInspectInfo);

  storefrontGroup.add(leftDoorPivot);
  storefrontGroup.add(rightDoorPivot);

  hinges.push(
    {
      id: 'door-left',
      pivot: leftDoorPivot,
      closedAngle: 0,
      openAngle: -Math.PI * 0.45,
      isOpen: false,
      currentAngle: 0,
      kind: 'entrance',
    },
    {
      id: 'door-right',
      pivot: rightDoorPivot,
      closedAngle: 0,
      openAngle: Math.PI * 0.45,
      isOpen: false,
      currentAngle: 0,
      kind: 'entrance',
    }
  );
  clickableObjects.push(leftDoorPivot, rightDoorPivot);

  group.add(storefrontGroup);

  colliders.push(
    // Front storefront left & right wings (center doorway X ∈ [-1.65, 1.65] is passable)
    { minX: -halfW - 0.25, maxX: -1.65, minZ: halfD - 0.25, maxZ: halfD + 0.25 },
    { minX: 1.65, maxX: halfW + 0.25, minZ: halfD - 0.25, maxZ: halfD + 0.25 },
    // Back, left, and right perimeter walls
    { minX: -halfW - 0.25, maxX: halfW + 0.25, minZ: -halfD - 0.25, maxZ: -halfD + 0.15 },
    { minX: -halfW - 0.25, maxX: -halfW + 0.15, minZ: -halfD - 0.25, maxZ: halfD + 0.25 },
    { minX: halfW - 0.15, maxX: halfW + 0.25, minZ: -halfD - 0.25, maxZ: halfD + 0.25 }
  );

  return {
    group,
    hinges,
    colliders,
    clickableObjects,
    dispose: () => {
      geometries.forEach((g) => g.dispose());
    },
  };
}
