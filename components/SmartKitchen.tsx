
import React, { useState, useEffect } from 'react';
import { UserProfile, Recipe, ShoppingItem, FoodAnalysis } from '../types';
import { generateRecipe, generateRecipeImage } from '../services/geminiService';
import { Icons } from '../constants';

interface SmartKitchenProps {
  userProfile: UserProfile;
  onLogRecipe: (analysis: FoodAnalysis) => void;
  onUpdateProfile: (profile: UserProfile) => void;
}

const SmartKitchen: React.FC<SmartKitchenProps> = ({ userProfile, onLogRecipe, onUpdateProfile }) => {
  const [activeTab, setActiveTab] = useState<'chef' | 'list' | 'favorites'>('chef');
  const [prompt, setPrompt] = useState('');
  const [loading, setLoading] = useState(false);
  const [generatedRecipe, setGeneratedRecipe] = useState<Recipe | null>(null);
  const [shoppingList, setShoppingList] = useState<ShoppingItem[]>([]);
  const [newItemText, setNewItemText] = useState('');
  
  // Image Generation State
  const [recipeImage, setRecipeImage] = useState<string | null>(null);
  const [isGeneratingImage, setIsGeneratingImage] = useState(false);

  // Use userProfile props directly for favorites to ensure synchronization
  const savedRecipes = userProfile.savedRecipes || [];

  useEffect(() => {
    const saved = localStorage.getItem('nutriscan_shopping_list');
    if (saved) {
      try { setShoppingList(JSON.parse(saved)); } catch (e) {}
    }
  }, []);

  useEffect(() => {
    localStorage.setItem('nutriscan_shopping_list', JSON.stringify(shoppingList));
  }, [shoppingList]);

  const handleGenerate = async () => {
    if (!prompt.trim()) return;
    setLoading(true);
    setRecipeImage(null); // Reset image on new recipe
    setGeneratedRecipe(null);
    
    try {
      // 1. Generate Recipe Text
      const recipe = await generateRecipe(prompt, userProfile);
      setGeneratedRecipe(recipe);
      setLoading(false); // Stop main loading so user sees text

      // 2. Automatically Generate Image
      setIsGeneratingImage(true);
      generateRecipeImage(recipe.recipeName, recipe.description)
        .then(img => setRecipeImage(img))
        .catch(e => {
            console.error("Auto-image gen failed, user can retry manually.");
        })
        .finally(() => setIsGeneratingImage(false));

    } catch (e) { 
      alert("Could not generate recipe."); 
      setLoading(false);
    }
  };

  const handleGenerateImage = async () => {
    if (!generatedRecipe) return;
    setIsGeneratingImage(true);
    try {
        const img = await generateRecipeImage(generatedRecipe.recipeName, generatedRecipe.description);
        setRecipeImage(img);
    } catch (e) {
        console.error(e);
        alert("Failed to create image. Please try again.");
    } finally {
        setIsGeneratingImage(false);
    }
  };

  const handleLogAsMeal = (recipe: Recipe) => {
    onLogRecipe({
        foodName: recipe.recipeName,
        description: recipe.description,
        calories: recipe.calories,
        macros: recipe.macros,
        healthScore: 85,
        ingredients: recipe.ingredients,
        dietaryTags: [userProfile.dietaryPreferences],
        recommendation: "Home-cooked meal.",
        mealType: 'Dinner' // Default for generated meals
    });
  };

  const addIngredientsToList = (recipe: Recipe) => {
    const newItems = recipe.ingredients.map(ing => ({
        id: Date.now() + Math.random().toString(), text: ing, checked: false
    }));
    setShoppingList(prev => [...prev, ...newItems]);
    setActiveTab('list');
  };

  const toggleItem = (id: string) => {
    setShoppingList(prev => prev.map(item => item.id === id ? { ...item, checked: !item.checked } : item));
  };

  const addItemManual = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newItemText.trim()) return;
    
    const newItem: ShoppingItem = {
      id: Date.now().toString(),
      text: newItemText.trim(),
      checked: false
    };
    
    setShoppingList(prev => [newItem, ...prev]);
    setNewItemText('');
  };

  const toggleFavorite = (recipe: Recipe) => {
      let newFavorites = [...savedRecipes];
      const exists = newFavorites.find(r => r.recipeName === recipe.recipeName);
      
      if (exists) {
          newFavorites = newFavorites.filter(r => r.recipeName !== recipe.recipeName);
      } else {
          // IMPORTANT: Merge the current 'recipeImage' state into the saved recipe object
          newFavorites.push({ 
              ...recipe, 
              id: Date.now().toString(),
              image: recipeImage || undefined // Save the image if it exists
          });
      }
      
      // Update parent state
      onUpdateProfile({
          ...userProfile,
          savedRecipes: newFavorites
      });
  };

  const getMacroStyle = (key: string) => {
      switch(key.toLowerCase()) {
          case 'protein': return { 
              bg: 'bg-emerald-50 dark:bg-emerald-500/10', 
              border: 'border-emerald-100 dark:border-emerald-500/20', 
              text: 'text-emerald-700 dark:text-emerald-400',
              label: 'text-emerald-600/60 dark:text-emerald-400/60'
          };
          case 'carbs': return { 
              bg: 'bg-sky-50 dark:bg-sky-500/10', 
              border: 'border-sky-100 dark:border-sky-500/20', 
              text: 'text-sky-700 dark:text-sky-400',
              label: 'text-sky-600/60 dark:text-sky-400/60'
          };
          case 'fat': return { 
              bg: 'bg-amber-50 dark:bg-amber-500/10', 
              border: 'border-amber-100 dark:border-amber-500/20', 
              text: 'text-amber-700 dark:text-amber-400',
              label: 'text-amber-600/60 dark:text-amber-400/60'
          };
          default: return { 
              bg: 'bg-slate-50 dark:bg-slate-900', 
              border: 'border-slate-100 dark:border-slate-800', 
              text: 'text-slate-900 dark:text-white',
              label: 'text-slate-500'
          };
      }
  };

  return (
    <div className="p-6 pt-12 pb-32 animate-slide-up min-h-screen">
      <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold text-slate-900 dark:text-white tracking-tight">Smart Kitchen</h1>
          
          <div className="flex bg-slate-100 dark:bg-slate-800/80 rounded-xl p-1 shadow-sm border border-slate-200 dark:border-white/5 overflow-x-auto no-scrollbar max-w-[50%]">
             <button onClick={() => setActiveTab('chef')} className={`px-3 py-2 rounded-lg text-xs font-bold whitespace-nowrap transition-all ${activeTab === 'chef' ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm' : 'text-slate-500 dark:text-slate-400'}`}>Chef</button>
             <button onClick={() => setActiveTab('list')} className={`px-3 py-2 rounded-lg text-xs font-bold whitespace-nowrap transition-all flex items-center gap-1 ${activeTab === 'list' ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm' : 'text-slate-500 dark:text-slate-400'}`}>
                List {shoppingList.filter(i => !i.checked).length > 0 && <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>}
             </button>
             <button onClick={() => setActiveTab('favorites')} className={`px-3 py-2 rounded-lg text-xs font-bold whitespace-nowrap transition-all ${activeTab === 'favorites' ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm' : 'text-slate-500 dark:text-slate-400'}`}>Favs</button>
          </div>
      </div>

      {activeTab === 'chef' && (
        <div className="animate-fade-in">
           {!generatedRecipe ? (
               <>
                <div className="bg-white dark:bg-slate-900/50 p-6 rounded-[2rem] mb-6 border border-slate-100 dark:border-white/5 shadow-sm">
                    <label className="flex items-center gap-2 text-slate-500 dark:text-slate-400 text-xs font-bold mb-4 uppercase tracking-wider">
                        <Icons.ChefHat className="w-4 h-4"/> What's in your fridge?
                    </label>
                    <textarea 
                        value={prompt}
                        onChange={(e) => setPrompt(e.target.value)}
                        placeholder="e.g. I have chicken, broccoli, and rice. Make me something spicy."
                        className="w-full h-32 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-600 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition-all resize-none mb-4"
                    />
                    <button 
                        onClick={handleGenerate}
                        disabled={loading || !prompt.trim()}
                        className={`w-full py-4 rounded-xl font-bold flex items-center justify-center gap-2 transition-all ${loading ? 'bg-slate-100 dark:bg-slate-800 text-slate-400' : 'bg-emerald-500 hover:bg-emerald-400 text-white shadow-lg shadow-emerald-500/20'}`}
                    >
                        {loading ? 'Inventing...' : 'Generate Recipe'}
                        {!loading && <Icons.Sparkles className="w-5 h-5" />}
                    </button>
                </div>

                <div className="grid grid-cols-2 gap-3">
                    {['High Protein Breakfast', 'Keto Dinner', 'Vegan Snack', 'Low Carb Lunch'].map(s => (
                        <button key={s} onClick={() => setPrompt(s)} className="p-4 bg-white dark:bg-slate-900/30 rounded-2xl border border-slate-100 dark:border-white/5 text-slate-600 dark:text-slate-400 text-sm font-medium hover:border-emerald-500/50 transition-colors text-left shadow-sm">
                            {s}
                        </button>
                    ))}
                </div>
               </>
           ) : (
               <div className="bg-white dark:bg-slate-900 rounded-[2.5rem] overflow-hidden border border-slate-200 dark:border-white/5 shadow-xl animate-scale-in">
                   {/* Recipe Header with Image Generation */}
                   <div className="relative min-h-[240px] bg-slate-100 dark:bg-slate-800 flex items-center justify-center overflow-hidden group">
                       {recipeImage ? (
                           <img src={recipeImage} alt={generatedRecipe.recipeName} className="absolute inset-0 w-full h-full object-cover animate-fade-in" />
                       ) : (
                           <div className="absolute inset-0 bg-gradient-to-br from-emerald-50 to-teal-100 dark:from-slate-800 dark:to-slate-900 flex flex-col items-center justify-center text-center p-8">
                               {isGeneratingImage ? (
                                   <>
                                      <div className="w-12 h-12 border-4 border-emerald-500/30 border-t-emerald-500 rounded-full animate-spin mb-4"></div>
                                      <p className="text-emerald-600 dark:text-emerald-400 font-bold text-sm animate-pulse">Generating photo...</p>
                                   </>
                               ) : (
                                   <>
                                      <Icons.ChefHat className="w-16 h-16 text-emerald-500/20 mb-4" />
                                      <p className="text-slate-400 text-sm max-w-xs mx-auto mb-4">Image creation failed or was skipped.</p>
                                      <button 
                                          onClick={handleGenerateImage}
                                          className="px-5 py-2.5 bg-white dark:bg-slate-800/80 backdrop-blur-md rounded-full text-emerald-600 dark:text-emerald-400 font-bold text-xs uppercase tracking-wide shadow-sm border border-emerald-500/10 flex items-center gap-2 hover:bg-emerald-50 dark:hover:bg-slate-800 transition-colors"
                                      >
                                          <Icons.Image className="w-4 h-4" />
                                          Retry Photo
                                      </button>
                                   </>
                               )}
                           </div>
                       )}
                       
                       {/* Overlay Gradient for Text Readability */}
                       <div className="absolute inset-0 bg-gradient-to-t from-slate-900/80 via-transparent to-transparent"></div>

                       {/* Controls */}
                       <div className="absolute top-4 right-4 flex gap-2 z-20">
                           <button onClick={() => toggleFavorite(generatedRecipe)} className={`p-2.5 rounded-full transition-all backdrop-blur-md border border-white/10 ${savedRecipes.find(r => r.recipeName === generatedRecipe.recipeName) ? 'bg-yellow-500 text-white shadow-lg shadow-yellow-500/20' : 'bg-black/30 text-white hover:bg-black/40'}`}>
                               <Icons.Bookmark className="w-5 h-5" />
                           </button>
                           <button onClick={() => setGeneratedRecipe(null)} className="p-2.5 bg-black/30 text-white rounded-full backdrop-blur-md border border-white/10 hover:bg-black/40 transition-colors"><Icons.X className="w-5 h-5"/></button>
                       </div>

                       {/* Title Area */}
                       <div className="absolute bottom-0 left-0 right-0 p-8 z-20">
                           <h2 className="text-3xl font-bold text-white mb-2 leading-tight shadow-sm drop-shadow-md">{generatedRecipe.recipeName}</h2>
                           <div className="flex items-center gap-3">
                               <span className="bg-black/40 backdrop-blur-md px-3 py-1 rounded-lg border border-white/10 text-white text-xs font-bold">{generatedRecipe.calories} kcal</span>
                               <span className="bg-black/40 backdrop-blur-md px-3 py-1 rounded-lg border border-white/10 text-white text-xs font-bold">{generatedRecipe.prepTime}</span>
                           </div>
                       </div>
                   </div>

                   <div className="p-6">
                        <p className="text-slate-600 dark:text-slate-400 text-sm mb-8 leading-relaxed italic pl-4 border-l-4 border-emerald-500">{generatedRecipe.description}</p>
                        
                        <div className="grid grid-cols-3 gap-3 mb-8">
                             {['protein', 'carbs', 'fat'].map((key) => {
                                 const val = generatedRecipe.macros[key as keyof typeof generatedRecipe.macros];
                                 const style = getMacroStyle(key);
                                 return (
                                     <div key={key} className={`${style.bg} p-4 rounded-2xl border ${style.border} text-center`}>
                                         <div className={`text-xl font-bold ${style.text} mb-1`}>{val}g</div>
                                         <div className={`text-[10px] ${style.label} uppercase font-bold tracking-widest`}>{key}</div>
                                     </div>
                                 );
                             })}
                        </div>

                        <div className="mb-8">
                            <h3 className="text-slate-900 dark:text-white font-bold mb-4 text-lg flex items-center gap-2">
                                <Icons.List className="w-5 h-5 text-emerald-500" /> Ingredients
                            </h3>
                            <ul className="grid gap-2">
                                {generatedRecipe.ingredients.map((ing, i) => (
                                    <li key={i} className="group flex items-center gap-3 p-3 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors cursor-pointer border border-transparent hover:border-slate-100 dark:hover:border-white/5">
                                        <div className="w-5 h-5 rounded-md border-2 border-slate-300 dark:border-slate-600 flex items-center justify-center group-hover:border-emerald-500 transition-colors">
                                            <div className="w-2.5 h-2.5 bg-emerald-500 rounded-sm opacity-0 group-hover:opacity-100 transition-opacity"></div>
                                        </div>
                                        <span className="text-slate-700 dark:text-slate-300 text-sm font-medium">{ing}</span>
                                    </li>
                                ))}
                            </ul>
                        </div>
                        
                        <div className="mb-8 relative">
                            <h3 className="text-slate-900 dark:text-white font-bold mb-6 text-lg flex items-center gap-2">
                                <Icons.ChefHat className="w-5 h-5 text-emerald-500" /> Instructions
                            </h3>
                            
                            {/* Vertical Line */}
                            <div className="absolute left-[15px] top-12 bottom-4 w-0.5 bg-slate-100 dark:bg-slate-800"></div>

                            <ol className="space-y-6 relative">
                                {generatedRecipe.instructions.map((step, i) => (
                                    <li key={i} className="flex gap-4">
                                        <span className="flex-shrink-0 w-8 h-8 rounded-full bg-emerald-500 text-white flex items-center justify-center text-sm font-bold shadow-md shadow-emerald-500/20 relative z-10">{i + 1}</span>
                                        <div className="pt-1">
                                            <p className="text-slate-700 dark:text-slate-300 text-sm leading-relaxed">{step}</p>
                                        </div>
                                    </li>
                                ))}
                            </ol>
                        </div>

                        <div className="flex flex-col sm:flex-row gap-3 pt-6 border-t border-slate-100 dark:border-white/5">
                            <button onClick={() => addIngredientsToList(generatedRecipe)} className="flex-1 py-4 bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-white font-bold rounded-2xl hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors flex items-center justify-center gap-2">
                                <Icons.List className="w-4 h-4"/> Add to List
                            </button>
                            <button onClick={() => handleLogAsMeal(generatedRecipe)} className="flex-1 py-4 bg-emerald-500 text-white font-bold rounded-2xl hover:bg-emerald-400 transition-colors shadow-lg shadow-emerald-500/20 flex items-center justify-center gap-2">
                                <Icons.Check className="w-4 h-4"/> Log Meal
                            </button>
                        </div>
                   </div>
               </div>
           )}
        </div>
      )}

      {activeTab === 'list' && (
        <div className="animate-fade-in">
             <form onSubmit={addItemManual} className="relative mb-6 group">
                <input 
                    type="text" 
                    value={newItemText}
                    onChange={(e) => setNewItemText(e.target.value)}
                    placeholder="Add grocery item..."
                    className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl py-4 pl-5 pr-14 text-slate-900 dark:text-white focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 shadow-sm transition-all"
                />
                <button type="submit" className="absolute right-2 top-2 bottom-2 w-12 bg-emerald-500 rounded-xl text-white flex items-center justify-center hover:bg-emerald-400 transition-colors shadow-md"><Icons.Plus /></button>
             </form>

             <div className="space-y-3">
                 {shoppingList.length === 0 && (
                     <div className="text-center py-10 opacity-50">
                         <Icons.ShoppingBag className="w-12 h-12 mx-auto mb-2"/>
                         <p>List is empty</p>
                     </div>
                 )}
                 {shoppingList.map(item => (
                     <div key={item.id} className={`p-4 rounded-2xl flex items-center gap-4 transition-all duration-300 ${item.checked ? 'bg-slate-50 dark:bg-slate-900/30' : 'bg-white dark:bg-slate-900 border border-slate-100 dark:border-white/5 shadow-sm'}`}>
                         <button 
                            onClick={() => toggleItem(item.id)}
                            className={`w-6 h-6 rounded-lg border-2 flex items-center justify-center transition-all ${item.checked ? 'bg-emerald-500 border-emerald-500' : 'border-slate-300 dark:border-slate-600 hover:border-emerald-500'}`}
                         >
                             {item.checked && <Icons.Check className="w-4 h-4 text-white" />}
                         </button>
                         <span className={`flex-1 text-sm font-medium transition-colors ${item.checked ? 'text-slate-400 line-through decoration-slate-400' : 'text-slate-900 dark:text-white'}`}>{item.text}</span>
                         <button onClick={() => setShoppingList(prev => prev.filter(i => i.id !== item.id))} className="text-slate-300 hover:text-red-500 transition-colors px-2"><Icons.X /></button>
                     </div>
                 ))}
             </div>
        </div>
      )}
      
      {activeTab === 'favorites' && (
          <div className="animate-fade-in space-y-4">
              {savedRecipes.length === 0 ? (
                  <div className="text-center py-20 text-slate-400">
                      <Icons.Bookmark className="w-12 h-12 mx-auto mb-4 opacity-50"/>
                      <p>No saved recipes yet.</p>
                      <button onClick={() => setActiveTab('chef')} className="mt-4 text-emerald-500 font-bold text-sm">Create one now</button>
                  </div>
              ) : (
                  savedRecipes.map((recipe, i) => (
                      <div 
                        key={i} 
                        onClick={() => { 
                            setGeneratedRecipe(recipe); 
                            setRecipeImage(recipe.image || null); // Restore the image state
                            setActiveTab('chef'); 
                        }} 
                        className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-white/5 shadow-sm hover:shadow-md transition-all cursor-pointer overflow-hidden group"
                      >
                          {/* Render Image Thumbnail if available */}
                          <div className="relative h-32 w-full bg-slate-100 dark:bg-slate-800">
                                {recipe.image ? (
                                    <img src={recipe.image} className="w-full h-full object-cover" alt={recipe.recipeName} />
                                ) : (
                                    <div className="w-full h-full flex items-center justify-center text-slate-300 dark:text-slate-700">
                                        <Icons.ChefHat className="w-10 h-10" />
                                    </div>
                                )}
                                <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent"></div>
                                <div className="absolute bottom-3 left-4">
                                    <h3 className="font-bold text-white text-lg leading-tight">{recipe.recipeName}</h3>
                                </div>
                          </div>
                          
                          <div className="p-4">
                              <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2 mb-3">{recipe.description}</p>
                              <div className="flex gap-2">
                                  <span className="text-[10px] font-bold bg-slate-100 dark:bg-slate-800 px-2 py-1 rounded text-slate-600 dark:text-slate-300">{recipe.calories} kcal</span>
                                  <span className="text-[10px] font-bold bg-slate-100 dark:bg-slate-800 px-2 py-1 rounded text-slate-600 dark:text-slate-300">{recipe.prepTime}</span>
                              </div>
                          </div>
                      </div>
                  ))
              )}
          </div>
      )}
    </div>
  );
};

export default SmartKitchen;
