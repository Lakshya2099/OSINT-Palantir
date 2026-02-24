"use client";

import { useState } from 'react';
import dynamic from 'next/dynamic';
import HUD from '@/components/HUD';
import IntelPanel from '@/components/IntelPanel';
import LiveFeedIntercept from '@/components/LiveFeedIntercept';

const OSINTMap = dynamic(() => import('@/components/Map'), {
  ssr: false,
  loading: () => <div className="w-full h-full bg-[#050505] flex items-center justify-center text-[#00ff41] font-mono animate-pulse">
    INITIALIZING HOLOGRAPHIC CORE...
  </div>
});

export default function Home() {
  const [selectedCountry, setSelectedCountry] = useState<any>(null);
  const [mapCenter, setMapCenter] = useState<{ lat: number; lng: number } | null>(null);
  const [isScanning, setIsScanning] = useState(false);

  // Stagger states
  const [showIntel, setShowIntel] = useState(false);
  const [showPexels, setShowPexels] = useState(false);

  const handleSearch = async (countryName: string) => {
    setIsScanning(true);
    setShowIntel(false);
    setShowPexels(false);

    setSelectedCountry({
      countryName,
      riskLevel: 'ACQUIRING...',
      summary: 'STRATEGIC SITREP PENDING // INITIATING CINEMATIC BIRDSEYE DIVE...',
      sources: []
    });

    try {
      const res = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ country: countryName })
      });
      const data = await res.json();
      if (data.error) throw new Error(data.error);

      setSelectedCountry(data);
      if (data.coordinates) {
        setMapCenter({ lat: data.coordinates.lat, lng: data.coordinates.lng });

        // STAGGERED ENTRY SEQUENCE (Synced with 6s Cinematic Flight)
        setTimeout(() => setShowIntel(true), 6000); // Wait for flight to end
        setTimeout(() => setShowPexels(true), 7000); // Show intercept photos
      } else {
        // Fallback for visual continuity if API doesn't return coords
        setTimeout(() => setShowIntel(true), 1000);
        setTimeout(() => setShowPexels(true), 2000);
      }
    } catch (error: any) {
      console.error("Scan failed:", error);
      setSelectedCountry({
        countryName,
        riskLevel: 'ERROR',
        summary: `SATELLITE DOWNLINK FAILED: ${error.message}`,
        sources: []
      });
    } finally {
      setIsScanning(false);
    }
  };

  const handleClosePanel = () => {
    setSelectedCountry(null);
    setMapCenter(null);
    setShowIntel(false);
    setShowPexels(false);
  };

  return (
    <main className="w-screen h-screen overflow-hidden bg-[#050505]">
      <HUD onSearch={handleSearch} />

      <div className="absolute inset-0 z-0">
        <OSINTMap
          coordinates={mapCenter || undefined}
          countryName={selectedCountry?.countryName}
        />
      </div>

      {showPexels && (
        <LiveFeedIntercept
          country={selectedCountry?.countryName || null}
          onClose={() => setShowPexels(false)}
        />
      )}

      <IntelPanel
        isOpen={showIntel}
        onClose={handleClosePanel}
        data={selectedCountry}
        isLoading={isScanning}
      />
    </main>
  );
}
