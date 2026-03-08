import React, { useState, useEffect } from 'react';
import { Key, RefreshCcw, HelpCircle, X } from 'lucide-react';
import { Language, translations } from '../lib/translations';

interface APIConfigProps {
  apiKey: string;
  setApiKey: (key: string) => void;
  language?: Language;
}

export function APIConfig({ apiKey, setApiKey, language = 'en' }: APIConfigProps) {
  const dict = translations[language];
  const [inputValue, setInputValue] = useState(apiKey);
  const [showHelp, setShowHelp] = useState(false);

  // Sync prop changes (e.g., initial load from localStorage)
  useEffect(() => {
    setInputValue(apiKey);
  }, [apiKey]);

  const handleConnect = () => {
    setApiKey(inputValue.trim());
  };

  return (
    <div className="bg-[#1e293b] rounded-2xl p-6 border border-slate-800/60 shadow-lg">
      <h2 className="text-slate-400 text-xs font-semibold tracking-wider mb-4">{dict.apiConfigLabel}</h2>
      
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
        <div className="relative flex-1 w-full">
          <Key className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
          <input
            type="password"
            placeholder={dict.enterApiKey}
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            className="w-full bg-[#0f172a] text-white border border-slate-700/50 rounded-full py-2.5 pl-11 pr-4 focus:outline-none focus:ring-2 focus:ring-blue-500/50"
          />
        </div>
        
        <div className="flex items-center gap-2">
          <button 
            onClick={handleConnect}
            className="flex-1 sm:flex-none justify-center bg-blue-500 hover:bg-blue-600 text-white px-6 py-2.5 rounded-full font-medium transition-colors flex items-center gap-2"
          >
            {apiKey === inputValue && apiKey !== '' ? dict.connected : dict.connect}
            <RefreshCcw className="w-4 h-4" />
          </button>

          <button 
            onClick={() => setShowHelp(true)}
            className="w-10 h-10 flex-shrink-0 flex items-center justify-center border border-slate-700 rounded-full text-slate-400 hover:text-white hover:bg-slate-700/30 transition-colors"
          >
            <HelpCircle className="w-5 h-5" />
          </button>
        </div>
      </div>

      {showHelp && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-[#1e293b] border border-slate-700 rounded-2xl p-6 max-w-md w-full relative">
            <button 
              onClick={() => setShowHelp(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>
            <h3 className="text-xl font-bold text-white mb-2">How to get a Finnhub API Key</h3>
            <p className="text-slate-400 mb-6 text-sm">
              You need a free Finnhub account to access real-time stock data.
            </p>
            <ol className="list-decimal list-inside space-y-3 text-slate-300 mb-6">
              <li>Visit <a href="https://finnhub.io/register" target="_blank" rel="noopener noreferrer" className="text-blue-400 hover:underline">finnhub.io/register</a></li>
              <li>Create a free account.</li>
              <li>Log in to your dashboard.</li>
              <li>Copy your API key displayed at the top.</li>
              <li>Paste it here to connect.</li>
            </ol>
            <button 
              onClick={() => setShowHelp(false)}
              className="w-full py-2.5 bg-slate-800 hover:bg-slate-700 text-white rounded-lg transition-colors font-medium border border-slate-700"
            >
              Got it
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
