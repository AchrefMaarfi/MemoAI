// Background service worker for LLM Conversation Tracker

// Initialize storage on install
chrome.runtime.onInstalled.addListener(() => {
  console.log("LLM Conversation Tracker installed");

  // Initialize storage with empty conversations array
  chrome.storage.local.get(["conversations"], (result) => {
    if (!result.conversations) {
      chrome.storage.local.set({ conversations: [] });
    }
  });
});

// Listen for messages from content scripts and popup
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === "getConversations") {
    chrome.storage.local.get(["conversations"], (result) => {
      sendResponse({ conversations: result.conversations || [] });
    });
    return true; // Keep channel open for async response
  }

  if (request.action === "saveConversation") {
    const conversation = request.conversation;

    chrome.storage.local.get(["conversations"], (result) => {
      const conversations = result.conversations || [];

      // Find existing conversation by ID
      const existingIndex = conversations.findIndex(
        (c) => c.id === conversation.id
      );

      if (existingIndex >= 0) {
        conversations[existingIndex] = conversation;
      } else {
        conversations.unshift(conversation);
      }

      // Keep only last 100 conversations
      const trimmedConversations = conversations.slice(0, 100);

      chrome.storage.local.set({ conversations: trimmedConversations }, () => {
        sendResponse({ success: true });
      });
    });

    return true; // Keep channel open for async response
  }

  if (request.action === "deleteConversation") {
    chrome.storage.local.get(["conversations"], (result) => {
      const conversations = result.conversations || [];
      const filtered = conversations.filter((c) => c.id !== request.id);

      chrome.storage.local.set({ conversations: filtered }, () => {
        sendResponse({ success: true });
      });
    });

    return true;
  }

  if (request.action === "clearAll") {
    chrome.storage.local.set({ conversations: [] }, () => {
      sendResponse({ success: true });
    });

    return true;
  }
});

// Optional: Listen for tab updates to track active conversations
chrome.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
  if (changeInfo.status === "complete" && tab.url) {
    const supportedDomains = [
      "chatgpt.com",
      "gemini.google.com",
      "claude.ai",
      "x.com",
    ];
    const isSupported = supportedDomains.some((domain) =>
      tab.url.includes(domain)
    );

    if (isSupported) {
      // Inject content script if needed
      chrome.scripting
        .executeScript({
          target: { tabId: tabId },
          files: ["content.js"],
        })
        .catch((err) => {
          // Script might already be injected
          console.log("Content script already loaded or error:", err);
        });
    }
  }
});

console.log("LLM Conversation Tracker: Background service worker ready");
