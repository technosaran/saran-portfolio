'use client';

import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import RobotInstantPreview from './RobotInstantPreview';

export default function RobotCanvas() {
  const containerRef = useRef<HTMLDivElement>(null);
  const triggerWaveRef = useRef<(() => void) | null>(null);
  const [webglFailed, setWebglFailed] = useState(false);
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer | null = null;
    try {
      renderer = new THREE.WebGLRenderer({
        alpha: true,
        antialias: true,
        powerPreference: 'default',
      });
    } catch {
      requestAnimationFrame(() => setWebglFailed(true));
      return;
    }

    const width = container.clientWidth || 440;
    const height = container.clientHeight || 380;

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, width < 640 ? 1.5 : 2));
    renderer.setSize(width, height);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    renderer.domElement.style.touchAction = 'pan-y';

    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 100);

    // Three-point + cyan/sky/emerald studio rim lighting
    const hemiLight = new THREE.HemisphereLight(0xf0f9ff, 0x0b1120, 1.35);
    hemiLight.position.set(0, 8, 0);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xffffff, 2.2);
    keyLight.position.set(3.2, 5.8, 5.5);
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0x7dd3fc, 1.15);
    fillLight.position.set(-4.0, 2.0, 4.0);
    scene.add(fillLight);

    const cyanRim = new THREE.PointLight(0x22d3ee, 4.6, 14);
    cyanRim.position.set(-2.8, 2.4, 1.8);
    scene.add(cyanRim);

    const skyBackRim = new THREE.PointLight(0x38bdf8, 4.2, 14);
    skyBackRim.position.set(2.9, 1.8, -2.1);
    scene.add(skyBackRim);

    const emeraldUnder = new THREE.PointLight(0x10b981, 3.8, 10);
    emeraldUnder.position.set(0, -1.75, 1.3);
    scene.add(emeraldUnder);

    // Tuned Standard PBR Materials
    const pearlArmor = new THREE.MeshStandardMaterial({
      color: 0xf8fafc,
      metalness: 0.18,
      roughness: 0.16,
    });

    const satinSlate = new THREE.MeshStandardMaterial({
      color: 0x334155,
      metalness: 0.58,
      roughness: 0.28,
    });

    const skyTrim = new THREE.MeshStandardMaterial({
      color: 0x0ea5e9,
      metalness: 0.55,
      roughness: 0.18,
    });

    const cobaltTrim = new THREE.MeshStandardMaterial({
      color: 0x2563eb,
      metalness: 0.58,
      roughness: 0.2,
    });

    const amberAccent = new THREE.MeshStandardMaterial({
      color: 0xf59e0b,
      metalness: 0.54,
      roughness: 0.2,
    });

    const darkChassis = new THREE.MeshStandardMaterial({
      color: 0x0f172a,
      metalness: 0.74,
      roughness: 0.26,
    });

    const visorGlass = new THREE.MeshStandardMaterial({
      color: 0x040711,
      metalness: 0.3,
      roughness: 0.05,
    });

    const cyanGlow = new THREE.MeshStandardMaterial({
      color: 0x67e8f9,
      emissive: 0x06b6d4,
      emissiveIntensity: 2.35,
      roughness: 0.18,
    });

    const emeraldGlow = new THREE.MeshStandardMaterial({
      color: 0x34d399,
      emissive: 0x10b981,
      emissiveIntensity: 2.2,
      roughness: 0.2,
    });

    const amberGlow = new THREE.MeshStandardMaterial({
      color: 0xfcd34d,
      emissive: 0xf59e0b,
      emissiveIntensity: 1.9,
      roughness: 0.22,
    });

    const whiteSparkle = new THREE.MeshBasicMaterial({
      color: 0xffffff,
    });

    const thrusterMat = new THREE.MeshBasicMaterial({
      color: 0x22d3ee,
      transparent: true,
      opacity: 0.55,
    });

    const repulsorConeMat = new THREE.MeshBasicMaterial({
      color: 0x10b981,
      transparent: true,
      opacity: 0.18,
      depthWrite: false,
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

    // 1. SCULPTED HEAD & EXPRESSIVE VISOR
    const headGroup = new THREE.Group();
    headGroup.position.set(0, 1.06, 0);
    bodyGroup.add(headGroup);

    const headShell = new THREE.Mesh(new THREE.SphereGeometry(0.66, 32, 26), pearlArmor);
    headShell.scale.set(1.16, 0.94, 0.96);
    headGroup.add(headShell);

    // Clean over-head headset bridge connecting left & right ear pods
    const headsetArch = new THREE.Mesh(
      new THREE.TorusGeometry(0.75, 0.036, 12, 48, Math.PI),
      skyTrim
    );
    headsetArch.scale.set(1.04, 0.91, 1);
    headsetArch.position.set(0, 0.02, -0.02);
    headGroup.add(headsetArch);

    const dorsalCrest = new THREE.Mesh(new THREE.CapsuleGeometry(0.044, 0.34, 10, 16), cobaltTrim);
    dorsalCrest.rotation.x = Math.PI / 2;
    dorsalCrest.position.set(0, 0.63, -0.02);
    headGroup.add(dorsalCrest);

    // Recessed glossy visor & glowing cyan bezel
    const visor = new THREE.Mesh(new THREE.SphereGeometry(0.61, 32, 24), visorGlass);
    visor.scale.set(1.08, 0.76, 0.87);
    visor.position.set(0, -0.02, 0.18);
    headGroup.add(visor);

    const visorRim = new THREE.Mesh(new THREE.TorusGeometry(0.545, 0.019, 12, 48), cyanGlow);
    visorRim.scale.set(1.09, 0.77, 1);
    visorRim.position.set(0, -0.02, 0.49);
    headGroup.add(visorRim);

    const eyesGroup = new THREE.Group();
    eyesGroup.position.set(0, 0.04, 0.69);
    headGroup.add(eyesGroup);

    const irisGeo = new THREE.CapsuleGeometry(0.064, 0.088, 12, 18);
    const catchlightGeo = new THREE.SphereGeometry(0.022, 12, 10);
    const happyEyeGeo = new THREE.TorusGeometry(0.072, 0.02, 10, 24, Math.PI);

    const makeEyePair = (x: number) => {
      const normalEye = new THREE.Group();
      normalEye.position.set(x, 0, 0);

      const iris = new THREE.Mesh(irisGeo, cyanGlow);
      normalEye.add(iris);

      const catchlight = new THREE.Mesh(catchlightGeo, whiteSparkle);
      catchlight.position.set(0.022, 0.046, 0.056);
      normalEye.add(catchlight);

      const happyEye = new THREE.Mesh(happyEyeGeo, cyanGlow);
      happyEye.position.set(x, -0.015, 0.015);
      happyEye.visible = false;

      return { normalEye, happyEye };
    };

    const leftEyePair = makeEyePair(-0.2);
    const rightEyePair = makeEyePair(0.2);
    eyesGroup.add(
      leftEyePair.normalEye,
      leftEyePair.happyEye,
      rightEyePair.normalEye,
      rightEyePair.happyEye
    );

    const smileMesh = new THREE.Mesh(
      new THREE.TorusGeometry(0.088, 0.014, 10, 28, Math.PI),
      emeraldGlow
    );
    smileMesh.position.set(0, -0.1, 0.68);
    smileMesh.rotation.z = Math.PI;
    headGroup.add(smileMesh);

    // Subtle visor side telemetry bars (clean geometric accents instead of specks)
    const hudTickGeo = new THREE.CapsuleGeometry(0.01, 0.032, 6, 10);
    [-1, 1].forEach((side) => {
      const tick = new THREE.Mesh(hudTickGeo, emeraldGlow);
      tick.rotation.z = Math.PI / 2;
      tick.position.set(side * 0.43, -0.02, 0.56);
      headGroup.add(tick);
    });

    // Ear pods & articulated antennas
    const earBaseGeo = new THREE.CylinderGeometry(0.18, 0.2, 0.13, 24);
    const earCapGeo = new THREE.SphereGeometry(0.16, 20, 18);
    const earRingGeo = new THREE.TorusGeometry(0.182, 0.02, 10, 32);
    const stemGeo = new THREE.CylinderGeometry(0.018, 0.026, 0.28, 12);
    const tipGeo = new THREE.SphereGeometry(0.054, 16, 14);
    const antennaPivots: THREE.Group[] = [];
    const antennaTips: THREE.Mesh[] = [];

    [-1, 1].forEach((side) => {
      const earBase = new THREE.Mesh(earBaseGeo, darkChassis);
      earBase.rotation.z = Math.PI / 2;
      earBase.position.set(side * 0.75, 0.0, 0);
      headGroup.add(earBase);

      const earCap = new THREE.Mesh(earCapGeo, skyTrim);
      earCap.scale.set(0.52, 1, 1);
      earCap.position.set(side * 0.805, 0.0, 0);
      headGroup.add(earCap);

      const earRing = new THREE.Mesh(earRingGeo, emeraldGlow);
      earRing.rotation.y = Math.PI / 2;
      earRing.position.set(side * 0.815, 0.0, 0);
      headGroup.add(earRing);

      const antennaPivot = new THREE.Group();
      antennaPivot.position.set(side * 0.39, 0.56, -0.04);
      antennaPivot.rotation.z = -side * 0.22;

      const stem = new THREE.Mesh(stemGeo, satinSlate);
      stem.position.set(0, 0.14, 0);
      antennaPivot.add(stem);

      const tip = new THREE.Mesh(tipGeo, side < 0 ? cyanGlow : amberGlow);
      tip.position.set(0, 0.29, 0);
      antennaPivot.add(tip);

      headGroup.add(antennaPivot);
      antennaPivots.push(antennaPivot);
      antennaTips.push(tip);
    });

    // 2. ARTICULATED NECK & COLLAR
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.19, 0.2, 24), darkChassis);
    neck.position.set(0, 0.45, 0);
    bodyGroup.add(neck);

    const collarRing = new THREE.Mesh(new THREE.TorusGeometry(0.31, 0.04, 12, 36), skyTrim);
    collarRing.rotation.x = Math.PI / 2;
    collarRing.scale.set(1.15, 0.92, 1);
    collarRing.position.set(0, 0.34, 0);
    bodyGroup.add(collarRing);

    // 3. TORSO, LAYERED ARC-REACTOR, JETPACK & REPULSOR NOZZLE
    const torsoGroup = new THREE.Group();
    torsoGroup.position.set(0, -0.1, 0);
    bodyGroup.add(torsoGroup);

    const torsoShell = new THREE.Mesh(new THREE.CapsuleGeometry(0.41, 0.45, 16, 32), pearlArmor);
    torsoShell.scale.set(1.08, 0.96, 0.86);
    torsoGroup.add(torsoShell);

    const waistBand = new THREE.Mesh(new THREE.CylinderGeometry(0.37, 0.26, 0.26, 28), darkChassis);
    waistBand.scale.set(1.06, 1, 0.86);
    waistBand.position.set(0, -0.34, 0);
    torsoGroup.add(waistBand);

    const beltAccent = new THREE.Mesh(new THREE.TorusGeometry(0.31, 0.022, 10, 36), amberAccent);
    beltAccent.rotation.x = Math.PI / 2;
    beltAccent.scale.set(1.08, 0.9, 1);
    beltAccent.position.set(0, -0.26, 0);
    torsoGroup.add(beltAccent);

    // Lower repulsor nozzle + thrust emitter connecting torso to hover rings
    const repulsorBell = new THREE.Mesh(
      new THREE.CylinderGeometry(0.2, 0.25, 0.1, 24),
      satinSlate
    );
    repulsorBell.position.set(0, -0.5, 0);
    torsoGroup.add(repulsorBell);

    const repulsorCore = new THREE.Mesh(new THREE.CircleGeometry(0.16, 24), emeraldGlow);
    repulsorCore.rotation.x = Math.PI / 2;
    repulsorCore.position.set(0, -0.552, 0);
    torsoGroup.add(repulsorCore);

    const repulsorBeam = new THREE.Mesh(
      new THREE.CylinderGeometry(0.14, 0.36, 0.34, 24, 1, true),
      repulsorConeMat
    );
    repulsorBeam.position.set(0, -0.73, 0);
    torsoGroup.add(repulsorBeam);

    // Layered 3D Chest Arc-Reactor
    const reactorWell = new THREE.Mesh(
      new THREE.CylinderGeometry(0.18, 0.18, 0.05, 28),
      darkChassis
    );
    reactorWell.rotation.x = Math.PI / 2;
    reactorWell.position.set(0, 0.08, 0.345);
    torsoGroup.add(reactorWell);

    const chestHousing = new THREE.Mesh(new THREE.TorusGeometry(0.175, 0.028, 12, 36), skyTrim);
    chestHousing.position.set(0, 0.08, 0.375);
    torsoGroup.add(chestHousing);

    const chestRingGlow = new THREE.Mesh(new THREE.TorusGeometry(0.125, 0.015, 10, 32), cyanGlow);
    chestRingGlow.position.set(0, 0.08, 0.382);
    torsoGroup.add(chestRingGlow);

    const chestNucleus = new THREE.Mesh(new THREE.SphereGeometry(0.08, 20, 18), emeraldGlow);
    chestNucleus.scale.set(1, 1, 0.52);
    chestNucleus.position.set(0, 0.08, 0.378);
    torsoGroup.add(chestNucleus);

    const orbitalRingOuter = new THREE.Mesh(new THREE.TorusGeometry(0.225, 0.013, 10, 36), cyanGlow);
    orbitalRingOuter.position.set(0, 0.08, 0.4);
    torsoGroup.add(orbitalRingOuter);

    const orbitalRingInner = new THREE.Mesh(new THREE.TorusGeometry(0.155, 0.01, 10, 32), emeraldGlow);
    orbitalRingInner.position.set(0, 0.08, 0.405);
    torsoGroup.add(orbitalRingInner);

    // Rear Jetpack
    const jetpackBody = new THREE.Mesh(new THREE.CapsuleGeometry(0.19, 0.27, 12, 24), darkChassis);
    jetpackBody.scale.set(1.15, 1, 0.72);
    jetpackBody.position.set(0, 0.06, -0.35);
    torsoGroup.add(jetpackBody);

    const jetpackTrim = new THREE.Mesh(new THREE.CapsuleGeometry(0.08, 0.22, 10, 16), skyTrim);
    jetpackTrim.scale.set(1.1, 1, 0.65);
    jetpackTrim.position.set(0, 0.08, -0.43);
    torsoGroup.add(jetpackTrim);

    const nozzleGeo = new THREE.CylinderGeometry(0.052, 0.072, 0.1, 16);
    const flameGeo = new THREE.ConeGeometry(0.05, 0.22, 14);
    const flameCones: THREE.Mesh[] = [];
    [-0.12, 0.12].forEach((offsetX) => {
      const nozzle = new THREE.Mesh(nozzleGeo, satinSlate);
      nozzle.position.set(offsetX, -0.18, -0.36);
      torsoGroup.add(nozzle);

      const flame = new THREE.Mesh(flameGeo, thrusterMat);
      flame.rotation.x = Math.PI;
      flame.position.set(offsetX, -0.32, -0.36);
      torsoGroup.add(flame);
      flameCones.push(flame);
    });

    // 4. ARTICULATED ARMS WITH ELBOWS & SCULPTED HANDS
    const socketGeo = new THREE.SphereGeometry(0.115, 16, 14);
    const pauldronGeo = new THREE.SphereGeometry(0.152, 18, 16, 0, Math.PI * 2, 0, Math.PI * 0.58);
    const upperArmGeo = new THREE.CapsuleGeometry(0.088, 0.16, 10, 18);
    const elbowRingGeo = new THREE.TorusGeometry(0.086, 0.016, 10, 24);
    const forearmGeo = new THREE.CapsuleGeometry(0.078, 0.16, 10, 18);
    const wristCuffGeo = new THREE.TorusGeometry(0.082, 0.018, 10, 24);
    const handMittenGeo = new THREE.SphereGeometry(0.092, 18, 16);
    const thumbGeo = new THREE.CapsuleGeometry(0.026, 0.05, 8, 12);
    const palmEmitterGeo = new THREE.SphereGeometry(0.026, 12, 10);

    const createArm = (side: -1 | 1) => {
      const armPivot = new THREE.Group();
      armPivot.position.set(side * 0.54, 0.22, 0);

      const socket = new THREE.Mesh(socketGeo, darkChassis);
      armPivot.add(socket);

      const pauldron = new THREE.Mesh(pauldronGeo, amberAccent);
      pauldron.position.set(side * 0.035, 0.03, 0);
      pauldron.rotation.z = -side * 0.52;
      armPivot.add(pauldron);

      const upperArm = new THREE.Mesh(upperArmGeo, pearlArmor);
      upperArm.position.set(side * 0.07, -0.15, 0);
      upperArm.rotation.z = side * 0.16;
      armPivot.add(upperArm);

      const elbowJoint = new THREE.Mesh(elbowRingGeo, cyanGlow);
      elbowJoint.rotation.x = Math.PI / 2;
      elbowJoint.position.set(side * 0.098, -0.27, 0.01);
      armPivot.add(elbowJoint);

      const forearm = new THREE.Mesh(forearmGeo, pearlArmor);
      forearm.position.set(side * 0.115, -0.39, 0.03);
      forearm.rotation.z = side * 0.08;
      forearm.rotation.x = -0.14;
      armPivot.add(forearm);

      const wristCuff = new THREE.Mesh(wristCuffGeo, skyTrim);
      wristCuff.rotation.x = Math.PI / 2 - 0.14;
      wristCuff.position.set(side * 0.125, -0.49, 0.045);
      armPivot.add(wristCuff);

      const handGroup = new THREE.Group();
      handGroup.position.set(side * 0.13, -0.57, 0.058);

      const handMitten = new THREE.Mesh(handMittenGeo, darkChassis);
      handMitten.scale.set(0.85, 1.15, 0.72);
      handGroup.add(handMitten);

      const thumb = new THREE.Mesh(thumbGeo, pearlArmor);
      thumb.position.set(-side * 0.065, 0.02, 0.045);
      thumb.rotation.z = side * 0.45;
      thumb.rotation.x = -0.35;
      handGroup.add(thumb);

      const palmEmitter = new THREE.Mesh(palmEmitterGeo, cyanGlow);
      palmEmitter.scale.set(1, 1, 0.45);
      palmEmitter.position.set(-side * 0.03, -0.02, 0.055);
      handGroup.add(palmEmitter);

      armPivot.add(handGroup);
      return armPivot;
    };

    const leftArm = createArm(-1);
    const rightArm = createArm(1);
    torsoGroup.add(leftArm, rightArm);

    // 5. HOVER RINGS + FLOOR GLOW HALO
    const hoverRingOuter = new THREE.Mesh(new THREE.TorusGeometry(0.52, 0.02, 12, 48), cyanGlow);
    hoverRingOuter.rotation.x = Math.PI / 2;
    hoverRingOuter.position.set(0, -0.85, 0);
    robotRoot.add(hoverRingOuter);

    const hoverRingInner = new THREE.Mesh(
      new THREE.TorusGeometry(0.32, 0.016, 12, 36),
      emeraldGlow
    );
    hoverRingInner.rotation.x = Math.PI / 2;
    hoverRingInner.position.set(0, -0.97, 0);
    robotRoot.add(hoverRingInner);

    const floorDisc = new THREE.Mesh(new THREE.CircleGeometry(0.68, 36), floorGlowMat);
    floorDisc.rotation.x = -Math.PI / 2;
    floorDisc.position.set(0, -1.06, 0);
    robotRoot.add(floorDisc);

    // 6. AMBIENT HOLO-MOTES ORBITING THE COMPANION
    const moteCount = 22;
    const motePositions = new Float32Array(moteCount * 3);
    const moteColors = new Float32Array(moteCount * 3);
    const motePalette = [
      new THREE.Color(0x22d3ee),
      new THREE.Color(0x34d399),
      new THREE.Color(0x38bdf8),
      new THREE.Color(0xfbbf24),
    ];

    for (let i = 0; i < moteCount; i++) {
      const angle = (i / moteCount) * Math.PI * 2;
      const radius = 1.05 + (i % 4) * 0.22;
      const heightOffset = ((i % 5) - 2) * 0.42;
      motePositions[i * 3] = Math.cos(angle) * radius;
      motePositions[i * 3 + 1] = heightOffset;
      motePositions[i * 3 + 2] = Math.sin(angle) * radius;

      const c = motePalette[i % motePalette.length];
      moteColors[i * 3] = c.r;
      moteColors[i * 3 + 1] = c.g;
      moteColors[i * 3 + 2] = c.b;
    }

    const moteGeo = new THREE.BufferGeometry();
    moteGeo.setAttribute('position', new THREE.BufferAttribute(motePositions, 3));
    moteGeo.setAttribute('color', new THREE.BufferAttribute(moteColors, 3));
    const moteMat = new THREE.PointsMaterial({
      size: 0.045,
      transparent: true,
      opacity: 0.72,
      vertexColors: true,
      sizeAttenuation: true,
    });
    const motes = new THREE.Points(moteGeo, moteMat);
    robotRoot.add(motes);

    scene.add(robotRoot);

    // Auto-frame camera centered cleanly around the robot bounding box
    const box = new THREE.Box3().setFromObject(robotRoot);
    const center = new THREE.Vector3();
    const size = new THREE.Vector3();
    box.getCenter(center);
    box.getSize(size);

    robotRoot.position.sub(center);

    const maxDim = Math.max(size.x, size.y, size.z);
    const fovRad = THREE.MathUtils.degToRad(camera.fov);
    const cameraDistance = (maxDim / (2 * Math.tan(fovRad / 2))) * 1.18;

    camera.position.set(0.16, 0.2, cameraDistance);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.06;
    controls.enableZoom = false;
    controls.enablePan = false;
    controls.minPolarAngle = Math.PI / 3;
    controls.maxPolarAngle = Math.PI / 1.75;
    controls.target.set(0, 0.02, 0);
    controls.update();

    renderer.domElement.style.touchAction = 'pan-y';

    const motionQuery =
      typeof window !== 'undefined' && typeof window.matchMedia === 'function'
        ? window.matchMedia('(prefers-reduced-motion: reduce)')
        : null;
    let prefersReducedMotion = Boolean(motionQuery?.matches);
    const handleMotionChange = (e: MediaQueryListEvent) => {
      prefersReducedMotion = e.matches;
    };
    motionQuery?.addEventListener?.('change', handleMotionChange);

    let pointerX = 0;
    let pointerY = 0;
    let isHovering = false;
    let waveTimer = 0;
    let blinkTimer = 0;
    let nextBlink = 2.6;
    let disposed = false;
    let isVisible = true;
    let isContextLost = false;
    let animFrameId: number | null = null;
    let elapsed = 0;
    let lastTime = performance.now();

    const handlePointerMove = (e: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      pointerX = THREE.MathUtils.clamp(((e.clientX - rect.left) / rect.width) * 2 - 1, -1, 1);
      pointerY = THREE.MathUtils.clamp(-(((e.clientY - rect.top) / rect.height) * 2 - 1), -1, 1);
    };

    const handlePointerEnter = (e: PointerEvent) => {
      if (e.pointerType !== 'touch') isHovering = true;
    };

    const handlePointerLeave = () => {
      isHovering = false;
    };

    const handleTriggerWave = () => {
      waveTimer = 2.0;
    };
    triggerWaveRef.current = handleTriggerWave;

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
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, nextWidth < 640 ? 1.5 : 2));
      renderer.setSize(nextWidth, nextHeight);
      if (!isVisible && !isContextLost) {
        renderer.render(scene, camera);
      }
    });
    resizeObserver.observe(container);

    const animate = (now: number) => {
      if (disposed || !renderer || !isVisible || isContextLost) {
        animFrameId = null;
        return;
      }
      animFrameId = requestAnimationFrame(animate);

      const rawDelta = Math.max(0, (now - lastTime) / 1000);
      lastTime = now;
      const delta = Math.min(rawDelta, 0.05);
      const motionScale = prefersReducedMotion ? 0.5 : 1;
      elapsed += delta * motionScale;

      const hoverBob = Math.sin(elapsed * 2.2) * (prefersReducedMotion ? 0.03 : 0.075);
      bodyGroup.position.y = hoverBob;

      // Subtle torso tracking toward cursor
      const targetTorsoY = pointerX * 0.14;
      const targetTorsoZ = -pointerX * 0.035;
      torsoGroup.rotation.y += (targetTorsoY - torsoGroup.rotation.y) * 0.06;
      torsoGroup.rotation.z += (targetTorsoZ - torsoGroup.rotation.z) * 0.06;

      // Thruster, repulsor beam & floor halo breathing
      hoverRingOuter.scale.setScalar(1 + Math.sin(elapsed * 3.0) * 0.045);
      hoverRingInner.scale.setScalar(1 - Math.sin(elapsed * 3.0) * 0.055);
      floorDisc.scale.setScalar(1 - hoverBob * 0.9);
      repulsorConeMat.opacity = 0.14 + Math.sin(elapsed * 4.5) * 0.04;
      flameCones.forEach((cone, idx) => {
        cone.scale.y = 0.85 + Math.sin(elapsed * 22 + idx) * (prefersReducedMotion ? 0.08 : 0.25);
      });

      // Ambient holo-motes orbit
      motes.rotation.y += delta * 0.22 * motionScale;

      // Dual chest arc-reactor gyro rings
      const coreSpeed = (waveTimer > 0 || isHovering ? 3.4 : 1.4) * motionScale;
      orbitalRingOuter.rotation.z += delta * coreSpeed;
      orbitalRingOuter.rotation.x = Math.sin(elapsed * 1.4) * 0.34;
      orbitalRingInner.rotation.z -= delta * coreSpeed * 1.35;
      orbitalRingInner.rotation.y = Math.cos(elapsed * 1.6) * 0.34;

      // Head & antenna reactions
      const targetHeadY = pointerX * 0.34;
      const targetHeadX = -pointerY * 0.16;
      const targetHeadZ = isHovering ? 0.07 : Math.sin(elapsed * 1.2) * 0.03;
      headGroup.rotation.y += (targetHeadY - headGroup.rotation.y) * 0.08;
      headGroup.rotation.x += (targetHeadX - headGroup.rotation.x) * 0.08;
      headGroup.rotation.z += (targetHeadZ - headGroup.rotation.z) * 0.08;

      antennaPivots.forEach((pivot, idx) => {
        const side = idx === 0 ? -1 : 1;
        const wiggle =
          waveTimer > 0
            ? Math.sin(elapsed * 16 + idx * Math.PI) * 0.16
            : Math.sin(elapsed * 2.4 + idx) * 0.04;
        pivot.rotation.z = -side * 0.22 + wiggle;
      });
      antennaTips.forEach((tip, idx) => {
        const pulse = waveTimer > 0 ? 1.18 : 1 + Math.sin(elapsed * 3.2 + idx * 1.4) * 0.08;
        tip.scale.setScalar(pulse);
      });

      eyesGroup.position.x = pointerX * 0.042;
      eyesGroup.position.y = 0.04 + pointerY * 0.025;

      // Eye blink + happy curved arcs while waving
      const isWaving = waveTimer > 0;
      leftEyePair.normalEye.visible = !isWaving;
      rightEyePair.normalEye.visible = !isWaving;
      leftEyePair.happyEye.visible = isWaving;
      rightEyePair.happyEye.visible = isWaving;

      if (isWaving) {
        smileMesh.scale.setScalar(1.24);
      } else {
        smileMesh.scale.setScalar(1.0);
        blinkTimer += delta;
        if (blinkTimer >= nextBlink) {
          const blinkProgress = (blinkTimer - nextBlink) / 0.17;
          if (blinkProgress < 1) {
            const scaleY = Math.max(0.12, Math.abs(Math.cos(blinkProgress * Math.PI)));
            leftEyePair.normalEye.scale.y = scaleY;
            rightEyePair.normalEye.scale.y = scaleY;
          } else {
            leftEyePair.normalEye.scale.y = 1;
            rightEyePair.normalEye.scale.y = 1;
            blinkTimer = 0;
            nextBlink = 2.4 + Math.random() * 2.2;
          }
        }
      }

      // Arms idle & enthusiastic wave on click
      leftArm.rotation.z = -0.1 + Math.sin(elapsed * 2.2) * 0.05;
      if (waveTimer > 0) {
        waveTimer = Math.max(0, waveTimer - delta);
        rightArm.rotation.z = 2.25 + Math.sin(elapsed * 14) * 0.34;
        rightArm.rotation.x = -0.24;
      } else {
        const targetZ = 0.1 - Math.sin(elapsed * 2.2) * 0.05;
        rightArm.rotation.z += (targetZ - rightArm.rotation.z) * 0.12;
        rightArm.rotation.x += (0 - rightArm.rotation.x) * 0.12;
      }

      controls.update();
      renderer.render(scene, camera);
    };

    const startLoop = () => {
      if (disposed || animFrameId !== null || !isVisible || isContextLost) return;
      lastTime = performance.now();
      animFrameId = requestAnimationFrame(animate);
    };

    const handleContextLost = (e: Event) => {
      e.preventDefault();
      isContextLost = true;
      if (animFrameId !== null) {
        cancelAnimationFrame(animFrameId);
        animFrameId = null;
      }
    };

    const handleContextRestored = () => {
      isContextLost = false;
      startLoop();
    };

    renderer.domElement.addEventListener('webglcontextlost', handleContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', handleContextRestored);

    let intersectionObserver: IntersectionObserver | null = null;
    if (typeof IntersectionObserver !== 'undefined') {
      intersectionObserver = new IntersectionObserver(
        (entries) => {
          const entry = entries[0];
          if (!entry) return;
          isVisible = entry.isIntersecting;
          if (isVisible) {
            startLoop();
          } else if (animFrameId !== null) {
            cancelAnimationFrame(animFrameId);
            animFrameId = null;
          }
        },
        { rootMargin: '250px' }
      );
      intersectionObserver.observe(container);
    }

    renderer.render(scene, camera);
    requestAnimationFrame(() => {
      if (!disposed) setIsReady(true);
    });
    startLoop();

    return () => {
      disposed = true;
      triggerWaveRef.current = null;
      if (animFrameId !== null) cancelAnimationFrame(animFrameId);
      intersectionObserver?.disconnect();
      resizeObserver.disconnect();
      motionQuery?.removeEventListener?.('change', handleMotionChange);
      window.removeEventListener('pointermove', handlePointerMove);
      renderer?.domElement.removeEventListener('pointerenter', handlePointerEnter);
      renderer?.domElement.removeEventListener('pointerleave', handlePointerLeave);
      renderer?.domElement.removeEventListener('click', handleTriggerWave);
      renderer?.domElement.removeEventListener('webglcontextlost', handleContextLost);
      renderer?.domElement.removeEventListener('webglcontextrestored', handleContextRestored);
      controls.dispose();

      const geometries = new Set<THREE.BufferGeometry>();
      const materials = new Set<THREE.Material>();
      scene.traverse((obj) => {
        if (obj instanceof THREE.Mesh || obj instanceof THREE.Points) {
          if (obj.geometry) geometries.add(obj.geometry);
          const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
          mats.forEach((mat) => {
            if (mat) materials.add(mat);
          });
        }
      });
      geometries.forEach((geo) => geo.dispose());
      materials.forEach((mat) => mat.dispose());

      renderer?.dispose();
      if (renderer?.domElement && renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  if (webglFailed) {
    return (
      <div className="relative w-full h-[300px] sm:h-[350px] lg:h-[400px] select-none flex items-center justify-center">
        <RobotInstantPreview />
      </div>
    );
  }

  return (
    <div className="relative w-full h-[300px] sm:h-[350px] lg:h-[400px] select-none">
      <div
        className={`pointer-events-none absolute inset-0 flex items-center justify-center transition-opacity duration-300 ${
          isReady ? 'opacity-0' : 'opacity-100'
        }`}
        aria-hidden="true"
      >
        <RobotInstantPreview />
      </div>
      <div
        ref={containerRef}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            triggerWaveRef.current?.();
          }
        }}
        aria-label="Interactive 3D AI companion robot, drag to rotate or click or press Enter to wave"
        title="Drag to rotate · Click to wave"
        className={`w-full h-full cursor-grab active:cursor-grabbing rounded-2xl transition-opacity duration-300 ${
          isReady ? 'opacity-100' : 'opacity-0'
        }`}
      />
    </div>
  );
}
