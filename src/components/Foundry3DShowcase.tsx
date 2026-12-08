import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { Box, Grid, Layers, RotateCw, ZoomIn, ZoomOut } from 'lucide-react';

type ModelId = 'pulley' | 'flywheel' | 'hub';

const MODELS: { id: ModelId; code: string; name: string; shortName: string; spec: string }[] = [
  { id: 'pulley', code: '01', name: 'Multi-Groove Pulley', shortName: 'Pulley', spec: 'Grey CI | +/- 0.05 mm' },
  { id: 'flywheel', code: '02', name: 'CI Split Flywheel', shortName: 'Flywheel', spec: 'Balanced | Up to 500 kg' },
  { id: 'hub', code: '03', name: 'Machined Drive Hub', shortName: 'Drive Hub', spec: 'CI / MS | 6-Bolt Flange' },
];

function buildPulleyAssembly(
  castMat: THREE.MeshStandardMaterial,
  machinedMat: THREE.MeshStandardMaterial,
  wireMat: THREE.MeshBasicMaterial,
  wireframe: boolean,
  exploded: boolean
) {
  const group = new THREE.Group();
  const offset = exploded ? 0.55 : 0;

  // Outer machined V-groove rim
  const rimPts: THREE.Vector2[] = [];
  const webR = 1.12;
  const rimR = 1.5;
  rimPts.push(new THREE.Vector2(webR, -0.46));
  rimPts.push(new THREE.Vector2(rimR, -0.46));
  const pitch = 0.22;
  for (let i = 0; i < 4; i++) {
    const y0 = -0.4 + i * pitch;
    rimPts.push(new THREE.Vector2(rimR, y0));
    rimPts.push(new THREE.Vector2(rimR - 0.16, y0 + pitch * 0.42));
    rimPts.push(new THREE.Vector2(rimR, y0 + pitch * 0.84));
  }
  rimPts.push(new THREE.Vector2(rimR, 0.46));
  rimPts.push(new THREE.Vector2(webR, 0.46));
  rimPts.push(new THREE.Vector2(webR, -0.46));

  const rim = new THREE.Mesh(new THREE.LatheGeometry(rimPts, 64), wireframe ? wireMat : machinedMat);
  rim.rotation.x = Math.PI / 2;
  rim.position.z = -offset * 0.35;
  group.add(rim);

  // Dark sand-cast center web plate
  const web = new THREE.Mesh(
    new THREE.CylinderGeometry(1.13, 1.13, 0.38, 48),
    wireframe ? wireMat : castMat
  );
  web.rotation.x = Math.PI / 2;
  group.add(web);

  // Machined central shaft hub
  const hubPts = [
    new THREE.Vector2(0.34, -0.52),
    new THREE.Vector2(0.62, -0.52),
    new THREE.Vector2(0.62, 0.52),
    new THREE.Vector2(0.34, 0.52),
    new THREE.Vector2(0.34, -0.52),
  ];
  const hub = new THREE.Mesh(new THREE.LatheGeometry(hubPts, 48), wireframe ? wireMat : machinedMat);
  hub.rotation.x = Math.PI / 2;
  hub.position.z = offset * 0.65;
  group.add(hub);

  // 6 lightening bore collars
  const holeGeo = new THREE.CylinderGeometry(0.13, 0.13, 0.44, 24);
  for (let i = 0; i < 6; i++) {
    const angle = (i / 6) * Math.PI * 2;
    const collar = new THREE.Mesh(holeGeo, wireframe ? wireMat : machinedMat);
    collar.rotation.x = Math.PI / 2;
    collar.position.set(Math.cos(angle) * 0.86, Math.sin(angle) * 0.86, offset * 0.25);
    group.add(collar);
  }

  return group;
}

function buildFlywheelAssembly(
  castMat: THREE.MeshStandardMaterial,
  machinedMat: THREE.MeshStandardMaterial,
  wireMat: THREE.MeshBasicMaterial,
  wireframe: boolean,
  exploded: boolean
) {
  const group = new THREE.Group();
  const offset = exploded ? 0.5 : 0;

  // Split half A and half B separate slightly in exploded CAD view
  const rimPts = [
    new THREE.Vector2(1.22, -0.34),
    new THREE.Vector2(1.56, -0.34),
    new THREE.Vector2(1.56, 0.34),
    new THREE.Vector2(1.22, 0.34),
    new THREE.Vector2(1.22, -0.34),
  ];
  const rim = new THREE.Mesh(new THREE.LatheGeometry(rimPts, 64), wireframe ? wireMat : machinedMat);
  rim.rotation.x = Math.PI / 2;
  rim.position.z = -offset * 0.3;
  group.add(rim);

  const hubPts = [
    new THREE.Vector2(0.32, -0.44),
    new THREE.Vector2(0.58, -0.44),
    new THREE.Vector2(0.58, 0.44),
    new THREE.Vector2(0.32, 0.44),
    new THREE.Vector2(0.32, -0.44),
  ];
  const hub = new THREE.Mesh(new THREE.LatheGeometry(hubPts, 48), wireframe ? wireMat : machinedMat);
  hub.rotation.x = Math.PI / 2;
  hub.position.z = offset * 0.6;
  group.add(hub);

  const spokeGeo = new THREE.BoxGeometry(0.76, 0.19, 0.24);
  for (let i = 0; i < 6; i++) {
    const angle = (i / 6) * Math.PI * 2;
    const spoke = new THREE.Mesh(spokeGeo, wireframe ? wireMat : castMat);
    spoke.position.set(Math.cos(angle) * 0.9, Math.sin(angle) * 0.9, 0);
    spoke.rotation.z = angle;
    group.add(spoke);
  }

  const bossGeo = new THREE.BoxGeometry(0.34, 0.22, 0.78);
  const boltGeo = new THREE.CylinderGeometry(0.055, 0.055, 0.36, 12);
  [-1, 1].forEach((dir) => {
    const boss = new THREE.Mesh(bossGeo, wireframe ? wireMat : castMat);
    boss.position.set(dir * 0.72, 0, offset * 0.25);
    group.add(boss);

    const bolt = new THREE.Mesh(boltGeo, wireframe ? wireMat : machinedMat);
    bolt.position.set(dir * 0.72, 0, 0.22 + offset * 0.6);
    group.add(bolt);
  });

  return group;
}

function buildHubAssembly(
  castMat: THREE.MeshStandardMaterial,
  machinedMat: THREE.MeshStandardMaterial,
  wireMat: THREE.MeshBasicMaterial,
  wireframe: boolean,
  exploded: boolean
) {
  const group = new THREE.Group();
  const offset = exploded ? 0.55 : 0;

  const pts = [
    new THREE.Vector2(0.34, -0.6),
    new THREE.Vector2(0.76, -0.6),
    new THREE.Vector2(0.76, -0.18),
    new THREE.Vector2(1.44, -0.18),
    new THREE.Vector2(1.44, 0.14),
    new THREE.Vector2(0.84, 0.14),
    new THREE.Vector2(0.84, 0.58),
    new THREE.Vector2(0.34, 0.58),
    new THREE.Vector2(0.34, -0.6),
  ];
  const body = new THREE.Mesh(new THREE.LatheGeometry(pts, 64), wireframe ? wireMat : machinedMat);
  body.rotation.x = Math.PI / 2;
  group.add(body);

  const collar = new THREE.Mesh(
    new THREE.CylinderGeometry(0.88, 0.88, 0.38, 48, 1, true),
    wireframe ? wireMat : castMat
  );
  collar.rotation.x = Math.PI / 2;
  collar.position.z = 0.36 + offset * 0.4;
  group.add(collar);

  const boltGeo = new THREE.CylinderGeometry(0.085, 0.085, 0.42, 6);
  for (let i = 0; i < 6; i++) {
    const angle = (i / 6) * Math.PI * 2;
    const bolt = new THREE.Mesh(boltGeo, wireframe ? wireMat : castMat);
    bolt.rotation.x = Math.PI / 2;
    bolt.position.set(Math.cos(angle) * 1.14, Math.sin(angle) * 1.14, offset * 0.75);
    group.add(bolt);
  }

  return group;
}

export function Foundry3DShowcase() {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [activeModel, setActiveModel] = useState<ModelId>('pulley');
  const [wireframe, setWireframe] = useState(false);
  const [exploded, setExploded] = useState(false);
  const [zoomDistance, setZoomDistance] = useState(5.0);
  const [webglError, setWebglError] = useState(false);

  const activeMeta = MODELS.find((m) => m.id === activeModel) ?? MODELS[0];

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    } catch {
      setWebglError(true);
      return;
    }

    const width = container.clientWidth || 440;
    const height = container.clientHeight || 420;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.2;

    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 100);
    camera.position.set(0.35, 0.55, zoomDistance);
    camera.lookAt(0, 0, 0);

    const hemiLight = new THREE.HemisphereLight(0xf6f4ee, 0x1a1d21, 1.5);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xffffff, 2.5);
    keyLight.position.set(4, 6, 5);
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0xaab8c7, 1.2);
    fillLight.position.set(-5, 2, 3);
    scene.add(fillLight);

    const bronzeRim = new THREE.PointLight(0x38bdf8, 4.5, 12);
    bronzeRim.position.set(-2.5, -2.0, -2.5);
    scene.add(bronzeRim);

    const castMat = new THREE.MeshStandardMaterial({
      color: 0x1e2736,
      metalness: 0.78,
      roughness: 0.48,
    });
    const machinedMat = new THREE.MeshStandardMaterial({
      color: 0xd5dee8,
      metalness: 0.94,
      roughness: 0.18,
    });
    const wireMat = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      wireframe: true,
      transparent: true,
      opacity: 0.85,
    });

    const assembly =
      activeModel === 'pulley'
        ? buildPulleyAssembly(castMat, machinedMat, wireMat, wireframe, exploded)
        : activeModel === 'flywheel'
          ? buildFlywheelAssembly(castMat, machinedMat, wireMat, wireframe, exploded)
          : buildHubAssembly(castMat, machinedMat, wireMat, wireframe, exploded);

    assembly.rotation.x = 0.3;
    assembly.rotation.y = -0.45;
    scene.add(assembly);

    const gridRingGeo = new THREE.RingGeometry(1.78, 1.8, 72);
    const gridRingMat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.14,
      side: THREE.DoubleSide,
    });
    const gridRing = new THREE.Mesh(gridRingGeo, gridRingMat);
    gridRing.rotation.x = Math.PI / 2;
    gridRing.position.y = -1.62;
    scene.add(gridRing);

    let isDragging = false;
    let prevX = 0;
    let prevY = 0;
    let velY = 0.004;

    const canvas = renderer.domElement;
    canvas.style.touchAction = 'none';

    const onPointerDown = (e: PointerEvent) => {
      isDragging = true;
      prevX = e.clientX;
      prevY = e.clientY;
      canvas.setPointerCapture(e.pointerId);
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!isDragging) return;
      const dx = e.clientX - prevX;
      const dy = e.clientY - prevY;
      prevX = e.clientX;
      prevY = e.clientY;
      assembly.rotation.y += dx * 0.008;
      assembly.rotation.x = Math.max(-1.2, Math.min(1.2, assembly.rotation.x + dy * 0.006));
    };

    const onPointerUp = (e: PointerEvent) => {
      isDragging = false;
      if (canvas.hasPointerCapture(e.pointerId)) {
        canvas.releasePointerCapture(e.pointerId);
      }
      velY = 0.004;
    };

    canvas.addEventListener('pointerdown', onPointerDown);
    canvas.addEventListener('pointermove', onPointerMove);
    canvas.addEventListener('pointerup', onPointerUp);
    canvas.addEventListener('pointercancel', onPointerUp);

    let resizeRaf = 0;
    const onResize = () => {
      cancelAnimationFrame(resizeRaf);
      resizeRaf = requestAnimationFrame(() => {
        if (!container) return;
        const w = container.clientWidth;
        const h = container.clientHeight;
        if (!w || !h) return;
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
      });
    };

    const ro = new ResizeObserver(onResize);
    ro.observe(container);

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let rafId = 0;

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      if (!isDragging && !prefersReducedMotion) {
        assembly.rotation.y += velY;
      }
      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(rafId);
      cancelAnimationFrame(resizeRaf);
      ro.disconnect();
      canvas.removeEventListener('pointerdown', onPointerDown);
      canvas.removeEventListener('pointermove', onPointerMove);
      canvas.removeEventListener('pointerup', onPointerUp);
      canvas.removeEventListener('pointercancel', onPointerUp);
      scene.traverse((obj) => {
        if (obj instanceof THREE.Mesh) obj.geometry.dispose();
      });
      castMat.dispose();
      machinedMat.dispose();
      wireMat.dispose();
      gridRingMat.dispose();
      renderer.dispose();
    };
  }, [activeModel, wireframe, exploded, zoomDistance]);

  return (
    <div className="rounded-[6px] border border-chromeline bg-steelpanel text-white overflow-hidden">
      {/* Top CAD Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 border-b border-chromeline bg-abyss">
        <div className="flex items-center gap-2">
          <Box className="w-4 h-4 text-laser shrink-0" />
          <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-white/85">
            3D CAD Component Inspector
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setZoomDistance((z) => Math.max(3.6, +(z - 0.5).toFixed(1)))}
            aria-label="Zoom in 3D model"
            className="p-1.5 rounded-[4px] border border-chromeline text-white/75 hover:text-white hover:border-laser"
          >
            <ZoomIn className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setZoomDistance((z) => Math.min(6.5, +(z + 0.5).toFixed(1)))}
            aria-label="Zoom out 3D model"
            className="p-1.5 rounded-[4px] border border-chromeline text-white/75 hover:text-white hover:border-laser"
          >
            <ZoomOut className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setExploded((e) => !e)}
            className={`shrink-0 whitespace-nowrap inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[4px] border text-[11px] font-mono uppercase tracking-wider transition-colors ${
              exploded
                ? 'border-laser bg-cobalt/25 text-laser'
                : 'border-chromeline text-white/75 hover:text-white hover:border-white/30'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>{exploded ? 'Assembled' : 'Explode'}</span>
          </button>
          <button
            type="button"
            onClick={() => setWireframe((w) => !w)}
            className={`shrink-0 whitespace-nowrap inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[4px] border text-[11px] font-mono uppercase tracking-wider transition-colors ${
              wireframe
                ? 'border-laser bg-cobalt/25 text-laser'
                : 'border-chromeline text-white/75 hover:text-white hover:border-white/30'
            }`}
          >
            <Grid className="w-3.5 h-3.5" />
            <span>{wireframe ? 'Solid' : 'Wireframe'}</span>
          </button>
        </div>
      </div>

      {/* 3D Canvas */}
      <div className="relative h-[320px] sm:h-[380px] lg:h-[420px] w-full cad-grid-dark">
        {webglError ? (
          <div className="h-full w-full flex flex-col items-center justify-center p-6 text-center">
            <img
              src="/images/3.jpg"
              alt="Precision machined V-belt pulley"
              className="h-48 w-48 object-cover rounded-[4px] border border-chromeline mb-4"
            />
            <p className="font-mono text-xs text-white/70">
              {activeMeta.name} | {activeMeta.spec}
            </p>
          </div>
        ) : (
          <div
            ref={mountRef}
            className="h-full w-full cursor-grab active:cursor-grabbing"
            aria-label="Interactive 3D machined casting component"
          />
        )}

        <div className="pointer-events-none absolute bottom-3 left-4 right-4 flex items-center justify-between gap-2 text-[11px] font-mono text-white/70">
          <span className="inline-flex items-center gap-1.5 bg-abyss/85 px-2.5 py-1 rounded-[4px] border border-chromeline">
            <RotateCw className="w-3 h-3 text-laser" />
            Drag 360 deg
          </span>
          <span className="bg-abyss/85 px-2.5 py-1 rounded-[4px] border border-chromeline tabular-nums">
            {activeMeta.spec}
          </span>
        </div>
      </div>

      {/* Part Switcher */}
      <div className="grid grid-cols-3 border-t border-chromeline bg-abyss divide-x divide-chromeline">
        {MODELS.map((model) => {
          const selected = model.id === activeModel;
          return (
            <button
              key={model.id}
              type="button"
              onClick={() => setActiveModel(model.id)}
              className={`px-3 py-3 text-left transition-colors ${
                selected
                  ? 'bg-cobalt/20 text-white border-b-2 border-b-laser'
                  : 'text-white/60 hover:text-white hover:bg-white/[0.03]'
              }`}
            >
              <span className="font-mono text-[10px] text-laser block">{model.code}</span>
              <span className="text-xs font-semibold block truncate mt-0.5 sm:hidden">
                {model.shortName}
              </span>
              <span className="hidden sm:block text-sm font-semibold truncate mt-0.5">
                {model.name}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
