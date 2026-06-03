"use client";

import React, { useEffect, useRef } from "react";

interface LoveParticleItem {
  x0: number;
  y0: number;
  angle: number;
  distance: number;
  emoji: string;
  size: number;
  createdAt: number;
}

export default function LoveParticles() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const particlesRef = useRef<LoveParticleItem[]>([]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animId: number;

    const resize = () => {
      if (canvas) {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
      }
    };
    window.addEventListener("resize", resize);
    resize();

    // Burst generator (every 3 seconds)
    const emojis = ["❤️", "💖", "💕", "💗", "💓", "💜", "💛", "🌸"];
    const interval = setInterval(() => {
      if (!canvas) return;
      const burstX = Math.random() * canvas.width;
      const burstY = Math.random() * canvas.height;

      // Burst of 8 particles exploding outward
      for (let i = 0; i < 8; i++) {
        const angle = (i * Math.PI * 2) / 8 + (Math.random() * 0.4 - 0.2); // distributed in 8 directions with slight variation
        const distance = Math.random() * 40 + 60; // 60px to 100px
        const emoji = emojis[Math.floor(Math.random() * emojis.length)];
        const size = Math.random() * 6 + 12; // 12px to 18px

        particlesRef.current.push({
          x0: burstX,
          y0: burstY,
          angle,
          distance,
          emoji,
          size,
          createdAt: performance.now(),
        });
      }
    }, 3000);

    // Animation Loop
    const draw = (timestamp: number) => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      const active: LoveParticleItem[] = [];

      particlesRef.current.forEach((p) => {
        const elapsed = timestamp - p.createdAt;
        const progress = Math.min(elapsed / 1200, 1); // 1200ms lifetime

        if (progress < 1) {
          const currentDistance = p.distance * progress;
          // Calculate polar offset
          const x = p.x0 + Math.cos(p.angle) * currentDistance;
          const y = p.y0 + Math.sin(p.angle) * currentDistance;
          const opacity = 1 - progress;

          ctx.save();
          ctx.globalAlpha = opacity;
          ctx.font = `${p.size}px Arial, sans-serif`;
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.fillText(p.emoji, x, y);
          ctx.restore();

          active.push(p);
        }
      });

      particlesRef.current = active;
      animId = requestAnimationFrame(draw);
    };

    animId = requestAnimationFrame(draw);

    return () => {
      window.removeEventListener("resize", resize);
      clearInterval(interval);
      cancelAnimationFrame(animId);
    };
  }, []);

  return (
    <canvas 
      ref={canvasRef} 
      className="fixed inset-0 w-full h-full pointer-events-none z-40" 
    />
  );
}
