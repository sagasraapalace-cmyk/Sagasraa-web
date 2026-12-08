"use client";

import React, { useEffect, useRef } from "react";
import * as THREE from "three";

interface Shockwave {
  ox: number;
  oy: number;
  oz: number;
  radius: number;
  speed: number;
  amplitude: number;
  bandWidth: number;
  freq: number;
  age: number;
  maxRadius: number;
}

class GoldPhysicsGlobe {
  private container: HTMLElement;
  private config: {
    radius: number;
    gridSegments: number;
    coronaCount: number;
    stiffness: number;
    damping: number;
    shockForce: number;
    noiseAmp: number;
    cursorRadius: number;
    cursorForce: number;
    autoRotate: boolean;
    autoRotateSpeed: number;
  };
  private shockwaves: Shockwave[] = [];
  private maxShockwaves = 10;
  private pointer = new THREE.Vector2(99, 99);
  private prevPointer = new THREE.Vector2(99, 99);
  private pointerSpeed = 0;
  private pointerActive = false;
  private lastMoveWaveTime = 0;
  private isDragging = false;
  private dragStart = { x: 0, y: 0 };
  private dragMoved = false;
  private rotVelX = 0;
  private rotVelY = 0;
  private targetTiltX = 0;
  private targetTiltY = 0;

  private raycaster = new THREE.Raycaster();
  private hitSphere: THREE.Sphere;
  private cursorLocalDir = new THREE.Vector3();
  private prevCursorLocalDir = new THREE.Vector3();
  private cursorTangentVel = new THREE.Vector3();
  private cursorHitValid = false;
  private invQuat = new THREE.Quaternion();
  private tempVec = new THREE.Vector3();
  private clock = new THREE.Clock();
  private rafId: number | null = null;
  private initialTimer: ReturnType<typeof setTimeout> | null = null;
  private isVisible = true;
  private reducedMotion = false;
  private observer: IntersectionObserver | null = null;

  private scene!: THREE.Scene;
  private camera!: THREE.PerspectiveCamera;
  private renderer!: THREE.WebGLRenderer;
  private globeGroup!: THREE.Group;
  private points!: THREE.Points;
  private material!: THREE.ShaderMaterial;

  private particleCount = 0;
  private baseNormals!: Float32Array;
  private baseRadii!: Float32Array;
  private offsets!: Float32Array;
  private velocities!: Float32Array;
  private energies!: Float32Array;
  private offsetAttr!: THREE.BufferAttribute;
  private energyAttr!: THREE.BufferAttribute;

  private _onPointerMove!: (e: PointerEvent) => void;
  private _onPointerDown!: (e: PointerEvent) => void;
  private _onPointerUp!: () => void;
  private _onPointerLeave!: () => void;
  private _onResize!: () => void;

  constructor(container: HTMLElement) {
    const isMobileOrLowPower =
      typeof window !== "undefined" &&
      (window.innerWidth < 768 || (navigator.hardwareConcurrency ?? 8) <= 4);

    this.container = container;
    this.config = {
      radius: 2.05,
      gridSegments: isMobileOrLowPower ? 30 : 42,
      coronaCount: isMobileOrLowPower ? 550 : 1100,
      stiffness: 42.0,
      damping: 4.2,
      shockForce: 1.35,
      noiseAmp: 0.95,
      cursorRadius: 0.44,
      cursorForce: 18.0,
      autoRotate: true,
      autoRotateSpeed: 0.16,
    };

    this.hitSphere = new THREE.Sphere(
      new THREE.Vector3(0, 0, 0),
      this.config.radius * 1.06
    );

    this.reducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    this._initScene();
    this._buildParticles();
    this._bindEvents();

    if (this.reducedMotion) {
      this.renderer.render(this.scene, this.camera);
    } else {
      this._observeVisibility();
      this._animate();
      this.initialTimer = setTimeout(() => {
        if (this.isVisible) {
          this.triggerShockwave(
            new THREE.Vector3(0.35, 0.45, 0.82).normalize(),
            0.95
          );
        }
      }, 550);
    }
  }

  private _observeVisibility() {
    if (typeof IntersectionObserver === "undefined") return;
    this.observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const visible = entry.isIntersecting;
          if (visible && !this.isVisible) {
            this.isVisible = true;
            this.clock.getDelta();
            if (!this.rafId) this._animate();
          } else if (!visible && this.isVisible) {
            this.isVisible = false;
            if (this.rafId) {
              cancelAnimationFrame(this.rafId);
              this.rafId = null;
            }
          }
        }
      },
      { threshold: 0.02 }
    );
    this.observer.observe(this.container);
  }

  private _initScene() {
    const w = this.container.clientWidth || 320;
    const h = this.container.clientHeight || 300;

    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(40, w / Math.max(h, 1), 0.1, 100);
    this.camera.position.z = this._computeCameraZ(w, h);

    const isMobileOrLowPower =
      window.innerWidth < 768 || (navigator.hardwareConcurrency ?? 8) <= 4;

    this.renderer = new THREE.WebGLRenderer({
      antialias: !isMobileOrLowPower,
      alpha: true,
      powerPreference: isMobileOrLowPower ? "default" : "high-performance",
    });
    this.renderer.setPixelRatio(
      Math.min(window.devicePixelRatio || 1, isMobileOrLowPower ? 1.5 : 2)
    );
    this.renderer.setSize(w, h);
    this.renderer.setClearColor(0x000000, 0);
    this.renderer.domElement.style.display = "block";
    this.renderer.domElement.style.cursor = "grab";
    this.renderer.domElement.style.touchAction = "pan-y";
    this.container.appendChild(this.renderer.domElement);

    this.globeGroup = new THREE.Group();
    this.scene.add(this.globeGroup);
  }

  private _computeCameraZ(w: number, h: number) {
    const aspect = w / Math.max(h, 1);
    return aspect < 1 ? 6.8 / Math.max(aspect, 0.65) : 6.9;
  }

  private _buildParticles() {
    const seg = this.config.gridSegments;
    const coreCount = 6 * seg * seg;
    const coronaCount = this.config.coronaCount;
    const total = coreCount + coronaCount;
    this.particleCount = total;

    const baseNormals = new Float32Array(total * 3);
    const baseRadii = new Float32Array(total);
    const offsets = new Float32Array(total * 3);
    const velocities = new Float32Array(total * 3);
    const energies = new Float32Array(total);
    const sizes = new Float32Array(total);
    const phases = new Float32Array(total);
    const sparkles = new Float32Array(total);

    this.baseNormals = baseNormals;
    this.baseRadii = baseRadii;
    this.offsets = offsets;
    this.velocities = velocities;
    this.energies = energies;

    const R = this.config.radius;
    let idx = 0;

    const faces = [
      [1, 0, 0, 0, 1, 0, 0, 0, 1],
      [-1, 0, 0, 0, 1, 0, 0, 0, -1],
      [0, 0, -1, 0, 1, 0, 1, 0, 0],
      [0, 0, 1, 0, 1, 0, -1, 0, 0],
      [1, 0, 0, 0, 0, -1, 0, 1, 0],
      [1, 0, 0, 0, 0, 1, 0, -1, 0],
    ];

    for (let f = 0; f < 6; f++) {
      const m = faces[f];
      for (let j = 0; j < seg; j++) {
        const v = ((j + 0.5) / seg) * 2 - 1;
        for (let i = 0; i < seg; i++) {
          const u = ((i + 0.5) / seg) * 2 - 1;
          const cx = m[0] * u + m[3] * v + m[6];
          const cy = m[1] * u + m[4] * v + m[7];
          const cz = m[2] * u + m[5] * v + m[8];
          const invLen = 1.0 / Math.hypot(cx, cy, cz);

          baseNormals[idx * 3] = cx * invLen;
          baseNormals[idx * 3 + 1] = cy * invLen;
          baseNormals[idx * 3 + 2] = cz * invLen;
          baseRadii[idx] = R;

          const rnd = Math.random();
          const isSparkle = rnd > 0.985 ? 1.0 : 0.0;
          sparkles[idx] = isSparkle;
          sizes[idx] = isSparkle
            ? 2.4 + Math.random() * 1.2
            : 1.15 + Math.random() * 0.95;
          phases[idx] = Math.random() * Math.PI * 2;
          idx++;
        }
      }
    }

    for (let k = 0; k < coronaCount; k++) {
      const z = Math.random() * 2 - 1;
      const phi = Math.random() * Math.PI * 2;
      const rXY = Math.sqrt(Math.max(0, 1 - z * z));
      baseNormals[idx * 3] = rXY * Math.cos(phi);
      baseNormals[idx * 3 + 1] = rXY * Math.sin(phi);
      baseNormals[idx * 3 + 2] = z;
      baseRadii[idx] = R * (1.03 + Math.random() * 0.12);
      sparkles[idx] = Math.random() > 0.85 ? 1.0 : 0.0;
      sizes[idx] = 1.15 + Math.random() * 1.35;
      phases[idx] = Math.random() * Math.PI * 2;
      idx++;
    }

    const geometry = new THREE.BufferGeometry();
    const positions = new Float32Array(total * 3);
    for (let i = 0; i < total; i++) {
      const r = baseRadii[i];
      positions[i * 3] = baseNormals[i * 3] * r;
      positions[i * 3 + 1] = baseNormals[i * 3 + 1] * r;
      positions[i * 3 + 2] = baseNormals[i * 3 + 2] * r;
    }

    geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute("aNormal", new THREE.BufferAttribute(baseNormals, 3));
    geometry.setAttribute("aOffset", new THREE.BufferAttribute(offsets, 3));
    geometry.setAttribute("aEnergy", new THREE.BufferAttribute(energies, 1));
    geometry.setAttribute("aSize", new THREE.BufferAttribute(sizes, 1));
    geometry.setAttribute("aPhase", new THREE.BufferAttribute(phases, 1));
    geometry.setAttribute("aSparkle", new THREE.BufferAttribute(sparkles, 1));

    this.offsetAttr = geometry.getAttribute("aOffset") as THREE.BufferAttribute;
    this.energyAttr = geometry.getAttribute("aEnergy") as THREE.BufferAttribute;

    const vertexShader = `
      uniform float uTime;
      uniform float uPixelRatio;
      uniform float uNoiseAmp;

      attribute vec3 aNormal;
      attribute vec3 aOffset;
      attribute float aEnergy;
      attribute float aSize;
      attribute float aPhase;
      attribute float aSparkle;

      varying float vFresnel;
      varying float vNoise;
      varying float vEnergy;
      varying float vSparkle;
      varying float vDepth;
      varying float vPhase;

      vec4 permute(vec4 x){ return mod(((x*34.0)+1.0)*x, 289.0); }
      vec4 taylorInvSqrt(vec4 r){ return 1.79284291400159 - 0.85373472095314 * r; }

      float snoise(vec3 v) {
        const vec2 C = vec2(1.0/6.0, 1.0/3.0);
        const vec4 D = vec4(0.0, 0.5, 1.0, 2.0);
        vec3 i  = floor(v + dot(v, C.yyy));
        vec3 x0 = v - i + dot(i, C.xxx);
        vec3 g = step(x0.yzx, x0.xyz);
        vec3 l = 1.0 - g;
        vec3 i1 = min(g.xyz, l.zxy);
        vec3 i2 = max(g.xyz, l.zxy);
        vec3 x1 = x0 - i1 + C.xxx;
        vec3 x2 = x0 - i2 + C.yyy;
        vec3 x3 = x0 - D.yyy;
        i = mod(i, 289.0);
        vec4 p = permute(permute(permute(
                  i.z + vec4(0.0, i1.z, i2.z, 1.0))
                + i.y + vec4(0.0, i1.y, i2.y, 1.0))
                + i.x + vec4(0.0, i1.x, i2.x, 1.0));
        float n_ = 1.0 / 7.0;
        vec3 ns = n_ * D.wyz - D.xzx;
        vec4 j = p - 49.0 * floor(p * ns.z * ns.z);
        vec4 x_ = floor(j * ns.z);
        vec4 y_ = floor(j - 7.0 * x_);
        vec4 x = x_ * ns.x + ns.yyyy;
        vec4 y = y_ * ns.x + ns.yyyy;
        vec4 h = 1.0 - abs(x) - abs(y);
        vec4 b0 = vec4(x.xy, y.xy);
        vec4 b1 = vec4(x.zw, y.zw);
        vec4 s0 = floor(b0) * 2.0 + 1.0;
        vec4 s1 = floor(b1) * 2.0 + 1.0;
        vec4 sh = -step(h, vec4(0.0));
        vec4 a0 = b0.xzyw + s0.xzyw * sh.xxyy;
        vec4 a1 = b1.xzyw + s1.xzyw * sh.zzww;
        vec3 p0 = vec3(a0.xy, h.x);
        vec3 p1 = vec3(a0.zw, h.y);
        vec3 p2 = vec3(a1.xy, h.z);
        vec3 p3 = vec3(a1.zw, h.w);
        vec4 norm = taylorInvSqrt(vec4(dot(p0,p0), dot(p1,p1), dot(p2,p2), dot(p3,p3)));
        p0 *= norm.x; p1 *= norm.y; p2 *= norm.z; p3 *= norm.w;
        vec4 m = max(0.6 - vec4(dot(x0,x0), dot(x1,x1), dot(x2,x2), dot(x3,x3)), 0.0);
        m = m * m;
        return 42.0 * dot(m*m, vec4(dot(p0,x0), dot(p1,x1), dot(p2,x2), dot(p3,x3)));
      }

      void main() {
        float t = uTime * 0.28;
        float n1 = snoise(aNormal * 2.15 + vec3(t, -t * 0.65, t * 0.45));
        float n2 = snoise(aNormal * 4.8 - vec3(t * 0.9, t * 0.5, -t * 0.7)) * 0.42;
        float organic = (n1 + n2) * 0.16 * uNoiseAmp;

        vec3 displaced = position + aNormal * organic + aOffset;

        vec4 mvPosition = modelViewMatrix * vec4(displaced, 1.0);
        vec3 viewNormal = normalize(normalMatrix * aNormal);
        vec3 viewDir = normalize(-mvPosition.xyz);

        float ndv = abs(dot(viewNormal, viewDir));
        vFresnel = pow(1.0 - clamp(ndv, 0.0, 1.0), 1.85);
        vNoise = clamp((n1 + n2) * 0.5 + 0.5, 0.0, 1.0);
        vEnergy = clamp(aEnergy, 0.0, 2.2);
        vSparkle = aSparkle;
        vDepth = smoothstep(-3.0, 2.6, mvPosition.z + 6.9);
        vPhase = aPhase;

        float pulseSize = 1.0 + vEnergy * 0.85 + vFresnel * 0.38;
        float sparkleTwinkle = aSparkle * (0.75 + 0.5 * sin(uTime * 3.4 + aPhase * 5.0));
        float finalSize = aSize * pulseSize * (1.0 + sparkleTwinkle * 0.55);

        gl_PointSize = clamp(finalSize * uPixelRatio * (10.5 / -mvPosition.z), 1.2, 14.0);
        gl_Position = projectionMatrix * mvPosition;
      }
    `;

    // Tuned for crisp visibility on warm limestone (#F9F6F0) with rich burnished bronze & 24k gold
    const fragmentShader = `
      uniform float uTime;

      varying float vFresnel;
      varying float vNoise;
      varying float vEnergy;
      varying float vSparkle;
      varying float vDepth;
      varying float vPhase;

      void main() {
        vec2 uv = gl_PointCoord - vec2(0.5);
        float dist = length(uv);
        if (dist > 0.5) discard;

        float core = smoothstep(0.5, 0.1, dist);
        float glow = pow(core, 1.35);

        vec3 deepBronze   = vec3(0.30, 0.19, 0.04);
        vec3 richGold     = vec3(0.62, 0.45, 0.14);
        vec3 brightGold   = vec3(0.74, 0.58, 0.24);
        vec3 champagneHot = vec3(0.86, 0.72, 0.38);

        float ridgeFactor = clamp(vNoise * 0.7 + vFresnel * 0.85, 0.0, 1.0);
        vec3 col = mix(deepBronze, richGold, smoothstep(0.12, 0.62, ridgeFactor));
        col = mix(col, brightGold, smoothstep(0.45, 0.92, ridgeFactor));

        float energyHeat = clamp(vEnergy * 0.9, 0.0, 1.0);
        col = mix(col, champagneHot, energyHeat);

        if (vSparkle > 0.5) {
          float tw = 0.65 + 0.35 * sin(uTime * 3.8 + vPhase * 7.0);
          col = mix(col, vec3(0.84, 0.71, 0.39), 0.75 * tw);
        }

        float baseAlpha = mix(0.50, 0.98, clamp(vFresnel * 1.1 + vNoise * 0.32, 0.0, 1.0));
        float alpha = clamp(baseAlpha + energyHeat * 0.65 + vSparkle * 0.45, 0.0, 1.0);
        alpha *= glow * mix(0.42, 1.0, vDepth);

        gl_FragColor = vec4(col, alpha);
      }
    `;

    this.material = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uPixelRatio: { value: Math.min(window.devicePixelRatio || 1, 2) },
        uNoiseAmp: { value: this.config.noiseAmp },
      },
      vertexShader,
      fragmentShader,
      transparent: true,
      depthWrite: false,
      blending: THREE.NormalBlending,
    });

    this.points = new THREE.Points(geometry, this.material);
    this.globeGroup.add(this.points);
  }

  triggerShockwave(localNormal: THREE.Vector3, intensity = 1.0) {
    if (this.shockwaves.length >= this.maxShockwaves) {
      this.shockwaves.shift();
    }
    this.shockwaves.push({
      ox: localNormal.x,
      oy: localNormal.y,
      oz: localNormal.z,
      radius: 0.0,
      speed: 2.35 + Math.min(intensity, 1.5) * 0.45,
      amplitude: 28.0 * intensity * this.config.shockForce,
      bandWidth: 0.24,
      freq: 15.0,
      age: 0,
      maxRadius: Math.PI + 0.35,
    });
  }

  private _updateCursorRaycast() {
    if (!this.pointerActive) {
      this.cursorHitValid = false;
      return;
    }
    this.raycaster.setFromCamera(this.pointer, this.camera);
    const hit = this.raycaster.ray.intersectSphere(this.hitSphere, this.tempVec);
    if (hit) {
      this.invQuat.copy(this.globeGroup.quaternion).invert();
      hit.applyQuaternion(this.invQuat).normalize();

      if (this.cursorHitValid) {
        this.cursorTangentVel.subVectors(hit, this.prevCursorLocalDir);
      } else {
        this.cursorTangentVel.set(0, 0, 0);
      }
      this.prevCursorLocalDir.copy(this.cursorLocalDir);
      this.cursorLocalDir.copy(hit);
      this.cursorHitValid = true;
    } else {
      this.cursorHitValid = false;
    }
  }

  private _stepPhysics(dt: number) {
    const count = this.particleCount;
    const normals = this.baseNormals;
    const offsets = this.offsets;
    const vels = this.velocities;
    const energies = this.energies;

    const stiffness = this.config.stiffness;
    const dampFactor = Math.exp(-this.config.damping * dt);
    const energyDecay = Math.exp(-3.4 * dt);

    const activeWaves: Array<{
      ox: number;
      oy: number;
      oz: number;
      radius: number;
      invTwoBandSq: number;
      freq: number;
      amp: number;
      cosMin: number;
      cosMax: number;
    }> = [];

    for (let w = this.shockwaves.length - 1; w >= 0; w--) {
      const sw = this.shockwaves[w];
      sw.age += dt;
      sw.radius += sw.speed * dt;
      if (sw.radius > sw.maxRadius) {
        this.shockwaves.splice(w, 1);
        continue;
      }
      const atten = Math.exp(-sw.age * 1.15);
      const minAng = Math.max(0, sw.radius - sw.bandWidth * 2.1);
      const maxAng = Math.min(Math.PI, sw.radius + sw.bandWidth * 2.1);
      activeWaves.push({
        ox: sw.ox,
        oy: sw.oy,
        oz: sw.oz,
        radius: sw.radius,
        invTwoBandSq: 1.0 / (2.0 * sw.bandWidth * sw.bandWidth),
        freq: sw.freq,
        amp: sw.amplitude * atten,
        cosMin: Math.cos(maxAng),
        cosMax: Math.cos(minAng),
      });
    }

    const hasCursor = this.cursorHitValid;
    const cx = this.cursorLocalDir.x;
    const cy = this.cursorLocalDir.y;
    const cz = this.cursorLocalDir.z;
    const cursorCosLimit = Math.cos(this.config.cursorRadius);
    const cursorInvSpan = 1.0 / Math.max(1.0 - cursorCosLimit, 0.0001);
    const cursorForce = this.config.cursorForce;
    const tvx = this.cursorTangentVel.x * 26.0;
    const tvy = this.cursorTangentVel.y * 26.0;
    const tvz = this.cursorTangentVel.z * 26.0;
    const wCount = activeWaves.length;

    for (let i = 0; i < count; i++) {
      const i3 = i * 3;
      const nx = normals[i3];
      const ny = normals[i3 + 1];
      const nz = normals[i3 + 2];

      let ox = offsets[i3];
      let oy = offsets[i3 + 1];
      let oz = offsets[i3 + 2];

      let vx = vels[i3];
      let vy = vels[i3 + 1];
      let vz = vels[i3 + 2];

      let ax = -stiffness * ox;
      let ay = -stiffness * oy;
      let az = -stiffness * oz;

      let e = energies[i] * energyDecay;

      if (hasCursor) {
        const cDot = nx * cx + ny * cy + nz * cz;
        if (cDot > cursorCosLimit) {
          const t = (cDot - cursorCosLimit) * cursorInvSpan;
          const falloff = t * t * (3.0 - 2.0 * t);
          const radialPush =
            falloff * cursorForce * (0.45 + Math.min(this.pointerSpeed * 14.0, 1.4));
          ax += nx * radialPush + tvx * falloff;
          ay += ny * radialPush + tvy * falloff;
          az += nz * radialPush + tvz * falloff;
          const cursorGlow = falloff * (0.55 + Math.min(this.pointerSpeed * 8.0, 0.8));
          if (cursorGlow > e) e = cursorGlow;
        }
      }

      for (let w = 0; w < wCount; w++) {
        const sw = activeWaves[w];
        const dotVal = nx * sw.ox + ny * sw.oy + nz * sw.oz;
        if (dotVal >= sw.cosMin && dotVal <= sw.cosMax) {
          const clamped = dotVal > 1 ? 1 : dotVal < -1 ? -1 : dotVal;
          const ang = Math.acos(clamped);
          const d = ang - sw.radius;
          const env = Math.exp(-(d * d) * sw.invTwoBandSq);
          const phase = d * sw.freq;
          const radialMag = Math.cos(phase) * env * sw.amp;

          ax += nx * radialMag;
          ay += ny * radialMag;
          az += nz * radialMag;

          const tanMag = Math.sin(phase) * env * sw.amp * 0.35;
          ax += (nx - sw.ox * dotVal) * tanMag;
          ay += (ny - sw.oy * dotVal) * tanMag;
          az += (nz - sw.oz * dotVal) * tanMag;

          const waveGlow = env * Math.min(sw.amp * 0.048, 1.35);
          if (waveGlow > e) e = waveGlow;
        }
      }

      vx = (vx + ax * dt) * dampFactor;
      vy = (vy + ay * dt) * dampFactor;
      vz = (vz + az * dt) * dampFactor;

      ox += vx * dt;
      oy += vy * dt;
      oz += vz * dt;

      const magSq = ox * ox + oy * oy + oz * oz;
      if (magSq > 1.21) {
        const s = 1.1 / Math.sqrt(magSq);
        ox *= s;
        oy *= s;
        oz *= s;
      }

      offsets[i3] = ox;
      offsets[i3 + 1] = oy;
      offsets[i3 + 2] = oz;

      vels[i3] = vx;
      vels[i3 + 1] = vy;
      vels[i3 + 2] = vz;

      energies[i] = e;
    }

    this.offsetAttr.needsUpdate = true;
    this.energyAttr.needsUpdate = true;
  }

  private _bindEvents() {
    const el = this.renderer.domElement;

    this._onPointerMove = (e: PointerEvent) => {
      const rect = el.getBoundingClientRect();
      const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      const ny = -((e.clientY - rect.top) / rect.height) * 2 + 1;

      if (this.pointerActive) {
        const dx = nx - this.pointer.x;
        const dy = ny - this.pointer.y;
        this.pointerSpeed = Math.hypot(dx, dy);
      } else {
        this.pointerSpeed = 0;
      }

      this.prevPointer.copy(this.pointer);
      this.pointer.set(nx, ny);
      this.pointerActive = true;

      this.targetTiltY = nx * 0.25;
      this.targetTiltX = -ny * 0.18;

      if (this.isDragging) {
        const dpx = e.clientX - this.dragStart.x;
        const dpy = e.clientY - this.dragStart.y;
        if (Math.hypot(dpx, dpy) > 4) this.dragMoved = true;
        this.rotVelY = dpx * 0.0045;
        this.rotVelX = dpy * 0.0045;
        this.globeGroup.rotation.y += this.rotVelY;
        this.globeGroup.rotation.x = Math.max(
          -1.2,
          Math.min(1.2, this.globeGroup.rotation.x + this.rotVelX)
        );
        this.dragStart.x = e.clientX;
        this.dragStart.y = e.clientY;
        return;
      }

      this._updateCursorRaycast();
      const now = performance.now();
      if (
        this.cursorHitValid &&
        this.pointerSpeed > 0.022 &&
        now - this.lastMoveWaveTime > 130
      ) {
        const intensity = Math.min(0.45 + this.pointerSpeed * 9.5, 1.35);
        this.triggerShockwave(this.cursorLocalDir.clone(), intensity);
        this.lastMoveWaveTime = now;
      }
    };

    this._onPointerDown = (e: PointerEvent) => {
      this.isDragging = true;
      this.dragMoved = false;
      this.dragStart.x = e.clientX;
      this.dragStart.y = e.clientY;
      el.style.cursor = "grabbing";

      const rect = el.getBoundingClientRect();
      this.pointer.set(
        ((e.clientX - rect.left) / rect.width) * 2 - 1,
        -((e.clientY - rect.top) / rect.height) * 2 + 1
      );
      this.pointerActive = true;
      this._updateCursorRaycast();
    };

    this._onPointerUp = () => {
      el.style.cursor = "grab";
      if (this.isDragging && !this.dragMoved) {
        this._updateCursorRaycast();
        if (this.cursorHitValid) {
          this.triggerShockwave(this.cursorLocalDir.clone(), 1.45);
        } else {
          const front = new THREE.Vector3(
            this.pointer.x * 0.6,
            this.pointer.y * 0.6,
            1.0
          ).normalize();
          this.invQuat.copy(this.globeGroup.quaternion).invert();
          front.applyQuaternion(this.invQuat).normalize();
          this.triggerShockwave(front, 1.2);
        }
      }
      this.isDragging = false;
    };

    this._onPointerLeave = () => {
      this.pointerActive = false;
      this.cursorHitValid = false;
      this.isDragging = false;
      this.pointerSpeed = 0;
      el.style.cursor = "grab";
    };

    this._onResize = () => {
      const w = this.container.clientWidth || 320;
      const h = this.container.clientHeight || 300;
      this.camera.aspect = w / Math.max(h, 1);
      this.camera.position.z = this._computeCameraZ(w, h);
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(w, h);
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.renderer.setPixelRatio(dpr);
      this.material.uniforms.uPixelRatio.value = dpr;
    };

    el.addEventListener("pointermove", this._onPointerMove);
    el.addEventListener("pointerdown", this._onPointerDown);
    window.addEventListener("pointerup", this._onPointerUp);
    el.addEventListener("pointerleave", this._onPointerLeave);
    window.addEventListener("resize", this._onResize);
  }

  private _animate() {
    if (!this.isVisible) {
      this.rafId = null;
      return;
    }
    this.rafId = requestAnimationFrame(() => this._animate());

    const rawDt = this.clock.getDelta();
    const dt = Math.min(rawDt, 0.033);
    const elapsed = this.clock.elapsedTime;

    this.material.uniforms.uTime.value = elapsed;
    this.material.uniforms.uNoiseAmp.value = this.config.noiseAmp;

    if (!this.isDragging) {
      this.rotVelX *= 0.92;
      this.rotVelY *= 0.92;
      this.globeGroup.rotation.y +=
        this.rotVelY +
        (this.config.autoRotate ? this.config.autoRotateSpeed * dt : 0);
      this.globeGroup.rotation.x += this.rotVelX;
      this.globeGroup.rotation.x +=
        (this.targetTiltX - this.globeGroup.rotation.x) * 0.015;
    }

    this.pointerSpeed *= 0.86;
    this.cursorTangentVel.multiplyScalar(0.82);

    this._updateCursorRaycast();
    this._stepPhysics(dt);

    this.renderer.render(this.scene, this.camera);
  }

  destroy() {
    if (this.initialTimer) clearTimeout(this.initialTimer);
    if (this.rafId) cancelAnimationFrame(this.rafId);
    if (this.observer) this.observer.disconnect();
    const el = this.renderer.domElement;
    el.removeEventListener("pointermove", this._onPointerMove);
    el.removeEventListener("pointerdown", this._onPointerDown);
    window.removeEventListener("pointerup", this._onPointerUp);
    el.removeEventListener("pointerleave", this._onPointerLeave);
    window.removeEventListener("resize", this._onResize);
    this.points.geometry.dispose();
    this.material.dispose();
    this.renderer.dispose();
    if (el.parentNode) el.parentNode.removeChild(el);
  }
}

export function GoldGlobe() {
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const globe = new GoldPhysicsGlobe(el);
    return () => {
      globe.destroy();
    };
  }, []);

  return (
    <div
      ref={containerRef}
      aria-label="Interactive 3D gold particle globe — drag to rotate or click for ripple"
      className="relative h-[260px] w-full sm:h-[300px] lg:h-[320px]"
    />
  );
}
