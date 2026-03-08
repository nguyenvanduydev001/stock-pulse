"use client";

import React, { useState, useEffect } from "react";
import { Navbar } from "../components/Navbar";
import { StockChart } from "../components/StockChart";
import { TrendingList } from "../components/TrendingList";
import { MarketNews } from "../components/MarketNews";
import { Language, translations } from "../lib/translations";

interface QuoteData {
  c: number;
  d: number;
  dp: number;
  h: number;
  l: number;
  o: number;
  pc: number;
}

interface StockInfo {
  name: string;
  ticker: string;
}

export default function Home() {
  const [apiKey, setApiKey] = useState("");
  const [selectedSymbol, setSelectedSymbol] = useState<string | null>(null);
  const [language, setLanguage] = useState<Language>("en");
  
  const dict = translations[language];

  const [quoteData, setQuoteData] = useState<QuoteData | null>(null);
  const [stockInfo, setStockInfo] = useState<StockInfo | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Initialize from local storage
  useEffect(() => {
    const storedKey = localStorage.getItem("finnhub_api_key");
    if (storedKey) {
      setApiKey(storedKey);
    }
  }, []);

  // Update local storage on key change
  const handleApiKeyChange = (key: string) => {
    setApiKey(key);
    localStorage.setItem("finnhub_api_key", key);
  };

  const handleReset = () => {
    setSelectedSymbol(null);
    setQuoteData(null);
    setStockInfo(null);
    setError(null);
    setApiKey("");
    localStorage.removeItem("finnhub_api_key");
  };

  useEffect(() => {
    if (!selectedSymbol || !apiKey) return;

    const fetchStockData = async () => {
      setIsLoading(true);
      setError(null);

      const formattedSymbol = selectedSymbol.toUpperCase();

      try {
        // Fetch Quote
        const quoteRes = await fetch(`https://finnhub.io/api/v1/quote?symbol=${formattedSymbol}&token=${apiKey}`);
        console.log(`[Quote] API Response for ${formattedSymbol}:`, quoteRes.status);
        
        if (quoteRes.status === 401 || quoteRes.status === 429 || !quoteRes.ok) {
           throw new Error("API Limit or Error");
        }
        
        const quoteJson = await quoteRes.json();
        
        if (quoteJson.c === 0 && quoteJson.d === null) {
          throw new Error("Invalid Ticker Data");
        }

        // Fetch Profile for name
        const profileRes = await fetch(`https://finnhub.io/api/v1/stock/profile2?symbol=${formattedSymbol}&token=${apiKey}`);
        let profileName = formattedSymbol;
        if (profileRes.ok) {
          const profileJson = await profileRes.json();
          if (profileJson && profileJson.name) {
            profileName = profileJson.name;
          }
        }

        setQuoteData(quoteJson);
        setStockInfo({
          name: profileName,
          ticker: formattedSymbol
        });
      } catch (err: any) {
        console.log(`[Quote] Error fetching data for ${formattedSymbol}`);
        setError(err.message);
      } finally {
        setIsLoading(false);
      }
    };

    fetchStockData();
    
    // Set up polling every 30 seconds for live updates (if key exists)
    let intervalId: NodeJS.Timeout;
    if (apiKey) {
      intervalId = setInterval(fetchStockData, 30000);
    }
    return () => {
      if (intervalId) clearInterval(intervalId);
    };
  }, [selectedSymbol, apiKey]);

  return (
    <div className="min-h-screen bg-[#020617] text-slate-50 font-sans flex flex-col selection:bg-blue-500/30">
      <Navbar 
        onSymbolSelect={setSelectedSymbol} 
        onReset={handleReset}
        apiKey={apiKey}
        setApiKey={handleApiKeyChange}
        language={language}
        setLanguage={setLanguage}
      />

      <main className="flex-1 max-w-7xl w-full mx-auto p-4 md:p-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 md:gap-8">
            
            {/* Main Content Area - Left Side */}
            <div className="lg:col-span-8 flex flex-col gap-6 md:gap-8">
              {!apiKey || !selectedSymbol ? (
                // Unified Premium Empty State (Welcome Screen)
                <div className="bg-[#0f172a] rounded-3xl p-8 md:p-12 border border-slate-800/60 shadow-lg min-h-[400px] md:min-h-[500px] flex flex-col items-center justify-center text-center relative overflow-hidden group">
                  {/* Soft background gradient and chart layout mimicking */}
                  <div className="absolute inset-0 bg-gradient-to-t from-blue-900/10 to-transparent pointer-events-none"></div>
                  <div className="absolute bottom-10 left-10 right-10 border-b border-dashed border-slate-800/60 pointer-events-none"></div>
                  <div className="absolute top-10 bottom-10 left-10 border-l border-dashed border-slate-800/60 pointer-events-none"></div>

                  {/* Subtle Background Glow */}
                  <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-blue-500/5 blur-[80px] rounded-full group-hover:bg-blue-500/10 transition-colors duration-700 pointer-events-none"></div>

                  {/* Animated Icon Block */}
                  <div className="w-20 h-20 bg-slate-900/80 border border-slate-700/80 text-blue-400 rounded-2xl flex items-center justify-center mb-6 shadow-xl relative z-10 transition-transform duration-500 hover:scale-105">
                    <div className="absolute inset-0 rounded-2xl border border-blue-500/20 animate-pulse"></div>
                    {!apiKey ? (
                      // Line Chart with pulse for Gatekeeper/Unlock State
                      <svg className="w-10 h-10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M3 3v18h18" />
                        <path d="m19 9-5 5-4-4-3 3" />
                        <circle cx="21" cy="7" r="2" fill="currentColor"/>
                      </svg>
                    ) : (
                      // Search bounce for Empty / Error State
                      <svg className="w-10 h-10 animate-[bounce_3s_ease-in-out_infinite]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <circle cx="11" cy="11" r="8"></circle>
                        <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
                      </svg>
                    )}
                  </div>

                  <h3 className="text-2xl font-bold text-white mb-3 tracking-tight relative z-10">
                    {!apiKey ? dict.unlockMarketData : dict.readyToExplore}
                  </h3>
                  <p className="text-slate-400 max-w-md text-base leading-relaxed relative z-10">
                    {!apiKey ? dict.unlockMarketDataSubtext : dict.readyToExploreSubtext}
                  </p>
                </div>
              ) : (
                <StockChart 
                  apiKey={apiKey}
                  quote={quoteData}
                  stockInfo={stockInfo}
                  loading={isLoading}
                  error={error}
                />
              )}
            </div>

            {/* Right Sidebar */}
            <div className="lg:col-span-4 flex flex-col justify-start gap-4">
              <TrendingList apiKey={apiKey} language={language} />
              
              <button className="text-blue-400 hover:text-blue-300 text-sm font-medium transition-colors self-start px-2 mt-1 mb-2 flex items-center gap-1">
                {dict.discoverMore}
                <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14M12 5l7 7-7 7"/></svg>
              </button>
              
              {/* Promo Card matching design */}
              <div className="bg-gradient-to-br from-blue-900/40 to-slate-900 border border-blue-800/50 rounded-3xl p-6 shadow-lg relative overflow-hidden group hover:border-blue-700/50 transition-colors">
                <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/20 blur-3xl rounded-full"></div>
                
                <div className="flex items-center gap-2 mb-3 relative z-10">
                  <svg className="w-5 h-5 text-blue-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z" />
                  </svg>
                  <span className="text-blue-400 font-bold tracking-tight">{dict.upgradeTitle}</span>
                </div>
                
                <p className="text-slate-300 text-sm mb-6 relative z-10">
                  {dict.upgradeDesc}
                </p>
                
                <button className="w-full bg-blue-500 hover:bg-blue-600 text-white py-2.5 rounded-xl font-medium transition-colors relative z-10">
                  {dict.learnMore}
                </button>
              </div>
            </div>

          </div>
          
          <div className="mt-8">
            <MarketNews language={language} />
          </div>
        </main>

      {/* Footer */}
      <footer className="border-t border-slate-800/60 py-8 px-6 mt-8">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
           <svg className="text-slate-500" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="22 12 18 12 15 21 9 3 6 12 2 12"></polyline>
            </svg>
            <span className="text-slate-500 font-bold tracking-tight text-sm">STOCKPULSE</span>
          </div>
          
          <div className="flex items-center gap-6 text-sm font-medium text-slate-400">
            <a href="#" className="hover:text-white transition-colors">PRIVACY</a>
            <a href="#" className="hover:text-white transition-colors">TERMS</a>
            <a href="#" className="hover:text-white transition-colors">SECURITY</a>
            <a href="#" className="hover:text-white transition-colors">SUPPORT</a>
          </div>

          <p className="text-slate-500 text-sm">
            © 2026 StockPulse Intelligence. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
}
