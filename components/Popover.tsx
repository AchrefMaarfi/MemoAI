import React, { useEffect, useRef, useState } from "react";
import { Icons } from "../constants";
import { generateSynthesizedAnswer } from "../services/geminiService";
import { generateOllamaResponse } from "../services/ollamaService";
import { AIConfig, Conversation, Platform } from "../types";

interface PopoverProps {
  onOpenDashboard: () => void;
  isOpen: boolean;
  aiConfig: AIConfig;
  isStandalone?: boolean;
}

const Popover: React.FC<PopoverProps> = ({
  onOpenDashboard,
  isOpen,
  aiConfig,
  isStandalone = false,
}) => {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<Conversation[]>([]);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [aiSummary, setAiSummary] = useState<string | null>(null);
  const [isThinking, setIsThinking] = useState(false);
  const [allConversations, setAllConversations] = useState<Conversation[]>([]);

  const inputRef = useRef<HTMLInputElement>(null);

  // Load conversations from storage
  useEffect(() => {
    if (
      typeof chrome !== "undefined" &&
      chrome.storage &&
      chrome.storage.local
    ) {
      chrome.storage.local.get(["conversations"], (result) => {
        const conversations = result.conversations || [];
        setAllConversations(conversations);
        if (!query) {
          setResults(conversations.slice(0, 5));
        }
      });

      const listener = (changes: any, areaName: string) => {
        if (areaName === "local" && changes.conversations) {
          const conversations = changes.conversations.newValue || [];
          setAllConversations(conversations);
          if (!query) {
            setResults(conversations.slice(0, 5));
          }
        }
      };
      chrome.storage.onChanged.addListener(listener);
      return () => chrome.storage.onChanged.removeListener(listener);
    }
  }, [query]);

  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 100);
      setResults(allConversations.slice(0, 5));
    }
  }, [isOpen, allConversations]);

  useEffect(() => {
    if (!query) {
      setResults(allConversations.slice(0, 5));
      setAiSummary(null);
      return;
    }

    // Smart search with relevance scoring
    const searchTerms = query.toLowerCase().split(/\s+/);

    const scored = allConversations.map((c) => {
      let score = 0;
      const titleLower = c.title.toLowerCase();
      const snippetLower = c.snippet.toLowerCase();
      const allText = [
        titleLower,
        snippetLower,
        ...c.messages.map((m) => m.content.toLowerCase()),
      ].join(" ");

      searchTerms.forEach((term) => {
        // Exact title match = highest score
        if (titleLower.includes(term)) score += 10;
        // Snippet match = medium score
        if (snippetLower.includes(term)) score += 5;
        // Message content match = lower score
        if (allText.includes(term)) score += 1;

        // Fuzzy matching for similar words
        const words = allText.split(/\s+/);
        words.forEach((word) => {
          if (word.startsWith(term) || term.startsWith(word)) score += 2;
        });
      });

      return { conversation: c, score };
    });

    const filtered = scored
      .filter((item) => item.score > 0)
      .sort((a, b) => b.score - a.score)
      .map((item) => item.conversation);

    setResults(filtered);
    setSelectedIndex(0);
    setAiSummary(null);
  }, [query, allConversations]);

  const handleSynthesize = async () => {
    if (results.length > 0) {
      setIsThinking(true);
      let answer = "";

      if (aiConfig.provider === "Ollama") {
        answer = await generateOllamaResponse(
          query,
          results[selectedIndex],
          aiConfig.ollama
        );
      } else {
        answer = await generateSynthesizedAnswer(query, results[selectedIndex]);
      }

      setAiSummary(answer);
      setIsThinking(false);
    }
  };

  // Keyboard navigation
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") {
      setSelectedIndex((prev) => (prev + 1) % results.length);
      setAiSummary(null);
    } else if (e.key === "ArrowUp") {
      setSelectedIndex((prev) => (prev - 1 + results.length) % results.length);
      setAiSummary(null);
    } else if (e.key === "Enter") {
      handleSynthesize();
    }
  };

  if (!isOpen) return null;

  const containerClasses = isStandalone
    ? "w-full h-full bg-[#1e293b] flex flex-col"
    : "fixed inset-0 z-50 flex items-start justify-center pt-[15vh] bg-black/50 backdrop-blur-sm";

  const innerClasses = isStandalone
    ? "flex-1 flex flex-col overflow-hidden"
    : "w-full max-w-xl overflow-hidden bg-[#1e293b] rounded-xl shadow-2xl border border-white/10 flex flex-col max-h-[60vh] animate-in fade-in zoom-in-95 duration-200";

  return (
    <div className={containerClasses}>
      <div className={innerClasses}>
        {/* Search Input */}
        <div className="flex items-center px-3 py-3 border-b border-white/10 gap-2">
          <Icons.Search />
          <input
            ref={inputRef}
            type="text"
            className="flex-1 px-2 text-base bg-transparent border-none outline-none text-white placeholder-secondary min-w-0"
            placeholder="Ask your memory..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={handleKeyDown}
          />
          <div className="flex items-center gap-1 flex-shrink-0">
            <div className="flex items-center gap-1 px-2 py-1 text-[10px] bg-white/5 rounded border border-white/5 text-gray-400">
              {aiConfig.provider === "Gemini" ? (
                <Icons.Gemini />
              ) : (
                <Icons.Local />
              )}
              <span className="hidden xs:inline">
                {aiConfig.provider === "Gemini"
                  ? "Gemini"
                  : aiConfig.ollama.model}
              </span>
            </div>
            <button
              onClick={onOpenDashboard}
              className="p-1.5 hover:bg-white/5 rounded text-gray-400 hover:text-white transition-colors flex-shrink-0"
              title="Open Dashboard"
            >
              <Icons.Maximize />
            </button>
          </div>
        </div>

        {/* AI Answer Section */}
        {isThinking ? (
          <div className="p-4 bg-indigo-500/10 border-b border-white/5 animate-pulse">
            <div className="flex items-center gap-2 text-indigo-400 text-sm font-medium">
              <Icons.Sparkles />
              <span>
                Synthesizing context using{" "}
                {aiConfig.provider === "Gemini"
                  ? "Gemini 2.5"
                  : aiConfig.ollama.model}
                ...
              </span>
            </div>
          </div>
        ) : (
          aiSummary && (
            <div className="p-4 bg-indigo-500/10 border-b border-white/5">
              <div className="flex items-start gap-3">
                <div className="mt-1 text-indigo-400">
                  <Icons.Sparkles />
                </div>
                <div>
                  <p className="text-sm text-gray-200 leading-relaxed">
                    {aiSummary}
                  </p>
                  <p className="mt-1 text-xs text-indigo-300">
                    Context: {results[selectedIndex]?.title}
                  </p>
                </div>
              </div>
            </div>
          )
        )}

        {/* Results List */}
        <div className="flex-1 overflow-y-auto py-2">
          {results.length === 0 ? (
            <div className="py-8 text-center">
              <div className="mb-4 opacity-30 flex justify-center">
                <Icons.Search />
              </div>
              <p className="text-secondary text-sm mb-2">
                {allConversations.length === 0
                  ? "No conversations captured yet"
                  : "No matching conversations"}
              </p>
              {allConversations.length === 0 && (
                <p className="text-xs text-gray-600 px-4">
                  Start conversations on ChatGPT, Claude, Gemini, or Grok to see
                  them here
                </p>
              )}
            </div>
          ) : (
            results.map((item, idx) => (
              <div
                key={item.id}
                className={`flex items-start gap-3 px-4 py-3 mx-2 rounded-lg cursor-pointer transition-colors ${
                  idx === selectedIndex
                    ? "bg-indigo-500 text-white"
                    : "text-gray-300 hover:bg-white/5"
                }`}
                onClick={() => {
                  setSelectedIndex(idx);
                  handleSynthesize();
                }}
              >
                <div
                  className={`mt-1 ${
                    idx === selectedIndex ? "text-white" : "text-gray-500"
                  }`}
                >
                  {item.platform === Platform.Gemini && <Icons.Gemini />}
                  {item.platform === Platform.ChatGPT && <Icons.ChatGPT />}
                  {item.platform === Platform.Claude && <Icons.Claude />}
                  {item.platform === Platform.Grok && <Icons.Grok />}
                  {item.platform === Platform.Local && <Icons.Local />}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex justify-between">
                    <h4 className="font-medium truncate">{item.title}</h4>
                    <span
                      className={`text-xs ${
                        idx === selectedIndex
                          ? "text-indigo-200"
                          : "text-gray-500"
                      }`}
                    >
                      {new Date(item.lastActive).toLocaleDateString()}
                    </span>
                  </div>
                  <p
                    className={`text-sm truncate ${
                      idx === selectedIndex
                        ? "text-indigo-100"
                        : "text-gray-500"
                    }`}
                  >
                    {item.snippet}
                  </p>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer */}
        <div className="px-4 py-2 bg-black/20 text-[10px] text-gray-500 flex justify-between">
          <span>Use arrows to navigate</span>
          <span>
            llms-convos {aiConfig.provider === "Gemini" ? "Cloud" : "Local"}{" "}
            Mode
          </span>
        </div>
      </div>
    </div>
  );
};

export default Popover;
