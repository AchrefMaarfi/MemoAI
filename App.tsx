import React, { useEffect, useState } from "react";
import Dashboard from "./components/Dashboard";
import Popover from "./components/Popover";
import { AIConfig, ViewMode } from "./types";
import { seedLocalStorage } from "./utils/devData";

const App: React.FC = () => {
  // Seed sample data in dev mode
  useEffect(() => {
    if (
      typeof chrome === "undefined" ||
      !chrome.runtime ||
      !chrome.runtime.id
    ) {
      seedLocalStorage();
    }
  }, []);

  // State to simulate switching between the "Popup" extension view and the "Dashboard" tab view
  const [viewMode, setViewMode] = useState<ViewMode>(ViewMode.Dashboard);
  const [isPopoverOpen, setIsPopoverOpen] = useState(false);

  // Lifted AI Configuration State
  const [aiConfig, setAiConfig] = useState<AIConfig>({
    provider: "Gemini", // Default to Cloud
    ollama: {
      url: "http://127.0.0.1:11434", // Use IP to avoid localhost resolution quirks
      model: "llama3.2", // Default to 3.2 (3B) for speed/quality balance in a popover
    },
  });

  // Handlers
  const openPopover = () => setIsPopoverOpen(true);
  const closePopover = () => setIsPopoverOpen(false);
  const switchToDashboard = () => {
    setIsPopoverOpen(false);
    setViewMode(ViewMode.Dashboard);
  };

  return (
    <div className="font-sans antialiased text-slate-100 bg-[#0f172a] h-screen w-screen relative">
      {/* 
           We render Dashboard always to act as the "Background Page", 
           and overlay the Popover when requested 
        */}
      <Dashboard
        onOpenPopover={openPopover}
        aiConfig={aiConfig}
        onUpdateAiConfig={setAiConfig}
      />

      {/* The Popover acts as a modal here */}
      <Popover
        isOpen={isPopoverOpen}
        onOpenDashboard={switchToDashboard}
        aiConfig={aiConfig}
      />

      {/* Overlay click to close popover */}
      {isPopoverOpen && (
        <div
          className="fixed inset-0 z-40 bg-transparent"
          onClick={closePopover}
        ></div>
      )}
    </div>
  );
};

export default App;
