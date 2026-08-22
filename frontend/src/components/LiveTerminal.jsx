import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Terminal } from 'lucide-react';
import axios from 'axios';

export function LiveTerminal() {
  const [logs, setLogs] = useState([{ time: 'SYS', status: 'SYS', text: 'Initializing secure connection...' }]);

  useEffect(() => {
    const fetchLogs = async () => {
      try {
        const token = localStorage.getItem('token');
        const res = await axios.get('http://127.0.0.1:8000/api/dashboard-stats', {
          headers: { Authorization: `Bearer ${token}` }
        });
        
        if (res.data.logs && res.data.logs.length > 0) {
          // 🚀 NAYA: Dynamically map and format backend ISO timestamps to Real Local System Time
          const formattedLogs = res.data.logs.map(log => {
            // Keep startup/SYS logs untouched
            if (log.time === 'SYS' || log.time === 'LIVE') return log;
            
            try {
              const dateObj = new Date(log.time);
              // Ensure date parsed correctly, then format to strict HH:MM:SS
              if (!isNaN(dateObj.getTime())) {
                return { ...log, time: dateObj.toLocaleTimeString('en-US', { hour12: false }) };
              }
              // Fallback to exactly current time if backend parsing fails
              return { ...log, time: new Date().toLocaleTimeString('en-US', { hour12: false }) };
            } catch (e) {
              return { ...log, time: new Date().toLocaleTimeString('en-US', { hour12: false }) };
            }
          });
          setLogs(formattedLogs);
        }
      } catch (err) {
        console.error("Terminal disconnected.", err);
      }
    };
    
    fetchLogs();
    const interval = setInterval(fetchLogs, 3000); 
    return () => clearInterval(interval);
  }, []);

  return (
    <motion.div 
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: 0.2 }}
      className="flex-1 bg-white/[0.02] backdrop-blur-xl border border-white/5 rounded-3xl p-6 flex flex-col shadow-xl overflow-hidden min-h-[300px]"
    >
      <div className="flex items-center justify-between mb-5 border-b border-white/5 pb-4">
        <div className="flex items-center gap-2">
          <Terminal className="w-4 h-4 text-[#5FE3D6]" />
          <span className="font-mono text-xs font-bold text-[#EDEFF8] tracking-[0.1em] uppercase">LIVE TERMINAL</span>
        </div>
        <div className="flex items-center gap-2 px-2 py-1 bg-emerald-500/10 rounded-md border border-emerald-500/20">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse shadow-[0_0_8px_#34d399]"></span>
          <span className="font-mono text-[9px] font-bold text-emerald-400 tracking-widest uppercase">REAL-TIME</span>
        </div>
      </div>

      <div className="space-y-1 overflow-y-hidden pr-2 flex-1 font-mono text-[10px] flex flex-col justify-end pb-2">
        <AnimatePresence initial={false}>
          {logs.map((log, idx) => (
            <motion.div
              // Using a more robust key to prevent animation glitches on rapid updates
              key={`${log.time}-${idx}-${log.text.substring(0, 5)}`}
              layout
              initial={{ opacity: 0, x: -10, scale: 0.95 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              transition={{ duration: 0.3 }}
              className="flex items-start gap-3 p-2 rounded-lg hover:bg-white/[0.03] transition-colors"
            >
              <span className="text-[#8A8EAE] shrink-0 w-14">{log.time}</span>
              <span className={`shrink-0 w-10 font-bold ${log.status === 'WARN' ? 'text-rose-400 drop-shadow-[0_0_5px_rgba(244,63,94,0.8)]' : 'text-cyan-500 drop-shadow-[0_0_5px_rgba(6,182,212,0.8)]'}`}>
                [{log.status}]
              </span>
              <span className="text-[#EDEFF8] leading-relaxed">{log.text}</span>
            </motion.div>
          ))}
        </AnimatePresence>
        
        {/* Blinking Cursor */}
        <div className="flex items-center gap-2 mt-2 px-2 text-[#5FE3D6] opacity-70">
          <span>_</span>
          <span className="w-1.5 h-3 bg-[#5FE3D6] animate-pulse"></span>
        </div>
      </div>
    </motion.div>
  );
}