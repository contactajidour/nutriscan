
import React, { useState, useEffect, useRef } from 'react';
import { AppState, FoodAnalysis, DietPlan, FoodLogEntry, UserProfile, WeightLog, Achievement } from './types';
import { analyzeFoodImage, analyzeFoodText } from './services/geminiService';
import CameraCapture from './components/CameraCapture';
import AnalysisResult from './components/AnalysisResult';
import LoadingScreen from './components/LoadingScreen';
import Onboarding from './components/Onboarding';
import ConfirmModal from './components/ConfirmModal';
import ManualEntry from './components/ManualEntry';
import AiCoach from './components/AiCoach';
import SmartKitchen from './components/SmartKitchen';
import ProfileEditor from './components/ProfileEditor';
import { Icons, Icons3D, Logo } from './constants';
import { 
  BarChart, Bar, XAxis, Tooltip as RechartsTooltip, ResponsiveContainer, 
  AreaChart, Area, CartesianGrid, Legend, YAxis, LineChart, Line
} from 'recharts';

const safeParse = <T,>(key: string, fallback: T): T => {
  try {
    const item = localStorage.getItem(key);
    return item ? JSON.parse(item) : fallback;
  } catch (e) {
    return fallback;
  }
};

const vibrate = () => {
  if (navigator.vibrate) navigator.vibrate(10);
};

const Confetti: React.FC = () => (
    <div className="fixed inset-0 pointer-events-none z-[100] overflow-hidden">
        {Array.from({ length: 30 }).map((_, i) => (
            <div 
                key={i} 
                className="absolute top-0 w-2 h-4 rounded-sm animate-fall"
                style={{
                    left: `${Math.random() * 100}%`,
                    backgroundColor: ['#10b981', '#3b82f6', '#f59e0b', '#ec4899'][Math.floor(Math.random() * 4)],
                    animationDuration: `${Math.random() * 2 + 2}s`,
                    animationDelay: `${Math.random() * 1}s`
                }}
            />
        ))}
        <style>{`
            @keyframes fall {
                0% { transform: translateY(-10vh) rotate(0deg); opacity: 1; }
                100% { transform: translateY(110vh) rotate(360deg); opacity: 0; }
            }
            .animate-fall { animation: fall linear forwards; }
        `}</style>
    </div>
);

// Define Base Achievements
const BASE_ACHIEVEMENTS: Achievement[] = [
    { id: 'first_log', title: 'First Bite', description: 'Log your first meal', icon: 'Star', unlocked: false },
    { id: 'streak_3', title: 'On Fire', description: 'Reach a 3-day streak', icon: 'Flame', unlocked: false },
    { id: 'streak_7', title: 'Unstoppable', description: 'Reach a 7-day streak', icon: 'Trophy', unlocked: false },
    { id: 'protein_pro', title: 'Protein Pro', description: 'Hit your protein goal once', icon: 'Medal', unlocked: false },
];

const App: React.FC = () => {
  const [appState, setAppState] = useState<AppState>(AppState.ONBOARDING);
  const [activeTab, setActiveTab] = useState<'home' | 'kitchen' | 'history' | 'coach' | 'profile'>('home');
  const [historyView, setHistoryView] = useState<'list' | 'trends' | 'weight'>('list');
  const [imageSrc, setImageSrc] = useState<string | null>(null);
  const [analysisData, setAnalysisData] = useState<FoodAnalysis | null>(null);
  const [isInitialized, setIsInitialized] = useState(false);
  const [showConfetti, setShowConfetti] = useState(false);
  
  const [dietPlan, setDietPlan] = useState<DietPlan | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [foodLogs, setFoodLogs] = useState<FoodLogEntry[]>([]);
  const [weightLogs, setWeightLogs] = useState<WeightLog[]>([]);
  const [waterIntake, setWaterIntake] = useState(0);

  const [showManualEntry, setShowManualEntry] = useState(false);
  const [manualLoading, setManualLoading] = useState(false);
  const [showProfileEditor, setShowProfileEditor] = useState(false);
  const [showAbout, setShowAbout] = useState(false);
  
  // Profile Editing State
  const [isEditingName, setIsEditingName] = useState(false);
  const [editNameValue, setEditNameValue] = useState("");
  const profileInputRef = useRef<HTMLInputElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const restoreInputRef = useRef<HTMLInputElement>(null);
  const [newWeight, setNewWeight] = useState("");

  const [modalConfig, setModalConfig] = useState<{isOpen: boolean; title: string; message: string; isDangerous?: boolean; onConfirm: () => void;}>({ isOpen: false, title: "", message: "", onConfirm: () => {}, });

  useEffect(() => {
    const savedPlan = safeParse<DietPlan | null>('nutriscan_plan', null);
    const savedProfile = safeParse<UserProfile | null>('nutriscan_profile', null);
    
    if (savedProfile && savedPlan) {
        setDietPlan(savedPlan);
        // Migration for old profiles
        if (!savedProfile.achievements) savedProfile.achievements = BASE_ACHIEVEMENTS;
        if (!savedProfile.savedRecipes) savedProfile.savedRecipes = [];
        setUserProfile(savedProfile);
        setAppState(AppState.IDLE);
    } else {
        setAppState(AppState.ONBOARDING);
    }

    setFoodLogs(safeParse<FoodLogEntry[]>('nutriscan_logs', []));
    setWeightLogs(safeParse<WeightLog[]>('nutriscan_weight_history', []));
    const savedWater = safeParse<{date: string, count: number} | null>('nutriscan_water', null);
    if (savedWater) {
      const today = new Date().toISOString().split('T')[0];
      setWaterIntake(savedWater.date === today ? savedWater.count : 0);
    }
    setIsInitialized(true);
  }, []);

  useEffect(() => {
    if (!userProfile) return;
    const root = document.documentElement;
    userProfile.themePreference === 'dark' ? root.classList.add('dark') : root.classList.remove('dark');
  }, [userProfile?.themePreference]);

  useEffect(() => {
    if (!isInitialized) return;
    localStorage.setItem('nutriscan_logs', JSON.stringify(foodLogs));
    if (userProfile) {
        checkAchievements(userProfile, foodLogs);
        if (foodLogs.length > 0) updateStreak(userProfile, foodLogs);
    }
  }, [foodLogs, isInitialized]);
  
  useEffect(() => {
    if (!isInitialized) return;
    localStorage.setItem('nutriscan_weight_history', JSON.stringify(weightLogs));
    localStorage.setItem('nutriscan_water', JSON.stringify({ date: new Date().toISOString().split('T')[0], count: waterIntake }));
    if (dietPlan) localStorage.setItem('nutriscan_plan', JSON.stringify(dietPlan));
    if (userProfile) localStorage.setItem('nutriscan_profile', JSON.stringify(userProfile));
  }, [weightLogs, waterIntake, dietPlan, userProfile, isInitialized]);

  useEffect(() => {
    if (isEditingName && profileInputRef.current) {
        profileInputRef.current.focus();
    }
  }, [isEditingName]);

  const updateStreak = (profile: UserProfile, logs: FoodLogEntry[]) => {
      const today = new Date().toISOString().split('T')[0];
      const lastLog = logs[0];
      if (!lastLog) return;
      
      const lastLogDate = new Date(lastLog.timestamp).toISOString().split('T')[0];
      const yesterday = new Date(); yesterday.setDate(yesterday.getDate() - 1);
      const yesterdayStr = yesterday.toISOString().split('T')[0];

      let newStreak = profile.currentStreak;
      let newLastLogDate = profile.lastLogDate;

      if (lastLogDate === today && profile.lastLogDate !== today) {
          if (profile.lastLogDate === yesterdayStr) newStreak += 1;
          else if (profile.lastLogDate !== today) newStreak = 1;
          newLastLogDate = today;
          setUserProfile(prev => prev ? ({ ...prev, currentStreak: newStreak, lastLogDate: newLastLogDate }) : null);
      }
  };

  const checkAchievements = (profile: UserProfile, logs: FoodLogEntry[]) => {
      if (!profile.achievements) return;
      
      let updatedAchievements = [...profile.achievements];
      let hasChange = false;

      const unlock = (id: string) => {
          const idx = updatedAchievements.findIndex(a => a.id === id);
          if (idx !== -1 && !updatedAchievements[idx].unlocked) {
              updatedAchievements[idx].unlocked = true;
              updatedAchievements[idx].unlockedDate = new Date().toISOString();
              hasChange = true;
              triggerConfetti(); // Celebration!
          }
      };

      if (logs.length > 0) unlock('first_log');
      if (profile.currentStreak >= 3) unlock('streak_3');
      if (profile.currentStreak >= 7) unlock('streak_7');
      
      const today = new Date().toISOString().split('T')[0];
      const todayLogs = logs.filter(l => new Date(l.timestamp).toISOString().split('T')[0] === today);
      const totalProtein = todayLogs.reduce((sum, l) => sum + l.macros.protein, 0);
      if (dietPlan && totalProtein >= dietPlan.macros.protein) unlock('protein_pro');

      if (hasChange) {
          setUserProfile(prev => prev ? ({ ...prev, achievements: updatedAchievements }) : null);
      }
  };

  const triggerConfetti = () => { vibrate(); setShowConfetti(true); setTimeout(() => setShowConfetti(false), 3000); };

  const handleOnboardingComplete = (plan: DietPlan, profile: UserProfile) => {
    vibrate();
    
    // Add base achievements
    const profileWithBadges: UserProfile = { 
        ...profile, 
        achievements: BASE_ACHIEVEMENTS, 
        savedRecipes: []
    };
    
    setDietPlan(plan); 
    setUserProfile(profileWithBadges); 
    setAppState(AppState.IDLE);
    setWeightLogs([{ date: new Date().toISOString().split('T')[0], weight: profile.weight }]);
    triggerConfetti();
  };

  const handleCapture = async (img: string) => {
    vibrate();
    setImageSrc(img); setAppState(AppState.ANALYZING);
    try { setAnalysisData(await analyzeFoodImage(img)); setAppState(AppState.RESULT); } 
    catch { setAppState(AppState.ERROR); }
  };
  
  const handleManualAnalyze = async (text: string) => {
      vibrate();
      setManualLoading(true);
      try {
          const data = await analyzeFoodText(text);
          setAnalysisData(data);
          setImageSrc("https://ui-avatars.com/api/?name=Meal&background=10b981&color=fff&size=512");
          setShowManualEntry(false); setAppState(AppState.RESULT);
      } catch { alert("Analysis failed."); } finally { setManualLoading(false); }
  };
  
  const handleQuickAdd = (item: { name: string; cals: number; macros: any }) => {
      vibrate();
      handleLogFood({
          foodName: item.name, description: "Quick added item.", calories: item.cals, macros: item.macros,
          healthScore: 80, ingredients: [item.name], dietaryTags: [], recommendation: "Tracked!", mealType: 'Snack'
      });
  };

  const handleLogFood = (adjustedData?: FoodAnalysis) => { 
    vibrate();
    const dataToLog = adjustedData || analysisData;
    if (dataToLog) {
        setFoodLogs(prev => [{
            id: Date.now().toString(), timestamp: Date.now(), foodName: dataToLog.foodName,
            calories: dataToLog.calories, macros: dataToLog.macros,
            imageSrc: imageSrc || "https://ui-avatars.com/api/?name=Meal&background=10b981&color=fff&size=512",
            healthScore: dataToLog.healthScore,
            mealType: dataToLog.mealType || 'Snack'
        }, ...prev]);
        setAppState(AppState.IDLE); setImageSrc(null); setAnalysisData(null); setActiveTab('history'); triggerConfetti();
    } else { setAppState(AppState.IDLE); setImageSrc(null); }
  };

  const handleUpdateProfile = (newProfile: UserProfile) => {
    setUserProfile(newProfile);
    // Simple toast
    const toast = document.createElement('div');
    toast.className = 'fixed top-6 left-1/2 -translate-x-1/2 bg-slate-900 text-white px-4 py-2 rounded-full text-xs font-bold z-[100] animate-fade-in shadow-xl flex items-center gap-2';
    toast.innerHTML = '<span class="w-2 h-2 rounded-full bg-emerald-500"></span> Saved locally';
    document.body.appendChild(toast);
    setTimeout(() => toast.remove(), 2000);
  };
  
  const openConfirm = (title: string, message: string, onConfirm: () => void, isDangerous = false) => {
    vibrate();
    setModalConfig({ isOpen: true, title, message, onConfirm: () => { onConfirm(); setModalConfig(prev => ({ ...prev, isOpen: false })); }, isDangerous });
  };

  const handleResetApp = () => {
    openConfirm("Reset App?", "This will delete all data permanently. Are you sure?", () => {
        localStorage.clear();
        window.location.reload();
    }, true);
  };

  // BACKUP FUNCTIONALITY
  const handleBackup = () => {
      vibrate();
      const backupData = {
          userProfile,
          dietPlan,
          foodLogs,
          weightLogs,
          waterIntake,
          timestamp: new Date().toISOString()
      };
      
      const blob = new Blob([JSON.stringify(backupData)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `nutriscan_backup_${new Date().toISOString().split('T')[0]}.json`;
      a.click();
  };

  // RESTORE FUNCTIONALITY
  const handleRestore = (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (!file) return;
      
      const reader = new FileReader();
      reader.onload = (ev) => {
          try {
              const data = JSON.parse(ev.target?.result as string);
              if (data.userProfile && data.foodLogs) {
                  openConfirm("Restore Backup?", "This will overwrite your current data.", () => {
                      setUserProfile(data.userProfile);
                      setDietPlan(data.dietPlan);
                      setFoodLogs(data.foodLogs);
                      setWeightLogs(data.weightLogs || []);
                      if (data.waterIntake) setWaterIntake(data.waterIntake);
                      
                      // Force save to local storage immediately
                      localStorage.setItem('nutriscan_profile', JSON.stringify(data.userProfile));
                      localStorage.setItem('nutriscan_logs', JSON.stringify(data.foodLogs));
                      
                      alert("Restore successful!");
                      window.location.reload();
                  }, true);
              } else {
                  alert("Invalid backup file.");
              }
          } catch (e) {
              alert("Error reading file.");
          }
      };
      reader.readAsText(file);
      e.target.value = ''; // Reset input
  };

  const handleExportData = () => {
    vibrate();
    const headers = "Date,Time,Meal,Food,Calories,Protein(g),Carbs(g),Fat(g)\n";
    const rows = foodLogs.map(log => {
        const d = new Date(log.timestamp);
        return `${d.toLocaleDateString()},${d.toLocaleTimeString()},${log.mealType || 'Snack'},"${log.foodName}",${log.calories},${log.macros.protein},${log.macros.carbs},${log.macros.fat}`;
    }).join("\n");
    
    const blob = new Blob([headers + rows], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `nutriscan_export_${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    openConfirm("Export Successful", "Your food log has been downloaded.", () => {});
  };

  const handleProfilePicUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && userProfile) {
        const reader = new FileReader();
        reader.onloadend = () => {
            setUserProfile({ ...userProfile, profilePicture: reader.result as string });
        };
        reader.readAsDataURL(file);
    }
  };

  const saveNameEdit = () => {
    if (userProfile && editNameValue.trim()) {
        setUserProfile({ ...userProfile, name: editNameValue.trim() });
    }
    setIsEditingName(false);
  };

  const getDailyTotals = () => {
      const today = new Date().setHours(0,0,0,0);
      return foodLogs.filter(log => log.timestamp >= today).reduce((acc, log) => ({
          calories: acc.calories + log.calories, protein: acc.protein + log.macros.protein,
          carbs: acc.carbs + log.macros.carbs, fat: acc.fat + log.macros.fat
      }), { calories: 0, protein: 0, carbs: 0, fat: 0 });
  };

  const getAnalyticsData = () => {
    const last7Days = Array.from({length: 7}, (_, i) => {
        const d = new Date(); d.setDate(d.getDate() - (6 - i)); return d.toISOString().split('T')[0];
    });
    return last7Days.map(dateStr => {
        const dayLogs = foodLogs.filter(l => new Date(l.timestamp).toISOString().split('T')[0] === dateStr);
        const dayTotal = dayLogs.reduce((acc, l) => ({
            calories: acc.calories + l.calories, protein: acc.protein + l.macros.protein,
            carbs: acc.carbs + l.macros.carbs, fat: acc.fat + l.macros.fat
        }), { calories: 0, protein: 0, carbs: 0, fat: 0 });
        return { name: dateStr.slice(5).replace('-', '/'), Calories: dayTotal.calories, Protein: dayTotal.protein, Carbs: dayTotal.carbs, Fat: dayTotal.fat, Goal: dietPlan?.dailyCalories || 2000 };
    });
  };

  // Helper to group logs by date for History View
  const getGroupedLogs = () => {
    const groups: { [key: string]: { logs: FoodLogEntry[], totalCals: number } } = {};
    foodLogs.forEach(log => {
      const date = new Date(log.timestamp);
      const today = new Date();
      const yesterday = new Date(); yesterday.setDate(yesterday.getDate() - 1);
      
      let key = date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
      if (date.toDateString() === today.toDateString()) key = 'Today';
      else if (date.toDateString() === yesterday.toDateString()) key = 'Yesterday';
      
      if (!groups[key]) groups[key] = { logs: [], totalCals: 0 };
      groups[key].logs.push(log);
      groups[key].totalCals += log.calories;
    });
    return groups;
  };

  const changeTab = (tab: any) => {
      vibrate();
      setActiveTab(tab);
  };

  const renderHome = () => {
    if (!dietPlan || !userProfile) return null;
    const totals = getDailyTotals();
    const calsPct = Math.min(100, Math.round((totals.calories / dietPlan.dailyCalories) * 100));
    const quickItems = [
        { name: 'Coffee', icon: Icons3D.Coffee, cals: 2, macros: { protein: 0, carbs: 0, fat: 0 } },
        { name: 'Banana', icon: Icons3D.Banana, cals: 105, macros: { protein: 1, carbs: 27, fat: 0 } },
        { name: 'Apple', icon: Icons3D.Apple, cals: 95, macros: { protein: 0, carbs: 25, fat: 0 } },
        { name: 'Shake', icon: Icons3D.Shake, cals: 130, macros: { protein: 24, carbs: 3, fat: 1 } },
    ];

    return (
    <div className="p-6 pt-10 pb-32 animate-slide-up max-w-lg mx-auto">
       <div className="flex justify-between items-center mb-6">
          <div>
            <h1 className="text-3xl font-bold text-slate-900 dark:text-white tracking-tight">Hi, {userProfile.name.split(' ')[0]}</h1>
            <p className="text-slate-500 dark:text-slate-400 text-sm font-medium">Let's hit your goals today.</p>
          </div>
          <button onClick={() => changeTab('profile')} className="w-12 h-12 rounded-full border-2 border-white dark:border-white/10 overflow-hidden shadow-lg bg-slate-200 dark:bg-slate-800">
             {userProfile.profilePicture ? <img src={userProfile.profilePicture} className="w-full h-full object-cover"/> : <div className="w-full h-full flex items-center justify-center text-slate-400"><Icons.User /></div>}
          </button>
       </div>

       {/* Hero Stats Card */}
       <div className="bg-white dark:bg-slate-900 rounded-[2.5rem] p-6 mb-8 relative overflow-hidden border border-slate-100 dark:border-white/5 shadow-xl dark:shadow-2xl">
          <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-500/5 dark:bg-emerald-500/10 rounded-full blur-3xl -mr-20 -mt-20 pointer-events-none"></div>
          
          <div className="flex flex-col items-center mb-6 relative z-10">
             <div className="relative w-44 h-44 mb-6">
                 <svg className="w-full h-full transform -rotate-90" viewBox="0 0 192 192">
                     <circle cx="96" cy="96" r="86" stroke="currentColor" strokeWidth="12" fill="transparent" className="text-slate-100 dark:text-slate-800" strokeLinecap="round" />
                     <circle cx="96" cy="96" r="86" stroke="#10b981" strokeWidth="12" fill="transparent" strokeDasharray={540} strokeDashoffset={540 - (540 * calsPct) / 100} strokeLinecap="round" className="transition-all duration-1000 ease-out shadow-[0_0_20px_#10b981]" />
                 </svg>
                 <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <span className="text-4xl font-extrabold text-slate-900 dark:text-white tracking-tighter">{Math.max(0, dietPlan.dailyCalories - totals.calories)}</span>
                    <span className="text-slate-400 text-[10px] font-bold uppercase tracking-widest mt-1">Kcal Left</span>
                 </div>
             </div>
             
             <div className="grid grid-cols-3 gap-6 w-full px-2">
                 {[
                    { label: 'Protein', cur: totals.protein, tot: dietPlan.macros.protein, color: 'text-emerald-600 dark:text-emerald-400', bg: 'bg-emerald-500' },
                    { label: 'Carbs', cur: totals.carbs, tot: dietPlan.macros.carbs, color: 'text-sky-600 dark:text-sky-400', bg: 'bg-sky-500' },
                    { label: 'Fat', cur: totals.fat, tot: dietPlan.macros.fat, color: 'text-amber-600 dark:text-amber-400', bg: 'bg-amber-500' }
                 ].map(m => (
                     <div key={m.label} className="flex flex-col items-center">
                         <div className="flex items-baseline gap-0.5">
                            <span className={`text-lg font-bold ${m.color}`}>{m.cur}</span>
                            <span className="text-xs text-slate-400 dark:text-slate-500 font-medium">/ {m.tot}g</span>
                         </div>
                         <span className="text-[10px] text-slate-400 uppercase font-bold mb-2">{m.label}</span>
                         <div className="w-full h-1.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                             <div className={`h-full ${m.bg} rounded-full transition-all duration-1000`} style={{ width: `${Math.min(100, (m.cur / m.tot) * 100)}%` }}></div>
                         </div>
                     </div>
                 ))}
             </div>
          </div>
       </div>

       {/* Quick Add Row */}
       <div className="mb-6">
          <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-3 pl-1">Quick Add</h3>
          <div className="flex gap-3 overflow-x-auto no-scrollbar pb-2">
              {quickItems.map((item, i) => (
                  <button key={i} onClick={() => handleQuickAdd(item)} className="flex flex-col items-center gap-2 p-3 bg-white dark:bg-slate-900 border border-slate-100 dark:border-white/5 rounded-2xl min-w-[84px] active:scale-95 transition-all shadow-sm">
                      <div className="w-10 h-10 flex items-center justify-center">
                          <item.icon className="w-8 h-8" />
                      </div>
                      <span className="text-[11px] font-bold text-slate-700 dark:text-slate-200">{item.name}</span>
                  </button>
              ))}
              <button onClick={() => { vibrate(); setShowManualEntry(true); }} className="flex flex-col items-center gap-2 p-3 bg-slate-50 dark:bg-slate-800/50 border border-dashed border-slate-300 dark:border-slate-700 rounded-2xl min-w-[84px] active:scale-95 transition-all">
                  <div className="w-10 h-10 rounded-full flex items-center justify-center text-slate-400">
                      <Icons.Keyboard className="w-5 h-5" />
                  </div>
                  <span className="text-[11px] font-bold text-slate-500">Manual</span>
              </button>
          </div>
       </div>

       <div className="grid grid-cols-2 gap-4">
           {/* Water Widget */}
           <div className="bg-blue-50/50 dark:bg-blue-500/10 border border-blue-100 dark:border-blue-500/20 p-5 rounded-3xl relative overflow-hidden group">
               <div className="relative z-10">
                    <div className="flex justify-between items-start mb-2">
                        <div className="p-2 bg-blue-500 rounded-xl text-white shadow-lg shadow-blue-500/30"><Icons.Water className="w-5 h-5"/></div>
                        <span className="text-2xl font-bold text-slate-900 dark:text-white">{waterIntake}</span>
                    </div>
                    <span className="text-blue-600 dark:text-blue-200 text-xs font-bold uppercase tracking-wide">Hydration</span>
                    <div className="flex gap-2 mt-4">
                        <button onClick={() => { vibrate(); setWaterIntake(Math.max(0, waterIntake - 1)); }} className="w-8 h-8 rounded-lg bg-white/50 dark:bg-black/20 text-blue-600 dark:text-blue-300 hover:bg-white dark:hover:bg-black/40 flex items-center justify-center transition-colors"><Icons.Minus className="w-4 h-4"/></button>
                        <button onClick={() => { vibrate(); setWaterIntake(waterIntake + 1); }} className="w-8 h-8 rounded-lg bg-blue-500 text-white hover:bg-blue-400 flex items-center justify-center shadow-md transition-colors"><Icons.Plus className="w-4 h-4"/></button>
                    </div>
               </div>
               <div className="absolute bottom-0 left-0 right-0 bg-blue-100 dark:bg-blue-500/20 transition-all duration-700" style={{ height: `${Math.min(100, (waterIntake / 8) * 100)}%` }}></div>
           </div>

           {/* Streak Widget */}
            <div className="bg-orange-50/50 dark:bg-orange-500/10 border border-orange-100 dark:border-orange-500/20 p-5 rounded-3xl relative overflow-hidden">
                <div className="flex justify-between items-start mb-2">
                    <div className="p-2 bg-orange-500 rounded-xl text-white shadow-lg shadow-orange-500/30"><Icons.Flame className="w-5 h-5"/></div>
                    <span className="text-2xl font-bold text-slate-900 dark:text-white">{userProfile.currentStreak}</span>
                </div>
                <span className="text-orange-600 dark:text-orange-200 text-xs font-bold uppercase tracking-wide">Day Streak</span>
                <p className="text-[10px] text-slate-500 dark:text-slate-400 mt-4 font-medium leading-tight">Keep the fire burning!</p>
            </div>
       </div>
    </div>
    );
  };

  if (!isInitialized) return <div className="min-h-screen bg-slate-50 dark:bg-slate-950"></div>;

  return (
    <div className="min-h-screen text-slate-900 dark:text-slate-200 font-sans selection:bg-emerald-500/30">
      {showConfetti && <Confetti />}

      {appState === AppState.ONBOARDING && <Onboarding onComplete={handleOnboardingComplete} initialData={userProfile} />}

      {appState === AppState.IDLE && userProfile && (
        <>
          {activeTab === 'home' && renderHome()}
          {activeTab === 'kitchen' && <SmartKitchen userProfile={userProfile} onLogRecipe={handleLogFood} onUpdateProfile={handleUpdateProfile} />}
          {activeTab === 'coach' && <AiCoach userProfile={userProfile} foodLogs={foodLogs} />}
          
          {/* History View */}
          {activeTab === 'history' && (
            <div className="p-6 pt-12 pb-32 animate-slide-up max-w-lg mx-auto">
                <div className="flex justify-between items-center mb-6">
                    <h1 className="text-3xl font-bold text-slate-900 dark:text-white tracking-tight">History</h1>
                    <div className="flex bg-slate-100 dark:bg-slate-800 rounded-xl p-1">
                        {['list', 'trends', 'weight'].map(v => (
                            <button key={v} onClick={() => { vibrate(); setHistoryView(v as any); }} className={`px-3 py-1.5 rounded-lg text-xs font-bold capitalize transition-all ${historyView === v ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm' : 'text-slate-500 dark:text-slate-400'}`}>{v}</button>
                        ))}
                    </div>
                </div>
                
                {historyView === 'list' && (
                    <div className="space-y-6">
                        {foodLogs.length === 0 ? (
                            <div className="flex flex-col items-center justify-center py-20 text-center space-y-4">
                                <div className="w-20 h-20 bg-slate-100 dark:bg-slate-800 rounded-full flex items-center justify-center text-slate-300 dark:text-slate-600">
                                    <Icons.Utensils className="w-8 h-8"/>
                                </div>
                                <p className="text-slate-400 font-medium">No meals logged yet.<br/>Time to eat!</p>
                            </div>
                        ) : (
                            Object.entries(getGroupedLogs()).map(([date, group], groupIdx) => (
                                <div key={date} className="animate-fade-in" style={{ animationDelay: `${groupIdx * 100}ms` }}>
                                    <div className="flex justify-between items-end mb-3 px-1">
                                        <h3 className="text-lg font-bold text-slate-900 dark:text-white">{date}</h3>
                                        <span className="text-xs font-bold text-emerald-500 bg-emerald-500/10 px-2 py-1 rounded-md">{group.totalCals} kcal</span>
                                    </div>
                                    <div className="space-y-3">
                                        {group.logs.map((l) => (
                                            <div key={l.id} className="group relative bg-white dark:bg-slate-900 p-3 rounded-2xl flex gap-4 items-center border border-slate-100 dark:border-white/5 shadow-sm overflow-hidden">
                                                {/* Health Score Indicator Strip */}
                                                <div className={`absolute left-0 top-0 bottom-0 w-1.5 ${l.healthScore >= 70 ? 'bg-emerald-500' : l.healthScore >= 40 ? 'bg-amber-500' : 'bg-red-500'}`}></div>
                                                
                                                <div className="pl-2">
                                                    <img src={l.imageSrc} className="w-16 h-16 rounded-xl object-cover bg-slate-200 dark:bg-slate-800" alt="Food"/>
                                                </div>
                                                
                                                <div className="flex-1 min-w-0">
                                                    <div className="flex justify-between items-start">
                                                        <div className="font-bold text-slate-900 dark:text-white truncate pr-2 text-lg">{l.foodName}</div>
                                                        <div className="text-sm font-black text-slate-900 dark:text-white">{l.calories} <span className="text-[10px] text-slate-400 font-normal uppercase">kcal</span></div>
                                                    </div>
                                                    <div className="flex items-center gap-2 text-xs text-slate-400 font-medium mb-1.5">
                                                        <span>{new Date(l.timestamp).toLocaleTimeString([], {hour:'2-digit', minute:'2-digit'})}</span>
                                                        <span className="w-1 h-1 rounded-full bg-slate-300"></span>
                                                        <span className="text-emerald-500 dark:text-emerald-400 font-bold">{l.mealType || 'Snack'}</span>
                                                    </div>
                                                    
                                                    {/* Mini Macros */}
                                                    <div className="flex gap-2">
                                                        <div className="flex items-center gap-1">
                                                            <div className="w-1.5 h-1.5 rounded-full bg-emerald-500"></div>
                                                            <span className="text-[10px] font-bold text-slate-500">{l.macros.protein}g</span>
                                                        </div>
                                                        <div className="flex items-center gap-1">
                                                            <div className="w-1.5 h-1.5 rounded-full bg-sky-500"></div>
                                                            <span className="text-[10px] font-bold text-slate-500">{l.macros.carbs}g</span>
                                                        </div>
                                                        <div className="flex items-center gap-1">
                                                            <div className="w-1.5 h-1.5 rounded-full bg-amber-500"></div>
                                                            <span className="text-[10px] font-bold text-slate-500">{l.macros.fat}g</span>
                                                        </div>
                                                    </div>
                                                </div>
                                                
                                                <button 
                                                    onClick={() => openConfirm("Delete Entry?", "Are you sure you want to remove this log?", () => setFoodLogs(prev => prev.filter(x => x.id !== l.id)), true)} 
                                                    className="p-2 text-slate-300 hover:text-red-500 transition-colors opacity-0 group-hover:opacity-100 focus:opacity-100 active:opacity-100"
                                                >
                                                    <Icons.Trash className="w-4 h-4"/>
                                                </button>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                )}
                
                {historyView === 'trends' && (
                    <div className="space-y-6">
                        <div className="bg-white dark:bg-slate-900 p-4 rounded-3xl border border-slate-100 dark:border-white/5 shadow-sm h-64">
                            <h3 className="text-sm font-bold text-slate-500 uppercase tracking-widest mb-4">Calories vs Goal</h3>
                            <ResponsiveContainer width="100%" height="80%">
                                <AreaChart data={getAnalyticsData()}>
                                    <defs>
                                        <linearGradient id="colorCals" x1="0" y1="0" x2="0" y2="1">
                                            <stop offset="5%" stopColor="#10b981" stopOpacity={0.3}/>
                                            <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                                        </linearGradient>
                                    </defs>
                                    <XAxis dataKey="name" tick={{fontSize: 10}} tickLine={false} axisLine={false} />
                                    <RechartsTooltip contentStyle={{backgroundColor: '#1e293b', border: 'none', borderRadius: '12px', color: '#fff'}} />
                                    <Area type="monotone" dataKey="Calories" stroke="#10b981" fillOpacity={1} fill="url(#colorCals)" />
                                    <Area type="monotone" dataKey="Goal" stroke="#cbd5e1" strokeDasharray="5 5" fill="none" />
                                </AreaChart>
                            </ResponsiveContainer>
                        </div>
                    </div>
                )}

                {historyView === 'weight' && (
                    <div className="animate-fade-in space-y-6">
                        <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-100 dark:border-white/5 shadow-sm">
                        <h3 className="text-sm font-bold text-slate-500 uppercase tracking-widest mb-4">Weight Progress</h3>
                        <div className="h-64 w-full">
                            <ResponsiveContainer width="100%" height="100%">
                            <LineChart data={weightLogs}>
                                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} opacity={0.5} />
                                <XAxis dataKey="date" tick={{fontSize: 10}} tickLine={false} axisLine={false} />
                                <YAxis domain={['dataMin - 2', 'dataMax + 2']} hide />
                                <RechartsTooltip 
                                    contentStyle={{backgroundColor: '#1e293b', border: 'none', borderRadius: '12px', color: '#fff'}}
                                    itemStyle={{color: '#10b981'}} 
                                />
                                <Line type="monotone" dataKey="weight" stroke="#10b981" strokeWidth={3} dot={{r: 4, fill: '#10b981', strokeWidth: 0}} activeDot={{r: 6}} />
                            </LineChart>
                            </ResponsiveContainer>
                        </div>
                        </div>

                        <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-100 dark:border-white/5 shadow-sm flex items-center justify-between">
                            <div>
                            <label className="text-xs font-bold text-slate-500 uppercase tracking-widest block mb-1">Log Weight</label>
                            <input 
                                type="number" 
                                value={newWeight}
                                onChange={(e) => setNewWeight(e.target.value)}
                                placeholder={userProfile.weight.toString()}
                                className="text-3xl font-bold text-slate-900 dark:text-white bg-transparent outline-none placeholder:text-slate-300 w-32"
                            />
                            <span className="text-sm font-medium text-slate-400">kg</span>
                            </div>
                            <button 
                            onClick={() => {
                                vibrate();
                                if(!newWeight) return;
                                const w = parseFloat(newWeight);
                                const today = new Date().toISOString().split('T')[0];
                                setWeightLogs(prev => [...prev.filter(x => x.date !== today), { date: today, weight: w }].sort((a,b) => new Date(a.date).getTime() - new Date(b.date).getTime()));
                                setUserProfile(prev => prev ? ({...prev, weight: w}) : null);
                                setNewWeight('');
                                triggerConfetti();
                            }}
                            className="w-14 h-14 bg-emerald-500 rounded-2xl flex items-center justify-center text-white shadow-lg shadow-emerald-500/20 active:scale-95 transition-transform"
                            >
                            <Icons.Plus />
                            </button>
                        </div>
                    </div>
                )}
            </div>
          )}

          {/* Profile View - Still accessible via Avatar, but hidden from bottom nav */}
          {activeTab === 'profile' && (
            <div className="p-6 pt-12 pb-32 animate-slide-up max-w-lg mx-auto">
                <h1 className="text-3xl font-bold text-slate-900 dark:text-white mb-6 tracking-tight">Profile</h1>
                
                {/* Profile Header */}
                <div className="bg-white dark:bg-slate-900 rounded-[2.5rem] p-6 border border-slate-100 dark:border-white/5 shadow-sm mb-6 flex items-center gap-5 relative overflow-hidden">
                    <button onClick={() => fileInputRef.current?.click()} className="w-20 h-20 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden relative group shrink-0">
                         {userProfile.profilePicture ? <img src={userProfile.profilePicture} className="w-full h-full object-cover"/> : <div className="w-full h-full flex items-center justify-center text-slate-400"><Icons.User /></div>}
                         <div className="absolute inset-0 bg-black/50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                             <Icons.Upload className="text-white w-6 h-6" />
                         </div>
                    </button>
                    <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={handleProfilePicUpload} />
                    
                    <div className="flex-1 min-w-0">
                         {isEditingName ? (
                            <div className="flex items-center gap-2">
                                <input 
                                    ref={profileInputRef}
                                    value={editNameValue}
                                    onChange={(e) => setEditNameValue(e.target.value)}
                                    onBlur={() => { if(editNameValue) saveNameEdit(); else setIsEditingName(false); }}
                                    onKeyDown={(e) => e.key === 'Enter' && saveNameEdit()}
                                    className="bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-white font-bold text-xl rounded-lg px-2 py-1 outline-none w-full"
                                    placeholder={userProfile.name}
                                />
                                <button onClick={saveNameEdit} className="text-emerald-500"><Icons.Check /></button>
                            </div>
                         ) : (
                            <div className="flex items-center gap-2">
                                <h2 className="text-xl font-bold text-slate-900 dark:text-white truncate">{userProfile.name}</h2>
                                <button onClick={() => { setEditNameValue(userProfile.name); setIsEditingName(true); }} className="text-slate-400 hover:text-emerald-500 transition-colors"><Icons.Edit className="w-4 h-4"/></button>
                            </div>
                         )}
                         <p className="text-slate-500 text-sm">Goal: <span className="text-emerald-600 dark:text-emerald-400 font-bold">{userProfile.targetWeight}kg</span></p>
                    </div>
                </div>

                {/* Achievements Section */}
                {userProfile.achievements && userProfile.achievements.length > 0 && (
                   <div className="mb-8">
                       <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-3 pl-1">Achievements</h3>
                       <div className="grid grid-cols-2 gap-3">
                           {userProfile.achievements.map((a) => {
                               const IconComp = (Icons as any)[a.icon] || Icons.Star;
                               return (
                                   <div key={a.id} className={`p-4 rounded-2xl border transition-all ${a.unlocked ? 'bg-gradient-to-br from-white to-slate-50 dark:from-slate-800 dark:to-slate-900 border-emerald-500/30' : 'bg-slate-50 dark:bg-slate-900/50 border-transparent opacity-50 grayscale'}`}>
                                       <div className="flex items-center gap-3 mb-2">
                                           <div className={`w-8 h-8 rounded-full flex items-center justify-center ${a.unlocked ? 'bg-emerald-100 dark:bg-emerald-500/20 text-emerald-600 dark:text-emerald-400' : 'bg-slate-200 dark:bg-slate-800 text-slate-400'}`}>
                                               <IconComp className="w-4 h-4" />
                                           </div>
                                           <span className={`text-xs font-bold uppercase tracking-wide ${a.unlocked ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-400'}`}>
                                               {a.unlocked ? 'Unlocked' : 'Locked'}
                                           </span>
                                       </div>
                                       <h4 className="font-bold text-slate-900 dark:text-white text-sm">{a.title}</h4>
                                       <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{a.description}</p>
                                   </div>
                               );
                           })}
                       </div>
                   </div>
                )}

                {/* Settings Menu */}
                <div className="space-y-3 mb-8">
                     <div className="bg-white dark:bg-slate-900 rounded-3xl overflow-hidden border border-slate-100 dark:border-white/5">
                        <button 
                            onClick={() => { vibrate(); setShowProfileEditor(true); }}
                            className="w-full p-4 flex items-center gap-4 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors border-b border-slate-100 dark:border-slate-800"
                        >
                             <div className="w-10 h-10 rounded-full bg-blue-50 dark:bg-blue-500/10 text-blue-500 flex items-center justify-center"><Icons.Settings /></div>
                             <span className="flex-1 text-left font-bold text-slate-700 dark:text-slate-200">Account Settings</span>
                             <Icons.ChevronRight className="text-slate-400 w-5 h-5"/>
                        </button>
                        <button 
                            onClick={() => { vibrate(); setUserProfile({...userProfile, notificationsEnabled: !userProfile.notificationsEnabled}); }}
                            className="w-full p-4 flex items-center gap-4 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors border-b border-slate-100 dark:border-slate-800"
                        >
                             <div className="w-10 h-10 rounded-full bg-amber-50 dark:bg-amber-500/10 text-amber-500 flex items-center justify-center"><Icons.Bell /></div>
                             <span className="flex-1 text-left font-bold text-slate-700 dark:text-slate-200">Notifications</span>
                             <div className={`w-12 h-6 rounded-full p-1 transition-colors ${userProfile.notificationsEnabled ? 'bg-emerald-500' : 'bg-slate-300 dark:bg-slate-700'}`}>
                                 <div className={`w-4 h-4 bg-white rounded-full shadow-sm transition-transform ${userProfile.notificationsEnabled ? 'translate-x-6' : 'translate-x-0'}`}></div>
                             </div>
                        </button>
                        <button 
                            onClick={() => { vibrate(); setUserProfile({...userProfile, themePreference: userProfile.themePreference === 'dark' ? 'light' : 'dark'}); }}
                            className="w-full p-4 flex items-center gap-4 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors border-b border-slate-100 dark:border-slate-800"
                        >
                             <div className="w-10 h-10 rounded-full bg-purple-50 dark:bg-purple-500/10 text-purple-500 flex items-center justify-center">{userProfile.themePreference === 'dark' ? <Icons.Moon /> : <Icons.Sun />}</div>
                             <span className="flex-1 text-left font-bold text-slate-700 dark:text-slate-200">App Theme</span>
                             <span className="text-xs font-bold uppercase text-slate-400 bg-slate-100 dark:bg-slate-800 px-2 py-1 rounded-lg">{userProfile.themePreference}</span>
                        </button>
                        
                        {/* Backup & Restore */}
                        <button 
                            onClick={handleBackup}
                            className="w-full p-4 flex items-center gap-4 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors border-b border-slate-100 dark:border-slate-800"
                        >
                             <div className="w-10 h-10 rounded-full bg-indigo-50 dark:bg-indigo-500/10 text-indigo-500 flex items-center justify-center"><Icons.Download /></div>
                             <span className="flex-1 text-left font-bold text-slate-700 dark:text-slate-200">Backup Data</span>
                             <Icons.ChevronRight className="text-slate-400 w-5 h-5"/>
                        </button>

                        <button 
                            onClick={() => restoreInputRef.current?.click()}
                            className="w-full p-4 flex items-center gap-4 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors border-b border-slate-100 dark:border-slate-800"
                        >
                             <div className="w-10 h-10 rounded-full bg-cyan-50 dark:bg-cyan-500/10 text-cyan-500 flex items-center justify-center"><Icons.Upload /></div>
                             <span className="flex-1 text-left font-bold text-slate-700 dark:text-slate-200">Restore Data</span>
                             <Icons.ChevronRight className="text-slate-400 w-5 h-5"/>
                        </button>
                        <input ref={restoreInputRef} type="file" accept=".json" className="hidden" onChange={handleRestore} />

                         <button onClick={handleExportData} className="w-full p-4 flex items-center gap-4 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
                             <div className="w-10 h-10 rounded-full bg-emerald-50 dark:bg-emerald-500/10 text-emerald-500 flex items-center justify-center"><Icons.Export /></div>
                             <span className="flex-1 text-left font-bold text-slate-700 dark:text-slate-200">Export CSV</span>
                             <Icons.ChevronRight className="text-slate-400 w-5 h-5"/>
                        </button>
                     </div>
                     
                     <button onClick={() => { vibrate(); setShowAbout(true); }} className="w-full p-4 bg-white dark:bg-slate-900 rounded-3xl flex items-center gap-4 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors border border-slate-100 dark:border-white/5">
                          <div className="w-10 h-10 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-500 flex items-center justify-center"><Icons.Help /></div>
                          <span className="flex-1 text-left font-bold text-slate-700 dark:text-slate-200">Help & Support</span>
                     </button>
                </div>

                <button onClick={handleResetApp} className="w-full p-4 bg-red-50 dark:bg-red-500/10 text-red-500 rounded-2xl font-bold border border-red-100 dark:border-red-500/20 hover:bg-red-100 dark:hover:bg-red-500/20 transition-colors">
                    Reset App Data
                </button>
                
                <p className="text-center text-slate-400 text-xs mt-8">Version 2.1.0 • NutriScan AI</p>
            </div>
          )}

          {/* Fixed Bottom Navigation Bar */}
          <div className="fixed bottom-0 left-0 right-0 bg-white/95 dark:bg-slate-900/95 backdrop-blur-xl border-t border-slate-200 dark:border-white/5 pb-6 pt-2 z-40 shadow-[0_-10px_40px_rgba(0,0,0,0.05)]">
              <div className="flex items-center justify-between px-6 max-w-md mx-auto relative">
                  <button onClick={() => changeTab('home')} className={`flex flex-col items-center gap-1 p-2 transition-all duration-300 ${activeTab === 'home' ? 'text-emerald-500 -translate-y-1' : 'text-slate-400 dark:text-slate-500 grayscale opacity-70'}`}>
                      <Icons3D.Home className="w-6 h-6"/>
                      <span className="text-[10px] font-bold">Home</span>
                  </button>
                  <button onClick={() => changeTab('kitchen')} className={`flex flex-col items-center gap-1 p-2 transition-all duration-300 ${activeTab === 'kitchen' ? 'text-emerald-500 -translate-y-1' : 'text-slate-400 dark:text-slate-500 grayscale opacity-70'}`}>
                      <Icons3D.Kitchen className="w-6 h-6"/>
                      <span className="text-[10px] font-bold">Kitchen</span>
                  </button>
                  
                  <div className="relative -top-8 group">
                      <div className="absolute inset-0 bg-emerald-500/20 rounded-full blur-xl opacity-0 group-hover:opacity-100 transition-opacity"></div>
                      <button onClick={() => { vibrate(); setAppState(AppState.CAMERA); }} className="relative w-16 h-16 bg-gradient-to-tr from-emerald-400 to-teal-500 rounded-full flex items-center justify-center text-white shadow-[0_8px_20px_rgba(16,185,129,0.3)] border-[6px] border-slate-50 dark:border-slate-950 transition-transform active:scale-95">
                          <Icons.Scan className="w-7 h-7"/>
                      </button>
                  </div>

                  <button onClick={() => changeTab('history')} className={`flex flex-col items-center gap-1 p-2 transition-all duration-300 ${activeTab === 'history' ? 'text-emerald-500 -translate-y-1' : 'text-slate-400 dark:text-slate-500 grayscale opacity-70'}`}>
                      <Icons3D.History className="w-6 h-6"/>
                      <span className="text-[10px] font-bold">History</span>
                  </button>
                  <button onClick={() => changeTab('coach')} className={`flex flex-col items-center gap-1 p-2 transition-all duration-300 ${activeTab === 'coach' ? 'text-emerald-500 -translate-y-1' : 'text-slate-400 dark:text-slate-500 grayscale opacity-70'}`}>
                      <Icons3D.Coach className="w-6 h-6"/>
                      <span className="text-[10px] font-bold">Coach</span>
                  </button>
              </div>
          </div>
        </>
      )}

      {/* About/Help Modal */}
      {showAbout && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 animate-fade-in">
             <div className="absolute inset-0 bg-slate-950/80 backdrop-blur-sm" onClick={() => setShowAbout(false)}></div>
             <div className="relative bg-white dark:bg-slate-900 w-full max-w-sm rounded-[2rem] p-6 shadow-2xl overflow-hidden animate-[scaleIn_0.2s_ease-out]">
                 <div className="flex justify-between items-center mb-6">
                     <h2 className="text-2xl font-bold text-slate-900 dark:text-white">About</h2>
                     <button onClick={() => setShowAbout(false)} className="p-2 bg-slate-100 dark:bg-slate-800 rounded-full"><Icons.X/></button>
                 </div>
                 
                 <div className="space-y-4 text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                     <div className="p-4 bg-emerald-50 dark:bg-emerald-500/10 rounded-2xl border border-emerald-100 dark:border-emerald-500/20 mb-4">
                         <Logo className="w-12 h-12 mb-3" />
                         <p className="font-bold text-slate-900 dark:text-white">NutriScan AI v2.0</p>
                         <p>Your intelligent companion for a healthier life.</p>
                     </div>
                     <p><strong>Privacy:</strong> We prioritize your privacy. All food data is analyzed securely. We do not sell your personal data.</p>
                     <p><strong>Disclaimer:</strong> This app provides nutritional estimates for informational purposes only. Consult a doctor before starting any diet.</p>
                     <p><strong>Contact:</strong> support@nutriscan.ai</p>
                     
                     <div className="pt-4 border-t border-slate-100 dark:border-white/5 text-center text-xs text-slate-400">
                         &copy; 2024 NutriScan AI. All rights reserved.
                     </div>
                 </div>
             </div>
          </div>
      )}

      {appState === AppState.CAMERA && <CameraCapture onCapture={handleCapture} onBack={() => setAppState(AppState.IDLE)} />}
      {(appState === AppState.ANALYZING || manualLoading) && <LoadingScreen />}
      {appState === AppState.RESULT && analysisData && imageSrc && <AnalysisResult data={analysisData} imageSrc={imageSrc} onReset={handleLogFood} />}
      {showManualEntry && <ManualEntry onAnalyze={handleManualAnalyze} onCancel={() => setShowManualEntry(false)} isLoading={manualLoading} />}
      {showProfileEditor && userProfile && <ProfileEditor profile={userProfile} onSave={handleUpdateProfile} onClose={() => setShowProfileEditor(false)} />}
      <ConfirmModal isOpen={modalConfig.isOpen} title={modalConfig.title} message={modalConfig.message} onConfirm={modalConfig.onConfirm} onCancel={() => setModalConfig(prev => ({ ...prev, isOpen: false }))} isDangerous={modalConfig.isDangerous} />
    </div>
  );
};

export default App;
