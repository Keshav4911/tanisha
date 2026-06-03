"use client";

import React, { useEffect, useState } from "react";

type GameTab = "catch" | "loveOrNope" | "pickAStar";

interface FallingHeart {
  id: number;
  left: number;
  top: number;
  emoji: string;
}

export default function Games() {
  const [activeTab, setActiveTab] = useState<GameTab>("catch");

  // Game 1: Catch My Heart State
  const [score, setScore] = useState(0);
  const [fallingHearts, setFallingHearts] = useState<FallingHeart[]>([]);
  const [isCatchGameWon, setIsCatchGameWon] = useState(false);

  // Game 2: Love or Nope State
  const [loveIndex, setLoveIndex] = useState(0);
  const loveScenarios = [
    "Cuddling on a rainy Sunday morning with warm tea and movies ☕️🌧️",
    "Spontaneous midnight drives with no destination, just singing along to our songs 🚗🌌",
    "Stealing bites of each other's food and claiming it tasted better from your plate 🍟👀",
    "Holding hands tightly in a crowded room, sharing a quiet inside joke 👩‍❤️‍👨✨",
    "Slow dancing in the kitchen to static radio at 2:00 AM 💃🎶"
  ];

  // Game 3: Pick A Star State
  const [clickedStarIdx, setClickedStarIdx] = useState<number | null>(null);
  const compliments = [
    "You have the most beautiful eyes ✨",
    "Your smile literally stops time ⏳💖",
    "You are the wildest most beautiful soul I have ever seen 🌌💃",
    "Being around you feels like magic 🪄✨",
    "You make ordinary moments feel like movies 🎬🍿",
    "You are chaos and calm at the same time 🌪️🌊",
    "Your laugh is my favorite sound 🎶❤️",
    "You make me want to be better 🌱💫",
    "Nobody else could ever be you 🦄💍",
    "Even in a crowded room I only see you 👁️💕",
    "You are wild and soft and everything in between 🦁🥀",
    "Loving you feels like breathing 🌬️💗"
  ];

  // Game 1 Loop: Spawning and Falling
  useEffect(() => {
    if (activeTab !== "catch" || isCatchGameWon) return;

    // Spawn heart every 900ms
    const spawnInterval = setInterval(() => {
      const id = Date.now() + Math.random();
      const left = Math.random() * 90; // horizontal offset percentage
      const emojis = ["💖", "❤️", "💝", "💕"];
      const emoji = emojis[Math.floor(Math.random() * emojis.length)];
      setFallingHearts((prev) => [...prev, { id, left, top: -10, emoji }]);
    }, 900);

    // Gravity loop: move hearts down every 40ms
    const gravityInterval = setInterval(() => {
      setFallingHearts((prev) =>
        prev
          .map((h) => ({ ...h, top: h.top + 2.5 }))
          .filter((h) => h.top < 105)
      );
    }, 40);

    return () => {
      clearInterval(spawnInterval);
      clearInterval(gravityInterval);
    };
  }, [activeTab, isCatchGameWon]);

  // Check Game 1 Win Condition
  useEffect(() => {
    if (score >= 10) {
      setIsCatchGameWon(true);
      setFallingHearts([]);
    }
  }, [score]);

  const handleCatchHeart = (id: number) => {
    setScore((prev) => prev + 1);
    setFallingHearts((prev) => prev.filter((h) => h.id !== id));
  };

  const resetCatchGame = () => {
    setScore(0);
    setIsCatchGameWon(false);
    setFallingHearts([]);
  };

  const resetLoveGame = () => {
    setLoveIndex(0);
  };

  return (
    <section 
      id="games" 
      className="relative min-h-screen py-24 bg-gradient-to-b from-purple-800 via-purple-900 to-[#3d0b6b] text-white flex flex-col items-center px-4"
    >
      <div className="max-w-3xl w-full">
        {/* Title */}
        <h2 className="text-4xl md:text-5xl font-bold font-serif text-center mb-10 text-white drop-shadow-md">
          Play With Me 🎮💕
        </h2>

        {/* Tab Buttons */}
        <div className="flex flex-wrap justify-center gap-2 mb-10 bg-white/5 p-2 rounded-2xl border border-white/10 backdrop-blur-md">
          <button
            onClick={() => setActiveTab("catch")}
            className={`px-5 py-2.5 rounded-xl text-sm font-semibold transition-all duration-300 ${
              activeTab === "catch"
                ? "bg-[#E8A0BF] text-[#0d0015] shadow-md scale-105"
                : "hover:bg-white/10 text-white/80"
            }`}
          >
            Catch My Heart 💖
          </button>
          <button
            onClick={() => setActiveTab("loveOrNope")}
            className={`px-5 py-2.5 rounded-xl text-sm font-semibold transition-all duration-300 ${
              activeTab === "loveOrNope"
                ? "bg-[#E8A0BF] text-[#0d0015] shadow-md scale-105"
                : "hover:bg-white/10 text-white/80"
            }`}
          >
            Love or Nope 💌
          </button>
          <button
            onClick={() => setActiveTab("pickAStar")}
            className={`px-5 py-2.5 rounded-xl text-sm font-semibold transition-all duration-300 ${
              activeTab === "pickAStar"
                ? "bg-[#E8A0BF] text-[#0d0015] shadow-md scale-105"
                : "hover:bg-white/10 text-white/80"
            }`}
          >
            Pick A Star ⭐
          </button>
        </div>

        {/* Game Container Card */}
        <div className="w-full min-h-[400px] p-6 md:p-8 rounded-3xl backdrop-blur-lg bg-white/10 border border-white/20 shadow-2xl relative flex flex-col items-center justify-center overflow-hidden">
          
          {/* GAME 1: CATCH MY HEART */}
          {activeTab === "catch" && (
            <div className="w-full flex flex-col items-center">
              {!isCatchGameWon ? (
                <>
                  <div className="text-center mb-4">
                    <p className="text-rose-200 font-medium text-sm md:text-base">
                      Tap the falling hearts to catch them!
                    </p>
                    <div className="mt-2 text-2xl font-bold font-serif text-white">
                      Score: <span className="text-[#FFD700]">{score}</span> / 10
                    </div>
                  </div>

                  {/* Falling Area */}
                  <div className="w-full h-80 bg-purple-950/40 border border-purple-800/50 rounded-2xl relative overflow-hidden shadow-inner cursor-crosshair">
                    {fallingHearts.map((heart) => (
                      <button
                        key={heart.id}
                        onClick={() => handleCatchHeart(heart.id)}
                        style={{
                          left: `${heart.left}%`,
                          top: `${heart.top}%`,
                        }}
                        className="absolute text-3xl select-none transform -translate-x-1/2 -translate-y-1/2 hover:scale-125 transition-transform duration-100 animate-pulse active:scale-95"
                      >
                        {heart.emoji}
                      </button>
                    ))}
                  </div>
                </>
              ) : (
                <div className="text-center py-8 animate-heart-burst flex flex-col items-center">
                  <span className="text-7xl mb-6">💗</span>
                  <h3 className="text-3xl font-serif font-bold text-[#FFD700] mb-4">
                    Just like you caught mine 💗
                  </h3>
                  <p className="text-rose-200/90 max-w-md mx-auto mb-8 font-medium">
                    You caught all 10 hearts! Every single beat of my heart belongs to you, Tanisha.
                  </p>
                  <button
                    onClick={resetCatchGame}
                    className="px-6 py-2.5 bg-rose-500 hover:bg-rose-600 text-white font-semibold rounded-full shadow-lg transition-transform hover:scale-105 active:scale-95"
                  >
                    Play Again
                  </button>
                </div>
              )}
            </div>
          )}

          {/* GAME 2: LOVE OR NOPE */}
          {activeTab === "loveOrNope" && (
            <div className="w-full flex flex-col items-center">
              {loveIndex < loveScenarios.length ? (
                <div className="w-full max-w-md flex flex-col items-center">
                  <div className="text-xs font-semibold text-rose-300 uppercase tracking-wider mb-2">
                    Scenario {loveIndex + 1} of {loveScenarios.length}
                  </div>
                  
                  {/* Card Display */}
                  <div className="w-full min-h-[160px] flex items-center justify-center p-6 rounded-2xl bg-white/5 border border-white/10 shadow-lg text-center text-lg font-medium leading-relaxed mb-8">
                    &ldquo;{loveScenarios[loveIndex]}&rdquo;
                  </div>

                  <div className="flex gap-4 w-full">
                    <button
                      onClick={() => setLoveIndex((prev) => prev + 1)}
                      className="flex-1 py-3 bg-[#E8A0BF] hover:bg-[#FFB3CC] text-midnight font-bold rounded-xl shadow-lg transition-transform hover:scale-105 active:scale-95"
                    >
                      Love 💕
                    </button>
                    <button
                      onClick={() => setLoveIndex((prev) => prev + 1)}
                      className="flex-1 py-3 bg-purple-900/50 hover:bg-purple-900/70 border border-purple-600 text-white font-semibold rounded-xl transition-all hover:scale-105 active:scale-95"
                    >
                      Nope 🙈
                    </button>
                  </div>
                </div>
              ) : (
                <div className="text-center py-8 flex flex-col items-center animate-heart-burst">
                  <span className="text-7xl mb-6">🌸</span>
                  <h3 className="text-3xl font-serif font-bold text-[#FFD700] mb-4">
                    You are literally the cutest human alive 🌸
                  </h3>
                  <p className="text-rose-200/90 max-w-md mx-auto mb-8 font-medium">
                    No matter what choice you make, you look adorable doing it. I love every side of you.
                  </p>
                  <button
                    onClick={resetLoveGame}
                    className="px-6 py-2.5 bg-rose-500 hover:bg-rose-600 text-white font-semibold rounded-full shadow-lg transition-transform hover:scale-105 active:scale-95"
                  >
                    Reset Scenarios
                  </button>
                </div>
              )}
            </div>
          )}

          {/* GAME 3: PICK A STAR */}
          {activeTab === "pickAStar" && (
            <div className="w-full flex flex-col items-center">
              <p className="text-rose-200 font-medium text-sm md:text-base text-center mb-8">
                Click a glowing star to reveal a secret compliment... ⭐
              </p>

              {/* Grid of Stars */}
              <div className="grid grid-cols-4 gap-4 md:gap-6 mb-8">
                {Array.from({ length: 12 }).map((_, idx) => {
                  const isClicked = clickedStarIdx === idx;
                  return (
                    <button
                      key={idx}
                      onClick={() => setClickedStarIdx(idx)}
                      className={`w-14 h-14 md:w-16 md:h-16 rounded-full flex items-center justify-center text-2xl transition-all duration-300 ${
                        isClicked
                          ? "bg-[#FFD700] text-[#0d0015] shadow-[0_0_20px_#FFD700] scale-110"
                          : "bg-white/5 border border-white/20 text-[#FFD700] shadow-[0_0_10px_rgba(255,215,0,0.2)] hover:bg-white/10 hover:shadow-[0_0_15px_rgba(255,215,0,0.5)] hover:scale-105 active:scale-95"
                      }`}
                    >
                      ⭐
                    </button>
                  );
                })}
              </div>

              {/* Revealed Compliment */}
              <div className="w-full min-h-[80px] flex items-center justify-center">
                {clickedStarIdx !== null ? (
                  <div className="w-full max-w-md p-4 rounded-xl bg-[#FFD700]/10 border border-[#FFD700]/30 text-center animate-heart-burst">
                    <p className="text-[#FFD700] font-serif text-lg font-semibold drop-shadow-sm">
                      &ldquo;{compliments[clickedStarIdx]}&rdquo;
                    </p>
                  </div>
                ) : (
                  <div className="text-white/40 italic text-sm">
                    No star selected yet...
                  </div>
                )}
              </div>
            </div>
          )}
          
        </div>
      </div>
    </section>
  );
}
