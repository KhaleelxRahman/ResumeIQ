import { useEffect, useRef, type MutableRefObject } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { evaluateSceneState } from './scrollChoreography';

export interface CinematicEnvironmentProps {
  isSoftwareGl?: boolean;
  scrollProgressRef?: MutableRefObject<number>;
  active?: boolean;
}

export function CinematicEnvironment({
  isSoftwareGl = false,
  scrollProgressRef,
  active = true,
}: CinematicEnvironmentProps) {
  const { gl, scene } = useThree();
  const rimLightRef = useRef<THREE.DirectionalLight>(null);

  useEffect(() => {
    const pmremGenerator = new THREE.PMREMGenerator(gl);
    const roomEnv = new RoomEnvironment();
    const envTarget = pmremGenerator.fromScene(roomEnv, 0.04);
    scene.environment = envTarget.texture;
    roomEnv.dispose();
    pmremGenerator.dispose();

    // Transparent canvas composites cleanly onto #0A0A0B + CSS studio falloff (zero rectangular seam)
    scene.background = null;
    scene.fog = null;

    return () => {
      envTarget.dispose();
      scene.environment = null;
    };
  }, [gl, scene]);

  useFrame((_, delta) => {
    if (!rimLightRef.current) return;
    const progress = scrollProgressRef?.current ?? 0;
    const targetRim = evaluateSceneState(progress).rimIntensity;
    if (isSoftwareGl || !active) {
      rimLightRef.current.intensity = targetRim;
    } else {
      rimLightRef.current.intensity = THREE.MathUtils.damp(
        rimLightRef.current.intensity,
        targetRim,
        6,
        Math.min(0.05, delta),
      );
    }
  });

  return (
    <>
      {/* Soft Warm Studio Key Light (angled upper-left for grazing curl & fiber texture) */}
      <directionalLight
        position={[-4.2, 3.4, 3.4]}
        intensity={1.18}
        color="#FFEEDB"
        castShadow={!isSoftwareGl}
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
        shadow-camera-near={0.5}
        shadow-camera-far={16}
        shadow-camera-left={-3}
        shadow-camera-right={3}
        shadow-camera-top={3.5}
        shadow-camera-bottom={-3.5}
        shadow-bias={-0.0004}
        shadow-normalBias={0.02}
      />

      {/* Thin Cool Rim Light catching the right cut paper edge */}
      <directionalLight
        ref={rimLightRef}
        position={[5.6, 0.65, 0.45]}
        intensity={3.6}
        color="#9CC8FF"
      />
      <pointLight
        position={[2.0, 0.15, 0.35]}
        intensity={1.75}
        distance={3.6}
        decay={2}
        color="#B8D8FF"
      />

      {/* Weak Neutral-Cool Fill preserving deep shadow density */}
      <hemisphereLight
        color="#8CA4C2"
        groundColor="#0A0A0B"
        intensity={0.22}
      />
    </>
  );
}
