
import React, { useState } from 'react';
import { Icons, Logo } from '../constants';

interface AuthScreenProps {
  onLogin: (provider: 'google' | 'phone' | 'guest', id?: string) => void;
  onCancel?: () => void;
}

const AuthScreen: React.FC<AuthScreenProps> = ({ onLogin, onCancel }) => {
  const [step, setStep] = useState<'options' | 'phone' | 'otp'>('options');
  const [loading, setLoading] = useState(false);
  const [phoneNumber, setPhoneNumber] = useState('');
  const [otp, setOtp] = useState('');

  const handleGoogleLogin = () => {
    setLoading(true);
    // Simulate API call
    setTimeout(() => {
      setLoading(false);
      onLogin('google', 'user@gmail.com');
    }, 1500);
  };

  const handleSendOtp = (e: React.FormEvent) => {
    e.preventDefault();
    if (!phoneNumber) return;
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      setStep('otp');
    }, 1500);
  };

  const handleVerifyOtp = (e: React.FormEvent) => {
    e.preventDefault();
    if (!otp) return;
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      onLogin('phone', phoneNumber);
    }, 1500);
  };

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-slate-50 dark:bg-slate-950 animate-fade-in">
      {/* Background Ambience */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-[-20%] left-[-20%] w-[80vw] h-[80vw] bg-emerald-400/20 dark:bg-emerald-600/10 rounded-full blur-[100px] animate-[float_10s_infinite_ease-in-out]"></div>
        <div className="absolute bottom-[-10%] right-[-10%] w-[60vw] h-[60vw] bg-indigo-400/20 dark:bg-indigo-600/10 rounded-full blur-[80px] animate-[float_8s_infinite_ease-in-out_reverse]"></div>
      </div>

      <div className="flex-1 flex flex-col justify-center px-8 relative z-10 max-w-md mx-auto w-full">
        {onCancel && step === 'options' && (
            <button 
                onClick={onCancel}
                className="absolute top-8 right-8 p-2 bg-white/50 dark:bg-slate-800/50 backdrop-blur-md rounded-full text-slate-500 dark:text-slate-400 hover:bg-white dark:hover:bg-slate-800 transition-colors"
            >
                <Icons.X className="w-6 h-6" />
            </button>
        )}

        <div className="text-center mb-12">
            <div className="inline-block p-4 bg-white dark:bg-slate-900 rounded-[2rem] shadow-2xl shadow-emerald-500/20 mb-6 animate-[bounceIn_0.5s_cubic-bezier(0.175,0.885,0.32,1.275)]">
                <Logo className="w-20 h-20" />
            </div>
            <h1 className="text-4xl font-black text-slate-900 dark:text-white tracking-tight mb-2">NutriScan AI</h1>
            <p className="text-slate-500 dark:text-slate-400 font-medium">Your intelligent nutrition companion</p>
        </div>

        {step === 'options' && (
            <div className="space-y-4 animate-slide-up">
                <button 
                    onClick={handleGoogleLogin}
                    disabled={loading}
                    className="w-full py-4 bg-white dark:bg-white text-slate-900 font-bold rounded-2xl shadow-lg border border-slate-200 dark:border-transparent flex items-center justify-center gap-3 active:scale-[0.98] transition-all hover:bg-slate-50 relative overflow-hidden"
                >
                    {loading ? (
                        <div className="w-5 h-5 border-2 border-slate-900 border-t-transparent rounded-full animate-spin"></div>
                    ) : (
                        <>
                            <Icons.Google className="w-5 h-5" />
                            <span>Continue with Google</span>
                        </>
                    )}
                </button>
                
                <button 
                    onClick={() => setStep('phone')}
                    className="w-full py-4 bg-slate-900 dark:bg-slate-800 text-white font-bold rounded-2xl shadow-lg shadow-slate-900/10 dark:shadow-black/20 flex items-center justify-center gap-3 active:scale-[0.98] transition-all hover:bg-slate-800 dark:hover:bg-slate-700"
                >
                    <Icons.Smartphone className="w-5 h-5 text-slate-400" />
                    <span>Continue with Phone</span>
                </button>

                {!onCancel && (
                    <>
                        <div className="relative py-4 flex items-center justify-center">
                            <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-slate-200 dark:border-white/10"></div></div>
                            <span className="relative bg-slate-50 dark:bg-slate-950 px-4 text-xs font-bold text-slate-400 uppercase tracking-widest">Or</span>
                        </div>

                        <button 
                            onClick={() => onLogin('guest')}
                            className="w-full py-3 text-slate-500 hover:text-slate-900 dark:hover:text-white font-bold text-sm transition-colors"
                        >
                            Continue as Guest
                        </button>
                    </>
                )}
            </div>
        )}

        {step === 'phone' && (
            <form onSubmit={handleSendOtp} className="space-y-6 animate-slide-up">
                <div>
                    <label className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-3 block">Phone Number</label>
                    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl flex items-center overflow-hidden focus-within:ring-2 ring-emerald-500/20 focus-within:border-emerald-500 transition-all">
                        <span className="pl-4 pr-2 text-slate-400 font-bold text-lg select-none">+1</span>
                        <input 
                            type="tel" 
                            value={phoneNumber}
                            onChange={(e) => setPhoneNumber(e.target.value)}
                            placeholder="(555) 123-4567"
                            className="flex-1 py-4 bg-transparent text-lg font-bold text-slate-900 dark:text-white outline-none placeholder:text-slate-300 dark:placeholder:text-slate-700"
                            autoFocus
                        />
                    </div>
                </div>
                <button 
                    type="submit"
                    disabled={!phoneNumber || loading}
                    className="w-full py-4 bg-emerald-500 text-white font-bold rounded-2xl shadow-xl shadow-emerald-500/20 flex items-center justify-center gap-2 active:scale-[0.98] transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                >
                    {loading ? 'Sending Code...' : 'Send Code'}
                    {!loading && <Icons.ArrowRight className="w-5 h-5"/>}
                </button>
                <button type="button" onClick={() => setStep('options')} className="w-full text-slate-400 text-sm font-medium">Back</button>
            </form>
        )}

        {step === 'otp' && (
            <form onSubmit={handleVerifyOtp} className="space-y-6 animate-slide-up">
                 <div className="text-center">
                    <h3 className="text-xl font-bold text-slate-900 dark:text-white">Verify Code</h3>
                    <p className="text-slate-500 text-sm">Sent to +1 {phoneNumber}</p>
                 </div>
                <input 
                    type="text" 
                    value={otp}
                    onChange={(e) => setOtp(e.target.value)}
                    placeholder="0000"
                    className="w-full py-4 text-center text-3xl font-black tracking-[1em] bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl outline-none focus:border-emerald-500 focus:ring-4 ring-emerald-500/10 transition-all"
                    maxLength={4}
                    autoFocus
                />
                <button 
                    type="submit"
                    disabled={otp.length !== 4 || loading}
                    className="w-full py-4 bg-emerald-500 text-white font-bold rounded-2xl shadow-xl shadow-emerald-500/20 flex items-center justify-center gap-2 active:scale-[0.98] transition-all disabled:opacity-50"
                >
                    {loading ? 'Verifying...' : 'Verify & Login'}
                </button>
                <button type="button" onClick={() => setStep('phone')} className="w-full text-slate-400 text-sm font-medium">Change Number</button>
            </form>
        )}
      </div>
      
      <div className="p-6 text-center text-[10px] text-slate-400 font-medium">
          By continuing, you agree to our <span className="underline cursor-pointer">Terms</span> and <span className="underline cursor-pointer">Privacy Policy</span>.
      </div>
    </div>
  );
};

export default AuthScreen;
