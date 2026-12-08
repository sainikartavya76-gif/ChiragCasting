import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { ArrowUpRight, MoveHorizontal } from 'lucide-react';
import type { Product } from '../types';

interface ProductWaveHero3DProps {
  products: Product[];
  onSelectProduct: (product: Product) => void;
}

export function ProductWaveHero3D({ products, onSelectProduct }: ProductWaveHero3DProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [hoveredProduct, setHoveredProduct] = useState<Product | null>(null);
  const [webglFailed, setWebglFailed] = useState(false);

  const displayProducts = products.slice(0, 14);

  useEffect(() => {
    const container = containerRef.current;
    if (!container || displayProducts.length === 0) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglFailed(true);
      return;
    }

    const width = container.clientWidth || 1200;
    const height = container.clientHeight || 360;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;

    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const isNarrow = width < 768;
    const camera = new THREE.PerspectiveCamera(isNarrow ? 44 : 26, width / height, 0.1, 100);
    camera.position.set(0, 1.35, isNarrow ? 9.6 : 8.2);
    camera.lookAt(0, -0.05, 0);

    // Cool aerospace studio lighting
    const hemi = new THREE.HemisphereLight(0xeef6ff, 0x0b1018, 1.45);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(0xffffff, 2.1);
    keyLight.position.set(-4, 6, 7);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x38bdf8, 1.5);
    rimLight.position.set(6, 3, -3);
    scene.add(rimLight);

    const loader = new THREE.TextureLoader();
    const plateGeo = new THREE.BoxGeometry(1.18, 1.42, 0.12);

    const frameMat = new THREE.MeshStandardMaterial({
      color: 0x161f2e,
      metalness: 0.85,
      roughness: 0.28,
    });
    const edgeMat = new THREE.MeshStandardMaterial({
      color: 0x94a3b8,
      metalness: 0.9,
      roughness: 0.22,
    });

    interface PlateEntry {
      group: THREE.Group;
      mesh: THREE.Mesh;
      product: Product;
      y: number;
      vy: number;
      z: number;
      vz: number;
      baseX: number;
      baseZ: number;
      baseRotY: number;
      delay: number;
    }

    const entries: PlateEntry[] = [];
    const total = displayProducts.length;
    const textures: THREE.Texture[] = [];
    const faceMats: THREE.Material[] = [frameMat, frameMat, edgeMat, frameMat];

    displayProducts.forEach((product, i) => {
      const t = total > 1 ? i / (total - 1) - 0.5 : 0;
      const baseX = t * (isNarrow ? 9.2 : 11.4);
      const baseZ = -Math.abs(t) * 1.65 + (i % 2 === 0 ? 0.15 : -0.15);
      const baseRotY = -t * 0.42;

      const tex = loader.load(product.image_url);
      tex.colorSpace = THREE.SRGBColorSpace;
      textures.push(tex);

      const frontMat = new THREE.MeshStandardMaterial({
        map: tex,
        roughness: 0.32,
        metalness: 0.08,
      });
      const backMat = frameMat;
      faceMats.push(frontMat);

      const materials = [edgeMat, edgeMat, edgeMat, frameMat, frontMat, backMat];
      const mesh = new THREE.Mesh(plateGeo, materials);
      mesh.position.y = -2.2;

      const group = new THREE.Group();
      group.position.set(baseX, -0.15, baseZ);
      group.rotation.y = baseRotY;
      group.add(mesh);
      scene.add(group);

      entries.push({
        group,
        mesh,
        product,
        y: -2.2,
        vy: 0,
        z: 0,
        vz: 0,
        baseX,
        baseZ,
        baseRotY,
        delay: 0.08 + (total - i) * 0.03,
      });
    });

    const pointer = new THREE.Vector2(-9999, -9999);
    const ndcPointer = new THREE.Vector2(-99, -99);
    let pointerInside = false;
    let activeHoverIndex = -1;
    let panOffset = 0;
    let targetPan = 0;

    const canvas = renderer.domElement;
    const raycaster = new THREE.Raycaster();

    const onPointerMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      pointer.x = e.clientX - rect.left;
      pointer.y = e.clientY - rect.top;
      ndcPointer.x = (pointer.x / rect.width) * 2 - 1;
      ndcPointer.y = -(pointer.y / rect.height) * 2 + 1;
      pointerInside = true;
      targetPan = ((pointer.x / rect.width) - 0.5) * (isNarrow ? 1.8 : 1.35);

      raycaster.setFromCamera(ndcPointer, camera);
      const hits = raycaster.intersectObjects(entries.map((en) => en.mesh));
      if (hits.length > 0) {
        const idx = entries.findIndex((en) => en.mesh === hits[0].object);
        if (idx !== activeHoverIndex) {
          activeHoverIndex = idx;
          setHoveredProduct(idx >= 0 ? entries[idx].product : null);
        }
        canvas.style.cursor = 'pointer';
      } else {
        if (activeHoverIndex !== -1) {
          activeHoverIndex = -1;
          setHoveredProduct(null);
        }
        canvas.style.cursor = 'default';
      }
    };

    const onPointerLeave = () => {
      pointerInside = false;
      activeHoverIndex = -1;
      targetPan = 0;
      setHoveredProduct(null);
      canvas.style.cursor = 'default';
    };

    const onClick = (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect();
      const clickNdc = new THREE.Vector2(
        ((e.clientX - rect.left) / rect.width) * 2 - 1,
        -((e.clientY - rect.top) / rect.height) * 2 + 1
      );
      raycaster.setFromCamera(clickNdc, camera);
      const hits = raycaster.intersectObjects(entries.map((en) => en.mesh));
      if (hits.length > 0) {
        const hitEntry = entries.find((en) => en.mesh === hits[0].object);
        if (hitEntry) onSelectProduct(hitEntry.product);
      }
    };

    canvas.addEventListener('pointermove', onPointerMove);
    canvas.addEventListener('pointerleave', onPointerLeave);
    canvas.addEventListener('click', onClick);

    let resizeRaf = 0;
    const onResize = () => {
      cancelAnimationFrame(resizeRaf);
      resizeRaf = requestAnimationFrame(() => {
        if (!container) return;
        const w = container.clientWidth;
        const h = container.clientHeight;
        if (!w || !h) return;
        const narrow = w < 768;
        camera.fov = narrow ? 44 : 26;
        camera.aspect = w / h;
        camera.position.z = narrow ? 9.6 : 8.2;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
      });
    };

    const ro = new ResizeObserver(onResize);
    ro.observe(container);

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const clock = new THREE.Clock();
    const projVec = new THREE.Vector3();
    let rafId = 0;

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      const dt = Math.min(clock.getDelta(), 0.05);
      const elapsed = clock.elapsedTime;
      const w = container.clientWidth || 1200;
      const h = container.clientHeight || 360;
      const influenceRadius = Math.max(w, h) * 0.14;

      panOffset += (targetPan - panOffset) * 0.08;
      camera.position.x = panOffset;
      camera.lookAt(panOffset * 0.35, -0.05, 0);

      for (let i = 0; i < entries.length; i++) {
        const entry = entries[i];
        let targetY = prefersReducedMotion || elapsed > entry.delay ? 0 : -2.2;
        let targetZ = 0;

        if (pointerInside && !prefersReducedMotion) {
          projVec.set(0, 0.1, 0).applyMatrix4(entry.mesh.matrixWorld).project(camera);
          const sx = (projVec.x * 0.5 + 0.5) * w;
          const sy = (-projVec.y * 0.5 + 0.5) * h;
          const dx = sx - pointer.x;
          const dy = (sy - pointer.y) * 0.6;
          const distSq = dx * dx + dy * dy;
          const influence = Math.exp(-distSq / (influenceRadius * influenceRadius));
          targetY += 0.68 * influence;
          targetZ += 0.42 * influence;
        }

        if (prefersReducedMotion) {
          entry.y = 0;
          entry.z = 0;
        } else {
          const K = 72;
          const C = 13;
          const sub = 4;
          const step = dt / sub;
          for (let s = 0; s < sub; s++) {
            const ay = (targetY - entry.y) * K - entry.vy * C;
            entry.vy += ay * step;
            entry.y += entry.vy * step;

            const az = (targetZ - entry.z) * K - entry.vz * C;
            entry.vz += az * step;
            entry.z += entry.vz * step;
          }
        }

        entry.mesh.position.y = entry.y;
        entry.mesh.position.z = entry.z;
        entry.mesh.rotation.x = -entry.vy * 0.012;
      }

      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(rafId);
      cancelAnimationFrame(resizeRaf);
      ro.disconnect();
      canvas.removeEventListener('pointermove', onPointerMove);
      canvas.removeEventListener('pointerleave', onPointerLeave);
      canvas.removeEventListener('click', onClick);
      plateGeo.dispose();
      textures.forEach((t) => t.dispose());
      faceMats.forEach((m) => m.dispose());
      renderer.dispose();
    };
  }, [displayProducts, onSelectProduct]);

  if (webglFailed) {
    return (
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3 py-6">
        {displayProducts.map((p) => (
          <button
            key={p.id}
            type="button"
            onClick={() => onSelectProduct(p)}
            className="aspect-[4/5] rounded-[4px] overflow-hidden border border-chromeline bg-steelpanel hover:border-laser transition-colors"
          >
            <img src={p.image_url} alt={p.name} className="w-full h-full object-cover" />
          </button>
        ))}
      </div>
    );
  }

  return (
    <div className="relative w-full">
      <div
        ref={containerRef}
        className="w-full h-[260px] sm:h-[320px] lg:h-[360px]"
        aria-label="Interactive 3D showcase of Chirag Casting products"
      />

      {/* Active 3D Plate Telemetry Bar */}
      <div className="mx-auto max-w-2xl px-4 mt-1 flex items-center justify-between gap-3 rounded-[4px] border border-chromeline bg-steelpanel/90 backdrop-blur-md px-4 py-2.5 text-xs font-mono">
        {hoveredProduct ? (
          <>
            <div className="flex items-center gap-2.5 min-w-0">
              <span className="h-2 w-2 bg-laser shrink-0" />
              <span className="text-white font-semibold truncate">{hoveredProduct.name}</span>
              <span className="hidden sm:inline text-laser/85 shrink-0">
                [{hoveredProduct.material}]
              </span>
            </div>
            <button
              type="button"
              onClick={() => onSelectProduct(hoveredProduct)}
              className="shrink-0 inline-flex items-center gap-1 text-laser hover:underline"
            >
              <span>Inspect</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </>
        ) : (
          <div className="w-full flex items-center justify-between text-white/60">
            <span className="inline-flex items-center gap-2">
              <MoveHorizontal className="w-3.5 h-3.5 text-laser" />
              <span>Move across the 14 3D casting plates &amp; click any part to inspect</span>
            </span>
            <span className="hidden sm:inline text-white/40">3D WEBGL</span>
          </div>
        )}
      </div>
    </div>
  );
}
