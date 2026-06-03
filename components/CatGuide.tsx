"use client";

import React, { useEffect, useRef, useState } from "react";

interface Star {
  x: number;
  y: number;
  size: number;
  twinkleSpeed: number;
  phase: number;
}

interface ShootingStar {
  x: number;
  y: number;
  dx: number;
  dy: number;
  length: number;
  opacity: number;
  speed: number;
}

export default function CatGuide() {
  const [mood, setMood] = useState<"sitting" | "scrolling-down" | "scrolling-up" | "bottom">("sitting");
  const [hintBubble, setHintBubble] = useState<string | null>(null);
  
  // Overlay state
  const [isOverlayOpen, setIsOverlayOpen] = useState(false);
  const [isFadingOut, setIsFadingOut] = useState(false);

  const lastScrollY = useRef(0);
  const scrollTimeout = useRef<NodeJS.Timeout | null>(null);
  const overlayCanvasRef = useRef<HTMLCanvasElement | null>(null);

  // Scroll reactions
  useEffect(() => {
    const handleScroll = () => {
      const scrollY = window.scrollY;
      const windowHeight = window.innerHeight;
      const documentHeight = document.documentElement.scrollHeight;

      // Clear any active psst bubble when user is active
      setHintBubble(null);

      // Bottom proposal section detection
      if (scrollY + windowHeight >= documentHeight - 80) {
        setMood("bottom");
        if (scrollTimeout.current) clearTimeout(scrollTimeout.current);
        return;
      }

      // Detect scroll direction
      if (scrollY > lastScrollY.current) {
        setMood("scrolling-down");
      } else if (scrollY < lastScrollY.current) {
        setMood("scrolling-up");
      }

      lastScrollY.current = scrollY;

      if (scrollTimeout.current) clearTimeout(scrollTimeout.current);
      scrollTimeout.current = setTimeout(() => {
        setMood("sitting");
      }, 500);
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", handleScroll);
      if (scrollTimeout.current) clearTimeout(scrollTimeout.current);
    };
  }, []);

  // Periodic random "Psst... 🐾" hint trigger
  useEffect(() => {
    let hintTimeout: NodeJS.Timeout;

    const triggerHint = () => {
      const randomDelay = Math.random() * 30000 + 30000; // 30s to 60s
      hintTimeout = setTimeout(() => {
        setMood((currentMood) => {
          if (currentMood === "sitting" && !isOverlayOpen) {
            setHintBubble("Psst... 🐾");
            setTimeout(() => {
              setHintBubble(null);
            }, 4000);
          }
          return currentMood;
        });
        triggerHint();
      }, randomDelay);
    };

    triggerHint();
    return () => clearTimeout(hintTimeout);
  }, [isOverlayOpen]);

  // Starry sky animation for the full-screen secret overlay
  useEffect(() => {
    if (!isOverlayOpen) return;
    const canvas = overlayCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animId: number;
    const stars: Star[] = [];
    let shootingStar: ShootingStar | null = null;

    const resize = () => {
      if (canvas) {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
      }
    };
    window.addEventListener("resize", resize);
    resize();

    // Spawn background stars
    const numStars = Math.floor((canvas.width * canvas.height) / 6000);
    for (let i = 0; i < numStars; i++) {
      stars.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        size: Math.random() * 1.5 + 0.5,
        twinkleSpeed: Math.random() * 0.02 + 0.005,
        phase: Math.random() * Math.PI * 2,
      });
    }

    const draw = () => {
      ctx.fillStyle = "#050014";
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      stars.forEach((star) => {
        star.phase += star.twinkleSpeed;
        const opacity = (Math.sin(star.phase) + 1) / 2 * 0.8 + 0.2;
        ctx.fillStyle = `rgba(255, 215, 0, ${opacity})`;
        ctx.beginPath();
        ctx.arc(star.x, star.y, star.size, 0, Math.PI * 2);
        ctx.fill();
      });

      // shooting star trigger
      if (Math.random() < 0.003 && !shootingStar) {
        shootingStar = {
          x: Math.random() * canvas.width * 0.8 + canvas.width * 0.1,
          y: Math.random() * canvas.height * 0.3,
          dx: -(Math.random() * 4 + 4),
          dy: Math.random() * 4 + 4,
          length: Math.random() * 80 + 40,
          opacity: 1,
          speed: Math.random() * 2 + 3,
        };
      }

      if (shootingStar) {
        ctx.strokeStyle = `rgba(255, 255, 255, ${shootingStar.opacity})`;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(shootingStar.x, shootingStar.y);
        ctx.lineTo(
          shootingStar.x - shootingStar.dx * (shootingStar.length / 10),
          shootingStar.y - shootingStar.dy * (shootingStar.length / 10)
        );
        ctx.stroke();

        shootingStar.x += shootingStar.dx * shootingStar.speed;
        shootingStar.y += shootingStar.dy * shootingStar.speed;
        shootingStar.opacity -= 0.015;

        if (
          shootingStar.opacity <= 0 ||
          shootingStar.x < 0 ||
          shootingStar.y > canvas.height
        ) {
          shootingStar = null;
        }
      }

      animId = requestAnimationFrame(draw);
    };

    draw();

    return () => {
      window.removeEventListener("resize", resize);
      cancelAnimationFrame(animId);
    };
  }, [isOverlayOpen]);

  const handleOpen = () => {
    setIsOverlayOpen(true);
  };

  const handleClose = () => {
    setIsFadingOut(true);
    setTimeout(() => {
      setIsOverlayOpen(false);
      setIsFadingOut(false);
    }, 500);
  };

  const bubbleText = {
    "sitting": "",
    "scrolling-down": "Keep going! 🐾",
    "scrolling-up": "Going back? 🐱",
    "bottom": "This is it... 💍🐾",
  };

  const bubbleToShow = hintBubble || bubbleText[mood];
  const isScrolling = mood === "scrolling-down" || mood === "scrolling-up";
  const isBottom = mood === "bottom";

  const secretCards = [
    {
      title: "What I think about late at night 🌙",
      text: "I think about you constantly. The way you trusted me completely from the very beginning. The way you were fearless and real and yourself without any pretending. Most people never show me that. You showed me everything. And I have never forgotten a single moment."
    },
    {
      title: "That evening 🔥",
      text: "You got into my car and the whole world got quieter. Everything about that evening felt electric. The way you looked at me. The way you were bold and soft at the same time. I was supposed to be driving but honestly I could not think straight. That evening lives in me permanently."
    },
    {
      title: "What I want for us 🌍",
      text: "I want the 2am conversations that turn into 6am sunrises. I want road trips with no destination. I want to be the person you come home to after the world has been too much. I want to know every version of you — the composed one the world sees and the wild beautiful real one that only I know."
    },
    {
      title: "Why it has to be you 💍",
      text: "Because you had a crush on me before I even knew your name. Because you walked into my car like you already owned the passenger seat. Because every single conversation with you feels like coming home. Because you are the most genuinely free person I have ever met. And because honestly — nobody else has ever made me feel like this. Nobody."
    }
  ];

  return (
    <>
      {/* Global CSS definitions for local/overlay transitions */}
      <style jsx global>{`
        @keyframes cat-blink {
          0%, 90%, 100% {
            transform: scaleY(1);
          }
          95% {
            transform: scaleY(0.15);
          }
        }
        @keyframes tail-wag {
          0%, 100% {
            transform: rotate(0deg);
          }
          50% {
            transform: rotate(-30deg);
          }
        }
        @keyframes cat-bounce {
          0%, 100% {
            transform: translateY(0);
          }
          50% {
            transform: translateY(-8px);
          }
        }
        @keyframes sparkle-pulse {
          0%, 100% {
            box-shadow: 0 0 10px rgba(255, 215, 0, 0.15), inset 0 0 5px rgba(255, 215, 0, 0.05);
          }
          50% {
            box-shadow: 0 0 20px rgba(255, 215, 0, 0.45), inset 0 0 10px rgba(255, 215, 0, 0.15);
          }
        }
        @keyframes fade-slide-up {
          from {
            opacity: 0;
            transform: translateY(24px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        .animate-cat-blink {
          animation: cat-blink 4s infinite;
        }
        .animate-tail-wag {
          animation: tail-wag 0.4s ease-in-out infinite;
        }
        .animate-cat-bounce {
          animation: cat-bounce 0.6s ease-in-out infinite;
        }
        .cat-sparkle-glow {
          animation: sparkle-pulse 3s ease-in-out infinite;
        }
        .animate-fade-up {
          animation: fade-slide-up 0.8s forwards cubic-bezier(0.16, 1, 0.3, 1);
          opacity: 0;
        }
      `}</style>

      {/* FLOATING CAT GUIDE SCREEN CORNER */}
      <div 
        className={`fixed bottom-6 right-6 z-50 flex flex-col items-center select-none pointer-events-none transition-all duration-300 ${
          isBottom ? "animate-cat-bounce" : ""
        }`}
      >
        {/* Speech Bubble */}
        <div
          className={`relative mb-3 px-3 py-1.5 bg-white border border-pink-200 rounded-xl shadow-md text-xs font-semibold text-rose-700/80 whitespace-nowrap transition-all duration-300 font-sans ${
            bubbleToShow
              ? "opacity-100 translate-y-0 scale-100"
              : "opacity-0 translate-y-2 scale-95"
          }`}
        >
          {bubbleToShow}
          <div className="absolute bottom-[-5px] right-6 w-2 h-2 bg-white border-r border-b border-pink-200 rotate-45" />
        </div>

        {/* Clickable Cat Box */}
        <div 
          onClick={handleOpen}
          className="relative w-16 h-16 flex items-end justify-center pointer-events-auto cursor-pointer cat-sparkle-glow rounded-full bg-white/5 border border-[#FFD700]/10"
        >
          {/* Curled Tail */}
          <div 
            style={{ transformOrigin: "bottom right" }}
            className={`absolute bottom-3 left-1.5 w-6 h-6 border-r-4 border-t-4 border-white rounded-tr-full ${
              isScrolling || isBottom ? "animate-tail-wag" : ""
            }`}
          />

          {/* Cat Body */}
          <div className="absolute bottom-0 w-11 h-9 bg-white rounded-full border border-pink-100/60 shadow-sm" />

          {/* Cat Head */}
          <div className="absolute bottom-5 w-10 h-9 bg-white rounded-full border border-pink-100/60 shadow-sm flex items-center justify-center">
            {/* Left Ear */}
            <div className="absolute -top-1.5 left-0.5 w-3 h-3 bg-white border-l border-t border-pink-100/60 rotate-45 rounded-tl-sm flex items-center justify-center">
              <div className="w-1.5 h-1.5 bg-pink-200 rotate-45 rounded-tl-sm" />
            </div>

            {/* Right Ear */}
            <div className="absolute -top-1.5 right-0.5 w-3 h-3 bg-white border-r border-t border-pink-100/60 -rotate-45 rounded-tr-sm flex items-center justify-center">
              <div className="w-1.5 h-1.5 bg-pink-200 -rotate-45 rounded-tr-sm" />
            </div>

            {/* Dot Eyes */}
            <div className="absolute top-3.5 left-2.5 w-1.5 h-1.5 bg-gray-800 rounded-full origin-center animate-cat-blink" />
            <div className="absolute top-3.5 right-2.5 w-1.5 h-1.5 bg-gray-800 rounded-full origin-center animate-cat-blink" />

            {/* Nose */}
            <div className="absolute top-4.5 w-1.5 h-1 bg-pink-300 rounded-full" />

            {/* Tiny Mouth lines */}
            <div className="absolute top-5.5 flex">
              <div className="w-1 h-0.5 border-b border-r border-gray-400 rounded-br-full" />
              <div className="w-1 h-0.5 border-b border-l border-gray-400 rounded-bl-full" />
            </div>

            {/* Whiskers */}
            <div className="absolute top-4.5 -left-1.5 w-2 h-[1px] bg-gray-300 rotate-12" />
            <div className="absolute top-5.5 -left-1.5 w-2 h-[1px] bg-gray-300" />
            
            <div className="absolute top-4.5 -right-1.5 w-2 h-[1px] bg-gray-300 -rotate-12" />
            <div className="absolute top-5.5 -right-1.5 w-2 h-[1px] bg-gray-300" />
          </div>
        </div>
      </div>

      {/* FULL SCREEN SECRET OVERLAY ON CAT CLICK */}
      {isOverlayOpen && (
        <div 
          className={`fixed inset-0 z-[100] overflow-y-auto flex flex-col items-center justify-start py-12 px-4 transition-opacity duration-500 bg-[#050014]/97 ${
            isFadingOut ? "opacity-0" : "opacity-100"
          }`}
        >
          {/* Twinkling Space Canvas behind */}
          <canvas ref={overlayCanvasRef} className="absolute inset-0 w-full h-full pointer-events-none z-0" />

          {/* Cards & Content Overlay */}
          <div className="relative z-10 max-w-2xl w-full flex flex-col items-center gap-6 mt-4 pb-12 select-none text-center">
            
            {/* Found badge */}
            <span className="text-[#FFD700]/80 font-semibold tracking-widest text-xs uppercase animate-fade-up [animation-delay:0.1s] font-sans">
              You found me 🐾
            </span>

            {/* Title */}
            <h2 className="text-4xl md:text-5xl font-bold font-serif text-[#FFD700] drop-shadow-[0_0_12px_rgba(255,215,0,0.5)] animate-fade-up [animation-delay:0.2s] mb-4">
              Just for you, Tanisha 🌙
            </h2>

            {/* Staggered Glass Cards */}
            <div className="w-full flex flex-col gap-6 text-left">
              {secretCards.map((card, idx) => (
                <div
                  key={idx}
                  style={{ animationDelay: `${0.3 + idx * 0.3}s` }}
                  className="animate-fade-up w-full p-6 md:p-8 rounded-2xl backdrop-blur-lg bg-purple-950/20 border border-[#FFD700]/30 shadow-xl flex flex-col gap-3"
                >
                  <h3 className="text-lg md:text-xl font-bold font-serif text-[#FFD700] drop-shadow-sm">
                    {card.title}
                  </h3>
                  <p className="text-sm md:text-base text-purple-200/90 leading-relaxed font-medium font-sans">
                    {card.text}
                  </p>
                </div>
              ))}
            </div>

            {/* Curious soul note */}
            <p 
              style={{ animationDelay: "1.5s" }}
              className="animate-fade-up text-xs font-semibold text-[#FFD700]/80 italic mt-4 font-sans"
            >
              &ldquo;Only the most curious souls find this page. That says everything about you. 🐾&rdquo;
            </p>

            {/* Close Button */}
            <button
              onClick={handleClose}
              style={{ animationDelay: "1.8s" }}
              className="animate-fade-up mt-6 px-8 py-3.5 bg-transparent border-2 border-[#FFD700] hover:bg-[#FFD700]/10 text-[#FFD700] font-bold rounded-full transition-all duration-300 hover:scale-105 active:scale-95 shadow-[0_0_15px_rgba(255,215,0,0.2)] font-sans"
            >
              Close 🌸
            </button>

          </div>
        </div>
      )}
    </>
  );
}
