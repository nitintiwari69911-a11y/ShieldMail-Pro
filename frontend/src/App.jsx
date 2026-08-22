import React, { useState, useRef, useEffect } from 'react';
import axios from 'axios';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  LayoutDashboard, Activity, Clock, LogOut, Loader2, 
  Image as ImageIcon, Mic, ShieldAlert, Terminal, AlertTriangle,
  Cpu, Database, Zap, CheckCircle2 
} from 'lucide-react';
import Auth from './Auth'; 
import VoiceLiveInput from './VoiceLiveInput';
import ReportDashboard from './ReportDashboard';
import ScanHistory from './ScanHistory';

import { ThreatLevelCard } from './components/ThreatLevelCard';
import { LiveTerminal } from './components/LiveTerminal';

export default function App() {
  const [token, setToken] = useState(localStorage.getItem('token') || null);
  const [view, setView] = useState('input'); 
  const [activeTab, setActiveTab] = useState('scanner'); 
  const [result, setResult] = useState(null);
  
  const [text, setText] = useState('');
  const [image, setImage] = useState(null);
  const [audio, setAudio] = useState(null);
  const [autoSubmitTrigger, setAutoSubmitTrigger] = useState(null);

  const imageRef = useRef(null);
  const audioRef = useRef(null);

  useEffect(() => {
    if (token) {
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
      localStorage.setItem('token', token);
    } else {
      delete axios.defaults.headers.common['Authorization'];
      localStorage.removeItem('token');
    }
  }, [token]);

  useEffect(() => {
    if (autoSubmitTrigger && text.trim().length > 0) handleAnalyze();
  }, [autoSubmitTrigger]);

  const handleLogout = () => {
    setToken(null);
    localStorage.removeItem('token');
    setView('input');
    window.location.reload();
  };

  const handleAnalyze = async () => {
    if (!text && !image && !audio) return alert("System Alert: Please provide text, image, or audio payload.");
    setView('loading');
    
    const formData = new FormData();
    formData.append('text', text);
    if (image) formData.append('image', image);
    if (audio) formData.append('audio', audio);

    try {
      const res = await axios.post('http://127.0.0.1:8000/api/analyze-multimodal', formData);
      if (res.data.error) {
        alert("SYSTEM ALERT: " + res.data.error);
        setView('input');
        return;
      }
      setResult(res.data);
      setView('report');
    } catch (err) {
      console.error(err);
      if (err.response?.status === 401) {
        alert("SESSION EXPIRED. PLEASE RE-AUTHENTICATE.");
        handleLogout();
      } else {
        alert("CONNECTION FAILED. SERVER UNREACHABLE.");
        setView('input');
      }
    }
  };

  const resetApp = () => {
    setText(''); setImage(null); setAudio(null);
    setResult(null); setView('input'); setActiveTab('scanner');
  };

  if (!token) {
    return <Auth onLoginSuccess={(newToken) => setToken(newToken)} />;
  }

  if (view === 'loading') {
    return (
      <div className="min-h-screen bg-[#04060A] flex flex-col items-center justify-center relative overflow-hidden">
        <div className="absolute top-[20%] left-[20%] w-[500px] h-[500px] bg-[#5FE3D6]/10 blur-[150px] rounded-full pointer-events-none animate-pulse"></div>
        <div className="relative z-10 flex flex-col items-center bg-white/[0.02] backdrop-blur-2xl p-12 rounded-[2rem] border border-[#5FE3D6]/30 shadow-[0_0_50px_rgba(95,227,214,0.1)]">
          <motion.div 
            animate={{ rotate: 360 }} 
            transition={{ repeat: Infinity, duration: 2, ease: "linear" }}
            className="w-20 h-20 border-4 border-transparent border-t-[#5FE3D6] border-b-[#5FE3D6] rounded-full mb-6 shadow-[0_0_15px_rgba(95,227,214,0.5)]"
          />
          <h2 className="text-2xl font-mono font-bold text-[#EDEFF8] tracking-[0.2em] uppercase drop-shadow-[0_0_10px_rgba(237,239,248,0.5)]">
            Analyzing Payload
          </h2>
          <p className="text-[#5FE3D6] mt-3 font-mono text-[10px] font-bold tracking-[0.3em] uppercase animate-pulse">
            Deep systemic execution in progress...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="h-screen bg-[#04060A] text-[#EDEFF8] font-sans flex flex-col select-none overflow-hidden relative">
      <motion.div animate={{ scale: [1, 1.1, 1], opacity: [0.05, 0.1, 0.05] }} transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }} className="absolute top-1/4 left-[30%] w-[800px] h-[800px] bg-[#5FE3D6]/10 blur-[150px] rounded-full pointer-events-none z-0" />
      <div className="absolute inset-0 z-0 bg-[radial-gradient(ellipse_at_center,rgba(95,227,214,0.03)_0%,transparent_70%)] pointer-events-none"></div>
      <div className="absolute inset-0 z-0 opacity-20 bg-[image:radial-gradient(rgba(255,255,255,0.3)_1px,transparent_1px)] bg-[size:24px_24px] pointer-events-none"></div>

      <header className="relative z-10 h-10 border-b border-white/5 px-6 flex items-center justify-between bg-black/40 backdrop-blur-md">
        <div className="flex items-center gap-3">
          <span className="font-mono text-[10px] text-[#8A8EAE] tracking-widest uppercase">ShieldMail Pro: Threat Intelligence Hub</span>
        </div>
        <div className="flex items-center gap-4 text-[10px] font-mono text-[#8A8EAE]">
          <span className="flex items-center gap-1.5"><span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shadow-[0_0_8px_#10b981] animate-pulse"></span> AI SHIELD ONLINE</span>
        </div>
      </header>

      <div className="relative z-10 flex-1 flex overflow-hidden p-6 gap-6 max-w-[1600px] mx-auto w-full">
        
        <aside className="w-64 bg-white/[0.02] backdrop-blur-2xl border border-white/5 rounded-3xl flex flex-col justify-between p-6 h-full shadow-xl shrink-0">
          <div>
            <div className="mb-10">
              <h1 className="font-mono text-xs tracking-[0.2em] text-[#5FE3D6] font-bold flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-[#5FE3D6] shadow-[0_0_8px_#5FE3D6]"></span> SECURITY ENGINE
              </h1>
              <p className="text-[10px] text-[#8A8EAE] mt-1 tracking-wider uppercase">Active System</p>
            </div>

            <nav className="space-y-2">
              <motion.button onClick={() => { setActiveTab('scanner'); setView('input'); }} whileHover={{ x: 4 }} whileTap={{ scale: 0.98 }} className={`w-full flex items-center gap-3 px-4 py-3.5 rounded-xl text-sm font-medium transition-colors ${activeTab === 'scanner' && view !== 'report' ? 'bg-cyan-500/10 border-l-2 border-[#5FE3D6] text-[#EDEFF8] shadow-[inset_0_0_20px_rgba(95,227,214,0.05)]' : 'text-[#8A8EAE] hover:text-[#EDEFF8] hover:bg-white/[0.03] border-l-2 border-transparent'}`}>
                <Activity className={`w-4 h-4 ${activeTab === 'scanner' && view !== 'report' ? 'text-[#5FE3D6]' : 'text-[#8A8EAE]'}`} />
                <span className="tracking-wide">Threat Scanner</span>
              </motion.button>

              <motion.button onClick={() => { setActiveTab('history'); setView('history'); }} whileHover={{ x: 4 }} whileTap={{ scale: 0.98 }} className={`w-full flex items-center gap-3 px-4 py-3.5 rounded-xl text-sm font-medium transition-colors ${activeTab === 'history' ? 'bg-cyan-500/10 border-l-2 border-[#5FE3D6] text-[#EDEFF8] shadow-[inset_0_0_20px_rgba(95,227,214,0.05)]' : 'text-[#8A8EAE] hover:text-[#EDEFF8] hover:bg-white/[0.03] border-l-2 border-transparent'}`}>
                <Clock className={`w-4 h-4 ${activeTab === 'history' ? 'text-[#5FE3D6]' : 'text-[#8A8EAE]'}`} />
                <span className="tracking-wide">System History</span>
              </motion.button>
            </nav>
          </div>

          <div className="pt-6 border-t border-white/5 space-y-4">
            <motion.button onClick={handleLogout} whileHover={{ scale: 1.02, boxShadow: '0 0 20px rgba(244,63,94,0.2)' }} whileTap={{ scale: 0.98 }} className="w-full flex items-center justify-center gap-2 py-3 bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/30 text-rose-400 rounded-xl text-[11px] font-bold tracking-[0.15em] uppercase transition-all">
              <LogOut className="w-4 h-4" /> Disconnect
            </motion.button>
          </div>
        </aside>

        <main className="flex-1 h-full min-w-[400px] relative">
          {view === 'report' ? (
            <div className="h-full overflow-y-auto rounded-3xl pb-10">
                <ReportDashboard result={result} onReset={resetApp} />
            </div>
          ) : view === 'history' ? (
            <div className="h-full overflow-y-auto rounded-3xl pb-10">
                <ScanHistory onBack={resetApp} onOpenReport={(data) => { setResult(data); setView('report'); }} />
            </div>
          ) : (
            <section className="h-full bg-white/[0.02] backdrop-blur-xl border border-white/5 rounded-3xl p-6 lg:p-8 flex flex-col relative overflow-hidden shadow-2xl">
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-[#5FE3D6]/5 blur-[130px] rounded-full pointer-events-none z-0"></div>

              <div className="relative z-10 flex items-center gap-3 mb-6">
                <div className="p-2 bg-cyan-500/10 rounded-lg border border-cyan-500/20 shadow-[0_0_15px_rgba(95,227,214,0.15)]">
                  <Activity className="w-5 h-5 text-[#5FE3D6]" />
                </div>
                <div>
                  <h2 className="text-xl lg:text-2xl font-bold text-[#EDEFF8] tracking-tight">Phishing & Threat Inspector</h2>
                  <p className="text-xs text-[#8A8EAE] tracking-wide mt-1">Ready to analyze emails, SMS, images, or audio for cyber threats.</p>
                </div>
              </div>

              <div className="relative z-10 flex-1 flex flex-col">
                <div className="relative group/input mb-6 flex-1 flex flex-col">
                  <div className="absolute -inset-0.5 bg-gradient-to-r from-[#5FE3D6]/20 to-indigo-500/20 rounded-2xl blur opacity-0 group-hover/input:opacity-100 transition duration-500 pointer-events-none"></div>
                  <textarea 
                    className="flex-1 w-full p-6 border border-white/5 rounded-2xl focus:border-[#5FE3D6]/50 outline-none resize-none bg-black/40 backdrop-blur-md text-[#EDEFF8] placeholder-[#8A8EAE] font-mono text-sm shadow-inner transition-all duration-300 custom-scrollbar"
                    placeholder="Paste suspicious text, email content, or URL here..."
                    value={text} onChange={(e) => setText(e.target.value)}
                  />
                </div>

                <div className="flex flex-wrap items-center gap-3 lg:gap-4 mb-6 bg-white/[0.02] p-4 rounded-2xl border border-white/5">
                  <input type="file" accept="image/*" className="hidden" ref={imageRef} onChange={(e) => setImage(e.target.files[0])} />
                  <input type="file" accept="audio/*" className="hidden" ref={audioRef} onChange={(e) => setAudio(e.target.files[0])} />
                  
                  <button onClick={() => imageRef.current.click()} className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-mono font-bold transition-all duration-300 uppercase tracking-widest border ${image ? 'bg-[#5FE3D6]/20 border-[#5FE3D6]/50 text-[#5FE3D6] shadow-[0_0_15px_rgba(95,227,214,0.2)]' : 'bg-white/5 border-white/10 hover:bg-white/10 text-[#8A8EAE] hover:text-[#EDEFF8] hover:border-[#5FE3D6]/30'}`}>
                    <ImageIcon className="w-4 h-4" /> {image ? 'IMAGE LOADED' : 'ATTACH IMAGE'}
                  </button>
                  
                  <button onClick={() => audioRef.current.click()} className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-mono font-bold transition-all duration-300 uppercase tracking-widest border ${audio ? 'bg-rose-500/20 border-rose-500/50 text-rose-400 shadow-[0_0_15px_rgba(244,63,94,0.2)]' : 'bg-white/5 border-white/10 hover:bg-white/10 text-[#8A8EAE] hover:text-[#EDEFF8] hover:border-rose-500/30'}`}>
                    <Mic className="w-4 h-4" /> {audio ? 'AUDIO LOADED' : 'ATTACH AUDIO'}
                  </button>

                  <div className="h-6 w-px bg-white/10 hidden sm:block mx-2"></div>

                  <VoiceLiveInput onStart={() => { setImage(null); setAudio(null); }} onLiveText={(liveText) => setText(liveText)} onSpeechEnd={() => setAutoSubmitTrigger(Date.now())} />
                </div>

                <motion.button onClick={handleAnalyze} whileHover="hover" whileTap={{ scale: 0.98 }} className="group relative overflow-hidden w-full py-4 lg:py-5 bg-gradient-to-r from-[#5FE3D6]/10 to-transparent hover:from-[#5FE3D6]/20 border border-[#5FE3D6]/50 text-[#5FE3D6] font-mono text-sm font-bold rounded-2xl tracking-[0.2em] uppercase transition-all shadow-[0_0_20px_rgba(95,227,214,0.1)] hover:shadow-[0_0_40px_rgba(95,227,214,0.3)] flex items-center justify-center gap-3 shrink-0">
                  <motion.div variants={{ hover: { x: ["-100%", "200%"], transition: { repeat: Infinity, duration: 1.5, ease: "linear" } } }} initial={{ x: "-100%" }} className="absolute inset-0 w-1/3 bg-gradient-to-r from-transparent via-[#5FE3D6]/30 to-transparent skew-x-12" />
                  <span className="relative z-10 w-2 h-2 bg-[#5FE3D6] rounded-full animate-pulse shadow-[0_0_10px_#5FE3D6]"></span>
                  <span className="relative z-10">Initiate Analysis</span>
                </motion.button>
              </div>
            </section>
          )}
        </main>

        {/* === 🚀 DYNAMIC RIGHT INTELLIGENCE STACK === */}
        <div className="w-[360px] lg:w-[400px] h-full shrink-0 hidden md:flex flex-col relative overflow-hidden">
          <AnimatePresence mode="wait">
            {view === 'input' ? (
              <motion.div
                key="scan-phase-sidebar"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                transition={{ duration: 0.3 }}
                className="flex flex-col gap-4 h-full w-full overflow-y-auto custom-scrollbar pr-1 pb-2"
              >
                <EngineReadinessCard />
                <QuickDemoLoader onSelect={(sampleText) => setText(sampleText)} />
              </motion.div>
            ) : (
              <motion.div
                key="result-phase-sidebar"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                transition={{ duration: 0.3 }}
                className="flex flex-col gap-4 h-full w-full overflow-y-auto custom-scrollbar pr-1 pb-2"
              >
                <ThreatLevelCard />
                <LiveTerminal />
              </motion.div>
            )}
          </AnimatePresence>
        </div>

      </div>
    </div>
  );
}

// =========================================================================
// 🚀 COMPONENTS
// =========================================================================

function EngineReadinessCard() {
  return (
    <div className="bg-white/[0.02] backdrop-blur-xl border border-white/5 rounded-3xl p-5 shadow-xl relative shrink-0">
      <div className="flex items-center gap-2 mb-4">
        <Cpu className="w-4 h-4 text-[#5FE3D6]" />
        <span className="font-mono text-xs font-bold text-[#EDEFF8] tracking-[0.1em] uppercase">Architecture Status</span>
      </div>
      
      <div className="space-y-2">
        <div className="flex items-center justify-between p-2.5 rounded-xl bg-white/[0.02] border border-white/5 hover:bg-white/5 transition-colors">
          <div>
            <div className="font-mono text-xs font-bold text-[#EDEFF8]">NLP Classifier</div>
            <div className="font-mono text-[9px] text-[#8A8EAE] mt-0.5 uppercase tracking-wider">Scikit-Learn Model</div>
          </div>
          <div className="px-2 py-1 rounded-md border bg-emerald-500/10 border-emerald-500/30 text-emerald-400 text-[9px] font-mono font-bold tracking-widest uppercase shadow-[0_0_10px_rgba(16,185,129,0.1)]">
            ACTIVE
          </div>
        </div>

        <div className="flex items-center justify-between p-2.5 rounded-xl bg-white/[0.02] border border-white/5 hover:bg-white/5 transition-colors">
          <div>
            <div className="font-mono text-xs font-bold text-[#EDEFF8]">OCR Engine</div>
            <div className="font-mono text-[9px] text-[#8A8EAE] mt-0.5 uppercase tracking-wider">PyTesseract Vision</div>
          </div>
          <div className="px-2 py-1 rounded-md border bg-cyan-500/10 border-cyan-500/30 text-cyan-400 text-[9px] font-mono font-bold tracking-widest uppercase shadow-[0_0_10px_rgba(6,182,212,0.1)]">
            READY
          </div>
        </div>

        <div className="flex items-center justify-between p-2.5 rounded-xl bg-white/[0.02] border border-white/5 hover:bg-white/5 transition-colors">
          <div>
            <div className="font-mono text-xs font-bold text-[#EDEFF8]">Audio Processor</div>
            <div className="font-mono text-[9px] text-[#8A8EAE] mt-0.5 uppercase tracking-wider">Whisper AI Core</div>
          </div>
          <div className="px-2 py-1 rounded-md border bg-cyan-500/10 border-cyan-500/30 text-cyan-400 text-[9px] font-mono font-bold tracking-widest uppercase shadow-[0_0_10px_rgba(6,182,212,0.1)]">
            READY
          </div>
        </div>

        <div className="flex items-center justify-between p-2.5 rounded-xl bg-white/[0.02] border border-white/5 hover:bg-white/5 transition-colors">
          <div>
            <div className="font-mono text-xs font-bold text-[#EDEFF8]">Heuristic Interceptor</div>
            <div className="font-mono text-[9px] text-[#8A8EAE] mt-0.5 uppercase tracking-wider">7 Domains Monitored</div>
          </div>
          <div className="flex items-center gap-1.5 px-2 py-1 rounded-md border bg-emerald-500/10 border-emerald-500/30 text-emerald-400 text-[9px] font-mono font-bold tracking-widest uppercase shadow-[0_0_10px_rgba(16,185,129,0.1)]">
            <CheckCircle2 className="w-3 h-3" /> PROTECTED
          </div>
        </div>
      </div>
    </div>
  );
}

// 🚀 UPDATED DYNAMIC PAYLOAD ROTATOR COMPONENT
function QuickDemoLoader({ onSelect }) {
  const [clickCounts, setClickCounts] = useState([0, 0, 0]);

  const payloads = [
    { 
      icon: '📩', 
      label: 'Load Phishing OTP Sample', 
      texts: [
        'URGENT: Your bank account will be blocked today due to KYC pending. Please share your OTP and credit card PIN at https://secure-bank-update.info ASAP.',
        'Dear Customer, your UPI ID is suspended. Verify your PAN details immediately using this link to restore services: http://upi-kyc-verify.com',
        'Income Tax Refund of Rs 15,000 has been approved. Please reply with your bank account and password to process the transfer rn.',
        'ALERT: Unrecognized login attempt from Russia. If this was not you, secure your account now by entering your OTP at www.secure-login-help.com',
        'Your Amazon account is locked due to suspicious billing activity. Provide your credit card details to unlock it ASAP.'
      ]
    },
    { 
      icon: '🔗', 
      label: 'Load Suspicious Link Sample', 
      texts: [
        'Your Netflix payment failed. Update your debit card details within 2 hours to avoid account deletion: http://bit.ly/ntflx-pay',
        'Congratulations! You have won a $1000 Walmart Gift Card. Click here to claim your prize before it expires: http://free-gifts-now.xyz',
        'Hi team, attaching the urgent Q3 API usage invoice for your records. Please process the payment immediately: https://stripe-invoicing.com/invoice_7782.pdf',
        'Free Crypto Airdrop! Connect your MetaMask wallet to claim 500 USDT instantly: http://binance-airdrop-promo.net',
        'Someone just uploaded a compromising photo of you! See it here before it goes viral: http://tinyurl.com/view-photo-99'
      ]
    },
    { 
      icon: '✅', 
      label: 'Load Verified Safe Email', 
      texts: [
        'AWS Billing Alert: Your monthly usage has exceeded limits. Immediate payment required to avoid EC2 suspension. Update debit card at https://console.aws.amazon.com/billing',
        'GitHub: A new public key was added to your account. If you did not do this, please secure your account immediately at https://github.com/settings/security',
        'Your PayPal receipt: You sent $15.00 to Spotify Premium. View transaction details at https://www.paypal.com/signin',
        'Vercel Deployment successful! Your production build for ShieldMail is now live. Check logs at https://vercel.com/logs',
        'MongoDB Atlas: Your cluster tier has been upgraded successfully. Access your dashboard at https://mongodb.com/cloud'
      ]
    }
  ];

  const handlePayloadClick = (idx) => {
    const currentCategory = payloads[idx];
    const currentMsgIndex = clickCounts[idx] % currentCategory.texts.length;
    
    // 1. Send the text to the main input box
    onSelect(currentCategory.texts[currentMsgIndex]);
    
    // 2. Update the counter so next click shows the next message
    const newCounts = [...clickCounts];
    newCounts[idx] = newCounts[idx] + 1;
    setClickCounts(newCounts);
  };

  return (
    <div className="bg-white/[0.02] backdrop-blur-xl border border-white/5 rounded-3xl p-5 flex flex-col shadow-xl shrink-0">
      <div className="flex items-center gap-2 mb-4 border-b border-white/5 pb-3">
        <Zap className="w-4 h-4 text-[#5FE3D6]" />
        <span className="font-mono text-xs font-bold text-[#EDEFF8] tracking-[0.1em] uppercase">Quick Demo Payloads</span>
      </div>
      
      <div className="space-y-2">
        {payloads.map((p, idx) => (
          <motion.button 
            key={idx}
            onClick={() => handlePayloadClick(idx)}
            whileHover={{ scale: 1.02, x: 4 }}
            whileTap={{ scale: 0.98 }}
            className="w-full text-left p-3 rounded-xl bg-white/5 hover:bg-white/10 border border-white/5 hover:border-[#5FE3D6]/30 transition-all group flex items-center gap-3"
            title="Click multiple times to cycle through different samples"
          >
            <span className="text-xl group-hover:scale-110 transition-transform">{p.icon}</span> 
            <span className="text-xs font-mono font-bold text-[#8A8EAE] group-hover:text-[#EDEFF8] tracking-wider transition-colors">
              {p.label}
            </span>
          </motion.button>
        ))}
      </div>
    </div>
  );
}