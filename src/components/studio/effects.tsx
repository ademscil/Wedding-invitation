'use client';
import { useEffect, useRef } from 'react';
import {
  Scene,
  WebGLRenderer,
  PerspectiveCamera,
  Mesh,
  MeshBasicMaterial,
  DoubleSide,
  ShapeGeometry,
  Shape,
} from 'three';

export function Atmosphere({ effect }: { effect: 'petals' | 'stars' }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const el = canvas.current!;
    const context = el.getContext('webgl2', { alpha: true, antialias: true });
    if (!context) return;
    const renderer = new WebGLRenderer({
      canvas: el,
      context,
      alpha: true,
      antialias: true,
    });
    renderer.setSize(540, 960, false);
    const scene = new Scene(),
      camera = new PerspectiveCamera(50, 9 / 16, 0.1, 40);
    camera.position.z = 10;
    const stars = effect === 'stars';
    const shape = new Shape();
    if (stars) {
      for (let i = 0; i < 8; i++) {
        const r = i % 2 ? 0.18 : 1,
          a = (i * Math.PI) / 4;
        if (i === 0) shape.moveTo(1, 0);
        else shape.lineTo(Math.cos(a) * r, Math.sin(a) * r);
      }
      shape.closePath();
    } else {
      shape.moveTo(0, -1);
      shape.bezierCurveTo(-1, 0.2, -0.7, 1, 0, 0.95);
      shape.bezierCurveTo(0.9, 0.8, 0.6, -0.4, 0, -1);
    }
    const geometry = new ShapeGeometry(shape);
    const particles = Array.from({ length: stars ? 42 : 20 }, (_, i) => {
      const material = new MeshBasicMaterial({
        color: stars ? 0xffdf96 : [0xffc9ba, 0xd39a63, 0xffffed][i % 3],
        transparent: true,
        side: DoubleSide,
        depthWrite: false,
      });
      const mesh = new Mesh(geometry, material);
      mesh.scale.setScalar((stars ? 0.021 : 0.06) * (1 + Math.random()));
      const x = Math.random() * 6 - 3,
        y = Math.random() * 12;
      mesh.position.z = Math.random() * 4 - 2;
      scene.add(mesh);
      return { mesh, x, y, speed: 0.2 + Math.random() * 0.4 };
    });
    let frame = 0,
      last = 0;
    function animate(now: number) {
      frame = requestAnimationFrame(animate);
      if (now - last < 32) return;
      last = now;
      const t = now / 1000;
      for (const { mesh, x, y, speed } of particles) {
        mesh.position.x = x + Math.sin(t * speed + y) * (stars ? 0.08 : 0.58);
        mesh.position.y = 6 - ((y + t * speed * (stars ? 0.15 : 1)) % 12);
        mesh.rotation.set(
          stars ? 0 : t * speed * 2,
          stars ? 0 : t + x,
          t * speed + x
        );
        mesh.material.opacity = stars ? 0.5 + 0.4 * Math.sin(t * 1.8 + y) : 0.7;
      }
      renderer.render(scene, camera);
    }
    frame = requestAnimationFrame(animate);
    return () => {
      cancelAnimationFrame(frame);
      geometry.dispose();
      particles.forEach((p) => p.mesh.material.dispose());
      renderer.dispose();
    };
  }, [effect]);
  return (
    <canvas
      ref={canvas}
      aria-hidden
      className="pointer-events-none absolute inset-0 h-full w-full"
    />
  );
}
