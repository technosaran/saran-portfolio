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

    const width = container.clientWidth || 440;
    const height = container.clientHeight || 380;

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.2;

    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 100);

    // Three-point + colorful neon accent studio lighting
    const hemiLight = new THREE.HemisphereLight(0xf0f9ff, 0x0f172a, 1.25);
    hemiLight.position.set(0, 8, 0);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xffffff, 2.3);
    keyLight.position.set(3.5, 6, 5.5);
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0x93c5fd, 1.0);
    fillLight.position.set(-4, 2, 4);
    scene.add(fillLight);

    const cyanRim = new THREE.PointLight(0x22d3ee, 5.0, 14);
    cyanRim.position.set(-3.0, 2.5, 2.0);
    scene.add(cyanRim);

    const magentaRim = new THREE.PointLight(0xe879f9, 4.2, 14);
    magentaRim.position.set(3.0, 1.6, -2.2);
    scene.add(magentaRim);

    const emeraldUnder = new THREE.PointLight(0x10b981, 3.8, 10);
    emeraldUnder.position.set(0, -1.7, 1.4);
    scene.add(emeraldUnder);

    // Rich PBR Materials
    const pearlArmor = new THREE.MeshPhysicalMaterial({
      color: 0xf8fafc,
      metalness: 0.16,
      roughness: 0.15,
      clearcoat: 1.0,
      clearcoatRoughness: 0.08,
    });

    const satinSlate = new THREE.MeshPhysicalMaterial({
      color: 0x334155,
      metalness: 0.55,
      roughness: 0.3,
      clearcoat: 0.5,
    });

    const cobaltTrim = new THREE.MeshPhysicalMaterial({
      color: 0x3b82f6,
      metalness: 0.55,
      roughness: 0.2,
      clearcoat: 0.9,
    });

    const violetAccent = new THREE.MeshPhysicalMaterial({
      color: 0x8b5cf6,
      metalness: 0.48,
      roughness: 0.22,
      clearcoat: 0.88,
    });

    const amberAccent = new THREE.MeshPhysicalMaterial({
      color: 0xf59e0b,
      metalness: 0.52,
      roughness: 0.22,
      clearcoat: 0.85,
    });

    const darkChassis = new THREE.MeshStandardMaterial({
      color: 0x111827,
      metalness: 0.72,
      roughness: 0.28,
    });

    const visorGlass = new THREE.MeshPhysicalMaterial({
      color: 0x050814,
      metalness: 0.15,
      roughness: 0.04,
      clearcoat: 1.0,
      clearcoatRoughness: 0.02,
    });

    const cyanGlow = new THREE.MeshStandardMaterial({
      color: 0x67e8f9,
      emissive: 0x06b6d4,
      emissiveIntensity: 2.3,
      roughness: 0.18,
    });

    const whiteSparkle = new THREE.MeshBasicMaterial({
      color: 0xffffff,
    });

    const emeraldGlow = new THREE.MeshStandardMaterial({
      color: 0x34d399,
      emissive: 0x10b981,
      emissiveIntensity: 2.1,
      roughness: 0.2,
    });

    const pinkGlow = new THREE.MeshStandardMaterial({
      color: 0xf472b6,
      emissive: 0xec4899,
      emissiveIntensity: 1.9,
      roughness: 0.25,
    });

    const thrusterMat = new THREE.MeshBasicMaterial({
      color: 0x22d3ee,
      transparent: true,
      opacity: 0.65,
    });

    const floorGlowMat = new THREE.MeshBasicMaterial({
      color: 0x10b981,
      transparent: true,
      opacity: 0.18,
    });

    // Root Assembly
    const robotRoot = new THREE.Group();
    const bodyGroup = new THREE.Group();
    robotRoot.add(bodyGroup);

    // 1. SCULPTED HEAD
    const headGroup = new THREE.Group();
    headGroup.position.set(0, 1.06, 0);
    bodyGroup.add(headGroup);

    // Pearl outer helmet
    const headShell = new THREE.Mesh(new THREE.SphereGeometry(0.66, 48, 48), pearlArmor);
    headShell.scale.set(1.18, 0.94, 0.96);
    headGroup.add(headShell);

    // Cobalt top brow & dorsal fin
    const browTrim = new THREE.Mesh(new THREE.TorusGeometry(0.56, 0.032, 16, 48, Math.PI), cobaltTrim);
    browTrim.position.set(0, 0.14, 0.42);
    browTrim.rotation.x = -0.35;
    browTrim.scale.set(1.06, 0.85, 1);
    headGroup.add(browTrim);

    const dorsalFin = new THREE.Mesh(new THREE.CapsuleGeometry(0.052, 0.36, 16, 24), violetAccent);
    dorsalFin.rotation.x = Math.PI / 2;
    dorsalFin.position.set(0, 0.61, -0.04);
    headGroup.add(dorsalFin);

    // Recessed glossy OLED visor screen
    const visor = new THREE.Mesh(new THREE.SphereGeometry(0.61, 48, 40), visorGlass);
    visor.scale.set(1.1, 0.77, 0.88);
    visor.position.set(0, -0.02, 0.17);
    headGroup.add(visor);

    // Slim glowing cyan bezel around visor
    const visorRim = new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.018, 16, 64), cyanGlow);
    visorRim.scale.set(1.11, 0.78, 1);
    visorRim.position.set(0, -0.02, 0.47);
    headGroup.add(visorRim);

    // Expressive eyes with white highlight pupils
    const eyesGroup = new THREE.Group();
    eyesGroup.position.set(0, 0.04, 0.69);
    headGroup.add(eyesGroup);

    const makeEye = (x: number) => {
      const eyeHolder = new THREE.Group();
      eyeHolder.position.set(x, 0, 0);

      const iris = new THREE.Mesh(new THREE.CapsuleGeometry(0.068, 0.08, 16, 24), cyanGlow);
      eyeHolder.add(iris);

      const catchlight = new THREE.Mesh(new THREE.SphereGeometry(0.024, 16, 16), whiteSparkle);
      catchlight.position.set(0.022, 0.042, 0.056);
      eyeHolder.add(catchlight);

      return eyeHolder;
    };

    const leftEye = makeEye(-0.21);
    const rightEye = makeEye(0.21);
    eyesGroup.add(leftEye, rightEye);

    // Subtle friendly LED smile arc
    const smileMesh = new THREE.Mesh(
      new THREE.TorusGeometry(0.09, 0.014, 12, 32, Math.PI),
      emeraldGlow
    );
    smileMesh.position.set(0, -0.1, 0.67);
    smileMesh.rotation.z = Math.PI;
    headGroup.add(smileMesh);

    // Soft pink cheek glow dots
    [-1, 1].forEach((side) => {
      const cheek = new THREE.Mesh(new THREE.SphereGeometry(0.032, 16, 16), pinkGlow);
      cheek.scale.set(1.25, 0.65, 0.45);
      cheek.position.set(side * 0.4, -0.12, 0.56);
      headGroup.add(cheek);
    });

    // Side audio headphones + glowing dual antennas
    [-1, 1].forEach((side) => {
      const earBase = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.21, 0.14, 32), darkChassis);
      earBase.rotation.z = Math.PI / 2;
      earBase.position.set(side * 0.76, 0.0, 0);
      headGroup.add(earBase);

      const earCap = new THREE.Mesh(new THREE.SphereGeometry(0.17, 28, 28), violetAccent);
      earCap.scale.set(0.55, 1, 1);
      earCap.position.set(side * 0.82, 0.0, 0);
      headGroup.add(earCap);

      const earRing = new THREE.Mesh(new THREE.TorusGeometry(0.19, 0.022, 16, 40), emeraldGlow);
      earRing.rotation.y = Math.PI / 2;
      earRing.position.set(side * 0.83, 0.0, 0);
      headGroup.add(earRing);

      const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.028, 0.3, 16), satinSlate);
      stem.position.set(side * 0.43, 0.71, -0.04);
      stem.rotation.z = -side * 0.24;
      headGroup.add(stem);

      const tip = new THREE.Mesh(
        new THREE.SphereGeometry(0.058, 24, 24),
        side < 0 ? cyanGlow : amberAccent
      );
      tip.position.set(side * 0.49, 0.86, -0.04);
      headGroup.add(tip);
    });

    // 2. ARTICULATED COLLAR & NECK
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.2, 0.2, 28), darkChassis);
    neck.position.set(0, 0.45, 0);
    bodyGroup.add(neck);

    const collarRing = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.042, 16, 48), cobaltTrim);
    collarRing.rotation.x = Math.PI / 2;
    collarRing.scale.set(1.15, 0.92, 1);
    collarRing.position.set(0, 0.34, 0);
    bodyGroup.add(collarRing);

    // 3. TORSO & BACKPACK JETPACK
    const torsoGroup = new THREE.Group();
    torsoGroup.position.set(0, -0.1, 0);
    bodyGroup.add(torsoGroup);

    const torsoShell = new THREE.Mesh(new THREE.CapsuleGeometry(0.42, 0.46, 24, 48), pearlArmor);
    torsoShell.scale.set(1.08, 0.96, 0.86);
    torsoGroup.add(torsoShell);

    const waistBand = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.28, 0.26, 36), darkChassis);
    waistBand.scale.set(1.06, 1, 0.86);
    waistBand.position.set(0, -0.34, 0);
    torsoGroup.add(waistBand);

    const beltAccent = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.022, 14, 48), amberAccent);
    beltAccent.rotation.x = Math.PI / 2;
    beltAccent.scale.set(1.08, 0.9, 1);
    beltAccent.position.set(0, -0.26, 0);
    torsoGroup.add(beltAccent);

    // Multi-ring Chest Core
    const chestHousing = new THREE.Mesh(new THREE.TorusGeometry(0.175, 0.032, 20, 48), cobaltTrim);
    chestHousing.position.set(0, 0.08, 0.36);
    torsoGroup.add(chestHousing);

    const chestCore = new THREE.Mesh(new THREE.SphereGeometry(0.125, 32, 32), emeraldGlow);
    chestCore.scale.set(1, 1, 0.48);
    chestCore.position.set(0, 0.08, 0.37);
    torsoGroup.add(chestCore);

    const orbitalRing = new THREE.Mesh(new THREE.TorusGeometry(0.23, 0.015, 16, 48), cyanGlow);
    orbitalRing.position.set(0, 0.08, 0.36);
    torsoGroup.add(orbitalRing);

    // Dual-nozzle Jetpack on Back
    const jetpackBody = new THREE.Mesh(new THREE.CapsuleGeometry(0.2, 0.28, 16, 32), violetAccent);
    jetpackBody.scale.set(1.15, 1, 0.72);
    jetpackBody.position.set(0, 0.06, -0.35);
    torsoGroup.add(jetpackBody);

    const flameCones: THREE.Mesh[] = [];
    [-0.12, 0.12].forEach((offsetX) => {
      const nozzle = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.075, 0.1, 20), satinSlate);
      nozzle.position.set(offsetX, -0.18, -0.36);
      torsoGroup.add(nozzle);

      const flame = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.22, 16), thrusterMat);
      flame.rotation.x = Math.PI;
      flame.position.set(offsetX, -0.32, -0.36);
      torsoGroup.add(flame);
      flameCones.push(flame);
    });

    // 4. ARTICULATED ARMS WITH SHOULDER PAULDRONS & HANDS
    const createArm = (side: -1 | 1) => {
      const armPivot = new THREE.Group();
      armPivot.position.set(side * 0.56, 0.22, 0);

      // Shoulder socket + colorful pauldron cap
      const socket = new THREE.Mesh(new THREE.SphereGeometry(0.12, 24, 24), darkChassis);
      armPivot.add(socket);

      const pauldron = new THREE.Mesh(
        new THREE.SphereGeometry(0.155, 24, 24, 0, Math.PI * 2, 0, Math.PI * 0.6),
        amberAccent
      );
      pauldron.position.set(side * 0.04, 0.03, 0);
      pauldron.rotation.z = -side * 0.55;
      armPivot.add(pauldron);

      const upperArm = new THREE.Mesh(new THREE.CapsuleGeometry(0.095, 0.32, 16, 28), pearlArmor);
      upperArm.position.set(side * 0.1, -0.25, 0);
      upperArm.rotation.z = side * 0.16;
      armPivot.add(upperArm);

      const wristCuff = new THREE.Mesh(new THREE.TorusGeometry(0.098, 0.022, 14, 32), cobaltTrim);
      wristCuff.rotation.x = Math.PI / 2;
      wristCuff.position.set(side * 0.13, -0.42, 0.01);
      armPivot.add(wristCuff);

      // Hand palm + 3 rounded fingers
      const palm = new THREE.Mesh(new THREE.SphereGeometry(0.095, 24, 24), satinSlate);
      palm.scale.set(0.95, 1.05, 0.85);
      palm.position.set(side * 0.14, -0.52, 0.02);
      armPivot.add(palm);

      [-0.04, 0, 0.04].forEach((fz) => {
        const finger = new THREE.Mesh(new THREE.CapsuleGeometry(0.02, 0.06, 8, 12), pearlArmor);
        finger.position.set(side * 0.12, -0.62, 0.02 + fz);
        finger.rotation.z = -side * 0.15;
        armPivot.add(finger);
      });

      return armPivot;
    };

    const leftArm = createArm(-1);
    const rightArm = createArm(1);
    torsoGroup.add(leftArm, rightArm);

    // 5. HOVER RINGS + FLOOR GLOW HALO
    const hoverRingOuter = new THREE.Mesh(new THREE.TorusGeometry(0.52, 0.02, 16, 64), cyanGlow);
    hoverRingOuter.rotation.x = Math.PI / 2;
    hoverRingOuter.position.set(0, -0.82, 0);
    robotRoot.add(hoverRingOuter);

    const hoverRingInner = new THREE.Mesh(
      new THREE.TorusGeometry(0.32, 0.016, 16, 48),
      emeraldGlow
    );
    hoverRingInner.rotation.x = Math.PI / 2;
    hoverRingInner.position.set(0, -0.95, 0);
    robotRoot.add(hoverRingInner);

    const floorDisc = new THREE.Mesh(new THREE.CircleGeometry(0.65, 48), floorGlowMat);
    floorDisc.rotation.x = -Math.PI / 2;
    floorDisc.position.set(0, -1.04, 0);
    robotRoot.add(floorDisc);

    scene.add(robotRoot);

    // Auto-frame camera neatly around full bounding box
    const box = new THREE.Box3().setFromObject(robotRoot);
    const center = new THREE.Vector3();
    const size = new THREE.Vector3();
    box.getCenter(center);
    box.getSize(size);

    robotRoot.position.sub(center);

    const maxDim = Math.max(size.x, size.y, size.z);
    const fovRad = THREE.MathUtils.degToRad(camera.fov);
    const cameraDistance = (maxDim / (2 * Math.tan(fovRad / 2))) * 1.32;

    camera.position.set(0.35, 0.25, cameraDistance);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.06;
    controls.enableZoom = false;
    controls.enablePan = false;
    controls.minPolarAngle = Math.PI / 3;
    controls.maxPolarAngle = Math.PI / 1.75;
    controls.target.set(0, 0.04, 0);
    controls.update();

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let pointerX = 0;
    let pointerY = 0;
    let isHovering = false;
    let waveTimer = 0;
    let blinkTimer = 0;
    let nextBlink = 2.6;
    let disposed = false;
    let animFrameId: number | null = null;
    const clock = new THREE.Clock();

    const handlePointerMove = (e: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      pointerX = THREE.MathUtils.clamp(((e.clientX - rect.left) / rect.width) * 2 - 1, -1, 1);
      pointerY = THREE.MathUtils.clamp(-(((e.clientY - rect.top) / rect.height) * 2 - 1), -1, 1);
    };

    const handlePointerEnter = () => {
      isHovering = true;
    };

    const handlePointerLeave = () => {
      isHovering = false;
    };

    const handleTriggerWave = () => {
      if (prefersReducedMotion) return;
      waveTimer = 1.8;
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    renderer.domElement.addEventListener('pointerenter', handlePointerEnter);
    renderer.domElement.addEventListener('pointerleave', handlePointerLeave);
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
        const hoverBob = Math.sin(elapsed * 2.2) * 0.075;
        bodyGroup.position.y = hoverBob;

        // Thruster & floor halo breathing
        hoverRingOuter.scale.setScalar(1 + Math.sin(elapsed * 3.0) * 0.045);
        hoverRingInner.scale.setScalar(1 - Math.sin(elapsed * 3.0) * 0.055);
        floorDisc.scale.setScalar(1 - hoverBob * 0.9);
        flameCones.forEach((cone, idx) => {
          cone.scale.y = 0.85 + Math.sin(elapsed * 22 + idx) * 0.25;
        });

        // Chest reactor orbit
        const coreSpeed = waveTimer > 0 || isHovering ? 3.2 : 1.4;
        orbitalRing.rotation.z += delta * coreSpeed;
        orbitalRing.rotation.x = Math.sin(elapsed * 1.4) * 0.38;

        // Head follows cursor with playful hover tilt
        const targetHeadY = pointerX * 0.36;
        const targetHeadX = -pointerY * 0.16;
        const targetHeadZ = isHovering ? 0.08 : Math.sin(elapsed * 1.2) * 0.03;
        headGroup.rotation.y += (targetHeadY - headGroup.rotation.y) * 0.08;
        headGroup.rotation.x += (targetHeadX - headGroup.rotation.x) * 0.08;
        headGroup.rotation.z += (targetHeadZ - headGroup.rotation.z) * 0.08;

        eyesGroup.position.x = pointerX * 0.045;
        eyesGroup.position.y = 0.04 + pointerY * 0.025;

        // Eye blink + happy squint while waving
        if (waveTimer > 0) {
          leftEye.scale.y = 0.42;
          rightEye.scale.y = 0.42;
          smileMesh.scale.setScalar(1.22);
        } else {
          smileMesh.scale.setScalar(1.0);
          blinkTimer += delta;
          if (blinkTimer >= nextBlink) {
            const blinkProgress = (blinkTimer - nextBlink) / 0.17;
            if (blinkProgress < 1) {
              const scaleY = Math.max(0.12, Math.abs(Math.cos(blinkProgress * Math.PI)));
              leftEye.scale.y = scaleY;
              rightEye.scale.y = scaleY;
            } else {
              leftEye.scale.y = 1;
              rightEye.scale.y = 1;
              blinkTimer = 0;
              nextBlink = 2.4 + Math.random() * 2.2;
            }
          }
        }

        // Arms idle & enthusiastic wave on click
        leftArm.rotation.z = -0.1 + Math.sin(elapsed * 2.2) * 0.05;
        if (waveTimer > 0) {
          waveTimer = Math.max(0, waveTimer - delta);
          rightArm.rotation.z = 2.2 + Math.sin(elapsed * 14) * 0.36;
          rightArm.rotation.x = -0.22;
        } else {
          const targetZ = 0.1 - Math.sin(elapsed * 2.2) * 0.05;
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
      renderer?.domElement.removeEventListener('pointerenter', handlePointerEnter);
      renderer?.domElement.removeEventListener('pointerleave', handlePointerLeave);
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
    <div className="relative w-full h-[300px] sm:h-[350px] lg:h-[400px] select-none">
      <div
        ref={containerRef}
        aria-label="Interactive 3D AI companion robot — drag to rotate or click to wave"
        title="Drag to rotate · Click to wave"
        className="w-full h-full cursor-grab active:cursor-grabbing"
      />
    </div>
  );
}
