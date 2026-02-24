"use client";

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, ShieldAlert, ShieldCheck, Shield, ExternalLink } from 'lucide-react';

const RISK_COLORS = {
  Low: '#00ff41',
  Medium: '#ffb000',
  High: '#ff4d00',
  Critical: '#ff003c'
};

interface IntelPanelProps {
  isOpen: boolean;
  onClose: () => void;
  data: any | null;
  isLoading?: boolean;
}

export default function IntelPanel({ isOpen, onClose, data, isLoading }: IntelPanelProps) {
  const [isAiLoading, setIsAiLoading] = useState(false);
  const [localData, setLocalData] = useState(data);

  useEffect(() => {
    setLocalData(data);
  }, [data]);

  const handleRunAI = async () => {
    if (!localData?.countryName) return;
    setIsAiLoading(true);
    try {
      const res = await fetch('/api/ai-analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ country: localData.countryName })
      });
      const updated = await res.json();
      if (updated.error) throw new Error(updated.error);
      setLocalData(updated);
    } catch (err) {
      console.error("AI Analysis Trigger Failed:", err);
    } finally {
      setIsAiLoading(false);
    }
  };

  const isPendingAi = localData?.summary?.includes("SITREP_PENDING");

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ x: "100%" }}
          animate={{ x: 0 }}
          exit={{ x: "100%" }}
          transition={{ type: "spring", stiffness: 300, damping: 30 }}
          className="fixed top-20 right-0 w-[400px] h-[calc(100vh-80px)] glass-panel z-50 border-l border-[rgba(255,255,255,0.1)] flex flex-col"
        >
          {/* Header */}
          <div className="p-4 border-b border-[rgba(255,255,255,0.1)] flex justify-between items-center bg-[#0b1015]/80">
            <div className="flex flex-col">
              <h2 className="text-xl font-bold text-[#00ff41] tracking-widest flex items-center gap-2">
                <ShieldCheck className="w-5 h-5" />
                INTEL_FEED // {localData?.countryName || "UNKNOWN"}
              </h2>
              <div className="text-[8px] font-mono text-gray-500 mt-1 flex items-center gap-1">
                <span className="w-1.5 h-1.5 bg-[#00ff41] rounded-full animate-pulse"></span>
                SATELLITE_LINK_ESTABLISHED // 4.2kbps
              </div>
            </div>
            <button onClick={onClose} className="text-[#ededed] hover:text-[#ff003c] transition-colors">
              <X size={24} />
            </button>
          </div>

          {/* Content */}
          <div className="flex-1 overflow-y-auto p-6 space-y-6">

            {/* AI Summary */}
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <div className="flex items-center gap-2">
                  <div className="h-[2px] w-4 bg-[#00ff41]"></div>
                  <h3 className="text-xs text-[#00ff41] uppercase tracking-widest font-bold">PRIMARY SITREP</h3>
                </div>
                {localData?.lastUpdated && (
                  <div className="text-[10px] font-mono text-gray-600">
                    SCAN_TIME: {new Date(localData.lastUpdated).toLocaleTimeString()}
                  </div>
                )}
              </div>
              <div className="glass-panel p-4 border-l-2 border-[#00ff41] bg-[#00ff41]/10 relative shadow-[0_0_15px_rgba(0,255,65,0.1)] min-h-[100px] flex flex-col justify-center">
                {isAiLoading ? (
                  <div className="flex flex-col items-center gap-2 animate-pulse">
                    <div className="text-[10px] text-[#00ff41] font-mono">DECRYPTING SATELLITE SIGNALS...</div>
                    <div className="w-full h-1 bg-gray-800 rounded-full overflow-hidden">
                      <div className="h-full bg-[#00ff41] animate-[shimmer_1.5s_infinite] w-1/2"></div>
                    </div>
                  </div>
                ) : isPendingAi ? (
                  <button
                    onClick={handleRunAI}
                    className="w-full py-3 bg-[#00ff41]/20 border border-[#00ff41] text-[#00ff41] font-mono text-xs hover:bg-[#00ff41]/40 transition-all flex items-center justify-center gap-2 group"
                  >
                    <Shield size={14} className="group-hover:animate-bounce" />
                    INITIATE STRATEGIC AI_ANALYSIS
                  </button>
                ) : (
                  <>
                    <p className="font-mono text-sm leading-relaxed text-[#ededed] text-glow italic">
                      "{localData?.summary || "AWAITING SATELLITE DATA LINK..."}"
                    </p>
                    <div className="mt-4 text-[9px] text-gray-500 font-mono flex items-center gap-2">
                      <span className="w-1.5 h-1.5 bg-[#00ff41] rounded-full animate-pulse"></span>
                      AI_VERIFIED_INTEL // {localData?.riskLevel?.toUpperCase()}
                    </div>
                  </>
                )}
              </div>
            </div>

            {/* Risk Score */}
            <div className={`border border-[rgba(255,255,255,0.1)] p-4 bg-[#050505]/50 relative overflow-hidden ${isLoading ? 'animate-pulse' : ''}`}>
              <div className="absolute top-0 left-0 w-1 h-full" style={{ backgroundColor: RISK_COLORS[localData?.riskLevel as keyof typeof RISK_COLORS] || '#00ff41' }}></div>
              {isLoading && (
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent -translate-x-full animate-[shimmer_2s_infinite]"></div>
              )}
              <div className="flex justify-between items-start">
                <div>
                  <h3 className="text-xs text-gray-400 uppercase tracking-widest mb-1">CURRENT THREAT LEVEL</h3>
                  <div className="text-4xl font-mono" style={{ color: RISK_COLORS[localData?.riskLevel as keyof typeof RISK_COLORS] || '#00ff41' }}>
                    {isLoading ? "SCANNING..." : (localData?.riskLevel || "UNKNOWN")}
                  </div>
                </div>
              </div>
              <div className="text-right text-xs text-gray-500 mt-2 font-mono uppercase">TARGET_RISK_SCORE: {isLoading ? "--" : (localData?.score || 0)}%</div>
            </div>

            {/* Detailed Assessment (Hidden if pending AI) */}
            {!isPendingAi && !isAiLoading && (
              <>
                {/* Risk Factors */}
                {localData?.riskFactors?.length > 0 && (
                  <div className="space-y-2">
                    <h3 className="text-[10px] text-[#ff4d00] uppercase tracking-[0.2em] font-bold flex items-center gap-2">
                      <ShieldAlert size={12} /> KEY_RISK_FACTORS
                    </h3>
                    <div className="grid grid-cols-1 gap-1">
                      {localData.riskFactors.map((factor: string, i: number) => (
                        <div key={i} className="text-[11px] font-mono text-[#ededed] bg-[#ff4d00]/5 border border-[#ff4d00]/20 p-2 flex items-center gap-2">
                          <span className="w-1 h-1 bg-[#ff4d00] rounded-full animate-pulse"></span>
                          {factor.toUpperCase()}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Recommendations */}
                {localData?.recommendations?.length > 0 && (
                  <div className="space-y-2">
                    <h3 className="text-[10px] text-[#00ff41] uppercase tracking-[0.2em] font-bold flex items-center gap-2">
                      <ShieldCheck size={12} /> TACTICAL_RECOMMENDATIONS
                    </h3>
                    <div className="space-y-1">
                      {localData.recommendations.map((rec: string, i: number) => (
                        <div key={i} className="text-[11px] font-mono text-gray-400 border-l border-[#00ff41]/30 pl-3 py-1">
                          {rec}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </>
            )}

            {/* Sources */}
            <div className="space-y-2">
              <h3 className="text-xs text-[#ffb000] uppercase tracking-widest border-b border-[#ffb000]/30 pb-1 flex items-center justify-between">
                <span>INTERCEPTED COMMS</span>
                <span className="text-[8px] opacity-50">SENSORS_ACTIVE</span>
              </h3>
              <ul className="space-y-2">
                {localData?.sources?.map((s: any, i: number) => (
                  <li
                    key={i}
                    onClick={() => s.url && window.open(s.url, '_blank')}
                    className="text-xs font-mono bg-[#0b1015] p-2 border border-gray-800 flex justify-between items-center hover:border-[#ffb000] transition-colors cursor-pointer group"
                  >
                    <span className="truncate max-w-[250px]">{s.title}</span>
                    <ExternalLink size={12} className="opacity-50 group-hover:opacity-100 text-[#ffb000]" />
                  </li>
                )) || (
                    <li className="text-xs text-gray-500 italic">No signals detected.</li>
                  )}
              </ul>
            </div>
          </div>

          {/* Footer Decor */}
          <div className="p-2 text-[10px] text-gray-600 text-center border-t border-[rgba(255,255,255,0.05)] font-mono">
            SECURE CONNECTION // ENCRYPTED
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
