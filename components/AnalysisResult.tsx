
import React, { useEffect, useState } from 'react';
import { FoodAnalysis, MealType } from '../types';
import { Icons, Icons3D } from '../constants';

interface AnalysisResultProps {
  data: FoodAnalysis;
  imageSrc: string;
  onReset: (adjustedData?: FoodAnalysis) => void;
}

// ----------------------------------------------------------------------
// Helper: Animated Counter Component
// ----------------------------------------------------------------------
const CountUp: React.FC<{ value: number; duration?: number; className?: string }> = ({ 
  value, 
  duration = 1500, 
  className 
}) => {
  const [count, setCount] = useState(0);

  useEffect(() => {
    let startTime: number | null = null;
    let animationFrame: number;

    const animate = (timestamp: number) => {
      if (!startTime) startTime = timestamp;
      const progress = timestamp - startTime;
      const percentage = Math.min(progress / duration, 1);
      
      // Easing function (easeOutExpo)
      const ease = percentage === 1 ? 1 : 1 - Math.pow(2, -10 * percentage);
      
      setCount(Math.floor(value * ease));

      if (percentage < 1) {
        animationFrame = requestAnimationFrame(animate);
      } else {
        setCount(value); // Ensure exact final value
      }
    };

    animationFrame = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(animationFrame);
  }, [value, duration]);

  return <span className={className}>{count}</span>;
};

// ----------------------------------------------------------------------
// Helper: Radial Progress Ring
// ----------------------------------------------------------------------
const HealthRing: React.FC<{ score: number }> = ({ score }) => {
  const radius = 32;
  const circumference = 2 * Math.PI * radius;
  const [offset, setOffset] = useState(circumference);

  useEffect(() => {
    // Animate the stroke dashoffset
    const targetOffset = circumference - (score / 100) * circumference;
    setTimeout(() => setOffset(targetOffset), 100);
  }, [score, circumference]);

  const getColor = (s: number) => {
    if (s >= 80) return "text-emerald-500";
    if (s >= 50) return "text-amber-500";
    return "text-red-500";
  };

  return (
    <div className="relative flex items-center justify-center w-20 h-20">
      {/* Background Circle */}
      <svg className="transform -rotate-90 w-full h-full">
        <circle
          cx="50%" cy="50%" r={radius}
          stroke="currentColor" strokeWidth="6" fill="transparent"
          className="text-slate-100 dark:text-slate-800"
        />
        {/* Progress Circle */}
        <circle
          cx="50%" cy="50%" r={radius}
          stroke="currentColor" strokeWidth="6" fill="transparent"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          className={`transition-all duration-1000 ease-out ${getColor(score)} drop-shadow-lg`}
        />
      </svg>
      {/* Score Text */}
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <CountUp value={score} className="text-2xl font-black text-slate-900 dark:text-white" />
        <span className="text-[8px] font-bold uppercase tracking-widest text-slate-400">Score</span>
      </div>
    </div>
  );
};

// ----------------------------------------------------------------------
// Main Component
// ----------------------------------------------------------------------
const AnalysisResult: React.FC<AnalysisResultProps> = ({ data, imageSrc, onReset }) => {
  const [portion, setPortion] = useState(1.0); // 1.0 = 1 serving
  const [isEditing, setIsEditing] = useState(false);
  const [mealType, setMealType] = useState<MealType>('Snack');
  
  // Editable state
  const [editCals, setEditCals] = useState(data.calories);
  const [editProtein, setEditProtein] = useState(data.macros.protein);
  const [editCarbs, setEditCarbs] = useState(data.macros.carbs);
  const [editFat, setEditFat] = useState(data.macros.fat);

  const adjustedCalories = Math.round(editCals * portion);
  const adjustedMacros = {
    protein: Math.round(editProtein * portion),
    carbs: Math.round(editCarbs * portion),
    fat: Math.round(editFat * portion),
  };

  const handleSave = () => {
      const finalData: FoodAnalysis = {
          ...data,
          calories: adjustedCalories,
          macros: adjustedMacros,
          mealType: mealType
      };
      onReset(finalData);
  };

  const NutrientCard = ({ label, value, color, bg, setter, icon }: any) => {
    // Calculate a safe max for the bar (assuming typical meal max values)
    const maxVal = label === 'Protein' ? 60 : label === 'Carbs' ? 100 : 40; 
    const pct = Math.min(100, (value / maxVal) * 100);

    return (
      <div className={`relative overflow-hidden p-4 rounded-3xl transition-all duration-300 group ${isEditing ? 'bg-slate-50 dark:bg-slate-800 border-2 border-dashed border-slate-300 dark:border-slate-700' : 'bg-white dark:bg-slate-900 border border-slate-100 dark:border-white/5 shadow-sm hover:shadow-md'}`}>
          <div className="flex flex-col h-full justify-between relative z-10">
              <div className="flex justify-between items-start mb-2">
                  <span className={`text-[10px] font-bold uppercase tracking-widest ${color}`}>{label}</span>
                  {icon}
              </div>
              
              <div className="flex items-baseline gap-1">
                  {isEditing ? (
                      <input 
                          type="number"
                          value={value}
                          onChange={(e) => setter(parseInt(e.target.value) || 0)}
                          className="w-full bg-white dark:bg-slate-950 text-slate-900 dark:text-white font-bold text-center rounded-lg p-1 border border-emerald-500 outline-none text-lg"
                      />
                  ) : (
                      <>
                        <CountUp value={Math.round(value * portion)} className={`text-2xl font-black text-slate-900 dark:text-white`} />
                        <span className="text-xs font-medium text-slate-400">g</span>
                      </>
                  )}
              </div>
              
              {!isEditing && (
                  <div className="w-full h-1.5 bg-slate-100 dark:bg-slate-800 rounded-full mt-3 overflow-hidden">
                      <div 
                          className={`h-full ${bg} transition-all duration-1000 ease-out rounded-full`}
                          style={{ width: `${pct}%` }}
                      />
                  </div>
              )}
          </div>
          
          {/* Decorative Glow */}
          <div className={`absolute -right-4 -bottom-4 w-20 h-20 rounded-full ${bg} opacity-5 group-hover:opacity-10 transition-opacity blur-2xl`}></div>
      </div>
    );
  };

  const mealTypes: MealType[] = ['Breakfast', 'Lunch', 'Dinner', 'Snack'];
  const getMealIcon = (m: MealType) => {
      switch(m) {
          case 'Breakfast': return <Icons.Sun className="w-4 h-4"/>;
          case 'Lunch': return <Icons.Sun className="w-4 h-4"/>; // Could use distinct icon
          case 'Dinner': return <Icons.Moon className="w-4 h-4"/>;
          case 'Snack': return <Icons3D.Coffee className="w-4 h-4"/>;
      }
  };

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-slate-50 dark:bg-slate-950 animate-fade-in overflow-y-auto no-scrollbar">
      
      {/* 1. Immersive Header Image */}
      <div className="relative w-full h-[40vh] shrink-0">
        <img src={imageSrc} alt={data.foodName} className="w-full h-full object-cover" />
        {/* Gradient Overlays */}
        <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-transparent to-transparent"></div>
        <div className="absolute inset-0 bg-gradient-to-t from-slate-50 via-slate-50/20 to-transparent dark:from-slate-950 dark:via-slate-950/20"></div>
        
        {/* Navbar Actions */}
        <div className="absolute top-0 left-0 right-0 p-6 flex justify-between items-center z-20">
            <div className="px-3 py-1 bg-black/30 backdrop-blur-md rounded-full border border-white/10">
                <span className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-2">
                    <Icons.Camera className="w-3 h-3 text-emerald-400" /> Analysis Result
                </span>
            </div>
            <button 
                onClick={() => onReset()} 
                className="w-10 h-10 flex items-center justify-center bg-black/30 backdrop-blur-md rounded-full text-white hover:bg-white/20 border border-white/10 transition-all active:scale-95"
            >
                <Icons.X />
            </button>
        </div>
      </div>

      {/* 2. Main Content Card */}
      <div className="relative flex-1 bg-slate-50 dark:bg-slate-950 -mt-10 rounded-t-[3rem] px-6 pb-32 z-10 shadow-[0_-10px_40px_-10px_rgba(0,0,0,0.1)] dark:shadow-none transition-transform duration-500 animate-slide-up">
        
        {/* Drag Handle */}
        <div className="w-12 h-1.5 bg-slate-200 dark:bg-slate-800 rounded-full mx-auto mt-4 mb-6 opacity-60"></div>

        {/* Title & Calories Row */}
        <div className="flex justify-between items-end mb-8">
           <div className="flex-1">
             <div className="flex items-center gap-3 mb-1">
                 {isEditing ? (
                     <input 
                        value={data.foodName} // Note: Name editing not wired in state for simplicity, keeping read-only or add state if needed
                        className="text-3xl font-black text-slate-900 dark:text-white bg-transparent outline-none border-b-2 border-emerald-500 w-full"
                     />
                 ) : (
                    <h1 className="text-3xl font-black text-slate-900 dark:text-white leading-tight tracking-tight">{data.foodName}</h1>
                 )}
             </div>
             
             {/* Tags Row */}
             <div className="flex flex-wrap gap-2 mt-2">
                 {data.dietaryTags.map((tag, i) => (
                     <span key={i} className="px-2.5 py-1 rounded-md bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-[10px] font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400 shadow-sm">
                         {tag}
                     </span>
                 ))}
             </div>
           </div>
           
           <div className="flex flex-col items-end pl-4">
               <button 
                  onClick={() => setIsEditing(!isEditing)}
                  className={`mb-2 p-2 rounded-full transition-all ${isEditing ? 'bg-emerald-500 text-white shadow-lg shadow-emerald-500/30' : 'bg-slate-100 dark:bg-slate-800 text-slate-400 hover:text-emerald-500'}`}
               >
                   {isEditing ? <Icons.Check className="w-4 h-4" /> : <Icons.Edit className="w-4 h-4"/>}
               </button>
               {isEditing ? (
                    <div className="flex items-center gap-1 bg-slate-100 dark:bg-slate-900 px-2 py-1 rounded-lg">
                        <input 
                           type="number" value={editCals} onChange={(e) => setEditCals(parseInt(e.target.value) || 0)}
                           className="w-16 bg-transparent font-black text-xl text-emerald-600 dark:text-emerald-400 text-right outline-none"
                        />
                        <span className="text-xs font-bold text-slate-400">kcal</span>
                    </div>
               ) : (
                    <div className="text-right">
                        <div className="text-3xl font-black text-emerald-600 dark:text-emerald-400 flex items-baseline justify-end gap-1">
                            <CountUp value={adjustedCalories} />
                            <span className="text-sm font-bold text-slate-400 dark:text-slate-500 uppercase">kcal</span>
                        </div>
                    </div>
               )}
           </div>
        </div>

        {/* Meal Type Selection - NEW */}
        <div className="mb-8">
            <h3 className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-3">Meal Category</h3>
            <div className="flex gap-3 overflow-x-auto no-scrollbar">
                {mealTypes.map(m => (
                    <button
                        key={m}
                        onClick={() => setMealType(m)}
                        className={`flex items-center gap-2 px-4 py-2.5 rounded-xl border transition-all whitespace-nowrap ${mealType === m ? 'bg-emerald-500 border-emerald-500 text-white shadow-lg shadow-emerald-500/20' : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 hover:border-emerald-500/50'}`}
                    >
                        {getMealIcon(m)}
                        <span className="text-xs font-bold uppercase tracking-wide">{m}</span>
                    </button>
                ))}
            </div>
        </div>

        {/* 3. Health Score & Portion Grid */}
        <div className="grid grid-cols-[auto_1fr] gap-4 mb-8">
            {/* Health Ring Card */}
            <div className="bg-white dark:bg-slate-900 p-4 rounded-3xl border border-slate-100 dark:border-white/5 shadow-sm flex flex-col items-center justify-center min-w-[120px]">
                <HealthRing score={data.healthScore} />
                <span className="text-[10px] text-slate-400 mt-2 font-medium text-center leading-tight">Based on nutrient<br/>density</span>
            </div>

            {/* Portion Slider Card */}
            {!isEditing && (
                <div className="bg-white dark:bg-slate-900 p-5 rounded-3xl border border-slate-100 dark:border-white/5 shadow-sm flex flex-col justify-center">
                    <div className="flex justify-between items-center mb-4">
                        <span className="text-xs font-bold text-slate-500 uppercase tracking-widest">Portion</span>
                        <span className="bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-white px-2 py-1 rounded-lg text-xs font-bold">
                            {portion}x Serving
                        </span>
                    </div>
                    <input 
                        type="range" min="0.5" max="3.0" step="0.5" value={portion}
                        onChange={(e) => setPortion(parseFloat(e.target.value))}
                        className="w-full h-2 bg-slate-100 dark:bg-slate-800 rounded-lg appearance-none cursor-pointer accent-emerald-500"
                    />
                    <div className="flex justify-between text-[10px] text-slate-400 mt-2 font-bold uppercase">
                        <span>Half</span>
                        <span>Regular</span>
                        <span>Double</span>
                    </div>
                </div>
            )}
        </div>

        {/* 4. Glass Macro Cards */}
        <div className="grid grid-cols-3 gap-3 mb-8">
           <NutrientCard 
             label="Protein" 
             value={editProtein} 
             bg="bg-emerald-500" 
             color="text-emerald-600 dark:text-emerald-400" 
             setter={setEditProtein} 
             icon={<div className="w-1.5 h-1.5 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.8)]"></div>}
           />
           <NutrientCard 
             label="Carbs" 
             value={editCarbs} 
             bg="bg-sky-500" 
             color="text-sky-600 dark:text-sky-400" 
             setter={setEditCarbs} 
             icon={<div className="w-1.5 h-1.5 rounded-full bg-sky-500 shadow-[0_0_8px_rgba(14,165,233,0.8)]"></div>}
           />
           <NutrientCard 
             label="Fat" 
             value={editFat} 
             bg="bg-amber-500" 
             color="text-amber-600 dark:text-amber-400" 
             setter={setEditFat} 
             icon={<div className="w-1.5 h-1.5 rounded-full bg-amber-500 shadow-[0_0_8px_rgba(245,158,11,0.8)]"></div>}
           />
        </div>

        {/* 5. AI Insight Bubble */}
        <div className="relative mb-8">
           <div className="absolute top-0 left-6 -translate-y-1/2 w-4 h-4 bg-white dark:bg-slate-800 rotate-45 border-l border-t border-emerald-100 dark:border-white/5 z-20"></div>
           <div className="p-6 bg-gradient-to-br from-emerald-50/80 to-teal-50/80 dark:from-slate-900 dark:to-slate-900 border border-emerald-100 dark:border-white/5 rounded-3xl relative z-10">
               <div className="flex items-start gap-4">
                   <div className="p-2.5 bg-white dark:bg-slate-800 rounded-xl text-emerald-500 shadow-sm shrink-0">
                       <Icons.Sparkles className="w-5 h-5" />
                   </div>
                   <div>
                       <h3 className="text-emerald-900 dark:text-emerald-400 font-bold text-xs uppercase tracking-widest mb-1.5">AI Insight</h3>
                       <p className="text-slate-700 dark:text-slate-300 text-sm leading-relaxed font-medium">
                         "{data.recommendation}"
                       </p>
                   </div>
               </div>
           </div>
        </div>

        {/* 6. Ingredients List */}
        <div className="space-y-4">
            <h3 className="text-slate-900 dark:text-white font-bold text-lg flex items-center gap-2">
                <Icons.List className="w-5 h-5 text-slate-400" />
                Ingredients
            </h3>
            <div className="flex flex-wrap gap-2">
                {data.ingredients.map((ing, i) => (
                <div key={i} className="pl-1 pr-3 py-1 bg-white dark:bg-slate-900 rounded-full border border-slate-100 dark:border-white/5 shadow-sm flex items-center gap-2">
                    <div className="w-5 h-5 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-[10px] font-bold text-slate-500">
                        {i + 1}
                    </div>
                    <span className="text-slate-600 dark:text-slate-300 text-sm font-medium">{ing}</span>
                </div>
                ))}
            </div>
            
            <div className="pt-4 border-t border-slate-100 dark:border-white/5 mt-6">
                <p className="text-slate-500 dark:text-slate-400 text-sm leading-relaxed italic">
                    "{data.description}"
                </p>
            </div>
        </div>
      </div>
      
      {/* Footer Action */}
      <div className="fixed bottom-0 left-0 right-0 p-6 bg-gradient-to-t from-slate-50 via-slate-50 to-transparent dark:from-slate-950 dark:via-slate-950 z-50">
        <button 
          onClick={handleSave}
          className="w-full py-4 bg-emerald-500 hover:bg-emerald-400 text-white font-bold rounded-2xl shadow-xl shadow-emerald-500/20 flex items-center justify-center gap-3 transition-all active:scale-[0.98] group"
        >
          <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center group-hover:bg-white/30 transition-colors">
             <Icons.Check className="w-5 h-5 text-white" />
          </div>
          <span className="text-lg">Add to Journal</span>
        </button>
      </div>
    </div>
  );
};

export default AnalysisResult;
