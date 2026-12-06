import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { buildArchitecture } from '../scene/builders/architecture';
import { buildCharacter } from '../scene/builders/character';
import { buildExteriorEnvironment } from '../scene/builders/environment';
import { createStoreMaterials } from '../scene/materials';
import { soundEngine } from '../scene/sound';
import { AABB, AnimatedHinge } from '../scene/types';

interface JoystickState {
  visible: boolean;
  originX: number;
  originY: number;
  knobX: number;
  knobY: number;
}

const JOYSTICK_RADIUS = 40;
const CHAR_RADIUS = 0.34;
const CHAR_MAX_SPEED = 4.6;

function detectSoftwareGl(): boolean {
  try {
    const probe = document.createElement('canvas');
    const gl = probe.getContext('webgl2');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

function computeFollowCameraHeight(width: number, height: number): number {
  const aspect = width / Math.max(height, 1);
  // Keep character clearly detailed while showing room walls & surrounding yard
  const halfSpan = 6.2;
  const tanHalfFov = Math.tan(THREE.MathUtils.degToRad(48 / 2));
  const distForWidth = halfSpan / (tanHalfFov * Math.max(aspect, 0.42));
  return THREE.MathUtils.clamp(Math.max(distForWidth, 16.5), 16.5, 28);
}

function collides(x: number, z: number, radius: number, boxes: AABB[]): boolean {
  // World perimeter bounds (includes surrounding grass, trees, terrace, and asphalt road)
  if (x < -16.5 || x > 16.5 || z < -14.0 || z > 24.5) return true;
  for (let i = 0; i < boxes.length; i++) {
    const b = boxes[i];
    if (
      x + radius > b.minX &&
      x - radius < b.maxX &&
      z + radius > b.minZ &&
      z - radius < b.maxZ
    ) {
      return true;
    }
  }
  return false;
}

function shortestAngleDiff(from: number, to: number): number {
  let diff = ((to - from + Math.PI) % (Math.PI * 2)) - Math.PI;
  if (diff < -Math.PI) diff += Math.PI * 2;
  return diff;
}

export const MarketViewport: React.FC = () => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [contextLost, setContextLost] = useState(false);

  const [joystick, setJoystick] = useState<JoystickState>({
    visible: false,
    originX: 0,
    originY: 0,
    knobX: 0,
    knobY: 0,
  });

  // Mutable input vector shared with WebGL animation loop without re-renders
  const moveInputRef = useRef<{ x: number; z: number }>({ x: 0, z: 0 });
  const zoomScaleRef = useRef<number>(1);
  const activePointerIdRef = useRef<number | null>(null);
  const originRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareGl();

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 0.96;
    renderer.setPixelRatio(
      isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2)
    );
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    container.appendChild(renderer.domElement);

    const handleContextLost = (e: Event) => {
      e.preventDefault();
      setContextLost(true);
    };
    const handleContextRestored = () => {
      setContextLost(false);
    };
    renderer.domElement.addEventListener('webglcontextlost', handleContextLost);
    renderer.domElement.addEventListener(
      'webglcontextrestored',
      handleContextRestored
    );

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0xc8e6c9);
    scene.fog = new THREE.FogExp2(0xc8e6c9, 0.003);

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTarget = pmremGenerator.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envTarget.texture;
    pmremGenerator.dispose();

    const camera = new THREE.PerspectiveCamera(
      48,
      container.clientWidth / Math.max(container.clientHeight, 1),
      0.2,
      160
    );

    // Balanced outdoor sunlight + soft interior fill
    const hemiLight = new THREE.HemisphereLight(0xf0f9ff, 0x3f7d32, 0.82);
    scene.add(hemiLight);

    const sunKey = new THREE.DirectionalLight(0xfffbeb, 1.25);
    sunKey.position.set(16, 28, 18);
    sunKey.castShadow = !isSoftwareGl;
    sunKey.shadow.mapSize.width = 2048;
    sunKey.shadow.mapSize.height = 2048;
    sunKey.shadow.camera.near = 2;
    sunKey.shadow.camera.far = 78;
    sunKey.shadow.camera.left = -28;
    sunKey.shadow.camera.right = 28;
    sunKey.shadow.camera.top = 28;
    sunKey.shadow.camera.bottom = -24;
    sunKey.shadow.bias = -0.0005;
    sunKey.shadow.normalBias = 0.02;
    scene.add(sunKey);

    const retailFillA = new THREE.PointLight(0xf8fafc, 12, 26, 1.45);
    retailFillA.position.set(-3.5, 3.2, 2.5);
    scene.add(retailFillA);

    const retailFillB = new THREE.PointLight(0xf8fafc, 12, 26, 1.45);
    retailFillB.position.set(3.5, 3.2, -3.5);
    scene.add(retailFillB);

    const maxAniso = renderer.capabilities.getMaxAnisotropy();
    const materials = createStoreMaterials(maxAniso, isSoftwareGl);
    const environment = buildExteriorEnvironment(materials);
    const arch = buildArchitecture(materials);
    const character = buildCharacter();

    // Start character near front-center inside the spacious empty minimarket
    character.group.position.set(0, 0, 4.0);
    character.group.rotation.y = 0;

    scene.add(environment.group);
    scene.add(arch.group);
    scene.add(character.group);

    const allHinges: AnimatedHinge[] = [...arch.hinges];
    const allColliders: AABB[] = [...arch.colliders, ...environment.colliders];

    let camBaseY = computeFollowCameraHeight(
      container.clientWidth,
      container.clientHeight
    );
    let camFollowX = character.group.position.x;
    let camFollowZ = character.group.position.z;
    camera.position.set(camFollowX, camBaseY, camFollowZ + 2.4);
    camera.lookAt(camFollowX, 0.7, camFollowZ);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // Optional keyboard support (WASD/Arrows) alongside touch virtual joystick
    const keys: Record<string, boolean> = {};
    const onKeyDown = (e: KeyboardEvent) => {
      keys[e.code] = true;
    };
    const onKeyUp = (e: KeyboardEvent) => {
      keys[e.code] = false;
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);

    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      zoomScaleRef.current = THREE.MathUtils.clamp(
        zoomScaleRef.current + e.deltaY * 0.0008,
        0.65,
        1.9
      );
    };
    renderer.domElement.addEventListener('wheel', onWheel, { passive: false });

    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth;
      const h = Math.max(container.clientHeight, 1);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      camBaseY = computeFollowCameraHeight(w, h);
    };
    window.addEventListener('resize', handleResize);

    const clock = new THREE.Clock();
    let frameId = 0;
    let disposed = false;
    let doorSensorWasOpen = false;

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) {
          if (sync) gl.deleteSync(sync);
          return;
        }
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    function tick() {
      if (disposed) return;
      const delta = Math.min(clock.getDelta(), 0.08);
      const elapsed = clock.elapsedTime;

      // Combine virtual joystick vector + keyboard vector
      let inX = moveInputRef.current.x;
      let inZ = moveInputRef.current.z;

      const keyX =
        (keys['KeyD'] || keys['ArrowRight'] ? 1 : 0) -
        (keys['KeyA'] || keys['ArrowLeft'] ? 1 : 0);
      const keyZ =
        (keys['KeyS'] || keys['ArrowDown'] ? 1 : 0) -
        (keys['KeyW'] || keys['ArrowUp'] ? 1 : 0);

      if (keyX !== 0 || keyZ !== 0) {
        const kLen = Math.hypot(keyX, keyZ);
        inX = keyX / kLen;
        inZ = keyZ / kLen;
      }

      const inputMag = Math.min(1, Math.hypot(inX, inZ));
      const moveSpeed = inputMag > 0.08 ? inputMag * CHAR_MAX_SPEED : 0;

      if (moveSpeed > 0) {
        const dirX = inX / Math.max(inputMag, 0.0001);
        const dirZ = inZ / Math.max(inputMag, 0.0001);
        const stepX = dirX * moveSpeed * delta;
        const stepZ = dirZ * moveSpeed * delta;

        const nextX = character.group.position.x + stepX;
        const nextZ = character.group.position.z + stepZ;

        if (!collides(nextX, character.group.position.z, CHAR_RADIUS, allColliders)) {
          character.group.position.x = nextX;
        }
        if (!collides(character.group.position.x, nextZ, CHAR_RADIUS, allColliders)) {
          character.group.position.z = nextZ;
        }

        // Smoothly rotate character toward movement direction
        const targetYaw = Math.atan2(dirX, dirZ);
        const diff = shortestAngleDiff(character.group.rotation.y, targetYaw);
        character.group.rotation.y += diff * (1 - Math.exp(-12 * delta));
      }

      character.update(delta, moveSpeed, elapsed);

      // Automatic Indomaret entrance sensor doors when character approaches doorway (0, 10)
      const dxDoor = character.group.position.x;
      const dzDoor = character.group.position.z - 10;
      const nearEntrance = Math.abs(dxDoor) < 1.85 && Math.abs(dzDoor) < 2.2;
      if (nearEntrance !== doorSensorWasOpen) {
        doorSensorWasOpen = nearEntrance;
        allHinges.forEach((h) => {
          if (h.kind === 'entrance') h.isOpen = nearEntrance;
        });
        if (nearEntrance) {
          soundEngine.playEntranceChime();
        }
      }

      for (let i = 0; i < allHinges.length; i++) {
        const h = allHinges[i];
        const targetAngle = h.isOpen ? h.openAngle : h.closedAngle;
        h.currentAngle = THREE.MathUtils.damp(
          h.currentAngle,
          targetAngle,
          8,
          delta
        );
        h.pivot.rotation.y = h.currentAngle;
      }

      // Smooth top-down follow camera tracking character movement
      camFollowX = THREE.MathUtils.damp(
        camFollowX,
        character.group.position.x,
        7,
        delta
      );
      camFollowZ = THREE.MathUtils.damp(
        camFollowZ,
        character.group.position.z,
        7,
        delta
      );

      const targetCamY = camBaseY * zoomScaleRef.current;
      camera.position.x = camFollowX;
      camera.position.y = THREE.MathUtils.damp(
        camera.position.y,
        targetCamY,
        8,
        delta
      );
      camera.position.z = camFollowZ + 2.4 * zoomScaleRef.current;
      camera.lookAt(camFollowX, 0.7, camFollowZ);

      renderer.render(scene, camera);
      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    }

    tick();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('resize', handleResize);
      renderer.domElement.removeEventListener('wheel', onWheel);
      renderer.domElement.removeEventListener('webglcontextlost', handleContextLost);
      renderer.domElement.removeEventListener(
        'webglcontextrestored',
        handleContextRestored
      );
      environment.dispose();
      arch.dispose();
      character.dispose();
      materials.dispose();
      envTarget.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  // Touch/Pointer handlers anywhere on the screen for floating white-glass virtual joystick
  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (activePointerIdRef.current !== null) return;
    activePointerIdRef.current = e.pointerId;
    e.currentTarget.setPointerCapture(e.pointerId);

    originRef.current = { x: e.clientX, y: e.clientY };
    moveInputRef.current = { x: 0, z: 0 };

    setJoystick({
      visible: true,
      originX: e.clientX,
      originY: e.clientY,
      knobX: 0,
      knobY: 0,
    });
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (activePointerIdRef.current !== e.pointerId) return;
    const dx = e.clientX - originRef.current.x;
    const dy = e.clientY - originRef.current.y;
    const dist = Math.hypot(dx, dy);

    let clampedX = dx;
    let clampedY = dy;
    if (dist > JOYSTICK_RADIUS) {
      const scale = JOYSTICK_RADIUS / dist;
      clampedX = dx * scale;
      clampedY = dy * scale;
    }

    moveInputRef.current = {
      x: clampedX / JOYSTICK_RADIUS,
      z: clampedY / JOYSTICK_RADIUS,
    };

    setJoystick({
      visible: true,
      originX: originRef.current.x,
      originY: originRef.current.y,
      knobX: clampedX,
      knobY: clampedY,
    });
  };

  const endJoystick = (e: React.PointerEvent<HTMLDivElement>) => {
    if (activePointerIdRef.current !== e.pointerId) return;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    activePointerIdRef.current = null;
    moveInputRef.current = { x: 0, z: 0 };
    setJoystick((prev) => ({ ...prev, visible: false, knobX: 0, knobY: 0 }));
  };

  if (contextLost) {
    return (
      <div className="w-full h-full flex items-center justify-center bg-slate-950 text-slate-200 p-6">
        <div className="max-w-md text-center space-y-2">
          <h2 className="text-lg font-semibold">Rendering WebGL Terhenti</h2>
          <p className="text-sm text-slate-400">
            Konteks grafis 3D sedang dipulihkan. Muat ulang halaman jika tampilan tidak kembali otomatis.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div
      className="w-full h-full relative touch-none select-none"
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={endJoystick}
      onPointerCancel={endJoystick}
    >
      <div ref={mountRef} className="w-full h-full" />

      {/* Round white-glass virtual joystick — appears only while touching/pressing screen */}
      {joystick.visible && (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed z-20 rounded-full"
          style={{
            width: 116,
            height: 116,
            left: joystick.originX - 58,
            top: joystick.originY - 58,
            background:
              'radial-gradient(circle at 30% 30%, rgba(255,255,255,0.34), rgba(255,255,255,0.14))',
            border: '1.5px solid rgba(255, 255, 255, 0.58)',
            boxShadow:
              '0 10px 30px rgba(15, 23, 42, 0.22), inset 0 1px 2px rgba(255, 255, 255, 0.65)',
          }}
        >
          <div
            className="absolute rounded-full"
            style={{
              width: 48,
              height: 48,
              left: 34,
              top: 34,
              transform: `translate3d(${joystick.knobX}px, ${joystick.knobY}px, 0)`,
              background:
                'radial-gradient(circle at 35% 30%, rgba(255,255,255,0.85), rgba(255,255,255,0.48))',
              border: '1.5px solid rgba(255, 255, 255, 0.92)',
              boxShadow:
                '0 4px 14px rgba(15, 23, 42, 0.25), inset 0 1px 2px rgba(255, 255, 255, 0.9)',
            }}
          />
        </div>
      )}
    </div>
  );
};
