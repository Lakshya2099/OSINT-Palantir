import React, { useState } from 'react';
import { Search, Globe, Activity, AlertTriangle } from 'lucide-react';

export default function HUD({ onSearch }: { onSearch: (country: string) => void }) {
  const [query, setQuery] = React.useState("");

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && query.trim()) {
      onSearch(query.trim());
    }
  };

  return (
    <>
      {/* Top Bar / Search */}
      <div className="fixed top-4 left-4 z-50 flex items-center gap-4">
        <div className="glass-panel px-4 py-2 flex items-center gap-2 rounded-sm">
          <Globe className="text-[#00ff41] animate-pulse" size={20} />
          <span className="font-orbitron font-bold text-lg tracking-widest text-[#ededed]">The EYE</span>
        </div>

        <div className="glass-panel px-4 py-2 flex items-center gap-2 rounded-sm w-[300px]">
          <Search className="text-gray-400" size={18} />
          <input
            type="text"
            placeholder="SEARCH TARGET [COUNTRY]..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={handleKeyDown}
            className="bg-transparent border-none outline-none text-[#00ff41] placeholder-gray-600 font-mono text-sm w-full uppercase"
          />
        </div>
      </div>

      {/* System Status - Top Right */}
      <div className="fixed top-4 right-4 z-50 flex flex-col items-end gap-1">
        <div className="flex items-center gap-2 glass-panel px-3 py-1">
          <div className="w-2 h-2 bg-[#00ff41] rounded-full animate-ping"></div>
          <span className="text-[10px] font-mono text-[#00ff41]">SYSTEM ONLINE</span>
        </div>
        <div className="text-[10px] font-mono text-gray-500">
          LAT: 32.4234 // LNG: -12.324
        </div>
      </div>

      {/* Bottom Stats Panel */}
      <div className="fixed bottom-8 left-8 z-50 glass-panel p-4 flex gap-8 rounded-sm border-t-2 border-t-[#ff003c]">
        <div>
          <div className="text-[10px] text-gray-500 uppercase tracking-widest mb-1 flex items-center gap-1">
            <Activity size={10} /> Active Threats
          </div>
          <div className="text-2xl font-mono text-[#ff003c]">1,284</div>
        </div>
        <div>
          <div className="text-[10px] text-gray-500 uppercase tracking-widest mb-1 flex items-center gap-1">
            <AlertTriangle size={10} /> Critical Zones
          </div>
          <div className="text-2xl font-mono text-[#ffb000]">42</div>
        </div>
        <div className="w-px bg-gray-700 mx-2"></div>
        <div>
          <div className="text-[10px] text-gray-500 uppercase tracking-widest mb-1">GLOBAL DEFCON</div>
          <div className="text-2xl font-orbitron text-[#ededed]">LEVEL 3</div>
        </div>
      </div>

      {/* Real-time Intelligence Ticker */}
      <div className="fixed bottom-0 left-0 w-full h-6 bg-[#00ff41]/10 border-t border-[#00ff41]/30 z-[600] overflow-hidden flex items-center">
        <div className="flex whitespace-nowrap animate-[marquee_30s_linear_infinite] px-4 font-mono text-[10px] text-[#00ff41] gap-8">
          <span className="flex items-center gap-2"><span className="w-1.5 h-1.5 bg-[#00ff41] rounded-full animate-pulse"></span> [ALERT] CIVIL UNREST REPORTED IN SOUTHEAST SECTOR</span>
          <span className="flex items-center gap-2"><span className="w-1.5 h-1.5 bg-[#ffb000] rounded-full animate-pulse"></span> [INTEL] SATELLITE 04 REQUIRES RE-CALIBRATION</span>
          <span className="flex items-center gap-2"><span className="w-1.5 h-1.5 bg-[#ff003c] rounded-full animate-pulse"></span> [WARNING] MAJOR NETWORK ANOMALY DETECTED IN TARGET ZONE</span>
          <span className="flex items-center gap-2"><span className="w-1.5 h-1.5 bg-[#00ff41] rounded-full animate-pulse"></span> [SCAN] COMPLETED IN SECTOR 7G</span>
          <span className="flex items-center gap-2"><span className="w-1.5 h-1.5 bg-[#00ff41] rounded-full animate-pulse"></span> [ALERT] CIVIL UNREST REPORTED IN SOUTHEAST SECTOR</span>
          <span className="flex items-center gap-2"><span className="w-1.5 h-1.5 bg-[#ffb000] rounded-full animate-pulse"></span> [INTEL] SATELLITE 04 REQUIRES RE-CALIBRATION</span>
        </div>
      </div>
    </>
  );
}
