'use client';

import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';

const SLIDE_PALETTES = [
  { primary: 0x475569, secondary: 0xd97706 }, // Collectorate: Slate & Amber
  { primary: 0x0f766e, secondary: 0xf59e0b }, // Bhavan: Deep Teal & Gold
  { primary: 0x047857, secondary: 0xea580c }, // Fort: Emerald & Warm Orange
  { primary: 0x6d28d9, secondary: 0xd97706 }, // Temple/Trust: Plum & Saffron
  { primary: 0x0d9488, secondary: 0xca8a04 }, // Tadoba/Forest: Forest Teal & Ochre
];

export default function HeroThreeBackdrop({ activeSlide = 0 }) {
  const containerRef = useRef(null);
  const targetColorsRef = useRef({
    primary: new THREE.Color(SLIDE_PALETTES[0].primary),
    secondary: new THREE.Color(SLIDE_PALETTES[0].secondary),
  });

  useEffect(() => {
    const palette = SLIDE_PALETTES[activeSlide % SLIDE_PALETTES.length];
    targetColorsRef.current.primary.setHex(palette.primary);
    targetColorsRef.current.secondary.setHex(palette.secondary);
  }, [activeSlide]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || 560;

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0xe2e8f0, 0.022);

    const camera = new THREE.PerspectiveCamera(55, width / height, 0.1, 100);
    camera.position.set(0, 3.2, 11);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setClearColor(0x000000, 0);
    container.appendChild(renderer.domElement);

    // 1. Cadastral / Topographical Wireframe Terrain
    const planeGeo = new THREE.PlaneGeometry(36, 22, 48, 32);
    planeGeo.rotateX(-Math.PI / 2.2);

    const basePositions = Float32Array.from(planeGeo.attributes.position.array);

    const terrainMat = new THREE.MeshBasicMaterial({
      color: SLIDE_PALETTES[0].primary,
      wireframe: true,
      transparent: true,
      opacity: 0.24,
    });
    const terrainMesh = new THREE.Mesh(planeGeo, terrainMat);
    terrainMesh.position.set(0, -2.6, -3);
    scene.add(terrainMesh);

    // 2. Floating Atmospheric Particles
    const particleCount = 160;
    const particleGeo = new THREE.BufferGeometry();
    const particlePositions = new Float32Array(particleCount * 3);
    const particleSpeeds = new Float32Array(particleCount);

    for (let i = 0; i < particleCount; i++) {
      particlePositions[i * 3] = (Math.random() - 0.5) * 28;
      particlePositions[i * 3 + 1] = (Math.random() - 0.3) * 12;
      particlePositions[i * 3 + 2] = (Math.random() - 0.5) * 16 - 2;
      particleSpeeds[i] = 0.2 + Math.random() * 0.5;
    }

    particleGeo.setAttribute('position', new THREE.BufferAttribute(particlePositions, 3));

    const particleMat = new THREE.PointsMaterial({
      color: SLIDE_PALETTES[0].secondary,
      size: 0.085,
      transparent: true,
      opacity: 0.75,
      blending: THREE.AdditiveBlending,
    });
    const particles = new THREE.Points(particleGeo, particleMat);
    scene.add(particles);

    // Mouse parallax
    const mouse = { x: 0, y: 0, targetX: 0, targetY: 0 };
    const handleMouseMove = (e) => {
      const rect = container.getBoundingClientRect();
      mouse.targetX = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
      mouse.targetY = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    };
    window.addEventListener('mousemove', handleMouseMove, { passive: true });

    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || 560;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', handleResize);

    let animId;
    const clock = new THREE.Clock();

    const animate = () => {
      animId = requestAnimationFrame(animate);
      const t = clock.getElapsedTime();

      // Smoothly interpolate colors to match active slide
      terrainMat.color.lerp(targetColorsRef.current.primary, 0.04);
      particleMat.color.lerp(targetColorsRef.current.secondary, 0.04);

      // Animate terrain waves
      const posAttr = planeGeo.attributes.position;
      for (let i = 0; i < posAttr.count; i++) {
        const bx = basePositions[i * 3];
        const by = basePositions[i * 3 + 1];
        const bz = basePositions[i * 3 + 2];
        const wave =
          Math.sin(bx * 0.35 + t * 0.65) * 0.45 +
          Math.cos(bz * 0.4 + t * 0.5) * 0.35;
        posAttr.setY(i, by + wave);
      }
      posAttr.needsUpdate = true;

      // Animate floating particles
      const pAttr = particleGeo.attributes.position;
      for (let i = 0; i < particleCount; i++) {
        let py = pAttr.getY(i) + particleSpeeds[i] * 0.008;
        if (py > 6.5) py = -3.5;
        pAttr.setY(i, py);
      }
      pAttr.needsUpdate = true;
      particles.rotation.y = t * 0.025;

      // Smooth camera parallax
      mouse.x += (mouse.targetX - mouse.x) * 0.05;
      mouse.y += (mouse.targetY - mouse.y) * 0.05;
      camera.position.x = mouse.x * 0.9;
      camera.position.y = 3.2 - mouse.y * 0.45;
      camera.lookAt(0, 0.2, -2);

      renderer.render(scene, camera);
    };

    animate();

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('resize', handleResize);
      if (renderer.domElement && container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
      planeGeo.dispose();
      terrainMat.dispose();
      particleGeo.dispose();
      particleMat.dispose();
      renderer.dispose();
    };
  }, []);

  return (
    <div
      ref={containerRef}
      className="absolute inset-0 w-full h-full pointer-events-none overflow-hidden"
      aria-hidden="true"
    />
  );
}
