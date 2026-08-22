import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { ArrowLeft, Clock, ShieldAlert, AlertTriangle, ShieldCheck, ChevronRight, Activity } from 'lucide-react';

export default function ScanHistory({ onBack, onOpenReport }) {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => { fetchHistory(); }, []);

  const fetchHistory = async () => {
    try {
      const res = await axios.get('http://127.0.0.1:8000/api/history');
      setHistory(res.data);
    } catch (err) { 
      console.error(err); 
    } finally { 
      setLoading(false); 
    }
  };

  const handleOpen = async (id) => {
    try {
      const res = await axios.get(`http://127.0.0.1:8000/api/scan/${id}`);
      onOpenReport(res.data);
    } catch(err) { 
      alert("Failed to decrypt report data!"); 
    }
  };

  // 🚀 Premium Cyber-Glow Configuration
  const getPriorityConfig = (priority) => {
    if (priority === "CRITICAL") return { 
        icon: <ShieldAlert className="w-5 h-5 text-rose-400 drop-shadow-[0_0_8px_rgba(244,63,94,0.8)]" />, 
        border: "border-rose-500/30", 
        bg: "bg-rose-500/10", 
        hover: "hover:bg-rose-500/20 hover:border-rose-500/50 hover:shadow-[0_0_20px_rgba(244,63,94,0.2)] hover:-translate-y-1",
        textColor: "text-rose-400"
    };
    if (priority === "WARNING") return { 
        icon: <AlertTriangle className="w-5 h-5 text-amber-400 drop-shadow-[0_0_8px_rgba(251,191,36,0.8)]" />, 
        border: "border-amber-500/30", 
        bg: "bg-amber-500/10", 
        hover: "hover:bg-amber-500/20 hover:border-amber-500/50 hover:shadow-[0_0_20px_rgba(251,191,36,0.2)] hover:-translate-y-1",
        textColor: "text-amber-400"
    };
    return { 
        icon: <ShieldCheck className="w-5 h-5 text-emerald-400 drop-shadow-[0_0_8px_rgba(52,211,153,0.8)]" />, 
        border: "border-emerald-500/30", 
        bg: "bg-emerald-500/10", 
        hover: "hover:bg-emerald-500/20 hover:border-emerald-500/50 hover:shadow-[0_0_20px_rgba(52,211,153,0.2)] hover:-translate-y-1",
        textColor: "text-emerald-400"
    };
  };

  return (
    // Outer container transparent hai taaki App.jsx ka background dikhe
    <div className="w-full font-sans">
      <div className="max-w-4xl mx-auto space-y-6">
        
        {/* Optional Back Button (Agar Tabs use nahi kar rahe) */}
        {onBack && (
            <button onClick={onBack} className="group flex items-center gap-2 text-slate-400 hover:text-cyan-400 font-bold mb-2 transition-colors">
            <ArrowLeft className="w-5 h-5 group-hover:-translate-x-1 transition-transform" /> 
            Return to Scanner
            </button>
        )}

        <div className="bg-slate-900/40 backdrop-blur-xl p-6 md:p-8 rounded-[2rem] shadow-2xl border border-white/5 relative overflow-hidden">
          
          {/* Subtle Glass Shine */}
          <div className="absolute top-[-50%] left-[-50%] w-[200%] h-[200%] bg-gradient-to-br from-white/[0.02] to-transparent transform rotate-12 pointer-events-none"></div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8 relative z-10">
            <div className="flex items-center gap-3">
              <div className="p-2.5 bg-blue-500/10 rounded-xl border border-blue-500/20 shadow-[0_0_15px_rgba(59,130,246,0.2)]">
                <Clock className="w-6 h-6 text-cyan-400" />
              </div>
              <h2 className="text-2xl font-black bg-clip-text text-transparent bg-gradient-to-r from-white to-slate-400">
                Threat History Vault
              </h2>
            </div>
            
            <div className="flex items-center gap-2 px-4 py-2 bg-slate-950/50 border border-white/10 rounded-full shadow-inner">
                <Activity className="w-4 h-4 text-cyan-500" />
                <span className="text-xs font-bold text-slate-300 tracking-wider">SECURE LOGS</span>
            </div>
          </div>

          {loading ? (
            <div className="flex flex-col items-center justify-center py-20 space-y-4">
                <div className="w-12 h-12 border-4 border-cyan-500/20 border-t-cyan-400 rounded-full animate-spin shadow-[0_0_15px_rgba(34,211,238,0.5)]"></div>
                <p className="text-cyan-400 font-medium tracking-widest animate-pulse text-sm">DECRYPTING VAULT...</p>
            </div>
          ) : history.length === 0 ? (
            <div className="text-center py-16 px-4 bg-slate-950/30 rounded-2xl border border-dashed border-white/10">
                <ShieldCheck className="w-12 h-12 text-slate-600 mx-auto mb-3" />
                <p className="text-slate-400 font-medium">No threats detected yet.</p>
                <p className="text-sm text-slate-500 mt-1">Your scan history will securely appear here.</p>
            </div>
          ) : (
            <div className="space-y-4 relative z-10">
              {history.map((item, idx) => {
                const conf = getPriorityConfig(item.priority);
                return (
                  // Staggered Fade-in Animation (Har card thode delay ke baad aayega)
                  <div 
                    key={idx} 
                    onClick={() => handleOpen(item.scan_id)}
                    className={`flex flex-col sm:flex-row sm:items-center justify-between p-4 md:p-5 rounded-2xl border cursor-pointer transition-all duration-300 ease-out animate-[fadeIn_0.5s_ease-out_both] ${conf.bg} ${conf.border} ${conf.hover}`}
                    style={{ animationDelay: `${idx * 80}ms` }}
                  >
                    <div className="flex items-start sm:items-center gap-4 overflow-hidden mb-4 sm:mb-0">
                      
                      <div className={`p-3 bg-slate-950/50 rounded-xl border border-white/5 shadow-inner shrink-0 ${conf.textColor}`}>
                          {conf.icon}
                      </div>
                      
                      <div className="truncate pr-4">
                        <div className="flex items-center gap-3 mb-1">
                          <p className={`font-black tracking-wide text-sm ${conf.textColor}`}>
                            {item.priority} RISK
                          </p>
                          <span className="text-[11px] text-slate-500 font-bold tracking-wider bg-slate-950/50 px-2 py-0.5 rounded-full border border-white/5">
                            {new Date(item.date).toLocaleString()}
                          </span>
                        </div>
                        <p className="text-sm text-slate-300 font-medium truncate">
                            "{item.snippet}"
                        </p>
                      </div>
                    </div>
                    
                    <div className="flex items-center justify-between sm:justify-end gap-4 shrink-0 border-t border-white/5 pt-4 sm:pt-0 sm:border-0">
                      <div className="flex items-center gap-2">
                        <span className="text-xs text-slate-500 font-bold uppercase tracking-wider">Score</span>
                        <div className="text-right bg-slate-950/80 px-4 py-2 rounded-xl border border-white/10 shadow-inner min-w-[3rem] text-center">
                          <div className={`font-black text-lg ${conf.textColor} drop-shadow-md`}>{item.score}</div>
                        </div>
                      </div>
                      <div className="p-2 bg-white/5 rounded-full group-hover:bg-white/10 transition-colors">
                        <ChevronRight className="w-5 h-5 text-slate-400 group-hover:text-white" />
                      </div>
                    </div>

                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}