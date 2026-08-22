import React from 'react';
import { motion } from 'framer-motion';
import { LayoutDashboard, Activity, Search, Shield, Lock, Clock, Settings, AlertTriangle, HelpCircle, TerminalSquare } from 'lucide-react';

const navItems = [
  { name: 'Overview', icon: LayoutDashboard, active: true },
  { name: 'Diagnostics', icon: Activity },
  { name: 'Scanners', icon: Search },
  { name: 'Firewall', icon: Shield },
  { name: 'Protection', icon: Lock },
  { name: 'History', icon: Clock },
  { name: 'Settings', icon: Settings },
];

export default function Sidebar() {
  return (
    <aside className="w-64 bg-white/[0.02] backdrop-blur-2xl border-r border-white/5 flex flex-col justify-between p-6 h-full select-none">
      <div>
        <div className="mb-10">
          <h1 className="font-mono text-xs tracking-[0.2em] text-[#5FE3D6] font-bold flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-[#5FE3D6] shadow-[0_0_8px_#5FE3D6]"></span>
            NODE_OMEGA
          </h1>
          <p className="text-[10px] text-[#8A8EAE] mt-1 tracking-wider uppercase">Organic Command</p>
        </div>

        <nav className="space-y-1.5">
          {navItems.map((item, idx) => {
            const Icon = item.icon;
            return (
              <motion.button
                key={idx}
                whileHover={{ x: 4 }}
                whileTap={{ scale: 0.98 }}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-colors ${
                  item.active 
                    ? 'bg-cyan-500/10 border-l-2 border-[#5FE3D6] text-[#EDEFF8] shadow-[inset_0_0_20px_rgba(95,227,214,0.05)]' 
                    : 'text-[#8A8EAE] hover:text-[#EDEFF8] hover:bg-white/[0.03] border-l-2 border-transparent'
                }`}
              >
                <Icon className={`w-4 h-4 ${item.active ? 'text-[#5FE3D6]' : 'text-[#8A8EAE]'}`} />
                <span className="tracking-wide">{item.name}</span>
              </motion.button>
            );
          })}
        </nav>
      </div>

      <div className="space-y-4 pt-6 border-t border-white/5">
        <motion.button
          whileHover={{ scale: 1.02, boxShadow: '0 0 20px rgba(244,63,94,0.2)' }}
          whileTap={{ scale: 0.98 }}
          className="w-full flex items-center justify-center gap-2 py-3 bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/30 text-rose-400 rounded-xl text-[11px] font-bold tracking-[0.15em] uppercase transition-all"
        >
          <AlertTriangle className="w-4 h-4" />
          Emergency Lockdown
        </motion.button>

        <div className="flex items-center justify-between text-[#8A8EAE] px-2 pt-2">
          <button className="hover:text-[#EDEFF8] transition-colors flex items-center gap-2 text-xs">
            <HelpCircle className="w-4 h-4" /> Help
          </button>
          <button className="hover:text-[#EDEFF8] transition-colors flex items-center gap-2 text-xs">
            <TerminalSquare className="w-4 h-4" /> Terminal
          </button>
        </div>
      </div>
    </aside>
  );
}