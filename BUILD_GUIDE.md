# LLM Conversations Tracker - Extension Build Guide

## Overview

A Chrome extension that automatically captures and tracks your conversations with AI assistants (ChatGPT, Gemini, Claude, Grok).

## Development Mode

The app works both as a standalone web app (dev mode) and as a Chrome extension.

### Run in Dev Mode

```bash
npm run dev
```

Visit `http://localhost:3000` - sample data will be automatically loaded from localStorage.

## Building the Extension

### 1. Build the extension

```bash
npm run build
```

This will:

- Build the React app with Vite
- Copy extension files (content.js, background.js, popup.js) to `dist/`
- Copy manifest.json and icons to `dist/`

### 2. Load the extension in Chrome

1. Open Chrome and navigate to `chrome://extensions/`
2. Enable "Developer mode" (toggle in top right)
3. Click "Load unpacked"
4. Select the `dist` folder from this project

### 3. Test the extension

1. **Visit supported sites:**

   - https://chatgpt.com
   - https://gemini.google.com
   - https://claude.ai
   - https://x.com (for Grok)

2. **Start a conversation** - The extension will automatically detect and save messages

3. **View captured conversations:**
   - Click the extension icon in Chrome toolbar to see quick stats
   - Click "Open Full Dashboard" for the complete interface
   - Use the search popover for quick lookup

## Features

### Automatic Conversation Detection

- Monitors DOM changes on AI platforms
- Extracts messages, titles, and metadata
- Saves to chrome.storage automatically (debounced)

### Dashboard

- View all captured conversations
- Filter by platform (Gemini, ChatGPT, Claude, Grok, Local)
- Search across titles and message content
- See full conversation history

### Quick Search Popover

- Press the search icon in sidebar
- AI-powered synthesis using Gemini or local Ollama
- Keyboard navigation (arrows + Enter)

### Settings

- Toggle between Gemini Cloud and Ollama Local
- Configure Ollama endpoint and model

## Architecture

```
/
├── content.js          # Content script (runs on AI sites)
├── background.js       # Service worker (handles storage)
├── popup.html/js       # Extension popup UI
├── index.html          # Dashboard (full interface)
├── components/         # React components
│   ├── Dashboard.tsx
│   ├── Popover.tsx
│   └── ConversationView.tsx
├── services/           # AI service integrations
│   ├── geminiService.ts
│   └── ollamaService.ts
└── public/
    └── manifest.json   # Extension manifest

```

## Permissions

- `storage` - Save conversations to chrome.storage.local
- `activeTab` - Extract conversations from active tab
- `scripting` - Inject content scripts
- Host permissions for ChatGPT, Gemini, Claude, and X

## Development vs Extension Mode

The code automatically detects the runtime environment:

```typescript
const isExtension =
  typeof chrome !== "undefined" && chrome.runtime && chrome.runtime.id;
```

- **Extension mode**: Uses `chrome.storage` and `chrome.runtime` APIs
- **Dev mode**: Uses `localStorage` with sample data

## Troubleshooting

### "Access to storage is not allowed"

This is normal in dev mode - the app falls back to localStorage.

### Conversations not being captured

1. Check that content script is loading (look for console message)
2. Verify the site URL matches the manifest host_permissions
3. Try manually clicking "Capture Current Page" in the popup

### Build fails

```bash
# Clean and rebuild
rm -rf dist node_modules
npm install
npm run build
```

## Todo / Future Enhancements

- [ ] Add export/import functionality
- [ ] Implement vector search for semantic similarity
- [ ] Add conversation tagging and organization
- [ ] Support for more AI platforms (Perplexity, etc.)
- [ ] Sync across devices via cloud storage
- [ ] Enhanced AI synthesis with context chaining

## License

MIT
