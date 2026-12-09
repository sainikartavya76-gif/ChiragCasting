import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { Box, ChevronLeft, ChevronRight, Grid, Layers, List, RotateCw, ZoomIn, ZoomOut } from 'lucide-react';
import { DEFAULT_PRODUCTS } from '../data/catalog';
import { buildCadAssemblyByProduct } from '../lib/cadModels';
import type { Product } from '../types';

interface Foundry3DShowcaseProps {
  products?: Product[];
  selectedProductId?: string;
  onSelectProductId?: (id: string) => void;
  compact?: boolean;
}

function createProceduralTexture(kind: 'cast' | 'machined'): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    if (kind === 'cast') {
      ctx.fillStyle = '#808080';
      ctx.fillRect(0, 0, 256, 256);
      for (let i = 0; i < 4500; i++) {
        const x = Math.random() * 256;
        const y = Math.random() * 256;
        const v = Math.floor(95 + Math.random() * 75);
        ctx.fillStyle = `rgb(${v},${v},${v})`;
        ctx.fillRect(x, y, 2, 2);
      }
    } else {
      ctx.fillStyle = '#a8a8a8';
      ctx.fillRect(0, 0, 256, 256);
      for (let y = 0; y < 256; y++) {
        const v = Math.floor(148 + Math.sin(y * 0.8) * 14 + (Math.random() - 0.5) * 18);
        ctx.fillStyle = `rgb(${v},${v},${v})`;
        ctx.fillRect(0, y, 256, 1);
      }
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 3);
  return tex;
}

export function Foundry3DShowcase({
  products = DEFAULT_PRODUCTS,
  selectedProductId,
  onSelectProductId,
  compact = false,
}: Foundry3DShowcaseProps) {
  const list = products.filter((p) => p.is_active);
  const safeList = list.length > 0 ? list : DEFAULT_PRODUCTS;

  const [internalId, setInternalId] = useState<string>(safeList[0]?.id || 'cc-01');
  const activeId = selectedProductId || internalId;

  const activeIndex = Math.max(
    0,
    safeList.findIndex((p) => p.id === activeId || p.name === activeId)
  );
  const activeProduct = safeList[activeIndex] || safeList[0];

  const mountRef = useRef<HTMLDivElement | null>(null);
  const btnRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const [wireframe, setWireframe] = useState(false);
  const [exploded, setExploded] = useState(false);
  const [showAllMenu, setShowAllMenu] = useState(false);
  const [zoomDistance, setZoomDistance] = useState(4.8);
  const [webglError, setWebglError] = useState(false);

  const selectByIndex = (idx: number) => {
    const target = safeList[(idx + safeList.length) % safeList.length];
    if (!target) return;
    setInternalId(target.id);
    onSelectProductId?.(target.id);
    setShowAllMenu(false);
  };

  // Auto-scroll strip cleanly so 06..14 always stay visible when clicking Next/Prev
  useEffect(() => {
    if (compact) return;
    const el = btnRefs.current[activeIndex];
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
    }
  }, [activeIndex, compact]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container || !activeProduct) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    } catch {
      setWebglError(true);
      return;
    }

    const width = container.clientWidth || 480;
    const height = container.clientHeight || (compact ? 280 : 370);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const pmrem = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envTarget = pmrem.fromScene(roomEnv, 0.04);
    roomEnv.dispose();

    const scene = new THREE.Scene();
    scene.environment = envTarget.texture;
    scene.environmentIntensity = 1.05;

    const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 100);
    camera.position.set(0.42, 0.65, zoomDistance);
    camera.lookAt(0, -0.05, 0);

    const keyLight = new THREE.DirectionalLight(0xffffff, 2.4);
    keyLight.position.set(4.5, 7.5, 5.5);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.bias = -0.0005;
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0xf1f5f9, 1.3);
    fillLight.position.set(-5, 3, 4);
    scene.add(fillLight);

    const rimLight = new THREE.DirectionalLight(0xe2e8f0, 1.1);
    rimLight.position.set(-2.5, -1.5, -4);
    scene.add(rimLight);

    const castTex = createProceduralTexture('cast');
    const brushedTex = createProceduralTexture('machined');

    // Genuine raw sand-cast iron + lathe-turned bright steel + dark oxide steel fasteners
    const castMat = new THREE.MeshPhysicalMaterial({
      color: 0x323740,
      metalness: 0.74,
      roughness: 0.56,
      clearcoat: 0.12,
      clearcoatRoughness: 0.45,
      envMapIntensity: 1.2,
      bumpMap: castTex,
      bumpScale: 0.036,
      roughnessMap: castTex,
      side: THREE.DoubleSide,
    });
    const machinedMat = new THREE.MeshPhysicalMaterial({
      color: 0xe2e7ee,
      metalness: 0.96,
      roughness: 0.15,
      clearcoat: 0.5,
      clearcoatRoughness: 0.12,
      envMapIntensity: 1.5,
      bumpMap: brushedTex,
      bumpScale: 0.014,
      roughnessMap: brushedTex,
      side: THREE.DoubleSide,
    });
    const accentMat = new THREE.MeshPhysicalMaterial({
      color: 0x1b2027,
      metalness: 0.88,
      roughness: 0.25,
      clearcoat: 0.35,
      clearcoatRoughness: 0.2,
      envMapIntensity: 1.3,
      bumpMap: brushedTex,
      bumpScale: 0.01,
      side: THREE.DoubleSide,
    });
    const wireMat = new THREE.MeshBasicMaterial({
      color: 0x0f172a,
      wireframe: true,
      transparent: true,
      opacity: 0.55,
    });

    const assembly = buildCadAssemblyByProduct(
      `${activeProduct.id} ${activeProduct.name}`,
      { cast: castMat, machined: machinedMat, accent: accentMat, wire: wireMat },
      wireframe,
      exploded
    );

    assembly.traverse((obj) => {
      if (obj instanceof THREE.Mesh) {
        obj.castShadow = true;
        obj.receiveShadow = true;
      }
    });

    assembly.rotation.x = 0.26;
    assembly.rotation.y = -0.45;
    scene.add(assembly);

    // Contact shadow receiver plane so the part feels heavy and grounded
    const shadowFloorGeo = new THREE.PlaneGeometry(8, 8);
    const shadowFloorMat = new THREE.ShadowMaterial({ opacity: 0.22 });
    const shadowFloor = new THREE.Mesh(shadowFloorGeo, shadowFloorMat);
    shadowFloor.rotation.x = -Math.PI / 2;
    shadowFloor.position.y = -1.68;
    shadowFloor.receiveShadow = true;
    scene.add(shadowFloor);

    const gridRingGeo = new THREE.RingGeometry(1.76, 1.79, 72);
    const gridRingMat = new THREE.MeshBasicMaterial({
      color: 0x0f172a,
      transparent: true,
      opacity: 0.18,
      side: THREE.DoubleSide,
    });
    const gridRing = new THREE.Mesh(gridRingGeo, gridRingMat);
    gridRing.rotation.x = Math.PI / 2;
    gridRing.position.y = -1.67;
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
    let isVisible = true;
    let renderedInitial = false;

    const io = new IntersectionObserver(
      (entries) => {
        isVisible = Boolean(entries[0]?.isIntersecting);
      },
      { threshold: 0.05 }
    );
    io.observe(container);

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      if (!isVisible && renderedInitial) return;
      renderedInitial = true;
      if (!isDragging && !prefersReducedMotion) {
        assembly.rotation.y += velY;
      }
      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(rafId);
      cancelAnimationFrame(resizeRaf);
      io.disconnect();
      ro.disconnect();
      canvas.removeEventListener('pointerdown', onPointerDown);
      canvas.removeEventListener('pointermove', onPointerMove);
      canvas.removeEventListener('pointerup', onPointerUp);
      canvas.removeEventListener('pointercancel', onPointerUp);
      scene.traverse((obj) => {
        if (obj instanceof THREE.Mesh) obj.geometry.dispose();
      });
      castTex.dispose();
      brushedTex.dispose();
      castMat.dispose();
      machinedMat.dispose();
      accentMat.dispose();
      wireMat.dispose();
      gridRingMat.dispose();
      shadowFloorMat.dispose();
      envTarget.dispose();
      pmrem.dispose();
      renderer.dispose();
    };
  }, [activeProduct, wireframe, exploded, zoomDistance, compact]);

  return (
    <div className="w-full min-w-0 rounded-[14px] white-glass-strong text-ink overflow-hidden relative">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 border-b border-stone/70 bg-white/50">
        <div className="flex items-center gap-2 min-w-0">
          <Box className="w-4 h-4 text-cobalt shrink-0" />
          <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-ink font-semibold truncate">
            {String(activeIndex + 1).padStart(2, '0')} | {activeProduct.name}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {!compact && (
            <button
              type="button"
              onClick={() => setShowAllMenu((s) => !s)}
              className={`shrink-0 whitespace-nowrap inline-flex items-center gap-1 px-2.5 py-1 rounded-[6px] border text-[11px] font-mono uppercase tracking-wider transition-colors ${
                showAllMenu
                  ? 'border-cobalt bg-cobalt text-white'
                  : 'border-stone bg-white/80 text-ink/80 hover:border-cobalt hover:text-cobalt'
              }`}
            >
              <List className="w-3.5 h-3.5" />
              <span>All Parts</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => setZoomDistance((z) => Math.max(3.5, +(z - 0.5).toFixed(1)))}
            aria-label="Zoom in 3D model"
            className="p-1.5 rounded-[6px] border border-stone bg-white/80 text-ink/80 hover:text-cobalt hover:border-cobalt"
          >
            <ZoomIn className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setZoomDistance((z) => Math.min(6.4, +(z + 0.5).toFixed(1)))}
            aria-label="Zoom out 3D model"
            className="p-1.5 rounded-[6px] border border-stone bg-white/80 text-ink/80 hover:text-cobalt hover:border-cobalt"
          >
            <ZoomOut className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setExploded((e) => !e)}
            className={`shrink-0 whitespace-nowrap inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[6px] border text-[11px] font-mono uppercase tracking-wider transition-colors ${
              exploded
                ? 'border-cobalt bg-cobalt text-white'
                : 'border-stone bg-white/80 text-ink/80 hover:border-cobalt hover:text-cobalt'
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
                ? 'border-cobalt bg-cobalt text-white'
                : 'border-stone bg-white/80 text-ink/80 hover:border-cobalt hover:text-cobalt'
            }`}
          >
            <Grid className="w-3.5 h-3.5" />
            <span>{wireframe ? 'Solid' : 'Wireframe'}</span>
          </button>
        </div>
      </div>

      {/* Quick All-14 Overlay Drawer when toggled */}
      {showAllMenu && !compact && (
        <div className="p-3 bg-white/95 border-b border-stone grid grid-cols-1 sm:grid-cols-2 gap-1.5 max-h-60 overflow-y-auto">
          {safeList.map((item, idx) => (
            <button
              key={item.id}
              type="button"
              onClick={() => selectByIndex(idx)}
              className={`px-3 py-2 rounded-[6px] text-left text-xs flex items-center gap-2 border transition-colors ${
                item.id === activeProduct.id
                  ? 'border-cobalt bg-cobalt text-white'
                  : 'border-stone bg-alabaster/70 text-ink hover:border-cobalt'
              }`}
            >
              <span
                className={`font-mono text-[10px] ${
                  item.id === activeProduct.id ? 'text-white/80' : 'text-cobalt'
                }`}
              >
                {String(idx + 1).padStart(2, '0')}
              </span>
              <span className="truncate font-medium">{item.name}</span>
            </button>
          ))}
        </div>
      )}

      {/* 3D Canvas | translucent pearl-silver frosted inspection chamber */}
      <div
        className={`relative w-full m-0 ${compact ? 'h-[280px] sm:h-[340px]' : 'h-[300px] sm:h-[360px] lg:h-[390px]'}`}
        style={{
          background:
            'radial-gradient(circle at 50% 42%, rgba(255,255,255,0.82) 0%, rgba(226,232,240,0.48) 65%, rgba(203,213,225,0.62) 100%)',
        }}
      >
        {webglError ? (
          <div className="h-full w-full flex flex-col items-center justify-center p-6 text-center text-white">
            <img
              src={activeProduct.image_url}
              alt={activeProduct.name}
              className="h-44 w-44 object-cover rounded-[8px] border border-white/15 mb-3"
            />
            <p className="font-mono text-xs text-white/80">
              {activeProduct.name} | {activeProduct.material}
            </p>
          </div>
        ) : (
          <div
            ref={mountRef}
            className="h-full w-full cursor-grab active:cursor-grabbing"
            aria-label={`Interactive 3D CAD model of ${activeProduct.name}`}
          />
        )}

        <div className="pointer-events-none absolute bottom-3 left-3 right-3 flex items-center justify-between gap-2 text-[10px] font-mono text-ink">
          <span className="inline-flex items-center gap-1.5 bg-white/85 backdrop-blur-md px-2.5 py-1 rounded-[6px] border border-white shadow-sm">
            <RotateCw className="w-3 h-3 text-cobalt" />
            Drag 360 deg
          </span>
          <span className="bg-white/85 backdrop-blur-md px-2.5 py-1 rounded-[6px] border border-white shadow-sm tabular-nums truncate">
            {activeProduct.specs || activeProduct.material}
          </span>
        </div>
      </div>

      {/* All 14 Products Auto-Scrolling CAD Strip */}
      {!compact && (
        <div className="w-full min-w-0 border-t border-stone/70 bg-white/55 px-3 py-2.5 flex items-center gap-2">
          <button
            type="button"
            onClick={() => selectByIndex(activeIndex - 1)}
            aria-label="Previous 3D CAD part"
            className="shrink-0 p-2 rounded-[6px] border border-stone bg-white/85 text-ink hover:text-cobalt hover:border-cobalt"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>

          <div className="flex-1 min-w-0 flex gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
            {safeList.map((item, idx) => {
              const selected = item.id === activeProduct.id;
              return (
                <button
                  key={item.id}
                  ref={(el) => {
                    btnRefs.current[idx] = el;
                  }}
                  type="button"
                  onClick={() => selectByIndex(idx)}
                  className={`shrink-0 px-2.5 py-1.5 rounded-[6px] border text-left transition-colors ${
                    selected
                      ? 'bg-cobalt border-cobalt text-white shadow-sm'
                      : 'bg-white/75 border-stone text-ink/80 hover:text-cobalt hover:border-cobalt'
                  }`}
                >
                  <span
                    className={`font-mono text-[9px] mr-1.5 ${
                      selected ? 'text-white/80' : 'text-cobalt'
                    }`}
                  >
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                  <span className="text-[11px] font-medium whitespace-nowrap">{item.name}</span>
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => selectByIndex(activeIndex + 1)}
            aria-label="Next 3D CAD part"
            className="shrink-0 p-2 rounded-[6px] border border-stone bg-white/85 text-ink hover:text-cobalt hover:border-cobalt"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      )}
    </div>
  );
}
