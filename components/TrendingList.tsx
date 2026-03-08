import React, { useEffect, useState, useCallback } from 'react';
import { RefreshCw } from 'lucide-react';
import { Language, translations } from '../lib/translations';

interface TrendingStock {
  symbol: string;
  name: string;
  price: number | 'N/A';
  change: number | 'N/A';
  changePercent: number | 'N/A';
}

interface TrendingListProps {
  apiKey: string;
  language?: Language;
}

const MOCK_TRENDING: TrendingStock[] = [
  { symbol: 'AAPL', name: 'Apple Inc.', price: 257.46, change: 3.42, changePercent: 1.34 },
  { symbol: 'MSFT', name: 'Microsoft Corp.', price: 420.55, change: 5.20, changePercent: 1.25 },
  { symbol: 'NVDA', name: 'NVIDIA Corp.', price: 850.20, change: 25.40, changePercent: 3.08 },
  { symbol: 'TSLA', name: 'Tesla Inc.', price: 396.73, change: -12.40, changePercent: -3.03 },
  { symbol: 'AMZN', name: 'Amazon', price: 175.35, change: 1.20, changePercent: 0.69 },
];

export function TrendingList({ apiKey, language = 'en' }: TrendingListProps) {
  const dict = translations[language];
  
  const [stocks, setStocks] = useState<TrendingStock[]>(MOCK_TRENDING);
  const [loading, setLoading] = useState(true);
  const [isUpdating, setIsUpdating] = useState(false);

  const fetchQuotes = useCallback(async (isInitial = false) => {
    if (!apiKey) {
      setStocks(MOCK_TRENDING);
      setLoading(false);
      return;
    }
    
    if (isInitial) {
      setLoading(true);
    } else {
      setIsUpdating(true);
    }

    const updatedStocks = await Promise.all(
      MOCK_TRENDING.map(async (ticker) => {
        try {
          const formattedSymbol = ticker.symbol.toUpperCase();
          const response = await fetch(`https://finnhub.io/api/v1/quote?symbol=${formattedSymbol}&token=${apiKey}`);
          console.log(`[Trending] API Response for ${formattedSymbol}:`, response.status);
          
          if (response.status === 429) {
             throw new Error('Rate limit');
          }
          if (!response.ok) throw new Error('Failed to fetch');
          const data = await response.json();
          
          if (data.c === 0 && data.d === null) throw new Error('Invalid data');
          
          return {
            symbol: formattedSymbol,
            name: ticker.name,
            price: data.c,
            change: data.d,
            changePercent: data.dp,
          };
        } catch (err: any) {
          console.log(`[Trending] Failed to fetch data for ${ticker.symbol}:`, err.message);
          return null; // Handle error later by keeping last known
        }
      })
    );

    setStocks(prev => prev.map((stock, i) => {
      const updated = updatedStocks[i];
      return updated || stock; // keep last known price or specifically the mock default
    }));

    if (isInitial) {
      setLoading(false);
    } else {
      setIsUpdating(false);
    }
  }, [apiKey]);

  useEffect(() => {
    fetchQuotes(true);

    const intervalId = setInterval(() => {
      fetchQuotes();
    }, 60000); // 60 seconds

    return () => clearInterval(intervalId);
  }, [fetchQuotes]);

  if (!apiKey) {
    return (
      <div className="bg-[#0f172a] rounded-3xl p-6 border border-slate-800/60 shadow-lg relative flex-initial">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-white font-bold text-lg tracking-tight flex items-center gap-2">
            {dict.trendingTitle}
          </h3>
          <button disabled className="text-slate-500 p-1 rounded opacity-50"><RefreshCw className="w-4 h-4" /></button>
        </div>
        <div className="space-y-4 relative">
          <div className="absolute inset-0 z-10 flex items-center justify-center backdrop-blur-sm bg-[#0f172a]/60 rounded-xl" style={{ margin: '-0.5rem' }}>
             <div className="bg-slate-800/90 border border-slate-700/50 px-4 py-2.5 rounded-lg text-slate-300 font-medium text-sm shadow-xl text-center max-w-[80%] leading-snug">
                {dict.trendingLocked}
             </div>
          </div>
          {/* Blurred skeleton rows behind */}
          {[1, 2, 3, 4, 5].map(i => (
            <div key={i} className="flex justify-between items-center py-2 opacity-20 pointer-events-none select-none">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-slate-800 rounded-full"></div>
                <div className="space-y-2"><div className="w-16 h-3.5 bg-slate-800 rounded"></div><div className="w-10 h-2.5 bg-slate-800 rounded"></div></div>
              </div>
              <div className="flex flex-col items-end space-y-2">
                <div className="w-12 h-3.5 bg-slate-800 rounded"></div>
                <div className="w-8 h-2.5 bg-slate-800 rounded"></div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className={`bg-[#0f172a] rounded-3xl p-6 border border-slate-800/60 shadow-lg relative flex-initial transition-opacity duration-300 ${isUpdating ? 'opacity-80' : 'opacity-100'}`}>
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-white font-bold text-lg tracking-tight flex items-center gap-2">
          {dict.trendingTitle}
          {isUpdating && <RefreshCw className="w-4 h-4 text-blue-400 animate-spin" />}
        </h3>
        <button 
          onClick={() => fetchQuotes()}
          disabled={loading || isUpdating || !apiKey}
          className="text-slate-400 hover:text-white p-1 rounded transition-colors disabled:opacity-50"
          title="Refresh"
        >
          <RefreshCw className={`w-4 h-4 ${isUpdating ? 'animate-spin' : ''}`} />
        </button>
      </div>

      <div className="space-y-4">
        {loading ? (
          // Skeleton loading
          [1, 2, 3, 4, 5].map(i => (
            <div key={i} className="flex justify-between items-center animate-pulse">
              <div className="flex items-center gap-3 w-full">
                <div className="w-10 h-10 bg-slate-800 rounded-full shrink-0"></div>
                <div className="w-full space-y-2">
                  <div className="h-4 bg-slate-800 rounded w-1/2"></div>
                  <div className="h-3 bg-slate-800 rounded w-1/3"></div>
                </div>
              </div>
            </div>
          ))
        ) : (
          stocks.map((stock) => {
            const hasData = stock.changePercent !== 'N/A';
            const isPositive = hasData && (stock.change as number) >= 0;
            
            return (
              <div key={stock.symbol} className="flex justify-between items-center py-2 group hover:bg-slate-800/30 rounded-xl px-2 -mx-2 transition-colors">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-slate-800 rounded-full flex items-center justify-center border border-slate-700">
                    <span className="text-slate-300 font-bold text-xs shrink-0 tracking-tighter">
                      {stock.symbol}
                    </span>
                  </div>
                  <div>
                    <h4 className="text-white font-semibold text-[15px] group-hover:text-blue-400 transition-colors">
                      {stock.name}
                    </h4>
                    <p className="text-slate-400 text-sm">
                      {stock.price === 'N/A' ? 'N/A' : `$${(stock.price as number).toFixed(2)}`}
                    </p>
                  </div>
                </div>

                <div className="flex flex-col items-end">
                  {hasData ? (
                    <>
                      <span className={`px-2 py-0.5 rounded text-xs font-semibold ${isPositive ? 'bg-emerald-500/10 text-emerald-400' : 'bg-red-500/10 text-red-400'}`}>
                        {isPositive ? '+' : ''}{(stock.changePercent as number).toFixed(2)}%
                      </span>
                      {/* Small sparkline graphic mock */}
                      <svg className={`w-12 h-4 mt-1.5 ${isPositive ? 'text-emerald-500' : 'text-red-500'}`} viewBox="0 0 40 10" preserveAspectRatio="none">
                        {isPositive ? (
                          <path d="M0 8 L10 5 L20 7 L30 2 L40 4" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                        ) : (
                          <path d="M0 2 L10 5 L20 3 L30 8 L40 6" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                        )}
                      </svg>
                    </>
                  ) : (
                    <span className="px-2 py-0.5 rounded text-xs font-semibold bg-slate-800 text-slate-400">
                      N/A
                    </span>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
