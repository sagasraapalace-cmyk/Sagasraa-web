"use client";

import React, { useEffect, useRef, useState } from "react";
import clsx from "clsx";

/**
 * Whisper-soft 1px gold cursor halo for desktop fine-pointer devices.
 * Smoothly trails the pointer and gently expands over interactive elements.
 */
export function GoldCursorHalo() {
  const ringRef = useRef<HTMLDivElement | null>(null);
  const [enabled, setEnabled] = useState(false);
  const [visible, setVisible] = useState(false);
  const [hovered, setHovered] = useState(false);

  useEffect(() => {
    const isFine = window.matchMedia("(pointer: fine)").matches;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!isFine || reduced) return;

    setEnabled(true);

    let targetX = -100;
    let targetY = -100;
    let currentX = -100;
    let currentY = -100;
    let rafId = 0;

    const onMove = (e: MouseEvent) => {
      targetX = e.clientX;
      targetY = e.clientY;
      setVisible(true);

      const el = e.target as HTMLElement | null;
      const interactive = Boolean(
        el?.closest("a, button, [role='tab'], input, select, textarea")
      );
      setHovered(interactive);
    };

    const onLeave = () => setVisible(false);

    const tick = () => {
      currentX += (targetX - currentX) * 0.16;
      currentY += (targetY - currentY) * 0.16;
      if (ringRef.current) {
        ringRef.current.style.transform = `translate3d(${currentX - 14}px, ${currentY - 14}px, 0)`;
      }
      rafId = requestAnimationFrame(tick);
    };

    window.addEventListener("mousemove", onMove, { passive: true });
    document.addEventListener("mouseleave", onLeave);
    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("mousemove", onMove);
      document.removeEventListener("mouseleave", onLeave);
    };
  }, []);

  if (!enabled) return null;

  return (
    <div
      ref={ringRef}
      aria-hidden="true"
      className={clsx(
        "pointer-events-none fixed left-0 top-0 z-[55] h-7 w-7 rounded-full border border-[#C5A049]/65 transition-[opacity,width,height,border-color,background-color] duration-300 will-change-transform",
        visible ? "opacity-100" : "opacity-0",
        hovered && "scale-150 border-[#C5A049] bg-[#C5A049]/10"
      )}
    />
  );
}
