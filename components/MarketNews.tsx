import React from 'react';
import { LayoutGrid } from 'lucide-react';
import { Language, translations } from '../lib/translations';

interface MarketNewsProps {
  language: Language;
}

export function MarketNews({ language }: MarketNewsProps) {
  const dict = translations[language];
  const newsItems = [
    {
      id: 1,
      category: 'ECONOMY',
      title: 'Fed holds rates steady, hints at potential cuts later in 2024',
      summary: 'Central bank officials signal cautious optimism...',
      time: '2 hours ago',
      source: 'Bloomberg',
      image: '/mock-chart-1.png',
      gradient: 'from-cyan-900/50 to-blue-900/50 text-cyan-500'
    },
    {
      id: 2,
      category: 'TECHNOLOGY',
      title: 'Tech sector rally continues as AI hardware demand surges',
      summary: 'NVIDIA and AMD reach new all-time highs as data...',
      time: '4 hours ago',
      source: 'Reuters',
      image: '/mock-chip.png',
      gradient: 'from-emerald-900/50 to-teal-900/50 text-emerald-500'
    }
  ];

  return (
    <div className="mt-8">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-2">
          <LayoutGrid className="w-5 h-5 text-blue-500" />
          <h2 className="text-white text-xl font-bold tracking-tight">{dict.marketNews}</h2>
        </div>
        <button className="text-blue-500 hover:text-blue-400 font-medium text-sm transition-colors">
          {dict.viewAll}
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {newsItems.map((item) => (
          <div key={item.id} className="bg-[#0f172a] border border-slate-800/60 rounded-3xl p-5 shadow-lg group hover:border-slate-600 transition-colors cursor-pointer flex gap-5">
            {/* Mock Image Box instead of actual image since we don't have assets */}
            <div className={`w-28 h-28 rounded-2xl shrink-0 bg-gradient-to-br ${item.gradient} border border-slate-700/50 flex flex-col justify-end p-2 relative overflow-hidden`}>
              {/* Graphic element to mimic image */}
              <div className="absolute inset-x-2 bottom-2 h-1/2 flex items-end gap-1 opacity-80">
                {item.id === 1 ? (
                  <>
                    <div className="w-1/6 bg-current h-1/3 rounded-t-sm"></div>
                    <div className="w-1/6 bg-current h-2/3 rounded-t-sm"></div>
                    <div className="w-1/6 bg-current h-1/2 rounded-t-sm"></div>
                    <div className="w-1/6 bg-current h-full rounded-t-sm"></div>
                    <div className="w-1/6 bg-current h-3/4 rounded-t-sm"></div>
                    <div className="w-1/6 bg-current h-[90%] rounded-t-sm"></div>
                  </>
                ) : (
                  <div className="w-full h-full border-2 border-current rounded-lg p-1.5 opacity-60 m-auto flex items-center justify-center transform rotate-12">
                   <div className="w-full h-full bg-current/30 rounded-sm"></div>
                  </div>
                )}
              </div>
            </div>

            <div className="flex flex-col justify-center">
              <span className="text-blue-500 text-[11px] font-bold tracking-wider mb-2 uppercase">
                {item.category}
              </span>
              <h3 className="text-white font-semibold text-[15px] leading-snug group-hover:text-blue-400 transition-colors line-clamp-2 mb-2">
                {item.title}
              </h3>
              <p className="text-slate-400 text-sm line-clamp-1 mb-2">
                {item.summary}
              </p>
              <div className="flex items-center gap-1.5 text-xs text-slate-500">
                <span>{item.time}</span>
                <span>•</span>
                <span>{item.source}</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
