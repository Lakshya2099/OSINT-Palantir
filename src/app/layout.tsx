import type { Metadata } from "next";
import { Orbitron, JetBrains_Mono } from "next/font/google"; // Use correct font imports
import "./globals.css";

const orbitron = Orbitron({
  variable: "--font-orbitron",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin"],
  weight: ["400", "500", "700"], // Added weights for data density
});

export const metadata: Metadata = {
  title: "OSINT Global Risk Monitor",
  description: "Real-time AI-powered global safety surveillance system.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body
        className={`${orbitron.variable} ${jetbrainsMono.variable} antialiased bg-[#050505] text-[#ededed] overflow-hidden`}
      >
        <div className="fixed inset-0 pointer-events-none z-50 scanlines opacity-10"></div>
        <div className="fixed inset-0 pointer-events-none z-40 bg-[url('/grid.svg')] opacity-5"></div>
        {children}
      </body>
    </html>
  );
}
