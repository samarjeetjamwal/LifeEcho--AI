
import { GoogleGenAI, Type } from "@google/genai";
import { Reflection } from "../types.ts";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const REFLECTION_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    summary: {
      type: Type.STRING,
      description: "A concise 2-3 sentence summary of the themes in the journal entry.",
    },
    lessons: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: "3 to 5 key life lessons extracted from the content.",
    },
    messageToYoungerSelf: {
      type: Type.STRING,
      description: "A thoughtful, empathetic paragraph as if spoken to your 20-year-old self.",
    },
    gratitudePrompt: {
      type: Type.STRING,
      description: "A positive reframe or a specific gratitude prompt based on the entry.",
    },
  },
  required: ["summary", "lessons", "messageToYoungerSelf", "gratitudePrompt"],
};

export const generateReflection = async (entry: string): Promise<Reflection> => {
  if (!process.env.API_KEY) {
    throw new Error("API Key not found in environment.");
  }

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: [{ 
      parts: [{ 
        text: `You are a wise, empathetic life coach. Reflect on this journal entry and provide a summary, life lessons, a message to the user's younger self, and a gratitude prompt. 
        
        Journal Entry:
        "${entry}"` 
      }] 
    }],
    config: {
      responseMimeType: "application/json",
      responseSchema: REFLECTION_SCHEMA,
    },
  });

  const text = response.text;
  if (!text) throw new Error("No response from AI");
  
  return JSON.parse(text) as Reflection;
};
