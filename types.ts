
export interface Macronutrients {
  protein: number;
  carbs: number;
  fat: number;
}

export type MealType = 'Breakfast' | 'Lunch' | 'Dinner' | 'Snack';

export interface FoodAnalysis {
  foodName: string;
  description: string;
  calories: number;
  macros: Macronutrients;
  healthScore: number; // 0-100
  ingredients: string[];
  dietaryTags: string[]; // e.g., "High Protein", "Vegan", "Gluten-Free"
  recommendation: string;
  mealType?: MealType; // Added for context passing
}

export enum AppState {
  ONBOARDING = 'ONBOARDING',
  IDLE = 'IDLE',
  CAMERA = 'CAMERA',
  ANALYZING = 'ANALYZING',
  RESULT = 'RESULT',
  ERROR = 'ERROR'
}

export interface AnalysisError {
  message: string;
}

export interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: string; // key from Icons
  unlocked: boolean;
  unlockedDate?: string;
}

export interface Recipe {
  id?: string; // Added ID for saving
  recipeName: string;
  description: string;
  prepTime: string;
  calories: number;
  macros: Macronutrients;
  ingredients: string[];
  instructions: string[];
  image?: string; // Added to persist generated images
}

export interface UserProfile {
  name: string; 
  profilePicture?: string; 
  age: number;
  gender: 'male' | 'female' | 'other';
  height: number; // in cm
  weight: number; // in kg
  targetWeight: number; // in kg
  activityLevel: 'sedentary' | 'light' | 'moderate' | 'active' | 'very_active';
  dietaryPreferences: string; // e.g. "Vegan", "Keto", "No restrictions"
  currentStreak: number;
  lastLogDate: string; // YYYY-MM-DD
  // New Settings
  notificationsEnabled: boolean;
  themePreference: 'dark' | 'light' | 'system';
  achievements: Achievement[];
  savedRecipes: Recipe[];
}

export interface DietPlan {
  dailyCalories: number;
  macros: Macronutrients;
  advice: string;
}

export interface FoodLogEntry {
  id: string;
  timestamp: number;
  foodName: string;
  calories: number;
  macros: Macronutrients;
  imageSrc: string; // Thumbnail or Placeholder
  healthScore: number;
  mealType: MealType;
}

export interface ShoppingItem {
  id: string;
  text: string;
  checked: boolean;
}

export interface WeightLog {
  date: string; // YYYY-MM-DD
  weight: number;
}
