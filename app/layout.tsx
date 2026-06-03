import type { Metadata } from "next";
import { Playfair_Display, Lato } from "next/font/google";
import "./globals.css";
import FloatingHearts from "@/components/FloatingHearts";
import CursorTrail from "@/components/CursorTrail";
import CatGuide from "@/components/CatGuide";
import LoveParticles from "@/components/LoveParticles";

const playfair = Playfair_Display({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-playfair",
});

const lato = Lato({
  subsets: ["latin"],
  weight: ["300", "400", "700", "900"],
  display: "swap",
  variable: "--font-lato",
});

export const metadata: Metadata = {
  title: "For Tanisha 💍",
  description: "A little something I made just for you",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${lato.variable} ${playfair.variable} font-sans antialiased bg-[#ffffff] text-[#171717]`}>
        <FloatingHearts />
        <LoveParticles />
        <CursorTrail />
        <CatGuide />
        {children}
      </body>
    </html>
  );
}
