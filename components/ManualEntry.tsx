
import React, { useState } from 'react';
import { Icons } from '../constants';

interface ManualEntryProps {
  onAnalyze: (text: string) => void;
  onCancel: () => void;
  isLoading: boolean;
}

const ManualEntry: React.FC<ManualEntryProps> = ({ onAnalyze, onCancel, isLoading }) => {
  const [input, setInput] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (input.trim()) {
      onAnalyze(input);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-4 animate-fade-in">
      <div className="absolute inset-0 bg-slate-950/80 backdrop-blur-sm transition-opacity" onClick={onCancel}></div>
      
      <div className="relative bg-slate-900 w-full max-w-md rounded-t-[2.5rem] sm:rounded-[2.5rem] border-t sm:border border-white/10 shadow-2xl p-6 animate-slide-up">
        
        <div className="w-12 h-1.5 bg-slate-800 rounded-full mx-auto mb-6 opacity-50 sm:hidden"></div>

        <div className="flex items-center gap-4 mb-6">
            <div className="w-12 h-12 rounded-full bg-indigo-500/20 text-indigo-400 flex items-center justify-center border border-indigo-500/20">
                <Icons.Keyboard />
            </div>
            <div>
                <h3 className="text-xl font-bold text-white">Manual Entry</h3>
                <p className="text-slate-400 text-xs">Describe your meal, we'll do the math.</p>
            </div>
        </div>

        <form onSubmit={handleSubmit}>
            <div className="relative mb-6">
                <textarea
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    placeholder="e.g., I had a grilled chicken salad with avocado and a glass of orange juice..."
                    className="w-full h-32 bg-slate-950 border border-slate-800 rounded-2xl p-4 text-white placeholder:text-slate-600 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all resize-none leading-relaxed"
                    autoFocus
                />
            </div>

            <div className="flex gap-3">
                <button 
                    type="button"
                    onClick={onCancel}
                    className="px-6 py-4 rounded-2xl bg-slate-800 text-slate-300 font-bold hover:bg-slate-700 transition-colors"
                >
                    Cancel
                </button>
                <button 
                    type="submit"
                    disabled={!input.trim() || isLoading}
                    className={`flex-1 py-4 rounded-2xl font-bold flex items-center justify-center gap-2 transition-all ${!input.trim() || isLoading ? 'bg-slate-800 text-slate-500 cursor-not-allowed' : 'bg-indigo-500 hover:bg-indigo-400 text-white shadow-lg shadow-indigo-500/25'}`}
                >
                    {isLoading ? (
                        <>
                            <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                            <span>Analyzing...</span>
                        </>
                    ) : (
                        <>
                            <Icons.Sparkles />
                            <span>Analyze</span>
                        </>
                    )}
                </button>
            </div>
        </form>
      </div>
    </div>
  );
};

export default ManualEntry;
