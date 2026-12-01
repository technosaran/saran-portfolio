'use client';

import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';

export default function RobotCanvas() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [webglFailed, setWebglFailed] = useState(false);
  const [loaded, setLoaded] = useState(false);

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

    const width = container.clientWidth || 320;
    const height = container.clientHeight || 300;

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;

    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();

    const camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 100);
    camera.position.set(0.7, 2.0, 6.2);

    const hemiLight = new THREE.HemisphereLight(0xf1f5f9, 0x1e293b, 1.35);
    hemiLight.position.set(0, 10, 0);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xffffff, 2.1);
    keyLight.position.set(4, 7, 5);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x34d399, 1.1);
    rimLight.position.set(-4, 3, -4);
    scene.add(rimLight);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.06;
    controls.enableZoom = false;
    controls.enablePan = false;
    controls.minPolarAngle = Math.PI / 3;
    controls.maxPolarAngle = Math.PI / 2;
    controls.target.set(0, 1.65, 0);

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let mixer: THREE.AnimationMixer | null = null;
    let idleAction: THREE.AnimationAction | null = null;
    let waveAction: THREE.AnimationAction | null = null;
    let loadedModel: THREE.Object3D | null = null;
    let disposed = false;
    let animFrameId: number | null = null;
    const clock = new THREE.Clock();

    const loader = new GLTFLoader();
    loader.load(
      '/models/robot.glb',
      (gltf) => {
        if (disposed) return;

        const model = gltf.scene;
        const box = new THREE.Box3().setFromObject(model);
        const center = new THREE.Vector3();
        box.getCenter(center);

        model.position.x -= center.x;
        model.position.z -= center.z;
        model.position.y -= box.min.y;

        scene.add(model);
        loadedModel = model;

        if (gltf.animations && gltf.animations.length > 0) {
          mixer = new THREE.AnimationMixer(model);
          const clips = gltf.animations;
          const idleClip = THREE.AnimationClip.findByName(clips, 'Idle') || clips[0];
          const waveClip = THREE.AnimationClip.findByName(clips, 'Wave');

          if (idleClip) {
            idleAction = mixer.clipAction(idleClip);
            idleAction.play();
          }

          if (waveClip) {
            waveAction = mixer.clipAction(waveClip);
            waveAction.setLoop(THREE.LoopOnce, 1);
            waveAction.clampWhenFinished = true;
          }

          mixer.addEventListener('finished', () => {
            if (idleAction && waveAction) {
              waveAction.fadeOut(0.35);
              idleAction.reset().fadeIn(0.35).play();
            }
          });
        }

        if (prefersReducedMotion && mixer) {
          mixer.update(0.016);
        }

        setLoaded(true);
        renderer?.render(scene, camera);
      },
      undefined,
      () => {
        if (!disposed) setWebglFailed(true);
      }
    );

    const handleTriggerWave = () => {
      if (!mixer || !waveAction || !idleAction || prefersReducedMotion) return;
      idleAction.fadeOut(0.2);
      waveAction.reset().fadeIn(0.2).play();
    };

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
      const delta = clock.getDelta();
      if (!prefersReducedMotion) {
        mixer?.update(delta);
        controls.autoRotate = true;
        controls.autoRotateSpeed = 0.7;
      }
      controls.update();
      renderer.render(scene, camera);
    };

    if (!prefersReducedMotion) {
      animate();
    }

    return () => {
      disposed = true;
      if (animFrameId !== null) cancelAnimationFrame(animFrameId);
      resizeObserver.disconnect();
      renderer?.domElement.removeEventListener('click', handleTriggerWave);
      controls.dispose();
      mixer?.stopAllAction();

      if (loadedModel) {
        loadedModel.traverse((obj) => {
          if (obj instanceof THREE.Mesh) {
            obj.geometry?.dispose();
            const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
            mats.forEach((mat) => {
              if (!mat) return;
              Object.values(mat).forEach((val) => {
                if (val instanceof THREE.Texture) val.dispose();
              });
              mat.dispose();
            });
          }
        });
      }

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
    <div className="relative w-full h-[260px] sm:h-[300px] md:h-[320px] select-none">
      <div
        ref={containerRef}
        aria-label="Interactive 3D robot model — drag to rotate or click to wave"
        title="Drag to rotate · Click to wave"
        className={`w-full h-full cursor-grab active:cursor-grabbing transition-opacity duration-500 ${
          loaded ? 'opacity-100' : 'opacity-0'
        }`}
      />
    </div>
  );
}
