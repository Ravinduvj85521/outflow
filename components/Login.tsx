import React, { useState } from 'react';
import { ArrowRight, Wallet, Loader2, ArrowLeft, KeyRound, Mail, ShieldCheck } from 'lucide-react';
import { supabase } from '../services/supabaseClient';

type AuthView = 'login' | 'signup' | 'forgot' | 'update' | 'otp_request' | 'otp_verify';

interface LoginProps {
  initialView?: AuthView;
}

export const Login: React.FC<LoginProps> = ({ initialView = 'login' }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [otpCode, setOtpCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [view, setView] = useState<AuthView>(initialView);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setMessage(null);

    try {
      if (view === 'signup') {
        const { error } = await supabase.auth.signUp({ email, password });
        if (error) throw error;
        setMessage('Check your email for the confirmation link!');
      } else if (view === 'login') {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
      } else if (view === 'forgot') {
        const { error } = await supabase.auth.resetPasswordForEmail(email, {
          redirectTo: window.location.origin,
        });
        if (error) throw error;
        setMessage('Password reset link sent to your email!');
      } else if (view === 'update') {
        const { error } = await supabase.auth.updateUser({ password });
        if (error) throw error;
        setMessage('Password updated successfully! Redirecting...');
        setTimeout(() => window.location.reload(), 2000);
      } else if (view === 'otp_request') {
        const { error } = await supabase.auth.signInWithOtp({ 
          email,
          options: {
            shouldCreateUser: true,
          }
        });
        if (error) throw error;
        setView('otp_verify');
        setMessage('A 6-digit code has been sent to your email.');
      } else if (view === 'otp_verify') {
        const { error } = await supabase.auth.verifyOtp({
          email,
          token: otpCode,
          type: 'email'
        });
        if (error) throw error;
        // Success! Supabase will trigger the onAuthStateChange in App.tsx
      }
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const isOtpFlow = view === 'otp_request' || view === 'otp_verify';

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-6 relative overflow-hidden">
        {/* Background Decorations */}
        <div className="absolute top-[-10%] left-[-10%] w-64 h-64 bg-emerald-200 rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-blob"></div>
        <div className="absolute top-[-10%] right-[-10%] w-64 h-64 bg-teal-200 rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-blob animation-delay-2000"></div>
        <div className="absolute bottom-[-20%] left-[20%] w-80 h-80 bg-indigo-200 rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-blob animation-delay-4000"></div>

        <div className="bg-white/80 backdrop-blur-lg w-full max-w-sm rounded-2xl shadow-xl border border-white/20 p-8 relative z-10">
            <div className="flex flex-col items-center mb-8">
                <div className="w-16 h-16 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-2xl flex items-center justify-center text-white mb-4 shadow-lg shadow-emerald-200">
                    {view === 'otp_verify' ? <ShieldCheck size={32} /> : <Wallet size={32} />}
                </div>
                <h1 className="text-3xl font-bold text-slate-800">Outflow</h1>
                <p className="text-slate-500 text-sm mt-1 text-center">
                    {view === 'update' ? 'Secure your account' : 
                     view === 'otp_verify' ? 'Verify your identity' :
                     'Track every penny you give.'}
                </p>
            </div>

            <form onSubmit={handleAuth} className="space-y-4">
                {/* Email Input */}
                {(view !== 'update' && view !== 'otp_verify') && (
                  <div>
                    <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Email</label>
                    <div className="relative">
                        <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                        <input
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            className="w-full pl-10 pr-4 py-3 rounded-xl bg-slate-50 border border-slate-200 text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:bg-white transition-all"
                            placeholder="you@example.com"
                            required
                        />
                    </div>
                  </div>
                )}

                {/* Password Input */}
                {(view === 'login' || view === 'signup' || view === 'update') && (
                  <div>
                    <div className="flex justify-between items-center mb-2">
                      <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider">
                        {view === 'update' ? 'New Password' : 'Password'}
                      </label>
                      {view === 'login' && (
                        <button 
                          type="button"
                          onClick={() => setView('forgot')}
                          className="text-[10px] text-emerald-600 hover:underline font-medium"
                        >
                          Forgot Password?
                        </button>
                      )}
                    </div>
                    <input
                        type="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:bg-white transition-all"
                        placeholder="••••••••"
                        required
                        minLength={6}
                    />
                  </div>
                )}

                {/* OTP Verification Code Input */}
                {view === 'otp_verify' && (
                  <div className="animate-in fade-in slide-in-from-bottom-2 duration-300">
                    <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2 text-center">Verification Code</label>
                    <input
                        type="text"
                        maxLength={6}
                        value={otpCode}
                        onChange={(e) => setOtpCode(e.target.value.replace(/[^0-9]/g, ''))}
                        className="w-full px-4 py-4 rounded-xl bg-slate-50 border border-slate-200 text-slate-800 text-center text-3xl font-bold tracking-[0.5em] focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:bg-white transition-all placeholder:text-slate-200"
                        placeholder="000000"
                        autoFocus
                        required
                    />
                    <p className="text-[10px] text-center text-slate-400 mt-4 px-4">
                      We sent a code to <span className="font-semibold text-slate-600">{email}</span>
                    </p>
                  </div>
                )}

                {error && <p className="text-red-500 text-xs text-center font-medium bg-red-50 p-2 rounded-lg border border-red-100">{error}</p>}
                {message && <p className="text-emerald-600 text-xs text-center font-medium bg-emerald-50 p-2 rounded-lg border border-emerald-100">{message}</p>}

                <button
                    type="submit"
                    disabled={loading}
                    className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-semibold py-3 px-4 rounded-xl shadow-lg shadow-emerald-200 transition-all active:scale-[0.98] flex items-center justify-center gap-2 disabled:opacity-70"
                >
                    {loading ? <Loader2 className="animate-spin" size={18} /> : (
                      view === 'signup' ? 'Sign Up' : 
                      view === 'login' ? 'Log In' : 
                      view === 'forgot' ? 'Send Reset Link' : 
                      view === 'otp_request' ? 'Send Code' : 
                      view === 'otp_verify' ? 'Verify & Sign In' :
                      'Update Password'
                    )} 
                    {!loading && view !== 'forgot' && view !== 'update' && view !== 'otp_verify' && <ArrowRight size={18} />}
                    {!loading && view === 'update' && <KeyRound size={18} />}
                    {!loading && view === 'otp_verify' && <ShieldCheck size={18} />}
                </button>
            </form>
            
            <div className="mt-6 flex flex-col gap-3">
              {view === 'forgot' ? (
                <button 
                  onClick={() => setView('login')}
                  className="flex items-center justify-center gap-2 text-xs text-slate-500 hover:text-emerald-600 transition-colors"
                >
                  <ArrowLeft size={14} /> Back to Log In
                </button>
              ) : view === 'otp_verify' ? (
                <button 
                  onClick={() => setView('otp_request')}
                  className="flex items-center justify-center gap-2 text-xs text-slate-500 hover:text-emerald-600 transition-colors"
                >
                  <ArrowLeft size={14} /> Change Email
                </button>
              ) : view !== 'update' ? (
                <>
                  <button 
                    onClick={() => setView(view === 'login' ? 'otp_request' : 'login')}
                    className="w-full text-center text-xs text-emerald-600 font-medium hover:underline"
                  >
                    {isOtpFlow ? 'Use Password instead' : 'Sign in with OTP (Code to Email)'}
                  </button>
                  <button 
                    onClick={() => setView(view === 'signup' ? 'login' : 'signup')}
                    className="w-full text-center text-xs text-slate-400 hover:text-slate-600"
                  >
                    {view === 'signup' ? 'Already have an account? Log In' : 'Need an account? Sign Up'}
                  </button>
                </>
              ) : null}
            </div>
        </div>
    </div>
  );
};