
import { GoogleGenAI, Type } from "@google/genai";
import { AIParseResult } from "../types";

// Initialize Gemini API client using process.env.API_KEY directly as per guidelines
// Fix: Removed the fallback empty string to adhere strictly to initialization rules
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

// Helper to check if API key is present
export const hasApiKey = (): boolean => !!process.env.API_KEY;

/**
 * Parses natural language input into structured transaction data.
 * Uses gemini-3-flash-preview for efficient text parsing.
 */
export const parseTransactionInput = async (input: string, availableTypes: string[]): Promise<AIParseResult | null> => {
  if (!process.env.API_KEY) {
    console.warn("Gemini API Key is missing");
    return null;
  }

  try {
    const typesString = availableTypes.join(", ");
    
    const response = await ai.models.generateContent({
      // Use gemini-3-flash-preview for basic text processing tasks
      model: 'gemini-3-flash-preview',
      contents: `Extract transaction details from this text: "${input}". 
      Classify the type into one of these categories: [${typesString}].
      If it doesn't fit perfectly, choose the closest one or "Other".`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            amount: { type: Type.NUMBER, description: "The monetary value." },
            recipient: { type: Type.STRING, description: "Who received the money." },
            description: { type: Type.STRING, description: "A brief summary." },
            type: { 
              type: Type.STRING, 
              description: "The category of the transaction from the provided list." 
            }
          }
        }
      }
    });

    // The text property is a getter that returns the extracted string output
    const jsonStr = response.text;
    if (!jsonStr) return null;
    
    return JSON.parse(jsonStr) as AIParseResult;
  } catch (error) {
    console.error("Gemini Parse Error:", error);
    return null;
  }
};
