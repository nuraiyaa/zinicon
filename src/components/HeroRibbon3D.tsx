"use client";

import React, { useEffect, useRef } from "react";
import * as THREE from "three";

function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

/**
 * Exact yourcreative.com.au-style sequential 3-color 3D sculptural ribbon relay:
 * - 3 plush rounded-cap 3D tubes animate one after another in an infinite baton-pass loop.
 * - Tube 1 enters from Top-Left, sweeps across the Hero in a 3D S-curve, and exits into Bottom-Right.
 * - Immediately from Bottom-Right, Tube 2 (Color 2) emerges, sweeps across to Bottom-Left, and exits.
 * - Immediately from Bottom-Left, Tube 3 (Color 3) emerges, arches across the Hero, and exits back into Top-Left.
 */
export function HeroRibbon3D() {
  const mountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = container.clientWidth || 1280;
    const height = container.clientHeight || 800;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 100);
    camera.position.set(0, 0, 14.5);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: "high-performance",
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    renderer.setClearColor(0x000000, 0);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;
    container.appendChild(renderer.domElement);

    // Soft studio lighting matching yourcreative.com.au's plush satin-clay look
    const hemi = new THREE.HemisphereLight(0xfffaf5, 0xe8dcd4, 1.5);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(0xffffff, 1.35);
    keyLight.position.set(6, 9, 10);
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0xfff3eb, 0.85);
    fillLight.position.set(-8, -4, 8);
    scene.add(fillLight);

    const rimLight = new THREE.PointLight(0xffffff, 1.1, 32);
    rimLight.position.set(0, 5, -6);
    scene.add(rimLight);

    // 3 connected off-screen anchor points forming a closed relay triangle around the Hero
    const A = new THREE.Vector3(-12.2, 5.6, -1.0);  // Top-Left
    const B = new THREE.Vector3(12.2, -4.4, -0.6);  // Bottom-Right
    const C = new THREE.Vector3(-12.2, -4.8, -1.2); // Bottom-Left

    // 3 distinct smooth 3D S-curves where each tube starts from the exact exit edge of the previous one
    const basePaths: THREE.CatmullRomCurve3[] = [
      // Relay 1: Top-Left (A) -> swoops down-left, curves up-center -> exits Bottom-Right (B)
      new THREE.CatmullRomCurve3([
        A.clone(),
        new THREE.Vector3(-6.2, 2.6, 1.4),
        new THREE.Vector3(-2.6, -2.0, 2.2),
        new THREE.Vector3(2.8, 1.8, 1.2),
        new THREE.Vector3(7.4, -1.6, 0.8),
        B.clone(),
      ]),
      // Relay 2: Bottom-Right (B) -> rises through center-right, arches over center -> exits Bottom-Left (C)
      new THREE.CatmullRomCurve3([
        B.clone(),
        new THREE.Vector3(6.8, 1.2, 1.6),
        new THREE.Vector3(2.0, 3.0, 2.0),
        new THREE.Vector3(-2.8, -0.8, 1.4),
        new THREE.Vector3(-7.2, -2.6, 0.4),
        C.clone(),
      ]),
      // Relay 3: Bottom-Left (C) -> sweeps diagonally up-center, loops right-top -> exits Top-Left (A)
      new THREE.CatmullRomCurve3([
        C.clone(),
        new THREE.Vector3(-6.4, -0.6, 1.5),
        new THREE.Vector3(-0.8, 2.6, 2.2),
        new THREE.Vector3(4.6, 0.4, 1.1),
        new THREE.Vector3(-1.4, 4.2, -0.2),
        A.clone(),
      ]),
    ];

    // 3 harmonious plush satin-clay colors in Zinicon's warm architectural world
    const relayColors = [
      0xe09876, // 1: Warm Terracotta-Peach
      0x7c3a1d, // 2: Rich Satin Zinicon Brown
      0xcfc2b6, // 3: Luminous Warm Sand-Stone
    ];

    const TUBE_RADIUS = 1.32;
    const capGeo = new THREE.SphereGeometry(TUBE_RADIUS, 28, 28);

    interface RelayRibbon {
      curve: THREE.CatmullRomCurve3;
      material: THREE.MeshPhysicalMaterial;
      mesh: THREE.Mesh;
      startCap: THREE.Mesh;
      endCap: THREE.Mesh;
    }

    const ribbons: RelayRibbon[] = basePaths.map((curve, idx) => {
      const material = new THREE.MeshPhysicalMaterial({
        color: new THREE.Color(relayColors[idx]),
        emissive: new THREE.Color(relayColors[idx]),
        emissiveIntensity: 0.06,
        metalness: 0.02,
        roughness: 0.34,
        clearcoat: 0.45,
        clearcoatRoughness: 0.26,
        sheen: 0.85,
        sheenRoughness: 0.55,
        sheenColor: new THREE.Color(0xfff5ed),
      });

      const emptyGeo = new THREE.BufferGeometry();
      const mesh = new THREE.Mesh(emptyGeo, material);
      const startCap = new THREE.Mesh(capGeo, material);
      const endCap = new THREE.Mesh(capGeo, material);

      mesh.visible = false;
      startCap.visible = false;
      endCap.visible = false;

      scene.add(mesh);
      scene.add(startCap);
      scene.add(endCap);

      return { curve, material, mesh, startCap, endCap };
    });

    // Helper: extract sub-curve between [uStart, uEnd] with gentle live organic breathing
    const buildSubCurve = (
      base: THREE.CatmullRomCurve3,
      uStart: number,
      uEnd: number,
      elapsed: number,
      idx: number
    ) => {
      const samples = 28;
      const pts: THREE.Vector3[] = [];
      for (let i = 0; i <= samples; i++) {
        const u = uStart + (uEnd - uStart) * (i / samples);
        const p = base.getPointAt(clamp(u, 0, 1));
        // Subtle living breath only in the middle of the path (0 at entry/exit anchors)
        const env = Math.sin(u * Math.PI);
        p.y += Math.sin(elapsed * 0.9 + u * 4.2 + idx * 2.1) * 0.32 * env;
        p.z += Math.cos(elapsed * 0.7 + u * 3.5 + idx * 1.7) * 0.28 * env;
        pts.push(p);
      }
      return new THREE.CatmullRomCurve3(pts);
    };

    let pointerX = 0;
    let pointerY = 0;
    const onPointerMove = (e: PointerEvent) => {
      pointerX = (e.clientX / window.innerWidth - 0.5) * 0.45;
      pointerY = (e.clientY / window.innerHeight - 0.5) * 0.35;
    };
    window.addEventListener("pointermove", onPointerMove, { passive: true });

    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const w = entry.contentRect.width;
        const h = entry.contentRect.height;
        if (w > 0 && h > 0) {
          camera.aspect = w / h;
          camera.updateProjectionMatrix();
          renderer.setSize(w, h);
        }
      }
    });
    resizeObserver.observe(container);

    // Timing: each color's leg spans 4.4s; total 3-color loop = 13.2s
    // Active window per ribbon = 5.4s so incoming ribbon emerges right as outgoing ribbon hides at the same edge!
    const LEG_DURATION = 4.4;
    const ACTIVE_WINDOW = 5.4;
    const TOTAL_CYCLE = LEG_DURATION * ribbons.length;

    const clock = new THREE.Clock();
    // Start slightly into leg 0 so a ribbon is immediately sweeping across on first paint
    const START_OFFSET = 1.35;
    let frameId = 0;

    const animate = () => {
      if (!document.hidden) {
        const elapsed = clock.getElapsedTime() + START_OFFSET;

        ribbons.forEach((ribbon, idx) => {
          // Local elapsed time since this ribbon's turn began (wrapping cleanly across cycle)
          const rawLocal = (elapsed - idx * LEG_DURATION) % TOTAL_CYCLE;
          const localTime = rawLocal < 0 ? rawLocal + TOTAL_CYCLE : rawLocal;

          if (localTime >= 0 && localTime <= ACTIVE_WINDOW) {
            const p = localTime / ACTIVE_WINDOW; // 0 -> 1
            // Head sweeps across first (0 -> 0.56), tail chases smoothly behind (0.34 -> 1.0)
            const head = easeInOutCubic(clamp(p / 0.56, 0, 1));
            const tail = easeInOutCubic(clamp((p - 0.34) / 0.66, 0, 1));

            if (head - tail > 0.015) {
              const subCurve = buildSubCurve(ribbon.curve, tail, head, elapsed, idx);
              const tubularSegments = Math.max(18, Math.round((head - tail) * 84));
              const nextGeo = new THREE.TubeGeometry(
                subCurve,
                tubularSegments,
                TUBE_RADIUS,
                28,
                false
              );
              ribbon.mesh.geometry.dispose();
              ribbon.mesh.geometry = nextGeo;

              ribbon.startCap.position.copy(subCurve.getPoint(0));
              ribbon.endCap.position.copy(subCurve.getPoint(1));

              ribbon.mesh.visible = true;
              ribbon.startCap.visible = true;
              ribbon.endCap.visible = true;
            } else {
              ribbon.mesh.visible = false;
              ribbon.startCap.visible = false;
              ribbon.endCap.visible = false;
            }
          } else {
            ribbon.mesh.visible = false;
            ribbon.startCap.visible = false;
            ribbon.endCap.visible = false;
          }
        });

        camera.position.x += (pointerX * 1.3 - camera.position.x) * 0.035;
        camera.position.y += (-pointerY * 1.0 - camera.position.y) * 0.035;
        camera.lookAt(0, 0, 0);

        renderer.render(scene, camera);
      }

      frameId = requestAnimationFrame(animate);
    };

    animate();

    return () => {
      cancelAnimationFrame(frameId);
      window.removeEventListener("pointermove", onPointerMove);
      resizeObserver.disconnect();
      capGeo.dispose();
      ribbons.forEach((r) => {
        r.mesh.geometry.dispose();
        r.material.dispose();
      });
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div
      ref={mountRef}
      className="pointer-events-none absolute inset-0 z-[1] h-[110%] w-full overflow-hidden"
      aria-hidden="true"
    />
  );
}
