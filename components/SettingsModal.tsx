import React, { useState } from 'react';
import { AIConfig, AIProvider } from '../types';
import { Icons } from '../constants';
import { testOllamaConnection } from '../services/ollamaService';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  config: AIConfig;
  onSave: (newConfig: AIConfig) => void;
}

const SettingsModal: React.FC<SettingsModalProps> = ({ isOpen, onClose, config, onSave }) => {
  const [localConfig, setLocalConfig] = React.useState<AIConfig>(config);
  const [testStatus, setTestStatus] = useState<'idle' | 'testing' | 'success' | 'error'>('idle');

  React.useEffect(() => {
    setLocalConfig(config);
    setTestStatus('idle');
  }, [config, isOpen]);

  if (!isOpen) return null;

  const handleSave = () => {
    onSave(localConfig);
    onClose();
  };

  const runTest = async () => {
    if (localConfig.provider !== 'Ollama') return;
    setTestStatus('testing');
    const success = await testOllamaConnection(localConfig.ollama);
    setTestStatus(success ? 'success' : 'error');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="w-full max-w-md bg-[#1e293b] rounded-xl shadow-2xl border border-white/10 overflow-hidden">
        
        <div className="flex items-center justify-between px-6 py-4 border-b border-white/10 bg-white/5">
          <h2 className="text-lg font-semibold text-white flex items-center gap-2">
            <Icons.Settings /> Settings
          </h2>
          <button onClick={onClose} className="text-gray-400 hover:text-white">
            <Icons.Minimize />
          </button>
        </div>

        <div className="p-6 space-y-6">
          {/* Provider Selection */}
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-3">Intelligence Provider</label>
            <div className="grid grid-cols-2 gap-3">
              <button
                onClick={() => setLocalConfig({ ...localConfig, provider: 'Gemini' })}
                className={`flex items-center justify-center gap-2 px-4 py-3 rounded-lg border transition-all ${
                  localConfig.provider === 'Gemini'
                    ? 'bg-indigo-500/20 border-indigo-500 text-indigo-300'
                    : 'bg-black/20 border-white/5 text-gray-400 hover:bg-white/5'
                }`}
              >
                <Icons.Gemini />
                <span>Gemini (Cloud)</span>
              </button>
              
              <button
                onClick={() => setLocalConfig({ ...localConfig, provider: 'Ollama' })}
                className={`flex items-center justify-center gap-2 px-4 py-3 rounded-lg border transition-all ${
                  localConfig.provider === 'Ollama'
                    ? 'bg-indigo-500/20 border-indigo-500 text-indigo-300'
                    : 'bg-black/20 border-white/5 text-gray-400 hover:bg-white/5'
                }`}
              >
                <Icons.Local />
                <span>Ollama (Local)</span>
              </button>
            </div>
          </div>

          {/* Configuration Fields */}
          <div className="space-y-4">
             {localConfig.provider === 'Gemini' ? (
                 <div className="p-4 rounded-lg bg-blue-500/10 border border-blue-500/20">
                     <div className="flex gap-2">
                         <div className="mt-1"><Icons.Sparkles /></div>
                         <div className="text-sm text-blue-200">
                             Using <strong>Gemini 2.5 Flash</strong> via Google GenAI SDK.
                             <br/><span className="text-xs opacity-70">API Key managed via environment variables.</span>
                         </div>
                     </div>
                 </div>
             ) : (
                 <div className="space-y-4 animate-in slide-in-from-top-2 duration-200">
                     <div>
                         <label className="block text-xs font-medium text-gray-400 mb-1">Ollama Base URL</label>
                         <input 
                            type="text" 
                            value={localConfig.ollama.url}
                            onChange={(e) => {
                                setLocalConfig({...localConfig, ollama: {...localConfig.ollama, url: e.target.value}});
                                setTestStatus('idle');
                            }}
                            className="w-full bg-black/20 border border-white/10 rounded-md px-3 py-2 text-sm text-white focus:border-indigo-500 outline-none"
                            placeholder="http://127.0.0.1:11434"
                         />
                     </div>
                     <div>
                         <label className="block text-xs font-medium text-gray-400 mb-1">Model Name</label>
                         <input 
                            type="text" 
                            value={localConfig.ollama.model}
                            onChange={(e) => setLocalConfig({...localConfig, ollama: {...localConfig.ollama, model: e.target.value}})}
                            className="w-full bg-black/20 border border-white/10 rounded-md px-3 py-2 text-sm text-white focus:border-indigo-500 outline-none"
                            placeholder="llama3.2, gemma2:2b, mistral, etc."
                         />
                     </div>

                     <div className="flex items-center justify-between pt-2">
                        <button
                            onClick={runTest}
                            disabled={testStatus === 'testing'}
                            className={`text-xs px-3 py-1.5 rounded border transition-colors ${
                                testStatus === 'testing' ? 'border-gray-500 text-gray-500 cursor-wait' :
                                testStatus === 'success' ? 'border-green-500/50 text-green-400 bg-green-500/10' :
                                testStatus === 'error' ? 'border-red-500/50 text-red-400 bg-red-500/10' :
                                'border-white/10 text-gray-300 hover:bg-white/5'
                            }`}
                        >
                            {testStatus === 'testing' ? 'Connecting...' : 
                             testStatus === 'success' ? '✓ Connection Verified' : 
                             testStatus === 'error' ? '✕ Connection Failed' : 'Test Connection'}
                        </button>
                     </div>

                     {testStatus === 'error' && (
                         <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-lg">
                             <p className="text-[10px] text-red-200 leading-relaxed">
                                 <strong>CORS Error:</strong> Browser blocked the request.
                                 <br/>
                                 Please set <code>OLLAMA_ORIGINS="*"</code> environment variable on your machine and restart Ollama.
                             </p>
                         </div>
                     )}
                     
                     <p className="text-[10px] text-gray-500">
                         Ensure model is pulled: <code>ollama pull {localConfig.ollama.model || 'llama3.2'}</code>
                     </p>
                 </div>
             )}
          </div>
        </div>

        <div className="px-6 py-4 bg-black/20 flex justify-end gap-3">
            <button 
                onClick={onClose}
                className="px-4 py-2 text-sm text-gray-400 hover:text-white transition-colors"
            >
                Cancel
            </button>
            <button 
                onClick={handleSave}
                className="px-4 py-2 text-sm bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg shadow-lg shadow-indigo-500/20 transition-all"
            >
                Save Changes
            </button>
        </div>
      </div>
    </div>
  );
};

export default SettingsModal;