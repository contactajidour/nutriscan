
import React, { useState, useEffect } from 'react';
import { UserProfile, DietPlan } from '../types';
import { calculateDietPlan } from '../services/geminiService';
import { Icons, Logo } from '../constants';

interface OnboardingProps {
  onComplete: (plan: DietPlan, profile: UserProfile) => void;
  initialData?: UserProfile | null;
}

const TEMP_STORAGE_KEY = 'nutriscan_onboarding_temp';

const Onboarding: React.FC<OnboardingProps> = ({ onComplete, initialData }) => {
  const [step, setStep] = useState(0); // 0 = Splash Screen
  const [loading, setLoading] = useState(false);
  const [slideDir, setSlideDir] = useState('translate-x-0 opacity-100');
  
  const [formData, setFormData] = useState<UserProfile>({
    name: '',
    age: 25,
    gender: 'male',
    height: 170,
    weight: 70,
    targetWeight: 65,
    activityLevel: 'moderate',
    dietaryPreferences: 'No restrictions',
    currentStreak: 0,
    lastLogDate: '',
    notificationsEnabled: true,
    themePreference: 'dark',
  });

  useEffect(() => {
    if (initialData) {
      setFormData(initialData);
      setStep(1); // Skip splash if editing
    } else {
      const savedTemp = localStorage.getItem(TEMP_STORAGE_KEY);
      if (savedTemp) {
        try {
          const parsed = JSON.parse(savedTemp);
          if (!parsed.name) parsed.name = '';
          setFormData(parsed);
        } catch (e) {
          console.warn("Failed to load temp onboarding data");
        }
      }
    }
  }, [initialData]);

  useEffect(() => {
    if (!initialData) {
      localStorage.setItem(TEMP_STORAGE_KEY, JSON.stringify(formData));
    }
  }, [formData, initialData]);

  const handleChange = (field: keyof UserProfile, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const isStepValid = () => {
    if (step === 1 && !formData.name.trim()) return false;
    return true;
  };

  const nextStep = () => {
    if (!isStepValid()) return;

    setSlideDir('-translate-x-full opacity-0');
    setTimeout(() => {
      setStep(s => s + 1);
      setSlideDir('translate-x-full opacity-0');
      setTimeout(() => setSlideDir('translate-x-0 opacity-100'), 50);
    }, 300);
  };

  const prevStep = () => {
    if (step > 0) {
      setSlideDir('translate-x-full opacity-0');
      setTimeout(() => {
        setStep(s => s - 1);
        setSlideDir('-translate-x-full opacity-0');
        setTimeout(() => setSlideDir('translate-x-0 opacity-100'), 50);
      }, 300);
    }
  };

  const handleFinish = async () => {
    setLoading(true);
    try {
      const plan = await calculateDietPlan(formData);
      localStorage.removeItem(TEMP_STORAGE_KEY);
      onComplete(plan, formData);
    } catch (e) {
      console.error("Failed to generate plan", e);
      setLoading(false);
      alert("Network error. Please try again.");
    }
  };

  const renderWelcome = () => (
    <div className="flex flex-col items-center justify-center h-full text-center space-y-8 animate-fade-in px-4">
      <div className="relative w-40 h-40">
        <div className="absolute inset-0 bg-emerald-500 blur-3xl opacity-20 animate-pulse"></div>
        <Logo className="w-full h-full relative z-10 drop-shadow-2xl" />
        <div className="absolute -top-4 -right-4 w-12 h-12 bg-white dark:bg-emerald-500 rounded-full flex items-center justify-center text-emerald-500 dark:text-slate-900 shadow-lg animate-bounce">
            <Icons.Sparkles className="w-6 h-6"/>
        </div>
      </div>
      
      <div>
        <h1 className="text-4xl font-bold text-slate-900 dark:text-white mb-2 tracking-tight">NutriScan AI</h1>
        <p className="text-slate-500 dark:text-slate-400 text-lg">Your intelligent nutrition companion.</p>
      </div>

      <button onClick={nextStep} className="w-full max-w-xs py-4 bg-emerald-500 text-white font-bold rounded-2xl shadow-xl shadow-emerald-500/30 active:scale-95 transition-all flex items-center justify-center gap-2 group hover:bg-emerald-400">
        Get Started
        <div className="group-hover:translate-x-1 transition-transform"><Icons.ArrowRight /></div>
      </button>
    </div>
  );

  const renderStepContent = () => {
    switch (step) {
      case 1: // Name & Gender
        return (
          <div className="space-y-8">
             <div className="space-y-1">
               <h2 className="text-3xl font-bold text-slate-900 dark:text-white">Who are you?</h2>
               <p className="text-slate-500 dark:text-slate-400">Let's get to know each other.</p>
             </div>
             
             <div>
               <label className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-2 block">Your Name</label>
               <input 
                  type="text" 
                  value={formData.name}
                  onChange={(e) => handleChange('name', e.target.value)}
                  placeholder="Enter name"
                  className="w-full bg-white dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700 rounded-2xl p-4 text-2xl font-bold text-slate-900 dark:text-white focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition-all placeholder:text-slate-300 dark:placeholder:text-slate-700"
               />
             </div>

             <div>
               <label className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-3 block">Gender</label>
               <div className="grid grid-cols-2 gap-4">
                 {['male', 'female'].map(g => (
                   <button 
                     key={g} 
                     onClick={() => handleChange('gender', g)}
                     className={`p-4 rounded-2xl border-2 transition-all flex flex-col items-center gap-2 ${formData.gender === g ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-400' : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-500 hover:border-slate-300 dark:hover:border-slate-700'}`}
                   >
                     <Icons.User className="w-8 h-8"/>
                     <span className="capitalize font-bold">{g}</span>
                   </button>
                 ))}
               </div>
             </div>
          </div>
        );
      case 2: // Age & Height
        return (
          <div className="space-y-8">
            <div className="space-y-1">
              <h2 className="text-3xl font-bold text-slate-900 dark:text-white">Your Stats</h2>
              <p className="text-slate-500 dark:text-slate-400">For accurate calculations.</p>
            </div>
            
            {/* Age Input */}
            <div className="bg-white dark:bg-slate-900/50 p-6 rounded-3xl border border-slate-100 dark:border-white/5 space-y-6 shadow-sm">
               <div>
                  <div className="flex justify-between items-center mb-4">
                    <label className="text-xs font-bold text-slate-500 uppercase tracking-widest">Age</label>
                    <div className="flex items-baseline gap-1 bg-slate-100 dark:bg-slate-800 px-3 py-1 rounded-lg border border-slate-200 dark:border-slate-700">
                        <input 
                            type="number" 
                            value={formData.age}
                            onChange={(e) => handleChange('age', parseInt(e.target.value) || '')}
                            className="w-12 bg-transparent text-right font-bold text-emerald-600 dark:text-emerald-400 focus:outline-none"
                        />
                        <span className="text-xs text-slate-400">years</span>
                    </div>
                  </div>
                  <input 
                    type="range" min="10" max="100" 
                    value={formData.age || 25} onChange={(e) => handleChange('age', parseInt(e.target.value))}
                    className="w-full h-2 bg-slate-200 dark:bg-slate-800 rounded-lg appearance-none cursor-pointer accent-emerald-500"
                  />
               </div>

               {/* Height Input */}
               <div>
                  <div className="flex justify-between items-center mb-4">
                    <label className="text-xs font-bold text-slate-500 uppercase tracking-widest">Height</label>
                    <div className="flex items-baseline gap-1 bg-slate-100 dark:bg-slate-800 px-3 py-1 rounded-lg border border-slate-200 dark:border-slate-700">
                        <input 
                            type="number" 
                            value={formData.height}
                            onChange={(e) => handleChange('height', parseInt(e.target.value) || '')}
                            className="w-12 bg-transparent text-right font-bold text-emerald-600 dark:text-emerald-400 focus:outline-none"
                        />
                        <span className="text-xs text-slate-400">cm</span>
                    </div>
                  </div>
                  <input 
                    type="range" min="100" max="250" 
                    value={formData.height || 170} onChange={(e) => handleChange('height', parseInt(e.target.value))}
                    className="w-full h-2 bg-slate-200 dark:bg-slate-800 rounded-lg appearance-none cursor-pointer accent-emerald-500"
                  />
               </div>
            </div>
          </div>
        );
      case 3: // Weight & Goal
        return (
          <div className="space-y-8">
            <div className="space-y-1">
              <h2 className="text-3xl font-bold text-slate-900 dark:text-white">The Goal</h2>
              <p className="text-slate-500 dark:text-slate-400">Where do you want to be?</p>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="bg-white dark:bg-slate-900/50 p-5 rounded-3xl border border-slate-100 dark:border-white/5 flex flex-col items-center justify-center gap-2 shadow-sm">
                 <span className="text-xs font-bold text-slate-500 uppercase">Current</span>
                 <div className="flex items-baseline gap-1">
                    <input 
                      type="number" value={formData.weight}
                      onChange={(e) => handleChange('weight', parseFloat(e.target.value))}
                      className="w-20 bg-transparent text-center text-3xl font-bold text-slate-900 dark:text-white focus:outline-none border-b border-slate-200 dark:border-slate-700 focus:border-emerald-500 transition-colors"
                    />
                    <span className="text-sm text-slate-500">kg</span>
                 </div>
              </div>
              <div className="bg-white dark:bg-slate-900/50 p-5 rounded-3xl border border-emerald-500/20 flex flex-col items-center justify-center gap-2 relative overflow-hidden shadow-sm">
                 <div className="absolute inset-0 bg-emerald-500/5"></div>
                 <span className="text-xs font-bold text-emerald-600 dark:text-emerald-500 uppercase">Target</span>
                 <div className="flex items-baseline gap-1 relative z-10">
                    <input 
                      type="number" value={formData.targetWeight}
                      onChange={(e) => handleChange('targetWeight', parseFloat(e.target.value))}
                      className="w-20 bg-transparent text-center text-3xl font-bold text-emerald-600 dark:text-emerald-400 focus:outline-none border-b border-emerald-500/50 focus:border-emerald-500 transition-colors"
                    />
                    <span className="text-sm text-emerald-600">kg</span>
                 </div>
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-center">
               <span className="text-slate-500 dark:text-slate-400 text-sm">Objective: </span>
               <span className="text-slate-900 dark:text-white font-bold ml-1">
                 {formData.targetWeight < formData.weight ? 'Lose Fat' : formData.targetWeight > formData.weight ? 'Build Muscle' : 'Maintain'}
               </span>
            </div>
          </div>
        );
      case 4: // Activity & Diet
        return (
            <div className="space-y-6">
                <div className="space-y-1">
                  <h2 className="text-3xl font-bold text-slate-900 dark:text-white">Lifestyle</h2>
                  <p className="text-slate-500 dark:text-slate-400">Tailoring the engine.</p>
                </div>

                <div>
                   <label className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-3 block">Activity Level</label>
                   <select 
                      value={formData.activityLevel}
                      onChange={(e) => handleChange('activityLevel', e.target.value)}
                      className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-2xl p-4 text-slate-900 dark:text-white text-lg focus:outline-none focus:border-emerald-500"
                   >
                      <option value="sedentary">Sedentary (Office job)</option>
                      <option value="light">Lightly Active (1-3 days/week)</option>
                      <option value="moderate">Moderately Active (3-5 days/week)</option>
                      <option value="active">Active (Daily exercise)</option>
                      <option value="very_active">Very Active (Physical job)</option>
                   </select>
                </div>

                <div>
                   <label className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-3 block">Diet Preference</label>
                   <div className="flex flex-wrap gap-2">
                      {['No restrictions', 'Vegan', 'Keto', 'Vegetarian', 'Paleo'].map(d => (
                          <button
                            key={d}
                            onClick={() => handleChange('dietaryPreferences', d)}
                            className={`px-4 py-2 rounded-full text-sm font-bold border transition-all ${formData.dietaryPreferences === d ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900 border-transparent' : 'bg-white dark:bg-slate-900 text-slate-500 dark:text-slate-400 border-slate-200 dark:border-slate-700 hover:border-slate-400'}`}
                          >
                            {d}
                          </button>
                      ))}
                   </div>
                </div>
            </div>
        );
      case 5: // Summary
        return (
            <div className="space-y-8 text-center">
                 <div className="w-20 h-20 bg-emerald-500 rounded-full flex items-center justify-center mx-auto text-white shadow-[0_0_30px_rgba(16,185,129,0.4)] animate-scale-in">
                    <Icons.Check className="w-10 h-10" />
                 </div>
                 
                 <div className="space-y-2">
                    <h2 className="text-3xl font-bold text-slate-900 dark:text-white">All Set, {formData.name}!</h2>
                    <p className="text-slate-500 dark:text-slate-400 max-w-xs mx-auto">We have everything we need to build your personalized plan.</p>
                 </div>

                 <div className="bg-white dark:bg-slate-900/50 p-6 rounded-3xl border border-slate-100 dark:border-white/5 text-left space-y-3 shadow-sm">
                     <div className="flex justify-between border-b border-slate-100 dark:border-white/5 pb-2">
                        <span className="text-slate-500">Goal</span>
                        <span className="text-slate-900 dark:text-white font-medium">{formData.targetWeight} kg</span>
                     </div>
                     <div className="flex justify-between border-b border-slate-100 dark:border-white/5 pb-2">
                        <span className="text-slate-500">Diet</span>
                        <span className="text-slate-900 dark:text-white font-medium">{formData.dietaryPreferences}</span>
                     </div>
                     <div className="flex justify-between">
                        <span className="text-slate-500">Activity</span>
                        <span className="text-slate-900 dark:text-white font-medium capitalize">{formData.activityLevel.replace('_', ' ')}</span>
                     </div>
                 </div>
            </div>
        )
      default: return null;
    }
  };

  if (loading) {
    return (
        <div className="fixed inset-0 bg-slate-50 dark:bg-slate-950 z-[100] flex flex-col items-center justify-center p-6 animate-fade-in">
             {/* Professional Loader Container */}
             <div className="relative w-32 h-32 mb-10 flex items-center justify-center">
                {/* Thin Spinning Ring */}
                <div className="absolute inset-0 rounded-full border-[3px] border-transparent border-t-emerald-500 border-l-emerald-500/50 animate-[spin_1s_linear_infinite]"></div>
                
                {/* Static Ring */}
                <div className="absolute inset-0 border border-slate-200 dark:border-slate-800 rounded-full opacity-50"></div>
                
                {/* Center Logo */}
                <div className="relative z-10 p-3 bg-white dark:bg-slate-900 rounded-2xl shadow-xl shadow-emerald-500/10 animate-pulse">
                    <Logo className="w-10 h-10" />
                </div>
             </div>
             
             <h2 className="text-xl font-bold text-slate-900 dark:text-white tracking-tight mb-2">Analyzing Profile</h2>
             <div className="flex items-center gap-2 text-slate-500 dark:text-slate-400 text-sm font-medium">
                 <span>Calculating optimal macros</span>
                 <span className="flex gap-1">
                     <span className="w-1 h-1 bg-emerald-500 rounded-full animate-bounce"></span>
                     <span className="w-1 h-1 bg-emerald-500 rounded-full animate-bounce delay-100"></span>
                     <span className="w-1 h-1 bg-emerald-500 rounded-full animate-bounce delay-200"></span>
                 </span>
             </div>
        </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-slate-50 dark:bg-slate-950 z-50 flex flex-col h-[100dvh] overflow-hidden transition-colors duration-300">
      {step === 0 ? (
        renderWelcome()
      ) : (
        <>
            {/* Header */}
            <div className="px-6 pt-12 pb-4 flex justify-between items-center shrink-0">
                <button onClick={prevStep} className={`p-2 rounded-full hover:bg-black/5 dark:hover:bg-white/5 transition-opacity text-slate-900 dark:text-white ${step === 1 ? 'opacity-0' : 'opacity-100'}`}>
                    <Icons.ChevronLeft />
                </button>
                <div className="flex gap-1">
                    {[1,2,3,4,5].map(i => (
                        <div key={i} className={`h-1.5 rounded-full transition-all duration-500 ${i <= step ? 'w-6 bg-emerald-500' : 'w-2 bg-slate-300 dark:bg-slate-800'}`} />
                    ))}
                </div>
                <div className="w-10" /> {/* Spacer */}
            </div>

            {/* Content Area */}
            <div className="flex-1 px-8 py-4 overflow-y-auto">
                <div className={`transition-all duration-300 transform ${slideDir} flex flex-col justify-center min-h-full max-w-md mx-auto pb-4`}>
                    {renderStepContent()}
                </div>
            </div>

            {/* Footer */}
            <div className="p-8 bg-slate-50 dark:bg-slate-950 shrink-0 z-10 border-t border-slate-200 dark:border-white/5">
                <button 
                    onClick={step === 5 ? handleFinish : nextStep}
                    disabled={!isStepValid()}
                    className={`w-full py-4 bg-emerald-500 text-white dark:text-slate-900 font-bold rounded-2xl hover:bg-emerald-400 transition-all shadow-lg shadow-emerald-500/20 active:scale-95 flex items-center justify-center gap-2 ${!isStepValid() ? 'opacity-50 cursor-not-allowed' : 'opacity-100'}`}
                >
                    {step === 5 ? (initialData ? 'Update Profile' : 'Generate Plan') : 'Continue'}
                    {step !== 5 && <Icons.ArrowRight />}
                </button>
            </div>
        </>
      )}
    </div>
  );
};

export default Onboarding;
