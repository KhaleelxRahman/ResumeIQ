import { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { StaticPrismFallback } from './StaticPrismFallback';

interface PointerOffset {
  x: number;
  y: number;
}

const _dummy = new THREE.Object3D();
const _nodeColor = new THREE.Color();
const PARTICLE_COUNT = 44;
const SKILL_NODE_COUNT = 6;

const SKILL_NODE_SPECS = [
  { basePos: [-1.42, 0.92, 0.35] as const, radius: 0.075, color: '#7EB2E8', speed: 0.9 },
  { basePos: [1.46, 0.85, 0.25] as const, radius: 0.08, color: '#A78BFA', speed: 1.05 },
  { basePos: [-1.48, -0.2, 0.42] as const, radius: 0.068, color: '#F2A486', speed: 0.82 },
  { basePos: [1.44, -0.34, 0.38] as const, radius: 0.072, color: '#7EB2E8', speed: 0.96 },
  { basePos: [-1.18, -1.05, 0.22] as const, radius: 0.065, color: '#A78BFA', speed: 1.12 },
  { basePos: [1.22, -1.02, 0.28] as const, radius: 0.07, color: '#F2A486', speed: 0.88 },
];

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

function createContactShadowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(128, 128, 12, 128, 128, 124);
    grad.addColorStop(0, 'rgba(48, 56, 74, 0.24)');
    grad.addColorStop(0.55, 'rgba(83, 66, 199, 0.09)');
    grad.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 256);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createResumeTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 1448;
  const ctx = canvas.getContext('2d');
  if (!ctx) return new THREE.CanvasTexture(canvas);

  // Porcelain paper surface
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, 1024, 1448);

  // Crisp slate frame
  ctx.strokeStyle = '#E2E9F2';
  ctx.lineWidth = 4;
  ctx.strokeRect(14, 14, 996, 1420);

  // Dual pastel architectural accent bars (Powder Blue + Sunset Peach)
  ctx.fillStyle = '#7EB2E8';
  ctx.fillRect(56, 48, 620, 7);
  ctx.fillStyle = '#F2A486';
  ctx.fillRect(688, 48, 280, 7);

  // Candidate Header
  ctx.fillStyle = '#30384A';
  ctx.font = '700 44px Manrope, -apple-system, BlinkMacSystemFont, sans-serif';
  ctx.fillText('ANANYA SHARMA', 56, 118);

  ctx.fillStyle = '#535D73';
  ctx.font = '600 22px Manrope, -apple-system, BlinkMacSystemFont, sans-serif';
  ctx.fillText('AI & DATA SYSTEMS ENGINEERING GRADUATE', 56, 152);

  ctx.fillStyle = '#647089';
  ctx.font = '500 17px "DM Sans", -apple-system, BlinkMacSystemFont, sans-serif';
  ctx.fillText('Bengaluru, IN   ·   ananya.sharma@university.edu   ·   github.com/ananya-dev', 56, 186);

  // Clean unboxed top-right verification label
  ctx.fillStyle = '#EDF4FB';
  ctx.strokeStyle = '#C5D2E3';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(746, 88, 222, 42, 10);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#30384A';
  ctx.font = '700 15px "JetBrains Mono", monospace';
  ctx.fillText('STRUCTURE: 96 / 100', 766, 114);

  // Separator
  ctx.strokeStyle = '#E2E9F2';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(56, 210);
  ctx.lineTo(968, 210);
  ctx.stroke();

  // Summary
  ctx.fillStyle = '#5342C7';
  ctx.font = '700 19px Manrope, -apple-system, BlinkMacSystemFont, sans-serif';
  ctx.fillText('PROFESSIONAL SUMMARY', 56, 250);

  ctx.fillStyle = '#4D576E';
  ctx.font = '400 17px "DM Sans", -apple-system, BlinkMacSystemFont, sans-serif';
  ctx.fillText('Computer Science graduate specializing in deterministic NLP evaluation pipelines,', 56, 282);
  ctx.fillText('PostgreSQL data modeling, and accessible React interfaces backed by unit tests.', 56, 310);

  // Technical Skills
  ctx.fillStyle = '#5342C7';
  ctx.font = '700 19px Manrope, -apple-system, BlinkMacSystemFont, sans-serif';
  ctx.fillText('TECHNICAL SKILLS', 56, 370);

  const skills = [
    { label: 'Python / Flask', bg: '#EBF4FD', border: '#B9D6F2' },
    { label: 'TypeScript / React', bg: '#F3EEFC', border: '#D4C5F9' },
    { label: 'PostgreSQL / SQL', bg: '#EBF4FD', border: '#B9D6F2' },
    { label: 'Docker / Cloud CI', bg: '#FDF1EA', border: '#F5C4AD' },
    { label: 'spaCy / NLTK', bg: '#F3EEFC', border: '#D4C5F9' },
    { label: 'REST API Design', bg: '#EBF4FD', border: '#B9D6F2' },
    { label: 'Pytest & Playwright', bg: '#FDF1EA', border: '#F5C4AD' },
    { label: 'Data Structures', bg: '#F3EEFC', border: '#D4C5F9' },
  ];

  skills.forEach((skill, idx) => {
    const col = idx % 4;
    const row = Math.floor(idx / 4);
    const x = 56 + col * 230;
    const y = 392 + row * 42;

    ctx.fillStyle = skill.bg;
    ctx.strokeStyle = skill.border;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(x, y, 214, 30, 8);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#30384A';
    ctx.font = '600 14px Manrope, -apple-system, BlinkMacSystemFont, sans-serif';
    ctx.fillText(skill.label, x + 14, y + 20);
  });

  // Projects
  ctx.fillStyle = '#5342C7';
  ctx.font = '700 19px Manrope, -apple-system, BlinkMacSystemFont, sans-serif';
  ctx.fillText('KEY ENGINEERING PROJECTS', 56, 518);

  ctx.fillStyle = '#30384A';
  ctx.font = '700 18px Manrope, -apple-system, BlinkMacSystemFont, sans-serif';
  ctx.fillText('Deterministic Document Intelligence Engine  ·  Python & PostgreSQL', 56, 554);
  ctx.fillStyle = '#647089';
  ctx.font = '500 15px "JetBrains Mono", monospace';
  ctx.fillText('Jan 2025 – Present', 790, 554);

  const projBullets = [
    '• Built multi-column PDF and DOCX extraction with PyMuPDF and automated layout checks.',
    '• Engineered transparent rubric scoring across 6 student tracks and 4 target career roles.',
    '• Achieved 94% backend test coverage across parsing, scoring, and ReportLab PDF exports.',
  ];
  projBullets.forEach((b, i) => {
    ctx.fillStyle = '#4D576E';
    ctx.font = '400 16px "DM Sans", -apple-system, BlinkMacSystemFont, sans-serif';
    ctx.fillText(b, 56, 590 + i * 30);
  });

  // Internship Experience
  ctx.fillStyle = '#5342C7';
  ctx.font = '700 19px Manrope, -apple-system, BlinkMacSystemFont, sans-serif';
  ctx.fillText('INTERNSHIP EXPERIENCE', 56, 718);

  ctx.fillStyle = '#30384A';
  ctx.font = '700 18px Manrope, -apple-system, BlinkMacSystemFont, sans-serif';
  ctx.fillText('Software Engineering Intern  ·  CloudScale Labs', 56, 754);
  ctx.fillStyle = '#647089';
  ctx.font = '500 15px "JetBrains Mono", monospace';
  ctx.fillText('May 2024 – Aug 2024', 775, 754);

  const expBullets = [
    '• Optimized relational reporting queries in PostgreSQL, reducing export latency by 38%.',
    '• Delivered accessible WCAG 2.1 AA dashboard components in React and TypeScript.',
  ];
  expBullets.forEach((b, i) => {
    ctx.fillStyle = '#4D576E';
    ctx.font = '400 16px "DM Sans", -apple-system, BlinkMacSystemFont, sans-serif';
    ctx.fillText(b, 56, 790 + i * 30);
  });

  // Education
  ctx.fillStyle = '#5342C7';
  ctx.font = '700 19px Manrope, -apple-system, BlinkMacSystemFont, sans-serif';
  ctx.fillText('EDUCATION', 56, 895);

  ctx.fillStyle = '#30384A';
  ctx.font = '700 18px Manrope, -apple-system, BlinkMacSystemFont, sans-serif';
  ctx.fillText('B.Tech in Computer Science & Engineering  ·  CGPA 9.1 / 10', 56, 930);
  ctx.fillStyle = '#535D73';
  ctx.font = '400 16px "DM Sans", -apple-system, BlinkMacSystemFont, sans-serif';
  ctx.fillText('National Institute of Technology  ·  Graduation May 2026', 56, 958);

  // Subtle decorative chart strips for bottom section
  ctx.fillStyle = '#F7FAFD';
  ctx.strokeStyle = '#E2E9F2';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(56, 1020, 912, 240, 14);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#30384A';
  ctx.font = '700 16px "JetBrains Mono", monospace';
  ctx.fillText('ATS PARSEABILITY & SECTION COVERAGE', 84, 1060);

  const bars = [
    { name: 'Single-Column Order', val: '100%', pct: 1.0, fill: '#7EB2E8' },
    { name: 'Standard Headings', val: '95%', pct: 0.95, fill: '#A78BFA' },
    { name: 'Demonstrated Skills', val: '92%', pct: 0.92, fill: '#F2A486' },
  ];
  bars.forEach((bar, i) => {
    const by = 1098 + i * 48;
    ctx.fillStyle = '#4D576E';
    ctx.font = '600 15px Manrope, sans-serif';
    ctx.fillText(bar.name, 84, by);
    ctx.fillStyle = '#30384A';
    ctx.font = '700 15px "JetBrains Mono", monospace';
    ctx.fillText(bar.val, 890, by);
    ctx.fillStyle = '#E2E9F2';
    ctx.beginPath();
    ctx.roundRect(84, by + 10, 848, 9, 4.5);
    ctx.fill();
    ctx.fillStyle = bar.fill;
    ctx.beginPath();
    ctx.roundRect(84, by + 10, 848 * bar.pct, 9, 4.5);
    ctx.fill();
  });

  ctx.fillStyle = '#647089';
  ctx.font = '600 13px "JetBrains Mono", monospace';
  ctx.fillText('RESUMEIQ ATS-SAFE TEMPLATE · ZERO BINARY RETENTION', 56, 1396);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = Math.min(8, maxAnisotropy);
  texture.generateMipmaps = true;
  texture.minFilter = THREE.LinearMipmapLinearFilter;
  texture.magFilter = THREE.LinearFilter;
  return texture;
}

function createScoreCardTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 360;
  const ctx = canvas.getContext('2d');
  if (!ctx) return new THREE.CanvasTexture(canvas);

  // Soft white-powder studio surface
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, 512, 360);

  ctx.strokeStyle = '#C5D2E3';
  ctx.lineWidth = 4;
  ctx.strokeRect(6, 6, 500, 348);

  // Soft pastel header strip
  ctx.fillStyle = '#EBF4FD';
  ctx.beginPath();
  ctx.roundRect(28, 24, 248, 32, 8);
  ctx.fill();
  ctx.fillStyle = '#275A8C';
  ctx.font = '700 13px "JetBrains Mono", monospace';
  ctx.fillText('RESUME QUALITY & ATS', 42, 45);

  ctx.fillStyle = '#30384A';
  ctx.font = '700 84px Manrope, -apple-system, BlinkMacSystemFont, sans-serif';
  ctx.fillText('94', 32, 146);

  ctx.fillStyle = '#647089';
  ctx.font = '600 24px Manrope, -apple-system, BlinkMacSystemFont, sans-serif';
  ctx.fillText('/ 100', 142, 118);

  ctx.fillStyle = '#5342C7';
  ctx.font = '600 16px "DM Sans", -apple-system, BlinkMacSystemFont, sans-serif';
  ctx.fillText('Sample Illustrative Metric', 142, 146);

  const metrics = [
    { label: 'Structure & Headings', pct: 95, color: '#7EB2E8' },
    { label: 'Skill Match Coverage', pct: 90, color: '#A78BFA' },
    { label: 'Parseability Estimate', pct: 98, color: '#F2A486' },
  ];

  metrics.forEach((m, i) => {
    const y = 194 + i * 46;
    ctx.fillStyle = '#4D576E';
    ctx.font = '600 14px Manrope, -apple-system, BlinkMacSystemFont, sans-serif';
    ctx.fillText(m.label, 32, y);

    ctx.fillStyle = '#30384A';
    ctx.font = '700 14px "JetBrains Mono", monospace';
    ctx.fillText(`${m.pct}%`, 442, y);

    ctx.fillStyle = '#E2E9F2';
    ctx.beginPath();
    ctx.roundRect(32, y + 9, 444, 8, 4);
    ctx.fill();

    ctx.fillStyle = m.color;
    ctx.beginPath();
    ctx.roundRect(32, y + 9, (444 * m.pct) / 100, 8, 4);
    ctx.fill();
  });

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = Math.min(8, maxAnisotropy);
  return texture;
}

function createSkillBadgeTexture(
  title: string,
  subtitle: string,
  dotColor: string,
  tintBg: string,
  maxAnisotropy: number,
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 400;
  canvas.height = 116;
  const ctx = canvas.getContext('2d');
  if (!ctx) return new THREE.CanvasTexture(canvas);

  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, 400, 116);

  ctx.fillStyle = tintBg;
  ctx.fillRect(6, 6, 388, 104);

  ctx.strokeStyle = '#C5D2E3';
  ctx.lineWidth = 3;
  ctx.strokeRect(4, 4, 392, 108);

  ctx.fillStyle = dotColor;
  ctx.beginPath();
  ctx.arc(38, 58, 11, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#30384A';
  ctx.font = '700 22px Manrope, -apple-system, BlinkMacSystemFont, sans-serif';
  ctx.fillText(title, 66, 50);

  ctx.fillStyle = '#5342C7';
  ctx.font = '600 17px "JetBrains Mono", monospace';
  ctx.fillText(subtitle, 66, 82);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = Math.min(8, maxAnisotropy);
  return texture;
}

function StudioEnvironment() {
  const { gl, scene } = useThree();

  useEffect(() => {
    const pmrem = new THREE.PMREMGenerator(gl);
    const roomEnv = new RoomEnvironment();
    const envRT = pmrem.fromScene(roomEnv, 0.04);
    scene.environment = envRT.texture;
    scene.environmentIntensity = 0.72;

    return () => {
      if (scene.environment === envRT.texture) {
        scene.environment = null;
      }
      envRT.dispose();
      roomEnv.dispose();
      pmrem.dispose();
    };
  }, [gl, scene]);

  return null;
}

function disposeGroupResources(group: THREE.Group | null): void {
  if (!group) return;
  group.traverse((child) => {
    if (child instanceof THREE.Mesh || child instanceof THREE.InstancedMesh || child instanceof THREE.LineSegments) {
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

function ResumeIntelligenceRig({
  pointer,
  scrollRatioRef,
  active,
  isSoftwareGl,
}: {
  pointer: PointerOffset;
  scrollRatioRef: React.MutableRefObject<number>;
  active: boolean;
  isSoftwareGl: boolean;
}) {
  const gl = useThree((state) => state.gl);
  const invalidate = useThree((state) => state.invalidate);
  const maxAniso = isSoftwareGl ? 1 : gl.capabilities.getMaxAnisotropy();

  useEffect(() => {
    if (!isSoftwareGl || !active) return;
    invalidate();
    const timerId = window.setInterval(() => invalidate(), 60);
    return () => window.clearInterval(timerId);
  }, [isSoftwareGl, active, invalidate]);

  useEffect(() => {
    if (isSoftwareGl && active) {
      invalidate();
    }
  }, [isSoftwareGl, active, pointer, invalidate]);

  const rootGroupRef = useRef<THREE.Group>(null);
  const documentGroupRef = useRef<THREE.Group>(null);
  const prismRef = useRef<THREE.Mesh>(null);
  const outerRingRef = useRef<THREE.Mesh>(null);
  const innerRingRef = useRef<THREE.Mesh>(null);
  const scanBeamRef = useRef<THREE.Group>(null);
  const particlesRef = useRef<THREE.InstancedMesh>(null);
  const nodeRefs = useRef<(THREE.Mesh | null)[]>([]);
  const linesGeomRef = useRef<THREE.BufferGeometry>(null);

  const shadowTexture = useMemo(() => createContactShadowTexture(), []);
  const resumeTexture = useMemo(() => createResumeTexture(maxAniso), [maxAniso]);
  const scoreTexture = useMemo(() => createScoreCardTexture(maxAniso), [maxAniso]);
  const skillBadge1Texture = useMemo(
    () => createSkillBadgeTexture('Python & NLP', 'Exact Evidence · Projects', '#7EB2E8', '#F4F8FD', maxAniso),
    [maxAniso],
  );
  const skillBadge2Texture = useMemo(
    () => createSkillBadgeTexture('ATS Headings', 'Standard Linear Flow', '#A78BFA', '#F7F4FD', maxAniso),
    [maxAniso],
  );
  const skillBadge3Texture = useMemo(
    () => createSkillBadgeTexture('Role Alignment', 'Weighted Skill Matrix', '#F2A486', '#FDF6F2', maxAniso),
    [maxAniso],
  );

  // Pre-allocated vertex buffer connecting each skill node to the document hub
  const linePositions = useMemo(() => new Float32Array(SKILL_NODE_COUNT * 2 * 3), []);

  useEffect(() => {
    const mesh = particlesRef.current;
    if (mesh) {
      const palette = ['#A6CCF0', '#C4B5FD', '#F6C1AA', '#FFFFFF'];
      for (let i = 0; i < PARTICLE_COUNT; i += 1) {
        const theta = (i / PARTICLE_COUNT) * Math.PI * 2;
        const radius = 1.95 + (i % 5) * 0.22;
        const y = ((i % 9) - 4) * 0.36;
        _dummy.position.set(Math.cos(theta) * radius, y, Math.sin(theta) * radius);
        _dummy.rotation.set(i * 0.22, i * 0.31, 0);
        const s = 0.55 + (i % 3) * 0.24;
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
      shadowTexture.dispose();
      resumeTexture.dispose();
      scoreTexture.dispose();
      skillBadge1Texture.dispose();
      skillBadge2Texture.dispose();
      skillBadge3Texture.dispose();
    };
  }, [shadowTexture, resumeTexture, scoreTexture, skillBadge1Texture, skillBadge2Texture, skillBadge3Texture]);

  useFrame((state, delta) => {
    if (!active || !rootGroupRef.current) return;
    const clampedDelta = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;
    const scrollTilt = scrollRatioRef.current * 0.22;

    const targetRotY = pointer.x * 0.28 + Math.sin(t * 0.35) * 0.09 + scrollTilt;
    const targetRotX = -pointer.y * 0.16 + 0.08;
    rootGroupRef.current.rotation.y = THREE.MathUtils.damp(
      rootGroupRef.current.rotation.y,
      targetRotY,
      4.2,
      clampedDelta,
    );
    rootGroupRef.current.rotation.x = THREE.MathUtils.damp(
      rootGroupRef.current.rotation.x,
      targetRotX,
      4.2,
      clampedDelta,
    );

    if (documentGroupRef.current) {
      documentGroupRef.current.position.y = 0.08 + Math.sin(t * 1.15) * 0.055;
      documentGroupRef.current.rotation.z = Math.sin(t * 0.55) * 0.014;
    }

    if (prismRef.current) {
      prismRef.current.rotation.y = t * 0.52;
      prismRef.current.rotation.x = Math.sin(t * 0.65) * 0.22;
      prismRef.current.position.y = 1.02 + Math.sin(t * 1.4) * 0.05;
    }

    if (scanBeamRef.current) {
      scanBeamRef.current.position.y = Math.sin(t * 1.25) * 1.08;
    }

    if (outerRingRef.current) {
      outerRingRef.current.rotation.z = t * 0.16;
    }
    if (innerRingRef.current) {
      innerRingRef.current.rotation.z = -t * 0.22;
    }

    // Update orbiting skill nodes and network line endpoints smoothly
    const posAttr = linesGeomRef.current?.getAttribute('position') as THREE.BufferAttribute | undefined;
    for (let i = 0; i < SKILL_NODE_COUNT; i += 1) {
      const spec = SKILL_NODE_SPECS[i];
      const nodeMesh = nodeRefs.current[i];
      const bobY = Math.sin(t * spec.speed + i * 1.1) * 0.07;
      const swayX = Math.cos(t * spec.speed * 0.7 + i) * 0.04;
      const nx = spec.basePos[0] + swayX;
      const ny = spec.basePos[1] + bobY;
      const nz = spec.basePos[2];
      if (nodeMesh) {
        nodeMesh.position.set(nx, ny, nz);
      }
      if (posAttr) {
        const idx = i * 6;
        linePositions[idx] = nx * 0.45;
        linePositions[idx + 1] = ny * 0.45 + 0.1;
        linePositions[idx + 2] = 0.05;
        linePositions[idx + 3] = nx;
        linePositions[idx + 4] = ny;
        linePositions[idx + 5] = nz;
      }
    }
    if (posAttr) {
      posAttr.needsUpdate = true;
    }
  });

  return (
    <group ref={rootGroupRef}>
      {/* 1. Architectural Ceramic Pedestal & Soft Contact Shadow */}
      <group position={[0, -1.66, 0]}>
        <mesh position={[0, -0.05, 0]}>
          <cylinderGeometry args={[2.1, 2.22, 0.08, 64]} />
          <meshStandardMaterial color="#DCEBFA" roughness={0.38} metalness={0.12} />
        </mesh>
        <mesh position={[0, 0.01, 0]}>
          <cylinderGeometry args={[1.74, 1.78, 0.045, 64]} />
          <meshStandardMaterial color="#FFFFFF" roughness={0.28} metalness={0.08} />
        </mesh>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.04, 0]}>
          <ringGeometry args={[1.56, 1.59, 64]} />
          <meshBasicMaterial color="#A78BFA" side={THREE.DoubleSide} transparent opacity={0.45} />
        </mesh>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.042, 0]}>
          <ringGeometry args={[1.18, 1.2, 64]} />
          <meshBasicMaterial color="#7EB2E8" side={THREE.DoubleSide} transparent opacity={0.55} />
        </mesh>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.045, 0]}>
          <circleGeometry args={[1.28, 48]} />
          <meshBasicMaterial map={shadowTexture} transparent depthWrite={false} />
        </mesh>
      </group>

      {/* 2. Soft Metallic Orbital Gyroscope Rings */}
      <mesh ref={outerRingRef} rotation={[Math.PI / 2.25, 0.22, 0]}>
        <torusGeometry args={[2.22, 0.012, 16, 72]} />
        <meshStandardMaterial color="#8CBCEB" roughness={0.25} metalness={0.55} />
      </mesh>
      <mesh ref={innerRingRef} rotation={[Math.PI / 2.65, -0.32, 0.32]}>
        <torusGeometry args={[1.95, 0.009, 16, 72]} />
        <meshStandardMaterial color="#C4B5FD" roughness={0.25} metalness={0.45} />
      </mesh>

      {/* 3. Interconnected Skill Nodes Network */}
      <lineSegments>
        <bufferGeometry ref={linesGeomRef}>
          <bufferAttribute
            attach="attributes-position"
            count={SKILL_NODE_COUNT * 2}
            array={linePositions}
            itemSize={3}
          />
        </bufferGeometry>
        <lineBasicMaterial color="#9BB4D8" transparent opacity={0.48} />
      </lineSegments>
      {SKILL_NODE_SPECS.map((spec, idx) => (
        <mesh
          key={`skill-node-${idx}`}
          ref={(el) => {
            nodeRefs.current[idx] = el;
          }}
          position={[spec.basePos[0], spec.basePos[1], spec.basePos[2]]}
        >
          <sphereGeometry args={[spec.radius, 24, 24]} />
          <meshStandardMaterial
            color={spec.color}
            roughness={0.22}
            metalness={0.25}
          />
        </mesh>
      ))}

      {/* 4. Floating Resume Dossier + Translucent Intelligence Prism */}
      <group ref={documentGroupRef} position={[0, 0.08, 0]}>
        {/* Layer 3: Powder Blue Sheet */}
        <mesh position={[0.09, -0.07, -0.085]} rotation={[0, 0, 0.048]}>
          <boxGeometry args={[1.82, 2.58, 0.014]} />
          <meshStandardMaterial color="#DCEBFA" roughness={0.55} metalness={0.04} />
        </mesh>

        {/* Layer 2: Soft Lavender Sheet */}
        <mesh position={[-0.07, -0.04, -0.042]} rotation={[0, 0, -0.04]}>
          <boxGeometry args={[1.84, 2.6, 0.016]} />
          <meshStandardMaterial color="#E9E1FA" roughness={0.5} metalness={0.04} />
        </mesh>

        {/* Layer 1: Main Crisp Resume Sheet */}
        <mesh position={[0, 0, 0]}>
          <boxGeometry args={[1.86, 2.62, 0.022]} />
          <meshStandardMaterial attach="material-0" color="#F4F7FC" roughness={0.5} />
          <meshStandardMaterial attach="material-1" color="#F4F7FC" roughness={0.5} />
          <meshStandardMaterial attach="material-2" color="#F4F7FC" roughness={0.5} />
          <meshStandardMaterial attach="material-3" color="#F4F7FC" roughness={0.5} />
          <meshStandardMaterial attach="material-4" map={resumeTexture} roughness={0.42} metalness={0.02} />
          <meshStandardMaterial attach="material-5" color="#EEF3FA" roughness={0.5} />
        </mesh>

        {/* Translucent Refractive Glass Intelligence Prism */}
        <mesh ref={prismRef} position={[-0.96, 1.02, 0.34]}>
          <octahedronGeometry args={[0.25, 0]} />
          {isSoftwareGl ? (
            <meshPhysicalMaterial
              color="#D8D0FB"
              roughness={0.14}
              metalness={0.12}
              clearcoat={0.85}
              transparent
              opacity={0.84}
            />
          ) : (
            <meshPhysicalMaterial
              color="#EAE3FF"
              transmission={0.72}
              roughness={0.12}
              ior={1.45}
              thickness={0.45}
              clearcoat={0.9}
              metalness={0.05}
            />
          )}
        </mesh>

        {/* Soft Sunset Peach & Lavender Scanning Ribbon */}
        <group ref={scanBeamRef} position={[0, 0, 0.024]}>
          <mesh rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.013, 0.013, 1.94, 16]} />
            <meshStandardMaterial
              color="#F2A486"
              emissive="#F6C1AA"
              emissiveIntensity={0.85}
              roughness={0.2}
            />
          </mesh>
          <mesh position={[0, -0.13, 0]}>
            <planeGeometry args={[1.92, 0.25]} />
            <meshBasicMaterial
              color="#D9CCFB"
              transparent
              opacity={0.22}
              side={THREE.DoubleSide}
            />
          </mesh>
        </group>

        {/* Floating Score Card */}
        <mesh position={[1.1, 0.56, 0.3]} rotation={[-0.04, -0.22, 0.04]}>
          <boxGeometry args={[1.02, 0.72, 0.024]} />
          <meshStandardMaterial attach="material-0" color="#DCE6F3" roughness={0.35} />
          <meshStandardMaterial attach="material-1" color="#DCE6F3" roughness={0.35} />
          <meshStandardMaterial attach="material-2" color="#DCE6F3" roughness={0.35} />
          <meshStandardMaterial attach="material-3" color="#DCE6F3" roughness={0.35} />
          <meshStandardMaterial attach="material-4" map={scoreTexture} roughness={0.28} metalness={0.08} />
          <meshStandardMaterial attach="material-5" color="#DCE6F3" roughness={0.35} />
        </mesh>

        {/* Floating Evidence Planes */}
        <mesh position={[-1.12, 0.42, 0.24]} rotation={[0.03, 0.2, -0.025]}>
          <boxGeometry args={[0.84, 0.245, 0.018]} />
          <meshStandardMaterial attach="material-0" color="#D6E4F4" />
          <meshStandardMaterial attach="material-1" color="#D6E4F4" />
          <meshStandardMaterial attach="material-2" color="#D6E4F4" />
          <meshStandardMaterial attach="material-3" color="#D6E4F4" />
          <meshStandardMaterial attach="material-4" map={skillBadge1Texture} roughness={0.3} metalness={0.05} />
          <meshStandardMaterial attach="material-5" color="#D6E4F4" />
        </mesh>

        <mesh position={[1.08, -0.44, 0.22]} rotation={[-0.03, -0.18, 0.02]}>
          <boxGeometry args={[0.84, 0.245, 0.018]} />
          <meshStandardMaterial attach="material-0" color="#DED6F4" />
          <meshStandardMaterial attach="material-1" color="#DED6F4" />
          <meshStandardMaterial attach="material-2" color="#DED6F4" />
          <meshStandardMaterial attach="material-3" color="#DED6F4" />
          <meshStandardMaterial attach="material-4" map={skillBadge2Texture} roughness={0.3} metalness={0.05} />
          <meshStandardMaterial attach="material-5" color="#DED6F4" />
        </mesh>

        <mesh position={[-1.08, -0.62, 0.24]} rotation={[0.02, 0.18, -0.02]}>
          <boxGeometry args={[0.84, 0.245, 0.018]} />
          <meshStandardMaterial attach="material-0" color="#F4D8CC" />
          <meshStandardMaterial attach="material-1" color="#F4D8CC" />
          <meshStandardMaterial attach="material-2" color="#F4D8CC" />
          <meshStandardMaterial attach="material-3" color="#F4D8CC" />
          <meshStandardMaterial attach="material-4" map={skillBadge3Texture} roughness={0.3} metalness={0.05} />
          <meshStandardMaterial attach="material-5" color="#F4D8CC" />
        </mesh>
      </group>

      {/* 5. Atmospheric Pastel Particles */}
      <instancedMesh ref={particlesRef} args={[undefined, undefined, PARTICLE_COUNT]}>
        <octahedronGeometry args={[0.034, 0]} />
        <meshStandardMaterial roughness={0.25} metalness={0.35} transparent opacity={0.8} />
      </instancedMesh>
    </group>
  );
}

export default function HeroPrismCanvas() {
  const containerRef = useRef<HTMLDivElement>(null);
  const scrollRatioRef = useRef(0);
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
    const onScroll = () => {
      const ratio = Math.min(1, Math.max(0, window.scrollY / 600));
      scrollRatioRef.current = ratio;
    };
    document.addEventListener('visibilitychange', onVisibility);
    window.addEventListener('scroll', onScroll, { passive: true });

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
      window.removeEventListener('scroll', onScroll);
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
      className="relative h-full min-h-[480px] w-full overflow-hidden rounded-3xl"
      onPointerMove={(e) => updateCoordinates(e.clientX, e.clientY)}
      onPointerLeave={() => setPointer({ x: 0, y: 0 })}
      onTouchMove={(e) => {
        if (e.touches[0]) {
          updateCoordinates(e.touches[0].clientX, e.touches[0].clientY);
        }
      }}
    >
      <div className={contextLost ? 'pointer-events-none absolute inset-0 opacity-0' : 'h-full min-h-[480px] w-full'}>
        <Canvas
          frameloop={isSoftwareGl ? 'demand' : 'always'}
          dpr={isSoftwareGl ? 1 : [1, 1.75]}
          camera={{ position: [0, 0.15, 4.75], fov: 41 }}
          gl={{
            antialias: !isSoftwareGl,
            powerPreference: isSoftwareGl ? 'default' : 'high-performance',
            alpha: true,
            toneMapping: THREE.ACESFilmicToneMapping,
            toneMappingExposure: 1.04,
          }}
          aria-label="Interactive 3D resume intelligence ecosystem with floating resume sheets, refractive prism, and skill nodes"
          role="img"
          onCreated={({ gl }) => setCanvasEl(gl.domElement)}
        >
          {!isSoftwareGl ? <StudioEnvironment /> : null}
          <hemisphereLight args={['#EBF4FD', '#F7ECE6', isSoftwareGl ? 1.35 : 1.05]} />
          <directionalLight position={[3.8, 5, 5]} intensity={isSoftwareGl ? 1.75 : 1.55} color="#FFF8F3" />
          <pointLight position={[-3.5, 2.4, 3]} intensity={1.15} color="#C4B5FD" />
          <pointLight position={[3.4, -1.8, 2.5]} intensity={1.0} color="#A6CCF0" />
          <ResumeIntelligenceRig
            pointer={pointer}
            scrollRatioRef={scrollRatioRef}
            active={!contextLost && inView && tabVisible}
            isSoftwareGl={isSoftwareGl}
          />
        </Canvas>
      </div>

      {contextLost ? (
        <div className="relative z-10 h-full min-h-[480px] w-full" data-testid="webgl-context-lost-fallback">
          <StaticPrismFallback />
        </div>
      ) : null}

      <div className="pointer-events-none absolute bottom-3 left-4 right-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#D4DFEE] bg-white/95 px-3.5 py-2 text-[11px] font-medium text-[#4D576E] shadow-xs">
        <span>Interactive Resume Intelligence Model</span>
        <span className="font-mono-tabular text-[#5342C7]">Move pointer to inspect</span>
      </div>
    </div>
  );
}
