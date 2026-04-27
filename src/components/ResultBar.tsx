import React from 'react';
import { GTOStrategy, TrainingResult } from '../types';

interface ResultBarProps {
  strategy: GTOStrategy;
  result: TrainingResult | null;
}

export const ResultBar: React.FC<ResultBarProps> = ({ strategy, result }) => {
  const checkPct = Math.round(strategy.check * 100);
  const bet33Pct = Math.round(strategy.bet33 * 100);
  const bet75Pct = Math.round(strategy.bet75 * 100);

  return (
    <div className="relative flex w-full flex-col gap-6 xl:flex-row xl:items-center xl:gap-10">
      {/* GTO Bar Section */}
      <div className="flex-1">
        <div className="flex justify-between items-end mb-4">
          <h3 className="text-sm font-bold text-slate-800">GTO 策略分布</h3>
          {!result && (
            <span className="text-[10px] font-bold text-slate-400 animate-pulse text-right">决策后解锁反馈...</span>
          )}
        </div>
        
        <div className="h-10 w-full flex rounded-xl overflow-hidden shadow-sm border border-slate-100 bg-slate-50 relative group">
          {/* Progress segments */}
          <div 
            className="bg-[#3b82f6] flex items-center justify-center text-[11px] font-bold text-white transition-all duration-500"
            style={{ width: `${checkPct}%` }}
          >
            {checkPct > 5 ? `${checkPct}%` : ''}
          </div>
          <div 
            className="bg-[#10b981] flex items-center justify-center text-[11px] font-bold text-white transition-all duration-500 border-l border-white/10"
            style={{ width: `${bet33Pct}%` }}
          >
            {bet33Pct > 5 ? `${bet33Pct}%` : ''}
          </div>
          <div 
            className="bg-[#ef4444] flex items-center justify-center text-[11px] font-bold text-white transition-all duration-500 border-l border-white/10"
            style={{ width: `${bet75Pct}%` }}
          >
            {bet75Pct > 5 ? `${bet75Pct}%` : ''}
          </div>

          {/* Mask for hidden state */}
          {!result && (
            <div className="absolute inset-0 bg-slate-50/80 backdrop-blur-md flex items-center justify-center z-10">
              <div className="flex items-center gap-2">
                 <div className="w-1.5 h-1.5 rounded-full bg-slate-300 animate-bounce [animation-delay:-0.3s]"></div>
                 <div className="w-1.5 h-1.5 rounded-full bg-slate-300 animate-bounce [animation-delay:-0.15s]"></div>
                 <div className="w-1.5 h-1.5 rounded-full bg-slate-300 animate-bounce"></div>
              </div>
            </div>
          )}
        </div>

        <div className="mt-4 flex flex-wrap gap-x-4 gap-y-2 text-[10px] font-bold tracking-tight text-slate-400">
          <span className="flex items-center gap-1.5"><div className="w-2 h-2 rounded-full bg-[#3b82f6]"></div> Check</span>
          <span className="flex items-center gap-1.5"><div className="w-2 h-2 rounded-full bg-[#10b981]"></div> Bet 33%</span>
          <span className="flex items-center gap-1.5"><div className="w-2 h-2 rounded-full bg-[#ef4444]"></div> Bet 75%</span>
        </div>
      </div>

      <div className="h-px w-full bg-slate-100 xl:h-16 xl:w-px"></div>

      {/* Selection detail section */}
      <div className={`flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between xl:min-w-[320px] xl:justify-start xl:gap-10 ${result ? 'opacity-100' : 'pointer-events-none opacity-20 grayscale'} transition-opacity duration-300`}>
        <div className="space-y-4">
          <div className="flex flex-col gap-1">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">你的选择</span>
            <div className={`px-2.5 py-0.5 rounded-full text-xs font-bold w-fit ${
              !result ? 'bg-slate-100 text-slate-400' :
              result.userAction === 'check' ? 'bg-blue-50 text-blue-600' : 
              result.userAction === 'bet33' ? 'bg-emerald-50 text-emerald-600' : 'bg-rose-50 text-rose-600'
            }`}>
              {!result ? '---' : result.userAction === 'check' ? 'Check' : result.userAction === 'bet33' ? 'Bet 33%' : 'Bet 75%'}
            </div>
          </div>
          
          <div className="flex flex-col gap-0.5">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">EV 损失</span>
            <span className={`text-2xl font-black ${!result ? 'text-slate-200' : result.evLoss > 0.3 ? 'text-rose-500' : 'text-emerald-500'}`}>
              {result ? result.evLoss.toFixed(2) : '0.00'} <span className="text-sm font-medium">bb</span>
            </span>
          </div>
        </div>

        <div className="flex flex-col gap-2 text-left sm:items-end sm:text-right">
          <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest leading-none">评分</div>
          <div className="flex items-center gap-2">
             <div className="w-10 h-10 rounded-full bg-slate-50 flex items-center justify-center">
                <span className="text-xl">{!result ? '❔' : result.grade === 'perfect' ? '😊' : result.grade === 'good' ? '🙂' : '😅'}</span>
             </div>
             <div className="flex flex-col items-start leading-tight">
                <span className={`text-xl font-black ${
                  !result ? 'text-slate-200' :
                  result.grade === 'perfect' ? 'text-emerald-500' : 
                  result.grade === 'good' ? 'text-emerald-600' : 'text-rose-500'
                }`}>
                  {!result ? 'Pending' : result.grade.charAt(0).toUpperCase() + result.grade.slice(1)}
                </span>
                <span className="text-[10px] text-slate-400 italic">
                  {!result ? '作出选择以查看评价' : result.evLoss < 0.1 ? '接近最优选择！' : '该动作有待优化'}
                </span>
             </div>
          </div>
        </div>
      </div>
    </div>
  );
};
