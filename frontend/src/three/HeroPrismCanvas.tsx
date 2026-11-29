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
const PARTICLE_COUNT = 54;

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

// Generate realistic high-resolution resume paper texture
function createResumeTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 1448;
  const ctx = canvas.getContext('2d');
  if (!ctx) return new THREE.CanvasTexture(canvas);

  // Paper background with warm subtle grain
  ctx.fillStyle = '#FCFAF7';
  ctx.fillRect(0, 0, 1024, 1448);

  // Subtle paper edge border
  ctx.strokeStyle = '#EBE7DC';
  ctx.lineWidth = 4;
  ctx.strokeRect(12, 12, 1000, 1424);

  // Top header color accent bar
  ctx.fillStyle = '#315C49';
  ctx.fillRect(56, 48, 912, 8);
  ctx.fillStyle = '#C7F36B';
  ctx.fillRect(56, 56, 220, 4);

  // Candidate Name
  ctx.fillStyle = '#171A18';
  ctx.font = 'bold 44px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
  ctx.fillText('ALEXANDER MORGAN', 56, 120);

  // Job Title
  ctx.fillStyle = '#52564F';
  ctx.font = '600 22px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
  ctx.fillText('LEAD AI & DISTRIBUTED SYSTEMS ARCHITECT', 56, 155);

  // Contact metadata bar
  ctx.fillStyle = '#85877F';
  ctx.font = '500 17px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
  ctx.fillText('San Francisco, CA   ·   alex.morgan@resumeiq.io   ·   github.com/alexmorgan', 56, 188);

  // Top-right ATS certified badge
  ctx.fillStyle = '#315C49';
  ctx.beginPath();
  ctx.roundRect(750, 95, 218, 44, 22);
  ctx.fill();
  ctx.fillStyle = '#C7F36B';
  ctx.font = 'bold 15px monospace';
  ctx.fillText('ATS SCORE: 98/100', 775, 122);

  // Horizontal separator
  ctx.strokeStyle = '#E4E2D9';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(56, 210);
  ctx.lineTo(968, 210);
  ctx.stroke();

  // SECTION 1: EXECUTIVE PROFILE
  ctx.fillStyle = '#171A18';
  ctx.font = 'bold 21px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
  ctx.fillText('EXECUTIVE SUMMARY', 56, 248);

  ctx.fillStyle = '#52564F';
  ctx.font = 'normal 17px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
  ctx.fillText('Senior infrastructure architect with 8+ years designing high-throughput distributed engines,', 56, 280);
  ctx.fillText('deterministic NLP parsing pipelines, and cloud-native Kubernetes clusters. Specialized in', 56, 308);
  ctx.fillText('zero-downtime microservices handling 2.5M+ daily requests with 99.99% availability.', 56, 336);

  // SECTION 2: CORE COMPETENCIES & TECH STACK
  ctx.fillStyle = '#171A18';
  ctx.font = 'bold 21px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
  ctx.fillText('CORE COMPETENCIES & TECHNOLOGIES', 56, 390);

  const skills = [
    'Python / PyTorch',
    'TypeScript / React',
    'PostgreSQL / SQL',
    'AWS / Kubernetes',
    'Distributed Systems',
    'Deterministic NLP',
    'Docker / CI/CD',
    'GraphQL / REST',
  ];

  skills.forEach((skill, idx) => {
    const col = idx % 4;
    const row = Math.floor(idx / 4);
    const x = 56 + col * 230;
    const y = 412 + row * 40;

    ctx.fillStyle = '#F4F2EC';
    ctx.strokeStyle = '#D9D5C7';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(x, y, 216, 30, 8);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#242925';
    ctx.font = '600 14px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
    ctx.fillText(skill, x + 16, y + 20);
  });

  // SECTION 3: PROFESSIONAL EXPERIENCE
  ctx.fillStyle = '#171A18';
  ctx.font = 'bold 21px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
  ctx.fillText('SELECTED PROFESSIONAL EXPERIENCE', 56, 520);

  // Job 1
  ctx.fillStyle = '#171A18';
  ctx.font = 'bold 18px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
  ctx.fillText('Lead Systems Engineer  ·  SkillOrbit Platforms', 56, 555);
  ctx.fillStyle = '#85877F';
  ctx.font = '500 16px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
  ctx.fillText('2022 – Present   ·   San Francisco, CA', 700, 555);

  const bullets1 = [
    '• Architected deterministic resume analysis engine processing 120,000+ candidate dossiers with 0% data retention.',
    '• Optimized PostgreSQL database indexing and query plans, achieving 4.2x faster query throughput.',
    '• Engineered multi-cloud failover protocol across AWS and Google Cloud with sub-50ms failover latency.',
    '• Mentored 14 cross-functional engineers and instituted strict WCAG 2.1 AA accessibility benchmarks.',
  ];
  bullets1.forEach((b, i) => {
    ctx.fillStyle = '#52564F';
    ctx.font = 'normal 16px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
    ctx.fillText(b, 56, 590 + i * 28);
  });

  // Job 2
  ctx.fillStyle = '#171A18';
  ctx.font = 'bold 18px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
  ctx.fillText('Senior Full-Stack Engineer  ·  NeuralMatrix Inc.', 56, 735);
  ctx.fillStyle = '#85877F';
  ctx.font = '500 16px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
  ctx.fillText('2019 – 2022   ·   Palo Alto, CA', 730, 735);

  const bullets2 = [
    '• Spearheaded React micro-frontend architecture with real-time WebGL interactive telemetry dashboards.',
    '• Implemented end-to-end cryptographic session token verification reducing auth vulnerabilities to zero.',
    '• Reduced Docker image size by 62% and accelerated CI/CD build deployment cycles from 18m to 4.5m.',
  ];
  bullets2.forEach((b, i) => {
    ctx.fillStyle = '#52564F';
    ctx.font = 'normal 16px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
    ctx.fillText(b, 56, 770 + i * 28);
  });

  // SECTION 4: EDUCATION & CREDENTIALS
  ctx.fillStyle = '#171A18';
  ctx.font = 'bold 21px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
  ctx.fillText('EDUCATION & HONORS', 56, 885);

  ctx.fillStyle = '#171A18';
  ctx.font = 'bold 18px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
  ctx.fillText('B.S. in Computer Science & Engineering', 56, 920);
  ctx.fillStyle = '#52564F';
  ctx.font = 'normal 16px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
  ctx.fillText('University of California, Berkeley  ·  Summa Cum Laude (3.94 GPA)  ·  Presidential Fellow', 56, 946);

  // Document Footer
  ctx.strokeStyle = '#E4E2D9';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(56, 1370);
  ctx.lineTo(968, 1370);
  ctx.stroke();

  ctx.fillStyle = '#A8B5A0';
  ctx.font = 'bold 14px monospace';
  ctx.fillText('VERIFIED RESUMEIQ ACADEMIC DOSSIER   ·   DETERMINISTIC ATS VERIFICATION 2.1', 56, 1400);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.generateMipmaps = true;
  texture.minFilter = THREE.LinearMipmapLinearFilter;
  texture.magFilter = THREE.LinearFilter;
  return texture;
}

// Generate floating 3D ATS Score Card texture
function createScoreCardTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 360;
  const ctx = canvas.getContext('2d');
  if (!ctx) return new THREE.CanvasTexture(canvas);

  // Dark obsidian card background
  ctx.fillStyle = '#171A18';
  ctx.fillRect(0, 0, 512, 360);

  // Border
  ctx.strokeStyle = '#315C49';
  ctx.lineWidth = 4;
  ctx.strokeRect(6, 6, 500, 348);

  // Header pill
  ctx.fillStyle = '#242925';
  ctx.beginPath();
  ctx.roundRect(32, 28, 220, 32, 16);
  ctx.fill();
  ctx.fillStyle = '#C7F36B';
  ctx.font = 'bold 13px monospace';
  ctx.fillText('RESUMEIQ ATS AUDIT', 48, 49);

  // Big score
  ctx.fillStyle = '#C7F36B';
  ctx.font = 'bold 88px -apple-system, BlinkMacSystemFont, sans-serif';
  ctx.fillText('96', 36, 145);

  ctx.fillStyle = '#A8B5A0';
  ctx.font = 'bold 26px -apple-system, BlinkMacSystemFont, sans-serif';
  ctx.fillText('/ 100', 160, 115);

  ctx.fillStyle = '#F7F6F1';
  ctx.font = '600 16px -apple-system, BlinkMacSystemFont, sans-serif';
  ctx.fillText('Recruiter Screening Ready', 160, 142);

  // Metric breakdown progress bars
  const metrics = [
    { label: 'Structural Hierarchy', pct: 98 },
    { label: 'Keyword Context Recall', pct: 95 },
    { label: 'Parser Extraction Health', pct: 100 },
  ];

  metrics.forEach((m, i) => {
    const y = 188 + i * 44;
    ctx.fillStyle = '#A8B5A0';
    ctx.font = '500 14px -apple-system, BlinkMacSystemFont, sans-serif';
    ctx.fillText(m.label, 36, y);

    ctx.fillStyle = '#C7F36B';
    ctx.font = 'bold 14px monospace';
    ctx.fillText(`${m.pct}%`, 440, y);

    // Track bar
    ctx.fillStyle = '#242925';
    ctx.beginPath();
    ctx.roundRect(36, y + 8, 440, 8, 4);
    ctx.fill();

    // Fill bar
    ctx.fillStyle = '#315C49';
    ctx.beginPath();
    ctx.roundRect(36, y + 8, (440 * m.pct) / 100, 8, 4);
    ctx.fill();
  });

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.generateMipmaps = true;
  return texture;
}

// Generate small floating skill badge texture
function createSkillBadgeTexture(title: string, matchText: string): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 380;
  canvas.height = 110;
  const ctx = canvas.getContext('2d');
  if (!ctx) return new THREE.CanvasTexture(canvas);

  ctx.fillStyle = '#171A18';
  ctx.fillRect(0, 0, 380, 110);

  ctx.strokeStyle = '#315C49';
  ctx.lineWidth = 3;
  ctx.strokeRect(4, 4, 372, 102);

  // Green dot
  ctx.fillStyle = '#C7F36B';
  ctx.beginPath();
  ctx.arc(36, 55, 12, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#F7F6F1';
  ctx.font = 'bold 22px -apple-system, BlinkMacSystemFont, sans-serif';
  ctx.fillText(title, 64, 48);

  ctx.fillStyle = '#C7F36B';
  ctx.font = 'bold 18px monospace';
  ctx.fillText(matchText, 64, 78);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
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

function ResumeEcosystemRig({
  pointer,
  active,
}: {
  pointer: PointerOffset;
  active: boolean;
}) {
  const rootGroupRef = useRef<THREE.Group>(null);
  const documentGroupRef = useRef<THREE.Group>(null);
  const outerRingRef = useRef<THREE.Mesh>(null);
  const innerRingRef = useRef<THREE.Mesh>(null);
  const scanBeamRef = useRef<THREE.Group>(null);
  const particlesRef = useRef<THREE.InstancedMesh>(null);

  // Generate procedural textures once
  const resumeTexture = useMemo(() => createResumeTexture(), []);
  const scoreTexture = useMemo(() => createScoreCardTexture(), []);
  const skillBadge1Texture = useMemo(() => createSkillBadgeTexture('Python / AI Core', 'Exact Match · 100%'), []);
  const skillBadge2Texture = useMemo(() => createSkillBadgeTexture('Cloud & K8s Arch', 'Verified Match · 96%'), []);
  const skillBadge3Texture = useMemo(() => createSkillBadgeTexture('Standard Headings', 'ATS Valid · 100%'), []);

  useEffect(() => {
    // Populate floating particles
    const mesh = particlesRef.current;
    if (mesh) {
      const palette = ['#C7F36B', '#315C49', '#A8B5A0', '#FFFFFF'];
      for (let i = 0; i < PARTICLE_COUNT; i += 1) {
        const theta = (i / PARTICLE_COUNT) * Math.PI * 2;
        const radius = 1.9 + (i % 5) * 0.22;
        const y = ((i % 11) - 5) * 0.38;
        _dummy.position.set(Math.cos(theta) * radius, y, Math.sin(theta) * radius);
        _dummy.rotation.set(i * 0.2, i * 0.3, 0);
        const s = 0.5 + (i % 3) * 0.25;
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

    const group = rootGroupRef.current;
    return () => {
      disposeGroupResources(group);
      resumeTexture.dispose();
      scoreTexture.dispose();
      skillBadge1Texture.dispose();
      skillBadge2Texture.dispose();
      skillBadge3Texture.dispose();
    };
  }, [resumeTexture, scoreTexture, skillBadge1Texture, skillBadge2Texture, skillBadge3Texture]);

  useFrame((state, delta) => {
    if (!active || !rootGroupRef.current) return;
    const t = state.clock.elapsedTime;

    // Smooth pointer-responsive rotation with gentle damping
    const targetRotY = pointer.x * 0.32 + Math.sin(t * 0.3) * 0.08;
    const targetRotX = -pointer.y * 0.2 + 0.12;
    rootGroupRef.current.rotation.y = THREE.MathUtils.damp(rootGroupRef.current.rotation.y, targetRotY, 4.0, delta);
    rootGroupRef.current.rotation.x = THREE.MathUtils.damp(rootGroupRef.current.rotation.x, targetRotX, 4.0, delta);

    // Floating levitation bob
    if (documentGroupRef.current) {
      documentGroupRef.current.position.y = Math.sin(t * 1.2) * 0.06;
      documentGroupRef.current.rotation.z = Math.sin(t * 0.6) * 0.015;
    }

    // Animated scanning beam sweeping up and down
    if (scanBeamRef.current) {
      scanBeamRef.current.position.y = Math.sin(t * 1.4) * 1.15;
    }

    // Smooth continuous orbital rotation
    if (outerRingRef.current) {
      outerRingRef.current.rotation.z = t * 0.18;
    }
    if (innerRingRef.current) {
      innerRingRef.current.rotation.z = -t * 0.24;
    }
  });

  return (
    <group ref={rootGroupRef}>
      {/* 1. CIRCULAR PLATFORM / PEDESTAL BENEATH RESUME */}
      <group position={[0, -1.68, 0]}>
        {/* Base Obsidian Ring */}
        <mesh position={[0, -0.04, 0]}>
          <cylinderGeometry args={[2.2, 2.3, 0.08, 64]} />
          <meshStandardMaterial color="#171A18" roughness={0.35} metalness={0.7} />
        </mesh>
        {/* Inner Charcoal Bevel Ring */}
        <mesh position={[0, 0.02, 0]}>
          <cylinderGeometry args={[1.85, 1.85, 0.05, 64]} />
          <meshStandardMaterial color="#242925" roughness={0.25} metalness={0.8} />
        </mesh>
        {/* Concentric Calibration Radar Rings */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.05, 0]}>
          <ringGeometry args={[1.72, 1.74, 64]} />
          <meshBasicMaterial color="#315C49" side={THREE.DoubleSide} />
        </mesh>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.05, 0]}>
          <ringGeometry args={[1.35, 1.365, 64]} />
          <meshBasicMaterial color="#C7F36B" side={THREE.DoubleSide} transparent opacity={0.7} />
        </mesh>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.05, 0]}>
          <ringGeometry args={[0.95, 0.965, 48]} />
          <meshBasicMaterial color="#315C49" side={THREE.DoubleSide} transparent opacity={0.6} />
        </mesh>
        {/* Soft Radial Contact Shadow */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.052, 0]}>
          <circleGeometry args={[1.2, 32]} />
          <meshBasicMaterial color="#0A0D0B" transparent opacity={0.55} />
        </mesh>
      </group>

      {/* 2. GLOWING ORBITAL RINGS */}
      <mesh ref={outerRingRef} rotation={[Math.PI / 2.25, 0.2, 0]}>
        <torusGeometry args={[2.35, 0.014, 16, 64]} />
        <meshStandardMaterial color="#315C49" roughness={0.25} metalness={0.8} />
      </mesh>
      <mesh ref={innerRingRef} rotation={[Math.PI / 2.65, -0.32, 0.35]}>
        <torusGeometry args={[2.08, 0.01, 16, 64]} />
        <meshStandardMaterial color="#C7F36B" roughness={0.2} metalness={0.65} />
      </mesh>

      {/* 3. FLOATING RESUME PAPER DOSSIER */}
      <group ref={documentGroupRef} position={[0, 0.12, 0]}>
        {/* Layer 3: Back Paper Sheet (Rotated slightly right) */}
        <mesh position={[0.08, -0.07, -0.08]} rotation={[0, 0, 0.045]}>
          <boxGeometry args={[1.88, 2.68, 0.014]} />
          <meshStandardMaterial color="#E2DDD0" roughness={0.6} metalness={0.05} />
        </mesh>

        {/* Layer 2: Middle Paper Sheet (Rotated slightly left) */}
        <mesh position={[-0.07, -0.04, -0.04]} rotation={[0, 0, -0.038]}>
          <boxGeometry args={[1.9, 2.7, 0.016]} />
          <meshStandardMaterial color="#EDE9DE" roughness={0.55} metalness={0.05} />
        </mesh>

        {/* Layer 1: Main Realistic Resume Document with High-Res Texture */}
        <mesh position={[0, 0, 0]}>
          <boxGeometry args={[1.92, 2.72, 0.02]} />
          {/* Multi-material for realistic paper box: front has resume texture, sides/back have paper tone */}
          <meshStandardMaterial attach="material-0" color="#FAF8F2" roughness={0.6} />
          <meshStandardMaterial attach="material-1" color="#FAF8F2" roughness={0.6} />
          <meshStandardMaterial attach="material-2" color="#FAF8F2" roughness={0.6} />
          <meshStandardMaterial attach="material-3" color="#FAF8F2" roughness={0.6} />
          <meshStandardMaterial
            attach="material-4"
            map={resumeTexture}
            roughness={0.48}
            metalness={0.02}
          />
          <meshStandardMaterial attach="material-5" color="#EFECE4" roughness={0.6} />
        </mesh>

        {/* 4. ANIMATED SCANNING BEAM */}
        <group ref={scanBeamRef} position={[0, 0, 0.022]}>
          {/* Main glowing horizontal bar */}
          <mesh rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.016, 0.016, 2.02, 16]} />
            <meshStandardMaterial
              color="#C7F36B"
              emissive="#C7F36B"
              emissiveIntensity={1.8}
              roughness={0.1}
            />
          </mesh>
          {/* Translucent laser projection sheet */}
          <mesh position={[0, -0.14, 0]}>
            <planeGeometry args={[2.0, 0.28]} />
            <meshBasicMaterial
              color="#C7F36B"
              transparent
              opacity={0.18}
              side={THREE.DoubleSide}
            />
          </mesh>
        </group>

        {/* 5. FLOATING 3D ATS SCORE CARD (TOP RIGHT) */}
        <mesh position={[1.18, 0.52, 0.32]} rotation={[-0.05, -0.22, 0.04]}>
          <boxGeometry args={[1.05, 0.74, 0.02]} />
          <meshStandardMaterial attach="material-0" color="#171A18" />
          <meshStandardMaterial attach="material-1" color="#171A18" />
          <meshStandardMaterial attach="material-2" color="#171A18" />
          <meshStandardMaterial attach="material-3" color="#171A18" />
          <meshStandardMaterial attach="material-4" map={scoreTexture} roughness={0.25} metalness={0.5} />
          <meshStandardMaterial attach="material-5" color="#171A18" />
        </mesh>

        {/* 6. FLOATING 3D SKILL-MATCH BADGES */}
        {/* Badge 1: Top-Left */}
        <mesh position={[-1.18, 0.68, 0.26]} rotation={[0.04, 0.22, -0.03]}>
          <boxGeometry args={[0.82, 0.24, 0.016]} />
          <meshStandardMaterial attach="material-0" color="#171A18" />
          <meshStandardMaterial attach="material-1" color="#171A18" />
          <meshStandardMaterial attach="material-2" color="#171A18" />
          <meshStandardMaterial attach="material-3" color="#171A18" />
          <meshStandardMaterial attach="material-4" map={skillBadge1Texture} roughness={0.3} metalness={0.4} />
          <meshStandardMaterial attach="material-5" color="#171A18" />
        </mesh>

        {/* Badge 2: Mid-Right */}
        <mesh position={[1.16, -0.42, 0.22]} rotation={[-0.03, -0.18, 0.02]}>
          <boxGeometry args={[0.82, 0.24, 0.016]} />
          <meshStandardMaterial attach="material-0" color="#171A18" />
          <meshStandardMaterial attach="material-1" color="#171A18" />
          <meshStandardMaterial attach="material-2" color="#171A18" />
          <meshStandardMaterial attach="material-3" color="#171A18" />
          <meshStandardMaterial attach="material-4" map={skillBadge2Texture} roughness={0.3} metalness={0.4} />
          <meshStandardMaterial attach="material-5" color="#171A18" />
        </mesh>

        {/* Badge 3: Bottom-Left */}
        <mesh position={[-1.12, -0.58, 0.24]} rotation={[0.02, 0.2, -0.02]}>
          <boxGeometry args={[0.82, 0.24, 0.016]} />
          <meshStandardMaterial attach="material-0" color="#171A18" />
          <meshStandardMaterial attach="material-1" color="#171A18" />
          <meshStandardMaterial attach="material-2" color="#171A18" />
          <meshStandardMaterial attach="material-3" color="#171A18" />
          <meshStandardMaterial attach="material-4" map={skillBadge3Texture} roughness={0.3} metalness={0.4} />
          <meshStandardMaterial attach="material-5" color="#171A18" />
        </mesh>
      </group>

      {/* 7. AMBIENT FLOATING DATA PARTICLES */}
      <instancedMesh ref={particlesRef} args={[undefined, undefined, PARTICLE_COUNT]}>
        <octahedronGeometry args={[0.036, 0]} />
        <meshStandardMaterial roughness={0.2} metalness={0.7} />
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
      className="relative h-full min-h-[500px] w-full overflow-hidden rounded-2xl bg-[#171A18]"
      onPointerMove={(e) => updateCoordinates(e.clientX, e.clientY)}
      onTouchMove={(e) => {
        if (e.touches[0]) {
          updateCoordinates(e.touches[0].clientX, e.touches[0].clientY);
        }
      }}
    >
      <div className={contextLost ? 'pointer-events-none absolute inset-0 opacity-0' : 'h-full min-h-[500px] w-full'}>
        <Canvas
          dpr={isSoftwareGl ? 1 : [1, 1.75]}
          camera={{ position: [0, 0, 4.6], fov: 42 }}
          gl={{ antialias: !isSoftwareGl, powerPreference: 'high-performance', alpha: true }}
          aria-label="Interactive 3D calibration prism representing structured resume intelligence ecosystem"
          role="img"
          onCreated={({ gl }) => setCanvasEl(gl.domElement)}
        >
          {/* Studio 3-point Lighting Rig */}
          <hemisphereLight args={['#FCFAF7', '#171A18', 1.1]} />
          <directionalLight position={[4, 5, 5]} intensity={2.2} color="#FFFDF7" />
          <pointLight position={[-3.5, 2.5, 3]} intensity={1.5} color="#C7F36B" />
          <pointLight position={[3.5, -2, 2.5]} intensity={1.2} color="#315C49" />
          <ResumeEcosystemRig pointer={pointer} active={!contextLost && inView && tabVisible} />
        </Canvas>
      </div>

      {contextLost ? (
        <div className="relative z-10 h-full min-h-[500px] w-full" data-testid="webgl-context-lost-fallback">
          <StaticPrismFallback />
        </div>
      ) : null}

      {/* Floating Bottom HUD Dock */}
      <div className="pointer-events-none absolute bottom-3 left-4 right-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-white/10 bg-[#171A18]/90 px-4 py-2 font-mono text-[11px] text-[#A8B5A0] backdrop-blur-md">
        <span>Resume Intelligence Ecosystem · 3D Neural Rig</span>
        <span className="flex items-center gap-1.5 text-[#C7F36B] font-semibold">
          <span className="h-1.5 w-1.5 rounded-full bg-[#C7F36B]" />
          PBR Active · Pointer Responsive
        </span>
      </div>
    </div>
  );
}
