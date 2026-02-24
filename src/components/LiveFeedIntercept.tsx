'use client';

import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Camera, Radio, X, Signal, Maximize2 } from 'lucide-react';

interface LiveFeedInterceptProps {
  country: string | null;
  onClose: () => void;
}

export default function LiveFeedIntercept({ country, onClose }: LiveFeedInterceptProps) {
  const [isVisible, setIsVisible] = useState(false);
  const [isExpanded, setIsExpanded] = useState(true);
  const [images, setImages] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (country) {
      setIsVisible(true);
      setIsExpanded(true); // Auto-expand on new match
      fetchSurveillanceImages(country);
    }
  }, [country]);

  const fetchSurveillanceImages = async (target: string) => {
    const apiKey = process.env.NEXT_PUBLIC_PEXELS_API_KEY;

    // Check if the key is default or missing
    if (!apiKey || apiKey === 'PASTE_YOUR_PEXELS_KEY_HERE') {
      console.warn("Pexels API Key missing or not configured (NEXT_PUBLIC_PEXELS_API_KEY)");
      return;
    }

    setIsLoading(true);
    try {
      const res = await fetch(`https://api.pexels.com/v1/search?query=${encodeURIComponent(target + ' city street')}&per_page=2`, {
        headers: { Authorization: apiKey }
      });
      const data = await res.json();
      if (data.photos) {
        setImages(data.photos.map((p: any) => p.src.large));
      }
    } catch (error) {
      console.error("Failed to fetch OSINT imagery:", error);
    } finally {
      setIsLoading(false);
    }
  };

  if (!isVisible || !country) return null;

  return (
    <div className="fixed bottom-6 left-6 z-50">
      <AnimatePresence mode="wait">
        {isExpanded ? (
          <motion.div
            key="expanded"
            initial={{ scale: 0.8, opacity: 0, x: -20 }}
            animate={{ scale: 1, opacity: 1, x: 0 }}
            exit={{ scale: 0.8, opacity: 0, x: -20 }}
            transition={{ type: "spring", stiffness: 300, damping: 30 }}
            className="w-[400px]"
          >
            <div className="relative group">
              {/* CRT Glass Panel */}
              <div className="bg-black/40 backdrop-blur-xl border border-white/10 overflow-hidden shadow-2xl">
                {/* Header */}
                <div className="bg-white/5 px-3 py-2 border-b border-white/10 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 bg-red-600 rounded-full animate-pulse"></div>
                    <span className="text-[10px] font-mono text-gray-300 tracking-[0.2em] font-bold uppercase">
                      PHOTOGRAPHIC_INTERCEPT // {country.toUpperCase()}
                    </span>
                  </div>
                  <button
                    onClick={() => setIsExpanded(false)}
                    className="text-gray-500 hover:text-white transition-colors p-1"
                  >
                    <X size={14} />
                  </button>
                </div>

                {/* CRT Screen Wrapper */}
                <div className="relative aspect-video bg-[#050505] overflow-hidden grid grid-cols-2 gap-1 p-1">
                  {/* Scanline Effect */}
                  <div className="absolute inset-0 pointer-events-none z-10 opacity-[0.05] bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.25)_50%),linear-gradient(90deg,rgba(255,0,0,0.06),rgba(0,255,0,0.02),rgba(0,0,255,0.06))] bg-[length:100%_2px,3px_100%]"></div>

                  {/* Flicker Overlay */}
                  <div className="absolute inset-0 pointer-events-none z-20 animate-[flicker_0.15s_infinite] bg-white opacity-[0.01]"></div>

                  {/* Images */}
                  {isLoading ? (
                    <div className="col-span-2 flex items-center justify-center p-8">
                      <div className="text-green-500 font-mono text-[10px] animate-pulse uppercase tracking-widest">
                        DECRYPTING_SIGNAL...
                      </div>
                    </div>
                  ) : images.length > 0 ? (
                    images.map((img: string, idx: number) => (
                      <div key={idx} className="relative w-full h-full overflow-hidden border border-green-500/20">
                        <img
                          src={img}
                          alt="OSINT_SURVEILLANCE"
                          className="w-full h-full object-cover grayscale contrast-125 mix-blend-luminosity brightness-75"
                        />
                        {/* Laser Scan Animation */}
                        <div className="absolute inset-0 z-30 pointer-events-none bg-gradient-to-b from-transparent via-green-500/20 to-transparent h-4 w-full animate-[laser_3s_infinite]"></div>
                      </div>
                    ))
                  ) : (
                    <div className="col-span-2 flex items-center justify-center p-8 opacity-40">
                      <div className="text-gray-500 font-mono text-[10px] uppercase text-center">
                        {(!process.env.NEXT_PUBLIC_PEXELS_API_KEY || process.env.NEXT_PUBLIC_PEXELS_API_KEY === 'PASTE_YOUR_PEXELS_KEY_HERE')
                          ? "API_KEY_REQUIRED"
                          : "NO_VISUAL_ASSETS_FOUND"}
                      </div>
                    </div>
                  )}

                  {/* Overlays */}
                  <div className="absolute top-4 left-4 text-[10px] font-mono text-green-500/80 z-30 pointer-events-none drop-shadow-lg">
                    <div className="flex items-center gap-2">
                      <Camera size={12} />
                      <span>IMG_CAP_V9.4</span>
                    </div>
                    <div>COORD: LOCKED</div>
                  </div>

                  <div className="absolute bottom-4 right-4 text-[10px] font-mono text-white/60 z-30 pointer-events-none text-right drop-shadow-lg">
                    <div className="flex items-center justify-end gap-1">
                      <Radio size={10} />
                      <span>CAP_MODE: OSINT_INTERCEPT</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Tactical Accents */}
              <div className="absolute -top-1 -left-1 w-4 h-4 border-t-2 border-l-2 border-red-600/50"></div>
              <div className="absolute -bottom-1 -right-1 w-4 h-4 border-b-2 border-r-2 border-red-600/50"></div>
            </div>
          </motion.div>
        ) : (
          <motion.button
            key="collapsed"
            initial={{ scale: 0.5, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.5, opacity: 0 }}
            whileHover={{ scale: 1.05 }}
            onClick={() => setIsExpanded(true)}
            className="flex items-center gap-3 bg-black/60 backdrop-blur-xl border border-red-600/30 px-4 py-2 text-red-500 font-mono text-[10px] uppercase tracking-[0.2em] shadow-[0_0_20px_rgba(220,38,38,0.2)] group"
          >
            <Signal size={14} className="animate-pulse" />
            <span className="group-hover:text-red-400 transition-colors">📡 SIGNAL LOST // RECONNECT</span>
            <Maximize2 size={12} className="opacity-40" />
          </motion.button>
        )}
      </AnimatePresence>

      <style jsx global>{`
        @keyframes flicker {
          0% { opacity: 0.01; }
          50% { opacity: 0.015; }
          100% { opacity: 0.008; }
        }
        @keyframes laser {
          0% { transform: translateY(-100%); }
          100% { transform: translateY(100%); }
        }
      `}</style>
    </div>
  );
}
