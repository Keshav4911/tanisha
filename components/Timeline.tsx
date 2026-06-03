"use client";

import React, { useEffect, useRef, useState } from "react";

interface Milestone {
  title: string;
  desc: string;
  date: string;
}

export default function Timeline() {
  const milestones: Milestone[] = [
    {
      title: "Where it all began",
      desc: "You had a crush on me back in school and carried it quietly for years. When you finally told me, I did not know what to say. The idea that someone like you had been thinking of someone like me — it quietly changed something inside me.",
      date: "Milestone 1",
    },
    {
      title: "When you found me again",
      desc: "You came back into my life and you were honest with me from the very beginning. No games, no pretending. Just you — raw and real. That kind of honesty is rare and I think that is the moment I started falling.",
      date: "Milestone 2",
    },
    {
      title: "The evening in my car",
      desc: "You got in and everything felt easy. Natural. Like the years between us had never existed. That evening I saw every side of you — soft and bold and fearless all at once. I drove home knowing you were someone I could not forget.",
      date: "Milestone 3",
    },
    {
      title: "The conversations that never end",
      desc: "We talk about everything. The deep stuff, the real stuff, the things people are usually too afraid to say out loud. Every conversation with you leaves me feeling more understood than I have ever felt. That connection is rarer than anything.",
      date: "Milestone 4",
    },
    {
      title: "Right now — today",
      desc: "More than six months of talking every single day and you still feel like a discovery. I do not just want to keep talking to you. I want to build something real with you. Something that lasts. Something that is just ours.",
      date: "Present Day",
    },
  ];

  const [visibleIndices, setVisibleIndices] = useState<Record<number, boolean>>({});
  const cardRefs = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const index = Number(entry.target.getAttribute("data-index"));
            setVisibleIndices((prev) => ({ ...prev, [index]: true }));
            observer.unobserve(entry.target);
          }
        });
      },
      {
        threshold: 0.15,
        rootMargin: "0px 0px -50px 0px", // triggers slightly before scrolling fully in
      }
    );

    cardRefs.current.forEach((ref) => {
      if (ref) observer.observe(ref);
    });

    return () => observer.disconnect();
  }, []);

  return (
    <section 
      id="timeline" 
      className="relative min-h-screen py-24 bg-gradient-to-b from-rose-300 via-rose-400 to-purple-800 text-white overflow-hidden px-4 md:px-8"
    >
      <div className="max-w-4xl mx-auto flex flex-col items-center">
        {/* Title */}
        <h2 className="text-4xl md:text-5xl font-bold font-serif text-center mb-16 text-white drop-shadow-md">
          Us 💫
        </h2>

        {/* Timeline container */}
        <div className="relative w-full flex flex-col items-center">
          {/* Vertical central bar */}
          <div className="absolute left-1/2 transform -translate-x-1/2 w-1 h-full bg-white/20 rounded-full top-2" />

          {/* Timeline Cards */}
          <div className="w-full flex flex-col gap-12 md:gap-16">
            {milestones.map((milestone, idx) => {
              const isEven = idx % 2 === 0;
              const isVisible = visibleIndices[idx];

              return (
                <div
                  key={idx}
                  data-index={idx}
                  ref={(el) => { cardRefs.current[idx] = el; }}
                  className={`relative w-full flex flex-col md:flex-row items-center md:justify-between ${
                    isEven ? "md:flex-row-reverse" : ""
                  }`}
                >
                  {/* Spacer or empty div for visual balancing on desktop */}
                  <div className="hidden md:block w-[45%]" />

                  {/* Central Node Indicator */}
                  <div className="absolute left-1/2 transform -translate-x-1/2 flex items-center justify-center w-8 h-8 rounded-full bg-rose-400 border-4 border-purple-800 shadow-md z-10">
                    <span className="text-[10px] text-purple-900 font-bold">❤️</span>
                  </div>

                  {/* Milestone Card */}
                  <div
                    style={{
                      transform: isVisible
                        ? "translateX(0)"
                        : isEven
                        ? "translateX(-60px)"
                        : "translateX(60px)",
                      opacity: isVisible ? 1 : 0,
                    }}
                    className={`w-full md:w-[45%] mt-6 md:mt-0 p-6 rounded-2xl backdrop-blur-md bg-white/10 border border-white/20 shadow-lg transition-all duration-1000 ease-out flex flex-col gap-3 relative overflow-hidden`}
                  >
                    {/* Subtle decorative heart shape */}
                    <div className="absolute right-4 bottom-4 opacity-5 pointer-events-none text-7xl select-none font-bold">
                      💕
                    </div>

                    <div className="flex items-center gap-3">
                      {/* Heart Icon Container */}
                      <div className="w-10 h-10 rounded-full bg-rose-500/20 border border-rose-400/40 flex items-center justify-center text-rose-300">
                        <svg
                          className="w-5 h-5 fill-current animate-pulse"
                          viewBox="0 0 24 24"
                        >
                          <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
                        </svg>
                      </div>
                      
                      {/* Date Badge */}
                      <span className="text-xs font-semibold text-rose-300 tracking-widest uppercase">
                        {milestone.date}
                      </span>
                    </div>

                    {/* Title */}
                    <h3 className="text-xl md:text-2xl font-bold font-serif text-rose-200">
                      {milestone.title}
                    </h3>

                    {/* Placeholder Memory */}
                    <p className="text-sm md:text-base text-white/80 leading-relaxed font-medium italic">
                      {milestone.desc}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
