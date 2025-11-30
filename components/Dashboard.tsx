import React, { useEffect, useState } from "react";
import { Icons } from "../constants";
import { AIConfig, Conversation, Platform } from "../types";
import ConversationView from "./ConversationView";
import SettingsModal from "./SettingsModal";

interface DashboardProps {
  onOpenPopover: () => void;
  aiConfig: AIConfig;
  onUpdateAiConfig: (config: AIConfig) => void;
}

const Dashboard: React.FC<DashboardProps> = ({
  onOpenPopover,
  aiConfig,
  onUpdateAiConfig,
}) => {
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [filter, setFilter] = useState<Platform | "All">("All");
  const [search, setSearch] = useState("");
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);

  // Load conversations from chrome.storage or localStorage
  useEffect(() => {
    loadConversations();

    // Listen for storage changes in extension mode
    if (
      typeof chrome !== "undefined" &&
      chrome.storage &&
      chrome.storage.onChanged
    ) {
      const handleStorageChange = (changes: any, areaName: string) => {
        if (areaName === "local" && changes.conversations) {
          setConversations(changes.conversations.newValue || []);
        }
      };

      chrome.storage.onChanged.addListener(handleStorageChange);

      return () => {
        chrome.storage.onChanged.removeListener(handleStorageChange);
      };
    }
  }, []);

  const loadConversations = () => {
    if (
      typeof chrome !== "undefined" &&
      chrome.storage &&
      chrome.storage.local
    ) {
      // Extension mode: use chrome.storage
      chrome.storage.local.get(["conversations"], (result) => {
        const loadedConversations = result.conversations || [];
        setConversations(loadedConversations);
        if (loadedConversations.length > 0 && !selectedId) {
          setSelectedId(loadedConversations[0].id);
        }
      });
    } else {
      // Dev mode: use localStorage
      const stored = localStorage.getItem("conversations");
      if (stored) {
        try {
          const conversations = JSON.parse(stored);
          setConversations(conversations);
          if (conversations.length > 0 && !selectedId) {
            setSelectedId(conversations[0].id);
          }
        } catch (e) {
          console.error("Failed to parse conversations:", e);
          setConversations([]);
        }
      } else {
        setConversations([]);
      }
    }
  };

  const filteredConversations = conversations.filter((c) => {
    const matchesPlatform = filter === "All" || c.platform === filter;
    const matchesSearch =
      c.title.toLowerCase().includes(search.toLowerCase()) ||
      c.snippet.toLowerCase().includes(search.toLowerCase());
    return matchesPlatform && matchesSearch;
  });

  const selectedConversation =
    conversations.find((c) => c.id === selectedId) || null;

  return (
    <div className="flex h-screen bg-background text-gray-100 overflow-hidden">
      {/* Sidebar Navigation */}
      <div className="w-16 flex flex-col items-center py-6 border-r border-white/5 bg-surface/50">
        <div className="w-8 h-8 bg-indigo-500 rounded-lg flex items-center justify-center mb-8 shadow-lg shadow-indigo-500/20">
          <span className="font-bold text-white text-lg">U</span>
        </div>

        <div className="flex flex-col gap-6 w-full">
          <button
            onClick={onOpenPopover}
            className="w-10 h-10 mx-auto flex items-center justify-center rounded-xl bg-white/5 text-gray-400 hover:text-white hover:bg-indigo-500 transition-all group relative"
          >
            <Icons.Search />
            <span className="absolute left-14 bg-gray-900 px-2 py-1 rounded text-xs opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap border border-white/10">
              Quick Search
            </span>
          </button>
          <button className="w-10 h-10 mx-auto flex items-center justify-center rounded-xl bg-indigo-500/20 text-indigo-400 border border-indigo-500/50">
            <Icons.Archive />
          </button>
          <button
            onClick={() => setIsSettingsOpen(true)}
            className="w-10 h-10 mx-auto flex items-center justify-center rounded-xl hover:bg-white/5 text-gray-400 hover:text-white transition-all"
          >
            <Icons.Settings />
          </button>
        </div>

        <div className="mt-auto mb-4">
          <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-purple-500 to-orange-500 opacity-80"></div>
        </div>
      </div>

      {/* List Column */}
      <div className="w-80 flex flex-col border-r border-white/5 bg-surface/30">
        <div className="p-4 border-b border-white/5">
          <h1 className="text-lg font-bold mb-4">Library</h1>

          {/* Search */}
          <div className="relative mb-4">
            <input
              type="text"
              placeholder="Filter conversations..."
              className="w-full bg-black/20 border border-white/10 rounded-lg py-2 px-3 text-sm focus:outline-none focus:border-indigo-500 transition-colors"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          {/* Platform Filters */}
          <div className="flex gap-2 overflow-x-auto pb-2 no-scrollbar">
            {[
              "All",
              Platform.Gemini,
              Platform.ChatGPT,
              Platform.Grok,
              Platform.Local,
            ].map((p) => (
              <button
                key={p}
                onClick={() => setFilter(p as any)}
                className={`px-3 py-1 text-xs rounded-full whitespace-nowrap border transition-all ${
                  filter === p
                    ? "bg-white text-black border-white"
                    : "bg-transparent text-gray-400 border-white/10 hover:border-white/30"
                }`}
              >
                {p}
              </button>
            ))}
          </div>
        </div>

        <div className="flex-1 overflow-y-auto">
          {filteredConversations.map((conv) => (
            <div
              key={conv.id}
              onClick={() => setSelectedId(conv.id)}
              className={`p-4 border-b border-white/5 cursor-pointer hover:bg-white/5 transition-colors ${
                selectedId === conv.id
                  ? "bg-white/5 border-l-2 border-l-indigo-500"
                  : "border-l-2 border-l-transparent"
              }`}
            >
              <div className="flex justify-between items-start mb-1">
                <div className="flex items-center gap-2">
                  {conv.platform === Platform.Gemini && <Icons.Gemini />}
                  {conv.platform === Platform.ChatGPT && <Icons.ChatGPT />}
                  {conv.platform === Platform.Grok && <Icons.Grok />}
                  {conv.platform === Platform.Local && <Icons.Local />}
                  <span className="text-xs text-gray-400 font-mono uppercase">
                    {conv.platform}
                  </span>
                </div>
                <span className="text-[10px] text-gray-600">
                  {new Date(conv.lastActive).toLocaleDateString()}
                </span>
              </div>
              <h3
                className={`text-sm font-medium truncate mb-1 ${
                  selectedId === conv.id ? "text-white" : "text-gray-300"
                }`}
              >
                {conv.title}
              </h3>
              <p className="text-xs text-gray-500 truncate">{conv.snippet}</p>
            </div>
          ))}
          {filteredConversations.length === 0 && (
            <div className="p-8 text-center text-sm text-gray-600">
              No results found.
            </div>
          )}
        </div>
      </div>

      {/* Main Content (Detail View) */}
      <div className="flex-1 bg-background relative">
        <ConversationView conversation={selectedConversation} />
      </div>

      {/* Settings Modal */}
      <SettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        config={aiConfig}
        onSave={onUpdateAiConfig}
      />
    </div>
  );
};

export default Dashboard;
