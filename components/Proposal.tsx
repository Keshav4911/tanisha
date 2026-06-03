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

interface Confetti {
  id: number;
  x: number; // left percentage
  emoji: string;
  size: number;
  delay: number;
  duration: number;
  drift: number; // horizontal drift px
}

function ProposalInner({ onReset }: { onReset: () => void }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // Typewriter states
  const [nameText, setNameText] = useState("");
  const [nameFinished, setNameFinished] = useState(false);
  const [paragraphText, setParagraphText] = useState("");
  const [paragraphFinished, setParagraphFinished] = useState(false);

  // Sequence delays
  const [showRing, setShowRing] = useState(false);
  const [showQuestion, setShowQuestion] = useState(false);

  // Yes trigger states
  const [isYesClicked, setIsYesClicked] = useState(false);
  const [confettiList, setConfettiList] = useState<Confetti[]>([]);

  // Canvas Starry Sky effect
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animationFrameId: number;
    let stars: Star[] = [];
    let shootingStar: ShootingStar | null = null;

    const resizeCanvas = () => {
      canvas.width = canvas.parentElement?.clientWidth || window.innerWidth;
      canvas.height = canvas.parentElement?.clientHeight || window.innerHeight;
      initStars();
    };

    const initStars = () => {
      stars = [];
      const numStars = Math.floor((canvas.width * canvas.height) / 6000); // density
      for (let i = 0; i < numStars; i++) {
        stars.push({
          x: Math.random() * canvas.width,
          y: Math.random() * canvas.height,
          size: Math.random() * 1.5 + 0.5,
          twinkleSpeed: Math.random() * 0.02 + 0.005,
          phase: Math.random() * Math.PI * 2,
        });
      }
    };

    window.addEventListener("resize", resizeCanvas);
    resizeCanvas();

    const spawnShootingStar = () => {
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
    };

    const draw = () => {
      ctx.fillStyle = "#0d0015";
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Draw Twinkling Stars
      stars.forEach((star) => {
        star.phase += star.twinkleSpeed;
        const opacity = (Math.sin(star.phase) + 1) / 2 * 0.8 + 0.2;
        ctx.fillStyle = `rgba(255, 215, 0, ${opacity})`; // Soft golden stars
        ctx.beginPath();
        ctx.arc(star.x, star.y, star.size, 0, Math.PI * 2);
        ctx.fill();
      });

      // Handle Shooting Star
      spawnShootingStar();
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

        // Move shooting star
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

      animationFrameId = requestAnimationFrame(draw);
    };

    draw();

    return () => {
      window.removeEventListener("resize", resizeCanvas);
      cancelAnimationFrame(animationFrameId);
    };
  }, []);

  // Typewriter Name: "Tanisha" (letter by letter)
  useEffect(() => {
    const name = "Tanisha";
    let index = 0;
    const interval = setInterval(() => {
      setNameText(name.slice(0, index + 1));
      index++;
      if (index >= name.length) {
        clearInterval(interval);
        // Small pause before paragraph starts
        setTimeout(() => setNameFinished(true), 600);
      }
    }, 250);

    return () => clearInterval(interval);
  }, []);

  // Typewriter Paragraph (word by word)
  useEffect(() => {
    if (!nameFinished) return;

    const paragraph =
      "From the moment I met you, I knew you were something the universe made just for me. You are my favorite adventure, my safest place, and the wildest most beautiful story I have ever been part of. I do not want to imagine a single day without you. So here I am, under all these stars, asking you one question.";
    const words = paragraph.split(" ");
    let index = 0;

    const interval = setInterval(() => {
      setParagraphText(words.slice(0, index + 1).join(" "));
      index++;
      if (index >= words.length) {
        clearInterval(interval);
        setParagraphFinished(true);
      }
    }, 140);

    return () => clearInterval(interval);
  }, [nameFinished]);

  // Handle showing the ring and final marriage question
  useEffect(() => {
    if (!paragraphFinished) return;

    const ringTimeout = setTimeout(() => {
      setShowRing(true);
    }, 1000);

    const questionTimeout = setTimeout(() => {
      setShowQuestion(true);
    }, 2200);

    return () => {
      clearTimeout(ringTimeout);
      clearTimeout(questionTimeout);
    };
  }, [paragraphFinished]);

  // YES Exploding Confetti Effect
  const handleYes = () => {
    setIsYesClicked(true);
    const emojis = ["🎉", "💖", "❤️", "✨", "🌸", "💍", "💕", "💝", "🌟"];
    const spawnedConfetti = Array.from({ length: 90 }).map((_, idx) => ({
      id: idx,
      x: Math.random() * 100, // randomized left %
      emoji: emojis[Math.floor(Math.random() * emojis.length)],
      size: Math.random() * 20 + 20, // 20px to 40px
      delay: Math.random() * 2, // staggered spawn delay
      duration: Math.random() * 3 + 4, // 4s to 7s fall
      drift: Math.random() * 200 - 100, // drift left or right
    }));
    setConfettiList(spawnedConfetti);
  };

  return (
    <section 
      id="proposal" 
      className="relative min-h-screen bg-[#0d0015] text-[#FFD700] flex flex-col items-center justify-center overflow-hidden px-6"
    >
      {/* Canvas Layer */}
      <canvas ref={canvasRef} className="absolute inset-0 w-full h-full pointer-events-none z-0" />

      {/* Confetti Explosion Layer */}
      {isYesClicked && (
        <div className="absolute inset-0 pointer-events-none z-40 overflow-hidden">
          {confettiList.map((item) => (
            <div
              key={item.id}
              style={{
                left: `${item.x}%`,
                fontSize: `${item.size}px`,
                animationDelay: `${item.delay}s`,
                animationDuration: `${item.duration}s`,
                "--drift": `${item.drift}px`,
                animationName: "confetti-fall",
                animationTimingFunction: "linear",
                animationIterationCount: "infinite",
              } as React.CSSProperties}
              className="absolute -top-12 select-none pointer-events-none"
            >
              {item.emoji}
            </div>
          ))}
        </div>
      )}

      {/* Custom Scoped Animations for Proposal */}
      <style jsx global>{`
        @keyframes confetti-fall {
          0% {
            transform: translateY(0vh) rotate(0deg) translateX(0);
            opacity: 0;
          }
          10% {
            opacity: 1;
          }
          90% {
            opacity: 1;
          }
          100% {
            transform: translateY(115vh) rotate(720deg) translateX(var(--drift));
            opacity: 0;
          }
        }
        @keyframes scale-up-ring {
          0% {
            transform: scale(0) rotate(-45deg);
            opacity: 0;
            filter: drop-shadow(0 0 0px rgba(255, 215, 0, 0));
          }
          50% {
            transform: scale(1.4) rotate(15deg);
            opacity: 1;
            filter: drop-shadow(0 0 20px rgba(255, 215, 0, 0.8));
          }
          100% {
            transform: scale(1) rotate(0deg);
            opacity: 1;
            filter: drop-shadow(0 0 10px rgba(255, 215, 0, 0.5));
          }
        }
        .ring-animation {
          animation: scale-up-ring 1s forwards cubic-bezier(0.175, 0.885, 0.32, 1.275);
        }
      `}</style>

      {/* Content Container */}
      <div className="relative z-10 max-w-2xl w-full text-center flex flex-col items-center justify-center py-12">
        {!isYesClicked ? (
          <>
            {/* Step 1: Glowing Name Typewriter */}
            <h2 className="text-6xl md:text-8xl font-bold font-serif mb-8 text-[#FFD700] drop-shadow-[0_0_15px_rgba(255,215,0,0.6)] select-none">
              {nameText}
              <span className="animate-pulse">|</span>
            </h2>

            {/* Step 2: Romantic Paragraph Typewriter */}
            {nameFinished && (
              <p className="text-lg md:text-xl font-medium text-purple-200/90 leading-relaxed max-w-lg mb-10 min-h-[140px] italic">
                {paragraphText}
                {!paragraphFinished && <span className="animate-pulse">|</span>}
              </p>
            )}

            {/* Step 3: Ring Scale-up Animation */}
            {showRing && (
              <div className="text-7xl md:text-8xl mb-8 ring-animation select-none">
                💍
              </div>
            )}

            {/* Step 4: Proposal Question and Action Buttons */}
            {showQuestion && (
              <div className="animate-heart-burst flex flex-col items-center w-full">
                <h3 className="text-3xl md:text-4xl font-bold font-serif mb-10 text-[#FFD700] tracking-wide leading-snug drop-shadow-[0_0_10px_rgba(255,215,0,0.3)]">
                  Tanisha, will you marry me?
                </h3>

                <div className="flex flex-col sm:flex-row gap-4 w-full justify-center max-w-md">
                  <button
                    onClick={handleYes}
                    className="flex-1 px-8 py-4 bg-gradient-to-r from-[#FFD700] to-amber-500 hover:from-amber-400 hover:to-[#FFD700] text-midnight font-bold text-lg rounded-full shadow-[0_0_20px_rgba(255,215,0,0.4)] transition-all hover:scale-105 active:scale-95 duration-300"
                  >
                    Yes!! 💍🎉
                  </button>
                  <button
                    onClick={onReset}
                    className="flex-1 px-8 py-4 bg-transparent border-2 border-purple-600 hover:bg-purple-900/20 text-purple-200 font-semibold text-base rounded-full transition-all hover:scale-105 active:scale-95 duration-300"
                  >
                    Ask me again 🙈
                  </button>
                </div>
              </div>
            )}
          </>
        ) : (
          /* YES CLICKED - Success Screen */
          <div className="animate-heart-burst flex flex-col items-center max-w-lg">
            <span className="text-8xl mb-8 animate-bounce">💖</span>
            <h2 className="text-4xl md:text-5xl font-bold font-serif text-[#FFD700] mb-6 drop-shadow-[0_0_15px_rgba(255,215,0,0.5)]">
              She said YES!! 🎉💍💕
            </h2>
            <p className="text-xl md:text-2xl text-purple-100 font-medium leading-relaxed italic mb-8">
              You just made me the happiest person alive Tanisha, I love you forever.
            </p>
            <div className="w-16 h-1 bg-[#FFD700] rounded-full animate-pulse-glow" />
          </div>
        )}
      </div>
    </section>
  );
}

// Wrapper to enable easy state resetting via key toggling
export default function Proposal() {
  const [resetKey, setResetKey] = useState(0);

  const handleReset = () => {
    setResetKey((prev) => prev + 1);
  };

  return <ProposalInner key={resetKey} onReset={handleReset} />;
}
