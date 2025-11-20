import { GoogleGenAI, Type } from "@google/genai";
import { ADASAnalysis, SafetyLevel } from "../types";

// Initialize Gemini Client
// NOTE: Process.env.API_KEY is injected by the environment.
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const MODEL_NAME = 'gemini-2.5-flash';

export const analyzeFrame = async (base64Image: string): Promise<ADASAnalysis> => {
  try {
    const response = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: 'image/jpeg',
              data: base64Image,
            },
          },
          {
            text: `You are an advanced AI for an Autonomous Driving Assistance System (ADAS). 
            Analyze this dashboard camera frame in real-time.
            Identify immediate hazards, detected objects (cars, pedestrians, signs), estimate the safety score (0-100, where 100 is perfectly safe), and provide a short, urgent action recommendation for the driver.
            Be concise.`,
          },
        ],
      },
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            hazards: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "List of potential hazards (e.g., 'Pedestrian crossing', 'Car braking ahead').",
            },
            objects: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "List of main detected objects.",
            },
            actionRecommendation: {
              type: Type.STRING,
              description: "Short, imperative command for the driver (e.g., 'Slow down', 'Maintain speed').",
            },
            safetyScore: {
              type: Type.NUMBER,
              description: "A score from 0 (extremely dangerous) to 100 (completely safe).",
            },
            environmentDescription: {
              type: Type.STRING,
              description: "Brief description of weather/road conditions.",
            },
            speedLimitEstimate: {
              type: Type.NUMBER,
              description: "Estimated speed limit if a sign is visible, or null.",
            },
          },
          required: ["hazards", "objects", "actionRecommendation", "safetyScore", "environmentDescription"],
        },
      },
    });

    const text = response.text;
    if (!text) {
      throw new Error("No response text from Gemini");
    }

    return JSON.parse(text) as ADASAnalysis;

  } catch (error) {
    console.error("Gemini Analysis Error:", error);
    // Return a safe fallback to prevent app crash
    return {
      hazards: [],
      objects: [],
      actionRecommendation: "System Error - Drive Carefully",
      safetyScore: 50,
      environmentDescription: "Analysis unavailable",
    };
  }
};