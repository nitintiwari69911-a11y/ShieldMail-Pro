import React from 'react';
import { motion } from 'framer-motion';
import { Cpu, Fingerprint } from 'lucide-react';

export default function CoreDiagnostics() {
  return (
    <section className="flex-1 bg-white/[0.02] backdrop-blur-xl border border-white/5 rounded-3xl p-8 flex flex-col justify-between relative overflow-hidden shadow-2xl h-full">
      {/* Ambient Core Glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-cyan-500/10 blur-[130px] rounded-full pointer-events-none"></div>

      {/* Header */}
      <div className="relative z-10">
        <div className="flex items-center gap-3 mb-2">
          <div className="p-2 bg-cyan-500/10 rounded-lg border border-cyan-500/20 shadow-[0_0_15px_rgba(95,227,214,0.15)]">
            <Cpu className="w-5 h-5 text-[#5FE3D6]" />
          </div>
          <h2 className="text-2xl font-bold text-[#EDEFF8] tracking-tight">Core Diagnostics</h2>
        </div>
        <p className="text-sm text-[#8A8EAE] tracking-wide mt-2">
          Awaiting biometric or payload input for deep systemic analysis.
        </p>
      </div>

      {/* Drop Zone Vector (Increased Dominance) */}
      <motion.div
        whileHover={{ scale: 1.01, backgroundColor: 'rgba(255,255,255,0.03)', borderColor: 'rgba(95,227,214,0.6)' }}
        className="relative z-10 my-auto mx-auto w-full max-w-md bg-white/[0.02] border-2 border-dashed border-[#5FE3D6]/30 hover:border-[#5FE3D6]/70 rounded-[2rem] p-12 text-center flex flex-col items-center justify-center transition-colors cursor-pointer group h-[380px]"
      >
        {/* Breathing Glow Animation */}
        <motion.div 
          animate={{ 
            boxShadow: ["0 0 20px rgba(95,227,214,0.1)", "0 0 70px rgba(95,227,214,0.5)", "0 0 20px rgba(95,227,214,0.1)"],
            opacity: [0.7, 1, 0.7]
          }}
          transition={{ repeat: Infinity, duration: 4, ease: "easeInOut" }}
          className="w-24 h-24 rounded-3xl bg-cyan-500/10 border border-[#5FE3D6]/40 flex items-center justify-center mb-8 group-hover:scale-110 transition-transform duration-500"
        >
          <Fingerprint className="w-12 h-12 text-[#5FE3D6]" />
        </motion.div>

        <h3 className="font-mono text-xl font-bold text-[#EDEFF8] tracking-[0.15em] mb-4">
          DROP PAYLOAD VECTOR
        </h3>
        <p className="text-sm text-[#8A8EAE] max-w-[280px] leading-relaxed">
          Drag & drop anomalous files or execute manual override sequence for isolation protocol.
        </p>
      </motion.div>

      {/* Action Button (Hover Bloom & Sweep Effect) */}
      <motion.button
        whileHover="hover"
        whileTap={{ scale: 0.98 }}
        className="group relative overflow-hidden z-10 w-full max-w-md mx-auto py-5 bg-gradient-to-r from-[#5FE3D6]/10 to-transparent hover:from-[#5FE3D6]/20 border border-[#5FE3D6]/50 text-[#5FE3D6] font-mono text-sm font-bold rounded-2xl tracking-[0.2em] uppercase transition-all shadow-[0_0_20px_rgba(95,227,214,0.1)] hover:shadow-[0_0_40px_rgba(95,227,214,0.3)] flex items-center justify-center gap-3"
      >
        {/* Light Spread Animation Layer */}
        <motion.div
          variants={{
            hover: {
              x: ["-100%", "200%"],
              transition: { repeat: Infinity, duration: 1.5, ease: "linear" }
            }
          }}
          initial={{ x: "-100%" }}
          className="absolute inset-0 w-1/3 bg-gradient-to-r from-transparent via-[#5FE3D6]/30 to-transparent skew-x-12"
        />
        
        <span className="relative z-10 w-2 h-2 bg-[#5FE3D6] rounded-full animate-pulse shadow-[0_0_10px_#5FE3D6]"></span>
        <span className="relative z-10">Initiate Analysis</span>
      </motion.button>
    </section>
  );
}