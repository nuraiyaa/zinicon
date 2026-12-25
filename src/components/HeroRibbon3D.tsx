"use client";

import React, { useEffect, useRef } from "react";
import * as THREE from "three";

function easeInOutSine(t: number): number {
  return -(Math.cos(Math.PI * t) - 1) / 2;
}

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

// Cinema4D / Octane-style soft subsurface-scattered satin-clay shader
const VERTEX_SHADER = `
  varying vec3 vNormal;
  varying vec3 vViewPos;
  varying float vAlong;

  void main() {
    vAlong = uv.x;
    vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
    vViewPos = -mvPos.xyz;
    vNormal = normalize(normalMatrix * normal);
    gl_Position = projectionMatrix * mvPos;
  }
`;

const FRAGMENT_SHADER = `
  uniform vec3 uBaseColor;
  uniform vec3 uShadowColor;
  uniform vec3 uHighlightColor;
  uniform vec3 uRimColor;

  varying vec3 vNormal;
  varying vec3 vViewPos;
  varying float vAlong;

  void main() {
    vec3 N = normalize(vNormal);
    vec3 V = normalize(vViewPos);

    // Key studio softbox light (top-right-front) + fill light (bottom-left)
    vec3 L1 = normalize(vec3(0.55, 0.72, 0.85));
    vec3 L2 = normalize(vec3(-0.65, -0.35, 0.65));

    // Soft wrap diffuse (eliminates harsh dark shadows, gives plush clay volume)
    float wrap1 = clamp((dot(N, L1) + 0.55) / 1.55, 0.0, 1.0);
    float wrap2 = clamp((dot(N, L2) + 0.65) / 1.65, 0.0, 1.0);
    float diffuse = smoothstep(0.0, 1.0, wrap1 * 0.78 + wrap2 * 0.28);

    // Subsurface scattering tint in mid-shadow transition
    vec3 col = mix(uShadowColor, uBaseColor, diffuse);

    // Soft satin specular sheen (broad, smooth studio softbox reflection)
    vec3 H = normalize(L1 + V);
    float spec = pow(max(dot(N, H), 0.0), 28.0) * 0.34;
    col = mix(col, uHighlightColor, spec);

    // Luminous milky Fresnel rim (exact translucent edge glow from yourcreative.com.au)
    float fresnel = pow(1.0 - max(dot(N, V), 0.0), 2.35);
    col = mix(col, uRimColor, fresnel * 0.52);

    // Gentle longitudinal gradient for extra sculptural depth
    float tipGlow = smoothstep(0.0, 0.25, vAlong) * smoothstep(1.0, 0.75, vAlong);
    col = mix(col, uHighlightColor, (1.0 - tipGlow) * 0.08);

    gl_FragColor = vec4(col, 1.0);
  }
`;

/**
 * Seamless single-mesh rounded-cap capsule-tube updated in-place via Parallel Transport (Bishop frames):
 * - Zero seam between tube body and hemispherical end-caps
 * - Zero Frenet-frame twist/kink on any S-curve
 * - Zero per-frame geometry allocation / GC stutter
 */
function createSeamlessTubeMesh(
  lengthSegs: number,
  radialSegs: number,
  material: THREE.ShaderMaterial
) {
  const ringCount = lengthSegs + 1;
  const vertCount = ringCount * (radialSegs + 1);
  const positions = new Float32Array(vertCount * 3);
  const normals = new Float32Array(vertCount * 3);
  const uvs = new Float32Array(vertCount * 2);

  for (let i = 0; i < ringCount; i++) {
    const u = i / lengthSegs;
    for (let j = 0; j <= radialSegs; j++) {
      const v = j / radialSegs;
      const idx = (i * (radialSegs + 1) + j) * 2;
      uvs[idx] = u;
      uvs[idx + 1] = v;
    }
  }

  const indices: number[] = [];
  for (let i = 0; i < lengthSegs; i++) {
    for (let j = 0; j < radialSegs; j++) {
      const a = i * (radialSegs + 1) + j;
      const b = (i + 1) * (radialSegs + 1) + j;
      const c = (i + 1) * (radialSegs + 1) + (j + 1);
      const d = i * (radialSegs + 1) + (j + 1);
      indices.push(a, b, d);
      indices.push(b, c, d);
    }
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute("normal", new THREE.BufferAttribute(normals, 3));
  geometry.setAttribute("uv", new THREE.BufferAttribute(uvs, 2));
  geometry.setIndex(indices);

  const mesh = new THREE.Mesh(geometry, material);
  mesh.frustumCulled = false;

  // Scratch vectors (zero per-frame allocations)
  const samplePts: THREE.Vector3[] = Array.from({ length: ringCount }, () => new THREE.Vector3());
  const tangents: THREE.Vector3[] = Array.from({ length: ringCount }, () => new THREE.Vector3());
  const normalVec = new THREE.Vector3();
  const binormalVec = new THREE.Vector3();
  const prevTangent = new THREE.Vector3();
  const rotAxis = new THREE.Vector3();
  const vPos = new THREE.Vector3();
  const vNorm = new THREE.Vector3();
  const capOffset = new THREE.Vector3();

  const updateAlongCurve = (
    curve: THREE.CatmullRomCurve3,
    uStart: number,
    uEnd: number,
    baseRadius: number,
    elapsed: number,
    phaseIdx: number
  ) => {
    const span = uEnd - uStart;
    // Reserve ~10% at each end for smooth hemispherical rounded caps
    const capFrac = 0.08;

    for (let i = 0; i < ringCount; i++) {
      const frac = i / lengthSegs;
      // Map frac to curve parameter u, holding ends slightly inward for rounded dome caps
      const bodyFrac = clamp((frac - capFrac) / (1 - 2 * capFrac), 0, 1);
      const u = clamp(uStart + span * bodyFrac, 0, 1);
      curve.getPointAt(u, samplePts[i]);

      // Gentle organic studio float in middle of viewport (0 at off-screen anchors)
      const env = Math.sin(u * Math.PI);
      samplePts[i].y += Math.sin(elapsed * 0.85 + u * 3.8 + phaseIdx * 2.1) * 0.28 * env;
      samplePts[i].z += Math.cos(elapsed * 0.65 + u * 3.2 + phaseIdx * 1.5) * 0.22 * env;
    }

    // Smooth tangents
    for (let i = 0; i < ringCount; i++) {
      const iPrev = Math.max(0, i - 1);
      const iNext = Math.min(ringCount - 1, i + 1);
      tangents[i].subVectors(samplePts[iNext], samplePts[iPrev]);
      if (tangents[i].lengthSq() < 1e-8) {
        curve.getTangentAt(clamp(uStart + span * (i / lengthSegs), 0, 1), tangents[i]);
      } else {
        tangents[i].normalize();
      }
    }

    // Initial perpendicular frame
    prevTangent.copy(tangents[0]);
    const refUp = Math.abs(prevTangent.y) < 0.9 ? new THREE.Vector3(0, 1, 0) : new THREE.Vector3(1, 0, 0);
    normalVec.crossVectors(prevTangent, refUp).normalize();
    binormalVec.crossVectors(prevTangent, normalVec).normalize();

    const posAttr = geometry.attributes.position as THREE.BufferAttribute;
    const normAttr = geometry.attributes.normal as THREE.BufferAttribute;

    for (let i = 0; i < ringCount; i++) {
      const frac = i / lengthSegs;
      const T = tangents[i];

      // Parallel transport normalVec from prevTangent -> T (zero twisting!)
      if (i > 0) {
        rotAxis.crossVectors(prevTangent, T);
        const sinA = rotAxis.length();
        if (sinA > 1e-5) {
          rotAxis.divideScalar(sinA);
          const angle = Math.acos(clamp(prevTangent.dot(T), -1, 1));
          normalVec.applyAxisAngle(rotAxis, angle);
        }
        normalVec.addScaledVector(T, -normalVec.dot(T)).normalize();
        binormalVec.crossVectors(T, normalVec).normalize();
        prevTangent.copy(T);
      }

      // Compute seamless hemispherical cap radius & axial bulge
      let r = baseRadius * (1.0 + 0.08 * Math.sin(frac * Math.PI));
      let axialOffset = 0;
      let capTilt = 0; // blend normal toward tangent at dome tips

      if (frac < capFrac) {
        const theta = (frac / capFrac) * (Math.PI * 0.5); // 0 at tip -> pi/2 at shoulder
        r = baseRadius * Math.sin(theta);
        axialOffset = -baseRadius * Math.cos(theta);
        capTilt = -Math.cos(theta);
      } else if (frac > 1 - capFrac) {
        const theta = ((1 - frac) / capFrac) * (Math.PI * 0.5);
        r = baseRadius * Math.sin(theta);
        axialOffset = baseRadius * Math.cos(theta);
        capTilt = Math.cos(theta);
      }

      capOffset.copy(samplePts[i]).addScaledVector(T, axialOffset);

      for (let j = 0; j <= radialSegs; j++) {
        const phi = (j / radialSegs) * Math.PI * 2;
        const cosP = Math.cos(phi);
        const sinP = Math.sin(phi);

        // Radial direction
        vNorm
          .set(0, 0, 0)
          .addScaledVector(normalVec, cosP)
          .addScaledVector(binormalVec, sinP);

        vPos.copy(capOffset).addScaledVector(vNorm, r);

        // Blend dome normal smoothly toward tangent at hemispherical caps
        if (capTilt !== 0) {
          const radialWeight = Math.sqrt(Math.max(0, 1 - capTilt * capTilt));
          vNorm.multiplyScalar(radialWeight).addScaledVector(T, capTilt).normalize();
        }

        const idx = (i * (radialSegs + 1) + j) * 3;
        positions[idx] = vPos.x;
        positions[idx + 1] = vPos.y;
        positions[idx + 2] = vPos.z;

        normals[idx] = vNorm.x;
        normals[idx + 1] = vNorm.y;
        normals[idx + 2] = vNorm.z;
      }
    }

    posAttr.needsUpdate = true;
    normAttr.needsUpdate = true;
  };

  return { mesh, geometry, updateAlongCurve };
}

/**
 * Exact yourcreative.com.au-style sequential 3-color 3D sculptural ribbon relay:
 * - 3 plush subsurface-clay 3D ribbons sweep cleanly across the Hero one after another.
 * - Ribbon 1 enters Top-Left -> sweeps across -> hides at Top-Right.
 * - Ribbon 2 immediately emerges from Top-Right -> sweeps across -> hides at Bottom-Left.
 * - Ribbon 3 immediately emerges from Bottom-Left -> sweeps smoothly across -> hides at Top-Left.
 */
export function HeroRibbon3D() {
  const mountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = container.clientWidth || 1280;
    const height = container.clientHeight || 800;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 100);
    camera.position.set(0, 0, 15.5);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: "high-performance",
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    renderer.setClearColor(0x000000, 0);
    container.appendChild(renderer.domElement);

    // 3 well-spaced off-screen relay anchors (ZERO hairpin folds!)
    const TOP_LEFT = new THREE.Vector3(-13.5, 5.2, -0.8);
    const TOP_RIGHT = new THREE.Vector3(13.5, 4.8, -0.6);
    const BOTTOM_LEFT = new THREE.Vector3(-13.5, -5.2, -0.8);

    // 3 wide, graceful, monotonic 3D S-curves with zero self-intersection
    const paths = [
      // Color 1: Top-Left -> swoops smoothly down-left, arches through center -> exits Top-Right
      new THREE.CatmullRomCurve3([
        TOP_LEFT.clone(),
        new THREE.Vector3(-7.0, 1.8, 1.2),
        new THREE.Vector3(-2.4, -2.4, 2.0),
        new THREE.Vector3(3.2, -0.6, 1.4),
        new THREE.Vector3(8.0, 2.6, 0.6),
        TOP_RIGHT.clone(),
      ]),
      // Color 2: Top-Right -> glides down-right, sweeps across center-bottom -> exits Bottom-Left
      new THREE.CatmullRomCurve3([
        TOP_RIGHT.clone(),
        new THREE.Vector3(7.6, 1.4, 1.0),
        new THREE.Vector3(2.8, -1.8, 2.1),
        new THREE.Vector3(-2.6, 0.8, 1.5),
        new THREE.Vector3(-8.2, -2.4, 0.4),
        BOTTOM_LEFT.clone(),
      ]),
      // Color 3: Bottom-Left -> rises smoothly across center, curves gently up-left -> exits Top-Left
      new THREE.CatmullRomCurve3([
        BOTTOM_LEFT.clone(),
        new THREE.Vector3(-6.2, -2.6, 1.3),
        new THREE.Vector3(0.4, -0.4, 2.2),
        new THREE.Vector3(2.2, 2.4, 1.4),
        new THREE.Vector3(-5.8, 3.8, 0.5),
        TOP_LEFT.clone(),
      ]),
    ];

    // 3 luminous subsurface-clay color palettes (rich, soft, zero harsh shadows, aligned with Zinicon's White/Brown/Warm-Stone world)
    const palettes = [
      {
        // 1: Soft Warm Terracotta / Coral-Peach
        base: 0xe39b7b,
        shadow: 0xbd6e4d,
        highlight: 0xfff0e6,
        rim: 0xfdf5ef,
      },
      {
        // 2: Soft Satin Zinicon Caramel-Brown
        base: 0x9b5a3a,
        shadow: 0x622c14,
        highlight: 0xebd0be,
        rim: 0xf6e6db,
      },
      {
        // 3: Luminous Warm Alabaster-Sage / Soft Stone
        base: 0xcfc4b8,
        shadow: 0xa6988a,
        highlight: 0xffffff,
        rim: 0xfbf9f6,
      },
    ];

    const TUBE_RADIUS = 1.48;

    const ribbons = paths.map((curve, idx) => {
      const p = palettes[idx];
      const material = new THREE.ShaderMaterial({
        vertexShader: VERTEX_SHADER,
        fragmentShader: FRAGMENT_SHADER,
        uniforms: {
          uBaseColor: { value: new THREE.Color(p.base) },
          uShadowColor: { value: new THREE.Color(p.shadow) },
          uHighlightColor: { value: new THREE.Color(p.highlight) },
          uRimColor: { value: new THREE.Color(p.rim) },
        },
      });

      const seamless = createSeamlessTubeMesh(84, 32, material);
      seamless.mesh.visible = false;
      scene.add(seamless.mesh);

      return { curve, material, ...seamless };
    });

    let pointerX = 0;
    let pointerY = 0;
    const onPointerMove = (e: PointerEvent) => {
      pointerX = (e.clientX / window.innerWidth - 0.5) * 0.4;
      pointerY = (e.clientY / window.innerHeight - 0.5) * 0.3;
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

    // Seamless baton-pass timing:
    // Each leg lasts 4.8s; each ribbon stays active for 5.8s so the next color emerges
    // from the exact exit edge right as the previous ribbon finishes hiding!
    const LEG_DURATION = 4.8;
    const ACTIVE_WINDOW = 5.8;
    const TOTAL_CYCLE = LEG_DURATION * ribbons.length;
    const START_OFFSET = 1.4;

    const clock = new THREE.Clock();
    let frameId = 0;

    const animate = () => {
      if (!document.hidden) {
        const elapsed = clock.getElapsedTime() + START_OFFSET;

        ribbons.forEach((ribbon, idx) => {
          const rawLocal = (elapsed - idx * LEG_DURATION) % TOTAL_CYCLE;
          const localTime = rawLocal < 0 ? rawLocal + TOTAL_CYCLE : rawLocal;

          if (localTime >= 0 && localTime <= ACTIVE_WINDOW) {
            const p = localTime / ACTIVE_WINDOW;
            const head = easeInOutSine(clamp(p / 0.56, 0, 1));
            const tail = easeInOutSine(clamp((p - 0.36) / 0.64, 0, 1));

            if (head - tail > 0.025) {
              ribbon.updateAlongCurve(ribbon.curve, tail, head, TUBE_RADIUS, elapsed, idx);
              ribbon.mesh.visible = true;
            } else {
              ribbon.mesh.visible = false;
            }
          } else {
            ribbon.mesh.visible = false;
          }
        });

        camera.position.x += (pointerX * 1.2 - camera.position.x) * 0.035;
        camera.position.y += (-pointerY * 0.9 - camera.position.y) * 0.035;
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
      ribbons.forEach((r) => {
        r.geometry.dispose();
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
