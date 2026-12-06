import * as THREE from 'three';
import { StoreMaterials } from '../materials';
import { ShelfSlot } from './fixtures';

export interface ProductsResult {
  group: THREE.Group;
  dispose: () => void;
}

interface InstanceTransform {
  x: number;
  y: number;
  z: number;
  ry: number;
  sx: number;
  sy: number;
  sz: number;
  color: THREE.Color;
}

const SNACK_PALETTE = [0xdc2626, 0xf97316, 0xeab308, 0x0284c7, 0x7c3aed, 0x16a34a];
const NOODLE_PALETTE = [0xef4444, 0xfacc15, 0x22c55e, 0xf97316, 0xb91c1c];
const DAILY_PALETTE = [0x0ea5e9, 0x8b5cf6, 0xec4899, 0x14b8a6, 0xf59e0b, 0x005baa];
const DRINK_PALETTE = [0x38bdf8, 0x22c55e, 0xdc2626, 0xf59e0b, 0x78350f, 0xe2e8f0];
const BAKERY_PALETTE = [0xd97706, 0xb45309, 0xfbbf24, 0x92400e];

function seededRand(seed: number): () => number {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

export function buildStockedProducts(
  slots: ShelfSlot[],
  mats: StoreMaterials
): ProductsResult {
  const group = new THREE.Group();
  group.name = 'StockedProducts';
  const geometries: THREE.BufferGeometry[] = [];
  const materials: THREE.Material[] = [];

  const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
    geometries.push(g);
    return g;
  };

  // Distinct procedural product geometries pivoted at bottom-center (Y = 0)
  // 1. Box pack (Instant noodles, cereal, biscuits, detergent)
  const boxGeo = trackGeo(new THREE.BoxGeometry(0.12, 0.17, 0.08));
  boxGeo.translate(0, 0.085, 0);

  // 2. Lathe Bottle (Mineral water, iced tea, shampoo, cooking oil)
  const bottlePoints = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.036, 0.0),
    new THREE.Vector2(0.038, 0.09),
    new THREE.Vector2(0.034, 0.13),
    new THREE.Vector2(0.014, 0.165),
    new THREE.Vector2(0.015, 0.19),
    new THREE.Vector2(0.0, 0.19),
  ];
  const bottleGeo = trackGeo(new THREE.LatheGeometry(bottlePoints, 14));

  // 3. Aluminum Beverage Can (Coffee, soda)
  const canGeo = trackGeo(new THREE.CylinderGeometry(0.031, 0.031, 0.125, 14));
  canGeo.translate(0, 0.0625, 0);

  // 4. Tapered Snack Pouch (Chips, wafer bags)
  const pouchGeo = trackGeo(new THREE.CylinderGeometry(0.042, 0.064, 0.19, 4));
  pouchGeo.rotateY(Math.PI / 4);
  pouchGeo.scale(1.15, 1, 0.55);
  pouchGeo.translate(0, 0.095, 0);

  // 5. Bread Loaf (Rounded top box via Cylinder + Box look using scaled cylinder)
  const loafGeo = trackGeo(new THREE.BoxGeometry(0.14, 0.11, 0.18));
  loafGeo.translate(0, 0.055, 0);

  const boxList: InstanceTransform[] = [];
  const bottleList: InstanceTransform[] = [];
  const canList: InstanceTransform[] = [];
  const pouchList: InstanceTransform[] = [];
  const loafList: InstanceTransform[] = [];

  const rand = seededRand(20261206);

  slots.forEach((slot) => {
    const palette =
      slot.kind === 'snack' || slot.kind === 'promo'
        ? SNACK_PALETTE
        : slot.kind === 'noodle'
          ? NOODLE_PALETTE
          : slot.kind === 'daily'
            ? DAILY_PALETTE
            : slot.kind === 'drink'
              ? DRINK_PALETTE
              : slot.kind === 'bakery'
                ? BAKERY_PALETTE
                : SNACK_PALETTE;

    const stepAlong = slot.kind === 'drink' ? 0.11 : slot.kind === 'bakery' ? 0.2 : 0.15;
    const countAlong = Math.max(1, Math.floor(slot.length / stepAlong));
    const rowsDeep = slot.depth > 0.22 ? 2 : 1;

    for (let r = 0; r < rowsDeep; r++) {
      const depthOffset = rowsDeep === 1 ? 0 : (r === 0 ? 0.075 : -0.075) * slot.facing;

      for (let i = 0; i < countAlong; i++) {
        // Leave occasional realistic 8% shelf gaps
        if (rand() < 0.08) continue;

        const alongOffset = -slot.length / 2 + stepAlong * (i + 0.5);
        const jitterX = (rand() - 0.5) * 0.012;
        const jitterZ = (rand() - 0.5) * 0.012;

        const x =
          slot.axis === 'z'
            ? slot.centerX + depthOffset + jitterX
            : slot.centerX + alongOffset + jitterX;
        const z =
          slot.axis === 'z'
            ? slot.centerZ + alongOffset + jitterZ
            : slot.centerZ + depthOffset + jitterZ;

        const ry =
          (slot.axis === 'z'
            ? slot.facing === 1
              ? Math.PI / 2
              : -Math.PI / 2
            : slot.facing === 1
              ? 0
              : Math.PI) +
          (rand() - 0.5) * 0.14;

        // Group same product color per facing column (realistic supermarket planogram!)
        const colorHex = palette[(i + Math.floor(slot.topY * 5)) % palette.length];
        const color = new THREE.Color(colorHex);
        // Subtle +/- 8% tint variance
        color.offsetHSL(0, (rand() - 0.5) * 0.06, (rand() - 0.5) * 0.06);

        const scaleVar = 0.92 + rand() * 0.16;

        if (slot.kind === 'drink') {
          if (i % 3 === 2) {
            canList.push({ x, y: slot.topY, z, ry, sx: 1, sy: scaleVar, sz: 1, color });
          } else {
            bottleList.push({ x, y: slot.topY, z, ry, sx: 1, sy: scaleVar, sz: 1, color });
          }
        } else if (slot.kind === 'bakery') {
          loafList.push({ x, y: slot.topY, z, ry, sx: 1, sy: scaleVar, sz: 1, color });
        } else if (slot.kind === 'snack' || slot.kind === 'promo') {
          if (i % 2 === 0) {
            pouchList.push({ x, y: slot.topY, z, ry, sx: 1, sy: scaleVar, sz: 1, color });
          } else {
            boxList.push({ x, y: slot.topY, z, ry, sx: 1, sy: scaleVar, sz: 1, color });
          }
        } else if (slot.kind === 'daily') {
          if (i % 3 === 0) {
            bottleList.push({
              x,
              y: slot.topY,
              z,
              ry,
              sx: 1.15,
              sy: 1.05 * scaleVar,
              sz: 1.15,
              color,
            });
          } else {
            boxList.push({
              x,
              y: slot.topY,
              z,
              ry,
              sx: 1.15,
              sy: 1.15 * scaleVar,
              sz: 1.15,
              color,
            });
          }
        } else if (slot.kind === 'impulse') {
          boxList.push({ x, y: slot.topY, z, ry, sx: 0.72, sy: 0.65, sz: 0.72, color });
        } else {
          // noodle
          boxList.push({ x, y: slot.topY, z, ry, sx: 1.05, sy: 0.88 * scaleVar, sz: 1.05, color });
        }
      }
    }
  });

  const buildInstanced = (
    geo: THREE.BufferGeometry,
    items: InstanceTransform[],
    mat: THREE.Material,
    castShadow: boolean
  ) => {
    if (items.length === 0) return;
    const mesh = new THREE.InstancedMesh(geo, mat, items.length);
    const dummy = new THREE.Object3D();

    items.forEach((item, idx) => {
      dummy.position.set(item.x, item.y, item.z);
      dummy.rotation.set(0, item.ry, 0);
      dummy.scale.set(item.sx, item.sy, item.sz);
      dummy.updateMatrix();
      mesh.setMatrixAt(idx, dummy.matrix);
      mesh.setColorAt(idx, item.color);
    });

    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    mesh.computeBoundingSphere();
    mesh.castShadow = castShadow;
    mesh.receiveShadow = true;
    group.add(mesh);
  };

  // Glossy packaging material for bottles & cans, semi-matte for boxes/pouches
  const bottleMat = new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    roughness: 0.18,
    metalness: 0.05,
    clearcoat: 0.65,
  });
  const canMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    roughness: 0.24,
    metalness: 0.72,
  });
  const packMat = new THREE.MeshStandardMaterial({
    map: mats.productAtlas.map,
    roughness: 0.48,
    metalness: 0.04,
  });
  const loafMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    roughness: 0.75,
    metalness: 0.0,
  });
  materials.push(bottleMat, canMat, packMat, loafMat);

  buildInstanced(boxGeo, boxList, packMat, true);
  buildInstanced(pouchGeo, pouchList, packMat, true);
  buildInstanced(bottleGeo, bottleList, bottleMat, false);
  buildInstanced(canGeo, canList, canMat, false);
  buildInstanced(loafGeo, loafList, loafMat, false);

  return {
    group,
    dispose: () => {
      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
    },
  };
}
