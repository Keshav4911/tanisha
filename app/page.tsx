import React from "react";
import Hero from "@/components/Hero";
import Timeline from "@/components/Timeline";
import Games from "@/components/Games";
import ReasonsGrid from "@/components/ReasonsGrid";
import Gallery from "@/components/Gallery";
import Proposal from "@/components/Proposal";
import MusicToggle from "@/components/MusicToggle";

export default function Home() {
  return (
    <main className="relative min-h-screen w-full select-none">
      {/* Floating Music Ambient Controller */}
      <MusicToggle />

      {/* Narrative sections flowing downwards */}
      <Hero />
      <Timeline />
      <Games />
      <ReasonsGrid />
      <Gallery />
      <Proposal />
    </main>
  );
}
