import { GenerateContentResponse, GoogleGenAI } from "@google/genai";
import { Conversation } from "../types";

// Initialize the client. In a real browser extension, this would likely be proxied
// or the key would be user-provided in settings.
const ai = new GoogleGenAI({
  apiKey:
    process.env.GEMINI_API_KEY || "AIzaSyBh7q5FWrFkch8xAc_DVb7422OiGcRMJlE",
});

export const generateSynthesizedAnswer = async (
  query: string,
  context: Conversation
): Promise<string> => {
  try {
    const model = "gemini-2.5-flash";

    const prompt = `
      You are an intelligent assistant inside a "Unified Memory" system.
      The user is searching for: "${query}".
      
      I have found a relevant conversation from the platform "${
        context.platform
      }" titled "${context.title}".
      
      Here is the conversation content:
      ${context.messages.map((m) => `${m.role}: ${m.content}`).join("\n")}
      
      Please provide a concise, 2-3 sentence summary that answers the user's query based strictly on this context. 
      Do not hallucinate external facts. If the answer isn't in the context, say "The context mentions..."
    `;

    const response: GenerateContentResponse = await ai.models.generateContent({
      model: model,
      contents: prompt,
      config: {
        maxOutputTokens: 200,
        temperature: 0.3,
      },
    });

    return response.text || "Could not generate summary.";
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "Error connecting to intelligence layer.";
  }
};
