"use client";

import React, { useEffect, useRef } from "react";
import * as THREE from "three";

/**
 * Ambient WebGL champagne-gold dust motes with bokeh falloff, gentle upward
 * thermal drift, and off-screen IntersectionObserver pause.
 */
export function ChampagneMotes() {
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const isMobileOrLowPower =
      window.innerWidth < 768 || (navigator.hardwareConcurrency ?? 8) <= 4;
    const w = container.clientWidth || 1200;
    const h = container.clientHeight || 520;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, w / Math.max(h, 1), 0.1, 50);
    camera.position.z = 8;

    const renderer = new THREE.WebGLRenderer({
      antialias: !isMobileOrLowPower,
      alpha: true,
      powerPreference: isMobileOrLowPower ? "default" : "high-performance",
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobileOrLowPower ? 1.5 : 2));
    renderer.setSize(w, h);
    renderer.setClearColor(0x000000, 0);
    container.appendChild(renderer.domElement);

    const count = isMobileOrLowPower ? 55 : 110;
    const positions = new Float32Array(count * 3);
    const scales = new Float32Array(count);
    const phases = new Float32Array(count);

    for (let i = 0; i < count; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 14;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 7;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 5;
      scales[i] = 0.6 + Math.random() * 1.8;
      phases[i] = Math.random() * Math.PI * 2;
    }

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute("aScale", new THREE.BufferAttribute(scales, 1));
    geometry.setAttribute("aPhase", new THREE.BufferAttribute(phases, 1));

    const material = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uPixelRatio: { value: Math.min(window.devicePixelRatio || 1, 2) },
        uMouse: { value: new THREE.Vector2(0, 0) },
      },
      vertexShader: `
        uniform float uTime;
        uniform float uPixelRatio;
        uniform vec2 uMouse;
        attribute float aScale;
        attribute float aPhase;
        varying float vAlpha;
        varying float vPhase;

        void main() {
          vec3 p = position;
          p.y = mod(p.y + uTime * 0.14 + 3.5, 7.0) - 3.5;
          p.x += sin(uTime * 0.35 + aPhase) * 0.25 + uMouse.x * 0.22;
          p.y += uMouse.y * 0.15;

          vec4 mvPosition = modelViewMatrix * vec4(p, 1.0);
          float depthFade = smoothstep(-4.0, 2.5, p.z);
          vAlpha = (0.28 + 0.45 * (0.5 + 0.5 * sin(uTime * 1.4 + aPhase * 3.0))) * depthFade;
          vPhase = aPhase;

          gl_PointSize = clamp(aScale * uPixelRatio * (18.0 / -mvPosition.z), 1.5, 14.0);
          gl_Position = projectionMatrix * mvPosition;
        }
      `,
      fragmentShader: `
        varying float vAlpha;
        void main() {
          float d = length(gl_PointCoord - vec2(0.5));
          if (d > 0.5) discard;
          float bokeh = pow(smoothstep(0.5, 0.05, d), 1.6);
          vec3 gold = vec3(0.92, 0.80, 0.50);
          gl_FragColor = vec4(gold, bokeh * vAlpha);
        }
      `,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });

    const points = new THREE.Points(geometry, material);
    scene.add(points);

    let rafId: number | null = null;
    let isVisible = true;
    const clock = new THREE.Clock();

    const animate = () => {
      if (!isVisible) {
        rafId = null;
        return;
      }
      rafId = requestAnimationFrame(animate);
      material.uniforms.uTime.value = clock.getElapsedTime();
      renderer.render(scene, camera);
    };

    const onPointerMove = (e: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      const nx = ((e.clientX - rect.left) / Math.max(rect.width, 1)) * 2 - 1;
      const ny = -((e.clientY - rect.top) / Math.max(rect.height, 1)) * 2 + 1;
      material.uniforms.uMouse.value.set(nx, ny);
    };

    const onResize = () => {
      const nw = container.clientWidth || 1200;
      const nh = container.clientHeight || 520;
      camera.aspect = nw / Math.max(nh, 1);
      camera.updateProjectionMatrix();
      renderer.setSize(nw, nh);
    };

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          isVisible = entry.isIntersecting;
          if (isVisible && !rafId && !reducedMotion) {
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
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("resize", onResize);

    if (reducedMotion) {
      renderer.render(scene, camera);
    } else {
      animate();
    }

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      observer.disconnect();
      window.removeEventListener("pointermove", onPointerMove);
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
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-[1]"
    />
  );
}
