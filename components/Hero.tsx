"use client";

import React, { useEffect, useState } from "react";

interface Petal {
  id: number;
  left: number;
  size: number;
  delay: number;
  duration: number;
}

export default function Hero() {
  const [petals, setPetals] = useState<Petal[]>([]);

  useEffect(() => {
    // Generate 25 petals with random parameters
    const spawnedPetals = Array.from({ length: 25 }).map((_, idx) => ({
      id: idx,
      left: Math.random() * 100,
      size: Math.random() * 16 + 8, // 8px to 24px
      delay: Math.random() * -10, // negative delay so some start mid-fall
      duration: Math.random() * 5 + 7 // 7s to 12s
    }));
    setPetals(spawnedPetals);
  }, []);

  // Intro hearts configuration
  const introHearts = [
    { id: 1, emoji: "💖", top: "-10%", left: "-10%" },
    { id: 2, emoji: "❤️", top: "-10%", left: "110%" },
    { id: 3, emoji: "💕", top: "110%", left: "-10%" },
    { id: 4, emoji: "🌸", top: "110%", left: "110%" },
    { id: 5, emoji: "💗", top: "-20%", left: "50%" },
    { id: 6, emoji: "💝", top: "120%", left: "50%" },
    { id: 7, emoji: "💘", top: "50%", left: "-20%" },
    { id: 8, emoji: "❤️", top: "50%", left: "120%" },
  ];

  return (
    <section 
      id="hero" 
      className="relative min-h-screen flex flex-col items-center justify-center bg-gradient-to-b from-pink-100 via-pink-200 to-rose-300 overflow-hidden text-center px-4"
    >
      {/* Dynamic Keyframes for Page Intro & Settle */}
      <style jsx global>{`
        @keyframes fly-to-center {
          0% {
            top: var(--start-top);
            left: var(--start-left);
            transform: scale(0.2) rotate(0deg);
            opacity: 0.2;
          }
          100% {
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%) scale(3) rotate(360deg);
            opacity: 0;
          }
        }
        .intro-heart {
          position: absolute;
          animation: fly-to-center 1.6s forwards cubic-bezier(0.1, 0.8, 0.3, 1);
          font-size: 2.5rem;
          pointer-events: none;
          z-index: 40;
        }
        @keyframes settle-in {
          0% {
            opacity: 0;
            transform: translateY(40px) scale(0.95);
          }
          100% {
            opacity: 1;
            transform: translateY(0) scale(1);
          }
        }
        .hero-settle {
          animation: settle-in 1.4s forwards cubic-bezier(0.16, 1, 0.3, 1);
          animation-delay: 1.2s;
          opacity: 0;
        }
        @keyframes subtitle-fade-in {
          0% {
            opacity: 0;
          }
          100% {
            opacity: 1;
          }
        }
        .hero-subtitle {
          animation: subtitle-fade-in 1.2s forwards ease-out;
          animation-delay: 2.4s;
          opacity: 0;
        }
      `}</style>

      {/* Intro Flying Hearts */}
      {introHearts.map((heart) => (
        <div
          key={heart.id}
          className="intro-heart"
          style={{
            "--start-top": heart.top,
            "--start-left": heart.left,
          } as React.CSSProperties}
        >
          {heart.emoji}
        </div>
      ))}

      {/* Cherry Blossom Petals Background */}
      <div className="absolute inset-0 pointer-events-none z-10 overflow-hidden">
        {petals.map((petal) => (
          <div
            key={petal.id}
            style={{
              left: `${petal.left}%`,
              fontSize: `${petal.size}px`,
              animationDelay: `${petal.delay}s`,
              animationDuration: `${petal.duration}s`,
            }}
            className="absolute text-pink-300 opacity-60 animate-fall select-none pointer-events-none"
          >
            🌸
          </div>
        ))}
      </div>

      {/* Main Hero Settle Card */}
      <div className="hero-settle z-20 max-w-2xl px-6 py-12 rounded-3xl bg-white/10 backdrop-blur-[2px] border border-white/20 shadow-xl flex flex-col items-center">
        <h1 className="text-5xl md:text-7xl font-bold font-serif text-rose-600 mb-6 drop-shadow-sm tracking-wide animate-pulse-glow">
          Hey Tanisha 🌸
        </h1>
        <p className="hero-subtitle text-lg md:text-xl font-medium text-rose-700/80 max-w-md">
          I made this just for you... keep scrolling 💕
        </p>
      </div>

      {/* Bouncing Arrow Indicator */}
      <div className="absolute bottom-10 z-20 flex flex-col items-center justify-center text-rose-500 animate-arrow-bounce">
        <span className="text-xs uppercase tracking-widest font-semibold mb-2 text-rose-700/60">Scroll Down</span>
        <svg
          className="w-6 h-6 stroke-current"
          fill="none"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="2"
          viewBox="0 0 24 24"
        >
          <path d="M19 14l-7 7m0 0l-7-7m7 7V3" />
        </svg>
      </div>
    </section>
  );
}
