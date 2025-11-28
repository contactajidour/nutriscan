
import { GoogleGenAI, Type, Schema } from "@google/genai";
import { FoodAnalysis, UserProfile, DietPlan, FoodLogEntry, Recipe } from "../types";
import { MODEL_NAME } from "../constants";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const analysisSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    foodName: {
      type: Type.STRING,
      description: "The name of the identified food dish.",
    },
    description: {
      type: Type.STRING,
      description: "A short, appetizing description of the food (max 2 sentences).",
    },
    calories: {
      type: Type.INTEGER,
      description: "Estimated total calories for the serving shown.",
    },
    macros: {
      type: Type.OBJECT,
      properties: {
        protein: { type: Type.INTEGER, description: "Protein in grams" },
        carbs: { type: Type.INTEGER, description: "Carbohydrates in grams" },
        fat: { type: Type.INTEGER, description: "Fat in grams" },
      },
      required: ["protein", "carbs", "fat"],
    },
    healthScore: {
      type: Type.INTEGER,
      description: "A health score from 0 (unhealthy) to 100 (very healthy) based on nutritional density and balance.",
    },
    ingredients: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: "List of primary ingredients visible or inferred.",
    },
    dietaryTags: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: "Tags like 'High Protein', 'Vegan', 'Keto-Friendly', 'Gluten-Free', 'High Sugar', etc.",
    },
    recommendation: {
      type: Type.STRING,
      description: "A one-sentence actionable health tip regarding this food.",
    },
  },
  required: [
    "foodName",
    "description",
    "calories",
    "macros",
    "healthScore",
    "ingredients",
    "dietaryTags",
    "recommendation",
  ],
};

const dietPlanSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    dailyCalories: { type: Type.INTEGER },
    macros: {
      type: Type.OBJECT,
      properties: {
        protein: { type: Type.INTEGER },
        carbs: { type: Type.INTEGER },
        fat: { type: Type.INTEGER },
      },
      required: ["protein", "carbs", "fat"],
    },
    advice: { type: Type.STRING, description: "Motivational advice and brief strategy description." },
  },
  required: ["dailyCalories", "macros", "advice"],
};

const recipeSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    recipeName: { type: Type.STRING },
    description: { type: Type.STRING },
    prepTime: { type: Type.STRING, description: "e.g. '15 mins'" },
    calories: { type: Type.INTEGER },
    macros: {
      type: Type.OBJECT,
      properties: {
        protein: { type: Type.INTEGER },
        carbs: { type: Type.INTEGER },
        fat: { type: Type.INTEGER },
      },
      required: ["protein", "carbs", "fat"],
    },
    ingredients: { 
      type: Type.ARRAY, 
      items: { type: Type.STRING }, 
      description: "List of ingredients with approximate quantities." 
    },
    instructions: { 
      type: Type.ARRAY, 
      items: { type: Type.STRING }, 
      description: "Step by step cooking instructions." 
    },
  },
  required: ["recipeName", "description", "prepTime", "calories", "macros", "ingredients", "instructions"]
}

export const analyzeFoodImage = async (base64Image: string): Promise<FoodAnalysis> => {
  try {
    // Remove data URL prefix if present to get raw base64
    const cleanBase64 = base64Image.replace(/^data:image\/(png|jpeg|jpg|webp);base64,/, "");

    const response = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: {
        parts: [
          {
            inlineData: {
              data: cleanBase64,
              mimeType: "image/jpeg", // Assuming JPEG for simplicity from canvas/camera
            },
          },
          {
            text: "Analyze this image of food. Identify the dish and estimate its nutritional content accurately.",
          },
        ],
      },
      config: {
        responseMimeType: "application/json",
        responseSchema: analysisSchema,
        temperature: 0.2, // Low temperature for factual/analytical output
      },
    });

    if (response.text) {
      return JSON.parse(response.text) as FoodAnalysis;
    } else {
      throw new Error("No data returned from AI.");
    }
  } catch (error) {
    console.error("Gemini Analysis Error:", error);
    throw error;
  }
};

export const analyzeFoodText = async (description: string): Promise<FoodAnalysis> => {
    try {
      const prompt = `
        Analyze this text description of a meal: "${description}".
        Estimate the nutritional content as if you were analyzing a real dish.
        Return the same JSON structure as an image analysis.
        Be scientific but realistic with portion sizes if not specified.
      `;
  
      const response = await ai.models.generateContent({
        model: MODEL_NAME,
        contents: { parts: [{ text: prompt }] },
        config: {
          responseMimeType: "application/json",
          responseSchema: analysisSchema,
        },
      });
  
      if (response.text) {
        return JSON.parse(response.text) as FoodAnalysis;
      } else {
        throw new Error("No data returned from AI.");
      }
    } catch (error) {
      console.error("Gemini Text Analysis Error:", error);
      throw error;
    }
  };

export const calculateDietPlan = async (profile: UserProfile): Promise<DietPlan> => {
  try {
    const prompt = `
      Calculate the optimal daily calories and macronutrient breakdown for a user with these stats:
      Name: ${profile.name}
      Age: ${profile.age}
      Gender: ${profile.gender}
      Height: ${profile.height} cm
      Current Weight: ${profile.weight} kg
      Target Weight: ${profile.targetWeight} kg
      Activity Level: ${profile.activityLevel}
      Dietary Preferences: ${profile.dietaryPreferences}
      
      Determine if they need to lose, maintain, or gain weight based on current vs target weight.
      Return the daily calories, protein (g), carbs (g), fat (g), and a short motivating advice string customized to their goal and diet.
    `;

    const response = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: { parts: [{ text: prompt }] },
      config: {
        responseMimeType: "application/json",
        responseSchema: dietPlanSchema,
      },
    });

    if (response.text) {
      return JSON.parse(response.text) as DietPlan;
    } else {
      throw new Error("No data returned from AI.");
    }
  } catch (error) {
    console.error("Gemini Diet Plan Error:", error);
    throw error;
  }
};

export interface ChatMessage {
  role: 'user' | 'model';
  text: string;
}

export const chatWithCoach = async (
  message: string, 
  history: ChatMessage[], 
  profile: UserProfile,
  logs: FoodLogEntry[]
): Promise<string> => {
  try {
    // 1. Construct System Context
    const todayStr = new Date().toISOString().split('T')[0];
    const todaysLogs = logs.filter(l => new Date(l.timestamp).toISOString().split('T')[0] === todayStr);
    
    const context = `
      You are a professional, encouraging Nutrition Coach AI.
      User Profile: ${profile.name}, ${profile.age}y, ${profile.weight}kg. Goal: ${profile.targetWeight}kg. Diet: ${profile.dietaryPreferences}.
      
      Today's Meals Logged:
      ${todaysLogs.map(l => `- ${l.foodName} (${l.calories}kcal)`).join('\n') || "None yet."}
      
      Answer the user's question briefly and helpfully. If they ask what to eat, suggest foods fitting their diet/macros.
    `;

    // 2. Format History for Gemini
    const contents = [
      { role: 'user', parts: [{ text: context }] }, // Pre-inject context
      { role: 'model', parts: [{ text: "Understood. I'm ready to help you reach your goals." }] },
      ...history.map(msg => ({
        role: msg.role,
        parts: [{ text: msg.text }]
      })),
      { role: 'user', parts: [{ text: message }] }
    ];

    const response = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: contents,
    });

    return response.text || "I couldn't process that.";
  } catch (error) {
    console.error("Coach Chat Error:", error);
    return "I'm having trouble connecting to the server. Try again in a moment.";
  }
};

export const generateRecipe = async (promptInput: string, profile: UserProfile): Promise<Recipe> => {
  try {
    const prompt = `
      Create a healthy, delicious recipe based on this input: "${promptInput}".
      Consider the user's diet: ${profile.dietaryPreferences}.
      Return a JSON with recipe name, description, estimated calories/macros, ingredients list, and instructions.
    `;

    const response = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: { parts: [{ text: prompt }] },
      config: {
        responseMimeType: "application/json",
        responseSchema: recipeSchema,
      },
    });

    if (response.text) {
      return JSON.parse(response.text) as Recipe;
    } else {
      throw new Error("No data returned from AI.");
    }
  } catch (error) {
    console.error("Recipe Gen Error:", error);
    throw error;
  }
};

export const generateRecipeImage = async (recipeName: string, description: string): Promise<string> => {
  try {
    // Optimization: Use a descriptive noun-phrase prompt to avoid chatty text responses.
    const prompt = `Professional food photography of ${recipeName}. ${description}. Studio lighting, 4k resolution, appetizing, macro shot.`;
    
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: { parts: [{ text: prompt }] },
      config: {
        imageConfig: {
            aspectRatio: "16:9",
        }
      }
    });
    
    // Iterate through all parts to find the image
    if (response.candidates?.[0]?.content?.parts) {
      for (const part of response.candidates[0].content.parts) {
        if (part.inlineData) {
          const mimeType = part.inlineData.mimeType || 'image/png';
          return `data:${mimeType};base64,${part.inlineData.data}`;
        }
      }
    }
    
    // If no image part found, check for text to log the reason
    const textPart = response.candidates?.[0]?.content?.parts?.find(p => p.text)?.text;
    if (textPart) {
        console.warn("Model returned text instead of image:", textPart);
        // We don't throw here immediately, let it fall through to generic error
    }

    throw new Error("No image data found in response. The model may have refused the request or returned text only.");
  } catch (error) {
    console.error("Image Gen Error:", error);
    throw error;
  }
};
