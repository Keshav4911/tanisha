"use client";

import React from "react";

export default function ReasonsGrid() {
  const reasons = [
    "Because you are chaos and calm at the same time",
    "Because your laugh is my favorite sound",
    "Because you make me want to be better",
    "Because nobody else could ever be you",
    "Because even in a crowded room I only see you",
    "Because you are wild and soft and everything in between",
    "Because loving you feels like breathing",
    "Because you are simply my person"
  ];

  return (
    <section 
      id="reasons" 
      className="relative min-h-screen py-24 bg-gradient-to-b from-[#3d0b6b] via-[#1d053a] to-[#0d0015] text-[#FFD700] flex flex-col items-center justify-center px-4 md:px-8"
    >
      {/* Inline styles for custom card float animation */}
      <style jsx>{`
        @keyframes card-float {
          0%, 100% {
            transform: translateY(0);
          }
          50% {
            transform: translateY(-8px);
          }
        }
        .animate-card-float {
          animation: card-float 4s ease-in-out infinite;
        }
      `}</style>

      <div className="max-w-6xl w-full">
        {/* Title */}
        <h2 className="text-4xl md:text-5xl font-bold font-serif text-center mb-16 text-[#FFD700] drop-shadow-[0_0_15px_rgba(255,215,0,0.3)]">
          Why You 🌌
        </h2>

        {/* Responsive Grid: 2 columns on mobile, 4 columns on desktop */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
          {reasons.map((reason, idx) => {
            const delay = `${idx * 0.3}s`;

            return (
              <div
                key={idx}
                style={{ animationDelay: delay }}
                className="animate-card-float p-6 rounded-2xl backdrop-blur-md bg-purple-950/20 border border-[#FFD700]/30 shadow-[0_4px_20px_rgba(0,0,0,0.3)] flex flex-col gap-4 text-center justify-center items-center hover:border-[#FFD700]/60 transition-all duration-300 group"
              >
                {/* Glowing Star Icon */}
                <div className="w-12 h-12 rounded-full bg-[#FFD700]/10 flex items-center justify-center text-[#FFD700] group-hover:scale-110 group-hover:shadow-[0_0_15px_#FFD700] transition-all duration-300">
                  <svg
                    className="w-6 h-6 fill-current"
                    viewBox="0 0 24 24"
                  >
                    <path d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z" />
                  </svg>
                </div>

                {/* Reason Text */}
                <p className="text-sm md:text-base font-semibold leading-relaxed text-yellow-100/90 group-hover:text-white transition-colors duration-300">
                  {reason}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
