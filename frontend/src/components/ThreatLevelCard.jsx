import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
// 🚀 NAYA: Eye, EyeOff aur Lock icons import kiye
import { ShieldAlert, Eye, EyeOff, Lock } from 'lucide-react';
import axios from 'axios';

export function ThreatLevelCard() {
  const [stats, setStats] = useState({ active_vectors: 0, quarantined: 0, threat_level: 0 });
  // 🚀 NAYA: Privacy Toggle State (Default hidden rakha hai)
  const [showDetails, setShowDetails] = useState(false);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const token = localStorage.getItem('token');
        const res = await axios.get('http://127.0.0.1:8000/api/dashboard-stats', {
          headers: { Authorization: `Bearer ${token}` }
        });
        setStats(res.data);
      } catch (err) {
        console.error("Failed to fetch real stats", err);
      }
    };
    
    fetchStats(); 
    const interval = setInterval(fetchStats, 3000); 
    return () => clearInterval(interval);
  }, []);

  const isHighRisk = stats.threat_level > 50;
  const strokeColor = isHighRisk ? "text-rose-500" : "text-[#5FE3D6]";
  const badgeColor = isHighRisk 
    ? "bg-rose-500/10 border-rose-500/30 text-rose-400 shadow-[0_0_15px_rgba(244,63,94,0.15)]" 
    : "bg-[#5FE3D6]/10 border-[#5FE3D6]/30 text-[#5FE3D6] shadow-[0_0_15px_rgba(95,227,214,0.15)]";
  const glowEffect = isHighRisk 
    ? "drop-shadow-[0_0_10px_rgba(244,63,94,0.4)]" 
    : "drop-shadow-[0_0_10px_rgba(95,227,214,0.4)]";
    
  const dashOffset = 251.2 - (251.2 * stats.threat_level) / 100;
  
  const activeVectors = stats.active_vectors || 0;
  const quarantined = stats.quarantined || 0;
  const qWidth = activeVectors > 0 ? `${(quarantined / activeVectors) * 100}%` : '0%';

  return (
    <motion.div 
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: 0.1 }}
      className="bg-white/[0.02] backdrop-blur-xl border border-white/5 rounded-3xl p-6 shadow-xl relative overflow-hidden"
    >
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-2">
          <ShieldAlert className={`w-4 h-4 ${isHighRisk ? 'text-rose-500' : 'text-[#5FE3D6]'}`} />
          <span className="font-mono text-xs font-bold text-[#EDEFF8] tracking-[0.1em] uppercase">RESTRICTED AREA STATUS</span>
        </div>
        
        {/* 🚀 NAYA: Eye Toggle Button aur Badge Container */}
        <div className="flex items-center gap-3">
          <button 
            onClick={() => setShowDetails(!showDetails)}
            className="text-[#8A8EAE] hover:text-[#5FE3D6] transition-colors p-1 rounded-md hover:bg-white/5"
            title="Toggle Privacy Mode"
          >
            {showDetails ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
          </button>
          <span className={`px-3 py-1 font-mono text-[9px] font-bold rounded-lg tracking-widest uppercase border animate-pulse ${badgeColor}`}>
            {isHighRisk ? 'ELEVATED' : 'SECURE'}
          </span>
        </div>
      </div>

      {/* 🚀 NAYA: AnimatePresence Wrap for Smooth Transitions */}
      <div className="min-h-[100px]">
        <AnimatePresence mode="wait">
          {!showDetails ? (
            // === HIDDEN STATE (CLASSIFIED PLACEHOLDER) ===
            <motion.div
              key="hidden"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ duration: 0.2 }}
              onClick={() => setShowDetails(true)}
              className="h-[100px] w-full flex flex-col items-center justify-center bg-black/40 border border-white/5 rounded-2xl cursor-pointer hover:bg-white/5 hover:border-white/10 transition-all group"
            >
              <Lock className="w-5 h-5 text-[#8A8EAE] group-hover:text-[#5FE3D6] mb-2 transition-colors" />
              <span className="font-mono text-[10px] font-bold text-[#8A8EAE] tracking-widest uppercase group-hover:text-[#EDEFF8] transition-colors">
                CLASSIFIED METRICS HIDDEN
              </span>
              <span className="font-mono text-[8px] text-[#8A8EAE]/60 tracking-wider mt-1 uppercase">
                Click or tap Eye icon to reveal
              </span>
            </motion.div>
          ) : (
            // === REVEALED STATE (ORIGINAL METRICS) ===
            <motion.div
              key="revealed"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ duration: 0.2 }}
              className="flex items-center gap-6"
            >
              <div className="relative w-24 h-24 flex-shrink-0">
                <svg className={`w-full h-full transform -rotate-90 ${glowEffect}`}>
                  <circle cx="48" cy="48" r="40" stroke="currentColor" strokeWidth="6" className="text-white/5" fill="transparent" />
                  <circle 
                    cx="48" cy="48" r="40" 
                    stroke="currentColor" strokeWidth="6" 
                    className={`${strokeColor} transition-all duration-1000 ease-out`} 
                    strokeDasharray="251.2" 
                    strokeDashoffset={dashOffset} 
                    strokeLinecap="round" fill="transparent" 
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="font-mono text-3xl font-light text-[#EDEFF8]">
                    {stats.threat_level}<span className="text-base text-[#8A8EAE]">%</span>
                  </span>
                </div>
              </div>

              <div className="space-y-4 flex-1">
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-[10px] text-[#8A8EAE] font-mono tracking-wider uppercase">ACTIVE VECTORS</span>
                    <span className="font-mono text-xs font-bold text-[#EDEFF8]">{activeVectors}</span>
                  </div>
                  <div className="w-full bg-white/5 h-1 rounded-full overflow-hidden">
                    <motion.div initial={{ width: 0 }} animate={{ width: '100%' }} transition={{ duration: 1.5, delay: 0.2 }} className="bg-cyan-400 h-full shadow-[0_0_8px_#22d3ee] opacity-50"></motion.div>
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-[10px] text-[#8A8EAE] font-mono tracking-wider uppercase">QUARANTINED</span>
                    <span className="font-mono text-xs font-bold text-rose-400">{quarantined}</span>
                  </div>
                  <div className="w-full bg-white/5 h-1 rounded-full overflow-hidden">
                    <motion.div 
                      initial={{ width: 0 }} 
                      animate={{ width: qWidth }} 
                      transition={{ duration: 1.5, delay: 0.4 }} 
                      className="bg-rose-500 h-full shadow-[0_0_8px_#f43f5e]"
                    ></motion.div>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
}