"use client";

import React, { useEffect, useRef, useState } from "react";

interface StaticStar {
  x: number; // percentage
  y: number; // percentage
  size: number;
  speed: number;
  phase: number;
  color: string;
}

interface ConstellationStar {
  dx: number; // multiplier of scale
  dy: number; // multiplier of scale
  speed: number;
  phase: number;
}

interface ShootingStar {
  x: number;
  y: number;
  vx: number;
  vy: number;
  length: number;
  angle: number;
  isSpecial: boolean;
}

interface InteractiveStar {
  x: number;
  y: number;
  radius: number;
  opacity: number;
  createdAt: number;
}

export default function Gallery() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  
  // Interactive spawned stars
  const spawnedStarsRef = useRef<InteractiveStar[]>([]);
  const lastSpawnTime = useRef(0);

  // Shooting stars
  const shootingStarsRef = useRef<ShootingStar[]>([]);
  const lastShootingSpawnTime = useRef(0);
  const nextShootingSpawnInterval = useRef(2500); // initial 2.5s
  const shootingSpawnCount = useRef(0);

  // Staggered reveals
  const [isSectionVisible, setIsSectionVisible] = useState(false);
  const sectionRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsSectionVisible(true);
          observer.unobserve(entry.target);
        }
      },
      { threshold: 0.15 }
    );
    if (sectionRef.current) observer.observe(sectionRef.current);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animFrameId: number;
    let lastTimestamp = 0;
    
    // Background stars
    let staticStars: StaticStar[] = [];
    const initStaticStars = () => {
      staticStars = [];
      const colors = ["#ffffff", "#FFF8DC", "#FFE4B5", "#FFFDD0"];
      for (let i = 0; i < 100; i++) {
        staticStars.push({
          x: Math.random() * 100,
          y: Math.random() * 100,
          size: Math.random() * 1.0 + 0.5, // 0.5px to 1.5px
          speed: Math.random() * 0.003 + 0.001,
          phase: Math.random() * Math.PI * 2,
          color: colors[Math.floor(Math.random() * colors.length)]
        });
      }
    };

    // Scorpio & Aquarius constellation configurations
    const scorpioOffsets = [
      { dx: -0.25, dy: -0.25 },
      { dx: -0.15, dy: -0.35 },
      { dx: -0.05, dy: -0.2 },
      { dx: 0.1,  dy: 0.15 },
      { dx: 0.12, dy: 0.4 },
      { dx: 0.0,  dy: 0.6 },
      { dx: -0.15, dy: 0.65 }
    ];

    const aquariusLine1Offsets = [
      { dx: -0.35, dy: -0.2 },
      { dx: -0.15, dy: -0.1 },
      { dx: 0.2, dy: -0.05 }
    ];

    const aquariusLine2Offsets = [
      { dx: -0.35, dy: 0.15 },
      { dx: -0.15, dy: 0.25 },
      { dx: 0.05, dy: 0.3 },
      { dx: 0.25, dy: 0.2 }
    ];

    // Build twinkling parameters for Scorpio
    const scorpioStars: ConstellationStar[] = scorpioOffsets.map((off) => ({
      ...off,
      speed: Math.random() * 0.004 + 0.002,
      phase: Math.random() * Math.PI * 2
    }));

    // Build twinkling parameters for Aquarius
    const aquariusLine1Stars: ConstellationStar[] = aquariusLine1Offsets.map((off) => ({
      ...off,
      speed: Math.random() * 0.004 + 0.002,
      phase: Math.random() * Math.PI * 2
    }));

    const aquariusLine2Stars: ConstellationStar[] = aquariusLine2Offsets.map((off) => ({
      ...off,
      speed: Math.random() * 0.004 + 0.002,
      phase: Math.random() * Math.PI * 2
    }));

    const handleResize = () => {
      if (canvas && canvas.parentElement) {
        canvas.width = canvas.parentElement.clientWidth;
        canvas.height = canvas.parentElement.clientHeight || 420;
      }
    };

    window.addEventListener("resize", handleResize);
    handleResize();
    initStaticStars();

    const draw = (timestamp: number) => {
      if (!lastTimestamp) lastTimestamp = timestamp;
      const dt = (timestamp - lastTimestamp) / 1000;
      lastTimestamp = timestamp;

      ctx.clearRect(0, 0, canvas.width, canvas.height);

      const w = canvas.width;
      const h = canvas.height;
      const scale = Math.min(w, h) * 0.15; // standard constellation sizing scale

      // Me & Tanisha center positions
      const meX = w * 0.38;
      const meY = h * 0.45;
      const tanishaX = w * 0.62;
      const tanishaY = h * 0.45;

      // 1. Draw Background Stars
      staticStars.forEach((star) => {
        const xPos = (star.x / 100) * w;
        const yPos = (star.y / 100) * h;
        const opacity = (Math.sin(timestamp * star.speed + star.phase) + 1) / 2 * 0.7 + 0.3;
        
        ctx.fillStyle = star.color;
        ctx.globalAlpha = opacity;
        ctx.beginPath();
        ctx.arc(xPos, yPos, star.size, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.globalAlpha = 1.0;

      // 2. Draw Scorpio Constellation (Connected by lines)
      ctx.strokeStyle = "rgba(255, 255, 255, 0.3)";
      ctx.lineWidth = 1;
      
      const scorpioCoords = scorpioStars.map(s => ({
        x: meX + s.dx * scale,
        y: meY + s.dy * scale,
        opacity: (Math.sin(timestamp * s.speed + s.phase) + 1) / 2 * 0.7 + 0.3
      }));

      // Scorpio Line sequence: Star 1 -> Star 2 -> Star 3 -> Me -> Star 4 -> Star 5 -> Star 6 -> Star 7
      ctx.beginPath();
      ctx.moveTo(scorpioCoords[0].x, scorpioCoords[0].y);
      ctx.lineTo(scorpioCoords[1].x, scorpioCoords[1].y);
      ctx.lineTo(scorpioCoords[2].x, scorpioCoords[2].y);
      ctx.lineTo(meX, meY);
      ctx.lineTo(scorpioCoords[3].x, scorpioCoords[3].y);
      ctx.lineTo(scorpioCoords[4].x, scorpioCoords[4].y);
      ctx.lineTo(scorpioCoords[5].x, scorpioCoords[5].y);
      ctx.lineTo(scorpioCoords[6].x, scorpioCoords[6].y);
      ctx.stroke();

      // Draw Scorpio stars
      scorpioCoords.forEach(c => {
        ctx.fillStyle = "#ffffff";
        ctx.globalAlpha = c.opacity;
        ctx.beginPath();
        ctx.arc(c.x, c.y, 2, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.globalAlpha = 1.0;

      // 3. Draw Aquarius Constellation
      const aqLine1Coords = aquariusLine1Stars.map(s => ({
        x: tanishaX + s.dx * scale,
        y: tanishaY + s.dy * scale,
        opacity: (Math.sin(timestamp * s.speed + s.phase) + 1) / 2 * 0.7 + 0.3
      }));

      const aqLine2Coords = aquariusLine2Stars.map(s => ({
        x: tanishaX + s.dx * scale,
        y: tanishaY + s.dy * scale,
        opacity: (Math.sin(timestamp * s.speed + s.phase) + 1) / 2 * 0.7 + 0.3
      }));

      // Line 1 connections: A1 -> A2 -> Tanisha -> A3
      ctx.strokeStyle = "rgba(255, 255, 255, 0.3)";
      ctx.beginPath();
      ctx.moveTo(aqLine1Coords[0].x, aqLine1Coords[0].y);
      ctx.lineTo(aqLine1Coords[1].x, aqLine1Coords[1].y);
      ctx.lineTo(tanishaX, tanishaY);
      ctx.lineTo(aqLine1Coords[2].x, aqLine1Coords[2].y);
      ctx.stroke();

      // Line 2 connections: B1 -> B2 -> B3 -> B4
      ctx.beginPath();
      ctx.moveTo(aqLine2Coords[0].x, aqLine2Coords[0].y);
      ctx.lineTo(aqLine2Coords[1].x, aqLine2Coords[1].y);
      ctx.lineTo(aqLine2Coords[2].x, aqLine2Coords[2].y);
      ctx.lineTo(aqLine2Coords[3].x, aqLine2Coords[3].y);
      ctx.stroke();

      // Draw Aquarius stars
      [...aqLine1Coords, ...aqLine2Coords].forEach(c => {
        ctx.fillStyle = "#ffffff";
        ctx.globalAlpha = c.opacity;
        ctx.beginPath();
        ctx.arc(c.x, c.y, 2, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.globalAlpha = 1.0;

      // 4. Draw Heartbeat Connection Line (Me -> Tanisha)
      const lineAlpha = (Math.sin(timestamp / 600) + 1.0) / 2.0 * 0.7 + 0.3; // oscillate [0.3, 1.0]
      ctx.strokeStyle = "#FFD700";
      ctx.lineWidth = 1.5;
      ctx.globalAlpha = lineAlpha;
      ctx.beginPath();
      ctx.moveTo(meX, meY);
      ctx.lineTo(tanishaX, tanishaY);
      ctx.stroke();

      // Draw 3 diamond shapes along the line (25%, 50%, 75%)
      const dx = tanishaX - meX;
      const dy = tanishaY - meY;
      const points = [0.25, 0.50, 0.75];
      
      points.forEach((pct, idx) => {
        const px = meX + pct * dx;
        const py = meY + pct * dy;
        const dPulse = 1.0 + 0.3 * Math.sin(timestamp / 300 + idx);
        const size = 4.5 * dPulse;
        
        ctx.fillStyle = "#FFD700";
        ctx.globalAlpha = (Math.sin(timestamp / 400 + idx) + 1) / 2 * 0.6 + 0.4;
        ctx.beginPath();
        ctx.moveTo(px, py - size);
        ctx.lineTo(px + size, py);
        ctx.lineTo(px, py + size);
        ctx.lineTo(px - size, py);
        ctx.closePath();
        ctx.fill();
      });
      ctx.globalAlpha = 1.0;

      // 5. Draw Pulsing Main Stars (Me & Tanisha)
      // Pulse out of phase (offset Math.PI)
      const factorMe = (Math.sin(timestamp / 600) + 1) / 2;
      const factorTanisha = (Math.sin(timestamp / 600 + Math.PI) + 1) / 2;

      const drawMainStar = (x: number, y: number, label: string, factor: number) => {
        // Draw the 3 breathing glow circles
        const r1 = 12 * (0.8 + 0.4 * factor);
        const r2 = 20 * (0.8 + 0.4 * factor);
        const r3 = 28 * (0.8 + 0.4 * factor);

        const op1 = 0.5 * (0.6 + 0.4 * factor);
        const op2 = 0.25 * (0.6 + 0.4 * factor);
        const op3 = 0.1 * (0.6 + 0.4 * factor);

        ctx.strokeStyle = "#FFD700";
        ctx.lineWidth = 1;

        ctx.globalAlpha = op1;
        ctx.beginPath();
        ctx.arc(x, y, r1, 0, Math.PI * 2);
        ctx.stroke();

        ctx.globalAlpha = op2;
        ctx.beginPath();
        ctx.arc(x, y, r2, 0, Math.PI * 2);
        ctx.stroke();

        ctx.globalAlpha = op3;
        ctx.beginPath();
        ctx.arc(x, y, r3, 0, Math.PI * 2);
        ctx.stroke();

        // Core star
        ctx.fillStyle = "#FFD700";
        ctx.globalAlpha = 1.0;
        ctx.beginPath();
        ctx.arc(x, y, 7, 0, Math.PI * 2);
        ctx.fill();

        // Text label
        ctx.fillStyle = "#FFD700";
        ctx.font = "12px var(--font-playfair), serif";
        ctx.textAlign = "center";
        ctx.fillText(label, x, y + 26);
      };

      drawMainStar(meX, meY, "Me ♏", factorMe);
      drawMainStar(tanishaX, tanishaY, "Tanisha ♒", factorTanisha);

      // 6. Shooting Stars Simulator
      // Check spawn
      if (timestamp - lastShootingSpawnTime.current > nextShootingSpawnInterval.current) {
        shootingSpawnCount.current += 1;
        const isSpecial = (shootingSpawnCount.current % 4 === 0);
        
        let sX = 0, sY = 0, vX = 0, vY = 0, angle = 0;
        const length = Math.random() * 60 + 80; // 80px to 140px

        if (isSpecial) {
          // Travel directly between Me and Tanisha
          const lineAngle = Math.atan2(tanishaY - meY, tanishaX - meX);
          const startDist = Math.max(meX, meY) + 150;
          sX = meX - Math.cos(lineAngle) * startDist;
          sY = meY - Math.sin(lineAngle) * startDist;
          vX = Math.cos(lineAngle) * 400;
          vY = Math.sin(lineAngle) * 400;
          angle = lineAngle;
        } else {
          // Regular diagonal shooting star
          if (Math.random() < 0.5) {
            // Spawn top edge
            sX = Math.random() * w * 0.8;
            sY = -20;
          } else {
            // Spawn left edge
            sX = -20;
            sY = Math.random() * h * 0.8;
          }
          // Diagonally down-right: 15 to 75 deg
          angle = Math.random() * (Math.PI / 3) + Math.PI / 12;
          vX = Math.cos(angle) * 400;
          vY = Math.sin(angle) * 400;
        }

        shootingStarsRef.current.push({
          x: sX,
          y: sY,
          vx: vX,
          vy: vY,
          length,
          angle,
          isSpecial
        });

        lastShootingSpawnTime.current = timestamp;
        nextShootingSpawnInterval.current = Math.random() * 2500 + 2500; // 2.5 to 5s
      }

      // Update & Draw Shooting Stars
      const activeShootingStars: ShootingStar[] = [];
      shootingStarsRef.current.forEach((star) => {
        // Move star
        star.x += star.vx * dt;
        star.y += star.vy * dt;

        const tailX = star.x - Math.cos(star.angle) * star.length;
        const tailY = star.y - Math.sin(star.angle) * star.length;

        // Draw shooting star path
        const grad = ctx.createLinearGradient(
          star.x, star.y,
          tailX, tailY
        );
        grad.addColorStop(0, "rgba(255, 255, 255, 1.0)");
        grad.addColorStop(0.1, "rgba(255, 215, 0, 0.85)"); // gold tint near head
        grad.addColorStop(1.0, "rgba(255, 215, 0, 0.0)"); // fades to transparent

        ctx.strokeStyle = grad;
        ctx.lineWidth = star.isSpecial ? 2.0 : 1.5;
        ctx.beginPath();
        ctx.moveTo(star.x, star.y);
        ctx.lineTo(tailX, tailY);
        ctx.stroke();

        // Star head glow
        ctx.fillStyle = "#ffffff";
        ctx.beginPath();
        ctx.arc(star.x, star.y, 2, 0, Math.PI * 2);
        ctx.fill();

        // Check if off-screen
        const isOffscreen = (
          (star.vx > 0 && tailX > w) || 
          (star.vy > 0 && tailY > h) ||
          star.x < -200 || star.y < -200
        );

        if (!isOffscreen) {
          activeShootingStars.push(star);
        }
      });
      shootingStarsRef.current = activeShootingStars;

      // 7. Draw Mouse/Touch Interactive Stars
      const updatedInteractive: InteractiveStar[] = [];
      spawnedStarsRef.current.forEach((star) => {
        const elapsed = timestamp - star.createdAt;
        const progress = Math.min(elapsed / 1200, 1);
        const currentOpacity = 1 - progress;
        const currentRadius = 3.0 * (1 - progress);

        if (currentOpacity > 0) {
          ctx.fillStyle = "#FFD700";
          ctx.globalAlpha = currentOpacity;
          ctx.beginPath();
          ctx.arc(star.x, star.y, currentRadius, 0, Math.PI * 2);
          ctx.fill();
          
          updatedInteractive.push({
            ...star,
            radius: currentRadius,
            opacity: currentOpacity
          });
        }
      });
      ctx.globalAlpha = 1.0;
      spawnedStarsRef.current = updatedInteractive;

      animFrameId = requestAnimationFrame(draw);
    };

    animFrameId = requestAnimationFrame(draw);

    return () => {
      window.removeEventListener("resize", handleResize);
      cancelAnimationFrame(animFrameId);
    };
  }, []);

  const spawnStarAtPointer = (clientX: number, clientY: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    const rect = canvas.getBoundingClientRect();
    const x = clientX - rect.left;
    const y = clientY - rect.top;

    const now = performance.now();
    if (now - lastSpawnTime.current > 80) {
      spawnedStarsRef.current.push({
        x,
        y,
        radius: 3,
        opacity: 1,
        createdAt: now
      });
      lastSpawnTime.current = now;
    }
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    spawnStarAtPointer(e.clientX, e.clientY);
  };

  const handleTouchMove = (e: React.TouchEvent<HTMLCanvasElement>) => {
    if (e.touches && e.touches[0]) {
      spawnStarAtPointer(e.touches[0].clientX, e.touches[0].clientY);
    }
  };

  const factCards = [
    {
      title: "♏ Scorpio & ♒ Aquarius",
      text: "Two of the most intense, independent and deeply feeling signs in the entire zodiac. Both ruled by passion. Both impossible to forget. Astrologers call this pairing rare — two people who challenge each other endlessly and love even harder."
    },
    {
      title: "October 19 & January 25",
      text: "Your birthdays are exactly 98 days apart. In numerology, 19 reduces to 10 then to 1 — the number of new beginnings. 25 reduces to 7 — the number of spiritual connection and depth. Together: a beginning that goes deep."
    },
    {
      title: "The stars knew 🌟",
      text: "Every year on your birthday, the Orionid meteor shower peaks — shooting stars from Halley's comet lighting up the October sky. And every January, the night sky above is at its clearest and most star-filled of the whole year. The universe has always been putting on a show for the two of you."
    }
  ];

  return (
    <section 
      id="gallery" 
      ref={sectionRef}
      className="relative min-h-screen py-24 bg-gradient-to-b from-[#3d0b6b] to-[#0d0015] text-white flex flex-col items-center justify-center px-4"
    >
      <div className="max-w-4xl w-full flex flex-col items-center">
        {/* Title */}
        <h2 className="text-4xl md:text-5xl font-bold font-serif text-center mb-10 text-[#FFD700] drop-shadow-md">
          Our Constellation 🌌
        </h2>

        {/* Canvas Area Container */}
        <div ref={containerRef} className="w-full h-[280px] md:h-[420px] bg-purple-950/10 border border-white/5 rounded-3xl overflow-hidden relative shadow-inner mb-16">
          <canvas 
            ref={canvasRef}
            onMouseMove={handleMouseMove}
            onTouchMove={handleTouchMove}
            className="absolute inset-0 w-full h-full block cursor-crosshair"
          />
        </div>

        {/* Facts Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 w-full mb-16">
          {factCards.map((card, idx) => (
            <div
              key={idx}
              style={{
                transitionDelay: `${idx * 200}ms`
              }}
              className={`p-6 rounded-2xl bg-[#18002a]/60 backdrop-blur-md border border-[#FFD700]/30 hover:border-[#FFD700]/60 shadow-[0_4px_30px_rgba(0,0,0,0.4)] transition-all duration-1000 transform ${
                isSectionVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"
              }`}
            >
              <h3 className="text-lg md:text-xl font-bold font-serif text-[#FFD700] mb-3">
                {card.title}
              </h3>
              <p className="text-sm text-purple-100/90 leading-relaxed font-sans">
                {card.text}
              </p>
            </div>
          ))}
        </div>

        {/* Ending aligned description */}
        <p
          style={{
            transitionDelay: "800ms"
          }}
          className={`max-w-2xl text-center font-serif italic text-[#FFD700] leading-relaxed transition-all duration-1000 transform ${
            isSectionVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"
          } text-base md:text-[18px]`}
        >
          &ldquo;A Scorpio who burns like fire. An Aquarius who flows like water. The universe spent years aligning two birthdays, two constellations, and one very specific evening in a car — just to bring us here. 🌟&rdquo;
        </p>
      </div>
    </section>
  );
}
