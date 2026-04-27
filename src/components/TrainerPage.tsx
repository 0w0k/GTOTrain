import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowLeft, Spade, Info, RefreshCw, ChevronRight, BarChart3 } from 'lucide-react';
import { Card as CardType, ActionType, TrainingResult, SessionStats, GTOStrategy, HistoryItem, TrainingMode } from '../types';
import { createDeck, shuffle } from '../utils/poker';
import { getGTOStrategy, evaluateAction } from '../utils/gtoEngine';
import { Card } from './Card';
import { ActionButtons } from './ActionButtons';
import { ResultBar } from './ResultBar';
import { StatsPanel } from './StatsPanel';
import { HistoryModal } from './HistoryModal';

interface TrainerPageProps {
  onBack: () => void;
}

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

const TRAINING_MODES: Record<TrainingMode, string> = {
  'BTN_vs_BB_100BB_SRP': 'BTN vs BB · 100bb · SRP',
  'SB_vs_BB_100BB_SRP': 'SB vs BB · 100bb · SRP',
  'CO_vs_BTN_100BB_3BET': 'CO vs BTN · 100bb · 3Bet'
};

const MODE_ACTOR_LABEL: Record<TrainingMode, string> = {
  BTN_vs_BB_100BB_SRP: 'BTN',
  SB_vs_BB_100BB_SRP: 'SB',
  CO_vs_BTN_100BB_3BET: 'CO',
};

const CELEBRATION_COPY = {
  perfect: {
    title: 'Perfect!',
    subtitle: '频率命中，继续连胜。',
    gradient: 'from-amber-300 via-emerald-300 to-sky-300',
    ring: 'shadow-[0_0_120px_rgba(251,191,36,0.4)]',
    emoji: '🔥',
    burst: ['bg-amber-300', 'bg-emerald-300', 'bg-sky-300', 'bg-fuchsia-300'],
  },
  good: {
    title: 'Nice Try',
    subtitle: '已经很接近最优动作了。',
    gradient: 'from-sky-300 via-cyan-200 to-indigo-200',
    ring: 'shadow-[0_0_120px_rgba(56,189,248,0.35)]',
    emoji: '✨',
    burst: ['bg-cyan-300', 'bg-sky-300', 'bg-indigo-300', 'bg-violet-300'],
  },
  leak: {
    title: 'Leak!',
    subtitle: '这手亏了点，下题收回来。',
    gradient: 'from-rose-300 via-orange-200 to-amber-200',
    ring: 'shadow-[0_0_120px_rgba(251,113,133,0.35)]',
    emoji: '💥',
    burst: ['bg-rose-300', 'bg-orange-300', 'bg-amber-300', 'bg-red-300'],
  },
} as const;

const CONFETTI_PARTICLES = [
  { x: '-36vw', y: '-20vh', rotate: -220, delay: 0 },
  { x: '-28vw', y: '18vh', rotate: -160, delay: 0.04 },
  { x: '-16vw', y: '-30vh', rotate: -120, delay: 0.08 },
  { x: '-10vw', y: '28vh', rotate: -70, delay: 0.12 },
  { x: '8vw', y: '-28vh', rotate: 70, delay: 0.03 },
  { x: '16vw', y: '24vh', rotate: 110, delay: 0.09 },
  { x: '28vw', y: '-18vh', rotate: 160, delay: 0.13 },
  { x: '38vw', y: '12vh', rotate: 230, delay: 0.17 },
];

export function TrainerPage({ onBack }: TrainerPageProps) {
  const [mode, setMode] = useState<TrainingMode>('BTN_vs_BB_100BB_SRP');
  const [isModeOpen, setIsModeOpen] = useState(false);
  const [hand, setHand] = useState<CardType[]>([]);
  const [board, setBoard] = useState<CardType[]>([]);
  const [currentStrategy, setCurrentStrategy] = useState<GTOStrategy | null>(null);
  const [result, setResult] = useState<TrainingResult | null>(null);
  const [stats, setStats] = useState<SessionStats>(INITIAL_STATS);
  const [isNextHandPending, setIsNextHandPending] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const [celebration, setCelebration] = useState<null | {
    id: number;
    result: TrainingResult;
    streak: number;
  }>(null);

  const dealNewHand = useCallback((nextMode: TrainingMode = mode) => {
    const deck = shuffle(createDeck());
    const newHand = deck.slice(0, 2);
    const newBoard = deck.slice(2, 5);
    setHand(newHand);
    setBoard(newBoard);
    setCurrentStrategy(getGTOStrategy(newHand, newBoard, nextMode));
    setResult(null);
    setIsNextHandPending(false);
  }, [mode]);

  useEffect(() => {
    dealNewHand();
  }, [dealNewHand]);

  useEffect(() => {
    if (!celebration) return;
    const timeout = setTimeout(() => setCelebration(null), 1000);
    return () => clearTimeout(timeout);
  }, [celebration]);

  useEffect(() => {
    if (!isNextHandPending) return;
    const timeout = setTimeout(() => dealNewHand(), NEXT_HAND_DELAY);
    return () => clearTimeout(timeout);
  }, [isNextHandPending, dealNewHand]);

  const handleModeChange = (newMode: TrainingMode) => {
    setMode(newMode);
    setStats(INITIAL_STATS);
    setIsModeOpen(false);
    dealNewHand(newMode);
  };

  const handleAction = (action: ActionType) => {
    if (result || !currentStrategy) return;

    const evaluation = evaluateAction(action, currentStrategy);
    const newTotal = stats.total + 1;
    const newPerfect = stats.perfectCount + (evaluation.grade === 'perfect' ? 1 : 0);
    const newGood = stats.goodCount + (evaluation.grade === 'good' ? 1 : 0);
    const newLeak = stats.leakCount + (evaluation.grade === 'leak' ? 1 : 0);
    const newStreak = evaluation.grade === 'perfect' ? stats.streak + 1 : 0;
    const historyItem: HistoryItem = {
      hand: [...hand],
      board: [...board],
      result: evaluation,
      timestamp: Date.now()
    };

    setResult(evaluation);
    setIsNextHandPending(true);
    setStats({
      total: newTotal,
      streak: newStreak,
      maxStreak: Math.max(stats.maxStreak, newStreak),
      avgEvLoss: (stats.avgEvLoss * stats.total + evaluation.evLoss) / newTotal,
      perfectCount: newPerfect,
      goodCount: newGood,
      leakCount: newLeak,
      history: [...stats.history, historyItem]
    });
    setCelebration({ id: historyItem.timestamp, result: evaluation, streak: newStreak });
  };

  return (
    <div className="min-h-screen overflow-x-hidden bg-[#F8FAFC] font-sans text-slate-900">
      <header className="sticky top-0 z-50 border-b border-slate-200 bg-white/95 backdrop-blur supports-[backdrop-filter]:bg-white/90">
        <div className="mx-auto flex max-w-[1600px] flex-col gap-4 px-4 py-4 sm:px-6 lg:px-8 2xl:flex-row 2xl:items-center 2xl:justify-between">
          <div className="flex min-w-0 flex-col gap-4 lg:flex-row lg:items-center lg:gap-6">
            <div className="flex items-center gap-3">
              <button
                onClick={onBack}
                className="flex h-10 w-10 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-500 transition hover:border-slate-300 hover:text-slate-900"
              >
                <ArrowLeft className="h-4 w-4" />
              </button>
              <div className="flex items-center gap-2">
                <div className="rounded-lg bg-[#2563EB] p-1.5">
                  <Spade className="h-5 w-5 text-white" />
                </div>
                <h1 className="whitespace-nowrap text-base font-bold tracking-tight text-slate-900 sm:text-lg">GTO 训练器</h1>
              </div>
            </div>
            <div className="hidden h-6 w-px bg-slate-200 lg:block"></div>
            <div className="relative w-full sm:w-auto">
              <button
                onClick={() => setIsModeOpen(!isModeOpen)}
                className="flex w-full items-center justify-between gap-2 rounded-2xl border border-blue-100 bg-blue-50 px-4 py-2 text-left text-xs font-bold text-blue-600 transition-colors hover:bg-blue-100 active:scale-95 sm:min-w-[240px] sm:justify-center"
              >
                <span className="truncate">{TRAINING_MODES[mode]}</span>
                <ChevronRight className={`h-3.5 w-3.5 shrink-0 transition-transform duration-200 ${isModeOpen ? 'rotate-90' : ''}`} />
              </button>
              <AnimatePresence>
                {isModeOpen && (
                  <>
                    <div className="fixed inset-0 z-40" onClick={() => setIsModeOpen(false)} />
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 10 }}
                      className="absolute left-0 right-0 top-full z-50 mt-2 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl sm:left-auto sm:w-64"
                    >
                      {Object.entries(TRAINING_MODES).map(([key, label]) => (
                        <button
                          key={key}
                          onClick={() => handleModeChange(key as TrainingMode)}
                          className={`flex w-full items-center justify-between px-4 py-3 text-left text-sm font-bold transition-colors ${
                            mode === key ? 'bg-blue-50 text-blue-600' : 'text-slate-600 hover:bg-slate-50'
                          }`}
                        >
                          {label}
                          {mode === key && <div className="h-1.5 w-1.5 rounded-full bg-blue-600" />}
                        </button>
                      ))}
                    </motion.div>
                  </>
                )}
              </AnimatePresence>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 2xl:min-w-[420px]">
            <StatChip label="题目" value={`${stats.total} / ∞`} />
            <StatChip label="Perfect" value={`${stats.streak} 🔥`} valueClassName="text-[#16A34A]" />
            <StatChip label="EV 损失" value={`${stats.avgEvLoss.toFixed(2)} bb`} valueClassName="text-[#DC2626]" />
            <button
              onClick={() => setShowHistory(true)}
              className="group flex items-center justify-center gap-2 rounded-2xl border border-slate-200 bg-slate-50 px-3 py-2 font-bold text-slate-600 transition-colors hover:bg-slate-100 active:scale-95"
            >
              <BarChart3 className="h-5 w-5 text-slate-400 transition-colors group-hover:text-blue-500" />
              <span className="text-sm 2xl:hidden">记录</span>
            </button>
          </div>
        </div>
      </header>

      <HistoryModal isOpen={showHistory} onClose={() => setShowHistory(false)} history={stats.history} />

      <AnimatePresence>
        {celebration && (
          <motion.div
            key={celebration.id}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            className="pointer-events-none fixed inset-0 z-[140] overflow-hidden"
          >
            <div className="absolute inset-0 bg-slate-950/18" />
            <div className="absolute inset-0 flex items-center justify-center">
              {CONFETTI_PARTICLES.map((particle, index) => (
                <motion.div
                  key={`${celebration.id}-${index}`}
                  initial={{ x: 0, y: 0, opacity: 0, rotate: 0, scale: 0.2 }}
                  animate={{ x: particle.x, y: particle.y, opacity: [0, 1, 1, 0], rotate: particle.rotate, scale: [0.2, 1, 1, 0.8] }}
                  transition={{ duration: 1, delay: particle.delay, times: [0, 0.15, 0.72, 1], ease: 'easeOut' }}
                  className={`absolute h-4 w-14 rounded-full ${CELEBRATION_COPY[celebration.result.grade].burst[index % CELEBRATION_COPY[celebration.result.grade].burst.length]}`}
                />
              ))}
              <motion.div
                initial={{ scale: 0.5, opacity: 0 }}
                animate={{ scale: [0.65, 1.16, 1], opacity: [0, 1, 1, 0.96] }}
                exit={{ scale: 0.92, opacity: 0 }}
                transition={{ duration: 1, times: [0, 0.3, 0.75, 1] }}
                className={`relative mx-4 w-full max-w-2xl overflow-hidden rounded-[2.5rem] border border-white/70 bg-white/18 px-8 py-10 text-center backdrop-blur-xl ${CELEBRATION_COPY[celebration.result.grade].ring}`}
              >
                <motion.div
                  initial={{ opacity: 0.45, scale: 0.8 }}
                  animate={{ opacity: [0.35, 0.85, 0.45], scale: [0.78, 1.22, 1] }}
                  transition={{ duration: 1 }}
                  className={`absolute inset-0 bg-gradient-to-r ${CELEBRATION_COPY[celebration.result.grade].gradient}`}
                />
                <div className="relative flex flex-col items-center gap-2">
                  <div className="text-5xl sm:text-6xl">{CELEBRATION_COPY[celebration.result.grade].emoji}</div>
                  <div className="text-5xl font-black tracking-tight text-white drop-shadow-[0_4px_24px_rgba(15,23,42,0.45)] sm:text-7xl">
                    {CELEBRATION_COPY[celebration.result.grade].title}
                  </div>
                  <div className="text-base font-bold text-white/95 sm:text-lg">{CELEBRATION_COPY[celebration.result.grade].subtitle}</div>
                  {celebration.result.grade === 'perfect' && celebration.streak > 1 && (
                    <div className="mt-2 rounded-full bg-white px-5 py-2 text-lg font-black tracking-[0.2em] text-slate-900 shadow-2xl">
                      {celebration.streak} HIT!
                    </div>
                  )}
                </div>
              </motion.div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="mx-auto flex max-w-[1600px] flex-col 2xl:flex-row">
        <div className="min-w-0 flex-1 space-y-6 px-4 py-4 sm:px-6 lg:space-y-8 lg:px-8">
          <div className="flex flex-col gap-8 rounded-[2rem] border border-slate-100 bg-white p-4 shadow-sm sm:p-6 lg:p-8 2xl:flex-row 2xl:items-center 2xl:gap-12 2xl:rounded-[2.5rem] 2xl:p-10">
            <div className="space-y-8 2xl:shrink-0 2xl:space-y-12">
              <div className="space-y-4">
                <h2 className="flex items-center gap-3 text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">
                  你的手牌 ({MODE_ACTOR_LABEL[mode]}) <div className="h-px flex-1 bg-slate-100"></div>
                </h2>
                <div className="flex flex-wrap justify-center gap-3 sm:gap-4 2xl:justify-start">
                  {hand.map((card, idx) => (
                    <motion.div key={`hand-${idx}`} initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: idx * 0.1 }}>
                      <Card card={card} type="hand" />
                    </motion.div>
                  ))}
                </div>
              </div>
              <div className="space-y-4">
                <h2 className="flex items-center gap-3 text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">
                  公共牌 (Flop) <div className="h-px flex-1 bg-slate-100"></div>
                </h2>
                <div className="flex flex-wrap justify-center gap-2.5 sm:gap-3 2xl:justify-start">
                  {board.map((card, idx) => (
                    <motion.div key={`board-${idx}`} initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ delay: 0.3 + idx * 0.1 }}>
                      <Card card={card} type="board" />
                    </motion.div>
                  ))}
                </div>
              </div>
            </div>

            <div className="h-px w-full bg-slate-50 2xl:h-64 2xl:w-px"></div>

            <div className="mx-auto flex w-full max-w-xl flex-1 flex-col items-center justify-center space-y-6 2xl:max-w-sm 2xl:space-y-8">
              <h2 className="text-center text-xl font-black tracking-tight text-slate-800 sm:text-2xl">你的决策</h2>
              <ActionButtons onAction={handleAction} disabled={!!result} />
              <div className="flex w-full items-center justify-center gap-2 rounded-2xl border border-slate-100 bg-slate-50 px-4 py-3 text-center">
                <Info className="h-4 w-4 shrink-0 text-blue-400" />
                <span className="text-xs font-bold text-slate-400 sm:text-sm">选择你认为的最优行动</span>
              </div>
            </div>
          </div>

          <div className="rounded-[2rem] border border-slate-100 bg-white p-4 sm:p-6 lg:p-8 2xl:rounded-[2.5rem]">
            {currentStrategy && <ResultBar strategy={currentStrategy} result={result} />}
          </div>
        </div>

        <aside className="border-t border-slate-200 bg-white px-4 py-6 shadow-[0_-10px_15px_rgba(0,0,0,0.01)] sm:px-6 lg:px-8 2xl:w-80 2xl:shrink-0 2xl:border-l 2xl:border-t-0 2xl:px-6 2xl:shadow-[-10px_0_15px_rgba(0,0,0,0.01)]">
          <StatsPanel stats={stats} />
        </aside>
      </div>

      <footer className="sticky bottom-0 z-10 border-t border-slate-200 bg-white/95 backdrop-blur supports-[backdrop-filter]:bg-white/90">
        <div className="mx-auto flex max-w-[1600px] flex-col gap-4 px-4 py-4 sm:px-6 lg:px-8 2xl:flex-row 2xl:items-center 2xl:justify-between">
          <div className="order-2 flex w-full flex-col items-center 2xl:order-1 2xl:max-w-md 2xl:items-start">
            <div className="mb-2 flex items-center gap-2 text-center text-[10px] font-black uppercase tracking-widest text-slate-400 2xl:text-left">
              {isNextHandPending ? <><RefreshCw className="h-3 w-3 animate-spin" /> 5s 后自动进入下一题</> : '等待决策中...'}
            </div>
            <div className="h-1 w-full overflow-hidden rounded-full bg-slate-100">
              <motion.div
                initial={{ width: '100%' }}
                animate={{ width: isNextHandPending ? '0%' : '100%' }}
                transition={{ duration: NEXT_HAND_DELAY / 1000, ease: 'linear' }}
                className="h-full bg-blue-500"
              />
            </div>
          </div>

          <button
            onClick={() => dealNewHand()}
            className="order-1 flex w-full items-center justify-center gap-2 rounded-2xl bg-[#2563EB] px-8 py-3.5 text-sm font-black text-white shadow-xl shadow-blue-100 transition-all hover:bg-blue-700 active:scale-95 sm:w-auto sm:px-12 2xl:order-2"
          >
            下一题 <ChevronRight className="ml-1 h-4 w-4" />
          </button>
        </div>
      </footer>
    </div>
  );
}

function StatChip({ label, value, valueClassName = 'text-slate-800' }: { label: string; value: string; valueClassName?: string }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-slate-50 px-3 py-2 text-left sm:text-center">
      <div className="mb-1 text-[9px] font-bold uppercase leading-none tracking-[0.16em] text-slate-400">{label}</div>
      <div className={`text-sm font-bold leading-none sm:text-base ${valueClassName}`}>{value}</div>
    </div>
  );
}
