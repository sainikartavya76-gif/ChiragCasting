import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { Box, Grid, Layers, RotateCw, ZoomIn, ZoomOut } from 'lucide-react';

type ModelId = 'pulley' | 'flywheel' | 'hub';

const MODELS: {
  id: ModelId;
  code: string;
  name: string;
  shortName: string;
  spec: string;
  pins: { label: string; value: string; x: string; y: string }[];
}[] = [
  {
    id: 'pulley',
    code: '01',
    name: 'Multi-Groove Pulley',
    shortName: 'Pulley',
    spec: 'Grey CI | +/- 0.05 mm',
    pins: [
      { label: 'Bore Tolerance', value: '+/- 0.05 mm', x: '48%', y: '48%' },
      { label: 'V-Belt Grooves', value: 'CNC Machined', x: '74%', y: '28%' },
    ],
  },
  {
    id: 'flywheel',
    code: '02',
    name: 'CI Split Flywheel',
    shortName: 'Flywheel',
    spec: 'Balanced | Up to 500 kg',
    pins: [
      { label: 'Max Cast Weight', value: '500 kg', x: '26%', y: '34%' },
      { label: 'Split Hub Seam', value: 'Keyed & Bolted', x: '66%', y: '56%' },
    ],
  },
  {
    id: 'hub',
    code: '03',
    name: 'Machined Drive Hub',
    shortName: 'Drive Hub',
    spec: 'CI / MS | 6-Bolt Flange',
    pins: [
      { label: 'Flange Bolts', value: '6-Bolt PCD', x: '68%', y: '34%' },
      { label: 'Alloy Grade', value: 'CI & Mild Steel', x: '36%', y: '62%' },
    ],
  },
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

  const web = new THREE.Mesh(
    new THREE.CylinderGeometry(1.13, 1.13, 0.38, 48),
    wireframe ? wireMat : castMat
  );
  web.rotation.x = Math.PI / 2;
  group.add(web);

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
  const [zoomDistance, setZoomDistance] = useState(4.9);
  const [activePin, setActivePin] = useState(0);
  const [webglError, setWebglError] = useState(false);

  const activeMeta = MODELS.find((m) => m.id === activeModel) ?? MODELS[0];

  useEffect(() => {
    setActivePin(0);
  }, [activeModel]);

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
    const height = container.clientHeight || 360;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.2;

    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 100);
    camera.position.set(0.3, 0.5, zoomDistance);
    camera.lookAt(0, 0, 0);

    const hemiLight = new THREE.HemisphereLight(0xf0fdfa, 0x0b1218, 1.5);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xffffff, 2.5);
    keyLight.position.set(4, 6, 5);
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0xa5f3fc, 1.25);
    fillLight.position.set(-5, 2, 3);
    scene.add(fillLight);

    const tealRim = new THREE.PointLight(0x2dd4bf, 4.4, 12);
    tealRim.position.set(-2.5, -2.0, -2.5);
    scene.add(tealRim);

    const castMat = new THREE.MeshStandardMaterial({
      color: 0x1e2936,
      metalness: 0.78,
      roughness: 0.48,
    });
    const machinedMat = new THREE.MeshStandardMaterial({
      color: 0xdbe4ee,
      metalness: 0.94,
      roughness: 0.18,
    });
    const wireMat = new THREE.MeshBasicMaterial({
      color: 0x2dd4bf,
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

    assembly.rotation.x = 0.28;
    assembly.rotation.y = -0.45;
    scene.add(assembly);

    const gridRingGeo = new THREE.RingGeometry(1.78, 1.8, 72);
    const gridRingMat = new THREE.MeshBasicMaterial({
      color: 0x2dd4bf,
      transparent: true,
      opacity: 0.18,
      side: THREE.DoubleSide,
    });
    const gridRing = new THREE.Mesh(gridRingGeo, gridRingMat);
    gridRing.rotation.x = Math.PI / 2;
    gridRing.position.y = -1.6;
    scene.add(gridRing);

    let isDragging = false;
    let prevX = 0;
    let prevY = 0;
    const velY = 0.004;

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
    <div className="rounded-[8px] border border-white/15 bg-white/[0.04] backdrop-blur-xl text-white overflow-hidden">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 border-b border-white/10 bg-black/25">
        <div className="flex items-center gap-2">
          <Box className="w-4 h-4 text-mintglow shrink-0" />
          <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-white/85">
            Spatial 3D CAD Model
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setZoomDistance((z) => Math.max(3.6, +(z - 0.5).toFixed(1)))}
            aria-label="Zoom in 3D model"
            className="p-1.5 rounded-[6px] border border-white/15 text-white/75 hover:text-white hover:border-mintglow"
          >
            <ZoomIn className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setZoomDistance((z) => Math.min(6.5, +(z + 0.5).toFixed(1)))}
            aria-label="Zoom out 3D model"
            className="p-1.5 rounded-[6px] border border-white/15 text-white/75 hover:text-white hover:border-mintglow"
          >
            <ZoomOut className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setExploded((e) => !e)}
            className={`shrink-0 whitespace-nowrap inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[6px] border text-[11px] font-mono uppercase tracking-wider transition-colors ${
              exploded
                ? 'border-mintglow bg-tealforge/25 text-mintglow'
                : 'border-white/15 text-white/75 hover:text-white hover:border-white/30'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>{exploded ? 'Assembled' : 'Explode'}</span>
          </button>
          <button
            type="button"
            onClick={() => setWireframe((w) => !w)}
            className={`shrink-0 whitespace-nowrap inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[6px] border text-[11px] font-mono uppercase tracking-wider transition-colors ${
              wireframe
                ? 'border-mintglow bg-tealforge/25 text-mintglow'
                : 'border-white/15 text-white/75 hover:text-white hover:border-white/30'
            }`}
          >
            <Grid className="w-3.5 h-3.5" />
            <span>{wireframe ? 'Solid' : 'Wireframe'}</span>
          </button>
        </div>
      </div>

      {/* 3D Canvas + Spatial Callout Pins */}
      <div className="relative h-[290px] sm:h-[340px] lg:h-[360px] w-full">
        {webglError ? (
          <div className="h-full w-full flex flex-col items-center justify-center p-6 text-center">
            <img
              src="/images/3.jpg"
              alt="Precision machined V-belt pulley"
              className="h-44 w-44 object-cover rounded-[6px] border border-white/15 mb-3"
            />
            <p className="font-mono text-xs text-white/75">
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

        {/* Interactive Spatial Callout Hotspots (like Spatial UI reference) */}
        {activeMeta.pins.map((pin, idx) => (
          <button
            key={pin.label}
            type="button"
            onClick={() => setActivePin(idx)}
            style={{ left: pin.x, top: pin.y }}
            className="absolute -translate-x-1/2 -translate-y-1/2 group flex items-center gap-2 text-left"
          >
            <span
              className={`h-4 w-4 rounded-[4px] border-2 flex items-center justify-center transition-colors ${
                activePin === idx
                  ? 'border-mintglow bg-tealforge text-white'
                  : 'border-white/70 bg-black/50 text-white'
              }`}
            >
              <span className="h-1.5 w-1.5 bg-white inline-block" />
            </span>
            {activePin === idx && (
              <span className="hidden sm:inline-block px-2.5 py-1.5 rounded-[6px] bg-black/75 backdrop-blur-md border border-white/20 text-[10px] font-mono whitespace-nowrap">
                <span className="text-mintglow block">{pin.label}</span>
                <span className="text-white font-semibold">{pin.value}</span>
              </span>
            )}
          </button>
        ))}

        <div className="pointer-events-none absolute bottom-3 left-3 right-3 flex items-center justify-between gap-2 text-[10px] font-mono text-white/75">
          <span className="inline-flex items-center gap-1.5 bg-black/55 backdrop-blur-md px-2.5 py-1 rounded-[6px] border border-white/10">
            <RotateCw className="w-3 h-3 text-mintglow" />
            Drag 360 deg
          </span>
          <span className="bg-black/55 backdrop-blur-md px-2.5 py-1 rounded-[6px] border border-white/10 tabular-nums">
            {activeMeta.spec}
          </span>
        </div>
      </div>

      {/* Part Switcher */}
      <div className="grid grid-cols-3 border-t border-white/10 bg-black/25 divide-x divide-white/10">
        {MODELS.map((model) => {
          const selected = model.id === activeModel;
          return (
            <button
              key={model.id}
              type="button"
              onClick={() => setActiveModel(model.id)}
              className={`px-3 py-2.5 text-left transition-colors ${
                selected
                  ? 'bg-tealforge/25 text-white border-b-2 border-b-mintglow'
                  : 'text-white/60 hover:text-white hover:bg-white/[0.04]'
              }`}
            >
              <span className="font-mono text-[10px] text-mintglow block">{model.code}</span>
              <span className="text-xs font-semibold block truncate mt-0.5 sm:hidden">
                {model.shortName}
              </span>
              <span className="hidden sm:block text-xs font-semibold truncate mt-0.5">
                {model.name}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
