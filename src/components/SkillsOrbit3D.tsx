'use client';

import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import BrandLogo from './BrandLogo';
import type { SkillItem } from './SkillsNucleus';

interface OrbitConfig {
  radius: number;
  speed: number;
  tiltX: number;
  tiltZ: number;
  color: number;
  label: string;
  dotClass: string;
  badge: string;
  badgeActive: string;
  dot: string;
  textHover: string;
}

const ORBIT_CONFIGS: Record<number, OrbitConfig> = {
  1: {
    radius: 2.15,
    speed: 0.13,
    tiltX: 0.07,
    tiltZ: 0.05,
    color: 0x38bdf8,
    label: 'Languages',
    dotClass: 'bg-cyan-400',
    badge: 'bg-[#081226]/90 hover:bg-[#101c38] border-cyan-500/40 hover:border-cyan-400 hover:shadow-[0_0_16px_rgba(56,189,248,0.45)]',
    badgeActive: 'bg-cyan-950/95 border-cyan-400 shadow-[0_0_20px_rgba(56,189,248,0.65)] scale-105',
    dot: 'bg-cyan-400 shadow-[0_0_8px_#38bdf8]',
    textHover: 'group-hover:text-cyan-300',
  },
  2: {
    radius: 3.45,
    speed: -0.095,
    tiltX: -0.06,
    tiltZ: -0.07,
    color: 0x60a5fa,
    label: 'Frameworks & Web',
    dotClass: 'bg-blue-400',
    badge: 'bg-[#0a122e]/90 hover:bg-[#121c46] border-blue-500/40 hover:border-blue-400 hover:shadow-[0_0_16px_rgba(59,130,246,0.45)]',
    badgeActive: 'bg-blue-950/95 border-blue-400 shadow-[0_0_20px_rgba(59,130,246,0.65)] scale-105',
    dot: 'bg-blue-400 shadow-[0_0_8px_#60a5fa]',
    textHover: 'group-hover:text-blue-300',
  },
  3: {
    radius: 4.75,
    speed: 0.07,
    tiltX: 0.05,
    tiltZ: -0.06,
    color: 0xfbbf24,
    label: 'AI & Machine Learning',
    dotClass: 'bg-amber-400',
    badge: 'bg-[#1a150a]/90 hover:bg-[#2a210f] border-amber-500/40 hover:border-amber-400 hover:shadow-[0_0_16px_rgba(245,158,11,0.4)]',
    badgeActive: 'bg-amber-950/95 border-amber-400 shadow-[0_0_20px_rgba(245,158,11,0.55)] scale-105',
    dot: 'bg-amber-400 shadow-[0_0_8px_#fbbf24]',
    textHover: 'group-hover:text-amber-300',
  },
  4: {
    radius: 6.1,
    speed: -0.05,
    tiltX: -0.05,
    tiltZ: 0.05,
    color: 0x34d399,
    label: 'Cloud & Databases',
    dotClass: 'bg-emerald-400',
    badge: 'bg-[#081a16]/90 hover:bg-[#0f2e27] border-emerald-500/40 hover:border-emerald-400 hover:shadow-[0_0_16px_rgba(16,185,129,0.45)]',
    badgeActive: 'bg-emerald-950/95 border-emerald-400 shadow-[0_0_20px_rgba(16,185,129,0.65)] scale-105',
    dot: 'bg-emerald-400 shadow-[0_0_8px_#34d399]',
    textHover: 'group-hover:text-emerald-300',
  },
};

function createCoreGlowTexture(): THREE.CanvasTexture | null {
  if (typeof document === 'undefined') return null;
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  const gradient = ctx.createRadialGradient(64, 64, 4, 64, 64, 64);
  gradient.addColorStop(0, 'rgba(56, 189, 248, 0.75)');
  gradient.addColorStop(0.35, 'rgba(16, 185, 129, 0.28)');
  gradient.addColorStop(0.7, 'rgba(14, 165, 233, 0.08)');
  gradient.addColorStop(1, 'rgba(14, 165, 233, 0)');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 128, 128);

  const texture = new THREE.CanvasTexture(canvas);
  texture.needsUpdate = true;
  return texture;
}

function createEquationTexture(): THREE.CanvasTexture | null {
  if (typeof document === 'undefined') return null;
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  ctx.clearRect(0, 0, canvas.width, canvas.height);

  const mainText = 'E = mc';
  const supText = '2';
  const mainFont = 'italic 700 108px Georgia, "Times New Roman", serif';
  const supFont = 'italic 700 62px Georgia, "Times New Roman", serif';

  ctx.font = mainFont;
  const mainWidth = ctx.measureText(mainText).width;
  ctx.font = supFont;
  const supWidth = ctx.measureText(supText).width;

  const totalWidth = mainWidth + supWidth + 4;
  const startX = (canvas.width - totalWidth) / 2;
  const baselineY = 162;

  const gradient = ctx.createLinearGradient(0, 60, 0, 190);
  gradient.addColorStop(0, '#f0f9ff');
  gradient.addColorStop(0.55, '#7dd3fc');
  gradient.addColorStop(1, '#34d399');

  ctx.textBaseline = 'alphabetic';
  ctx.shadowColor = 'rgba(56, 189, 248, 0.75)';
  ctx.shadowBlur = 22;
  ctx.fillStyle = gradient;

  ctx.font = mainFont;
  ctx.fillText(mainText, startX, baselineY);

  ctx.font = supFont;
  ctx.fillText(supText, startX + mainWidth + 4, baselineY - 46);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  return texture;
}

interface SkillsOrbit3DProps {
  skills: SkillItem[];
  activeSkillName?: string | null;
  isPaused: boolean;
  onHoverSkill: (skill: SkillItem | null) => void;
  onSelectSkill: (skill: SkillItem) => void;
  onWebglFallback?: () => void;
}

export default function SkillsOrbit3D({
  skills,
  activeSkillName,
  isPaused,
  onHoverSkill,
  onSelectSkill,
  onWebglFallback,
}: SkillsOrbit3DProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasHostRef = useRef<HTMLDivElement>(null);
  const badgeRefs = useRef<Map<string | number, HTMLDivElement>>(new Map());
  const isPausedRef = useRef<boolean>(isPaused);
  const activeNameRef = useRef<string | null>(activeSkillName ?? null);
  const [focusedOrbit, setFocusedOrbit] = useState<number | null>(null);
  const [lockedOrbit, setLockedOrbit] = useState<number | null>(null);
  const focusedOrbitRef = useRef<number | null>(null);
  const [webglFailed, setWebglFailed] = useState(false);

  const effectiveOrbit = focusedOrbit ?? lockedOrbit;

  useEffect(() => {
    isPausedRef.current = isPaused;
  }, [isPaused]);

  useEffect(() => {
    activeNameRef.current = activeSkillName ?? null;
  }, [activeSkillName]);

  useEffect(() => {
    focusedOrbitRef.current = effectiveOrbit;
  }, [effectiveOrbit]);

  useEffect(() => {
    const container = containerRef.current;
    const canvasHost = canvasHostRef.current;
    if (!container || !canvasHost) return;

    let renderer: THREE.WebGLRenderer | null = null;
    try {
      renderer = new THREE.WebGLRenderer({
        alpha: true,
        antialias: true,
        powerPreference: 'high-performance',
      });
    } catch {
      requestAnimationFrame(() => {
        setWebglFailed(true);
        onWebglFallback?.();
      });
      return;
    }

    let width = Math.max(1, container.clientWidth || 900);
    let height = Math.max(1, container.clientHeight || 700);

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.outputColorSpace = THREE.SRGBColorSpace;

    canvasHost.innerHTML = '';
    canvasHost.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 100);

    const computeCameraDistance = (w: number, h: number) => {
      const aspect = Math.max(0.5, w / Math.max(1, h));
      const halfFovV = THREE.MathUtils.degToRad(camera.fov / 2);
      const halfFovH = Math.atan(Math.tan(halfFovV) * aspect);
      const outerRadius = ORBIT_CONFIGS[4].radius;
      const distV = (outerRadius * 0.88 + 0.85) / Math.tan(halfFovV);
      const distH = (outerRadius + 0.95) / Math.tan(halfFovH);
      return Math.max(distV, distH);
    };

    const initialDist = computeCameraDistance(width, height);
    camera.position.set(0, initialDist * 0.72, initialDist * 0.69);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.06;
    controls.enableZoom = false;
    controls.enablePan = false;
    controls.minPolarAngle = Math.PI * 0.12;
    controls.maxPolarAngle = Math.PI * 0.38;
    controls.target.set(0, 0, 0);
    controls.update();

    // Scene lighting
    const ambientLight = new THREE.AmbientLight(0xcffafe, 0.95);
    scene.add(ambientLight);
    const pointLight = new THREE.PointLight(0x38bdf8, 6.5, 28);
    pointLight.position.set(3, 4, 5);
    scene.add(pointLight);
    const emeraldLight = new THREE.PointLight(0x10b981, 4.5, 24);
    emeraldLight.position.set(-4, -3, 3);
    scene.add(emeraldLight);

    const systemRoot = new THREE.Group();
    scene.add(systemRoot);

    // 3D Center Equation (E = mc²)
    const coreGroup = new THREE.Group();
    systemRoot.add(coreGroup);

    const glowTexture = createCoreGlowTexture();
    if (glowTexture) {
      const glowSprite = new THREE.Sprite(
        new THREE.SpriteMaterial({
          map: glowTexture,
          transparent: true,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
        })
      );
      glowSprite.scale.set(2.9, 2.9, 1);
      coreGroup.add(glowSprite);
    }

    const equationTexture = createEquationTexture();
    let equationSprite: THREE.Sprite | null = null;
    if (equationTexture) {
      equationSprite = new THREE.Sprite(
        new THREE.SpriteMaterial({
          map: equationTexture,
          transparent: true,
          depthWrite: false,
        })
      );
      equationSprite.scale.set(1.7, 0.85, 1);
      coreGroup.add(equationSprite);
    }

    const gyroRingA = new THREE.Mesh(
      new THREE.TorusGeometry(0.92, 0.014, 12, 72),
      new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.5 })
    );
    gyroRingA.rotation.x = Math.PI / 2.6;
    coreGroup.add(gyroRingA);

    const gyroRingB = new THREE.Mesh(
      new THREE.TorusGeometry(1.06, 0.012, 12, 72),
      new THREE.MeshBasicMaterial({ color: 0x10b981, transparent: true, opacity: 0.36 })
    );
    gyroRingB.rotation.y = Math.PI / 3;
    gyroRingB.rotation.x = -Math.PI / 4;
    coreGroup.add(gyroRingB);

    const gyroRingC = new THREE.Mesh(
      new THREE.TorusGeometry(1.18, 0.01, 12, 72),
      new THREE.MeshBasicMaterial({ color: 0x60a5fa, transparent: true, opacity: 0.24 })
    );
    gyroRingC.rotation.y = -Math.PI / 3.5;
    gyroRingC.rotation.x = Math.PI / 5;
    coreGroup.add(gyroRingC);

    // Tilted 3D Orbital Rings (primary + subtle outer echo)
    const orbitGroups = new Map<number, THREE.Group>();
    const orbitRingMaterials = new Map<number, THREE.MeshBasicMaterial>();
    [1, 2, 3, 4].forEach((orbitNum) => {
      const cfg = ORBIT_CONFIGS[orbitNum];
      const group = new THREE.Group();
      group.rotation.set(cfg.tiltX, 0, cfg.tiltZ);

      const ringMat = new THREE.MeshBasicMaterial({
        color: cfg.color,
        transparent: true,
        opacity: 0.24,
      });
      const ring = new THREE.Mesh(new THREE.TorusGeometry(cfg.radius, 0.014, 10, 144), ringMat);
      ring.rotation.x = Math.PI / 2;
      group.add(ring);

      // Subtle dashed tick ring around each orbit
      const tickCount = 64;
      const tickPositions = new Float32Array(tickCount * 3);
      for (let t = 0; t < tickCount; t++) {
        const a = (t / tickCount) * Math.PI * 2;
        tickPositions[t * 3] = (cfg.radius + 0.07) * Math.cos(a);
        tickPositions[t * 3 + 1] = 0;
        tickPositions[t * 3 + 2] = (cfg.radius + 0.07) * Math.sin(a);
      }
      const tickGeo = new THREE.BufferGeometry();
      tickGeo.setAttribute('position', new THREE.BufferAttribute(tickPositions, 3));
      const tickPoints = new THREE.Points(
        tickGeo,
        new THREE.PointsMaterial({
          color: cfg.color,
          size: 0.032,
          transparent: true,
          opacity: 0.26,
        })
      );
      group.add(tickPoints);

      systemRoot.add(group);
      orbitGroups.set(orbitNum, group);
      orbitRingMaterials.set(orbitNum, ringMat);
    });

    // Dynamic 3D energy tether from center core to hovered skill
    const tetherPositions = new Float32Array(6);
    const tetherGeo = new THREE.BufferGeometry();
    tetherGeo.setAttribute('position', new THREE.BufferAttribute(tetherPositions, 3));
    const tetherMat = new THREE.LineBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0,
    });
    const tetherLine = new THREE.Line(tetherGeo, tetherMat);
    tetherLine.frustumCulled = false;
    scene.add(tetherLine);

    // Floating 3D Ambient Starfield Particles
    const particleCount = 110;
    const particlePositions = new Float32Array(particleCount * 3);
    const particleColors = new Float32Array(particleCount * 3);
    const palette = [
      new THREE.Color(0x38bdf8),
      new THREE.Color(0x34d399),
      new THREE.Color(0x93c5fd),
      new THREE.Color(0x94a3b8),
    ];

    for (let i = 0; i < particleCount; i++) {
      const r = 2.2 + Math.random() * 5.8;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      particlePositions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      particlePositions[i * 3 + 1] = r * Math.cos(phi) * 0.6;
      particlePositions[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);

      const c = palette[i % palette.length];
      particleColors[i * 3] = c.r;
      particleColors[i * 3 + 1] = c.g;
      particleColors[i * 3 + 2] = c.b;
    }

    const particleGeo = new THREE.BufferGeometry();
    particleGeo.setAttribute('position', new THREE.BufferAttribute(particlePositions, 3));
    particleGeo.setAttribute('color', new THREE.BufferAttribute(particleColors, 3));
    const particleMat = new THREE.PointsMaterial({
      size: 0.06,
      transparent: true,
      opacity: 0.5,
      vertexColors: true,
      sizeAttenuation: true,
    });
    const particles = new THREE.Points(particleGeo, particleMat);
    systemRoot.add(particles);

    const skillStates = skills.map((skill, idx) => ({
      skill,
      angle: THREE.MathUtils.degToRad(skill.initialAngle),
      floatPhase: idx * 0.85,
      floatSpeed: 1.1 + (idx % 4) * 0.16,
    }));

    const localVec = new THREE.Vector3();
    const worldVec = new THREE.Vector3();
    const projVec = new THREE.Vector3();
    const coreWorldPos = new THREE.Vector3();

    const updateBadgeProjections = (elapsed: number) => {
      if (width <= 1 || height <= 1) return;
      systemRoot.updateMatrixWorld(true);
      camera.updateMatrixWorld();

      const centerDist = camera.position.length();
      const responsiveScale = width < 768 ? 0.84 : width < 1024 ? 0.94 : 1;
      const edgePadX = Math.min(64, Math.max(40, width * 0.08));
      const edgePadY = Math.min(44, Math.max(32, height * 0.07));

      let activeSkillOrbit: number | null = focusedOrbitRef.current;
      let hoveredWorldPos: THREE.Vector3 | null = null;
      let hoveredColor = 0x38bdf8;

      for (const state of skillStates) {
        const el = badgeRefs.current.get(state.skill.id);
        if (!el) continue;

        const cfg = ORBIT_CONFIGS[state.skill.orbit] || ORBIT_CONFIGS[1];
        const orbitGroup = orbitGroups.get(state.skill.orbit);
        if (!orbitGroup) continue;

        const radialPulse = Math.cos(elapsed * 0.8 + state.floatPhase) * 0.04;
        const yFloat = Math.sin(elapsed * state.floatSpeed + state.floatPhase) * 0.14;
        const r = cfg.radius + radialPulse;

        localVec.set(r * Math.cos(state.angle), yFloat, r * Math.sin(state.angle));
        worldVec.copy(localVec).applyMatrix4(orbitGroup.matrixWorld);
        projVec.copy(worldVec).project(camera);

        const rawPx = (projVec.x * 0.5 + 0.5) * width;
        const rawPy = (-projVec.y * 0.5 + 0.5) * height;
        const px = THREE.MathUtils.clamp(rawPx, edgePadX, Math.max(edgePadX, width - edgePadX));
        const py = THREE.MathUtils.clamp(rawPy, edgePadY, Math.max(edgePadY, height - edgePadY));

        const skillDist = worldVec.distanceTo(camera.position);
        const depthNorm = THREE.MathUtils.clamp(((centerDist - skillDist) / 6.1 + 1) * 0.5, 0, 1);

        const isCurrent = activeNameRef.current === state.skill.name;
        if (isCurrent) {
          activeSkillOrbit = state.skill.orbit;
          hoveredWorldPos = worldVec.clone();
          hoveredColor = cfg.color;
        }

        const isDimmedByFilter =
          focusedOrbitRef.current !== null && state.skill.orbit !== focusedOrbitRef.current && !isCurrent;

        const depthScale = (isCurrent ? 1.1 : 0.9 + depthNorm * 0.15) * responsiveScale;
        const opacity = isCurrent ? 1 : isDimmedByFilter ? 0.3 : 0.84 + depthNorm * 0.16;
        const zIndex = isCurrent ? 250 : Math.round(20 + depthNorm * 180);

        el.style.transform = `translate3d(${px.toFixed(1)}px, ${py.toFixed(1)}px, 0) translate(-50%, -50%) scale(${depthScale.toFixed(3)})`;
        el.style.opacity = opacity.toFixed(2);
        el.style.zIndex = String(zIndex);
      }

      // Smoothly highlight active orbit ring & update 3D energy tether
      orbitRingMaterials.forEach((mat, orbitNum) => {
        const targetOpacity =
          activeSkillOrbit === null ? 0.24 : activeSkillOrbit === orbitNum ? 0.58 : 0.1;
        mat.opacity += (targetOpacity - mat.opacity) * 0.14;
      });

      if (hoveredWorldPos) {
        coreGroup.getWorldPosition(coreWorldPos);
        const posAttr = tetherGeo.getAttribute('position') as THREE.BufferAttribute;
        posAttr.setXYZ(0, coreWorldPos.x, coreWorldPos.y, coreWorldPos.z);
        posAttr.setXYZ(1, hoveredWorldPos.x, hoveredWorldPos.y, hoveredWorldPos.z);
        posAttr.needsUpdate = true;
        tetherMat.color.setHex(hoveredColor);
        tetherMat.opacity += (0.55 - tetherMat.opacity) * 0.18;
      } else {
        tetherMat.opacity += (0 - tetherMat.opacity) * 0.18;
      }
    };

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let disposed = false;
    let animFrameId: number | null = null;
    let animTime = 0;
    const clock = new THREE.Clock();

    const resizeObserver = new ResizeObserver((entries) => {
      if (disposed || !renderer) return;
      const entry = entries[0];
      if (!entry) return;
      const nextWidth = Math.floor(entry.contentRect.width);
      const nextHeight = Math.floor(entry.contentRect.height);
      if (nextWidth <= 1 || nextHeight <= 1) return;
      width = nextWidth;
      height = nextHeight;
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height);

      const nextDist = computeCameraDistance(width, height);
      const currentDir = camera.position.clone().normalize();
      if (currentDir.lengthSq() > 0) {
        camera.position.copy(currentDir.multiplyScalar(nextDist));
      }
      controls.update();
      updateBadgeProjections(animTime);
      renderer.render(scene, camera);
    });
    resizeObserver.observe(container);

    const handleControlChange = () => {
      if (disposed || !renderer) return;
      if (prefersReducedMotion) {
        updateBadgeProjections(animTime);
        renderer.render(scene, camera);
      }
    };
    controls.addEventListener('change', handleControlChange);

    const animate = () => {
      if (disposed || !renderer) return;
      animFrameId = requestAnimationFrame(animate);

      const delta = Math.min(clock.getDelta(), 0.1);

      if (!isPausedRef.current) {
        animTime += delta;
        for (const state of skillStates) {
          const cfg = ORBIT_CONFIGS[state.skill.orbit] || ORBIT_CONFIGS[1];
          state.angle += cfg.speed * delta;
        }
        systemRoot.position.y = Math.sin(animTime * 0.85) * 0.12;
        gyroRingA.rotation.z += delta * 0.45;
        gyroRingB.rotation.z -= delta * 0.35;
        gyroRingC.rotation.y += delta * 0.28;
        particles.rotation.y += delta * 0.035;
      }

      coreGroup.rotation.y += delta * 0.28;
      if (equationSprite) {
        equationSprite.position.y = Math.sin(animTime * 1.4) * 0.04;
      }
      controls.update();
      updateBadgeProjections(animTime);
      renderer.render(scene, camera);
    };

    updateBadgeProjections(0);
    if (prefersReducedMotion) {
      renderer.render(scene, camera);
    } else {
      animate();
    }

    return () => {
      disposed = true;
      if (animFrameId !== null) cancelAnimationFrame(animFrameId);
      resizeObserver.disconnect();
      controls.removeEventListener('change', handleControlChange);
      controls.dispose();
      glowTexture?.dispose();
      equationTexture?.dispose();

      scene.traverse((obj) => {
        if (
          obj instanceof THREE.Mesh ||
          obj instanceof THREE.Points ||
          obj instanceof THREE.Line ||
          obj instanceof THREE.Sprite
        ) {
          obj.geometry?.dispose();
          const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
          mats.forEach((mat) => mat?.dispose());
        }
      });

      renderer?.dispose();
      if (renderer?.domElement && renderer.domElement.parentNode === canvasHost) {
        canvasHost.removeChild(renderer.domElement);
      }
    };
  }, [skills, onWebglFallback]);

  if (webglFailed) {
    return null;
  }

  return (
    <div className="w-full space-y-3">
      <div
        ref={containerRef}
        className="relative isolate z-0 w-full h-[480px] sm:h-[520px] md:h-[600px] lg:h-[680px] xl:h-[720px] select-none overflow-x-clip overflow-y-visible"
      >
        {/* Subtle ambient backdrop behind 3D canvas */}
        <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[260px] h-[260px] sm:w-[360px] sm:h-[360px] lg:w-[460px] lg:h-[460px] rounded-full bg-blue-600/10 blur-[100px] pointer-events-none" />
        <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[160px] h-[160px] sm:w-[220px] sm:h-[220px] lg:w-[280px] lg:h-[280px] rounded-full bg-cyan-500/15 blur-[70px] pointer-events-none" />

        {/* Three.js interactive WebGL canvas */}
        <div
          ref={canvasHostRef}
          aria-label="Interactive 3D skills constellation"
          className="absolute inset-0 cursor-grab active:cursor-grabbing"
        />

        {/* 3D-projected floating skill nodes */}
        <div className="absolute inset-0 pointer-events-none overflow-visible">
          {skills.map((skill) => {
            const isCurrent = activeSkillName === skill.name;
            const cfg = ORBIT_CONFIGS[skill.orbit] || ORBIT_CONFIGS[1];

            return (
              <div
                key={skill.id}
                ref={(el) => {
                  if (el) badgeRefs.current.set(skill.id, el);
                  else badgeRefs.current.delete(skill.id);
                }}
                className="absolute left-0 top-0 pointer-events-auto will-change-transform"
              >
                <button
                  type="button"
                  onMouseEnter={() => onHoverSkill(skill)}
                  onMouseLeave={() => onHoverSkill(null)}
                  onClick={() => onSelectSkill(skill)}
                  className="group relative flex flex-col items-center gap-1 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400/70 rounded-xl"
                >
                  <span
                    className={`relative flex h-9 w-9 items-center justify-center rounded-xl border transition-all duration-200 shadow-lg group-hover:scale-110 group-active:scale-95 backdrop-blur-xl ${
                      isCurrent ? cfg.badgeActive : cfg.badge
                    }`}
                  >
                    <BrandLogo name={skill.name} size={22} badgeVariant="none" showGlow={isCurrent} />
                    <span
                      className={`absolute -top-0.5 -right-0.5 h-2 w-2 rounded-full border border-[#090a0f] ${cfg.dot}`}
                    />
                  </span>
                  <span
                    className={`px-1.5 py-0.5 rounded-md border border-[#1d2230] bg-[#0c0e15]/95 text-[10px] font-semibold font-mono leading-none tracking-tight text-zinc-200 whitespace-nowrap shadow-sm transition-colors ${cfg.textHover}`}
                  >
                    {skill.name}
                  </span>
                </button>
              </div>
            );
          })}
        </div>
      </div>

      {/* Minimal category ring highlights */}
      <div className="flex flex-wrap items-center justify-center gap-1.5 sm:gap-2 pt-1">
        {[1, 2, 3, 4].map((orbitNum) => {
          const cfg = ORBIT_CONFIGS[orbitNum];
          const isSelected = lockedOrbit === orbitNum;
          return (
            <button
              key={orbitNum}
              type="button"
              onMouseEnter={() => setFocusedOrbit(orbitNum)}
              onMouseLeave={() => setFocusedOrbit(null)}
              onClick={() => setLockedOrbit((prev) => (prev === orbitNum ? null : orbitNum))}
              aria-pressed={isSelected}
              className={`inline-flex items-center gap-2 min-h-[36px] rounded-full border px-2.5 sm:px-3 py-1.5 text-[11px] sm:text-xs transition-colors cursor-pointer ${
                isSelected
                  ? 'border-zinc-500 bg-[#161923] text-zinc-100'
                  : 'border-[#1e222d] bg-[#0f1117] text-zinc-400 hover:border-[#2e3446] hover:text-zinc-200'
              }`}
            >
              <span className={`h-2 w-2 rounded-full ${cfg.dotClass}`} />
              <span>{cfg.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
