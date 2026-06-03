"use client";

import React, { useEffect, useState } from "react";

interface Sparkle {
  id: number;
  x: number;
  y: number;
  char: string;
}

export default function CursorTrail() {
  const [sparkles, setSparkles] = useState<Sparkle[]>([]);

  useEffect(() => {
    let lastTime = 0;
    const chars = ["✨", "💖", "⭐", "🌸", "✨", "💕", "💫"];

    const handlePointerMove = (e: MouseEvent | TouchEvent) => {
      const now = Date.now();
      if (now - lastTime < 50) return; // throttle to every 50ms
      lastTime = now;

      let clientX = 0;
      let clientY = 0;

      if (window.TouchEvent && e instanceof TouchEvent) {
        if (e.touches.length === 0) return;
        clientX = e.touches[0].clientX;
        clientY = e.touches[0].clientY;
      } else {
        const mouseEvent = e as MouseEvent;
        clientX = mouseEvent.clientX;
        clientY = mouseEvent.clientY;
      }

      const id = now + Math.random();
      const randomChar = chars[Math.floor(Math.random() * chars.length)];

      const newSparkle: Sparkle = {
        id,
        x: clientX,
        y: clientY,
        char: randomChar,
      };

      setSparkles((prev) => [...prev, newSparkle].slice(-40)); // Cap to max 40 sparkles for performance

      setTimeout(() => {
        setSparkles((prev) => prev.filter((s) => s.id !== id));
      }, 800);
    };

    window.addEventListener("mousemove", handlePointerMove, { passive: true });
    window.addEventListener("touchmove", handlePointerMove, { passive: true });

    return () => {
      window.removeEventListener("mousemove", handlePointerMove);
      window.removeEventListener("touchmove", handlePointerMove);
    };
  }, []);

  return (
    <div className="fixed inset-0 pointer-events-none z-[9999] overflow-hidden">
      {sparkles.map((sparkle) => (
        <div
          key={sparkle.id}
          style={{
            left: `${sparkle.x}px`,
            top: `${sparkle.y}px`,
            animation: "sparkle-fade 0.8s forwards ease-out",
          }}
          className="absolute text-lg select-none pointer-events-none"
        >
          {sparkle.char}
        </div>
      ))}
    </div>
  );
}
