"use client";
import { useEffect, useRef, useState } from "react";

const BASE_CLASSES =
  "fixed top-0 left-0 w-5 h-5 pointer-events-none z-[9999] transition-[transform,background-color,border-color] duration-150 ease-out will-change-transform";
const IDLE_CLASSES = "border border-[var(--ch-gold-500)] bg-transparent";
const HOVER_CLASSES =
  "bg-[var(--ch-gold-500)]/20 border-2 border-[var(--ch-gold-400)]";
const CLICK_CLASSES =
  "bg-[var(--ch-gold-500)]/60 border border-[var(--ch-gold-300)]";

export function CustomCursor() {
  const cursorRef = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (
      !window.matchMedia("(hover: hover) and (pointer: fine)").matches ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }
    setVisible(true);

    let mouseX = -100;
    let mouseY = -100;
    let currentX = -100;
    let currentY = -100;
    let rafId = 0;
    let isHovering = false;
    let isClicked = false;

    const applyTransform = () => {
      if (!cursorRef.current) return;
      const scale = isClicked ? 0.75 : isHovering ? 1.55 : 1;
      cursorRef.current.style.transform = `translate3d(${currentX - 10}px, ${currentY - 10}px, 0) scale(${scale})`;
    };

    const updateAppearance = () => {
      if (!cursorRef.current) return;
      const variant = isClicked
        ? CLICK_CLASSES
        : isHovering
        ? HOVER_CLASSES
        : IDLE_CLASSES;
      cursorRef.current.className = `${BASE_CLASSES} ${variant}`;
      applyTransform();
    };

    const loop = () => {
      const dx = mouseX - currentX;
      const dy = mouseY - currentY;
      currentX += dx * 0.28;
      currentY += dy * 0.28;
      applyTransform();

      if (Math.abs(dx) > 0.2 || Math.abs(dy) > 0.2) {
        rafId = requestAnimationFrame(loop);
      } else {
        currentX = mouseX;
        currentY = mouseY;
        applyTransform();
        rafId = 0;
      }
    };

    const startLoop = () => {
      if (!rafId) {
        rafId = requestAnimationFrame(loop);
      }
    };

    const onMouseMove = (e: MouseEvent) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      startLoop();
    };

    const onMouseOver = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      const nextHover = !!(
        target &&
        (target.tagName === "A" ||
          target.tagName === "BUTTON" ||
          target.closest("a") ||
          target.closest("button"))
      );
      if (nextHover !== isHovering) {
        isHovering = nextHover;
        updateAppearance();
      }
    };

    const onMouseDown = () => {
      if (!isClicked) {
        isClicked = true;
        updateAppearance();
      }
    };

    const onMouseUp = () => {
      if (isClicked) {
        isClicked = false;
        updateAppearance();
      }
    };

    window.addEventListener("mousemove", onMouseMove, { passive: true });
    window.addEventListener("mouseover", onMouseOver, { passive: true });
    window.addEventListener("mousedown", onMouseDown, { passive: true });
    window.addEventListener("mouseup", onMouseUp, { passive: true });

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener("mousemove", onMouseMove);
      window.removeEventListener("mouseover", onMouseOver);
      window.removeEventListener("mousedown", onMouseDown);
      window.removeEventListener("mouseup", onMouseUp);
    };
  }, []);

  if (!visible) return null;

  return (
    <div
      ref={cursorRef}
      className={`${BASE_CLASSES} ${IDLE_CLASSES}`}
      style={{
        clipPath: "polygon(50% 0%, 100% 25%, 100% 75%, 50% 100%, 0% 75%, 0% 25%)",
      }}
    />
  );
}
