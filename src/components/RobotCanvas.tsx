'use client';

import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';

export default function RobotCanvas() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [webglFailed, setWebglFailed] = useState(false);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer | null = null;
    try {
      renderer = new THREE.WebGLRenderer({
        alpha: true,
        antialias: true,
        powerPreference: 'high-performance',
      });
    } catch {
      requestAnimationFrame(() => setWebglFailed(true));
      return;
    }

    const width = container.clientWidth || 420;
    const height = container.clientHeight || 360;

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;

    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();

    const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 100);

    // Rich multi-tone studio lighting for colorful metallic & clearcoat reflections
    const hemiLight = new THREE.HemisphereLight(0xe0f2fe, 0x0f172a, 1.2);
    hemiLight.position.set(0, 8, 0);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xffffff, 2.2);
    keyLight.position.set(4, 6, 5);
    scene.add(keyLight);

    const cyanRim = new THREE.PointLight(0x22d3ee, 4.5, 14);
    cyanRim.position.set(-3.2, 2.4, 2.2);
    scene.add(cyanRim);

    const magentaRim = new THREE.PointLight(0xe879f9, 3.8, 14);
    magentaRim.position.set(3.2, 1.2, -2.5);
    scene.add(magentaRim);

    const emeraldUnder = new THREE.PointLight(0x10b981, 3.2, 10);
    emeraldUnder.position.set(0, -1.8, 1.5);
    scene.add(emeraldUnder);

    // Materials
    const pearlArmor = new THREE.MeshPhysicalMaterial({
      color: 0xf1f5f9,
      metalness: 0.18,
      roughness: 0.18,
      clearcoat: 1.0,
      clearcoatRoughness: 0.12,
    });

    const cobaltTrim = new THREE.MeshPhysicalMaterial({
      color: 0x3b82f6,
      metalness: 0.55,
      roughness: 0.22,
      clearcoat: 0.9,
    });

    const violetAccent = new THREE.MeshPhysicalMaterial({
      color: 0x8b5cf6,
      metalness: 0.45,
      roughness: 0.25,
      clearcoat: 0.85,
    });

    const amberAccent = new THREE.MeshPhysicalMaterial({
      color: 0xf59e0b,
      metalness: 0.5,
      roughness: 0.25,
      clearcoat: 0.8,
    });

    const darkChassis = new THREE.MeshStandardMaterial({
      color: 0x1e293b,
      metalness: 0.65,
      roughness: 0.3,
    });

    const visorGlass = new THREE.MeshPhysicalMaterial({
      color: 0x070b16,
      metalness: 0.15,
      roughness: 0.06,
      clearcoat: 1.0,
      clearcoatRoughness: 0.04,
    });

    const cyanGlow = new THREE.MeshStandardMaterial({
      color: 0x22d3ee,
      emissive: 0x06b6d4,
      emissiveIntensity: 2.2,
      roughness: 0.2,
    });

    const emeraldGlow = new THREE.MeshStandardMaterial({
      color: 0x34d399,
      emissive: 0x10b981,
      emissiveIntensity: 2.0,
      roughness: 0.2,
    });

    const pinkGlow = new THREE.MeshStandardMaterial({
      color: 0xf472b6,
      emissive: 0xec4899,
      emissiveIntensity: 1.8,
      roughness: 0.25,
    });

    // Root Robot Assembly
    const robotRoot = new THREE.Group();
    const bodyGroup = new THREE.Group();
    robotRoot.add(bodyGroup);

    // 1. HEAD GROUP
    const headGroup = new THREE.Group();
    headGroup.position.set(0, 1.08, 0);
    bodyGroup.add(headGroup);

    // Outer sculpted helmet
    const headShell = new THREE.Mesh(new THREE.SphereGeometry(0.68, 48, 48), pearlArmor);
    headShell.scale.set(1.16, 0.94, 0.98);
    headGroup.add(headShell);

    // Top colorful crest stripe
    const crest = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.06, 0.42, 16, 24),
      cobaltTrim
    );
    crest.rotation.x = Math.PI / 2;
    crest.position.set(0, 0.61, -0.02);
    headGroup.add(crest);

    // Curved dark visor screen
    const visor = new THREE.Mesh(new THREE.SphereGeometry(0.63, 48, 36), visorGlass);
    visor.scale.set(1.1, 0.78, 0.88);
    visor.position.set(0, -0.02, 0.16);
    headGroup.add(visor);

    // Subtle visor bezel ring
    const visorRim = new THREE.Mesh(new THREE.TorusGeometry(0.56, 0.022, 16, 64), cyanGlow);
    visorRim.scale.set(1.12, 0.8, 1);
    visorRim.position.set(0, -0.02, 0.48);
    headGroup.add(visorRim);

    // Expressive glowing eyes
    const eyesGroup = new THREE.Group();
    eyesGroup.position.set(0, 0.02, 0.69);
    headGroup.add(eyesGroup);

    const eyeGeo = new THREE.CapsuleGeometry(0.068, 0.085, 16, 24);
    const leftEye = new THREE.Mesh(eyeGeo, cyanGlow);
    leftEye.position.set(-0.22, 0, 0);
    const rightEye = new THREE.Mesh(eyeGeo, cyanGlow);
    rightEye.position.set(0.22, 0, 0);
    eyesGroup.add(leftEye, rightEye);

    // Cheerful pink cheek LEDs
    const cheekGeo = new THREE.SphereGeometry(0.036, 16, 16);
    const leftCheek = new THREE.Mesh(cheekGeo, pinkGlow);
    leftCheek.scale.set(1.2, 0.7, 0.5);
    leftCheek.position.set(-0.42, -0.14, 0.56);
    const rightCheek = new THREE.Mesh(cheekGeo, pinkGlow);
    rightCheek.scale.set(1.2, 0.7, 0.5);
    rightCheek.position.set(0.42, -0.14, 0.56);
    headGroup.add(leftCheek, rightCheek);

    // Colorful Side Ear-Pods + Antennas
    const earGeo = new THREE.CylinderGeometry(0.21, 0.21, 0.14, 32);
    const earRingGeo = new THREE.TorusGeometry(0.21, 0.028, 16, 40);

    [-1, 1].forEach((side) => {
      const earPod = new THREE.Mesh(earGeo, violetAccent);
      earPod.rotation.z = Math.PI / 2;
      earPod.position.set(side * 0.78, 0.0, 0);
      headGroup.add(earPod);

      const earRing = new THREE.Mesh(earRingGeo, emeraldGlow);
      earRing.rotation.y = Math.PI / 2;
      earRing.position.set(side * 0.85, 0.0, 0);
      headGroup.add(earRing);

      const stem = new THREE.Mesh(
        new THREE.CylinderGeometry(0.024, 0.03, 0.34, 16),
        darkChassis
      );
      stem.position.set(side * 0.44, 0.72, -0.04);
      stem.rotation.z = -side * 0.24;
      headGroup.add(stem);

      const tip = new THREE.Mesh(new THREE.SphereGeometry(0.065, 24, 24), side < 0 ? cyanGlow : amberAccent);
      tip.position.set(side * 0.5, 0.89, -0.04);
      headGroup.add(tip);
    });

    // 2. NECK
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, 0.22, 28), darkChassis);
    neck.position.set(0, 0.45, 0);
    bodyGroup.add(neck);

    // 3. TORSO GROUP
    const torsoGroup = new THREE.Group();
    torsoGroup.position.set(0, -0.1, 0);
    bodyGroup.add(torsoGroup);

    const torsoShell = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.44, 0.48, 24, 48),
      pearlArmor
    );
    torsoShell.scale.set(1.06, 0.96, 0.88);
    torsoGroup.add(torsoShell);

    // Lower dark pelvis band
    const lowerBand = new THREE.Mesh(
      new THREE.CylinderGeometry(0.39, 0.3, 0.26, 36),
      darkChassis
    );
    lowerBand.scale.set(1.04, 1, 0.88);
    lowerBand.position.set(0, -0.34, 0);
    torsoGroup.add(lowerBand);

    // Colorful Chest Reactor Core
    const chestHousing = new THREE.Mesh(
      new THREE.TorusGeometry(0.18, 0.035, 20, 48),
      cobaltTrim
    );
    chestHousing.position.set(0, 0.08, 0.38);
    torsoGroup.add(chestHousing);

    const chestCore = new THREE.Mesh(new THREE.SphereGeometry(0.13, 32, 32), emeraldGlow);
    chestCore.scale.set(1, 1, 0.5);
    chestCore.position.set(0, 0.08, 0.39);
    torsoGroup.add(chestCore);

    const orbitalRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.24, 0.015, 16, 48),
      amberAccent
    );
    orbitalRing.position.set(0, 0.08, 0.38);
    torsoGroup.add(orbitalRing);

    // Compact colorful backpack booster
    const backpack = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.22, 0.32, 16, 32),
      violetAccent
    );
    backpack.position.set(0, 0.05, -0.36);
    torsoGroup.add(backpack);

    // 4. FLOATING ARTICULATED ARMS
    const createArm = (side: -1 | 1) => {
      const armPivot = new THREE.Group();
      armPivot.position.set(side * 0.66, 0.2, 0);

      const shoulder = new THREE.Mesh(new THREE.SphereGeometry(0.14, 24, 24), amberAccent);
      armPivot.add(shoulder);

      const upperArm = new THREE.Mesh(
        new THREE.CapsuleGeometry(0.105, 0.32, 16, 28),
        pearlArmor
      );
      upperArm.position.set(side * 0.05, -0.26, 0);
      upperArm.rotation.z = side * 0.12;
      armPivot.add(upperArm);

      const cuff = new THREE.Mesh(
        new THREE.TorusGeometry(0.11, 0.025, 14, 32),
        cobaltTrim
      );
      cuff.rotation.x = Math.PI / 2;
      cuff.position.set(side * 0.07, -0.44, 0);
      armPivot.add(cuff);

      const hand = new THREE.Mesh(new THREE.SphereGeometry(0.115, 24, 24), darkChassis);
      hand.position.set(side * 0.08, -0.56, 0.02);
      armPivot.add(hand);

      return armPivot;
    };

    const leftArm = createArm(-1);
    const rightArm = createArm(1);
    torsoGroup.add(leftArm, rightArm);

    // 5. HOVER THRUSTER RINGS UNDER BODY
    const hoverRingOuter = new THREE.Mesh(
      new THREE.TorusGeometry(0.56, 0.022, 16, 64),
      cyanGlow
    );
    hoverRingOuter.rotation.x = Math.PI / 2;
    hoverRingOuter.position.set(0, -0.82, 0);
    robotRoot.add(hoverRingOuter);

    const hoverRingInner = new THREE.Mesh(
      new THREE.TorusGeometry(0.36, 0.018, 16, 48),
      emeraldGlow
    );
    hoverRingInner.rotation.x = Math.PI / 2;
    hoverRingInner.position.set(0, -0.96, 0);
    robotRoot.add(hoverRingInner);

    scene.add(robotRoot);

    // Frame camera automatically around full bounding sphere so head & rings never clip
    const box = new THREE.Box3().setFromObject(robotRoot);
    const center = new THREE.Vector3();
    const size = new THREE.Vector3();
    box.getCenter(center);
    box.getSize(size);

    robotRoot.position.sub(center);

    const maxDim = Math.max(size.x, size.y, size.z);
    const fovRad = THREE.MathUtils.degToRad(camera.fov);
    const cameraDistance = (maxDim / (2 * Math.tan(fovRad / 2))) * 1.38;

    camera.position.set(0.45, 0.35, cameraDistance);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.06;
    controls.enableZoom = false;
    controls.enablePan = false;
    controls.minPolarAngle = Math.PI / 3;
    controls.maxPolarAngle = Math.PI / 1.75;
    controls.target.set(0, 0.05, 0);
    controls.update();

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let pointerX = 0;
    let pointerY = 0;
    let waveTimer = 0;
    let blinkTimer = 0;
    let nextBlink = 2.8;
    let disposed = false;
    let animFrameId: number | null = null;
    const clock = new THREE.Clock();

    const handlePointerMove = (e: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      pointerX = THREE.MathUtils.clamp(((e.clientX - rect.left) / rect.width) * 2 - 1, -1, 1);
      pointerY = THREE.MathUtils.clamp(-(((e.clientY - rect.top) / rect.height) * 2 - 1), -1, 1);
    };

    const handleTriggerWave = () => {
      if (prefersReducedMotion) return;
      waveTimer = 1.6;
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    renderer.domElement.addEventListener('click', handleTriggerWave);

    const resizeObserver = new ResizeObserver((entries) => {
      if (disposed || !renderer) return;
      const entry = entries[0];
      if (!entry) return;
      const nextWidth = Math.max(1, Math.floor(entry.contentRect.width));
      const nextHeight = Math.max(1, Math.floor(entry.contentRect.height));
      camera.aspect = nextWidth / nextHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(nextWidth, nextHeight);
      if (prefersReducedMotion) {
        renderer.render(scene, camera);
      }
    });
    resizeObserver.observe(container);

    const animate = () => {
      if (disposed || !renderer) return;
      animFrameId = requestAnimationFrame(animate);

      const delta = Math.min(clock.getDelta(), 0.05);
      const elapsed = clock.elapsedTime;

      if (!prefersReducedMotion) {
        // Gentle hover levitation
        bodyGroup.position.y = Math.sin(elapsed * 2.1) * 0.08;
        hoverRingOuter.scale.setScalar(1 + Math.sin(elapsed * 3.0) * 0.04);
        hoverRingInner.scale.setScalar(1 - Math.sin(elapsed * 3.0) * 0.05);
        orbitalRing.rotation.z = elapsed * 1.4;
        orbitalRing.rotation.x = Math.sin(elapsed * 1.2) * 0.35;

        // Smooth cursor tracking on head
        const targetHeadY = pointerX * 0.35;
        const targetHeadX = -pointerY * 0.18;
        headGroup.rotation.y += (targetHeadY - headGroup.rotation.y) * 0.08;
        headGroup.rotation.x += (targetHeadX - headGroup.rotation.x) * 0.08;
        eyesGroup.position.x = pointerX * 0.045;
        eyesGroup.position.y = 0.02 + pointerY * 0.025;

        // Natural eye blink
        blinkTimer += delta;
        if (blinkTimer >= nextBlink) {
          const blinkProgress = (blinkTimer - nextBlink) / 0.18;
          if (blinkProgress < 1) {
            const scaleY = Math.max(0.12, Math.abs(Math.cos(blinkProgress * Math.PI)));
            leftEye.scale.y = scaleY;
            rightEye.scale.y = scaleY;
          } else {
            leftEye.scale.y = 1;
            rightEye.scale.y = 1;
            blinkTimer = 0;
            nextBlink = 2.6 + Math.random() * 2.2;
          }
        }

        // Friendly arm idle & click-to-wave animation
        leftArm.rotation.z = -0.14 + Math.sin(elapsed * 2.1) * 0.05;
        if (waveTimer > 0) {
          waveTimer = Math.max(0, waveTimer - delta);
          rightArm.rotation.z = 2.25 + Math.sin(elapsed * 12) * 0.35;
          rightArm.rotation.x = -0.2;
        } else {
          const targetZ = 0.14 - Math.sin(elapsed * 2.1) * 0.05;
          rightArm.rotation.z += (targetZ - rightArm.rotation.z) * 0.12;
          rightArm.rotation.x += (0 - rightArm.rotation.x) * 0.12;
        }
      }

      controls.update();
      renderer.render(scene, camera);
    };

    if (prefersReducedMotion) {
      renderer.render(scene, camera);
    } else {
      animate();
    }

    return () => {
      disposed = true;
      if (animFrameId !== null) cancelAnimationFrame(animFrameId);
      resizeObserver.disconnect();
      window.removeEventListener('pointermove', handlePointerMove);
      renderer?.domElement.removeEventListener('click', handleTriggerWave);
      controls.dispose();

      scene.traverse((obj) => {
        if (obj instanceof THREE.Mesh) {
          obj.geometry?.dispose();
          const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
          mats.forEach((mat) => mat?.dispose());
        }
      });

      renderer?.dispose();
      if (renderer?.domElement && renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  if (webglFailed) {
    return null;
  }

  return (
    <div className="relative w-full h-[300px] sm:h-[340px] lg:h-[380px] select-none">
      <div
        ref={containerRef}
        aria-label="Interactive 3D AI companion robot — drag to rotate or click to wave"
        title="Drag to rotate · Click to wave"
        className="w-full h-full cursor-grab active:cursor-grabbing"
      />
    </div>
  );
}
