"use client";

import React, { useEffect, useRef } from "react";
import * as THREE from "three";

/**
 * Procedural 3D undulating sculpted ribbon weaving behind the Hero wordmark & headline,
 * matching yourcreative.com.au's looping 3D ribbon reel in Zinicon's Brown (#622C14),
 * Warm Terracotta (#DA7E57), and Charcoal (#242222) palette over #F8F7F5.
 */
export function HeroRibbon3D() {
  const mountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = container.clientWidth || 1280;
    const height = container.clientHeight || 800;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);
    camera.position.set(0, 0, 9.5);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: "high-performance",
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    renderer.setClearColor(0x000000, 0);
    container.appendChild(renderer.domElement);

    // Warm studio lighting
    const ambient = new THREE.AmbientLight(0xffffff, 1.15);
    scene.add(ambient);

    const keyLight = new THREE.DirectionalLight(0xffffff, 1.7);
    keyLight.position.set(6, 7, 8);
    scene.add(keyLight);

    const warmFill = new THREE.PointLight(0xda7e57, 3.2, 24);
    warmFill.position.set(-5, -2, 6);
    scene.add(warmFill);

    const rimLight = new THREE.PointLight(0x622c14, 2.8, 22);
    rimLight.position.set(5, -4, 4);
    scene.add(rimLight);

    // Sculpted undulating organic tube curve
    const buildCurve = (t: number) => {
      const pts: THREE.Vector3[] = [];
      const count = 42;
      for (let i = 0; i <= count; i++) {
        const u = (i / count) * 2 - 1; // -1 to 1
        const x = u * 8.2;
        const y =
          0.55 +
          Math.sin(u * 2.8 + t * 0.75) * 1.15 +
          Math.cos(u * 4.5 - t * 0.55) * 0.42;
        const z =
          Math.cos(u * 2.4 + t * 0.65) * 1.65 +
          Math.sin(u * 3.8 + t * 0.4) * 0.45;
        pts.push(new THREE.Vector3(x, y, z));
      }
      return new THREE.CatmullRomCurve3(pts);
    };

    const material = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(0x8e4220),
      emissive: new THREE.Color(0x2a1006),
      emissiveIntensity: 0.25,
      metalness: 0.15,
      roughness: 0.24,
      clearcoat: 0.85,
      clearcoatRoughness: 0.18,
    });

    let tubeGeo = new THREE.TubeGeometry(buildCurve(0), 110, 0.78, 28, false);
    const tubeMesh = new THREE.Mesh(tubeGeo, material);
    scene.add(tubeMesh);

    // Secondary thinner dark charcoal counterpoint ribbon
    const material2 = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(0x242222),
      metalness: 0.25,
      roughness: 0.35,
      clearcoat: 0.6,
    });

    const buildCurve2 = (t: number) => {
      const pts: THREE.Vector3[] = [];
      const count = 36;
      for (let i = 0; i <= count; i++) {
        const u = (i / count) * 2 - 1;
        const x = u * 8.4;
        const y =
          0.55 +
          Math.cos(u * 2.5 - t * 0.6) * 1.05 -
          Math.sin(u * 3.9 + t * 0.5) * 0.35;
        const z =
          Math.sin(u * 2.2 - t * 0.55) * 1.4 - 0.6;
        pts.push(new THREE.Vector3(x, y, z));
      }
      return new THREE.CatmullRomCurve3(pts);
    };

    let tubeGeo2 = new THREE.TubeGeometry(buildCurve2(0), 96, 0.36, 20, false);
    const tubeMesh2 = new THREE.Mesh(tubeGeo2, material2);
    scene.add(tubeMesh2);

    let pointerX = 0;
    let pointerY = 0;
    const onPointerMove = (e: PointerEvent) => {
      pointerX = (e.clientX / window.innerWidth - 0.5) * 0.35;
      pointerY = (e.clientY / window.innerHeight - 0.5) * 0.25;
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
    const colorA = new THREE.Color(0x622c14); // Zinicon Mahogany Brown
    const colorB = new THREE.Color(0xda7e57); // Warm Terracotta Accent
    let frameId = 0;

    const animate = () => {
      if (!document.hidden) {
        const t = clock.getElapsedTime();

        // Morph primary & secondary ribbons smoothly
        const nextGeo = new THREE.TubeGeometry(buildCurve(t), 110, 0.78, 28, false);
        tubeMesh.geometry.dispose();
        tubeMesh.geometry = nextGeo;
        tubeGeo = nextGeo;

        const nextGeo2 = new THREE.TubeGeometry(buildCurve2(t), 96, 0.36, 20, false);
        tubeMesh2.geometry.dispose();
        tubeMesh2.geometry = nextGeo2;
        tubeGeo2 = nextGeo2;

        // Subtle shift between Zinicon Brown and Terracotta
        const mix = (Math.sin(t * 0.5) + 1) * 0.5;
        material.color.copy(colorA).lerp(colorB, mix * 0.65);

        camera.position.x += (pointerX * 2.2 - camera.position.x) * 0.04;
        camera.position.y += (-pointerY * 1.6 - camera.position.y) * 0.04;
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
      tubeGeo2.dispose();
      material.dispose();
      material2.dispose();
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
