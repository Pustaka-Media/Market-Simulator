import * as THREE from 'three';

export interface InspectInfo {
  id: string;
  name: string;
  category: string;
  detail: string;
  interactiveHint?: string;
}

export interface AABB {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
}

export interface AnimatedHinge {
  id: string;
  pivot: THREE.Object3D;
  closedAngle: number;
  openAngle: number;
  isOpen: boolean;
  currentAngle: number;
  kind: 'entrance' | 'chiller';
}

export const STORE_BOUNDS = {
  width: 18,
  depth: 20,
  height: 3.6,
  halfW: 9,
  halfD: 10,
};

export const TOP_DOWN_CAMERA = {
  position: [0, 34, 4.2] as [number, number, number],
  target: [0, 0, 3.0] as [number, number, number],
};
