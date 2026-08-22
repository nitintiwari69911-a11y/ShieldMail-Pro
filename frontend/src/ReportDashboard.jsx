import React, { useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell, LabelList } from 'recharts';
import { ArrowLeft, AlertTriangle, ShieldCheck, ShieldAlert, ThumbsUp, ThumbsDown, CheckCircle, Cpu, Database, Activity, Info } from 'lucide-react';

export default function ReportDashboard({ result, onReset }) {
  // Safe Fallbacks
  const priority = result?.priority || "WARNING";
  const final_score = result?.final_score || 0;
  const ai_analysis = result?.ai_analysis || { breakdown: { ml_score: 0, rule_score: 0, url_score: 0 }, explanations: [] };
  const inputs = result?.inputs || { raw_text: "", ocr_text: "", audio_transcript: "" };

  const [feedbackState, setFeedbackState] = useState('idle');

  // Chart Data with Explanations
  const chartData = [
    { name: 'AI Tone', value: ai_analysis.breakdown?.ml_score || 0, color: '#22d3ee', definition: "AI detects high urgency, fear, or manipulation tactics used to trick you." },
    { name: 'Red Flags', value: ai_analysis.breakdown?.rule_score || 0, color: '#f43f5e', definition: "Matches patterns found in known phishing templates (e.g., asking for OTP/Bank)." },
    { name: 'URL Risk', value: ai_analysis.breakdown?.url_score || 0, color: '#a855f7', definition: "The provided link redirects to an unverified or high-risk domain." }
  ];

  const priorityConfig = {
    "SAFE": { color: "text-emerald-400", bg: "bg-emerald-500/10", border: "border-emerald-500/30", icon: ShieldCheck, msg: "Message appears secure and authentic." },
    "WARNING": { color: "text-amber-400", bg: "bg-amber-500/10", border: "border-amber-500/30", icon: AlertTriangle, msg: "Caution advised. Potential scam indicators found." },
    "CRITICAL": { color: "text-rose-400", bg: "bg-rose-500/10", border: "border-rose-500/30", icon: ShieldAlert, msg: "HIGH ALERT! Confirmed malicious patterns detected." }
  };
  
  const C = priorityConfig[priority] || priorityConfig["WARNING"];
  const StatusIcon = C.icon;

  return (
    <div className="min-h-screen bg-slate-950 p-6 md:p-10 font-sans text-slate-200">
      <div className="max-w-4xl mx-auto space-y-6">
        
        <button onClick={onReset} className="group flex items-center gap-2 text-slate-400 hover:text-cyan-400 font-bold transition-colors">
          <ArrowLeft className="w-5 h-5 group-hover:-translate-x-1 transition-transform" /> Back to Scanner
        </button>

        {/* 🚀 RISK BANNER */}
        <div className={`p-8 rounded-[2rem] border ${C.border} ${C.bg} flex flex-col md:flex-row items-center justify-between gap-6 shadow-2xl backdrop-blur-md`}>
          <div className="flex items-center gap-5">
            <div className={`p-4 rounded-2xl bg-slate-950 border border-white/5 ${C.color}`}>
              <StatusIcon className="w-10 h-10" />
            </div>
            <div>
              <h2 className={`text-4xl font-black tracking-wider ${C.color}`}>{priority} RISK</h2>
              <p className="text-slate-300 font-medium mt-1">{C.msg}</p>
            </div>
          </div>
          <div className="text-center md:text-right bg-slate-950/80 px-8 py-4 rounded-2xl border border-white/10 shadow-inner">
            <div className={`text-5xl font-black ${C.color}`}>{final_score}</div>
            <div className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] mt-1">Threat Score</div>
          </div>
        </div>

        {/* 🚀 DETECTION BREAKDOWN WITH GLOSSARY */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-slate-900/40 backdrop-blur-xl p-6 rounded-3xl border border-white/10 shadow-xl">
            <div className="flex items-center gap-2 mb-6">
                <Activity className="w-5 h-5 text-cyan-400" />
                <h3 className="font-bold text-slate-200 text-lg">Detection Breakdown</h3>
            </div>
            
            {/* The Chart */}
            <div className="h-48 w-full mb-6">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} layout="vertical" margin={{ left: -20 }}>
                  <XAxis type="number" domain={[0, 100]} hide />
                  <YAxis dataKey="name" type="category" width={80} tick={{fontSize: 12, fontWeight: 700, fill: '#94a3b8'}} axisLine={false} tickLine={false} />
                  <Tooltip cursor={{fill: 'rgba(255,255,255,0.05)'}} contentStyle={{backgroundColor: '#0f172a', borderColor: '#334155'}} />
                  <Bar dataKey="value" radius={[0, 6, 6, 0]} barSize={30}>
                    {chartData.map((entry, index) => <Cell key={`cell-${index}`} fill={entry.color} />)}
                    <LabelList dataKey="value" position="right" fill="#fff" fontWeight="bold" formatter={(val) => `${val}%`} />
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>

            {/* Metric Glossary (User Education) */}
            <div className="space-y-3 mt-4 border-t border-white/5 pt-4">
              {chartData.map((item, i) => (
                <div key={i} className="flex gap-3">
                  <div className="w-1 rounded-full mt-1.5" style={{ backgroundColor: item.color }}></div>
                  <div>
                    <p className="text-xs font-bold text-slate-300 uppercase">{item.name}</p>
                    <p className="text-[11px] text-slate-500 leading-tight mt-0.5">{item.definition}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-slate-900/40 backdrop-blur-xl p-6 rounded-3xl border border-white/10 shadow-xl flex flex-col">
            <div className="flex items-center gap-2 mb-6">
                <Cpu className="w-5 h-5 text-blue-400" />
                <h3 className="font-bold text-slate-200 text-lg">AI Reasoning Engine</h3>
            </div>
            <ul className="space-y-3 flex-1 overflow-y-auto">
              {ai_analysis?.explanations?.length > 0 ? ai_analysis.explanations.map((exp, i) => (
                <li key={i} className="text-sm text-slate-300 bg-slate-950/50 p-4 rounded-xl border border-white/5 font-medium leading-relaxed">
                  {/* 🚀 YAHAN CHANGE KIYA HAI: Clean Rule text using regex */}
                  {exp.replace(/\s*\(Rule\s*\d+\.\d+\):?\s*/gi, ' ')}
                </li>
              )) : (
                <li className="text-sm text-emerald-400 p-4 rounded-xl bg-emerald-500/5 border border-emerald-500/20">✅ Secure: No suspicious patterns found.</li>
              )}
            </ul>
          </div>
        </div>

        {/* Payload */}
        <div className="bg-slate-900/40 backdrop-blur-xl p-8 rounded-3xl border border-white/10 shadow-xl">
          <div className="flex items-center gap-2 mb-6">
             <Database className="w-5 h-5 text-indigo-400" />
             <h3 className="font-bold text-slate-200 text-lg">Analyzed Payload</h3>
          </div>
          <div className="space-y-4 text-sm bg-slate-950/50 p-6 rounded-2xl border border-white/5 font-mono text-slate-400">
            {inputs.raw_text && <div><span className="text-indigo-400 font-bold">TEXT:</span> {inputs.raw_text}</div>}
            {inputs.ocr_text && <div><span className="text-indigo-400 font-bold">IMAGE:</span> {inputs.ocr_text}</div>}
            {inputs.audio_transcript && <div><span className="text-indigo-400 font-bold">AUDIO:</span> {inputs.audio_transcript}</div>}
          </div>
        </div>

        {/* Feedback */}
        <div className="bg-slate-900/40 p-8 rounded-3xl border border-white/10 text-center">
            {feedbackState === 'idle' ? (
                <>
                    <h3 className="text-lg font-bold text-slate-200">Help the AI learn?</h3>
                    <div className="flex justify-center gap-4 mt-6">
                        <button onClick={() => setFeedbackState('submitted')} className="flex items-center gap-2 px-6 py-3 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 rounded-xl font-bold hover:bg-emerald-500/20">
                            <ThumbsUp className="w-4 h-4" /> Accurate
                        </button>
                        <button onClick={() => setFeedbackState('submitted')} className="flex items-center gap-2 px-6 py-3 bg-rose-500/10 border border-rose-500/20 text-rose-400 rounded-xl font-bold hover:bg-rose-500/20">
                            <ThumbsDown className="w-4 h-4" /> Inaccurate
                        </button>
                    </div>
                </>
            ) : (
                <div className="text-emerald-400 font-bold flex items-center justify-center gap-2">
                    <CheckCircle className="w-5 h-5" /> Feedback received!
                </div>
            )}
        </div>
      </div>
    </div>
  );
}