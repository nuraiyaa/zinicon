"use client";

import React, { useEffect, useRef } from "react";
import * as THREE from "three";

// Ultra-smooth quintic S-curve (zero acceleration discontinuity at start & end)
function smootherstep(t: number): number {
  const x = Math.max(0, Math.min(1, t));
  return x * x * x * (x * (x * 6 - 15) + 10);
}

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

// Cinema4D / Redshift-style 3-point softbox subsurface-clay shader with depth-based ambient occlusion
const VERTEX_SHADER = `
  varying vec3 vNormal;
  varying vec3 vViewPos;
  varying float vAlong;
  varying float vWorldZ;

  void main() {
    vAlong = uv.x;
    vWorldZ = position.z;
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
  varying float vWorldZ;

  void main() {
    vec3 N = normalize(vNormal);
    vec3 V = normalize(vViewPos);

    // 3-point softbox studio rig (overhead key, warm floor bounce, cool-ivory rim)
    vec3 LKey = normalize(vec3(0.45, 0.78, 0.85));
    vec3 LBounce = normalize(vec3(-0.55, -0.65, 0.55));
    vec3 LRim = normalize(vec3(-0.35, 0.55, -0.75));

    // Plush wrapped diffuse (no harsh shadows)
    float keyDiff = clamp((dot(N, LKey) + 0.6) / 1.6, 0.0, 1.0);
    float bounceDiff = clamp((dot(N, LBounce) + 0.7) / 1.7, 0.0, 1.0);
    float diffuse = smoothstep(0.0, 1.0, keyDiff * 0.76 + bounceDiff * 0.30);

    // Subtle depth occlusion so receding bends feel naturally behind foreground arcs
    float depthFactor = clamp((vWorldZ + 2.0) / 4.2, 0.0, 1.0);
    vec3 col = mix(uShadowColor, uBaseColor, diffuse * (0.86 + 0.14 * depthFactor));

    // Dual-lobe satin specular (broad soft glow + crisp silk highlight)
    vec3 H = normalize(LKey + V);
    float broadSpec = pow(max(dot(N, H), 0.0), 14.0) * 0.22;
    float tightSpec = pow(max(dot(N, H), 0.0), 46.0) * 0.20;
    col = mix(col, uHighlightColor, clamp(broadSpec + tightSpec, 0.0, 0.42));

    // Luminous milky translucent Fresnel rim (yourcreative.com.au signature clay glow)
    float ndv = max(dot(N, V), 0.0);
    float fresnel = pow(1.0 - ndv, 2.2);
    float backRim = clamp(dot(N, LRim) * 0.5 + 0.5, 0.0, 1.0);
    col = mix(col, uRimColor, fresnel * (0.44 + 0.22 * backRim));

    // Soft studio tip sheen
    float midMask = smoothstep(0.0, 0.2, vAlong) * smoothstep(1.0, 0.8, vAlong);
    col = mix(col, uHighlightColor, (1.0 - midMask) * 0.06);

    gl_FragColor = vec4(col, 1.0);
  }
`;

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

  // Pre-allocated scratch vectors — 0 heap allocations per frame
  const samplePts: THREE.Vector3[] = Array.from({ length: ringCount }, () => new THREE.Vector3());
  const tangents: THREE.Vector3[] = Array.from({ length: ringCount }, () => new THREE.Vector3());
  const upY = new THREE.Vector3(0, 1, 0);
  const upX = new THREE.Vector3(1, 0, 0);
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
    const capFrac = 0.075;

    for (let i = 0; i < ringCount; i++) {
      const frac = i / lengthSegs;
      const bodyFrac = clamp((frac - capFrac) / (1 - 2 * capFrac), 0, 1);
      const u = clamp(uStart + span * bodyFrac, 0, 1);
      curve.getPointAt(u, samplePts[i]);

      const env = Math.sin(u * Math.PI);
      samplePts[i].y += Math.sin(elapsed * 0.75 + u * 3.4 + phaseIdx * 2.1) * 0.16 * env;
      samplePts[i].z += Math.cos(elapsed * 0.6 + u * 2.8 + phaseIdx * 1.5) * 0.14 * env;
    }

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

    prevTangent.copy(tangents[0]);
    const refUp = Math.abs(prevTangent.y) < 0.9 ? upY : upX;
    normalVec.crossVectors(prevTangent, refUp).normalize();
    binormalVec.crossVectors(prevTangent, normalVec).normalize();

    const posAttr = geometry.attributes.position as THREE.BufferAttribute;
    const normAttr = geometry.attributes.normal as THREE.BufferAttribute;

    for (let i = 0; i < ringCount; i++) {
      const frac = i / lengthSegs;
      const T = tangents[i];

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

      let r = baseRadius * (1.0 + 0.05 * Math.sin(frac * Math.PI));
      let axialOffset = 0;
      let capTilt = 0;

      if (frac < capFrac) {
        const theta = (frac / capFrac) * (Math.PI * 0.5);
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

        vNorm
          .set(0, 0, 0)
          .addScaledVector(normalVec, cosP)
          .addScaledVector(binormalVec, sinP);

        vPos.copy(capOffset).addScaledVector(vNorm, r);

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

    // Exact yourcreative.com.au V1-Draft.mp4 paths with smooth, generous curvature
    const paths = [
      // Ribbon 1: Enters Top (x≈35%) -> drops down -> wide CCW cursive loop -> crosses behind -> exits Bottom (x≈42%)
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(-2.3, 6.2, 0.8),
        new THREE.Vector3(-2.7, 1.4, 1.1),
        new THREE.Vector3(-2.4, -2.3, 1.2),
        new THREE.Vector3(1.2, -2.7, 0.8),
        new THREE.Vector3(3.7, -0.4, 0.2),
        new THREE.Vector3(2.8, 2.7, -0.6),
        new THREE.Vector3(-0.2, 1.6, -1.2),
        new THREE.Vector3(-1.3, -1.8, -1.1),
        new THREE.Vector3(-1.2, -6.4, -0.8),
      ]),
      // Ribbon 2: Enters Top-Left -> left C-bend -> swings up-right in front -> sweeps down-right trough -> exits Right lower-third
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(-6.4, 6.2, -0.6),
        new THREE.Vector3(-4.6, 2.8, -0.8),
        new THREE.Vector3(-6.5, -0.4, -0.9),
        new THREE.Vector3(-5.0, -2.2, 0.4),
        new THREE.Vector3(-2.2, 2.2, 1.4),
        new THREE.Vector3(0.8, -0.8, 1.1),
        new THREE.Vector3(3.4, -3.5, 0.7),
        new THREE.Vector3(6.6, -2.4, 0.4),
        new THREE.Vector3(9.6, -1.6, 0.2),
      ]),
      // Ribbon 3: Enters Upper-Right -> tall top-right crest -> plunges to bottom bowl -> lower-left arch -> exits Bottom-Left (x≈33%)
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(9.6, 2.5, 0.4),
        new THREE.Vector3(6.6, 3.6, 0.8),
        new THREE.Vector3(4.2, 2.6, 1.0),
        new THREE.Vector3(3.4, -1.0, 1.1),
        new THREE.Vector3(2.4, -3.6, 0.9),
        new THREE.Vector3(-0.4, -2.2, 0.7),
        new THREE.Vector3(-1.6, -1.6, 0.5),
        new THREE.Vector3(-2.4, -3.4, 0.2),
        new THREE.Vector3(-2.6, -6.4, 0.0),
      ]),
    ];

    const palettes = [
      {
        base: 0xe6a384,
        shadow: 0xc27452,
        highlight: 0xfff3eb,
        rim: 0xfef7f2,
      },
      {
        base: 0xa2603f,
        shadow: 0x622c14,
        highlight: 0xf0d7c7,
        rim: 0xf8ebe2,
      },
      {
        base: 0xd4c9be,
        shadow: 0xaba094,
        highlight: 0xffffff,
        rim: 0xfcfaf7,
      },
    ];

    const TUBE_RADIUS = 0.74;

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

      const seamless = createSeamlessTubeMesh(144, 40, material);
      seamless.mesh.visible = false;
      scene.add(seamless.mesh);

      return { curve, material, ...seamless };
    });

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

    const LEG_DURATION = 3.0;
    const ACTIVE_WINDOW = 3.9;
    const TOTAL_CYCLE = LEG_DURATION * ribbons.length;
    const START_OFFSET = 0.65;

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
            const head = smootherstep(p / 0.56);
            const tail = smootherstep((p - 0.34) / 0.66);

            if (head - tail > 0.02) {
              ribbon.updateAlongCurve(ribbon.curve, tail, head, TUBE_RADIUS, elapsed, idx);
              ribbon.mesh.visible = true;
            } else {
              ribbon.mesh.visible = false;
            }
          } else {
            ribbon.mesh.visible = false;
          }
        });

        camera.position.x += (pointerX * 1.1 - camera.position.x) * 0.04;
        camera.position.y += (-pointerY * 0.85 - camera.position.y) * 0.04;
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
