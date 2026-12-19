"use client";
import { useEffect, useRef } from "react";

interface Node {
  x: number;
  y: number;
  size: number;
  baseAlpha: number;
}

export function HiveNetwork() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (
      window.innerWidth < 768 ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    let viewW = window.innerWidth;
    let viewH = window.innerHeight;
    canvas.width = Math.floor(viewW * dpr);
    canvas.height = Math.floor(viewH * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const nodes: Node[] = Array.from({ length: 12 }).map(() => ({
      x: Math.random() * viewW,
      y: Math.random() * viewH,
      size: Math.random() * 2.5 + 2,
      baseAlpha: Math.random() * 0.25 + 0.1,
    }));

    let mouseX = -1000;
    let mouseY = -1000;
    let rafId = 0;
    let isTicking = false;

    const draw = () => {
      ctx.clearRect(0, 0, viewW, viewH);
      const maxDist = 190;

      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i];
        const dx = mouseX - n.x;
        const dy = mouseY - n.y;
        const distSq = dx * dx + dy * dy;
        const isNear = distSq < maxDist * maxDist;

        ctx.fillStyle = isNear
          ? "rgba(244, 162, 39, 0.8)"
          : `rgba(244, 162, 39, ${n.baseAlpha})`;
        ctx.beginPath();
        ctx.arc(n.x, n.y, isNear ? n.size * 1.35 : n.size, 0, Math.PI * 2);
        ctx.fill();

        if (isNear) {
          const dist = Math.sqrt(distSq);
          const alpha = (1 - dist / maxDist) * 0.35;
          ctx.strokeStyle = `rgba(244, 162, 39, ${alpha})`;
          ctx.lineWidth = 1;
          ctx.setLineDash([4, 4]);
          ctx.beginPath();
          ctx.moveTo(n.x, n.y);
          ctx.lineTo(mouseX, mouseY);
          ctx.stroke();
          ctx.setLineDash([]);
        }
      }
      isTicking = false;
    };

    const onMouseMove = (e: MouseEvent) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      if (!isTicking) {
        isTicking = true;
        rafId = requestAnimationFrame(draw);
      }
    };

    const onResize = () => {
      viewW = window.innerWidth;
      viewH = window.innerHeight;
      canvas.width = Math.floor(viewW * dpr);
      canvas.height = Math.floor(viewH * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      draw();
    };

    window.addEventListener("mousemove", onMouseMove, { passive: true });
    window.addEventListener("resize", onResize, { passive: true });
    draw();

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener("mousemove", onMouseMove);
      window.removeEventListener("resize", onResize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 pointer-events-none -z-10 w-full h-full hidden md:block"
    />
  );
}
