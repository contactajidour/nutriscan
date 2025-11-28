
import React from 'react';
import { Logo } from '../constants';

const LoadingScreen: React.FC = () => {
  return (
    <div className="fixed inset-0 bg-slate-50 dark:bg-slate-950 z-[100] flex flex-col items-center justify-center p-6 animate-fade-in">
      {/* Container */}
      <div className="relative w-32 h-32 mb-12 flex items-center justify-center">
        
        {/* Outer Static Ring */}
        <div className="absolute inset-0 border border-slate-200 dark:border-slate-800 rounded-full opacity-50"></div>
        
        {/* Spinning Active Ring */}
        <div className="absolute inset-0 rounded-full border-[3px] border-transparent border-t-emerald-500 border-l-emerald-500/50 animate-[spin_1s_linear_infinite]"></div>
        
        {/* Counter-Spin Inner Ring */}
        <div className="absolute inset-4 rounded-full border-[2px] border-transparent border-b-indigo-500 border-r-indigo-500/50 animate-[spin_1.5s_linear_infinite_reverse]"></div>
        
        {/* Center Logo Area */}
        <div className="absolute inset-0 flex items-center justify-center">
            <div className="relative z-10 p-3 bg-white dark:bg-slate-900 rounded-2xl shadow-xl shadow-emerald-500/10 animate-pulse">
                <Logo className="w-10 h-10" />
            </div>
        </div>
        
        {/* Glow Effects */}
        <div className="absolute inset-0 bg-emerald-500/20 blur-2xl rounded-full animate-pulse"></div>
      </div>
      
      {/* Text Content */}
      <div className="text-center space-y-3 z-10">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white tracking-wide uppercase">Processing</h2>
          <div className="flex items-center justify-center gap-1.5">
              <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-[bounce_1s_infinite_0ms]"></span>
              <span className="w-1.5 h-1.5 bg-indigo-500 rounded-full animate-[bounce_1s_infinite_200ms]"></span>
              <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-[bounce_1s_infinite_400ms]"></span>
          </div>
          <p className="text-xs text-slate-400 font-medium">Analyzing data points...</p>
      </div>
    </div>
  );
};

export default LoadingScreen;
