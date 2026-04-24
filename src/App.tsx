/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Spade, MoreHorizontal, Info, RefreshCw, ChevronRight, BarChart3, X } from 'lucide-react';
import { Card as CardType, ActionType, TrainingResult, SessionStats, GTOStrategy, HistoryItem } from './types';
import { createDeck, shuffle } from './utils/poker';
import { getGTOStrategy, evaluateAction } from './utils/gtoEngine';
import { Card } from './components/Card';
import { ActionButtons } from './components/ActionButtons';
import { ResultBar } from './components/ResultBar';
import { StatsPanel } from './components/StatsPanel';
import { HistoryModal } from './components/HistoryModal';

const INITIAL_STATS: SessionStats = {
  total: 0,
  streak: 0,
  maxStreak: 0,
  avgEvLoss: 0,
  perfectCount: 0,
  goodCount: 0,
  leakCount: 0,
  history: []
};

const NEXT_HAND_DELAY = 5000;

export type TrainingMode = 'BTN_vs_BB_100BB_SRP' | 'SB_vs_BB_100BB_SRP' | 'CO_vs_BTN_100BB_3BET';

const TRAINING_MODES: Record<TrainingMode, string> = {
  'BTN_vs_BB_100BB_SRP': 'BTN vs BB · 100bb · SRP',
  'SB_vs_BB_100BB_SRP': 'SB vs BB · 100bb · SRP',
  'CO_vs_BTN_100BB_3BET': 'CO vs BTN · 100bb · 3Bet'
};

export default function App() {
  const [mode, setMode] = useState<TrainingMode>('BTN_vs_BB_100BB_SRP');
  const [isModeOpen, setIsModeOpen] = useState(false);
  const [hand, setHand] = useState<CardType[]>([]);
  const [board, setBoard] = useState<CardType[]>([]);
  const [currentStrategy, setCurrentStrategy] = useState<GTOStrategy | null>(null);
  const [result, setResult] = useState<TrainingResult | null>(null);
  const [stats, setStats] = useState<SessionStats>(INITIAL_STATS);
  const [isNextHandPending, setIsNextHandPending] = useState(false);
  const [nextTimer, setNextTimer] = useState(1);
  const [showHistory, setShowHistory] = useState(false);

  const dealNewHand = useCallback(() => {
    const deck = shuffle(createDeck());
    const newHand = deck.slice(0, 2);
    const newBoard = deck.slice(2, 5);
    setHand(newHand);
    setBoard(newBoard);
    
    // Pre-calculate strategy
    const strategy = getGTOStrategy(newHand, newBoard);
    setCurrentStrategy(strategy);
    
    setResult(null);
    setIsNextHandPending(false);
  }, []);

  useEffect(() => {
    dealNewHand();
  }, [dealNewHand]);

  const handleModeChange = (newMode: TrainingMode) => {
    setMode(newMode);
    setStats(INITIAL_STATS);
    setIsModeOpen(false);
    dealNewHand();
  };

  const handleAction = (action: ActionType) => {
    if (result || !currentStrategy) return;

    const evaluation = evaluateAction(action, currentStrategy);
    setResult(evaluation);
    setIsNextHandPending(true);

    setStats(prev => {
      const newTotal = prev.total + 1;
      const newPerfect = prev.perfectCount + (evaluation.grade === 'perfect' ? 1 : 0);
      const newGood = prev.goodCount + (evaluation.grade === 'good' ? 1 : 0);
      const newLeak = prev.leakCount + (evaluation.grade === 'leak' ? 1 : 0);
      const newStreak = evaluation.grade === 'perfect' ? prev.streak + 1 : 0;
      const newMaxStreak = Math.max(prev.maxStreak, newStreak);
      const newAvgEvLoss = (prev.avgEvLoss * prev.total + evaluation.evLoss) / newTotal;

      const historyItem: HistoryItem = {
        hand: [...hand],
        board: [...board],
        result: evaluation,
        timestamp: Date.now()
      };

      return {
        total: newTotal,
        streak: newStreak,
        maxStreak: newMaxStreak,
        avgEvLoss: newAvgEvLoss,
        perfectCount: newPerfect,
        goodCount: newGood,
        leakCount: newLeak,
        history: [...prev.history, historyItem]
      };
    });
  };

  useEffect(() => {
    if (!isNextHandPending) return;

    setNextTimer(1);
    const interval = setInterval(() => {
      setNextTimer(prev => Math.max(0, prev - (100 / NEXT_HAND_DELAY)));
    }, 100);

    const timeout = setTimeout(() => {
      dealNewHand();
    }, NEXT_HAND_DELAY);

    return () => {
      clearTimeout(timeout);
      clearInterval(interval);
    };
  }, [isNextHandPending, dealNewHand]);

  return (
    <div className="h-screen flex flex-col bg-[#F8FAFC] font-sans overflow-hidden">
      {/* Header */}
      <header className="h-16 px-8 flex items-center justify-between border-b border-slate-200 bg-white shrink-0 sticky top-0 z-50">
        <div className="flex items-center space-x-6">
          <div className="flex items-center gap-2">
            <div className="bg-[#2563EB] p-1.5 rounded-lg">
              <Spade className="w-5 h-5 text-white" />
            </div>
            <h1 className="text-xl font-bold text-slate-900 tracking-tight">GTO 训练器</h1>
          </div>
          <div className="h-6 w-px bg-slate-200"></div>
          <div className="relative">
            <button 
              onClick={() => setIsModeOpen(!isModeOpen)}
              className="px-4 py-1.5 rounded-full bg-blue-50 border border-blue-100 text-xs font-bold text-blue-600 hover:bg-blue-100 transition-colors flex items-center gap-2 active:scale-95"
            >
              <span>{TRAINING_MODES[mode]}</span>
              <ChevronRight className={`w-3.5 h-3.5 transition-transform duration-200 ${isModeOpen ? 'rotate-90' : ''}`} />
            </button>

            <AnimatePresence>
              {isModeOpen && (
                <>
                  <div 
                    className="fixed inset-0 z-40" 
                    onClick={() => setIsModeOpen(false)} 
                  />
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 10 }}
                    className="absolute top-full left-0 mt-2 w-64 bg-white border border-slate-200 rounded-2xl shadow-xl z-50 overflow-hidden"
                  >
                    {Object.entries(TRAINING_MODES).map(([key, label]) => (
                      <button
                        key={key}
                        onClick={() => handleModeChange(key as TrainingMode)}
                        className={`w-full text-left px-4 py-3 text-sm font-bold transition-colors flex items-center justify-between ${
                          mode === key ? 'bg-blue-50 text-blue-600' : 'text-slate-600 hover:bg-slate-50'
                        }`}
                      >
                        {label}
                        {mode === key && <div className="w-1.5 h-1.5 rounded-full bg-blue-600" />}
                      </button>
                    ))}
                  </motion.div>
                </>
              )}
            </AnimatePresence>
          </div>
        </div>

        <div className="flex items-center space-x-8">
          <div className="text-right">
            <div className="text-[10px] uppercase tracking-widest text-slate-400 font-bold mb-1 leading-none">题目</div>
            <div className="text-lg font-mono font-bold text-slate-800 leading-none">{stats.total} / ∞</div>
          </div>
          <div className="text-right">
            <div className="text-[10px] uppercase tracking-widest text-slate-400 font-bold mb-1 leading-none">连续 Perfect</div>
            <div className="text-lg font-mono font-bold text-[#16A34A] leading-none">{stats.streak} 🔥</div>
          </div>
          <div className="text-right">
            <div className="text-[10px] uppercase tracking-widest text-slate-400 font-bold mb-1 leading-none">平均 EV 损失</div>
            <div className="text-lg font-mono font-bold text-[#DC2626] leading-none">{stats.avgEvLoss.toFixed(2)} bb</div>
          </div>
          <button 
            onClick={() => setShowHistory(true)}
            className="p-2.5 bg-slate-50 rounded-xl border border-slate-200 hover:bg-slate-100 transition-colors group active:scale-95"
          >
             <BarChart3 className="w-5 h-5 text-slate-400 group-hover:text-blue-500 transition-colors" />
          </button>
        </div>
      </header>

      <HistoryModal 
        isOpen={showHistory} 
        onClose={() => setShowHistory(false)} 
        history={stats.history} 
      />

      <div className="flex-1 flex overflow-hidden">
        {/* Main Workspace */}
        <div className="flex-1 p-8 overflow-y-auto space-y-8 flex flex-col min-w-0">
           {/* Top Content Card */}
           <div className="bg-white rounded-[2.5rem] border border-slate-100 shadow-sm p-10 flex gap-12 items-center shrink-0">
              {/* Cards Section */}
              <div className="space-y-12 shrink-0">
                 <div className="space-y-4">
                    <h2 className="text-[10px] uppercase tracking-[0.2em] font-black text-slate-400 flex items-center gap-3">
                       你的手牌 (BTN) <div className="h-px bg-slate-100 flex-1"></div>
                    </h2>
                    <div className="flex gap-4">
                       {hand.map((card, idx) => (
                          <motion.div key={`hand-${idx}`} initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: idx * 0.1 }}>
                             <Card card={card} type="hand" />
                          </motion.div>
                       ))}
                    </div>
                 </div>
                 <div className="space-y-4">
                    <h2 className="text-[10px] uppercase tracking-[0.2em] font-black text-slate-400 flex items-center gap-3">
                       公共牌 (Flop) <div className="h-px bg-slate-100 flex-1"></div>
                    </h2>
                    <div className="flex gap-3">
                       {board.map((card, idx) => (
                          <motion.div key={`board-${idx}`} initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ delay: 0.3 + idx * 0.1 }}>
                             <Card card={card} type="board" />
                          </motion.div>
                       ))}
                    </div>
                 </div>
              </div>

              {/* Vertical Divider */}
              <div className="w-px h-64 bg-slate-50"></div>

              {/* Action Section */}
              <div className="flex-1 flex flex-col items-center justify-center space-y-8 max-w-sm mx-auto">
                 <h2 className="text-2xl font-black text-slate-800 tracking-tight">你的决策</h2>
                 <ActionButtons onAction={handleAction} disabled={!!result} />
                 <div className="w-full py-4 bg-slate-50 rounded-2xl border border-slate-100 flex items-center justify-center gap-2">
                    <Info className="w-4 h-4 text-blue-400" />
                    <span className="text-xs font-bold text-slate-400">选择你认为的最优行动</span>
                 </div>
              </div>
           </div>

           {/* Result Feedback Overlay - Now Permanent */}
           <div 
              className="bg-white p-8 rounded-[2.5rem] border border-slate-100"
           >
              {currentStrategy && <ResultBar strategy={currentStrategy} result={result} />}
           </div>
        </div>

        {/* Sidebar */}
        <aside className="w-80 border-l border-slate-200 bg-white p-6 overflow-y-auto shrink-0 shadow-[-10px_0_15px_rgba(0,0,0,0.01)]">
           <StatsPanel stats={stats} />
        </aside>
      </div>

      {/* Footer Controls */}
      <footer className="h-24 px-10 border-t border-slate-200 bg-white flex items-center justify-end shrink-0 relative z-10">
         {/* Auto-next progress bar display */}
         <div className="absolute left-1/2 -translate-x-1/2 bottom-0 w-96 pb-4 flex flex-col items-center">
            <div className="text-[10px] font-black text-slate-400 mb-2 flex items-center gap-2 uppercase tracking-widest">
               {isNextHandPending ? (
                  <><RefreshCw className="w-3 h-3 animate-spin" /> 5s 后自动进入下一题</>
               ) : (
                  "等待决策中..."
               )}
            </div>
            <div className="w-full h-1 bg-slate-100 rounded-full overflow-hidden">
               <motion.div 
                  initial={{ width: '100%' }}
                  animate={{ width: isNextHandPending ? '0%' : '100%' }}
                  transition={{ duration: NEXT_HAND_DELAY / 1000, ease: 'linear' }}
                  className="h-full bg-blue-500"
               />
            </div>
         </div>

         <button 
            onClick={dealNewHand}
            className="flex items-center gap-2 px-12 py-3.5 rounded-2xl bg-[#2563EB] text-white font-black text-sm shadow-xl shadow-blue-100 hover:bg-blue-700 transition-all active:scale-95"
         >
            下一题 <ChevronRight className="w-4 h-4 ml-1" />
         </button>
      </footer>
    </div>
  );
}
