"use client";

import React, { useEffect, useRef } from "react";
import * as THREE from "three";

/**
 * Interactive 3D Sagasraa Lotus Crest sculpture built from parametric 3D lotus
 * petal curves and a delicate orbital halo, with cursor parallax and
 * off-screen IntersectionObserver pause.
 */
export function GoldLotus3D() {
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const w = container.clientWidth || 380;
    const h = container.clientHeight || 360;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(38, w / Math.max(h, 1), 0.1, 50);
    camera.position.set(0, 1.35, 6.4);
    camera.lookAt(0, 0.1, 0);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: "high-performance",
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(w, h);
    renderer.setClearColor(0x000000, 0);
    container.appendChild(renderer.domElement);

    const group = new THREE.Group();
    scene.add(group);

    // Build parametric 3D lotus petals (inner + outer tiers + halo ring)
    const pts: number[] = [];
    const phases: number[] = [];
    const tiers: number[] = [];

    const addPetal = (
      angle: number,
      length: number,
      width: number,
      tilt: number,
      tierVal: number
    ) => {
      const uSteps = 26;
      const vSteps = 12;
      const cosA = Math.cos(angle);
      const sinA = Math.sin(angle);

      for (let iu = 0; iu <= uSteps; iu++) {
        const u = iu / uSteps; // 0 (base) -> 1 (tip)
        const profile = Math.sin(u * Math.PI) * (1 - u * 0.22);
        const r = u * length;
        const yCurve = Math.sin(u * Math.PI * 0.85) * tilt + u * u * 0.45;

        for (let iv = 0; iv <= vSteps; iv++) {
          const v = (iv / vSteps) * 2 - 1; // -1..1 across petal width
          // Emphasize petal rim & center spine
          const isEdge = iv === 0 || iv === vSteps || iu === uSteps;
          if (!isEdge && (iu + iv) % 2 !== 0) continue;

          const localX = r;
          const localZ = v * width * profile;
          const cupY = (v * v) * 0.16 * profile;

          const wx = localX * cosA - localZ * sinA;
          const wz = localX * sinA + localZ * cosA;
          const wy = yCurve + cupY - 0.35;

          pts.push(wx, wy, wz);
          phases.push(u * 3.14 + angle);
          tiers.push(isEdge ? 1.0 : tierVal);
        }
      }
    };

    // Inner tier: 6 upright petals
    for (let i = 0; i < 6; i++) {
      addPetal((i / 6) * Math.PI * 2, 1.35, 0.42, 0.95, 0.7);
    }
    // Outer tier: 8 wider blooming petals
    for (let i = 0; i < 8; i++) {
      addPetal((i / 8) * Math.PI * 2 + Math.PI / 8, 1.85, 0.56, 0.52, 0.5);
    }
    // Delicate orbital ring
    for (let i = 0; i < 160; i++) {
      const a = (i / 160) * Math.PI * 2;
      pts.push(Math.cos(a) * 2.15, -0.38, Math.sin(a) * 2.15);
      phases.push(a);
      tiers.push(0.9);
    }

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.Float32BufferAttribute(pts, 3));
    geometry.setAttribute("aPhase", new THREE.Float32BufferAttribute(phases, 1));
    geometry.setAttribute("aTier", new THREE.Float32BufferAttribute(tiers, 1));

    const material = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uPixelRatio: { value: Math.min(window.devicePixelRatio || 1, 2) },
      },
      vertexShader: `
        uniform float uTime;
        uniform float uPixelRatio;
        attribute float aPhase;
        attribute float aTier;
        varying float vTier;
        varying float vGlow;

        void main() {
          vec3 p = position;
          float breath = sin(uTime * 1.1 + aPhase * 0.6) * 0.035;
          p.y += breath;
          vec4 mvPosition = modelViewMatrix * vec4(p, 1.0);
          vTier = aTier;
          vGlow = 0.5 + 0.5 * sin(uTime * 1.8 + aPhase);
          gl_PointSize = clamp((2.1 + aTier * 1.5) * uPixelRatio * (6.2 / -mvPosition.z), 1.4, 9.0);
          gl_Position = projectionMatrix * mvPosition;
        }
      `,
      fragmentShader: `
        varying float vTier;
        varying float vGlow;
        void main() {
          float d = length(gl_PointCoord - vec2(0.5));
          if (d > 0.5) discard;
          float soft = pow(smoothstep(0.5, 0.08, d), 1.3);
          vec3 bronze = vec3(0.48, 0.34, 0.09);
          vec3 gold = vec3(0.84, 0.66, 0.24);
          vec3 highlight = vec3(0.96, 0.85, 0.50);
          vec3 col = mix(bronze, gold, vTier);
          col = mix(col, highlight, vGlow * 0.35);
          gl_FragColor = vec4(col, soft * mix(0.55, 0.96, vTier));
        }
      `,
      transparent: true,
      depthWrite: false,
      blending: THREE.NormalBlending,
    });

    const points = new THREE.Points(geometry, material);
    group.add(points);

    let targetX = 0;
    let targetY = 0;
    let rafId: number | null = null;
    let isVisible = true;
    const clock = new THREE.Clock();

    const onPointerMove = (e: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      const nx = ((e.clientX - rect.left) / Math.max(rect.width, 1)) * 2 - 1;
      const ny = -((e.clientY - rect.top) / Math.max(rect.height, 1)) * 2 + 1;
      targetY = nx * 0.35;
      targetX = -ny * 0.22;
    };

    const onResize = () => {
      const nw = container.clientWidth || 380;
      const nh = container.clientHeight || 360;
      camera.aspect = nw / Math.max(nh, 1);
      camera.updateProjectionMatrix();
      renderer.setSize(nw, nh);
    };

    const animate = () => {
      if (!isVisible) {
        rafId = null;
        return;
      }
      rafId = requestAnimationFrame(animate);
      const dt = Math.min(clock.getDelta(), 0.033);
      material.uniforms.uTime.value = clock.elapsedTime;
      group.rotation.y += 0.22 * dt + (targetY - group.rotation.y) * 0.02;
      group.rotation.x += (targetX - group.rotation.x) * 0.04;
      renderer.render(scene, camera);
    };

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          isVisible = entry.isIntersecting;
          if (isVisible && !rafId && !reducedMotion) {
            clock.getDelta();
            animate();
          } else if (!isVisible && rafId) {
            cancelAnimationFrame(rafId);
            rafId = null;
          }
        }
      },
      { threshold: 0.02 }
    );

    observer.observe(container);
    container.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("resize", onResize);

    if (reducedMotion) {
      renderer.render(scene, camera);
    } else {
      animate();
    }

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      observer.disconnect();
      container.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("resize", onResize);
      geometry.dispose();
      material.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode) {
        renderer.domElement.parentNode.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div
      ref={containerRef}
      aria-label="Interactive 3D Sagasraa Lotus Crest sculpture"
      className="relative h-[300px] w-full sm:h-[340px]"
    />
  );
}
