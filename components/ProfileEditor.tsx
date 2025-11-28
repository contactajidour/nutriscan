
import React, { useState } from 'react';
import { UserProfile } from '../types';
import { Icons } from '../constants';

interface ProfileEditorProps {
  profile: UserProfile;
  onSave: (newProfile: UserProfile) => void;
  onClose: () => void;
}

const ProfileEditor: React.FC<ProfileEditorProps> = ({ profile, onSave, onClose }) => {
  const [formData, setFormData] = useState<UserProfile>(profile);

  const handleChange = (field: keyof UserProfile, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSave = () => {
    onSave(formData);
    onClose();
  };

  const handleNumberInput = (field: keyof UserProfile, value: string) => {
    if (value === '') {
        // Allow clearing the input by temporarily setting to 0 (or could handle as empty string if types allowed)
        // Since UserProfile requires number, we use 0 to avoid NaN errors while letting user delete
        handleChange(field, 0);
        return;
    }
    const num = parseFloat(value);
    if (!isNaN(num)) {
        handleChange(field, num);
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center sm:p-4 animate-fade-in">
      <div 
        className="absolute inset-0 bg-slate-950/80 backdrop-blur-sm transition-opacity" 
        onClick={onClose}
      ></div>

      <div className="relative bg-white dark:bg-slate-900 w-full max-w-md h-[85vh] sm:h-auto rounded-t-[2.5rem] sm:rounded-[2.5rem] shadow-2xl overflow-hidden flex flex-col animate-slide-up">
        
        {/* Header */}
        <div className="p-6 border-b border-slate-100 dark:border-white/5 flex justify-between items-center bg-white dark:bg-slate-900 sticky top-0 z-10">
            <h2 className="text-xl font-bold text-slate-900 dark:text-white">Edit Profile</h2>
            <button onClick={onClose} className="p-2 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors">
                <Icons.X className="w-6 h-6 text-slate-500" />
            </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
            
            {/* Quick Stats Grid */}
            <div className="grid grid-cols-2 gap-4">
                <div className="bg-slate-50 dark:bg-slate-800/50 p-4 rounded-2xl border border-slate-100 dark:border-white/5">
                    <label className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-2 block">Current Weight</label>
                    <div className="flex items-baseline gap-1">
                        <input 
                            type="number" 
                            value={formData.weight || ''}
                            onChange={(e) => handleNumberInput('weight', e.target.value)}
                            className="w-20 bg-transparent text-2xl font-bold text-slate-900 dark:text-white outline-none border-b border-dashed border-slate-300 focus:border-emerald-500"
                        />
                        <span className="text-sm font-medium text-slate-400">kg</span>
                    </div>
                </div>
                <div className="bg-emerald-50 dark:bg-emerald-500/10 p-4 rounded-2xl border border-emerald-100 dark:border-emerald-500/20">
                    <label className="text-xs font-bold text-emerald-600 dark:text-emerald-500 uppercase tracking-widest mb-2 block">Goal Weight</label>
                    <div className="flex items-baseline gap-1">
                        <input 
                            type="number" 
                            value={formData.targetWeight || ''}
                            onChange={(e) => handleNumberInput('targetWeight', e.target.value)}
                            className="w-20 bg-transparent text-2xl font-bold text-emerald-700 dark:text-emerald-400 outline-none border-b border-dashed border-emerald-300 focus:border-emerald-500"
                        />
                        <span className="text-sm font-medium text-emerald-600/70">kg</span>
                    </div>
                </div>
            </div>

            {/* Sliders */}
            <div className="space-y-4">
                <div className="bg-white dark:bg-slate-950 p-4 rounded-2xl border border-slate-100 dark:border-white/5">
                    <div className="flex justify-between mb-2">
                        <label className="text-xs font-bold text-slate-500 uppercase">Age</label>
                        <span className="text-sm font-bold text-slate-900 dark:text-white">{formData.age} years</span>
                    </div>
                    <input 
                        type="range" min="10" max="100" 
                        value={formData.age} 
                        onChange={(e) => handleChange('age', parseInt(e.target.value))}
                        className="w-full h-2 bg-slate-200 dark:bg-slate-800 rounded-lg appearance-none cursor-pointer accent-emerald-500"
                    />
                </div>

                <div className="bg-white dark:bg-slate-950 p-4 rounded-2xl border border-slate-100 dark:border-white/5">
                    <div className="flex justify-between mb-2">
                        <label className="text-xs font-bold text-slate-500 uppercase">Height</label>
                        <span className="text-sm font-bold text-slate-900 dark:text-white">{formData.height} cm</span>
                    </div>
                    <input 
                        type="range" min="100" max="230" 
                        value={formData.height} 
                        onChange={(e) => handleChange('height', parseInt(e.target.value))}
                        className="w-full h-2 bg-slate-200 dark:bg-slate-800 rounded-lg appearance-none cursor-pointer accent-emerald-500"
                    />
                </div>
            </div>

            {/* Selects */}
            <div className="space-y-4">
                <div>
                   <label className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-2 block">Activity Level</label>
                   <select 
                      value={formData.activityLevel}
                      onChange={(e) => handleChange('activityLevel', e.target.value)}
                      className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-3 text-slate-900 dark:text-white text-sm focus:outline-none focus:border-emerald-500"
                   >
                      <option value="sedentary">Sedentary (Office job)</option>
                      <option value="light">Lightly Active (1-3 days/week)</option>
                      <option value="moderate">Moderately Active (3-5 days/week)</option>
                      <option value="active">Active (Daily exercise)</option>
                      <option value="very_active">Very Active (Physical job)</option>
                   </select>
                </div>

                <div>
                   <label className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-2 block">Diet Preference</label>
                   <div className="flex flex-wrap gap-2">
                      {['No restrictions', 'Vegan', 'Keto', 'Vegetarian', 'Paleo'].map(d => (
                          <button
                            key={d}
                            onClick={() => handleChange('dietaryPreferences', d)}
                            className={`px-3 py-2 rounded-lg text-xs font-bold border transition-all ${formData.dietaryPreferences === d ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900 border-transparent' : 'bg-white dark:bg-slate-900 text-slate-500 dark:text-slate-400 border-slate-200 dark:border-slate-700'}`}
                          >
                            {d}
                          </button>
                      ))}
                   </div>
                </div>
            </div>
        </div>

        {/* Footer Actions */}
        <div className="p-6 bg-slate-50 dark:bg-slate-950 border-t border-slate-200 dark:border-white/5 shrink-0 flex gap-3">
             <button 
                onClick={onClose}
                className="flex-1 py-3.5 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-bold rounded-xl border border-slate-200 dark:border-white/5"
             >
                Cancel
             </button>
             <button 
                onClick={handleSave}
                className="flex-1 py-3.5 bg-emerald-500 text-white font-bold rounded-xl shadow-lg shadow-emerald-500/20 active:scale-95 transition-transform"
             >
                Save Changes
             </button>
        </div>

      </div>
    </div>
  );
};

export default ProfileEditor;
