"use client";

import React, { useEffect, useRef } from "react";
import * as THREE from "three";

/**
 * Flowing 3D champagne-gold silk wave mesh with cursor ripple interaction,
 * soft edge attenuation, and off-screen IntersectionObserver pause.
 */
export function GoldSilkWave() {
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const w = container.clientWidth || 1200;
    const h = container.clientHeight || 220;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(36, w / Math.max(h, 1), 0.1, 50);
    camera.position.set(0, 1.8, 7.2);
    camera.lookAt(0, 0, 0);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: "high-performance",
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(w, h);
    renderer.setClearColor(0x000000, 0);
    container.appendChild(renderer.domElement);

    const geometry = new THREE.PlaneGeometry(16, 4.2, 84, 24);
    geometry.rotateX(-Math.PI / 2.6);

    const material = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uMouse: { value: new THREE.Vector2(0, 0) },
      },
      vertexShader: `
        uniform float uTime;
        uniform vec2 uMouse;
        varying vec2 vUv;
        varying float vCrest;

        void main() {
          vUv = uv;
          vec3 p = position;

          float w1 = sin(p.x * 0.65 + uTime * 0.85) * 0.28;
          float w2 = cos(p.z * 1.15 - uTime * 0.65 + p.x * 0.3) * 0.18;
          float dx = p.x - uMouse.x * 6.0;
          float dz = p.z + uMouse.y * 1.8;
          float dist = sqrt(dx * dx + dz * dz);
          float ripple = sin(dist * 2.4 - uTime * 3.0) * exp(-dist * 0.45) * 0.22;

          p.y += w1 + w2 + ripple;
          vCrest = clamp((w1 + w2 + ripple + 0.45) * 1.1, 0.0, 1.0);
          gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
        }
      `,
      fragmentShader: `
        varying vec2 vUv;
        varying float vCrest;

        void main() {
          float edgeX = smoothstep(0.0, 0.18, vUv.x) * smoothstep(1.0, 0.82, vUv.x);
          float edgeY = smoothstep(0.0, 0.22, vUv.y) * smoothstep(1.0, 0.78, vUv.y);
          vec3 bronze = vec3(0.65, 0.48, 0.16);
          vec3 champagne = vec3(0.90, 0.75, 0.40);
          vec3 col = mix(bronze, champagne, vCrest);
          float alpha = edgeX * edgeY * mix(0.14, 0.42, vCrest);
          gl_FragColor = vec4(col, alpha);
        }
      `,
      wireframe: true,
      transparent: true,
      depthWrite: false,
      blending: THREE.NormalBlending,
    });

    const mesh = new THREE.Mesh(geometry, material);
    scene.add(mesh);

    let rafId: number | null = null;
    let isVisible = true;
    const clock = new THREE.Clock();

    const onPointerMove = (e: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      const nx = ((e.clientX - rect.left) / Math.max(rect.width, 1)) * 2 - 1;
      const ny = -((e.clientY - rect.top) / Math.max(rect.height, 1)) * 2 + 1;
      material.uniforms.uMouse.value.set(nx, ny);
    };

    const onResize = () => {
      const nw = container.clientWidth || 1200;
      const nh = container.clientHeight || 220;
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
      material.uniforms.uTime.value = clock.getElapsedTime();
      renderer.render(scene, camera);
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
      aria-hidden="true"
      className="relative h-[160px] w-full overflow-hidden sm:h-[200px]"
    />
  );
}
