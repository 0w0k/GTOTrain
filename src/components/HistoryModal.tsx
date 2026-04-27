import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Clock, ChevronRight } from 'lucide-react';
import { HistoryItem } from '../types';
import { Card } from './Card';

interface HistoryModalProps {
  isOpen: boolean;
  onClose: () => void;
  history: HistoryItem[];
}

export const HistoryModal: React.FC<HistoryModalProps> = ({ isOpen, onClose, history }) => {
  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[100] flex items-end justify-end sm:items-center">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm"
          />
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="relative flex h-[90vh] w-full max-w-2xl flex-col rounded-t-3xl bg-white shadow-2xl sm:h-full sm:rounded-none"
          >
            <div className="p-6 border-b border-slate-100 flex items-center justify-between">
              <div>
                <h2 className="text-xl font-black text-slate-800 tracking-tight">训练记录</h2>
                <p className="text-xs text-slate-400 font-bold uppercase tracking-widest mt-1">
                  History · {history.length} 局
                </p>
              </div>
              <button
                onClick={onClose}
                className="p-2 hover:bg-slate-50 rounded-xl transition-colors text-slate-400"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-4">
              {history.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-slate-300 space-y-4">
                  <Clock className="w-12 h-12 opacity-20" />
                  <p className="font-bold">暂无训练记录</p>
                </div>
              ) : (
                [...history].reverse().map((item, idx) => (
                  <div
                    key={item.timestamp}
                    className="p-5 rounded-2xl border border-slate-100 bg-slate-50/50 hover:bg-slate-50 transition-colors group"
                  >
                    <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                      <div className="flex flex-col gap-1">
                        <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
                          {new Date(item.timestamp).toLocaleTimeString()}
                        </span>
                        <div className="flex items-center gap-2">
                           <span className={`px-2 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider ${
                             item.result.grade === 'perfect' ? 'bg-emerald-50 text-emerald-600' :
                             item.result.grade === 'good' ? 'bg-blue-50 text-blue-600' : 'bg-rose-50 text-rose-600'
                           }`}>
                             {item.result.grade}
                           </span>
                           <span className="text-xs font-bold text-slate-600">
                             EV Loss: {item.result.evLoss.toFixed(2)} bb
                           </span>
                        </div>
                      </div>
                      <div className="flex gap-1 self-start sm:self-auto">
                         {item.hand.map((card, cidx) => (
                           <div key={cidx} className="origin-left scale-[0.42] -mx-5 first:ml-0 sm:scale-50 sm:-mx-4">
                              <Card card={card} type="hand" />
                           </div>
                         ))}
                      </div>
                    </div>
                    
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-4">
                       <div className="flex shrink-0 gap-1">
                          {item.board.map((card, cidx) => (
                            <div key={cidx} className="origin-left scale-[0.34] -mx-10 first:ml-0 sm:scale-[0.4] sm:-mx-8">
                               <Card card={card} type="board" />
                            </div>
                          ))}
                       </div>
                       <div className="hidden h-4 w-px bg-slate-200 sm:block"></div>
                       <div className="flex flex-1 flex-col sm:items-end">
                          <span className="text-[10px] font-bold text-slate-400 uppercase">你的动作</span>
                          <span className="text-sm font-black text-slate-800">{item.result.userAction}</span>
                       </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
