import { useEffect, useRef } from "react";
import * as THREE from "three";

interface OrbitSphere3DProps {
  className?: string;
  accentColor?: string;
  secondaryColor?: string;
  animationsEnabled?: boolean;
  speed?: number;
}

export function OrbitSphere3D({
  className = "",
  accentColor = "#a855f7",
  secondaryColor = "#22d3ee",
  animationsEnabled = true,
  speed = 1,
}: OrbitSphere3DProps) {
  const hostRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return undefined;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "low-power" });
    } catch {
      return undefined;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setClearColor(0x000000, 0);
    host.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 100);
    camera.position.z = 5.4;

    const group = new THREE.Group();
    scene.add(group);

    const count = 900;
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    const c1 = new THREE.Color(accentColor);
    const c2 = new THREE.Color(secondaryColor);
    const tmp = new THREE.Color();

    for (let i = 0; i < count; i += 1) {
      const phi = Math.acos(1 - (2 * (i + 0.5)) / count);
      const theta = Math.PI * (1 + Math.sqrt(5)) * i;
      const radius = 1.28 + (Math.random() - 0.5) * 0.08;
      positions[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = radius * Math.cos(phi);
      positions[i * 3 + 2] = radius * Math.sin(phi) * Math.sin(theta);
      tmp.copy(c1).lerp(c2, (Math.sin(phi) + Math.cos(theta) * 0.5 + 1) / 2.5);
      colors[i * 3] = tmp.r;
      colors[i * 3 + 1] = tmp.g;
      colors[i * 3 + 2] = tmp.b;
    }

    const particleGeo = new THREE.BufferGeometry();
    particleGeo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    particleGeo.setAttribute("color", new THREE.BufferAttribute(colors, 3));
    const particleMat = new THREE.PointsMaterial({ size: 0.042, vertexColors: true, transparent: true, opacity: 0.85, blending: THREE.AdditiveBlending, depthWrite: false });
    const points = new THREE.Points(particleGeo, particleMat);
    group.add(points);

    const coreGeo = new THREE.SphereGeometry(0.95, 24, 24);
    const coreMat = new THREE.MeshBasicMaterial({ color: c1, transparent: true, opacity: 0.14 });
    group.add(new THREE.Mesh(coreGeo, coreMat));

    const ringGeo1 = new THREE.TorusGeometry(1.78, 0.008, 8, 96);
    const ringMat1 = new THREE.MeshBasicMaterial({ color: c2, transparent: true, opacity: 0.45 });
    const ring1 = new THREE.Mesh(ringGeo1, ringMat1);
    ring1.rotation.x = Math.PI * 0.36;
    ring1.rotation.y = Math.PI * 0.12;
    group.add(ring1);

    const ringGeo2 = new THREE.TorusGeometry(2.12, 0.006, 8, 96);
    const ringMat2 = new THREE.MeshBasicMaterial({ color: c1, transparent: true, opacity: 0.32 });
    const ring2 = new THREE.Mesh(ringGeo2, ringMat2);
    ring2.rotation.x = Math.PI * 0.62;
    ring2.rotation.z = Math.PI * 0.2;
    group.add(ring2);

    const nodeGeo = new THREE.SphereGeometry(0.065, 16, 16);
    const nodeMat = new THREE.MeshBasicMaterial({ color: c2 });
    const node1 = new THREE.Mesh(nodeGeo, nodeMat);
    node1.position.set(1.78, 0, 0);
    ring1.add(node1);

    const node2Geo = new THREE.SphereGeometry(0.055, 16, 16);
    const node2Mat = new THREE.MeshBasicMaterial({ color: 0xffffff });
    const node2 = new THREE.Mesh(node2Geo, node2Mat);
    node2.position.set(-2.12, 0, 0);
    ring2.add(node2);

    let resizeRaf = 0;
    const resize = () => {
      const rect = host.getBoundingClientRect();
      const w = Math.max(1, rect.width);
      const h = Math.max(1, rect.height);
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    };
    const ro = new ResizeObserver(() => {
      if (resizeRaf) window.cancelAnimationFrame(resizeRaf);
      resizeRaf = window.requestAnimationFrame(resize);
    });
    ro.observe(host);
    resize();

    let pointerX = 0;
    let pointerY = 0;
    const onMove = (e: PointerEvent) => {
      const rect = host.getBoundingClientRect();
      pointerX = ((e.clientX - rect.left) / Math.max(1, rect.width) - 0.5) * 0.6;
      pointerY = ((e.clientY - rect.top) / Math.max(1, rect.height) - 0.5) * 0.4;
    };
    host.addEventListener("pointermove", onMove);

    let frame = 0;
    const clock = new THREE.Clock();
    const tick = () => {
      const elapsed = clock.getElapsedTime() * speed;
      points.rotation.y = elapsed * 0.16;
      points.rotation.x = Math.sin(elapsed * 0.25) * 0.12;
      ring1.rotation.z = elapsed * 0.35;
      ring2.rotation.z = -elapsed * 0.22;
      group.rotation.y += (pointerX - group.rotation.y) * 0.04;
      group.rotation.x += (pointerY - group.rotation.x) * 0.04;
      renderer.render(scene, camera);
      if (animationsEnabled) frame = window.requestAnimationFrame(tick);
    };
    tick();

    return () => {
      if (frame) window.cancelAnimationFrame(frame);
      if (resizeRaf) window.cancelAnimationFrame(resizeRaf);
      ro.disconnect();
      host.removeEventListener("pointermove", onMove);
      particleGeo.dispose();
      particleMat.dispose();
      coreGeo.dispose();
      coreMat.dispose();
      ringGeo1.dispose();
      ringMat1.dispose();
      ringGeo2.dispose();
      ringMat2.dispose();
      nodeGeo.dispose();
      nodeMat.dispose();
      node2Geo.dispose();
      node2Mat.dispose();
      renderer.dispose();
      if (renderer.domElement.parentElement === host) host.removeChild(renderer.domElement);
    };
  }, [accentColor, secondaryColor, animationsEnabled, speed]);

  return <div ref={hostRef} aria-hidden="true" className={`pointer-events-auto relative [&_canvas]:h-full [&_canvas]:w-full ${className}`} />;
}
