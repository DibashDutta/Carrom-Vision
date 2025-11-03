
import { GoogleGenAI, Type } from "@google/genai";
import type { GameState, AISuggestion } from '../types';

const API_KEY = process.env.API_KEY;

if (!API_KEY) {
  console.warn("Gemini API key not found. AI features will be disabled.");
}

const ai = new GoogleGenAI({ apiKey: API_KEY! });

const model = 'gemini-2.5-pro';

export const getShotSuggestion = async (gameState: GameState): Promise<AISuggestion | null> => {
  if (!API_KEY) return null;

  const prompt = `
    You are a professional Carrom player and expert strategist.
    Your task is to analyze the given Carrom board state and suggest the best possible shot to pocket a coin.

    The board is a square. Top-left corner is (0,0), bottom-right is (600,600).
    Pockets are at the four corners.
    A player can only shoot their own color coins (assume player is shooting white coins), or the queen if it can be covered.

    Here is the current board state in JSON format:
    ${JSON.stringify(gameState, null, 2)}

    Analyze the positions and suggest the best shot.
    - Prioritize pocketing a white coin.
    - If a good shot for a white coin is not available, consider a shot for the queen.
    - Consider simple rebounds off the edges.

    Respond ONLY with a JSON object that follows this schema. Do not add any other text or markdown formatting.
  `;

  try {
    const response = await ai.models.generateContent({
      model: model,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            targetCoin: {
              type: Type.OBJECT,
              properties: {
                x: { type: Type.NUMBER },
                y: { type: Type.NUMBER },
              },
              description: "The coordinates of the coin to target."
            },
            angle: {
              type: Type.NUMBER,
              description: "The ideal angle for the striker in degrees. 0 is straight up, 90 is right, 180 is down, 270 is left."
            },
            reasoning: {
              type: Type.STRING,
              description: "A brief explanation of why this is a good shot."
            }
          }
        }
      }
    });

    const jsonString = response.text.trim();
    const suggestion: AISuggestion = JSON.parse(jsonString);
    return suggestion;
  } catch (error) {
    console.error("Error getting shot suggestion from Gemini:", error);
    return null;
  }
};
