import React, { useState } from 'react';
import axios from 'axios';
import { ShieldCheck, Mail, Lock, User, Eye, EyeOff, CheckCircle2, AlertCircle, Bot, ArrowRight, Loader2 } from 'lucide-react';
import { GoogleOAuthProvider, useGoogleLogin } from '@react-oauth/google';

// IMPORTANT: In production, replace this with your actual Google Client ID from Google Cloud Console
const GOOGLE_CLIENT_ID = "737203091306-sm7210k8g9bfn4m9dav4lk2md124ico2.apps.googleusercontent.com";

function AuthContent({ onLoginSuccess }) {
  const [view, setView] = useState('login'); // 'login', 'signup', 'forgot', 'verify'
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [showAI, setShowAI] = useState(false);

  const [formData, setFormData] = useState({ name: '', email: '', password: '', confirmPassword: '' });
  const [showPassword, setShowPassword] = useState(false);
  
  // Custom Google Login Hook
  const googleLogin = useGoogleLogin({
    onSuccess: async (tokenResponse) => {
      setLoading(true);
      setError('');
      try {
        // Send access_token to our backend
        const res = await axios.post('http://127.0.0.1:8000/api/auth/google', {
          credential: tokenResponse.access_token
        });
        onLoginSuccess(res.data.access_token);
      } catch (err) {
        setError("Google authentication failed. Please try again.");
        setLoading(false);
      }
    },
    onError: () => setError("Google login was cancelled or failed.")
  });

  const getPasswordStrength = (pass) => {
    let score = 0;
    if (pass.length > 7) score++;
    if (/[A-Z]/.test(pass)) score++;
    if (/[0-9]/.test(pass)) score++;
    if (/[^A-Za-z0-9]/.test(pass)) score++;
    return score; 
  };
  const strengthScore = getPasswordStrength(formData.password);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setMessage('');

    try {
      if (view === 'login') {
        const params = new URLSearchParams();
        params.append('username', formData.email);
        params.append('password', formData.password);
        const res = await axios.post('http://127.0.0.1:8000/api/auth/login', params);
        onLoginSuccess(res.data.access_token);
      } else if (view === 'signup') {
        if (formData.password !== formData.confirmPassword) {
            setError("Passwords do not match.");
            setLoading(false);
            return;
        }
        await axios.post('http://127.0.0.1:8000/api/auth/signup', formData);
        setView('verify');
      } else if (view === 'forgot') {
        await axios.post('http://127.0.0.1:8000/api/auth/forgot-password', { email: formData.email });
        setMessage("If an account exists, a secure recovery link has been sent.");
      }
    } catch (err) {
      setError(err.response?.data?.detail || "Authentication server unreachable.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 flex items-center justify-center p-4 relative overflow-hidden font-sans">
      
      {/* 3D Atmospheric Depth (Ambient Lights) */}
      <div className="absolute top-0 left-0 w-[500px] h-[500px] bg-blue-600/20 blur-[150px] rounded-full mix-blend-screen pointer-events-none transform -translate-x-1/2 -translate-y-1/2"></div>
      <div className="absolute bottom-0 right-0 w-[600px] h-[600px] bg-cyan-600/10 blur-[150px] rounded-full mix-blend-screen pointer-events-none transform translate-x-1/3 translate-y-1/3"></div>

      {/* Premium Glassmorphism Card */}
      <div className="w-full max-w-md bg-white/[0.03] backdrop-blur-2xl border border-white/10 rounded-3xl shadow-2xl overflow-hidden z-10 relative">
        
        {/* Subtle top border highlight */}
        <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-cyan-500/50 to-transparent"></div>

        <div className="p-8 text-center">
          <div className="inline-flex items-center justify-center p-3 bg-blue-500/10 rounded-2xl border border-blue-500/20 mb-4 shadow-[0_0_15px_rgba(59,130,246,0.2)]">
            <ShieldCheck className="w-8 h-8 text-cyan-400 drop-shadow-lg" />
          </div>
          <h1 className="text-2xl font-bold text-white tracking-wide">ShieldMail Pro</h1>
          <p className="text-slate-400 text-sm mt-1">Enterprise Scam Protection Platform</p>
        </div>

        <div className="px-8 pb-8">
          {error && <div className="mb-5 p-3 bg-rose-500/10 border border-rose-500/30 rounded-xl text-rose-300 text-sm flex gap-2 items-start"><AlertCircle className="w-4 h-4 shrink-0 mt-0.5"/>{error}</div>}
          {message && <div className="mb-5 p-3 bg-emerald-500/10 border border-emerald-500/30 rounded-xl text-emerald-300 text-sm flex gap-2 items-start"><CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5"/>{message}</div>}

          {view === 'verify' ? (
            <div className="text-center text-slate-300 space-y-4 py-4">
                <div className="w-16 h-16 bg-emerald-500/10 border border-emerald-500/20 rounded-full flex items-center justify-center mx-auto mb-4">
                    <CheckCircle2 className="w-8 h-8 text-emerald-400" />
                </div>
                <h2 className="text-xl font-bold text-white">Secure Identity Verified</h2>
                <p className="text-sm">We've sent a verification link to <br/><span className="font-bold text-white">{formData.email}</span></p>
                <button onClick={() => setView('login')} className="mt-6 w-full py-3.5 bg-white/10 hover:bg-white/20 border border-white/10 text-white font-bold rounded-xl transition-all">Return to Login</button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              
              {/* Name Field (Signup Only) */}
              {view === 'signup' && (
                <div className="relative group">
                  <User className="w-5 h-5 absolute left-4 top-3.5 text-slate-500 group-focus-within:text-cyan-400 transition-colors" />
                  <input type="text" placeholder="Full Name" required className="w-full pl-11 pr-4 py-3.5 bg-slate-950/50 border border-white/10 rounded-xl focus:border-cyan-500/50 focus:ring-1 focus:ring-cyan-500/50 text-white placeholder-slate-500 outline-none transition-all shadow-inner" onChange={(e) => setFormData({...formData, name: e.target.value})} />
                </div>
              )}
              
              {/* Email Field */}
              <div className="relative group">
                <Mail className="w-5 h-5 absolute left-4 top-3.5 text-slate-500 group-focus-within:text-cyan-400 transition-colors" />
                <input type="email" placeholder="Email Address" required className="w-full pl-11 pr-4 py-3.5 bg-slate-950/50 border border-white/10 rounded-xl focus:border-cyan-500/50 focus:ring-1 focus:ring-cyan-500/50 text-white placeholder-slate-500 outline-none transition-all shadow-inner" onChange={(e) => setFormData({...formData, email: e.target.value})} />
              </div>

              {view !== 'forgot' && (
                <>
                  {/* Password Field */}
                  <div className="relative group">
                    <Lock className="w-5 h-5 absolute left-4 top-3.5 text-slate-500 group-focus-within:text-cyan-400 transition-colors" />
                    <input type={showPassword ? "text" : "password"} placeholder="Password" required className="w-full pl-11 pr-12 py-3.5 bg-slate-950/50 border border-white/10 rounded-xl focus:border-cyan-500/50 focus:ring-1 focus:ring-cyan-500/50 text-white placeholder-slate-500 outline-none transition-all shadow-inner" onChange={(e) => setFormData({...formData, password: e.target.value})} />
                    <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-4 top-3.5 text-slate-500 hover:text-white transition-colors" aria-label="Toggle password visibility">
                      {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                    </button>
                  </div>

                  {/* Password Strength Meter (Signup Only) */}
                  {view === 'signup' && formData.password && (
                    <div className="space-y-2 mt-2">
                        <div className="flex gap-1 h-1.5 w-full bg-slate-900 rounded-full overflow-hidden">
                            <div className={`h-full transition-all duration-300 ${strengthScore >= 1 ? 'w-1/4 bg-rose-500 shadow-[0_0_10px_rgba(244,63,94,0.5)]' : 'w-0'}`}></div>
                            <div className={`h-full transition-all duration-300 ${strengthScore >= 2 ? 'w-1/4 bg-amber-500 shadow-[0_0_10px_rgba(245,158,11,0.5)]' : 'w-0'}`}></div>
                            <div className={`h-full transition-all duration-300 ${strengthScore >= 3 ? 'w-1/4 bg-blue-500 shadow-[0_0_10px_rgba(59,130,246,0.5)]' : 'w-0'}`}></div>
                            <div className={`h-full transition-all duration-300 ${strengthScore >= 4 ? 'w-1/4 bg-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.5)]' : 'w-0'}`}></div>
                        </div>
                        <p className="text-xs text-slate-500 flex items-center justify-between">
                            <span>Strength: {strengthScore < 2 ? 'Weak' : strengthScore < 4 ? 'Good' : 'Strong'}</span>
                            <span className="text-[10px]">A-Z, a-z, 0-9, @#$</span>
                        </p>
                        
                        {/* Confirm Password Field */}
                        <div className="relative group mt-3">
                            <Lock className="w-5 h-5 absolute left-4 top-3.5 text-slate-500 group-focus-within:text-cyan-400 transition-colors" />
                            <input type={showPassword ? "text" : "password"} placeholder="Confirm Password" required className="w-full pl-11 pr-4 py-3.5 bg-slate-950/50 border border-white/10 rounded-xl focus:border-cyan-500/50 focus:ring-1 focus:ring-cyan-500/50 text-white placeholder-slate-500 outline-none transition-all shadow-inner" onChange={(e) => setFormData({...formData, confirmPassword: e.target.value})} />
                        </div>
                    </div>
                  )}

                  {/* Login Extras (Remember me & Forgot Password) */}
                  {view === 'login' && (
                    <div className="flex items-center justify-between text-sm py-1">
                      <label className="flex items-center gap-2 text-slate-400 cursor-pointer hover:text-slate-300 transition-colors">
                        <input type="checkbox" className="rounded border-white/10 bg-slate-900 text-blue-500 focus:ring-0 focus:ring-offset-0 outline-none" />
                        Remember me
                      </label>
                      <button type="button" onClick={() => { setView('forgot'); setError(''); setMessage(''); }} className="text-cyan-400 hover:text-cyan-300 transition-colors">Forgot Password?</button>
                    </div>
                  )}
                </>
              )}

              {/* Main Submit Button */}
              <button type="submit" disabled={loading} className="w-full flex justify-center items-center gap-2 bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-500 hover:to-cyan-500 text-white font-bold py-3.5 rounded-xl transition-all shadow-[0_0_20px_rgba(6,182,212,0.3)] hover:shadow-[0_0_25px_rgba(6,182,212,0.5)] mt-4 disabled:opacity-50 disabled:cursor-not-allowed border border-white/10">
                {loading ? <><Loader2 className="w-5 h-5 animate-spin" /> Processing...</> : 
                  <>{view === 'login' ? 'Secure Sign In' : view === 'signup' ? 'Create Secure Account' : 'Send Recovery Link'} <ArrowRight className="w-5 h-5" /></>
                }
              </button>
            </form>
          )}

          {/* Social Auth & Toggles */}
          {view !== 'verify' && (
            <>
              <div className="flex items-center gap-3 my-6 text-slate-600 text-xs font-semibold uppercase tracking-wider">
                <div className="h-px bg-white/10 flex-1"></div>
                OR CONTINUE WITH
                <div className="h-px bg-white/10 flex-1"></div>
              </div>

              {/* REAL Google Login Button */}
              <button type="button" onClick={() => googleLogin()} className="w-full flex items-center justify-center gap-3 py-3.5 bg-white/5 border border-white/10 rounded-xl text-slate-300 hover:bg-white/10 transition-colors font-medium relative overflow-hidden group">
                {/* Custom Google SVG Icon (Clean and Premium) */}
                <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
                    <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                    <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
                    <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
                </svg>
                Google
              </button>

              <div className="mt-8 text-center text-sm text-slate-400">
                {view === 'login' ? (
                  <>New to ShieldMail? <button onClick={() => { setView('signup'); setError(''); }} className="text-cyan-400 font-bold hover:text-cyan-300 transition-colors hover:underline">Create Account</button></>
                ) : (
                  <>Already have an account? <button onClick={() => { setView('login'); setError(''); }} className="text-cyan-400 font-bold hover:text-cyan-300 transition-colors hover:underline">Sign In</button></>
                )}
              </div>
            </>
          )}
        </div>
      </div>

      {/* Strict AI Security Assistant Modal */}
      <div className="fixed bottom-6 right-6 z-50">
        <button onClick={() => setShowAI(!showAI)} className="bg-slate-900 border border-white/10 text-white px-4 py-3 rounded-2xl shadow-2xl flex items-center gap-3 hover:bg-slate-800 transition-colors group">
          <div className="p-1.5 bg-emerald-500/10 rounded-lg group-hover:bg-emerald-500/20 transition-colors">
            <Bot className="w-5 h-5 text-emerald-400" /> 
          </div>
          <span className="font-medium text-sm text-slate-300">Login Assistance</span>
        </button>

        {showAI && (
          <div className="absolute bottom-20 right-0 w-[320px] bg-slate-900/90 backdrop-blur-xl border border-white/10 rounded-2xl shadow-2xl p-5 mb-2 transform origin-bottom-right transition-all animate-in fade-in slide-in-from-bottom-5">
            <h3 className="text-white font-bold mb-2 flex items-center gap-2"><Bot className="w-5 h-5 text-emerald-400"/> Security Assistant</h3>
            <p className="text-slate-400 text-sm leading-relaxed mb-4">
              I am here to guide you through account recovery or password requirements.
            </p>
            <div className="bg-rose-500/10 border border-rose-500/20 p-3 rounded-lg flex gap-3 items-start">
                <AlertCircle className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
                <p className="text-xs text-rose-200/90 leading-relaxed">
                  <strong className="text-rose-400 block mb-1">STRICT PROTOCOL</strong>
                  Never share your password or OTP with me. I do not have access to bypass authentication.
                </p>
            </div>
            <button onClick={() => setShowAI(false)} className="w-full mt-4 py-2 bg-white/5 border border-white/10 text-slate-300 rounded-lg text-sm font-medium hover:bg-white/10 transition-colors">Close Panel</button>
          </div>
        )}
      </div>
    </div>
  );
}

// Wrapper to provide Google OAuth Context
export default function Auth({ onLoginSuccess }) {
  return (
    <GoogleOAuthProvider clientId={GOOGLE_CLIENT_ID}>
      <AuthContent onLoginSuccess={onLoginSuccess} />
    </GoogleOAuthProvider>
  );
}