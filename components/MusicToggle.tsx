"use client";

import React, { useEffect, useRef, useState } from "react";

export default function MusicToggle() {
  const [isPlaying, setIsPlaying] = useState(false);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const masterGainRef = useRef<GainNode | null>(null);
  const activeNodesRef = useRef<AudioNode[]>([]);
  
  // Keep tracks of timeouts & intervals
  const melodyIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const rhythmIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const shimmerTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const isPlayingRef = useRef(false);

  const startMusic = () => {
    const AudioContextClass =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    
    const ctx = new AudioContextClass();
    audioCtxRef.current = ctx;
    isPlayingRef.current = true;

    // Force context resume inside user-gesture callback
    ctx.resume();

    // Master Gain Node set to 0.8
    const masterGain = ctx.createGain();
    masterGain.gain.setValueAtTime(0.8, ctx.currentTime);
    masterGain.connect(ctx.destination);
    masterGainRef.current = masterGain;

    // --- LAYER 2: String Pad & Vibrato LFO ---
    const pad1 = ctx.createOscillator();
    pad1.type = "sine";
    pad1.frequency.setValueAtTime(261.63, ctx.currentTime); // Sa (C4)
    
    const pad1Gain = ctx.createGain();
    pad1Gain.gain.setValueAtTime(0.05, ctx.currentTime);

    const pad2 = ctx.createOscillator();
    pad2.type = "sine";
    pad2.frequency.setValueAtTime(392.00, ctx.currentTime); // Pa (G4)
    
    const pad2Gain = ctx.createGain();
    pad2Gain.gain.setValueAtTime(0.05, ctx.currentTime);

    // 5Hz LFO for gentle vibrato
    const lfo = ctx.createOscillator();
    lfo.type = "sine";
    lfo.frequency.setValueAtTime(5, ctx.currentTime);

    const lfoGain = ctx.createGain();
    lfoGain.gain.setValueAtTime(3, ctx.currentTime); // Frequency vibrato depth of 3Hz

    lfo.connect(lfoGain);
    lfoGain.connect(pad1.frequency);
    lfoGain.connect(pad2.frequency);

    pad1.connect(pad1Gain);
    pad1Gain.connect(masterGain);
    pad2.connect(pad2Gain);
    pad2Gain.connect(masterGain);

    lfo.start();
    pad1.start();
    pad2.start();

    // Register active nodes for cleanup
    activeNodesRef.current.push(pad1, pad2, lfo, pad1Gain, pad2Gain);

    // --- LAYER 1: Soft melody (Sa Re Ga Ma Pa Dha Ni Sa) ---
    const melodyNotes = [261.63, 293.66, 329.63, 349.23, 392.00, 440.00, 493.88, 523.25];
    let currentNoteIndex = 0;

    const playMelodyNote = () => {
      const activeCtx = audioCtxRef.current;
      if (!activeCtx) return;
      if (activeCtx.state === "suspended") {
        activeCtx.resume();
      }
      const now = activeCtx.currentTime;
      
      const osc = activeCtx.createOscillator();
      osc.type = "sine";
      osc.frequency.setValueAtTime(melodyNotes[currentNoteIndex], now);

      const noteGain = activeCtx.createGain();
      noteGain.gain.setValueAtTime(0, now);
      noteGain.gain.linearRampToValueAtTime(0.15, now + 0.1);
      noteGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.6);

      osc.connect(noteGain);
      noteGain.connect(masterGain);
      osc.start(now);
      osc.stop(now + 0.6);

      currentNoteIndex = (currentNoteIndex + 1) % melodyNotes.length;
    };

    playMelodyNote();
    melodyIntervalRef.current = setInterval(playMelodyNote, 600);

    // --- LAYER 3: Gentle rhythm pulse (Tabla) ---
    const playTablaBeat = () => {
      const activeCtx = audioCtxRef.current;
      if (!activeCtx) return;
      if (activeCtx.state === "suspended") {
        activeCtx.resume();
      }
      const now = activeCtx.currentTime;

      const osc = activeCtx.createOscillator();
      osc.type = "sine";
      osc.frequency.setValueAtTime(80, now);

      const beatGain = activeCtx.createGain();
      beatGain.gain.setValueAtTime(0, now);
      beatGain.gain.linearRampToValueAtTime(0.08, now + 0.01);
      beatGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.08);

      osc.connect(beatGain);
      beatGain.connect(masterGain);
      osc.start(now);
      osc.stop(now + 0.08);
    };

    playTablaBeat();
    rhythmIntervalRef.current = setInterval(playTablaBeat, 750);

    // --- LAYER 4: Dreamy shimmer (Shehnai) ---
    const scheduleNextShimmer = () => {
      if (!isPlayingRef.current) return;
      const delay = Math.random() * 2000 + 2000; // 2s to 4s
      shimmerTimeoutRef.current = setTimeout(() => {
        const activeCtx = audioCtxRef.current;
        if (!activeCtx) return;
        if (activeCtx.state === "suspended") {
          activeCtx.resume();
        }
        const now = activeCtx.currentTime;

        const osc = activeCtx.createOscillator();
        osc.type = "sine";
        osc.frequency.setValueAtTime(1046, now);

        const shimmerGain = activeCtx.createGain();
        shimmerGain.gain.setValueAtTime(0, now);
        shimmerGain.gain.linearRampToValueAtTime(0.04, now + 0.05);
        shimmerGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.25);

        osc.connect(shimmerGain);
        shimmerGain.connect(masterGain);
        osc.start(now);
        osc.stop(now + 0.25);

        scheduleNextShimmer();
      }, delay);
    };

    scheduleNextShimmer();
  };

  const stopMusic = () => {
    isPlayingRef.current = false;

    // Clear loops
    if (melodyIntervalRef.current) {
      clearInterval(melodyIntervalRef.current);
      melodyIntervalRef.current = null;
    }
    if (rhythmIntervalRef.current) {
      clearInterval(rhythmIntervalRef.current);
      rhythmIntervalRef.current = null;
    }
    if (shimmerTimeoutRef.current) {
      clearTimeout(shimmerTimeoutRef.current);
      shimmerTimeoutRef.current = null;
    }

    // Fade out and close context
    if (masterGainRef.current && audioCtxRef.current) {
      const ctx = audioCtxRef.current;
      masterGainRef.current.gain.setValueAtTime(masterGainRef.current.gain.value, ctx.currentTime);
      masterGainRef.current.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.5);

      setTimeout(() => {
        try {
          // stop LFO / pad oscillators
          activeNodesRef.current.forEach((node) => {
            if (node instanceof OscillatorNode) {
              node.stop();
            }
            node.disconnect();
          });
          activeNodesRef.current = [];

          if (audioCtxRef.current) {
            audioCtxRef.current.close();
            audioCtxRef.current = null;
          }
        } catch (e) {
          console.error("Cleanup error:", e);
        }
      }, 600);
    }
  };

  const handleToggle = () => {
    if (isPlaying) {
      stopMusic();
      setIsPlaying(false);
    } else {
      startMusic();
      setIsPlaying(true);
    }
  };

  useEffect(() => {
    return () => {
      isPlayingRef.current = false;
      if (melodyIntervalRef.current) clearInterval(melodyIntervalRef.current);
      if (rhythmIntervalRef.current) clearInterval(rhythmIntervalRef.current);
      if (shimmerTimeoutRef.current) clearTimeout(shimmerTimeoutRef.current);
      
      try {
        activeNodesRef.current.forEach((node) => {
          if (node instanceof OscillatorNode) node.stop();
        });
      } catch {}
      if (audioCtxRef.current) audioCtxRef.current.close();
    };
  }, []);

  return (
    <button
      onClick={handleToggle}
      className={`fixed top-4 right-4 z-[9999] px-5 py-2.5 rounded-full font-semibold shadow-xl border transition-all duration-300 flex items-center gap-2 text-sm bg-[#0d0015] text-[#FFD700] ${
        isPlaying
          ? "border-[#FFD700] scale-105 animate-pulse shadow-[0_0_15px_rgba(255,215,0,0.3)]"
          : "border-[#FFD700]/40 hover:border-[#FFD700] hover:bg-[#0d0015]/80"
      }`}
    >
      <span>{isPlaying ? "🎵 Playing" : "🎵 Music"}</span>
    </button>
  );
}
