export enum Platform {
  Gemini = 'Gemini',
  ChatGPT = 'ChatGPT',
  Grok = 'Grok',
  Claude = 'Claude',
  Local = 'Local (Ollama)',
}

export interface Message {
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: string;
}

export interface Conversation {
  id: string;
  platform: Platform;
  title: string;
  snippet: string;
  lastActive: string; // ISO Date string
  tags: string[];
  messages: Message[];
}

export interface SearchResult {
  conversation: Conversation;
  relevanceScore: number;
  matchContext?: string;
}

export enum ViewMode {
  Dashboard = 'Dashboard',
  Popover = 'Popover',
}

export type AIProvider = 'Gemini' | 'Ollama';

export interface AIConfig {
  provider: AIProvider;
  ollama: {
    url: string;
    model: string;
  };
}