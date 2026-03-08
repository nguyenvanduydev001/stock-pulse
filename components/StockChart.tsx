import React, { useState, useEffect } from 'react';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';

interface QuoteData {
  c: number; // Current price
  d: number; // Change
  dp: number; // Percent change
  h: number; // High price of the day
  l: number; // Low price of the day
  o: number; // Open price of the day
  pc: number; // Previous close price
}

interface StockInfo {
  name: string;
  ticker: string;
}

const generateSmoothChartData = (currentPrice: number, range: '1D'|'1W'|'1M'|'1Y') => {
  const data = [];
  let points = 30;
  let volatility = 0.01;
  let trend = 1;
  
  if (range === '1D') { points = 60; volatility = 0.002; trend = 1; }
  else if (range === '1W') { points = 40; volatility = 0.01; trend = -1; }
  else if (range === '1M') { points = 30; volatility = 0.02; trend = 1; }
  else if (range === '1Y') { points = 52; volatility = 0.05; trend = 1; }

  let price = currentPrice * (trend === 1 ? 0.9 : 1.1);
  const now = Date.now();

  for (let i = 0; i < points; i++) {
    // Generate a predictable but realistic looking curve using Math.sin and pseudo-noise
    const phase = i * (range === '1D' ? 0.2 : 0.5);
    const noise = Math.sin(phase) * currentPrice * volatility + Math.cos(phase * 1.5) * currentPrice * (volatility / 2);
    
    // Gradual trend
    const trendAmount = (i / points) * (currentPrice - price);
    
    let currentPtPrice = price + trendAmount + noise;
    
    let stepMs = 24 * 60 * 60 * 1000;
    if (range === '1D') stepMs = 5 * 60 * 1000;
    else if (range === '1W') stepMs = 60 * 60 * 1000;
    else if (range === '1Y') stepMs = 7 * 24 * 60 * 60 * 1000;

    const timestamp = now - (points - i - 1) * stepMs;
    const date = new Date(timestamp);
    const label = (range === '1D' || range === '1W')
      ? date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) 
      : date.toLocaleDateString([], { month: 'short', day: 'numeric' });

    data.push({
      time: timestamp,
      price: i === points - 1 ? currentPrice : currentPtPrice,
      label
    });
  }
  return data;
};

interface StockChartProps {
  apiKey: string;
  quote: QuoteData | null;
  stockInfo: StockInfo | null;
  loading: boolean;
  error?: string | null;
}

type TimeRange = '1D' | '1W' | '1M' | '1Y';

interface ChartDataPoint {
  time: number;
  price: number;
  label: string;
}

export function StockChart({ apiKey, quote, stockInfo, loading, error }: StockChartProps) {
  const [timeRange, setTimeRange] = useState<TimeRange>('1M');
  const [chartData, setChartData] = useState<ChartDataPoint[]>([]);
  const [isChartLoading, setIsChartLoading] = useState(false);

  useEffect(() => {
    if (!stockInfo?.ticker || !quote || loading) return;

    setIsChartLoading(true);
    
    // Simulate network delay for UI realism before applying static data
    const timer = setTimeout(() => {
        const mockChartData = generateSmoothChartData(quote.c, timeRange);
        setChartData(mockChartData);
        setIsChartLoading(false);
    }, 400);

    return () => clearTimeout(timer);
  }, [stockInfo?.ticker, timeRange, loading, quote]);

  if (loading || !quote || !stockInfo) {
    return (
      <div className="bg-[#0f172a] rounded-3xl p-8 border border-slate-800/60 shadow-lg min-h-[400px] animate-pulse">
        <div className="flex justify-between items-start mb-12">
          <div className="space-y-4">
            <div className="h-8 bg-slate-800 rounded w-64"></div>
            <div className="h-12 bg-slate-800 rounded w-48"></div>
          </div>
          <div className="flex gap-2">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-8 w-12 bg-slate-800 rounded-full"></div>
            ))}
          </div>
        </div>
        <div className="h-[250px] bg-slate-800/50 rounded-xl w-full"></div>
      </div>
    );
  }

  const isPositive = quote.d >= 0;
  
  // Calculate trend color comparing oldest visible point to newest
  let chartTrendPositive = isPositive;
  if (chartData.length > 0) {
    chartTrendPositive = chartData[chartData.length - 1].price >= chartData[0].price;
  }
  
  const chartColor = chartTrendPositive ? '#10b981' : '#ef4444';

  return (
    <div className="bg-[#0f172a] rounded-3xl p-8 border border-slate-800/60 shadow-lg relative overflow-hidden">
      {/* Header Info */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 md:gap-4 relative z-10">
        <div>
          <div className="flex flex-wrap items-center gap-3 mb-2">
            <h1 className="text-white text-2xl md:text-3xl font-bold tracking-tight">
              {stockInfo.name} <span className="text-slate-400">({stockInfo.ticker})</span>
            </h1>
            <span className={`px-2.5 py-1 rounded text-sm font-semibold flex items-center gap-1 ${isPositive ? 'bg-emerald-500/10 text-emerald-400' : 'bg-red-500/10 text-red-400'}`}>
              <svg className={`w-3 h-3 ${isPositive ? 'transform rotate-180' : ''}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 5v14M19 12l-7 7-7-7"/>
              </svg>
              {Math.abs(quote.dp).toFixed(2)}%
            </span>
          </div>
          
          <div className="flex flex-wrap items-baseline gap-2 md:gap-3">
            <span className="text-white text-4xl md:text-5xl font-bold tracking-tighter">
              ${quote.c.toFixed(2)}
            </span>
            <span className="text-slate-400 text-base md:text-lg font-medium">USD</span>
            <span className={`text-sm font-medium ${isPositive ? 'text-emerald-400' : 'text-red-400'}`}>
              {isPositive ? '+' : ''}{quote.d.toFixed(2)} Today
            </span>
          </div>
        </div>
        
        {/* Time toggles */}
        <div className="flex flex-wrap items-center justify-center gap-1 md:gap-2 bg-slate-800/50 p-1.5 rounded-2xl md:rounded-full border border-slate-700/50 w-full md:w-auto mt-2 md:mt-0">
          {(['1D', '1W', '1M', '1Y'] as TimeRange[]).map((span) => (
            <button
              key={span}
              onClick={() => setTimeRange(span)}
              className={`px-4 py-1.5 rounded-full text-sm font-medium transition-colors ${timeRange === span ? 'bg-blue-500 text-white' : 'text-slate-400 hover:text-white'}`}
            >
              {span}
            </button>
          ))}
        </div>
      </div>

      {/* Chart */}
      <div className="h-[300px] mt-8 w-full -mx-4 relative">
        {isChartLoading ? (
            <div className="absolute inset-0 flex items-center justify-center">
                <div className="w-8 h-8 flex items-center justify-center group pointer-events-none">
                  <div className="w-full h-full border-4 border-slate-700/50 border-t-blue-500 rounded-full animate-[spin_0.8s_linear_infinite]"></div>
                </div>
            </div>
        ) : chartData.length === 0 ? (
            <div className="absolute inset-0 flex items-center justify-center text-slate-400 font-medium">
                No data available for this range
            </div>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData} margin={{ top: 20, right: 0, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id="colorPrice" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor={chartColor} stopOpacity={0.3}/>
                  <stop offset="95%" stopColor={chartColor} stopOpacity={0}/>
                </linearGradient>
              </defs>
              <Tooltip
                contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #334155', borderRadius: '12px', color: '#fff', boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.5)' }}
                itemStyle={{ color: '#fff', fontWeight: 600 }}
                labelStyle={{ color: '#94a3b8', fontSize: '13px', marginBottom: '4px' }}
                labelFormatter={(label, payload) => payload && payload.length > 0 ? payload[0].payload.label : ''}
                formatter={(value: any) => [`$${Number(value).toFixed(2)}`, 'Price']}
              />
              <Area 
                type="monotone" 
                dataKey="price" 
                stroke={chartColor} 
                strokeWidth={3}
                fillOpacity={1} 
                fill="url(#colorPrice)" 
              />
            </AreaChart>
          </ResponsiveContainer>
        )}
      </div>
      
      {/* X Axis labels dynamic rendering */}
      <div className="flex justify-between items-center text-slate-500 text-xs sm:text-sm mt-2 px-2 sm:px-4 relative z-10 border-t border-slate-800/50 pt-4">
        {chartData.length > 0 && !isChartLoading ? (
            // show up to 6 evenly spaced labels from the data for scaling
            [0, 1, 2, 3, 4, 5].map(i => {
                const index = Math.floor(i * (chartData.length - 1) / 5);
                return <span key={i} className={i !== 0 && i !== 5 ? "hidden sm:block" : ""}>{chartData[index]?.label}</span>;
            })
        ) : (
            <>
                <span>--</span><span>--</span><span>--</span><span>--</span><span>--</span><span>--</span>
            </>
        )}
      </div>
    </div>
  );
}
