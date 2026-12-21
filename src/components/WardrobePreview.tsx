import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { AvatarAppearance } from '../game/types';
import { createTextureBundle } from '../game/textures';
import { CharacterRig, createCharacterRig } from '../game/builders/avatarBuilder';
import { RotateCcw, RotateCw } from 'lucide-react';

interface WardrobePreviewProps {
  appearance: AvatarAppearance;
}

export const WardrobePreview: React.FC<WardrobePreviewProps> = ({ appearance }) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const rigRef = useRef<CharacterRig | null>(null);
  const targetYawRef = useRef(Math.PI); // Character faces -Z, so PI faces camera at +Z
  const currentYawRef = useRef(Math.PI);
  const appearanceRef = useRef(appearance);
  appearanceRef.current = appearance;

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = Math.max(container.clientWidth, 220);
    const height = Math.max(container.clientHeight, 260);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.shadowMap.enabled = false;
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#1a2335');

    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTarget = pmrem.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envTarget.texture;
    scene.environmentIntensity = 0.72;
    pmrem.dispose();

    const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 25);
    camera.position.set(0, 1.15, 3.05);
    camera.lookAt(0, 0.92, 0);

    // Warm Victorian studio lighting rig
    const keyLight = new THREE.DirectionalLight('#ffdfb0', 2.0);
    keyLight.position.set(2.4, 3.6, 2.8);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight('#8eb6e8', 1.15);
    rimLight.position.set(-2.6, 2.4, -2.2);
    scene.add(rimLight);

    const fillLight = new THREE.HemisphereLight('#d6e0f0', '#4f382e', 0.85);
    scene.add(fillLight);

    // Subtle brass-trimmed snow pedestal
    const pedestalGeo = new THREE.CylinderGeometry(0.86, 0.94, 0.14, 36);
    const pedestalMat = new THREE.MeshStandardMaterial({ color: '#3b241d', roughness: 0.45, metalness: 0.25 });
    const pedestal = new THREE.Mesh(pedestalGeo, pedestalMat);
    pedestal.position.y = -0.07;
    scene.add(pedestal);

    const brassGeo = new THREE.TorusGeometry(0.87, 0.022, 10, 40);
    const brassMat = new THREE.MeshStandardMaterial({ color: '#c99d5a', roughness: 0.28, metalness: 0.82 });
    const brassRing = new THREE.Mesh(brassGeo, brassMat);
    brassRing.rotation.x = Math.PI / 2;
    brassRing.position.y = 0;
    scene.add(brassRing);

    const snowGeo = new THREE.CircleGeometry(0.84, 32);
    const snowMat = new THREE.MeshStandardMaterial({ color: '#e6e8ec', roughness: 0.9 });
    const snowDisc = new THREE.Mesh(snowGeo, snowMat);
    snowDisc.rotation.x = -Math.PI / 2;
    snowDisc.position.y = 0.005;
    scene.add(snowDisc);

    // Soft backdrop halo disc
    const backdropGeo = new THREE.CircleGeometry(2.6, 32);
    const backdropMat = new THREE.MeshBasicMaterial({ color: '#24314a', transparent: true, opacity: 0.42 });
    const backdrop = new THREE.Mesh(backdropGeo, backdropMat);
    backdrop.position.set(0, 1.1, -1.6);
    scene.add(backdrop);

    const textures = createTextureBundle();
    const rig = createCharacterRig(appearanceRef.current, textures);
    rig.root.rotation.y = currentYawRef.current;
    scene.add(rig.root);
    rigRef.current = rig;

    let dragging = false;
    let lastX = 0;
    let autoSpin = true;

    const onPointerDown = (e: PointerEvent) => {
      dragging = true;
      autoSpin = false;
      lastX = e.clientX;
      renderer.domElement.setPointerCapture?.(e.pointerId);
    };
    const onPointerMove = (e: PointerEvent) => {
      if (!dragging) return;
      const dx = e.clientX - lastX;
      lastX = e.clientX;
      targetYawRef.current += dx * 0.014;
    };
    const onPointerUp = () => {
      dragging = false;
    };

    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);

    const ro = new ResizeObserver(() => {
      const w = Math.max(container.clientWidth, 180);
      const h = Math.max(container.clientHeight, 220);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    });
    ro.observe(container);

    let rafId = 0;
    const startTime = performance.now();
    let lastTime = startTime;

    const renderLoop = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;
      const elapsed = (now - startTime) / 1000;

      if (autoSpin) {
        targetYawRef.current += dt * 0.28;
      }
      currentYawRef.current += (targetYawRef.current - currentYawRef.current) * Math.min(1, dt * 10);
      rig.root.rotation.y = currentYawRef.current;
      rig.animate(elapsed, 0, false, true, false, false);

      renderer.render(scene, camera);
      rafId = requestAnimationFrame(renderLoop);
    };
    rafId = requestAnimationFrame(renderLoop);

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      rigRef.current = null;

      scene.traverse((obj) => {
        if (obj instanceof THREE.Mesh) {
          obj.geometry?.dispose();
          if (Array.isArray(obj.material)) obj.material.forEach((m) => m.dispose());
          else obj.material?.dispose();
        }
      });
      Object.values(textures).forEach((tex) => {
        if (tex && typeof (tex as THREE.Texture).dispose === 'function') {
          (tex as THREE.Texture).dispose();
        }
      });
      envTarget.dispose();
      renderer.dispose();
    };
  }, []);

  useEffect(() => {
    rigRef.current?.updateAppearance(appearance);
  }, [appearance]);

  return (
    <div className="flex flex-col gap-2">
      <div
        className="relative h-72 w-full overflow-hidden rounded-md border border-[#a77a45]/60 md:h-80"
        style={{ background: '#1a2335', cursor: 'grab' }}
      >
        <div ref={mountRef} className="h-full w-full" />
        <div
          className="pointer-events-none absolute right-2 bottom-2 left-2 flex items-center justify-between text-[10px] tracking-wide text-[#e8dcc4]"
        >
          <span className="rounded bg-[#0f1624]/80 px-2 py-0.5">Drag to spin 360°</span>
          <span className="rounded bg-[#0f1624]/80 px-2 py-0.5 font-semibold">{appearance.name || 'Traveler'}</span>
        </div>
      </div>
      <div className="flex items-center justify-center gap-2">
        <button
          type="button"
          onClick={() => { targetYawRef.current = Math.PI; }}
          className="rounded border border-[#a77a45]/45 bg-[#f7eedf] px-2.5 py-1 text-xs font-medium text-[#3a201b] hover:bg-[#eadbc0]"
        >
          Front
        </button>
        <button
          type="button"
          onClick={() => { targetYawRef.current = 0; }}
          className="rounded border border-[#a77a45]/45 bg-[#f7eedf] px-2.5 py-1 text-xs font-medium text-[#3a201b] hover:bg-[#eadbc0]"
        >
          Back
        </button>
        <button
          type="button"
          aria-label="Rotate left"
          onClick={() => { targetYawRef.current -= Math.PI / 4; }}
          className="flex h-7 w-7 items-center justify-center rounded border border-[#a77a45]/45 bg-[#f7eedf] text-[#3a201b] hover:bg-[#eadbc0]"
        >
          <RotateCcw className="h-3.5 w-3.5" />
        </button>
        <button
          type="button"
          aria-label="Rotate right"
          onClick={() => { targetYawRef.current += Math.PI / 4; }}
          className="flex h-7 w-7 items-center justify-center rounded border border-[#a77a45]/45 bg-[#f7eedf] text-[#3a201b] hover:bg-[#eadbc0]"
        >
          <RotateCw className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
};
