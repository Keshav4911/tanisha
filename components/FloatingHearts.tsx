"use client";

import React, { useEffect, useState } from "react";

interface Heart {
  id: number;
  x: number; // horizontal position in percentage (0 - 95)
  size: number; // size in px (14px - 28px)
  duration: number; // float up duration (4s - 9s)
  swayDuration: number; // sway duration (2s - 4s)
  emoji: string;
}

export default function FloatingHearts() {
  const [hearts, setHearts] = useState<Heart[]>([]);

  useEffect(() => {
    const emojis = ["❤️", "🧡", "💛", "💚", "💙", "💜", "🩷", "💗", "💓", "💞", "💕", "🌸", "✨", "💫", "🌟"];
    
    const spawnHeart = () => {
      const id = Date.now() + Math.random();
      const x = Math.random() * 95; // avoid clipping
      const size = Math.random() * 14 + 14; // 14px to 28px
      const duration = Math.random() * 5 + 4; // 4s to 9s
      const swayDuration = Math.random() * 2 + 2; // 2s to 4s
      const emoji = emojis[Math.floor(Math.random() * emojis.length)];

      const newHeart: Heart = { id, x, size, duration, swayDuration, emoji };
      setHearts((prev) => [...prev, newHeart].slice(-25)); // Cap active elements to 25
    };

    spawnHeart();
    const interval = setInterval(spawnHeart, 500); // spawn slightly faster
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="fixed inset-0 pointer-events-none z-30 overflow-hidden">
      {/* Styles block for independent sway and float-up */}
      <style jsx>{`
        @keyframes float-up-basic {
          0% {
            transform: translateY(0);
            opacity: 0;
          }
          10% {
            opacity: 0.85;
          }
          90% {
            opacity: 0.85;
          }
          100% {
            transform: translateY(-115vh);
            opacity: 0;
          }
        }
        @keyframes sway-basic {
          0%, 100% {
            margin-left: -15px;
          }
          50% {
            margin-left: 15px;
          }
        }
        .heart-particle {
          position: absolute;
          bottom: -40px;
          select-none: none;
          pointer-events: none;
        }
      `}</style>

      {hearts.map((heart) => (
        <div
          key={heart.id}
          style={{
            left: `${heart.x}%`,
            fontSize: `${heart.size}px`,
            animation: `float-up-basic ${heart.duration}s linear forwards, sway-basic ${heart.swayDuration}s ease-in-out infinite`,
          }}
          className="heart-particle"
        >
          {heart.emoji}
        </div>
      ))}
    </div>
  );
}
