import React, { useState, useEffect } from 'react';
import { Search, Bell, User, X, Globe } from 'lucide-react';
import { useDebounce } from '../hooks/useDebounce';
import { cn } from '../lib/utils';
import { APIConfig } from './APIConfig';
import { Language, translations } from '../lib/translations';

// Types for search results
interface SearchResult {
  description: string;
  displaySymbol: string;
  symbol: string;
  type: string;
}

interface NavbarProps {
  onSymbolSelect: (symbol: string) => void;
  onReset: () => void;
  apiKey: string;
  setApiKey: (key: string) => void;
  language: Language;
  setLanguage: (lang: Language) => void;
}

export function Navbar({ onSymbolSelect, onReset, apiKey, setApiKey, language, setLanguage }: NavbarProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [results, setResults] = useState<SearchResult[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showConfig, setShowConfig] = useState(false);
  const [showLang, setShowLang] = useState(false);
  
  const dict = translations[language];

  const debouncedSearchTerm = useDebounce(searchTerm, 500);

  useEffect(() => {
    if (!debouncedSearchTerm) {
      setResults([]);
      return;
    }

    if (!apiKey) {
      return;
    }

    const searchStocks = async () => {
      setIsSearching(true);
      setError(null);
      try {
        const response = await fetch(`https://finnhub.io/api/v1/search?q=${debouncedSearchTerm}&token=${apiKey}`);
        if (!response.ok) {
          throw new Error('Failed to fetch');
        }
        const data = await response.json();
        if (data.result) {
          // Filter to show only common stocks for cleaner UI
          const filtered = data.result.filter((r: SearchResult) => r.type === 'Common Stock').slice(0, 5);
          setResults(filtered);
        }
      } catch (err) {
        setError('Failed to search');
        console.error(err);
      } finally {
        setIsSearching(false);
      }
    };

    searchStocks();
  }, [debouncedSearchTerm, apiKey]);

  return (
    <nav className="flex items-center justify-between px-4 sm:px-6 py-4 bg-[#0f172a] border-b border-[#1e293b]">
      {/* Logo */}
      <div 
        className="flex items-center gap-2 cursor-pointer group"
        onClick={onReset}
      >
        <div className="w-8 h-8 bg-blue-500 rounded-lg flex items-center justify-center text-white">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="22 12 18 12 15 21 9 3 6 12 2 12"></polyline>
          </svg>
        </div>
        <span className="hidden sm:block text-white font-bold text-xl tracking-tight group-hover:text-blue-400 transition-colors">
          STOCKPULSE
        </span>
      </div>

      {/* Search Bar Container */}
      <div className="flex-1 max-w-2xl mx-4 sm:mx-8 md:mx-12 relative">
        <div className="relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
          <input
            type="text"
            placeholder={dict.searchPlaceholder}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-[#1e293b] text-white border border-slate-700/50 rounded-full py-2.5 pl-10 sm:pl-12 pr-10 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 transition-all text-sm sm:text-base"
          />
          {searchTerm && (
            <button 
              onClick={() => setSearchTerm('')}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Search Results Dropdown */}
        {searchTerm && (
          <div className="absolute top-full left-0 right-0 mt-2 bg-[#1e293b] border border-slate-700 rounded-xl shadow-xl overflow-hidden z-50">
            {isSearching ? (
              <div className="p-4 space-y-3">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="flex gap-4 animate-pulse">
                    <div className="h-4 bg-slate-700 rounded w-1/4"></div>
                    <div className="h-4 bg-slate-700 rounded w-1/2"></div>
                  </div>
                ))}
              </div>
            ) : results.length > 0 ? (
              <ul className="py-2">
                {results.map((result) => (
                  <li 
                    key={result.symbol}
                    className="px-4 py-3 hover:bg-slate-700/50 cursor-pointer flex items-center justify-between group transition-colors"
                    onClick={() => {
                      onSymbolSelect(result.symbol);
                      setSearchTerm('');
                    }}
                  >
                    <div>
                      <span className="font-bold text-white group-hover:text-blue-400 mr-3">{result.symbol}</span>
                      <span className="text-slate-400 text-sm truncate max-w-[200px]">{result.description}</span>
                    </div>
                    <span className="text-xs text-slate-500 bg-slate-800 px-2 py-1 rounded">Stock</span>
                  </li>
                ))}
              </ul>
            ) : (
              <div className="p-4 text-slate-400 text-center text-sm">
                {dict.noResults}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Right Actions */}
      <div className="flex items-center gap-3 sm:gap-4 relative">
        <button className="relative p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-full transition-colors hidden sm:block">
          <Bell className="w-5 h-5" />
          <span className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full border-2 border-[#0f172a]"></span>
        </button>
        
        {/* Language Dropdown */}
        <div className="relative">
          <button 
            onClick={() => {
              setShowLang(!showLang);
              setShowConfig(false);
            }}
            className={`w-9 h-9 border rounded-full flex items-center justify-center transition-colors ${showLang ? 'bg-blue-500/10 text-blue-400 border-blue-500/50' : 'bg-slate-800 text-slate-300 border-slate-700 hover:text-white hover:border-slate-500'}`}
          >
            <Globe className="w-4 h-4" />
          </button>
          
          {showLang && (
            <div className="absolute top-full right-0 mt-3 w-40 bg-[#1e293b] border border-slate-700 rounded-xl shadow-xl overflow-hidden z-50">
              <div className="p-1">
                <button 
                  onClick={() => { setLanguage('en'); setShowLang(false); }}
                  className={`w-full text-left px-4 py-2 text-sm rounded-lg transition-colors ${language === 'en' ? 'bg-blue-500/20 text-blue-400' : 'text-slate-300 hover:bg-slate-800 hover:text-white'}`}
                >
                  English (UK)
                </button>
                <button 
                  onClick={() => { setLanguage('vi'); setShowLang(false); }}
                  className={`w-full text-left px-4 py-2 text-sm rounded-lg transition-colors ${language === 'vi' ? 'bg-blue-500/20 text-blue-400' : 'text-slate-300 hover:bg-slate-800 hover:text-white'}`}
                >
                  Tiếng Việt
                </button>
              </div>
            </div>
          )}
        </div>

        {/* User / API Config Dropdown */}
        <button 
          onClick={() => {
            setShowConfig(!showConfig);
            setShowLang(false);
          }}
          className={`w-9 h-9 border rounded-full flex items-center justify-center transition-colors ${showConfig ? 'bg-blue-500/10 text-blue-400 border-blue-500/50' : 'bg-slate-800 text-slate-300 border-slate-700 hover:text-white hover:border-slate-500'}`}
        >
          <User className="w-5 h-5" />
        </button>

        {/* API Config Dropdown */}
        {showConfig && (
          <div className="absolute top-full right-0 mt-3 w-[300px] sm:w-[400px] z-50">
            <APIConfig apiKey={apiKey} setApiKey={(key) => {
              setApiKey(key);
              setShowConfig(false); // Close dropdown on successful connect
            }} language={language} />
          </div>
        )}
      </div>
    </nav>
  );
}
