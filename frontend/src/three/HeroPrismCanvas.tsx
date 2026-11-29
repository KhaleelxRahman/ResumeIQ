import { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { StaticPrismFallback } from './StaticPrismFallback';

interface PointerOffset {
  x: number;
  y: number;
}

const _dummy = new THREE.Object3D();
const _nodeColor = new THREE.Color();
const NODE_COUNT = 48;

function detectSoftwareGl(): boolean {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const rendererStr = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(rendererStr);
  } catch {
    return false;
  }
}

function disposeGroupResources(group: THREE.Group | null): void {
  if (!group) return;
  group.traverse((child) => {
    if (child instanceof THREE.Mesh || child instanceof THREE.InstancedMesh) {
      child.geometry?.dispose();
      const mat = child.material;
      if (Array.isArray(mat)) {
        mat.forEach((m) => m.dispose());
      } else {
        mat?.dispose();
      }
      if (child instanceof THREE.InstancedMesh) {
        child.dispose();
      }
    }
  });
}

function CalibrationPrismRig({
  pointer,
  active,
}: {
  pointer: PointerOffset;
  active: boolean;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const outerRingRef = useRef<THREE.Mesh>(null);
  const innerRingRef = useRef<THREE.Mesh>(null);
  const nodesRef = useRef<THREE.InstancedMesh>(null);

  useEffect(() => {
    const mesh = nodesRef.current;
    if (mesh) {
      const palette = ['#7C3AED', '#22D3EE', '#C4B5FD'];
      for (let i = 0; i < NODE_COUNT; i += 1) {
        const theta = (i / NODE_COUNT) * Math.PI * 2;
        const radius = 1.62 + (i % 3) * 0.14;
        const yOffset = Math.sin(i * 1.45) * 0.42;
        _dummy.position.set(Math.cos(theta) * radius, yOffset, Math.sin(theta) * radius);
        _dummy.rotation.set(i * 0.4, theta, 0);
        const s = 0.8 + (i % 4) * 0.15;
        _dummy.scale.set(s, s, s);
        _dummy.updateMatrix();
        mesh.setMatrixAt(i, _dummy.matrix);
        _nodeColor.set(palette[i % palette.length]);
        mesh.setColorAt(i, _nodeColor);
      }
      mesh.instanceMatrix.needsUpdate = true;
      if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
      mesh.computeBoundingSphere();
    }

    const group = groupRef.current;
    return () => {
      disposeGroupResources(group);
    };
  }, []);

  useFrame((state, delta) => {
    if (!active || !groupRef.current) return;
    const t = state.clock.elapsedTime;
    const targetRotY = pointer.x * 0.34 + Math.sin(t * 0.35) * 0.1;
    const targetRotX = -pointer.y * 0.22 + 0.12;
    groupRef.current.rotation.y = THREE.MathUtils.damp(groupRef.current.rotation.y, targetRotY, 4.5, delta);
    groupRef.current.rotation.x = THREE.MathUtils.damp(groupRef.current.rotation.x, targetRotX, 4.5, delta);

    if (outerRingRef.current) {
      outerRingRef.current.rotation.z = THREE.MathUtils.damp(
        outerRingRef.current.rotation.z,
        t * 0.16,
        3.5,
        delta,
      );
    }
    if (innerRingRef.current) {
      innerRingRef.current.rotation.z = THREE.MathUtils.damp(
        innerRingRef.current.rotation.z,
        -t * 0.22,
        3.5,
        delta,
      );
    }
  });

  return (
    <group ref={groupRef}>
      {/* Layer 1: Raw document obsidian substrate */}
      <mesh position={[-0.22, 0.08, -0.44]}>
        <boxGeometry args={[1.64, 2.18, 0.05]} />
        <meshStandardMaterial color="#141B2D" roughness={0.72} metalness={0.2} />
      </mesh>
      {/* Layer 2: Brushed titanium structural chassis */}
      <mesh position={[0, 0, 0]}>
        <boxGeometry args={[1.64, 2.18, 0.04]} />
        <meshStandardMaterial color="#1E293B" roughness={0.34} metalness={0.68} />
      </mesh>
      {/* Layer 3: Translucent violet semantic analysis plane */}
      <mesh position={[0.16, -0.05, 0.34]}>
        <boxGeometry args={[1.56, 2.08, 0.02]} />
        <meshStandardMaterial
          color="#8B5CF6"
          roughness={0.18}
          metalness={0.12}
          transparent
          opacity={0.38}
        />
      </mesh>
      {/* Layer 4: Cyan verification wireframe lattice */}
      <mesh position={[0.24, -0.08, 0.56]}>
        <boxGeometry args={[1.64, 2.18, 0.03]} />
        <meshStandardMaterial color="#22D3EE" wireframe transparent opacity={0.55} />
      </mesh>
      {/* Layer 5: Primary violet calibration gimbal */}
      <mesh ref={outerRingRef} rotation={[Math.PI / 2.25, 0.22, 0]}>
        <torusGeometry args={[1.66, 0.018, 10, 48]} />
        <meshStandardMaterial color="#7C3AED" roughness={0.28} metalness={0.75} />
      </mesh>
      {/* Layer 6: Inner cyan precision ring */}
      <mesh ref={innerRingRef} rotation={[Math.PI / 2.6, -0.28, 0.4]}>
        <torusGeometry args={[1.38, 0.012, 8, 40]} />
        <meshStandardMaterial color="#22D3EE" roughness={0.22} metalness={0.82} />
      </mesh>
      {/* Layer 7: Instanced semantic skill-graph nodes (1 draw call) */}
      <instancedMesh ref={nodesRef} args={[undefined, undefined, NODE_COUNT]}>
        <octahedronGeometry args={[0.032, 0]} />
        <meshStandardMaterial roughness={0.25} metalness={0.6} />
      </instancedMesh>
    </group>
  );
}

export default function HeroPrismCanvas() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [canvasEl, setCanvasEl] = useState<HTMLCanvasElement | null>(null);
  const [pointer, setPointer] = useState<PointerOffset>({ x: 0, y: 0 });
  const [inView, setInView] = useState(true);
  const [contextLost, setContextLost] = useState(false);
  const [tabVisible, setTabVisible] = useState(
    typeof document !== 'undefined' ? !document.hidden : true,
  );
  const isSoftwareGl = useMemo(() => detectSoftwareGl(), []);

  useEffect(() => {
    const onVisibility = () => setTabVisible(!document.hidden);
    document.addEventListener('visibilitychange', onVisibility);

    let observer: IntersectionObserver | undefined;
    if (containerRef.current && typeof IntersectionObserver !== 'undefined') {
      observer = new IntersectionObserver(
        ([entry]) => setInView(entry.isIntersecting),
        { threshold: 0.1 },
      );
      observer.observe(containerRef.current);
    }

    return () => {
      document.removeEventListener('visibilitychange', onVisibility);
      observer?.disconnect();
    };
  }, []);

  useEffect(() => {
    if (!canvasEl) return;

    const onContextLost = (event: Event) => {
      event.preventDefault();
      setContextLost(true);
    };
    const onContextRestored = () => {
      setContextLost(false);
    };

    canvasEl.addEventListener('webglcontextlost', onContextLost);
    canvasEl.addEventListener('webglcontextrestored', onContextRestored);
    return () => {
      canvasEl.removeEventListener('webglcontextlost', onContextLost);
      canvasEl.removeEventListener('webglcontextrestored', onContextRestored);
    };
  }, [canvasEl]);

  const updateCoordinates = (clientX: number, clientY: number) => {
    const el = containerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;
    const x = ((clientX - rect.left) / rect.width) * 2 - 1;
    const y = -(((clientY - rect.top) / rect.height) * 2 - 1);
    setPointer({ x, y });
  };

  return (
    <div
      ref={containerRef}
      className="relative h-full min-h-[420px] w-full overflow-hidden rounded-[14px]"
      onPointerMove={(e) => updateCoordinates(e.clientX, e.clientY)}
      onTouchMove={(e) => {
        if (e.touches[0]) {
          updateCoordinates(e.touches[0].clientX, e.touches[0].clientY);
        }
      }}
    >
      <div className={contextLost ? 'pointer-events-none absolute inset-0 opacity-0' : 'h-full min-h-[420px] w-full'}>
        <Canvas
          dpr={isSoftwareGl ? 1 : [1, 1.75]}
          camera={{ position: [0, 0, 4.6], fov: 42 }}
          gl={{ antialias: !isSoftwareGl, powerPreference: 'high-performance', alpha: true }}
          aria-label="Interactive 3D calibration prism representing structured resume layers"
          role="img"
          onCreated={({ gl }) => setCanvasEl(gl.domElement)}
        >
          <hemisphereLight args={['#C4B5FD', '#07090E', 1.1]} />
          <directionalLight position={[3, 4, 5]} intensity={1.8} color="#F3F5FA" />
          <pointLight position={[-3.5, -2.5, 3]} intensity={1.4} color="#22D3EE" />
          <pointLight position={[3.5, -1.5, 2.5]} intensity={1.1} color="#7C3AED" />
          <CalibrationPrismRig pointer={pointer} active={!contextLost && inView && tabVisible} />
        </Canvas>
      </div>
      {contextLost ? (
        <div className="relative z-10 h-full min-h-[420px] w-full" data-testid="webgl-context-lost-fallback">
          <StaticPrismFallback />
        </div>
      ) : (
        <div className="pointer-events-none absolute bottom-3 left-4 right-4 flex flex-wrap justify-between gap-2 rounded-md border border-[var(--border-hairline)] bg-[#07090E]/90 px-3 py-2 font-mono-tabular text-[11px] text-[var(--text-secondary)]">
          <span>Calibration Prism · 7-part rig</span>
          <span className="text-[var(--accent-secondary-ink)]">48 instanced nodes · Pointer responsive</span>
        </div>
      )}
    </div>
  );
}
