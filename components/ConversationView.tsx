import React from 'react';
import { Conversation, Platform } from '../types';
import { Icons } from '../constants';

interface ConversationViewProps {
  conversation: Conversation | null;
}

const ConversationView: React.FC<ConversationViewProps> = ({ conversation }) => {
  if (!conversation) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-secondary opacity-50">
        <div className="w-16 h-16 mb-4 opacity-20">
          <Icons.Archive />
        </div>
        <p>Select a conversation to view details</p>
      </div>
    );
  }

  const getPlatformIcon = (platform: Platform) => {
    switch (platform) {
      case Platform.Gemini: return <Icons.Gemini />;
      case Platform.ChatGPT: return <Icons.ChatGPT />;
      case Platform.Grok: return <Icons.Grok />;
      case Platform.Local: return <Icons.Local />;
      default: return <Icons.Claude />;
    }
  };

  return (
    <div className="flex flex-col h-full bg-background border-l border-white/5">
      {/* Header */}
      <div className="flex items-center justify-between px-6 py-4 border-b border-white/5">
        <div>
          <h2 className="text-xl font-semibold text-white">{conversation.title}</h2>
          <div className="flex items-center gap-2 mt-1 text-xs text-secondary">
            <span className="flex items-center gap-1">
              {getPlatformIcon(conversation.platform)}
              {conversation.platform}
            </span>
            <span>•</span>
            <span>{new Date(conversation.lastActive).toLocaleDateString()}</span>
          </div>
        </div>
        <div className="flex gap-2">
            {conversation.tags.map(tag => (
                <span key={tag} className="px-2 py-1 text-xs rounded-full bg-white/5 text-secondary">#{tag}</span>
            ))}
        </div>
      </div>

      {/* Messages Area */}
      <div className="flex-1 p-6 overflow-y-auto space-y-6">
        {conversation.messages.map((msg, idx) => (
          <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div 
              className={`max-w-[80%] rounded-2xl px-5 py-3 text-sm leading-relaxed ${
                msg.role === 'user' 
                  ? 'bg-primary text-white rounded-br-none' 
                  : 'bg-surface text-gray-200 rounded-bl-none border border-white/5'
              }`}
            >
              <p>{msg.content}</p>
              <span className="block mt-2 text-[10px] opacity-50 text-right">
                {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ConversationView;
