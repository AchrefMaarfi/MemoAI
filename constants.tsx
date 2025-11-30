import { Conversation, Platform } from './types';
import React from 'react';

// SVGs as components for reuse
export const Icons = {
  Gemini: () => (
    <svg className="w-5 h-5 text-blue-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"/>
    </svg>
  ),
  ChatGPT: () => (
    <svg className="w-5 h-5 text-green-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 2a10 10 0 1 0 10 10H12V2z" />
      <path d="M12 12L2 12" />
      <path d="M12 12l7.07 7.07" />
    </svg>
  ),
  Grok: () => (
    <svg className="w-5 h-5 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
      <path d="M8 12h8" />
      <path d="M12 8v8" />
    </svg>
  ),
  Claude: () => (
    <svg className="w-5 h-5 text-orange-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10" />
      <path d="M8 12h8" />
    </svg>
  ),
  Local: () => (
    <svg className="w-5 h-5 text-gray-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 2v20M2 12h20" />
    </svg>
  ),
  Search: () => (
    <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="11" cy="11" r="8"></circle>
      <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
    </svg>
  ),
  Archive: () => (
    <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="21 8 21 21 3 21 3 8"></polyline>
      <rect x="1" y="3" width="22" height="5"></rect>
      <line x1="10" y1="12" x2="14" y2="12"></line>
    </svg>
  ),
  Settings: () => (
    <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="3"></circle>
      <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"></path>
    </svg>
  ),
  Sparkles: () => (
    <svg className="w-5 h-5 text-yellow-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z"/>
    </svg>
  ),
  Maximize: () => (
    <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7" />
    </svg>
  ),
  Minimize: () => (
    <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
       <path d="M8 3v3a2 2 0 0 1-2 2H3m18 0h-3a2 2 0 0 1-2-2V3m0 18v-3a2 2 0 0 1 2-2h3M3 16h3a2 2 0 0 1 2 2v3" />
    </svg>
  )
};

export const MOCK_CONVERSATIONS: Conversation[] = [
  {
    id: '1',
    platform: Platform.Gemini,
    title: 'React Performance Optimization',
    snippet: 'Analyzing the useMemo hook and re-rendering strategies...',
    lastActive: '2023-10-25T14:30:00Z',
    tags: ['coding', 'react', 'performance'],
    messages: [
      { role: 'user', content: 'Why is my React app slow?', timestamp: '2023-10-25T14:28:00Z' },
      { role: 'assistant', content: 'It could be due to unnecessary re-renders. Let\'s look at React.memo and useMemo.', timestamp: '2023-10-25T14:30:00Z' },
    ],
  },
  {
    id: '2',
    platform: Platform.ChatGPT,
    title: 'Marketing Strategy 2024',
    snippet: 'Drafting the Q1 social media calendar and key visual concepts...',
    lastActive: '2023-10-24T09:15:00Z',
    tags: ['work', 'marketing', 'social'],
    messages: [
      { role: 'user', content: 'Create a marketing plan for Q1.', timestamp: '2023-10-24T09:10:00Z' },
      { role: 'assistant', content: 'Here is a draft plan focusing on LinkedIn and Twitter growth.', timestamp: '2023-10-24T09:15:00Z' },
    ],
  },
  {
    id: '3',
    platform: Platform.Grok,
    title: 'SpaceX Starship Updates',
    snippet: 'Latest telemetry data from flight test 5...',
    lastActive: '2023-10-23T20:00:00Z',
    tags: ['news', 'space', 'tech'],
    messages: [
      { role: 'user', content: 'What happened in the latest Starship launch?', timestamp: '2023-10-23T19:55:00Z' },
      { role: 'assistant', content: 'Flight 5 achieved orbit. Here are the key stats...', timestamp: '2023-10-23T20:00:00Z' },
    ],
  },
  {
    id: '4',
    platform: Platform.Local,
    title: 'Private Notes on Project X',
    snippet: 'Confidential budget analysis and stakeholder map...',
    lastActive: '2023-10-22T11:45:00Z',
    tags: ['private', 'work'],
    messages: [
      { role: 'user', content: 'Analyze the budget spreadsheet attached.', timestamp: '2023-10-22T11:40:00Z' },
      { role: 'assistant', content: 'I have processed the local file. The burn rate is higher than expected.', timestamp: '2023-10-22T11:45:00Z' },
    ],
  },
   {
    id: '5',
    platform: Platform.Gemini,
    title: 'Travel Itinerary: Japan',
    snippet: '2-week plan for Tokyo, Kyoto, and Osaka...',
    lastActive: '2023-10-20T16:20:00Z',
    tags: ['travel', 'leisure'],
    messages: [
      { role: 'user', content: 'Plan a 2 week trip to Japan.', timestamp: '2023-10-20T16:15:00Z' },
      { role: 'assistant', content: 'Sure! Here is a breakdown: Days 1-5 Tokyo, Days 6-9 Kyoto...', timestamp: '2023-10-20T16:20:00Z' },
    ],
  },
];
