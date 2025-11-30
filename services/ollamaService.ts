import { Conversation } from '../types';

interface OllamaConfig {
  url: string;
  model: string;
}

export const testOllamaConnection = async (config: OllamaConfig): Promise<boolean> => {
  try {
    const endpoint = `${config.url.replace(/\/$/, '')}/api/tags`;
    const response = await fetch(endpoint);
    return response.ok;
  } catch (e) {
    console.error("Ollama Connection Test Failed:", e);
    return false;
  }
};

export const generateOllamaResponse = async (
  query: string,
  context: Conversation,
  config: OllamaConfig
): Promise<string> => {
  try {
    // Construct the endpoint. Usually http://localhost:11434/api/generate
    const endpoint = `${config.url.replace(/\/$/, '')}/api/generate`;

    const prompt = `
      System: You are an intelligent assistant inside a "Unified Memory" system.
      Task: The user is searching for: "${query}".
      Context: I have found a relevant conversation from the platform "${context.platform}" titled "${context.title}".
      
      Conversation Content:
      ${context.messages.map(m => `${m.role}: ${m.content}`).join('\n')}
      
      Instructions: Provide a concise, 2-3 sentence summary that answers the user's query based strictly on this context. 
      Do not hallucinate external facts.
    `;

    const payload = {
      model: config.model,
      prompt: prompt,
      stream: false
    };

    const response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
        throw new Error(`Ollama API Error: ${response.statusText}`);
    }

    const data = await response.json();
    return data.response || "No response generated.";

  } catch (error) {
    console.error("Ollama Service Error:", error);
    
    // Check if it's likely a CORS or Connection Refused error
    if (error instanceof TypeError && error.message.includes("Failed to fetch")) {
      return `Connection Failed. 
      
      1. Ensure Ollama is running.
      2. Ensure you have allowed browser requests by setting the environment variable:
         OLLAMA_ORIGINS="*"
         
      How to fix:
      - Mac: launchctl setenv OLLAMA_ORIGINS "*"
      - Windows: set OLLAMA_ORIGINS=*
      - Linux: systemctl edit ollama.service
      
      Then restart Ollama.`;
    }
    
    return `Error connecting to Local AI: ${(error as Error).message}`;
  }
};