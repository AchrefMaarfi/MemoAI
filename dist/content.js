// Content script to extract conversation data from AI platforms

// Debounce function to avoid excessive saves
let saveTimeout = null;
const SAVE_DELAY = 2000;

// Listen for messages from popup/background
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === "extractConversation") {
    const conversation = extractConversation();
    sendResponse({ conversation });
  }
  return true;
});

// Detect platform from URL
function detectPlatform() {
  const hostname = window.location.hostname;
  if (hostname.includes("chatgpt.com")) return "ChatGPT";
  if (hostname.includes("gemini.google.com")) return "Gemini";
  if (hostname.includes("claude.ai")) return "Claude";
  if (hostname.includes("x.com")) return "Grok";
  return null;
}

// Extract conversation based on platform
function extractConversation() {
  const platform = detectPlatform();
  if (!platform) return null;

  let conversation = null;

  try {
    switch (platform) {
      case "ChatGPT":
        conversation = extractChatGPT();
        break;
      case "Gemini":
        conversation = extractGemini();
        break;
      case "Claude":
        conversation = extractClaude();
        break;
      case "Grok":
        conversation = extractGrok();
        break;
    }

    if (conversation) {
      conversation.platform = platform;
      conversation.lastActive = new Date().toISOString();
      conversation.id = generateId(platform, conversation.title);
    }
  } catch (error) {
    console.error("Error extracting conversation:", error);
  }

  return conversation;
}

// Generate consistent ID based on platform and title
function generateId(platform, title) {
  const str = `${platform}-${title}`;
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = (hash << 5) - hash + char;
    hash = hash & hash;
  }
  return `${platform.toLowerCase()}-${Math.abs(hash).toString(36)}`;
}

// ChatGPT extraction
function extractChatGPT() {
  const messages = [];
  const messageElements = document.querySelectorAll(
    "[data-message-author-role]"
  );

  messageElements.forEach((elem) => {
    const role = elem.getAttribute("data-message-author-role");
    const contentElem = elem.querySelector('.markdown, [class*="markdown"]');
    if (contentElem) {
      messages.push({
        role: role === "user" ? "user" : "assistant",
        content: contentElem.innerText.trim(),
        timestamp: new Date().toISOString(),
      });
    }
  });

  // Get title
  const titleElem = document.querySelector("title");
  let title = titleElem ? titleElem.textContent : "Untitled Conversation";
  if (title.includes("ChatGPT")) {
    title =
      title.replace("ChatGPT", "").replace("|", "").trim() ||
      "Untitled Conversation";
  }

  // Generate snippet from first message
  const snippet =
    messages.length > 0 ? messages[0].content.substring(0, 100) : "";

  return {
    title: title.substring(0, 100),
    snippet,
    messages,
    tags: ["chatgpt"],
  };
}

// Gemini extraction
function extractGemini() {
  const messages = [];

  // Try to find message containers
  const messageContainers = document.querySelectorAll(
    'message-content, [class*="message"]'
  );

  messageContainers.forEach((elem, idx) => {
    const text = elem.innerText?.trim();
    if (text && text.length > 0) {
      // Alternate between user and assistant based on position
      messages.push({
        role: idx % 2 === 0 ? "user" : "assistant",
        content: text,
        timestamp: new Date().toISOString(),
      });
    }
  });

  // If no messages found, try alternative selectors
  if (messages.length === 0) {
    const allText = document.querySelectorAll(
      '[class*="content"], [class*="text"]'
    );
    allText.forEach((elem, idx) => {
      const text = elem.innerText?.trim();
      if (text && text.length > 20 && text.length < 5000) {
        messages.push({
          role: idx % 2 === 0 ? "user" : "assistant",
          content: text,
          timestamp: new Date().toISOString(),
        });
      }
    });
  }

  const title =
    document.title.replace("Gemini", "").replace("Google", "").trim() ||
    "Gemini Conversation";
  const snippet =
    messages.length > 0 ? messages[0].content.substring(0, 100) : "";

  return {
    title: title.substring(0, 100),
    snippet,
    messages,
    tags: ["gemini"],
  };
}

// Claude extraction
function extractClaude() {
  const messages = [];

  // Claude uses specific data attributes
  const messageElements = document.querySelectorAll("[data-test-render-count]");

  messageElements.forEach((elem, idx) => {
    const text = elem.innerText?.trim();
    if (text && text.length > 0) {
      messages.push({
        role: idx % 2 === 0 ? "user" : "assistant",
        content: text,
        timestamp: new Date().toISOString(),
      });
    }
  });

  const title =
    document.title.replace("Claude", "").replace("|", "").trim() ||
    "Claude Conversation";
  const snippet =
    messages.length > 0 ? messages[0].content.substring(0, 100) : "";

  return {
    title: title.substring(0, 100),
    snippet,
    messages,
    tags: ["claude"],
  };
}

// Grok extraction (X.com)
function extractGrok() {
  const messages = [];

  // X/Grok uses article elements for tweets
  const messageElements = document.querySelectorAll(
    '[data-testid="messageEntry"]'
  );

  messageElements.forEach((elem, idx) => {
    const text = elem.innerText?.trim();
    if (text && text.length > 0) {
      messages.push({
        role: idx % 2 === 0 ? "user" : "assistant",
        content: text,
        timestamp: new Date().toISOString(),
      });
    }
  });

  const title = "Grok Conversation - " + new Date().toLocaleDateString();
  const snippet =
    messages.length > 0 ? messages[0].content.substring(0, 100) : "";

  return {
    title: title.substring(0, 100),
    snippet,
    messages,
    tags: ["grok"],
  };
}

// Save conversation to storage
function saveConversation(conversation) {
  if (
    !conversation ||
    !conversation.messages ||
    conversation.messages.length === 0
  ) {
    return;
  }

  chrome.storage.local.get(["conversations"], (result) => {
    const conversations = result.conversations || [];

    // Find existing conversation by ID or add new one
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
      console.log("Conversation saved:", conversation.title);
    });
  });
}

// Auto-detect and save conversations
function autoDetectAndSave() {
  clearTimeout(saveTimeout);
  saveTimeout = setTimeout(() => {
    const conversation = extractConversation();
    if (conversation && conversation.messages.length > 0) {
      saveConversation(conversation);
    }
  }, SAVE_DELAY);
}

// Observe DOM changes to detect new messages
const observer = new MutationObserver((mutations) => {
  autoDetectAndSave();
});

// Start observing after page load
if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", () => {
    observer.observe(document.body, {
      childList: true,
      subtree: true,
    });

    // Initial extraction
    setTimeout(autoDetectAndSave, 3000);
  });
} else {
  observer.observe(document.body, {
    childList: true,
    subtree: true,
  });

  // Initial extraction
  setTimeout(autoDetectAndSave, 3000);
}

console.log("LLM Conversation Tracker: Content script loaded");
