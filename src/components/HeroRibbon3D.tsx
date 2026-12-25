"use client";

import React, { useEffect, useRef } from "react";
import * as THREE from "three";

/**
 * Plush, soft-lit 3D organic sculptural tube with rounded end-caps,
 * matching https://yourcreative.com.au/'s looping hero 3D worm/ribbon animation
 * (luminous soft satin-clay finish shifting gently across warm Zinicon sand, caramel & terracotta-brown tones).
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
    camera.position.set(0, 0, 13.5);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: "high-performance",
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    renderer.setClearColor(0x000000, 0);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    container.appendChild(renderer.domElement);

    // Bright, airy, soft studio lighting (gives the plush translucent-clay look from yourcreative.com.au)
    const hemi = new THREE.HemisphereLight(0xfffaf5, 0xe8d9ce, 1.45);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(0xffffff, 1.35);
    keyLight.position.set(6, 9, 10);
    scene.add(keyLight);

    const softFill = new THREE.DirectionalLight(0xfff1e6, 0.9);
    softFill.position.set(-8, -4, 8);
    scene.add(softFill);

    const rimLight = new THREE.PointLight(0xffffff, 1.2, 30);
    rimLight.position.set(2, 5, -6);
    scene.add(rimLight);

    // Plush satin-clay material (soft highlights, never harsh plastic black)
    const material = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(0xd4a386),
      emissive: new THREE.Color(0x622c14),
      emissiveIntensity: 0.08,
      metalness: 0.02,
      roughness: 0.34,
      clearcoat: 0.42,
      clearcoatRoughness: 0.28,
      sheen: 0.85,
      sheenRoughness: 0.55,
      sheenColor: new THREE.Color(0xfff4eb),
    });

    const TUBE_RADIUS = 1.42;

    // Organic looping S-curve entering from top-left, swooping down & sweeping gracefully toward center
    const buildCurve = (t: number) => {
      const pts: THREE.Vector3[] = [];
      const count = 34;
      for (let i = 0; i <= count; i++) {
        const u = i / count; // 0 (top-left entry) -> 1 (floating rounded tip)
        // Smooth organic sweeping S-path matching yourcreative.com.au's composition
        const x =
          -7.8 +
          u * 10.6 +
          Math.sin(u * Math.PI * 1.9 - t * 0.55) * 1.75 +
          Math.cos(t * 0.38) * 0.45 * u;
        const y =
          4.4 -
          u * 6.8 +
          Math.cos(u * Math.PI * 2.1 + t * 0.48) * 1.65 +
          Math.sin(u * Math.PI * 1.1 - t * 0.35) * 0.9;
        const z =
          -1.2 +
          Math.sin(u * Math.PI * 2.2 + t * 0.42) * 2.1 +
          Math.cos(u * Math.PI - t * 0.3) * 0.8;
        pts.push(new THREE.Vector3(x, y, z));
      }
      return new THREE.CatmullRomCurve3(pts);
    };

    const initialCurve = buildCurve(0);
    let tubeGeo = new THREE.TubeGeometry(initialCurve, 96, TUBE_RADIUS, 36, false);
    const tubeMesh = new THREE.Mesh(tubeGeo, material);
    scene.add(tubeMesh);

    // Spherical rounded end-caps so both ends look like a continuous inflated 3D sculpture
    const capGeo = new THREE.SphereGeometry(TUBE_RADIUS, 32, 32);
    const startCap = new THREE.Mesh(capGeo, material);
    const endCap = new THREE.Mesh(capGeo, material);
    startCap.position.copy(initialCurve.getPoint(0));
    endCap.position.copy(initialCurve.getPoint(1));
    scene.add(startCap);
    scene.add(endCap);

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

    const clock = new THREE.Clock();
    // Luminous pastel-to-warm-brown palette (matches yourcreative.com.au's soft color cycling, stayed inside Zinicon's warm brown/cream world)
    const palette = [
      new THREE.Color(0xd9a88c), // Soft warm terracotta-latte
      new THREE.Color(0xe6ccb8), // Luminous sand-cream
      new THREE.Color(0xc27b56), // Warm sienna-brown
      new THREE.Color(0xd5c7bd), // Soft stone-taupe
    ];
    const tmpColor = new THREE.Color();
    let frameId = 0;

    const animate = () => {
      if (!document.hidden) {
        const t = clock.getElapsedTime();

        const curve = buildCurve(t);
        const nextGeo = new THREE.TubeGeometry(curve, 96, TUBE_RADIUS, 36, false);
        tubeMesh.geometry.dispose();
        tubeMesh.geometry = nextGeo;
        tubeGeo = nextGeo;

        startCap.position.copy(curve.getPoint(0));
        endCap.position.copy(curve.getPoint(1));

        // Smooth continuous color shift across the 4 warm Zinicon tones
        const cycle = (t * 0.14) % palette.length;
        const idxA = Math.floor(cycle);
        const idxB = (idxA + 1) % palette.length;
        const frac = cycle - idxA;
        tmpColor.copy(palette[idxA]).lerp(palette[idxB], frac);
        material.color.copy(tmpColor);

        camera.position.x += (pointerX * 1.4 - camera.position.x) * 0.035;
        camera.position.y += (-pointerY * 1.1 - camera.position.y) * 0.035;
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
      tubeGeo.dispose();
      capGeo.dispose();
      material.dispose();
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
