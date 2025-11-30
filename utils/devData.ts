// Utility to seed localStorage with sample conversations for development
import { Conversation, Platform } from "../types";

export const SAMPLE_CONVERSATIONS: Conversation[] = [
  {
    id: "sample-1",
    platform: Platform.Gemini,
    title: "React Performance Optimization",
    snippet: "Analyzing the useMemo hook and re-rendering strategies...",
    lastActive: new Date(Date.now() - 1000 * 60 * 30).toISOString(), // 30 mins ago
    tags: ["coding", "react", "performance"],
    messages: [
      {
        role: "user",
        content: "Why is my React app slow?",
        timestamp: new Date(Date.now() - 1000 * 60 * 32).toISOString(),
      },
      {
        role: "assistant",
        content:
          "It could be due to unnecessary re-renders. Let's look at React.memo and useMemo to optimize your components.",
        timestamp: new Date(Date.now() - 1000 * 60 * 30).toISOString(),
      },
    ],
  },
  {
    id: "sample-2",
    platform: Platform.ChatGPT,
    title: "TypeScript Best Practices",
    snippet: "Discussing type safety and interface design patterns...",
    lastActive: new Date(Date.now() - 1000 * 60 * 60 * 2).toISOString(), // 2 hours ago
    tags: ["typescript", "coding"],
    messages: [
      {
        role: "user",
        content: "What are TypeScript best practices?",
        timestamp: new Date(Date.now() - 1000 * 60 * 60 * 2).toISOString(),
      },
      {
        role: "assistant",
        content:
          "Here are key TypeScript best practices: 1) Use strict mode, 2) Prefer interfaces over types for object shapes, 3) Avoid using any...",
        timestamp: new Date(Date.now() - 1000 * 60 * 60 * 2).toISOString(),
      },
    ],
  },
  {
    id: "sample-3",
    platform: Platform.Claude,
    title: "Chrome Extension Development",
    snippet: "Building a manifest v3 extension with React...",
    lastActive: new Date(Date.now() - 1000 * 60 * 60 * 5).toISOString(), // 5 hours ago
    tags: ["extension", "chrome", "react"],
    messages: [
      {
        role: "user",
        content: "How do I build a Chrome extension with React?",
        timestamp: new Date(Date.now() - 1000 * 60 * 60 * 5).toISOString(),
      },
      {
        role: "assistant",
        content:
          "To build a Chrome extension with React, you'll need to configure Vite or Webpack to output the correct format for manifest v3...",
        timestamp: new Date(Date.now() - 1000 * 60 * 60 * 5).toISOString(),
      },
    ],
  },
];

export function seedLocalStorage() {
  if (typeof localStorage !== "undefined") {
    const existing = localStorage.getItem("conversations");
    if (!existing) {
      localStorage.setItem(
        "conversations",
        JSON.stringify(SAMPLE_CONVERSATIONS)
      );
      console.log(
        "✅ Seeded localStorage with sample conversations for development"
      );
    }
  }
}

export function clearLocalStorage() {
  if (typeof localStorage !== "undefined") {
    localStorage.removeItem("conversations");
    console.log("🗑️ Cleared conversations from localStorage");
  }
}
