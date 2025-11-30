// Popup script for extension icon popup

document.addEventListener("DOMContentLoaded", () => {
  loadStats();
  loadRecentConversations();

  // Open dashboard button
  document.getElementById("openDashboard").addEventListener("click", () => {
    chrome.tabs.create({ url: chrome.runtime.getURL("index.html") });
  });

  // Capture now button
  document.getElementById("captureNow").addEventListener("click", () => {
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      if (tabs[0]) {
        chrome.tabs.sendMessage(
          tabs[0].id,
          { action: "extractConversation" },
          (response) => {
            if (response && response.conversation) {
              chrome.runtime.sendMessage(
                {
                  action: "saveConversation",
                  conversation: response.conversation,
                },
                () => {
                  alert("Conversation captured!");
                  loadStats();
                  loadRecentConversations();
                }
              );
            } else {
              alert(
                "No conversation detected on this page. Make sure you're on ChatGPT, Gemini, Claude, or Grok."
              );
            }
          }
        );
      }
    });
  });
});

function loadStats() {
  chrome.runtime.sendMessage({ action: "getConversations" }, (response) => {
    if (response && response.conversations) {
      const conversations = response.conversations;
      const total = conversations.length;

      // Count today's conversations
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const todayCount = conversations.filter((c) => {
        const convDate = new Date(c.lastActive);
        convDate.setHours(0, 0, 0, 0);
        return convDate.getTime() === today.getTime();
      }).length;

      document.getElementById("totalCount").textContent = total;
      document.getElementById("todayCount").textContent = todayCount;
    }
  });
}

function loadRecentConversations() {
  chrome.runtime.sendMessage({ action: "getConversations" }, (response) => {
    if (response && response.conversations) {
      const conversations = response.conversations.slice(0, 5);
      const listElement = document.getElementById("recentList");

      if (conversations.length === 0) {
        listElement.innerHTML =
          '<div style="text-align: center; padding: 20px; color: #64748b;">No conversations yet. Visit ChatGPT, Gemini, Claude, or Grok!</div>';
        return;
      }

      listElement.innerHTML = conversations
        .map(
          (conv) => `
        <div class="recent-item" data-id="${conv.id}">
          <div class="title">${escapeHtml(conv.title)}</div>
          <div class="platform">${conv.platform} • ${formatDate(
            conv.lastActive
          )}</div>
        </div>
      `
        )
        .join("");

      // Add click handlers
      listElement.querySelectorAll(".recent-item").forEach((item) => {
        item.addEventListener("click", () => {
          const id = item.getAttribute("data-id");
          chrome.tabs.create({
            url: `${chrome.runtime.getURL("index.html")}#${id}`,
          });
        });
      });
    }
  });
}

function formatDate(dateString) {
  const date = new Date(dateString);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);

  if (diffMins < 1) return "Just now";
  if (diffMins < 60) return `${diffMins}m ago`;
  if (diffHours < 24) return `${diffHours}h ago`;
  if (diffDays < 7) return `${diffDays}d ago`;
  return date.toLocaleDateString();
}

function escapeHtml(text) {
  const div = document.createElement("div");
  div.textContent = text;
  return div.innerHTML;
}
