import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Flame, Lightbulb, RefreshCw } from 'lucide-react';
import { SessionStats } from '../types';

interface StatsPanelProps {
  stats: SessionStats;
}

const POKER_TIPS = [
  "在这种情况面上，范围下注（Range Bet）通常是更优的选择。",
  "注意平衡你的下注大小，避免在过强或过弱的手牌上表现出明显的频率偏差。",
  "面对大注时，你需要收紧你的跟注范围，并考虑对手的范围优势。",
  "这种干燥的面子更适合 BTN 进行频繁的小额持续下注。",
  "当底池赔率非常诱人时，即使胜率不高，也应当考虑进行带阻碍牌的半诈唬。",
  "记得观察对手的摊牌特征，从而调整你的 GTO 频率偏差。"
];

export const StatsPanel: React.FC<StatsPanelProps> = ({ stats }) => {
  const [tipIndex, setTipIndex] = useState(0);
  const recentHistory = stats.history.slice(-10);
  const recentPerfect = recentHistory.filter(h => h.result.grade === 'perfect').length;
  const recentTotal = recentHistory.length || 1;
  const accuracy = Math.round((recentPerfect / recentTotal) * 100);

  const nextTip = () => {
    setTipIndex((prev) => (prev + 1) % POKER_TIPS.length);
  };

  return (
    <div className="space-y-6">
      {/* Performance Section */}
      <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-bold text-slate-700 text-sm">当前表现</h3>
        </div>
        
        <div className="flex items-center gap-6">
          <div className="relative w-16 h-16 flex items-center justify-center">
            <svg className="w-full h-full -rotate-90">
              <circle cx="32" cy="32" r="28" fill="transparent" stroke="#f1f5f9" strokeWidth="6" />
              <circle 
                cx="32" cy="32" r="28" fill="transparent" stroke="#10b981" strokeWidth="6" 
                strokeDasharray={175}
                strokeDashoffset={175 - (175 * accuracy / 100)}
                className="transition-all duration-1000 stroke-cap-round"
              />
            </svg>
            <span className="absolute font-bold text-slate-800 text-sm">
              {accuracy}%
            </span>
          </div>
          <div>
            <div className="text-sm font-bold text-slate-800 flex items-center gap-1">
              表现优秀 👍
            </div>
            <div className="text-xs text-slate-400 mt-1">
              近 10 题 Perfect 率
            </div>
            <div className="h-1.5 w-24 bg-slate-100 rounded-full mt-2 overflow-hidden">
              <div className="h-full bg-emerald-500 rounded-full" style={{ width: `${accuracy}%` }}></div>
            </div>
          </div>
        </div>
      </div>

      {/* Streak Section */}
      <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm relative overflow-hidden">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm font-bold text-slate-700">连续 Perfect 数</span>
        </div>
        <div className="flex items-baseline gap-2 mb-4">
          <motion.span
            key={stats.streak}
            initial={{ scale: 0.72, y: 10, opacity: 0.2 }}
            animate={{ scale: 1, y: 0, opacity: 1 }}
            transition={{ type: 'spring', stiffness: 380, damping: 20 }}
            className="text-4xl font-black text-slate-900"
          >
            {stats.streak}
          </motion.span>
          <Flame className={`w-5 h-5 ${stats.streak > 0 ? 'text-orange-500 fill-orange-500' : 'text-slate-300'}`} />
        </div>
        <div className="text-xs text-slate-400 mb-4">追求完美，方成大器。</div>
        
        {/* Dynamic Trend Chart */}
        <div className="h-16 w-full mt-2 relative">
          {stats.history.length > 1 ? (
            <svg className="w-full h-full overflow-hidden" preserveAspectRatio="none" viewBox="0 0 100 40">
              <defs>
                <linearGradient id="chartGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#10b981" stopOpacity="0.2" />
                  <stop offset="100%" stopColor="#10b981" stopOpacity="0" />
                </linearGradient>
              </defs>
              {(() => {
                const historyWindow = stats.history.slice(-10);
                let currentScore = 0;
                const points = historyWindow.map((item, idx) => {
                  if (item.result.grade === 'perfect') currentScore += 1;
                  else if (item.result.grade === 'leak') currentScore -= 1;
                  
                  const x = (idx / (historyWindow.length - 1)) * 100;
                  // Map score -5 to 5 to height 35 to 5
                  // Neutral middle is 20
                  const y = 20 - (currentScore * 3); 
                  return { x, y, score: currentScore };
                });

                const pathData = points.map(p => `${p.x},${p.y}`).join(' L ');
                const lastPoint = points[points.length - 1];

                return (
                  <>
                    <path
                      d={`M ${pathData}`}
                      fill="none"
                      stroke="#10b981"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="transition-all duration-500"
                    />
                    <path
                      d={`M ${pathData} L 100,40 L 0,40 Z`}
                      fill="url(#chartGradient)"
                      className="transition-all duration-500"
                    />
                    <circle cx="100" cy={lastPoint.y} r="2" fill="#10b981" className="animate-pulse" />
                  </>
                );
              })()}
            </svg>
          ) : (
            <div className="flex items-center justify-center h-full">
              <div className="flex gap-1">
                {[1, 2, 3, 4, 5].map(i => (
                  <div 
                    key={i} 
                    className="w-1.5 h-1.5 rounded-full bg-slate-100 animate-pulse" 
                    style={{ animationDelay: `${i * 0.1}s` }}
                  />
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Statistics Section */}
      <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm">
        <h3 className="text-sm font-bold text-slate-700 mb-4">分布统计 (近 10 题)</h3>
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-xs font-semibold text-slate-600">
              Perfect <span className="text-slate-400 font-normal">(EV 损失 &lt; 0.1bb)</span>
            </div>
            <span className="text-xs font-bold text-emerald-600">
              {recentHistory.filter(h => h.result.grade === 'perfect').length} <span className="text-slate-300 font-normal ml-1">次</span>
            </span>
          </div>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-xs font-semibold text-slate-600">
              Good <span className="text-slate-400 font-normal">(0.1bb ~ 0.3bb)</span>
            </div>
            <span className="text-xs font-bold text-blue-600">
              {recentHistory.filter(h => h.result.grade === 'good').length} <span className="text-slate-300 font-normal ml-1">次</span>
            </span>
          </div>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-xs font-semibold text-slate-600">
              Leak <span className="text-slate-400 font-normal">(&gt; 0.3bb)</span>
            </div>
            <span className="text-xs font-bold text-rose-500">
              {recentHistory.filter(h => h.result.grade === 'leak').length} <span className="text-slate-300 font-normal ml-1">次</span>
            </span>
          </div>
        </div>
      </div>

      {/* Tip Section */}
      <div className="bg-blue-50/50 p-5 rounded-2xl border border-blue-100/50">
        <div className="flex items-center gap-2 mb-2">
          <Lightbulb className="w-4 h-4 text-blue-500" />
          <span className="text-xs font-bold text-blue-700 uppercase tracking-wider">小贴士</span>
        </div>
        <p className="text-[11px] text-blue-800/80 leading-relaxed min-h-[32px]">
          {POKER_TIPS[tipIndex]}
        </p>
        <button 
          onClick={nextTip}
          className="text-[11px] font-bold text-blue-600 mt-2 hover:underline flex items-center gap-1 active:scale-95 transition-transform"
        >
          换一条 <RefreshCw className="w-3 h-3" />
        </button>
      </div>
    </div>
  );
};
