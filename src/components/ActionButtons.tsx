import React from 'react';
import { motion } from 'motion/react';
import { ActionType } from '../types';

interface ActionButtonsProps {
  onAction: (action: ActionType) => void;
  disabled?: boolean;
}

export const ActionButtons: React.FC<ActionButtonsProps> = ({ onAction, disabled }) => {
  return (
    <div className="flex flex-col space-y-4 w-full">
      <motion.button
        whileTap={{ scale: 0.98 }}
        onClick={() => onAction('check')}
        disabled={disabled}
        className="w-full py-6 rounded-2xl border-2 border-slate-200 bg-white text-[#2563EB] font-bold text-xl hover:border-[#2563EB] hover:bg-blue-50 shadow-sm flex items-center justify-between px-8 transition-all disabled:opacity-50 disabled:cursor-not-allowed group"
      >
        <span>Check</span>
        <span className="text-sm opacity-60 font-normal group-hover:opacity-100 italic transition-opacity">Passive</span>
      </motion.button>

      <motion.button
        whileTap={{ scale: 0.98 }}
        onClick={() => onAction('bet33')}
        disabled={disabled}
        className="w-full py-6 rounded-2xl border-2 border-slate-200 bg-white text-[#16A34A] font-bold text-xl hover:border-[#16A34A] hover:bg-green-50 shadow-sm flex items-center justify-between px-8 transition-all disabled:opacity-50 disabled:cursor-not-allowed group"
      >
        <span>Bet 33%</span>
        <span className="text-sm opacity-60 font-normal group-hover:opacity-100 italic transition-opacity">Small</span>
      </motion.button>

      <motion.button
        whileTap={{ scale: 0.98 }}
        onClick={() => onAction('bet75')}
        disabled={disabled}
        className="w-full py-6 rounded-2xl border-2 border-slate-200 bg-white text-[#DC2626] font-bold text-xl hover:border-[#DC2626] hover:bg-red-50 shadow-sm flex items-center justify-between px-8 transition-all disabled:opacity-50 disabled:cursor-not-allowed group"
      >
        <span>Bet 75%</span>
        <span className="text-sm opacity-60 font-normal group-hover:opacity-100 italic transition-opacity">Large</span>
      </motion.button>
    </div>
  );
};
